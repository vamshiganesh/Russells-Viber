import path from 'node:path';
import { findProjectRoot, readJsonSafe, exists } from '../core/fs-utils.mjs';
import { header, c } from '../core/ui.mjs';

const UNPINNED_RX = /^(?:\*|latest|next|canary|x)$/i;
const RISKY_SOURCE_RX = /^(?:git\+|https?:\/\/|file:)/i;

export async function auditDepsOnline(names) {
  const results = [];
  for (const name of names) {
    try {
      const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}`, {
        signal: AbortSignal.timeout(5000),
      });
      if (res.status === 404) {
        results.push({ name, status: 'missing', note: 'NOT FOUND on npm registry (possible slopsquatting target!)' });
      } else if (!res.ok) {
        results.push({ name, status: 'warn', note: `Registry returned HTTP ${res.status}` });
      } else {
        const data = await res.json();
        const latest = data['dist-tags']?.latest || 'unknown';
        results.push({ name, status: 'ok', note: `verified (${latest})` });
      }
    } catch (err) {
      results.push({ name, status: 'warn', note: `Offline/timeout: ${err.message}` });
    }
  }
  return results;
}

export async function runDeps(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const pkgPath = path.join(rootDir, 'package.json');

  if (!exists(pkgPath)) {
    console.error(`${c.err('ERROR')} No package.json found in ${rootDir}`);
    return 1;
  }

  const pkg = readJsonSafe(pkgPath, {});
  const deps = pkg.dependencies || {};
  const devDeps = pkg.devDependencies || {};
  const allEntries = [...Object.entries(deps), ...Object.entries(devDeps)];
  const warnings = [];

  // Static Slop-Squat Swatter checks (always offline, zero deps)
  for (const [name, version] of allEntries) {
    const v = String(version || '').trim();
    if (UNPINNED_RX.test(v)) {
      warnings.push({ sev: 'HIGH', name, msg: `Unpinned version "${v}" — pin an exact semver release.` });
    } else if (RISKY_SOURCE_RX.test(v)) {
      warnings.push({ sev: 'HIGH', name, msg: `Non-registry source "${v}" — audit manually.` });
    }
    if (name.length > 42 || /-{3,}/.test(name)) {
      warnings.push({ sev: 'MED ', name, msg: 'Unusual package name pattern — double-check for hallucination.' });
    }
  }

  const scripts = pkg.scripts || {};
  for (const hook of ['preinstall', 'install', 'postinstall']) {
    if (scripts[hook]) {
      warnings.push({ sev: 'MED ', name: `scripts.${hook}`, msg: `Runs shell code during install: "${scripts[hook]}"` });
    }
  }

  const onlineChecks = args.online && allEntries.length > 0
    ? await auditDepsOnline(allEntries.map(([n]) => n))
    : [];

  const missingOnline = onlineChecks.filter((r) => r.status === 'missing');

  if (args.json) {
    console.log(JSON.stringify({
      package: pkg.name || path.basename(rootDir),
      dependencies: Object.keys(deps).length,
      devDependencies: Object.keys(devDeps).length,
      warnings,
      onlineChecks,
    }, null, 2));
    return missingOnline.length > 0 ? 1 : 0;
  }

  const title = args.calm ? 'Dependency Audit' : 'Slop-Squat Swatter (Fake-ID Registry Check)';
  console.log(header(title, pkg.name || path.basename(rootDir)));
  console.log(`  Runtime deps: ${c.bold(String(Object.keys(deps).length))}  ·  Dev deps: ${c.bold(String(Object.keys(devDeps).length))}`);

  if (allEntries.length === 0) {
    console.log(`\n  ${c.ok('■ ZERO DEPENDENCIES.')} ${c.muted(args.calm ? 'No third-party packages to audit.' : 'Nothing to slopsquat. Attack surface: nonexistent.')}`);
  } else if (warnings.length === 0 && missingOnline.length === 0) {
    console.log(`\n  ${c.ok('■ CLEAN BILL.')} ${c.muted('No unpinned wildcards, suspicious names, or install hooks found.')}`);
  }

  for (const w of warnings) {
    console.log(`  ${c.accent(w.sev)} ${c.bold(w.name)} — ${w.msg}`);
  }

  for (const r of onlineChecks) {
    const tag = r.status === 'ok' ? c.ok('OK  ') : r.status === 'missing' ? c.err(args.calm ? 'MISS' : 'FAKE') : c.warn('WARN');
    console.log(`  ${tag} ${c.bold(r.name)} — ${r.note}`);
  }

  if (!args.online && allEntries.length > 0) {
    console.log(`\n  ${c.muted('TIP: Pass --online to verify every package exists on the npm registry.')}`);
  }
  console.log('');

  return missingOnline.length > 0 ? 1 : 0;
}
