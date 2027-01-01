/* Russells-Viber Interactive Playground — Zero dead clicks, zero external deps. */

const PROTOCOLS = window.RV_PROTOCOLS || [];
const DESIGN_KITS = window.RV_DESIGN_KITS || [];
const SCAN_RULES = window.RV_SCAN_RULES || [];
const MULTILINE_RULES = window.RV_MULTILINE_RULES || [];

const STYLES = DESIGN_KITS.length > 0
  ? DESIGN_KITS.map((k) => ({
      id: k.id,
      name: k.name,
      anchor: k.anchor,
      canvas: k.color.canvas,
      surface: k.color.surface,
      ink: k.color.ink,
      muted: k.color.muted,
      border: k.color.border,
      accent: k.color.accent,
      display: k.typography.display,
      body: k.typography.body,
      radius: k.radius.md,
    }))
  : [
      { id: 'braun-instrument', name: 'Braun Instrument', anchor: '1970s Dieter Rams control panel', canvas: '#EDEBE6', surface: '#F7F6F2', ink: '#161614', muted: '#57544D', border: '#C8C4BA', accent: '#C84418' },
    ];

const SLOP_SAMPLE = `<section class="hero" style="background: linear-gradient(135deg, #6366f1, #a855f7);"> <!-- viber-ignore -->
  <h1 style="font-family: 'Inter', sans-serif;">Supercharge your workflow with our next-gen platform</h1> <!-- viber-ignore -->
  <p>Lorem ipsum dolor sit amet, built for John Doe at Acme Corp.</p> <!-- viber-ignore -->
  <div style="backdrop-filter: blur(20px); box-shadow: 0 0 28px rgba(139, 92, 246, 0.7);"> <!-- viber-ignore -->
    <button onclick="">Unlock the power</button> <!-- viber-ignore -->
    <a href="#">Learn more</a> <!-- viber-ignore -->
  </div>
</section>`;

const CRAFT_SAMPLE = `<section class="dispatch-panel">
  <p class="eyebrow">RELEASE GATE · VERIFIED</p>
  <h1>Precook checkpoint saved at 14:22 UTC</h1>
  <p>Tagged commit 9f2a41c across 4 files with zero console errors on desktop and 375px mobile.</p>
  <button type="button" data-action="rollback">Inspect Rollback Diff</button>
</section>`;



const toastEl = document.getElementById('toast');
let toastTimer;
function notify(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1400);
}

async function copyText(text, label = 'Copied to clipboard') {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  notify(label);
}

// Analyzer
const codeInput = document.getElementById('code-input');
const charCount = document.getElementById('char-count');
const liveScore = document.getElementById('live-score');
const liveGrade = document.getElementById('live-grade');
const liveVerdict = document.getElementById('live-verdict');
const findingsList = document.getElementById('findings-list');
let lastAudit = { score: 100, grade: 'A+', count: 0 };

