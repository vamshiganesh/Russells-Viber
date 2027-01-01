import fs from 'node:fs';
import path from 'node:path';
import { walkFiles, toPosix, exists, findProjectRoot, loadIgnoreMatchers, isIgnoredPath } from './fs-utils.mjs';
import { maskSecret } from './ui.mjs';
import { SECRET_RULES, SECURITY_TEXT_RULES } from '../rules/security.mjs';
import { SLOP_TEXT_RULES, MULTILINE_RULES, UI_EXTS } from '../rules/slop.mjs';
import {
  renderScoreCardAscii,
  renderBadgeSvg,
  renderMarkdownReport,
  renderSarifReport,
} from '../reporters/index.mjs';

export { SECRET_RULES, MULTILINE_RULES, renderScoreCardAscii, renderBadgeSvg, renderMarkdownReport, renderSarifReport };
export const TEXT_RULES = [...SLOP_TEXT_RULES, ...SECURITY_TEXT_RULES];

const CODE_EXTS = new Set([
  '.html', '.htm', '.css', '.scss', '.sass', '.less',
  '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx',
  '.vue', '.svelte', '.astro', '.json', '.md', '.py', '.sql',
]);

const HEX_RX = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;

export const CATEGORY_MAX = {
  taste: 25,
  copy: 20,
  clicks: 20,
  secrets: 15,
  hygiene: 10,
  protocol: 10,
};

const SECURITY_CATEGORIES = new Set(['secrets', 'clicks', 'hygiene']);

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

