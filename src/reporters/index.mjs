// Output formatters for Russells-Viber scan reports (ASCII card, SVG badge, Markdown, SARIF 2.1.0).

export function renderScoreCardAscii(report) {
  const w = 58;
  const line = '═'.repeat(w);
  const thin = '─'.repeat(w);
  const row = (txt) => `║ ${txt.padEnd(w - 2)} ║`;
  const pctBar = (earned, max) => {
    const n = Math.round((earned / max) * 12);
    return `${'█'.repeat(n)}${'░'.repeat(12 - n)}`;
  };

  const out = [
    `╔${line}╗`,
    row('RUSSELLS-VIBER · ANTI-SLOP AUDIT CARD'),
    `╠${line}╣`,
    row(`SCORE: ${String(report.score).padStart(3)}/100   GRADE: ${report.grade.padEnd(2)}   ${report.verdict}`),
    row(`SECURITY: ${String(report.securityScore ?? report.score).padStart(3)}/100   CRAFT: ${String(report.craftScore ?? report.score).padStart(3)}/100   FILES: ${report.scannedFiles}`),
    `╟${thin}╢`,
    row(`TASTE       ${pctBar(report.breakdown.taste.earned, report.breakdown.taste.max)}  ${String(report.breakdown.taste.earned).padStart(2)}/${report.breakdown.taste.max}`),
    row(`COPY        ${pctBar(report.breakdown.copy.earned, report.breakdown.copy.max)}  ${String(report.breakdown.copy.earned).padStart(2)}/${report.breakdown.copy.max}`),
    row(`DEAD-CLICKS ${pctBar(report.breakdown.clicks.earned, report.breakdown.clicks.max)}  ${String(report.breakdown.clicks.earned).padStart(2)}/${report.breakdown.clicks.max}`),
    row(`SECRETS     ${pctBar(report.breakdown.secrets.earned, report.breakdown.secrets.max)}  ${String(report.breakdown.secrets.earned).padStart(2)}/${report.breakdown.secrets.max}`),
    row(`HYGIENE     ${pctBar(report.breakdown.hygiene.earned, report.breakdown.hygiene.max)}  ${String(report.breakdown.hygiene.earned).padStart(2)}/${report.breakdown.hygiene.max}`),
    row(`PROTOCOL    ${pctBar(report.breakdown.protocol.earned, report.breakdown.protocol.max)}  ${String(report.breakdown.protocol.earned).padStart(2)}/${report.breakdown.protocol.max}`),
    `╚${line}╝`,
  ];
  return out.join('\n');
}

export function renderBadgeSvg(report) {
  const value = `${report.score}/100 · ${report.grade}`;
  const accent = report.score >= 85 ? '#1B6B40' : report.score >= 65 ? '#9A5B00' : '#B42318';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="212" height="24" role="img" aria-label="Anti-Slop: ${value}">
  <rect width="212" height="24" fill="#141413"/>
  <rect x="94" width="118" height="24" fill="${accent}"/>
  <text x="10" y="16" fill="#FAF9F5" font-family="ui-monospace,SFMono-Regular,Consolas,monospace" font-size="11" font-weight="700" letter-spacing="0.06em">ANTI-SLOP</text>
  <text x="153" y="16" fill="#FAF9F5" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Consolas,monospace" font-size="11" font-weight="700" letter-spacing="0.04em">${value}</text>
</svg>
`;
}

export function renderMarkdownReport(report) {
  const lines = [
    `## Russells-Viber Audit — **${report.score}/100 (${report.grade})**`,
    `Verdict: **${report.verdict}** · Security: **${report.securityScore ?? report.score}/100** · Craft: **${report.craftScore ?? report.score}/100** · Scanned \`${report.scannedFiles}\` files (\`${report.totalLines}\` lines)`,
    '',
    '| Dimension | Score |',
    '| :--- | :---: |',
    ...Object.entries(report.breakdown).map(([k, v]) => `| ${k} | ${v.earned}/${v.max} |`),
  ];

  if (report.findings.length > 0) {
    lines.push('', '### Findings', '');
    for (const f of report.findings.slice(0, 20)) {
      lines.push(`- **${f.ruleId}** (\`${f.severity}\`${f.tier ? ` · \`${f.tier}\`` : ''}) — ${f.title} · \`${f.file}:${f.line}\``);
      if (f.hint) lines.push(`  - *Fix:* ${f.hint}`);
    }
    if (report.findings.length > 20) {
      lines.push(`- ...and ${report.findings.length - 20} more findings.`);
    }
  }
  return `${lines.join('\n')}\n`;
}

export function renderSarifReport(report) {
  const ruleMap = new Map();
  const levelFor = (sev) => (sev === 'critical' || sev === 'high' ? 'error' : sev === 'medium' ? 'warning' : 'note');

  for (const f of report.findings) {
    if (!ruleMap.has(f.ruleId)) {
      ruleMap.set(f.ruleId, {
        id: f.ruleId,
        shortDescription: { text: f.title },
        help: { text: f.hint || f.title },
        defaultConfiguration: { level: levelFor(f.severity) },
      });
    }
  }

  return {
    $schema: 'https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: {
            name: 'Russells-Viber',
            informationUri: 'https://github.com/vamshiganesh/Russells-Viber',
            version: '1.1.0',
            rules: [...ruleMap.values()],
          },
        },
        results: report.findings.map((f) => ({
          ruleId: f.ruleId,
          level: levelFor(f.severity),
          message: { text: `${f.title}${f.hint ? ` — ${f.hint}` : ''}` },
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: f.file === '(aggregate)' ? '.' : f.file },
                region: { startLine: Math.max(1, f.line || 1) },
              },
            },
          ],
        })),
      },
    ],
  };
}
