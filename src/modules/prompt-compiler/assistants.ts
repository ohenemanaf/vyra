import type { ProjectRecord } from '@/types/schema';
import {
  countEnabledProductionChecks,
  getDomainBlueprint,
  INTERACTION_STATE_MODEL,
  NIELSEN_HEURISTICS,
  normalizeProjectRecord,
  PRODUCTION_HARDENING_CHECKS,
  resolveComplianceConfig,
  resolveTasteBrief,
  SIGNATURE_ANIMATIONS,
} from '@/modules/architecture-engine';
import { resolveDesignContext } from '@/modules/context-resolver';
import { buildCssCustomPropertiesBlock } from '@/modules/design-identity/tokens';
import { COMPONENT_CATEGORIES } from '@/modules/component-libraries/components/registry';

export type AssistantExportTarget = 'claude-md' | 'cursorrules' | 'tasks';

export interface PhasedRoadmapStage {
  phaseNumber: 1 | 2 | 3 | 4;
  code: string;
  title: string;
  items: string[];
}

export function buildPhasedRoadmap(rawProject: ProjectRecord): PhasedRoadmapStage[] {
  const project = normalizeProjectRecord(rawProject);
  const arch = project.architectureConfig;
  const complianceCfg = resolveComplianceConfig(project);
  const hardeningCount = countEnabledProductionChecks(complianceCfg);
  const navName = project.selectedNavigation ? project.selectedNavigation.variantId : 'Responsive Navigation Shell';
  const acceptedBp = (project.blueprint?.modules ?? []).filter((m) => m.accepted);

  const byPhase = (num: 1 | 2 | 3 | 4) =>
    acceptedBp.filter((m) => m.phase === num).map((m) => m.name);

  const phase1Items = Array.from(
    new Set([
      'Project setup & modular folders',
      'Dependencies & local font bundling',
      `Design tokens (--vp-*, ${project.designIdentity.personalityName})`,
      ...byPhase(1),
    ]),
  );

  const phase2Items = Array.from(
    new Set([
      `Primary navigation (${navName})`,
      'Responsive layout & routing shell',
      arch.authStrategy !== 'none'
        ? `Authentication (${arch.authStrategy})`
        : 'Access boundaries & workspace state',
      ...byPhase(2),
    ]),
  );

  const phase3Items = Array.from(
    new Set([
      ...(byPhase(3).length > 0
        ? byPhase(3)
        : [
            `Core ${getDomainBlueprint(arch.domainId).name} views`,
            'Primary interactive flows & dashboards',
          ]),
      arch.schemaEntities.length > 0
        ? `Database schema (${arch.schemaEntities.length} entities)`
        : `Persistence (${arch.databaseEngine})`,
      arch.apiEndpoints.length > 0
        ? `API contracts (${arch.apiEndpoints.length} endpoints)`
        : `API layer (${arch.apiStyle})`,
    ]),
  );

  const phase4Items = Array.from(
    new Set([
      `Accessibility (WCAG 2.2 ${project.experienceConfig.wcagTarget})`,
      'Error, empty & loading recovery states',
      `Security & GDPR hardening (${hardeningCount}/${PRODUCTION_HARDENING_CHECKS.length} checks)`,
      'Automated testing & build verification',
      ...byPhase(4),
    ]),
  );

  return [
    { phaseNumber: 1, code: 'PHASE 01', title: 'FOUNDATION', items: phase1Items },
    { phaseNumber: 2, code: 'PHASE 02', title: 'APPLICATION SHELL', items: phase2Items },
    { phaseNumber: 3, code: 'PHASE 03', title: 'CORE FEATURES', items: phase3Items },
    { phaseNumber: 4, code: 'PHASE 04', title: 'QUALITY', items: phase4Items },
  ];
}

export interface ImplementationTask {
  id: string;
  phase: string;
  title: string;
  layer: 'Design' | 'Frontend' | 'Backend' | 'Experience' | 'QA';
  summary: string;
  dependsOn: string[];
  acceptanceCriteria: string[];
}

