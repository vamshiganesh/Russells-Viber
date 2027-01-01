<p align="center">
  <img src="assets/hero-banner.svg" alt="Russells-Viber — The Anti-Slop Control Plane" width="100%">
</p>

<p align="center">
  <img src="assets/anti-slop-badge.svg" alt="Anti-Slop Score 100/100 Grade A+">
  <img src="https://img.shields.io/badge/deps-0_runtime-141413?style=flat-square" alt="Zero Dependencies">
  <img src="https://img.shields.io/badge/protocols-58_unified-D9481E?style=flat-square" alt="58 Unified Protocols">
  <img src="https://img.shields.io/badge/license-MIT-575550?style=flat-square" alt="MIT License">
</p>

# Russells-Viber

> **“The viber that audits all vibers that don’t audit themselves.”**
> Zero-dependency security & craft guardrail for AI-built apps: **live URL auditing with read-only Supabase probing & `--fix` patches**, **Stop Hooks that block defects before your agent finishes**, **brownfield baselines + Git-history secret sniffing**, and a **421-token MCP server**.

---

## Why Engineers Keep It Wired

Prompt files get ignored by turn 15. **`Russells-Viber` closes the feedback loop deterministically — zero runtime dependencies, zero Playwright, zero SaaS:**

- **`rv roast <url> --fix`** — Audits live headers, cookies, exposed `/.env` & `/.git/HEAD`, served JS bundles (`service_role` JWTs, `sk_live_` keys), and read-only Supabase `anon` OpenAPI table exposure — then prints a host-aware patch (`vercel.json`, `_headers`, `next.config.mjs`).
- **`rv gate` (Stop Hook)** — Native lifecycle hooks for **Claude Code, Cursor, and Gemini CLI** block completion on secrets, SQLi/XSS, empty `catch {}`, or dead clicks (with a 2-retry circuit breaker so agents never loop).
- **`rv scan --save-baseline` & `--history`** — Freeze legacy debt by content fingerprint (frequency-aware so new duplicates still fail!) and scan past Git commits for deleted leaked keys.
- **`rv mcp` (`1,681 bytes` / ~421 tokens)** — 6 flat-schema tools with `readOnlyHint`, `cwd` support, and `notepadMode` locking — ~20× smaller than typical MCP servers.
- **`rv style apply <kit>`** — 6 hand-crafted physical-artifact CSS kits (`swiss-transit`, `braun-instrument`, `broadsheet`, `cockpit-dark`, `botanical-vellum`, `blueprint-cad`) with Tailwind v4 `@theme` tokens.

*Plus SARIF 2.1.0 CI output, a 1-line GitHub Action PR bot, and a collapsible 58-protocol library targeting 6 coding agents.*

---

## Real Proof (Not Vaporware)

We ran `viber scan` on two fixtures inside [`examples/slop-to-craft/`](examples/slop-to-craft/):

<p align="center">
  <img src="assets/score-comparison.svg" alt="Before 39/100 Grade F vs After 100/100 Grade A+" width="100%">
</p>

```text
╔══════════════════════════════════════════════════════════╗
║ RUSSELLS-VIBER · ANTI-SLOP AUDIT CARD                    ║
╠══════════════════════════════════════════════════════════╣
║ SCORE:  39/100   GRADE: F    POTEMKIN ALERT — REBUILD    ║
║ SECURITY:  63/100   CRAFT:   1/100   FILES: 1            ║
╟──────────────────────────────────────────────────────────╢
║ TASTE       ░░░░░░░░░░░░   1/25                          ║
║ COPY        ░░░░░░░░░░░░   0/20                          ║
║ DEAD-CLICKS ██░░░░░░░░░░   3/20                          ║
║ SECRETS     ████████████  15/15                          ║
║ HYGIENE     ████████████  10/10                          ║
║ PROTOCOL    ████████████  10/10                          ║
╚══════════════════════════════════════════════════════════╝
```

And our own interactive web playground (`site/`, 1,200+ lines) and full source tree (`src/`) both score **100/100 (Grade A+)** in CI on every push.

---

## 1-Line GitHub Action (PR Slop-Check Bot)

Drop 5 lines into `.github/workflows/viber.yml` to block **Security** issues (`--security-only`) while posting an advisory **Craft** roast on every PR:

```yaml
name: Slop & Security Gate
on: [pull_request]
jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: vamshiganesh/Russells-Viber@main
        with:
          security-only: "true"   # hard-fail on secrets/RLS/XSS/dead clicks; craft stays advisory
          min-score: "85"
```

## 30-Second Quick Start

