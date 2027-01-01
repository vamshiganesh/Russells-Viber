// Ultra-lean zero-dependency MCP stdio server (JSON-RPC 2.0).
// Engineered for minimal context footprint: 6 tools, readOnlyHint annotations, compact line-oriented outputs.

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { scanDirectory, scanFiles, formatRuleTitle } from './scanner.mjs';
import { roastUrl } from './http-audit.mjs';
import { findProjectRoot, exists, writeFileSafe, writeJsonSafe } from './fs-utils.mjs';
import { loadProjectConfig, loadState, saveState } from './config.mjs';
import { getChangedFiles, getStagedFiles, isGitRepo, createPrecookCheckpoint, listPrecookTags } from './git.mjs';
import { DESIGN_KITS, findDesignKit, buildKitTokens, buildKitCss, buildKitBrief } from '../styles/kits.mjs';
import { PROTOCOLS, findProtocol, searchProtocols } from '../protocols/registry.mjs';
import { analyzeGhostSwarm } from '../commands/ghost.mjs';
import { analyzeSurfaceArea } from '../commands/cut.mjs';

const SERVER_NAME = 'russells-viber';
const SERVER_VERSION = '1.1.0';
const SUPPORTED_VERSIONS = new Set(['2025-03-26', '2024-11-05']);

// Keep descriptions terse and flat so tools/list stays under ~500 tokens even with annotations + cwd.
export const MCP_TOOLS = [
  {
    name: 'rv_scan',
    description: 'Audit code for security/secret/dead-click blockers and AI slop tells.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        mode: { type: 'string', enum: ['diff', 'staged', 'dir'] },
        path: { type: 'string' },
        cwd: { type: 'string' },
        securityOnly: { type: 'boolean' },
        maxItems: { type: 'number' },
      },
    },
  },
  {
    name: 'rv_roast',
    description: 'Read-only live URL audit (headers, cookies, dotfiles, bundle secrets, SEO).',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string' },
        allowLocal: { type: 'boolean' },
        securityOnly: { type: 'boolean' },
        maxItems: { type: 'number' },
      },
      required: ['url'],
    },
  },
  {
    name: 'rv_style',
    description: 'List or apply one of 6 physical-artifact CSS design kits to disk.',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['list', 'apply'] },
        kit: { type: 'string' },
        out: { type: 'string' },
        cwd: { type: 'string' },
      },
    },
  },
  {
    name: 'rv_ux',
    description: 'Run 5-persona UX/a11y heat-map and UI control-count audit on a directory.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string' },
        cwd: { type: 'string' },
      },
    },
  },
  {
    name: 'rv_protocol',
    description: 'Fetch 1 protocol prompt by id/keyword or list IDs by phase.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        phase: { type: 'string' },
      },
    },
  },
  {
    name: 'rv_checkpoint',
    description: 'Create or list precook Git rollback checkpoints.',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['save', 'list'] },
        name: { type: 'string' },
        cwd: { type: 'string' },
      },
    },
  },
];

function resolveWorkspace(rawCwd) {
  const baseDir = rawCwd ? path.resolve(process.cwd(), String(rawCwd)) : process.cwd();
  if (rawCwd) {
    if (!exists(baseDir)) return { error: `Working directory not found: ${rawCwd}` };
    if (!fs.statSync(baseDir).isDirectory()) return { error: `cwd is not a directory: ${rawCwd}` };
    if (path.dirname(baseDir) === baseDir) return { error: `Refusing filesystem root as cwd: ${rawCwd}` };
  }
  return { baseDir, rootDir: findProjectRoot(baseDir) };
}

function resolveWithinRoot(rootDir, baseDir, rawTarget) {
  const resolved = path.resolve(baseDir, String(rawTarget));
  const rel = path.relative(rootDir, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return { error: `Path escapes project root: ${rawTarget}` };
  }
  return { resolved };
}

