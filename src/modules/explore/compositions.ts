import type {
  ProjectRecord,
  VisualCompositionPreset,
} from '@/types/schema';
import {
  cloneIdentity,
  getPersonalityById,
} from '@/modules/design-identity/presets';
import {
  DEFAULT_EXPERIENCE_CONFIG,
  getDomainBlueprint,
} from '@/modules/architecture-engine';
import {
  createEmptySelectedComponents,
  makeInstance,
} from '@/modules/storage/seedData';

export const VISUAL_COMPOSITIONS: VisualCompositionPreset[] = [
  {
    id: 'comp-linear-saas',
    name: 'Linear Precision SaaS',
    category: 'SaaS',
    tagline: 'Crisp Cupertino surfaces with structured telemetry cards',
    description:
      'Balanced marketing and product system featuring a minimal top bar, centered product showcase, hairline data table, and calm studio blue accents.',
    tags: ['minimal', 'saas', 'clean', 'product'],
    personalityId: 'precision-minimal',
    navigationId: 'nav-minimal-top',
    navigationProps: {
      brandName: 'Meridian',
      ctaLabel: 'Open App',
      showSearch: true,
      linkCount: 4,
    },
    componentSelections: [
      { variantId: 'hero-centered-showcase', props: { eyebrow: 'Release 2.4 · Local-First', headline: 'Precision systems for focused product teams.' } },
      { variantId: 'btn-solid-primary', props: { label: 'Start Workspace' } },
      { variantId: 'btn-outlined', props: { label: 'View Docs' } },
      { variantId: 'card-feature-metric' },
      { variantId: 'card-bento-highlight' },
      { variantId: 'table-clean-hairline' },
      { variantId: 'form-inline-capture' },
      { variantId: 'badge-status-dot', props: { label: 'All systems nominal' } },
      { variantId: 'icon-minimal-stroke' },
      { variantId: 'modal-command-palette' },
      { variantId: 'notif-toast-stack' },
      { variantId: 'footer-multi-column', props: { brandName: 'Meridian' } },
    ],
  },
  {
    id: 'comp-atelier-editorial',
    name: 'Atelier Editorial Monograph',
    category: 'Editorial',
    tagline: 'Warm paper, serif authority, quiet architectural rhythm',
    description:
      'Publication-inspired composition pairing Playfair Display headings, symmetrical centered brand navigation, media essays, and an oversized footer wordmark.',
    tags: ['editorial', 'serif', 'minimal', 'brand'],
    personalityId: 'editorial-swiss',
    navigationId: 'nav-centered-brand',
    navigationProps: {
      brandName: 'ATELIER',
      leftLinks: 'Journal, Archive',
      rightLinks: 'Practice, Index',
      uppercaseBrand: true,
    },
    componentSelections: [
      { variantId: 'hero-editorial-type', props: { issueLabel: 'Monograph No. 14', headline: 'Calm interfaces built on typographic restraint.' } },
      { variantId: 'btn-solid-primary', props: { label: 'Read Issue' } },
      { variantId: 'btn-ghost-subtle', props: { label: 'Browse Archive' } },
      { variantId: 'card-editorial-media' },
      { variantId: 'card-horizontal-row' },
      { variantId: 'form-inline-capture', props: { placeholder: 'reader@atelier.press', ctaLabel: 'Subscribe' } },
      { variantId: 'badge-outlined-tag', props: { label: 'ISSUE 014' } },
      { variantId: 'icon-technical-fine' },
      { variantId: 'notif-contextual-callout', props: { title: 'Editorial Note', body: 'All essays ship with crisp WCAG AAA reading contrast.', tone: 'info' } },
      { variantId: 'footer-editorial-wordmark', props: { wordmark: 'ATELIER', tagline: 'Essays on interface architecture.' } },
    ],
  },
  {
    id: 'comp-obsidian-console',
    name: 'Obsidian Dev Console',
    category: 'Developer',
    tagline: 'Matte graphite workspace with dense zebra tables & ⌘K',
    description:
      'High-throughput developer platform uniting a collapsible left sidebar, bento capability overview, zebra-striped telemetry records, and monospace metadata.',
    tags: ['dark', 'developer', 'dashboard', 'keyboard'],
    personalityId: 'technical-dark',
    navigationId: 'nav-sidebar-collapsible',
    navigationProps: {
      brandName: 'Fieldwork',
      showBadges: true,
      showGroupLabels: true,
    },
    componentSelections: [
      { variantId: 'hero-bento-showcase', props: { headline: 'Ship deterministic specs from one local console.' } },
      { variantId: 'btn-solid-primary', props: { label: 'New Pipeline' } },
      { variantId: 'btn-soft-tonal', props: { label: 'Inspect Diff' } },
      { variantId: 'btn-segmented-group', props: { labels: '1H, 24H, 7D' } },
      { variantId: 'card-feature-metric', props: { title: 'Build Throughput', value: '99.94%', delta: '+2.1%' } },
      { variantId: 'table-zebra-dense' },
      { variantId: 'form-filter-toolbar' },
      { variantId: 'badge-status-dot', props: { label: 'Connected' } },
      { variantId: 'badge-metric-counter', props: { count: '14' } },
      { variantId: 'icon-technical-fine' },
      { variantId: 'modal-command-palette' },
      { variantId: 'notif-status-pill', props: { label: 'Synced locally' } },
      { variantId: 'footer-minimal-row', props: { brandName: 'Fieldwork Ops' } },
    ],
  },
  {
    id: 'comp-botanical-studio',
    name: 'Botanical Studio Wellness',
    category: 'Organic',
    tagline: 'Warm mineral surfaces, pill geometry, relaxed spacing',
    description:
      'Approachable lifestyle and studio experience using floating pill navigation, asymmetric split storytelling, soft tonal cards, and generous rounded controls.',
    tags: ['organic', 'soft', 'rounded', 'conversion'],
    personalityId: 'soft-organic',
    navigationId: 'nav-floating-pill',
    navigationProps: {
      brandName: 'Solvay',
      ctaLabel: 'Book Session',
      maxWidth: 'balanced',
    },
    componentSelections: [
      { variantId: 'hero-asymmetric-split', props: { headline: 'Thoughtful digital spaces designed for quiet focus.' } },
      { variantId: 'btn-solid-primary', props: { label: 'Explore Plans' } },
      { variantId: 'btn-soft-tonal', props: { label: 'Our Craft' } },
      { variantId: 'card-pricing-tier' },
      { variantId: 'card-editorial-media', props: { category: 'Practice', title: 'Designing calm digital rituals for daily teams' } },
      { variantId: 'form-clean-stacked' },
      { variantId: 'badge-tonal-pill', props: { label: 'Spring Cohort' } },
      { variantId: 'icon-framed-tile' },
      { variantId: 'modal-config-form' },
      { variantId: 'notif-toast-stack' },
      { variantId: 'footer-newsletter-hybrid', props: { brandName: 'Solvay', newsletterTitle: 'Quiet notes, monthly.' } },
    ],
  },
  {
    id: 'comp-swiss-brutalist',
    name: 'Neo-Print Brutalist Launch',
    category: 'Brutalist',
    tagline: 'Stark ink borders, zero radius, crisp offset depth',
    description:
      'Bold poster-like product launch pairing two-tier utility navigation, oversized Space Grotesk typography, sharp key-value specs, and vermilion accents.',
    tags: ['brutalist', 'bold', 'sharp', 'editorial'],
    personalityId: 'brutalist-neo',
    navigationId: 'nav-double-tier',
    navigationProps: {
      brandName: 'KRONOS',
      utilityMessage: 'Edition 03 — Now available locally',
    },
    componentSelections: [
      { variantId: 'hero-editorial-type', props: { issueLabel: 'SYSTEM SPEC 03', headline: 'Zero ambiguity between design and engineering.' } },
      { variantId: 'btn-solid-primary', props: { label: 'DOWNLOAD SPEC', uppercase: true } },
      { variantId: 'btn-outlined', props: { label: 'MANIFEST', strongBorder: true } },
      { variantId: 'card-bento-highlight', props: { eyebrow: 'ARCHITECTURE', title: 'Hard edges. Clear rules.', tonalBackground: false } },
      { variantId: 'table-key-value-spec' },
      { variantId: 'form-inline-capture', props: { ctaLabel: 'JOIN LIST' } },
      { variantId: 'badge-outlined-tag', props: { label: 'EDITION 03', strongBorder: true } },
      { variantId: 'icon-solid-badge' },
      { variantId: 'notif-inline-banner', props: { message: 'High-contrast print system enabled — 0px corner radius.', tone: 'warning' } },
      { variantId: 'footer-editorial-wordmark', props: { wordmark: 'KRONOS SPEC', tagline: 'Precision print aesthetics for the web.' } },
    ],
  },
  {
    id: 'comp-command-workspace',
    name: 'Command-First Knowledge Hub',
    category: 'Workspace',
    tagline: 'Enterprise slate clarity built around ⌘K speed',
    description:
      'Information-rich productivity suite combining a command-driven header, interactive action hero, filterable CRUD table, split settings, and slide-over inspector.',
    tags: ['enterprise', 'workspace', 'keyboard', 'bento'],
    personalityId: 'enterprise-clarity',
    navigationId: 'nav-command-bar',
    navigationProps: {
      brandName: 'Northstar',
      workspaceName: 'Specs Hub',
      showShortcutHint: true,
    },
    componentSelections: [
      { variantId: 'hero-command-input', props: { headline: 'Find, configure, and share design intent in seconds.' } },
      { variantId: 'btn-solid-primary', props: { label: 'Create Spec' } },
      { variantId: 'btn-outlined', props: { label: 'Export Bundle' } },
      { variantId: 'btn-segmented-group', props: { labels: 'List, Grid, Spec' } },
      { variantId: 'card-horizontal-row' },
      { variantId: 'table-interactive-actions' },
      { variantId: 'form-split-settings' },
      { variantId: 'badge-tonal-pill', props: { label: 'Enterprise Ready' } },
      { variantId: 'icon-minimal-stroke' },
      { variantId: 'modal-command-palette' },
      { variantId: 'modal-slide-over' },
      { variantId: 'notif-toast-stack' },
      { variantId: 'footer-multi-column', props: { brandName: 'Northstar' } },
    ],
  },
  {
    id: 'comp-clearspace-sanctuary',
    name: 'Clearspace Mindful Workspace',
    category: 'Organic',
    tagline: 'Serene alabaster paper, generous rhythm, and dot-matrix focus',
    description:
      'Ultra-calm digital minimalism system uniting warm neutral surfaces, restrained organic sage accents, dot-grid habit visualizations, and airy spacing.',
    tags: ['minimal', 'calm', 'wellness', 'focus'],
    personalityId: 'clearspace-calm',
    navigationId: 'nav-minimal-top',
    navigationProps: {
      brandName: 'Clearspace',
      linkCount: 4,
      ctaLabel: 'Begin',
    },
    componentSelections: [
      { variantId: 'hero-editorial-type', props: { headline: 'Space to think. Clarity to build.' } },
      { variantId: 'btn-solid-primary', props: { label: 'Begin Session' } },
      { variantId: 'btn-ghost-subtle', props: { label: 'Learn more' } },
      { variantId: 'chart-activity-heatmap', props: { title: 'Daily Focus Streak', weeks: 12 } },
      { variantId: 'chart-donut-gauge', props: { title: 'Focus Budget', centerMetric: '82%' } },
      { variantId: 'card-feature-metric' },
      { variantId: 'form-clean-stacked' },
      { variantId: 'badge-status-dot', props: { label: 'Protected' } },
      { variantId: 'icon-minimal-stroke' },
      { variantId: 'notif-toast-stack' },
      { variantId: 'footer-minimal-row', props: { brandName: 'Clearspace' } },
    ],
  },
];

