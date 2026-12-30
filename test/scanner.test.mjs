import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { scanCodeText, scanDirectory, renderScoreCardAscii, renderBadgeSvg } from '../src/core/scanner.mjs';

test('detects visual slop clichés (gradient, blur, neon glow, Inter)', () => {
  const sample = [
    'background: linear-gradient(135deg, #6366f1, #8b5cf6);',
    'backdrop-filter: blur(20px);',
    'box-shadow: 0 0 24px rgba(139, 92, 246, 0.8);',
    "font-family: 'Inter', sans-serif;",
  ].join('\n');

  const ids = new Set(scanCodeText(sample, 'hero.css').map((f) => f.ruleId));
  assert.ok(ids.has('SLOP-001'));
  assert.ok(ids.has('SLOP-004'));
  assert.ok(ids.has('SLOP-003'));
  assert.ok(ids.has('SLOP-005'));
});

test('detects placeholder copy and dead clicks', () => {
  const sample = [
    '<p>Lorem ipsum dolor sit amet, John Doe at Acme Corp.</p>',
    '<h1>Supercharge your workflow with our next-gen platform</h1>',
    '<button onclick="">Go</button>',
    '<a href="#">Docs</a>',
  ].join('\n');

  const ids = new Set(scanCodeText(sample, 'page.html').map((f) => f.ruleId));
  assert.ok(ids.has('COPY-001'));
  assert.ok(ids.has('COPY-002'));
  assert.ok(ids.has('COPY-003'));
  assert.ok(ids.has('CLICK-001'));
  assert.ok(ids.has('CLICK-003'));
});

test('detects synthetic secrets and masks output safely', () => {
  const fakeKey = 'sk-' + 'proj-TEST1234567890abcdefghij';
  const findings = scanCodeText(`const key = "${fakeKey}";`, 'config.js');
  const sec = findings.find((f) => f.ruleId === 'SEC-001');
  assert.ok(sec, 'Expected SEC-001 match');
  assert.ok(!sec.excerpt.includes(fakeKey), 'Secret must never be echoed raw');
});

test('respects viber-ignore directive', () => {
  const findings = scanCodeText('<p>Lorem ipsum</p> <!-- viber-ignore -->', 'doc.html');
  assert.equal(findings.length, 0);
});

test('detects Slop-Slayer security and test-cheating rules', () => {
  const jsIds = new Set(
    scanCodeText('const x = eval("1+1");\nconst h = { dangerouslySetInnerHTML: {} };', 'app.jsx').map((f) => f.ruleId),
  );
  assert.ok(jsIds.has('GOBLIN-001'));
  assert.ok(jsIds.has('GOBLIN-002'));

  const pyIds = new Set(scanCodeText('data = pickle.loads(raw)', 'loader.py').map((f) => f.ruleId));
  assert.ok(pyIds.has('GOBLIN-003'));

  const sqlIds = new Set(scanCodeText('CREATE POLICY open_all ON items USING (true);', 'schema.sql').map((f) => f.ruleId));
  assert.ok(sqlIds.has('AMNESIA-001'));

  const testIds = new Set(scanCodeText('test.skip("broken check", () => {});', 'app.test.mjs').map((f) => f.ruleId));
  assert.ok(testIds.has('POLY-001'));
});

test('detects Reverse-Turing AI-tell fingerprints', () => {
  const sample = [
    '<p>An unexpected error occurred. Please try again.</p>',
    '<button>Get started today</button>',
    '<p>Effortlessly manage tasks — let\'s dive in!</p>',
    '<script>window.alert("done")</script>',
  ].join('\n');

  const ids = new Set(scanCodeText(sample, 'ui.html').map((f) => f.ruleId));
  assert.ok(ids.has('TURING-001'));
  assert.ok(ids.has('TURING-002'));
  assert.ok(ids.has('TURING-003'));
  assert.ok(ids.has('TURING-004'));
});

test('dogfooded slop-sample scores poorly while craft-sample passes >= 95', () => {
  const slop = scanDirectory(path.resolve('examples/slop-to-craft/slop-sample'));
  const craft = scanDirectory(path.resolve('examples/slop-to-craft/craft-sample'));

  assert.ok(slop.score < 50, `Expected slop score < 50, got ${slop.score}`);
  assert.ok(craft.score >= 95, `Expected craft score >= 95, got ${craft.score}`);
  assert.equal(craft.grade, 'A+');

  const card = renderScoreCardAscii(craft);
  assert.match(card, /100\/100|9\d\/100/);
  const svg = renderBadgeSvg(craft);
  assert.match(svg, /<svg[\s\S]*ANTI-SLOP/);
});
