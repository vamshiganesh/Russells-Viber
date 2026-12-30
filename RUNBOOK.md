# RUNBOOK.md — 2AM-Future-You Recovery Sheet (russells-viber)

> Written so a sleep-deprived human with zero memory of this chat can diagnose and stabilize an outage in under 60 seconds.

## 1. Instant Triage Commands
```bash
# Verify workspace & dependencies
node ./bin/viber.mjs doctor
node ./bin/viber.mjs scan . --strict
npm test
```

## 2. Emergency Rollback (Zero-Guesswork)
```bash
# List known-good precook anchors
viber precook list
# Jump safely to a clean branch from the last verified tag
viber precook rollback <precook-tag>
```

## 3. Three Realistic Failure Drills
1. **External API timeout / shape change:** Check timeout & fallback handling (0 untimed fetch file(s) flagged). Confirm HTTP 429/502 degrades cleanly.
2. **Partial write / corrupted state:** Inspect latest commit diff (`git log -n 5 --oneline`), restore from latest `precook` tag if state invariants broke.
3. **Silent failure / empty screen:** Eliminate silent `catch {}` blocks (0 flagged). Check logs with correlation IDs and reproduce with minimal payload.

## 4. Current Operational Baseline
- 2AM Survive-In-60s Score: **100/100**
- Health endpoint detected: **NO (N/A if CLI/static)**
- Structured logger detected: **NO**
- Automated tests detected: **YES**
