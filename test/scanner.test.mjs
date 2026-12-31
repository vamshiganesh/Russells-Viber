import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  scanCodeText,
  scanDirectory,
  scanFiles,
  renderScoreCardAscii,
  renderBadgeSvg,
  renderSarifReport,
  formatRuleTitle,
  verdictForScore,
} from '../src/core/scanner.mjs';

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

test('detects multiline CSS gradients, CSS-var purple gradients, and comment-only JSX click handlers', () => {
  const css = [
    '.hero {',
    '  background: linear-gradient(',
    '    90deg,',
    '    #6366f1,',
    '    #06b6d4',
    '  );',
    '}',
  ].join('\n');
  const cssFindings = scanCodeText(css, 'multi.css');
  assert.ok(cssFindings.some((f) => f.ruleId === 'SLOP-001' && f.line === 2));

  const varCss = ':root { --brand: #8b5cf6; }\n.banner { background: linear-gradient(90deg, var(--brand), #111); }';
  const varFindings = scanCodeText(varCss, 'vars.css');
  assert.ok(varFindings.some((f) => f.ruleId === 'SLOP-001' && f.line === 2));

  const safeCss = '.ok { background: linear-gradient(90deg, #faf9f5, #141413); color: purple; }';
  assert.equal(scanCodeText(safeCss, 'safe.css').filter((f) => f.ruleId === 'SLOP-001').length, 0);

  const jsx = [
    'export function Btn() {',
    '  return <button onClick={() => {',
    '    /* noop */',
    '  }}>Go</button>;',
    '}',
  ].join('\n');
  const jsxFindings = scanCodeText(jsx, 'Btn.jsx');
  assert.ok(jsxFindings.some((f) => f.ruleId === 'CLICK-001' && f.line === 2));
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

test('detects synthetic secrets including Bearer tokens and masks output safely', () => {
  const fakeKey = 'sk-' + 'proj-TEST1234567890abcdefghij';
  const findings = scanCodeText(`const key = "${fakeKey}";`, 'config.js');
  const sec = findings.find((f) => f.ruleId === 'SEC-001');
  assert.ok(sec, 'Expected SEC-001 match');
  assert.ok(!sec.excerpt.includes(fakeKey), 'Secret must never be echoed raw');

  const fakeBearer = 'eyJhbGciOiJIUzI1NiJ9_fake_token_12345';
  const bearerFindings = scanCodeText(`const h = { Authorization: "Bearer ${fakeBearer}" };`, 'api.js');
  const bSec = bearerFindings.find((f) => f.ruleId === 'SEC-006');
  assert.ok(bSec, 'Expected SEC-006 match');
  assert.ok(!bSec.excerpt.includes(fakeBearer), 'Bearer token must be masked');
});

test('respects viber-ignore, viber-ignore-file, and ignoreRules', () => {
  const findings = scanCodeText('<p>Lorem ipsum</p> <!-- viber-ignore -->', 'doc.html');
  assert.equal(findings.length, 0);

  const fileIgnored = scanCodeText('/* viber-ignore-file */\nconst x = eval("1");', 'fixture.js');
  assert.equal(fileIgnored.length, 0);

  const ruleIgnored = scanCodeText('const x = eval("1");', 'safe.js', { ignoreRules: ['GOBLIN-001'] });
  assert.equal(ruleIgnored.length, 0);
});

test('detects Slop-Slayer security, evasion patterns, and test-cheating rules', () => {
  const jsIds = new Set(
    scanCodeText(
      [
        'const x = eval("1+1");',
        'const e = window["eval"];',
        'const h = { dangerouslySetInnerHTML: {} };',
        'el.innerHTML = user;',
        'el["inner" + "HTML"] = user;',
        'exec(`ls ${user}`);',
        'const q = `SELECT * FROM users WHERE id = ${id}`;',
      ].join('\n'),
      'app.jsx',
    ).map((f) => f.ruleId),
  );
  assert.ok(jsIds.has('GOBLIN-001'));
  assert.ok(jsIds.has('GOBLIN-002'));
  assert.ok(jsIds.has('GOBLIN-004'));
  assert.ok(jsIds.has('GOBLIN-006'));
  assert.ok(jsIds.has('AMNESIA-002'));

  const pyIds = new Set(
    scanCodeText(
      [
        'data = pickle.loads(raw)',
        'subprocess.run(cmd, shell=True)',
        'doc = yaml.load(raw)',
        'q = f"DELETE FROM items WHERE id = {item_id}"',
      ].join('\n'),
      'loader.py',
    ).map((f) => f.ruleId),
  );
  assert.ok(pyIds.has('GOBLIN-003'));
  assert.ok(pyIds.has('GOBLIN-005'));
  assert.ok(pyIds.has('AMNESIA-002'));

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

test('supports calm mode formatting without codename prefixes', () => {
  assert.equal(formatRuleTitle('[Paranoid-Goblin] Unsafe DOM HTML sink', true), 'Unsafe DOM HTML sink');
  assert.equal(verdictForScore(40, { calm: true }), 'CRITICAL — FIX REQUIRED');
  assert.equal(verdictForScore(98, { calm: true }), 'PASS — CLEAN');
});

test('detects second-order AI slop (Beige-Mono-Rehab rules SLOP-007..010 and COPY-004)', () => {
  const html = [
    '<style>',
    '  --sans: "Space Grotesk", sans-serif;',
    '  --mono: "JetBrains Mono", monospace;',
    '  .a { font: 12px var(--mono); }',
    '  .b { font: 12px var(--mono); }',
    '  .c { font: 12px var(--mono); }',
    '  .d { font: 12px var(--mono); }',
    '  .e { font: 12px var(--mono); }',
    '  .f { font: 12px var(--mono); }',
    '  .g { font: 12px var(--mono); }',
    '</style>',
    '<p class="eyebrow">OPEN-SOURCE · ZERO DEPS · MIT</p>',
    '<p>Zero purple gradients. Zero SaaS templates.</p>',
    '<span class="tag">01 · ONE</span>',
    '<span class="tag">02 · TWO</span>',
    '<span class="tag">03 · THREE</span>',
  ].join('\n');

  const ids = new Set(scanCodeText(html, 'beige.html').map((f) => f.ruleId));
  assert.ok(ids.has('SLOP-007'));
  assert.ok(ids.has('SLOP-008'));
  assert.ok(ids.has('SLOP-009'));
  assert.ok(ids.has('SLOP-010'));
  assert.ok(ids.has('COPY-004'));
});

test('renders valid SARIF 2.1.0 report and supports scanFiles subset', () => {
  const ignoredAtRoot = scanFiles(['examples/slop-to-craft/slop-sample/index.html'], process.cwd(), { mode: 'staged' });
  assert.equal(ignoredAtRoot.scannedFiles, 0, 'root .viberignore must apply to scanFiles');

  const report = scanFiles(['index.html'], path.resolve('examples/slop-to-craft/slop-sample'), { mode: 'staged' });
  assert.equal(report.scannedFiles, 1);
  assert.ok(report.findings.length > 0);
  const sarif = renderSarifReport(report);
  assert.equal(sarif.version, '2.1.0');
  assert.equal(sarif.runs[0].tool.driver.name, 'Russells-Viber');
  assert.equal(sarif.runs[0].results.length, report.findings.length);
  assert.ok(sarif.runs[0].tool.driver.rules.length > 0);
});

test('does not false-positive on comments, prose hints, or negated policy guidelines', () => {
  const prose = [
    '// Avoid eval(userInput) and dangerouslySetInnerHTML in templates',
    "hint: 'Ban eval() and use JSON.parse instead.'",
    "prompt: 'Never use placeholder names (\"John Doe\", \"Acme Corp\").'",
    "prompt: 'Do not use John Doe or Supercharge your workflow.'",
    "prompt: \"Don't use Lorem ipsum here.\"",
    '- NO "Lorem ipsum", "John Doe", "Acme Corp"',
  ].join('\n');
  assert.equal(scanCodeText(prose, 'rules.js').length, 0);

  // Real violations must still fire
  assert.ok(scanCodeText('const out = eval(input);', 'app.js').some((f) => f.ruleId === 'GOBLIN-001'));
  assert.ok(scanCodeText('<p>Lorem ipsum dolor sit amet</p>', 'page.html').some((f) => f.ruleId === 'COPY-001'));
  assert.equal(verdictForScore(63, { securityOnly: true }), 'SECURITY BLOCKERS DETECTED');
  assert.equal(verdictForScore(98, { securityOnly: true }), 'PASS — SECURITY CLEAN');
});

test('separates securityScore from craftScore and supports --security-only', () => {
  const craftOnlyDir = path.resolve('examples/slop-to-craft/slop-sample');
  const full = scanDirectory(craftOnlyDir);
  assert.equal(typeof full.securityScore, 'number');
  assert.equal(typeof full.craftScore, 'number');
  assert.ok(full.craftScore < 50, `Expected low craftScore, got ${full.craftScore}`);

  const secOnlyCode = scanCodeText("font-family: 'Inter', sans-serif;\nbackground: linear-gradient(90deg, #6366f1, #8b5cf6);", 'ui.css', { securityOnly: true });
  assert.equal(secOnlyCode.length, 0, 'securityOnly must not flag advisory fonts or gradients');

  const secCatch = scanCodeText('const x = eval("1");\nbackground: linear-gradient(90deg, #6366f1, #8b5cf6);', 'mix.js', { securityOnly: true });
  assert.equal(secCatch.length, 1);
  assert.equal(secCatch[0].ruleId, 'GOBLIN-001');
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
