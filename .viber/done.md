# done.md — Completed Milestones

- [x] Researched existing xQc vibe-coding repos to ensure unmistakable differentiation
- [x] Synthesized Velocity Arsenal (23 prompts) + Anti-Slop Manifesto (16 protocols) into 39 unified protocols
- [x] Locked `goal.md`, `INVARIANTS.md`, `design_rules.md`, and `tokens.json`
- [x] Built core engine (`ui.mjs`, `fs-utils.mjs`, `git.mjs`, `config.mjs`, `scanner.mjs`)
- [x] Built canonical 39-protocol registry & universal 6-agent compiler (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules`, Copilot, `GEMINI.md`/Antigravity `SKILL.md`, Windsurf)
- [x] Built all 11 CLI commands + `bin/viber.mjs` (zero dependencies)
- [x] Built self-contained HTML templates (`showroom.html`, `tuning-panel.js`, `style-matrix.html`)
- [x] Built interactive Swiss/Braun web playground (`site/`) — verified 100/100 Grade A+
- [x] Built dogfooded examples (`slop-sample`: 39/100 F → `craft-sample`: 100/100 A+)
- [x] Crafted custom SVG README visuals, generated `docs/PROTOCOLS.md`, `docs/ARCHITECTURE.md`, `docs/CONTRIBUTING.md`, GitHub CI
- [x] Passed all 10 automated tests (`npm test`)

## v1.1 Production Hardening
- [x] Expanded protocol registry to 54 unified protocols (12 CLI commands) and synced `goal.md`, `INVARIANTS.md`, `README.md`, and `site/index.html`
- [x] Single-source `site/data.js` generated via `scripts/sync-site.mjs` (`npm run sync:site`) with deep-equality parity test (`test/parity.test.mjs`)
- [x] Added `--staged`, `--diff[=ref]`, `--no-state`, `--sarif`, `--quiet`, `--calm`, `--ignore-rule`, `.viberrc.json`, and inline fix hints
- [x] Upgraded scanner with multiline CSS/JSX rules, CSS custom-property gradient tracking, aliased `eval`/bracketed DOM sinks, `SEC-006`, `GOBLIN-004/005/006`, `AMNESIA-002`, and second-order AI design rules (`SLOP-007`..`SLOP-010`, `COPY-004`)
- [x] Redesigned `showroom.html`, `style-matrix.html`, `tuning-panel.js`, and `site/` to eliminate beige monospace wireframe slop, `01 ·` numbering, orphan grids, and verbose self-narrating copy
- [x] Eliminated all 9 `innerHTML` sinks in `site/app.js`, `style-matrix-html.mjs`, and `tuning-panel.mjs`
- [x] Hardened `viber hook install` (refuses overwriting foreign hooks without `--force` backup), ignored `.viber/` during scans & `precook`, and fixed dereferenced `precook list` commit SHAs
- [x] Added `.viberignore` so the repository root passes its own strict audit at `100/100 (Grade A+)` in CI
- [x] Merged PR #1 & PR #2 into Final-Boss `main` — unified 58 protocols, 15 CLI commands, `site/data.js` parity, `--calm`/`--sarif`/`--staged`/`--diff`, `SLOP-007..010` + `COPY-004`, `TURING-001..004`, `ghost`/`drill`/`cut`, and `Beige-Mono-Rehab` UI polish
- [x] Phase 1 & 2 Agency Upgrade: added `rv gate` Gauntlet Stop Hook (Claude/Cursor/Gemini + loop circuit breaker + Notepad edit lock), 6 Physical-Artifact Design Kits (`rv style apply <kit>`), moved root anchors cleanly into `.viber/`, and synced kits to `site/data.js`
- [x] Phase 3 Live URL Auditor: added zero-dep `rv roast <url>` (`src/core/http-audit.mjs` + `src/commands/roast.mjs`) with DNS SSRF guard, bounded streaming reads, header/cookie audits, signature-verified dotfile probes, `service_role` JWT & `sk_live_` detectors, HTML SEO/a11y checks, and TTFB/payload reporting
- [x] Phase 4 Token-Minimal MCP Server: added zero-dep `rv mcp` stdio JSON-RPC 2.0 server (`src/core/mcp-server.mjs` + `src/commands/mcp.mjs`) exposing 6 flat-schema tools (`rv_scan`, `rv_roast`, `rv_style`, `rv_ux`, `rv_protocol`, `rv_checkpoint`) in 1,681 bytes (~421 schema tokens) with `readOnlyHint` annotations, `cwd` + root-boundary guards, `notepadMode` enforcement, `stdout` corruption guard, opt-in `rv init --mcp`, and `npx`-safe `rv mcp --config` snippet output
- [x] Phase 5 Proof, Fixes & Retention: Track A (split `http-audit.mjs` into `http-probes.mjs` + `http-fixes.mjs`, added read-only Supabase `anon` OpenAPI probe `LIVE-003` & host-aware `--fix` patches), Track B (added frequency-aware `.viber/baseline.json` integrated with `rv scan` & `rv gate`, plus bounded `rv scan --history[=N]` secret audit), Track C (calibrated `rv roast` on live sites fixing minified framework false positives / client-readable cookies / chunked `EXP-004` spam, added live 6-kit side-by-side preview in `site/`, refreshed `README.md` with live dual `SECURITY / CRAFT` card & collapsible protocol list, verified `npm pack --dry-run` at 46 files / 111.9 kB)