export function verdictForScore(score, { calm = false, securityOnly = false } = {}) {
  if (securityOnly) {
    if (score >= 95) return 'PASS — SECURITY CLEAN';
    if (score >= 85) return 'MINOR SECURITY ITEMS';
    if (score >= 70) return 'SECURITY REVIEW NEEDED';
    if (score >= 50) return 'SECURITY BLOCKERS DETECTED';
    return 'CRITICAL SECURITY ISSUES';
  }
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

const CODE_EXEC_RULES = new Set([
  'GOBLIN-001', 'GOBLIN-002', 'GOBLIN-003', 'GOBLIN-004', 'GOBLIN-005', 'GOBLIN-006',
  'AMNESIA-001', 'AMNESIA-002', 'POLY-001', 'HYG-001', 'HYG-002',
]);
const PROSE_COPY_RULES = new Set(['COPY-001', 'COPY-002', 'COPY-003', 'TURING-001', 'TURING-002', 'TURING-003']);
const PROSE_FIELD_RX = /^\s*(?:prompt|hint|when|title|description|summary)\s*:\s*['"`]/;
const NEGATED_COPY_RX = /\b(?:no|never|do\s+not|don'?t|ban|banned|avoid|forbid|forbidden|without|replace|eliminate|strip|hunt|detect|check|flag|catch|for\s+['"]?ai\s+tells)\b/i;

function isCommentLine(trimmed, ext) {
  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('* ')) return true;
  if (ext === '.py' && trimmed.startsWith('#')) return true;
  if (ext === '.sql' && trimmed.startsWith('--')) return true;
  return false;
}

function isRuleDefinitionLine(trimmed, ruleId) {
  if (CODE_EXEC_RULES.has(ruleId) && PROSE_FIELD_RX.test(trimmed)) return true;
  if (PROSE_COPY_RULES.has(ruleId) && (PROSE_FIELD_RX.test(trimmed) || NEGATED_COPY_RX.test(trimmed))) {
    // Only skip when the line is clearly forbidding/describing the cliché or inside a rule prompt/template string.
    if (NEGATED_COPY_RX.test(trimmed) || /^\s*[-*]\s*(?:NO|Never|Ban|Avoid)\b/i.test(trimmed)) return true;
  }
  return false;
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function hasAnchor(absTarget, rel) {
  return exists(path.join(absTarget, rel)) || exists(path.join(absTarget, '.viber', rel));
}

export function scanCodeText(text, filename = 'snippet.html', { ignoreRules = [], securityOnly = false } = {}) {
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
    const trimmed = line.trim();
    const commentLine = isCommentLine(trimmed, ext);

    for (const rule of TEXT_RULES) {
      if (ignored.has(rule.id)) continue;
      if (securityOnly && rule.tier !== 'security') continue;
      if (rule.exts && !rule.exts.has(ext)) continue;
      if (commentLine && CODE_EXEC_RULES.has(rule.id)) continue;
      if (rule.rx.test(line)) {
        if (isRuleDefinitionLine(trimmed, rule.id)) continue;
        seenKey.add(`${rule.id}::${i + 1}`);
        findings.push({
          ruleId: rule.id,
          tier: rule.tier || (SECURITY_CATEGORIES.has(rule.category) ? 'security' : 'craft'),
          category: rule.category,
          severity: rule.severity,
          penalty: rule.penalty,
          title: rule.title,
          hint: rule.hint,
          file: filename,
          line: i + 1,
          excerpt: trimmed.slice(0, 100),
        });
      }
    }

    for (const rule of SECRET_RULES) {
      if (ignored.has(rule.id)) continue;
      const m = line.match(rule.rx);
      if (m) {
        findings.push({
          ruleId: rule.id,
          tier: 'security',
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

  // Multiline structural pass
  for (const rule of MULTILINE_RULES) {
    if (ignored.has(rule.id)) continue;
    if (securityOnly && rule.tier !== 'security') continue;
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
        tier: rule.tier || 'craft',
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

  if (securityOnly) return findings;

  // CSS custom property resolution pass (SLOP-001 via var(--brand))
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
        const hitVar = [...gm[1].matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)].map((x) => x[1]).find((v) => bannedVars.has(v));
        if (!hitVar) continue;
        const lineNum = lineNumberAt(raw, gm.index);
        if (lines[lineNum - 1]?.includes('viber-ignore')) continue;
        const key = `SLOP-001::${lineNum}`;
        if (seenKey.has(key)) continue;
        seenKey.add(key);
        findings.push({
          ruleId: 'SLOP-001',
          tier: 'craft',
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

  // Second-order AI slop file-level heuristics (SLOP-008 & SLOP-010)
  if (!ignored.has('SLOP-008') && new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']).has(ext)) {
    const seqHits = [];
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].includes('viber-ignore')) continue;
      if (/>\s*(?:0[1-9]|1[0-9])\s*·\s*[A-Za-z]|>\s*STEP\s+0[1-9]\b/i.test(lines[i])) seqHits.push(i + 1);
    }
    if (seqHits.length >= 3) {
      findings.push({
        ruleId: 'SLOP-008',
        tier: 'craft',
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
        tier: 'craft',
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

export function scoreReportFindings(findings, { protocolChecks = {}, shouldCheckProtocol = false, securityOnly = false } = {}) {
  const categoryPenalties = { taste: 0, copy: 0, clicks: 0, secrets: 0, hygiene: 0, protocol: 0 };
  const seenRuleCount = new Map();
  let securityPenalty = 0;
  let craftPenalty = 0;

  for (const f of findings) {
    const key = `${f.ruleId}::${f.file}`;
    const n = (seenRuleCount.get(key) || 0) + 1;
    seenRuleCount.set(key, n);
    const weight = n === 1 ? 1 : n === 2 ? 0.4 : 0.15;
    const pts = f.penalty * weight;
    categoryPenalties[f.category] = (categoryPenalties[f.category] || 0) + pts;
    if (f.tier === 'security') securityPenalty += pts;
    else craftPenalty += pts;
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

  const criticalSecrets = findings.filter((f) => f.category === 'secrets').length;
  let securityScore = Math.max(0, Math.round(100 - Math.min(100, securityPenalty * 2.2)));
  if (criticalSecrets > 0) {
    totalScore = Math.min(totalScore, 45);
    securityScore = Math.min(securityScore, 45);
  }
  const craftScore = Math.max(0, Math.round(100 - Math.min(100, craftPenalty * 2.2)));
  if (securityOnly) totalScore = securityScore;

  return {
    score: totalScore,
    securityScore,
    craftScore,
    grade: gradeForScore(totalScore),
    verdict: verdictForScore(totalScore, { securityOnly }),
    criticalCount: findings.filter((f) => f.severity === 'critical').length,
    highCount: findings.filter((f) => f.severity === 'high').length,
    securityCount: findings.filter((f) => f.tier === 'security').length,
    craftCount: findings.filter((f) => f.tier !== 'security').length,
    breakdown,
  };
}

function finalizeReport({ absTarget, files, checkProtocol, maxFileLines, ignoreRules, mode, securityOnly = false }) {
  const ignored = new Set((ignoreRules || []).map((r) => String(r).toUpperCase()));
  const findings = [];
  const uniqueHexes = new Set();
  let scannedFiles = 0;
  let totalLines = 0;

  const projectRoot = findProjectRoot(absTarget);

  for (const filePath of files) {
    const rel = toPosix(path.relative(absTarget, filePath)) || path.basename(filePath);
    const projectRel = toPosix(path.relative(projectRoot, filePath));
    const ext = path.extname(filePath).toLowerCase();

    // Scanner rule modules hold literal regexes of the patterns they detect
    if (
      projectRel === 'src/core/scanner.mjs' ||
      projectRel === 'src/rules/security.mjs' ||
      projectRel === 'src/rules/slop.mjs'
    ) continue;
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

    if (lines.slice(0, 5).some((l) => l.includes('viber-ignore-file'))) continue;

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
              tier: 'security',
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

    findings.push(...scanCodeText(content, rel, { ignoreRules, securityOnly }));

    if (!securityOnly && (ext === '.css' || ext === '.scss' || ext === '.html')) {
      for (const h of content.match(HEX_RX) || []) uniqueHexes.add(h.toLowerCase());
    }

    if (!ignored.has('CHAINSAW-001') && lines.length > maxFileLines) {
      findings.push({
        ruleId: 'CHAINSAW-001',
        tier: 'security',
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

  // Aggregate SLOP-006: hex sprawl when tokens.json discipline is missing
  if (!securityOnly && !ignored.has('SLOP-006') && uniqueHexes.size > 28) {
    findings.push({
      ruleId: 'SLOP-006',
      tier: 'craft',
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

  const hasRootMarkers =
    exists(path.join(absTarget, 'package.json')) ||
    exists(path.join(absTarget, '.git')) ||
    hasAnchor(absTarget, 'goal.md');

  const shouldCheckProtocol =
    !securityOnly && (checkProtocol !== null ? checkProtocol : mode === 'dir' ? hasRootMarkers : false);

  const protocolChecks = {
    goal: hasAnchor(absTarget, 'goal.md'),
    invariants: hasAnchor(absTarget, 'INVARIANTS.md'),
    tokensOrRules: hasAnchor(absTarget, 'tokens.json') || hasAnchor(absTarget, 'design_rules.md'),
    ledger: hasAnchor(absTarget, 'todo.md') || hasAnchor(absTarget, 'done.md'),
  };

  const scored = scoreReportFindings(findings, { protocolChecks, shouldCheckProtocol, securityOnly });

  return {
    target: toPosix(absTarget),
    mode,
    securityOnly,
    scannedFiles,
    totalLines,
    uniqueHexes: uniqueHexes.size,
    ...scored,
    shouldCheckProtocol,
    protocolChecks,
    findings,
    timestamp: new Date().toISOString(),
  };
}

export function scanDirectory(targetDir, { checkProtocol = null, maxFileLines = 950, ignoreRules = [], ignorePaths = [], securityOnly = false } = {}) {
  const absTarget = path.resolve(targetDir);
  const files = walkFiles(absTarget, { exts: CODE_EXTS, extraIgnore: ignorePaths });
  return finalizeReport({ absTarget, files, checkProtocol, maxFileLines, ignoreRules, mode: 'dir', securityOnly });
}

export function scanFiles(fileList, rootDir, { checkProtocol = false, maxFileLines = 950, ignoreRules = [], ignorePaths = [], mode = 'files', securityOnly = false } = {}) {
  const absTarget = path.resolve(rootDir);
  const matchers = loadIgnoreMatchers(absTarget, ignorePaths);
  const files = fileList
    .map((f) => path.resolve(absTarget, f))
    .filter((abs) => {
      const ext = path.extname(abs).toLowerCase();
      if (!CODE_EXTS.has(ext) || !exists(abs)) return false;
      return !isIgnoredPath(toPosix(path.relative(absTarget, abs)), matchers);
    });
  return finalizeReport({ absTarget, files, checkProtocol, maxFileLines, ignoreRules, mode, securityOnly });
}