```bash
# Install globally from GitHub (binary aliases: `rv`, `russells-viber`, `viber`)
npm install -g github:vamshiganesh/Russells-Viber

# Audit any repo immediately — splits Security Score vs. Craft Score
rv scan . --card
rv scan . --security-only --strict   # hard CI gate (zero false positives on Inter/gradients)

# Audit a live deployed URL in 2 seconds (zero Playwright — headers, cookies, dotfiles & JS bundles!)
rv roast https://example.com --card
rv roast http://localhost:3000 --allow-local --security-only

# Opt-in workspace setup (clean .viber/ root + auto-detected IDE + Stop Hook!)
rv init                              # installs Stop Hook for Claude/Cursor/Gemini automatically
rv init --ide claude,cursor          # pick exact IDEs (pass --no-hooks to skip lifecycle hooks)

# Lock a museum-grade physical-artifact design kit before prompting UI
rv style list
rv style apply braun-instrument      # writes tokens.json, design-system.css & STYLE_BRIEF.md

# Connect the ultra-lean MCP stdio server (6 tools, 1,681 bytes / ~421 schema tokens)
rv init --mcp                        # auto-wires .mcp.json / .cursor/mcp.json / .gemini/settings.json
rv mcp --config                      # prints npx snippet (--global for "command": "rv")
```

> **Note:** On systems where `viber` collides with Rakuten Viber, use `rv` or `russells-viber`.

**What `rv init` creates (non-destructive, clean root by default):**
- Anchors stored neatly in `.viber/`: `goal.md`, `INVARIANTS.md`, `design_rules.md`, `tokens.json`, `todo.md`, `done.md`, `NEVER_AGAIN.md` (pass `--root-files` for root placement)
- **Native agent adapters (auto-detected, or `--ide claude,codex,cursor,copilot,gemini,windsurf` / `--ide all`):**

| Coding Agent | Files Generated |
| :--- | :--- |
| **Claude Code** | `CLAUDE.md` + 12 slash commands in `.claude/commands/` |
| **OpenAI Codex / Universal** | `AGENTS.md` |
| **Cursor** | `.cursor/rules/russells-viber.mdc` |
| **GitHub Copilot** | `.github/copilot-instructions.md` |
| **Gemini CLI & Antigravity** | `GEMINI.md` + `.agents/skills/russells-viber/SKILL.md` |
| **Windsurf** | `.windsurfrules` |

---

## Start With 4 Core Workflows

Most teams only need 4 commands day to day — everything else lives below as optional QA and workflow utilities:

| Command | What It Actually Does |
| :--- | :--- |
| `rv init` | Clean `.viber/` anchors + auto-detected IDE rules + lifecycle Stop Hooks (`--ide all\|claude,cursor`, `--mcp [--global]`, `--root-files`, `--no-hooks`) |
| `rv gate` | **Gauntlet Stop Hook** — blocks AI from finishing with security/dead-click defects (max 2 retries, `--format claude\|cursor\|gemini\|plain`, `--run-tests`, `--check-notepad`) |
| `rv roast <url>` | **Zero-dep live URL audit** — checks security headers, cookies, exposed `/.env` & `/.git/HEAD`, served JS/CSS bundles (incl. `service_role` JWTs, `sk_live_` keys & read-only Supabase `anon` OpenAPI exposure), SEO/UX & TTFB (`--fix`, `--allow-local`, `--security-only`, `--no-probes`, `--card`, `--md`, `--json`, `--badge`) |
| `rv style [list\|apply <kit>]` | **6 Physical-Artifact Design Kits** (`swiss-transit`, `braun-instrument`, `broadsheet`, `cockpit-dark`, `botanical-vellum`, `blueprint-cad`) → writes `design-system.css`, `tokens.json`, `STYLE_BRIEF.md` |

### Scan & Integration

| Command | What It Actually Does |
| :--- | :--- |
| `rv scan [dir]` | Dual **Security** vs **Craft** audit with brownfield baselines & git-history secret check (`--save-baseline`, `--no-baseline`, `--clear-baseline`, `--history[=N]`, `--security-only`, `--staged`, `--diff[=ref]`, `--strict`, `--min N`, `--no-state`, `--quiet`, `--calm`, `--card`, `--badge out.svg`, `--json`, `--md`, `--sarif`, `--ignore-rule ID`) |
| `viber deps [--online] [--calm]` | **Slop-Squat Swatter** — flags unpinned `*`/`latest`, risky sources, install hooks & fake npm names |
| `rv mcp [--config]` | **Token-minimal MCP stdio server** — 6 flat-schema tools (`rv_scan`, `rv_roast`, `rv_style`, `rv_ux`, `rv_protocol`, `rv_checkpoint`) in `1,681 bytes` (~421 tokens) with `readOnlyHint`, `cwd` support & deduplicated outputs (`--config`, `--global`, `--stats`, `--json`) |

