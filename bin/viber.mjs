#!/usr/bin/env node
import { runInit } from '../src/commands/init.mjs';
import { runScan } from '../src/commands/scan.mjs';
import { runPrecook } from '../src/commands/precook.mjs';
import { runNotepad } from '../src/commands/notepad.mjs';
import { runHandoff } from '../src/commands/handoff.mjs';
import { runPrompt } from '../src/commands/prompt.mjs';
import { runCouncil } from '../src/commands/council.mjs';
import { runShowroom } from '../src/commands/showroom.mjs';
import { runStyles } from '../src/commands/styles.mjs';
import { runHook } from '../src/commands/hook.mjs';
import { runDoctor } from '../src/commands/doctor.mjs';
import { runDeps } from '../src/commands/deps.mjs';
import { runGhost } from '../src/commands/ghost.mjs';
import { runDrill } from '../src/commands/drill.mjs';
import { runCut } from '../src/commands/cut.mjs';
import { runGate } from '../src/commands/gate.mjs';
import { runRoast } from '../src/commands/roast.mjs';
import { runMcp } from '../src/commands/mcp.mjs';
import { PROTOCOLS } from '../src/protocols/registry.mjs';
import { c, header } from '../src/core/ui.mjs';

const VERSION = '1.1.0';

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const [key, inline] = token.slice(2).split('=');
      if (inline !== undefined) {
        flags[key] = inline;
      } else if (argv[i + 1] && !argv[i + 1].startsWith('-')) {
        flags[key] = argv[i + 1];
        i += 1;
      } else {
        flags[key] = true;
      }
    } else if (token === '-v') {
      flags.version = true;
    } else if (token === '-h') {
      flags.help = true;
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}

