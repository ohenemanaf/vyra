import { describe, expect, it } from 'vitest';
import type { ProjectRecord } from '@/types/schema';
import { cloneIdentity, getPersonalityById } from '@/modules/design-identity/presets';
import { buildRadiusConfig, buildShadowConfig } from '@/modules/design-identity/tokens';
import { createEmptySelectedComponents, makeInstance } from '@/modules/storage/seedData';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import { resolveDesignContext } from '@/modules/context-resolver';
import { evaluateHciPrinciples } from '@/modules/hci-evaluator';
import { NAVIGATION_VARIANTS } from '@/modules/component-libraries/navigation/definitions';
import {
  ALL_VARIANTS,
  COMPONENT_CATEGORIES,
  getVariantsByCategory,
} from '@/modules/component-libraries/components/registry';
import {
  APPLICATION_DOMAIN_BLUEPRINTS,
  buildStarterEndpointsForDomain,
  buildStarterSchemaForDomain,
  DEFAULT_ARCHITECTURE_CONFIG,
  DEFAULT_EXPERIENCE_CONFIG,
  generateSqlDdlPreview,
  getSevenLayerSpec,
  normalizeProjectRecord,
  PRODUCTION_HARDENING_CHECKS,
  resolveComplianceConfig,
  SIGNATURE_ANIMATIONS,
  validateArchitectureProportionality,
  validateComplianceAndHardening,
} from '@/modules/architecture-engine';
import { computeLineDiff } from '@/modules/prompt-compiler/diff';
import {
  evaluateReadinessChecklist,
  READINESS_CATEGORIES,
} from '@/modules/prompt-compiler/readinessChecklist';
import {
  compileAssistantAdapter,
  generateTaskList,
} from '@/modules/prompt-compiler/assistants';
import { buildThreeStagePlaybook } from '@/modules/prompt-compiler/playbook';
import type { PromptOutputFormat } from '@/types/schema';
import {
  buildProjectPreviewFromComposition,
  VISUAL_COMPOSITIONS,
} from '@/modules/explore/compositions';

