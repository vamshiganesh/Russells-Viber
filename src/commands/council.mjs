import path from 'node:path';
import { findProjectRoot, readTextSafe, writeFileSafe } from '../core/fs-utils.mjs';
import { scanDirectory } from '../core/scanner.mjs';
import { loadState, saveState } from '../core/config.mjs';
import { header, c } from '../core/ui.mjs';

export function runCouncil(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const target = path.resolve(rootDir, args.target || '.');
  const outRel = args.out || '.viber/council-packet.md';
  const outPath = path.resolve(rootDir, outRel);

  const report = scanDirectory(target);
  const state = loadState(rootDir);
  saveState(rootDir, { gauntletRuns: (state.gauntletRuns || 0) + 1 });

  const rootInv = path.join(rootDir, 'INVARIANTS.md');
  const invariants = readTextSafe(rootInv) || readTextSafe(path.join(rootDir, '.viber', 'INVARIANTS.md'), 'No INVARIANTS.md found.');
  const topFindings = report.findings.slice(0, 8);

  const packet = `# Blind Adversarial Council Packet (Fresh Context Only)

> **CRITICAL:** Run this inside a brand-new agent chat or isolated subagent with **zero prior conversation history** to eliminate confirmation bias and sycophancy.

## Target Under Audit
- Path: \`${report.target}\`
- Automated Anti-Slop Score: **${report.score}/100 (${report.grade}) — ${report.verdict}**
- Files Scanned: ${report.scannedFiles} (${report.totalLines} lines)

## Automated Defects Pre-Flagged
${topFindings.length ? topFindings.map((f) => `- **${f.ruleId}** (\`${f.severity}\`): ${f.title} at \`${f.file}:${f.line}\``).join('\n') : '- None flagged statically. Hunt harder for UX, taste, and runtime logic flaws.'}

## Project Invariants
${invariants.trim()}

---

## Your Assignment: 3-Persona Adversarial Council
Drop ALL encouragement and grade inflation. Return ONLY structured JSON or crisp bullets:

1. **Ruthless Design Director** — Attack visual hierarchy, spacing, typography, clichés, and anything that reads as generic AI output.
2. **Skeptical First-Time User** — Identify every confusing label, dead control, awkward flow, or moment of friction in the first 30 seconds.
3. **Principal Engineer** — Hunt brittle state, race conditions, security leaks, error handling gaps, and performance bottlenecks.

### Required Output Format
- **Honest Score (1–10, no grade inflation):**
- **Top 6 High-Impact Consensus Fixes** (ordered by severity: blockers first, feel second):
- **Circuit Breaker:** Repeat blind loop max 3 times. Stop when zero critical defects remain.
`;

  writeFileSafe(outPath, packet, { force: true });
  console.log(header('Adversarial Council Packet Ready', outRel));
  console.log(`  ${c.ok('WROTE')}   ${outPath}`);
  console.log(`  ${c.muted('SCORE  ')} ${report.score}/100 (${report.grade}) · ${report.findings.length} static defects embedded`);
  console.log(`  ${c.muted('GAUNTLET')} Run #${(state.gauntletRuns || 0) + 1} — open this file in a FRESH agent session.\n`);
  return 0;
}
