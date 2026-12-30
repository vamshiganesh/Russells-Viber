/* Russells-Viber Interactive Playground — Zero dead clicks, zero external deps. */

const PROTOCOLS = [
  { id: 'master-orchestrator', phase: 'kickoff', origin: 'velocity', title: 'Master Orchestrator Kickoff', when: 'Start multi-file projects with parallel workstreams.', prompt: 'Act as my Master Orchestrator. Break this project into independent workstreams: (1) Core Architecture & Logic, (2) UI & Visual Polish, (3) Assets/Content, and (4) QA & Testing. Define interfaces first, run independent tracks in parallel, and only merge verified changes into main.' },
  { id: 'greybox-first', phase: 'kickoff', origin: 'velocity', title: 'Greybox First, Ban Cosmetics', when: 'Stop wasting tokens before core mechanics work.', prompt: 'Build the core functional loop first using plain greybox placeholders. Do NOT spend time on animations, custom styling, or cosmetic polish until I verify the core flow and explicitly unlock the visual pass.' },
  { id: 'memory-anchor', phase: 'kickoff', origin: 'velocity', title: 'Context-Window Memory Anchor', when: 'Prevent drift on multi-day builds.', prompt: 'Maintain goal.md (locked requirements), todo.md (active backlog), and done.md (completed milestones). Re-read goal.md before major edits and update the ledger after every completed step.' },
  { id: 'big-yap', phase: 'kickoff', origin: 'velocity', title: '"Big Yap" Spec Decomposer', when: 'Turn messy voice notes into clean milestones.', prompt: 'Extract every concrete requirement from this raw brain dump, flag contradictions or missing decisions, group into MVP-first milestones, and wait for my green light before writing code.' },
  { id: 'taste-vector', phase: 'kickoff', origin: 'anti-slop', title: '5-Line Taste Calibration Vector', when: 'Lock aesthetic tie-breakers on turn 1.', prompt: 'Calibrate to my Taste Vector: (1) 3 products I admire & why [Linear, Stripe Docs, Dieter Rams Braun]; (2) 2 things I hate & why [generic AI gradients, enterprise click bloat]. Use this as the tie-breaker on every design decision.' },
  { id: 'pre-mortem', phase: 'kickoff', origin: 'anti-slop', title: '30-Day Pre-Mortem', when: 'Before committing to a risky architecture.', prompt: 'Assume we shipped this exactly as described and it failed in 30 days. Give the 5 most likely root causes—technical, UX, or scope—and the cleanest fix to prevent each right now.' },
  { id: 'anti-cliche-blacklist', phase: 'taste', origin: 'anti-slop', title: 'Anti-Cliché Blacklist', when: 'Escape statistical mean collapse on every UI session.', prompt: 'Lock in the Anti-Cliché Blacklist: NO purple/blue/cyan gradients, NO neon glows, NO 3-column filler grids, NO hype buzzwords, NO fake glassmorphism blur-on-blur, NO placeholder filler text. Earn hierarchy via typography, contrast, and whitespace.' },
  { id: 'physical-artifact-anchor', phase: 'taste', origin: 'anti-slop', title: 'Physical Artifact Anchor', when: 'Transfer real industrial craft into digital UI.', prompt: 'Do NOT clone another web template. Anchor grid tension, typography, color restraint, and density to a physical icon (1970s Braun instrument, Swiss monograph, field synth, or Japanese rail timetable).' },
  { id: 'tokens-before-pixels', phase: 'taste', origin: 'anti-slop', title: 'Design-System-Before-Pixels', when: 'Stop arbitrary hex and pixel sprawl.', prompt: 'Create tokens.json BEFORE building screens: max 2 font families, surface hierarchy, 1 primary accent, semantic success/danger pair, spacing scale, and radius rules. Ban arbitrary one-off hex colors.' },
  { id: 'ten-style-matrix', phase: 'taste', origin: 'velocity', title: '10-Style Vertical Slice Matrix', when: 'Pick a bold direction before styling the whole app.', prompt: 'Take one vertical slice (1 hero or key screen) and generate 8–10 genuinely distinct visual directions labeled by technical design name so I can pick and lock a winner.' },
  { id: 'permanent-style-lock', phase: 'taste', origin: 'velocity', title: 'Permanent Style Lock', when: 'Prevent visual drift across dozens of prompts.', prompt: 'Extract the exact design tokens—palette, typography, spacing, surface rules, and motion feel—into style_guide.md and tokens.json. Treat as law unless explicitly overridden.' },
  { id: 'ui-subtraction', phase: 'taste', origin: 'anti-slop', title: '30% UI Subtraction Pass', when: 'Cut additive AI clutter ruthlessly.', prompt: 'Remove at least 30% of visual elements—redundant labels, extra borders, competing badges, decorative icons—WITHOUT removing a single capability. Let spacing and typography carry the weight.' },
  { id: 'tactile-feel-100ms', phase: 'taste', origin: 'anti-slop', title: '100ms Tactile Feel & Motion', when: 'Make functional UI feel crisp and immediate.', prompt: 'Upgrade to <100ms perceived latency with optimistic updates, crisp easing micro-transitions, geometry-matched skeleton loaders, and keyboard shortcuts (Esc, Cmd/Ctrl+K, /).' },
  { id: 'ab-asset-picker', phase: 'taste', origin: 'velocity', title: 'Side-by-Side A/B Asset Picker', when: 'Choose copy, palettes, or motion fast.', prompt: 'Generate 4 distinct variants (V1–V4) ranging from subtle to punchy in a side-by-side picker so I can choose primary and secondary winners instantly.' },
  { id: 'component-swarm', phase: 'swarm', origin: 'velocity', title: 'Component Swarm Directive', when: 'Enforce clean boundaries on complex features.', prompt: 'Split this feature into self-contained tracks: data/state, core logic, UI/controls, and edge-case tests. Work them in parallel without bloat, then wire and verify end-to-end.' },
  { id: 'bottleneck-killer', phase: 'swarm', origin: 'velocity', title: 'The Bottleneck Killer', when: 'Break stalls on minor over-engineered details.', prompt: 'Stop burning cycles on this stalled detail. Ship a clean working stub right now, log the polish item in todo.md, and get a runnable end-to-end build in front of me.' },
  { id: 'showroom-view', phase: 'swarm', origin: 'velocity', title: 'Live Showroom View', when: 'Inspect batches of components in one view.', prompt: 'Create a dedicated /showroom route rendering every component variant side-by-side with labels. Add every new batch of 5 items so I can inspect alignment in seconds.' },
  { id: 'notepad-mode', phase: 'swarm', origin: 'velocity', title: 'Passive Notepad Mode', when: 'Brainstorm without triggering premature edits.', prompt: 'Enter Notepad Mode. Do NOT edit files or execute code. Just capture and structure my ideas until I explicitly say: Exit Notepad Mode and execute.' },
  { id: 'dev-tuning-panel', phase: 'swarm', origin: 'velocity', title: 'Interactive ~ Dev Tuning Panel', when: 'Replace 15 tweaking prompts with sliders.', prompt: 'Add a toggleable Dev Tuning Panel (hotkey: ~) with live sliders, grid toggle, and a Copy Settings as JSON button so I can dial in exact numbers myself.' },
  { id: 'additive-only', phase: 'swarm', origin: 'velocity', title: 'Additive-Only Upgrade Rule', when: 'Expand variety without breaking existing items.', prompt: 'Add these new items alongside existing ones. STRICT RULE: do NOT delete, overwrite, or weaken existing working content.' },
  { id: 'zero-dead-click', phase: 'engineering', origin: 'anti-slop', title: 'Zero-Dead-Click Contract', when: 'Kill Potemkin buttons and fake toolbars.', prompt: 'Every button, tab, filter, link, and menu item rendered MUST trigger a real state change, navigation, or action. Unbuilt features are omitted cleanly—never faked.' },
  { id: 'realistic-seed-data', phase: 'engineering', origin: 'anti-slop', title: 'Realistic Seed-Data Law', when: 'Expose real wrapping and density bugs early.', prompt: 'Never use placeholder names. Build domain-authentic seed data with uneven title lengths, real dates, mixed statuses, and believable numbers.' },
  { id: 'living-invariants', phase: 'engineering', origin: 'anti-slop', title: 'Living Invariants Bible', when: 'Stop turn-40 edits from breaking turn-3 laws.', prompt: 'Maintain INVARIANTS.md with unbreakable architectural laws. Check every non-trivial plan against it and flag conflicts before editing code.' },
  { id: 'blast-radius-diff', phase: 'engineering', origin: 'anti-slop', title: 'Surgical Diff & Blast-Radius', when: 'Stop wholesale file rewrites on bug fixes.', prompt: 'Output a 3-part Blast-Radius Plan before editing: (1) exact files/functions touched, (2) adjacent blast radius, (3) exact check proving no regression.' },
  { id: 'late-state-emulator', phase: 'engineering', origin: 'velocity', title: 'Late-State Edge Emulator', when: 'Jump straight into stress states with one click.', prompt: 'Add a one-click test preset dropping straight into late-game round 20, 10,000 rows, or an error state so we test real scaling immediately.' },
  { id: 'token-roi-audit', phase: 'engineering', origin: 'anti-slop', title: 'Token-ROI Audit', when: 'Focus tokens on differentiators, not fluff.', prompt: 'Bucket remaining tasks into (A) Core Differentiator, (B) Essential Plumbing, (C) Premature Polish. Cut Bucket C and pick the top Bucket A move.' },
  { id: 'gauntlet-loop', phase: 'gauntlet', origin: 'velocity', title: 'Fresh-Agent Blind QA Gauntlet', when: 'Break confirmation bias with zero chat history.', prompt: 'Capture a live preview and evaluate in a fresh context with zero chat history. Fix every critical flaw and repeat until blind review finds zero glaring defects (max 3 rounds).' },
  { id: 'adversarial-council', phase: 'gauntlet', origin: 'anti-slop', title: '3-Persona Adversarial Council', when: 'Ruthless multi-angle pre-ship audit.', prompt: 'Convene Ruthless Design Director, Skeptical First-Time User, and Principal Engineer. Return only the top 6 consensus fixes, then execute them immediately.' },
  { id: 'anti-sycophancy', phase: 'gauntlet', origin: 'velocity', title: 'Anti-Sycophancy Brutal Audit', when: 'Replace polite praise with an honest score.', prompt: 'Drop all encouragement. Score honestly out of 10 with no grade inflation, list the top 5 flaws making this feel amateur, and specify fastest score-lifting fixes.' },
  { id: 'chaos-monkey', phase: 'gauntlet', origin: 'anti-slop', title: 'Chaos-Monkey 6-State Torture', when: 'Break happy-path-only assumptions.', prompt: 'Torture every flow against: (1) empty state, (2) 5,000-item overflow, (3) 120-char unbroken strings & Unicode, (4) rapid double-click, (5) offline/failed network, (6) 375px mobile.' },
  { id: 'closed-loop-inspect', phase: 'gauntlet', origin: 'anti-slop', title: 'Closed-Loop Build-Run-Inspect', when: 'Verify reality instead of guessing.', prompt: 'Never say "this should work." Run the build, launch locally, click real journeys, inspect desktop + mobile, fix failures, and report only what you verified.' },
  { id: 'self-diagnosis', phase: 'gauntlet', origin: 'velocity', title: '"Look at Output" Self-Diagnosis', when: 'Stop blind regeneration loops.', prompt: 'Stop regenerating blindly. State specifically what is wrong, list the real-world design or geometry rules governing it, then rebuild following those rules.' },
  { id: 'competitive-benchmark', phase: 'gauntlet', origin: 'velocity', title: 'Competitive Benchmark', when: 'Raise taste using real reference products.', prompt: 'Break down why this sharper reference feels higher craft—spacing, contrast, typography, hierarchy, motion—and apply those principles without cloning.' },
  { id: 'blind-spot-audit', phase: 'gauntlet', origin: 'velocity', title: 'Cross-Project Blind-Spot Audit', when: 'Stop repeating the same 5 mistakes.', prompt: 'Identify the 5 mistakes we keep repeating, turn them into a permanent NEVER_AGAIN.md checklist, and verify before every delivery.' },
  { id: 'precook-checkpoint', phase: 'safety', origin: 'velocity', title: 'Precook Git Checkpoint', when: 'Zero-fear rollback anchor before risky work.', prompt: 'Run `viber precook <label>` to tag a clean Git checkpoint before risky refactors so you can revert cleanly on command.' },
  { id: 'baton-handoff', phase: 'safety', origin: 'anti-slop', title: 'Baton-Handoff Session Reset', when: 'Reset long sessions cleanly under 400 words.', prompt: 'Write HANDOFF.md (<400 words) with current state, file map, invariants, landmines, and next 3 priorities. Drop trial-and-error history.' },
  { id: 'perf-bloat-purge', phase: 'safety', origin: 'velocity', title: 'Performance & Bloat Purge', when: 'Fix lag, leaks, and dead code.', prompt: 'Pause features. Profile frame drops, memory leaks, and load times. Remove unused assets and dead code; report before/after metrics.' },
  { id: 'hardware-privacy-guardrail', phase: 'safety', origin: 'velocity', title: 'Hardware & Privacy Guardrail', when: 'Protect local machines and screen shares.', prompt: 'Scale background processes gradually, kill orphaned processes on spikes, never print secrets/keys/IPs, and confirm destructive deletions.' },
  { id: 'walkthrough-triage', phase: 'safety', origin: 'velocity', title: 'Live Walkthrough Bug Triage', when: 'Sort raw testing notes by severity.', prompt: 'Convert raw walkthrough notes into a severity-ordered fix list (blockers first, feel second), fix in one pass, verify adjacent flows, and re-test.' },
];

