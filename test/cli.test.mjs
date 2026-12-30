import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const BIN = path.resolve('bin/viber.mjs');

function runCli(args, cwd) {
  return spawnSync(process.execPath, [BIN, ...args], {
    cwd,
    encoding: 'utf8',
    windowsHide: true,
    env: { ...process.env, NO_COLOR: '1' },
  });
}

function git(args, cwd) {
  return spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
}

test('end-to-end CLI lifecycle in isolated git repo', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'viber-cli-'));
  try {
    assert.equal(git(['init', '-b', 'main'], tmp).status, 0);
    git(['config', 'user.email', 'test@example.com'], tmp);
    git(['config', 'user.name', 'Viber Tester'], tmp);

    // 1. Init
    const initRes = runCli(['init'], tmp);
    assert.equal(initRes.status, 0, initRes.stderr);
    assert.ok(fs.existsSync(path.join(tmp, 'goal.md')));
    assert.ok(fs.existsSync(path.join(tmp, 'INVARIANTS.md')));
    assert.ok(fs.existsSync(path.join(tmp, 'tokens.json')));
    assert.ok(fs.existsSync(path.join(tmp, 'CLAUDE.md')));

    // 2. Precook save & list
    const saveRes = runCli(['precook', 'alpha'], tmp);
    assert.equal(saveRes.status, 0, saveRes.stderr);
    const listRes = runCli(['precook', 'list'], tmp);
    assert.match(listRes.stdout, /precook-alpha-/);

    // 3. Notepad lock + add + status + unlock
    assert.equal(runCli(['notepad', 'on'], tmp).status, 0);
    assert.equal(runCli(['notepad', 'add', 'Ship keyboard palette'], tmp).status, 0);
    const npStatus = runCli(['notepad', 'status'], tmp);
    assert.match(npStatus.stdout, /LOCKED/);
    assert.match(npStatus.stdout, /Ship keyboard palette/);
    assert.equal(runCli(['notepad', 'off'], tmp).status, 0);

    // 4. Handoff & council packets
    assert.equal(runCli(['handoff'], tmp).status, 0);
    assert.ok(fs.existsSync(path.join(tmp, 'HANDOFF.md')));
    assert.equal(runCli(['council'], tmp).status, 0);
    assert.ok(fs.existsSync(path.join(tmp, '.viber/council-packet.md')));

    // 5. Showroom & 10-Style matrix
    assert.equal(runCli(['showroom'], tmp).status, 0);
    assert.ok(fs.existsSync(path.join(tmp, '.viber/showroom.html')));
    assert.ok(fs.existsSync(path.join(tmp, '.viber/tuning-panel.js')));
    assert.equal(runCli(['styles'], tmp).status, 0);
    assert.ok(fs.existsSync(path.join(tmp, '.viber/style-matrix.html')));

    // 6. Hook install / status / remove
    assert.equal(runCli(['hook', 'install'], tmp).status, 0);
    assert.match(runCli(['hook', 'status'], tmp).stdout, /INSTALLED/);
    assert.equal(runCli(['hook', 'remove'], tmp).status, 0);

    // 7. Doctor, deps (Slop-Squat Swatter) & prompt lookup
    const docRes = runCli(['doctor'], tmp);
    assert.equal(docRes.status, 0);
    assert.match(docRes.stdout, /8\/8/);
    assert.match(runCli(['prompt', 'anti-cliche-blacklist'], tmp).stdout, /Anti-Cliché Blacklist/);
    assert.match(runCli(['prompt', 'bouncer-amnesia'], tmp).stdout, /Operation-No-Sneak-Peek/);
    assert.match(runCli(['prompt', 'thunderdome'], tmp).stdout, /Gladiator-Thunderdome/);

    fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({
      name: 'demo-app',
      dependencies: { 'fake-hallucinated-pkg': '*' },
      scripts: { postinstall: 'echo hi' },
    }));
    const depsRes = runCli(['deps'], tmp);
    assert.equal(depsRes.status, 0);
    assert.match(depsRes.stdout, /SLOP-SQUAT SWATTER/i);
    assert.match(depsRes.stdout, /Unpinned version/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
