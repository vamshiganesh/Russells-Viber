import path from 'node:path';
import { roastUrl } from '../core/http-audit.mjs';
import { formatRuleTitle, verdictForScore } from '../core/scanner.mjs';
import { renderBadgeSvg, renderSarifReport } from '../reporters/index.mjs';
import { writeFileSafe } from '../core/fs-utils.mjs';
import { header, c, bar, padRight } from '../core/ui.mjs';

function renderRoastCardAscii(report) {
  const w = 58;
  const line = '═'.repeat(w);
  const thin = '─'.repeat(w);
  const row = (txt) => `║ ${String(txt).slice(0, w - 2).padEnd(w - 2)} ║`;
  const host = (() => {
    try {
      return new URL(report.url).host;
    } catch {
      return report.url;
    }
  })();
  const secN = Math.round((report.securityScore / 100) * 14);
  const craftN = Math.round((report.craftScore / 100) * 14);

  const size = report.sizeLabel || `${report.totalKb} KB`;
  return [
    `╔${line}╗`,
    row('RUSSELLS-VIBER · LIVE URL ROAST CARD'),
    `╠${line}╣`,
    row(`URL: ${host}   HTTP ${report.status}   ${report.ttfbMs}ms   ${size}`),
    row(`SCORE: ${String(report.score).padStart(3)}/100   GRADE: ${report.grade.padEnd(2)}   ${report.verdict}`),
    `╟${thin}╢`,
    row(`SECURITY  ${'█'.repeat(secN)}${'░'.repeat(14 - secN)}  ${String(report.securityScore).padStart(3)}/100  (${report.securityCount})`),
    row(`CRAFT     ${'█'.repeat(craftN)}${'░'.repeat(14 - craftN)}  ${String(report.craftScore).padStart(3)}/100  (${report.craftCount})`),
    row(`ASSETS: ${report.assetsFetched}   CRITICAL: ${report.criticalCount}   FINDINGS: ${report.findings.length}`),
    `╚${line}╝`,
  ].join('\n');
}

function renderRoastMarkdown(report) {
  const lines = [
    `## Russells-Viber Live Roast — **${report.score}/100 (${report.grade})**`,
    `Target: \`${report.url}\` · HTTP **${report.status}** · TTFB **${report.ttfbMs}ms** · Payload **${report.totalKb} KB** across \`${report.assetsFetched}\` asset(s)`,
    `Verdict: **${report.verdict}** · Security: **${report.securityScore}/100** · Craft: **${report.craftScore}/100**`,
  ];
  if (report.findings.length > 0) {
    lines.push('', '### Findings', '');
    for (const f of report.findings.slice(0, 20)) {
      lines.push(`- **${f.ruleId}** (\`${f.severity}\` · \`${f.tier}\`) — ${f.title} · \`${f.file}\``);
      if (f.hint) lines.push(`  - *Fix:* ${f.hint}`);
    }
    if (report.findings.length > 20) {
      lines.push(`- ...and ${report.findings.length - 20} more findings.`);
    }
  }
  if (report.remediation) {
    lines.push('', `### Quick Header Fix (\`${report.remediation.filename}\` — ${report.remediation.platform})`, '', '```', report.remediation.snippet, '```');
    if (report.remediation.note) lines.push('', `> **Note:** ${report.remediation.note}`);
  }
  return `${lines.join('\n')}\n`;
}

