import fs from 'node:fs';
import path from 'node:path';
import { findProjectRoot, exists, writeFileSafe } from '../core/fs-utils.mjs';
import { isGitRepo } from '../core/git.mjs';
import { header, c } from '../core/ui.mjs';

const HOOK_MARKER = '# russells-viber-pre-commit';

const HOOK_SCRIPT = `#!/bin/sh
${HOOK_MARKER}
# Blocks commits containing leaked secrets or new Anti-Slop violations in staged files.
# Uses --no-state so committing never dirties .viber/state.json.
if command -v node >/dev/null 2>&1; then
  if [ -f "./bin/viber.mjs" ]; then
    node ./bin/viber.mjs scan --staged --no-state --strict --min 65 || exit 1
  elif command -v viber >/dev/null 2>&1; then
    viber scan --staged --no-state --strict --min 65 || exit 1
  fi
fi
`;

export function isHookInstalled(rootDir) {
  const hookPath = path.join(rootDir, '.git', 'hooks', 'pre-commit');
  return exists(hookPath) && fs.readFileSync(hookPath, 'utf8').includes(HOOK_MARKER);
}

export function runHook(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const action = args.action || 'status';
  const hookPath = path.join(rootDir, '.git', 'hooks', 'pre-commit');

  if (!isGitRepo(rootDir)) {
    console.error(`${c.err('ERROR')} Not inside a Git repository.`);
    return 1;
  }

  if (action === 'install') {
    if (exists(hookPath)) {
      const existing = fs.readFileSync(hookPath, 'utf8');
      if (!existing.includes(HOOK_MARKER)) {
        if (!args.force) {
          console.error(`${c.err('REFUSED')} Existing pre-commit hook is not managed by Russells-Viber.`);
          console.error(`          Inspect ${hookPath} or re-run with ${c.accent('--force')} (creates a .viber-backup copy).`);
          return 1;
        }
        const backupPath = `${hookPath}.viber-backup`;
        writeFileSafe(backupPath, existing, { force: true });
        console.log(`  ${c.warn('BACKUP')} Saved previous hook → ${backupPath}`);
      }
    }

    writeFileSafe(hookPath, HOOK_SCRIPT, { force: true });
    try {
      fs.chmodSync(hookPath, 0o755);
    } catch {
      // Windows NTFS ignores chmod; Git Bash honors shebang.
    }
    console.log(header('Git Pre-Commit Hook Installed'));
    console.log(`  ${c.ok('HOOK')} ${hookPath}`);
    console.log(`  ${c.muted('GATE')} Scans staged files (--staged --no-state); blocks critical secrets or score < 65.\n`);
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

  const installed = isHookInstalled(rootDir);
  console.log(header('Git Hook Status'));
  console.log(`  Pre-commit gate: ${installed ? c.ok('INSTALLED') : c.muted('NOT INSTALLED')}\n`);
  return 0;
}
