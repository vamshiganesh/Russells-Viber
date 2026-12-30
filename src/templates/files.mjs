export const TEMPLATE_GOAL = `# goal.md — Project North Star

## One-Line Outcome
Describe what this product does and why someone would share it.

## Physical Artifact Anchor
Example: 1970s Dieter Rams Braun instrument / Swiss railway timetable / Japanese signage.

## 5-Line Taste Calibration Vector
- **Admire 1:**
- **Admire 2:**
- **Admire 3:**
- **Hate 1:** Generic AI SaaS gradients, filler cards, fake glassmorphism.
- **Hate 2:** Dead buttons, placeholder data, polite sycophantic audits.

## Locked MVP Scope
- [ ] Core end-to-end loop (greybox first)
- [ ] Realistic seed data
- [ ] Verified build + \`viber scan --strict\`
`;

export const TEMPLATE_INVARIANTS = `# INVARIANTS.md — Unbreakable Architectural Laws

1. Single source of truth for state and design tokens (\`tokens.json\`).
2. Zero dead clicks: every rendered control performs a real action or is omitted.
3. No hardcoded secrets, API keys, or credentials anywhere in source or logs.
4. No arbitrary one-off hex colors outside \`tokens.json\`.
5. Every non-trivial fix starts with a 3-part Blast-Radius Plan and ends with a real check.
`;

export const TEMPLATE_DESIGN_RULES = `# design_rules.md — Anti-Cliché Blacklist

## Banned Visuals
- NO purple/indigo/cyan gradients
- NO dark-mode neon box-shadow glows
- NO fake glassmorphism blur-on-blur cards
- NO 3-equal-column emoji feature card grids

## Banned Copy
- NO "Supercharge", "Elevate", "Unlock", "Seamless", "Next-Gen"
- NO "Lorem ipsum", "John Doe", "Acme Corp"
- NO verbose captions lecturing users on obvious controls or praising the UI

## Banned Second-Order AI Tells ("Anti-Slop Slop")
- NO \`01 ·\` / \`02 ·\` / \`STEP 01\` sequential eyebrow numbering on every section or card
- NO chained middle-dot uppercase labels (\`A · B · C\`)
- NO monospace on buttons, section headings, or body prose — reserve it for code, IDs, and tabular numbers
- NO \`Inter\`, \`Space Grotesk\`, or \`JetBrains Mono\` defaults without an explicit typographic reason
- NO box-in-box equal-height card soup with awkward dead vertical voids
`;

export const TEMPLATE_TODO = `# todo.md — Active Backlog

- [ ] Fill out \`goal.md\` Taste Vector & Physical Artifact Anchor
- [ ] Build greybox end-to-end loop first
- [ ] Run \`viber scan\` before first milestone commit
`;

export const TEMPLATE_DONE = `# done.md — Completed Milestones

- [x] Initialized Russells-Viber Anti-Slop Control Plane
`;

export const TEMPLATE_NEVER_AGAIN = `# NEVER_AGAIN.md — Recurring Blind-Spot Checklist

Add mistakes caught during reviews so they never repeat across sessions.

- [ ] Never ship empty click handlers or \`href="#"\` stubs.
- [ ] Never rewrite unrelated working files during a targeted bug fix.
- [ ] Never claim a build works without executing and inspecting it.
- [ ] Never trade purple gradients for beige monospace wireframe soup (\`01 ·\`, mono buttons, box-in-box cards).
`;

export const TEMPLATE_TOKENS = {
  archetype: 'editorial-instrument',
  color: {
    canvas: '#FAFAF8',
    surface: '#FFFFFF',
    recessed: '#F2F1EC',
    ink: '#18181B',
    inkMuted: '#52525B',
    border: '#E4E2DC',
    accent: '#C2410C',
    success: '#166534',
    danger: '#B91C1C',
  },
  typography: {
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    serif: '"Iowan Old Style", "Palatino Linotype", Georgia, serif',
    mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  },
  radius: { none: '0px', sm: '4px', md: '8px' },
  motion: { fast: '90ms', base: '160ms' },
};
