import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { installAgentHooks, detectAgentHooks } from '../src/protocols/hooks.mjs';

const BIN = path.resolve('bin/viber.mjs');

function runCli(args, cwd, stdin = '') {
  return spawnSync(process.execPath, [BIN, ...args], {
    cwd,
    input: stdin,
    encoding: 'utf8',
    windowsHide: true,
    env: { ...process.env, NO_COLOR: '1' },
  });
}

function git(args, cwd) {
  return spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
}

test('installAgentHooks merges non-destructively and is idempotent across Claude, Cursor, Gemini', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'viber-hooks-'));
  try {
    fs.mkdirSync(path.join(tmp, '.claude'), { recursive: true });
    fs.writeFileSync(
      path.join(tmp, '.claude', 'settings.json'),
      JSON.stringify({ permissions: { allow: ['Bash'] }, hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo user-hook' }] }] } }),
    );

    installAgentHooks(tmp, ['claude', 'cursor', 'gemini']);
    installAgentHooks(tmp, ['claude', 'cursor', 'gemini']); // idempotent second pass

    const claude = JSON.parse(fs.readFileSync(path.join(tmp, '.claude', 'settings.json'), 'utf8'));
    assert.deepEqual(claude.permissions.allow, ['Bash']);
    assert.equal(claude.hooks.Stop.length, 2, 'must preserve user hook and not duplicate viber hook');

    const cursor = JSON.parse(fs.readFileSync(path.join(tmp, '.cursor', 'hooks.json'), 'utf8'));
    assert.equal(cursor.version, 1);
    assert.equal(cursor.hooks.stop.length, 1);

    const gemini = JSON.parse(fs.readFileSync(path.join(tmp, '.gemini', 'settings.json'), 'utf8'));
    assert.equal(gemini.hooks.AfterAgent.length, 1);
    assert.equal(gemini.hooks.BeforeTool.length, 1);
    const launcherSrc = fs.readFileSync(path.join(tmp, '.viber', 'run-gate.mjs'), 'utf8');
    assert.match(launcherSrc, /shell:\s*isWin/);

    assert.deepEqual(detectAgentHooks(tmp).sort(), ['claude', 'cursor', 'gemini']);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('rv gate blocks defects in Claude/Cursor/Gemini formats, honors circuit breakers, and enforces notepad lock', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'viber-gate-'));
  try {
    assert.equal(git(['init', '-b', 'main'], tmp).status, 0);
    git(['config', 'user.email', 'test@example.com'], tmp);
    git(['config', 'user.name', 'Gate Tester'], tmp);

    runCli(['init', '--ide', 'claude,cursor,gemini'], tmp);
    fs.writeFileSync(path.join(tmp, 'clean.js'), 'export const sum = (a, b) => a + b;\n');
    git(['add', 'clean.js'], tmp);
    git(['commit', '-m', 'init'], tmp);

    // Passing state
    const passRes = runCli(['gate', '--format', 'gemini'], tmp);
    assert.equal(passRes.status, 0);
    assert.equal(JSON.parse(passRes.stdout).decision, 'allow');

    // Introduce real security defect
    fs.writeFileSync(path.join(tmp, 'bad.js'), 'export function run(x) { return eval(x); }\n');

    // Claude block format
    const claudeRes = runCli(['gate', '--format', 'claude', '--max-retries', '2'], tmp);
    assert.equal(claudeRes.status, 0);
    const claudeJson = JSON.parse(claudeRes.stdout);
    assert.equal(claudeJson.decision, 'block');
    assert.match(claudeJson.reason, /GOBLIN-001/);

    // Cursor followup_message format (attempt 2/2)
    const cursorRes = runCli(['gate', '--format', 'cursor', '--max-retries', '2'], tmp);
    assert.equal(cursorRes.status, 0);
    assert.match(JSON.parse(cursorRes.stdout).followup_message, /GOBLIN-001/);

    // Circuit breaker triggers on 3rd call (max-retries 2 reached) -> allows stop
    const breakerRes = runCli(['gate', '--format', 'claude', '--max-retries', '2'], tmp);
    assert.equal(breakerRes.status, 0);
    assert.equal(breakerRes.stdout.trim(), '');

    // stop_hook_active: true bypasses immediately
    const activeRes = runCli(['gate', '--format', 'claude'], tmp, JSON.stringify({ stop_hook_active: true }));
    assert.equal(activeRes.status, 0);
    assert.equal(activeRes.stdout.trim(), '');

    // Notepad lock blocks source edits, allows .viber/notepad.md itself
    runCli(['notepad', 'on'], tmp);
    const npClaude = runCli(
      ['gate', '--format', 'claude', '--check-notepad'],
      tmp,
      JSON.stringify({ tool_input: { file_path: 'src/app.js' } }),
    );
    assert.equal(npClaude.status, 2);
    assert.match(npClaude.stderr, /Notepad Mode is LOCKED/);

    const npSelfAllow = runCli(
      ['gate', '--format', 'claude', '--check-notepad'],
      tmp,
      JSON.stringify({ tool_input: { file_path: path.join(tmp, '.viber', 'notepad.md') } }),
    );
    assert.equal(npSelfAllow.status, 0);

    const npGemini = runCli(
      ['gate', '--format', 'gemini', '--check-notepad'],
      tmp,
      JSON.stringify({ tool_input: { path: 'src/app.js' } }),
    );
    assert.equal(npGemini.status, 0);
    assert.equal(JSON.parse(npGemini.stdout).decision, 'deny');
    runCli(['notepad', 'off'], tmp);

    // --strict-craft MUST block failing craftScore even when overall score >= 85
    fs.unlinkSync(path.join(tmp, 'bad.js'));
    fs.writeFileSync(path.join(tmp, 'slop.css'), '.x { background: linear-gradient(90deg, #6366f1, #8b5cf6); }\n');
    const strictCraftRes = runCli(['gate', '--strict-craft', '--json'], tmp);
    assert.equal(strictCraftRes.status, 1, 'Expected --strict-craft to block purple gradient');
    const scJson = JSON.parse(strictCraftRes.stdout);
    assert.equal(scJson.ok, false);
    assert.ok(scJson.craftScore < 85);

    // --strict-craft MUST also block failing securityScore even if overall score >= 85
    fs.unlinkSync(path.join(tmp, 'slop.css'));
    fs.writeFileSync(path.join(tmp, 'dead.html'), '<button onclick="">Go</button>\n<script>try{a()}catch{}</script>\n');
    const strictSecRes = runCli(['gate', '--strict-craft', '--json'], tmp);
    assert.equal(strictSecRes.status, 1, 'Expected --strict-craft to block security/dead-click failure');
    assert.equal(JSON.parse(strictSecRes.stdout).ok, false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('unborn Git repo (no HEAD commit yet) still gates staged files', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'viber-unborn-'));
  try {
    assert.equal(git(['init', '-b', 'main'], tmp).status, 0);
    fs.writeFileSync(path.join(tmp, 'ui.js'), 'export function f(x) { return eval(x); }\n');
    git(['add', 'ui.js'], tmp);

    const res = runCli(['gate', '--json'], tmp);
    assert.equal(res.status, 1);
    const data = JSON.parse(res.stdout);
    assert.equal(data.ok, false);
    assert.ok(data.findings.some((f) => f.ruleId === 'GOBLIN-001'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