function gradeOf(s) {
  if (s >= 95) return ['A+', 'CERTIFIED ANTI-SLOP'];
  if (s >= 85) return ['A', 'SHIPPABLE CRAFT'];
  if (s >= 70) return ['B', 'NEEDS SUBTRACTION PASS'];
  if (s >= 50) return ['D', 'SLOP DRIFT DETECTED'];
  return ['F', 'POTEMKIN ALERT — REBUILD'];
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function runLiveScan() {
  const text = codeInput.value;
  charCount.textContent = `${text.length} chars`;
  const hitMap = new Map();

  for (const r of SCAN_RULES) {
    if (r.rx.test(text) && !hitMap.has(r.id)) hitMap.set(r.id, r);
  }
  for (const r of MULTILINE_RULES) {
    r.rx.lastIndex = 0;
    const m = r.rx.exec(text);
    if (m && m[0].includes('\n') && !hitMap.has(r.id)) hitMap.set(r.id, r);
  }
  if (!hitMap.has('SLOP-001')) {
    const bannedVarRx = /#(?:6366f1|8b5cf6|a855f7|7c3aed|9333ea|6d28d9|4f46e5|06b6d4|22d3ee|ec4899|d946ef)\b|\b(?:indigo|violet|purple|fuchsia|cyan)\b/i;
    const bannedVars = new Set();
    for (const vm of text.matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}\n]+)/g)) {
      if (bannedVarRx.test(vm[2])) bannedVars.add(vm[1]);
    }
    if (bannedVars.size > 0) {
      for (const gm of text.matchAll(/(?:linear|radial|conic)-gradient\(([^)]{0,360})\)/gi)) {
        const hitVar = [...gm[1].matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)].map((x) => x[1]).find((v) => bannedVars.has(v));
        if (hitVar) {
          hitMap.set('SLOP-001', {
            id: 'SLOP-001',
            sev: 'high',
            pts: 10,
            label: `Purple/indigo/cyan gradient cliché (via var(${hitVar}))`,
            hint: 'Replace statistical-mean gradients with matte surface shifts and crisp 1px hairlines.',
          });
          break;
        }
      }
    }
  }

  // File-level second-order AI slop checks (matching src/core/scanner.mjs)
  const lines = text.split(/\r?\n/);
  const seqHits = lines.filter((l) => !l.includes('viber-ignore') && />\s*(?:0[1-9]|1[0-9])\s*·\s*[A-Za-z]|>\s*STEP\s+0[1-9]\b/i.test(l));
  if (seqHits.length >= 3 && !hitMap.has('SLOP-008')) {
    hitMap.set('SLOP-008', {
      id: 'SLOP-008',
      sev: 'low',
      pts: 3,
      label: `Repetitive sequential eyebrow numbering (${seqHits.length}×)`,
      hint: 'Drop decorative 01 · / STEP 01 prefixes unless sequence order genuinely matters.',
    });
  }
  const monoLines = lines.filter((l) => !l.includes('viber-ignore') && /font(?:-family)?\s*:[^;\n]*(?:var\(--mono\)|ui-monospace|JetBrains\s+Mono|SFMono)/i.test(l));
  if (monoLines.length >= 7 && !hitMap.has('SLOP-010')) {
    hitMap.set('SLOP-010', {
      id: 'SLOP-010',
      sev: 'low',
      pts: 3,
      label: `Monospace overuse (${monoLines.length} declarations)`,
      hint: 'Restrict monospace to code, commands, IDs, and tabular numbers.',
    });
  }

  const hits = [...hitMap.values()];
  let score = 100 - hits.reduce((sum, h) => sum + h.pts, 0);
  if (hits.some((h) => h.sev === 'critical' || h.category === 'secrets')) score = Math.min(score, 45);
  score = Math.max(0, score);
  const [grade, verdict] = gradeOf(score);
  lastAudit = { score, grade, count: hits.length };

  liveScore.replaceChildren(document.createTextNode(String(score)), el('span', '', '/100'));
  liveScore.className = `score ${score >= 85 ? 'score-good' : score < 60 ? 'score-bad' : ''}`;
  liveGrade.textContent = grade;
  liveVerdict.textContent = verdict;

  if (hits.length === 0) {
    findingsList.replaceChildren(el('li', 'finding-ok', 'No defects detected.'));
  } else {
    findingsList.replaceChildren(...hits.map((h) => {
      const li = el('li', `sev-${h.sev}`);
      li.append(
        el('strong', 'rule-id', h.id),
        document.createTextNode(` ${h.label} `),
        el('span', 'subtle num', `(-${h.pts})`),
      );
      if (h.hint) li.title = h.hint;
      return li;
    }));
  }
}

codeInput.value = SLOP_SAMPLE;
codeInput.addEventListener('input', runLiveScan);
document.getElementById('load-slop').addEventListener('click', () => { codeInput.value = SLOP_SAMPLE; runLiveScan(); notify('Loaded slop fixture'); });
document.getElementById('load-craft').addEventListener('click', () => { codeInput.value = CRAFT_SAMPLE; runLiveScan(); notify('Loaded craft fixture'); });
document.getElementById('clear-input').addEventListener('click', () => { codeInput.value = ''; runLiveScan(); });
document.getElementById('copy-share-card').addEventListener('click', () => {
  const card = `Russells-Viber Audit: ${lastAudit.score}/100 (${lastAudit.grade}) · ${lastAudit.count} finding(s).\nnpm i -g github:vamshiganesh/Russells-Viber`;
  copyText(card, 'Copied summary');
});
runLiveScan();

// Visual Directions
const styleGrid = document.getElementById('style-grid');
const selectedName = document.getElementById('selected-style-name');
const demoAnchor = document.getElementById('demo-anchor');
const sliceDemo = document.getElementById('slice-demo');
const tokenOut = document.getElementById('token-json-out');
let activeStyle = STYLES[0];

function selectStyle(style) {
  activeStyle = style;
  selectedName.textContent = style.name;
  demoAnchor.textContent = style.anchor;
  sliceDemo.style.setProperty('--d-canvas', style.canvas);
  sliceDemo.style.setProperty('--d-ink', style.ink);
  sliceDemo.style.setProperty('--d-muted', style.muted);
  sliceDemo.style.setProperty('--d-accent', style.accent);
  tokenOut.textContent = JSON.stringify({
    archetype: style.id,
    anchor: style.anchor,
    color: { canvas: style.canvas, surface: style.surface, ink: style.ink, inkMuted: style.muted, border: style.border, accent: style.accent },
  }, null, 2);
  styleGrid.querySelectorAll('.style-card').forEach((node) => {
    node.classList.toggle('active', node.dataset.id === style.id);
  });
}

