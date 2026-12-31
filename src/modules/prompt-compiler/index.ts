import type {
  CompiledPrompt,
  CompiledPromptSection,
  ProjectRecord,
  PromptOutputFormat,
} from '@/types/schema';
import { resolveDesignContext, type ResolvedVariantSelection } from '@/modules/context-resolver';
import { resolveDependencies, summarizeDependencyWiring } from '@/modules/dependency-manager';
import { evaluateHciPrinciples } from '@/modules/hci-evaluator';
import {
  buildComplianceMarkdown,
  countEnabledProductionChecks,
  getDomainBlueprint,
  INTERACTION_STATE_MODEL,
  NIELSEN_HEURISTICS,
  normalizeProjectRecord,
  PRODUCTION_HARDENING_CHECKS,
  resolveComplianceConfig,
  SIGNATURE_ANIMATIONS,
} from '@/modules/architecture-engine';
import { validateProjectConfiguration } from '@/modules/validation-engine';
import { buildCssCustomPropertiesBlock } from '@/modules/design-identity/tokens';
import { COMPONENT_CATEGORIES } from '@/modules/component-libraries/components/registry';
import { countWords, estimateTokens, stripMarkdownToPlainText } from './formatters';
import { buildArchitectureSummaryMarkdown, buildFocusedPromptSections } from './formats';
import { buildTasteBriefMarkdown } from './playbook';
import { buildBlueprintPromptSummary } from '@/modules/blueprint-engine';

function formatConfiguredProps(selection: ResolvedVariantSelection): string[] {
  const mappers = selection.definition.promptSpec.propPromptMappers ?? {};
  const lines: string[] = [];

  for (const [key, mapper] of Object.entries(mappers)) {
    if (key in selection.mergedProps) {
      lines.push(mapper(selection.mergedProps[key]));
    }
  }

  for (const control of selection.definition.propsSchema) {
    if (control.key in mappers) continue;
    const value = selection.mergedProps[control.key];
    if (value === undefined || value === '') continue;
    if (typeof value === 'boolean') {
      lines.push(`${control.label}: ${value ? 'Enabled' : 'Disabled'}.`);
    } else {
      lines.push(`${control.label}: \`${String(value)}${control.type === 'range' && control.unit ? control.unit : ''}\`.`);
    }
  }

  return lines;
}

function makeSection(number: number, id: string, title: string, bodyMarkdown: string): CompiledPromptSection {
  const markdown = `## ${number}. ${title}\n\n${bodyMarkdown.trim()}`;
  const divider = '='.repeat(Math.min(72, `${number}. ${title}`.length + 4));
  const plainText = `${number}. ${title.toUpperCase()}\n${divider}\n\n${stripMarkdownToPlainText(bodyMarkdown)}`;
  return { number, id, title, markdown, plainText };
}

