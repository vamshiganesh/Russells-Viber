// Read-only HTTP probes and header/HTML checks for `rv roast`.
// Every network probe executes through the caller's SSRF-guarded `safeFetch`.

import { maskSecret } from './ui.mjs';

const JWT_RX = /\beyJ[A-Za-z0-9_-]{8,}\.([A-Za-z0-9_-]{8,})\.[A-Za-z0-9_-]{8,}\b/g;

function decodeJwtPayload(encodedPayload) {
  try {
    const padded = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
  } catch {
    return null;
  }
}

export function extractJwtRoleFindings(content, sourceLabel) {
  const findings = [];
  let m;
  JWT_RX.lastIndex = 0;
  while ((m = JWT_RX.exec(content)) !== null) {
    const payload = decodeJwtPayload(m[1]);
    if (!payload) continue;
    const role = String(payload.role || '').toLowerCase();
    if (role === 'service_role' || role === 'admin' || payload.admin === true) {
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
  }
  return findings;
}

export function extractLiveSecretFindings(content, sourceLabel) {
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

export function extractSupabaseConfigs(content) {
  const urls = [...new Set((String(content).match(/https:\/\/[a-z0-9]{6,32}\.supabase\.co\b/gi) || []).map((u) => u.toLowerCase()))];
  if (urls.length === 0) return [];

  const anonKeys = [];
  let m;
  JWT_RX.lastIndex = 0;
  while ((m = JWT_RX.exec(String(content))) !== null) {
    const payload = decodeJwtPayload(m[1]);
    if (!payload) continue;
    const role = String(payload.role || '').toLowerCase();
    const iss = String(payload.iss || '').toLowerCase();
    if (role === 'anon' && (!iss || iss.includes('supabase'))) {
      if (!anonKeys.includes(m[0])) anonKeys.push(m[0]);
    }
  }
  if (anonKeys.length === 0) return [];

  // Pair each discovered Supabase project URL with the first matching anon JWT (max 2 projects).
  const pairs = [];
  for (const url of urls.slice(0, 2)) {
    const ref = url.replace(/^https:\/\//, '').split('.')[0];
    const matchedKey = anonKeys.find((k) => {
      const payload = decodeJwtPayload(k.split('.')[1] || '');
      return payload?.ref && String(payload.ref).toLowerCase() === ref;
    }) || anonKeys[0];
    pairs.push({ url, anonKey: matchedKey });
  }
  return pairs;
}

export async function probeSupabaseAnonExposure(configs, safeFetchFn, { allowLocal = false } = {}) {
  const findings = [];
  const checked = [];
  const list = (configs || []).slice(0, 2);
  if (list.length === 0) return { findings, checked };

  const settled = await Promise.allSettled(
    list.map(async (cfg) => {
      const endpoint = new URL('/rest/v1/', cfg.url).href;
      const { res, text } = await safeFetchFn(endpoint, {
        timeoutMs: 4000,
        maxBytes: 65_536,
        followRedirects: false,
        allowLocal,
        extraHeaders: {
          apikey: cfg.anonKey,
          authorization: `Bearer ${cfg.anonKey}`,
          accept: 'application/openapi+json, application/json',
        },
      });
      if (res.status !== 200) return { cfg, status: res.status, tables: [] };
      const ct = String(res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('json')) return { cfg, status: res.status, tables: [] };
      let schema;
      try {
        schema = JSON.parse(text);
      } catch {
        return { cfg, status: res.status, tables: [] };
      }
      const isOpenApi = Boolean(schema && typeof schema === 'object' && schema.paths && typeof schema.paths === 'object');
      if (!isOpenApi) return { cfg, status: res.status, tables: [] };
      const tables = Object.keys(schema.paths).filter((p) => p.length > 1 && !p.startsWith('/rpc/'));
      return { cfg, status: res.status, tables };
    }),
  );

  for (let i = 0; i < list.length; i += 1) {
    const r = settled[i];
    const cfg = list[i];
    const host = (() => {
      try {
        return new URL(cfg.url).host;
      } catch {
        return cfg.url;
      }
    })();
    if (r.status !== 'fulfilled') {
      checked.push({ path: `${host}/rest/v1/`, status: 'err', exposed: false });
      continue;
    }
    const { status, tables } = r.value;
    const exposed = tables.length > 0;
    checked.push({ path: `${host}/rest/v1/`, status, exposed, tableCount: tables.length });
    if (exposed) {
      const sample = tables.slice(0, 5).join(', ');
      const suffix = tables.length > 5 ? `, +${tables.length - 5} more` : '';
      findings.push({
        ruleId: 'LIVE-003',
        tier: 'security',
        category: 'secrets',
        severity: 'high',
        penalty: 12,
        title: `[Bouncer-With-Amnesia] Supabase anon key exposes ${tables.length} PostgREST path(s)`,
        hint: 'Verify RLS policies on every exposed table (`ALTER TABLE <table> ENABLE ROW LEVEL SECURITY;`) and restrict public OpenAPI exposure if unintended.',
        file: host,
        line: 1,
        excerpt: `OpenAPI paths (no rows read): ${sample}${suffix} · key ${maskSecret(cfg.anonKey)}`,
      });
    }
  }

  return { findings, checked };
}

export function auditHeaders(headers, isHttps) {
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
      hint: "Add X-Frame-Options: DENY or CSP frame-ancestors 'none'.",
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

  const cookies = typeof headers.getSetCookie === 'function'
    ? headers.getSetCookie()
    : (headers.get('set-cookie') ? [headers.get('set-cookie')] : []);

  const clientReadableRx = /(?:consent|visitor|analytics|theme|locale|lang|csrf|xsrf|prefs?|banner|ab[_-]?test)/i;
  for (const raw of cookies) {
    const name = raw.split('=')[0]?.trim() || 'cookie';
    const lower = raw.toLowerCase();
    const missing = [];
    if (!lower.includes('httponly') && !clientReadableRx.test(name)) missing.push('HttpOnly');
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

export function auditHtmlEssentials(html) {
  const findings = [];
  const check = (cond, id, severity, penalty, title, hint) => {
    if (!cond) {
      findings.push({ ruleId: id, tier: 'craft', category: 'copy', severity, penalty, title, hint, file: 'index.html', line: 1, excerpt: title });
    }
  };

  check(/<html\b[^>]*\blang=["'][^"']+["']/i.test(html), 'LIVE-UX-001', 'low', 2, 'Missing lang attribute on <html>', 'Add lang="en" (or primary locale) for screen readers and translation.');
  check(/<meta\b[^>]*name=["']viewport["']/i.test(html), 'LIVE-UX-002', 'medium', 5, 'Missing mobile viewport meta tag', 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0">.');
  check(/<title\b[^>]*>[^<]+<\/title>/i.test(html), 'LIVE-UX-003', 'low', 3, 'Missing non-empty <title>', 'Add a clear, product-specific page title.');
  const hasMetaDesc = /<meta\b(?=[^>]*\bname=["']description["'])(?=[^>]*\bcontent=["'][^"']+["'])[^>]*>/i.test(html);
  check(hasMetaDesc, 'LIVE-UX-004', 'low', 2, 'Missing meta description', 'Add a concise 1-sentence description for search and link previews.');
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

export async function probeExposedPaths(baseUrl, safeFetchFn, { allowLocal = false } = {}) {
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

  const results = await Promise.allSettled(
    probes.map(async (probe) => {
      const url = new URL(probe.path, baseUrl.origin);
      const { res, text } = await safeFetchFn(url, { timeoutMs: 4000, maxBytes: 16_384, followRedirects: false, allowLocal });
      const exposed = res.status === 200 && probe.verify(text);
      return { probe, status: res.status, exposed };
    }),
  );

  const findings = [];
  const checked = [];
  for (let i = 0; i < probes.length; i += 1) {
    const r = results[i];
    const probe = probes[i];
    if (r.status === 'fulfilled') {
      checked.push({ path: probe.path, status: r.value.status, exposed: r.value.exposed });
      if (r.value.exposed) {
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
    } else {
      checked.push({ path: probe.path, status: 'err', exposed: false });
    }
  }
  return { findings, checked };
}