function showHelp() {
  console.log(header('Russells-Viber', `v${VERSION} · ${PROTOCOLS.length} protocols · 0 deps`));
  console.log(`  ${c.muted('"The viber that audits all vibers that don\'t audit themselves."')}\n`);
  console.log(`  ${c.bold('USAGE')}`);
  console.log(`    viber <command> [options]\n`);
  console.log(`  ${c.bold('CORE WORKFLOWS (start here)')}`);
  console.log(`    ${c.accent('init')}      [--ide auto|all|claude,codex,cursor,copilot,gemini,windsurf] [--mcp [--global]] [--root-files] [--no-hooks] [--force]`);
  console.log(`    ${c.accent('gate')}      Stop-hook quality gate [--format plain|claude|cursor|gemini] [--strict-craft] [--run-tests] [--check-notepad]`);
  console.log(`    ${c.accent('roast')}     Live URL audit (headers, dotfiles, bundles, Supabase) <url> [--fix] [--allow-local] [--security-only] [--card]`);
  console.log(`    ${c.accent('style')}     6 Physical-Artifact Design Kits [list|show <kit>|apply <kit>] [--out dir] [--force]\n`);
  console.log(`  ${c.bold('SCAN & INTEGRATION')}`);
  console.log(`    ${c.accent('scan')}      [dir] [--staged] [--diff[=ref]] [--history[=N]] [--save-baseline|--no-baseline|--clear-baseline]`);
  console.log(`              [--security-only] [--strict] [--min N] [--no-state] [--quiet] [--calm] [--card] [--sarif] [--badge out.svg]`);
  console.log(`    ${c.accent('deps')}      Slop-Squat Swatter — audit package.json [--online] [--json] [--calm]`);
  console.log(`    ${c.accent('mcp')}       Zero-dep token-minimal MCP stdio server (6 tools, ~421 tokens) [--config] [--global] [--json]\n`);
  console.log(`  ${c.bold('ADVANCED / QA UTILITIES')}`);
  console.log(`    ${c.accent('precook')}   [name] | list | rollback <tag> [--hard]`);
  console.log(`    ${c.accent('notepad')}   [on|off|status|add <note...>]`);
  console.log(`    ${c.accent('handoff')}   [--out HANDOFF.md]`);
  console.log(`    ${c.accent('prompt')}    [list|search <q>|<id>] [--phase p] [--origin velocity|anti-slop|slop-slayer|superhuman|final-boss]`);
  console.log(`    ${c.accent('council')}   [target] [--out .viber/council-packet.md]`);
  console.log(`    ${c.accent('showroom')}  [--out .viber/showroom.html]`);
  console.log(`    ${c.accent('styles')}    10-Style Vertical Slice Matrix HTML`);
  console.log(`    ${c.accent('hook')}      [install [--force]|remove|status]`);
  console.log(`    ${c.accent('doctor')}    Verify workspace anchors, git, hook, config, and lock state`);
  console.log(`    ${c.accent('ghost')}     Ghost-User Swarm — 5-persona UX heat-map + packet [dir] [--json]`);
  console.log(`    ${c.accent('drill')}     2AM-Future-You Outage Drill [dir] [--runbook] [--force] [--json]`);
  console.log(`    ${c.accent('cut')}       Anti-Feature Guillotine — UI surface & bloat audit [dir] [--json]\n`);
  console.log(`  ${c.bold('EXAMPLES')}`);
  console.log(`    viber init`);
  console.log(`    viber scan --staged --no-state --strict`);
  console.log(`    viber scan --diff=origin/main --sarif > results.sarif`);
  console.log(`    viber scan ./src --calm --card --badge anti-slop.svg`);
  console.log(`    viber precook hero-redesign`);
  console.log(`    viber prompt gauntlet-loop\n`);
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const cmd = positional[0];

  if (flags.version || cmd === 'version') {
    console.log(VERSION);
    return 0;
  }

  if (!cmd || flags.help || cmd === 'help') {
    showHelp();
    return 0;
  }

  switch (cmd) {
    case 'init':
      return runInit({
        agents: flags.agents,
        ide: flags.ide,
        mcp: Boolean(flags.mcp),
        global: Boolean(flags.global),
        rootFiles: Boolean(flags['root-files']),
        noHooks: Boolean(flags['no-hooks']),
        force: flags.force,
        json: flags.json,
      });
    case 'gate':
      return runGate({
        format: flags.format,
        strictCraft: Boolean(flags['strict-craft']),
        runTests: Boolean(flags['run-tests']),
        checkNotepad: Boolean(flags['check-notepad']),
        maxRetries: flags['max-retries'],
        min: flags.min,
        calm: Boolean(flags.calm),
        json: flags.json,
      });
    case 'roast':
      return await runRoast({
        url: positional[1],
        allowLocal: Boolean(flags['allow-local']),
        allOrigins: Boolean(flags['all-origins']),
        noProbes: Boolean(flags['no-probes']),
        securityOnly: Boolean(flags['security-only']),
        strict: Boolean(flags.strict),
        min: flags.min,
        card: Boolean(flags.card),
        json: Boolean(flags.json),
        md: Boolean(flags.md),
        sarif: Boolean(flags.sarif),
        quiet: Boolean(flags.quiet),
        fix: Boolean(flags.fix),
        badge: flags.badge,
        calm: Boolean(flags.calm),
        all: Boolean(flags.all),
        ignoreRule: flags['ignore-rule'],
      });
    case 'mcp':
      return runMcp({ config: Boolean(flags.config), stats: Boolean(flags.stats), global: Boolean(flags.global), json: Boolean(flags.json) });
    case 'scan':
      return runScan({
        target: positional[1] || '.',
        staged: Boolean(flags.staged),
        diff: flags.diff,
        securityOnly: Boolean(flags['security-only']),
        strict: flags.strict,
        min: flags.min,
        card: flags.card,
        json: flags.json,
        md: flags.md,
        sarif: flags.sarif,
        quiet: flags.quiet,
        calm: Boolean(flags.calm),
        badge: flags.badge,
        all: flags.all,
        noState: Boolean(flags['no-state']),
        noProtocol: flags['no-protocol'],
        ignoreRule: flags['ignore-rule'],
        saveBaseline: Boolean(flags['save-baseline']),
        clearBaseline: Boolean(flags['clear-baseline']),
        noBaseline: Boolean(flags['no-baseline']),
        history: flags.history,
      });
    case 'precook': {
      const arg1 = positional[1];
      if (arg1 === 'list' || arg1 === 'rollback') {
        return runPrecook({ sub: arg1, name: positional[2], hard: flags.hard });
      }
      return runPrecook({ sub: 'save', name: arg1 });
    }
    case 'notepad': {
      const action = positional[1] || 'status';
      return runNotepad({ action, text: positional.slice(2).join(' ') });
    }
    case 'handoff':
      return runHandoff({ out: flags.out });
    case 'prompt':
      return runPrompt({
        query: positional[1] || 'list',
        term: positional.slice(2).join(' '),
        phase: flags.phase,
        origin: flags.origin,
        json: flags.json,
      });
    case 'council':
      return runCouncil({ target: positional[1] || '.', out: flags.out });
    case 'showroom':
      return runShowroom({ out: flags.out });
    case 'styles':
    case 'style': {
      const sub = positional[1];
      if (!sub) return runStyles({ action: 'matrix', out: flags.out, force: flags.force, json: flags.json });
      if (sub === 'list' || sub === 'show' || sub === 'apply') {
        return runStyles({ action: sub, kit: positional[2], out: flags.out, force: flags.force, json: flags.json });
      }
      return runStyles({ action: sub, kit: sub, out: flags.out, force: flags.force, json: flags.json });
    }
    case 'hook':
      return runHook({ action: positional[1] || 'status', force: Boolean(flags.force) });
    case 'doctor':
      return runDoctor();
    case 'deps':
      return await runDeps({ online: flags.online, json: flags.json, calm: Boolean(flags.calm) });
    case 'ghost':
      return runGhost({ target: positional[1], out: flags.out, json: flags.json });
    case 'drill':
      return runDrill({ target: positional[1], runbook: flags.runbook, force: flags.force, json: flags.json });
    case 'cut':
      return runCut({ target: positional[1], out: flags.out, json: flags.json });
    default:
      console.error(`${c.err('UNKNOWN COMMAND')} "${cmd}". Run: viber --help`);
      return 2;
  }
}

main().then((code) => {
  if (code !== null) process.exitCode = code ?? 0;
});
