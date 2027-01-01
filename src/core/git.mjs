import { spawnSync } from 'node:child_process';
import { SECRET_RULES } from '../rules/security.mjs';
import { maskSecret } from './ui.mjs';

function runGit(args, cwd = process.cwd()) {
  const res = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    windowsHide: true,
    timeout: 15000,
  });
  return {
    ok: res.status === 0,
    status: res.status ?? 1,
    stdout: (res.stdout || '').trim(),
    stderr: (res.stderr || '').trim(),
  };
}

export function isGitRepo(cwd = process.cwd()) {
  return runGit(['rev-parse', '--is-inside-work-tree'], cwd).ok;
}

export function getGitRoot(cwd = process.cwd()) {
  const res = runGit(['rev-parse', '--show-toplevel'], cwd);
  return res.ok ? res.stdout : null;
}

export function getBranch(cwd = process.cwd()) {
  const res = runGit(['rev-parse', '--abbrev-ref', 'HEAD'], cwd);
  if (res.ok && res.stdout) return res.stdout;
  const sym = runGit(['symbolic-ref', '--short', 'HEAD'], cwd);
  return sym.ok && sym.stdout ? sym.stdout : 'detached';
}

export function getStatusShort(cwd = process.cwd()) {
  const res = runGit(['status', '--short'], cwd);
  return res.ok && res.stdout ? res.stdout.split(/\r?\n/) : [];
}

export function getDiffStat(cwd = process.cwd()) {
  const res = runGit(['diff', '--stat'], cwd);
  return res.ok ? res.stdout : '';
}

export function getRecentCommits(cwd = process.cwd(), count = 6) {
  const res = runGit(['log', `-n`, String(count), '--oneline'], cwd);
  return res.ok && res.stdout ? res.stdout.split(/\r?\n/) : [];
}

export function getStagedFiles(cwd = process.cwd()) {
  const res = runGit(['diff', '--cached', '--name-only', '--diff-filter=ACMR'], cwd);
  return res.ok && res.stdout ? res.stdout.split(/\r?\n/).filter(Boolean) : [];
}

export function getChangedFiles(baseRef = 'HEAD', cwd = process.cwd()) {
  const diffRes = runGit(['diff', '--name-only', '--diff-filter=ACMR', baseRef], cwd);
  const files = new Set(diffRes.ok && diffRes.stdout ? diffRes.stdout.split(/\r?\n/).filter(Boolean) : []);
  // On unborn repos (no HEAD commit yet), include staged files alongside untracked files.
  if (!diffRes.ok) {
    for (const f of getStagedFiles(cwd)) files.add(f);
  }
  // Also include untracked non-ignored files when comparing against HEAD
  if (baseRef === 'HEAD') {
    const untracked = runGit(['ls-files', '--others', '--exclude-standard'], cwd);
    if (untracked.ok && untracked.stdout) {
      for (const f of untracked.stdout.split(/\r?\n/).filter(Boolean)) files.add(f);
    }
  }
  return [...files].sort();
}

export function slugifyCheckpoint(raw) {
  return String(raw || 'snapshot')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'snapshot';
}

export function createPrecookCheckpoint(name, cwd = process.cwd()) {
  if (!isGitRepo(cwd)) {
    return { ok: false, error: 'Not inside a Git repository. Run `git init` first.' };
  }

  const slug = slugifyCheckpoint(name);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const tag = `precook-${slug}-${stamp}`;

  const status = getStatusShort(cwd).filter((line) => !line.slice(3).replace(/^"|"$/g, '').startsWith('.viber/'));
  if (status.length > 0) {
    const addRes = runGit(['add', '-A', '--', '.', ':!.viber'], cwd);
    if (!addRes.ok) return { ok: false, error: addRes.stderr || 'git add failed' };
    const commitRes = runGit(['commit', '-m', `chore(precook): checkpoint ${slug}`], cwd);
    if (!commitRes.ok) {
      return { ok: false, error: commitRes.stderr || 'git commit failed (ensure git user.name/user.email are set)' };
    }
  }

  const head = runGit(['rev-parse', '--short', 'HEAD'], cwd);
  if (!head.ok) {
    return { ok: false, error: 'No commits exist yet. Make an initial commit before creating a precook tag.' };
  }

  const tagRes = runGit(['tag', '-a', tag, '-m', `Russells-Viber precook checkpoint: ${slug}`], cwd);
  if (!tagRes.ok) {
    return { ok: false, error: tagRes.stderr || 'git tag failed' };
  }

  return { ok: true, tag, commit: head.stdout, committedChanges: status.length };
}