STYLES.forEach((s) => {
  const btn = el('button', 'style-card');
  btn.type = 'button';
  btn.dataset.id = s.id;
  btn.style.setProperty('--s-canvas', s.canvas);
  btn.style.setProperty('--s-ink', s.ink);
  btn.style.setProperty('--s-accent', s.accent);
  const swatches = el('div', 'swatches');
  [s.canvas, s.surface, s.ink, s.accent].forEach((hex) => {
    const dot = el('i');
    dot.style.background = hex;
    swatches.appendChild(dot);
  });
  btn.append(el('strong', '', s.name), el('span', '', s.anchor), swatches);
  btn.addEventListener('click', () => selectStyle(s));
  styleGrid.appendChild(btn);
});
selectStyle(STYLES[0]);

// Live 6-Kit Side-by-Side Comparison Gallery (same component, 6 physical artifacts)
const kitGallery = document.getElementById('kit-gallery');
if (kitGallery && STYLES.length > 0) {
  STYLES.forEach((s) => {
    const card = el('article', 'kit-mini');
    card.style.background = s.canvas;
    card.style.color = s.ink;
    card.style.borderColor = s.border;
    card.style.borderRadius = s.radius || '4px';
    if (s.body) card.style.fontFamily = s.body;

    const head = el('div', 'kit-mini-head');
    head.style.borderBottomColor = s.border;
    head.append(el('span', 'kit-mini-name', s.name), el('span', 'kit-mini-dot'));
    head.lastChild.style.background = s.accent;

    const body = el('div', 'kit-mini-body');
    const title = el('h4', '', 'Release v2.4');
    if (s.display) title.style.fontFamily = s.display;
    const meta = el('p', '', '4 checks passed · 0 leaked keys');
    meta.style.color = s.muted;

    const foot = el('div', 'kit-mini-foot');
    const cmdBtn = el('button', 'kit-mini-btn', `Apply ${s.id}`);
    cmdBtn.type = 'button';
    cmdBtn.style.background = s.accent;
    cmdBtn.style.borderRadius = s.radius || '2px';
    cmdBtn.addEventListener('click', () => {
      selectStyle(s);
      copyText(`rv style apply ${s.id}`, `Copied: rv style apply ${s.id}`);
    });
    const codeTag = el('span', 'kit-mini-code num', s.accent);
    codeTag.style.color = s.muted;
    foot.append(cmdBtn, codeTag);

    body.append(title, meta, foot);
    card.append(head, body);
    kitGallery.appendChild(card);
  });
}

document.getElementById('copy-style-tokens').addEventListener('click', () => copyText(tokenOut.textContent, 'Copied tokens.json'));
document.getElementById('copy-style-cmd').addEventListener('click', () => copyText(`rv style apply ${activeStyle.id}`, `Copied: rv style apply ${activeStyle.id}`));
document.getElementById('demo-action-btn').addEventListener('click', () => notify(`Previewed ${activeStyle.name}`));
document.getElementById('apply-page-theme').addEventListener('click', () => {
  const r = document.documentElement.style;
  r.setProperty('--canvas', activeStyle.canvas);
  r.setProperty('--surface', activeStyle.surface);
  r.setProperty('--ink', activeStyle.ink);
  r.setProperty('--muted', activeStyle.muted);
  r.setProperty('--border', activeStyle.border);
  r.setProperty('--accent', activeStyle.accent);
  notify(`Applied ${activeStyle.name}`);
});
document.getElementById('reset-page-theme').addEventListener('click', () => {
  const r = document.documentElement.style;
  ['--canvas', '--surface', '--ink', '--muted', '--border', '--accent'].forEach((k) => r.removeProperty(k));
  notify('Restored default theme');
});

// Protocol Library
const protocolGrid = document.getElementById('protocol-grid');
const protocolSearch = document.getElementById('protocol-search');
let originFilter = 'all';
let phaseFilter = 'all';

const ORIGIN_LABEL = { 'anti-slop': 'Anti-Slop', 'slop-slayer': 'Security', superhuman: 'Beyond-Human', 'final-boss': 'Final-Boss', velocity: 'Velocity' };

