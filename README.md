<p align="center">
  <img src="assets/hero-banner.svg" alt="Russells-Viber — The Anti-Slop Control Plane" width="100%">
</p>

<p align="center">
  <img src="assets/anti-slop-badge.svg" alt="Anti-Slop Score 100/100 Grade A+">
  <img src="https://img.shields.io/badge/deps-0_runtime-141413?style=flat-square" alt="Zero Dependencies">
  <img src="https://img.shields.io/badge/protocols-39_unified-D9481E?style=flat-square" alt="39 Unified Protocols">
  <img src="https://img.shields.io/badge/license-MIT-575550?style=flat-square" alt="MIT License">
</p>

<h3 align="center">
  “The viber that audits all vibers that don’t audit themselves.”
</h3>

<p align="center">
  <strong>Zero-dependency CLI · Static Anti-Slop Scanner · 6 Universal Agent Adapters · 39 Protocols · Live Playground</strong>
</p>

---

## Why This Exists

High-velocity vibe coding unlocked a wild new way to build software—inspired by chaotic marathon coding sessions where pure momentum ships working prototypes in hours.

**The catch:** without guardrails, every AI agent collapses into the exact same statistical mean:
- Purple/indigo gradients, neon dark-mode glows, and blur-on-blur cards
- `Lorem ipsum`, `John Doe`, `Acme Corp`, and fake placeholder buttons that do nothing
- Context rot after 20 turns, silent regressions, and sycophantic “looks great!” audits

Other repos dump a markdown list of prompts and call it a day. **LLMs forget plain text.**

**`Russells-Viber` turns vibe-coding discipline into executable infrastructure**—a zero-dependency CLI, real static scanner, Git checkpoint engine, state lock, fresh-context blind QA packet generator, drop-in `~` Dev Tuning Panel, 10-Style Vertical Slice Matrix, and universal compiler targeting **every** major coding agent from one single source of truth.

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
║ FILES: 1  LINES: 29  FINDINGS: 11                        ║
╟──────────────────────────────────────────────────────────╢
║ TASTE       ░░░░░░░░░░░░   1/25                          ║
║ COPY        ░░░░░░░░░░░░   0/20                          ║
║ DEAD-CLICKS ██░░░░░░░░░░   3/20                          ║
║ SECRETS     ████████████  15/15                          ║
║ HYGIENE     ████████████  10/10                          ║
║ PROTOCOL    ████████████  10/10                          ║
╚══════════════════════════════════════════════════════════╝
```

And our own interactive web playground (`site/`, 971 lines) scores **100/100 (Grade A+)** in CI on every push.

---

## 30-Second Quick Start

```bash
# Run directly with Node 20+ (clone or via npx once published)
git clone https://github.com/vamshiganesh/Russells-Viber.git
cd Russells-Viber
node ./bin/viber.mjs init
```

Or install globally right now from GitHub:

```bash
npm install -g github:vamshiganesh/Russells-Viber
viber init
```

**What `viber init` creates (non-destructively—never overwrites existing files):**
- Memory & Taste anchors: `goal.md`, `INVARIANTS.md`, `design_rules.md`, `tokens.json`, `todo.md`, `done.md`, `NEVER_AGAIN.md`
- **Native agent adapters compiled from one source of truth:**

| Coding Agent | Files Generated |
| :--- | :--- |
| **Claude Code** | `CLAUDE.md` + 12 slash commands in `.claude/commands/` |
| **OpenAI Codex / Universal** | `AGENTS.md` |
| **Cursor** | `.cursor/rules/russells-viber.mdc` |
| **GitHub Copilot** | `.github/copilot-instructions.md` |
| **Gemini CLI & Antigravity** | `GEMINI.md` + `.agents/skills/russells-viber/SKILL.md` |
| **Windsurf** | `.windsurfrules` |

---

## CLI Control Plane (11 Working Commands)

| Command | What It Actually Does |
| :--- | :--- |
| `viber init` | Bootstraps anchors + compiles rules for all 6 AI agents |
| `viber scan [dir]` | Real static Anti-Slop audit (`--strict`, `--min N`, `--card`, `--badge out.svg`, `--json`, `--md`) |
| `viber precook [name]` | Commits pending work & tags a clean Git checkpoint (`list`, `rollback <tag>`) |
| `viber notepad [on\|off\|add]` | Hard read-only brainstorm lock + timestamped capture in `.viber/notepad.md` |
| `viber handoff` | Emits a tight `<400`-word `HANDOFF.md` baton from live Git log, invariants & todos |
| `viber council [dir]` | Generates a **zero-chat-history** 3-Persona Adversarial Council QA packet |
| `viber prompt [id\|search]` | Instant lookup across all **39 unified protocols** (16 Anti-Slop + 23 Velocity) |
| `viber showroom` | Drops self-contained `showroom.html` + zero-dep `~` Dev Tuning Panel (`tuning-panel.js`) |
| `viber styles` | Drops interactive **10-Style Vertical Slice Matrix** with live `tokens.json` export |
| `viber hook [install\|remove]` | Real Git `pre-commit` gate blocking secret leaks & slop regressions |
| `viber doctor` | Checks Node version, Git, anchors, locks, and precook tags |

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
- **Searchable 39-Protocol Library** — instant search (`/` or `Cmd/Ctrl+K`), filter by phase/origin, 1-click copy
- **Real `~` Dev Tuning Panel** — press `~` to dial density, radius, border weight, motion timing, and an 80px grid overlay live

---

## The 39 Unified Protocols

Generated directly from the single source of truth ([`src/protocols/registry.mjs`](src/protocols/registry.mjs)) into [`docs/PROTOCOLS.md`](docs/PROTOCOLS.md):

- **01 · Kickoff & Architecture (6)** — Master Orchestrator, Greybox First, Memory Anchor, Big Yap Decomposer, 5-Line Taste Vector, 30-Day Pre-Mortem
- **02 · Anti-Slop Taste & Design (8)** — Anti-Cliché Blacklist, Physical Artifact Anchor, Tokens-Before-Pixels, 10-Style Matrix, Permanent Style Lock, 30% UI Subtraction, 100ms Tactile Feel, A/B Asset Picker
- **03 · Parallel Execution & Swarm (6)** — Component Swarm, Bottleneck Killer, Live Showroom, Passive Notepad Mode, `~` Dev Tuning Panel, Additive-Only Rule
- **04 · Engineering Depth & State (6)** — Zero-Dead-Click Contract, Realistic Seed-Data Law, Living Invariants Bible, Surgical Blast-Radius Diff, Late-State Emulator, Token-ROI Audit
- **05 · Gauntlet QA & Council (8)** — Fresh-Agent Blind Gauntlet, 3-Persona Adversarial Council, Anti-Sycophancy Brutal Audit, Chaos-Monkey 6-State Torture, Build-Run-Inspect, Self-Diagnosis, Competitive Benchmark, Cross-Project Blind-Spot Audit
- **06 · Safety, Speed & Handoff (5)** — Precook Git Checkpoint, Baton-Handoff Reset, Performance & Bloat Purge, Hardware & Privacy Guardrail, Walkthrough Bug Triage

---

## Repository Hygiene & Testing

```bash
npm test                                                       # 10/10 tests pass (CLI, scanner, compiler, site)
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
