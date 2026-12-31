import type { ProjectRecord } from '@/types/schema';
import {
  buildComplianceMarkdown,
  buildProductionHardeningMarkdown,
  generateSqlDdlPreview,
  getDomainBlueprint,
  normalizeProjectRecord,
  resolveTasteBrief,
  SIGNATURE_ANIMATIONS,
} from '@/modules/architecture-engine';
import { resolveDesignContext } from '@/modules/context-resolver';
import { buildCssCustomPropertiesBlock } from '@/modules/design-identity/tokens';
import { COMPONENT_CATEGORIES } from '@/modules/component-libraries/components/registry';
import {
  REFERENCE_ELEMENT_OPTIONS,
  synthesizeVisualDirection,
} from '@/modules/visual-intelligence';

export interface PlaybookStage {
  number: 1 | 2 | 3;
  id: 'setup' | 'taste' | 'build';
  filename: string;
  title: string;
  subtitle: string;
  markdown: string;
}

export function buildTasteBriefMarkdown(rawProject: ProjectRecord): string {
  const project = normalizeProjectRecord(rawProject);
  const taste = resolveTasteBrief(project);

  const lines = [
    '### Design Taste & Originality Brief',
    '',
    `> **Originality Mandate:** ${taste.originalityRule}`,
    '',
    `- **Mood Keywords:** ${taste.moodKeywords.length > 0 ? taste.moodKeywords.map((k) => `\`${k}\``).join(', ') : 'None specified'}`,
    `- **Anti-Patterns to Avoid:** ${taste.antiPatterns.length > 0 ? taste.antiPatterns.join('; ') : 'None specified'}`,
  ];

  if (taste.references.length > 0) {
    const synthesis = synthesizeVisualDirection(taste.references);
    const labelByTag = new Map(REFERENCE_ELEMENT_OPTIONS.map((o) => [o.id, o.label]));
    if (synthesis.summarySentence) {
      lines.push('', `- **Visual Direction Synthesis:** ${synthesis.summarySentence}`);
    }
    if (synthesis.combinedPalette.length > 0) {
      lines.push(
        `- **Extracted Reference Swatches:** ${synthesis.combinedPalette.map((h) => `\`${h}\``).join(' ')}`,
      );
    }
    lines.push(
      '',
      `**Visual References (${taste.references.length}):**`,
      '| Reference | Source Note | Elements Borrowed | Extracted Swatches | What to Borrow | What to Avoid |',
      '| --- | --- | --- | --- | --- | --- |',
      ...taste.references.map((r) => {
        const elems =
          r.borrowedElements && r.borrowedElements.length > 0
            ? r.borrowedElements.map((t) => labelByTag.get(t) ?? t).join(', ')
            : '—';
        const swatches =
          r.extractedColors && r.extractedColors.length > 0
            ? r.extractedColors.map((h) => `\`${h}\``).join(' ')
            : '—';
        return `| ${r.title} | ${r.sourceHint || '—'} | ${elems} | ${swatches} | ${r.borrowNotes || '—'} | ${r.avoidNotes || '—'} |`;
      }),
    );
  } else {
    lines.push(
      '',
      '- **Visual References:** Add 3–5 references in Specifications → Context & Taste to anchor spacing, rhythm, and restraint without copying.',
    );
  }

  return lines.join('\n');
}

