import path from 'node:path';
import { findProjectRoot, readTextSafe, writeFileSafe, exists } from '../core/fs-utils.mjs';
import { getBranch, getRecentCommits, getStatusShort, isGitRepo } from '../core/git.mjs';
import { loadState } from '../core/config.mjs';
import { header, c } from '../core/ui.mjs';

function readAnchor(rootDir, rel) {
  const rootPath = path.join(rootDir, rel);
  if (exists(rootPath)) return readTextSafe(rootPath);
  return readTextSafe(path.join(rootDir, '.viber', rel));
}

function extractBulletLines(md, limit = 5) {
  return String(md || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[-*]\s+/.test(l) || /^\d+\.\s+/.test(l))
    .slice(0, limit);
}

export function runHandoff(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const outRel = args.out || 'HANDOFF.md';
  const outPath = path.resolve(rootDir, outRel);

  const state = loadState(rootDir);
  const branch = isGitRepo(rootDir) ? getBranch(rootDir) : 'no-git';
  const commits = isGitRepo(rootDir) ? getRecentCommits(rootDir, 5) : [];
  const dirty = isGitRepo(rootDir) ? getStatusShort(rootDir) : [];

  const invariants = extractBulletLines(readAnchor(rootDir, 'INVARIANTS.md'), 5);
  const todos = extractBulletLines(readAnchor(rootDir, 'todo.md'), 5).filter((l) => !l.includes('[x]'));
  const neverAgain = extractBulletLines(readAnchor(rootDir, 'NEVER_AGAIN.md'), 4);

  const scanLine = state.lastScan
    ? `${state.lastScan.score}/100 (${state.lastScan.grade}) · ${state.lastScan.findings} findings`
    : 'Not scanned yet (run `viber scan`)';

  const lines = [
    '# HANDOFF.md — Baton Reset Packet',
    '',
    `Generated: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · Branch: \`${branch}\` · Last Scan: **${scanLine}**`,
    '',
    '## 1. Current State',
    `- Uncommitted paths: **${dirty.length}**${dirty.length ? ` (${dirty.slice(0, 5).map((s) => s.trim()).join(', ')})` : ''}`,
    `- Notepad lock: **${state.notepadMode ? 'LOCKED (do not edit)' : 'UNLOCKED'}**`,
    ...(commits.length ? ['- Recent commits:', ...commits.map((cm) => `  - \`${cm}\``)] : []),
    '',
    '## 2. Active Invariants (Do Not Violate)',
    ...(invariants.length ? invariants : ['- Read `INVARIANTS.md` before modifying code.']),
    '',
    '## 3. Landmines / Never Do Again',
    ...(neverAgain.length ? neverAgain : ['- No empty click handlers, placeholder data, or unrelated file rewrites.']),
    '',
    '## 4. Exact Next Priorities',
    ...(todos.length ? todos.slice(0, 3) : ['- Check `todo.md` and pick the highest Token-ROI item.']),
    '',
    '## Boot Instruction for Fresh Agent',
    '> Read `goal.md`, `INVARIANTS.md`, and this file only. Ignore prior chat history. Run a 3-part Blast-Radius Plan before editing, then verify with `viber scan`.',
    '',
  ];

  const content = lines.join('\n');
  writeFileSafe(outPath, content, { force: true });

  console.log(header('Baton Handoff Generated', outRel));
  console.log(`  ${c.ok('WROTE')} ${outPath}`);
  console.log(`  ${c.muted('WORDS')} ${content.split(/\s+/).filter(Boolean).length} (budget: <400 words)`);
  console.log(`  ${c.muted('TIP  ')} Start a fresh agent chat and paste: "Boot from ${outRel}"\n`);
  return 0;
}
