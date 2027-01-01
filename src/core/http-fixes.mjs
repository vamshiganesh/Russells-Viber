// Host-aware copy-paste remediation generator for `rv roast --fix`.
// Emits minimal config patches containing only the missing security headers.

export function detectHostPlatform(headers) {
  const get = (k) => String(headers?.get?.(k) || '').toLowerCase();
  const poweredBy = get('x-powered-by');
  const server = get('server');

  if (get('x-vercel-id') || server.includes('vercel')) return 'vercel';
  if (get('x-nf-request-id') || server.includes('netlify')) return 'netlify';
  if (poweredBy.includes('next.js') || get('x-nextjs-cache')) return 'nextjs';
  return 'generic';
}

export function buildHeaderRemediation(headerStatus, findings, headers, isHttps = true) {
  const pairs = [];
  if (!headerStatus.csp) {
    // Emit Report-Only by default so copy-pasting never breaks Next.js/Vite inline scripts, fonts, or API origins.
    pairs.push(['Content-Security-Policy-Report-Only', "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"]);
  }
  if (isHttps && headerStatus.hsts === false) {
    pairs.push(['Strict-Transport-Security', 'max-age=31536000; includeSubDomains']);
  }
  if (!headerStatus.nosniff) {
    pairs.push(['X-Content-Type-Options', 'nosniff']);
  }
  if (!headerStatus.frameGuard) {
    pairs.push(['X-Frame-Options', 'DENY']);
  }
  if (!headerStatus.referrerPolicy) {
    pairs.push(['Referrer-Policy', 'strict-origin-when-cross-origin']);
  }

  const poweredByLeak = findings.some((f) => f.ruleId === 'HDR-007' && /X-Powered-By/i.test(f.title));
  if (pairs.length === 0 && !poweredByLeak) return null;

  const note = !headerStatus.csp
    ? 'CSP is emitted as Report-Only first so inline scripts, fonts, and external APIs do not break on deploy. Add your allowed origins, then rename to Content-Security-Policy.'
    : null;

  const platform = detectHostPlatform(headers);
  if (platform === 'vercel') {
    if (pairs.length === 0) return null;
    const cfg = {
      headers: [
        {
          source: '/(.*)',
          headers: pairs.map(([key, value]) => ({ key, value })),
        },
      ],
    };
    return { platform, filename: 'vercel.json', fixesCount: pairs.length, note, snippet: JSON.stringify(cfg, null, 2) };
  }

  if (platform === 'netlify') {
    if (pairs.length === 0) return null;
    const lines = ['/*', ...pairs.map(([k, v]) => `  ${k}: ${v}`)];
    return { platform, filename: '_headers', fixesCount: pairs.length, note, snippet: lines.join('\n') };
  }

  if (platform === 'nextjs') {
    const hdrEntries = pairs.map(([k, v]) => `          { key: '${k}', value: "${v}" },`).join('\n');
    const lines = [
      '/** @type {import("next").NextConfig} */',
      'const nextConfig = {',
      ...(poweredByLeak ? ['  poweredByHeader: false,'] : []),
      ...(pairs.length > 0
        ? [
            '  async headers() {',
            '    return [{',
            "      source: '/(.*)',",
            '      headers: [',
            hdrEntries,
            '      ],',
            '    }];',
            '  },',
          ]
        : []),
      '};',
      'export default nextConfig;',
    ];
    return { platform, filename: 'next.config.mjs', fixesCount: pairs.length + (poweredByLeak ? 1 : 0), note, snippet: lines.join('\n') };
  }

  const lines = pairs.map(([k, v]) => `${k}: ${v}`);
  if (poweredByLeak) lines.push('# Also disable X-Powered-By in your server/framework config');
  return { platform: 'generic', filename: 'response-headers.txt', fixesCount: pairs.length + (poweredByLeak ? 1 : 0), note, snippet: lines.join('\n') };
}
