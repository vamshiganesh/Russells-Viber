import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { scanFiles, formatRuleTitle } from '../core/scanner.mjs';
import { getChangedFiles, isGitRepo } from '../core/git.mjs';
import { loadBaseline, applyBaselineToReport } from '../core/baseline.mjs';
import { findProjectRoot, readJsonSafe, writeJsonSafe, exists } from '../core/fs-utils.mjs';
import { loadState, loadProjectConfig } from '../core/config.mjs';
import { header, c } from '../core/ui.mjs';

const GATE_STATE_REL = '.viber/gate-state.json';

function readStdinJson() {
  if (process.stdin.isTTY) return {};
  try {
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadGateState(rootDir) {
  return readJsonSafe(path.join(rootDir, GATE_STATE_REL), { attempts: 0, lastBlockedAt: null }) || { attempts: 0, lastBlockedAt: null };
}

function saveGateState(rootDir, state) {
  if (!exists(path.join(rootDir, '.viber'))) return;
  writeJsonSafe(path.join(rootDir, GATE_STATE_REL), state, { force: true });
}

function emitAllow(format) {
  if (format === 'gemini') {
    console.log(JSON.stringify({ decision: 'allow' }));
  }
  return 0;
}

function emitBlock(format, reason, findingsSummary = '') {
  if (format === 'claude') {
    console.log(JSON.stringify({ decision: 'block', reason }));
    return 0;
  }
  if (format === 'cursor') {
    console.log(JSON.stringify({ followup_message: reason }));
    return 0;
  }
  if (format === 'gemini') {
    console.log(JSON.stringify({
      decision: 'retry',
      reason,
      systemMessage: findingsSummary || reason,
    }));
    return 0;
  }
  console.error(reason);
  return 1;
}

function runProjectTests(rootDir) {
  const pkg = readJsonSafe(path.join(rootDir, 'package.json'), null);
  if (!pkg?.scripts?.test) return { ok: true, output: '' };
  const isWin = process.platform === 'win32';
  const cmd = isWin ? 'npm.cmd' : 'npm';
  const res = spawnSync(cmd, ['test'], {
    cwd: rootDir,
    encoding: 'utf8',
    windowsHide: true,
    shell: isWin,
    timeout: 45000,
  });
  if (res.status === 0) return { ok: true, output: '' };
  const combined = `${res.stdout || ''}\n${res.stderr || ''}`.trim();
  const tail = combined.split(/\r?\n/).slice(-12).join('\n');
  return { ok: false, output: tail };
}

export function runGate(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const format = String(args.format || 'plain').toLowerCase();
  const maxRetries = Number.isFinite(Number(args.maxRetries)) ? Math.max(1, Number(args.maxRetries)) : 2;
  const strictCraft = Boolean(args.strictCraft);
  const state = loadState(rootDir);

  // Mode 1: PreToolUse / BeforeTool edit lock honoring notepadMode: true (always permits .viber/notepad.md itself)
  const payload = args.stdinPayload ?? readStdinJson();
  if (args.checkNotepad) {
    if (!state.notepadMode) {
      return emitAllow(format);
    }
    const targetPath = String(
      payload?.tool_input?.file_path ||
      payload?.tool_input?.path ||
      payload?.tool_input?.Path ||
      '',
    ).replace(/\\/g, '/');
    if (targetPath && /(?:^|\/)\.viber\/notepad\.md$/i.test(targetPath)) {
      return emitAllow(format);
    }
    const msg = 'Russells-Viber Notepad Mode is LOCKED (.viber/state.json notepadMode: true). Do NOT edit source files. Capture ideas into .viber/notepad.md or ask the user to run `rv notepad off`.';
    if (format === 'gemini') {
      console.log(JSON.stringify({ decision: 'deny', reason: msg }));
      return 0;
    }
    console.error(msg);
    return 2;
  }

  // Mode 2: Stop-hook quality gate with infinite-loop circuit breaker
  if (payload && payload.stop_hook_active === true) {
    return emitAllow(format);
  }

  const gateState = loadGateState(rootDir);
  if (gateState.attempts >= maxRetries) {
    saveGateState(rootDir, { attempts: 0, lastBlockedAt: null, lastResetReason: 'max-retries' });
    if (format === 'plain' && !args.json) {
      console.log(c.warn(`  [GATE] Circuit breaker reached (${maxRetries} retries) — allowing stop. Review remaining issues manually.`));
    }
    return emitAllow(format);
  }

  const cfg = loadProjectConfig(rootDir);
  const changed = isGitRepo(rootDir) ? getChangedFiles('HEAD', rootDir) : [];
  let report = scanFiles(changed, rootDir, {
    checkProtocol: false,
    maxFileLines: cfg.maxFileLines,
    ignoreRules: cfg.ignoreRules,
    ignorePaths: cfg.ignorePaths,
    securityOnly: !strictCraft,
    mode: 'gate',
  });
  const baseline = loadBaseline(rootDir);
  if (baseline.exists) {
    report = applyBaselineToReport(report, baseline, { shouldCheckProtocol: false });
  }

  const minScore = args.min ? Number(args.min) : 85;
  const scanFailed =
    report.criticalCount > 0 ||
    report.securityScore < minScore ||
    (strictCraft && report.craftScore < minScore) ||
    report.score < minScore;

  let testResult = { ok: true, output: '' };
  if (args.runTests) {
    testResult = runProjectTests(rootDir);
  }

  const failed = scanFailed || !testResult.ok;

  if (!failed) {
    if (gateState.attempts > 0) {
      saveGateState(rootDir, { attempts: 0, lastBlockedAt: null, lastResetReason: 'passed' });
    }
    if (args.json) {
      console.log(JSON.stringify({ ok: true, score: report.score, securityScore: report.securityScore, craftScore: report.craftScore, changedFiles: report.scannedFiles, findings: [] }, null, 2));
      return 0;
    }
    if (format === 'plain') {
      console.log(header('Gauntlet Gate Passed', `${report.scannedFiles} changed file(s)`));
      console.log(`  ${c.ok('PASS')}  Security ${report.securityScore}/100  ·  Craft ${report.craftScore}/100  ·  Tests ${args.runTests ? 'PASS' : 'SKIP'}\n`);
    }
    return emitAllow(format);
  }

  // Record failed attempt for loop protection
  saveGateState(rootDir, {
    attempts: gateState.attempts + 1,
    lastBlockedAt: new Date().toISOString(),
  });

  const lines = [
    `Russells-Viber Gauntlet Gate blocked completion (attempt ${gateState.attempts + 1}/${maxRetries}). Fix these issues before finishing:`,
  ];
  if (scanFailed) {
    lines.push(`- Scan score: ${report.score}/100 (Security: ${report.securityScore}/100, Craft: ${report.craftScore}/100, threshold: ${minScore})`);
    for (const f of report.findings.slice(0, 8)) {
      const title = formatRuleTitle(f.title, Boolean(args.calm || cfg.calm));
      lines.push(`  • ${f.ruleId} (${f.severity}) ${f.file}:${f.line} — ${title}${f.hint ? ` [Fix: ${f.hint}]` : ''}`);
    }
    if (report.findings.length > 8) {
      lines.push(`  • ...and ${report.findings.length - 8} more finding(s).`);
    }
  }
  if (!testResult.ok) {
    lines.push(`- Tests failed:\n${testResult.output}`);
  }
  const reason = lines.join('\n');

  if (args.json) {
    console.log(JSON.stringify({
      ok: false,
      attempt: gateState.attempts + 1,
      maxRetries,
      score: report.score,
      securityScore: report.securityScore,
      craftScore: report.craftScore,
      testsPassed: testResult.ok,
      findings: report.findings,
    }, null, 2));
    return 1;
  }

  if (format === 'plain') {
    console.error(header('Gauntlet Gate Blocked', `attempt ${gateState.attempts + 1}/${maxRetries}`));
    console.error(`${c.err(reason)}\n`);
    return 1;
  }

  return emitBlock(format, reason, `Gauntlet Gate: ${report.findings.length} issue(s) to fix before finishing.`);
}
