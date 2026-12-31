import type {
  ComponentVariantDefinition,
  ProjectRecord,
  TasteBriefConfig,
  ValidationIssue,
} from '@/types/schema';
import {
  APPLICATION_DOMAIN_BLUEPRINTS,
  BASE_ARCHITECTURE_CONFIG,
  BASE_EXPERIENCE_CONFIG,
  buildStarterEndpointsForDomain,
  buildStarterSchemaForDomain,
  DEFAULT_JOURNEY_STEPS,
  DEFAULT_MATERIAL_TREATMENT,
  DEFAULT_MOTION_CONFIG,
  generateSqlDdlPreview,
  getDomainBlueprint,
  MOTION_PATTERNS,
  SIGNATURE_ANIMATIONS,
  type DomainBlueprint,
  type SignatureAnimationSpec,
} from './domains';
import {
  buildComplianceMarkdown,
  buildProductionHardeningMarkdown,
  countEnabledProductionChecks,
  DEFAULT_COMPLIANCE_CONFIG,
  DEFAULT_PRODUCTION_HARDENING,
  PRODUCTION_HARDENING_CHECKS,
  resolveComplianceConfig,
  SUBPROCESSOR_PRESETS,
  validateComplianceAndHardening,
  type ProductionCheckMeta,
} from './compliance';

export {
  APPLICATION_DOMAIN_BLUEPRINTS,
  buildComplianceMarkdown,
  buildProductionHardeningMarkdown,
  buildStarterEndpointsForDomain,
  buildStarterSchemaForDomain,
  countEnabledProductionChecks,
  DEFAULT_COMPLIANCE_CONFIG,
  DEFAULT_JOURNEY_STEPS,
  DEFAULT_MATERIAL_TREATMENT,
  DEFAULT_MOTION_CONFIG,
  DEFAULT_PRODUCTION_HARDENING,
  generateSqlDdlPreview,
  getDomainBlueprint,
  MOTION_PATTERNS,
  PRODUCTION_HARDENING_CHECKS,
  resolveComplianceConfig,
  SIGNATURE_ANIMATIONS,
  SUBPROCESSOR_PRESETS,
  validateComplianceAndHardening,
  type DomainBlueprint,
  type ProductionCheckMeta,
  type SignatureAnimationSpec,
};

export interface NielsenHeuristicDef {
  id: string;
  number: number;
  title: string;
  directive: string;
}

export const NIELSEN_HEURISTICS: NielsenHeuristicDef[] = [
  { id: 'n1-status', number: 1, title: 'Visibility of system status', directive: 'Surface save states, async progress, validation checks, and system health promptly.' },
  { id: 'n2-real-world', number: 2, title: 'Match between system & real world', directive: 'Use familiar domain terminology, natural ordering, and unambiguous icon metaphors.' },
  { id: 'n3-control', number: 3, title: 'User control and freedom', directive: 'Provide undo/redo, clear cancel exits, and Escape dismissal on every overlay.' },
  { id: 'n4-consistency', number: 4, title: 'Consistency and standards', directive: 'Reuse identical semantic tokens, button hierarchy, and interaction conventions globally.' },
  { id: 'n5-error-prevention', number: 5, title: 'Error prevention', directive: 'Constrain invalid input early and protect destructive actions with safe confirmation dialogs.' },
  { id: 'n6-recognition', number: 6, title: 'Recognition rather than recall', directive: 'Expose labels, active filters, and discoverable shortcut hints rather than hidden modes.' },
  { id: 'n7-flexibility', number: 7, title: 'Flexibility and efficiency of use', directive: 'Support keyboard shortcuts (⌘K, ⌘Z), quick presets, and fast navigation for repeat users.' },
  { id: 'n8-minimalism', number: 8, title: 'Aesthetic and minimalist design', directive: 'Eliminate decorative clutter; keep only high-signal controls and generous breathing room.' },
  { id: 'n9-error-recovery', number: 9, title: 'Help recognize & recover from errors', directive: 'State errors in plain language explaining the cause and exact recovery action.' },
  { id: 'n10-help', number: 10, title: 'Help and documentation', directive: 'Embed concise contextual hints, tooltips, and searchable guidance where needed.' },
];

export const INTERACTION_STATE_MODEL = [
  'Default', 'Hover', 'Focus', 'Active', 'Pressed', 'Selected',
  'Expanded', 'Collapsed', 'Loading', 'Disabled', 'Success', 'Error',
  'Warning', 'Empty', 'Offline',
];

export const DEFAULT_EXPERIENCE_CONFIG = BASE_EXPERIENCE_CONFIG;
export const DEFAULT_ARCHITECTURE_CONFIG = BASE_ARCHITECTURE_CONFIG;

