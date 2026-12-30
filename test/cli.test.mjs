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

    // 1. Init (clean .viber/ default + explicit --ide)
    const initRes = runCli(['init', '--ide', 'claude,codex'], tmp);
    assert.equal(initRes.status, 0, initRes.stderr);
    assert.ok(fs.existsSync(path.join(tmp, '.viber/goal.md')));
    assert.ok(fs.existsSync(path.join(tmp, '.viber/INVARIANTS.md')));
    assert.ok(fs.existsSync(path.join(tmp, '.viber/tokens.json')));
    assert.ok(!fs.existsSync(path.join(tmp, 'goal.md')), 'Default init must keep root clean');
    assert.ok(fs.existsSync(path.join(tmp, 'CLAUDE.md')));
    assert.ok(fs.existsSync(path.join(tmp, 'AGENTS.md')));
    assert.ok(!fs.existsSync(path.join(tmp, '.windsurfrules')), '--ide must only generate requested agents');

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

    // 8. Final-Boss ship gates: ghost, drill (--runbook), cut
    fs.writeFileSync(path.join(tmp, 'index.html'), '<html><body><img src="x.png"><button>Go</button><div onclick="x()"></div></body></html>');
    fs.writeFileSync(path.join(tmp, 'api.js'), 'export async function load() { try { return await fetch("/x"); } catch {} }');

    const ghostRes = runCli(['ghost', tmp], tmp);
    assert.equal(ghostRes.status, 0);
    assert.match(ghostRes.stdout, /GHOST-USER SWARM/i);
    assert.ok(fs.existsSync(path.join(tmp, '.viber/ghost-swarm.md')));

    const drillRes = runCli(['drill', tmp, '--runbook'], tmp);
    assert.equal(drillRes.status, 0);
    assert.match(drillRes.stdout, /OUTAGE DRILL/i);
    assert.match(drillRes.stdout, /RUNBOOK\.md\s+PRESENT/);
    assert.ok(fs.existsSync(path.join(tmp, 'RUNBOOK.md')));

    fs.mkdirSync(path.join(tmp, 'sub'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'sub', 'ok.js'), 'export const ok = 1;\n');
    const subDrill = runCli(['drill', path.join(tmp, 'sub')], tmp);
    assert.equal(subDrill.status, 0);
    assert.match(subDrill.stdout, /RUNBOOK\.md\s+PRESENT/);

    const cutRes = runCli(['cut', tmp], tmp);
    assert.equal(cutRes.status, 0);
    assert.match(cutRes.stdout, /GUILLOTINE/i);
    assert.ok(fs.existsSync(path.join(tmp, '.viber/guillotine-report.md')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('v1.1 regression suite: precook SHA, .viber ignore, safe hook, staged commit + rollback, diff, sarif, viberrc', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'viber-v11-'));
  try {
    assert.equal(git(['init', '-b', 'main'], tmp).status, 0);
    git(['config', 'user.email', 'test@example.com'], tmp);
    git(['config', 'user.name', 'Viber Tester'], tmp);

    assert.equal(runCli(['init'], tmp).status, 0);
    assert.equal(runCli(['showroom'], tmp).status, 0);
    assert.equal(runCli(['styles'], tmp).status, 0);

    // .viber/ artifacts (61+ hex colors in style-matrix.html) must not tank repo score
    const cleanScan = runCli(['scan', '.', '--strict', '--min', '95', '--no-state'], tmp);
    assert.equal(cleanScan.status, 0, cleanScan.stdout + cleanScan.stderr);
    assert.match(cleanScan.stdout, /100\/100/);

    // precook list must show dereferenced commit SHA, not annotated tag object SHA
    assert.equal(runCli(['precook', 'baseline'], tmp).status, 0);
    const headShort = git(['rev-parse', '--short', 'HEAD'], tmp).stdout.trim();
    const listOut = runCli(['precook', 'list'], tmp).stdout;
    assert.ok(listOut.includes(headShort), `Expected precook list to include commit SHA ${headShort}, got:\n${listOut}`);
    const tag = listOut.match(/precook-baseline-\S+/)[0];
    const committedFiles = git(['show', '--name-only', '--pretty=', tag], tmp).stdout;
    assert.ok(!committedFiles.includes('.viber/'), `precook must not commit ephemeral .viber/ files, got:\n${committedFiles}`);

    // hook install must refuse overwriting a foreign hook without --force
    const hookPath = path.join(tmp, '.git/hooks/pre-commit');
    fs.writeFileSync(hookPath, '#!/bin/sh\necho custom-hook\n', { mode: 0o755 });
    const refused = runCli(['hook', 'install'], tmp);
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /REFUSED/);
    assert.match(fs.readFileSync(hookPath, 'utf8'), /custom-hook/);

    // --force backs up previous hook and installs viber staged/stateless hook
    const forced = runCli(['hook', 'install', '--force'], tmp);
    assert.equal(forced.status, 0, forced.stderr);
    assert.ok(fs.existsSync(`${hookPath}.viber-backup`));
    assert.match(fs.readFileSync(hookPath, 'utf8'), /--staged --no-state/);

    // Sloppy file triggers hints, --calm strips codenames, --diff & --sarif work
    fs.mkdirSync(path.join(tmp, 'src'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'src/bad.js'), 'const out = eval(input);\n');
    const diffScan = runCli(['scan', '--diff', '--no-state'], tmp);
    assert.match(diffScan.stdout, /GOBLIN-001/);
    assert.match(diffScan.stdout, /→ Ban eval/);

    const calmScan = runCli(['scan', '--diff', '--calm', '--no-state'], tmp);
    assert.match(calmScan.stdout, /CODE QUALITY AUDIT/);
    assert.ok(!calmScan.stdout.includes('[Paranoid-Goblin]'), '--calm must strip codename prefixes');

    fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ name: 'calm-test', dependencies: {} }));
    const calmDeps = runCli(['deps', '--calm'], tmp);
    assert.match(calmDeps.stdout, /DEPENDENCY AUDIT/);
    assert.ok(!calmDeps.stdout.includes('SLOP-SQUAT SWATTER'), '--calm deps must use plain heading');

    const sarifRes = runCli(['scan', '--diff', '--sarif', '--no-state'], tmp);
    const sarif = JSON.parse(sarifRes.stdout);
    assert.equal(sarif.version, '2.1.0');
    assert.equal(sarif.runs[0].results.length, 1);

    // .viberrc.json ignoreRules lets teams tune rules explicitly
    fs.writeFileSync(path.join(tmp, '.viberrc.json'), JSON.stringify({ ignoreRules: ['GOBLIN-001'] }));
    const ignoredRes = runCli(['scan', '--diff', '--quiet', '--no-state'], tmp);
    assert.match(ignoredRes.stdout, /100\/100/);
    fs.unlinkSync(path.join(tmp, '.viberrc.json'));

    // Staged clean commit leaves tracked tree clean so precook rollback succeeds immediately
    fs.writeFileSync(path.join(tmp, 'src/good.js'), 'export const sum = (a, b) => a + b;\n');
    fs.unlinkSync(path.join(tmp, 'src/bad.js'));
    git(['add', 'src/good.js'], tmp);
    const commitRes = git(['commit', '-m', 'add clean helper'], tmp);
    assert.equal(commitRes.status, 0, commitRes.stderr);
    assert.equal(git(['status', '--porcelain', '--', '.', ':!.viber', ':!package.json'], tmp).stdout.trim(), '');

    fs.unlinkSync(path.join(tmp, 'package.json'));
    const rb = runCli(['precook', 'rollback', tag], tmp);
    assert.equal(rb.status, 0, rb.stderr);
    assert.match(rb.stdout, /SAFE/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
