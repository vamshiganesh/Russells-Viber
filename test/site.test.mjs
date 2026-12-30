import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { scanDirectory } from '../src/core/scanner.mjs';

test('site/ passes strict Anti-Slop audit at >= 95', () => {
  const report = scanDirectory(path.resolve('site'));
  assert.ok(
    report.score >= 95,
    `site/ scored ${report.score}/100: ${report.findings.map((f) => `${f.ruleId}@${f.file}:${f.line}`).join(', ')}`,
  );
  assert.equal(report.criticalCount, 0);
});

test('site/ enforces zero runtime deps and clean HTML/JS structure', () => {
  const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
  assert.equal(pkg.dependencies, undefined, 'package.json must have zero runtime dependencies');

  const html = fs.readFileSync(path.resolve('site/index.html'), 'utf8');
  assert.ok(!/onclick=""/i.test(html), 'No empty onclick handlers allowed');
  assert.ok(!/href="#"/i.test(html), 'No dead href="#" links allowed');
});