export const DEFAULT_TASTE_BRIEF: TasteBriefConfig = {
  moodKeywords: ['Structured', 'Calm', 'High-Signal'],
  originalityRule:
    'Take inspiration, do not copy — translate structural rhythm, hierarchy, and restraint into original components built strictly on our design tokens.',
  references: [],
  antiPatterns: ['Generic AI gradients', 'Cluttered chrome', 'Copy-pasted layouts'],
};

export function resolveTasteBrief(project: ProjectRecord): TasteBriefConfig {
  const raw = project.tasteBrief;
  if (!raw) {
    return {
      moodKeywords: [...DEFAULT_TASTE_BRIEF.moodKeywords],
      originalityRule: DEFAULT_TASTE_BRIEF.originalityRule,
      references: [],
      antiPatterns: [...DEFAULT_TASTE_BRIEF.antiPatterns],
    };
  }
  return {
    moodKeywords: Array.isArray(raw.moodKeywords)
      ? [...raw.moodKeywords]
      : [...DEFAULT_TASTE_BRIEF.moodKeywords],
    originalityRule:
      typeof raw.originalityRule === 'string' && raw.originalityRule.trim()
        ? raw.originalityRule
        : DEFAULT_TASTE_BRIEF.originalityRule,
    references: Array.isArray(raw.references)
      ? raw.references.map((r) => ({
          ...r,
          extractedColors: Array.isArray(r.extractedColors)
            ? [...r.extractedColors]
            : undefined,
          borrowedElements: Array.isArray(r.borrowedElements)
            ? [...r.borrowedElements]
            : undefined,
        }))
      : [],
    antiPatterns: Array.isArray(raw.antiPatterns)
      ? [...raw.antiPatterns]
      : [...DEFAULT_TASTE_BRIEF.antiPatterns],
  };
}

