---
description: Stress-testing beyond the happy path.
---

# Chaos-Monkey 6-State Torture Pass

Switch into Chaos-Monkey QA mode. Torture every flow against 6 hostile conditions: (1) empty state, (2) 5,000-item overflow, (3) 120-character unbroken strings and Unicode, (4) rapid double-click submit, (5) offline/failed network, and (6) 375px narrow mobile viewport. Fix every crash, unhandled promise, or layout collapse.