export async function runRoast(args = {}) {
  const rawUrl = args.url;
  if (!rawUrl) {
    console.error(`${c.err('ERROR')} Provide a URL: rv roast https://example.com`);
    return 2;
  }

  const calm = Boolean(args.calm);
  const securityOnly = Boolean(args.securityOnly);
  const ignoreRules = args.ignoreRule
    ? String(args.ignoreRule).split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  let report = await roastUrl(rawUrl, {
    allowLocal: Boolean(args.allowLocal),
    allOrigins: Boolean(args.allOrigins),
    probes: !args.noProbes,
    securityOnly,
    ignoreRules,
  });

  if (!report.ok) {
    if (args.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.error(`${c.err('BLOCKED')} ${report.error}`);
    }
    return 2;
  }

  if (calm || securityOnly) {
    report = {
      ...report,
      verdict: verdictForScore(report.score, { calm, securityOnly }),
      findings: calm ? report.findings.map((f) => ({ ...f, title: formatRuleTitle(f.title, true) })) : report.findings,
    };
  }

  if (args.badge) {
    writeFileSafe(path.resolve(args.badge), renderBadgeSvg(report), { force: true });
  }

  if (args.sarif) {
    console.log(JSON.stringify(renderSarifReport(report), null, 2));
  } else if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else if (args.md) {
    console.log(renderRoastMarkdown(report));
  } else if (args.card) {
    console.log(renderRoastCardAscii(report));
  } else if (args.quiet) {
    console.log(`${report.score}/100 (${report.grade}) · security ${report.securityScore}/100 · craft ${report.craftScore}/100 · ${report.findings.length} findings`);
  } else {
    const size = report.sizeLabel || `${report.totalKb} KB`;
    console.log(header(calm ? 'Live URL Audit' : 'Live URL Roast', `${report.status} · ${report.ttfbMs}ms · ${size}`));
    const scoreTone = report.score >= 85 ? c.ok : report.score >= 65 ? c.warn : c.err;
    console.log(`  ${c.muted('TARGET')} ${report.url}`);
    console.log(`  ${scoreTone(c.bold(`${report.score}/100`))}  ${c.bold(`GRADE ${report.grade}`)}  ${c.muted('·')}  ${report.verdict}\n`);
    console.log(`  ${padRight('SECURITY', 10)} ${bar(report.securityScore, 100, 22)}  ${String(report.securityScore).padStart(3)}/100  ${c.muted(`(${report.securityCount})`)}`);
    console.log(`  ${padRight('CRAFT', 10)} ${bar(report.craftScore, 100, 22)}  ${String(report.craftScore).padStart(3)}/100  ${c.muted(`(${report.craftCount})`)}`);

    const hs = report.headerStatus;
    const hTag = (ok, label) => (ok === null ? c.muted(`${label}:n/a`) : ok ? c.ok(`${label}:ok`) : c.warn(`${label}:miss`));
    console.log(`\n  ${c.muted('HEADERS')}  ${[hTag(hs.csp, 'CSP'), hTag(hs.hsts, 'HSTS'), hTag(hs.nosniff, 'nosniff'), hTag(hs.frameGuard, 'XFO'), hTag(hs.referrerPolicy, 'Referrer')].join('  ')}`);

    if (report.probesChecked.length > 0) {
      const exposed = report.probesChecked.filter((p) => p.exposed);
      console.log(`  ${c.muted('PROBES')}   ${exposed.length === 0 ? c.ok(`clean (${report.probesChecked.length} checked)`) : c.err(`EXPOSED: ${exposed.map((p) => p.path).join(', ')}`)}`);
    }

    if (report.findings.length > 0) {
      console.log(`\n  ${c.bold(calm ? 'ISSUES' : 'FINDINGS')} (${report.findings.length})`);
      const shown = report.findings.slice(0, args.all ? report.findings.length : 12);
      for (const f of shown) {
        const sev = f.severity === 'critical' ? c.err('CRIT') : f.severity === 'high' ? c.accent('HIGH') : f.severity === 'medium' ? c.warn('MED ') : c.muted('LOW ');
        console.log(`  ${sev} ${c.bold(f.ruleId)} ${f.title} ${c.muted(`(${f.file})`)}`);
        if (f.hint) console.log(`       ${c.muted(`→ ${f.hint}`)}`);
      }
      if (!args.all && report.findings.length > shown.length) {
        console.log(c.muted(`       ...${report.findings.length - shown.length} more (pass --all to view every finding)`));
      }
    } else {
      console.log(`\n  ${c.ok('■ ZERO DEFECTS DETECTED.')} ${c.muted('Clean headers, no exposed dotfiles, clean served bundles.')}`);
    }
    if (args.badge) {
      console.log(`\n  ${c.ok('BADGE')} Wrote SVG badge → ${path.resolve(args.badge)}`);
    }
    if (report.remediation) {
      if (args.fix) {
        console.log(`\n  ${c.bold('SUGGESTED FIX')} ${c.muted(`(${report.remediation.platform} · ${report.remediation.filename})`)}`);
        for (const line of report.remediation.snippet.split('\n')) {
          console.log(`  ${c.muted('│')} ${line}`);
        }
        if (report.remediation.note) {
          console.log(`  ${c.warn('NOTE')} ${c.muted(report.remediation.note)}`);
        }
      } else {
        console.log(`\n  ${c.muted(`Tip: re-run with --fix for a copy-paste ${report.remediation.filename} patch (${report.remediation.fixesCount} header fix(es)).`)}`);
      }
    }
    console.log('');
  }

  const minScore = args.min ? Number(args.min) : args.strict ? 85 : 0;
  if (report.criticalCount > 0 && args.strict) return 1;
  if (minScore > 0 && report.score < minScore) return 1;
  return 0;
}