const STYLES = [
  { id: 'braun-swiss', name: '01 · Braun / Swiss', anchor: '1970s Dieter Rams hardware manual', canvas: '#F4F2EC', surface: '#FAF9F5', ink: '#141413', muted: '#575550', border: '#D1CCC1', accent: '#D9481E' },
  { id: 'field-synth', name: '02 · Field Synth', anchor: 'Portable industrial audio unit', canvas: '#EBEAE6', surface: '#F5F4F0', ink: '#1C1C1A', muted: '#5D5D58', border: '#BDBBB4', accent: '#E04F16' },
  { id: 'japanese-rail', name: '03 · Rail Timetable', anchor: 'Shinkansen station signage', canvas: '#F7F8F6', surface: '#FFFFFF', ink: '#0E1713', muted: '#4A5750', border: '#C9D1CC', accent: '#006B47' },
  { id: 'arch-monograph', name: '04 · Monograph', anchor: 'Printed museum catalog', canvas: '#EFECE6', surface: '#F9F7F3', ink: '#181615', muted: '#605A55', border: '#D5CFC7', accent: '#8A3B12' },
  { id: 'newsprint-desk', name: '05 · Broadsheet', anchor: 'Morning financial edition', canvas: '#F2EFE6', surface: '#FBF9F2', ink: '#111111', muted: '#524F49', border: '#C4BEB0', accent: '#9B1C1C' },
  { id: 'tactical-oled', name: '06 · Tactical OLED', anchor: 'Matte cockpit instrumentation', canvas: '#0E0F0E', surface: '#161816', ink: '#ECECE6', muted: '#999C94', border: '#2D302C', accent: '#E69F00' },
  { id: 'phosphor-lab', name: '07 · Phosphor Lab', anchor: 'Oscilloscope bench readout', canvas: '#101211', surface: '#171B19', ink: '#E6ECE8', muted: '#8E9992', border: '#2B332E', accent: '#3DA66E' },
  { id: 'bauhaus-grid', name: '08 · Bauhaus', anchor: 'Weimar exhibition poster', canvas: '#F5F0E6', surface: '#FFFDF7', ink: '#121212', muted: '#4F4C46', border: '#121212', accent: '#C62828' },
  { id: 'clinical-lab', name: '09 · Clinical Lab', anchor: 'Optical calibration chart', canvas: '#F3F5F4', surface: '#FFFFFF', ink: '#131A1D', muted: '#4E5B61', border: '#CAD3D6', accent: '#0F5257' },
  { id: 'warm-vellum', name: '10 · Warm Vellum', anchor: 'Independent technical journal', canvas: '#F6F1EA', surface: '#FCF9F4', ink: '#1E1A16', muted: '#64594E', border: '#D9CEBF', accent: '#334E68' },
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

const SCAN_RULES = [
  { id: 'SLOP-001', sev: 'high', pts: 12, label: 'Purple/indigo/cyan gradient cliché', rx: /(?:linear|radial|conic)-gradient\([^;{}]*(?:#(?:6366f1|8b5cf6|a855f7|7c3aed|06b6d4)|indigo|violet|purple|cyan)/i }, // viber-ignore
  { id: 'SLOP-003', sev: 'medium', pts: 8, label: 'Neon glow box-shadow', rx: /box-shadow\s*:[^;{}]*rgba\(\s*(?:139|124|99|168)\s*,/i }, // viber-ignore
  { id: 'SLOP-004', sev: 'medium', pts: 7, label: 'Fake glassmorphism blur-on-blur', rx: /backdrop-filter\s*:\s*blur\(\s*(?:1[2-9]|[2-9]\d)px\s*\)/i }, // viber-ignore
  { id: 'SLOP-005', sev: 'low', pts: 5, label: 'Default Inter font cliché', rx: /font-family\s*:\s*['"]?Inter['"]?/i }, // viber-ignore
  { id: 'COPY-001', sev: 'high', pts: 10, label: 'Lorem Ipsum placeholder text', rx: /\blorem\s+ipsum\b/i }, // viber-ignore
  { id: 'COPY-002', sev: 'medium', pts: 8, label: 'Fake identity ("John Doe" / "Acme Corp")', rx: /\b(?:John\s+Doe|Jane\s+Doe|Acme\s+Corp)\b/i }, // viber-ignore
  { id: 'COPY-003', sev: 'medium', pts: 7, label: 'AI marketing buzzword cliché', rx: /\b(?:supercharge\s+your|elevate\s+your|unlock\s+the\s+power|seamless(?:ly)?\s+workflow|next-gen(?:eration)?\s+platform)\b/i }, // viber-ignore
  { id: 'CLICK-001', sev: 'high', pts: 10, label: 'Empty click handler (Potemkin button)', rx: /onClick\s*=\s*\{\s*\(\s*\)\s*=>\s*\{\s*\}\s*\}|onclick\s*=\s*["']\s*["']/i }, // viber-ignore
  { id: 'CLICK-003', sev: 'medium', pts: 6, label: 'Dead href="#" anchor link', rx: /<a\b[^>]*\bhref\s*=\s*["']#["']/i }, // viber-ignore
  { id: 'SEC-001', sev: 'critical', pts: 40, label: 'Possible hardcoded API secret', rx: new RegExp('\\b(?:sk-' + '[A-Za-z0-9_-]{18,}|AKIA' + '[0-9A-Z]{16})\\b') }, // viber-ignore
];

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

function runLiveScan() {
  const text = codeInput.value;
  charCount.textContent = `${text.length} chars`;
  const hits = [];
  for (const r of SCAN_RULES) {
    if (r.rx.test(text)) hits.push(r);
  }
  let score = 100 - hits.reduce((sum, h) => sum + h.pts, 0);
  if (hits.some((h) => h.sev === 'critical')) score = Math.min(score, 45);
  score = Math.max(0, score);
  const [grade, verdict] = gradeOf(score);
  lastAudit = { score, grade, count: hits.length };

  liveScore.innerHTML = `${score}<span>/100</span>`;
  liveScore.className = `score ${score >= 85 ? 'score-good' : score < 60 ? 'score-bad' : ''}`;
  liveGrade.textContent = grade;
  liveVerdict.textContent = verdict;

  if (hits.length === 0) {
    findingsList.innerHTML = '<li class="finding-ok">Zero anti-slop defects detected in current snippet.</li>';
  } else {
    findingsList.innerHTML = hits
      .map((h) => `<li class="sev-${h.sev}"><strong class="mono">${h.id}</strong> · ${h.label} <span class="mono subtle">(-${h.pts})</span></li>`)
      .join('');
  }
}

codeInput.value = SLOP_SAMPLE;
codeInput.addEventListener('input', runLiveScan);
document.getElementById('load-slop').addEventListener('click', () => { codeInput.value = SLOP_SAMPLE; runLiveScan(); notify('Loaded Slop Fixture'); });
document.getElementById('load-craft').addEventListener('click', () => { codeInput.value = CRAFT_SAMPLE; runLiveScan(); notify('Loaded Craft Fixture'); });
document.getElementById('clear-input').addEventListener('click', () => { codeInput.value = ''; runLiveScan(); });
document.getElementById('copy-share-card').addEventListener('click', () => {
  const card = `Russells-Viber Anti-Slop Audit: ${lastAudit.score}/100 (${lastAudit.grade}) · ${lastAudit.count} defect(s) caught.\nnpx russells-viber init`;
  copyText(card, 'Copied share card ✓');
});
runLiveScan();

// 10-Style Matrix
const styleGrid = document.getElementById('style-grid');
const selectedName = document.getElementById('selected-style-name');
const demoAnchor = document.getElementById('demo-anchor');
const sliceDemo = document.getElementById('slice-demo');
const tokenOut = document.getElementById('token-json-out');
let activeStyle = STYLES[0];

function selectStyle(style) {
  activeStyle = style;
  selectedName.textContent = style.name.toUpperCase();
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
  styleGrid.querySelectorAll('.style-card').forEach((el) => {
    el.classList.toggle('active', el.dataset.id === style.id);
  });
}

STYLES.forEach((s) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'style-card';
  btn.dataset.id = s.id;
  btn.style.setProperty('--s-canvas', s.canvas);
  btn.style.setProperty('--s-ink', s.ink);
  btn.style.setProperty('--s-accent', s.accent);
  btn.innerHTML = `<strong>${s.name}</strong><span>${s.anchor}</span><div class="swatches"><i style="background:${s.canvas}"></i><i style="background:${s.surface}"></i><i style="background:${s.ink}"></i><i style="background:${s.accent}"></i></div>`;
  btn.addEventListener('click', () => selectStyle(s));
  styleGrid.appendChild(btn);
});
selectStyle(STYLES[0]);

document.getElementById('copy-style-tokens').addEventListener('click', () => copyText(tokenOut.textContent, 'Copied tokens.json ✓'));
document.getElementById('demo-action-btn').addEventListener('click', () => notify(`Checkpoint tagged in ${activeStyle.name}`));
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
  notify('Restored Braun / Swiss default');
});

// Protocol Arsenal
const protocolGrid = document.getElementById('protocol-grid');
const protocolSearch = document.getElementById('protocol-search');
let originFilter = 'all';
let phaseFilter = 'all';

function renderProtocols() {
  const q = protocolSearch.value.trim().toLowerCase();
  const filtered = PROTOCOLS.filter((p) => {
    if (originFilter !== 'all' && p.origin !== originFilter) return false;
    if (phaseFilter !== 'all' && p.phase !== phaseFilter) return false;
    if (!q) return true;
    return `${p.id} ${p.title} ${p.when} ${p.prompt}`.toLowerCase().includes(q);
  });

  if (filtered.length === 0) {
    protocolGrid.innerHTML = '<div class="panel" style="padding:16px;font-family:var(--mono);font-size:12px;">No protocols match that filter.</div>';
    return;
  }

  protocolGrid.innerHTML = '';
  filtered.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'proto-card';
    const tagCls = p.origin === 'anti-slop' ? 'proto-tag-as' : 'proto-tag-vl';
    card.innerHTML = `
      <div class="proto-top"><span>${p.phase.toUpperCase()}</span><span class="${tagCls}">${p.origin.toUpperCase()}</span></div>
      <h3>${p.title}</h3>
      <p class="proto-when">${p.when}</p>
      <p class="proto-text">${p.prompt}</p>
      <button type="button" class="btn btn-sm">Copy Prompt</button>
    `;
    card.querySelector('button').addEventListener('click', () => copyText(p.prompt, `Copied: ${p.id}`));
    protocolGrid.appendChild(card);
  });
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
