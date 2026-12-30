# Unified Protocol Codex (58 Protocols)

Generated directly from `src/protocols/registry.mjs` — **23 Velocity** + **17 Anti-Slop** + **9 Slop-Slayer** + **5 Beyond-Human-Dev** + **4 Final-Boss**.

## 01 · Kickoff & Architecture

### The Master Orchestrator Kickoff (`master-orchestrator` · // `Air-Traffic-Control`)
**When:** Starting any medium-to-large app, game, or multi-file project.

> Act as my Master Orchestrator. Do not write everything in one tangled pass. Break this project into independent workstreams: (1) Core Architecture & Logic, (2) UI & Visual Polish, (3) Assets/Content, and (4) QA & Testing. Define the interfaces between them first, execute independent workstreams in parallel where possible, and only merge verified changes into main. Give me a one-line status update whenever a workstream finishes.

### Greybox First, Ban Cosmetics (`greybox-first` · // `Operation Ugly-Box-First`)
**When:** Stopping agents from wasting tokens on gradients and fluff before mechanics work.

> Build the core functional loop first using plain, ugly greybox placeholders. Do NOT spend time on animations, custom styling, particle effects, or cosmetic polish until I test the core flow, confirm the layout/scale feels right, and explicitly unlock the visual pass.

### Context-Window Memory Anchor (`memory-anchor` · // `Goldfish-Brain-Cure`)
**When:** Long builds where the AI forgets early requirements or reverts past fixes.

> Create and maintain three lightweight files in the project root: goal.md (locked requirements, architecture rules, and style constraints), todo.md (active backlog), and done.md (completed milestones). Before making any major edit, re-read goal.md so you never drift or regress earlier decisions. Update todo.md and done.md after every completed step.

### The "Big Yap" Spec Decomposer (`big-yap` · // `Yap-To-Blueprint-Shredder`)
**When:** Turning a messy voice note or brain dump into a crisp engineering plan.

> I am about to dump a raw, unstructured list of ideas for this project. Extract every concrete requirement, flag contradictions or missing decisions, group them into prioritized milestones (MVP first, polish second), and wait for my green light before writing code.

### 5-Line Taste Calibration Vector (`taste-vector` · // `Vibe-Compass-Calibration`)
**When:** Locking concrete aesthetic tie-breakers into goal.md on turn 1.

> Calibrate your creative instincts to my Taste Vector before building anything: (1) Three products/interfaces I admire & why: [e.g., Linear — razor-sharp density & keyboard speed; Stripe Docs — restraint; Dieter Rams Braun — zero decorative lies]. (2) Two things I hate & why: [e.g., Generic AI dashboards — loud gradients & filler cards; Enterprise bloat — 5 clicks for a 1-click task]. Use this vector as a tie-breaker on every design and copy decision.

### 30-Day Pre-Mortem (`pre-mortem` · // `Time-Machine-Autopsy`)
**When:** Before committing to a major feature, API, or database schema.

> Before writing a single line of code for [feature/architecture], run a Pre-Mortem. Assume we shipped this exactly as described and it failed miserably 30 days later. Give me the 5 most likely root causes—technical, UX, or scope—and propose the cleanest adjustment to prevent each one right now.

## 02 · Anti-Slop Taste & Design

### Anti-Cliché Blacklist (`anti-cliche-blacklist` · // `Purple-Gradient-Restraining-Order`)
**When:** Stopping statistical mean collapse on every UI session.

> Before designing or writing any UI code, lock in this strict Anti-Cliché Blacklist: NO purple/blue/cyan gradients, NO generic dark-mode neon glows, NO 3-equal-column feature card grids, NO marketing fluff words ("Supercharge", "Elevate", "Unlock", "Seamless", "Next-Gen"), NO fake glassmorphism blur-on-blur, and NO Lorem Ipsum. Every visual choice must earn its place through typography, deliberate contrast, whitespace, and hierarchy.

### Physical Artifact Anchor (`physical-artifact-anchor` · // `Steal-From-Dieter-Rams`)
**When:** Transferring real industrial craft into digital UI instead of cloning SaaS templates.

