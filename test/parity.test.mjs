import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PROTOCOLS } from '../src/protocols/registry.mjs';
import { buildSiteDataSource } from '../scripts/sync-site.mjs';

test('package.json maintains zero runtime dependencies and synced CLI version', () => {
  const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
  const binSrc = fs.readFileSync(path.resolve('bin/viber.mjs'), 'utf8');
  assert.equal(Object.keys(pkg.dependencies || {}).length, 0, 'dependencies must remain empty');
  const match = binSrc.match(/const VERSION = '([^']+)'/);
  assert.ok(match, 'bin/viber.mjs must declare VERSION');
  assert.equal(match[1], pkg.version, 'CLI VERSION must match package.json version');
});

test('site/data.js and docs/PROTOCOLS.md stay in exact parity with canonical sources', () => {
  const expected = buildSiteDataSource().replace(/\r\n/g, '\n');
  const actual = fs.readFileSync(path.resolve('site/data.js'), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(actual, expected, 'site/data.js is out of sync — run: npm run sync:site');

  const docsSrc = fs.readFileSync(path.resolve('docs/PROTOCOLS.md'), 'utf8');
  const docsCount = (docsSrc.match(/^### /gm) || []).length;
  assert.equal(docsCount, PROTOCOLS.length, `docs/PROTOCOLS.md must document all ${PROTOCOLS.length} protocols`);
});

test('key documentation stays synced on protocol count', () => {
  const countStr = String(PROTOCOLS.length);
  const files = ['.viber/goal.md', '.viber/INVARIANTS.md', 'site/index.html', 'README.md', '.viber/done.md'];
  for (const rel of files) {
    const content = fs.readFileSync(path.resolve(rel), 'utf8');
    assert.ok(content.includes(countStr), `${rel} should reference ${countStr} protocols`);
  }
});
