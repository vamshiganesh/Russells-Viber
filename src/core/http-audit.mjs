// Zero-dependency live URL security, header, bundle, and craft auditor.
// Uses only Node.js built-ins (fetch, dns/promises, net). Strictly read-only — no fuzzing or destructive probes.

import dns from 'node:dns/promises';
import net from 'node:net';
import { scanCodeText, gradeForScore, verdictForScore } from './scanner.mjs';
import { maskSecret } from './ui.mjs';

const DEFAULT_TIMEOUT_MS = 8000;
const MAX_BODY_BYTES = 1_500_000; // 1.5 MB cap per response
const MAX_ASSETS = 12;

export function isPrivateIp(ip) {
  if (!ip) return true;
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === '::1' || lower === '::') return true;
    if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80:')) return true;
    if (lower.startsWith('::ffff:')) {
      return isPrivateIp(lower.slice(7));
    }
    return false;
  }
  return false;
}

export async function validateTargetUrl(rawUrl, { allowLocal = false } = {}) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, error: `Invalid URL: "${rawUrl}". Include http:// or https://.` };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: `Unsupported protocol "${parsed.protocol}". Only http: and https: are allowed.` };
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!allowLocal) {
    if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) {
      return { ok: false, error: `Blocked local host "${host}". Pass --allow-local to audit localhost or dev servers.` };
    }
    if (net.isIP(host) && isPrivateIp(host)) {
      return { ok: false, error: `Blocked private/internal IP "${host}". Pass --allow-local if intentional.` };
    }
    if (!net.isIP(host)) {
      try {
        const records = await dns.lookup(host, { all: true });
        if (records.some((r) => isPrivateIp(r.address))) {
          return { ok: false, error: `Host "${host}" resolved to a private/internal IP. Blocked for SSRF safety (pass --allow-local to override).` };
        }
      } catch (err) {
        return { ok: false, error: `DNS lookup failed for "${host}": ${err.message}` };
      }
    }
  }

  return { ok: true, url: parsed };
}

async function readBoundedText(response, maxBytes = MAX_BODY_BYTES) {
  if (!response.body) return { text: '', bytes: 0, truncated: false };
  const reader = response.body.getReader();
  const chunks = [];
  let bytes = 0;
  let truncated = false;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        const remaining = maxBytes - (bytes - value.byteLength);
        if (remaining > 0) chunks.push(value.subarray(0, remaining));
        truncated = true;
        await reader.cancel().catch(() => {
          // Stream already closing or aborted cleanly.
        });
        break;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const merged = Buffer.concat(chunks.map((c) => Buffer.from(c)));
  return { text: merged.toString('utf8'), bytes, truncated };
}

async function safeFetch(url, { timeoutMs = DEFAULT_TIMEOUT_MS, maxBytes = MAX_BODY_BYTES, redirect = 'follow', allowLocal = false } = {}) {
  const start = Date.now();
  const res = await fetch(url, {
    redirect,
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'user-agent': 'Russells-Viber-Roast/1.1 (+https://github.com/vamshiganesh/Russells-Viber)',
      accept: 'text/html,application/javascript,text/css,application/json;q=0.9,*/*;q=0.5',
    },
  });
  const ttfbMs = Date.now() - start;
  if (redirect === 'follow' && res.url && res.url !== String(url)) {
    const check = await validateTargetUrl(res.url, { allowLocal });
    if (!check.ok) {
      await res.body?.cancel().catch(() => {
        // Cancel disallowed redirect body without throwing.
      });
      throw new Error(`Redirect blocked: ${check.error}`);
    }
  }
  const body = await readBoundedText(res, maxBytes);
  return { res, ttfbMs, ...body };
}