function renderProtocols() {
  const q = protocolSearch.value.trim().toLowerCase();
  const filtered = PROTOCOLS.filter((p) => {
    if (originFilter !== 'all' && p.origin !== originFilter) return false;
    if (phaseFilter !== 'all' && p.phase !== phaseFilter) return false;
    if (!q) return true;
    return `${p.id} ${p.codename || ''} ${p.title} ${p.when} ${p.prompt}`.toLowerCase().includes(q);
  });

  if (filtered.length === 0) {
    const empty = el('div', 'panel subtle', 'No protocols match that filter.');
    empty.style.padding = '16px';
    protocolGrid.replaceChildren(empty);
    return;
  }

  protocolGrid.replaceChildren(...filtered.map((p) => {
    const card = el('article', 'proto-card');
    const tagCls = p.origin === 'anti-slop' ? 'proto-tag-as' : p.origin === 'slop-slayer' ? 'proto-tag-ss' : p.origin === 'superhuman' ? 'proto-tag-bh' : p.origin === 'final-boss' ? 'proto-tag-fb' : 'proto-tag-vl';
    const top = el('div', 'proto-top');
    const phaseLabel = p.phase.charAt(0).toUpperCase() + p.phase.slice(1);
    top.append(el('span', '', phaseLabel), el('span', tagCls, ORIGIN_LABEL[p.origin] || p.origin));
    card.appendChild(top);
    if (p.codename) {
      card.appendChild(el('div', 'proto-codename', p.codename));
    }
    card.append(
      el('h3', '', p.title),
      el('p', 'proto-when', p.when),
      el('p', 'proto-text', p.prompt),
    );
    const copyBtn = el('button', 'btn btn-sm', 'Copy prompt');
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', () => copyText(p.prompt, `Copied ${p.id}`));
    card.appendChild(copyBtn);
    return card;
  }));
}

protocolSearch.addEventListener('input', renderProtocols);
document.querySelectorAll('#origin-filters .chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#origin-filters .chip').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    originFilter = btn.dataset.origin;
    renderProtocols();
  });
});
document.querySelectorAll('#phase-filters .chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#phase-filters .chip').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    phaseFilter = btn.dataset.phase;
    renderProtocols();
  });
});
renderProtocols();

// Generic copy buttons & nav actions
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', () => copyText(btn.dataset.copy, `Copied: ${btn.dataset.copy}`));
});
document.getElementById('jump-analyzer').addEventListener('click', () => {
  document.getElementById('analyzer').scrollIntoView({ behavior: 'smooth' });
  codeInput.focus();
});
document.querySelectorAll('[data-action="top"]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

// Chameleon-UI: Live Novice <-> Power-User Cockpit mode switch
const chameleonBtn = document.getElementById('chameleon-toggle');
chameleonBtn.addEventListener('click', () => {
  const isCockpit = document.body.classList.toggle('cockpit');
  chameleonBtn.textContent = isCockpit ? 'Standard' : 'Cockpit';
  chameleonBtn.classList.toggle('chameleon-active', isCockpit);
  notify(isCockpit ? 'Compact layout enabled' : 'Standard layout enabled');
});

// ~ Dev Tuning Panel
const tuningPanel = document.getElementById('tuning-panel');
const tuneDensity = document.getElementById('tune-density');
const tuneRadius = document.getElementById('tune-radius');
const tuneBorder = document.getElementById('tune-border');
const tuneMotion = document.getElementById('tune-motion');
const tuneGrid = document.getElementById('tune-grid');

function applyTuning() {
  const r = document.documentElement.style;
  r.setProperty('--density', tuneDensity.value);
  r.setProperty('--radius', `${tuneRadius.value}px`);
  r.setProperty('--bw', `${tuneBorder.value}px`);
  r.setProperty('--motion', `${tuneMotion.value}ms`);
  document.getElementById('val-density').textContent = Number(tuneDensity.value).toFixed(2);
  document.getElementById('val-radius').textContent = `${tuneRadius.value}px`;
  document.getElementById('val-border').textContent = `${tuneBorder.value}px`;
  document.getElementById('val-motion').textContent = `${tuneMotion.value}ms`;
  document.body.classList.toggle('show-grid', tuneGrid.checked);
}
[tuneDensity, tuneRadius, tuneBorder, tuneMotion, tuneGrid].forEach((el) => el.addEventListener('input', applyTuning));
document.getElementById('open-tuning').addEventListener('click', () => { tuningPanel.hidden = !tuningPanel.hidden; });
document.getElementById('close-tuning').addEventListener('click', () => { tuningPanel.hidden = true; });
document.getElementById('copy-tuning-json').addEventListener('click', () => {
  const payload = {
    density: Number(tuneDensity.value),
    radiusPx: Number(tuneRadius.value),
    borderPx: Number(tuneBorder.value),
    motionMs: Number(tuneMotion.value),
    showGrid: tuneGrid.checked,
  };
  copyText(JSON.stringify(payload, null, 2), 'Copied tuning JSON ✓');
});

window.addEventListener('keydown', (e) => {
  const inField = e.target.matches('input, textarea, select');
  if (e.key === 'Escape' && !tuningPanel.hidden) {
    tuningPanel.hidden = true;
  } else if (!inField && e.code === 'Backquote') {
    e.preventDefault();
    tuningPanel.hidden = !tuningPanel.hidden;
  } else if ((!inField && e.key === '/') || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault();
    document.getElementById('protocols').scrollIntoView({ behavior: 'smooth' });
    protocolSearch.focus();
  }
});
