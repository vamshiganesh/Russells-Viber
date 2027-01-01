import path from 'node:path';
import {
  scanDirectory,
  scanFiles,
  renderScoreCardAscii,
  renderBadgeSvg,
  renderMarkdownReport,
  renderSarifReport,
  formatRuleTitle,
  verdictForScore,
} from '../core/scanner.mjs';
import { getStagedFiles, getChangedFiles, isGitRepo, scanGitHistorySecrets } from '../core/git.mjs';
import { loadBaseline, saveBaseline, clearBaseline, applyBaselineToReport, BASELINE_REL } from '../core/baseline.mjs';
import { writeFileSafe, exists, findProjectRoot } from '../core/fs-utils.mjs';
import { saveState, loadProjectConfig } from '../core/config.mjs';
import { header, c, bar, padRight } from '../core/ui.mjs';

export function runScan(args = {}) {
  const cwd = args.cwd || process.cwd();
  const rootDir = findProjectRoot(args.staged || args.diff ? cwd : path.resolve(args.target || cwd));
  const cfg = loadProjectConfig(rootDir);
  const calm = Boolean(args.calm || cfg.calm);

  const cliIgnoreRules = args.ignoreRule
    ? String(args.ignoreRule).split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  const ignoreRules = [...new Set([...cfg.ignoreRules, ...cliIgnoreRules])];

  const securityOnly = Boolean(args.securityOnly);

  if (args.clearBaseline) {
    const res = clearBaseline(rootDir);
    if (args.json) console.log(JSON.stringify(res, null, 2));
    else console.log(res.removed ? `${c.ok('REMOVED')} ${BASELINE_REL}` : `${c.muted('INFO')} No baseline file found (${BASELINE_REL}).`);
    return 0;
  }

  if (args.history) {
    const commits = typeof args.history === 'string' && args.history !== 'true' ? Number(args.history) : 50;
    const hist = scanGitHistorySecrets(rootDir, { commits, ignoreRules });
    if (!hist.ok) {
      console.error(`${c.err('ERROR')} ${hist.error}`);
      return 2;
    }
    if (args.json) {
      console.log(JSON.stringify(hist, null, 2));
    } else if (args.quiet) {
      console.log(`history: ${hist.commitsScanned} commits · ${hist.findings.length} secret hit(s)`);
    } else {
      console.log(header(calm ? 'Git History Secret Audit' : 'Git History Key Sniffer', `${hist.commitsScanned} commit(s)`));
      if (hist.findings.length === 0) {
        console.log(`  ${c.ok('■ CLEAN.')} ${c.muted(`No leaked keys found across the last ${hist.commitsScanned} commit(s).`)}\n`);
      } else {
        for (const f of hist.findings) {
          console.log(`  ${c.err('CRIT')} ${c.bold(f.ruleId)} ${formatRuleTitle(f.title, calm)} ${c.muted(`(${f.file})`)}`);
          console.log(`       ${c.muted(f.excerpt)}`);
          console.log(`       ${c.muted(`→ ${f.hint}`)}`);
        }
        console.log('');
      }
    }
    return hist.findings.length > 0 ? 1 : 0;
  }

  let report;
  if (args.staged) {
    if (!isGitRepo(rootDir)) {
      console.error(`${c.err('ERROR')} --staged requires a Git repository.`);
      return 2;
    }
    const staged = getStagedFiles(rootDir);
    report = scanFiles(staged, rootDir, {
      checkProtocol: false,
      maxFileLines: cfg.maxFileLines,
      ignoreRules,
      ignorePaths: cfg.ignorePaths,
      securityOnly,
      mode: 'staged',
    });
  } else if (args.diff) {
    if (!isGitRepo(rootDir)) {
      console.error(`${c.err('ERROR')} --diff requires a Git repository.`);
      return 2;
    }
    const baseRef = typeof args.diff === 'string' && args.diff !== 'true' ? args.diff : 'HEAD';
    const changed = getChangedFiles(baseRef, rootDir);
    report = scanFiles(changed, rootDir, {
      checkProtocol: false,
      maxFileLines: cfg.maxFileLines,
      ignoreRules,
      ignorePaths: cfg.ignorePaths,
      securityOnly,
      mode: `diff:${baseRef}`,
    });
  } else {
    const target = path.resolve(args.target || cwd);
    if (!exists(target)) {
      console.error(`${c.err('ERROR')} Target does not exist: ${target}`);
      return 2;
    }
    report = scanDirectory(target, {
      checkProtocol: args.noProtocol ? false : null,
      maxFileLines: cfg.maxFileLines,
      ignoreRules,
      ignorePaths: cfg.ignorePaths,
      securityOnly,
    });
  }

  if (args.saveBaseline) {
    const saved = saveBaseline(rootDir, report);
    if (args.json) {
      console.log(JSON.stringify({ ok: true, baseline: BASELINE_REL, count: saved.count, savedAt: saved.savedAt }, null, 2));
    } else {
      console.log(header('Baseline Saved', BASELINE_REL));
      console.log(`  ${c.ok('FROZEN')} ${saved.count} pre-existing finding(s). Future \`rv scan\` and \`rv gate\` runs will flag only NEW defects.\n`);
    }
    return 0;
  }

  const baseline = args.noBaseline ? null : loadBaseline(rootDir);
  report = baseline?.exists
    ? applyBaselineToReport(report, baseline, { shouldCheckProtocol: Boolean(report.shouldCheckProtocol) })
    : { ...report, baselineSuppressed: 0 };

  if (calm || securityOnly) {
    report = {
      ...report,
      verdict: verdictForScore(report.score, { calm, securityOnly }),
      findings: calm ? report.findings.map((f) => ({ ...f, title: formatRuleTitle(f.title, true) })) : report.findings,
    };
  }

  // Save latest scan score into project state unless --no-state is passed
  if (!args.noState && !args.staged && exists(path.join(rootDir, '.viber'))) {
    saveState(rootDir, {
      lastScan: {
        score: report.score,
        grade: report.grade,
        findings: report.findings.length,
        timestamp: report.timestamp,
      },
    });
  }

  if (args.badge) {
    const badgePath = path.resolve(args.badge);
    writeFileSafe(badgePath, renderBadgeSvg(report), { force: true });
  }

  if (args.sarif) {
    console.log(JSON.stringify(renderSarifReport(report), null, 2));
  } else if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else if (args.md) {
    console.log(renderMarkdownReport(report));
  } else if (args.card) {
    console.log(renderScoreCardAscii(report));
  } else if (args.quiet) {
    console.log(`${report.score}/100 (${report.grade}) · ${report.scannedFiles} files · ${report.findings.length} findings`);
  } else {
    const scopeLabel = report.mode === 'dir' ? `${report.scannedFiles} files · ${report.totalLines} lines` : `${report.mode} · ${report.scannedFiles} files · ${report.totalLines} lines`;
    console.log(header(calm ? 'Code Quality Audit' : 'Anti-Slop Audit', scopeLabel));
    const scoreTone = report.score >= 85 ? c.ok : report.score >= 65 ? c.warn : c.err;
    console.log(
      `  ${scoreTone(c.bold(`${report.score}/100`))}  ${c.bold(`GRADE ${report.grade}`)}  ${c.muted('·')}  ${report.verdict}`,
    );
    const secTone = report.securityScore >= 85 ? c.ok : report.securityScore >= 65 ? c.warn : c.err;
    const craftTone = report.craftScore >= 85 ? c.ok : report.craftScore >= 65 ? c.warn : c.err;
    console.log(
      `  ${c.muted('SECURITY')} ${secTone(c.bold(`${report.securityScore}/100`))} ${c.muted(`(${report.securityCount})`)}  ${c.muted('·')}  ${c.muted('CRAFT')} ${craftTone(c.bold(`${report.craftScore}/100`))} ${c.muted(`(${report.craftCount})`)}`,
    );
    if (report.baselineSuppressed > 0) {
      console.log(`  ${c.muted(`BASELINE  ${report.baselineSuppressed} pre-existing finding(s) suppressed (${BASELINE_REL})`)}`);
    }
    console.log('');

    for (const [k, v] of Object.entries(report.breakdown)) {
      const label = padRight(k.toUpperCase(), 11);
      console.log(`  ${label} ${bar(v.earned, v.max, 22)}  ${String(v.earned).padStart(2)}/${v.max}`);
    }

    if (report.findings.length > 0) {
      console.log('');
      console.log(`  ${c.bold(calm ? 'ISSUES' : 'DEFECTS')} (${report.findings.length})`);
      const shown = report.findings.slice(0, args.all ? report.findings.length : 12);
      for (const f of shown) {
        const sev =
          f.severity === 'critical'
            ? c.err('CRIT')
            : f.severity === 'high'
              ? c.accent('HIGH')
              : f.severity === 'medium'
                ? c.warn('MED ')
                : c.muted('LOW ');
        console.log(`  ${sev} ${c.bold(f.ruleId)} ${f.title} ${c.muted(`(${f.file}:${f.line})`)}`);
        console.log(`       ${c.muted(f.excerpt)}`);
        if (f.hint) {
          console.log(`       ${c.muted(`→ ${f.hint}`)}`);
        }
      }
      if (!args.all && report.findings.length > shown.length) {
        console.log(c.muted(`       ...${report.findings.length - shown.length} more (pass --all to view every finding)`));
      }
    } else if (report.scannedFiles === 0 && (args.staged || args.diff)) {
      console.log('');
      console.log(`  ${c.ok('■ NOTHING TO AUDIT.')} ${c.muted('No changed scannable files found.')}`);
    } else {
      console.log('');
      console.log(`  ${c.ok('■ ZERO DEFECTS DETECTED.')} ${c.muted(calm ? 'All checks passed.' : 'No slop, dead clicks, or leaked secrets found.')}`);
    }

    if (args.badge) {
      console.log(`\n  ${c.ok('BADGE')} Wrote SVG badge → ${path.resolve(args.badge)}`);
    }
    console.log('');
  }

  const configuredMin = typeof cfg.minScore === 'number' ? cfg.minScore : null;
  const minScore = args.min ? Number(args.min) : args.strict ? (configuredMin ?? 85) : 0;
  if (report.criticalCount > 0 && args.strict) return 1;
  if (minScore > 0 && report.score < minScore) return 1;
  return 0;
}
