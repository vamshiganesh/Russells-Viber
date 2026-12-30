import fs from 'node:fs';
import path from 'node:path';
import { walkFiles, toPosix, exists, findProjectRoot, writeFileSafe } from '../core/fs-utils.mjs';
import { header, c, bar, padRight } from '../core/ui.mjs';

const UI_EXTS = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);

export function analyzeSurfaceArea(targetDir) {
  const abs = path.resolve(targetDir);
  const files = walkFiles(abs, { exts: UI_EXTS });

  const perFile = [];
  const totals = { buttons: 0, links: 0, inputs: 0, selects: 0, navLinks: 0 };

  for (const fp of files) {
    const rel = toPosix(path.relative(abs, fp)) || path.basename(fp);
    let text;
    try {
      text = fs.readFileSync(fp, 'utf8');
    } catch {
      continue;
    }

    const buttons = (text.match(/<button\b/gi) || []).length;
    const links = (text.match(/<a\b/gi) || []).length;
    const inputs = (text.match(/<(?:input|textarea)\b/gi) || []).length;
    const selects = (text.match(/<select\b/gi) || []).length;
    const navBlocks = text.match(/<nav\b[\s\S]*?<\/nav>/gi) || [];
    const navLinks = navBlocks.reduce((n, blk) => n + (blk.match(/<a\b/gi) || []).length, 0);

    const surfaceCount = buttons + links + inputs + selects;
    totals.buttons += buttons;
    totals.links += links;
    totals.inputs += inputs;
    totals.selects += selects;
    totals.navLinks += navLinks;

    perFile.push({ file: rel, buttons, links, inputs, selects, navLinks, surfaceCount });
  }

  perFile.sort((a, b) => b.surfaceCount - a.surfaceCount);
  const totalControls = totals.buttons + totals.links + totals.inputs + totals.selects;

  // Lower controls = sharper focus; flag screens with > 22 interactive elements or > 6 nav links
  let status = 'LEAN & ICONIC';
  let simplicityScore = 100;
  if (totalControls > 40) simplicityScore -= 25;
  else if (totalControls > 24) simplicityScore -= 12;
  if (totals.navLinks > 7) simplicityScore -= 20;
  else if (totals.navLinks > 5) simplicityScore -= 8;
  simplicityScore = Math.max(0, simplicityScore);

  if (simplicityScore < 65) status = 'BLOAT ALERT — SHARPEN THE BLADE';
  else if (simplicityScore < 85) status = 'PRIME FOR 30% CUT';

  return { target: toPosix(abs), files: perFile, totals, totalControls, simplicityScore, status };
}

function buildGuillotineReport(report) {
  const cutTarget = Math.max(1, Math.round(report.totalControls * 0.5));
  return `# Anti-Feature Guillotine Report (1-Button Iconic Rewrite)

- Target: \`${report.target}\`
- Total Interactive Controls: **${report.totalControls}** (target after 50% cut: **~${cutTarget}**)
- Top Nav Links: **${report.totals.navLinks}** (recommended: **<= 5**)
- Simplicity Score: **${report.simplicityScore}/100 — ${report.status}**

## Surface Inventory
| File | Buttons | Links | Inputs | Selects | Total |
| :--- | :---: | :---: | :---: | :---: | :---: |
${report.files.map((f) => `| \`${f.file}\` | ${f.buttons} | ${f.links} | ${f.inputs} | ${f.selects} | **${f.surfaceCount}** |`).join('\n') || '| (no UI files found) | 0 | 0 | 0 | 0 | 0 |'}

## 3 Guillotine Questions Before Shipping
1. **Smart Defaults:** Which toggles/sliders/filters can vanish behind one sane default?
2. **Collapse to One Signature Action:** Which 3-step sequence becomes 1 button?
3. **Move Out of Sight:** Which secondary controls belong behind \`~\` or a \`Cmd+K\` command palette instead of clogging the main canvas?
`;
}

export function runCut(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const target = path.resolve(args.target || (exists(path.join(rootDir, 'site')) ? path.join(rootDir, 'site') : rootDir));
  if (!exists(target)) {
    console.error(`${c.err('ERROR')} Target not found: ${target}`);
    return 2;
  }

  const report = analyzeSurfaceArea(target);
  const outRel = args.out || '.viber/guillotine-report.md';
  const outPath = path.resolve(rootDir, outRel);
  writeFileSafe(outPath, buildGuillotineReport(report), { force: true });

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
    return 0;
  }

  console.log(header('Anti-Feature Guillotine (Surface Audit)', `${report.files.length} UI file(s)`));
  console.log(`  ${bar(report.simplicityScore, 100, 22)}  ${c.bold(`${report.simplicityScore}/100`)}  ${c.muted('·')}  ${report.status}\n`);
  console.log(`  ${padRight('Buttons', 16)} ${c.bold(String(report.totals.buttons))}`);
  console.log(`  ${padRight('Links', 16)} ${c.bold(String(report.totals.links))}  ${c.muted(`(${report.totals.navLinks} in <nav>)`)}`);
  console.log(`  ${padRight('Inputs/Selects', 16)} ${c.bold(String(report.totals.inputs + report.totals.selects))}`);
  console.log(`  ${padRight('Total Controls', 16)} ${c.accent(c.bold(String(report.totalControls)))}  ${c.muted(`→ 50% cut target: ${Math.max(1, Math.round(report.totalControls * 0.5))}`)}`);
  console.log(`\n  ${c.ok('REPORT')} ${outPath}\n`);
  return 0;
}