export function normalizeProjectRecord(project: ProjectRecord): ProjectRecord {
  const partial = project as Partial<ProjectRecord>;
  const existingSelected = partial.selectedComponents ?? ({} as ProjectRecord['selectedComponents']);
  const archPartial = partial.architectureConfig;
  const domainId = archPartial?.domainId ?? 'saas';

  return {
    ...project,
    complianceConfig: resolveComplianceConfig(project),
    tasteBrief: resolveTasteBrief(project),
    blueprint: partial.blueprint
      ? {
          ...partial.blueprint,
          userRoles: [...(partial.blueprint.userRoles ?? [])],
          coreWorkflows: [...(partial.blueprint.coreWorkflows ?? [])],
          modules: (partial.blueprint.modules ?? []).map((m) => ({
            ...m,
            linkedVariantIds: m.linkedVariantIds ? [...m.linkedVariantIds] : undefined,
            linkedEntities: m.linkedEntities ? [...m.linkedEntities] : undefined,
          })),
        }
      : undefined,
    checklistOverrides: partial.checklistOverrides
      ? { ...partial.checklistOverrides }
      : {},
    metadata: {
      targetStack: project.metadata?.targetStack ?? 'React, TypeScript, Tailwind CSS',
      domain: project.metadata?.domain ?? '',
      audience: project.metadata?.audience ?? '',
      goals: project.metadata?.goals ?? '',
      notes: project.metadata?.notes ?? '',
      problemStatement: project.metadata?.problemStatement ?? '',
      userRoles: project.metadata?.userRoles ?? [],
      coreFeatures: project.metadata?.coreFeatures ?? [],
      secondaryFeatures: project.metadata?.secondaryFeatures ?? [],
      businessRules: project.metadata?.businessRules ?? [],
      functionalRequirements: project.metadata?.functionalRequirements ?? [],
      nonFunctionalRequirements: project.metadata?.nonFunctionalRequirements ?? [],
      technicalConstraints: project.metadata?.technicalConstraints ?? '',
    },
    selectedComponents: {
      buttons: existingSelected.buttons ?? [],
      heroes: existingSelected.heroes ?? [],
      sections: existingSelected.sections ?? [],
      cards: existingSelected.cards ?? [],
      forms: existingSelected.forms ?? [],
      badges: existingSelected.badges ?? [],
      icons: existingSelected.icons ?? [],
      footers: existingSelected.footers ?? [],
      tables: existingSelected.tables ?? [],
      modals: existingSelected.modals ?? [],
      notifications: existingSelected.notifications ?? [],
      auth: existingSelected.auth ?? [],
      apps: existingSelected.apps ?? [],
      charts: existingSelected.charts ?? [],
      content: existingSelected.content ?? [],
      states: existingSelected.states ?? [],
    },
    experienceConfig: partial.experienceConfig
      ? {
          ...BASE_EXPERIENCE_CONFIG,
          ...partial.experienceConfig,
          enabledHeuristics:
            partial.experienceConfig.enabledHeuristics ??
            BASE_EXPERIENCE_CONFIG.enabledHeuristics,
          motionConfig: partial.experienceConfig.motionConfig
            ? {
                ...DEFAULT_MOTION_CONFIG,
                ...partial.experienceConfig.motionConfig,
                enabledPatterns:
                  partial.experienceConfig.motionConfig.enabledPatterns ??
                  DEFAULT_MOTION_CONFIG.enabledPatterns,
                signatureAnimations:
                  partial.experienceConfig.motionConfig.signatureAnimations ??
                  [...(DEFAULT_MOTION_CONFIG.signatureAnimations ?? [])],
              }
            : {
                ...DEFAULT_MOTION_CONFIG,
                enabledPatterns: [...DEFAULT_MOTION_CONFIG.enabledPatterns],
                signatureAnimations: [...(DEFAULT_MOTION_CONFIG.signatureAnimations ?? [])],
              },
          materialTreatment: partial.experienceConfig.materialTreatment
            ? {
                ...DEFAULT_MATERIAL_TREATMENT,
                ...partial.experienceConfig.materialTreatment,
              }
            : { ...DEFAULT_MATERIAL_TREATMENT },
          journeySteps:
            partial.experienceConfig.journeySteps ??
            DEFAULT_JOURNEY_STEPS.map((s) => ({ ...s })),
        }
      : {
          ...BASE_EXPERIENCE_CONFIG,
          enabledHeuristics: [...BASE_EXPERIENCE_CONFIG.enabledHeuristics],
          motionConfig: { ...DEFAULT_MOTION_CONFIG, enabledPatterns: [...DEFAULT_MOTION_CONFIG.enabledPatterns] },
          materialTreatment: { ...DEFAULT_MATERIAL_TREATMENT },
          journeySteps: DEFAULT_JOURNEY_STEPS.map((s) => ({ ...s })),
        },
    architectureConfig: archPartial
      ? {
          ...BASE_ARCHITECTURE_CONFIG,
          ...archPartial,
          securityControls: {
            ...BASE_ARCHITECTURE_CONFIG.securityControls,
            ...(archPartial.securityControls ?? {}),
          },
          performanceTargets: {
            ...BASE_ARCHITECTURE_CONFIG.performanceTargets,
            ...(archPartial.performanceTargets ?? {}),
          },
          testingSuite: {
            ...BASE_ARCHITECTURE_CONFIG.testingSuite,
            ...(archPartial.testingSuite ?? {}),
          },
          schemaEntities: archPartial.schemaEntities ?? buildStarterSchemaForDomain(domainId),
          apiEndpoints: archPartial.apiEndpoints ?? buildStarterEndpointsForDomain(domainId),
        }
      : {
          ...BASE_ARCHITECTURE_CONFIG,
          securityControls: { ...BASE_ARCHITECTURE_CONFIG.securityControls },
          performanceTargets: { ...BASE_ARCHITECTURE_CONFIG.performanceTargets },
          testingSuite: { ...BASE_ARCHITECTURE_CONFIG.testingSuite },
          schemaEntities: buildStarterSchemaForDomain('saas'),
          apiEndpoints: buildStarterEndpointsForDomain('saas'),
        },
  };
}

export interface SevenLayerSpecEntry {
  layer:
    | 'Visual'
    | 'HCI'
    | 'Interaction'
    | 'Accessibility'
    | 'Responsive'
    | 'Engineering'
    | 'Testing';
  items: string[];
}

export function getSevenLayerSpec(
  definition: ComponentVariantDefinition,
): SevenLayerSpecEntry[] {
  const spec = definition.promptSpec;
  return [
    { layer: 'Visual', items: [...spec.layoutRules, ...spec.visualRules] },
    {
      layer: 'HCI',
      items: spec.hciRules?.length
        ? spec.hciRules
        : [
            `Clearly signify interactive affordance and maintain consistent placement for ${definition.name}.`,
            'Group related labels and actions using Gestalt proximity and avoid visual clutter.',
          ],
    },
    { layer: 'Interaction', items: spec.interactionRules },
    { layer: 'Accessibility', items: spec.accessibilityRules },
    {
      layer: 'Responsive',
      items: [
        `Mobile: ${spec.responsiveRules.mobile}`,
        `Tablet: ${spec.responsiveRules.tablet}`,
        `Desktop: ${spec.responsiveRules.desktop}`,
      ],
    },
    {
      layer: 'Engineering',
      items: spec.implementationNotes.length
        ? spec.implementationNotes
        : [`Implement ${definition.id} as a reusable, strictly typed component consuming --vp-* tokens.`],
    },
    {
      layer: 'Testing',
      items: spec.testingRules?.length
        ? spec.testingRules
        : [
            `Verify ${definition.name} renders cleanly across desktop, tablet, and mobile viewports.`,
            'Verify keyboard focus order, ARIA semantics, and interactive state transitions.',
          ],
    },
  ];
}

