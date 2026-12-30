// Single source of truth for all 38 unified protocols:
// 22 High-Velocity Execution Protocols + 16 Anti-Slop Manifesto Protocols.

export const PHASES = [
  { id: 'kickoff', label: '01 · Kickoff & Architecture' },
  { id: 'taste', label: '02 · Anti-Slop Taste & Design' },
  { id: 'swarm', label: '03 · Parallel Execution & Swarm' },
  { id: 'engineering', label: '04 · Engineering Depth & State' },
  { id: 'gauntlet', label: '05 · Gauntlet QA & Council' },
  { id: 'safety', label: '06 · Safety, Speed & Handoff' },
];

export const PROTOCOLS = [
  // ── 01 · KICKOFF & ARCHITECTURE ──────────────────────────────────────
  {
    id: 'master-orchestrator',
    phase: 'kickoff',
    origin: 'velocity',
    title: 'The Master Orchestrator Kickoff',
    when: 'Starting any medium-to-large app, game, or multi-file project.',
    prompt: 'Act as my Master Orchestrator. Do not write everything in one tangled pass. Break this project into independent workstreams: (1) Core Architecture & Logic, (2) UI & Visual Polish, (3) Assets/Content, and (4) QA & Testing. Define the interfaces between them first, execute independent workstreams in parallel where possible, and only merge verified changes into main. Give me a one-line status update whenever a workstream finishes.',
  },
  {
    id: 'greybox-first',
    phase: 'kickoff',
    origin: 'velocity',
    title: 'Greybox First, Ban Cosmetics',
    when: 'Stopping agents from wasting tokens on gradients and fluff before mechanics work.',
    prompt: 'Build the core functional loop first using plain, ugly greybox placeholders. Do NOT spend time on animations, custom styling, particle effects, or cosmetic polish until I test the core flow, confirm the layout/scale feels right, and explicitly unlock the visual pass.',
  },
  {
    id: 'memory-anchor',
    phase: 'kickoff',
    origin: 'velocity',
    title: 'Context-Window Memory Anchor',
    when: 'Long builds where the AI forgets early requirements or reverts past fixes.',
    prompt: 'Create and maintain three lightweight files in the project root: goal.md (locked requirements, architecture rules, and style constraints), todo.md (active backlog), and done.md (completed milestones). Before making any major edit, re-read goal.md so you never drift or regress earlier decisions. Update todo.md and done.md after every completed step.',
  },
  {
    id: 'big-yap',
    phase: 'kickoff',
    origin: 'velocity',
    title: 'The "Big Yap" Spec Decomposer',
    when: 'Turning a messy voice note or brain dump into a crisp engineering plan.',
    prompt: 'I am about to dump a raw, unstructured list of ideas for this project. Extract every concrete requirement, flag contradictions or missing decisions, group them into prioritized milestones (MVP first, polish second), and wait for my green light before writing code.',
  },
  {
    id: 'taste-vector',
    phase: 'kickoff',
    origin: 'anti-slop',
    title: '5-Line Taste Calibration Vector',
    when: 'Locking concrete aesthetic tie-breakers into goal.md on turn 1.',
    prompt: 'Calibrate your creative instincts to my Taste Vector before building anything: (1) Three products/interfaces I admire & why: [e.g., Linear — razor-sharp density & keyboard speed; Stripe Docs — restraint; Dieter Rams Braun — zero decorative lies]. (2) Two things I hate & why: [e.g., Generic AI dashboards — loud gradients & filler cards; Enterprise bloat — 5 clicks for a 1-click task]. Use this vector as a tie-breaker on every design and copy decision.',
  },
  {
    id: 'pre-mortem',
    phase: 'kickoff',
    origin: 'anti-slop',
    title: '30-Day Pre-Mortem',
    when: 'Before committing to a major feature, API, or database schema.',
    prompt: 'Before writing a single line of code for [feature/architecture], run a Pre-Mortem. Assume we shipped this exactly as described and it failed miserably 30 days later. Give me the 5 most likely root causes—technical, UX, or scope—and propose the cleanest adjustment to prevent each one right now.',
  },

  // ── 02 · ANTI-SLOP TASTE & DESIGN ────────────────────────────────────
  {
    id: 'anti-cliche-blacklist',
    phase: 'taste',
    origin: 'anti-slop',
    title: 'Anti-Cliché Blacklist',
    when: 'Stopping statistical mean collapse on every UI session.',
    prompt: 'Before designing or writing any UI code, lock in this strict Anti-Cliché Blacklist: NO purple/blue/cyan gradients, NO generic dark-mode neon glows, NO 3-equal-column feature card grids, NO marketing fluff words ("Supercharge", "Elevate", "Unlock", "Seamless", "Next-Gen"), NO fake glassmorphism blur-on-blur, and NO Lorem Ipsum. Every visual choice must earn its place through typography, deliberate contrast, whitespace, and hierarchy.',
  },
  {
    id: 'physical-artifact-anchor',
    phase: 'taste',
    origin: 'anti-slop',
    title: 'Physical Artifact Anchor',
    when: 'Transferring real industrial craft into digital UI instead of cloning SaaS templates.',
    prompt: 'Do NOT model this interface after a generic web template. Anchor the entire visual language—grid tension, typography, color restraint, tactile controls, and information density—to [a 1970s Dieter Rams Braun instrument / a Swiss architectural monograph / a Teenage Engineering hardware synth / a Japanese rail timetable]. Translate its physical craft principles into crisp digital UI.',
  },
  {
    id: 'tokens-before-pixels',
    phase: 'taste',
    origin: 'anti-slop',
    title: 'Design-System-Before-Pixels Contract',
    when: 'Preventing 14 shades of gray and arbitrary pixel sprawl.',
    prompt: 'Before building a single product screen, create tokens.json defining the exact typographic scale (max 2 font families), surface hierarchy (canvas, surface, recessed), 1 primary accent color, 1 semantic danger/success pair, spacing scale, and border radius rules. Ban arbitrary one-off hex colors or magic pixel numbers across the codebase.',
  },
  {
    id: 'ten-style-matrix',
    phase: 'taste',
    origin: 'velocity',
    title: '10-Style Vertical Slice Matrix',
    when: 'Finding an unmistakable aesthetic before styling an entire app.',
    prompt: 'Do not style the whole project yet. Take one small vertical slice ([1 key screen / 1 hero component]) and generate 8 to 10 genuinely distinct visual directions—ranging from minimal and utilitarian to bold and stylized. Label each with its technical design/art-style name so I can pick a winner and lock it in.',
  },
  {
    id: 'permanent-style-lock',
    phase: 'taste',
    origin: 'velocity',
    title: 'Permanent Style Lock',
    when: 'Eliminating visual drift once you nail the look.',
    prompt: 'We nailed the visual direction on this last iteration. Extract its exact design tokens—palette, typography, spacing, lighting/material rules, and motion feel—into style_guide.md and tokens.json. Treat this as permanent law for every future screen, component, or asset unless I explicitly override it.',
  },
  {
    id: 'ui-subtraction',
    phase: 'taste',
    origin: 'anti-slop',
    title: '30% UI Subtraction Pass',
    when: 'Stripping visual noise after an additive AI build.',
    prompt: 'Run a ruthless 30% Subtraction Pass on this screen. Remove at least 30% of visual elements—redundant labels, unnecessary borders, competing badges, decorative icons, and helper text an intuitive layout does not need—WITHOUT removing a single user capability. Let spacing, alignment, and typography carry the weight.',
  },
  {
    id: 'tactile-feel-100ms',
    phase: 'taste',
    origin: 'anti-slop',
    title: '100ms Tactile Feel & Motion Pass',
    when: 'Upgrading functional UI to responsive, crisp software.',
    prompt: 'Run a dedicated Tactile Feel Pass: (1) add optimistic UI updates (<100ms perceived latency), (2) add subtle micro-transitions with crisp easing (no sluggish bounces), (3) match skeleton geometry to eliminate layout shift, and (4) wire keyboard-first power shortcuts (Esc to close, Cmd/Ctrl+K or / to search, Enter to confirm).',
  },
  {
    id: 'ab-asset-picker',
    phase: 'taste',
    origin: 'velocity',
    title: 'Side-by-Side A/B Asset Picker',
    when: 'Choosing copy, palettes, sound effects, or animations rapidly.',
    prompt: 'Generate 4 distinct variants for [sound effect / UI treatment / micro-copy / animation]—ranging from subtle to punchy—and present them side-by-side with labels (V1–V4). Once I pick a primary and secondary variant, wire them in with clean variation.',
  },

  // ── 03 · PARALLEL EXECUTION & SWARM ──────────────────────────────────
  {
    id: 'component-swarm',
    phase: 'swarm',
    origin: 'velocity',
    title: 'Component Swarm Directive',
    when: 'Building complex multi-part features with strict separation of concerns.',
    prompt: 'Split this feature into self-contained components with strict boundaries—one track for data/state, one for core logic, one for UI/controls, and one for edge-case tests. Work through them in parallel without letting one component bloat into another, then wire them together and verify end-to-end.',
  },
  {
    id: 'bottleneck-killer',
    phase: 'swarm',
    origin: 'velocity',
    title: 'The Bottleneck Killer',
    when: 'An agent is over-engineering one minor detail while the build stalls.',
    prompt: 'Stop spending cycles on [stalled task/detail]. Ship a clean, working stub for it right now so the rest of the app is unblocked, log the polish item in todo.md, and move immediately to getting a runnable end-to-end build in front of me.',
  },
  {
    id: 'showroom-view',
    phase: 'swarm',
    origin: 'velocity',
    title: 'Live Showroom View',
    when: 'Reviewing batches of components, cards, or assets on one screen.',
    prompt: 'Create a dedicated /showroom route (or standalone test scene) that renders every newly created component, variant, or asset side-by-side on one clean screen with labels. Every batch of 5 items, add them to the showroom so I can inspect consistency, proportions, and alignment in seconds.',
  },
  {
    id: 'notepad-mode',
    phase: 'swarm',
    origin: 'velocity',
    title: 'Passive Notepad Mode',
    when: 'Brainstorming freely without triggering premature code edits.',
    prompt: 'Enter Notepad Mode. For my next messages, do NOT edit any files or execute code. Just capture, clean up, and organize my ideas into a structured backlog grouped by topic. Stay in Notepad Mode until I explicitly say: "Exit Notepad Mode and execute."',
  },
  {
    id: 'dev-tuning-panel',
    phase: 'swarm',
    origin: 'velocity',
    title: 'Interactive ~ Dev Tuning Panel',
    when: 'Eliminating 15 back-and-forth prompts for spacing, speed, or lighting tweaks.',
    prompt: 'Add a toggleable Dev/Debug Panel overlay (hotkey: ~) with live sliders, toggles, and trigger buttons for [lighting, animation speed, physics weights, density, and test events]. Include a "Copy Current Settings as JSON" button so I can dial in the exact feel myself and hand you the numbers.',
  },
  {
    id: 'additive-only',
    phase: 'swarm',
    origin: 'velocity',
    title: 'Additive-Only Upgrade Rule',
    when: 'Expanding variety without accidentally deleting working items.',
    prompt: 'Add these new [items / templates / features] to expand variety. STRICT RULE: Do NOT delete, overwrite, or weaken the existing working ones—append the new additions alongside what already works.',
  },

  // ── 04 · ENGINEERING DEPTH & STATE ───────────────────────────────────
  {
    id: 'zero-dead-click',
    phase: 'engineering',
    origin: 'anti-slop',
    title: 'Zero-Dead-Click Contract',
    when: 'Eliminating fake buttons and Potemkin village toolbars.',
    prompt: 'Enforce a strict Zero-Dead-Click Contract: every button, tab, filter, link, and menu item rendered in the UI MUST perform a real state change, navigation, or visible action. If a feature is not built yet, DO NOT render a fake or disabled placeholder button—wire it end-to-end or omit it until its milestone.',
  },
  {
    id: 'realistic-seed-data',
    phase: 'engineering',
    origin: 'anti-slop',
    title: 'Realistic Seed-Data Law',
    when: 'Exposing truncation, wrapping, and visual density defects early.',
    prompt: 'Never use placeholder names ("John Doe", "Acme Corp", "Test 1"). Generate a domain-authentic seed dataset with natural entropy: uneven title lengths, real-feeling dates, mixed statuses (overdue, in-review, archived, edge-case), and believable numbers. Design the UI to stay sharp with messy real-world data.',
  },
  {
    id: 'living-invariants',
    phase: 'engineering',
    origin: 'anti-slop',
    title: 'Living Invariants Bible',
    when: 'Preventing turn-40 edits from breaking turn-3 architectural laws.',
    prompt: 'Maintain INVARIANTS.md with the unbreakable architectural laws of this project (single source of truth, validation boundaries, precision rules, performance budgets, security constraints). Before any non-trivial edit, check your plan against INVARIANTS.md and flag any conflict before writing code.',
  },
  {
    id: 'blast-radius-diff',
    phase: 'engineering',
    origin: 'anti-slop',
    title: 'Surgical Diff & Blast-Radius Plan',
    when: 'Preventing wholesale file rewrites during targeted bug fixes.',
    prompt: 'Before modifying code, output a 3-part Blast-Radius Plan: (1) exact files and functions you will touch, (2) adjacent features or state that could be affected, and (3) exact test/check you will run to prove no regression occurred. Make the smallest surgical edit possible.',
  },
  {
    id: 'late-state-emulator',
    phase: 'engineering',
    origin: 'velocity',
    title: 'Late-State / Edge-Case Emulator',
    when: 'Testing heavy loads or late-game states without 20 minutes of clicking.',
    prompt: 'Build a one-click test preset that drops me straight into [late-game round 20 / a 10,000-row dataset / an edge-case error state] so I can immediately verify scaling, performance, and UX balance under real pressure.',
  },
  {
    id: 'token-roi-audit',
    phase: 'engineering',
    origin: 'anti-slop',
    title: 'Token-ROI Audit',
    when: 'Stopping yourself from spending 80% of tokens on a login screen.',
    prompt: 'Audit our remaining backlog by Token-ROI. Bucket every task into: (A) Core Differentiator, (B) Essential Plumbing, and (C) Premature Polish. Cut or defer Bucket C ruthlessly and recommend the single highest-leverage Bucket A move next.',
  },

  // ── 05 · GAUNTLET QA & COUNCIL ───────────────────────────────────────
  {
    id: 'gauntlet-loop',
    phase: 'gauntlet',
    origin: 'velocity',
    title: 'Fresh-Agent Blind QA ("Gauntlet Loop")',
    when: 'Breaking confirmation bias with an isolated second reviewer.',
    prompt: 'Build [feature/screen], capture a live preview or screenshot, and evaluate it in a fresh context with zero chat history as a brand-new senior reviewer. List every visual, proportional, or usability flaw against [target standard]. Fix all critical flaws and repeat until a blind review finds zero glaring defects (max 3 rounds).',
  },
  {
    id: 'adversarial-council',
    phase: 'gauntlet',
    origin: 'anti-slop',
    title: '3-Persona Adversarial Council',
    when: 'Before shipping any major milestone or landing page.',
    prompt: 'Convene a 3-Persona Adversarial Council to tear this build apart: (1) Ruthless Design Director (hierarchy, clichés, spacing, typography), (2) Skeptical First-Time User (confusing labels, hidden actions, friction), and (3) Principal Engineer (brittle state, security leaks, bottlenecks). Present only their top 6 high-impact consensus fixes, then execute them immediately.',
  },
  {
    id: 'anti-sycophancy',
    phase: 'gauntlet',
    origin: 'velocity',
    title: 'Anti-Sycophancy Brutal Audit',
    when: 'Cutting through polite encouragement when output feels mediocre.',
    prompt: 'Drop the encouragement completely. Act as a ruthless product director reviewing this build for the first time. Give an honest score out of 10—no grade inflation—name the top 5 things making it feel amateur right now, and give the exact fixes that move the score up fastest.',
  },
  {
    id: 'chaos-monkey',
    phase: 'gauntlet',
    origin: 'anti-slop',
    title: 'Chaos-Monkey 6-State Torture Pass',
    when: 'Stress-testing beyond the happy path.',
    prompt: 'Switch into Chaos-Monkey QA mode. Torture every flow against 6 hostile conditions: (1) empty state, (2) 5,000-item overflow, (3) 120-character unbroken strings and Unicode, (4) rapid double-click submit, (5) offline/failed network, and (6) 375px narrow mobile viewport. Fix every crash, unhandled promise, or layout collapse.',
  },
  {
    id: 'closed-loop-inspect',
    phase: 'gauntlet',
    origin: 'anti-slop',
    title: 'Closed-Loop Build-Run-Inspect',
    when: 'Replacing "this should work" with real verified execution.',
    prompt: 'Never tell me "this should work." After changes, run the build, launch locally, execute a real user journey, capture console/runtime errors, and inspect rendered output at both desktop and mobile widths. Fix defects in a closed loop before reporting only what you actually verified.',
  },
  {
    id: 'self-diagnosis',
    phase: 'gauntlet',
    origin: 'velocity',
    title: '"Look at Your Own Output" Self-Diagnosis',
    when: 'Stopping blind regeneration loops on stubborn visual/structural bugs.',
    prompt: 'Stop regenerating blindly. Inspect your latest output closely and specify what is wrong with [element]. First state the real-world design, geometry, or anatomy rules governing how this should look and behave—then rebuild following those rules.',
  },
  {
    id: 'competitive-benchmark',
    phase: 'gauntlet',
    origin: 'velocity',
    title: 'Competitive Benchmark ("Getting Mogged")',
    when: 'Raising the bar immediately with real reference screenshots.',
    prompt: 'Compare our current build against this sharper reference product. Break down specifically why the reference feels higher quality—spacing, contrast, typography, information hierarchy, micro-interactions—and apply those principles to upgrade our implementation without cloning it.',
  },
  {
    id: 'blind-spot-audit',
    phase: 'gauntlet',
    origin: 'velocity',
    title: 'Cross-Project Blind-Spot Audit',
    when: 'Turning recurring agent mistakes into permanent NEVER_AGAIN.md rules.',
    prompt: 'Review our last several iterations and identify the 5 mistakes you keep repeating. Turn them into a permanent "Never Do This Again" checklist inside NEVER_AGAIN.md and verify against it before every future delivery.',
  },

  // ── 06 · SAFETY, SPEED & HANDOFF ─────────────────────────────────────
  {
    id: 'precook-checkpoint',
    phase: 'safety',
    origin: 'velocity',
    title: 'Precook Git Checkpoint',
    when: 'Trying risky refactors or wild experiments with zero fear.',
    prompt: 'Before touching anything, run `viber precook [feature]` (or create a clean Git tag `precook-[feature]`) as an instant rollback point. Now try [experiment]. If it degrades performance, breaks the core loop, or looks worse, revert cleanly.',
  },
  {
    id: 'baton-handoff',
    phase: 'safety',
    origin: 'anti-slop',
    title: 'Baton-Handoff Session Reset',
    when: 'Resetting a bloated 60+ turn session cleanly without losing momentum.',
    prompt: 'Write a crisp HANDOFF.md (under 400 words) designed to boot a brand-new AI session with zero momentum loss: (1) current working state and file map, (2) active architectural invariants, (3) known landmines to avoid, and (4) the exact next 3 priorities. Exclude trial-and-error history.',
  },
  {
    id: 'perf-bloat-purge',
    phase: 'safety',
    origin: 'velocity',
    title: 'Emergency Performance & Bloat Purge',
    when: 'A fast-moving build starts lagging or drowning in dead code.',
    prompt: 'Pause all new features and run a performance pass. Profile frame drops, memory leaks, or slow loads. Remove unused assets, dead code, and unnecessary listeners, add virtualization/LOD where warranted, and report before-and-after measurements.',
  },
  {
    id: 'hardware-privacy-guardrail',
    phase: 'safety',
    origin: 'velocity',
    title: 'Hardware & Privacy Guardrail',
    when: 'Running local agents, streaming, or screen-sharing safely.',
    prompt: 'Standing workspace rules: (1) Scale local background processes gradually and stop orphaned processes on CPU/RAM spikes; (2) Never print API keys, auth tokens, local IPs, or secrets to logs, terminal, or UI; (3) Confirm before destructive deletions outside build caches.',
  },
  {
    id: 'walkthrough-triage',
    phase: 'safety',
    origin: 'velocity',
    title: 'Live Walkthrough Bug Triage',
    when: 'Turning raw playtest/user notes into prioritized fixes.',
    prompt: 'Convert these raw walkthrough notes into a numbered fix list ordered by severity (blockers first, feel/polish second). Fix them in one clean pass, verify adjacent flows still work, and launch the updated build for re-testing.',
  },
];

export function findProtocol(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return null;
  const exact = PROTOCOLS.find((p) => p.id === q);
  if (exact) return exact;
  return PROTOCOLS.find(
    (p) =>
      p.id.includes(q) ||
      p.title.toLowerCase().includes(q) ||
      p.when.toLowerCase().includes(q),
  ) || null;
}

export function searchProtocols(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return PROTOCOLS;
  return PROTOCOLS.filter(
    (p) =>
      p.id.includes(q) ||
      p.phase.includes(q) ||
      p.origin.includes(q) ||
      p.title.toLowerCase().includes(q) ||
      p.when.toLowerCase().includes(q) ||
      p.prompt.toLowerCase().includes(q),
  );
}
