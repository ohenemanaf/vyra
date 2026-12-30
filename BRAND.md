# VYRA — Brand Guidelines & Visual Identity (v1.0)

**Tagline:** Design. Define. Develop.  
**Primary Message:** Turn your vision into something buildable.  
**Category:** Visual software design and AI development workspace.

## 1. Brand Foundation
- **Brand essence:** Structured creativity.
- **Brand promise:** Transform ideas and visual decisions into clear, structured, development-ready specifications.
- **Core values:** Clarity, Precision, Creativity, Consistency, Empowerment, Craftsmanship.
- **Positioning:** VYRA is not simply a prompt generator, component gallery, or website builder — it is a visual software specification and project preparation environment connecting visual decisions to engineering instructions.

## 2. Logo System
- **Primary mark:** Three connected architectural layers (`public/vyra-mark.svg`, `src/components/VyraLogo.tsx`):
  - **Design** (top layer): `#6557E8` — Visual layer
  - **Define** (middle layer): `#7667F8` — Specification layer
  - **Develop** (base layer): `#171923` — Implementation layer
- Preserve proportions, keep clear space ≥ 25% of symbol width, avoid bevels/gloss/excessive gradients, and use the symbol alone for compact app icons & favicons.

## 3. Colour System (Light-First · 65 / 25 / 10 Ratio)
| Token | Hex | Purpose |
| --- | --- | --- |
| `--vyra-primary` | `#6557E8` | Main brand colour & interactive accent |
| `--vyra-primary-hover` | `#5144CB` | Hover and active states |
| `--vyra-violet-500` | `#7667F8` | Secondary accent & CLI highlight |
| `--vyra-violet-300` | `#B7ACFF` | Decorative highlights |
| `--vyra-violet-100` | `#EDE9FE` | Subtle highlights |
| `--vyra-primary-soft` | `#F5F3FF` | Soft selected backgrounds |
| `--vyra-ink` | `#171923` | Headings, primary text & dark surfaces |
| `--vyra-text-secondary` | `#515466` | Secondary text |
| `--vyra-text-muted` | `#818597` | Supporting metadata |
| `--vyra-border` | `#E6E8EF` | Dividers and outlines |
| `--vyra-surface` | `#F7F8FC` | Secondary workspace surface |
| `--vyra-background` | `#FFFFFF` | Primary canvas |
| `--vyra-success` | `#17865B` | Success feedback |
| `--vyra-warning` | `#A96812` | Warning feedback |
| `--vyra-danger` | `#C33D4D` | Destructive actions |

## 4. Typography
- **Primary UI:** `Inter` (bundled locally via `@fontsource/inter`).
- **Technical / CLI:** `JetBrains Mono` (bundled locally via `@fontsource/jetbrains-mono`).
- Prefer sentence case and body line-height between `1.5` and `1.65`.

## 5. Shape, Spacing & Surfaces
- Base unit: `4px` (`4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80`).
- Radii: Small controls `6px`, Inputs `8px`, Buttons `9px`, Cards `12px`, Dialogs `16px`, Large panels `20px`, App containers `24px`.
- Reserve pill shapes for compact filters, tags, and status badges.

## 6. Iconography & Motion
- **Icons:** Lucide (`1.75–2px` stroke weight, consistent alignment, labels alongside unfamiliar icons).
- **Motion:** Micro-interactions `120–180ms`, standard `180–240ms`, panels `220–300ms`, previews `250–350ms`; strictly respect `prefers-reduced-motion`.

## 7. HCI & Accessibility Baseline
- Target **WCAG 2.2 AA** (≥ 4.5:1 normal text contrast, ≥ 24×24 CSS px touch targets, 44×44 preferred).
- Keyboard navigation, visible `:focus-visible` outlines (`#6557E8`), non-colour-only status indicators, and Nielsen's 10 usability heuristics.

## 8. CLI Brand Identity
- Part of VYRA's core product experience — clean violet headers, green `✓` success, amber `!` warning, red `✗` error, `NO_COLOR`-aware, cross-platform (Windows PowerShell, CMD, macOS, Linux).
- Command family: `vyra init`, `vyra validate`, `vyra export`, `vyra preview`, `vyra --help`.

## 9. Governance
- Always consume `--vyra-*` tokens rather than scattered hex values.
- Never introduce unapproved accents, mix icon styles, overuse gradients/glassmorphism, or ship placeholder controls.
- *Note:* Before public commercial release, verify the **VYRA** name for trademark and domain availability.