export function getCompositionById(id: string): VisualCompositionPreset | undefined {
  return VISUAL_COMPOSITIONS.find((c) => c.id === id);
}

export function buildProjectPreviewFromComposition(
  comp: VisualCompositionPreset,
): ProjectRecord {
  const now = Date.now();
  const identity = cloneIdentity(getPersonalityById(comp.personalityId).identity);
  const selected = createEmptySelectedComponents();

  for (const item of comp.componentSelections) {
    const inst = makeInstance(item.variantId, item.props ?? {});
    if (inst && inst.category !== 'navigation') {
      selected[inst.category].push(inst);
    }
  }

  return {
    id: `preview_${comp.id}`,
    name: comp.name,
    description: comp.description,
    metadata: {
      targetStack: 'React 19, TypeScript, Tailwind CSS v4',
      domain: comp.category,
      audience: 'Product designers and frontend engineers',
      goals: comp.tagline,
      notes: '',
    },
    designIdentity: identity,
    selectedNavigation: makeInstance(comp.navigationId, comp.navigationProps ?? {}),
    selectedComponents: selected,
    experienceConfig: {
      ...DEFAULT_EXPERIENCE_CONFIG,
      enabledHeuristics: [...DEFAULT_EXPERIENCE_CONFIG.enabledHeuristics],
    },
    architectureConfig: {
      ...getDomainBlueprint(
        comp.category === 'Editorial'
          ? 'editorial'
          : comp.category === 'Developer'
            ? 'devtools'
            : 'saas',
      ).recommendedArchitecture,
    },
    customPromptOverride: null,
    promptEditedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}