> Do NOT model this interface after a generic web template. Anchor the entire visual language—grid tension, typography, color restraint, tactile controls, and information density—to [a 1970s Dieter Rams Braun instrument / a Swiss architectural monograph / a Teenage Engineering hardware synth / a Japanese rail timetable]. Translate its physical craft principles into crisp digital UI.

### Design-System-Before-Pixels Contract (`tokens-before-pixels` · // `Hex-Code-Prison`)
**When:** Preventing 14 shades of gray and arbitrary pixel sprawl.

> Before building a single product screen, create tokens.json defining the exact typographic scale (max 2 font families), surface hierarchy (canvas, surface, recessed), 1 primary accent color, 1 semantic danger/success pair, spacing scale, and border radius rules. Ban arbitrary one-off hex colors or magic pixel numbers across the codebase.

### 10-Style Vertical Slice Matrix (`ten-style-matrix` · // `Style-Speed-Dating`)
**When:** Finding an unmistakable aesthetic before styling an entire app.

> Do not style the whole project yet. Take one small vertical slice ([1 key screen / 1 hero component]) and generate 8 to 10 genuinely distinct visual directions—ranging from minimal and utilitarian to bold and stylized. Label each with its technical design/art-style name so I can pick a winner and lock it in.

### Permanent Style Lock (`permanent-style-lock` · // `Put-A-Ring-On-The-CSS`)
**When:** Eliminating visual drift once you nail the look.

> We nailed the visual direction on this last iteration. Extract its exact design tokens—palette, typography, spacing, lighting/material rules, and motion feel—into style_guide.md and tokens.json. Treat this as permanent law for every future screen, component, or asset unless I explicitly override it.

### 30% UI Subtraction Pass (`ui-subtraction` · // `The-30%-Noise-Guillotine`)
**When:** Stripping visual noise after an additive AI build.

> Run a ruthless 30% Subtraction Pass on this screen. Remove at least 30% of visual elements—redundant labels, unnecessary borders, competing badges, decorative icons, and helper text an intuitive layout does not need—WITHOUT removing a single user capability. Let spacing, alignment, and typography carry the weight.

### 100ms Tactile Feel & Motion Pass (`tactile-feel-100ms` · // `Crispy-Click-Juice`)
**When:** Upgrading functional UI to responsive, crisp software.

> Run a dedicated Tactile Feel Pass: (1) add optimistic UI updates (<100ms perceived latency), (2) add subtle micro-transitions with crisp easing (no sluggish bounces), (3) match skeleton geometry to eliminate layout shift, and (4) wire keyboard-first power shortcuts (Esc to close, Cmd/Ctrl+K or / to search, Enter to confirm).

### Side-by-Side A/B Asset Picker (`ab-asset-picker` · // `Four-Way-Taste-Off`)
**When:** Choosing copy, palettes, sound effects, or animations rapidly.

> Generate 4 distinct variants for [sound effect / UI treatment / micro-copy / animation]—ranging from subtle to punchy—and present them side-by-side with labels (V1–V4). Once I pick a primary and secondary variant, wire them in with clean variation.

### Second-Order AI Slop Audit (`second-order-slop` · // `Beige-Mono-Rehab`)
**When:** Catching "anti-slop slop" — when agents trade purple gradients for beige monospace wireframe soup.

> Audit this UI for second-order AI tells, not just purple gradients: (1) strip repetitive 01 · / 02 · / STEP 01 eyebrow numbering; (2) cut chained middle-dot uppercase labels (A · B · C); (3) restrict monospace strictly to code, commands, IDs, and tabular numbers—never buttons, headings, or body prose; (4) replace Space Grotesk / JetBrains Mono / Inter defaults with intentional voice; (5) eliminate nested box-in-box cards with equal-height empty voids—use whitespace, single hairlines, or distinct spatial layouts; (6) delete verbose captions that explain obvious controls or congratulate the design.

## 03 · Parallel Execution & Swarm

### Component Swarm Directive (`component-swarm` · // `Zerg-Rush-With-Borders`)
**When:** Building complex multi-part features with strict separation of concerns.

> Split this feature into self-contained components with strict boundaries—one track for data/state, one for core logic, one for UI/controls, and one for edge-case tests. Work through them in parallel without letting one component bloat into another, then wire them together and verify end-to-end.

