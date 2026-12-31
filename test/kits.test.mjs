import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { DESIGN_KITS, buildKitCss, buildKitBrief, buildKitTokens } from '../src/styles/kits.mjs';
import { scanCodeText } from '../src/core/scanner.mjs';

const BIN = path.resolve('bin/viber.mjs');

test('all 6 physical-artifact design kits score zero defects under scanner', () => {
  assert.equal(DESIGN_KITS.length, 6);
  for (const kit of DESIGN_KITS) {
    const css = buildKitCss(kit);
    const findings = scanCodeText(css, `${kit.id}.css`);
    assert.equal(
      findings.length,
      0,
      `Kit ${kit.id} triggered defects: ${findings.map((f) => `${f.ruleId}@${f.line}`).join(', ')}`,
    );
    const tokens = buildKitTokens(kit);
    assert.equal(tokens.archetype, kit.id);
    assert.match(buildKitBrief(kit), new RegExp(kit.name));
  }
});

test('rv style list and apply emit tokens.json, design-system.css, and STYLE_BRIEF.md', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'viber-style-'));
  try {
    fs.mkdirSync(path.join(tmp, '.viber'), { recursive: true });
    const listRes = spawnSync(process.execPath, [BIN, 'style', 'list', '--json'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(listRes.status, 0);
    assert.equal(JSON.parse(listRes.stdout).length, 6);

    const applyRes = spawnSync(process.execPath, [BIN, 'style', 'apply', 'braun-instrument'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(applyRes.status, 0, applyRes.stderr);
    assert.ok(fs.existsSync(path.join(tmp, '.viber/design/tokens.json')));
    assert.ok(fs.existsSync(path.join(tmp, '.viber/design/design-system.css')));
    assert.ok(fs.existsSync(path.join(tmp, '.viber/design/STYLE_BRIEF.md')));
    assert.ok(fs.existsSync(path.join(tmp, '.viber/tokens.json')));

    const state = JSON.parse(fs.readFileSync(path.join(tmp, '.viber/state.json'), 'utf8'));
    assert.equal(state.styleLocked, 'braun-instrument');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
