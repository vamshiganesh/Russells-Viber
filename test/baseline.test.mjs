import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const BIN = path.resolve('bin/viber.mjs');

function runCli(args, cwd) {
  return spawnSync(process.execPath, [BIN, ...args], {
    cwd,
    encoding: 'utf8',
    windowsHide: true,
  });
}

function initTempGitRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rv-baseline-'));
  execFileSync('git', ['init', '-b', 'main'], { cwd: dir });
  execFileSync('git', ['config', 'user.name', 'Tester'], { cwd: dir });
  execFileSync('git', ['config', 'user.email', 'tester@example.com'], { cwd: dir });
  fs.mkdirSync(path.join(dir, '.viber'), { recursive: true });
  return dir;
}

test('brownfield baseline suppresses frozen debt, catches new duplicates, and integrates with rv gate', () => {
  const dir = initTempGitRepo();
  try {
    const legacyFile = path.join(dir, 'legacy.js');
    fs.writeFileSync(legacyFile, 'export function load() { try { return 1; } catch {} }\nexport function render(el, v) { el.innerHTML = v; }\n');
    execFileSync('git', ['add', 'legacy.js'], { cwd: dir });
    execFileSync('git', ['commit', '-m', 'legacy'], { cwd: dir });

    // 1. Before baseline: findings exist
    const raw = JSON.parse(runCli(['scan', '.', '--security-only', '--no-state', '--json'], dir).stdout);
    assert.equal(raw.findings.length, 2);
    assert.ok(raw.score < 85);

    // 2. Save baseline
    const saveRes = runCli(['scan', '.', '--security-only', '--save-baseline', '--json'], dir);
    assert.equal(saveRes.status, 0);
    assert.equal(JSON.parse(saveRes.stdout).count, 2);
    assert.ok(fs.existsSync(path.join(dir, '.viber', 'baseline.json')));

    // 3. Re-scan automatically suppresses baseline -> 100/100 A+
    const clean = JSON.parse(runCli(['scan', '.', '--security-only', '--no-state', '--json'], dir).stdout);
    assert.equal(clean.findings.length, 0);
    assert.equal(clean.baselineSuppressed, 2);
    assert.equal(clean.score, 100);
    assert.equal(clean.grade, 'A+');

    // 4. --no-baseline still shows all pre-existing findings
    const bypass = JSON.parse(runCli(['scan', '.', '--security-only', '--no-baseline', '--no-state', '--json'], dir).stdout);
    assert.equal(bypass.findings.length, 2);
    assert.equal(bypass.baselineSuppressed, 0);

    // 5. Modify legacy.js without adding new defects -> rv gate passes automatically via baseline
    fs.writeFileSync(legacyFile, 'export function load() { try { return 1; } catch {} }\nexport function render(el, v) { el.innerHTML = v; }\nexport const ok = true;\n');
    const gatePass = JSON.parse(runCli(['gate', '--json'], dir).stdout);
    assert.equal(gatePass.ok, true);

    // 6. Add a SECOND empty catch block with identical excerpt -> frequency-aware baseline catches the new one!
    fs.appendFileSync(legacyFile, 'export function load2() { try { return 2; } catch {} }\n');
    const withNew = JSON.parse(runCli(['scan', '.', '--security-only', '--no-state', '--json'], dir).stdout);
    assert.equal(withNew.baselineSuppressed, 2);
    assert.equal(withNew.findings.length, 1);
    assert.equal(withNew.findings[0].ruleId, 'HYG-001');

    // 7. --clear-baseline removes baseline file cleanly
    const clr = runCli(['scan', '.', '--clear-baseline'], dir);
    assert.equal(clr.status, 0);
    assert.ok(!fs.existsSync(path.join(dir, '.viber', 'baseline.json')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rv scan --history catches secrets deleted in later commits and masks raw values', () => {
  const dir = initTempGitRepo();
  try {
    const fakeAws = 'AKIA' + '1234567890ABCDEF';
    const appFile = path.join(dir, 'config.js');
    fs.writeFileSync(appFile, `export const key = "${fakeAws}";\n`);
    execFileSync('git', ['add', 'config.js'], { cwd: dir });
    execFileSync('git', ['commit', '-m', 'oops leaked key'], { cwd: dir });

    // Remove the key in commit #2
    fs.writeFileSync(appFile, 'export const key = process.env.AWS_KEY;\n');
    execFileSync('git', ['add', 'config.js'], { cwd: dir });
    execFileSync('git', ['commit', '-m', 'remove leaked key'], { cwd: dir });

    // Current working tree is clean, but --history=10 catches the deleted secret
    const res = runCli(['scan', '--history=10', '--json'], dir);
    assert.equal(res.status, 1, 'History scan must exit 1 when leaked key exists in history');
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.commitsScanned, 2);
    assert.equal(parsed.findings.length, 1);
    assert.equal(parsed.findings[0].ruleId, 'SEC-002');
    assert.ok(!res.stdout.includes(fakeAws), 'Raw secret MUST NEVER appear in stdout');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