### The Bottleneck Killer (`bottleneck-killer` · // `Stop-Polishing-The-Doorknob`)
**When:** An agent is over-engineering one minor detail while the build stalls.

> Stop spending cycles on [stalled task/detail]. Ship a clean, working stub for it right now so the rest of the app is unblocked, log the polish item in todo.md, and move immediately to getting a runnable end-to-end build in front of me.

### Live Showroom View (`showroom-view` · // `The-IKEA-Component-Mall`)
**When:** Reviewing batches of components, cards, or assets on one screen.

> Create a dedicated /showroom route (or standalone test scene) that renders every newly created component, variant, or asset side-by-side on one clean screen with labels. Every batch of 5 items, add them to the showroom so I can inspect consistency, proportions, and alignment in seconds.

### Passive Notepad Mode (`notepad-mode` · // `Hands-Off-The-Keyboard`)
**When:** Brainstorming freely without triggering premature code edits.

> Enter Notepad Mode. For my next messages, do NOT edit any files or execute code. Just capture, clean up, and organize my ideas into a structured backlog grouped by topic. Stay in Notepad Mode until I explicitly say: "Exit Notepad Mode and execute."

### Interactive ~ Dev Tuning Panel (`dev-tuning-panel` · // `God-Mode-Slider-Box`)
**When:** Eliminating 15 back-and-forth prompts for spacing, speed, or lighting tweaks.

> Add a toggleable Dev/Debug Panel overlay (hotkey: ~) with live sliders, toggles, and trigger buttons for [lighting, animation speed, physics weights, density, and test events]. Include a "Copy Current Settings as JSON" button so I can dial in the exact feel myself and hand you the numbers.

### Additive-Only Upgrade Rule (`additive-only` · // `Dont-Delete-My-Good-Stuff`)
**When:** Expanding variety without accidentally deleting working items.

> Add these new [items / templates / features] to expand variety. STRICT RULE: Do NOT delete, overwrite, or weaken the existing working ones—append the new additions alongside what already works.

## 04 · Engineering Depth & State

### Zero-Dead-Click Contract (`zero-dead-click` · // `No-Cardboard-Buttons`)
**When:** Eliminating fake buttons and Potemkin village toolbars.

> Enforce a strict Zero-Dead-Click Contract: every button, tab, filter, link, and menu item rendered in the UI MUST perform a real state change, navigation, or visible action. If a feature is not built yet, DO NOT render a fake or disabled placeholder button—wire it end-to-end or omit it until its milestone.

### Realistic Seed-Data Law (`realistic-seed-data` · // `Ban-John-Doe-Forever`)
**When:** Exposing truncation, wrapping, and visual density defects early.

> Never use placeholder names ("John Doe", "Acme Corp", "Test 1"). Generate a domain-authentic seed dataset with natural entropy: uneven title lengths, real-feeling dates, mixed statuses (overdue, in-review, archived, edge-case), and believable numbers. Design the UI to stay sharp with messy real-world data.

### Living Invariants Bible (`living-invariants` · // `Stone-Tablet-Laws`)
**When:** Preventing turn-40 edits from breaking turn-3 architectural laws.

> Maintain INVARIANTS.md with the unbreakable architectural laws of this project (single source of truth, validation boundaries, precision rules, performance budgets, security constraints). Before any non-trivial edit, check your plan against INVARIANTS.md and flag any conflict before writing code.

### Surgical Diff & Blast-Radius Plan (`blast-radius-diff` · // `Scalpel-Not-Dynamite`)
**When:** Preventing wholesale file rewrites during targeted bug fixes.

> Before modifying code, output a 3-part Blast-Radius Plan: (1) exact files and functions you will touch, (2) adjacent features or state that could be affected, and (3) exact test/check you will run to prove no regression occurred. Make the smallest surgical edit possible.

### The "Bite-Sized-Nugget" Commit Rule (`bite-sized-nugget` · // `Anti-Wall-Of-Diff`)
**When:** Destroying unreviewable 4,000-line mega-PRs where subtle bugs hide.

