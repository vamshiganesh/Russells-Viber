import fs from 'node:fs';
import path from 'node:path';
import { walkFiles, toPosix, exists, findProjectRoot, writeFileSafe } from '../core/fs-utils.mjs';
import { header, c, bar, padRight } from '../core/ui.mjs';

const UI_EXTS = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro', '.css', '.js', '.mjs', '.ts']);

const VAGUE_CTA_RX = />(?:\s*)(?:click\s+here|submit|learn\s+more|go|read\s+more)(?:\s*)</gi;
const IMG_TAG_RX = /<img\b[^>]*>/gi;
const INPUT_TAG_RX = /<input\b[^>]*>/gi;
const DIV_CLICK_RX = /<(?:div|span)\b[^>]*\bonclick\s*=/gi;
const OUTLINE_NONE_RX = /outline\s*:\s*(?:none|0)\b/gi;
const WIDE_FIXED_RX = /(?<!max-)(?:min-width|width)\s*:\s*(?:1\d{3}|[2-9]\d{3})px/gi;

export function analyzeGhostSwarm(targetDir) {
  const abs = path.resolve(targetDir);
  const files = walkFiles(abs, { exts: UI_EXTS });

  const scores = {
    mobile: 100,
    skeptic: 100,
    keyboard: 100,
    screenReader: 100,
    chaos: 100,
  };
  const issues = [];

  let hasViewport = false;
  let hasLang = false;
  let hasMainLandmark = false;
  let hasH1 = false;
  let hasFocusVisible = false;
  let hasKeyboardShortcut = false;
  let hasMediaQuery = false;
  let hasAriaLive = false;
  let htmlCount = 0;

  for (const fp of files) {
    const rel = toPosix(path.relative(abs, fp)) || path.basename(fp);
    let text;
    try {
      text = fs.readFileSync(fp, 'utf8');
    } catch {
      continue;
    }

    const ext = path.extname(fp).toLowerCase();
    const isHtml = ext === '.html' || ext === '.htm';
    const isCss = ext === '.css';
    const isJs = ['.js', '.mjs', '.jsx', '.ts', '.tsx'].includes(ext);

    if (isHtml) {
      htmlCount += 1;
      if (/<meta\b[^>]*name=["']viewport["']/i.test(text)) hasViewport = true;
      if (/<html\b[^>]*\blang=["'][^"']+["']/i.test(text)) hasLang = true;
      if (/<main\b/i.test(text)) hasMainLandmark = true;
      if (/<h1\b/i.test(text)) hasH1 = true;
      if (/aria-live=|role=["'](?:status|alert)["']/i.test(text)) hasAriaLive = true;

      const vagueMatches = text.match(VAGUE_CTA_RX) || [];
      if (vagueMatches.length > 0) {
        scores.skeptic -= Math.min(30, vagueMatches.length * 10);
        issues.push({ persona: 'Impatient Skeptic', sev: 'MED', file: rel, detail: `${vagueMatches.length} vague CTA label(s) ("Learn more", "Click here", "Submit")` });
      }

      const imgs = text.match(IMG_TAG_RX) || [];
      const badImgs = imgs.filter((tag) => !/\balt\s*=/i.test(tag));
      if (badImgs.length > 0) {
        scores.screenReader -= Math.min(35, badImgs.length * 15);
        issues.push({ persona: 'Screen-Reader User', sev: 'HIGH', file: rel, detail: `${badImgs.length} <img> missing alt attribute` });
      }

      const inputs = text.match(INPUT_TAG_RX) || [];
      const badInputs = inputs.filter((tag) => {
        if (/type=["'](?:hidden|range|checkbox|radio|submit|button)["']/i.test(tag)) return false;
        return !/(?:aria-label|aria-labelledby|placeholder|title)\s*=/i.test(tag);
      });
      if (badInputs.length > 0) {
        scores.screenReader -= Math.min(25, badInputs.length * 10);
        issues.push({ persona: 'Screen-Reader User', sev: 'MED', file: rel, detail: `${badInputs.length} <input> lacking aria-label or label cue` });
      }

      const divClicks = text.match(DIV_CLICK_RX) || [];
      if (divClicks.length > 0) {
        scores.keyboard -= Math.min(40, divClicks.length * 15);
        issues.push({ persona: 'Keyboard Power User', sev: 'HIGH', file: rel, detail: `${divClicks.length} clickable <div>/<span> trap(s) instead of <button>` });
      }
    }

    if (isCss || isHtml) {
      if (/@media\s*\(/i.test(text)) hasMediaQuery = true;
      if (/:focus-visible/i.test(text)) hasFocusVisible = true;
      const fixedWide = text.match(WIDE_FIXED_RX) || [];
      if (fixedWide.length > 0) {
        scores.mobile -= Math.min(35, fixedWide.length * 15);
        issues.push({ persona: 'Distracted First-Timer', sev: 'HIGH', file: rel, detail: `Rigid desktop pixel width (${fixedWide[0]}) risks 375px horizontal overflow` });
      }
      if (OUTLINE_NONE_RX.test(text) && !/:focus-visible/i.test(text)) {
        scores.keyboard -= 20;
        issues.push({ persona: 'Keyboard Power User', sev: 'HIGH', file: rel, detail: 'Removes focus outline without :focus-visible replacement' });
      }
    }

    if (isJs || isHtml) {
      if (/addEventListener\s*\(\s*['"]keydown['"]/i.test(text) || /onKeyDown/i.test(text)) {
        hasKeyboardShortcut = true;
      }
      if (/localStorage\./.test(text) && !/try\s*\{[\s\S]{0,180}localStorage\./.test(text)) {
        scores.chaos -= 15;
        issues.push({ persona: 'Chaos Tester', sev: 'MED', file: rel, detail: 'Unguarded localStorage access (crashes in restricted/private mode)' });
      }
    }
  }

  if (htmlCount > 0) {
    if (!hasViewport) {
      scores.mobile -= 40;
      issues.push({ persona: 'Distracted First-Timer', sev: 'CRIT', file: '(global)', detail: 'Missing <meta name="viewport"> for 375px mobile scaling' });
    }
    if (!hasMediaQuery) {
      scores.mobile -= 15;
      issues.push({ persona: 'Distracted First-Timer', sev: 'MED', file: '(global)', detail: 'No @media responsive breakpoints found' });
    }
    if (!hasLang) {
      scores.screenReader -= 20;
      issues.push({ persona: 'Screen-Reader User', sev: 'MED', file: '(global)', detail: 'Missing lang attribute on <html>' });
    }
    if (!hasMainLandmark) {
      scores.screenReader -= 20;
      issues.push({ persona: 'Screen-Reader User', sev: 'MED', file: '(global)', detail: 'Missing <main> semantic landmark' });
    }
    if (!hasH1) {
      scores.screenReader -= 15;
      issues.push({ persona: 'Screen-Reader User', sev: 'LOW', file: '(global)', detail: 'Missing <h1> page heading' });
    }
    if (!hasAriaLive) {
      scores.chaos -= 10;
      issues.push({ persona: 'Chaos Tester', sev: 'LOW', file: '(global)', detail: 'No aria-live/role="status" feedback channel for async/error states' });
    }
    if (!hasKeyboardShortcut) {
      scores.keyboard -= 15;
      issues.push({ persona: 'Keyboard Power User', sev: 'LOW', file: '(global)', detail: 'No keydown shortcuts wired (Esc, /, Cmd/Ctrl+K)' });
    }
    if (!hasFocusVisible) {
      scores.keyboard -= 5;
    }
  }

  for (const k of Object.keys(scores)) {
    scores[k] = Math.max(0, Math.min(100, scores[k]));
  }
  const avg = Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / 5);

  return { target: toPosix(abs), scannedFiles: files.length, htmlFiles: htmlCount, avgScore: avg, scores, issues };
}

function buildGhostPacket(report) {
  return `# Ghost-User Swarm — Synthetic Focus-Group Packet

> **Run inside a fresh headless browser / Playwright agent with zero codebase knowledge.**

## Static Telemetry Pre-Check
- Target: \`${report.target}\` (${report.scannedFiles} UI files)
- Aggregate UX Score: **${report.avgScore}/100**

| Persona | Static Score |
| :--- | :---: |
| Distracted First-Timer (375px) | ${report.scores.mobile}/100 |
| Impatient Skeptic (Zero-reading) | ${report.scores.skeptic}/100 |
| Keyboard Power User | ${report.scores.keyboard}/100 |
| Screen-Reader Accessibility | ${report.scores.screenReader}/100 |
| Chaos Tester | ${report.scores.chaos}/100 |

## Static Friction Hits (${report.issues.length})
${report.issues.length ? report.issues.map((i) => `- **${i.sev}** [${i.persona}] \`${i.file}\` — ${i.detail}`).join('\n') : '- Zero static blockers detected. Proceed to live browser run!'}

---

## Live 5-Persona Mission
1. **Distracted First-Timer** — 375px mobile, slow 3G, 10s skim. Where do you bounce?
2. **Impatient Skeptic** — Never reads instructions. Click what looks obvious. What surprised or stalled you?
3. **Keyboard Power User** — Mouse unplugged. Tab/Enter/Esc/\`/\`/\`Cmd+K\`. Where did focus die?
4. **Screen-Reader User** — Landmarks, alt text, labels, status announcements only. What's invisible?
5. **Chaos Tester** — Weird Unicode, double-clicks, Back mid-flow, refresh halfway through. What broke?

Return a ranked **UX Friction Heat-Map** (Drop-off severity 1–5) + exact UI/copy fixes.
`;
}

export function runGhost(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const target = path.resolve(args.target || (exists(path.join(rootDir, 'site')) ? path.join(rootDir, 'site') : rootDir));
  if (!exists(target)) {
    console.error(`${c.err('ERROR')} Target not found: ${target}`);
    return 2;
  }

  const report = analyzeGhostSwarm(target);
  const outRel = args.out || '.viber/ghost-swarm.md';
  const outPath = path.resolve(rootDir, outRel);
  writeFileSafe(outPath, buildGhostPacket(report), { force: true });

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
    return 0;
  }

  console.log(header('Ghost-User Swarm (Synthetic Focus Group)', `${report.scannedFiles} UI files`));
  console.log(`  ${c.bold(`UX SCORE: ${report.avgScore}/100`)}  ${c.muted('·')}  ${report.issues.length} friction hit(s)\n`);
  const labels = [
    ['MOBILE (375px)', report.scores.mobile],
    ['SKEPTIC', report.scores.skeptic],
    ['KEYBOARD', report.scores.keyboard],
    ['SCREEN-READER', report.scores.screenReader],
    ['CHAOS TESTER', report.scores.chaos],
  ];
  for (const [label, val] of labels) {
    console.log(`  ${padRight(label, 15)} ${bar(val, 100, 22)}  ${String(val).padStart(3)}/100`);
  }

  if (report.issues.length > 0) {
    console.log(`\n  ${c.bold('TOP FRICTION HITS')}`);
    for (const i of report.issues.slice(0, 8)) {
      console.log(`  ${i.sev === 'CRIT' || i.sev === 'HIGH' ? c.err(padRight(i.sev, 4)) : c.warn(padRight(i.sev, 4))} ${c.bold(i.persona)} · ${i.detail} ${c.muted(`(${i.file})`)}`);
    }
  }
  console.log(`\n  ${c.ok('PACKET')} ${outPath}\n`);
  return 0;
}
