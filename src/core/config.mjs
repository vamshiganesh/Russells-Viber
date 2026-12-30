import path from 'node:path';
import { readJsonSafe, writeJsonSafe, exists } from './fs-utils.mjs';

export const VIBER_DIR = '.viber';
export const STATE_FILE = 'state.json';

export function getViberDir(rootDir) {
  return path.join(rootDir, VIBER_DIR);
}

export function getStatePath(rootDir) {
  return path.join(rootDir, VIBER_DIR, STATE_FILE);
}

export function defaultState() {
  return {
    version: '1.0.0',
    initializedAt: new Date().toISOString(),
    notepadMode: false,
    notepadUpdatedAt: null,
    styleLocked: null,
    agents: [],
    lastScan: null,
    gauntletRuns: 0,
  };
}

export function loadState(rootDir) {
  const file = getStatePath(rootDir);
  if (!exists(file)) return defaultState();
  return { ...defaultState(), ...(readJsonSafe(file, {}) || {}) };
}

export function saveState(rootDir, patch) {
  const next = { ...loadState(rootDir), ...patch };
  writeJsonSafe(getStatePath(rootDir), next, { force: true });
  return next;
}