> Enforce the Bite-Sized-Nugget Rule: break this work into atomic, single-concern commits capped at roughly 250 lines changed per step. After each slice, output a 3-bullet summary covering: (1) what changed, (2) what risk or edge case it touches, and (3) how it was verified—then pause for a quick check before stacking the next slice.

### Late-State / Edge-Case Emulator (`late-state-emulator` · // `Boss-Fight-Warp-Pipe`)
**When:** Testing heavy loads or late-game states without 20 minutes of clicking.

> Build a one-click test preset that drops me straight into [late-game round 20 / a 10,000-row dataset / an edge-case error state] so I can immediately verify scaling, performance, and UX balance under real pressure.

### Token-ROI Audit (`token-roi-audit` · // `Quit-Polishing-The-Login`)
**When:** Stopping yourself from spending 80% of tokens on a login screen.

> Audit our remaining backlog by Token-ROI. Bucket every task into: (A) Core Differentiator, (B) Essential Plumbing, and (C) Premature Polish. Cut or defer Bucket C ruthlessly and recommend the single highest-leverage Bucket A move next.

## 05 · Gauntlet QA & Council

### Fresh-Agent Blind QA ("Gauntlet Loop") (`gauntlet-loop` · // `Zero-Mercy-Blind-Gauntlet`)
**When:** Breaking confirmation bias with an isolated second reviewer.

> Build [feature/screen], capture a live preview or screenshot, and evaluate it in a fresh context with zero chat history as a brand-new senior reviewer. List every visual, proportional, or usability flaw against [target standard]. Fix all critical flaws and repeat until a blind review finds zero glaring defects (max 3 rounds).

### 3-Persona Adversarial Council (`adversarial-council` · // `Three-Haters-In-A-Room`)
**When:** Before shipping any major milestone or landing page.

> Convene a 3-Persona Adversarial Council to tear this build apart: (1) Ruthless Design Director (hierarchy, clichés, spacing, typography), (2) Skeptical First-Time User (confusing labels, hidden actions, friction), and (3) Principal Engineer (brittle state, security leaks, bottlenecks). Present only their top 6 high-impact consensus fixes, then execute them immediately.

### Anti-Sycophancy Brutal Audit (`anti-sycophancy` · // `Drop-The-Glazing-Audit`)
**When:** Cutting through polite encouragement when output feels mediocre.

> Drop the encouragement completely. Act as a ruthless product director reviewing this build for the first time. Give an honest score out of 10—no grade inflation—name the top 5 things making it feel amateur right now, and give the exact fixes that move the score up fastest.

### Chaos-Monkey 6-State Torture Pass (`chaos-monkey` · // `Six-State-Torture-Chamber`)
**When:** Stress-testing beyond the happy path.

> Switch into Chaos-Monkey QA mode. Torture every flow against 6 hostile conditions: (1) empty state, (2) 5,000-item overflow, (3) 120-character unbroken strings and Unicode, (4) rapid double-click submit, (5) offline/failed network, and (6) 375px narrow mobile viewport. Fix every crash, unhandled promise, or layout collapse.

### The "Polygraph-Test" Protocol (`polygraph-test` · // `No-Lying-To-Mom`)
**When:** Stopping AI from weakening/deleting failing tests to fake a green checkmark.

> Operate under the Polygraph-Test Protocol: existing test assertions are LOCKED—do not delete, skip, or loosen a failing test to make it pass. After fixing a bug, run a quick Mutation Check: temporarily break the fix on purpose to prove the new test actually turns RED, then restore the fix and prove it turns GREEN. Report exact test output, never assumptions.

### Closed-Loop Build-Run-Inspect (`closed-loop-inspect` · // `Prove-It-Or-Shut-Up`)
**When:** Replacing "this should work" with real verified execution.

> Never tell me "this should work." After changes, run the build, launch locally, execute a real user journey, capture console/runtime errors, and inspect rendered output at both desktop and mobile widths. Fix defects in a closed loop before reporting only what you actually verified.

### "Look at Your Own Output" Self-Diagnosis (`self-diagnosis` · // `Use-Your-Eyeballs-Pass`)
**When:** Stopping blind regeneration loops on stubborn visual/structural bugs.