export function validateArchitectureProportionality(
  project: ProjectRecord,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const arch = project.architectureConfig;
  const regulated =
    arch.domainId === 'fintech' ||
    arch.domainId === 'banking' ||
    arch.domainId === 'healthcare';

  if (
    arch.backendPattern === 'microservices' &&
    (arch.domainId === 'editorial' || arch.trafficTier === 'low')
  ) {
    issues.push({
      id: 'arch-over-microservices',
      severity: 'warning',
      category: 'architecture',
      title: 'Architecture disproportionate to problem scope',
      description: `Microservices selected for ${arch.domainId} (${arch.trafficTier} traffic). Distributed service boundaries add operational overhead without clear benefit here.`,
      suggestion: 'Prefer Static/None for editorial sites or a Modular Monolith for early-stage products.',
      targetSection: 'architecture',
    });
  }

  if (
    arch.cachingLayer === 'redis-distributed' &&
    (arch.domainId === 'editorial' || arch.trafficTier === 'low')
  ) {
    issues.push({
      id: 'arch-over-redis',
      severity: 'info',
      category: 'architecture',
      title: 'Distributed cache unnecessary for low traffic',
      description: 'Redis distributed caching adds infrastructure cost on a low-traffic or static project.',
      suggestion: 'Use Browser/HTTP caching until measurable latency bottlenecks appear.',
      targetSection: 'architecture',
    });
  }

  if (arch.backendPattern !== 'none-static' && arch.apiStyle === 'none') {
    issues.push({
      id: 'arch-missing-api-style',
      severity: 'warning',
      category: 'architecture',
      title: 'Backend selected without API contract style',
      description: `Backend pattern is "${arch.backendPattern}", but API Style is set to "None".`,
      suggestion: 'Select REST, GraphQL, or RPC so API contracts and error schemas are specified.',
      targetSection: 'architecture',
    });
  }

  if (arch.authStrategy !== 'none' && arch.backendPattern === 'none-static') {
    issues.push({
      id: 'arch-auth-no-backend',
      severity: 'warning',
      category: 'architecture',
      title: 'Authentication requires a backend boundary',
      description: `Auth strategy "${arch.authStrategy}" cannot be enforced securely on a static-only site.`,
      suggestion: 'Choose BFF Routes, Serverless, or Modular Monolith for server-side session verification.',
      targetSection: 'architecture',
    });
  }

  if (regulated && arch.authStrategy === 'none') {
    issues.push({
      id: 'arch-regulated-no-auth',
      severity: 'error',
      category: 'architecture',
      title: `Security gap: ${arch.domainId} requires authentication`,
      description: `Regulated domain "${arch.domainId}" cannot run without strong authentication and authorization.`,
      suggestion: 'Enable Passkeys/MFA or Session Cookie auth paired with RBAC/ABAC.',
      targetSection: 'architecture',
    });
  }

  if (regulated && !arch.securityControls.auditLogging) {
    issues.push({
      id: 'arch-regulated-no-audit',
      severity: 'warning',
      category: 'architecture',
      title: `Audit logging recommended for ${arch.domainId}`,
      description: 'Sensitive mutations require an immutable audit trail for compliance and incident recovery.',
      suggestion: 'Enable Audit Logging in Architecture Studio Security Controls.',
      targetSection: 'architecture',
    });
  }

  if (
    regulated &&
    arch.authorizationModel !== 'rbac' &&
    arch.authorizationModel !== 'abac'
  ) {
    issues.push({
      id: 'arch-regulated-authz',
      severity: 'warning',
      category: 'architecture',
      title: `Granular authorization missing for ${arch.domainId}`,
      description: 'Multi-user regulated workflows require RBAC or ABAC permission boundaries.',
      suggestion: 'Switch Authorization Model to RBAC or ABAC.',
      targetSection: 'architecture',
    });
  }

  if (
    (regulated || arch.domainId === 'ecommerce') &&
    (!arch.securityControls.inputValidation || !arch.testingSuite.integration)
  ) {
    issues.push({
      id: 'arch-critical-quality',
      severity: 'info',
      category: 'architecture',
      title: 'Enable validation & integration tests for critical flows',
      description: `${arch.domainId} workflows handle sensitive or financial state and benefit strongly from strict schema validation and integration testing.`,
      suggestion: 'Enable Input Validation and Integration Tests in Architecture Studio.',
      targetSection: 'architecture',
    });
  }

  return issues;
}