### Advanced / QA Utilities

| Command | What It Actually Does |
| :--- | :--- |
| `viber ghost [dir]` | **Ghost-User Swarm** — 5-persona static UX/a11y heat-map + Playwright synthetic focus-group packet |
| `viber drill [dir]` | **2AM-Future-You Outage Drill** — 60s debuggability score + optional `--runbook` generator |
| `viber cut [dir]` | **Anti-Feature Guillotine** — counts interactive controls & nav clutter; pitches a 50% surface cut |
| `viber precook [name]` | Commits pending work & tags a clean Git checkpoint (`list`, `rollback <tag>`) |
| `viber notepad [on\|off\|add]` | Hard read-only brainstorm lock + timestamped capture in `.viber/notepad.md` |
| `viber handoff` | Emits a tight `<400`-word `HANDOFF.md` baton from live Git log, invariants & todos |
| `viber council [dir]` | Generates a **zero-chat-history** 3-Persona Adversarial Council QA packet |
| `viber prompt [id\|search]` | Instant lookup across all **58 unified protocols** across 9 phases |
| `viber showroom` | Drops self-contained `showroom.html` + zero-dep `~` Dev Tuning Panel (`tuning-panel.js`) |
| `viber styles` | Generates the interactive **10-Style Vertical Slice Matrix** HTML |
| `viber hook [install [--force]\|remove\|status]` | Staged, stateless Git `pre-commit` gate (refuses to overwrite custom hooks without `--force` backup) |
| `viber doctor` | Checks Node version, Git, anchors, hook, `.viberrc.json`, `.viberignore`, and precook tags |

