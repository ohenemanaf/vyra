import type {
  NonNavCategory,
  ProjectRecord,
  StudioSection,
} from '@/types/schema';
import {
  normalizeProjectRecord,
  validateArchitectureProportionality,
} from '@/modules/architecture-engine';
import { resolveDesignContext } from '@/modules/context-resolver';
import { evaluateHciPrinciples } from '@/modules/hci-evaluator';

export type ReadinessCategory =
  | 'Design Foundations'
  | 'Website Components'
  | 'Application Components'
  | 'Experience & Quality'
  | 'Engineering Knowledge';

export interface ReadinessCheckItem {
  id: string;
  category: ReadinessCategory;
  label: string;
  completed: boolean;
  detail: string;
  targetSection: StudioSection;
  targetCategory?: NonNavCategory;
}

export interface ReadinessChecklistResult {
  total: number;
  completedCount: number;
  percent: number;
  effectiveCompletedCount: number;
  effectivePercent: number;
  items: ReadinessCheckItem[];
}

export const READINESS_CATEGORIES: ReadinessCategory[] = [
  'Design Foundations',
  'Website Components',
  'Application Components',
  'Experience & Quality',
  'Engineering Knowledge',
];

export function evaluateReadinessChecklist(
  rawProject: ProjectRecord,
): ReadinessChecklistResult {
  const project = normalizeProjectRecord(rawProject);
  const context = resolveDesignContext(project);
  const hciReport = evaluateHciPrinciples(context);
  const archIssues = validateArchitectureProportionality(project);
  const { designIdentity, selectedNavigation, selectedComponents, experienceConfig, architectureConfig, metadata } =
    project;

  const hasVariant = (category: NonNavCategory, ids: string[]) =>
    selectedComponents[category].some((inst) => inst.enabled && ids.includes(inst.variantId));

  const countEnabled = (category: NonNavCategory) =>
    selectedComponents[category].filter((inst) => inst.enabled).length;

  const navId = selectedNavigation?.enabled ? selectedNavigation.variantId : null;
  const hasSidebar =
    navId === 'nav-sidebar-collapsible' ||
    navId === 'nav-icon-rail' ||
    navId === 'nav-drawer-hybrid';
  const hasShell =
    hasSidebar ||
    navId === 'nav-command-bar' ||
    navId === 'nav-workspace-switcher';

  const contrastOk =
    experienceConfig.wcagTarget === 'AAA'
      ? context.contrast.primaryTextRatio >= 7 && context.contrast.accentButtonRatio >= 4.5
      : context.contrast.primaryTextRatio >= 4.5 && context.contrast.accentButtonRatio >= 3;

  const securityReady =
    architectureConfig.securityControls.owaspBaseline &&
    architectureConfig.securityControls.inputValidation;

  const anyTestingEnabled = Object.values(architectureConfig.testingSuite).some(Boolean);
  const archErrors = archIssues.filter((i) => i.severity === 'error').length;

  const items: ReadinessCheckItem[] = [
    // 1. Design Foundations (6)
    {
      id: 'found-palette',
      category: 'Design Foundations',
      label: 'Colour palettes & semantic tokens',
      completed: Boolean(
        designIdentity.palette.background &&
          designIdentity.palette.surface &&
          designIdentity.palette.accent &&
          designIdentity.palette.textPrimary,
      ),
      detail: `${designIdentity.personalityName} · Accent ${designIdentity.palette.accent}`,
      targetSection: 'identity',
    },
    {
      id: 'found-typography',
      category: 'Design Foundations',
      label: 'Typography systems & modular scale',
      completed: Boolean(
        designIdentity.typography.headingFont &&
          designIdentity.typography.bodyFont &&
          designIdentity.typography.scaleRatio >= 1.05,
      ),
      detail: `${context.headingFontLabel} / ${context.bodyFontLabel} (${designIdentity.typography.scaleRatio.toFixed(2)} ratio)`,
      targetSection: 'identity',
    },
    {
      id: 'found-spacing',
      category: 'Design Foundations',
      label: 'Spacing systems & rhythm scale',
      completed: designIdentity.spacing.baseUnitPx >= 2 && designIdentity.spacing.sectionGapPx > 0,
      detail: `${designIdentity.spacing.baseUnitPx}px base · ${designIdentity.spacing.density} density`,
      targetSection: 'identity',
    },
    {
      id: 'found-radius',
      category: 'Design Foundations',
      label: 'Border & radius systems',
      completed: Boolean(designIdentity.radius.preset && designIdentity.radius.card >= 0),
      detail: `${designIdentity.radius.preset} preset (card ${designIdentity.radius.card}px)`,
      targetSection: 'identity',
    },
    {
      id: 'found-shadow',
      category: 'Design Foundations',
      label: 'Shadow & elevation systems',
      completed: Boolean(designIdentity.shadow.style),
      detail: `${designIdentity.shadow.style} elevation`,
      targetSection: 'identity',
    },
    {
      id: 'found-layout',
      category: 'Design Foundations',
      label: 'Layout & grid systems',
      completed:
        designIdentity.spacing.containerMaxWidthPx > 0 &&
        (designIdentity.spacing.gridColumns === 12 || designIdentity.spacing.gridColumns === 16),
      detail: `${designIdentity.layout.pageWidth} · ${designIdentity.spacing.gridColumns}-col grid`,
      targetSection: 'identity',
    },

    // 2. Website Components (8)
    {
      id: 'web-navigation',
      category: 'Website Components',
      label: 'Navigation variants',
      completed: Boolean(selectedNavigation?.enabled),
      detail: selectedNavigation ? context.navigation?.definition.name ?? selectedNavigation.variantId : 'No navigation selected',
      targetSection: 'navigation',
    },
    {
      id: 'web-heroes',
      category: 'Website Components',
      label: 'Hero sections',
      completed: countEnabled('heroes') > 0,
      detail: `${countEnabled('heroes')} hero variant(s) active`,
      targetSection: 'components',
      targetCategory: 'heroes',
    },
    {
      id: 'web-buttons',
      category: 'Website Components',
      label: 'Buttons & action hierarchy',
      completed: countEnabled('buttons') > 0,
      detail: `${countEnabled('buttons')} button variant(s) active`,
      targetSection: 'components',
      targetCategory: 'buttons',
    },
    {
      id: 'web-cards',
      category: 'Website Components',
      label: 'Cards & surface containers',
      completed: countEnabled('cards') > 0,
      detail: `${countEnabled('cards')} card variant(s) active`,
      targetSection: 'components',
      targetCategory: 'cards',
    },
    {
      id: 'web-forms',
      category: 'Website Components',
      label: 'Forms & input controls',
      completed: countEnabled('forms') > 0,
      detail: `${countEnabled('forms')} form pattern(s) active`,
      targetSection: 'components',
      targetCategory: 'forms',
    },
    {
      id: 'web-footers',
      category: 'Website Components',
      label: 'Footers & closing chrome',
      completed: countEnabled('footers') > 0,
      detail: `${countEnabled('footers')} footer variant(s) active`,
      targetSection: 'components',
      targetCategory: 'footers',
    },
    {
      id: 'web-testimonials',
      category: 'Website Components',
      label: 'Testimonials & social proof',
      completed: hasVariant('sections', ['sec-testimonials']),
      detail: hasVariant('sections', ['sec-testimonials'])
        ? 'Testimonials section included'
        : 'Add Testimonials section (sec-testimonials)',
      targetSection: 'components',
      targetCategory: 'sections',
    },
    {
      id: 'web-pricing',
      category: 'Website Components',
      label: 'Pricing sections & tiers',
      completed:
        hasVariant('sections', ['sec-pricing-comparison']) ||
        hasVariant('cards', ['card-pricing-tier']),
      detail:
        hasVariant('sections', ['sec-pricing-comparison']) || hasVariant('cards', ['card-pricing-tier'])
          ? 'Pricing comparison or tier card included'
          : 'Add Pricing section or Pricing Tier card',
      targetSection: 'components',
      targetCategory: 'sections',
    },

    // 3. Application Components (10)
    {
      id: 'app-shell',
      category: 'Application Components',
      label: 'Application shell pattern',
      completed: hasShell,
      detail: hasShell
        ? `Shell via ${context.navigation?.definition.name ?? navId}`
        : 'Choose sidebar, rail, command bar, or workspace switcher',
      targetSection: 'navigation',
    },
    {
      id: 'app-sidebar',
      category: 'Application Components',
      label: 'Sidebar or drawer navigation',
      completed: hasSidebar,
      detail: hasSidebar
        ? `${context.navigation?.definition.name ?? navId} active`
        : 'Select Collapsible Sidebar, Icon Rail, or Drawer Hybrid',
      targetSection: 'navigation',
    },
    {
      id: 'app-metrics',
      category: 'Application Components',
      label: 'Dashboard metric cards',
      completed: hasVariant('cards', ['card-feature-metric', 'card-bento-highlight']),
      detail: hasVariant('cards', ['card-feature-metric', 'card-bento-highlight'])
        ? 'Metric or Bento Highlight card active'
        : 'Add Feature Metric or Bento Highlight card',
      targetSection: 'components',
      targetCategory: 'cards',
    },
    {
      id: 'app-tables',
      category: 'Application Components',
      label: 'Data tables & records',
      completed: countEnabled('tables') > 0,
      detail: `${countEnabled('tables')} table variant(s) active`,
      targetSection: 'components',
      targetCategory: 'tables',
    },
    {
      id: 'app-modals',
      category: 'Application Components',
      label: 'Modals & dialogs',
      completed: countEnabled('modals') > 0,
      detail: `${countEnabled('modals')} modal/drawer variant(s) active`,
      targetSection: 'components',
      targetCategory: 'modals',
    },
    {
      id: 'app-command-palette',
      category: 'Application Components',
      label: 'Command palette (⌘K)',
      completed:
        navId === 'nav-command-bar' || hasVariant('modals', ['modal-command-palette']),
      detail:
        navId === 'nav-command-bar' || hasVariant('modals', ['modal-command-palette'])
          ? 'Command search surface included'
          : 'Add Command Palette modal or Command Bar nav',
      targetSection: 'components',
      targetCategory: 'modals',
    },
    {
      id: 'app-notifications',
      category: 'Application Components',
      label: 'Notifications & feedback',
      completed: countEnabled('notifications') > 0,
      detail: `${countEnabled('notifications')} notification pattern(s) active`,
      targetSection: 'components',
      targetCategory: 'notifications',
    },
    {
      id: 'app-auth',
      category: 'Application Components',
      label: 'Authentication screens',
      completed: countEnabled('auth') > 0,
      detail: `${countEnabled('auth')} auth flow(s) active`,
      targetSection: 'components',
      targetCategory: 'auth',
    },
    {
      id: 'app-workflows',
      category: 'Application Components',
      label: 'App workflow views',
      completed: countEnabled('apps') > 0,
      detail: `${countEnabled('apps')} app workspace view(s) active`,
      targetSection: 'components',
      targetCategory: 'apps',
    },
    {
      id: 'app-content',
      category: 'Application Components',
      label: 'Content & disclosure primitives',
      completed: countEnabled('content') > 0,
      detail: `${countEnabled('content')} content primitive(s) active`,
      targetSection: 'components',
      targetCategory: 'content',
    },

    // 4. Experience & Quality (8)
    {
      id: 'exp-hci-score',
      category: 'Experience & Quality',
      label: '9 HCI principles (score ≥ 80)',
      completed: hciReport.overallScore >= 80,
      detail: `Live score: ${hciReport.overallScore}/100 (${hciReport.grade})`,
      targetSection: 'experience',
    },
    {
      id: 'exp-wcag',
      category: 'Experience & Quality',
      label: `WCAG 2.2 ${experienceConfig.wcagTarget} contrast compliance`,
      completed: contrastOk,
      detail: `Text ${context.contrast.primaryTextRatio.toFixed(1)}:1 · Accent ${context.contrast.accentButtonRatio.toFixed(1)}:1`,
      targetSection: 'identity',
    },
    {
      id: 'exp-state-model',
      category: 'Experience & Quality',
      label: '15-state interaction model',
      completed: experienceConfig.enforceFullStateModel,
      detail: experienceConfig.enforceFullStateModel
        ? 'Full state model enforced in prompts'
        : 'Enable full state model in Experience Studio',
      targetSection: 'experience',
    },
    {
      id: 'exp-motion',
      category: 'Experience & Quality',
      label: 'Motion Lab patterns configured',
      completed:
        experienceConfig.motionConfig.enabledPatterns.length > 0 &&
        experienceConfig.motionConfig.durationMs >= 0,
      detail: `${experienceConfig.motionConfig.preset} · ${experienceConfig.motionConfig.enabledPatterns.length} patterns`,
      targetSection: 'experience',
    },
    {
      id: 'exp-responsive',
      category: 'Experience & Quality',
      label: 'Responsive layout & breakpoints',
      completed: Boolean(designIdentity.layout.pageWidth && designIdentity.spacing.gutterPx >= 8),
      detail: `${designIdentity.layout.pageWidth} · ${designIdentity.spacing.gutterPx}px gutter`,
      targetSection: 'preview',
    },
    {
      id: 'exp-states',
      category: 'Experience & Quality',
      label: 'Error, empty & loading states',
      completed: countEnabled('states') > 0,
      detail: `${countEnabled('states')} resilience state(s) active`,
      targetSection: 'components',
      targetCategory: 'states',
    },
    {
      id: 'exp-nielsen',
      category: 'Experience & Quality',
      label: "Nielsen's 10 heuristics (≥ 8 enabled)",
      completed: experienceConfig.enabledHeuristics.length >= 8,
      detail: `${experienceConfig.enabledHeuristics.length}/10 heuristics active`,
      targetSection: 'experience',
    },
    {
      id: 'exp-journey',
      category: 'Experience & Quality',
      label: 'User journey mapping (≥ 3 steps)',
      completed: experienceConfig.journeySteps.length >= 3,
      detail: `${experienceConfig.journeySteps.length} mapped journey step(s)`,
      targetSection: 'experience',
    },

    // 5. Engineering Knowledge (8)
    {
      id: 'eng-frontend',
      category: 'Engineering Knowledge',
      label: 'Frontend architecture pattern',
      completed: Boolean(
        architectureConfig.frontendArchitecture &&
          architectureConfig.renderingStrategy &&
          architectureConfig.stateStrategy,
      ),
      detail: `${architectureConfig.frontendArchitecture} · ${architectureConfig.renderingStrategy.toUpperCase()} · ${architectureConfig.stateStrategy}`,
      targetSection: 'architecture',
    },
    {
      id: 'eng-backend',
      category: 'Engineering Knowledge',
      label: 'Backend architecture pattern',
      completed: Boolean(architectureConfig.backendPattern && architectureConfig.apiStyle),
      detail: `${architectureConfig.backendPattern} · ${architectureConfig.apiStyle.toUpperCase()}`,
      targetSection: 'architecture',
    },
    {
      id: 'eng-database',
      category: 'Engineering Knowledge',
      label: 'Database schema entities',
      completed:
        architectureConfig.databaseEngine === 'none' ||
        architectureConfig.schemaEntities.length > 0,
      detail: `${architectureConfig.databaseEngine} · ${architectureConfig.schemaEntities.length} entity(ies)`,
      targetSection: 'architecture',
    },
    {
      id: 'eng-api',
      category: 'Engineering Knowledge',
      label: 'API endpoint contracts',
      completed:
        architectureConfig.apiStyle === 'none' ||
        architectureConfig.apiEndpoints.length > 0,
      detail: `${architectureConfig.apiStyle.toUpperCase()} · ${architectureConfig.apiEndpoints.length} endpoint(s)`,
      targetSection: 'architecture',
    },
    {
      id: 'eng-security',
      category: 'Engineering Knowledge',
      label: 'Security & OWASP baseline',
      completed: securityReady,
      detail: securityReady
        ? 'OWASP baseline + input validation enabled'
        : 'Enable OWASP baseline and input validation',
      targetSection: 'architecture',
    },
    {
      id: 'eng-testing',
      category: 'Engineering Knowledge',
      label: 'Automated testing suite',
      completed: anyTestingEnabled,
      detail: anyTestingEnabled
        ? `${Object.values(architectureConfig.testingSuite).filter(Boolean).length}/5 test layers enabled`
        : 'Select at least one test layer',
      targetSection: 'architecture',
    },
    {
      id: 'eng-deployment',
      category: 'Engineering Knowledge',
      label: 'Deployment & technical context',
      completed: Boolean(
        metadata.targetStack.trim() &&
          (metadata.technicalConstraints?.trim() || metadata.goals.trim()),
      ),
      detail: metadata.targetStack.trim()
        ? metadata.targetStack.slice(0, 48)
        : 'Define target stack & goals in Project Context',
      targetSection: 'prompt',
    },
    {
      id: 'eng-proportionality',
      category: 'Engineering Knowledge',
      label: 'Proportional system design (0 errors)',
      completed: archErrors === 0,
      detail:
        archErrors === 0
          ? `Clean fit for ${architectureConfig.domainId} / ${architectureConfig.trafficTier} traffic`
          : `${archErrors} architecture error(s) detected`,
      targetSection: 'architecture',
    },
  ];

  const completedCount = items.filter((item) => item.completed).length;
  const overrides = project.checklistOverrides ?? {};
  const effectiveCompletedCount = items.filter((item) =>
    item.id in overrides ? overrides[item.id] : item.completed,
  ).length;
  return {
    total: items.length,
    completedCount,
    percent: Math.round((completedCount / items.length) * 100),
    effectiveCompletedCount,
    effectivePercent: Math.round((effectiveCompletedCount / items.length) * 100),
    items,
  };
}
