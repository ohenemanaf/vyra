import type {
  CustomPaletteRecord,
  NonNavCategory,
  ProjectRecord,
  PromptHistoryRecord,
  SavedConfigurationRecord,
  SelectedComponentInstance,
} from '@/types/schema';
import {
  cloneIdentity,
  getPersonalityById,
  PALETTE_PRESETS,
} from '@/modules/design-identity/presets';
import { getVariantById } from '@/modules/component-libraries/components/registry';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import {
  buildStarterEndpointsForDomain,
  buildStarterSchemaForDomain,
  DEFAULT_ARCHITECTURE_CONFIG,
  DEFAULT_EXPERIENCE_CONFIG,
} from '@/modules/architecture-engine';
import { createId, dbGetAll, dbPut } from './indexedDb';

export function createEmptySelectedComponents(): Record<
  NonNavCategory,
  SelectedComponentInstance[]
> {
  return {
    buttons: [],
    heroes: [],
    sections: [],
    cards: [],
    forms: [],
    badges: [],
    icons: [],
    footers: [],
    tables: [],
    modals: [],
    notifications: [],
    auth: [],
    apps: [],
    charts: [],
    content: [],
    states: [],
  };
}

export function makeInstance(
  variantId: string,
  overrides: Record<string, unknown> = {},
): SelectedComponentInstance | null {
  const def = getVariantById(variantId);
  if (!def) return null;
  return {
    variantId: def.id,
    category: def.category,
    props: { ...def.defaultProps, ...overrides },
    enabled: true,
    addedAt: Date.now(),
  };
}