function makeBaseProject(overrides?: Partial<ProjectRecord>): ProjectRecord {
  const now = Date.now();
  const selected = createEmptySelectedComponents();
  const push = (id: string, props?: Record<string, unknown>) => {
    const inst = makeInstance(id, props);
    if (inst && inst.category !== 'navigation') selected[inst.category].push(inst);
  };

  push('btn-solid-primary', { label: 'Launch Studio', size: 'lg' });
  push('hero-centered-showcase');
  push('card-feature-metric');
  push('form-clean-stacked');
  push('badge-status-dot');
  push('icon-minimal-stroke');
  push('footer-multi-column');
  push('notif-toast-stack');

  return {
    id: 'test_proj_1',
    name: 'Atlas Workspace',
    description: 'Local-first collaborative specification studio.',
    metadata: {
      targetStack: 'React 19, TypeScript, Tailwind CSS',
      domain: 'Developer Productivity',
      audience: 'Design engineers',
      goals: 'Deliver consistent UI tokens',
      notes: '',
    },
    designIdentity: cloneIdentity(getPersonalityById('precision-minimal').identity),
    selectedNavigation: makeInstance('nav-minimal-top', {
      brandName: 'Atlas',
      heightPx: 64,
      ctaLabel: 'Open Atlas',
    }),
    selectedComponents: selected,
    experienceConfig: {
      ...DEFAULT_EXPERIENCE_CONFIG,
      enabledHeuristics: [...DEFAULT_EXPERIENCE_CONFIG.enabledHeuristics],
      motionConfig: {
        ...DEFAULT_EXPERIENCE_CONFIG.motionConfig,
        enabledPatterns: [...DEFAULT_EXPERIENCE_CONFIG.motionConfig.enabledPatterns],
        signatureAnimations: [...(DEFAULT_EXPERIENCE_CONFIG.motionConfig.signatureAnimations ?? [])],
      },
    },
    architectureConfig: {
      ...DEFAULT_ARCHITECTURE_CONFIG,
      securityControls: { ...DEFAULT_ARCHITECTURE_CONFIG.securityControls },
      performanceTargets: { ...DEFAULT_ARCHITECTURE_CONFIG.performanceTargets },
      testingSuite: { ...DEFAULT_ARCHITECTURE_CONFIG.testingSuite },
      schemaEntities: buildStarterSchemaForDomain('saas'),
      apiEndpoints: buildStarterEndpointsForDomain('saas'),
    },
    customPromptOverride: null,
    promptEditedAt: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('Visual Prompt Studio Libraries', () => {
  it('defines at least 16 distinct navigation variants with structured prompt specs', () => {
    expect(NAVIGATION_VARIANTS.length).toBeGreaterThanOrEqual(16);
    const ids = new Set(NAVIGATION_VARIANTS.map((v) => v.id));
    expect(ids.size).toBe(NAVIGATION_VARIANTS.length);

    for (const v of NAVIGATION_VARIANTS) {
      expect(v.name.length).toBeGreaterThan(2);
      expect(v.description.length).toBeGreaterThan(10);
      expect(v.propsSchema.length).toBeGreaterThan(0);
      expect(v.promptSpec.summary.length).toBeGreaterThan(10);
      expect(v.promptSpec.layoutRules.length).toBeGreaterThan(0);
    }
  });

  it('provides multiple variants for every required component category (16 categories, 102 unique variants)', () => {
    expect(COMPONENT_CATEGORIES).toHaveLength(16);
    for (const cat of COMPONENT_CATEGORIES) {
      const variants = getVariantsByCategory(cat.id);
      expect(variants.length).toBeGreaterThanOrEqual(3);
    }
    const allIds = new Set(ALL_VARIANTS.map((v) => v.id));
    expect(allIds.size).toBe(ALL_VARIANTS.length);
    expect(ALL_VARIANTS.length).toBeGreaterThanOrEqual(102);

    for (const id of [
      'app-analytics-charts',
      'app-fintech-ledger',
      'app-ecommerce-checkout',
      'form-multi-step-wizard',
      'auth-account-deletion',
      'chart-animated-area',
      'chart-grouped-bar',
      'chart-donut-gauge',
      'chart-activity-heatmap',
      'chart-sparkline-wall',
    ]) {
      const found = ALL_VARIANTS.find((v) => v.id === id);
      expect(found).toBeDefined();
      expect(getSevenLayerSpec(found!)).toHaveLength(7);
    }
  });
});

describe('Prompt Compilation Engine', () => {
  it('generates all 13 required specification sections in exact order', () => {
    const project = makeBaseProject();
    const compiled = compileDevelopmentPrompt(project);

    expect(compiled.sections).toHaveLength(13);
    expect(compiled.sections.map((s) => s.title)).toEqual([
      'Project Context',
      'Design Direction',
      'Design Tokens',
      'Navigation',
      'Page Structure',
      'Hero Sections',
      'Components',
      'Typography',
      'Interactions',
      'Responsive Requirements',
      'Accessibility',
      'Implementation Guidance',
      'Design Consistency Rules',
    ]);
    expect(compiled.fullMarkdown.length).toBeGreaterThan(1500);
    expect(compiled.fullPlainText.length).toBeGreaterThan(1200);
    expect(compiled.wordCount).toBeGreaterThan(300);
    expect(compiled.estimatedTokens).toBeGreaterThan(200);
  });

  it('propagates customized component properties into the compiled prompt', () => {
    const project = makeBaseProject();
    const compiled = compileDevelopmentPrompt(project);
    const navSection = compiled.sections.find((s) => s.id === 'navigation')!;
    const compSection = compiled.sections.find((s) => s.id === 'components')!;

    expect(navSection.markdown).toContain('64px');
    expect(navSection.markdown).toContain('Open Atlas');
    expect(compSection.markdown).toContain('`lg`');
  });

  it('detects WCAG contrast errors when text and background clash', () => {
    const project = makeBaseProject();
    project.designIdentity.palette.background = '#FFFFFF';
    project.designIdentity.palette.textPrimary = '#E5E5EA';

    const compiled = compileDevelopmentPrompt(project);
    const contrastIssue = compiled.validationIssues.find(
      (i) => i.id === 'a11y-primary-contrast',
    );
    expect(contrastIssue).toBeDefined();
    expect(contrastIssue?.severity).toBe('error');
  });

  it('detects contradictory shadow/surface and radius/pill-nav configurations', () => {
    const project = makeBaseProject();
    project.designIdentity.shadow = buildShadowConfig('flat', 'light');
    project.designIdentity.layout.surfaceStrategy = 'elevated-cards';
    project.designIdentity.radius = buildRadiusConfig('none');
    project.selectedNavigation = makeInstance('nav-floating-pill');

    const compiled = compileDevelopmentPrompt(project);
    expect(
      compiled.validationIssues.some((i) => i.id === 'contra-shadow-elevation'),
    ).toBe(true);
    expect(
      compiled.validationIssues.some((i) => i.id === 'contra-radius-pill-nav'),
    ).toBe(true);
  });

  it('detects missing core implementation details and unsatisfied dependencies', () => {
    const emptySelected = createEmptySelectedComponents();
    const form = makeInstance('form-clean-stacked');
    if (form && form.category === 'forms') emptySelected.forms.push(form);

    const project = makeBaseProject({
      description: '',
      selectedNavigation: null,
      selectedComponents: emptySelected,
    });

    const compiled = compileDevelopmentPrompt(project);
    expect(compiled.validationIssues.some((i) => i.id === 'missing-nav')).toBe(true);
    expect(compiled.validationIssues.some((i) => i.id === 'missing-hero')).toBe(true);
    expect(compiled.validationIssues.some((i) => i.id === 'missing-footer')).toBe(true);
    expect(compiled.validationIssues.some((i) => i.id === 'missing-buttons')).toBe(true);

    const notifDep = compiled.dependencies.find(
      (d) => d.sourceVariantId === 'form-clean-stacked' && d.targetCategory === 'notifications',
    );
    expect(notifDep?.status).toBe('missing');

    // Add notifications and confirm dependency resolves
    const toast = makeInstance('notif-toast-stack');
    if (toast && toast.category === 'notifications') {
      project.selectedComponents.notifications.push(toast);
    }
    const recompiled = compileDevelopmentPrompt(project);
    const resolvedNotifDep = recompiled.dependencies.find(
      (d) => d.sourceVariantId === 'form-clean-stacked' && d.targetCategory === 'notifications',
    );
    expect(resolvedNotifDep?.status).toBe('satisfied');
  });
});

describe('Explore Visual Compositions', () => {
  it('validates all 7 curated compositions (including Clearspace Calm) compile cleanly with zero primary contrast errors', () => {
    expect(VISUAL_COMPOSITIONS).toHaveLength(7);
    expect(getPersonalityById('clearspace-calm').name).toBe('Clearspace Calm');

    for (const comp of VISUAL_COMPOSITIONS) {
      const previewProject = buildProjectPreviewFromComposition(comp);
      expect(previewProject.selectedNavigation).not.toBeNull();
      expect(previewProject.selectedComponents.heroes.length).toBeGreaterThanOrEqual(1);
      expect(previewProject.selectedComponents.buttons.length).toBeGreaterThanOrEqual(1);
      expect(previewProject.selectedComponents.footers.length).toBeGreaterThanOrEqual(1);

      const compiled = compileDevelopmentPrompt(previewProject);
      expect(compiled.sections).toHaveLength(13);
      expect(
        compiled.validationIssues.some((i) => i.id === 'a11y-primary-contrast'),
      ).toBe(false);
    }
  });
});

describe('HCI Evaluation Engine', () => {
  it('evaluates all 9 canonical HCI principles and injects directives into compiled prompts', () => {
    const project = makeBaseProject();
    const compiled = compileDevelopmentPrompt(project);

    expect(compiled.hciReport.criteria).toHaveLength(9);
    expect(compiled.hciReport.criteria.some((c) => c.id === 'tesler')).toBe(true);
    expect(compiled.hciReport.criteria.some((c) => c.id === 'peak-end')).toBe(true);
    expect(compiled.hciReport.overallScore).toBeGreaterThanOrEqual(80);
    expect(compiled.fullMarkdown).toContain("Fitts's Law");
    expect(compiled.fullMarkdown).toContain("Hick's Law");
    expect(compiled.fullMarkdown).toContain('Gestalt Proximity');
    expect(compiled.fullMarkdown).toContain("Norman's Feedback");
    expect(compiled.fullMarkdown).toContain("Tesler's Law");
    expect(compiled.fullMarkdown).toContain('Peak-End Rule');
  });

  it('compiles Motion Lab tokens, Apple material treatments, and User Journey steps into master and testing prompts', () => {
    const project = makeBaseProject();
    const compiled = compileDevelopmentPrompt(project, 'master');
    expect(compiled.fullMarkdown).toContain('apple-fluid');
    expect(compiled.fullMarkdown).toContain('subtle-translucent');
    expect(compiled.fullMarkdown).toContain('User Journey Flow');

    const testPrompt = compileDevelopmentPrompt(project, 'testing');
    expect(testPrompt.fullMarkdown).toContain('E2E Journey Scenarios');
  });

  it("flags Hick's Law nav overload and Gestalt cramped spacing", () => {
    const project = makeBaseProject();
    if (project.selectedNavigation) {
      project.selectedNavigation.props.linkCount = 6;
    }
    project.designIdentity.spacing.sectionGapPx = 32;
    project.designIdentity.spacing.gutterPx = 28;

    const report = evaluateHciPrinciples(resolveDesignContext(project));
    const hick = report.criteria.find((c) => c.id === 'hick');
    const gestalt = report.criteria.find((c) => c.id === 'gestalt');

    expect(hick?.status).toBe('caution');
    expect(gestalt?.status).toBe('caution');
  });

  it("flags missing Norman notification feedback when forms are present", () => {
    const project = makeBaseProject();
    project.selectedComponents.notifications = [];

    const report = evaluateHciPrinciples(resolveDesignContext(project));
    const norman = report.criteria.find((c) => c.id === 'norman');
    expect(norman?.status).toBe('caution');
    expect(norman?.quickFixVariantId).toBe('notif-toast-stack');
  });
});

describe('Architecture, Domain Blueprints & Multi-Format Compiler', () => {
  it('flags microservices on editorial / low-traffic projects as disproportionate', () => {
    const project = makeBaseProject();
    project.architectureConfig.domainId = 'editorial';
    project.architectureConfig.trafficTier = 'low';
    project.architectureConfig.backendPattern = 'microservices';

    const issues = validateArchitectureProportionality(project);
    expect(issues.some((i) => i.id === 'arch-over-microservices')).toBe(true);
  });

  it('flags regulated fintech security gaps when auth or audit logs are disabled', () => {
    const project = makeBaseProject();
    project.architectureConfig.domainId = 'fintech';
    project.architectureConfig.authStrategy = 'none';
    project.architectureConfig.securityControls.auditLogging = false;

    const issues = validateArchitectureProportionality(project);
    expect(issues.some((i) => i.id === 'arch-regulated-no-auth')).toBe(true);
    expect(issues.some((i) => i.id === 'arch-regulated-no-audit')).toBe(true);
  });

  it('ensures all 17 domain blueprints have clean proportionality and valid starter models', () => {
    expect(APPLICATION_DOMAIN_BLUEPRINTS).toHaveLength(17);
    for (const bp of APPLICATION_DOMAIN_BLUEPRINTS) {
      const project = makeBaseProject({
        architectureConfig: bp.recommendedArchitecture,
        experienceConfig: bp.recommendedExperience,
      });
      const issues = validateArchitectureProportionality(project);
      expect(issues.filter((i) => i.severity === 'error')).toHaveLength(0);
      if (bp.id !== 'editorial') {
        expect(bp.recommendedArchitecture.schemaEntities.length).toBeGreaterThan(0);
        expect(bp.recommendedArchitecture.apiEndpoints.length).toBeGreaterThan(0);
      }
    }
  });

  it('flags regulated banking security gaps when auth or audit logs are disabled', () => {
    const project = makeBaseProject();
    project.architectureConfig.domainId = 'banking';
    project.architectureConfig.authStrategy = 'none';
    project.architectureConfig.securityControls.auditLogging = false;

    const issues = validateArchitectureProportionality(project);
    expect(issues.some((i) => i.id === 'arch-regulated-no-auth')).toBe(true);
    expect(issues.some((i) => i.id === 'arch-regulated-no-audit')).toBe(true);
  });

  it('compiles all 15 focused prompt output formats cleanly', () => {
    const project = makeBaseProject();
    const formats: PromptOutputFormat[] = [
      'master',
      'frontend',
      'backend',
      'database',
      'ui-component',
      'design-system',
      'architecture',
      'api',
      'testing',
      'debugging',
      'refactoring',
      'deployment',
      'documentation',
      'feature',
      'code-review',
    ];
    for (const fmt of formats) {
      const compiled = compileDevelopmentPrompt(project, fmt);
      expect(compiled.format).toBe(fmt);
      expect(compiled.sections.length).toBeGreaterThanOrEqual(1);
      expect(compiled.fullMarkdown.length).toBeGreaterThan(200);
    }
  });

  it('propagates custom schema entities, API contracts, and Project Context Builder fields', () => {
    const project = makeBaseProject();
    project.metadata.problemStatement = 'Prevent design drift in AI-generated code.';
    project.metadata.userRoles = ['Admin', 'Designer'];
    project.metadata.businessRules = ['Dual approval required for payouts'];
    project.metadata.nonFunctionalRequirements = ['99.95% availability'];
    project.architectureConfig.schemaEntities.push({
      id: 'ent_custom_inv',
      name: 'Invoice',
      description: 'Customer invoice',
      fields: [
        { id: 'f1', name: 'id', type: 'uuid', required: true, unique: true },
        { id: 'f2', name: 'amount', type: 'decimal', required: true },
      ],
    });
    project.architectureConfig.apiEndpoints.push({
      id: 'ep_custom_inv',
      method: 'POST',
      path: '/api/v1/invoices',
      summary: 'Create invoice',
      authScope: 'role-restricted',
      requestSummary: '{ amount }',
      responseSummary: '201 Created',
      idempotent: true,
    });

    const master = compileDevelopmentPrompt(project, 'master');
    expect(master.fullMarkdown).toContain('Prevent design drift in AI-generated code.');
    expect(master.fullMarkdown).toContain('Dual approval required for payouts');
    expect(master.fullMarkdown).toContain('99.95% availability');

    const dbPrompt = compileDevelopmentPrompt(project, 'database');
    expect(dbPrompt.fullMarkdown).toContain('CREATE TABLE invoices');
    expect(generateSqlDdlPreview(project.architectureConfig.schemaEntities)).toContain('amount NUMERIC(14, 2)');

    const apiPrompt = compileDevelopmentPrompt(project, 'api');
    expect(apiPrompt.fullMarkdown).toContain('/api/v1/invoices');
    expect(apiPrompt.fullMarkdown).toContain('idempotent');
  });

  it('computes accurate line diffs between prompt snapshots', () => {
    const diff = computeLineDiff('alpha\nbeta\ngamma', 'alpha\nbeta-2\ngamma\ndelta');
    expect(diff.unchangedCount).toBe(2);
    expect(diff.removedCount).toBe(1);
    expect(diff.addedCount).toBe(2);
  });

  it('builds all 7 knowledge layers for every component variant', () => {
    for (const variant of ALL_VARIANTS) {
      const layers = getSevenLayerSpec(variant);
      expect(layers.map((l) => l.layer)).toEqual([
        'Visual',
        'HCI',
        'Interaction',
        'Accessibility',
        'Responsive',
        'Engineering',
        'Testing',
      ]);
      for (const l of layers) {
        expect(l.items.length).toBeGreaterThan(0);
      }
    }
  });

  it('safely normalizes legacy projects missing experienceConfig, architectureConfig, or Wave A categories', () => {
    const legacy = makeBaseProject() as Partial<ProjectRecord>;
    delete legacy.experienceConfig;
    delete legacy.architectureConfig;
    const legacySel = { ...(legacy.selectedComponents as Record<string, unknown>) };
    delete legacySel.sections;
    delete legacySel.auth;
    delete legacySel.apps;
    delete legacySel.content;
    delete legacySel.states;
    legacy.selectedComponents = legacySel as ProjectRecord['selectedComponents'];

    const normalized = normalizeProjectRecord(legacy as ProjectRecord);
    expect(normalized.experienceConfig.wcagTarget).toBe('AA');
    expect(normalized.experienceConfig.motionConfig.preset).toBe('apple-fluid');
    expect(normalized.experienceConfig.materialTreatment.surfaceMaterial).toBe('subtle-translucent');
    expect(normalized.experienceConfig.journeySteps.length).toBeGreaterThan(0);
    expect(normalized.architectureConfig.domainId).toBe('saas');
    expect(normalized.selectedComponents.sections).toEqual([]);
    expect(normalized.selectedComponents.auth).toEqual([]);
    expect(normalized.selectedComponents.apps).toEqual([]);
    expect(normalized.selectedComponents.content).toEqual([]);
    expect(normalized.selectedComponents.states).toEqual([]);
  });

  it('compiles Wave A landing sections, auth, app interfaces, content, and resilience states coherently', () => {
    const project = makeBaseProject();
    for (const id of [
      'sec-pricing-comparison',
      'auth-sign-in',
      'app-kanban-board',
      'cnt-tabs-panel',
      'state-empty-canvas',
    ]) {
      const inst = makeInstance(id);
      expect(inst).not.toBeNull();
      if (inst && inst.category !== 'navigation') {
        project.selectedComponents[inst.category].push(inst);
      }
    }

    const compiled = compileDevelopmentPrompt(project, 'master');
    expect(compiled.fullMarkdown).toContain('Pricing Tiers & Billing Toggle');
    expect(compiled.fullMarkdown).toContain('Clean Sign-In Card');
    expect(compiled.fullMarkdown).toContain('Kanban Task Board');
    expect(compiled.fullMarkdown).toContain('Interactive Tabs & Content Panel');
    expect(compiled.fullMarkdown).toContain('Actionable Empty State');
    expect(compiled.fullPlainText).toContain('PRICING TIERS & BILLING TOGGLE');
  });
});

describe('40-Point Readiness Checklist', () => {
  it('evaluates exactly 40 items across all 5 categories with accurate completion math', () => {
    const project = makeBaseProject();
    const res = evaluateReadinessChecklist(project);

    expect(res.total).toBe(40);
    expect(res.items).toHaveLength(40);
    expect(res.completedCount).toBe(res.items.filter((i) => i.completed).length);
    expect(res.percent).toBe(Math.round((res.completedCount / 40) * 100));

    for (const cat of READINESS_CATEGORIES) {
      expect(res.items.some((i) => i.category === cat)).toBe(true);
    }

    const testimonials = res.items.find((i) => i.id === 'web-testimonials');
    const auth = res.items.find((i) => i.id === 'app-auth');
    const states = res.items.find((i) => i.id === 'exp-states');
    expect(testimonials?.completed).toBe(false);
    expect(auth?.completed).toBe(false);
    expect(states?.completed).toBe(false);
  });

  it('flips testimonials, auth, and resilience states to completed when added', () => {
    const project = makeBaseProject();
    for (const id of ['sec-testimonials', 'auth-sign-in', 'state-empty-canvas']) {
      const inst = makeInstance(id);
      expect(inst).not.toBeNull();
      if (inst && inst.category !== 'navigation') {
        project.selectedComponents[inst.category].push(inst);
      }
    }

    const res = evaluateReadinessChecklist(project);
    expect(res.items.find((i) => i.id === 'web-testimonials')?.completed).toBe(true);
    expect(res.items.find((i) => i.id === 'app-auth')?.completed).toBe(true);
    expect(res.items.find((i) => i.id === 'exp-states')?.completed).toBe(true);
  });

  it('applies persisted checklistOverrides to effective counts while keeping raw auto counts intact', () => {
    const project = makeBaseProject();
    const baseline = evaluateReadinessChecklist(project);
    expect(baseline.effectiveCompletedCount).toBe(baseline.completedCount);

    project.checklistOverrides = {
      'web-testimonials': true,
      'app-auth': true,
      'found-palette': false,
    };

    const overridden = evaluateReadinessChecklist(project);
    expect(overridden.completedCount).toBe(baseline.completedCount);
    expect(overridden.percent).toBe(baseline.percent);
    expect(overridden.effectiveCompletedCount).toBe(baseline.completedCount + 1);
    expect(overridden.effectivePercent).toBe(
      Math.round(((baseline.completedCount + 1) / 40) * 100),
    );

    const normalized = normalizeProjectRecord(project);
    expect(normalized.checklistOverrides).toEqual(project.checklistOverrides);
  });
});

describe('AI Assistant Bundles & Phased Task Planner', () => {
  it('generates project-specific phased tasks with dependencies and acceptance criteria', () => {
    const project = makeBaseProject();
    const tasks = generateTaskList(project);

    expect(tasks.length).toBeGreaterThanOrEqual(8);
    expect(tasks[0].id).toBe('T-01');
    expect(tasks.some((t) => t.phase.includes('Phase 1'))).toBe(true);
    expect(tasks.some((t) => t.phase.includes('Phase 3'))).toBe(true);
    expect(tasks.some((t) => t.phase.includes('Phase 5'))).toBe(true);
    expect(tasks.some((t) => t.dependsOn.length > 0)).toBe(true);
    expect(tasks.every((t) => t.acceptanceCriteria.length > 0)).toBe(true);
  });

  it('compiles CLAUDE.md, .cursorrules, and IMPLEMENTATION_TASKS.md bundles accurately', () => {
    const project = makeBaseProject();

    const claude = compileAssistantAdapter(project, 'claude-md');
    expect(claude.filename).toBe('CLAUDE.md');
    expect(claude.content).toContain(project.name);
    expect(claude.content).toContain('--vp-accent:');
    expect(claude.content).toContain('WCAG 2.2');

    const cursor = compileAssistantAdapter(project, 'cursorrules');
    expect(cursor.filename).toBe('.cursorrules');
    expect(cursor.content).toContain(project.name);
    expect(cursor.content).toContain('--vp-');
    expect(cursor.content).toContain('Forbidden Patterns');

    const tasks = compileAssistantAdapter(project, 'tasks');
    expect(tasks.filename).toBe('IMPLEMENTATION_TASKS.md');
    expect(tasks.content).toContain('T-01');
    expect(tasks.content).toContain('Acceptance criteria:');
  });
});

describe('V2 Wave 1 — Legal Shield, GDPR Hard-Delete & 18-Point Production Gate', () => {
  it('defines all 18 production hardening checks and normalizes legacy projects safely', () => {
    expect(PRODUCTION_HARDENING_CHECKS).toHaveLength(18);
    const project = makeBaseProject();
    delete project.complianceConfig;

    const normalized = normalizeProjectRecord(project);
    expect(normalized.complianceConfig?.adaStrictCompliance).toBe(true);
    expect(normalized.complianceConfig?.gdprCcpaHardDelete).toBe(true);
    expect(Object.keys(normalized.complianceConfig?.productionHardening ?? {})).toHaveLength(18);
  });

  it('flags disabled GDPR hard-delete, ADA gaps, and undisclosed subprocessors', () => {
    const project = makeBaseProject();
    project.complianceConfig = {
      ...resolveComplianceConfig(project),
      adaStrictCompliance: false,
      gdprCcpaHardDelete: false,
      subprocessors: [
        {
          id: 'sub_stripe',
          name: 'Stripe',
          purpose: 'Payments',
          dataCategories: ['Email', 'Card token'],
          disclosedInPolicy: false,
        },
      ],
    };

    const issues = validateComplianceAndHardening(project);
    expect(issues.some((i) => i.id === 'comp-ada-gap')).toBe(true);
    expect(issues.some((i) => i.id === 'comp-gdpr-hard-delete')).toBe(true);
    expect(issues.some((i) => i.id === 'comp-subprocessor-undisclosed')).toBe(true);
  });

  it('compiles the production-hardening format with entity cascade rules and all 18 checks', () => {
    const project = makeBaseProject();
    const compiled = compileDevelopmentPrompt(project, 'production-hardening');

    expect(compiled.format).toBe('production-hardening');
    expect(compiled.sections).toHaveLength(4);
    expect(compiled.fullMarkdown).toContain('GDPR / CCPA Hard Delete');
    expect(compiled.fullMarkdown).toContain('18-Point Production Security Hardening Gate');
    expect(compiled.fullMarkdown).toContain('Remove unused packages');
    expect(compiled.fullMarkdown).toContain('Secure database access');
  });
});

describe('V2 Wave 2 — 10 Named Signature Animations & Animated SVG Charts', () => {
  it('defines all 10 named animations and injects enabled directives into the compiled prompt', () => {
    expect(SIGNATURE_ANIMATIONS).toHaveLength(10);
    const project = makeBaseProject();
    project.experienceConfig.motionConfig.signatureAnimations = [
      'magnetic-button',
      'cursor-spotlight',
      'tilt-card',
    ];

    const compiled = compileDevelopmentPrompt(project, 'master');
    expect(compiled.fullMarkdown).toContain('Magnetic Button');
    expect(compiled.fullMarkdown).toContain('Cursor Spotlight');
    expect(compiled.fullMarkdown).toContain('3D Tilt Card');
  });

  it('safely backfills charts array and signatureAnimations on legacy projects', () => {
    const legacy = makeBaseProject() as Partial<ProjectRecord>;
    const legacySel = { ...(legacy.selectedComponents as Record<string, unknown>) };
    delete legacySel.charts;
    legacy.selectedComponents = legacySel as ProjectRecord['selectedComponents'];
    if (legacy.experienceConfig?.motionConfig) {
      legacy.experienceConfig = {
        ...legacy.experienceConfig,
        motionConfig: { ...legacy.experienceConfig.motionConfig },
      };
      delete legacy.experienceConfig.motionConfig.signatureAnimations;
    }

    const normalized = normalizeProjectRecord(legacy as ProjectRecord);
    expect(normalized.selectedComponents.charts).toEqual([]);
    expect(normalized.experienceConfig.motionConfig.signatureAnimations?.length).toBeGreaterThanOrEqual(5);
  });
});

describe('V2 Wave 3 — Taste Brief & 3-Stage Sequential AI Playbook', () => {
  it('builds 3 sequential playbook stages with originality rules, DDL, and hardening', () => {
    const project = makeBaseProject();
    project.tasteBrief = {
      moodKeywords: ['Editorial', 'Crisp'],
      originalityRule: 'Take inspiration, do not copy — keep our own brand voice.',
      antiPatterns: ['Neon clutter'],
      references: [
        {
          id: 'ref_1',
          title: 'Linear Workspace',
          sourceHint: 'linear.app',
          borrowNotes: 'Keyboard speed and calm spacing',
          avoidNotes: 'Dark-only chrome',
        },
      ],
    };

    const stages = buildThreeStagePlaybook(project);
    expect(stages.map((s) => s.filename)).toEqual([
      '01-setup.md',
      '02-taste.md',
      '03-build.md',
    ]);
    expect(stages[0].markdown).toContain('--vp-accent:');
    expect(stages[1].markdown).toContain('Take inspiration, do not copy');
    expect(stages[1].markdown).toContain('Linear Workspace');
    expect(stages[2].markdown).toContain('GDPR / CCPA Hard Delete');
    expect(stages[2].markdown).toContain('18-Point Production Launch Hardening');

    const master = compileDevelopmentPrompt(project, 'master');
    expect(master.fullMarkdown).toContain('Linear Workspace');
    expect(master.fullMarkdown).toContain('Take inspiration, do not copy');
  });

  it('backfills tasteBrief on legacy projects safely', () => {
    const legacy = makeBaseProject();
    delete legacy.tasteBrief;

    const normalized = normalizeProjectRecord(legacy);
    expect(normalized.tasteBrief?.originalityRule).toContain('Take inspiration, do not copy');
    expect(normalized.tasteBrief?.moodKeywords.length).toBeGreaterThanOrEqual(3);
  });
});
