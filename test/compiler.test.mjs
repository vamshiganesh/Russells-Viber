import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compileAgentConfigs } from '../src/protocols/compiler.mjs';
import { PROTOCOLS, PHASES, findProtocol, searchProtocols } from '../src/protocols/registry.mjs';

test('protocol registry has unique ids and valid phases', () => {
  const ids = new Set();
  const phaseIds = new Set(PHASES.map((p) => p.id));
  for (const p of PROTOCOLS) {
    assert.ok(!ids.has(p.id), `Duplicate id: ${p.id}`);
    ids.add(p.id);
    assert.ok(phaseIds.has(p.phase), `Invalid phase: ${p.phase}`);
    assert.ok(p.prompt.length > 40, `Prompt too short: ${p.id}`);
  }
  assert.equal(findProtocol('gauntlet-loop')?.id, 'gauntlet-loop');
  assert.ok(searchProtocols('chaos').length >= 1);
});

test('compiles native configs for all 6 agent targets', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'viber-compiler-'));
  try {
    const res = compileAgentConfigs(tmp, { agents: 'all', force: true });
    assert.equal(res.agents.length, 6);
    assert.ok(fs.existsSync(path.join(tmp, 'CLAUDE.md')));
    assert.ok(fs.existsSync(path.join(tmp, 'AGENTS.md')));
    assert.ok(fs.existsSync(path.join(tmp, '.cursor/rules/russells-viber.mdc')));
    assert.ok(fs.existsSync(path.join(tmp, '.github/copilot-instructions.md')));
    assert.ok(fs.existsSync(path.join(tmp, 'GEMINI.md')));
    assert.ok(fs.existsSync(path.join(tmp, '.agents/skills/russells-viber/SKILL.md')));
    assert.ok(fs.existsSync(path.join(tmp, '.windsurfrules')));
    assert.ok(fs.existsSync(path.join(tmp, '.claude/commands/gauntlet-loop.md')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
