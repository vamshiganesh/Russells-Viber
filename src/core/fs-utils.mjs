import fs from 'node:fs';
import path from 'node:path';

export function toPosix(p) {
  return p.split(path.sep).join('/');
}

export function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

export function exists(filePath) {
  try {
    fs.accessSync(filePath);
    return true;
  } catch {
    return false;
  }
}

export function writeFileSafe(filePath, content, { force = false } = {}) {
  const already = exists(filePath);
  if (already && !force) {
    return { status: 'skipped', path: filePath };
  }
  ensureDir(path.dirname(filePath));
  const tmpPath = `${filePath}.viber-tmp-${process.pid}`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, filePath);
  return { status: already ? 'overwritten' : 'created', path: filePath };
}

export function readTextSafe(filePath, fallback = '') {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return fallback;
  }
}

export function readJsonSafe(filePath, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

export function writeJsonSafe(filePath, data, opts = { force: true }) {
  return writeFileSafe(filePath, `${JSON.stringify(data, null, 2)}\n`, opts);
}

export function findProjectRoot(startDir = process.cwd()) {
  let current = path.resolve(startDir);
  while (true) {
    if (
      exists(path.join(current, '.viber')) ||
      exists(path.join(current, '.git')) ||
      exists(path.join(current, 'package.json'))
    ) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) return path.resolve(startDir);
    current = parent;
  }
}

const DEFAULT_IGNORE_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  'build',
  'coverage',
  '.next',
  '.nuxt',
  '.svelte-kit',
  '.astro',
  '.cache',
  '.turbo',
  '__pycache__',
  '.venv',
  'venv',
]);

export function walkFiles(rootDir, { exts = null, ignoreDirs = DEFAULT_IGNORE_DIRS, maxFiles = 2000 } = {}) {
  const results = [];
  const resolvedRoot = path.resolve(rootDir);

  if (!exists(resolvedRoot)) return results;
  const stat = fs.statSync(resolvedRoot);
  if (stat.isFile()) return [resolvedRoot];

  const ignorePatterns = loadViberIgnore(resolvedRoot);

  function visit(dir) {
    if (results.length >= maxFiles) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (results.length >= maxFiles) return;
      const fullPath = path.join(dir, entry.name);
      const rel = toPosix(path.relative(resolvedRoot, fullPath));

      if (ignorePatterns.some((fn) => fn(rel, entry.name))) continue;

      if (entry.isDirectory()) {
        if (ignoreDirs.has(entry.name)) continue;
        visit(fullPath);
      } else if (entry.isFile()) {
        if (!exts || exts.has(path.extname(entry.name).toLowerCase())) {
          results.push(fullPath);
        }
      }
    }
  }

  visit(resolvedRoot);
  return results;
}

function loadViberIgnore(rootDir) {
  const ignoreFile = path.join(rootDir, '.viberignore');
  if (!exists(ignoreFile)) return [];
  const lines = readTextSafe(ignoreFile)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  return lines.map((pattern) => {
    const clean = pattern.replace(/\/+$/, '');
    const regexStr = clean
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '.*');
    const rx = new RegExp(`^${regexStr}(?:/|$)`);
    return (rel, name) => rx.test(rel) || rx.test(name);
  });
}
