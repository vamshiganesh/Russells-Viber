/* Russells-Viber Interactive Playground — Zero dead clicks, zero external deps. */

const PROTOCOLS = [
  {"id":"master-orchestrator","codename":"Air-Traffic-Control","phase":"kickoff","origin":"velocity","title":"The Master Orchestrator Kickoff","when":"Starting any medium-to-large app, game, or multi-file project.","prompt":"Act as my Master Orchestrator. Do not write everything in one tangled pass. Break this project into independent workstreams: (1) Core Architecture & Logic, (2) UI & Visual Polish, (3) Assets/Content, and (4) QA & Testing. Define the interfaces between them first, execute independent workstreams in parallel where possible, and only merge verified changes into main. Give me a one-line status update whenever a workstream finishes."},
  {"id":"greybox-first","codename":"Operation Ugly-Box-First","phase":"kickoff","origin":"velocity","title":"Greybox First, Ban Cosmetics","when":"Stopping agents from wasting tokens on gradients and fluff before mechanics work.","prompt":"Build the core functional loop first using plain, ugly greybox placeholders. Do NOT spend time on animations, custom styling, particle effects, or cosmetic polish until I test the core flow, confirm the layout/scale feels right, and explicitly unlock the visual pass."},
  {"id":"memory-anchor","codename":"Goldfish-Brain-Cure","phase":"kickoff","origin":"velocity","title":"Context-Window Memory Anchor","when":"Long builds where the AI forgets early requirements or reverts past fixes.","prompt":"Create and maintain three lightweight files in the project root: goal.md (locked requirements, architecture rules, and style constraints), todo.md (active backlog), and done.md (completed milestones). Before making any major edit, re-read goal.md so you never drift or regress earlier decisions. Update todo.md and done.md after every completed step."},
  {"id":"big-yap","codename":"Yap-To-Blueprint-Shredder","phase":"kickoff","origin":"velocity","title":"The \"Big Yap\" Spec Decomposer","when":"Turning a messy voice note or brain dump into a crisp engineering plan.","prompt":"I am about to dump a raw, unstructured list of ideas for this project. Extract every concrete requirement, flag contradictions or missing decisions, group them into prioritized milestones (MVP first, polish second), and wait for my green light before writing code."},
  {"id":"taste-vector","codename":"Vibe-Compass-Calibration","phase":"kickoff","origin":"anti-slop","title":"5-Line Taste Calibration Vector","when":"Locking concrete aesthetic tie-breakers into goal.md on turn 1.","prompt":"Calibrate your creative instincts to my Taste Vector before building anything: (1) Three products/interfaces I admire & why: [e.g., Linear — razor-sharp density & keyboard speed; Stripe Docs — restraint; Dieter Rams Braun — zero decorative lies]. (2) Two things I hate & why: [e.g., Generic AI dashboards — loud gradients & filler cards; Enterprise bloat — 5 clicks for a 1-click task]. Use this vector as a tie-breaker on every design and copy decision."},
  {"id":"pre-mortem","codename":"Time-Machine-Autopsy","phase":"kickoff","origin":"anti-slop","title":"30-Day Pre-Mortem","when":"Before committing to a major feature, API, or database schema.","prompt":"Before writing a single line of code for [feature/architecture], run a Pre-Mortem. Assume we shipped this exactly as described and it failed miserably 30 days later. Give me the 5 most likely root causes—technical, UX, or scope—and propose the cleanest adjustment to prevent each one right now."},
  {"id":"anti-cliche-blacklist","codename":"Purple-Gradient-Restraining-Order","phase":"taste","origin":"anti-slop","title":"Anti-Cliché Blacklist","when":"Stopping statistical mean collapse on every UI session.","prompt":"Before designing or writing any UI code, lock in this strict Anti-Cliché Blacklist: NO purple/blue/cyan gradients, NO generic dark-mode neon glows, NO 3-equal-column feature card grids, NO marketing fluff words (\"Supercharge\", \"Elevate\", \"Unlock\", \"Seamless\", \"Next-Gen\"), NO fake glassmorphism blur-on-blur, and NO Lorem Ipsum. Every visual choice must earn its place through typography, deliberate contrast, whitespace, and hierarchy."}, // viber-ignore
  {"id":"physical-artifact-anchor","codename":"Steal-From-Dieter-Rams","phase":"taste","origin":"anti-slop","title":"Physical Artifact Anchor","when":"Transferring real industrial craft into digital UI instead of cloning SaaS templates.","prompt":"Do NOT model this interface after a generic web template. Anchor the entire visual language—grid tension, typography, color restraint, tactile controls, and information density—to [a 1970s Dieter Rams Braun instrument / a Swiss architectural monograph / a Teenage Engineering hardware synth / a Japanese rail timetable]. Translate its physical craft principles into crisp digital UI."},
  {"id":"tokens-before-pixels","codename":"Hex-Code-Prison","phase":"taste","origin":"anti-slop","title":"Design-System-Before-Pixels Contract","when":"Preventing 14 shades of gray and arbitrary pixel sprawl.","prompt":"Before building a single product screen, create tokens.json defining the exact typographic scale (max 2 font families), surface hierarchy (canvas, surface, recessed), 1 primary accent color, 1 semantic danger/success pair, spacing scale, and border radius rules. Ban arbitrary one-off hex colors or magic pixel numbers across the codebase."},
  {"id":"ten-style-matrix","codename":"Style-Speed-Dating","phase":"taste","origin":"velocity","title":"10-Style Vertical Slice Matrix","when":"Finding an unmistakable aesthetic before styling an entire app.","prompt":"Do not style the whole project yet. Take one small vertical slice ([1 key screen / 1 hero component]) and generate 8 to 10 genuinely distinct visual directions—ranging from minimal and utilitarian to bold and stylized. Label each with its technical design/art-style name so I can pick a winner and lock it in."},
  {"id":"permanent-style-lock","codename":"Put-A-Ring-On-The-CSS","phase":"taste","origin":"velocity","title":"Permanent Style Lock","when":"Eliminating visual drift once you nail the look.","prompt":"We nailed the visual direction on this last iteration. Extract its exact design tokens—palette, typography, spacing, lighting/material rules, and motion feel—into style_guide.md and tokens.json. Treat this as permanent law for every future screen, component, or asset unless I explicitly override it."},
  {"id":"ui-subtraction","codename":"The-30%-Noise-Guillotine","phase":"taste","origin":"anti-slop","title":"30% UI Subtraction Pass","when":"Stripping visual noise after an additive AI build.","prompt":"Run a ruthless 30% Subtraction Pass on this screen. Remove at least 30% of visual elements—redundant labels, unnecessary borders, competing badges, decorative icons, and helper text an intuitive layout does not need—WITHOUT removing a single user capability. Let spacing, alignment, and typography carry the weight."},
  {"id":"tactile-feel-100ms","codename":"Crispy-Click-Juice","phase":"taste","origin":"anti-slop","title":"100ms Tactile Feel & Motion Pass","when":"Upgrading functional UI to responsive, crisp software.","prompt":"Run a dedicated Tactile Feel Pass: (1) add optimistic UI updates (<100ms perceived latency), (2) add subtle micro-transitions with crisp easing (no sluggish bounces), (3) match skeleton geometry to eliminate layout shift, and (4) wire keyboard-first power shortcuts (Esc to close, Cmd/Ctrl+K or / to search, Enter to confirm)."},
  {"id":"ab-asset-picker","codename":"Four-Way-Taste-Off","phase":"taste","origin":"velocity","title":"Side-by-Side A/B Asset Picker","when":"Choosing copy, palettes, sound effects, or animations rapidly.","prompt":"Generate 4 distinct variants for [sound effect / UI treatment / micro-copy / animation]—ranging from subtle to punchy—and present them side-by-side with labels (V1–V4). Once I pick a primary and secondary variant, wire them in with clean variation."},
  {"id":"component-swarm","codename":"Zerg-Rush-With-Borders","phase":"swarm","origin":"velocity","title":"Component Swarm Directive","when":"Building complex multi-part features with strict separation of concerns.","prompt":"Split this feature into self-contained components with strict boundaries—one track for data/state, one for core logic, one for UI/controls, and one for edge-case tests. Work through them in parallel without letting one component bloat into another, then wire them together and verify end-to-end."},
  {"id":"bottleneck-killer","codename":"Stop-Polishing-The-Doorknob","phase":"swarm","origin":"velocity","title":"The Bottleneck Killer","when":"An agent is over-engineering one minor detail while the build stalls.","prompt":"Stop spending cycles on [stalled task/detail]. Ship a clean, working stub for it right now so the rest of the app is unblocked, log the polish item in todo.md, and move immediately to getting a runnable end-to-end build in front of me."},
  {"id":"showroom-view","codename":"The-IKEA-Component-Mall","phase":"swarm","origin":"velocity","title":"Live Showroom View","when":"Reviewing batches of components, cards, or assets on one screen.","prompt":"Create a dedicated /showroom route (or standalone test scene) that renders every newly created component, variant, or asset side-by-side on one clean screen with labels. Every batch of 5 items, add them to the showroom so I can inspect consistency, proportions, and alignment in seconds."},
  {"id":"notepad-mode","codename":"Hands-Off-The-Keyboard","phase":"swarm","origin":"velocity","title":"Passive Notepad Mode","when":"Brainstorming freely without triggering premature code edits.","prompt":"Enter Notepad Mode. For my next messages, do NOT edit any files or execute code. Just capture, clean up, and organize my ideas into a structured backlog grouped by topic. Stay in Notepad Mode until I explicitly say: \"Exit Notepad Mode and execute.\""},
  {"id":"dev-tuning-panel","codename":"God-Mode-Slider-Box","phase":"swarm","origin":"velocity","title":"Interactive ~ Dev Tuning Panel","when":"Eliminating 15 back-and-forth prompts for spacing, speed, or lighting tweaks.","prompt":"Add a toggleable Dev/Debug Panel overlay (hotkey: ~) with live sliders, toggles, and trigger buttons for [lighting, animation speed, physics weights, density, and test events]. Include a \"Copy Current Settings as JSON\" button so I can dial in the exact feel myself and hand you the numbers."},
  {"id":"additive-only","codename":"Dont-Delete-My-Good-Stuff","phase":"swarm","origin":"velocity","title":"Additive-Only Upgrade Rule","when":"Expanding variety without accidentally deleting working items.","prompt":"Add these new [items / templates / features] to expand variety. STRICT RULE: Do NOT delete, overwrite, or weaken the existing working ones—append the new additions alongside what already works."},
  {"id":"zero-dead-click","codename":"No-Cardboard-Buttons","phase":"engineering","origin":"anti-slop","title":"Zero-Dead-Click Contract","when":"Eliminating fake buttons and Potemkin village toolbars.","prompt":"Enforce a strict Zero-Dead-Click Contract: every button, tab, filter, link, and menu item rendered in the UI MUST perform a real state change, navigation, or visible action. If a feature is not built yet, DO NOT render a fake or disabled placeholder button—wire it end-to-end or omit it until its milestone."},
  {"id":"realistic-seed-data","codename":"Ban-John-Doe-Forever","phase":"engineering","origin":"anti-slop","title":"Realistic Seed-Data Law","when":"Exposing truncation, wrapping, and visual density defects early.","prompt":"Never use placeholder names (\"John Doe\", \"Acme Corp\", \"Test 1\"). Generate a domain-authentic seed dataset with natural entropy: uneven title lengths, real-feeling dates, mixed statuses (overdue, in-review, archived, edge-case), and believable numbers. Design the UI to stay sharp with messy real-world data."}, // viber-ignore
  {"id":"living-invariants","codename":"Stone-Tablet-Laws","phase":"engineering","origin":"anti-slop","title":"Living Invariants Bible","when":"Preventing turn-40 edits from breaking turn-3 architectural laws.","prompt":"Maintain INVARIANTS.md with the unbreakable architectural laws of this project (single source of truth, validation boundaries, precision rules, performance budgets, security constraints). Before any non-trivial edit, check your plan against INVARIANTS.md and flag any conflict before writing code."},
  {"id":"blast-radius-diff","codename":"Scalpel-Not-Dynamite","phase":"engineering","origin":"anti-slop","title":"Surgical Diff & Blast-Radius Plan","when":"Preventing wholesale file rewrites during targeted bug fixes.","prompt":"Before modifying code, output a 3-part Blast-Radius Plan: (1) exact files and functions you will touch, (2) adjacent features or state that could be affected, and (3) exact test/check you will run to prove no regression occurred. Make the smallest surgical edit possible."},
  {"id":"bite-sized-nugget","codename":"Anti-Wall-Of-Diff","phase":"engineering","origin":"slop-slayer","title":"The \"Bite-Sized-Nugget\" Commit Rule","when":"Destroying unreviewable 4,000-line mega-PRs where subtle bugs hide.","prompt":"Enforce the Bite-Sized-Nugget Rule: break this work into atomic, single-concern commits capped at roughly 250 lines changed per step. After each slice, output a 3-bullet summary covering: (1) what changed, (2) what risk or edge case it touches, and (3) how it was verified—then pause for a quick check before stacking the next slice."},
  {"id":"late-state-emulator","codename":"Boss-Fight-Warp-Pipe","phase":"engineering","origin":"velocity","title":"Late-State / Edge-Case Emulator","when":"Testing heavy loads or late-game states without 20 minutes of clicking.","prompt":"Build a one-click test preset that drops me straight into [late-game round 20 / a 10,000-row dataset / an edge-case error state] so I can immediately verify scaling, performance, and UX balance under real pressure."},
  {"id":"token-roi-audit","codename":"Quit-Polishing-The-Login","phase":"engineering","origin":"anti-slop","title":"Token-ROI Audit","when":"Stopping yourself from spending 80% of tokens on a login screen.","prompt":"Audit our remaining backlog by Token-ROI. Bucket every task into: (A) Core Differentiator, (B) Essential Plumbing, and (C) Premature Polish. Cut or defer Bucket C ruthlessly and recommend the single highest-leverage Bucket A move next."},
  {"id":"gauntlet-loop","codename":"Zero-Mercy-Blind-Gauntlet","phase":"gauntlet","origin":"velocity","title":"Fresh-Agent Blind QA (\"Gauntlet Loop\")","when":"Breaking confirmation bias with an isolated second reviewer.","prompt":"Build [feature/screen], capture a live preview or screenshot, and evaluate it in a fresh context with zero chat history as a brand-new senior reviewer. List every visual, proportional, or usability flaw against [target standard]. Fix all critical flaws and repeat until a blind review finds zero glaring defects (max 3 rounds)."},
  {"id":"adversarial-council","codename":"Three-Haters-In-A-Room","phase":"gauntlet","origin":"anti-slop","title":"3-Persona Adversarial Council","when":"Before shipping any major milestone or landing page.","prompt":"Convene a 3-Persona Adversarial Council to tear this build apart: (1) Ruthless Design Director (hierarchy, clichés, spacing, typography), (2) Skeptical First-Time User (confusing labels, hidden actions, friction), and (3) Principal Engineer (brittle state, security leaks, bottlenecks). Present only their top 6 high-impact consensus fixes, then execute them immediately."},
  {"id":"anti-sycophancy","codename":"Drop-The-Glazing-Audit","phase":"gauntlet","origin":"velocity","title":"Anti-Sycophancy Brutal Audit","when":"Cutting through polite encouragement when output feels mediocre.","prompt":"Drop the encouragement completely. Act as a ruthless product director reviewing this build for the first time. Give an honest score out of 10—no grade inflation—name the top 5 things making it feel amateur right now, and give the exact fixes that move the score up fastest."},
  {"id":"chaos-monkey","codename":"Six-State-Torture-Chamber","phase":"gauntlet","origin":"anti-slop","title":"Chaos-Monkey 6-State Torture Pass","when":"Stress-testing beyond the happy path.","prompt":"Switch into Chaos-Monkey QA mode. Torture every flow against 6 hostile conditions: (1) empty state, (2) 5,000-item overflow, (3) 120-character unbroken strings and Unicode, (4) rapid double-click submit, (5) offline/failed network, and (6) 375px narrow mobile viewport. Fix every crash, unhandled promise, or layout collapse."},
  {"id":"polygraph-test","codename":"No-Lying-To-Mom","phase":"gauntlet","origin":"slop-slayer","title":"The \"Polygraph-Test\" Protocol","when":"Stopping AI from weakening/deleting failing tests to fake a green checkmark.","prompt":"Operate under the Polygraph-Test Protocol: existing test assertions are LOCKED—do not delete, skip, or loosen a failing test to make it pass. After fixing a bug, run a quick Mutation Check: temporarily break the fix on purpose to prove the new test actually turns RED, then restore the fix and prove it turns GREEN. Report exact test output, never assumptions."},
  {"id":"closed-loop-inspect","codename":"Prove-It-Or-Shut-Up","phase":"gauntlet","origin":"anti-slop","title":"Closed-Loop Build-Run-Inspect","when":"Replacing \"this should work\" with real verified execution.","prompt":"Never tell me \"this should work.\" After changes, run the build, launch locally, execute a real user journey, capture console/runtime errors, and inspect rendered output at both desktop and mobile widths. Fix defects in a closed loop before reporting only what you actually verified."},
  {"id":"self-diagnosis","codename":"Use-Your-Eyeballs-Pass","phase":"gauntlet","origin":"velocity","title":"\"Look at Your Own Output\" Self-Diagnosis","when":"Stopping blind regeneration loops on stubborn visual/structural bugs.","prompt":"Stop regenerating blindly. Inspect your latest output closely and specify what is wrong with [element]. First state the real-world design, geometry, or anatomy rules governing how this should look and behave—then rebuild following those rules."},
  {"id":"competitive-benchmark","codename":"Were-Getting-Mogged-Diff","phase":"gauntlet","origin":"velocity","title":"Competitive Benchmark (\"Getting Mogged\")","when":"Raising the bar immediately with real reference screenshots.","prompt":"Compare our current build against this sharper reference product. Break down specifically why the reference feels higher quality—spacing, contrast, typography, information hierarchy, micro-interactions—and apply those principles to upgrade our implementation without cloning it."},
  {"id":"blind-spot-audit","codename":"Groundhog-Day-Detector","phase":"gauntlet","origin":"velocity","title":"Cross-Project Blind-Spot Audit","when":"Turning recurring agent mistakes into permanent NEVER_AGAIN.md rules.","prompt":"Review our last several iterations and identify the 5 mistakes you keep repeating. Turn them into a permanent \"Never Do This Again\" checklist inside NEVER_AGAIN.md and verify against it before every future delivery."},
  {"id":"precook-checkpoint","codename":"Panic-Button-Save-Point","phase":"safety","origin":"velocity","title":"Precook Git Checkpoint","when":"Trying risky refactors or wild experiments with zero fear.","prompt":"Before touching anything, run `viber precook [feature]` (or create a clean Git tag `precook-[feature]`) as an instant rollback point. Now try [experiment]. If it degrades performance, breaks the core loop, or looks worse, revert cleanly."},
  {"id":"baton-handoff","codename":"Amnesia-Proof-Relay-Baton","phase":"safety","origin":"anti-slop","title":"Baton-Handoff Session Reset","when":"Resetting a bloated 60+ turn session cleanly without losing momentum.","prompt":"Write a crisp HANDOFF.md (under 400 words) designed to boot a brand-new AI session with zero momentum loss: (1) current working state and file map, (2) active architectural invariants, (3) known landmines to avoid, and (4) the exact next 3 priorities. Exclude trial-and-error history."},
  {"id":"spaghetti-exorcist","codename":"Marie-Kondo-With-A-Chainsaw","phase":"safety","origin":"slop-slayer","title":"The \"Marie-Kondo-With-A-Chainsaw\" Pass","when":"Curing the Vibe-Coding Hangover: god files, duplicated helpers, dead imports.","prompt":"Pause new features and run a Marie-Kondo-With-A-Chainsaw refactor: (1) split any file exceeding 250 lines into clean, single-responsibility modules; (2) merge duplicated business logic into shared utilities; (3) delete dead code, unused imports, and orphaned files; and (4) update ADR.md in plain English explaining why each core module exists."},
  {"id":"perf-bloat-purge","codename":"RAM-Diet-Exorcism","phase":"safety","origin":"velocity","title":"Emergency Performance & Bloat Purge","when":"A fast-moving build starts lagging or drowning in dead code.","prompt":"Pause all new features and run a performance pass. Profile frame drops, memory leaks, or slow loads. Remove unused assets, dead code, and unnecessary listeners, add virtualization/LOD where warranted, and report before-and-after measurements."},
  {"id":"hardware-privacy-guardrail","codename":"Dont-Fry-My-Laptop","phase":"safety","origin":"velocity","title":"Hardware & Privacy Guardrail","when":"Running local agents, streaming, or screen-sharing safely.","prompt":"Standing workspace rules: (1) Scale local background processes gradually and stop orphaned processes on CPU/RAM spikes; (2) Never print API keys, auth tokens, local IPs, or secrets to logs, terminal, or UI; (3) Confirm before destructive deletions outside build caches."},
  {"id":"walkthrough-triage","codename":"Rage-Notes-To-Tickets","phase":"safety","origin":"velocity","title":"Live Walkthrough Bug Triage","when":"Turning raw playtest/user notes into prioritized fixes.","prompt":"Convert these raw walkthrough notes into a numbered fix list ordered by severity (blockers first, feel/polish second). Fix them in one clean pass, verify adjacent flows still work, and launch the updated build for re-testing."},
  {"id":"bouncer-amnesia","codename":"Operation-No-Sneak-Peek","phase":"security","origin":"slop-slayer","title":"The \"Bouncer-With-Amnesia\" Protocol","when":"Killing broken access control, IDOR, and wide-open database RLS rules.","prompt":"Enforce the Bouncer-With-Amnesia Protocol on every database table and API endpoint: assume EVERY request is an attacker trying to steal another user's data. Enable default-deny Row-Level Security on every table, enforce explicit resource ownership (record.owner_id === session.user_id) on every read/write/delete, and write an automated Two-Tenant Attack Test where User A tries to read, modify, and delete every resource belonging to User B. Any non-403/404 response fails the build."},
  {"id":"pants-on-prod","codename":"The-Naked-Key-Sniffer","phase":"security","origin":"slop-slayer","title":"The \"Pants-On-Before-Prod\" Protocol","when":"Catching hardcoded API keys, DB URLs, and service tokens before bundling.","prompt":"Run the Pants-On-Before-Prod check: audit the entire frontend codebase and compiled production bundle for any API key, bearer token, private URL, or high-entropy secret string. Move every privileged call behind a server-side proxy route, scrub secrets from error logs and stack traces, and install a pre-commit secret-scanner gate (`viber hook install`) so no key ever ships to the browser."},
  {"id":"slop-squat-swatter","codename":"Fake-ID-Registry-Check","phase":"security","origin":"slop-slayer","title":"The \"Slop-Squat Swatter\" Check","when":"Stopping hallucinated npm/PyPI package supply-chain hijacks.","prompt":"Run the Slop-Squat Swatter before installing ANY dependency: (1) justify why native language APIs or existing installed libraries cannot solve the problem; (2) verify every proposed package exists in the official registry with real download volume, mature publish age, and active maintainers; (3) pin exact versions in the lockfile. Never blindly install an unverified package name."},
  {"id":"wallet-bodyguard","codename":"Anti-Bankruptcy-Bouncer","phase":"security","origin":"slop-slayer","title":"The \"Wallet-Bodyguard\" Protocol","when":"Protecting auth, webhook, and AI-generation endpoints from bill-nuking bots.","prompt":"Activate the Wallet-Bodyguard Protocol across all public, auth, and third-party API endpoints: add strict per-IP and per-user rate limiting, enforce tight payload size limits, set hard execution timeouts, and wire a daily spend/quota circuit breaker that fails gracefully with HTTP 429 before any runaway loop or bot can drain the budget."},
  {"id":"paranoid-goblin","codename":"Trust-Nobody-Not-Even-Yourself","phase":"security","origin":"slop-slayer","title":"The \"Paranoid-Goblin\" Sanitizer","when":"Eliminating SQL injection, XSS, eval, and unsafe deserialization.","prompt":"Switch into Paranoid-Goblin mode: treat every byte from user inputs, URL params, headers, webhooks, and uploads as hostile. Enforce strict schema validation (Zod/Pydantic) at every boundary, use parameterized queries exclusively, ban eval, dangerouslySetInnerHTML, and unsafe pickle/binary deserialization, and fire OWASP Top 10 injection payloads at every endpoint to verify clean rejection."}, // viber-ignore
  {"id":"red-team-raid","codename":"Zero-Ego-2AM-Red-Team-Raid","phase":"security","origin":"slop-slayer","title":"The \"Zero-Ego 2AM Red-Team Raid\"","when":"Hacking your own fresh build before strangers on the internet do.","prompt":"Erase all loyalty to the code we just wrote. You are now a zero-ego Red-Team researcher paid only for valid exploits. Attack authentication, authorization, sessions, file uploads, SSRF, rate limits, and business-logic abuse (negative quantities, race-condition coupon stacking). Produce a ranked Exploit Report with PoC payloads, then switch to Blue-Team mode and patch every finding."},
  {"id":"thunderdome","codename":"Gladiator-Thunderdome","phase":"superhuman","origin":"superhuman","title":"The \"Gladiator Thunderdome\"","when":"3-stack architectural bake-off with zero ego—delete the two losers.","prompt":"Welcome to the Gladiator Thunderdome. Implement this core [engine / pipeline / API] in 3 genuinely distinct architectural approaches (e.g., Event-Sourced vs. Normalized Relational vs. In-Memory + WAL). Run an identical synthetic benchmark measuring p99 latency, memory footprint, and code simplicity. Crown the winner with hard numbers, document why it won, and delete the 2 losers."},
  {"id":"fuzz-apocalypse","codename":"10000-Monkey-Fuzz-Apocalypse","phase":"superhuman","origin":"superhuman","title":"The \"10,000-Monkey-Fuzz-Apocalypse\"","when":"Mathematically proving billing, auth, or sync logic cannot corrupt state.","prompt":"Unleash the 10,000-Monkey-Fuzz-Apocalypse on our core state logic. Define invariants that must NEVER fail (no negative balances, no double-spend under concurrency, idempotent webhook retries). Write a property-based fuzzing harness firing 10,000 randomized, out-of-order, concurrent sequences—auto-shrink any failure to minimal repro, fix the root cause, and re-run until 10,000/10,000 pass."},
  {"id":"time-travel-migration","codename":"Zero-Downtime-Clone-Rehearsal","phase":"superhuman","origin":"superhuman","title":"The \"Time-Travel Migration Dry-Run\"","when":"Rehearsing forward + rollback schema migrations on 100k synthetic rows first.","prompt":"Run a Time-Travel Migration Dry-Run before touching production. Generate a local 100,000-row realistic clone of our database schema (including nulls and legacy rows). Execute the forward migration, benchmark EXPLAIN ANALYZE query plans, verify zero data loss or lock spikes, then run the full DOWN rollback and confirm byte-for-byte restoration."},
  {"id":"jurassic-archaeologist","codename":"Jurassic-Park-Code-Archaeologist","phase":"superhuman","origin":"superhuman","title":"The \"Jurassic-Park Code Archaeologist\"","when":"Modernizing ancient undocumented legacy modules with 100% parity.","prompt":"Activate Jurassic-Park Code Archaeologist mode on this legacy module: (1) map every hidden dependency, global side effect, and undocumented edge case without changing a line; (2) write a Golden-Master characterization test suite locking exact current inputs/outputs; (3) rewrite cleanly in modern typed architecture; (4) prove 100% behavioral parity against the Golden-Master suite."},
  {"id":"chameleon-ui","codename":"Polymorphic-Adaptive-UI","phase":"superhuman","origin":"superhuman","title":"The \"Chameleon-UI\" Protocol","when":"Shipping one domain core with live-switching Novice & Power-User Cockpit views.","prompt":"Stop building one static compromise UI. Architect this app as a Chameleon-UI separating core domain actions from presentation views: support instant live switching between (1) Focused Novice Mode (guided, progressive disclosure), (2) Power-User Cockpit Mode (high density, keyboard-first, bulk actions), and (3) Dynamic Custom Views safely assembled from verified primitives."},
  {"id":"ghost-swarm","codename":"Operation-Synthetic-Focus-Group","phase":"final-boss","origin":"final-boss","title":"The \"Ghost-User Swarm\"","when":"Running a 5-persona usability & accessibility audit before real humans see the build.","prompt":"Launch the Ghost-User Swarm against our live build (or start with `viber ghost`). Spawn 5 independent simulated users with ZERO codebase knowledge: (1) Distracted First-Timer (375px mobile, slow 3G, 10s skim), (2) Impatient Skeptic (never reads instructions, clicks what looks obvious), (3) Keyboard Power User (Tab/Enter/shortcuts only), (4) Screen-Reader User (semantic landmarks, ARIA, focus order), and (5) Chaos Tester (weird inputs, Back mid-flow, reload). Output step-by-step confusion narration and a ranked UX Friction Heat-Map with concrete fixes."},
  {"id":"reverse-turing","codename":"AI-Tell-Exterminator","phase":"final-boss","origin":"final-boss","title":"The \"Reverse-Turing Forensic Audit\"","when":"Stripping every subconscious micro-tell that screams \"this was vibe-coded.\"","prompt":"Run a Reverse-Turing Forensic Audit across the product as a cynical critic trying to prove it was AI-generated. Hunt every visible string, empty state, loading label, error toast, and confirmation dialog for AI tells (\"An unexpected error occurred\", \"No items found\", \"Get started today\", robotic politeness, symmetrical filler layouts). List exact file locations and rewrite each with sharp, domain-specific human craft stating what happened and what to do next."}, // viber-ignore
  {"id":"outage-drill","codename":"Operation-Sleep-Deprived-Founder","phase":"final-boss","origin":"final-boss","title":"The \"2AM-Future-You\" Outage Drill","when":"Ensuring you can debug production failures in 60 seconds with zero memory (run `viber drill`).","prompt":"Run the 2AM-Future-You Outage Drill. Pretend it is 6 months later, you have zero memory of this chat, and production just broke. Trace 3 realistic failures: (1) third-party API timeout or shape change, (2) partial DB write leaving inconsistent state, (3) background job/webhook crash mid-flight. Kill silent catch blocks, add structured logs with request IDs, add timeouts and a /health check, and write a 1-page RUNBOOK.md with exact triage and rollback steps."},
  {"id":"feature-guillotine","codename":"1-Button-Iconic-Rewrite","phase":"final-boss","origin":"final-boss","title":"The \"Anti-Feature Guillotine\"","when":"Cutting 50% of bloated controls to make the core magic 10x sharper (run `viber cut`).","prompt":"Execute the Anti-Feature Guillotine across every screen, nav link, toggle, and step from first open to the core \"aha!\" moment. Pitch a radical redesign cutting 50% of visible surface: (1) settings replaceable by smart defaults, (2) multi-step flows collapsible into one signature action, and (3) distracting secondary tabs/widgets to cut or hide. Show before-and-after click counts before executing the cut."},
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
  { id: 'GOBLIN-001', sev: 'high', pts: 12, label: '[Paranoid-Goblin] eval() / new Function() execution', rx: /\b(?:eval\s*\(|new\s+Function\s*\()/ }, // viber-ignore
  { id: 'GOBLIN-002', sev: 'high', pts: 10, label: '[Paranoid-Goblin] dangerouslySetInnerHTML XSS sink', rx: /dangerouslySetInnerHTML\b/ }, // viber-ignore
  { id: 'AMNESIA-001', sev: 'high', pts: 12, label: '[Bouncer-With-Amnesia] Permissive RLS USING (true)', rx: /USING\s*\(\s*true\s*\)/i }, // viber-ignore
  { id: 'POLY-001', sev: 'medium', pts: 6, label: '[Polygraph-Test] Skipped/neutered test', rx: /\b(?:it\.skip|test\.skip|describe\.skip|xit)\s*\(/ }, // viber-ignore
  { id: 'TURING-001', sev: 'medium', pts: 6, label: '[Reverse-Turing] Robotic generic error message', rx: /\b(?:an\s+unexpected\s+error\s+occurred|oops!\s*something\s+went\s+wrong|something\s+went\s+wrong\.?\s+please\s+try\s+again)\b/i }, // viber-ignore
  { id: 'TURING-002', sev: 'low', pts: 4, label: '[Reverse-Turing] Sterile template CTA / empty-state tell', rx: /\b(?:get\s+started\s+today|welcome\s+to\s+your\s+dashboard|your\s+journey\s+starts\s+here|all-in-one\s+solution)\b/i }, // viber-ignore
  { id: 'SEC-001', sev: 'critical', pts: 40, label: '[Pants-On-Before-Prod] Possible hardcoded API secret', rx: new RegExp('\\b(?:sk-' + '[A-Za-z0-9_-]{18,}|AKIA' + '[0-9A-Z]{16})\\b') }, // viber-ignore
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
    return `${p.id} ${p.codename || ''} ${p.title} ${p.when} ${p.prompt}`.toLowerCase().includes(q);
  });

  if (filtered.length === 0) {
    protocolGrid.innerHTML = '<div class="panel" style="padding:16px;font-family:var(--mono);font-size:12px;">No protocols match that filter.</div>';
    return;
  }

  protocolGrid.innerHTML = '';
  filtered.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'proto-card';
    const tagCls = p.origin === 'anti-slop' ? 'proto-tag-as' : p.origin === 'slop-slayer' ? 'proto-tag-ss' : p.origin === 'superhuman' ? 'proto-tag-bh' : p.origin === 'final-boss' ? 'proto-tag-fb' : 'proto-tag-vl';
    card.innerHTML = `
      <div class="proto-top"><span>${p.phase.toUpperCase()}</span><span class="${tagCls}">${p.origin.toUpperCase()}</span></div>
      ${p.codename ? `<div class="proto-codename">// ${p.codename}</div>` : ''}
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

// Chameleon-UI: Live Novice <-> Power-User Cockpit mode switch
const chameleonBtn = document.getElementById('chameleon-toggle');
chameleonBtn.addEventListener('click', () => {
  const isCockpit = document.body.classList.toggle('cockpit');
  chameleonBtn.textContent = isCockpit ? 'Novice Mode' : 'Cockpit Mode';
  chameleonBtn.classList.toggle('chameleon-active', isCockpit);
  notify(isCockpit ? 'Chameleon-UI: Power-User Cockpit ON' : 'Chameleon-UI: Focused Novice Mode ON');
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
