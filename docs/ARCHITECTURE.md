# Architecture

`Russells-Viber` is structured as a zero-dependency Node.js (>=20) ESM CLI with three clean boundaries:

1. **Canonical Protocol Registry (`src/protocols/registry.mjs`)** — Single source of truth for all 58 protocols across 9 phases (`kickoff`, `taste`, `swarm`, `engineering`, `gauntlet`, `safety`, `security`, `superhuman`, `final-boss`), pairing short CLI IDs with memorable codenames.
2. **Deterministic Core Engine (`src/core/`)** — Static Anti-Slop Scanner (`scanner.mjs`), live URL auditor (`http-audit.mjs`), zero-dep token-minimal MCP stdio server (`mcp-server.mjs`), safe atomic file utilities (`fs-utils.mjs`), Git checkpoint/rollback helpers (`git.mjs`), workspace lock state (`config.mjs`), and industrial ANSI formatter (`ui.mjs`).
3. **Distribution Surfaces**
   - `src/protocols/compiler.mjs` — Compiles the canonical rules into native configs for Claude Code, OpenAI Codex, Cursor, GitHub Copilot, Gemini CLI / Antigravity, and Windsurf.
   - `src/commands/` — 18 focused CLI commands (`init`, `scan`, `gate`, `roast`, `mcp`, `deps`, `ghost`, `drill`, `cut`, `precook`, `notepad`, `handoff`, `prompt`, `council`, `showroom`, `styles`, `hook`, `doctor`).
   - `src/templates/` — Zero-dependency HTML/JS artifacts (`showroom.html`, `style-matrix.html`, `tuning-panel.js`).
   - `site/` — GitHub Pages ready interactive playground passing our own strict Anti-Slop audit.

## Why Determinism Beats Plain Prompts
LLMs drift after long context windows. `Russells-Viber` pairs readable markdown rules with hard checks:
- Static regex/AST-light rules catch visual clichés, placeholder identities, empty click handlers, and leaked credentials.
- `viber precook` creates real Git tags with non-destructive rollback branches.
- `viber notepad` persists an explicit lock flag in `.viber/state.json`.
- `viber council` emits a fresh-context packet stripping conversation history to eliminate confirmation bias.
