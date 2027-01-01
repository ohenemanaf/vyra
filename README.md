# VYRA — Design. Define. Develop.

**Turn your vision into something buildable.**

VYRA is a **100% local-first** visual software specification workspace, native desktop application, and CLI for preparing software before coding begins — turning plain-English ideas and visual references into structured blueprints, design systems, architectural decisions, quality audits, and AI-ready project workspaces.

> **Not a website builder or code-hosting SaaS.** VYRA connects visual design decisions directly to engineering instructions, tokens, phased tasks, and AI handoff bundles — entirely on your machine with zero required external APIs, CDNs, or accounts.

---

## Download Desktop App (Windows)

Download the latest Windows desktop builds from **[GitHub Releases](https://github.com/ohenemanaf/vyra/releases/latest)**:

- **`VYRA Setup 1.0.0.exe`** — One-click per-user Windows installer (`130.22 MB`, custom VYRA app icon).
- **`VYRA 1.0.0.exe`** — Standalone portable executable, no installation required (`115.82 MB`).

> **Note:** v1.0.0 desktop executables are currently unsigned local-first builds (Windows SmartScreen may display an unrecognized-publisher prompt until a code-signing certificate is added).

---

## Core Capabilities (5-Pillar Architecture)

| Pillar | What It Includes |
| --- | --- |
| **01 · Blueprint** | **Idea-to-Blueprint Analyzer** across 17 application domains: describe your product in plain English to infer user roles, workflows, **Required / Recommended / Optional** modules (rejected modules explicitly marked Out of Scope), and traits (`Offline-First`, `Real-Time`, `Multi-Tenant`). Includes the **6-stage guided journey bar** and Projects Overview dashboard. |
| **02 · Studio** | **Visual Intelligence** (local drag-and-drop & `Ctrl+V`/`⌘V` screenshot intake, offscreen `<canvas>` color palette extraction, element-level borrowing matrix *"Nav from A + Hero from B + Dashboard from C"*), **Live Composition Studio** (real-time split-screen token & section controls with instant responsive preview), Explore Gallery (7 compositions, **102 variants**), Design Identity (**7 visual personalities** incl. *Clearspace Calm* & *VYRA Electric Violet*), Navigation Studio (**16 variants**), Component Studio (**16 categories, 86 variants** incl. animated SVG Charts & GDPR Account Deletion), and Multi-page Preview Studio + **HCI Lens**. |
| **03 · Systems** | **Architecture Intelligence** (17 domain blueprints, Database Schema Planner with live SQL DDL, API Contract Planner), **Compliance & Hardening** (ADA/WCAG 2.2 AA shield, GDPR/CCPA cascading hard-delete plan, third-party subprocessor manifest, **18-point production launch gate**), and **Experience Studio** (9 HCI laws, Motion Lab v2 with custom cubic-bezier curve builder & 10 live named signature animations, User Journey Mapper, Nielsen's 10 heuristics, 15-state model). |
| **04 · Intelligence** | **Project Quality Inspector** (6-dimension readiness scorecard + cross-domain conflict detection for *offline-first vs. cloud auth*, *real-time vs. static backend*, and *multi-tenant vs. non-RBAC*), **16 focused prompt formats** (13-part Master Spec, `production-hardening`, Frontend, Backend, Database, API, Testing, etc.), **3-Stage Sequential AI Playbook** (`01-setup.md`..`03-build.md`), Snapshot Line Diff, and **40-Point Readiness Checklist** (IndexedDB overrides). |
| **05 · Initialize** | Dynamic **`PHASE 01–04`** AI execution roadmap, Electron one-click **Initialize Folder Directly**, and **VYRA CLI** workspace scaffolding (`vyra.json`, `tokens.css`, `SPECIFICATION.md`, `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `IMPLEMENTATION_TASKS.md`, `prompts/01..03.md`, `references/TASTE_BRIEF.md`, and decoded local screenshots in `references/assets/`). |

---

## VYRA CLI

VYRA ships with a zero-dependency Node.js CLI (`cli/vyra.mjs`) that works on Windows PowerShell, Command Prompt, macOS, and Linux.

```bash
# Show help and version
npm run vyra -- --help
npm run vyra -- --version

# Initialize a complete local workspace (vyra.json, tokens.css, docs, AGENTS.md, CLAUDE.md, prompts/01..03, references/assets)
npm run vyra -- init --name "Meridian App"

# Initialize from a vyra.json exported from the web or desktop studio
npm run vyra -- init --config ./vyra.json --dir ./my-project

# Validate WCAG contrast, missing specs, and architectural conflicts
npm run vyra -- validate --config ./vyra.json

# Run strict 18-point production security & legal compliance gate (exits 1 until clean)
npm run vyra -- validate --config ./vyra.json --production

# Export a specific artifact (spec | claude-md | agents-md | cursorrules | tasks | tokens | taste | playbook-1..3)
npm run vyra -- export --config ./vyra.json --format agents-md --out ./AGENTS.md

# Print live readiness, blueprint & inventory summary (or launch studio with --studio)
npm run vyra -- preview --config ./vyra.json
```

When installed or published as a package bin, run commands directly with `npx vyra <command>`.

---

## Quick Start (Web, Desktop & CLI)

```bash
npm install
npm run dev           # Start the local VYRA web app + landing page on localhost:5173
npm run desktop:start # Launch native Electron desktop app (strips ELECTRON_RUN_AS_NODE)
npm run desktop:dev   # Launch native Electron desktop app with live Vite HMR
npm run desktop:pack  # Package unpacked desktop app into release/
npm run desktop:dist  # Build installers (NSIS/Portable on Win, DMG on Mac, AppImage on Linux)
npm run typecheck     # Strict TypeScript check
npm run test          # Run 55 Vitest unit & CLI integration tests
npm run build         # Production Vite bundle
```

---

## Local-First Guarantees
- Zero external HTTP requests, CDNs, or telemetry inside `src/`, `cli/`, and `electron/`.
- All fonts (`Inter`, `Plus Jakarta Sans`, `Space Grotesk`, `DM Sans`, `Playfair Display`, `JetBrains Mono`) are bundled locally via `@fontsource/*`.
- All projects, uploaded screenshots, custom palettes, saved configurations, checklist overrides, and prompt snapshots persist locally in IndexedDB.
- Pure-TypeScript compilation, Blueprint, Visual Intelligence, Inspector, and CLI engines stay decoupled from React presentation components.

---

## Architecture Overview

```text
vyra/
├── build/                      # Generated multi-size desktop icons (icon.ico, icon.png)
├── electron/                   # Native Electron main, preload, HMR dev, and clean start launcher
├── scripts/generate-icon.mjs   # Zero-dependency procedural PNG + ICO icon generator
├── public/vyra-mark.svg        # Layered architectural brand logo mark
├── cli/
│   ├── core.mjs                # Zero-dependency CLI engine (init/validate/export/assets/AGENTS.md)
│   ├── vyra.mjs                # Executable terminal interface (vyra bin)
│   └── __tests__/vyraCli.test.ts
├── src/
│   ├── components/VyraLogo.tsx # Reusable mark/full/dark/monochrome SVG logo
│   ├── types/schema.ts         # Complete typed specification schemas
│   ├── store/useStudioStore.ts # Zustand store + IndexedDB sync + 30-step undo/redo
│   └── modules/
│       ├── app-shell/          # 5-pillar shell, Overview, Quality Inspector, Initialize & CLI
│       ├── blueprint-engine/   # Pure-TS idea analyzer, module rules & 6-stage journey tracker
│       ├── blueprint-studio/   # Interactive VYRA Blueprint composer UI
│       ├── visual-intelligence/# Local canvas palette quantizer, synthesis & References Studio
│       ├── studio-compose/     # Split-screen Live Composition Studio
│       ├── design-identity/    # 7 presets, palettes, modular scales & WCAG contrast math
│       ├── component-libraries/# 16 navigation + 86 component variants & renderers
│       ├── explore/            # 7 curated compositions & discovery gallery
│       ├── landing/            # Interactive Family-inspired product landing page
│       ├── preview-engine/     # Multi-page scoped preview canvas & HCI Lens
│       ├── experience-studio/  # Motion Lab v2, 10 named animations & Journey Mapper
│       ├── hci-evaluator/      # 9 canonical HCI law evaluators
│       ├── architecture-engine/# 17 domain blueprints, DDL generator & compliance checks
│       ├── architecture-studio/# Stack, Schema, API Contract & Legal/Hardening planners
│       ├── context-resolver/   # Context aggregation & contrast audit
│       ├── dependency-manager/ # Inter-component dependency resolution
│       ├── validation-engine/  # Conflict engine & 6-dimension Project Quality Inspector
│       ├── prompt-compiler/    # 16 formats, diff, 40-pt checklist, playbook & AI adapters
│       ├── storage/            # IndexedDB persistence & seed data
│       └── export-utils/       # .md, .txt, .json, .css & clipboard helpers
├── BRAND.md                    # Complete VYRA v1.0 brand guidelines
└── package.json
```

See [BRAND.md](./BRAND.md) for the complete visual identity, colour system, typography scale, and brand governance rules.

> **Legal note:** Before public commercial launch, verify the **VYRA** name for trademark and domain clearance.
