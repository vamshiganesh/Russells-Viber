import path from 'node:path';
import { PROTOCOLS } from '../protocols/registry.mjs';
import { writeFileSafe, toPosix } from '../core/fs-utils.mjs';

export const SUPPORTED_AGENTS = [
  { id: 'claude', label: 'Claude Code', files: ['CLAUDE.md', '.claude/commands/'] },
  { id: 'codex', label: 'OpenAI Codex / Universal', files: ['AGENTS.md'] },
  { id: 'cursor', label: 'Cursor', files: ['.cursor/rules/russells-viber.mdc'] },
  { id: 'copilot', label: 'GitHub Copilot', files: ['.github/copilot-instructions.md'] },
  { id: 'gemini', label: 'Gemini CLI & Antigravity', files: ['GEMINI.md', '.agents/skills/russells-viber/SKILL.md'] },
  { id: 'windsurf', label: 'Windsurf', files: ['.windsurfrules'] },
];

function coreRulebook() {
  return `# Russells-Viber — Anti-Slop Agent Protocol

> *"The viber that audits all vibers that don't audit themselves."*

## Standing Operational Laws
1. **Read First:** Before major edits, read \`goal.md\`, \`INVARIANTS.md\`, and \`NEVER_AGAIN.md\` (if present). Respect \`.viber/state.json\` — if \`notepadMode: true\`, DO NOT edit source files; only organize ideas into \`.viber/notepad.md\`.
2. **Greybox Core First:** Build the real functional loop before cosmetics. Never ship Potemkin buttons or fake placeholders (\`Lorem ipsum\`, \`John Doe\`, \`Acme Corp\`).
3. **Anti-Cliché Blacklist:** No purple/indigo/cyan gradients, no neon glow shadows, no fake glassmorphism blur-on-blur, no buzzword fluff copy (\`Supercharge\`, \`Elevate\`, \`Unlock\`, \`Seamless\`). Lock palette and type in \`tokens.json\`.
4. **Zero-Dead-Click Contract:** Every rendered button, tab, link, and control MUST execute a real action or be omitted until its milestone.
5. **Surgical Blast-Radius Diffs:** Before modifying code, state exact files touched, adjacent blast radius, and the check proving no regression.
6. **Closed-Loop Verification:** Never claim "this should work." Run builds/tests, inspect errors, and run \`viber scan\` before reporting completion.
7. **Precook Safety:** Before risky refactors, run \`viber precook <name>\` to tag a clean Git checkpoint.
8. **Secret Hygiene:** Never print API keys, tokens, credentials, or local secrets in terminal output, logs, or UI.

## 5-Step Anti-Slop Production Loop
1. **Anchor & Ban** — Taste Vector, Physical Artifact Anchor, Anti-Cliché Blacklist, \`tokens.json\`, \`INVARIANTS.md\`.
2. **Greybox Core** — Working end-to-end loop, realistic seed data, Zero-Dead-Click Contract.
3. **Build & Torture** — Closed-Loop Build-Run-Inspect, Chaos-Monkey 6-state stress pass, \`~\` Dev Tuning Panel.
4. **Subtract & Polish** — 30% UI Subtraction Pass, 100ms Tactile Feel Pass, 3-Persona Adversarial Council.
5. **Checkpoint & Handoff** — \`viber precook\`, bloat purge, \`viber handoff\` when context gets heavy.

## Quick Protocol Triggers
${PROTOCOLS.slice(0, 12).map((p) => `- \`viber prompt ${p.id}\` — ${p.title}`).join('\n')}
- Full library (${PROTOCOLS.length} protocols): run \`viber prompt list\`
`;
}

function buildClaudeCommand(protocol) {
  return `---
description: ${protocol.when}
---

# ${protocol.title}

${protocol.prompt}
`;
}

function buildCursorRule() {
  return `---
description: Russells-Viber Anti-Slop Protocol & Velocity Guardrails
globs: "**/*"
alwaysApply: true
---

${coreRulebook()}
`;
}

function buildSkillMd() {
  return `---
name: russells-viber
description: Anti-Slop Control Plane & high-velocity vibe coding protocol. Use when planning features, auditing UI/code for AI slop, running blind QA gauntlets, creating precook checkpoints, or generating session handoffs.
---

${coreRulebook()}
`;
}

const SLASH_COMMAND_IDS = [
  'master-orchestrator',
  'greybox-first',
  'anti-cliche-blacklist',
  'zero-dead-click',
  'chaos-monkey',
  'ui-subtraction',
  'tactile-feel-100ms',
  'adversarial-council',
  'gauntlet-loop',
  'pre-mortem',
  'blast-radius-diff',
  'baton-handoff',
];

export function compileAgentConfigs(rootDir, { agents = 'all', force = false } = {}) {
  const selected =
    agents === 'all'
      ? SUPPORTED_AGENTS.map((a) => a.id)
      : String(agents)
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean);

  const validSet = new Set(SUPPORTED_AGENTS.map((a) => a.id));
  const active = selected.filter((id) => validSet.has(id));
  const body = coreRulebook();
  const written = [];

  const emit = (relPath, content) => {
    const abs = path.join(rootDir, relPath);
    const res = writeFileSafe(abs, content, { force });
    written.push({ file: toPosix(relPath), status: res.status });
  };

  if (active.includes('claude')) {
    emit('CLAUDE.md', body);
    for (const id of SLASH_COMMAND_IDS) {
      const proto = PROTOCOLS.find((p) => p.id === id);
      if (proto) {
        emit(`.claude/commands/${id}.md`, buildClaudeCommand(proto));
      }
    }
  }

  if (active.includes('codex')) {
    emit('AGENTS.md', body);
  }

  if (active.includes('cursor')) {
    emit('.cursor/rules/russells-viber.mdc', buildCursorRule());
  }

  if (active.includes('copilot')) {
    emit('.github/copilot-instructions.md', body);
  }

  if (active.includes('gemini')) {
    emit('GEMINI.md', body);
    emit('.agents/skills/russells-viber/SKILL.md', buildSkillMd());
  }

  if (active.includes('windsurf')) {
    emit('.windsurfrules', body);
  }

  return { agents: active, files: written };
}
