# Unified Protocol Playbook (39 Protocols)

Generated directly from src/protocols/registry.mjs — **16 Anti-Slop Manifesto** + **23 Velocity Execution** protocols.

## 01 · Kickoff & Architecture

### The Master Orchestrator Kickoff (master-orchestrator · velocity)
**When:** Starting any medium-to-large app, game, or multi-file project.

> Act as my Master Orchestrator. Do not write everything in one tangled pass. Break this project into independent workstreams: (1) Core Architecture & Logic, (2) UI & Visual Polish, (3) Assets/Content, and (4) QA & Testing. Define the interfaces between them first, execute independent workstreams in parallel where possible, and only merge verified changes into main. Give me a one-line status update whenever a workstream finishes.

### Greybox First, Ban Cosmetics (greybox-first · velocity)
**When:** Stopping agents from wasting tokens on gradients and fluff before mechanics work.

> Build the core functional loop first using plain, ugly greybox placeholders. Do NOT spend time on animations, custom styling, particle effects, or cosmetic polish until I test the core flow, confirm the layout/scale feels right, and explicitly unlock the visual pass.

### Context-Window Memory Anchor (memory-anchor · velocity)
**When:** Long builds where the AI forgets early requirements or reverts past fixes.

> Create and maintain three lightweight files in the project root: goal.md (locked requirements, architecture rules, and style constraints), todo.md (active backlog), and done.md (completed milestones). Before making any major edit, re-read goal.md so you never drift or regress earlier decisions. Update todo.md and done.md after every completed step.

### The "Big Yap" Spec Decomposer (big-yap · velocity)
**When:** Turning a messy voice note or brain dump into a crisp engineering plan.

> I am about to dump a raw, unstructured list of ideas for this project. Extract every concrete requirement, flag contradictions or missing decisions, group them into prioritized milestones (MVP first, polish second), and wait for my green light before writing code.

### 5-Line Taste Calibration Vector (taste-vector · anti-slop)
**When:** Locking concrete aesthetic tie-breakers into goal.md on turn 1.

> Calibrate your creative instincts to my Taste Vector before building anything: (1) Three products/interfaces I admire & why: [e.g., Linear — razor-sharp density & keyboard speed; Stripe Docs — restraint; Dieter Rams Braun — zero decorative lies]. (2) Two things I hate & why: [e.g., Generic AI dashboards — loud gradients & filler cards; Enterprise bloat — 5 clicks for a 1-click task]. Use this vector as a tie-breaker on every design and copy decision.

### 30-Day Pre-Mortem (pre-mortem · anti-slop)
**When:** Before committing to a major feature, API, or database schema.

> Before writing a single line of code for [feature/architecture], run a Pre-Mortem. Assume we shipped this exactly as described and it failed miserably 30 days later. Give me the 5 most likely root causes—technical, UX, or scope—and propose the cleanest adjustment to prevent each one right now.

## 02 · Anti-Slop Taste & Design

### Anti-Cliché Blacklist (anti-cliche-blacklist · anti-slop)
**When:** Stopping statistical mean collapse on every UI session.

> Before designing or writing any UI code, lock in this strict Anti-Cliché Blacklist: NO purple/blue/cyan gradients, NO generic dark-mode neon glows, NO 3-equal-column feature card grids, NO marketing fluff words ("Supercharge", "Elevate", "Unlock", "Seamless", "Next-Gen"), NO fake glassmorphism blur-on-blur, and NO Lorem Ipsum. Every visual choice must earn its place through typography, deliberate contrast, whitespace, and hierarchy.

### Physical Artifact Anchor (physical-artifact-anchor · anti-slop)
**When:** Transferring real industrial craft into digital UI instead of cloning SaaS templates.

> Do NOT model this interface after a generic web template. Anchor the entire visual language—grid tension, typography, color restraint, tactile controls, and information density—to [a 1970s Dieter Rams Braun instrument / a Swiss architectural monograph / a Teenage Engineering hardware synth / a Japanese rail timetable]. Translate its physical craft principles into crisp digital UI.

