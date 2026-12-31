import path from 'node:path';
import { exists, readJsonSafe, writeJsonSafe, toPosix } from '../core/fs-utils.mjs';

const HOOK_MARKER = 'russells-viber';

function gateCommand(rootDir, format, extra = '') {
  const localBin = exists(path.join(rootDir, 'bin', 'viber.mjs'));
  const runner = localBin ? 'node ./bin/viber.mjs' : 'rv';
  return `${runner} gate --format ${format}${extra ? ` ${extra}` : ''}`;
}

function hasMarker(entry) {
  if (!entry) return false;
  const text = JSON.stringify(entry);
  return text.includes(HOOK_MARKER) || text.includes('gate --format');
}

function upsertHookArray(existingArr, newEntry, markerCmd) {
  const list = Array.isArray(existingArr) ? existingArr.slice() : [];
  const filtered = list.filter((item) => {
    if (!hasMarker(item)) return true;
    const text = JSON.stringify(item);
    return !text.includes(markerCmd);
  });
  filtered.push(newEntry);
  return filtered;
}

export function installAgentHooks(rootDir, agents = []) {
  const written = [];
  const set = new Set(agents);

  // 1. Claude Code (.claude/settings.json) — Stop gate + PreToolUse notepad lock
  if (set.has('claude')) {
    const rel = '.claude/settings.json';
    const abs = path.join(rootDir, rel);
    const current = readJsonSafe(abs, {}) || {};
    current.hooks = current.hooks && typeof current.hooks === 'object' ? current.hooks : {};

    const stopCmd = gateCommand(rootDir, 'claude');
    current.hooks.Stop = upsertHookArray(
      current.hooks.Stop,
      {
        hooks: [
          {
            type: 'command',
            command: stopCmd,
            timeout: 30,
          },
        ],
      },
      'gate --format claude',
    );

    const notepadCmd = gateCommand(rootDir, 'claude', '--check-notepad');
    current.hooks.PreToolUse = upsertHookArray(
      current.hooks.PreToolUse,
      {
        matcher: 'Edit|Write|MultiEdit',
        hooks: [
          {
            type: 'command',
            command: notepadCmd,
            timeout: 10,
          },
        ],
      },
      '--check-notepad',
    );

    // Ensure a recognizable marker field doesn't pollute Claude settings schema — command uses bin/viber.mjs or rv.
    const status = exists(abs) ? 'overwritten' : 'created';
    writeJsonSafe(abs, current, { force: true });
    written.push({ file: toPosix(rel), status, hook: 'Claude Stop + Notepad PreToolUse' });
  }

  // 2. Cursor (.cursor/hooks.json) — version 1 stop hook
  if (set.has('cursor')) {
    const rel = '.cursor/hooks.json';
    const abs = path.join(rootDir, rel);
    const current = readJsonSafe(abs, {}) || {};
    current.version = 1;
    current.hooks = current.hooks && typeof current.hooks === 'object' ? current.hooks : {};
    const stopCmd = gateCommand(rootDir, 'cursor');
    current.hooks.stop = upsertHookArray(
      current.hooks.stop,
      {
        command: stopCmd,
        timeout: 30,
        failClosed: false,
      },
      'gate --format cursor',
    );
    const status = exists(abs) ? 'overwritten' : 'created';
    writeJsonSafe(abs, current, { force: true });
    written.push({ file: toPosix(rel), status, hook: 'Cursor stop gate' });
  }

  // 3. Gemini CLI (.gemini/settings.json) — AfterAgent hook
  if (set.has('gemini')) {
    const rel = '.gemini/settings.json';
    const abs = path.join(rootDir, rel);
    const current = readJsonSafe(abs, {}) || {};
    current.hooks = current.hooks && typeof current.hooks === 'object' ? current.hooks : {};
    const afterCmd = gateCommand(rootDir, 'gemini');
    current.hooks.AfterAgent = upsertHookArray(
      current.hooks.AfterAgent,
      {
        matcher: '*',
        sequential: true,
        hooks: [
          {
            name: 'russells-viber-gate',
            type: 'command',
            command: afterCmd,
            description: 'Russells-Viber Gauntlet Gate — blocks finishing on security/dead-click defects (max 2 retries)',
            timeout: 60000,
          },
        ],
      },
      'russells-viber-gate',
    );
    const status = exists(abs) ? 'overwritten' : 'created';
    writeJsonSafe(abs, current, { force: true });
    written.push({ file: toPosix(rel), status, hook: 'Gemini AfterAgent gate' });
  }

  return written;
}

export function detectAgentHooks(rootDir) {
  const active = [];
  const claude = readJsonSafe(path.join(rootDir, '.claude/settings.json'), null);
  if (claude?.hooks?.Stop && JSON.stringify(claude.hooks.Stop).includes('gate --format claude')) {
    active.push('claude');
  }
  const cursor = readJsonSafe(path.join(rootDir, '.cursor/hooks.json'), null);
  if (cursor?.hooks?.stop && JSON.stringify(cursor.hooks.stop).includes('gate --format cursor')) {
    active.push('cursor');
  }
  const gemini = readJsonSafe(path.join(rootDir, '.gemini/settings.json'), null);
  if (gemini?.hooks?.AfterAgent && JSON.stringify(gemini.hooks.AfterAgent).includes('russells-viber-gate')) {
    active.push('gemini');
  }
  return active;
}