> Stop regenerating blindly. Inspect your latest output closely and specify what is wrong with [element]. First state the real-world design, geometry, or anatomy rules governing how this should look and behave—then rebuild following those rules.

### Competitive Benchmark ("Getting Mogged") (`competitive-benchmark` · // `Were-Getting-Mogged-Diff`)
**When:** Raising the bar immediately with real reference screenshots.

> Compare our current build against this sharper reference product. Break down specifically why the reference feels higher quality—spacing, contrast, typography, information hierarchy, micro-interactions—and apply those principles to upgrade our implementation without cloning it.

### Cross-Project Blind-Spot Audit (`blind-spot-audit` · // `Groundhog-Day-Detector`)
**When:** Turning recurring agent mistakes into permanent NEVER_AGAIN.md rules.

> Review our last several iterations and identify the 5 mistakes you keep repeating. Turn them into a permanent "Never Do This Again" checklist inside NEVER_AGAIN.md and verify against it before every future delivery.

## 06 · Safety, Speed & Handoff

### Precook Git Checkpoint (`precook-checkpoint` · // `Panic-Button-Save-Point`)
**When:** Trying risky refactors or wild experiments with zero fear.

> Before touching anything, run `viber precook [feature]` (or create a clean Git tag `precook-[feature]`) as an instant rollback point. Now try [experiment]. If it degrades performance, breaks the core loop, or looks worse, revert cleanly.

### Baton-Handoff Session Reset (`baton-handoff` · // `Amnesia-Proof-Relay-Baton`)
**When:** Resetting a bloated 60+ turn session cleanly without losing momentum.

> Write a crisp HANDOFF.md (under 400 words) designed to boot a brand-new AI session with zero momentum loss: (1) current working state and file map, (2) active architectural invariants, (3) known landmines to avoid, and (4) the exact next 3 priorities. Exclude trial-and-error history.

### The "Marie-Kondo-With-A-Chainsaw" Pass (`spaghetti-exorcist` · // `Marie-Kondo-With-A-Chainsaw`)
**When:** Curing the Vibe-Coding Hangover: god files, duplicated helpers, dead imports.

> Pause new features and run a Marie-Kondo-With-A-Chainsaw refactor: (1) split any file exceeding 250 lines into clean, single-responsibility modules; (2) merge duplicated business logic into shared utilities; (3) delete dead code, unused imports, and orphaned files; and (4) update ADR.md in plain English explaining why each core module exists.

### Emergency Performance & Bloat Purge (`perf-bloat-purge` · // `RAM-Diet-Exorcism`)
**When:** A fast-moving build starts lagging or drowning in dead code.

> Pause all new features and run a performance pass. Profile frame drops, memory leaks, or slow loads. Remove unused assets, dead code, and unnecessary listeners, add virtualization/LOD where warranted, and report before-and-after measurements.

### Hardware & Privacy Guardrail (`hardware-privacy-guardrail` · // `Dont-Fry-My-Laptop`)
**When:** Running local agents, streaming, or screen-sharing safely.

> Standing workspace rules: (1) Scale local background processes gradually and stop orphaned processes on CPU/RAM spikes; (2) Never print API keys, auth tokens, local IPs, or secrets to logs, terminal, or UI; (3) Confirm before destructive deletions outside build caches.

### Live Walkthrough Bug Triage (`walkthrough-triage` · // `Rage-Notes-To-Tickets`)
**When:** Turning raw playtest/user notes into prioritized fixes.

> Convert these raw walkthrough notes into a numbered fix list ordered by severity (blockers first, feel/polish second). Fix them in one clean pass, verify adjacent flows still work, and launch the updated build for re-testing.

## 07 · Slop-Slayer Security

### The "Bouncer-With-Amnesia" Protocol (`bouncer-amnesia` · // `Operation-No-Sneak-Peek`)
**When:** Killing broken access control, IDOR, and wide-open database RLS rules.

> Enforce the Bouncer-With-Amnesia Protocol on every database table and API endpoint: assume EVERY request is an attacker trying to steal another user's data. Enable default-deny Row-Level Security on every table, enforce explicit resource ownership (record.owner_id === session.user_id) on every read/write/delete, and write an automated Two-Tenant Attack Test where User A tries to read, modify, and delete every resource belonging to User B. Any non-403/404 response fails the build.

