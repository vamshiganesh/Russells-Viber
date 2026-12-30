# Contributing to Russells-Viber

We welcome sharp, tested contributions—especially:
- **New Anti-Slop Scanner Rules** in `src/core/scanner.mjs` (include a test case in `test/scanner.test.mjs`).
- **New Style Archetypes** in `src/templates/style-matrix-html.mjs` (zero purple gradients, zero glassmorphism).
- **New Agent Adapters** in `src/protocols/compiler.mjs` (include a test in `test/compiler.test.mjs`).
- **New High-Leverage Protocols** in `src/protocols/registry.mjs` (concrete, actionable, zero fluff).

## Verification Before Opening a PR
```bash
npm test
node ./bin/viber.mjs scan ./site --strict
node ./bin/viber.mjs scan ./examples/slop-to-craft/craft-sample --strict
```