> **What It Catches (and Doesn't):** `rv scan` is a fast heuristic guardrail (secrets, `USING (true)` RLS, SQLi/XSS sinks, empty `catch`, dead handlers, and common visual/copy tells). `rv roast` catches real HTTP header, cookie, exposed-dotfile, and live bundle secret issues. Static checks **cannot** replace real browser rendering or human taste for layout spacing, broken mobile overflow, or runtime JS exceptions — pair them with visual inspection before shipping.

### Share Your Repo’s Score

```bash
viber scan ./src --card --badge ./assets/anti-slop-badge.svg
```

Paste the ASCII card on X/Reddit/Discord or embed the generated SVG badge right in your README.

---

## The 5-Step Anti-Slop Production Loop

<p align="center">
  <img src="assets/architecture-loop.svg" alt="5-Step Anti-Slop Production Loop" width="100%">
</p>

1. **Anchor & Ban** — Taste Vector, Physical Artifact Anchor, Anti-Cliché Blacklist, `tokens.json`, `INVARIANTS.md`.
2. **Greybox Core** — Ship the working loop with realistic seed entropy and the Zero-Dead-Click Contract.
3. **Build & Torture** — Closed-Loop Build-Run-Inspect, Chaos-Monkey 6-state stress pass, `~` Dev Tuning Panel.
4. **Subtract & QA** — 30% UI Subtraction Pass, 100ms Tactile Feel Pass, blind 3-Persona Adversarial Council.
5. **Precook & Pass** — Tag `precook` Git anchors, run secret/bloat gates, emit `HANDOFF.md` before context rots.

---

## Interactive Web Playground (`site/`)

Zero dependencies, zero build step. Open [`site/index.html`](site/index.html) directly in any browser (or serve it on GitHub Pages):
- **Live Anti-Slop Analyzer** — paste HTML/CSS/JS/TSX and watch defects & scores update instantly, plus 1-click **"Copy Share Card"**
- **10-Style Vertical Slice Switcher** — click any curated non-slop design archetype (Braun/Swiss, Field Synth, Japanese Rail, Architectural Monograph, Broadsheet, Tactical OLED, Phosphor Lab, Bauhaus, Clinical Lab, Warm Vellum), apply it live to the page, and export `tokens.json`
- **Searchable 58-Protocol Library** — instant search (`/` or `Cmd/Ctrl+K`), filter by phase/origin, 1-click copy
- **Real `~` Dev Tuning Panel** — press `~` to dial density, radius, border weight, motion timing, and an 80px grid overlay live

---

## The 58 Unified Protocols (Short IDs, Unhinged Codenames)

<details>
<summary>Expand all 9 phases (generated from <code>src/protocols/registry.mjs</code> into <code>docs/PROTOCOLS.md</code>)</summary>

- **01 · Kickoff & Architecture (6)** — `Air-Traffic-Control`, `Operation Ugly-Box-First`, `Goldfish-Brain-Cure`, `Yap-To-Blueprint-Shredder`, `Vibe-Compass-Calibration`, `Time-Machine-Autopsy`
- **02 · Anti-Slop Taste & Design (9)** — `Purple-Gradient-Restraining-Order`, `Steal-From-Dieter-Rams`, `Hex-Code-Prison`, `Style-Speed-Dating`, `Put-A-Ring-On-The-CSS`, `The-30%-Noise-Guillotine`, `Crispy-Click-Juice`, `Four-Way-Taste-Off`, `Beige-Mono-Rehab` (*Second-Order AI Slop*)
- **03 · Parallel Execution & Swarm (6)** — `Zerg-Rush-With-Borders`, `Stop-Polishing-The-Doorknob`, `The-IKEA-Component-Mall`, `Hands-Off-The-Keyboard`, `God-Mode-Slider-Box`, `Dont-Delete-My-Good-Stuff`
- **04 · Engineering Depth & State (7)** — `No-Cardboard-Buttons`, `Ban-John-Doe-Forever`, `Stone-Tablet-Laws`, `Scalpel-Not-Dynamite`, `Anti-Wall-Of-Diff` (*Bite-Sized-Nugget*), `Boss-Fight-Warp-Pipe`, `Quit-Polishing-The-Login`
- **05 · Gauntlet QA & Council (9)** — `Zero-Mercy-Blind-Gauntlet`, `Three-Haters-In-A-Room`, `Drop-The-Glazing-Audit`, `Six-State-Torture-Chamber`, `No-Lying-To-Mom` (*Polygraph-Test*), `Prove-It-Or-Shut-Up`, `Use-Your-Eyeballs-Pass`, `Were-Getting-Mogged-Diff`, `Groundhog-Day-Detector`
- **06 · Safety, Speed & Handoff (6)** — `Panic-Button-Save-Point`, `Amnesia-Proof-Relay-Baton`, `Marie-Kondo-With-A-Chainsaw` (*Spaghetti-Exorcist*), `RAM-Diet-Exorcism`, `Dont-Fry-My-Laptop`, `Rage-Notes-To-Tickets`
- **07 · Slop-Slayer Security (6)** — `Operation-No-Sneak-Peek` (*Bouncer-With-Amnesia*), `The-Naked-Key-Sniffer` (*Pants-On-Before-Prod*), `Fake-ID-Registry-Check` (*Slop-Squat Swatter*), `Anti-Bankruptcy-Bouncer` (*Wallet-Bodyguard*), `Trust-Nobody-Not-Even-Yourself` (*Paranoid-Goblin*), `Zero-Ego-2AM-Red-Team-Raid`
- **08 · Beyond-Human-Dev (5)** — `Gladiator-Thunderdome` (3-stack bake-off), `10000-Monkey-Fuzz-Apocalypse`, `Zero-Downtime-Clone-Rehearsal` (*Time-Travel Migration*), `Jurassic-Park-Code-Archaeologist`, `Polymorphic-Adaptive-UI` (*Chameleon-UI*)
- **09 · Final-Boss Ship Gates (4)** — `Operation-Synthetic-Focus-Group` (*Ghost-User Swarm* · `viber ghost`), `AI-Tell-Exterminator` (*Reverse-Turing Forensic Audit*), `Operation-Sleep-Deprived-Founder` (*2AM-Future-You Outage Drill* · `viber drill`), `1-Button-Iconic-Rewrite` (*Anti-Feature Guillotine* · `viber cut`)

</details>

### Interactive Playground Upgrades (`site/`)
- **Live Chameleon-UI Switch** — click `Cockpit Mode` in the header to toggle between Focused Novice spacing and dense Power-User Cockpit mode
- **Slop-Slayer Live Rules** — catches `eval()` / `dangerouslySetInnerHTML` (`Paranoid-Goblin`), `USING (true)` RLS (`Bouncer-With-Amnesia`), and `test.skip()` (`Polygraph-Test`) right in your browser

---

## Repository Hygiene & Testing

```bash
npm test                                                       # Full test suite (CLI, parity, deps, ghost, drill, cut, scanner, compiler, site)
node ./bin/viber.mjs scan ./site --strict --min 95             # 100/100 (Grade A+)
node ./bin/viber.mjs scan ./examples/slop-to-craft/craft-sample --strict --min 95
```

Zero runtime dependencies (`dependencies` is absent in `package.json`). Runs on Node.js 20+ across Windows, macOS, and Linux.

---

## Contributing

PRs are super welcome—especially new scanner rules, non-slop style archetypes, agent adapters, and battle-tested protocols. See [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## License

MIT © [vamshiganesh](https://github.com/vamshiganesh)

---

<p align="center">
  If this caught a purple gradient, a dead button, or a leaked key in your repo, drop a ★ on <strong>Russells-Viber</strong>.
</p>
