# VYRA — Design. Define. Develop.

**Turn your vision into something buildable.**

VYRA is a **100% local-first** visual software specification workspace and CLI for designing interfaces, defining software systems, validating HCI & accessibility quality, and generating implementation-ready instructions for AI coding assistants.

> **Not a website builder or code-hosting SaaS.** VYRA connects visual design decisions directly to structured engineering specifications, tokens, tasks, and AI handoff bundles — entirely on your machine with zero external APIs, CDNs, or accounts.

---

## Core Capabilities

| Workspace | What It Includes |
| --- | --- |
| **01 · Design Studio** | Explore Gallery (6 full compositions + **102-pattern** browser), Design Identity (6 visual personalities + VYRA Electric Violet preset, custom palettes, typography, spacing, radius, shadows, layout), Navigation Studio (16 responsive variants), Component Studio (**16 categories, 86 variants** including animated SVG Charts & GDPR Account Deletion), Multi-page Preview (`All` / `Landing` / `Dashboard` / `Auth` / `Settings`, Desktop/Tablet/Mobile, zoom, fullscreen, Layers, Guides, **HCI Lens**). |
| **02 · Experience** | Live **9 HCI Laws** evaluator, Motion Lab v2 (custom cubic-bezier **Transition Curve Builder** + **10 live named signature animations** + Apple material treatments), User Journey Mapper, Nielsen's 10 heuristics, 15-state interaction model. |
| **03 · Systems & Stack** | **17 industry domain blueprints**, Database Schema Planner (live SQL DDL), API Contract Planner, and **Compliance & Hardening** (ADA/WCAG 2.2 AA shield, GDPR/CCPA cascading hard-delete plan, third-party subprocessor manifest, and **18-point production launch gate**). |
| **04 · Specifications & CLI** | Standalone pure-TS compiler producing **16 focused prompt formats** (13-part Master Spec, `production-hardening`, Frontend, Backend, Database, API, Testing, etc.), Project Context & **Design Taste Brief** (`"Take inspiration, don't copy"`), **3-Stage Sequential AI Playbook** (`01-setup.md`..`03-build.md`), Snapshot Line Diff, **40-Point Readiness Checklist** (IndexedDB overrides), phased Task Planner, one-click `CLAUDE.md` / `.cursorrules` / `IMPLEMENTATION_TASKS.md` bundles, and **Initialize & VYRA CLI**. |

---

## VYRA CLI

VYRA ships with a zero-dependency Node.js CLI (`cli/vyra.mjs`) that works on Windows PowerShell, Command Prompt, macOS, and Linux.

```bash
# Show help and version
npm run vyra -- --help
npm run vyra -- --version

# Initialize a structured V2 workspace (vyra.json, tokens.css, docs, prompts/01..03, references/TASTE_BRIEF.md)
npm run vyra -- init --name "Meridian App"

# Initialize from a vyra.json exported from the web studio
npm run vyra -- init --config ./vyra.json --dir ./my-project

# Validate WCAG contrast, missing specs, and architecture proportionality
npm run vyra -- validate --config ./vyra.json

# Run strict 18-point production security & legal compliance gate (exits 1 until clean)
npm run vyra -- validate --config ./vyra.json --production

# Export a specific artifact (spec | claude-md | cursorrules | tasks | tokens | taste | playbook-1..3)
npm run vyra -- export --config ./vyra.json --format claude-md --out ./CLAUDE.md

# Print a concise terminal summary (or launch the local web studio with --studio)
npm run vyra -- preview --config ./vyra.json
```

When installed or published as a package bin, run commands directly with `npx vyra <command>`.

---

## Quick Start (Web, Desktop & CLI)

```bash
npm install
npm run dev          # Start the local VYRA web app + landing page on localhost:5173
npm run desktop:dev  # Launch the native Electron desktop app with live HMR
npm run desktop:pack # Package unpacked desktop app into release/
npm run desktop:dist # Build installers (NSIS/Portable on Win, DMG on Mac, AppImage on Linux)
npm run typecheck    # Strict TypeScript check
npm run test         # Run Vitest unit & CLI integration tests
npm run build        # Production build
```

---

## Local-First Guarantees
- Zero external HTTP requests, CDNs, or telemetry.
- All fonts (`Inter`, `Plus Jakarta Sans`, `Space Grotesk`, `DM Sans`, `Playfair Display`, `JetBrains Mono`) are bundled locally via `@fontsource/*`.
- All projects, custom palettes, saved configurations, checklist overrides, and prompt snapshots persist locally in IndexedDB.
- Pure-TypeScript compilation and CLI engines stay decoupled from React presentation components.

---

## Architecture Overview

```text
vyra/
├── public/vyra-mark.svg        # Layered architectural brand logo mark
├── cli/
│   ├── core.mjs                # Zero-dependency CLI engine (init/validate/export/tokens)
│   ├── vyra.mjs                # Executable terminal interface (vyra bin)
│   └── __tests__/vyraCli.test.ts
├── src/
│   ├── components/VyraLogo.tsx # Reusable mark/full/dark/monochrome SVG logo
│   ├── types/schema.ts         # Complete typed specification schemas
│   ├── store/useStudioStore.ts # Zustand store + IndexedDB sync + 30-step undo/redo
│   └── modules/
│       ├── app-shell/          # Overview, Studio views, Checklist, Initialize & CLI
│       ├── design-identity/    # Presets, palettes, modular scales, WCAG contrast math
│       ├── component-libraries/# 16 navigation + 80 component variants & renderers
│       ├── explore/            # 6 curated compositions & discovery gallery
│       ├── preview-engine/     # Multi-page scoped preview canvas & HCI Lens
│       ├── experience-studio/  # Motion Lab, Journey Mapper, Nielsen & policies
│       ├── hci-evaluator/      # 9 canonical HCI law evaluators
│       ├── architecture-engine/# 17 domain blueprints, DDL generator & checks
│       ├── architecture-studio/# Stack, Schema & API Contract planners
│       ├── context-resolver/   # Context aggregation & contrast audit
│       ├── dependency-manager/ # Inter-component dependency resolution
│       ├── validation-engine/  # Contradiction, missing detail & a11y auditor
│       ├── prompt-compiler/    # 15 formats, diff, 40-pt checklist & AI bundles
│       ├── storage/            # IndexedDB persistence & seed data
│       └── export-utils/       # .md, .txt, .json, .css & clipboard helpers
├── BRAND.md                    # Complete VYRA v1.0 brand guidelines
└── package.json
```

See [BRAND.md](./BRAND.md) for the complete visual identity, colour system, typography scale, and brand governance rules.

> **Legal note:** Before public commercial launch, verify the **VYRA** name for trademark and domain clearance.