function buildStarterProject(): ProjectRecord {
  const now = Date.now();
  const identity = cloneIdentity(getPersonalityById('precision-minimal').identity);
  const selected = createEmptySelectedComponents();

  const add = (id: string, overrides?: Record<string, unknown>) => {
    const inst = makeInstance(id, overrides);
    if (inst && inst.category !== 'navigation') {
      selected[inst.category].push(inst);
    }
  };

  add('btn-solid-primary', { label: 'Start Workspace' });
  add('btn-outlined', { label: 'View Docs' });
  add('hero-centered-showcase', {
    eyebrow: 'Release 2.4 · Local-First Studio',
    headline: 'Precision analytics for fast-moving product teams.',
  });
  add('card-feature-metric');
  add('card-bento-highlight');
  add('form-inline-capture');
  add('badge-status-dot', { label: 'All systems nominal' });
  add('badge-tonal-pill', { label: 'Design System' });
  add('icon-minimal-stroke');
  add('table-clean-hairline');
  add('modal-command-palette');
  add('notif-toast-stack');
  add('footer-multi-column', { brandName: 'Meridian' });

  return {
    id: 'proj_starter_meridian',
    name: 'Meridian Analytics',
    description:
      'A calm, precision-crafted B2B SaaS web application and marketing site emphasizing fast readability, crisp tabular data, and Apple-inspired visual restraint.',
    metadata: {
      targetStack: 'React 19, TypeScript, Tailwind CSS v4, Lucide Icons',
      domain: 'Product Analytics & Engineering Telemetry',
      audience: 'Product designers, engineering leads, and technical founders',
      goals:
        'Present core metrics clearly, keep navigation effortless, and unify marketing and dashboard interfaces under one token system.',
      notes: 'Prioritize WCAG AA contrast across all interactive states and light-mode default.',
      problemStatement:
        'Teams frequently ship inconsistent UI and drift away from architectural standards when translating product ideas into AI coding prompts.',
      userRoles: ['Workspace Admin', 'Product Designer', 'Engineer'],
      coreFeatures: [
        'Live visual design system configuration',
        'Interactive multi-viewport preview',
        'Proportional architecture & HCI auditing',
      ],
      secondaryFeatures: ['Saved configuration templates', 'Prompt snapshot history & diffing'],
      businessRules: [
        'All projects persist locally in IndexedDB with zero required cloud auth',
        'Contrast failures must surface clearly before export',
      ],
      functionalRequirements: [
        'Users can switch visual personalities with immediate preview updates',
        'Prompts export cleanly in Markdown and Plain Text',
      ],
      nonFunctionalRequirements: [
        'Sub-150ms interaction feedback (Doherty Threshold)',
        '100% offline-capable local bundle',
      ],
      technicalConstraints: 'Zero external AI APIs, CDNs, or remote databases.',
    },
    designIdentity: identity,
    selectedNavigation: makeInstance('nav-minimal-top', {
      brandName: 'Meridian',
      ctaLabel: 'Open App',
      showSearch: true,
    }),
    selectedComponents: selected,
    experienceConfig: {
      ...DEFAULT_EXPERIENCE_CONFIG,
      enabledHeuristics: [...DEFAULT_EXPERIENCE_CONFIG.enabledHeuristics],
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
    createdAt: now - 1000 * 60 * 45,
    updatedAt: now - 1000 * 60 * 8,
  };
}

function buildStarterConfigurations(): SavedConfigurationRecord[] {
  const now = Date.now();

  const editorialIdentity = cloneIdentity(getPersonalityById('editorial-swiss').identity);
  const editorialSelected = createEmptySelectedComponents();
  const push = (
    target: Record<NonNavCategory, SelectedComponentInstance[]>,
    id: string,
  ) => {
    const inst = makeInstance(id);
    if (inst && inst.category !== 'navigation') target[inst.category].push(inst);
  };
  push(editorialSelected, 'btn-solid-primary');
  push(editorialSelected, 'btn-ghost-subtle');
  push(editorialSelected, 'hero-editorial-type');
  push(editorialSelected, 'card-editorial-media');
  push(editorialSelected, 'form-inline-capture');
  push(editorialSelected, 'badge-outlined-tag');
  push(editorialSelected, 'icon-technical-fine');
  push(editorialSelected, 'footer-editorial-wordmark');

  const darkIdentity = cloneIdentity(getPersonalityById('technical-dark').identity);
  const darkSelected = createEmptySelectedComponents();
  push(darkSelected, 'btn-solid-primary');
  push(darkSelected, 'btn-soft-tonal');
  push(darkSelected, 'hero-bento-showcase');
  push(darkSelected, 'card-feature-metric');
  push(darkSelected, 'form-filter-toolbar');
  push(darkSelected, 'badge-status-dot');
  push(darkSelected, 'icon-technical-fine');
  push(darkSelected, 'table-zebra-dense');
  push(darkSelected, 'modal-command-palette');
  push(darkSelected, 'notif-status-pill');
  push(darkSelected, 'footer-minimal-row');

  return [
    {
      id: 'cfg_editorial_monograph',
      name: 'Editorial Monograph',
      description: 'Warm paper surfaces, Playfair Display headlines, centered split header, and oversized footer wordmark.',
      designIdentity: editorialIdentity,
      selectedNavigation: makeInstance('nav-centered-brand'),
      selectedComponents: editorialSelected,
      createdAt: now - 1000 * 60 * 120,
    },
    {
      id: 'cfg_technical_console',
      name: 'Developer Console (Dark)',
      description: 'Graphite matte surfaces, Space Grotesk + JetBrains Mono, collapsible sidebar, dense zebra tables, and ⌘K palette.',
      designIdentity: darkIdentity,
      selectedNavigation: makeInstance('nav-sidebar-collapsible'),
      selectedComponents: darkSelected,
      createdAt: now - 1000 * 60 * 90,
    },
  ];
}

function buildStarterPalette(): CustomPaletteRecord {
  const now = Date.now();
  return {
    id: 'pal_starter_sage',
    name: 'Architectural Sage',
    description: 'Warm mineral background with balanced botanical sage accent.',
    tokens: { ...PALETTE_PRESETS[3].tokens },
    createdAt: now - 1000 * 60 * 180,
    updatedAt: now - 1000 * 60 * 180,
  };
}

let seedPromise: Promise<void> | null = null;

export function ensureInitialSeed(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const existingProjects = await dbGetAll('projects');
    if (existingProjects.length > 0) return;

    const starterProject = buildStarterProject();
    await dbPut('projects', starterProject);

    for (const cfg of buildStarterConfigurations()) {
      await dbPut('savedConfigurations', cfg);
    }

    await dbPut('customPalettes', buildStarterPalette());

    const compiled = compileDevelopmentPrompt(starterProject);
    const initialHistory: PromptHistoryRecord = {
      id: createId('hist'),
      projectId: starterProject.id,
      projectName: starterProject.name,
      title: `${starterProject.name} — Baseline Specification`,
      markdownContent: compiled.fullMarkdown,
      plainTextContent: compiled.fullPlainText,
      wordCount: compiled.wordCount,
      estimatedTokens: compiled.estimatedTokens,
      errorCount: compiled.validationIssues.filter((i) => i.severity === 'error').length,
      warningCount: compiled.validationIssues.filter((i) => i.severity === 'warning').length,
      createdAt: Date.now() - 1000 * 60 * 8,
    };
    await dbPut('promptHistory', initialHistory);
  })();

  return seedPromise;
}