function formatCompactFindings(findings, maxItems = 8) {
  if (!findings || findings.length === 0) return 'Defects: 0';
  const cap = Math.max(1, Math.min(25, Number(maxItems) || 8));
  // Deduplicate identical ruleId+file pairs to stay concise on noisy repos
  const grouped = new Map();
  for (const f of findings) {
    const key = `${f.ruleId}|${f.file}`;
    const prev = grouped.get(key);
    if (prev) prev.count += 1;
    else grouped.set(key, { f, count: 1 });
  }
  const entries = [...grouped.values()];
  const shown = entries.slice(0, cap).map(({ f, count }) => {
    const mult = count > 1 ? ` x${count}` : '';
    const loc = f.line ? `${f.file}:${f.line}` : f.file;
    const title = formatRuleTitle(f.title, true);
    const fix = f.hint ? ` -> ${f.hint}` : '';
    return `- [${f.severity.toUpperCase()}] ${f.ruleId}${mult} ${loc} | ${title}${fix}`;
  });
  const rest = entries.length > cap ? `\n... +${entries.length - cap} more (pass maxItems=${Math.min(25, entries.length)})` : '';
  return `${shown.join('\n')}${rest}`;
}

async function handleToolCall(name, args = {}) {
  const needsWorkspace = name === 'rv_scan' || name === 'rv_style' || name === 'rv_ux' || name === 'rv_checkpoint';
  let baseDir = process.cwd();
  let rootDir = findProjectRoot(baseDir);
  if (needsWorkspace) {
    const ws = resolveWorkspace(args.cwd);
    if (ws.error) return { isError: true, text: ws.error };
    baseDir = ws.baseDir;
    rootDir = ws.rootDir;
  }

  if (name === 'rv_scan') {
    const cfg = loadProjectConfig(rootDir);
    const mode = args.mode || (args.path ? 'dir' : 'diff');
    const securityOnly = Boolean(args.securityOnly);
    let report;

    if (mode === 'staged') {
      if (!isGitRepo(rootDir)) return { isError: true, text: 'Not a Git repo; use mode="dir" or pass cwd.' };
      report = scanFiles(getStagedFiles(rootDir), rootDir, {
        checkProtocol: false, maxFileLines: cfg.maxFileLines, ignoreRules: cfg.ignoreRules, ignorePaths: cfg.ignorePaths, securityOnly, mode: 'staged',
      });
    } else if (mode === 'diff') {
      if (!isGitRepo(rootDir)) return { isError: true, text: 'Not a Git repo; use mode="dir" or pass cwd.' };
      report = scanFiles(getChangedFiles('HEAD', rootDir), rootDir, {
        checkProtocol: false, maxFileLines: cfg.maxFileLines, ignoreRules: cfg.ignoreRules, ignorePaths: cfg.ignorePaths, securityOnly, mode: 'diff',
      });
    } else {
      const checked = resolveWithinRoot(rootDir, baseDir, args.path || '.');
      if (checked.error) return { isError: true, text: checked.error };
      const target = checked.resolved;
      if (!exists(target)) return { isError: true, text: `Target not found: ${args.path}` };
      report = scanDirectory(target, {
        maxFileLines: cfg.maxFileLines, ignoreRules: cfg.ignoreRules, ignorePaths: cfg.ignorePaths, securityOnly,
      });
    }

    const head = `SCAN ${report.mode}${securityOnly ? ' (security-only)' : ''}: ${report.score}/100 (${report.grade}) | sec=${report.securityScore} craft=${report.craftScore} | files=${report.scannedFiles}`;
    return { text: `${head}\n${formatCompactFindings(report.findings, args.maxItems)}` };
  }

  if (name === 'rv_roast') {
    if (!args.url) return { isError: true, text: 'Missing required argument: url' };
    const report = await roastUrl(String(args.url), {
      allowLocal: Boolean(args.allowLocal),
      securityOnly: Boolean(args.securityOnly),
    });
    if (!report.ok) return { isError: true, text: report.error };
    const hs = report.headerStatus;
    const hdrLine = `headers: csp=${hs.csp ? 'ok' : 'miss'} hsts=${hs.hsts === null ? 'n/a' : hs.hsts ? 'ok' : 'miss'} nosniff=${hs.nosniff ? 'ok' : 'miss'} xfo=${hs.frameGuard ? 'ok' : 'miss'}`;
    const exposed = report.probesChecked.filter((p) => p.exposed).map((p) => p.path);
    const probeLine = exposed.length ? `exposed: ${exposed.join(', ')}` : `probes: clean (${report.probesChecked.length})`;
    const head = `ROAST ${report.url}: ${report.score}/100 (${report.grade}) | sec=${report.securityScore} craft=${report.craftScore} | ${report.status} ${report.ttfbMs}ms ${report.sizeLabel}\n${hdrLine} | ${probeLine}`;
    return { text: `${head}\n${formatCompactFindings(report.findings, args.maxItems)}` };
  }

  if (name === 'rv_style') {
    const action = args.action || (args.kit ? 'apply' : 'list');
    if (action === 'list') {
      return { text: `KITS (${DESIGN_KITS.length}):\n${DESIGN_KITS.map((k) => `- ${k.id} (${k.color.accent}) — ${k.anchor}`).join('\n')}` };
    }
    if (loadState(rootDir).notepadMode) {
      return { isError: true, text: 'Notepad Mode is locked (.viber/state.json). Run `rv notepad off` before applying a style kit.' };
    }
    const kit = findDesignKit(args.kit);
    if (!kit) return { isError: true, text: `Unknown kit "${args.kit || ''}". Valid: ${DESIGN_KITS.map((k) => k.id).join(', ')}` };
    const checkedOut = resolveWithinRoot(rootDir, rootDir, args.out || '.viber/design');
    if (checkedOut.error) return { isError: true, text: `Refusing to write outside project root: ${args.out}` };
    const outDir = checkedOut.resolved;
    writeJsonSafe(path.join(outDir, 'tokens.json'), buildKitTokens(kit), { force: true });
    writeFileSafe(path.join(outDir, 'design-system.css'), buildKitCss(kit), { force: true });
    writeFileSafe(path.join(outDir, 'STYLE_BRIEF.md'), buildKitBrief(kit), { force: true });
    if (!args.out) writeJsonSafe(path.join(rootDir, '.viber', 'tokens.json'), buildKitTokens(kit), { force: true });
    saveState(rootDir, { styleLocked: kit.id });
    // Return only compact anchor + palette + top rules (CSS lives on disk to save context tokens).
    return {
      text: [
        `APPLIED ${kit.id} -> ${path.relative(rootDir, outDir) || '.'}/{tokens.json,design-system.css,STYLE_BRIEF.md}`,
        `palette: canvas=${kit.color.canvas} surface=${kit.color.surface} ink=${kit.color.ink} accent=${kit.color.accent}`,
        `rules:\n${kit.rules.slice(0, 3).map((r) => `- ${r}`).join('\n')}`,
      ].join('\n'),
    };
  }

  if (name === 'rv_ux') {
    const defaultRel = exists(path.join(rootDir, 'site')) && !args.cwd ? 'site' : '.';
    const checked = resolveWithinRoot(rootDir, baseDir, args.path || defaultRel);
    if (checked.error) return { isError: true, text: checked.error };
    const target = checked.resolved;
    if (!exists(target)) return { isError: true, text: `Target not found: ${args.path}` };
    const ghost = analyzeGhostSwarm(target);
    const cut = analyzeSurfaceArea(target);
    const topIssues = ghost.issues.slice(0, 6).map((i) => `- [${i.sev}] ${i.persona} (${i.file}): ${i.detail}`);
    return {
      text: [
        `UX: ghost=${ghost.avgScore}/100 (mob=${ghost.scores.mobile} skep=${ghost.scores.skeptic} kb=${ghost.scores.keyboard} a11y=${ghost.scores.screenReader} chaos=${ghost.scores.chaos})`,
        `SURFACE: simplicity=${cut.simplicityScore}/100 controls=${cut.totalControls} (buttons=${cut.totals.buttons} links=${cut.totals.links} inputs=${cut.totals.inputs + cut.totals.selects} nav=${cut.totals.navLinks})`,
        topIssues.length ? topIssues.join('\n') : 'Friction hits: 0',
      ].join('\n'),
    };
  }

  if (name === 'rv_protocol') {
    if (args.query) {
      const exact = findProtocol(args.query);
      if (exact) {
        return { text: `${exact.id} (${exact.codename}) — ${exact.when}\n${exact.prompt}` };
      }
      const matches = searchProtocols(args.query).slice(0, 8);
      if (matches.length === 0) return { isError: true, text: `No protocol matched "${args.query}".` };
      return { text: `MATCHES:\n${matches.map((p) => `- ${p.id}: ${p.title}`).join('\n')}` };
    }
    const items = args.phase ? PROTOCOLS.filter((p) => p.phase === args.phase) : PROTOCOLS;
    if (items.length === 0) return { isError: true, text: `Unknown phase "${args.phase}".` };
    return { text: `PROTOCOLS (${items.length}): ${items.map((p) => p.id).join(', ')}` };
  }

  if (name === 'rv_checkpoint') {
    const action = args.action || 'list';
    if (action === 'list') {
      const tags = listPrecookTags(rootDir).slice(0, 8);
      return { text: tags.length ? `CHECKPOINTS:\n${tags.map((t) => `- ${t.tag} (${t.commit})`).join('\n')}` : 'CHECKPOINTS: none' };
    }
    if (loadState(rootDir).notepadMode) {
      return { isError: true, text: 'Notepad Mode is locked (.viber/state.json). Run `rv notepad off` before saving a checkpoint.' };
    }
    const res = createPrecookCheckpoint(args.name || 'checkpoint', rootDir);
    if (!res.ok) return { isError: true, text: res.error };
    return { text: `SAVED ${res.tag} (${res.commit}, ${res.committedChanges} path(s) committed)` };
  }

  return { isError: true, text: `Unknown tool: ${name}` };
}

