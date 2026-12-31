# design_rules.md — Anti-Cliché Blacklist

## Banned Visual Patterns
- NO purple, indigo, violet, or cyan multi-stop linear/radial gradients.
- NO generic dark-mode neon box-shadow glows (`0 0 24px rgba(139, 92, 246, ...)`).
- NO fake glassmorphism blur-on-blur cards (`backdrop-filter: blur(...)` stacked over noisy shapes).
- NO 3-equal-column generic feature card grids with centered emoji icons.
- NO ungrounded floating blobs, mesh gradients, or stock wave dividers.

## Banned Copy Patterns
- NO `Supercharge`, `Elevate`, `Unlock`, `Seamless`, `Next-Gen`, `Revolutionize`, `Unleash the power of`.
- NO `Lorem ipsum`, `John Doe`, `Jane Doe`, `Acme Corp`, `Foo Bar`, `Test 1`.

## Required Craft Signals
- Surface hierarchy built from matte tone shifts + crisp `1px` hairlines.
- Max 2 font families: one geometric/grotesk display/body stack + one tabular monospace stack.
- Single signal accent color (`#D9481E` international orange) reserved strictly for active states, primary actions, and critical callouts.
- Realistic entropy in sample data: uneven titles, real statuses, honest timestamps.
- Keyboard-first interactions (`Cmd/Ctrl+K` or `/` search, `Esc` close, `~` Dev Tuning Panel).
