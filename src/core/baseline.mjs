// Brownfield Baseline Mode (.viber/baseline.json)
// Freezes pre-existing findings by content fingerprint so `rv scan` and `rv gate`
// fail only on newly introduced defects (frequency-aware for duplicate rules per file).

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { exists, readJsonSafe, writeJsonSafe, toPosix } from './fs-utils.mjs';
import { scoreReportFindings } from './scanner.mjs';

export const BASELINE_REL = '.viber/baseline.json';

export function fingerprintFinding(f) {
  const hash = createHash('sha256')
    .update(String(f.excerpt || f.title || '').trim())
    .digest('hex')
    .slice(0, 12);
  return `${f.ruleId}|${toPosix(String(f.file || ''))}|${hash}`;
}

export function getBaselinePath(rootDir) {
  return path.join(rootDir, BASELINE_REL);
}

export function loadBaseline(rootDir) {
  const file = getBaselinePath(rootDir);
  if (!exists(file)) return { exists: false, counts: new Map(), count: 0, savedAt: null };
  const raw = readJsonSafe(file, null);
  const list = Array.isArray(raw?.fingerprints) ? raw.fingerprints : [];
  const counts = new Map();
  for (const fp of list) {
    const key = String(fp);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return {
    exists: true,
    counts,
    count: list.length,
    savedAt: raw?.savedAt || null,
  };
}

export function saveBaseline(rootDir, report) {
  const fingerprints = (report.findings || []).map(fingerprintFinding).sort();
  const payload = {
    version: 1,
    savedAt: new Date().toISOString(),
    count: fingerprints.length,
    fingerprints,
  };
  const file = getBaselinePath(rootDir);
  writeJsonSafe(file, payload, { force: true });
  return { file, count: fingerprints.length, savedAt: payload.savedAt };
}

export function clearBaseline(rootDir) {
  const file = getBaselinePath(rootDir);
  if (!exists(file)) return { removed: false, file };
  fs.unlinkSync(file);
  return { removed: true, file };
}

export function applyBaselineToReport(report, baseline, { shouldCheckProtocol = false } = {}) {
  if (!baseline || !baseline.exists || baseline.count === 0) {
    return { ...report, baselineSuppressed: 0 };
  }
  const remainingBudget = new Map(baseline.counts);
  const freshFindings = [];
  let suppressed = 0;

  for (const f of report.findings || []) {
    const fp = fingerprintFinding(f);
    const budget = remainingBudget.get(fp) || 0;
    if (budget > 0) {
      remainingBudget.set(fp, budget - 1);
      suppressed += 1;
    } else {
      freshFindings.push(f);
    }
  }

  const rescored = scoreReportFindings(freshFindings, {
    protocolChecks: report.protocolChecks || {},
    shouldCheckProtocol,
    securityOnly: Boolean(report.securityOnly),
  });

  return {
    ...report,
    ...rescored,
    findings: freshFindings,
    baselineSuppressed: suppressed,
  };
}