export function estimateSchemaStats() {
  const raw = JSON.stringify({ tools: MCP_TOOLS });
  return {
    toolCount: MCP_TOOLS.length,
    bytes: Buffer.byteLength(raw, 'utf8'),
    approxTokens: Math.ceil(raw.length / 4),
  };
}

export async function processJsonRpcMessage(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
  }

  const { id, method, params } = msg;
  // Notifications carry no id and MUST NOT produce a response.
  if (id === undefined || id === null) return null;

  if (method === 'initialize') {
    const requested = params?.protocolVersion;
    const protocolVersion = SUPPORTED_VERSIONS.has(requested) ? requested : '2025-03-26';
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
      },
    };
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    if (!toolName || typeof toolName !== 'string') {
      return { jsonrpc: '2.0', id, error: { code: -32602, message: 'Missing tool name' } };
    }
    try {
      const outcome = await handleToolCall(toolName, params?.arguments || {});
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: outcome.text }],
          ...(outcome.isError ? { isError: true } : {}),
        },
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: `Tool error: ${err.message}` }],
          isError: true,
        },
      };
    }
  }

  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function startMcpStdioServer() {
  // Guard MCP stdio transport against stray console output from any imported helper.
  const stderrLog = (...parts) => {
    const line = parts.map((p) => (typeof p === 'string' ? p : JSON.stringify(p))).join(' ');
    process.stderr.write(`${line}\n`);
  };
  console.log = stderrLog;
  console.info = stderrLog;
  console.warn = stderrLog;

  const rl = readline.createInterface({ input: process.stdin, terminal: false });

  // Serialize handling so responses never interleave on stdout.
  let queue = Promise.resolve();
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    queue = queue.then(async () => {
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`);
        return;
      }
      const response = await processJsonRpcMessage(parsed);
      if (response) {
        process.stdout.write(`${JSON.stringify(response)}\n`);
      }
    });
  });

  rl.on('close', () => {
    queue.then(() => process.exit(0));
  });
}