export function buildThreeStagePlaybook(rawProject: ProjectRecord): PlaybookStage[] {
  const project = normalizeProjectRecord(rawProject);
  const context = resolveDesignContext(project);
  const { designIdentity, experienceConfig, architectureConfig, metadata } = project;
  const domain = getDomainBlueprint(architectureConfig.domainId);
  const tokenCss = buildCssCustomPropertiesBlock(designIdentity);
  const enabledSigs = SIGNATURE_ANIMATIONS.filter((a) =>
    (experienceConfig.motionConfig.signatureAnimations ?? []).includes(a.id),
  );
  const compInventory = COMPONENT_CATEGORIES.map((cat) => {
    const list = context.components[cat.id];
    if (list.length === 0) return null;
    return `- **${cat.label}:** ${list.map((i) => `${i.definition.name} (\`${i.definition.id}\`)`).join(', ')}`;
  })
    .filter(Boolean)
    .join('\n');

  const stage1 = [
    `# Prompt 1 — Workspace & Tooling Setup (${project.name})`,
    '',
    '> Paste this prompt first to establish a clean, token-ready, testable project foundation.',
    '',
    '## Context',
    project.description || `${domain.name} project built with ${metadata.targetStack}.`,
    `- **Target Stack:** ${metadata.targetStack}`,
    `- **Frontend Architecture:** \`${architectureConfig.frontendArchitecture}\` · Rendering: \`${architectureConfig.renderingStrategy}\` · State: \`${architectureConfig.stateStrategy}\``,
    `- **Backend / API / DB:** \`${architectureConfig.backendPattern}\` · \`${architectureConfig.apiStyle}\` · \`${architectureConfig.databaseEngine}\``,
    metadata.technicalConstraints ? `- **Constraints:** ${metadata.technicalConstraints}` : null,
    '',
    '## Workspace Folder Structure',
    '```text',
    'specs/        # Architecture & product specification docs',
    'tokens/       # Design token CSS custom properties (tokens.css)',
    'prompts/      # Sequential AI handoff prompts (01-setup, 02-taste, 03-build)',
    'references/   # Mood boards, visual notes & TASTE_BRIEF.md',
    'src/          # Modular application source (zero React inside pure engines)',
    '```',
    '',
    '## Foundation Tokens (`tokens/tokens.css`)',
    '```css',
    tokenCss,
    '```',
    '',
    '## Stage 1 Tasks & Verification',
    '1. Scaffold the project with strict TypeScript, local font bundling, and the modular folder layout above.',
    '2. Wire root `--vp-*` tokens and ensure zero hardcoded hex colors leak into feature modules.',
    '3. Configure `typecheck`, `test`, and `build` scripts and verify all pass before moving to Prompt 2.',
  ]
    .filter((line) => line !== null)
    .join('\n');

  const stage2 = [
    `# Prompt 2 — Taste, Design System & Originality Calibration (${project.name})`,
    '',
    '> Paste this prompt second to align visual polish, typography, motion, and components with your exact taste.',
    '',
    '## Visual Direction & Contrast',
    `- **Personality:** ${designIdentity.personalityName} (\`${designIdentity.colorMode}\` mode)`,
    `- **Typography:** Heading \`${context.headingFontLabel}\`, Body \`${context.bodyFontLabel}\`, Mono \`${context.monoFontLabel}\` (${designIdentity.typography.baseSizePx}px base, ${designIdentity.typography.scaleRatio}× scale)`,
    `- **Contrast Audit:** Primary ${context.contrast.primaryTextRatio}:1 (${context.contrast.primaryTextRating}) · Accent ${context.contrast.accentButtonRatio}:1 (${context.contrast.accentButtonRating})`,
    `- **Spacing & Shape:** ${designIdentity.spacing.baseUnitPx}px base · ${designIdentity.spacing.density} density · ${designIdentity.radius.preset} radius · ${designIdentity.shadow.style} shadows`,
    '',
    buildTasteBriefMarkdown(project),
    '',
    '## Motion & Signature Animations',
    `- **Preset:** \`${experienceConfig.motionConfig.preset}\` · Duration: \`${experienceConfig.motionConfig.durationMs}ms\` · Curve: \`${experienceConfig.motionConfig.easingCurve}\``,
    `- **Reduced Motion:** \`${experienceConfig.reducedMotionPolicy}\``,
    ...(enabledSigs.length > 0
      ? enabledSigs.map((s) => `- **${s.name}:** ${s.promptDirective}`)
      : ['- Keep transitions subtle and GPU-composited (`transform`, `opacity`).']),
    '',
    '## Navigation & Component Inventory',
    context.navigation
      ? `- **Navigation:** ${context.navigation.definition.name} (\`${context.navigation.definition.id}\`)`
      : '- **Navigation:** Add a clear responsive primary navigation shell.',
    compInventory || '- Select and build core primitives (buttons, cards, forms, states, footers) using tokens.',
  ].join('\n');

  const endpoints = architectureConfig.apiEndpoints;
  const endpointMd =
    endpoints.length > 0
      ? [
          '| Method | Path | Purpose | Auth Scope |',
          '| --- | --- | --- | --- |',
          ...endpoints.map((ep) => `| \`${ep.method}\` | \`${ep.path}\` | ${ep.summary} | \`${ep.authScope}\` |`),
        ].join('\n')
      : 'No custom API endpoints modeled yet.';

  const stage3 = [
    `# Prompt 3 — Feature Build, Compliance & Production Hardening (${project.name})`,
    '',
    '> Paste this prompt third to implement core workflows, legal compliance, security hardening, and tests.',
    '',
    `## Domain & Data Model (${domain.name})`,
    architectureConfig.schemaEntities.length > 0
      ? `\`\`\`sql\n${generateSqlDdlPreview(architectureConfig.schemaEntities)}\n\`\`\``
      : `Persistence engine: \`${architectureConfig.databaseEngine}\`.`,
    '',
    '## API Contracts',
    endpointMd,
    '',
    experienceConfig.journeySteps.length > 0
      ? `## Core User Journey\n${experienceConfig.journeySteps.map((st, idx) => `${idx + 1}. **${st.stage}:** ${st.userAction} → ${st.systemFeedback} *(Recovery: ${st.recoveryPath})*`).join('\n')}`
      : '## Core User Journey\nWire complete happy-path, empty, loading, and recoverable error states.',
    '',
    buildComplianceMarkdown(project),
    '',
    '## 18-Point Production Launch Hardening',
    buildProductionHardeningMarkdown(project),
    '',
    '## Final Verification Gate',
    '- Run `npm run typecheck`, `npm run test`, `npm run build`, and `npx vyra validate --config ./vyra.json --production`.',
    '- Verify zero dead buttons, zero console errors, WCAG 2.2 AA+ contrast, and full responsiveness (390px, 768px, 1200px+).',
  ].join('\n');

  return [
    {
      number: 1,
      id: 'setup',
      filename: '01-setup.md',
      title: 'Workspace & Tooling Setup',
      subtitle: 'Folder structure, stack, local fonts, and root --vp-* tokens',
      markdown: stage1,
    },
    {
      number: 2,
      id: 'taste',
      filename: '02-taste.md',
      title: 'Taste & Design Calibration',
      subtitle: 'Originality rules, visual references, motion curve, and UI inventory',
      markdown: stage2,
    },
    {
      number: 3,
      id: 'build',
      filename: '03-build.md',
      title: 'Feature Build & Hardening',
      subtitle: 'SQL DDL, API contracts, GDPR hard-delete, 18-point gate, and QA',
      markdown: stage3,
    },
  ];
}
