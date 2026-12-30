import path from 'node:path';
import {
  scanDirectory,
  renderScoreCardAscii,
  renderBadgeSvg,
  renderMarkdownReport,
} from '../core/scanner.mjs';
import { writeFileSafe, exists, findProjectRoot } from '../core/fs-utils.mjs';
import { saveState } from '../core/config.mjs';
import { header, c, bar, padRight } from '../core/ui.mjs';

export function runScan(args = {}) {
  const target = path.resolve(args.target || process.cwd());
  if (!exists(target)) {
    console.error(`${c.err('ERROR')} Target does not exist: ${target}`);
    return 2;
  }

  const report = scanDirectory(target, {
    checkProtocol: args.noProtocol ? false : null,
  });

  // Save latest scan score into project state when initialized
  const rootDir = findProjectRoot(target);
  if (exists(path.join(rootDir, '.viber'))) {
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

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else if (args.md) {
    console.log(renderMarkdownReport(report));
  } else if (args.card) {
    console.log(renderScoreCardAscii(report));
  } else {
    console.log(header('Anti-Slop Audit', `${report.scannedFiles} files · ${report.totalLines} lines`));
    const scoreTone = report.score >= 85 ? c.ok : report.score >= 65 ? c.warn : c.err;
    console.log(
      `  ${scoreTone(c.bold(`${report.score}/100`))}  ${c.bold(`GRADE ${report.grade}`)}  ${c.muted('·')}  ${report.verdict}`,
    );
    console.log('');

    for (const [k, v] of Object.entries(report.breakdown)) {
      const label = padRight(k.toUpperCase(), 11);
      console.log(`  ${label} ${bar(v.earned, v.max, 22)}  ${String(v.earned).padStart(2)}/${v.max}`);
    }

    if (report.findings.length > 0) {
      console.log('');
      console.log(`  ${c.bold('DEFECTS')} (${report.findings.length})`);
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
      }
      if (!args.all && report.findings.length > shown.length) {
        console.log(c.muted(`       ...${report.findings.length - shown.length} more (pass --all to view every finding)`));
      }
    } else {
      console.log('');
      console.log(`  ${c.ok('■ ZERO DEFECTS DETECTED.')} ${c.muted('No slop, dead clicks, or leaked secrets found.')}`);
    }

    if (args.badge) {
      console.log(`\n  ${c.ok('BADGE')} Wrote SVG badge → ${path.resolve(args.badge)}`);
    }
    console.log('');
  }

  const minScore = args.min ? Number(args.min) : args.strict ? 85 : 0;
  if (report.criticalCount > 0 && args.strict) return 1;
  if (minScore > 0 && report.score < minScore) return 1;
  return 0;
}