### The "Pants-On-Before-Prod" Protocol (`pants-on-prod` · // `The-Naked-Key-Sniffer`)
**When:** Catching hardcoded API keys, DB URLs, and service tokens before bundling.

> Run the Pants-On-Before-Prod check: audit the entire frontend codebase and compiled production bundle for any API key, bearer token, private URL, or high-entropy secret string. Move every privileged call behind a server-side proxy route, scrub secrets from error logs and stack traces, and install a pre-commit secret-scanner gate (`viber hook install`) so no key ever ships to the browser.

### The "Slop-Squat Swatter" Check (`slop-squat-swatter` · // `Fake-ID-Registry-Check`)
**When:** Stopping hallucinated npm/PyPI package supply-chain hijacks.

> Run the Slop-Squat Swatter before installing ANY dependency: (1) justify why native language APIs or existing installed libraries cannot solve the problem; (2) verify every proposed package exists in the official registry with real download volume, mature publish age, and active maintainers; (3) pin exact versions in the lockfile. Never blindly install an unverified package name.

### The "Wallet-Bodyguard" Protocol (`wallet-bodyguard` · // `Anti-Bankruptcy-Bouncer`)
**When:** Protecting auth, webhook, and AI-generation endpoints from bill-nuking bots.

> Activate the Wallet-Bodyguard Protocol across all public, auth, and third-party API endpoints: add strict per-IP and per-user rate limiting, enforce tight payload size limits, set hard execution timeouts, and wire a daily spend/quota circuit breaker that fails gracefully with HTTP 429 before any runaway loop or bot can drain the budget.

### The "Paranoid-Goblin" Sanitizer (`paranoid-goblin` · // `Trust-Nobody-Not-Even-Yourself`)
**When:** Eliminating SQL injection, XSS, eval, and unsafe deserialization.

> Switch into Paranoid-Goblin mode: treat every byte from user inputs, URL params, headers, webhooks, and uploads as hostile. Enforce strict schema validation (Zod/Pydantic) at every boundary, use parameterized queries exclusively, ban eval, dangerouslySetInnerHTML, and unsafe pickle/binary deserialization, and fire OWASP Top 10 injection payloads at every endpoint to verify clean rejection.

### The "Zero-Ego 2AM Red-Team Raid" (`red-team-raid` · // `Zero-Ego-2AM-Red-Team-Raid`)
**When:** Hacking your own fresh build before strangers on the internet do.

> Erase all loyalty to the code we just wrote. You are now a zero-ego Red-Team researcher paid only for valid exploits. Attack authentication, authorization, sessions, file uploads, SSRF, rate limits, and business-logic abuse (negative quantities, race-condition coupon stacking). Produce a ranked Exploit Report with PoC payloads, then switch to Blue-Team mode and patch every finding.

## 08 · Beyond-Human-Dev

### The "Gladiator Thunderdome" (`thunderdome` · // `Gladiator-Thunderdome`)
**When:** 3-stack architectural bake-off with zero ego—delete the two losers.

> Welcome to the Gladiator Thunderdome. Implement this core [engine / pipeline / API] in 3 genuinely distinct architectural approaches (e.g., Event-Sourced vs. Normalized Relational vs. In-Memory + WAL). Run an identical synthetic benchmark measuring p99 latency, memory footprint, and code simplicity. Crown the winner with hard numbers, document why it won, and delete the 2 losers.

### The "10,000-Monkey-Fuzz-Apocalypse" (`fuzz-apocalypse` · // `10000-Monkey-Fuzz-Apocalypse`)
**When:** Mathematically proving billing, auth, or sync logic cannot corrupt state.

> Unleash the 10,000-Monkey-Fuzz-Apocalypse on our core state logic. Define invariants that must NEVER fail (no negative balances, no double-spend under concurrency, idempotent webhook retries). Write a property-based fuzzing harness firing 10,000 randomized, out-of-order, concurrent sequences—auto-shrink any failure to minimal repro, fix the root cause, and re-run until 10,000/10,000 pass.

### The "Time-Travel Migration Dry-Run" (`time-travel-migration` · // `Zero-Downtime-Clone-Rehearsal`)
**When:** Rehearsing forward + rollback schema migrations on 100k synthetic rows first.