function extractJwtRoleFindings(content, sourceLabel) {
  const findings = [];
  const jwtRx = /\beyJ[A-Za-z0-9_-]{8,}\.([A-Za-z0-9_-]{8,})\.[A-Za-z0-9_-]{8,}\b/g;
  let m;
  while ((m = jwtRx.exec(content)) !== null) {
    try {
      const padded = m[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
      const role = String(payload?.role || '').toLowerCase();
      if (role === 'service_role' || role === 'admin' || payload?.admin === true) {
        findings.push({
          ruleId: 'LIVE-001',
          tier: 'security',
          category: 'secrets',
          severity: 'critical',
          penalty: 25,
          title: `[Pants-On-Before-Prod] Privileged JWT (${role || 'admin'}) exposed in client bundle`,
          hint: 'Never ship service_role or admin JWTs to the browser. Move privileged calls to a server route and rotate the key.',
          file: sourceLabel,
          line: 1,
          excerpt: `Matched ${maskSecret(m[0])}`,
        });
      }
    } catch {
      // Not a valid JSON JWT payload — skip cleanly.
    }
  }
  return findings;
}

function extractLiveSecretFindings(content, sourceLabel) {
  const findings = extractJwtRoleFindings(content, sourceLabel);
  const liveKeyRx = new RegExp('\\b(?:sk' + '_live_|rk' + '_live_)[A-Za-z0-9]{16,}\\b', 'g');
  let m;
  while ((m = liveKeyRx.exec(content)) !== null) {
    findings.push({
      ruleId: 'LIVE-002',
      tier: 'security',
      category: 'secrets',
      severity: 'critical',
      penalty: 25,
      title: '[Pants-On-Before-Prod] Live payment secret key exposed in served bundle',
      hint: 'Revoke this live key immediately in your provider dashboard and move it server-side.',
      file: sourceLabel,
      line: 1,
      excerpt: `Matched ${maskSecret(m[0])}`,
    });
  }
  return findings;
}

function auditHeaders(headers, isHttps) {
  const findings = [];
  const get = (k) => headers.get(k) || '';
  const csp = get('content-security-policy');
  const hsts = get('strict-transport-security');
  const nosniff = get('x-content-type-options');
  const xfo = get('x-frame-options');
  const refPol = get('referrer-policy');
  const acao = get('access-control-allow-origin');
  const acac = get('access-control-allow-credentials');
  const poweredBy = get('x-powered-by');
  const server = get('server');

  const status = {
    csp: Boolean(csp),
    hsts: isHttps ? Boolean(hsts) : null,
    nosniff: nosniff.toLowerCase().includes('nosniff'),
    frameGuard: Boolean(xfo) || /frame-ancestors\b/i.test(csp),
    referrerPolicy: Boolean(refPol),
  };

  if (acao.trim() === '*' && acac.toLowerCase().trim() === 'true') {
    findings.push({
      ruleId: 'HDR-005',
      tier: 'security',
      category: 'secrets',
      severity: 'critical',
      penalty: 18,
      title: 'CORS allows wildcard origin (*) with credentials',
      hint: 'Echo only explicitly allowlisted origins when Access-Control-Allow-Credentials is true.',
      file: '(headers)',
      line: 1,
      excerpt: 'ACAO: * + ACAC: true',
    });
  }
  if (!status.csp) {
    findings.push({
      ruleId: 'HDR-001',
      tier: 'security',
      category: 'hygiene',
      severity: 'medium',
      penalty: 6,
      title: 'Missing Content-Security-Policy header',
      hint: 'Set a strict CSP restricting script-src and object-src to reduce XSS blast radius.',
      file: '(headers)',
      line: 1,
      excerpt: 'No content-security-policy header',
    });
  }
  if (isHttps && !status.hsts) {
    findings.push({
      ruleId: 'HDR-002',
      tier: 'security',
      category: 'hygiene',
      severity: 'medium',
      penalty: 5,
      title: 'Missing Strict-Transport-Security (HSTS) header',
      hint: 'Add Strict-Transport-Security: max-age=31536000; includeSubDomains.',
      file: '(headers)',
      line: 1,
      excerpt: 'No strict-transport-security header on HTTPS origin',
    });
  }
  if (!status.nosniff) {
    findings.push({
      ruleId: 'HDR-003',
      tier: 'security',
      category: 'hygiene',
      severity: 'low',
      penalty: 3,
      title: 'Missing X-Content-Type-Options: nosniff header',
      hint: 'Set X-Content-Type-Options: nosniff to prevent MIME-confusion script execution.',
      file: '(headers)',
      line: 1,
      excerpt: nosniff || 'Header missing',
    });
  }
  if (!status.frameGuard) {
    findings.push({
      ruleId: 'HDR-004',
      tier: 'security',
      category: 'hygiene',
      severity: 'low',
      penalty: 3,
      title: 'Missing clickjacking guard (X-Frame-Options / frame-ancestors)',
      hint: 'Add X-Frame-Options: DENY or CSP frame-ancestors \'none\'.',
      file: '(headers)',
      line: 1,
      excerpt: 'No frame restriction header',
    });
  }
  if (!status.referrerPolicy) {
    findings.push({
      ruleId: 'HDR-006',
      tier: 'security',
      category: 'hygiene',
      severity: 'low',
      penalty: 2,
      title: 'Missing Referrer-Policy header',
      hint: 'Set Referrer-Policy: strict-origin-when-cross-origin.',
      file: '(headers)',
      line: 1,
      excerpt: 'Header missing',
    });
  }
  if (poweredBy) {
    findings.push({
      ruleId: 'HDR-007',
      tier: 'craft',
      category: 'hygiene',
      severity: 'low',
      penalty: 2,
      title: `Stack fingerprint leaked via X-Powered-By (${poweredBy})`,
      hint: 'Disable X-Powered-By in production framework config.',
      file: '(headers)',
      line: 1,
      excerpt: `X-Powered-By: ${poweredBy}`,
    });
  } else if (/\/\d+\.\d+/.test(server)) {
    findings.push({
      ruleId: 'HDR-007',
      tier: 'craft',
      category: 'hygiene',
      severity: 'low',
      penalty: 1,
      title: `Server version exposed (${server})`,
      hint: 'Strip exact version numbers from the Server response header.',
      file: '(headers)',
      line: 1,
      excerpt: `Server: ${server}`,
    });
  }

  // Cookie hygiene (supports Node 20+ getSetCookie())
  const cookies = typeof headers.getSetCookie === 'function'
    ? headers.getSetCookie()
    : (headers.get('set-cookie') ? [headers.get('set-cookie')] : []);

  for (const raw of cookies) {
    const name = raw.split('=')[0]?.trim() || 'cookie';
    const lower = raw.toLowerCase();
    const missing = [];
    if (!lower.includes('httponly')) missing.push('HttpOnly');
    if (isHttps && !lower.includes('secure')) missing.push('Secure');
    if (!lower.includes('samesite=')) missing.push('SameSite');
    if (missing.length > 0) {
      findings.push({
        ruleId: 'COOKIE-001',
        tier: 'security',
        category: 'hygiene',
        severity: 'medium',
        penalty: 5,
        title: `Cookie "${name}" missing flags: ${missing.join(', ')}`,
        hint: 'Add HttpOnly, Secure (HTTPS), and SameSite=Lax/Strict to session cookies.',
        file: '(headers)',
        line: 1,
        excerpt: `Set-Cookie: ${name}=... (missing ${missing.join(', ')})`,
      });
    }
  }

  return { findings, headerStatus: status };
}

function auditHtmlEssentials(html) {
  const findings = [];
  const check = (cond, id, severity, penalty, title, hint) => {
    if (!cond) {
      findings.push({ ruleId: id, tier: 'craft', category: 'copy', severity, penalty, title, hint, file: 'index.html', line: 1, excerpt: title });
    }
  };

  check(/<html\b[^>]*\blang=["'][^"']+["']/i.test(html), 'LIVE-UX-001', 'low', 2, 'Missing lang attribute on <html>', 'Add lang="en" (or primary locale) for screen readers and translation.');
  check(/<meta\b[^>]*name=["']viewport["']/i.test(html), 'LIVE-UX-002', 'medium', 5, 'Missing mobile viewport meta tag', 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0">.');
  check(/<title\b[^>]*>[^<]+<\/title>/i.test(html), 'LIVE-UX-003', 'low', 3, 'Missing non-empty <title>', 'Add a clear, product-specific page title.');
  check(/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(html), 'LIVE-UX-004', 'low', 2, 'Missing meta description', 'Add a concise 1-sentence description for search and link previews.');
  check(/property=["']og:(?:title|image)["']/i.test(html), 'LIVE-UX-005', 'low', 2, 'Missing OpenGraph preview tags (og:title / og:image)', 'Add og:title and og:image so links render richly when shared.');
  check(/<h1\b/i.test(html), 'LIVE-UX-006', 'low', 2, 'Missing <h1> primary heading', 'Give each page one clear semantic <h1>.');

  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const noAlt = imgs.filter((tag) => !/\balt\s*=/i.test(tag)).length;
  if (noAlt > 0) {
    findings.push({
      ruleId: 'LIVE-UX-007',
      tier: 'craft',
      category: 'copy',
      severity: 'low',
      penalty: 3,
      title: `${noAlt} <img> element(s) missing alt text`,
      hint: 'Provide descriptive alt text (or alt="" for purely decorative images).',
      file: 'index.html',
      line: 1,
      excerpt: `${noAlt} image(s) without alt attribute`,
    });
  }

  return findings;
}

function extractAssetUrls(html, baseUrl, allOrigins = false) {
  const assets = [];
  const seen = new Set();
  const push = (raw, kind) => {
    if (!raw || raw.startsWith('data:') || raw.startsWith('javascript:')) return;
    try {
      const resolved = new URL(raw, baseUrl);
      if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return;
      if (!allOrigins && resolved.origin !== baseUrl.origin) return;
      if (seen.has(resolved.href)) return;
      seen.add(resolved.href);
      assets.push({ url: resolved, kind });
    } catch {
      // Ignore malformed attribute values cleanly.
    }
  };

  for (const m of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) push(m[1], 'js');
  for (const m of html.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*\bhref=["']([^"']+)["']/gi)) push(m[1], 'css');
  for (const m of html.matchAll(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*rel=["']stylesheet["']/gi)) push(m[1], 'css');
  return assets.slice(0, MAX_ASSETS);
}

async function probeExposedPaths(baseUrl, { allowLocal = false } = {}) {
  const probes = [
    {
      path: '/.env',
      ruleId: 'EXP-001',
      title: 'Publicly readable /.env file',
      hint: 'Block dotfile access at the web server / CDN immediately and rotate every exposed secret.',
      verify: (text) => !/<!doctype|<html/i.test(text) && /^[A-Z][A-Z0-9_]{2,}\s*=/m.test(text),
    },
    {
      path: '/.git/HEAD',
      ruleId: 'EXP-002',
      title: 'Publicly readable /.git repository metadata',
      hint: 'Deny access to /.git in server config immediately; source code can be reconstructed.',
      verify: (text) => /^ref:\s+refs\//m.test(text.trim()) || /^[0-9a-f]{40,64}$/i.test(text.trim()),
    },
    {
      path: '/package.json',
      ruleId: 'EXP-003',
      title: 'Publicly readable /package.json manifest',
      hint: 'Restrict web root to your build output directory (dist/public) instead of the project root.',
      verify: (text) => {
        if (/<!doctype|<html/i.test(text)) return false;
        try {
          const j = JSON.parse(text);
          return Boolean(j && typeof j === 'object' && (j.dependencies || j.devDependencies || j.scripts));
        } catch {
          return false;
        }
      },
    },
  ];

  const findings = [];
  const checked = [];
  for (const probe of probes) {
    const url = new URL(probe.path, baseUrl.origin);
    try {
      const { res, text } = await safeFetch(url, { timeoutMs: 4000, maxBytes: 16_384, redirect: 'manual', allowLocal });
      const exposed = res.status === 200 && probe.verify(text);
      checked.push({ path: probe.path, status: res.status, exposed });
      if (exposed) {
        findings.push({
          ruleId: probe.ruleId,
          tier: 'security',
          category: 'secrets',
          severity: 'critical',
          penalty: 25,
          title: probe.title,
          hint: probe.hint,
          file: probe.path,
          line: 1,
          excerpt: `HTTP 200 matched ${probe.path} signature`,
        });
      }
    } catch {
      checked.push({ path: probe.path, status: 'err', exposed: false });
    }
  }
  return { findings, checked };
}

export async function roastUrl(rawUrl, opts = {}) {
  const {
    allowLocal = false,
    allOrigins = false,
    probes = true,
    securityOnly = false,
    ignoreRules = [],
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = opts;

  const check = await validateTargetUrl(rawUrl, { allowLocal });
  if (!check.ok) {
    return { ok: false, error: check.error };
  }

  let rootFetch;
  try {
    rootFetch = await safeFetch(check.url, { timeoutMs, allowLocal });
  } catch (err) {
    return { ok: false, error: `Failed to fetch ${rawUrl}: ${err.message}` };
  }

  const finalUrl = new URL(rootFetch.res.url || check.url.href);
  const isHttps = finalUrl.protocol === 'https:';
  const html = rootFetch.text;
  let totalBytes = rootFetch.bytes;

  const { findings: headerFindings, headerStatus } = auditHeaders(rootFetch.res.headers, isHttps);
  const htmlStaticFindings = scanCodeText(html, 'index.html', { ignoreRules, securityOnly });
  const liveHtmlSecrets = extractLiveSecretFindings(html, 'index.html');
  const uxFindings = securityOnly ? [] : auditHtmlEssentials(html);

  const assets = extractAssetUrls(html, finalUrl, allOrigins);
  const fetchedAssets = [];
  const assetFindings = [];

  for (const asset of assets) {
    try {
      const aFetch = await safeFetch(asset.url, { timeoutMs: 5000, allowLocal });
      totalBytes += aFetch.bytes;
      const label = asset.url.pathname || asset.url.href;
      fetchedAssets.push({ path: label, kind: asset.kind, status: aFetch.res.status, bytes: aFetch.bytes });

      if (aFetch.res.status === 200) {
        if (asset.kind === 'js' && /\/\/[#@]\s*sourceMappingURL\s*=\s*(\S+\.map)/i.test(aFetch.text)) {
          const mapMatch = aFetch.text.match(/\/\/[#@]\s*sourceMappingURL\s*=\s*(\S+\.map)/i);
          if (mapMatch) {
            assetFindings.push({
              ruleId: 'EXP-004',
              tier: 'craft',
              category: 'hygiene',
              severity: 'low',
              penalty: 3,
              title: 'Production JS references a source map (.js.map)',
              hint: 'Confirm source maps are not publicly served unless intentional for debugging.',
              file: label,
              line: 1,
              excerpt: mapMatch[0].slice(0, 80),
            });
          }
        }

        const ext = asset.kind === 'css' ? '.css' : '.js';
        const pseudo = label.endsWith(ext) ? label : `${label}${ext}`;
        assetFindings.push(...extractLiveSecretFindings(aFetch.text, label));
        assetFindings.push(...scanCodeText(aFetch.text, pseudo, { ignoreRules, securityOnly }));
      }
    } catch (err) {
      fetchedAssets.push({ path: asset.url.pathname, kind: asset.kind, status: 'err', bytes: 0, error: err.message });
    }
  }

  let probeResult = { findings: [], checked: [] };
  if (probes) {
    probeResult = await probeExposedPaths(finalUrl, { allowLocal });
  }

  const totalKb = Math.round(totalBytes / 1024);
  const perfFindings = [];
  if (!securityOnly && totalBytes > 1_200_000) {
    perfFindings.push({
      ruleId: 'PERF-001',
      tier: 'craft',
      category: 'hygiene',
      severity: 'medium',
      penalty: 6,
      title: `Heavy initial payload (${totalKb} KB across HTML + ${fetchedAssets.length} assets)`,
      hint: 'Code-split, minify, or lazy-load large JS bundles to keep initial load crisp.',
      file: '(bundle)',
      line: 1,
      excerpt: `${totalKb} KB transferred on first load`,
    });
  }

  const allFindings = [
    ...probeResult.findings,
    ...headerFindings,
    ...liveHtmlSecrets,
    ...htmlStaticFindings,
    ...assetFindings,
    ...uxFindings,
    ...perfFindings,
  ].filter((f) => !(securityOnly && f.tier !== 'security'));

  // Score security & craft separately (deduplicating repeated identical rule+file hits)
  const seenCount = new Map();
  let secPenalty = 0;
  let craftPenalty = 0;
  for (const f of allFindings) {
    const key = `${f.ruleId}::${f.file}`;
    const n = (seenCount.get(key) || 0) + 1;
    seenCount.set(key, n);
    const weight = n === 1 ? 1 : n === 2 ? 0.4 : 0.15;
    if (f.tier === 'security') secPenalty += f.penalty * weight;
    else craftPenalty += f.penalty * weight;
  }

  const criticalSecrets = allFindings.filter((f) => f.category === 'secrets' && f.severity === 'critical').length;
  let securityScore = Math.max(0, Math.round(100 - Math.min(100, secPenalty * 1.4)));
  if (criticalSecrets > 0) securityScore = Math.min(securityScore, 45);
  const craftScore = Math.max(0, Math.round(100 - Math.min(100, craftPenalty * 1.8)));
  const score = securityOnly ? securityScore : Math.round(securityScore * 0.65 + craftScore * 0.35);

  return {
    ok: true,
    url: finalUrl.href,
    status: rootFetch.res.status,
    isHttps,
    ttfbMs: rootFetch.ttfbMs,
    totalBytes,
    totalKb,
    assetsFetched: fetchedAssets.length,
    assets: fetchedAssets,
    headerStatus,
    probesChecked: probeResult.checked,
    securityOnly,
    score,
    securityScore,
    craftScore,
    grade: gradeForScore(score),
    verdict: verdictForScore(score, { securityOnly }),
    criticalCount: allFindings.filter((f) => f.severity === 'critical').length,
    highCount: allFindings.filter((f) => f.severity === 'high').length,
    securityCount: allFindings.filter((f) => f.tier === 'security').length,
    craftCount: allFindings.filter((f) => f.tier !== 'security').length,
    findings: allFindings,
    timestamp: new Date().toISOString(),
  };
}