export function generateTaskList(rawProject: ProjectRecord): ImplementationTask[] {
  const project = normalizeProjectRecord(rawProject);
  const context = resolveDesignContext(project);
  const { designIdentity, experienceConfig, architectureConfig, metadata } = project;
  const complianceCfg = resolveComplianceConfig(project);
  const hardeningCount = countEnabledProductionChecks(complianceCfg);
  const domain = getDomainBlueprint(architectureConfig.domainId);
  const tasks: ImplementationTask[] = [];
  let seq = 1;
  const nextId = () => `T-${String(seq++).padStart(2, '0')}`;

  // Phase 1 · Foundations & Design Tokens
  const p1 = 'Phase 1 · Foundations & Design Tokens';
  const tTokens = nextId();
  tasks.push({
    id: tTokens,
    phase: p1,
    title: `Bootstrap ${designIdentity.personalityName} design tokens`,
    layer: 'Design',
    summary: `Define root CSS custom properties (--vp-*) for palette (${designIdentity.palette.accent} accent, ${designIdentity.colorMode} mode), ${context.headingFontLabel}/${context.bodyFontLabel} typography, ${designIdentity.spacing.density} spacing, ${designIdentity.radius.preset} radii, and ${designIdentity.shadow.style} elevation.`,
    dependsOn: [],
    acceptanceCriteria: [
      'Zero hardcoded hex values or magic spacing numbers inside feature components.',
      `Primary text contrast meets WCAG 2.2 ${experienceConfig.wcagTarget} (${context.contrast.primaryTextRatio.toFixed(1)}:1 current).`,
      'Bundled local fonts load offline with zero external CDN requests.',
    ],
  });

  const tNav = nextId();
  const navName = context.navigation?.definition.name ?? 'Primary Navigation Shell';
  tasks.push({
    id: tNav,
    phase: p1,
    title: `Implement ${navName} shell & responsive navigation`,
    layer: 'Frontend',
    summary: `Build the persistent application shell using ${architectureConfig.frontendArchitecture} architecture, ${architectureConfig.renderingStrategy.toUpperCase()} rendering, and ${architectureConfig.stateStrategy} state management.`,
    dependsOn: [tTokens],
    acceptanceCriteria: [
      'Supports desktop, tablet, and mobile breakpoints cleanly with keyboard focus management.',
      'Keeps top-level navigation choices concise (Hick’s Law <= 5 primary items where applicable).',
      'Sticky/fixed header behavior respects selected layout preferences and reduced motion.',
    ],
  });

  // Phase 2 · Core UI & Domain Components
  const p2 = 'Phase 2 · Core UI & Domain Components';
  const heroAndSections = [
    ...context.components.heroes,
    ...context.components.sections,
    ...context.components.footers,
  ];
  const coreControls = [
    ...context.components.buttons,
    ...context.components.cards,
    ...context.components.forms,
    ...context.components.badges,
    ...context.components.icons,
    ...context.components.content,
  ];
  const dataAndApps = [
    ...context.components.apps,
    ...context.components.charts,
    ...context.components.tables,
    ...context.components.modals,
    ...context.components.notifications,
    ...context.components.auth,
  ];

  const uiDepIds: string[] = [];

  if (heroAndSections.length > 0) {
    const id = nextId();
    uiDepIds.push(id);
    tasks.push({
      id,
      phase: p2,
      title: `Build marketing & structural sections (${heroAndSections.length} variants)`,
      layer: 'Frontend',
      summary: `Implement ${heroAndSections.map((v) => v.definition.name).join(', ')} using shared container widths (${designIdentity.spacing.containerMaxWidthPx}px) and modular heading scale (${designIdentity.typography.scaleRatio}x).`,
      dependsOn: [tTokens, tNav],
      acceptanceCriteria: [
        'Each section consumes --vp-* tokens and adapts smoothly from 390px mobile to 1200px+ desktop.',
        'Logical semantic heading hierarchy (single H1 per view, sequential H2/H3).',
      ],
    });
  }

  if (coreControls.length > 0) {
    const id = nextId();
    uiDepIds.push(id);
    tasks.push({
      id,
      phase: p2,
      title: `Build core UI primitives & forms (${coreControls.length} variants)`,
      layer: 'Frontend',
      summary: `Implement reusable, typed components: ${coreControls.map((v) => v.definition.name).slice(0, 8).join(', ')}${coreControls.length > 8 ? ` (+${coreControls.length - 8} more)` : ''}.`,
      dependsOn: [tTokens],
      acceptanceCriteria: [
        'Every control exposes explicit TypeScript props, visible :focus-visible rings, and ARIA labels.',
        'Forms validate inputs inline with clear recovery messages and accessible error links.',
      ],
    });
  }

  if (dataAndApps.length > 0) {
    const id = nextId();
    uiDepIds.push(id);
    tasks.push({
      id,
      phase: p2,
      title: `Build application views, tables, auth & overlays (${dataAndApps.length} variants)`,
      layer: 'Frontend',
      summary: `Deliver interactive product workflows: ${dataAndApps.map((v) => v.definition.name).slice(0, 8).join(', ')}${dataAndApps.length > 8 ? ` (+${dataAndApps.length - 8} more)` : ''}.`,
      dependsOn: [tTokens, tNav],
      acceptanceCriteria: [
        'Numeric columns and monetary readouts use tabular-nums for vertical scan alignment.',
        'Modals/drawers trap focus, dismiss via Escape, and return focus cleanly to the trigger.',
      ],
    });
  }

  // Phase 3 · Data Model & API Contracts
  const p3 = 'Phase 3 · Data Model & API Contracts';
  const tSchema = nextId();
  if (architectureConfig.schemaEntities.length > 0) {
    tasks.push({
      id: tSchema,
      phase: p3,
      title: `Implement ${architectureConfig.databaseEngine} schema & migrations (${architectureConfig.schemaEntities.length} entities)`,
      layer: 'Backend',
      summary: `Create versioned schema migrations for: ${architectureConfig.schemaEntities.map((e) => `${e.name} (${e.fields.length} fields)`).join(', ')}.`,
      dependsOn: [],
      acceptanceCriteria: [
        'Foreign keys, uniqueness constraints, and indexes are enforced at the database layer.',
        'Migrations are reversible and seeded with safe non-production fixtures.',
      ],
    });
  } else {
    tasks.push({
      id: tSchema,
      phase: p3,
      title: `Configure ${architectureConfig.databaseEngine} persistence boundary`,
      layer: 'Backend',
      summary: `Set up local-first or static state storage aligned with the ${domain.name} blueprint (${architectureConfig.trafficTier} traffic tier).`,
      dependsOn: [],
      acceptanceCriteria: [
        'Data survives browser reload cleanly with schema normalization for older records.',
        'Failed writes surface recoverable feedback rather than silent data loss.',
      ],
    });
  }

  const backendDepIds = [tSchema];
  if (architectureConfig.apiStyle !== 'none') {
    const tApi = nextId();
    backendDepIds.push(tApi);
    tasks.push({
      id: tApi,
      phase: p3,
      title: `Build ${architectureConfig.apiStyle.toUpperCase()} API endpoints (${architectureConfig.apiEndpoints.length} contracts)`,
      layer: 'Backend',
      summary:
        architectureConfig.apiEndpoints.length > 0
          ? `Implement validated ${architectureConfig.backendPattern} handlers for: ${architectureConfig.apiEndpoints.map((ep) => `${ep.method} ${ep.path}`).join(', ')}.`
          : `Expose validated ${architectureConfig.apiStyle.toUpperCase()} handlers for core ${domain.name} CRUD and workflow actions.`,
      dependsOn: [tSchema],
      acceptanceCriteria: [
        'All request payloads pass strict runtime schema validation before reaching business logic.',
        'Errors return consistent structured envelopes with correlation IDs and safe user messages.',
      ],
    });
  }

  const enabledSecurity = Object.entries(architectureConfig.securityControls)
    .filter(([, v]) => v)
    .map(([k]) => k);
  const tSecurity = nextId();
  backendDepIds.push(tSecurity);
  tasks.push({
    id: tSecurity,
    phase: p3,
    title: `Wire ${architectureConfig.authStrategy} auth, GDPR hard-delete & ${hardeningCount}/18 hardening gate`,
    layer: 'Backend',
    summary: `Enforce ${domain.name} security posture (${enabledSecurity.join(', ') || 'baseline validation'}), cascading hard deletion (never profile-hiding soft deletes for PII), and ${hardeningCount}/${PRODUCTION_HARDENING_CHECKS.length} production hardening checks.`,
    dependsOn: [tSchema],
    acceptanceCriteria: [
      'Protected routes and mutations reject unauthenticated or unauthorized requests server-side.',
      complianceCfg.gdprCcpaHardDelete
        ? 'Account deletion atomically purges user PII across all entities and revokes active sessions.'
        : 'Confirm legal deletion requirements before launching to EU/California users.',
      domain.complianceNotes[0] ?? 'Secrets stay out of client bundles and source control.',
    ],
  });

  // Phase 4 · Experience, Motion & Resilience
  const p4 = 'Phase 4 · Experience, Motion & Resilience';
  const tMotion = nextId();
  tasks.push({
    id: tMotion,
    phase: p4,
    title: `Apply ${experienceConfig.motionConfig.preset} motion & ${experienceConfig.materialTreatment.surfaceMaterial} materials`,
    layer: 'Experience',
    summary: `Configure ${experienceConfig.motionConfig.durationMs}ms transitions (${experienceConfig.motionConfig.enabledPatterns.join(', ')}) and surface treatments (${experienceConfig.materialTreatment.backdropBlurPx}px blur, hairline borders: ${experienceConfig.materialTreatment.hairlineBorders ? 'on' : 'off'}).`,
    dependsOn: uiDepIds.length > 0 ? uiDepIds : [tTokens],
    acceptanceCriteria: [
      `Respects prefers-reduced-motion (${experienceConfig.reducedMotionPolicy}).`,
      `Interactive feedback lands within <= ${experienceConfig.dohertyFeedbackMs}ms (Doherty Threshold).`,
    ],
  });

  const tStates = nextId();
  const stateList = context.components.states;
  tasks.push({
    id: tStates,
    phase: p4,
    title: `Implement full state model & resilience views (${stateList.length} state patterns)`,
    layer: 'Experience',
    summary: `Cover ${experienceConfig.enforceFullStateModel ? `all ${INTERACTION_STATE_MODEL.length} states (${INTERACTION_STATE_MODEL.slice(0, 6).join(', ')}...)` : 'core states (Loading, Empty, Error, Success)'}${stateList.length > 0 ? ` using ${stateList.map((s) => s.definition.name).join(', ')}` : ''}.`,
    dependsOn: [...uiDepIds, ...backendDepIds],
    acceptanceCriteria: [
      'Empty states explain the next action clearly; error states include explicit recovery steps.',
      `Destructive actions honor "${experienceConfig.destructiveConfirmation}" confirmation policy.`,
    ],
  });

  if (experienceConfig.journeySteps.length > 0) {
    const tJourney = nextId();
    tasks.push({
      id: tJourney,
      phase: p4,
      title: `Connect ${experienceConfig.journeySteps.length}-step primary user journey end-to-end`,
      layer: 'Experience',
      summary: `Wire flow: ${experienceConfig.journeySteps.map((s) => s.stage).join(' → ')}.`,
      dependsOn: [tStates],
      acceptanceCriteria: experienceConfig.journeySteps.map(
        (st) => `${st.stage}: "${st.userAction}" gives "${st.systemFeedback}" with fallback "${st.recoveryPath}".`,
      ),
    });
  }

  // Phase 5 · Verification & Release
  const p5 = 'Phase 5 · Verification & Release';
  const tHci = nextId();
  const enabledH = NIELSEN_HEURISTICS.filter((h) =>
    experienceConfig.enabledHeuristics.includes(h.id),
  );
  tasks.push({
    id: tHci,
    phase: p5,
    title: `Verify WCAG 2.2 ${experienceConfig.wcagTarget} & ${enabledH.length}/10 Nielsen heuristics`,
    layer: 'QA',
    summary: `Audit all views for contrast, keyboard navigation, touch sizing, screen-reader labels, and zero dead/placeholder controls.`,
    dependsOn: [tMotion, tStates],
    acceptanceCriteria: [
      `All text/surface pairings meet WCAG 2.2 ${experienceConfig.wcagTarget} contrast ratios.`,
      'Zero horizontal overflow across 390px, 768px, and 1200px+ viewports.',
    ],
  });

  const enabledTests = Object.entries(architectureConfig.testingSuite)
    .filter(([, v]) => v)
    .map(([k]) => k);
  const tTests = nextId();
  tasks.push({
    id: tTests,
    phase: p5,
    title: `Add automated test suites (${enabledTests.join(', ') || 'smoke'}) & release checks`,
    layer: 'QA',
    summary: `Cover ${metadata.targetStack} build integrity, core logic, API contracts, and critical user flows.`,
    dependsOn: [tHci, ...backendDepIds],
    acceptanceCriteria: [
      'Strict TypeScript typecheck passes with zero errors.',
      `Enabled suites passing: ${enabledTests.join(', ') || 'manual smoke checklist'}.`,
      metadata.technicalConstraints?.trim()
        ? `Honors constraint: ${metadata.technicalConstraints.trim()}`
        : 'Production bundle builds cleanly with zero warnings or leaked secrets.',
    ],
  });

  if (project.blueprint) {
    const acceptedMods = project.blueprint.modules.filter((m) => m.accepted);
    for (const mod of acceptedMods) {
      const phaseLabel =
        mod.phase === 1
          ? p1
          : mod.phase === 2
            ? p2
            : mod.phase === 3
              ? 'Phase 3 · Data Model & API Contracts'
              : 'Phase 5 · Verification & Release';
      tasks.push({
        id: nextId(),
        phase: phaseLabel,
        title: `Blueprint Module: ${mod.name}`,
        layer: mod.category === 'data' || mod.category === 'ops' ? 'Backend' : 'Frontend',
        summary: mod.rationale,
        dependsOn: mod.phase > 1 ? [tTokens] : [],
        acceptanceCriteria: [
          `Priority: ${mod.priority.toUpperCase()}.`,
          ...(mod.linkedEntities && mod.linkedEntities.length > 0
            ? [`Covers data entities: ${mod.linkedEntities.join(', ')}.`]
            : ['Integrates cleanly with active design tokens and navigation shell.']),
        ],
      });
    }
  }

  return tasks;
}

