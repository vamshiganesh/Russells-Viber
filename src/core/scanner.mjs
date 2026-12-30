import fs from 'node:fs';
import path from 'node:path';
import { walkFiles, toPosix, exists, loadIgnoreMatchers, isIgnoredPath } from './fs-utils.mjs';
import { maskSecret } from './ui.mjs';

const CODE_EXTS = new Set([
  '.html', '.htm', '.css', '.scss', '.sass', '.less',
  '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx',
  '.vue', '.svelte', '.astro', '.json', '.md', '.py', '.sql',
]);

const UI_EXTS = new Set(['.html', '.htm', '.css', '.scss', '.sass', '.less', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro', '.mjs']);

const HEX_RX = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;

// Build sensitive patterns without embedding literal fake tokens that look like real secrets.
export const SECRET_RULES = [
  {
    id: 'SEC-001',
    title: '[Pants-On-Before-Prod] Hardcoded OpenAI-style API key',
    rx: new RegExp('\\bsk-' + '(?:proj-)?[A-Za-z0-9_-]{20,}\\b'),
    severity: 'critical',
    penalty: 15,
  },
  {
    id: 'SEC-002',
    title: '[Pants-On-Before-Prod] Hardcoded AWS access key ID',
    rx: new RegExp('\\bAKIA' + '[0-9A-Z]{16}\\b'),
    severity: 'critical',
    penalty: 15,
  },
  {
    id: 'SEC-003',
    title: '[Pants-On-Before-Prod] Hardcoded GitHub personal access token',
    rx: new RegExp('\\bgh' + '[pousr]_[A-Za-z0-9]{20,}\\b'),
    severity: 'critical',
    penalty: 15,
  },
  {
    id: 'SEC-004',
    title: '[Pants-On-Before-Prod] Hardcoded private key block',
    rx: new RegExp('-----BEGIN ' + '(?:RSA |EC |OPENSSH )?PRIVATE KEY-----'),
    severity: 'critical',
    penalty: 15,
  },
  {
    id: 'SEC-005',
    title: '[Pants-On-Before-Prod] Hardcoded credential assignment',
    rx: /(?:api[_-]?key|secret[_-]?key|access[_-]?token|auth[_-]?token)\s*[:=]\s*['"][A-Za-z0-9_\-./+=]{16,}['"]/i,
    severity: 'critical',
    penalty: 12,
  },
  {
    id: 'SEC-006',
    title: '[Pants-On-Before-Prod] Hardcoded Bearer authorization token',
    rx: /\bBearer\s+(?!\$\{|<)[A-Za-z0-9_\-.=]{16,}\b/,
    severity: 'critical',
    penalty: 15,
  },
];

export const TEXT_RULES = [
  {
    id: 'SLOP-001',
    category: 'taste',
    severity: 'high',
    penalty: 10,
    title: 'Purple/indigo/cyan gradient cliché',
    hint: 'Replace statistical-mean gradients with matte surface shifts and crisp 1px hairlines.',
    exts: UI_EXTS,
    rx: /(?:linear|radial|conic)-gradient\([^;{}]*(?:#(?:6366f1|8b5cf6|a855f7|7c3aed|9333ea|6d28d9|4f46e5|06b6d4|22d3ee|ec4899|d946ef)|indigo|violet|purple|fuchsia|cyan)/i,
  },
  {
    id: 'SLOP-002',
    category: 'taste',
    severity: 'medium',
    penalty: 7,
    title: 'Tailwind purple/indigo gradient class',
    hint: 'Swap generic from-purple/indigo gradients for a deliberate single-accent palette.',
    exts: UI_EXTS,
    rx: /bg-gradient-to-[a-z]+\s+[^"'`]*?(?:from|via|to)-(?:purple|indigo|violet|fuchsia|cyan)-\d{3}/i,
  },
  {
    id: 'SLOP-003',
    category: 'taste',
    severity: 'medium',
    penalty: 6,
    title: 'Neon dark-mode glow shadow',
    hint: 'Remove glowing halo box-shadows; rely on contrast, spacing, and subtle elevation.',
    exts: UI_EXTS,
    rx: /box-shadow\s*:[^;{}]*rgba\(\s*(?:139|124|99|168|6|34|236)\s*,\s*(?:92|58|102|85|182|211|72)\s*,[^)]+\)/i,
  },
  {
    id: 'SLOP-004',
    category: 'taste',
    severity: 'medium',
    penalty: 5,
    title: 'Fake glassmorphism blur-on-blur',
    hint: 'Replace heavy backdrop-filter blur cards with solid matte surfaces from tokens.json.',
    exts: UI_EXTS,
    rx: /backdrop-filter\s*:\s*blur\(\s*(?:1[2-9]|[2-9]\d)px\s*\)/i,
  },
  {
    id: 'SLOP-005',
    category: 'taste',
    severity: 'low',
    penalty: 3,
    title: 'Default Inter font fallback cliché',
    hint: 'Pair a characterful display/grotesk stack with a tabular monospace face.',
    exts: UI_EXTS,
    rx: /font-family\s*:\s*['"]?Inter['"]?/i,
  },
  {
    id: 'SLOP-007',
    category: 'taste',
    severity: 'low',
    penalty: 3,
    title: '[Beige-Mono-Rehab] Overused AI font cliché (Space Grotesk / JetBrains Mono / Syne)',
    hint: 'Reach for domain-native system, editorial serif, or humanist grotesk stacks instead of default AI font pairs.',
    exts: UI_EXTS,
    rx: /--(?:sans|mono|font(?:-[a-z]+)?)\s*:[^;\n]*(?:Space\s+Grotesk|Plus\s+Jakarta\s+Sans|Syne|JetBrains\s+Mono)|font-family\s*:[^;\n]*(?:Space\s+Grotesk|Plus\s+Jakarta\s+Sans|Syne|JetBrains\s+Mono)/i,
  },
  {
    id: 'SLOP-009',
    category: 'taste',
    severity: 'low',
    penalty: 3,
    title: '[Beige-Mono-Rehab] Middle-dot eyebrow stuffing (A · B · C)',
    hint: 'Say one clear thing per label instead of chaining uppercase fragments with middle dots.',
    exts: new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']),
    rx: /(?:eyebrow|card-bar|card-head|meta|label)[^>]*>[^<]*·[^<]*·[^<]*</i,
  },
  {
    id: 'COPY-001',
    category: 'copy',
    severity: 'high',
    penalty: 8,
    title: 'Lorem Ipsum placeholder text',
    hint: 'Replace Lorem Ipsum with domain-authentic copy that has realistic length entropy.',
    exts: UI_EXTS,
    rx: /\blorem\s+ipsum\b/i,
  },
  {
    id: 'COPY-002',
    category: 'copy',
    severity: 'medium',
    penalty: 6,
    title: 'Fake seed identity ("John Doe" / "Acme Corp")',
    hint: 'Use realistic names, mixed statuses, and uneven titles to expose layout edge cases.',
    exts: UI_EXTS,
    rx: /\b(?:John\s+Doe|Jane\s+Doe|Acme\s+Corp(?:oration)?)\b/i,
  },
  {
    id: 'COPY-003',
    category: 'copy',
    severity: 'medium',
    penalty: 5,
    title: 'AI marketing buzzword cliché',
    hint: 'Cut filler hype words. Say concretely what the tool measures, builds, or prevents.',
    exts: UI_EXTS,
    rx: /\b(?:supercharge\s+your|elevate\s+your|unlock\s+the\s+power|seamless(?:ly)?\s+(?:workflow|experience|integration)|next-gen(?:eration)?\s+platform|revolutionize\s+the\s+way)\b/i,
  },
  {
    id: 'COPY-004',
    category: 'copy',
    severity: 'low',
    penalty: 3,
    title: '[Beige-Mono-Rehab] Verbose self-narrating UI meta-copy',
    hint: 'Cut instructional captions explaining obvious UI or boasting about what the UI avoids.',
    exts: new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']),
    rx: /\b(?:Zero purple gradients|Zero SaaS templates|Escape the statistical mean|in one screen\.?\s*Press)\b/i,
  },
  {
    id: 'CLICK-001',
    category: 'clicks',
    severity: 'high',
    penalty: 8,
    title: 'Empty click handler (Potemkin button)',
    hint: 'Zero-Dead-Click Contract: wire a real state change or remove the button.',
    exts: UI_EXTS,
    rx: /onClick\s*=\s*\{\s*\(\s*\)\s*=>\s*\{\s*(?:\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\s*)*\}\s*\}|onclick\s*=\s*["']\s*["']/i,
  },
  {
    id: 'CLICK-002',
    category: 'clicks',
    severity: 'medium',
    penalty: 5,
    title: 'Placeholder alert("coming soon") action',
    hint: 'Omit unbuilt controls cleanly until their milestone ships.',
    exts: UI_EXTS,
    rx: /alert\s*\(\s*['"`][^'"`]*coming\s+soon[^'"`]*['"`]\s*\)/i,
  },
  {
    id: 'CLICK-003',
    category: 'clicks',
    severity: 'medium',
    penalty: 4,
    title: 'Dead href="#" anchor link',
    hint: 'Bind real navigation/action handlers or replace with a <button type="button">.',
    exts: new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']),
    rx: /<a\b[^>]*\bhref\s*=\s*["']#["'](?![^>]*data-action)/i,
  },
  {
    id: 'HYG-001',
    category: 'hygiene',
    severity: 'low',
    penalty: 3,
    title: 'Empty catch block silently swallowing errors',
    hint: 'Handle, log cleanly, or rethrow errors instead of masking broken state.',
    exts: new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx']),
    rx: /catch\s*(?:\([^)]*\))?\s*\{\s*\}/,
  },
  {
    id: 'HYG-002',
    category: 'hygiene',
    severity: 'low',
    penalty: 2,
    title: 'TypeScript escape hatch (@ts-ignore / @ts-nocheck)',
    hint: 'Fix the underlying type boundary instead of silencing the compiler.',
    exts: new Set(['.ts', '.tsx']),
    rx: /@ts-(?:ignore|nocheck)\b/,
  },
  {
    id: 'GOBLIN-001',
    category: 'secrets',
    severity: 'high',
    penalty: 10,
    title: '[Paranoid-Goblin] Dynamic code execution (eval / new Function / alias)',
    hint: 'Ban eval(), new Function(), and indirect eval aliases; use JSON.parse or safe evaluators.',
    exts: new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx']),
    rx: /\b(?:eval\s*\(|new\s+Function\s*\()|=\s*(?:window|globalThis|self)\s*\[\s*['"](?:eval|Function)['"]\s*\]|=\s*eval\b|\(\s*0\s*,\s*eval\s*\)/,
  },
  {
    id: 'GOBLIN-002',
    category: 'secrets',
    severity: 'high',
    penalty: 8,
    title: '[Paranoid-Goblin] Unsafe HTML sink (dangerouslySetInnerHTML)',
    hint: 'Escape or sanitize untrusted HTML strictly before rendering.',
    exts: new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte']),
    rx: /dangerouslySetInnerHTML\b/,
  },
  {
    id: 'GOBLIN-003',
    category: 'secrets',
    severity: 'high',
    penalty: 10,
    title: '[Paranoid-Goblin] Unsafe Python pickle deserialization',
    hint: 'Never unpickle untrusted bytes; use JSON or strictly validated schemas.',
    exts: new Set(['.py']),
    rx: /\bpickle\.loads?\s*\(/,
  },
  {
    id: 'GOBLIN-004',
    category: 'secrets',
    severity: 'high',
    penalty: 8,
    title: '[Paranoid-Goblin] Unsafe DOM HTML sink (innerHTML / outerHTML / document.write)',
    hint: 'Prefer textContent or DOM construction APIs; sanitize strictly if HTML is required.',
    exts: new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte']),
    rx: /\.(?:innerHTML|outerHTML)\s*=(?!=)|\[\s*['"](?:innerHTML|outerHTML|inner['"]\s*\+\s*['"]HTML)['"]\s*\]\s*=(?!=)|\bdocument\.write(?:ln)?\s*\(/,
  },
  {
    id: 'GOBLIN-005',
    category: 'secrets',
    severity: 'high',
    penalty: 10,
    title: '[Paranoid-Goblin] Unsafe Python shell / YAML execution',
    hint: 'Use subprocess argument lists without shell=True, avoid os.system, and use yaml.safe_load.',
    exts: new Set(['.py']),
    rx: /\bshell\s*=\s*True\b|\bos\.system\s*\(|\byaml\.load\s*\((?![^)]*SafeLoader)/,
  },
  {
    id: 'GOBLIN-006',
    category: 'secrets',
    severity: 'high',
    penalty: 10,
    title: '[Paranoid-Goblin] Interpolated Node command execution (exec / execSync)',
    hint: 'Use execFile/spawn with an explicit argument array instead of shell string interpolation.',
    exts: new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx']),
    rx: /\bexec(?:Sync)?\s*\(\s*(?:`[^`]*\$\{|['"][^'"]*['"]\s*\+)/,
  },
  {
    id: 'AMNESIA-001',
    category: 'secrets',
    severity: 'high',
    penalty: 10,
    title: '[Bouncer-With-Amnesia] Permissive RLS policy (USING true)',
    hint: 'Default-deny Row-Level Security and bind explicit owner_id = auth.uid() checks.',
    exts: new Set(['.sql']),
    rx: /USING\s*\(\s*true\s*\)/i,
  },
  {
    id: 'AMNESIA-002',
    category: 'secrets',
    severity: 'high',
    penalty: 10,
    title: '[Bouncer-With-Amnesia] Interpolated SQL query string',
    hint: 'Use parameterized placeholders ($1, ?) instead of interpolating variables into SQL.',
    exts: new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.py']),
    rx: /(?:`[^`]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^`]*\$\{|f['"][^'"]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^'"]*\{)/i,
  },
  {
    id: 'POLY-001',
    category: 'hygiene',
    severity: 'medium',
    penalty: 4,
    title: '[Polygraph-Test] Skipped or neutered test assertion',
    hint: 'Never skip or weaken failing tests to manufacture green checkmarks.',
    exts: new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx']),
    rx: /\b(?:it\.skip|test\.skip|describe\.skip|xit|xdescribe)\s*\(/,
  },
  {
    id: 'TURING-001',
    category: 'copy',
    severity: 'medium',
    penalty: 5,
    title: '[Reverse-Turing] Robotic generic error message',
    hint: 'State specifically what failed and the exact next action instead of generic boilerplate.',
    exts: UI_EXTS,
    rx: /\b(?:an\s+unexpected\s+error\s+occurred|oops!\s*something\s+went\s+wrong|something\s+went\s+wrong\.?\s+please\s+try\s+again)\b/i,
  },
  {
    id: 'TURING-002',
    category: 'copy',
    severity: 'low',
    penalty: 3,
    title: '[Reverse-Turing] Sterile template empty-state / CTA tell',
    hint: 'Replace generic template copy with domain-specific action language.',
    exts: UI_EXTS,
    rx: /\b(?:get\s+started\s+today|welcome\s+to\s+your\s+dashboard|your\s+journey\s+starts\s+here|all-in-one\s+solution|game-changing\s+(?:platform|tool))\b/i,
  },
  {
    id: 'TURING-003',
    category: 'copy',
    severity: 'low',
    penalty: 3,
    title: '[Reverse-Turing] AI filler transition phrase',
    hint: 'Cut conversational fluff; write like a tight, opinionated studio manual.',
    exts: UI_EXTS,
    rx: /\b(?:let'?s\s+dive\s+in|effortlessly\s+manage|unlock\s+your\s+potential)\b/i,
  },
  {
    id: 'TURING-004',
    category: 'clicks',
    severity: 'low',
    penalty: 3,
    title: '[Reverse-Turing] Raw browser alert()/confirm()/prompt() dialog',
    hint: 'Replace blocking native popups with inline state feedback or keyboard-friendly dialogs.',
    exts: new Set(['.html', '.htm', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte']),
    rx: /\bwindow\.(?:alert|confirm|prompt)\s*\(/,
  },
];

export const CATEGORY_MAX = {
  taste: 25,
  copy: 20,
  clicks: 20,
  secrets: 15,
  hygiene: 10,
  protocol: 10,
};

export function formatRuleTitle(title, calm = false) {
  if (!calm) return title;
  return String(title || '').replace(/^\[[^\]]+\]\s*/, '');
}

export function gradeForScore(score) {
  if (score >= 95) return 'A+';
  if (score >= 90) return 'A';
  if (score >= 82) return 'B+';
  if (score >= 75) return 'B';
  if (score >= 65) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

export function verdictForScore(score, { calm = false } = {}) {
  if (calm) {
    if (score >= 95) return 'PASS — CLEAN';
    if (score >= 85) return 'PASS — MINOR ITEMS';
    if (score >= 70) return 'REVIEW SUGGESTED';
    if (score >= 50) return 'ACTION REQUIRED';
    return 'CRITICAL — FIX REQUIRED';
  }
  if (score >= 95) return 'CERTIFIED ANTI-SLOP';
  if (score >= 85) return 'SHIPPABLE CRAFT';
  if (score >= 70) return 'NEEDS SUBTRACTION PASS';
  if (score >= 50) return 'SLOP DRIFT DETECTED';
  return 'POTEMKIN ALERT — REBUILD';
}

export const MULTILINE_RULES = [
  {
    id: 'SLOP-001',
    category: 'taste',
    severity: 'high',
    penalty: 10,
    title: 'Purple/indigo/cyan gradient cliché',
    hint: 'Replace statistical-mean gradients with matte surface shifts and crisp 1px hairlines.',
    exts: UI_EXTS,
    rx: /(?:linear|radial|conic)-gradient\([^)]{0,240}(?:#(?:6366f1|8b5cf6|a855f7|7c3aed|9333ea|6d28d9|4f46e5|06b6d4|22d3ee|ec4899|d946ef)|\b(?:indigo|violet|purple|fuchsia|cyan)\b)[^)]{0,120}\)/gi,
  },
  {
    id: 'CLICK-001',
    category: 'clicks',
    severity: 'high',
    penalty: 8,
    title: 'Empty click handler (Potemkin button)',
    hint: 'Zero-Dead-Click Contract: wire a real state change or remove the button.',
    exts: UI_EXTS,
    rx: /onClick\s*=\s*\{\s*\(\s*\)\s*=>\s*\{\s*(?:\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\s*)*\}\s*\}/gi,
  },
];

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

export function scanCodeText(text, filename = 'snippet.html', { ignoreRules = [] } = {}) {
  const ext = path.extname(filename).toLowerCase() || '.html';
  const raw = String(text);
  const lines = raw.split(/\r?\n/);
  const ignored = new Set(ignoreRules.map((r) => String(r).toUpperCase()));

  if (lines.slice(0, 5).some((l) => l.includes('viber-ignore-file'))) {
    return [];
  }

  const findings = [];
  const seenKey = new Set();

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.includes('viber-ignore')) continue;

    for (const rule of TEXT_RULES) {
      if (ignored.has(rule.id)) continue;
      if (rule.exts && !rule.exts.has(ext)) continue;
      if (rule.rx.test(line)) {
        const key = `${rule.id}::${i + 1}`;
        seenKey.add(key);
        findings.push({
          ruleId: rule.id,
          category: rule.category,
          severity: rule.severity,
          penalty: rule.penalty,
          title: rule.title,
          hint: rule.hint,
          file: filename,
          line: i + 1,
          excerpt: line.trim().slice(0, 100),
        });
      }
    }

    for (const rule of SECRET_RULES) {
      if (ignored.has(rule.id)) continue;
      const m = line.match(rule.rx);
      if (m) {
        findings.push({
          ruleId: rule.id,
          category: 'secrets',
          severity: rule.severity,
          penalty: rule.penalty,
          title: rule.title,
          hint: 'Remove immediately, rotate the key, and read from environment variables.',
          file: filename,
          line: i + 1,
          excerpt: `Matched ${maskSecret(m[0])}`,
        });
      }
    }
  }

  // Multiline structural pass for formatting that evades line-by-line checks
  for (const rule of MULTILINE_RULES) {
    if (ignored.has(rule.id)) continue;
    if (rule.exts && !rule.exts.has(ext)) continue;
    rule.rx.lastIndex = 0;
    let m;
    while ((m = rule.rx.exec(raw)) !== null) {
      if (!m[0].includes('\n')) continue;
      const lineNum = lineNumberAt(raw, m.index);
      if (lines[lineNum - 1]?.includes('viber-ignore')) continue;
      const key = `${rule.id}::${lineNum}`;
      if (seenKey.has(key)) continue;
      seenKey.add(key);
      findings.push({
        ruleId: rule.id,
        category: rule.category,
        severity: rule.severity,
        penalty: rule.penalty,
        title: rule.title,
        hint: rule.hint,
        file: filename,
        line: lineNum,
        excerpt: m[0].replace(/\s+/g, ' ').trim().slice(0, 100),
      });
    }
  }

  // CSS custom property resolution pass (flags gradients referencing banned --var colors)
  if (!ignored.has('SLOP-001') && UI_EXTS.has(ext)) {
    const BANNED_COLOR_RX = /#(?:6366f1|8b5cf6|a855f7|7c3aed|9333ea|6d28d9|4f46e5|06b6d4|22d3ee|ec4899|d946ef)\b|\b(?:indigo|violet|purple|fuchsia|cyan)\b/i;
    const bannedVars = new Set();
    const varDeclRx = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}\n]+)/g;
    let vm;
    while ((vm = varDeclRx.exec(raw)) !== null) {
      if (BANNED_COLOR_RX.test(vm[2])) bannedVars.add(vm[1]);
    }
    if (bannedVars.size > 0) {
      const gradRx = /(?:linear|radial|conic)-gradient\(([^)]{0,360})\)/gi;
      let gm;
      while ((gm = gradRx.exec(raw)) !== null) {
        const usedVars = [...gm[1].matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)].map((x) => x[1]);
        const hitVar = usedVars.find((v) => bannedVars.has(v));
        if (!hitVar) continue;
        const lineNum = lineNumberAt(raw, gm.index);
        if (lines[lineNum - 1]?.includes('viber-ignore')) continue;
        const key = `SLOP-001::${lineNum}`;
        if (seenKey.has(key)) continue;
        seenKey.add(key);
        findings.push({
          ruleId: 'SLOP-001',
          category: 'taste',
          severity: 'high',
          penalty: 10,
          title: `Purple/indigo/cyan gradient cliché (via var(${hitVar}))`,
          hint: 'Replace statistical-mean gradients with matte surface shifts and crisp 1px hairlines.',
          file: filename,
          line: lineNum,
          excerpt: gm[0].replace(/\s+/g, ' ').trim().slice(0, 100),
        });
      }
    }
  }

  // Second-order AI slop file-level heuristics (sequential eyebrow numbering & monospace overuse)
  if (!ignored.has('SLOP-008') && new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']).has(ext)) {
    const seqHits = [];
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].includes('viber-ignore')) continue;
      if (/>\s*(?:0[1-9]|1[0-9])\s*·\s*[A-Za-z]|>\s*STEP\s+0[1-9]\b/i.test(lines[i])) {
        seqHits.push(i + 1);
      }
    }
    if (seqHits.length >= 3) {
      findings.push({
        ruleId: 'SLOP-008',
        category: 'taste',
        severity: 'low',
        penalty: 3,
        title: `[Beige-Mono-Rehab] Repetitive sequential eyebrow numbering (${seqHits.length}×)`,
        hint: 'Drop decorative 01 · / STEP 01 prefixes unless sequence order genuinely matters.',
        file: filename,
        line: seqHits[0],
        excerpt: `${seqHits.length} numbered labels (lines ${seqHits.slice(0, 4).join(', ')})`,
      });
    }
  }

  if (!ignored.has('SLOP-010') && new Set(['.css', '.scss', '.html', '.htm']).has(ext)) {
    let monoLines = 0;
    let firstLine = 1;
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].includes('viber-ignore')) continue;
      if (/font(?:-family)?\s*:[^;\n]*(?:var\(--mono\)|ui-monospace|JetBrains\s+Mono|SFMono)/i.test(lines[i])) {
        if (monoLines === 0) firstLine = i + 1;
        monoLines += 1;
      }
    }
    if (monoLines >= 7) {
      findings.push({
        ruleId: 'SLOP-010',
        category: 'taste',
        severity: 'low',
        penalty: 3,
        title: `[Beige-Mono-Rehab] Monospace overuse (${monoLines} declarations)`,
        hint: 'Restrict monospace to code, commands, IDs, and tabular numbers — keep buttons, headings, and prose in sans or serif.',
        file: filename,
        line: firstLine,
        excerpt: `${monoLines} monospace declarations collapse typographic hierarchy`,
      });
    }
  }

  return findings;
}

function finalizeReport({ absTarget, files, checkProtocol, maxFileLines, ignoreRules, mode }) {
  const ignored = new Set((ignoreRules || []).map((r) => String(r).toUpperCase()));
  const findings = [];
  const uniqueHexes = new Set();
  let scannedFiles = 0;
  let totalLines = 0;

  for (const filePath of files) {
    const rel = toPosix(path.relative(absTarget, filePath)) || path.basename(filePath);
    const ext = path.extname(filePath).toLowerCase();

    // Avoid self-flagging scanner rule definitions when scanning the CLI repo itself
    if (rel === 'src/core/scanner.mjs') continue;

    // Skip huge minified bundles
    if (rel.endsWith('.min.js') || rel.endsWith('.min.css')) continue;

    let content;
    try {
      content = fs.readFileSync(filePath, 'utf8');
    } catch {
      continue;
    }

    scannedFiles += 1;
    const lines = content.split(/\r?\n/);
    totalLines += lines.length;

    if (lines.slice(0, 5).some((l) => l.includes('viber-ignore-file'))) {
      continue;
    }

    // Skip markdown/json documentation for UI slop rules; still check secrets
    const isDoc = ext === '.md' || ext === '.json';
    if (isDoc) {
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        if (line.includes('viber-ignore')) continue;
        for (const rule of SECRET_RULES) {
          if (ignored.has(rule.id)) continue;
          const m = line.match(rule.rx);
          if (m) {
            findings.push({
              ruleId: rule.id,
              category: 'secrets',
              severity: rule.severity,
              penalty: rule.penalty,
              title: rule.title,
              hint: 'Remove immediately, rotate the key, and read from environment variables.',
              file: rel,
              line: i + 1,
              excerpt: `Matched ${maskSecret(m[0])}`,
            });
          }
        }
      }
      continue;
    }

    const fileFindings = scanCodeText(content, rel, { ignoreRules });
    findings.push(...fileFindings);

    if (ext === '.css' || ext === '.scss' || ext === '.html') {
      const hexMatches = content.match(HEX_RX) || [];
      for (const h of hexMatches) uniqueHexes.add(h.toLowerCase());
    }

    if (!ignored.has('CHAINSAW-001') && lines.length > maxFileLines) {
      findings.push({
        ruleId: 'CHAINSAW-001',
        category: 'hygiene',
        severity: 'low',
        penalty: 3,
        title: `[Marie-Kondo-With-A-Chainsaw] God file (${lines.length} lines)`,
        hint: 'Split oversized files into focused single-responsibility modules.',
        file: rel,
        line: 1,
        excerpt: `${lines.length} lines > ${maxFileLines} budget`,
      });
    }
  }

  // Flag raw hex sprawl when tokens.json discipline is missing
  if (!ignored.has('SLOP-006') && uniqueHexes.size > 28) {
    findings.push({
      ruleId: 'SLOP-006',
      category: 'taste',
      severity: 'low',
      penalty: 4,
      title: `Hardcoded hex color sprawl (${uniqueHexes.size} unique colors)`,
      hint: 'Consolidate palette into tokens.json and CSS custom properties.',
      file: '(aggregate)',
      line: 1,
      excerpt: `${uniqueHexes.size} unique hex literals found`,
    });
  }

  // Protocol readiness (auto-skip strict penalty when scanning an isolated subfolder, staged, or diff subset)
  const hasRootMarkers =
    exists(path.join(absTarget, 'package.json')) ||
    exists(path.join(absTarget, '.git')) ||
    exists(path.join(absTarget, 'goal.md'));

  const shouldCheckProtocol =
    checkProtocol !== null ? checkProtocol : mode === 'dir' ? hasRootMarkers : false;

  const protocolChecks = {
    goal: exists(path.join(absTarget, 'goal.md')),
    invariants: exists(path.join(absTarget, 'INVARIANTS.md')),
    tokensOrRules: exists(path.join(absTarget, 'tokens.json')) || exists(path.join(absTarget, 'design_rules.md')),
    ledger: exists(path.join(absTarget, 'todo.md')) || exists(path.join(absTarget, 'done.md')),
  };

  const categoryPenalties = {
    taste: 0,
    copy: 0,
    clicks: 0,
    secrets: 0,
    hygiene: 0,
    protocol: 0,
  };

  // Deduplicate repeated hits of the same rule per file slightly (full first hit, 40% repeated)
  const seenRuleCount = new Map();
  for (const f of findings) {
    const key = `${f.ruleId}::${f.file}`;
    const n = (seenRuleCount.get(key) || 0) + 1;
    seenRuleCount.set(key, n);
    const weight = n === 1 ? 1 : n === 2 ? 0.4 : 0.15;
    categoryPenalties[f.category] = (categoryPenalties[f.category] || 0) + f.penalty * weight;
  }

  if (shouldCheckProtocol) {
    if (!protocolChecks.goal) categoryPenalties.protocol += 3;
    if (!protocolChecks.invariants) categoryPenalties.protocol += 3;
    if (!protocolChecks.tokensOrRules) categoryPenalties.protocol += 2;
    if (!protocolChecks.ledger) categoryPenalties.protocol += 2;
  }

  const breakdown = {};
  let totalScore = 0;
  for (const [cat, max] of Object.entries(CATEGORY_MAX)) {
    const earned = Math.max(0, Math.round(max - Math.min(max, categoryPenalties[cat] || 0)));
    breakdown[cat] = { earned, max };
    totalScore += earned;
  }

  // Cap score brutally if secrets are leaked
  const criticalSecrets = findings.filter((f) => f.category === 'secrets').length;
  if (criticalSecrets > 0) {
    totalScore = Math.min(totalScore, 45);
  }

  const grade = gradeForScore(totalScore);
  const verdict = verdictForScore(totalScore);

  return {
    target: toPosix(absTarget),
    mode,
    scannedFiles,
    totalLines,
    uniqueHexes: uniqueHexes.size,
    score: totalScore,
    grade,
    verdict,
    criticalCount: findings.filter((f) => f.severity === 'critical').length,
    highCount: findings.filter((f) => f.severity === 'high').length,
    breakdown,
    protocolChecks,
    findings,
    timestamp: new Date().toISOString(),
  };
}

export function scanDirectory(targetDir, { checkProtocol = null, maxFileLines = 950, ignoreRules = [], ignorePaths = [] } = {}) {
  const absTarget = path.resolve(targetDir);
  const files = walkFiles(absTarget, { exts: CODE_EXTS, extraIgnore: ignorePaths });
  return finalizeReport({ absTarget, files, checkProtocol, maxFileLines, ignoreRules, mode: 'dir' });
}

export function scanFiles(fileList, rootDir, { checkProtocol = false, maxFileLines = 950, ignoreRules = [], ignorePaths = [], mode = 'files' } = {}) {
  const absTarget = path.resolve(rootDir);
  const matchers = loadIgnoreMatchers(absTarget, ignorePaths);
  const files = fileList
    .map((f) => path.resolve(absTarget, f))
    .filter((abs) => {
      const ext = path.extname(abs).toLowerCase();
      if (!CODE_EXTS.has(ext)) return false;
      if (!exists(abs)) return false;
      const rel = toPosix(path.relative(absTarget, abs));
      if (isIgnoredPath(rel, matchers)) return false;
      return true;
    });
  return finalizeReport({ absTarget, files, checkProtocol, maxFileLines, ignoreRules, mode });
}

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
    row(`FILES: ${report.scannedFiles}  LINES: ${report.totalLines}  FINDINGS: ${report.findings.length}`),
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
    `Verdict: **${report.verdict}** · Scanned \`${report.scannedFiles}\` files (\`${report.totalLines}\` lines)`,
    '',
    '| Dimension | Score |',
    '| :--- | :---: |',
    ...Object.entries(report.breakdown).map(([k, v]) => `| ${k} | ${v.earned}/${v.max} |`),
  ];

  if (report.findings.length > 0) {
    lines.push('', '### Findings', '');
    for (const f of report.findings.slice(0, 20)) {
      lines.push(`- **${f.ruleId}** (\`${f.severity}\`) — ${f.title} · \`${f.file}:${f.line}\``);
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
