import type { ComponentVariantDefinition } from '@/types/schema';

export const HERO_VARIANTS: ComponentVariantDefinition[] = [
  {
    id: 'hero-centered-showcase',
    category: 'heroes',
    name: 'Centered Product Showcase',
    description: 'High-clarity centered headline, concise supporting copy, dual actions, and an expansive framed product canvas below.',
    bestFor: ['SaaS launches', 'Desktop apps', 'Design tools'],
    defaultProps: {
      eyebrow: 'Version 2.0 · Now Local-First',
      headline: 'Design systems that compile into clear engineering intent.',
      showMediaFrame: true,
      showSecondaryCta: true,
      showSocialProof: false,
    },
    propsSchema: [
      { type: 'text', key: 'eyebrow', label: 'Eyebrow Badge Text', defaultValue: 'Version 2.0 · Now Local-First' },
      { type: 'text', key: 'headline', label: 'Headline', defaultValue: 'Design systems that compile into clear engineering intent.' },
      { type: 'boolean', key: 'showMediaFrame', label: 'Show Product Preview Frame', defaultValue: true },
      { type: 'boolean', key: 'showSecondaryCta', label: 'Show Secondary Action', defaultValue: true },
      { type: 'boolean', key: 'showSocialProof', label: 'Show Subtle Proof Row', defaultValue: false },
    ],
    promptSpec: {
      summary: 'A symmetrical centered hero section putting typography and a crisp framed product preview front and center.',
      layoutRules: [
        'Constrain headline and subheadline to ~720px–780px centered max-width for poised reading rhythm.',
        'Stack: optional eyebrow badge -> display headline -> 1–2 line lead copy -> CTA pair -> optional framed showcase canvas.',
      ],
      visualRules: [
        'Apply `--vp-font-heading`, tight `--vp-heading-tracking`, and strong weight contrast against muted `--vp-text-secondary` body copy.',
        'Frame the product showcase in `--vp-surface` with `--vp-radius-xl`, 1px `--vp-border`, and `--vp-shadow-lg`.',
      ],
      interactionRules: ['Avoid distracting floating blobs or bouncing icons; use subtle entrance opacity/translate motion once on load.'],
      responsiveRules: {
        mobile: 'Scale display headline smoothly using `clamp(2rem, 8vw, 3.25rem)` and stack CTA buttons cleanly if needed.',
        tablet: 'Preserve generous top/bottom breathing room and crisp 16:10 preview framing.',
        desktop: 'Anchor full hero headline + primary actions comfortably above the fold at 1280×800.',
      },
      accessibilityRules: ['Use exactly one `<h1>` per page with clean logical heading hierarchy below.'],
      implementationNotes: ['Ensure hero media reserves intrinsic `aspect-ratio` to prevent Cumulative Layout Shift (CLS).'],
      propPromptMappers: {
        showMediaFrame: (v) =>
          v
            ? 'Render a bordered 16:9 / 16:10 product interface frame directly beneath the CTA cluster.'
            : 'Keep the hero strictly typographic without an embedded screenshot frame.',
        showSecondaryCta: (v) =>
          v ? 'Include a quieter secondary button next to the primary CTA.' : 'Keep a single focused primary CTA.',
      },
      dependencies: [
        { targetCategory: 'buttons', kind: 'required', reason: 'Hero actions consume primary and secondary button variants.' },
        { targetCategory: 'badges', kind: 'recommended', reason: 'Eyebrow pill uses the configured Badge style.' },
      ],
      tags: ['centered', 'showcase', 'saas'],
    },
  },
  {
    id: 'hero-asymmetric-split',
    category: 'heroes',
    name: 'Asymmetric Split Media',
    description: 'Two-column editorial grid pairing left-aligned value proposition and actions with a tall visual showcase on the right.',
    bestFor: ['B2B platforms', 'Fintech products', 'Consulting studios'],
    defaultProps: {
      headline: 'Built for teams that sweat every pixel and spec.',
      mediaSide: 'right',
      splitRatio: '50-50',
      showMetricsStrip: true,
    },
    propsSchema: [
      { type: 'text', key: 'headline', label: 'Headline', defaultValue: 'Built for teams that sweat every pixel and spec.' },
      {
        type: 'segmented',
        key: 'mediaSide',
        label: 'Media Placement',
        defaultValue: 'right',
        options: [
          { value: 'right', label: 'Right' },
          { value: 'left', label: 'Left' },
        ],
      },
      {
        type: 'segmented',
        key: 'splitRatio',
        label: 'Column Balance',
        defaultValue: '50-50',
        options: [
          { value: '50-50', label: '50 / 50' },
          { value: '55-45', label: '55 / 45' },
          { value: '45-55', label: '45 / 55' },
        ],
      },
      { type: 'boolean', key: 'showMetricsStrip', label: 'Include Inline Proof Metrics', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A balanced two-column split hero aligning persuasive copy vertically opposite a structured visual or interactive card.',
      layoutRules: [
        'Use CSS Grid with `align-items: center` and generous horizontal gutter (`>= 48px` on desktop).',
        'Honor the configured column balance and media side.',
      ],
      visualRules: [
        'Left-align headline, copy, and CTAs for crisp scannability.',
        'Frame media panel with `--vp-radius-xl` and consistent surface/border treatment.',
      ],
      interactionRules: ['Keep subtle hover affordance on embedded interactive widgets or cards inside the media column.'],
      responsiveRules: {
        mobile: 'Collapse cleanly to single column with copy and CTAs first, media second.',
        tablet: 'Either tighten two-column gutter or stack cleanly at `< 900px`.',
        desktop: 'Render full split composition inside the global container max-width.',
      },
      accessibilityRules: ['Provide descriptive `alt` text for hero imagery or `aria-hidden` for purely abstract previews.'],
      implementationNotes: ['Optional compact KPI row beneath the CTAs should use `tabular-nums` alignment.'],
      propPromptMappers: {
        mediaSide: (v) => `Place the visual showcase panel on the ${String(v)} column on desktop.`,
        splitRatio: (v) => `Use a \`${String(v).replace('-', ' / ')}\` grid column split on desktop.`,
      },
      dependencies: [
        { targetCategory: 'buttons', kind: 'required', reason: 'Hero CTA pair requires the active Button system.' },
      ],
      tags: ['split', 'two-column', 'balanced'],
    },
  },
  {
    id: 'hero-editorial-type',
    category: 'heroes',
    name: 'Editorial Typography-First',
    description: 'Generous whitespace hero driven purely by oversized serif or grotesk typography, metadata hairline, and quiet action link.',
    bestFor: ['Design agencies', 'Magazines', 'Architecture & monograph sites'],
    defaultProps: {
      issueLabel: 'Issue 014 · Systems & Craft',
      headline: 'Calm software begins with disciplined typographic hierarchy.',
      showHairlineMeta: true,
      alignCenter: false,
    },
    propsSchema: [
      { type: 'text', key: 'issueLabel', label: 'Kicker / Issue Meta', defaultValue: 'Issue 014 · Systems & Craft' },
      { type: 'text', key: 'headline', label: 'Display Statement', defaultValue: 'Calm software begins with disciplined typographic hierarchy.' },
      { type: 'boolean', key: 'showHairlineMeta', label: 'Bottom Hairline Metadata Bar', defaultValue: true },
      { type: 'boolean', key: 'alignCenter', label: 'Center-Align Composition', defaultValue: false },
    ],
    promptSpec: {
      summary: 'An ultra-restrained typographic hero relying on scale, proportion, negative space, and hairline rules instead of imagery.',
      layoutRules: [
        'Provide generous vertical whitespace (`padding-block: 72px–112px`).',
        'Optional bottom hairline bar anchors publication meta, date, and quiet scroll/CTA link.',
      ],
      visualRules: [
        'Render display headline in `--vp-font-heading` at `clamp(2.5rem, 6vw, 4.75rem)` with tight `1.04` line-height.',
        'Keep palette monochromatic/restrained with `--vp-border` hairline dividers.',
      ],
      interactionRules: ['Keep links subtle with underline transitions on hover.'],
      responsiveRules: {
        mobile: 'Tighten vertical padding and keep line lengths comfortable around 18–26 characters per headline line.',
        tablet: 'Scale typography proportionally between mobile and desktop.',
        desktop: 'Allow dramatic negative space so the display statement commands the viewport.',
      },
      accessibilityRules: ['Maintain strong contrast (>= 7:1 recommended) for oversized editorial ink on paper surfaces.'],
      implementationNotes: ['Pairs best with Playfair Display or Space Grotesk display fonts and narrow-editorial or contained widths.'],
      tags: ['editorial', 'typography', 'minimal'],
    },
  },
  {
    id: 'hero-bento-showcase',
    category: 'heroes',
    name: 'Bento Visual Showcase',
    description: 'Compact headline header paired directly with an asymmetrical multi-tile bento grid summarizing core capabilities.',
    bestFor: ['Feature-rich suites', 'Hardware/software launches', 'Creator platforms'],
    defaultProps: {
      headline: 'Every visual decision, unified in one workspace.',
      tileCount: 4,
      showCaptions: true,
    },
    propsSchema: [
      { type: 'text', key: 'headline', label: 'Headline', defaultValue: 'Every visual decision, unified in one workspace.' },
      {
        type: 'range',
        key: 'tileCount',
        label: 'Bento Tiles',
        defaultValue: 4,
        min: 3,
        max: 5,
        step: 1,
      },
      { type: 'boolean', key: 'showCaptions', label: 'Show Tile Captions', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A dynamic product overview hero pairing a crisp headline with an architectural bento grid highlighting 3–5 core modules.',
      layoutRules: [
        'Place compact headline + primary CTA across the top band.',
        'Render a 12-column CSS Grid bento below with one dominant lead tile (`col-span-7`) balanced by stacked secondary tiles.',
      ],
      visualRules: [
        'Use uniform `--vp-gutter` gaps and strict concentric `--vp-radius-card` rounding across every tile.',
        'Alternate subtle surface tone (`--vp-surface` vs `--vp-surface-subtle`) sparingly for visual rhythm.',
      ],
      interactionRules: ['Apply subtle border highlight or gentle image scale (`1.02`) on interactive tile hover.'],
      responsiveRules: {
        mobile: 'Collapse bento tiles into a clean single-column stack with consistent aspect ratios.',
        tablet: 'Render as a balanced 2-column grid with full-width lead tile.',
        desktop: 'Display full asymmetrical 12-column bento composition.',
      },
      accessibilityRules: ['Keep interactive tiles focusable via keyboard with clear visible focus rings.'],
      implementationNotes: ['Ensure all bento tiles share equal outer grid alignment so bottom edges lock flush.'],
      dependencies: [
        { targetCategory: 'cards', kind: 'recommended', reason: 'Bento tiles inherit radius, border, and surface tokens from Cards.' },
      ],
      tags: ['bento', 'grid', 'visual'],
    },
  },
  {
    id: 'hero-command-input',
    category: 'heroes',
    name: 'Interactive Action Hero',
    description: 'Focused hero centered around a live input, email capture, or quick-start command box right above the fold.',
    bestFor: ['Developer tools', 'Waitlists & betas', 'Search-first products'],
    defaultProps: {
      headline: 'Start from a clean specification, not guesswork.',
      inputPlaceholder: 'Enter your work email or project name…',
      buttonLabel: 'Start Free',
      showQuickChips: true,
    },
    propsSchema: [
      { type: 'text', key: 'headline', label: 'Headline', defaultValue: 'Start from a clean specification, not guesswork.' },
      { type: 'text', key: 'inputPlaceholder', label: 'Input Placeholder', defaultValue: 'Enter your work email or project name…' },
      { type: 'text', key: 'buttonLabel', label: 'Submit Button Text', defaultValue: 'Start Free' },
      { type: 'boolean', key: 'showQuickChips', label: 'Show Quick-Select Chips', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A conversion-oriented hero embedding an inline action bar (email capture, search, or prompt starter) directly below the headline.',
      layoutRules: ['Center the inline input + button container (`max-width: 540px`) directly under the lead paragraph.'],
      visualRules: [
        'House input and submit button inside a unified framed container with `--vp-radius-input`, `--vp-surface`, and crisp focus-within ring.',
      ],
      interactionRules: ['Validate input inline before submit and trigger immediate feedback via toast or inline status message.'],
      responsiveRules: {
        mobile: 'Stack input above full-width submit button for effortless thumb reach.',
        tablet: 'Keep input and button inline side by side.',
        desktop: 'Keep unified single-line capsule/row with optional quick-select preset chips underneath.',
      },
      accessibilityRules: ['Pair the input with an explicit `<label>` or `sr-only` label and accessible error messaging via `aria-describedby`.'],
      implementationNotes: ['Handle `Enter` key submission cleanly via native `<form>` element.'],
      dependencies: [
        { targetCategory: 'forms', kind: 'recommended', reason: 'Input validation and focus styles match the Form library.' },
        { targetCategory: 'notifications', kind: 'recommended', reason: 'Form submission feedback uses the Notification system.' },
      ],
      tags: ['input', 'conversion', 'interactive'],
    },
  },
];
