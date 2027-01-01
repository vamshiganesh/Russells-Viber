import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { spawn } from 'node:child_process';
import { estimateSchemaStats } from '../src/core/mcp-server.mjs';
import { installAgentMcp } from '../src/protocols/hooks.mjs';

const BIN = path.resolve('bin/viber.mjs');

function startMcp() {
  const child = spawn(process.execPath, [BIN, 'mcp'], {
    cwd: process.cwd(),
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
  });
  const pending = new Map();
  const rl = readline.createInterface({ input: child.stdout });
  rl.on('line', (line) => {
    const msg = JSON.parse(line);
    const resolve = pending.get(msg.id);
    if (resolve) {
      pending.delete(msg.id);
      resolve(msg);
    }
  });
  const send = (payload) => {
    child.stdin.write(`${JSON.stringify(payload)}\n`);
  };
  const call = (id, method, params) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Timeout on ${method}`)), 5000);
      pending.set(id, (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      send({ jsonrpc: '2.0', id, method, params });
    });
  const close = () =>
    new Promise((resolve) => {
      child.on('exit', () => resolve());
      child.stdin.end();
    });
  return { child, send, call, close };
}

test('MCP tools/list schema stays strictly token-minimal (< 2200 bytes)', () => {
  const stats = estimateSchemaStats();
  assert.equal(stats.toolCount, 6);
  assert.ok(stats.bytes < 2200, `Schema bloated to ${stats.bytes} bytes (~${stats.approxTokens} tokens)`);
});

test('rv mcp stdio server handles full JSON-RPC lifecycle and compact tool responses', async () => {
  const srv = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html', 'x-content-type-options': 'nosniff' });
    res.end('<!DOCTYPE html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Demo</title></head><body><main><h1>Demo</h1></main></body></html>');
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${srv.address().port}`;

  const mcp = startMcp();
  try {
    // 1. Initialize handshake
    const init = await mcp.call(1, 'initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } });
    assert.equal(init.result.protocolVersion, '2025-03-26');
    assert.equal(init.result.serverInfo.name, 'russells-viber');
    assert.ok(init.result.capabilities.tools);

    // 2. Notification must not emit a response
    mcp.send({ jsonrpc: '2.0', method: 'notifications/initialized' });

    // 3. Ping & tools/list
    const ping = await mcp.call(2, 'ping');
    assert.deepEqual(ping.result, {});
    const list = await mcp.call(3, 'tools/list');
    assert.equal(list.result.tools.length, 6);
    assert.ok(JSON.stringify(list.result).length < 2200);
    for (const toolName of ['rv_scan', 'rv_roast', 'rv_ux', 'rv_protocol']) {
      const t = list.result.tools.find((x) => x.name === toolName);
      assert.equal(t?.annotations?.readOnlyHint, true, `${toolName} should declare readOnlyHint: true`);
    }

    // 4. Compact tool calls (every response concise!)
    const scan = await mcp.call(4, 'tools/call', { name: 'rv_scan', arguments: { path: 'site' } });
    assert.ok(!scan.result.isError);
    assert.match(scan.result.content[0].text, /100\/100/);
    assert.ok(scan.result.content[0].text.length < 600);

    const scanEscape = await mcp.call(13, 'tools/call', { name: 'rv_scan', arguments: { path: '../outside' } });
    assert.equal(scanEscape.result.isError, true);
    assert.match(scanEscape.result.content[0].text, /escapes project root/i);

    const style = await mcp.call(5, 'tools/call', { name: 'rv_style', arguments: { action: 'list' } });
    assert.match(style.result.content[0].text, /braun-instrument/);

    const styleEscape = await mcp.call(12, 'tools/call', { name: 'rv_style', arguments: { action: 'apply', kit: 'braun-instrument', out: '../rv-escape-test' } });
    assert.equal(styleEscape.result.isError, true);
    assert.match(styleEscape.result.content[0].text, /outside project root/i);

    const ux = await mcp.call(6, 'tools/call', { name: 'rv_ux', arguments: { path: 'site' } });
    assert.match(ux.result.content[0].text, /ghost=100\/100/);

    const uxEscape = await mcp.call(14, 'tools/call', { name: 'rv_ux', arguments: { path: '../outside' } });
    assert.equal(uxEscape.result.isError, true);
    assert.match(uxEscape.result.content[0].text, /escapes project root/i);

    const proto = await mcp.call(7, 'tools/call', { name: 'rv_protocol', arguments: { query: 'gauntlet-loop' } });
    assert.match(proto.result.content[0].text, /Zero-Mercy-Blind-Gauntlet/);

    const roast = await mcp.call(8, 'tools/call', { name: 'rv_roast', arguments: { url, allowLocal: true } });
    assert.ok(!roast.result.isError);
    assert.match(roast.result.content[0].text, /ROAST/);
    assert.ok(roast.result.content[0].text.length < 1200);

    const ckpt = await mcp.call(9, 'tools/call', { name: 'rv_checkpoint', arguments: { action: 'list' } });
    assert.ok(!ckpt.result.isError);

    // 5. Error handling: unknown method & unknown tool
    const badMethod = await mcp.call(10, 'does/not/exist');
    assert.equal(badMethod.error.code, -32601);
    const badTool = await mcp.call(11, 'tools/call', { name: 'nope', arguments: {} });
    assert.equal(badTool.result.isError, true);
  } finally {
    await mcp.close();
    await new Promise((r) => srv.close(r));
  }
});

