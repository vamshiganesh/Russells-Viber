// Zero-dependency live URL security, header, bundle, and craft auditor.
// Uses only Node.js built-ins (fetch, dns/promises, net). Strictly read-only — no fuzzing or destructive probes.

import dns from 'node:dns/promises';
import net from 'node:net';
import { scanCodeText, gradeForScore, verdictForScore } from './scanner.mjs';
import {
  extractLiveSecretFindings,
  extractSupabaseConfigs,
  probeSupabaseAnonExposure,
  auditHeaders,
  auditHtmlEssentials,
  probeExposedPaths,
} from './http-probes.mjs';
import { buildHeaderRemediation } from './http-fixes.mjs';

const DEFAULT_TIMEOUT_MS = 8000;
const MAX_BODY_BYTES = 1_500_000; // 1.5 MB cap per response
const MAX_ASSETS = 12;
const MAX_REDIRECT_HOPS = 5;

export function isPrivateIp(ip) {
  if (!ip) return true;
  const cleaned = String(ip).split('%')[0].trim(); // Strip IPv6 zone IDs like fe80::1%eth0
  if (net.isIPv4(cleaned)) {
    const [a, b] = cleaned.split('.').map(Number);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    return false;
  }
  if (net.isIPv6(cleaned)) {
    const lower = cleaned.toLowerCase();
    if (lower === '::1' || lower === '::') return true;
    if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) return true;
    if (lower.startsWith('::ffff:')) {
      const tail = lower.slice(7);
      if (net.isIPv4(tail)) return isPrivateIp(tail);
      // Handle hex-mapped IPv4-in-IPv6 like ::ffff:7f00:1
      const hexParts = tail.split(':');
      if (hexParts.length === 2 && hexParts.every((p) => /^[0-9a-f]{1,4}$/.test(p))) {
        const hi = parseInt(hexParts[0], 16);
        const lo = parseInt(hexParts[1], 16);
        return isPrivateIp(`${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`);
      }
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
  return { text: Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8'), bytes, truncated };
}

export function formatKb(bytes) {
  if (bytes < 1024) return bytes === 0 ? '0 KB' : '<1 KB';
  if (bytes < 10_240) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export function looksMinifiedOrVendor(content, assetPath = '') {
  if (/(?:vendor|framework|polyfill|runtime-main|chunks\/)/i.test(assetPath)) return true;
  const lines = String(content).split(/\r?\n/);
  const avgLen = content.length / Math.max(1, lines.length);
  return avgLen > 500 && content.length > 1000;
}

export async function safeFetch(url, { timeoutMs = DEFAULT_TIMEOUT_MS, maxBytes = MAX_BODY_BYTES, followRedirects = true, allowLocal = false, extraHeaders = {} } = {}) {
  let currentUrl = String(url);
  const start = Date.now();
  const maxHops = followRedirects ? MAX_REDIRECT_HOPS : 0;

  for (let hop = 0; hop <= maxHops; hop += 1) {
    // Validate EVERY hop (root, redirect target, asset, probe) BEFORE sending the outbound request.
    const check = await validateTargetUrl(currentUrl, { allowLocal });
    if (!check.ok) {
      throw new Error(hop === 0 ? check.error : `Redirect blocked: ${check.error}`);
    }

    const res = await fetch(check.url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        'user-agent': 'Russells-Viber-Roast/1.1 (+https://github.com/vamshiganesh/Russells-Viber)',
        accept: 'text/html,application/javascript,text/css,application/json;q=0.9,*/*;q=0.5',
        ...extraHeaders,
      },
    });

    const isRedirect = res.status >= 300 && res.status < 400;
    const location = res.headers.get('location');
    if (followRedirects && isRedirect && location) {
      await res.body?.cancel().catch(() => {
        // Cancel redirect body cleanly before next hop.
      });
      if (hop === maxHops) throw new Error(`Exceeded maximum redirects (${MAX_REDIRECT_HOPS}).`);
      currentUrl = new URL(location, check.url).href;
      continue;
    }

    const ttfbMs = Date.now() - start;
    const body = await readBoundedText(res, maxBytes);
    return { res, finalUrl: check.url.href, ttfbMs, ...body };
  }

  throw new Error(`Exceeded maximum redirects (${MAX_REDIRECT_HOPS}).`);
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
  if (!check.ok) return { ok: false, error: check.error };

  let rootFetch;
  try {
    rootFetch = await safeFetch(check.url, { timeoutMs, allowLocal });
  } catch (err) {
    return { ok: false, error: `Failed to fetch ${rawUrl}: ${err.message}` };
  }

  const finalUrl = new URL(rootFetch.finalUrl || rootFetch.res.url || check.url.href);
  const isHttps = finalUrl.protocol === 'https:';
  const html = rootFetch.text;
  let totalBytes = rootFetch.bytes;

  const { findings: headerFindings, headerStatus } = auditHeaders(rootFetch.res.headers, isHttps);
  const htmlStaticFindings = scanCodeText(html, 'index.html', { ignoreRules, securityOnly });
  const liveHtmlSecrets = extractLiveSecretFindings(html, 'index.html');
  const uxFindings = securityOnly ? [] : auditHtmlEssentials(html);
  const supabaseConfigs = [...extractSupabaseConfigs(html)];

  const assets = extractAssetUrls(html, finalUrl, allOrigins);
  const fetchedAssets = [];
  const assetFindings = [];

  const probePromise = probes ? probeExposedPaths(finalUrl, safeFetch, { allowLocal }) : Promise.resolve({ findings: [], checked: [] });
  const CONCURRENCY = 4;
  for (let i = 0; i < assets.length; i += CONCURRENCY) {
    const batch = assets.slice(i, i + CONCURRENCY);
    const settled = await Promise.allSettled(
      batch.map(async (asset) => ({ asset, aFetch: await safeFetch(asset.url, { timeoutMs: 5000, allowLocal }) })),
    );

    for (let j = 0; j < settled.length; j += 1) {
      const s = settled[j];
      const asset = batch[j];
      if (s.status !== 'fulfilled') {
        fetchedAssets.push({ path: asset.url.pathname, kind: asset.kind, status: 'err', bytes: 0, error: s.reason?.message });
        continue;
      }
      const { aFetch } = s.value;
      totalBytes += aFetch.bytes;
      const label = asset.url.pathname || asset.url.href;
      fetchedAssets.push({ path: label, kind: asset.kind, status: aFetch.res.status, bytes: aFetch.bytes });

      if (aFetch.res.status === 200) {
        if (asset.kind === 'js') {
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
          supabaseConfigs.push(...extractSupabaseConfigs(aFetch.text));
        }

        assetFindings.push(...extractLiveSecretFindings(aFetch.text, label));
        const isMinifiedJs = asset.kind === 'js' && looksMinifiedOrVendor(aFetch.text, label);
        // Compiled framework chunks (React/Next/Turbopack) contain internal DOM/eval/query strings; keep secret/JWT scans active on all bytes.
        const assetIgnore = isMinifiedJs
          ? [...new Set([...ignoreRules, 'HYG-001', 'HYG-002', 'GOBLIN-001', 'GOBLIN-002', 'GOBLIN-004', 'GOBLIN-006', 'AMNESIA-002', 'CHAINSAW-001', 'POLY-001'])]
          : ignoreRules;
        const ext = asset.kind === 'css' ? '.css' : '.js';
        assetFindings.push(...scanCodeText(aFetch.text, label.endsWith(ext) ? label : `${label}${ext}`, { ignoreRules: assetIgnore, securityOnly }));
      }
    }
  }

  // Deduplicate discovered Supabase project configs & run read-only OpenAPI exposure check
  const uniqueSupabase = [...new Map(supabaseConfigs.map((cfg) => [cfg.url, cfg])).values()].slice(0, 2);
  const [probeResult, supabaseResult] = await Promise.all([
    probePromise,
    probes && uniqueSupabase.length > 0
      ? probeSupabaseAnonExposure(uniqueSupabase, safeFetch, { allowLocal })
      : Promise.resolve({ findings: [], checked: [] }),
  ]);

  const totalKb = Math.round(totalBytes / 1024);
  const sizeLabel = formatKb(totalBytes);
  const perfFindings = !securityOnly && totalBytes > 1_200_000
    ? [{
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
      }]
    : [];

  const rawFindings = [
    ...probeResult.findings,
    ...supabaseResult.findings,
    ...headerFindings,
    ...liveHtmlSecrets,
    ...htmlStaticFindings,
    ...assetFindings,
    ...uxFindings,
    ...perfFindings,
  ].filter((f) => !(securityOnly && f.tier !== 'security'));

  // Collapse repeated EXP-004 source-map hits across framework chunks into one clean finding.
  const sourceMapHits = rawFindings.filter((f) => f.ruleId === 'EXP-004');
  const allFindings = sourceMapHits.length > 1
    ? [
        ...rawFindings.filter((f) => f.ruleId !== 'EXP-004'),
        {
          ...sourceMapHits[0],
          title: `Production JS references source maps (${sourceMapHits.length} chunk(s))`,
          file: `${sourceMapHits.length} JS assets`,
        },
      ]
    : rawFindings;

  const seenCount = new Map();
  let secPenalty = 0;
  let craftPenalty = 0;
  for (const f of allFindings) {
    // Aggregate bundle-wide source-map references so 12 framework chunks count as one signal, not 12× penalty.
    const key = f.ruleId === 'EXP-004' ? 'EXP-004::(bundle)' : `${f.ruleId}::${f.file}`;
    const n = (seenCount.get(key) || 0) + 1;
    seenCount.set(key, n);
    if (f.ruleId === 'EXP-004' && n > 1) continue;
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
    sizeLabel,
    assetsFetched: fetchedAssets.length,
    assets: fetchedAssets,
    headerStatus,
    probesChecked: [...probeResult.checked, ...supabaseResult.checked],
    remediation: buildHeaderRemediation(headerStatus, headerFindings, rootFetch.res.headers, isHttps),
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
