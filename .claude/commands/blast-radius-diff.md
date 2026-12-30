---
description: Preventing wholesale file rewrites during targeted bug fixes.
---

# Surgical Diff & Blast-Radius Plan

Before modifying code, output a 3-part Blast-Radius Plan: (1) exact files and functions you will touch, (2) adjacent features or state that could be affected, and (3) exact test/check you will run to prove no regression occurred. Make the smallest surgical edit possible.
