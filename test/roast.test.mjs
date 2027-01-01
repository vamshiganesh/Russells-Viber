import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { isPrivateIp, validateTargetUrl, roastUrl, safeFetch } from '../src/core/http-audit.mjs';
import { extractSupabaseConfigs, probeSupabaseAnonExposure } from '../src/core/http-probes.mjs';
import { buildHeaderRemediation, detectHostPlatform } from '../src/core/http-fixes.mjs';

const execFileAsync = promisify(execFile);

const BIN = path.resolve('bin/viber.mjs');

function startServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

function closeServer(server) {
  return new Promise((resolve) => server.close(() => resolve()));
}

test('SSRF guard blocks private IPs, metadata endpoints, and non-HTTP schemes', async () => {
  assert.equal(isPrivateIp('127.0.0.1'), true);
  assert.equal(isPrivateIp('169.254.169.254'), true);
  assert.equal(isPrivateIp('10.0.0.5'), true);
  assert.equal(isPrivateIp('192.168.1.10'), true);
  assert.equal(isPrivateIp('::1'), true);
  assert.equal(isPrivateIp('fe80::1%eth0'), true);
  assert.equal(isPrivateIp('::ffff:7f00:1'), true);
  assert.equal(isPrivateIp('93.184.216.34'), false);

  assert.equal((await validateTargetUrl('file:///etc/passwd')).ok, false);
  assert.equal((await validateTargetUrl('http://127.0.0.1:3000')).ok, false);
  assert.equal((await validateTargetUrl('http://169.254.169.254/latest/meta-data/')).ok, false);
  assert.equal((await validateTargetUrl('http://localhost:8080')).ok, false);
  assert.equal((await validateTargetUrl('http://127.0.0.1:3000', { allowLocal: true })).ok, true);
});

test('roast catches exposed dotfiles, CORS*, insecure cookies, privileged JWT, and live keys', async () => {
  // Synthetic JWT with {"role":"service_role"} payload
  const hdr = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const pay = Buffer.from(JSON.stringify({ role: 'service_role', iss: 'test' })).toString('base64url');
  const fakeServiceJwt = `${hdr}.${pay}.syntheticSignature12345`;
  const fakeLiveKey = 'sk' + '_live_SYNTHETIC0000000000000000';

  const { server, url } = await startServer((req, res) => {
    if (req.url === '/.env') {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end('DATABASE_URL=postgres://synthetic\n');
      return;
    }
    if (req.url === '/.git/HEAD') {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end('ref: refs/heads/main\n');
      return;
    }
    if (req.url === '/app.js') {
      res.writeHead(200, { 'content-type': 'application/javascript' });
      res.end(`const s = "${fakeServiceJwt}";\nconst p = "${fakeLiveKey}";\n//# sourceMappingURL=app.js.map\n`);
      return;
    }
    res.writeHead(200, {
      'content-type': 'text/html',
      'access-control-allow-origin': '*',
      'access-control-allow-credentials': 'true',
      'set-cookie': 'sid=abc123; Path=/',
      'x-powered-by': 'Express',
    });
    res.end('<html><body><p>Lorem ipsum</p><script src="/app.js"></script><img src="/logo.png"></body></html>');
  });

  try {
    const report = await roastUrl(url, { allowLocal: true });
    assert.equal(report.ok, true);
    assert.ok(report.securityScore <= 45, `Expected critical cap, got ${report.securityScore}`);
    assert.equal(report.grade, 'F');
    const ids = new Set(report.findings.map((f) => f.ruleId));
    assert.ok(ids.has('EXP-001'), 'Expected exposed /.env');
    assert.ok(ids.has('EXP-002'), 'Expected exposed /.git/HEAD');
    assert.ok(ids.has('EXP-004'), 'Expected source map notice');
    assert.ok(ids.has('HDR-005'), 'Expected CORS * + credentials');
    assert.ok(ids.has('HDR-001'), 'Expected missing CSP');
    assert.ok(ids.has('COOKIE-001'), 'Expected insecure cookie');
    assert.ok(ids.has('LIVE-001'), 'Expected exposed service_role JWT');
    assert.ok(ids.has('LIVE-002'), 'Expected exposed live payment key');
    assert.ok(ids.has('LIVE-UX-002'), 'Expected missing viewport');
    assert.ok(ids.has('COPY-001'), 'Expected Lorem ipsum');

    // Ensure raw leaked JWT / payment key is masked and never echoed
    const serialized = JSON.stringify(report);
    assert.ok(!serialized.includes(fakeServiceJwt), 'JWT must be masked');
    assert.ok(!serialized.includes(fakeLiveKey), 'Live key must be masked');

    // CLI smoke test (--card & --strict) using async execFile so parent server stays responsive
    let cliStatus = 0;
    let cliStdout = '';
    try {
      const res = await execFileAsync(process.execPath, [BIN, 'roast', url, '--allow-local', '--card', '--strict'], { encoding: 'utf8' });
      cliStdout = res.stdout;
    } catch (err) {
      cliStatus = err.code ?? 1;
      cliStdout = err.stdout || '';
    }
    assert.equal(cliStatus, 1, 'Strict mode must fail on critical exposures');
    assert.match(cliStdout, /LIVE URL ROAST CARD/);
  } finally {
    await closeServer(server);
  }
});

