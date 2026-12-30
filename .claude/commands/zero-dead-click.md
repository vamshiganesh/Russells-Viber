---
description: Eliminating fake buttons and Potemkin village toolbars.
---

# Zero-Dead-Click Contract

Enforce a strict Zero-Dead-Click Contract: every button, tab, filter, link, and menu item rendered in the UI MUST perform a real state change, navigation, or visible action. If a feature is not built yet, DO NOT render a fake or disabled placeholder button—wire it end-to-end or omit it until its milestone.