export function listPrecookTags(cwd = process.cwd()) {
  if (!isGitRepo(cwd)) return [];
  const res = runGit(
    ['tag', '-l', 'precook-*', '--sort=-creatordate', '--format=%(refname:short)|%(*objectname:short)|%(objectname:short)|%(creatordate:short)|%(subject)'],
    cwd,
  );
  if (!res.ok || !res.stdout) return [];
  return res.stdout.split(/\r?\n/).map((line) => {
    const [tag, derefCommit, objSha, date, subject] = line.split('|');
    return { tag, commit: derefCommit || objSha, date, subject };
  });
}

export function rollbackToPrecook(tag, { hard = false, cwd = process.cwd() } = {}) {
  if (!isGitRepo(cwd)) return { ok: false, error: 'Not inside a Git repository.' };
  const exists = runGit(['rev-parse', '--verify', `refs/tags/${tag}`], cwd);
  if (!exists.ok) return { ok: false, error: `Checkpoint tag not found: ${tag}` };

  if (hard) {
    const resetRes = runGit(['reset', '--hard', tag], cwd);
    if (!resetRes.ok) return { ok: false, error: resetRes.stderr };
    return { ok: true, mode: 'hard-reset', tag };
  }

  // Non-destructive safe rollback branch so no history is lost
  const branch = `rollback-${slugifyCheckpoint(tag)}-${Date.now().toString().slice(-4)}`;
  const checkoutRes = runGit(['checkout', '-b', branch, tag], cwd);
  if (!checkoutRes.ok) return { ok: false, error: checkoutRes.stderr };
  return { ok: true, mode: 'safe-branch', tag, branch };
}

export function scanGitHistorySecrets(cwd = process.cwd(), { commits = 50, ignoreRules = [] } = {}) {
  if (!isGitRepo(cwd)) return { ok: false, error: 'Not inside a Git repository.' };
  const limit = Math.max(1, Math.min(500, Number(commits) || 50));
  const res = spawnSync(
    'git',
    ['log', `-n`, String(limit), '-p', '--no-color', '-U0', '--format=__RV_COMMIT__:%h'],
    { cwd, encoding: 'utf8', windowsHide: true, timeout: 25000, maxBuffer: 12 * 1024 * 1024 },
  );
  if (res.status !== 0) {
    const errText = (res.stderr || '').trim();
    if (/does not have any commits yet/i.test(errText)) {
      return { ok: true, commitsScanned: 0, findings: [] };
    }
    return { ok: false, error: errText || 'git log failed' };
  }

  const ignored = new Set(ignoreRules);
  const activeRules = SECRET_RULES.filter((r) => !ignored.has(r.id));
  const findings = [];
  const seen = new Set();
  let currentCommit = '';
  let currentFile = '';
  let commitsScanned = 0;

  for (const rawLine of String(res.stdout || '').split(/\r?\n/)) {
    if (rawLine.startsWith('__RV_COMMIT__:')) {
      currentCommit = rawLine.slice('__RV_COMMIT__:'.length).trim();
      commitsScanned += 1;
      currentFile = '';
      continue;
    }
    if (rawLine.startsWith('+++ ')) {
      const nextPath = rawLine.slice(4).trim();
      currentFile = nextPath === '/dev/null' ? '' : nextPath.replace(/^b\//, '');
      continue;
    }
    if (!currentFile || !rawLine.startsWith('+') || rawLine.startsWith('+++')) continue;
    if (/(?:^|\/)(?:test|tests)\/|\.test\.[cm]?[jt]s$/i.test(currentFile)) continue;

    const line = rawLine.slice(1);
    for (const rule of activeRules) {
      const m = line.match(rule.rx);
      if (!m) continue;
      const masked = maskSecret(m[0]);
      const dedupeKey = `${rule.id}|${currentFile}|${masked}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      findings.push({
        ruleId: rule.id,
        tier: 'security',
        category: 'secrets',
        severity: rule.severity,
        penalty: rule.penalty,
        title: `${rule.title} (in Git history commit ${currentCommit})`,
        hint: 'Rotate this key immediately — deleting it in a later commit leaves it readable in Git history.',
        file: `${currentCommit}:${currentFile}`,
        line: 1,
        excerpt: `Matched ${masked}`,
      });
    }
  }

  return { ok: true, commitsScanned, findings };
}