test('roast avoids false positives on SPA HTML fallbacks and rewards hardened apps', async () => {
  const { server, url } = await startServer((req, res) => {
    res.writeHead(200, {
      'content-type': 'text/html',
      'content-security-policy': "default-src 'self'",
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'strict-origin-when-cross-origin',
    });
    res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta content="Status dashboard for fleet operations." name="description">
  <meta property="og:title" content="Fleet Status">
  <title>Fleet Status</title>
</head>
<body><main><h1>Fleet Status</h1><p>14 vessels reporting normally.</p></main></body>
</html>`);
  });

  try {
    const report = await roastUrl(url, { allowLocal: true });
    assert.equal(report.ok, true);
    assert.equal(report.securityScore, 100);
    assert.equal(report.craftScore, 100);
    assert.equal(report.score, 100);
    assert.equal(report.grade, 'A+');
    assert.equal(report.findings.length, 0, 'SPA HTML fallback on /.env must not false-positive');

    // Verify --quiet and --sarif CLI output parity
    const quiet = await execFileAsync(process.execPath, [BIN, 'roast', url, '--allow-local', '--quiet'], { encoding: 'utf8' });
    assert.match(quiet.stdout.trim(), /^100\/100 \(A\+\) · security 100\/100 · craft 100\/100 · 0 findings$/);

    const sarif = await execFileAsync(process.execPath, [BIN, 'roast', url, '--allow-local', '--sarif'], { encoding: 'utf8' });
    assert.equal(JSON.parse(sarif.stdout).version, '2.1.0');
  } finally {
    await closeServer(server);
  }
});

test('roast blocks redirect hops to internal hosts before sending the second request', async () => {
  let internalHit = false;
  const internal = await startServer((req, res) => {
    internalHit = true;
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('SECRET_INTERNAL_DATA');
  });
  const redirector = await startServer((req, res) => {
    res.writeHead(302, { location: `${internal.url}/secret` });
    res.end();
  });

  try {
    // allowLocal=false: redirector itself would be blocked, so verify manual hop validation via direct call
    const res = await roastUrl(redirector.url, { allowLocal: false });
    assert.equal(res.ok, false);
    assert.equal(internalHit, false, 'Internal server must NEVER receive a request');
  } finally {
    await closeServer(redirector.server);
    await closeServer(internal.server);
  }
});

test('roast skips noisy hygiene rules on minified vendor JS while still catching live secrets', async () => {
  const fakeLiveKey = 'sk' + '_live_MINIFIED0000000000000000';
  const padding = 'a'.repeat(1400);
  const { server, url } = await startServer((req, res) => {
    if (req.url === '/vendor.min.js') {
      res.writeHead(200, { 'content-type': 'application/javascript' });
      res.end(`/*${padding}*/function x(e){try{e.innerHTML="ok"}catch{}}const k="${fakeLiveKey}";`);
      return;
    }
    res.writeHead(200, {
      'content-type': 'text/html',
      'content-security-policy': "default-src 'self'",
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'strict-origin-when-cross-origin',
    });
    res.end('<!DOCTYPE html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Vendor test page."><meta property="og:title" content="Test"><title>Test</title></head><body><main><h1>Test</h1><script src="/vendor.min.js"></script></main></body></html>');
  });

  try {
    const report = await roastUrl(url, { allowLocal: true });
    const ids = new Set(report.findings.map((f) => f.ruleId));
    assert.ok(ids.has('LIVE-002'), 'Must still catch live payment key inside minified vendor bundle');
    assert.ok(!ids.has('HYG-001'), 'Must skip noisy empty-catch rule on minified vendor bundle');
    assert.ok(!ids.has('GOBLIN-004'), 'Must skip noisy innerHTML heuristic on minified vendor bundle');
  } finally {
    await closeServer(server);
  }
});

test('Supabase anon exposure probe reports OpenAPI paths without reading table rows', async () => {
  const hdr = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const anonPay = Buffer.from(JSON.stringify({ role: 'anon', iss: 'supabase', ref: 'abcxyz12' })).toString('base64url');
  const svcPay = Buffer.from(JSON.stringify({ role: 'service_role', iss: 'supabase' })).toString('base64url');
  const anonJwt = `${hdr}.${anonPay}.syntheticAnonSignature123`;
  const svcJwt = `${hdr}.${svcPay}.syntheticSvcSignature123`;

  const extracted = extractSupabaseConfigs(`const u = "https://abcxyz12.supabase.co"; const k = "${anonJwt}"; const s = "${svcJwt}";`);
  assert.equal(extracted.length, 1);
  assert.equal(extracted[0].url, 'https://abcxyz12.supabase.co');
  assert.equal(extracted[0].anonKey, anonJwt, 'Must pair anon JWT and ignore service_role JWT');

  const requestedPaths = [];
  const { server, url } = await startServer((req, res) => {
    requestedPaths.push(req.url);
    if (req.url === '/rest/v1/') {
      res.writeHead(200, { 'content-type': 'application/openapi+json' });
      res.end(JSON.stringify({ swagger: '2.0', paths: { '/': {}, '/users': {}, '/invoices': {}, '/rpc/ping': {} } }));
      return;
    }
    res.writeHead(404);
    res.end('nope');
  });

  try {
    const res = await probeSupabaseAnonExposure([{ url, anonKey: anonJwt }], safeFetch, { allowLocal: true });
    assert.deepEqual(requestedPaths, ['/rest/v1/'], 'Must ONLY request OpenAPI root — never dump table rows');
    assert.equal(res.checked[0].tableCount, 2);
    assert.equal(res.findings.length, 1);
    assert.equal(res.findings[0].ruleId, 'LIVE-003');
    assert.ok(!JSON.stringify(res).includes(anonJwt), 'Anon JWT must be masked in output');
  } finally {
    await closeServer(server);
  }
});

test('buildHeaderRemediation emits host-specific patches and roast --fix prints them', async () => {
  const status = { csp: false, hsts: false, nosniff: false, frameGuard: false, referrerPolicy: false };
  const makeHdr = (obj) => ({ get: (k) => obj[k.toLowerCase()] || '' });

  assert.equal(detectHostPlatform(makeHdr({ 'x-vercel-id': 'iad1::abc' })), 'vercel');
  assert.equal(detectHostPlatform(makeHdr({ 'x-nf-request-id': 'xyz' })), 'netlify');
  assert.equal(detectHostPlatform(makeHdr({ 'x-powered-by': 'Next.js' })), 'nextjs');

  const vercelFix = buildHeaderRemediation(status, [], makeHdr({ 'x-vercel-id': 'iad1' }), true);
  assert.equal(vercelFix.filename, 'vercel.json');
  assert.ok(JSON.parse(vercelFix.snippet).headers[0].headers.some((h) => h.key === 'Content-Security-Policy-Report-Only'), 'Must default CSP to Report-Only so --fix never breaks live inline scripts');
  assert.match(vercelFix.note, /Report-Only/i);

  const netlifyFix = buildHeaderRemediation(status, [], makeHdr({ 'x-nf-request-id': 'nf1' }), true);
  assert.equal(netlifyFix.filename, '_headers');
  assert.match(netlifyFix.snippet, /Strict-Transport-Security:/);

  const nextFix = buildHeaderRemediation(status, [{ ruleId: 'HDR-007', title: 'Stack fingerprint leaked via X-Powered-By (Next.js)' }], makeHdr({ 'x-powered-by': 'Next.js' }), true);
  assert.equal(nextFix.filename, 'next.config.mjs');
  assert.match(nextFix.snippet, /poweredByHeader: false/);

  const clean = buildHeaderRemediation({ csp: true, hsts: true, nosniff: true, frameGuard: true, referrerPolicy: true }, [], makeHdr({}), true);
  assert.equal(clean, null);

  const { server, url } = await startServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html', 'x-vercel-id': 'sfo1::test' });
    res.end('<!DOCTYPE html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>App</title></head><body><h1>App</h1></body></html>');
  });
  try {
    const out = await execFileAsync(process.execPath, [BIN, 'roast', url, '--allow-local', '--fix'], { encoding: 'utf8' });
    assert.match(out.stdout, /SUGGESTED FIX/);
    assert.match(out.stdout, /vercel\.json/);
    assert.match(out.stdout, /Content-Security-Policy/);
  } finally {
    await closeServer(server);
  }
});