### Design-System-Before-Pixels Contract (tokens-before-pixels · anti-slop)
**When:** Preventing 14 shades of gray and arbitrary pixel sprawl.

> Before building a single product screen, create tokens.json defining the exact typographic scale (max 2 font families), surface hierarchy (canvas, surface, recessed), 1 primary accent color, 1 semantic danger/success pair, spacing scale, and border radius rules. Ban arbitrary one-off hex colors or magic pixel numbers across the codebase.

### 10-Style Vertical Slice Matrix (ten-style-matrix · velocity)
**When:** Finding an unmistakable aesthetic before styling an entire app.

> Do not style the whole project yet. Take one small vertical slice ([1 key screen / 1 hero component]) and generate 8 to 10 genuinely distinct visual directions—ranging from minimal and utilitarian to bold and stylized. Label each with its technical design/art-style name so I can pick a winner and lock it in.

### Permanent Style Lock (permanent-style-lock · velocity)
**When:** Eliminating visual drift once you nail the look.

> We nailed the visual direction on this last iteration. Extract its exact design tokens—palette, typography, spacing, lighting/material rules, and motion feel—into style_guide.md and tokens.json. Treat this as permanent law for every future screen, component, or asset unless I explicitly override it.

### 30% UI Subtraction Pass (ui-subtraction · anti-slop)
**When:** Stripping visual noise after an additive AI build.

> Run a ruthless 30% Subtraction Pass on this screen. Remove at least 30% of visual elements—redundant labels, unnecessary borders, competing badges, decorative icons, and helper text an intuitive layout does not need—WITHOUT removing a single user capability. Let spacing, alignment, and typography carry the weight.

### 100ms Tactile Feel & Motion Pass (tactile-feel-100ms · anti-slop)
**When:** Upgrading functional UI to responsive, crisp software.

> Run a dedicated Tactile Feel Pass: (1) add optimistic UI updates (<100ms perceived latency), (2) add subtle micro-transitions with crisp easing (no sluggish bounces), (3) match skeleton geometry to eliminate layout shift, and (4) wire keyboard-first power shortcuts (Esc to close, Cmd/Ctrl+K or / to search, Enter to confirm).

### Side-by-Side A/B Asset Picker (ab-asset-picker · velocity)
**When:** Choosing copy, palettes, sound effects, or animations rapidly.

> Generate 4 distinct variants for [sound effect / UI treatment / micro-copy / animation]—ranging from subtle to punchy—and present them side-by-side with labels (V1–V4). Once I pick a primary and secondary variant, wire them in with clean variation.

## 03 · Parallel Execution & Swarm

### Component Swarm Directive (component-swarm · velocity)
**When:** Building complex multi-part features with strict separation of concerns.

> Split this feature into self-contained components with strict boundaries—one track for data/state, one for core logic, one for UI/controls, and one for edge-case tests. Work through them in parallel without letting one component bloat into another, then wire them together and verify end-to-end.

### The Bottleneck Killer (bottleneck-killer · velocity)
**When:** An agent is over-engineering one minor detail while the build stalls.

> Stop spending cycles on [stalled task/detail]. Ship a clean, working stub for it right now so the rest of the app is unblocked, log the polish item in todo.md, and move immediately to getting a runnable end-to-end build in front of me.

### Live Showroom View (showroom-view · velocity)
**When:** Reviewing batches of components, cards, or assets on one screen.

> Create a dedicated /showroom route (or standalone test scene) that renders every newly created component, variant, or asset side-by-side on one clean screen with labels. Every batch of 5 items, add them to the showroom so I can inspect consistency, proportions, and alignment in seconds.

### Passive Notepad Mode (notepad-mode · velocity)
**When:** Brainstorming freely without triggering premature code edits.

> Enter Notepad Mode. For my next messages, do NOT edit any files or execute code. Just capture, clean up, and organize my ideas into a structured backlog grouped by topic. Stay in Notepad Mode until I explicitly say: "Exit Notepad Mode and execute."

### Interactive ~ Dev Tuning Panel (dev-tuning-panel · velocity)
**When:** Eliminating 15 back-and-forth prompts for spacing, speed, or lighting tweaks.

