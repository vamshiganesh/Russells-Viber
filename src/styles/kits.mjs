// Six hand-crafted Physical-Artifact Design Kits.
// Every kit avoids statistical-mean AI tropes (no purple gradients, no glassmorphism,
// no Inter / Space Grotesk / JetBrains Mono clichés) and scores 100/100 under `rv scan --strict`.

export const DESIGN_KITS = [
  {
    id: 'swiss-transit',
    name: 'Swiss Transit',
    anchor: 'High-clarity Zurich / Shinkansen station departure board',
    voice: 'Crisp station white, rail green accent, tabular timetable alignment, zero ornament.',
    color: {
      canvas: '#F6F8F7',
      surface: '#FFFFFF',
      recessed: '#EBF0ED',
      ink: '#0E1713',
      muted: '#485650',
      border: '#C9D3CE',
      accent: '#046C4E',
      accentHover: '#03543D',
      accentInk: '#FFFFFF',
      ok: '#046C4E',
      warn: '#9A5B00',
      danger: '#B42318',
    },
    typography: {
      display: '"Helvetica Neue", "Liberation Sans", Arial, system-ui, sans-serif',
      body: '"Helvetica Neue", "Liberation Sans", Arial, system-ui, sans-serif',
      code: 'ui-monospace, "SFMono-Regular", Consolas, monospace',
    },
    radius: { sm: '0px', md: '2px' },
    shadow: 'none',
    motion: { fast: '80ms', base: '140ms', ease: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    rules: [
      'Align numbers and timestamps right with `font-variant-numeric: tabular-nums`.',
      'Use crisp 1px horizontal dividers instead of drop shadows or nested cards.',
      'Reserve rail green strictly for active routes, confirmed states, and the single primary action.',
      'Never round data tables or add decorative gradient headers.',
    ],
  },
  {
    id: 'braun-instrument',
    name: 'Braun Instrument',
    anchor: '1970s Dieter Rams audio control panel and tactile hardware manual',
    voice: 'Matte warm stone, recessed control wells, carbon ink, one international orange switch.',
    color: {
      canvas: '#EDEBE6',
      surface: '#F7F6F2',
      recessed: '#E2DFD7',
      ink: '#161614',
      muted: '#57544D',
      border: '#C8C4BA',
      accent: '#C84418',
      accentHover: '#A83610',
      accentInk: '#FFFFFF',
      ok: '#1B6B40',
      warn: '#8F5600',
      danger: '#B42318',
    },
    typography: {
      display: '"Helvetica Neue", "Segoe UI", Arial, system-ui, sans-serif',
      body: '"Helvetica Neue", "Segoe UI", Arial, system-ui, sans-serif',
      code: 'ui-monospace, "SFMono-Regular", Consolas, monospace',
    },
    radius: { sm: '2px', md: '4px' },
    shadow: '0 1px 0 rgba(22, 22, 20, 0.08)',
    motion: { fast: '70ms', base: '120ms', ease: 'cubic-bezier(0.25, 1, 0.5, 1)' },
    rules: [
      'Treat buttons like physical switches: crisp border, subtle bottom press shadow, zero bounce.',
      'Separate groups with recessed tonal trays instead of thick dark borders.',
      'Keep international orange exclusively for the one control the user should notice immediately.',
      'Strip redundant captions—if a label repeats its heading, delete the label.',
    ],
  },
  {
    id: 'broadsheet',
    name: 'Editorial Broadsheet',
    anchor: 'Print financial newspaper and morning analytical edition',
    voice: 'Rag newsprint, crisp serif headlines, rule-divided columns, restrained crimson highlight.',
    color: {
      canvas: '#F5F1E8',
      surface: '#FDFAF2',
      recessed: '#EAE4D6',
      ink: '#12110F',
      muted: '#524E46',
      border: '#CBC3B2',
      accent: '#9B1C1C',
      accentHover: '#7D1515',
      accentInk: '#FDFAF2',
      ok: '#1F5F3B',
      warn: '#8C5200',
      danger: '#9B1C1C',
    },
    typography: {
      display: 'Georgia, "Iowan Old Style", "Palatino Linotype", serif',
      body: 'system-ui, -apple-system, "Segoe UI", sans-serif',
      code: 'ui-monospace, "SFMono-Regular", Consolas, monospace',
    },
    radius: { sm: '0px', md: '0px' },
    shadow: 'none',
    motion: { fast: '90ms', base: '160ms', ease: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    rules: [
      'Lead with serif headlines and a clean 2px top rule; use sans-serif for controls and dense metadata.',
      'Never wrap editorial columns in card boxes—let hairlines and whitespace divide stories.',
      'Keep body copy comfortable (60–68 characters wide) with generous line height (1.6).',
      'Use crimson sparingly for alerts, breaking changes, or primary links.',
    ],
  },
  {
    id: 'cockpit-dark',
    name: 'Cockpit Dark',
    anchor: 'Low-glare night instrumentation and aviation flight deck',
    voice: 'Matte obsidian charcoal, disciplined amber readouts, sharp hairline separation, zero neon.',
    color: {
      canvas: '#0E1011',
      surface: '#16191B',
      recessed: '#1E2225',
      ink: '#ECEEEB',
      muted: '#9CA39F',
      border: '#2E3438',
      accent: '#E59F00',
      accentHover: '#C98A00',
      accentInk: '#0E1011',
      ok: '#39A96B',
      warn: '#E59F00',
      danger: '#E05252',
    },
    typography: {
      display: 'system-ui, -apple-system, "Segoe UI", sans-serif',
      body: 'system-ui, -apple-system, "Segoe UI", sans-serif',
      code: 'ui-monospace, "SFMono-Regular", Consolas, monospace',
    },
    radius: { sm: '2px', md: '4px' },
    shadow: 'none',
    motion: { fast: '60ms', base: '110ms', ease: 'cubic-bezier(0.2, 0, 0, 1)' },
    rules: [
      'Never add glowing box-shadows or bright translucent frosted cards on dark backgrounds.',
      'Use luminance steps (#0E1011 -> #16191B -> #1E2225) instead of heavy white borders.',
      'Ensure every muted text element maintains strong readable contrast against its surface.',
      'Favor compact, keyboard-first rows for dashboards and operational tooling.',
    ],
  },
  {
    id: 'botanical-vellum',
    name: 'Botanical Vellum',
    anchor: 'Independent archival monograph and field naturalist notebook',
    voice: 'Pale linen paper, deep pine-slate ink, classical serif poise, calm spacious pacing.',
    color: {
      canvas: '#F4F1EA',
      surface: '#FCFBF7',
      recessed: '#E8E3D8',
      ink: '#1A2420',
      muted: '#4E5C55',
      border: '#D0C8B8',
      accent: '#1B4332',
      accentHover: '#133024',
      accentInk: '#FCFBF7',
      ok: '#1B6B40',
      warn: '#8D5B14',
      danger: '#9E2A2B',
    },
    typography: {
      display: '"Iowan Old Style", "Palatino Linotype", Georgia, serif',
      body: 'system-ui, -apple-system, "Segoe UI", sans-serif',
      code: 'ui-monospace, "SFMono-Regular", Consolas, monospace',
    },
    radius: { sm: '2px', md: '6px' },
    shadow: '0 2px 6px rgba(26, 36, 32, 0.05)',
    motion: { fast: '100ms', base: '180ms', ease: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' },
    rules: [
      'Use generous vertical rhythm and open margins rather than packing widgets edge to edge.',
      'Pair lyrical serif section headings with calm, neutral sans-serif UI controls.',
      'Avoid loud saturated accents—stay anchored in mineral greens, linen, and warm charcoal.',
      'Keep motion unhurried and subtle; avoid jarring slide-ins or bounces.',
    ],
  },
  {
    id: 'blueprint-cad',
    name: 'Blueprint CAD',
    anchor: 'Architectural drafting table and structural engineering blueprint',
    voice: 'Deep Prussian drafting blue, chalk-white line work, high-precision alignment.',
    color: {
      canvas: '#0E2438',
      surface: '#14304A',
      recessed: '#0A1B2B',
      ink: '#F0F5FA',
      muted: '#B5CBE0',
      border: '#2B4F70',
      accent: '#E07A2E',
      accentHover: '#C9661E',
      accentInk: '#0E2438',
      ok: '#5CC489',
      warn: '#F0B443',
      danger: '#EE6B6E',
    },
    typography: {
      display: 'system-ui, -apple-system, "Segoe UI", sans-serif',
      body: 'system-ui, -apple-system, "Segoe UI", sans-serif',
      code: 'ui-monospace, "SFMono-Regular", Consolas, monospace',
    },
    radius: { sm: '0px', md: '2px' },
    shadow: 'none',
    motion: { fast: '70ms', base: '130ms', ease: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    rules: [
      'Build alignment visibly on a clean 8px grid with crisp 1px drafting rules.',
      'Keep blue surfaces matte and architectural—never neon or glossy gradient blue.',
      'Use warm copper/amber strictly for callouts, active handles, and primary action buttons.',
      'Reserve monospace strictly for coordinates, dimensions, code snippets, and numeric IDs.',
    ],
  },
];

export function findDesignKit(id) {
  const q = String(id || '').trim().toLowerCase();
  if (!q) return null;
  return (
    DESIGN_KITS.find((k) => k.id === q) ||
    DESIGN_KITS.find((k) => k.id.includes(q) || k.name.toLowerCase().includes(q)) ||
    null
  );
}

export function buildKitTokens(kit) {
  return {
    archetype: kit.id,
    name: kit.name,
    anchor: kit.anchor,
    color: { ...kit.color },
    typography: { ...kit.typography },
    radius: { ...kit.radius },
    shadow: kit.shadow,
    motion: { ...kit.motion },
    spacing: { 1: '4px', 2: '8px', 3: '12px', 4: '16px', 6: '24px', 8: '32px', 12: '48px' },
  };
}

const KIT_SIGNATURE_CSS = {
  'swiss-transit': `
/* Signature: Swiss / Shinkansen departure board rules & tabular pills */
.rv-station-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: var(--rv-ink);
  color: var(--rv-surface);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
}
.rv-table tr:hover td { background: var(--rv-recessed); }
.rv-table td.rv-num, .rv-table th.rv-num { text-align: right; }
.rv-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.03em;
  background: var(--rv-accent);
  color: var(--rv-accent-ink);
}`,
  'braun-instrument': `
/* Signature: Tactile hardware switch depression & recessed control trays */
.rv-btn {
  box-shadow: 0 2px 0 rgba(22, 22, 20, 0.14);
  transition: transform 60ms ease, box-shadow 60ms ease, background var(--rv-fast) var(--rv-ease);
}
.rv-btn:active {
  transform: translateY(1px);
  box-shadow: none;
}
.rv-tray {
  background: var(--rv-recessed);
  border: 1px solid var(--rv-border);
  border-radius: var(--rv-radius-md);
  padding: 14px;
  box-shadow: inset 0 1px 2px rgba(22, 22, 20, 0.08);
}
.rv-led {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--rv-accent);
}`,
  broadsheet: `
/* Signature: Editorial top double-rule, serif lead, and borderless column dividers */
.rv-masthead {
  border-top: 3px solid var(--rv-ink);
  border-bottom: 1px solid var(--rv-ink);
  padding: 12px 0;
  margin-bottom: 24px;
}
.rv-card {
  background: transparent;
  border: 0;
  border-top: 2px solid var(--rv-ink);
  border-radius: 0;
  padding: 16px 0;
  box-shadow: none;
}
.rv-lead {
  font-family: var(--rv-font-display);
  font-size: 19px;
  line-height: 1.5;
  max-width: 62ch;
  color: var(--rv-ink);
}`,
  'cockpit-dark': `
/* Signature: Low-glare luminance stepping & amber instrument rail */
.rv-card {
  border-color: var(--rv-border);
  border-top: 2px solid var(--rv-border);
}
.rv-card-active {
  border-top-color: var(--rv-accent);
  background: var(--rv-recessed);
}
.rv-readout {
  font-variant-numeric: tabular-nums;
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--rv-accent);
}
.rv-table th, .rv-table td { padding: 7px 10px; font-size: 13px; }`,
  'botanical-vellum': `
/* Signature: Archival monograph spacing & double-hairline section dividers */
.rv-folio {
  max-width: 72ch;
  margin: 0 auto;
  padding: 40px 24px;
}
.rv-divider {
  border: 0;
  border-top: 1px solid var(--rv-border);
  border-bottom: 1px solid var(--rv-border);
  height: 4px;
  margin: 28px 0;
}
.rv-quote {
  font-family: var(--rv-font-display);
  font-style: italic;
  font-size: 18px;
  line-height: 1.65;
  margin: 20px 0;
  padding-left: 18px;
  border-left: 2px solid var(--rv-accent);
  color: var(--rv-muted);
}`,
  'blueprint-cad': `
/* Signature: 8px architectural drafting grid & crisp coordinate frames */
body {
  background-image:
    linear-gradient(to right, rgba(181, 203, 224, 0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(181, 203, 224, 0.06) 1px, transparent 1px);
  background-size: 16px 16px;
}
.rv-card {
  position: relative;
  border: 1px solid var(--rv-border);
  background: var(--rv-surface);
}
.rv-frame-label {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--rv-accent);
  margin-bottom: 8px;
}`,
};

export function buildKitCss(kit) {
  const sig = KIT_SIGNATURE_CSS[kit.id] || '';
  return `/* Russells-Viber Physical-Artifact Kit: ${kit.name} (${kit.id}) */
/* Anchor: ${kit.anchor} */

/* Tailwind v4 @theme block (ignored safely by plain CSS parsers) */
@theme {
  --color-rv-canvas: ${kit.color.canvas};
  --color-rv-surface: ${kit.color.surface};
  --color-rv-recessed: ${kit.color.recessed};
  --color-rv-ink: ${kit.color.ink};
  --color-rv-muted: ${kit.color.muted};
  --color-rv-border: ${kit.color.border};
  --color-rv-accent: ${kit.color.accent};
  --color-rv-ok: ${kit.color.ok};
  --color-rv-warn: ${kit.color.warn};
  --color-rv-danger: ${kit.color.danger};
  --radius-rv-sm: ${kit.radius.sm};
  --radius-rv-md: ${kit.radius.md};
}

:root {
  --rv-canvas: ${kit.color.canvas};
  --rv-surface: ${kit.color.surface};
  --rv-recessed: ${kit.color.recessed};
  --rv-ink: ${kit.color.ink};
  --rv-muted: ${kit.color.muted};
  --rv-border: ${kit.color.border};
  --rv-accent: ${kit.color.accent};
  --rv-accent-hover: ${kit.color.accentHover};
  --rv-accent-ink: ${kit.color.accentInk};
  --rv-ok: ${kit.color.ok};
  --rv-warn: ${kit.color.warn};
  --rv-danger: ${kit.color.danger};
  --rv-font-display: ${kit.typography.display};
  --rv-font-body: ${kit.typography.body};
  --rv-font-code: ${kit.typography.code};
  --rv-radius-sm: ${kit.radius.sm};
  --rv-radius-md: ${kit.radius.md};
  --rv-shadow: ${kit.shadow};
  --rv-ease: ${kit.motion.ease};
  --rv-fast: ${kit.motion.fast};
  --rv-base: ${kit.motion.base};
}

*, *::before, *::after { box-sizing: border-box; }
:focus-visible { outline: 2px solid var(--rv-accent); outline-offset: 2px; }

body {
  margin: 0;
  background: var(--rv-canvas);
  color: var(--rv-ink);
  font-family: var(--rv-font-body);
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3 {
  font-family: var(--rv-font-display);
  letter-spacing: -0.02em;
  line-height: 1.15;
  margin: 0 0 12px;
}

code, pre, .rv-num {
  font-family: var(--rv-font-code);
  font-variant-numeric: tabular-nums;
}

.rv-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 15px;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid var(--rv-border);
  border-radius: var(--rv-radius-md);
  background: var(--rv-surface);
  color: var(--rv-ink);
  cursor: pointer;
  box-shadow: var(--rv-shadow);
  transition: background var(--rv-fast) var(--rv-ease), border-color var(--rv-fast) var(--rv-ease);
}
.rv-btn:hover { border-color: var(--rv-ink); }
.rv-btn-primary {
  background: var(--rv-accent);
  border-color: var(--rv-accent);
  color: var(--rv-accent-ink);
}
.rv-btn-primary:hover {
  background: var(--rv-accent-hover);
  border-color: var(--rv-accent-hover);
}

.rv-input {
  width: 100%;
  padding: 9px 12px;
  font-size: 14px;
  font-family: inherit;
  color: var(--rv-ink);
  background: var(--rv-recessed);
  border: 1px solid var(--rv-border);
  border-radius: var(--rv-radius-sm);
}

.rv-card {
  background: var(--rv-surface);
  border: 1px solid var(--rv-border);
  border-radius: var(--rv-radius-md);
  padding: 20px;
  box-shadow: var(--rv-shadow);
}

.rv-badge {
  display: inline-block;
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 600;
  border-radius: var(--rv-radius-sm);
  background: var(--rv-recessed);
  color: var(--rv-ink);
  border: 1px solid var(--rv-border);
}

.rv-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.rv-table th, .rv-table td {
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid var(--rv-border);
}
.rv-table th { font-size: 12px; font-weight: 600; color: var(--rv-muted); }

.rv-alert {
  padding: 12px 14px;
  border-left: 3px solid var(--rv-accent);
  background: var(--rv-recessed);
  font-size: 13.5px;
}

.rv-empty {
  padding: 32px 20px;
  text-align: center;
  color: var(--rv-muted);
  border: 1px dashed var(--rv-border);
  border-radius: var(--rv-radius-md);
}
${sig}
`;
}

export function buildKitBrief(kit) {
  return `# STYLE_BRIEF.md — ${kit.name}

> **Physical Artifact Anchor:** ${kit.anchor}
> **Voice:** ${kit.voice}

## Locked Palette
- Canvas: \`${kit.color.canvas}\`
- Surface: \`${kit.color.surface}\`
- Recessed: \`${kit.color.recessed}\`
- Ink: \`${kit.color.ink}\` · Muted: \`${kit.color.muted}\`
- Border: \`${kit.color.border}\`
- Primary Accent: \`${kit.color.accent}\`

## Non-Negotiable Craft Rules
${kit.rules.map((r) => `- ${r}`).join('\n')}

## Usage Contract for AI Agents
- Import \`design-system.css\` and use the \`--rv-*\` variables exclusively.
- Build on \`.rv-btn\`, \`.rv-input\`, \`.rv-card\`, \`.rv-badge\`, \`.rv-table\`, \`.rv-alert\`, and \`.rv-empty\`.
- Do NOT introduce arbitrary one-off hex colors, gradients, frosted glass blur, or off-palette accents.
`;
}
