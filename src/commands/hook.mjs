import fs from 'node:fs';
import path from 'node:path';
import { findProjectRoot, exists, writeFileSafe } from '../core/fs-utils.mjs';
import { isGitRepo } from '../core/git.mjs';
import { header, c } from '../core/ui.mjs';

const HOOK_MARKER = '# russells-viber-pre-commit';

const HOOK_SCRIPT = `#!/bin/sh
${HOOK_MARKER}
# Blocks commits containing leaked secrets or critical Anti-Slop violations.
if command -v node >/dev/null 2>&1; then
  if [ -f "./bin/viber.mjs" ]; then
    node ./bin/viber.mjs scan . --strict --min 65 || exit 1
  elif command -v viber >/dev/null 2>&1; then
    viber scan . --strict --min 65 || exit 1
  fi
fi
`;

export function runHook(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const action = args.action || 'status';
  const hookPath = path.join(rootDir, '.git', 'hooks', 'pre-commit');

  if (!isGitRepo(rootDir)) {
    console.error(`${c.err('ERROR')} Not inside a Git repository.`);
    return 1;
  }

  if (action === 'install') {
    writeFileSafe(hookPath, HOOK_SCRIPT, { force: true });
    try {
      fs.chmodSync(hookPath, 0o755);
    } catch {
      // Windows NTFS ignores chmod; Git Bash honors shebang.
    }
    console.log(header('Git Pre-Commit Hook Installed'));
    console.log(`  ${c.ok('HOOK')} ${hookPath}`);
    console.log(`  ${c.muted('GATE')} Blocks commits with critical secrets or score < 65.\n`);
    return 0;
  }

  if (action === 'remove') {
    if (!exists(hookPath)) {
      console.log(c.muted('  No pre-commit hook installed.'));
      return 0;
    }
    const content = fs.readFileSync(hookPath, 'utf8');
    if (!content.includes(HOOK_MARKER)) {
      console.error(`${c.err('SKIP')} Existing pre-commit hook is not managed by Russells-Viber.`);
      return 1;
    }
    fs.unlinkSync(hookPath);
    console.log(`  ${c.ok('REMOVED')} ${hookPath}\n`);
    return 0;
  }

  const installed = exists(hookPath) && fs.readFileSync(hookPath, 'utf8').includes(HOOK_MARKER);
  console.log(header('Git Hook Status'));
  console.log(`  Pre-commit gate: ${installed ? c.ok('INSTALLED') : c.muted('NOT INSTALLED')}\n`);
  return 0;
}
