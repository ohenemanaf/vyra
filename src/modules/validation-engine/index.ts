import type {
  DependencyItem,
  HciEvaluationReport,
  ValidationIssue,
} from '@/types/schema';
import type { ResolvedDesignContext } from '@/modules/context-resolver';
import { evaluateHciPrinciples } from '@/modules/hci-evaluator';
import {
  validateArchitectureProportionality,
  validateComplianceAndHardening,
} from '@/modules/architecture-engine';

export function validateProjectConfiguration(
  context: ResolvedDesignContext,
  dependencies: DependencyItem[],
  hciReport?: HciEvaluationReport,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const { project, identity, contrast, navigation, components } = context;
  const hci = hciReport ?? evaluateHciPrinciples(context);

  // 1. Contradiction: Color mode vs actual background luminance
  if (identity.colorMode === 'light' && contrast.surfaceIsDark) {
    issues.push({
      id: 'contra-color-mode-light',
      severity: 'warning',
      category: 'contradiction',
      title: 'Color mode mismatch',
      description: `Color mode is set to "Light", but the background token (${identity.palette.background}) is dark.`,
      suggestion: 'Switch Color Mode to Dark or choose a light background surface.',
      targetSection: 'identity',
    });
  } else if (identity.colorMode === 'dark' && !contrast.surfaceIsDark) {
    issues.push({
      id: 'contra-color-mode-dark',
      severity: 'warning',
      category: 'contradiction',
      title: 'Color mode mismatch',
      description: `Color mode is set to "Dark", but the background token (${identity.palette.background}) is light.`,
      suggestion: 'Switch Color Mode to Light or choose a dark background surface.',
      targetSection: 'identity',
    });
  }

  // 2. Accessibility & Contrast checks
  if (contrast.primaryTextRatio < 4.5) {
    issues.push({
      id: 'a11y-primary-contrast',
      severity: 'error',
      category: 'accessibility',
      title: 'Insufficient body text contrast',
      description: `Primary text (${identity.palette.textPrimary}) on background (${identity.palette.background}) has contrast ${contrast.primaryTextRatio}:1 (minimum AA is 4.5:1).`,
      suggestion: 'Darken primary text or lighten background to meet WCAG AA contrast.',
      targetSection: 'identity',
    });
  }

  if (contrast.accentButtonRatio < 4.5) {
    issues.push({
      id: 'a11y-accent-contrast',
      severity: contrast.accentButtonRatio < 3 ? 'error' : 'warning',
      category: 'accessibility',
      title: 'Low accent button text contrast',
      description: `Accent foreground (${identity.palette.accentForeground}) on accent (${identity.palette.accent}) yields ${contrast.accentButtonRatio}:1 contrast.`,
      suggestion: 'Adjust Accent or Accent Foreground color so buttons remain readable.',
      targetSection: 'identity',
    });
  }

  if (contrast.secondaryTextRatio < 3) {
    issues.push({
      id: 'a11y-secondary-contrast',
      severity: 'warning',
      category: 'accessibility',
      title: 'Muted secondary text contrast',
      description: `Secondary text (${identity.palette.textSecondary}) on background yields ${contrast.secondaryTextRatio}:1 contrast.`,
      suggestion: 'Increase contrast on secondary text so labels and nav links stay crisp.',
      targetSection: 'identity',
    });
  }

  // 3. Contradiction: Flat shadows + Elevated cards strategy
  if (identity.shadow.style === 'flat' && identity.layout.surfaceStrategy === 'elevated-cards') {
    issues.push({
      id: 'contra-shadow-elevation',
      severity: 'warning',
      category: 'contradiction',
      title: 'Conflicting elevation settings',
      description: 'Surface Strategy is set to "Elevated Cards", but Shadow Style is set to "Flat" (no shadows).',
      suggestion: 'Choose "Subtle" or "Layered" shadows, or switch Surface Strategy to "Flat Borders".',
      targetSection: 'identity',
    });
  }

  // 4. Contradiction: Sharp 0px radius + Floating pill header
  if (identity.radius.preset === 'none' && navigation?.definition.id === 'nav-floating-pill') {
    issues.push({
      id: 'contra-radius-pill-nav',
      severity: 'warning',
      category: 'contradiction',
      title: 'Radius conflicts with Floating Pill Header',
      description: 'Global border radius preset is "None (0px)" while Floating Pill Header relies on capsule rounding.',
      suggestion: 'Switch radius preset to "Rounded"/"Pill" or pick a crisp horizontal header like Minimal Top Bar.',
      targetSection: 'navigation',
    });
  }

  // 5. Contradiction: Sidebar navigation + narrow editorial width
  if (
    identity.layout.pageWidth === 'narrow-editorial' &&
    (navigation?.definition.id === 'nav-sidebar-collapsible' ||
      navigation?.definition.id === 'nav-icon-rail')
  ) {
    issues.push({
      id: 'contra-sidebar-narrow',
      severity: 'warning',
      category: 'contradiction',
      title: 'Sidebar paired with narrow editorial width',
      description: `${navigation.definition.name} consumes horizontal space that conflicts with a narrow editorial content container.`,
      suggestion: 'Use "Contained" or "Fluid" page width for app sidebars, or switch to a top/editorial bar.',
      targetSection: 'identity',
    });
  }

  // 6. Contradiction: Multiple heroes selected
  if (components.heroes.length > 1) {
    issues.push({
      id: 'contra-multiple-heroes',
      severity: 'info',
      category: 'contradiction',
      title: `${components.heroes.length} hero variants selected`,
      description: 'Multiple hero sections are active simultaneously. AI builders need to know which serves as the primary landing hero.',
      suggestion: 'Keep one primary hero for the home page or explicitly assign secondary heroes to sub-pages.',
      targetSection: 'components',
      targetCategory: 'heroes',
    });
  }

  // 7. Missing implementation details
  if (!project.description.trim()) {
    issues.push({
      id: 'missing-description',
      severity: 'info',
      category: 'missing',
      title: 'Project description is empty',
      description: 'Adding a brief product summary helps the AI align copy tone and page architecture.',
      suggestion: 'Add a 1–2 sentence project description in Project Context.',
      targetSection: 'overview',
    });
  }

  if (!project.metadata.targetStack.trim()) {
    issues.push({
      id: 'missing-stack',
      severity: 'info',
      category: 'missing',
      title: 'Target tech stack unspecified',
      description: 'No framework or styling target (e.g., React + Tailwind CSS) is recorded.',
      suggestion: 'Specify your target tech stack so implementation guidance stays precise.',
      targetSection: 'overview',
    });
  }

  if (!navigation) {
    issues.push({
      id: 'missing-nav',
      severity: 'error',
      category: 'missing',
      title: 'No navigation selected',
      description: 'Every website specification needs a primary navigation pattern.',
      suggestion: 'Select one of the 10 navigation variants in Navigation Studio.',
      targetSection: 'navigation',
      quickFixVariantId: 'nav-minimal-top',
    });
  }

  if (components.heroes.length === 0) {
    issues.push({
      id: 'missing-hero',
      severity: 'warning',
      category: 'missing',
      title: 'No hero section selected',
      description: 'Above-the-fold opening hierarchy is not defined.',
      suggestion: 'Select at least one Hero Section variant in Component Studio.',
      targetSection: 'components',
      targetCategory: 'heroes',
      quickFixVariantId: 'hero-centered-showcase',
    });
  }

  if (components.buttons.length === 0) {
    issues.push({
      id: 'missing-buttons',
      severity: 'warning',
      category: 'missing',
      title: 'No button variants selected',
      description: 'Interactive CTAs, forms, and navigation rely on defined Button tokens.',
      suggestion: 'Add Solid Primary Action and a secondary button variant.',
      targetSection: 'components',
      targetCategory: 'buttons',
      quickFixVariantId: 'btn-solid-primary',
    });
  }

  if (components.icons.length === 0) {
    issues.push({
      id: 'missing-icons',
      severity: 'info',
      category: 'missing',
      title: 'No global icon style selected',
      description: 'Selecting an icon system keeps stroke weights and framing uniform across components.',
      suggestion: 'Pick an Icon variant in Component Studio.',
      targetSection: 'components',
      targetCategory: 'icons',
      quickFixVariantId: 'icon-minimal-stroke',
    });
  }

  if (components.footers.length === 0) {
    issues.push({
      id: 'missing-footer',
      severity: 'warning',
      category: 'missing',
      title: 'No footer selected',
      description: 'Page-closing navigation and legal structure are not specified.',
      suggestion: 'Select a Footer variant in Component Studio.',
      targetSection: 'components',
      targetCategory: 'footers',
      quickFixVariantId: 'footer-multi-column',
    });
  }

  // 8. Missing Dependencies surfaced from Dependency Manager
  const missingDeps = dependencies.filter((d) => d.status === 'missing');
  const dedupDepKeys = new Set<string>();
  for (const dep of missingDeps) {
    const key = `${dep.targetCategory}:${dep.targetVariantId ?? 'any'}`;
    if (dedupDepKeys.has(key)) continue;
    dedupDepKeys.add(key);

    // Avoid duplicating broad missing-buttons / missing-icons already reported above
    if (
      !dep.targetVariantId &&
      ((dep.targetCategory === 'buttons' && components.buttons.length === 0) ||
        (dep.targetCategory === 'icons' && components.icons.length === 0))
    ) {
      continue;
    }

    issues.push({
      id: `dep-missing-${key}`,
      severity: dep.kind === 'required' ? 'error' : 'info',
      category: 'dependency',
      title: `Missing ${dep.kind} dependency: ${dep.targetCategory}`,
      description: `Selected ${dep.sourceName} pairs with ${dep.targetVariantId ? dep.targetVariantId : dep.targetCategory}. ${dep.reason}`,
      suggestion: `Add a ${dep.targetCategory} variant to keep interactions cohesive.`,
      targetSection: dep.targetCategory === 'navigation' ? 'navigation' : 'components',
      targetCategory: dep.targetCategory,
      quickFixVariantId:
        dep.targetVariantId ??
        (dep.targetCategory === 'notifications'
          ? 'notif-toast-stack'
          : dep.targetCategory === 'badges'
            ? 'badge-tonal-pill'
            : dep.targetCategory === 'cards'
              ? 'card-feature-metric'
              : dep.targetCategory === 'forms'
                ? 'form-clean-stacked'
                : dep.targetCategory === 'modals'
                  ? 'modal-command-palette'
                  : undefined),
    });
  }

  // 9. HCI Principle Advisories (avoiding duplicates with contrast/missing-nav errors)
  for (const crit of hci.criteria) {
    if (crit.status === 'pass') continue;
    if (crit.id === 'ergonomics' && contrast.primaryTextRatio < 4.5) continue;
    if (crit.id === 'jakob' && (!navigation || components.icons.length === 0 || components.footers.length === 0)) continue;
    if (crit.id === 'norman' && crit.quickFixVariantId === 'notif-toast-stack') continue;

    issues.push({
      id: `hci-${crit.id}`,
      severity: crit.status === 'fail' ? 'warning' : 'info',
      category: 'hci',
      title: `${crit.lawName}: ${crit.shortLabel}`,
      description: crit.summary,
      suggestion: crit.recommendation,
      targetSection: crit.targetSection,
      targetCategory: crit.targetCategory,
      quickFixVariantId: crit.quickFixVariantId,
    });
  }

  // 10. Architecture Proportionality & Security Checks
  issues.push(...validateArchitectureProportionality(project));

  // 11. Legal, Privacy, GDPR Hard-Delete & 18-Point Production Hardening Checks
  issues.push(...validateComplianceAndHardening(project));

  const order = { error: 0, warning: 1, info: 2 };
  return issues.sort((a, b) => order[a.severity] - order[b.severity]);
}