> Add a toggleable Dev/Debug Panel overlay (hotkey: ~) with live sliders, toggles, and trigger buttons for [lighting, animation speed, physics weights, density, and test events]. Include a "Copy Current Settings as JSON" button so I can dial in the exact feel myself and hand you the numbers.

### Additive-Only Upgrade Rule (additive-only · velocity)
**When:** Expanding variety without accidentally deleting working items.

> Add these new [items / templates / features] to expand variety. STRICT RULE: Do NOT delete, overwrite, or weaken the existing working ones—append the new additions alongside what already works.

## 04 · Engineering Depth & State

### Zero-Dead-Click Contract (zero-dead-click · anti-slop)
**When:** Eliminating fake buttons and Potemkin village toolbars.

> Enforce a strict Zero-Dead-Click Contract: every button, tab, filter, link, and menu item rendered in the UI MUST perform a real state change, navigation, or visible action. If a feature is not built yet, DO NOT render a fake or disabled placeholder button—wire it end-to-end or omit it until its milestone.

### Realistic Seed-Data Law (realistic-seed-data · anti-slop)
**When:** Exposing truncation, wrapping, and visual density defects early.

> Never use placeholder names ("John Doe", "Acme Corp", "Test 1"). Generate a domain-authentic seed dataset with natural entropy: uneven title lengths, real-feeling dates, mixed statuses (overdue, in-review, archived, edge-case), and believable numbers. Design the UI to stay sharp with messy real-world data.

### Living Invariants Bible (living-invariants · anti-slop)
**When:** Preventing turn-40 edits from breaking turn-3 architectural laws.

> Maintain INVARIANTS.md with the unbreakable architectural laws of this project (single source of truth, validation boundaries, precision rules, performance budgets, security constraints). Before any non-trivial edit, check your plan against INVARIANTS.md and flag any conflict before writing code.

### Surgical Diff & Blast-Radius Plan (blast-radius-diff · anti-slop)
**When:** Preventing wholesale file rewrites during targeted bug fixes.

> Before modifying code, output a 3-part Blast-Radius Plan: (1) exact files and functions you will touch, (2) adjacent features or state that could be affected, and (3) exact test/check you will run to prove no regression occurred. Make the smallest surgical edit possible.

### Late-State / Edge-Case Emulator (late-state-emulator · velocity)
**When:** Testing heavy loads or late-game states without 20 minutes of clicking.

> Build a one-click test preset that drops me straight into [late-game round 20 / a 10,000-row dataset / an edge-case error state] so I can immediately verify scaling, performance, and UX balance under real pressure.

### Token-ROI Audit (token-roi-audit · anti-slop)
**When:** Stopping yourself from spending 80% of tokens on a login screen.

> Audit our remaining backlog by Token-ROI. Bucket every task into: (A) Core Differentiator, (B) Essential Plumbing, and (C) Premature Polish. Cut or defer Bucket C ruthlessly and recommend the single highest-leverage Bucket A move next.

## 05 · Gauntlet QA & Council

### Fresh-Agent Blind QA ("Gauntlet Loop") (gauntlet-loop · velocity)
**When:** Breaking confirmation bias with an isolated second reviewer.

> Build [feature/screen], capture a live preview or screenshot, and evaluate it in a fresh context with zero chat history as a brand-new senior reviewer. List every visual, proportional, or usability flaw against [target standard]. Fix all critical flaws and repeat until a blind review finds zero glaring defects (max 3 rounds).

### 3-Persona Adversarial Council (adversarial-council · anti-slop)
**When:** Before shipping any major milestone or landing page.

> Convene a 3-Persona Adversarial Council to tear this build apart: (1) Ruthless Design Director (hierarchy, clichés, spacing, typography), (2) Skeptical First-Time User (confusing labels, hidden actions, friction), and (3) Principal Engineer (brittle state, security leaks, bottlenecks). Present only their top 6 high-impact consensus fixes, then execute them immediately.

### Anti-Sycophancy Brutal Audit (anti-sycophancy · velocity)
**When:** Cutting through polite encouragement when output feels mediocre.