export function compileAssistantAdapter(
  rawProject: ProjectRecord,
  target: AssistantExportTarget,
): { filename: string; title: string; content: string } {
  const project = normalizeProjectRecord(rawProject);
  const context = resolveDesignContext(project);
  const { designIdentity, experienceConfig, architectureConfig, metadata } = project;
  const complianceCfg = resolveComplianceConfig(project);
  const hardeningCount = countEnabledProductionChecks(complianceCfg);
  const taste = resolveTasteBrief(project);
  const domain = getDomainBlueprint(architectureConfig.domainId);
  const activeHeuristics = NIELSEN_HEURISTICS.filter((h) =>
    experienceConfig.enabledHeuristics.includes(h.id),
  );
  const tokenCss = buildCssCustomPropertiesBlock(designIdentity);
  const componentSummary = COMPONENT_CATEGORIES.map((cat) => {
    const items = context.components[cat.id];
    if (items.length === 0) return null;
    return `- **${cat.label}:** ${items.map((i) => `${i.definition.name} (\`${i.definition.id}\`)`).join(', ')}`;
  })
    .filter(Boolean)
    .join('\n');

  if (target === 'claude-md') {
    const content = [
      `# CLAUDE.md — ${project.name}`,
      '',
      project.description || `${domain.name} project built with ${metadata.targetStack}.`,
      '',
      '## Stack & Architecture',
      `- **Target Stack:** ${metadata.targetStack}`,
      `- **Domain Blueprint:** ${domain.name} (\`${architectureConfig.trafficTier}\` traffic)`,
      `- **Frontend:** \`${architectureConfig.frontendArchitecture}\` · Rendering: \`${architectureConfig.renderingStrategy}\` · State: \`${architectureConfig.stateStrategy}\``,
      `- **Backend / API:** \`${architectureConfig.backendPattern}\` · API Style: \`${architectureConfig.apiStyle}\``,
      `- **Database / Cache:** \`${architectureConfig.databaseEngine}\` · Caching: \`${architectureConfig.cachingLayer}\``,
      `- **Auth / AuthZ:** \`${architectureConfig.authStrategy}\` · \`${architectureConfig.authorizationModel}\``,
      metadata.problemStatement ? `- **Problem Statement:** ${metadata.problemStatement}` : null,
      metadata.technicalConstraints ? `- **Constraints:** ${metadata.technicalConstraints}` : null,
      '',
      '## Design Identity & Tokens',
      `- **Personality:** ${designIdentity.personalityName} (\`${designIdentity.colorMode}\` mode)`,
      `- **Fonts:** Heading \`${context.headingFontLabel}\`, Body \`${context.bodyFontLabel}\`, Mono \`${context.monoFontLabel}\``,
      `- **Scale:** ${designIdentity.typography.baseSizePx}px base · ${designIdentity.typography.scaleRatio}× ratio · ${designIdentity.spacing.density} density`,
      `- **Elevation & Radii:** ${designIdentity.shadow.style} shadows · ${designIdentity.radius.preset} radius preset`,
      `- **Taste & Originality:** ${taste.originalityRule} (${taste.references.length} reference(s))`,
      '',
      '```css',
      tokenCss,
      '```',
      '',
      '## Selected Navigation & Components',
      context.navigation
        ? `- **Navigation:** ${context.navigation.definition.name} (\`${context.navigation.definition.id}\`)`
        : '- **Navigation:** None selected yet.',
      componentSummary || '- No component variants selected yet.',
      '',
      '## Non-Negotiable HCI & Accessibility Rules',
      `- Target **WCAG 2.2 ${experienceConfig.wcagTarget}** contrast across every interactive surface.`,
      `- Respect \`prefers-reduced-motion\` (\`${experienceConfig.reducedMotionPolicy}\`) and Doherty feedback <= ${experienceConfig.dohertyFeedbackMs}ms.`,
      experienceConfig.motionConfig.signatureAnimations?.length
        ? `- Signature named animations enabled: ${SIGNATURE_ANIMATIONS.filter((a) => experienceConfig.motionConfig.signatureAnimations!.includes(a.id)).map((a) => a.name).join(', ')}.`
        : null,
      `- Destructive action confirmation policy: \`${experienceConfig.destructiveConfirmation}\`.`,
      `- Active Nielsen Heuristics (${activeHeuristics.length}/10): ${activeHeuristics.map((h) => h.title).join(', ')}.`,
      experienceConfig.enforceFullStateModel
        ? `- Account for the ${INTERACTION_STATE_MODEL.length}-state model (${INTERACTION_STATE_MODEL.join(', ')}).`
        : null,
      '',
      '## Security & Verification Guardrails',
      `- Enabled security controls: ${Object.entries(architectureConfig.securityControls).filter(([, v]) => v).map(([k]) => `\`${k}\``).join(', ') || 'baseline validation'}.`,
      `- Production Hardening Gate: **${hardeningCount}/${PRODUCTION_HARDENING_CHECKS.length}** checks enabled (\`vyra validate --production\`).`,
      `- Legal & Privacy Shield: ADA strict \`${complianceCfg.adaStrictCompliance ? 'ON' : 'OFF'}\` · GDPR/CCPA hard-delete \`${complianceCfg.gdprCcpaHardDelete ? 'ON (no soft-delete profile hiding)' : 'OFF'}\` · Subprocessors declared: \`${complianceCfg.subprocessors.length}\`.`,
      `- Enabled test layers: ${Object.entries(architectureConfig.testingSuite).filter(([, v]) => v).map(([k]) => `\`${k}\``).join(', ') || 'manual smoke checks'}.`,
      '- Never introduce dead placeholder buttons, hardcoded hex colors bypassing `--vp-*` tokens, or unvalidated API handlers.',
      '- Keep pure compilation/domain modules free of React presentation imports.',
      '- Always run typecheck, unit tests, and production build before concluding work.',
      '',
      '## Recommended Execution Order (PHASE 01–04)',
      ...buildPhasedRoadmap(project).map(
        (stage) => `- **${stage.code} — ${stage.title}:** ${stage.items.join(' → ')}`,
      ),
    ]
      .filter((line) => line !== null)
      .join('\n');

    return {
      filename: 'CLAUDE.md',
      title: 'CLAUDE.md Instructions',
      content,
    };
  }

  if (target === 'cursorrules') {
    const content = [
      `# .cursorrules — ${project.name}`,
      `# Generated by VYRA (Design. Define. Develop.) — 100% local-first specification`,
      '',
      '## Design Tokens & Visual Rules',
      `- Follow the "${designIdentity.personalityName}" personality (${designIdentity.colorMode} mode).`,
      '- Consume CSS custom properties (--vp-bg, --vp-surface, --vp-border, --vp-text, --vp-accent, --vp-radius-*, --vp-shadow-*) instead of hardcoded hex values.',
      `- Typography: Heading "${context.headingFontLabel}", Body "${context.bodyFontLabel}", Mono "${context.monoFontLabel}" (base ${designIdentity.typography.baseSizePx}px, ratio ${designIdentity.typography.scaleRatio}).`,
      '- Use tabular-nums for all KPI metrics, tables, timers, and currency readouts.',
      '',
      '## Component & 7-Layer Discipline',
      `- Primary stack: ${metadata.targetStack}.`,
      `- Keep code modular using ${architectureConfig.frontendArchitecture} organization.`,
      '- Every interactive component must define: Visual, HCI, Interaction, Accessibility, Responsive, Engineering, and Testing behavior.',
      '- Implement explicit states: Loading, Empty, Error (with recovery path), Success, Focus, Hover, Active, Disabled.',
      '',
      '## HCI & Accessibility',
      `- Maintain WCAG 2.2 ${experienceConfig.wcagTarget} contrast on all text and button pairings.`,
      '- Provide visible :focus-visible outlines, semantic HTML, Escape dismissal for modals/drawers, and keyboard operability.',
      `- Respect prefers-reduced-motion (${experienceConfig.reducedMotionPolicy}) and ${experienceConfig.motionConfig.preset} motion (${experienceConfig.motionConfig.durationMs}ms).`,
      experienceConfig.motionConfig.signatureAnimations?.length
        ? `- Signature animations: ${SIGNATURE_ANIMATIONS.filter((a) => experienceConfig.motionConfig.signatureAnimations!.includes(a.id)).map((a) => a.name).join(', ')}.`
        : null,
      `- Confirm destructive actions using policy: ${experienceConfig.destructiveConfirmation}.`,
      '',
      '## Architecture & Security',
      `- Domain: ${domain.name} (${architectureConfig.trafficTier} traffic).`,
      `- Backend: ${architectureConfig.backendPattern} | API: ${architectureConfig.apiStyle} | DB: ${architectureConfig.databaseEngine}.`,
      `- Auth: ${architectureConfig.authStrategy} | AuthZ: ${architectureConfig.authorizationModel}.`,
      `- Security controls required: ${Object.entries(architectureConfig.securityControls).filter(([, v]) => v).map(([k]) => k).join(', ') || 'inputValidation'}.`,
      `- Production hardening status: ${hardeningCount}/${PRODUCTION_HARDENING_CHECKS.length} checks enabled.`,
      `- GDPR/CCPA deletion: ${complianceCfg.gdprCcpaHardDelete ? 'MANDATORY hard-delete cascade + session revocation (never profile-hiding soft deletes).' : 'Review data retention legally before launch.'}`,
      '- Validate all external inputs strictly at API boundaries with typed schemas.',
      '',
      '## Forbidden Patterns',
      '- Do NOT add dead/placeholder buttons with empty handlers.',
      '- Do NOT mix React JSX inside pure domain, schema, or prompt-compiler modules.',
      '- Do NOT silently swallow errors or ship unrecoverable empty/error screens.',
      '- Do NOT commit secrets or expose server-only credentials to client bundles.',
      '- Do NOT rely on color alone to convey financial sign, error, or workflow status.',
    ]
      .filter((line) => line !== null)
      .join('\n');

    return {
      filename: '.cursorrules',
      title: '.cursorrules Ruleset',
      content,
    };
  }

  // tasks
  const tasks = generateTaskList(project);
  const phases = Array.from(new Set(tasks.map((t) => t.phase)));
  const roadmap = buildPhasedRoadmap(project);
  const lines = [
    `# Implementation Tasks — ${project.name}`,
    '',
    `Generated phased ticket plan (${tasks.length} tasks) for **${domain.name}** using \`${metadata.targetStack}\`.`,
    '',
    '## Execution Sequence (PHASE 01–04)',
    ...roadmap.map(
      (stage) => `- **${stage.code} — ${stage.title}:** ${stage.items.join(' · ')}`,
    ),
    '',
  ];

  for (const phase of phases) {
    lines.push(`## ${phase}`);
    lines.push('');
    for (const task of tasks.filter((t) => t.phase === phase)) {
      lines.push(`- [ ] **${task.id} · ${task.title}** _(${task.layer})_`);
      lines.push(`  - ${task.summary}`);
      if (task.dependsOn.length > 0) {
        lines.push(`  - Depends on: ${task.dependsOn.join(', ')}`);
      }
      lines.push('  - Acceptance criteria:');
      for (const ac of task.acceptanceCriteria) {
        lines.push(`    - ${ac}`);
      }
      lines.push('');
    }
  }

  return {
    filename: 'IMPLEMENTATION_TASKS.md',
    title: 'Phased Implementation Tasks',
    content: lines.join('\n').trim(),
  };
}
