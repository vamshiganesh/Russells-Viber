import path from 'node:path';
import { findProjectRoot, exists } from '../core/fs-utils.mjs';
import { isGitRepo, listPrecookTags } from '../core/git.mjs';
import { loadState, CONFIG_FILE } from '../core/config.mjs';
import { isHookInstalled } from './hook.mjs';
import { header, c, padRight } from '../core/ui.mjs';

export function runDoctor(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const state = loadState(rootDir);
  const hookReady = isGitRepo(rootDir) && isHookInstalled(rootDir);
  const hasConfig = exists(path.join(rootDir, CONFIG_FILE));
  const hasIgnore = exists(path.join(rootDir, '.viberignore'));

  const checks = [
    ['Node.js >= 20', Number(process.versions.node.split('.')[0]) >= 20, process.version],
    ['Git repository', isGitRepo(rootDir), isGitRepo(rootDir) ? 'detected' : 'not initialized'],
    ['goal.md anchor', exists(path.join(rootDir, 'goal.md')), 'north star & taste vector'],
    ['INVARIANTS.md', exists(path.join(rootDir, 'INVARIANTS.md')), 'architectural laws'],
    ['tokens.json', exists(path.join(rootDir, 'tokens.json')), 'design token contract'],
    ['design_rules.md', exists(path.join(rootDir, 'design_rules.md')), 'anti-cliché blacklist'],
    ['todo.md / done.md', exists(path.join(rootDir, 'todo.md')) && exists(path.join(rootDir, 'done.md')), 'memory ledger'],
    ['Precook tags', listPrecookTags(rootDir).length > 0, `${listPrecookTags(rootDir).length} tag(s)`],
  ];

  console.log(header('Workspace Doctor', path.basename(rootDir)));
  let passed = 0;
  for (const [label, ok, detail] of checks) {
    if (ok) passed += 1;
    const icon = ok ? c.ok('PASS') : c.warn('MISS');
    console.log(`  ${icon}  ${padRight(label, 20)} ${c.muted(detail)}`);
  }

  console.log('');
  const scanInfo = state.lastScan ? `${state.lastScan.score}/100 (${state.lastScan.grade})` : 'none';
  console.log(`  Readiness: ${c.bold(`${passed}/${checks.length}`)}  ·  Notepad: ${state.notepadMode ? c.accent('LOCKED') : c.ok('UNLOCKED')}  ·  Hook: ${hookReady ? c.ok('ON') : c.muted('OFF')}  ·  Last scan: ${scanInfo}`);
  console.log(`  Config: ${hasConfig ? CONFIG_FILE : 'defaults'}  ·  Ignore: ${hasIgnore ? '.viberignore' : 'none'}  ·  Gauntlet runs: ${state.gauntletRuns || 0}`);
  if (passed < checks.length) {
    console.log(`  ${c.muted('Fix missing anchors with:')} ${c.accent('viber init')}`);
  }
  console.log('');
  return 0;
}