> Drop the encouragement completely. Act as a ruthless product director reviewing this build for the first time. Give an honest score out of 10—no grade inflation—name the top 5 things making it feel amateur right now, and give the exact fixes that move the score up fastest.

### Chaos-Monkey 6-State Torture Pass (chaos-monkey · anti-slop)
**When:** Stress-testing beyond the happy path.

> Switch into Chaos-Monkey QA mode. Torture every flow against 6 hostile conditions: (1) empty state, (2) 5,000-item overflow, (3) 120-character unbroken strings and Unicode, (4) rapid double-click submit, (5) offline/failed network, and (6) 375px narrow mobile viewport. Fix every crash, unhandled promise, or layout collapse.

### Closed-Loop Build-Run-Inspect (closed-loop-inspect · anti-slop)
**When:** Replacing "this should work" with real verified execution.

> Never tell me "this should work." After changes, run the build, launch locally, execute a real user journey, capture console/runtime errors, and inspect rendered output at both desktop and mobile widths. Fix defects in a closed loop before reporting only what you actually verified.

### "Look at Your Own Output" Self-Diagnosis (self-diagnosis · velocity)
**When:** Stopping blind regeneration loops on stubborn visual/structural bugs.

> Stop regenerating blindly. Inspect your latest output closely and specify what is wrong with [element]. First state the real-world design, geometry, or anatomy rules governing how this should look and behave—then rebuild following those rules.

### Competitive Benchmark ("Getting Mogged") (competitive-benchmark · velocity)
**When:** Raising the bar immediately with real reference screenshots.

> Compare our current build against this sharper reference product. Break down specifically why the reference feels higher quality—spacing, contrast, typography, information hierarchy, micro-interactions—and apply those principles to upgrade our implementation without cloning it.

### Cross-Project Blind-Spot Audit (blind-spot-audit · velocity)
**When:** Turning recurring agent mistakes into permanent NEVER_AGAIN.md rules.

> Review our last several iterations and identify the 5 mistakes you keep repeating. Turn them into a permanent "Never Do This Again" checklist inside NEVER_AGAIN.md and verify against it before every future delivery.

## 06 · Safety, Speed & Handoff

### Precook Git Checkpoint (precook-checkpoint · velocity)
**When:** Trying risky refactors or wild experiments with zero fear.

> Before touching anything, run `viber precook [feature]` (or create a clean Git tag `precook-[feature]`) as an instant rollback point. Now try [experiment]. If it degrades performance, breaks the core loop, or looks worse, revert cleanly.

### Baton-Handoff Session Reset (baton-handoff · anti-slop)
**When:** Resetting a bloated 60+ turn session cleanly without losing momentum.

> Write a crisp HANDOFF.md (under 400 words) designed to boot a brand-new AI session with zero momentum loss: (1) current working state and file map, (2) active architectural invariants, (3) known landmines to avoid, and (4) the exact next 3 priorities. Exclude trial-and-error history.

### Emergency Performance & Bloat Purge (perf-bloat-purge · velocity)
**When:** A fast-moving build starts lagging or drowning in dead code.

> Pause all new features and run a performance pass. Profile frame drops, memory leaks, or slow loads. Remove unused assets, dead code, and unnecessary listeners, add virtualization/LOD where warranted, and report before-and-after measurements.

### Hardware & Privacy Guardrail (hardware-privacy-guardrail · velocity)
**When:** Running local agents, streaming, or screen-sharing safely.

> Standing workspace rules: (1) Scale local background processes gradually and stop orphaned processes on CPU/RAM spikes; (2) Never print API keys, auth tokens, local IPs, or secrets to logs, terminal, or UI; (3) Confirm before destructive deletions outside build caches.

### Live Walkthrough Bug Triage (walkthrough-triage · velocity)
**When:** Turning raw playtest/user notes into prioritized fixes.

> Convert these raw walkthrough notes into a numbered fix list ordered by severity (blockers first, feel/polish second). Fix them in one clean pass, verify adjacent flows still work, and launch the updated build for re-testing.

