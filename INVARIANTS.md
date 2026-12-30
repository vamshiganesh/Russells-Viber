# INVARIANTS.md — Unbreakable Architectural Laws

1. **Zero Runtime Dependencies:** `package.json` MUST have zero `dependencies`. Use only Node.js built-ins (`node:fs`, `node:path`, `node:child_process`, `node:test`, etc.).
2. **Zero Dead Clicks:** Every button, tab, link, filter, and modal trigger in `site/` and generated HTML tools MUST execute a real state change, copy action, or navigation.
3. **Eat Our Own Dog Food:** `site/` and `examples/slop-to-craft/craft-sample/` MUST pass `node ./bin/viber.mjs scan --strict` with zero critical defects and score >= 95.
4. **No Fake Data or Cliché Copy:** Never ship `Lorem ipsum`, `John Doe`, `Acme Corp`, purple/cyan gradients, neon dark-mode glows, or banned buzzwords (`Supercharge`, `Elevate`, `Unlock`, `Seamless`, `Next-Gen`) in product surfaces (only inside intentional `slop-sample` test fixtures and scanner rule definitions).
5. **Single Source of Truth for Protocols:** All 58 protocols live canonically in `src/protocols/registry.mjs`. Agent adapters, CLI lookup, docs (`docs/PROTOCOLS.md`), and the zero-build web playground (`site/data.js`) stay synchronized and verified by `test/parity.test.mjs`.
6. **Non-Destructive by Default:** `viber init` never overwrites an existing user `goal.md`, `INVARIANTS.md`, or source file without `--force`. `viber precook rollback` requires explicit checkpoint selection and preserves uncommitted files unless `--hard` is passed.
7. **Secret Hygiene:** Never emit real tokens, API keys, credentials, or local environment dumps in logs, terminal output, or sample fixtures. Test secret-detection fixtures use obviously synthetic split patterns.
8. **Cross-Platform Paths:** All file utilities use `node:path` and normalize `/` for generated Markdown/SVG/JSON outputs so Windows, macOS, and Linux behave identically.
