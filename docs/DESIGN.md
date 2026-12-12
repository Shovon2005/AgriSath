# AgriSathi Design Language — "Field Notebook"

An agronomist's working notebook, not a SaaS dashboard. Warm paper, soil-dark ink,
one leaf-green voice and a saffron highlighter. Data is the hero; decoration is
restrained and always carries meaning.

## Principles
1. **Evidence first.** Every number shows its unit, its range, and (where relevant) its caveat.
2. **Quiet surfaces, loud signals.** Neutrals are warm paper; colour is reserved for status and the primary action.
3. **Editorial hierarchy.** A serif display face for headlines and verdicts; a grotesque for UI; mono for measurements.
4. **Honest AI.** Confidence, model name and limitations are visible, never hidden behind tabs.
5. **Accessible by default.** AA contrast, visible focus, keyboard-complete, reduced-motion respected, dark mode.

## Type
| Role | Family | Use |
|------|--------|-----|
| Display | Fraunces (variable, optical size) | Page titles, verdicts, big numerals |
| UI | Hanken Grotesk | Body, labels, controls |
| Data | JetBrains Mono | Units, IDs, tabular figures |

## Colour tokens (CSS variables, RGB triplets)
| Token | Light | Dark | Meaning |
|-------|-------|------|---------|
| `surface` | #F4EFE4 | #11140E | Page background (paper / soil) |
| `card` | #FBF8F1 | #191D14 | Raised panels |
| `sunken` | #ECE6D6 | #0D100A | Inset wells, inputs |
| `ink` | #1C2217 | #ECEADD | Primary text |
| `muted` | #5B6453 | #A2A892 | Secondary text |
| `line` | #DAD2BE | #2C3325 | Hairlines |
| `leaf` | #2E6B3B | #86C48F | Primary action, healthy |
| `saffron` | #B97E08 | #E3A93A | Highlight, caution |
| `clay` | #B04E2B | #E58863 | Danger, deficit |
| `sky` | #2B6684 | #7DB4D0 | Information, water |

## Spacing, radius, elevation
4 px base grid. Radii: 6 (controls), 12 (cards), 20 (hero panels). Elevation is a 1 px
line plus a soft 2-step shadow; no glows, no gradients except the contour illustration.

## Motion
150–250 ms ease-out; `rise` (8 px) for entrances; all disabled under `prefers-reduced-motion`.

## Components
Primitives live in `frontend/src/components/ui`. Feature components are grouped by page
(`landing`, `studio`, `result`, `crops`, `benchmarks`, `methodology`, `history`).
