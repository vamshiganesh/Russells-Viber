import fs from 'node:fs';
import path from 'node:path';
import { walkFiles, toPosix, exists, findProjectRoot, writeFileSafe, readJsonSafe } from '../core/fs-utils.mjs';
import { header, c, bar, padRight } from '../core/ui.mjs';

const CODE_EXTS = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.py', '.go']);

export function analyzeOutageReadiness(targetDir, rootDir = findProjectRoot(targetDir)) {
  const abs = path.resolve(targetDir);
  const root = path.resolve(rootDir);
  const files = walkFiles(abs, { exts: CODE_EXTS });
  const findings = [];

  let silentCatches = 0;
  let untimedFetches = 0;
  let serverFileCount = 0;
  let hasHealthEndpoint = false;
  let hasStructuredLogger = false;
  let rawConsoleLogs = 0;

  for (const fp of files) {
    const rel = toPosix(path.relative(abs, fp)) || path.basename(fp);
    if (rel.startsWith('test/') || rel.includes('.test.') || rel === 'src/commands/drill.mjs') continue;
    let text;
    try {
      text = fs.readFileSync(fp, 'utf8');
    } catch {
      continue;
    }

    if (/(?:express\(|createServer\(|app\.listen\(|FastAPI\(|http\.ListenAndServe)/i.test(text)) {
      serverFileCount += 1;
    }
    if (/['"`]\/(?:api\/)?healthz?['"`]/i.test(text)) hasHealthEndpoint = true;
    if (/\b(?:pino|winston|structlog|log\.info\(|JSON\.stringify\(\s*\{\s*level)/i.test(text)) {
      hasStructuredLogger = true;
    }

    const silentMatches = text.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}|\.catch\s*\(\s*\(\s*\)\s*=>\s*\{\s*\}\s*\)/g) || [];
    if (silentMatches.length > 0) {
      silentCatches += silentMatches.length;
      findings.push({ id: 'DRILL-001', sev: 'HIGH', file: rel, detail: `${silentMatches.length} silent catch block(s) hiding failures at 2AM` });
    }

    const hasFetch = /\bfetch\s*\(/.test(text);
    const hasTimeout = /AbortSignal\.timeout|AbortController|timeout\s*:/i.test(text);
    if (hasFetch && !hasTimeout) {
      untimedFetches += 1;
      findings.push({ id: 'DRILL-002', sev: 'MED', file: rel, detail: 'fetch() without AbortSignal timeout (can hang indefinitely)' });
    }

    const consoleMatches = text.match(/\bconsole\.log\s*\(/g) || [];
    rawConsoleLogs += consoleMatches.length;
  }

  const hasRunbook = exists(path.join(abs, 'RUNBOOK.md')) || exists(path.join(root, 'RUNBOOK.md'));
  const hasTests =
    exists(path.join(abs, 'test')) ||
    exists(path.join(abs, 'tests')) ||
    exists(path.join(root, 'test')) ||
    exists(path.join(root, 'tests'));

  let score = 100;
  score -= Math.min(35, silentCatches * 12);
  score -= Math.min(25, untimedFetches * 8);
  if (serverFileCount > 0 && !hasHealthEndpoint) {
    score -= 15;
    findings.push({ id: 'DRILL-003', sev: 'HIGH', file: '(server)', detail: 'Server detected without /health or /api/health readiness endpoint' });
  }
  if (!hasRunbook) {
    score -= 15;
    findings.push({ id: 'DRILL-004', sev: 'MED', file: 'RUNBOOK.md', detail: 'Missing 1-page RUNBOOK.md for 2AM triage and rollback' });
  }
  if (serverFileCount > 0 && !hasStructuredLogger && rawConsoleLogs > 5) {
    score -= 10;
    findings.push({ id: 'DRILL-005', sev: 'LOW', file: '(logs)', detail: `${rawConsoleLogs} raw console.log calls with no structured JSON logger` });
  }
  if (!hasTests) {
    score -= 10;
    findings.push({ id: 'DRILL-006', sev: 'MED', file: '(tests)', detail: 'No test/ directory detected to verify emergency patches' });
  }

  score = Math.max(0, Math.min(100, score));
  return {
    target: toPosix(abs),
    scannedFiles: files.length,
    score,
    silentCatches,
    untimedFetches,
    serverFileCount,
    hasHealthEndpoint,
    hasStructuredLogger,
    hasRunbook,
    hasTests,
    findings,
  };
}

function buildRunbookTemplate(rootDir, report) {
  const pkg = readJsonSafe(path.join(rootDir, 'package.json'), {}) || {};
  const name = pkg.name || path.basename(rootDir);
  return `# RUNBOOK.md — 2AM-Future-You Recovery Sheet (${name})

> Written so a sleep-deprived human with zero memory of this chat can diagnose and stabilize an outage in under 60 seconds.

## 1. Instant Triage Commands
\`\`\`bash
# Verify workspace & dependencies
node ./bin/viber.mjs doctor
node ./bin/viber.mjs scan . --strict
${pkg.scripts?.test ? 'npm test' : '# Add a test script to package.json'}
\`\`\`

## 2. Emergency Rollback (Zero-Guesswork)
\`\`\`bash
# List known-good precook anchors
viber precook list
# Jump safely to a clean branch from the last verified tag
viber precook rollback <precook-tag>
\`\`\`

## 3. Three Realistic Failure Drills
1. **External API timeout / shape change:** Check timeout & fallback handling (${report.untimedFetches} untimed fetch file(s) flagged). Confirm HTTP 429/502 degrades cleanly.
2. **Partial write / corrupted state:** Inspect latest commit diff (\`git log -n 5 --oneline\`), restore from latest \`precook\` tag if state invariants broke.
3. **Silent failure / empty screen:** Eliminate empty catch blocks (${report.silentCatches} flagged). Check logs with correlation IDs and reproduce with minimal payload.

## 4. Current Operational Baseline
- 2AM Survive-In-60s Score: **${report.score}/100**
- Health endpoint detected: **${report.hasHealthEndpoint ? 'YES' : 'NO (N/A if CLI/static)'}**
- Structured logger detected: **${report.hasStructuredLogger ? 'YES' : 'NO'}**
- Automated tests detected: **${report.hasTests ? 'YES' : 'NO'}**
`;
}

export function runDrill(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const target = path.resolve(args.target || rootDir);
  if (!exists(target)) {
    console.error(`${c.err('ERROR')} Target not found: ${target}`);
    return 2;
  }

  let report = analyzeOutageReadiness(target, rootDir);

  if (args.runbook) {
    const rbPath = path.join(rootDir, 'RUNBOOK.md');
    const res = writeFileSafe(rbPath, buildRunbookTemplate(rootDir, report), { force: Boolean(args.force) });
    if (!args.json) {
      console.log(`  ${res.status === 'skipped' ? c.muted('SKIP') : c.ok('WROTE')}  ${rbPath}`);
    }
    report = analyzeOutageReadiness(target, rootDir);
  }

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
    return 0;
  }

  console.log(header('2AM-Future-You Outage Drill', `${report.scannedFiles} code files`));
  console.log(`  ${bar(report.score, 100, 22)}  ${c.bold(`${report.score}/100`)}  ${c.muted('SURVIVE-IN-60s SCORE')}\n`);
  console.log(`  ${padRight('Silent catches', 20)} ${c.bold(String(report.silentCatches))}`);
  console.log(`  ${padRight('Untimed fetches', 20)} ${c.bold(String(report.untimedFetches))}`);
  console.log(`  ${padRight('RUNBOOK.md', 20)} ${report.hasRunbook ? c.ok('PRESENT') : c.warn('MISSING')}`);
  console.log(`  ${padRight('Test suite', 20)} ${report.hasTests ? c.ok('PRESENT') : c.warn('MISSING')}`);

  if (report.findings.length > 0) {
    console.log(`\n  ${c.bold('BLIND SPOTS')} (${report.findings.length})`);
    for (const f of report.findings.slice(0, 10)) {
      console.log(`  ${f.sev === 'HIGH' ? c.err(padRight(f.sev, 4)) : c.warn(padRight(f.sev, 4))} ${c.bold(f.id)} ${f.detail} ${c.muted(`(${f.file})`)}`);
    }
  }
  if (!report.hasRunbook && !args.runbook) {
    console.log(`\n  ${c.muted('Generate a 1-page recovery sheet with:')} ${c.accent('viber drill --runbook')}`);
  }
  console.log('');
  return 0;
}
