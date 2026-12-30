import path from 'node:path';
import { writeFileSafe, writeJsonSafe, findProjectRoot } from '../core/fs-utils.mjs';
import { saveState } from '../core/config.mjs';
import { compileAgentConfigs } from '../protocols/compiler.mjs';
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

export function runInit(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const force = Boolean(args.force);
  const agents = args.agents || 'all';

  const coreFiles = [
    ['goal.md', TEMPLATE_GOAL],
    ['INVARIANTS.md', TEMPLATE_INVARIANTS],
    ['design_rules.md', TEMPLATE_DESIGN_RULES],
    ['todo.md', TEMPLATE_TODO],
    ['done.md', TEMPLATE_DONE],
    ['NEVER_AGAIN.md', TEMPLATE_NEVER_AGAIN],
  ];

  const results = [];
  for (const [rel, content] of coreFiles) {
    const res = writeFileSafe(path.join(rootDir, rel), content, { force });
    results.push({ file: rel, status: res.status });
  }

  const tokRes = writeJsonSafe(path.join(rootDir, 'tokens.json'), TEMPLATE_TOKENS, { force });
  results.push({ file: 'tokens.json', status: tokRes.status });

  const compiled = compileAgentConfigs(rootDir, { agents, force });
  results.push(...compiled.files);

  saveState(rootDir, {
    agents: compiled.agents,
    initializedAt: new Date().toISOString(),
  });

  if (args.json) {
    console.log(JSON.stringify({ rootDir, agents: compiled.agents, files: results }, null, 2));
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
  console.log(`  ${c.bold('Agents wired:')} ${compiled.agents.join(', ')}`);
  console.log(`  ${c.bold('Next step:')}    ${c.accent('viber scan')}  ·  ${c.muted('audit your repo immediately')}`);
  console.log('');
  return 0;
}
