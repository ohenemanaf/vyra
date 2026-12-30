import type {
  ComponentVariantDefinition,
  DesignIdentity,
  NonNavCategory,
  ProjectRecord,
  SelectedComponentInstance,
} from '@/types/schema';
import {
  computeSpacingScale,
  computeTypeScale,
  getContrastRatio,
  getShortFontName,
  getWcagRating,
  isColorDark,
  type SpacingScaleStep,
  type TypeScaleStep,
  type WcagRating,
} from '@/modules/design-identity/tokens';
import {
  getVariantById,
  NON_NAV_CATEGORY_IDS,
} from '@/modules/component-libraries/components/registry';

export interface ResolvedVariantSelection {
  instance: SelectedComponentInstance;
  definition: ComponentVariantDefinition;
  mergedProps: Record<string, unknown>;
}

export interface ContrastAudit {
  primaryTextRatio: number;
  primaryTextRating: WcagRating;
  secondaryTextRatio: number;
  secondaryTextRating: WcagRating;
  mutedTextRatio: number;
  mutedTextRating: WcagRating;
  accentButtonRatio: number;
  accentButtonRating: WcagRating;
  surfaceIsDark: boolean;
}

export interface ResolvedDesignContext {
  project: ProjectRecord;
  identity: DesignIdentity;
  typeScale: TypeScaleStep[];
  spacingScale: SpacingScaleStep[];
  contrast: ContrastAudit;
  headingFontLabel: string;
  bodyFontLabel: string;
  monoFontLabel: string;
  navigation: ResolvedVariantSelection | null;
  components: Record<NonNavCategory, ResolvedVariantSelection[]>;
  allSelected: ResolvedVariantSelection[];
  totalSelectedCount: number;
  inferredArchetype: string;
  complexity: 'focused' | 'balanced' | 'comprehensive';
}

function mergeProps(
  definition: ComponentVariantDefinition,
  customProps: Record<string, unknown>,
): Record<string, unknown> {
  return {
    ...definition.defaultProps,
    ...customProps,
  };
}

function inferArchetype(
  navigation: ResolvedVariantSelection | null,
  components: Record<NonNavCategory, ResolvedVariantSelection[]>,
): string {
  const hasSidebar =
    navigation?.definition.id === 'nav-sidebar-collapsible' ||
    navigation?.definition.id === 'nav-icon-rail';
  const hasTables = components.tables.length > 0;
  const hasHero = components.heroes.length > 0;
  const hasCommand =
    navigation?.definition.id === 'nav-command-bar' ||
    components.modals.some((m) => m.definition.id === 'modal-command-palette');
  const hasEditorialNav =
    navigation?.definition.id === 'nav-sticky-editorial' ||
    navigation?.definition.id === 'nav-centered-brand';

  if (hasSidebar && hasTables) return 'Data-Rich Application Workspace / Dashboard';
  if (hasSidebar || hasCommand) return 'Interactive Productivity / Developer Application';
  if (hasEditorialNav && !hasTables) return 'Editorial Publication / Brand Monograph';
  if (hasHero && components.cards.length > 0) return 'Product Marketing & SaaS Web Platform';
  return 'Modular Web Application';
}

export function resolveDesignContext(project: ProjectRecord): ResolvedDesignContext {
  const { designIdentity: identity } = project;
  const { palette, typography, spacing } = identity;

  const primaryTextRatio = getContrastRatio(palette.textPrimary, palette.background);
  const secondaryTextRatio = getContrastRatio(palette.textSecondary, palette.background);
  const mutedTextRatio = getContrastRatio(palette.textMuted, palette.background);
  const accentButtonRatio = getContrastRatio(palette.accentForeground, palette.accent);

  const contrast: ContrastAudit = {
    primaryTextRatio,
    primaryTextRating: getWcagRating(primaryTextRatio),
    secondaryTextRatio,
    secondaryTextRating: getWcagRating(secondaryTextRatio),
    mutedTextRatio,
    mutedTextRating: getWcagRating(mutedTextRatio),
    accentButtonRatio,
    accentButtonRating: getWcagRating(accentButtonRatio),
    surfaceIsDark: isColorDark(palette.background),
  };

  let navigation: ResolvedVariantSelection | null = null;
  if (project.selectedNavigation?.enabled) {
    const def = getVariantById(project.selectedNavigation.variantId);
    if (def) {
      navigation = {
        instance: project.selectedNavigation,
        definition: def,
        mergedProps: mergeProps(def, project.selectedNavigation.props),
      };
    }
  }

  const components = {} as Record<NonNavCategory, ResolvedVariantSelection[]>;
  const allSelected: ResolvedVariantSelection[] = navigation ? [navigation] : [];

  for (const cat of NON_NAV_CATEGORY_IDS) {
    const list = project.selectedComponents[cat] ?? [];
    const resolved: ResolvedVariantSelection[] = [];
    for (const inst of list) {
      if (!inst.enabled) continue;
      const def = getVariantById(inst.variantId);
      if (!def) continue;
      const item: ResolvedVariantSelection = {
        instance: inst,
        definition: def,
        mergedProps: mergeProps(def, inst.props),
      };
      resolved.push(item);
      allSelected.push(item);
    }
    components[cat] = resolved;
  }

  const totalSelectedCount = allSelected.length;
  const complexity =
    totalSelectedCount <= 5 ? 'focused' : totalSelectedCount <= 12 ? 'balanced' : 'comprehensive';

  return {
    project,
    identity,
    typeScale: computeTypeScale(typography),
    spacingScale: computeSpacingScale(spacing),
    contrast,
    headingFontLabel: getShortFontName(typography.headingFont),
    bodyFontLabel: getShortFontName(typography.bodyFont),
    monoFontLabel: getShortFontName(typography.monoFont),
    navigation,
    components,
    allSelected,
    totalSelectedCount,
    inferredArchetype: inferArchetype(navigation, components),
    complexity,
  };
}