test('rv mcp honors cwd parameter, notepadMode lock, and non-destructive installAgentMcp', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rv-mcp-cwd-'));
  try {
    fs.mkdirSync(path.join(tmp, '.viber'), { recursive: true });
    fs.writeFileSync(path.join(tmp, '.viber', 'state.json'), JSON.stringify({ notepadMode: true }));
    fs.writeFileSync(path.join(tmp, 'clean.js'), 'export const add = (a, b) => a + b;\n');

    // Spawn MCP server from os.tmpdir() — NOT inside tmp — to mimic Claude Desktop / Cursor
    const child = spawn(process.execPath, [BIN, 'mcp'], {
      cwd: os.tmpdir(),
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    const pending = new Map();
    const rl = readline.createInterface({ input: child.stdout });
    rl.on('line', (line) => {
      const msg = JSON.parse(line);
      const resolve = pending.get(msg.id);
      if (resolve) { pending.delete(msg.id); resolve(msg); }
    });
    const call = (id, method, params) => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Timeout on ${method}`)), 5000);
      pending.set(id, (msg) => { clearTimeout(timer); resolve(msg); });
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    });

    try {
      const scan = await call(1, 'tools/call', { name: 'rv_scan', arguments: { cwd: tmp, path: '.' } });
      assert.ok(!scan.result.isError);
      assert.match(scan.result.content[0].text, /100\/100/);

      const blockedStyle = await call(2, 'tools/call', { name: 'rv_style', arguments: { cwd: tmp, action: 'apply', kit: 'braun-instrument' } });
      assert.equal(blockedStyle.result.isError, true);
      assert.match(blockedStyle.result.content[0].text, /Notepad Mode is locked/i);

      const blockedCkpt = await call(3, 'tools/call', { name: 'rv_checkpoint', arguments: { cwd: tmp, action: 'save', name: 'blocked' } });
      assert.equal(blockedCkpt.result.isError, true);
      assert.match(blockedCkpt.result.content[0].text, /Notepad Mode is locked/i);
    } finally {
      await new Promise((resolve) => { child.on('exit', resolve); child.stdin.end(); });
    }

    // installAgentMcp merges without clobbering existing servers and is idempotent
    fs.writeFileSync(path.join(tmp, '.mcp.json'), JSON.stringify({ mcpServers: { other: { command: 'echo' } } }));
    const first = installAgentMcp(tmp, ['claude', 'cursor', 'gemini']);
    assert.equal(first.length, 3);
    const claudeCfg = JSON.parse(fs.readFileSync(path.join(tmp, '.mcp.json'), 'utf8'));
    assert.ok(claudeCfg.mcpServers.other, 'must preserve existing MCP servers');
    assert.deepEqual(claudeCfg.mcpServers['russells-viber'], { command: 'npx', args: ['-y', 'russells-viber', 'mcp'] });
    const second = installAgentMcp(tmp, ['claude', 'cursor', 'gemini']);
    assert.ok(second.every((r) => r.status === 'skipped'));
    const globalRes = installAgentMcp(tmp, ['claude'], { global: true });
    assert.equal(globalRes[0].status, 'overwritten');
    const claudeGlobal = JSON.parse(fs.readFileSync(path.join(tmp, '.mcp.json'), 'utf8'));
    assert.deepEqual(claudeGlobal.mcpServers['russells-viber'], { command: 'rv', args: ['mcp'] });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