export function compileDevelopmentPrompt(
  rawProject: ProjectRecord,
  format: PromptOutputFormat = 'master',
): CompiledPrompt {
  const project = normalizeProjectRecord(rawProject);
  const context = resolveDesignContext(project);
  const dependencies = resolveDependencies(context);
  const hciReport = evaluateHciPrinciples(context);
  const validationIssues = validateProjectConfiguration(context, dependencies, hciReport);
  const { identity, contrast, navigation, components, typeScale, spacingScale } = context;
  const domainBlueprint = getDomainBlueprint(project.architectureConfig.domainId);
  const exp = project.experienceConfig;

  const sections: CompiledPromptSection[] = [];

  // 1. Project Context
  const contextLines = [
    `**Project Name:** ${project.name}`,
    `**Inferred Architecture:** ${context.inferredArchetype} (${context.complexity} scope — ${context.totalSelectedCount} configured modules)`,
    project.description.trim()
      ? `**Overview:** ${project.description.trim()}`
      : `**Overview:** Build a cohesive, production-quality web interface following the exact design tokens and component specifications defined below.`,
    project.metadata.targetStack.trim()
      ? `**Target Stack:** ${project.metadata.targetStack.trim()}`
      : `**Target Stack:** Modern React + TypeScript + CSS Custom Properties / Tailwind CSS.`,
    `**Application Domain Blueprint:** ${domainBlueprint.name} (\`${domainBlueprint.id}\`) · **Traffic Tier:** \`${project.architectureConfig.trafficTier}\``,
    `**Core Entities:** ${domainBlueprint.coreEntities.join(', ')}`,
    `**Critical Workflows:** ${domainBlueprint.criticalWorkflows.join(' · ')}`,
    project.metadata.domain.trim() ? `**Domain:** ${project.metadata.domain.trim()}` : null,
    project.metadata.audience.trim() ? `**Target Audience:** ${project.metadata.audience.trim()}` : null,
    project.metadata.problemStatement?.trim()
      ? `**Problem Statement:** ${project.metadata.problemStatement.trim()}`
      : null,
    project.metadata.userRoles?.length
      ? `**User Roles:** ${project.metadata.userRoles.join(', ')}`
      : null,
    project.metadata.coreFeatures?.length
      ? `**Core Features:** ${project.metadata.coreFeatures.join('; ')}`
      : null,
    project.metadata.secondaryFeatures?.length
      ? `**Secondary Features:** ${project.metadata.secondaryFeatures.join('; ')}`
      : null,
    project.metadata.businessRules?.length
      ? `**Business Rules:** ${project.metadata.businessRules.join('; ')}`
      : null,
    project.metadata.functionalRequirements?.length
      ? `**Functional Requirements:** ${project.metadata.functionalRequirements.join('; ')}`
      : null,
    project.metadata.nonFunctionalRequirements?.length
      ? `**Non-Functional Requirements:** ${project.metadata.nonFunctionalRequirements.join('; ')}`
      : null,
    project.metadata.technicalConstraints?.trim()
      ? `**Technical Constraints:** ${project.metadata.technicalConstraints.trim()}`
      : null,
    project.metadata.goals.trim() ? `**Primary Goals:** ${project.metadata.goals.trim()}` : null,
    project.metadata.notes.trim() ? `**Additional Notes:** ${project.metadata.notes.trim()}` : null,
  ].filter(Boolean);
  const contextBody = project.blueprint
    ? `${contextLines.join('\n')}\n\n${buildBlueprintPromptSummary(project.blueprint)}`
    : contextLines.join('\n');
  sections.push(makeSection(1, 'project-context', 'Project Context', contextBody));

  // 2. Design Direction
  const directionBody = [
    `Adopt the **${identity.personalityName}** visual language in **${identity.colorMode} mode** (Live HCI Score: **${hciReport.overallScore}/100 · ${hciReport.grade}**).`,
    '',
    `- **Surface Strategy:** \`${identity.layout.surfaceStrategy}\` — ${
      identity.layout.surfaceStrategy === 'flat-borders'
        ? 'define containers primarily through crisp 1px borders and calm tonal contrast rather than heavy elevation.'
        : identity.layout.surfaceStrategy === 'tonal-surfaces'
          ? 'separate regions softly using subtle tinted surface shifts (`--vp-surface-subtle`) instead of visible card borders.'
          : 'elevate distinct content modules above the canvas with restrained shadow tokens paired with fine hairline outlines.'
    }`,
    `- **Corner Geometry:** \`${identity.radius.preset}\` preset (buttons: \`${identity.radius.button}px\`, cards: \`${identity.radius.card}px\`, inputs: \`${identity.radius.input}px\`, badges: \`${identity.radius.badge}px\`).`,
    `- **Elevation System:** \`${identity.shadow.style}\` shadow tokens — maintain visual restraint and avoid glowing or overly dramatic drop shadows.`,
    `- **Layout Alignment:** \`${identity.layout.pageWidth}\` width with \`${identity.layout.alignment}\` default section alignment.`,
    `- **Spacing Rhythm:** \`${identity.spacing.density}\` density built on a \`${identity.spacing.baseUnitPx}px\` base grid (\`${identity.spacing.gridColumns}\` columns, \`${identity.spacing.gutterPx}px\` gutter, \`${identity.spacing.sectionGapPx}px\` vertical section rhythm).`,
    `- **Motion Philosophy:** \`${identity.layout.motionIntensity}\` — ${
      identity.layout.motionIntensity === 'none'
        ? 'keep transitions instant with zero decorative movement.'
        : identity.layout.motionIntensity === 'subtle'
          ? 'use fast, purposeful transitions (140ms–220ms cubic-bezier(0.22, 1, 0.36, 1)) strictly for feedback and continuity.'
          : 'layer refined spring/bezier transitions for drawer reveals, active indicators, and scroll choreography while respecting reduced motion.'
    }`,
    `- **Apple Material & Depth:** \`${exp.materialTreatment.surfaceMaterial}\` · Backdrop Blur: \`${exp.materialTreatment.backdropBlurPx}px\` · Hairline Borders: ${exp.materialTreatment.hairlineBorders ? 'Enabled' : 'Disabled'} · Depth-Aware Modals: ${exp.materialTreatment.depthAwareModals ? 'Enabled' : 'Disabled'}.`,
    '',
    buildTasteBriefMarkdown(project),
  ].join('\n');
  sections.push(makeSection(2, 'design-direction', 'Design Direction', directionBody));

  // 3. Design Tokens
  const cssBlock = buildCssCustomPropertiesBlock(identity);
  const tokenTable = [
    '| Token | Value | Role |',
    '| --- | --- | --- |',
    `| \`--vp-bg\` | \`${identity.palette.background}\` | Global page canvas |`,
    `| \`--vp-surface\` | \`${identity.palette.surface}\` | Primary cards, modals, header chrome |`,
    `| \`--vp-surface-subtle\` | \`${identity.palette.surfaceSubtle}\` | Recessed tracks, hover states, zebra rows |`,
    `| \`--vp-border\` | \`${identity.palette.border}\` | Hairline dividers and default card strokes |`,
    `| \`--vp-border-strong\` | \`${identity.palette.borderStrong}\` | Focused controls and structural outlines |`,
    `| \`--vp-text\` | \`${identity.palette.textPrimary}\` | Primary ink (${contrast.primaryTextRatio}:1 · ${contrast.primaryTextRating}) |`,
    `| \`--vp-text-secondary\` | \`${identity.palette.textSecondary}\` | Body copy & navigation (${contrast.secondaryTextRatio}:1 · ${contrast.secondaryTextRating}) |`,
    `| \`--vp-text-muted\` | \`${identity.palette.textMuted}\` | Captions, metadata, placeholders |`,
    `| \`--vp-accent\` | \`${identity.palette.accent}\` | Primary CTAs, active markers, focus rings |`,
    `| \`--vp-accent-fg\` | \`${identity.palette.accentForeground}\` | Text/icons on accent (${contrast.accentButtonRatio}:1 · ${contrast.accentButtonRating}) |`,
    `| \`--vp-success\` / \`warning\` / \`danger\` / \`info\` | \`${identity.palette.success}\` / \`${identity.palette.warning}\` / \`${identity.palette.danger}\` / \`${identity.palette.info}\` | Semantic status system |`,
  ].join('\n');

  const spacingSummary = spacingScale.map((s) => `\`${s.token}: ${s.px}px\``).join(', ');
  const tokensBody = [
    'Define these exact semantic design tokens as CSS custom properties at the root before styling any component:',
    '',
    '```css',
    cssBlock,
    '```',
    '',
    tokenTable,
    '',
    `**Spacing Scale:** ${spacingSummary}`,
  ].join('\n');
  sections.push(makeSection(3, 'design-tokens', 'Design Tokens', tokensBody));

  // 4. Navigation
  let navBody: string;
  if (navigation) {
    const spec = navigation.definition.promptSpec;
    const configured = formatConfiguredProps(navigation);
    navBody = [
      `### Selected Variant: ${navigation.definition.name} (\`${navigation.definition.id}\`)`,
      spec.summary,
      '',
      `**Sticky Header Behavior:** ${identity.layout.stickyHeader ? 'Enabled — keep navigation accessible on scroll with crisp backdrop separation and matching `scroll-margin-top` on anchors.' : 'Disabled — allow navigation to scroll naturally with the document.'}`,
      '',
      '**Configured Parameters:**',
      ...configured.map((l) => `- ${l}`),
      '',
      '**Layout & Visual Rules:**',
      ...spec.layoutRules.map((l) => `- ${l}`),
      ...spec.visualRules.map((l) => `- ${l}`),
      '',
      '**Implementation Notes:**',
      ...spec.implementationNotes.map((l) => `- ${l}`),
    ].join('\n');
  } else {
    navBody =
      'No primary navigation variant was explicitly selected. Provide a calm, accessible single-row top navigation bar adhering strictly to `--vp-surface`, `--vp-border`, and responsive mobile drawer collapse.';
  }
  sections.push(makeSection(4, 'navigation', 'Navigation', navBody));

  // 5. Page Structure
  const isSidebar =
    navigation?.definition.id === 'nav-sidebar-collapsible' ||
    navigation?.definition.id === 'nav-icon-rail';
  const structureLines = [
    `Structure the primary shell as a **${isSidebar ? 'persistent sidebar + scrollable main workspace' : 'top navigation + vertical section flow + anchored footer'}**.`,
    '',
    `1. **Shell Container:** Apply \`max-width: var(--vp-container-max)\` with centered horizontal auto margins and responsive side padding (\`16px\` mobile, \`24px\` tablet, \`32px\` desktop).`,
    `2. **Top / Primary Chrome:** ${navigation ? navigation.definition.name : 'Default top navigation bar'}.`,
    components.heroes.length > 0
      ? `3. **Hero Region:** ${components.heroes.map((h) => h.definition.name).join(' / ')}.`
      : `3. **Opening Header Region:** Clean page title, concise lead description, and primary action row.`,
    `4. **Core Content Sections:** Separate major sections cleanly using \`${identity.spacing.sectionGapPx}px\` vertical rhythm across a \`${identity.spacing.gridColumns}\`-column CSS Grid (\`${identity.spacing.gutterPx}px\` gutter). Active modules: ${
      COMPONENT_CATEGORIES.filter(
        (c) => c.id !== 'heroes' && c.id !== 'footers' && components[c.id].length > 0,
      )
        .map((c) => `${c.label} (${components[c.id].length})`)
        .join(', ') || 'Modular content blocks'
    }.`,
    components.footers.length > 0
      ? `5. **Closing Region:** ${components.footers.map((f) => f.definition.name).join(', ')}.`
      : `5. **Closing Region:** Minimal hairline-separated footer anchored below primary content.`,
  ];
  sections.push(makeSection(5, 'page-structure', 'Page Structure', structureLines.join('\n')));

  // 6. Hero Sections
  let heroBody: string;
  if (components.heroes.length > 0) {
    heroBody = components.heroes
      .map((hero, idx) => {
        const spec = hero.definition.promptSpec;
        const labelPrefix = components.heroes.length > 1 ? ` (Role: ${idx === 0 ? 'Primary Landing Hero' : 'Secondary Sub-Page Hero'})` : '';
        return [
          `### ${hero.definition.name}${labelPrefix} (\`${hero.definition.id}\`)`,
          spec.summary,
          '',
          '**Configured Parameters:**',
          ...formatConfiguredProps(hero).map((l) => `- ${l}`),
          '',
          '**Composition Rules:**',
          ...spec.layoutRules.map((l) => `- ${l}`),
          ...spec.visualRules.map((l) => `- ${l}`),
        ].join('\n');
      })
      .join('\n\n');
  } else {
    heroBody =
      'No dedicated hero variant selected. Keep the page opening calm and structured with a clear `<h1>` title, 1–2 line summary, and primary CTA group aligned with the global layout direction.';
  }
  sections.push(makeSection(6, 'hero-sections', 'Hero Sections', heroBody));

  // 7. Components
  const compBlocks: string[] = [];
  for (const cat of COMPONENT_CATEGORIES) {
    if (cat.id === 'heroes' || cat.id === 'footers') continue;
    const selected = components[cat.id];
    if (selected.length === 0) continue;

    const header = `### ${cat.label}`;
    const items = selected.map((sel) => {
      const spec = sel.definition.promptSpec;
      const propsLines = formatConfiguredProps(sel).slice(0, 6);
      return [
        `#### ${sel.definition.name} (\`${sel.definition.id}\`)`,
        spec.summary,
        ...propsLines.map((l) => `- ${l}`),
        ...spec.layoutRules.map((l) => `- **Layout:** ${l}`),
        ...spec.visualRules.map((l) => `- **Visual:** ${l}`),
      ].join('\n');
    });
    compBlocks.push(`${header}\n\n${items.join('\n\n')}`);
  }

  // Append Footer specs cleanly inside Components section too so nothing is omitted
  if (components.footers.length > 0) {
    const footerItems = components.footers.map((sel) => {
      const spec = sel.definition.promptSpec;
      return [
        `#### ${sel.definition.name} (\`${sel.definition.id}\`)`,
        spec.summary,
        ...formatConfiguredProps(sel).map((l) => `- ${l}`),
        ...spec.layoutRules.map((l) => `- **Layout:** ${l}`),
        ...spec.visualRules.map((l) => `- **Visual:** ${l}`),
      ].join('\n');
    });
    compBlocks.push(`### Footers\n\n${footerItems.join('\n\n')}`);
  }

  sections.push(
    makeSection(
      7,
      'components',
      'Components',
      compBlocks.length > 0
        ? compBlocks.join('\n\n')
        : 'Build core primitives (buttons, cards, inputs, badges, icons, footer) strictly from the Design Tokens defined in Section 3.',
    ),
  );

  // 8. Typography
  const scaleTable = [
    '| Scale Step | Size (px) | Size (rem) | Line Height |',
    '| --- | --- | --- | --- |',
    ...typeScale.map(
      (s) => `| \`${s.token}\` (${s.label}) | ${s.px}px | ${s.rem}rem | ${s.lineHeight} |`,
    ),
  ].join('\n');
  const typographyBody = [
    `- **Heading Font Family:** \`${context.headingFontLabel}\` (\`--vp-font-heading\`), weight \`${identity.typography.headingWeight}\`, tracking \`${identity.typography.headingTracking}em\`.`,
    `- **Body Font Family:** \`${context.bodyFontLabel}\` (\`--vp-font-body\`), weight \`${identity.typography.bodyWeight}\`, base size \`${identity.typography.baseSizePx}px\`, line-height \`${identity.typography.bodyLineHeight}\`.`,
    `- **Monospace Font Family:** \`${context.monoFontLabel}\` (\`--vp-font-mono\`) — reserve for metrics, IDs, code tokens, and keyboard keycaps.`,
    `- **Modular Scale Ratio:** \`${identity.typography.scaleRatio}\`.`,
    '',
    scaleTable,
    '',
    '- Enforce `font-variant-numeric: tabular-nums` on all prices, counters, table numbers, and progress indicators.',
    '- Constrain long-form prose line length to `60ch–72ch` for effortless reading comfort.',
  ].join('\n');
  sections.push(makeSection(8, 'typography', 'Typography', typographyBody));

  // 9. Interactions
  const activeHeuristics = NIELSEN_HEURISTICS.filter((h) =>
    exp.enabledHeuristics.includes(h.id),
  );
  const interactionLines: string[] = [
    `- **Global Motion Tier:** \`${identity.layout.motionIntensity}\` — animate only GPU-composited properties (\`transform\`, \`opacity\`).`,
    `- **Motion Lab Tokens:** preset \`${exp.motionConfig.preset}\` · duration \`${exp.motionConfig.durationMs}ms\` · easing \`${exp.motionConfig.easingCurve}\` · enabled patterns: ${exp.motionConfig.enabledPatterns.map((p) => `\`${p}\``).join(', ') || 'none'}.`,
    ...(exp.motionConfig.signatureAnimations?.length
      ? [
          '',
          `**Signature Named Animations (${exp.motionConfig.signatureAnimations.length}/10):**`,
          ...SIGNATURE_ANIMATIONS.filter((a) =>
            exp.motionConfig.signatureAnimations!.includes(a.id),
          ).map(
            (a) =>
              `- **${a.name}:** ${a.promptDirective} *Reduced motion:* ${a.reducedMotionFallback}`,
          ),
          '',
        ]
      : []),
    `- **Doherty Threshold Feedback Target:** Respond visually to interactions within \`${exp.dohertyFeedbackMs}ms\`; show visible progress for longer tasks.`,
    `- **Progressive Disclosure:** \`${exp.progressiveDisclosure}\` · **Destructive Confirmation:** \`${exp.destructiveConfirmation}\`.`,
    exp.enforceFullStateModel
      ? `- **Component State Model (${INTERACTION_STATE_MODEL.length} states):** ${INTERACTION_STATE_MODEL.join(', ')}.`
      : null,
    `- **Active Nielsen Heuristics (${activeHeuristics.length}/10):** ${activeHeuristics.map((h) => h.title).join('; ')}.`,
    `- **Primary User Journey:** ${exp.primaryUserJourney}`,
    exp.journeySteps.length > 0
      ? `\n**User Journey Flow (${exp.journeySteps.length} stages):**\n| Stage | User Action | System Feedback | Recovery Path |\n| --- | --- | --- | --- |\n${exp.journeySteps.map((st) => `| ${st.stage} | ${st.userAction} | ${st.systemFeedback} | ${st.recoveryPath} |`).join('\n')}`
      : null,
    `- **Reduced Motion Policy:** \`${exp.reducedMotionPolicy}\` — honor \`@media (prefers-reduced-motion: reduce)\` globally.`,
  ].filter(Boolean) as string[];
  for (const sel of context.allSelected) {
    for (const rule of sel.definition.promptSpec.interactionRules) {
      interactionLines.push(`- **${sel.definition.name}:** ${rule}`);
    }
  }
  sections.push(makeSection(9, 'interactions', 'Interactions', interactionLines.join('\n')));

  // 10. Responsive Requirements
  const mobileRules: string[] = [];
  const tabletRules: string[] = [];
  const desktopRules: string[] = [];

  for (const sel of context.allSelected) {
    mobileRules.push(`- **${sel.definition.name}:** ${sel.definition.promptSpec.responsiveRules.mobile}`);
    tabletRules.push(`- **${sel.definition.name}:** ${sel.definition.promptSpec.responsiveRules.tablet}`);
    desktopRules.push(`- **${sel.definition.name}:** ${sel.definition.promptSpec.responsiveRules.desktop}`);
  }

  const responsiveBody = [
    'Use mobile-first breakpoints (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`). Zero horizontal page overflow at 375px width.',
    '',
    '### Mobile (< 768px)',
    ...(mobileRules.length > 0 ? mobileRules : ['- Stack grids into single columns with comfortable 16px horizontal padding.']),
    '',
    '### Tablet (768px – 1023px)',
    ...(tabletRules.length > 0 ? tabletRules : ['- Transition multi-column grids to balanced 2-column layouts.']),
    '',
    '### Desktop (>= 1024px)',
    ...(desktopRules.length > 0 ? desktopRules : ['- Display full grid structures capped cleanly at `--vp-container-max`.']),
  ].join('\n');
  sections.push(makeSection(10, 'responsive-requirements', 'Responsive Requirements', responsiveBody));

  // 11. Accessibility
  const a11yLines = [
    '**Live Contrast Audit:**',
    `- Primary text on background: **${contrast.primaryTextRatio}:1** (${contrast.primaryTextRating})`,
    `- Secondary text on background: **${contrast.secondaryTextRatio}:1** (${contrast.secondaryTextRating})`,
    `- Accent button foreground on accent: **${contrast.accentButtonRatio}:1** (${contrast.accentButtonRating})`,
    '',
    '**Global Requirements (WCAG 2.2 ' + exp.wcagTarget + ' Target):**',
    '- Maintain visible `:focus-visible` keyboard focus rings (`2px solid var(--vp-accent)` with `2px` offset) on every interactive element.',
    '- Use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`, `<section>`) and a strict single `<h1>` per page.',
    '- Never convey status or validation exclusively via color — pair semantic hues with text labels and/or icons.',
    '',
    '**HCI Principles & Usability Directives:**',
    ...hciReport.promptDirectives.map((d) => `- ${d}`),
    '',
    '**Component-Specific Accessibility:**',
  ];
  for (const sel of context.allSelected) {
    for (const rule of sel.definition.promptSpec.accessibilityRules) {
      a11yLines.push(`- **${sel.definition.name}:** ${rule}`);
    }
  }
  sections.push(makeSection(11, 'accessibility', 'Accessibility', a11yLines.join('\n')));

  // 12. Implementation Guidance
  const wiringNotes = summarizeDependencyWiring(dependencies);
  const complianceCfg = resolveComplianceConfig(project);
  const hardeningCount = countEnabledProductionChecks(complianceCfg);
  const implLines = [
    buildArchitectureSummaryMarkdown(context),
    '',
    buildComplianceMarkdown(project),
    '',
    `**Production Launch Hardening:** \`${hardeningCount}/${PRODUCTION_HARDENING_CHECKS.length}\` security checks enabled. Run \`production-hardening\` format or \`vyra validate --production\` before shipping.`,
    '',
    '- Organize code into clean feature modules separating tokens (`src/styles/tokens.css`), reusable UI primitives (`src/components/ui/`), layout chrome (`src/components/layout/`), and domain views.',
    '- Build **zero** disconnected mock buttons or dead handlers — every trigger, modal, filter, drawer, and toast must execute real local state changes.',
    '- Support graceful empty states, inline validation recovery, loading skeletons matching final geometry, and error boundaries.',
    '- Avoid duplicating styling constants inline; consume CSS custom properties (`--vp-*`) across every component.',
    '',
    '**Cross-Component Dependency Wiring:**',
    ...(wiringNotes.length > 0
      ? wiringNotes.map((n) => `- ${n}`)
      : ['- Keep primitive components (Button, Input, Badge, Icon) centralized so higher-level patterns share identical visual tokens.']),
  ];
  const compImplNotes = context.allSelected.flatMap((sel) =>
    sel.definition.promptSpec.implementationNotes.map((note) => `- **${sel.definition.name}:** ${note}`),
  );
  if (compImplNotes.length > 0) {
    implLines.push('', '**Component Implementation Notes:**', ...compImplNotes);
  }
  sections.push(makeSection(12, 'implementation-guidance', 'Implementation Guidance', implLines.join('\n')));

  // 13. Design Consistency Rules
  const activeAlerts = validationIssues.filter((i) => i.severity === 'error' || i.severity === 'warning');
  const consistencyLines = [
    '1. **Token Discipline:** Every color, radius, font family, spacing value, and shadow must map to the `--vp-*` tokens in Section 3. Do not introduce ad-hoc hex colors or random corner radii.',
    `2. **Concentric Radii:** Nested rounded elements must subtract inner padding from the outer radius so corners visually hug each other cleanly.`,
    `3. **Restrained Elevation:** Adhere strictly to the \`${identity.layout.surfaceStrategy}\` strategy and \`${identity.shadow.style}\` shadows.`,
    `4. **Uniform Iconography:** Never mix incompatible icon libraries or differing stroke weights inside the same view.`,
    `5. **Density & Whitespace:** Preserve generous vertical breathing room (\`${identity.spacing.sectionGapPx}px\` between major sections) and precise horizontal baseline alignment.`,
    `6. **No Generic Clutter:** Avoid gratuitous gradients, heavy glassmorphism, nested drop shadows, or oversized decorative cards.`,
  ];

  if (activeAlerts.length > 0) {
    consistencyLines.push(
      '',
      '**Configuration Conflicts & Gaps to Resolve During Implementation:**',
      ...activeAlerts.map(
        (issue) =>
          `- [${issue.severity.toUpperCase()}] **${issue.title}:** ${issue.description} *Resolution:* ${issue.suggestion}`,
      ),
    );
  }

  sections.push(
    makeSection(13, 'design-consistency-rules', 'Design Consistency Rules', consistencyLines.join('\n')),
  );

  const finalSections =
    format === 'master'
      ? sections
      : buildFocusedPromptSections(format, context, sections);

  const formatLabel = format === 'master' ? 'AI Development Specification' : `${format.replace('-', ' ').toUpperCase()} Specification`;
  const headerMarkdown = `# ${project.name} — ${formatLabel}\n\n> Generated locally by VYRA (Design. Define. Develop.) · ${identity.personalityName} (${identity.colorMode} mode) · ${domainBlueprint.name} · HCI ${hciReport.overallScore}/100\n`;
  const fullMarkdown = `${headerMarkdown}\n${finalSections.map((s) => s.markdown).join('\n\n---\n\n')}`;

  const headerPlain = `${project.name.toUpperCase()} — ${formatLabel.toUpperCase()}\nGenerated locally by VYRA (Design. Define. Develop.) | ${identity.personalityName} (${identity.colorMode} mode) | ${domainBlueprint.name} | HCI ${hciReport.overallScore}/100\n`;
  const fullPlainText = `${headerPlain}\n\n${finalSections.map((s) => s.plainText).join('\n\n' + '-'.repeat(60) + '\n\n')}`;

  return {
    format,
    sections: finalSections,
    fullMarkdown,
    fullPlainText,
    wordCount: countWords(fullMarkdown),
    estimatedTokens: estimateTokens(fullMarkdown),
    compiledAt: Date.now(),
    validationIssues,
    dependencies,
    hciReport,
  };
}
