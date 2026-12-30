import type {
  ComponentCategory,
  ComponentCategoryMeta,
  ComponentVariantDefinition,
  NonNavCategory,
} from '@/types/schema';
import { NAVIGATION_VARIANTS } from '../navigation/definitions';
import { BUTTON_VARIANTS } from './buttons';
import { HERO_VARIANTS } from './heroes';
import { SECTION_VARIANTS } from './sections';
import { CARD_VARIANTS } from './cards';
import { FORM_VARIANTS } from './forms';
import { BADGE_VARIANTS } from './badges';
import { ICON_VARIANTS } from './icons';
import { FOOTER_VARIANTS } from './footers';
import { TABLE_VARIANTS } from './tables';
import { MODAL_VARIANTS } from './modals';
import { NOTIFICATION_VARIANTS } from './notifications';
import { AUTH_VARIANTS } from './auth';
import { APP_VARIANTS } from './apps';
import { CHART_VARIANTS } from './charts';
import { CONTENT_VARIANTS } from './content';
import { STATE_VARIANTS } from './states';

export const COMPONENT_CATEGORIES: ComponentCategoryMeta[] = [
  {
    id: 'buttons',
    label: 'Buttons',
    shortLabel: 'Buttons',
    description: 'Primary, secondary, tonal, ghost, segmented, destructive, loading, and split action primitives.',
    selectionMode: 'multiple',
  },
  {
    id: 'heroes',
    label: 'Hero Sections',
    shortLabel: 'Heroes',
    description: 'Above-the-fold opening compositions establishing hierarchy and product value.',
    selectionMode: 'multiple',
  },
  {
    id: 'sections',
    label: 'Landing Sections',
    shortLabel: 'Sections',
    description: 'Trust strips, testimonials, pricing comparisons, FAQs, timelines, integrations, CTAs, and privacy bars.',
    selectionMode: 'multiple',
  },
  {
    id: 'cards',
    label: 'Cards',
    shortLabel: 'Cards',
    description: 'Structured surfaces for metrics, media, pricing tiers, list rows, and bento features.',
    selectionMode: 'multiple',
  },
  {
    id: 'forms',
    label: 'Forms',
    shortLabel: 'Forms',
    description: 'Stacked inputs, settings panels, filters, date ranges, combobox tags, file uploads, and OTP fields.',
    selectionMode: 'multiple',
  },
  {
    id: 'badges',
    label: 'Badges',
    shortLabel: 'Badges',
    description: 'Semantic pills, status dots, technical tags, and tabular numeric counters.',
    selectionMode: 'multiple',
  },
  {
    id: 'icons',
    label: 'Icons',
    shortLabel: 'Icons',
    description: 'Global vector stroke weight, framing strategy, and optical alignment system.',
    selectionMode: 'single',
  },
  {
    id: 'footers',
    label: 'Footers',
    shortLabel: 'Footers',
    description: 'Page-closing navigation sitemaps, minimal bars, newsletter hybrids, and wordmarks.',
    selectionMode: 'single',
  },
  {
    id: 'tables',
    label: 'Tables',
    shortLabel: 'Tables',
    description: 'Hairline data lists, dense zebra records, interactive action tables, and spec sheets.',
    selectionMode: 'multiple',
  },
  {
    id: 'modals',
    label: 'Modals',
    shortLabel: 'Modals',
    description: 'Confirmation dialogs, form overlays, slide-over drawers, and command palettes.',
    selectionMode: 'multiple',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    shortLabel: 'Notifications',
    description: 'Corner toasts, top banners, contextual callouts, and compact persistence pills.',
    selectionMode: 'multiple',
  },
  {
    id: 'auth',
    label: 'Auth & Onboarding',
    shortLabel: 'Auth',
    description: 'Sign-in cards, 2FA/OTP verification, guided onboarding wizards, and passkey prompts.',
    selectionMode: 'multiple',
  },
  {
    id: 'apps',
    label: 'App Interfaces',
    shortLabel: 'Apps',
    description: 'Kanban boards, AI streaming chat, agenda schedules, activity inboxes, and file browsers.',
    selectionMode: 'multiple',
  },
  {
    id: 'charts',
    label: 'Charts & Data Viz',
    shortLabel: 'Charts',
    description: 'Animated SVG area lines, grouped bars, donut gauges, heatmaps, and KPI sparkline walls.',
    selectionMode: 'multiple',
  },
  {
    id: 'content',
    label: 'Content & Disclosure',
    shortLabel: 'Content',
    description: 'Interactive tabs, accordions, avatar stacks, progress gauges, and code/tooltip blocks.',
    selectionMode: 'multiple',
  },
  {
    id: 'states',
    label: 'States & Resilience',
    shortLabel: 'States',
    description: 'Geometry-matched skeletons, actionable empty states, error recovery, and offline banners.',
    selectionMode: 'multiple',
  },
];

export const NON_NAV_CATEGORY_IDS: NonNavCategory[] = COMPONENT_CATEGORIES.map((c) => c.id);

export const VARIANTS_BY_CATEGORY: Record<ComponentCategory, ComponentVariantDefinition[]> = {
  navigation: NAVIGATION_VARIANTS,
  buttons: BUTTON_VARIANTS,
  heroes: HERO_VARIANTS,
  sections: SECTION_VARIANTS,
  cards: CARD_VARIANTS,
  forms: FORM_VARIANTS,
  badges: BADGE_VARIANTS,
  icons: ICON_VARIANTS,
  footers: FOOTER_VARIANTS,
  tables: TABLE_VARIANTS,
  modals: MODAL_VARIANTS,
  notifications: NOTIFICATION_VARIANTS,
  auth: AUTH_VARIANTS,
  apps: APP_VARIANTS,
  charts: CHART_VARIANTS,
  content: CONTENT_VARIANTS,
  states: STATE_VARIANTS,
};

export const ALL_VARIANTS: ComponentVariantDefinition[] = [
  ...NAVIGATION_VARIANTS,
  ...BUTTON_VARIANTS,
  ...HERO_VARIANTS,
  ...SECTION_VARIANTS,
  ...CARD_VARIANTS,
  ...FORM_VARIANTS,
  ...BADGE_VARIANTS,
  ...ICON_VARIANTS,
  ...FOOTER_VARIANTS,
  ...TABLE_VARIANTS,
  ...MODAL_VARIANTS,
  ...NOTIFICATION_VARIANTS,
  ...AUTH_VARIANTS,
  ...APP_VARIANTS,
  ...CHART_VARIANTS,
  ...CONTENT_VARIANTS,
  ...STATE_VARIANTS,
];

const VARIANT_MAP = new Map<string, ComponentVariantDefinition>(
  ALL_VARIANTS.map((v) => [v.id, v]),
);

export function getVariantById(id: string): ComponentVariantDefinition | undefined {
  return VARIANT_MAP.get(id);
}

export function getVariantsByCategory(category: ComponentCategory): ComponentVariantDefinition[] {
  return VARIANTS_BY_CATEGORY[category];
}

export function getCategoryMeta(category: NonNavCategory): ComponentCategoryMeta {
  return COMPONENT_CATEGORIES.find((c) => c.id === category) ?? COMPONENT_CATEGORIES[0];
}
