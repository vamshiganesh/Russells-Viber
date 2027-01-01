import path from 'node:path';
import { writeFileSafe, writeJsonSafe, findProjectRoot, exists, toPosix } from '../core/fs-utils.mjs';
import { saveState } from '../core/config.mjs';
import { compileAgentConfigs } from '../protocols/compiler.mjs';
import { installAgentHooks, installAgentMcp } from '../protocols/hooks.mjs';
import {
  TEMPLATE_GOAL,
  TEMPLATE_INVARIANTS,
  TEMPLATE_DESIGN_RULES,
  TEMPLATE_TODO,
  TEMPLATE_DONE,
  TEMPLATE_NEVER_AGAIN,
  TEMPLATE_TOKENS,
} from '../templates/files.mjs';
import { header, c, padRight } from '../core/ui.mjs';

function detectAgents(rootDir) {
  const detected = [];
  if (exists(path.join(rootDir, '.claude')) || exists(path.join(rootDir, 'CLAUDE.md'))) detected.push('claude');
  if (exists(path.join(rootDir, 'AGENTS.md'))) detected.push('codex');
  if (exists(path.join(rootDir, '.cursor'))) detected.push('cursor');
  if (exists(path.join(rootDir, '.github', 'copilot-instructions.md'))) detected.push('copilot');
  if (exists(path.join(rootDir, 'GEMINI.md')) || exists(path.join(rootDir, '.agents'))) detected.push('gemini');
  if (exists(path.join(rootDir, '.windsurfrules'))) detected.push('windsurf');
  return detected.length > 0 ? detected.join(',') : 'codex';
}

export function runInit(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const force = Boolean(args.force);
  const useRoot = Boolean(args.rootFiles);
  const requestedAgents = args.ide || args.agents || detectAgents(rootDir);
  const anchorDir = useRoot ? '' : '.viber';

  const coreFiles = [
    ['goal.md', TEMPLATE_GOAL],
    ['INVARIANTS.md', TEMPLATE_INVARIANTS],
    ['design_rules.md', TEMPLATE_DESIGN_RULES],
    ['todo.md', TEMPLATE_TODO],
    ['done.md', TEMPLATE_DONE],
    ['NEVER_AGAIN.md', TEMPLATE_NEVER_AGAIN],
  ];

  const results = [];
  for (const [name, content] of coreFiles) {
    const rel = anchorDir ? toPosix(path.join(anchorDir, name)) : name;
    const res = writeFileSafe(path.join(rootDir, rel), content, { force });
    results.push({ file: rel, status: res.status });
  }

  const tokRel = anchorDir ? toPosix(path.join(anchorDir, 'tokens.json')) : 'tokens.json';
  const tokRes = writeJsonSafe(path.join(rootDir, tokRel), TEMPLATE_TOKENS, { force });
  results.push({ file: tokRel, status: tokRes.status });

  const compiled = compileAgentConfigs(rootDir, { agents: requestedAgents, force });
  results.push(...compiled.files);

  const installHooks = args.noHooks ? false : true;
  const hookResults = installHooks ? installAgentHooks(rootDir, compiled.agents) : [];
  results.push(...hookResults);

  const mcpResults = args.mcp ? installAgentMcp(rootDir, compiled.agents, { global: Boolean(args.global) }) : [];
  results.push(...mcpResults);

  saveState(rootDir, {
    agents: compiled.agents,
    hooks: hookResults.map((h) => h.hook),
    mcp: mcpResults.map((m) => m.file),
    anchorDir: useRoot ? '.' : '.viber',
    initializedAt: new Date().toISOString(),
  });

  if (args.json) {
    console.log(JSON.stringify({ rootDir, anchorDir: useRoot ? '.' : '.viber', agents: compiled.agents, hooks: hookResults, files: results }, null, 2));
    return 0;
  }

  console.log(header('Russells-Viber Initialized', path.basename(rootDir)));
  for (const r of results) {
    const tag =
      r.status === 'created'
        ? c.ok('CREATE')
        : r.status === 'overwritten'
          ? c.warn('UPDATE')
          : c.muted('SKIP  ');
    console.log(`  ${tag}  ${padRight(r.file, 44)}`);
  }

  console.log('');
  console.log(`  ${c.bold('Anchors:')}      ${useRoot ? 'repo root (--root-files)' : '.viber/ (clean root)'}`);
  console.log(`  ${c.bold('Agents wired:')} ${compiled.agents.join(', ')}  ${c.muted('(pass --ide all for all 6)')}`);
  console.log(`  ${c.bold('Stop hooks:')}   ${hookResults.length ? hookResults.map((h) => h.hook).join(', ') : c.muted('none (pass without --no-hooks for Claude/Cursor/Gemini)')}`);
  if (mcpResults.length) {
    const tip = args.global ? '' : `  ${c.muted('(pass --global for local "rv mcp")')}`;
    console.log(`  ${c.bold('MCP wired:')}    ${mcpResults.map((m) => m.file).join(', ')}${tip}`);
  }
  console.log(`  ${c.bold('Next step:')}    ${c.accent('rv scan')}  ·  ${c.muted('audit your repo immediately')}`);
  console.log('');
  return 0;
}