> Run a Time-Travel Migration Dry-Run before touching production. Generate a local 100,000-row realistic clone of our database schema (including nulls and legacy rows). Execute the forward migration, benchmark EXPLAIN ANALYZE query plans, verify zero data loss or lock spikes, then run the full DOWN rollback and confirm byte-for-byte restoration.

### The "Jurassic-Park Code Archaeologist" (`jurassic-archaeologist` · // `Jurassic-Park-Code-Archaeologist`)
**When:** Modernizing ancient undocumented legacy modules with 100% parity.

> Activate Jurassic-Park Code Archaeologist mode on this legacy module: (1) map every hidden dependency, global side effect, and undocumented edge case without changing a line; (2) write a Golden-Master characterization test suite locking exact current inputs/outputs; (3) rewrite cleanly in modern typed architecture; (4) prove 100% behavioral parity against the Golden-Master suite.

### The "Chameleon-UI" Protocol (`chameleon-ui` · // `Polymorphic-Adaptive-UI`)
**When:** Shipping one domain core with live-switching Novice & Power-User Cockpit views.

> Stop building one static compromise UI. Architect this app as a Chameleon-UI separating core domain actions from presentation views: support instant live switching between (1) Focused Novice Mode (guided, progressive disclosure), (2) Power-User Cockpit Mode (high density, keyboard-first, bulk actions), and (3) Dynamic Custom Views safely assembled from verified primitives.

## 09 · Final-Boss Ship Gates

### The "Ghost-User Swarm" (`ghost-swarm` · // `Operation-Synthetic-Focus-Group`)
**When:** Running a 5-persona usability & accessibility audit before real humans see the build.

> Launch the Ghost-User Swarm against our live build (or start with `viber ghost`). Spawn 5 independent simulated users with ZERO codebase knowledge: (1) Distracted First-Timer (375px mobile, slow 3G, 10s skim), (2) Impatient Skeptic (never reads instructions, clicks what looks obvious), (3) Keyboard Power User (Tab/Enter/shortcuts only), (4) Screen-Reader User (semantic landmarks, ARIA, focus order), and (5) Chaos Tester (weird inputs, Back mid-flow, reload). Output step-by-step confusion narration and a ranked UX Friction Heat-Map with concrete fixes.

### The "Reverse-Turing Forensic Audit" (`reverse-turing` · // `AI-Tell-Exterminator`)
**When:** Stripping every subconscious micro-tell that screams "this was vibe-coded."

> Run a Reverse-Turing Forensic Audit across the product as a cynical critic trying to prove it was AI-generated. Hunt every visible string, empty state, loading label, error toast, and confirmation dialog for AI tells ("An unexpected error occurred", "No items found", "Get started today", robotic politeness, symmetrical filler layouts). List exact file locations and rewrite each with sharp, domain-specific human craft stating what happened and what to do next.

### The "2AM-Future-You" Outage Drill (`outage-drill` · // `Operation-Sleep-Deprived-Founder`)
**When:** Ensuring you can debug production failures in 60 seconds with zero memory (run `viber drill`).

> Run the 2AM-Future-You Outage Drill. Pretend it is 6 months later, you have zero memory of this chat, and production just broke. Trace 3 realistic failures: (1) third-party API timeout or shape change, (2) partial DB write leaving inconsistent state, (3) background job/webhook crash mid-flight. Kill silent catch blocks, add structured logs with request IDs, add timeouts and a /health check, and write a 1-page RUNBOOK.md with exact triage and rollback steps.

### The "Anti-Feature Guillotine" (`feature-guillotine` · // `1-Button-Iconic-Rewrite`)
**When:** Cutting 50% of bloated controls to make the core magic 10x sharper (run `viber cut`).

> Execute the Anti-Feature Guillotine across every screen, nav link, toggle, and step from first open to the core "aha!" moment. Pitch a radical redesign cutting 50% of visible surface: (1) settings replaceable by smart defaults, (2) multi-step flows collapsible into one signature action, and (3) distracting secondary tabs/widgets to cut or hide. Show before-and-after click counts before executing the cut.

