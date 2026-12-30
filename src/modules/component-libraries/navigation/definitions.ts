import type { ComponentVariantDefinition } from '@/types/schema';

export const NAVIGATION_VARIANTS: ComponentVariantDefinition[] = [
  {
    id: 'nav-minimal-top',
    category: 'navigation',
    name: 'Minimal Top Bar',
    description:
      'Clean single-row horizontal header with crisp hairline bottom border, brand mark on the left, concise links, and one primary action.',
    bestFor: ['Product marketing', 'Developer tools', 'Minimal SaaS'],
    defaultProps: {
      brandName: 'Meridian',
      linkCount: 4,
      showBorder: true,
      showSearch: false,
      ctaLabel: 'Get Started',
      heightPx: 60,
    },
    propsSchema: [
      {
        type: 'text',
        key: 'brandName',
        label: 'Brand Label',
        defaultValue: 'Meridian',
        placeholder: 'Brand name',
      },
      {
        type: 'range',
        key: 'linkCount',
        label: 'Navigation Links',
        defaultValue: 4,
        min: 2,
        max: 6,
        step: 1,
      },
      {
        type: 'range',
        key: 'heightPx',
        label: 'Bar Height',
        defaultValue: 60,
        min: 48,
        max: 80,
        step: 4,
        unit: 'px',
      },
      {
        type: 'boolean',
        key: 'showBorder',
        label: 'Bottom Hairline Border',
        defaultValue: true,
      },
      {
        type: 'boolean',
        key: 'showSearch',
        label: 'Inline Search Trigger',
        defaultValue: false,
      },
      {
        type: 'text',
        key: 'ctaLabel',
        label: 'Primary CTA Text',
        defaultValue: 'Get Started',
        placeholder: 'Button text',
      },
    ],
    promptSpec: {
      summary:
        'A disciplined, single-row top navigation bar anchored by a crisp hairline border, keeping top-level navigation calm and scannable.',
      layoutRules: [
        'Use a flex container inside the global max-width wrapper with space-between alignment.',
        'Keep the brand mark on the left, navigation links centered or left-adjacent, and primary actions pinned right.',
        'Constrain vertical height strictly using the configured bar height token so above-the-fold hero space stays generous.',
      ],
      visualRules: [
        'Apply `--vp-surface` background (or slight translucency with subtle backdrop blur when sticky).',
        'Use `--vp-text-secondary` for inactive links and transition to `--vp-text` with medium weight for the active route.',
        'Style the right-hand primary CTA using the selected primary Button variant.',
      ],
      interactionRules: [
        'Highlight active routes with a crisp text color shift and optional subtle bottom indicator.',
        'Provide smooth hover color transitions (150ms ease) without shifting element widths.',
      ],
      responsiveRules: {
        mobile:
          'Collapse horizontal links into a single right-aligned menu button (44×44px target) that opens a full-width accessible dropdown or sheet.',
        tablet:
          'Maintain brand mark and primary CTA visible; tighten link gap to 16px or collapse secondary links into a "More" popover.',
        desktop:
          'Display full horizontal link row, optional inline search trigger, and primary CTA on a single baseline with zero wrapping.',
      },
      accessibilityRules: [
        'Wrap in `<header>` containing `<nav aria-label="Primary">`.',
        'Mark current route link with `aria-current="page"`.',
        'Include a visually hidden "Skip to main content" link as the first focusable element.',
      ],
      implementationNotes: [
        'Keep nav item labels concise (1–2 words) to prevent awkward wrapping across breakpoints.',
        'If sticky positioning is enabled, add a matching `scroll-margin-top` to anchor target sections.',
      ],
      propPromptMappers: {
        heightPx: (v) => `Set desktop header height to exactly ${String(v)}px.`,
        linkCount: (v) => `Accommodate ${String(v)} concise top-level navigation items.`,
        showBorder: (v) =>
          v
            ? 'Separate the header from page content with a 1px bottom border using `--vp-border`.'
            : 'Omit the bottom border until the user scrolls past 16px, then fade in a hairline divider.',
        showSearch: (v) =>
          v
            ? 'Include a compact search trigger button beside the primary CTA.'
            : 'Keep the right utility slot strictly limited to auth/primary CTA actions.',
        ctaLabel: (v) => `Label the primary navigation action "${String(v)}".`,
      },
      dependencies: [
        {
          targetCategory: 'buttons',
          kind: 'required',
          reason: 'Primary header CTA consumes the active Button variant styling.',
        },
        {
          targetCategory: 'icons',
          kind: 'recommended',
          reason: 'Mobile menu trigger and optional search trigger use the global icon style.',
        },
      ],
      tags: ['top-bar', 'minimal', 'single-row'],
    },
  },
  {
    id: 'nav-floating-pill',
    category: 'navigation',
    name: 'Floating Pill Header',
    description:
      'Suspended pill-shaped container floating above the canvas with balanced padding, crisp border, and subtle elevation.',
    bestFor: ['Creative studios', 'Consumer apps', 'Modern launches'],
    defaultProps: {
      brandName: 'Kinetik',
      linkCount: 4,
      elevated: true,
      maxWidth: 'compact',
      ctaLabel: 'Launch App',
    },
    propsSchema: [
      {
        type: 'text',
        key: 'brandName',
        label: 'Brand Label',
        defaultValue: 'Kinetik',
      },
      {
        type: 'segmented',
        key: 'maxWidth',
        label: 'Pill Width',
        defaultValue: 'compact',
        options: [
          { value: 'compact', label: 'Compact' },
          { value: 'balanced', label: 'Balanced' },
          { value: 'wide', label: 'Wide' },
        ],
      },
      {
        type: 'range',
        key: 'linkCount',
        label: 'Links',
        defaultValue: 4,
        min: 2,
        max: 5,
        step: 1,
      },
      {
        type: 'boolean',
        key: 'elevated',
        label: 'Soft Elevation Shadow',
        defaultValue: true,
      },
      {
        type: 'text',
        key: 'ctaLabel',
        label: 'Pill CTA Text',
        defaultValue: 'Launch App',
      },
    ],
    promptSpec: {
      summary:
        'A floating, capsule-shaped navigation bar offset from the top viewport edge, creating a modern, focused studio silhouette.',
      layoutRules: [
        'Position the outer header sticky at `top: 16px` with horizontal padding so the pill never touches viewport edges.',
        'Center the capsule horizontally with `margin-inline: auto` and generous inner pill padding (`8px 8px 8px 18px`).',
      ],
      visualRules: [
        'Use full capsule rounding (`border-radius: 9999px`), `--vp-surface` fill, and a 1px `--vp-border` ring.',
        'Apply `--vp-shadow-md` sparingly when elevation is enabled so the pill lifts cleanly without looking heavy.',
        'Match the right CTA pill radius to nest concentrically inside the outer container.',
      ],
      interactionRules: [
        'Animate active link highlight with a shared subtle pill background indicator (`--vp-surface-subtle`).',
        'Slightly increase backdrop opacity on scroll to preserve legibility over dense hero media.',
      ],
      responsiveRules: {
        mobile:
          'Span `calc(100% - 24px)` horizontally with brand on the left and a circular menu toggle + compact CTA on the right.',
        tablet: 'Maintain full capsule silhouette with tightened padding and up to 4 concise links.',
        desktop: 'Keep centered at the configured width tier with single-line link alignment.',
      },
      accessibilityRules: [
        'Ensure focus rings follow the capsule contour with `outline-offset: 2px`.',
        'Use `pointer-events: none` on the transparent outer wrapper and `pointer-events: auto` on the pill itself so page elements remain clickable.',
      ],
      implementationNotes: [
        'Add extra top padding to the first hero section (`>= 88px`) so the floating bar never obscures hero headlines.',
      ],
      propPromptMappers: {
        maxWidth: (v) =>
          v === 'compact'
            ? 'Constrain capsule max-width to ~680px.'
            : v === 'wide'
              ? 'Allow capsule width up to 1080px.'
              : 'Constrain capsule max-width to ~860px.',
        elevated: (v) =>
          v
            ? 'Lift the pill using `--vp-shadow-md` and a subtle hairline ring.'
            : 'Keep the pill flat with a crisp 1px `--vp-border-strong` outline.',
      },
      dependencies: [
        {
          targetCategory: 'buttons',
          kind: 'required',
          reason: 'Nested CTA inside the capsule requires a cohesive pill/rounded button variant.',
        },
      ],
      tags: ['floating', 'pill', 'modern'],
    },
  },
  {
    id: 'nav-mega-menu',
    category: 'navigation',
    name: 'Structured Mega Menu',
    description:
      'Top navigation featuring multi-column dropdown panels with category descriptions, icons, and highlighted feature callouts.',
    bestFor: ['Enterprise SaaS', 'Multi-product platforms', 'Documentation hubs'],
    defaultProps: {
      brandName: 'Strata Cloud',
      dropdownLabel: 'Platform',
      showCalloutCard: true,
      columns: 3,
      showPreviewOpen: false,
    },
    propsSchema: [
      {
        type: 'text',
        key: 'brandName',
        label: 'Brand Label',
        defaultValue: 'Strata Cloud',
      },
      {
        type: 'text',
        key: 'dropdownLabel',
        label: 'Primary Dropdown Label',
        defaultValue: 'Platform',
      },
      {
        type: 'range',
        key: 'columns',
        label: 'Menu Columns',
        defaultValue: 3,
        min: 2,
        max: 4,
        step: 1,
      },
      {
        type: 'boolean',
        key: 'showCalloutCard',
        label: 'Featured Callout Column',
        defaultValue: true,
      },
      {
        type: 'boolean',
        key: 'showPreviewOpen',
        label: 'Preview Expanded Panel',
        defaultValue: false,
      },
    ],
    promptSpec: {
      summary:
        'An information-rich top bar with structured multi-column mega menu panels designed for platforms with multiple products, solutions, or doc tracks.',
      layoutRules: [
        'Render the trigger row as a clean horizontal top bar with chevron affordances on dropdown items.',
        'Open the mega menu panel anchored directly below the header, spanning a contained width with a clean multi-column grid.',
        'Reserve the final column for an optional featured callout tile using `--vp-surface-subtle`.',
      ],
      visualRules: [
        'Each menu entry pairs a small icon tile, bold 2-word title, and 1-line muted description.',
        'Use `--vp-surface`, 1px `--vp-border`, `--vp-radius-lg`, and `--vp-shadow-lg` for the floating panel.',
      ],
      interactionRules: [
        'Open panels on click or deliberate hover intent (120ms open delay, 180ms close grace period) to prevent accidental flicker.',
        'Cross-fade content smoothly when switching between sibling dropdown triggers.',
        'Dismiss immediately on `Escape` or outside click.',
      ],
      responsiveRules: {
        mobile:
          'Convert multi-column dropdowns into stacked expandable accordion groups inside a full-screen slide-over navigation sheet.',
        tablet: 'Reduce panel grid to 2 columns and hide decorative callout graphics.',
        desktop: 'Display full configured column count with clear vertical group headers.',
      },
      accessibilityRules: [
        'Use `aria-expanded` and `aria-controls` on every dropdown trigger button.',
        'Support Arrow key navigation between items and restore focus to the trigger when pressing `Escape`.',
      ],
      implementationNotes: [
        'Cap mega menu items at 4–6 per column to avoid cognitive overload.',
        'Keep icon containers uniform (32×32px or 36×36px) across all columns.',
      ],
      propPromptMappers: {
        columns: (v) => `Structure the expanded dropdown panel into ${String(v)} balanced columns.`,
        showCalloutCard: (v) =>
          v
            ? 'Include a highlighted right-hand featured resource card inside the dropdown.'
            : 'Use all columns exclusively for structured navigation link groups.',
      },
      dependencies: [
        {
          targetCategory: 'icons',
          kind: 'required',
          reason: 'Each mega menu entry pairs a consistent icon badge with its label and summary.',
        },
        {
          targetCategory: 'cards',
          kind: 'recommended',
          reason: 'Featured callout panel aligns visually with the selected Card style.',
        },
      ],
      tags: ['mega-menu', 'enterprise', 'multi-column'],
    },
  },
  {
    id: 'nav-centered-brand',
    category: 'navigation',
    name: 'Centered Brand Split',
    description:
      'Editorial header with split navigation groups flanking a precisely centered wordmark for balanced visual symmetry.',
    bestFor: ['Editorial publications', 'Luxury & brand sites', 'Design portfolios'],
    defaultProps: {
      brandName: 'ATELIER',
      leftLinks: 'Journal, Archive',
      rightLinks: 'About, Studio',
      showUtilityDot: true,
      uppercaseBrand: true,
    },
    propsSchema: [
      {
        type: 'text',
        key: 'brandName',
        label: 'Centered Wordmark',
        defaultValue: 'ATELIER',
      },
      {
        type: 'text',
        key: 'leftLinks',
        label: 'Left Links (comma-separated)',
        defaultValue: 'Journal, Archive',
      },
      {
        type: 'text',
        key: 'rightLinks',
        label: 'Right Links (comma-separated)',
        defaultValue: 'About, Studio',
      },
      {
        type: 'boolean',
        key: 'uppercaseBrand',
        label: 'Uppercase Tracked Wordmark',
        defaultValue: true,
      },
      {
        type: 'boolean',
        key: 'showUtilityDot',
        label: 'Status / Bag Indicator',
        defaultValue: true,
      },
    ],
    promptSpec: {
      summary:
        'A symmetrical three-column editorial header anchoring the brand wordmark dead-center between balanced left and right link groups.',
      layoutRules: [
        'Use CSS Grid `grid-template-columns: 1fr auto 1fr` so the brand remains mathematically centered regardless of link label lengths.',
        'Align left group to `justify-self: start` and right group to `justify-self: end`.',
      ],
      visualRules: [
        'Set the centered wordmark in `--vp-font-heading` with crisp letter-spacing if uppercase is enabled.',
        'Keep link styling quiet and typographic without heavy button fills.',
      ],
      interactionRules: [
        'Apply subtle underline expansion on hover (`transform-origin: left`) rather than background pill fills.',
      ],
      responsiveRules: {
        mobile:
          'Place menu trigger on the left, wordmark dead-center, and single utility icon (e.g., Search/Account) on the right.',
        tablet: 'Display up to 2 links per side around the centered wordmark.',
        desktop: 'Maintain strict `1fr auto 1fr` symmetry across the entire container width.',
      },
      accessibilityRules: [
        'Use a single `<nav>` wrapper or two labeled `<nav>` landmarks (`Primary left`, `Primary right`) to stay screen-reader clear.',
        'Keep centered logo link labeled clearly with `aria-label="[Brand] Home"`.',
      ],
      implementationNotes: [
        'Avoid adding more than 3 links on either side or the centered wordmark will feel crowded on 1024px–1280px viewports.',
      ],
      propPromptMappers: {
        uppercaseBrand: (v) =>
          v
            ? 'Style the centered wordmark uppercase with generous positive tracking (`0.14em`).'
            : 'Style the centered wordmark in title case matching heading typography tracking.',
      },
      tags: ['editorial', 'centered', 'symmetrical'],
    },
  },
  {
    id: 'nav-command-bar',
    category: 'navigation',
    name: 'Command-Driven Header',
    description:
      'Productivity-focused header combining compact breadcrumb navigation with a prominent ⌘K command palette search trigger.',
    bestFor: ['Developer consoles', 'Internal tools', 'Knowledge workspaces'],
    defaultProps: {
      brandName: 'Linearis',
      workspaceName: 'Product Core',
      placeholderText: 'Jump to page, action, or setting…',
      showShortcutHint: true,
      showQuickCreate: true,
    },
    propsSchema: [
      {
        type: 'text',
        key: 'brandName',
        label: 'App Name',
        defaultValue: 'Linearis',
      },
      {
        type: 'text',
        key: 'workspaceName',
        label: 'Active Breadcrumb',
        defaultValue: 'Product Core',
      },
      {
        type: 'text',
        key: 'placeholderText',
        label: 'Command Placeholder',
        defaultValue: 'Jump to page, action, or setting…',
      },
      {
        type: 'boolean',
        key: 'showShortcutHint',
        label: 'Show ⌘K Keycap Hint',
        defaultValue: true,
      },
      {
        type: 'boolean',
        key: 'showQuickCreate',
        label: 'Show Quick Action Button',
        defaultValue: true,
      },
    ],
    promptSpec: {
      summary:
        'A keyboard-first workspace header pairing brand/workspace breadcrumbs with a prominent global command palette trigger.',
      layoutRules: [
        'Use a tight 52px–56px bar height to maximize workspace canvas area.',
        'Place breadcrumb context on the left, the command bar trigger centered (`min-width: 260px`, `max-width: 440px`), and utility controls on the right.',
      ],
      visualRules: [
        'Render the command trigger as a tactile input-styled button using `--vp-surface-subtle`, 1px `--vp-border`, and `--vp-radius-input`.',
        'Format keycap hints (`⌘K` / `Ctrl K`) in `--vp-font-mono` inside subtle bordered micro-chips.',
      ],
      interactionRules: [
        'Bind global `Cmd+K` / `Ctrl+K` keyboard shortcut to open the Command Palette modal from anywhere in the app.',
        'Swap keycap label automatically between `⌘K` on macOS and `Ctrl K` on Windows/Linux.',
      ],
      responsiveRules: {
        mobile:
          'Collapse the wide command field into a single crisp search icon button while retaining the active view title.',
        tablet: 'Compact breadcrumb to current page title and narrow the command button to ~220px.',
        desktop: 'Show full breadcrumb path, wide centered command input trigger, and quick-create button.',
      },
      accessibilityRules: [
        'Implement the trigger as a `<button>` with `aria-haspopup="dialog"` and `aria-keyshortcuts="Meta+K Control+K"`.',
      ],
      implementationNotes: [
        'Pair directly with the Command Palette overlay component to ensure zero dead triggers.',
      ],
      propPromptMappers: {
        showShortcutHint: (v) =>
          v
            ? 'Display platform-aware monospace keycap hint (`⌘K` / `Ctrl K`) aligned right inside the search trigger.'
            : 'Omit the keycap badge for a cleaner search button surface.',
        showQuickCreate: (v) =>
          v
            ? 'Provide a compact primary quick-create button (`+ New`) in the right action slot.'
            : 'Keep the right slot strictly for utility icons and avatar.',
      },
      dependencies: [
        {
          targetCategory: 'modals',
          targetVariantId: 'modal-command-palette',
          kind: 'recommended',
          reason: 'The ⌘K trigger should open a functional Command Palette overlay.',
        },
        {
          targetCategory: 'icons',
          kind: 'required',
          reason: 'Search, breadcrumb chevrons, and quick actions rely on consistent monoline icons.',
        },
      ],
      tags: ['command', 'workspace', 'keyboard-first'],
    },
  },
  {
    id: 'nav-double-tier',
    category: 'navigation',
    name: 'Two-Tier Utility & Main Bar',
    description:
      'Dual-row header pairing a slim top utility strip (status, announcement, region/login) with the full primary navigation below.',
    bestFor: ['Commerce & marketplaces', 'Enterprise hubs', 'Content portals'],
    defaultProps: {
      brandName: 'Northwind',
      utilityMessage: 'Release 4.2 is now live — Read changelog',
      showRegionSwitch: true,
      showSecondaryTabs: true,
    },
    propsSchema: [
      {
        type: 'text',
        key: 'brandName',
        label: 'Brand Label',
        defaultValue: 'Northwind',
      },
      {
        type: 'text',
        key: 'utilityMessage',
        label: 'Top Utility Text',
        defaultValue: 'Release 4.2 is now live — Read changelog',
      },
      {
        type: 'boolean',
        key: 'showRegionSwitch',
        label: 'Show Utility Links / Region',
        defaultValue: true,
      },
      {
        type: 'boolean',
        key: 'showSecondaryTabs',
        label: 'Subtle Divider Between Tiers',
        defaultValue: true,
      },
    ],
    promptSpec: {
      summary:
        'A structured two-row navigation architecture separating low-priority utility context (announcements, status, locale, sign-in) from core site routes.',
      layoutRules: [
        'Keep the upper utility strip slim (32px–36px) with subtle tonal background `--vp-surface-subtle`.',
        'Keep the main bar below (56px–60px) anchored with brand mark, primary links, and main action.',
      ],
      visualRules: [
        'Differentiate tiers using typography scale (`--vp-text-xs` utility vs `--vp-text-sm` primary) rather than harsh color shifts.',
        'Maintain crisp 1px `--vp-border` separation when dividers are enabled.',
      ],
      interactionRules: [
        'On scroll, optionally collapse the top utility strip out of view while keeping the main bar pinned cleanly.',
      ],
      responsiveRules: {
        mobile:
          'Hide secondary utility links (move them into the mobile drawer footer) and truncate the announcement line cleanly.',
        tablet: 'Preserve single-line utility text and collapse main links if crowded.',
        desktop: 'Show full utility strip plus complete main navigation bar.',
      },
      accessibilityRules: [
        'Keep announcement links clear and dismissible if configured as banners.',
        'Avoid nesting unrelated utility controls inside the primary `<nav>` landmark.',
      ],
      implementationNotes: [
        'Reserve total combined sticky height to under 96px so reading viewport height remains comfortable.',
      ],
      propPromptMappers: {
        utilityMessage: (v) => `Display top utility strip message: "${String(v)}".`,
      },
      tags: ['two-tier', 'utility', 'portal'],
    },
  },
  {
    id: 'nav-sidebar-collapsible',
    category: 'navigation',
    name: 'Collapsible Left Sidebar',
    description:
      'Persistent vertical sidebar with grouped section headers, active pill highlights, collapse toggle, and anchored user profile footer.',
    bestFor: ['SaaS dashboards', 'Admin consoles', 'Creative studios'],
    defaultProps: {
      brandName: 'Fieldwork',
      collapsed: false,
      showGroupLabels: true,
      showBadges: true,
      widthPx: 240,
    },
    propsSchema: [
      {
        type: 'text',
        key: 'brandName',
        label: 'Workspace Brand',
        defaultValue: 'Fieldwork',
      },
      {
        type: 'boolean',
        key: 'collapsed',
        label: 'Preview Collapsed State',
        defaultValue: false,
      },
      {
        type: 'range',
        key: 'widthPx',
        label: 'Expanded Width',
        defaultValue: 240,
        min: 200,
        max: 280,
        step: 8,
        unit: 'px',
      },
      {
        type: 'boolean',
        key: 'showGroupLabels',
        label: 'Section Group Labels',
        defaultValue: true,
      },
      {
        type: 'boolean',
        key: 'showBadges',
        label: 'Inline Count Badges',
        defaultValue: true,
      },
    ],
    promptSpec: {
      summary:
        'An application-grade collapsible left sidebar organizing complex multi-section workflows into calm, scannable vertical groups.',
      layoutRules: [
        'Fix the sidebar on the left (`100dvh`) with a scrollable middle navigation region and pinned header/footer slots.',
        'Allow smooth width transition between expanded width and a compact 64px icon-only rail.',
      ],
      visualRules: [
        'Use `--vp-surface` (or `--vp-surface-subtle` for subtle canvas contrast) with a 1px right border (`--vp-border`).',
        'Render active items with `--vp-accent` text/icon accent or subtle tinted pill background and medium weight.',
        'Keep section group headers muted, uppercase, and micro-sized (`11px`, `0.06em` tracking).',
      ],
      interactionRules: [
        'Display accessible tooltips with route labels whenever the sidebar is collapsed.',
        'Persist user collapsed/expanded state in local storage.',
      ],
      responsiveRules: {
        mobile:
          'Hide the persistent sidebar completely and render it as a slide-in overlay drawer opened from a top-bar menu button.',
        tablet: 'Default to collapsed icon rail or toggleable overlay drawer to preserve content width.',
        desktop: 'Show persistent expanded sidebar with user-controlled collapse toggle.',
      },
      accessibilityRules: [
        'Give collapsed icon-only links explicit `aria-label` attributes and keyboard tooltips.',
        'Mark active destination with `aria-current="page"`.',
      ],
      implementationNotes: [
        'Pair with a fluid or contained-wide main content area so data tables and forms breathe comfortably.',
      ],
      propPromptMappers: {
        widthPx: (v) => `Set expanded sidebar width to ${String(v)}px and collapsed rail to 64px.`,
        showBadges: (v) =>
          v
            ? 'Include muted tabular-nums count chips aligned right on queue/inbox navigation items.'
            : 'Keep navigation rows free of trailing count badges for minimal density.',
      },
      dependencies: [
        {
          targetCategory: 'icons',
          kind: 'required',
          reason: 'Every sidebar route requires a crisp monoline icon for collapsed-rail clarity.',
        },
        {
          targetCategory: 'badges',
          kind: 'recommended',
          reason: 'Inline count indicators should reuse the selected Badge variant.',
        },
      ],
      tags: ['sidebar', 'app-shell', 'collapsible'],
    },
  },
  {
    id: 'nav-icon-rail',
    category: 'navigation',
    name: 'Compact Icon Rail + Subpanel',
    description:
      'Dual-pane navigation pairing a slim primary icon rail with a contextual secondary list panel for deep hierarchies.',
    bestFor: ['Design tools', 'Multi-workspace apps', 'Messaging clients'],
    defaultProps: {
      sectionTitle: 'Library',
      showTooltips: true,
      showSecondaryPanel: true,
      railWidthPx: 56,
    },
    propsSchema: [
      {
        type: 'text',
        key: 'sectionTitle',
        label: 'Subpanel Header',
        defaultValue: 'Library',
      },
      {
        type: 'range',
        key: 'railWidthPx',
        label: 'Primary Rail Width',
        defaultValue: 56,
        min: 48,
        max: 68,
        step: 4,
        unit: 'px',
      },
      {
        type: 'boolean',
        key: 'showSecondaryPanel',
        label: 'Show Secondary Subpanel',
        defaultValue: true,
      },
      {
        type: 'boolean',
        key: 'showTooltips',
        label: 'Hover Label Tooltips',
        defaultValue: true,
      },
    ],
    promptSpec: {
      summary:
        'A dense, power-user two-column navigation pattern separating top-level mode switching (icon rail) from contextual sub-navigation (secondary panel).',
      layoutRules: [
        'Anchor a fixed slim icon rail on the far left for primary domains/modes.',
        'Place the secondary contextual panel immediately adjacent with a hairline divider and scrollable item list.',
      ],
      visualRules: [
        'Slightly differentiate the rail (`--vp-surface-subtle`) from the subpanel (`--vp-surface`) for effortless spatial hierarchy.',
        'Highlight active rail icon with a rounded square accent indicator and matching left marker bar.',
      ],
      interactionRules: [
        'Switching the active icon rail item immediately swaps the secondary panel contents without reloading the whole shell.',
        'Allow toggling the secondary panel closed for maximum focus canvas.',
      ],
      responsiveRules: {
        mobile:
          'Reflow the primary icon rail into a fixed bottom tab bar (4–5 top destinations) and open subpanel items as a list view.',
        tablet: 'Keep the slim icon rail pinned and render the subpanel as a dismissible slide-over.',
        desktop: 'Display both icon rail and secondary contextual panel side by side.',
      },
      accessibilityRules: [
        'Provide `aria-label` and `aria-current` on every rail icon button.',
        'Ensure keyboard focus moves logically from rail into the active subpanel.',
      ],
      implementationNotes: [
        'Cap primary rail destinations at 5–7 icons to keep vertical rhythm effortless.',
      ],
      propPromptMappers: {
        railWidthPx: (v) => `Set primary icon rail width to ${String(v)}px.`,
      },
      dependencies: [
        {
          targetCategory: 'icons',
          kind: 'required',
          reason: 'Primary rail relies exclusively on recognizable, uniform-weight icons.',
        },
      ],
      tags: ['icon-rail', 'dual-pane', 'studio'],
    },
  },
  {
    id: 'nav-sticky-editorial',
    category: 'navigation',
    name: 'Sticky Reading Progress Bar',
    description:
      'Ultra-clean sticky header featuring current section context, subtle reading progress indicator, and minimal outline controls.',
    bestFor: ['Case studies', 'Long-form essays', 'API guides & changelogs'],
    defaultProps: {
      brandName: 'Monograph',
      articleTitle: 'Design Systems at Scale',
      progressPercent: 42,
      showReadTime: true,
      showShareButton: true,
    },
    propsSchema: [
      {
        type: 'text',
        key: 'brandName',
        label: 'Publication Mark',
        defaultValue: 'Monograph',
      },
      {
        type: 'text',
        key: 'articleTitle',
        label: 'Current Section Title',
        defaultValue: 'Design Systems at Scale',
      },
      {
        type: 'range',
        key: 'progressPercent',
        label: 'Reading Progress',
        defaultValue: 42,
        min: 0,
        max: 100,
        step: 2,
        unit: '%',
      },
      {
        type: 'boolean',
        key: 'showReadTime',
        label: 'Show Read Time Estimate',
        defaultValue: true,
      },
      {
        type: 'boolean',
        key: 'showShareButton',
        label: 'Show Share / Copy Action',
        defaultValue: true,
      },
    ],
    promptSpec: {
      summary:
        'A distraction-free sticky article header that pairs quiet back-navigation and live section context with a razor-thin bottom reading progress bar.',
      layoutRules: [
        'Pin cleanly at `top: 0` with a restrained 52px height.',
        'Display brand/index link left, current article or heading title subtly centered or left-truncated, and read-time/actions right.',
        'Anchor a 2px full-width progress track directly along the bottom border edge.',
      ],
      visualRules: [
        'Fill the active progress indicator using `--vp-accent` over a transparent or `--vp-border` track.',
        'Apply subtle truncation (`text-overflow: ellipsis`) to long titles on narrow screens.',
      ],
      interactionRules: [
        'Drive progress bar width smoothly with scroll progress using GPU-composited `transform: scaleX()` rather than layout-thrashing width changes.',
      ],
      responsiveRules: {
        mobile: 'Hide secondary metadata (read time) and keep back link, truncated title, and share icon.',
        tablet: 'Display full title and read-time badge with compact padding.',
        desktop: 'Show complete editorial context, optional section jump menu, and progress indicator.',
      },
      accessibilityRules: [
        'Expose progress bar cleanly via `role="progressbar"` with `aria-valuenow` or mark purely decorative with `aria-hidden="true"`.',
      ],
      implementationNotes: [
        'Pair seamlessly with narrow-editorial page width settings for optimal 60–72ch line lengths.',
      ],
      propPromptMappers: {
        showReadTime: (v) =>
          v
            ? 'Display estimated reading time (e.g., "6 min read") in muted tabular text.'
            : 'Keep metadata minimal with title and action controls only.',
      },
      tags: ['editorial', 'progress', 'reading'],
    },
  },
  {
    id: 'nav-drawer-hybrid',
    category: 'navigation',
    name: 'Minimal Header + Slide Drawer',
    description:
      'Ultra-sparse top bar that keeps primary visual canvas unobstructed by housing full site navigation inside an architectural slide-out drawer.',
    bestFor: ['Portfolios', 'Product launches', 'Architectural brands'],
    defaultProps: {
      brandName: 'Vespera',
      ctaLabel: 'Inquire',
      drawerPosition: 'right',
      showDrawerPreview: true,
    },
    propsSchema: [
      {
        type: 'text',
        key: 'brandName',
        label: 'Brand Mark',
        defaultValue: 'Vespera',
      },
      {
        type: 'text',
        key: 'ctaLabel',
        label: 'Header Action Label',
        defaultValue: 'Inquire',
      },
      {
        type: 'segmented',
        key: 'drawerPosition',
        label: 'Drawer Anchor',
        defaultValue: 'right',
        options: [
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' },
        ],
      },
      {
        type: 'boolean',
        key: 'showDrawerPreview',
        label: 'Show Drawer Preview State',
        defaultValue: true,
      },
    ],
    promptSpec: {
      summary:
        'A calm, gallery-grade header presenting only the brand mark, optional single action, and a clean menu trigger that reveals a structured slide-out navigation drawer.',
      layoutRules: [
        'Keep top bar exceptionally clean with just 2–3 controls total.',
        'Slide the drawer in from the configured viewport edge over a dimmed backdrop (`rgba(0,0,0,0.28)`), width `min(420px, 90vw)`.',
        'Use generous vertical link sizing inside the drawer with subtle section numbers or descriptions.',
      ],
      visualRules: [
        'Style the drawer panel with `--vp-surface`, hairline border on its inner edge, and restrained `--vp-shadow-lg`.',
        'Show contact/footer metadata pinned gracefully at the bottom of the drawer.',
      ],
      interactionRules: [
        'Animate drawer transform smoothly (`240ms cubic-bezier(0.22, 1, 0.36, 1)`) and fade backdrop opacity.',
        'Lock body scrolling while the drawer is open and close on `Escape` or scrim click.',
      ],
      responsiveRules: {
        mobile: 'Expand drawer to 100% width with generous tap targets (`>= 48px` row height).',
        tablet: 'Render drawer at 360px–420px anchored to the configured edge.',
        desktop: 'Keep ultra-minimal top bar over full-bleed hero media with a refined slide-over panel.',
      },
      accessibilityRules: [
        'Trap keyboard focus inside the open drawer (`role="dialog"`, `aria-modal="true"`).',
        'Return focus reliably to the menu trigger button on close.',
      ],
      implementationNotes: [
        'Ideal when visual storytelling matters more than exposing all 6 routes immediately at the top edge.',
      ],
      propPromptMappers: {
        drawerPosition: (v) => `Anchor the slide-out navigation drawer to the ${String(v)} edge.`,
      },
      dependencies: [
        {
          targetCategory: 'icons',
          kind: 'required',
          reason: 'Menu open and drawer close buttons use uniform stroke icons.',
        },
      ],
      tags: ['drawer', 'minimal', 'gallery'],
    },
  },
  {
    id: 'nav-breadcrumbs',
    category: 'navigation',
    name: 'Application Breadcrumbs Bar',
    description:
      'Hierarchical location trail helping users understand deep workspace nesting and navigate up instantly.',
    bestFor: ['Dashboards', 'File managers', 'Documentation hierarchies'],
    defaultProps: {
      rootLabel: 'Workspace',
      depth: 3,
      showTrailingAction: true,
    },
    propsSchema: [
      { type: 'text', key: 'rootLabel', label: 'Root Label', defaultValue: 'Workspace' },
      { type: 'range', key: 'depth', label: 'Trail Depth', defaultValue: 3, min: 2, max: 4, step: 1 },
      { type: 'boolean', key: 'showTrailingAction', label: 'Trailing Action Slot', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A calm horizontal breadcrumb bar visualizing exact location depth inside multi-level apps and archives.',
      layoutRules: [
        'Separate path segments with subtle chevron or slash delimiters and keep current page unlinked at medium weight.',
        'Anchor optional contextual action button (e.g., New Folder / Share) on the right.',
      ],
      visualRules: [
        'Use `--vp-text-muted` for ancestor links shifting to `--vp-text` on hover, and `--vp-text` for the current item.',
      ],
      interactionRules: ['Truncate middle ancestor items gracefully with an ellipsis dropdown on narrow widths.'],
      responsiveRules: {
        mobile: 'Show compact "← Parent" back link or truncated trail keeping current title legible.',
        tablet: 'Display full trail with tight 6px separator spacing.',
        desktop: 'Render complete clickable trail inline with contextual right-hand actions.',
      },
      accessibilityRules: [
        'Use `<nav aria-label="Breadcrumb">` containing an `<ol>` list and mark the final item `aria-current="page"`.',
      ],
      implementationNotes: ['Keep breadcrumb labels short and derived directly from route metadata.'],
      hciRules: ['Supports Visibility of System Status (Nielsen #1) and Recognition Over Recall (Nielsen #6).'],
      testingRules: ['Assert ancestor links navigate cleanly and the final segment carries `aria-current="page"`.'],
      tags: ['wayfinding', 'breadcrumbs', 'workspace'],
    },
  },
  {
    id: 'nav-step-wizard',
    category: 'navigation',
    name: 'Multi-Step Wizard Nav',
    description:
      'Linear progress indicator guiding users cleanly through onboarding, checkout, or multi-stage configuration.',
    bestFor: ['Onboarding flows', 'Checkouts', 'Setup wizards'],
    defaultProps: {
      stepCount: 4,
      currentStep: 2,
      showDescriptions: true,
    },
    propsSchema: [
      { type: 'range', key: 'stepCount', label: 'Total Steps', defaultValue: 4, min: 3, max: 5, step: 1 },
      { type: 'range', key: 'currentStep', label: 'Active Step', defaultValue: 2, min: 1, max: 5, step: 1 },
      { type: 'boolean', key: 'showDescriptions', label: 'Show Step Subtitles', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A structured linear stepper clearly communicating completed, active, and upcoming workflow milestones.',
      layoutRules: [
        'Connect step circles horizontally with subtle 1px–2px connector tracks that fill in `--vp-accent` upon completion.',
      ],
      visualRules: [
        'Completed steps render checkmarks; active step renders solid accent ring; upcoming steps stay muted.',
      ],
      interactionRules: ['Allow clicking completed steps to jump back safely without losing entered form state.'],
      responsiveRules: {
        mobile: 'Condense to compact "Step 2 of 4 · Active Label" bar with slim progress track.',
        tablet: 'Show circular markers with single-word labels.',
        desktop: 'Display full horizontal markers with titles and optional concise subtitles.',
      },
      accessibilityRules: ['Mark active step with `aria-current="step"` and announce step transitions via live region.'],
      implementationNotes: ['Validate each step before advancing and preserve draft inputs across back/forward moves.'],
      hciRules: ['Reduces cognitive load via Miller’s Law chunking and Nielsen #1 progress visibility.'],
      testingRules: ['Verify completed steps allow backward navigation while invalid steps block forward progression.'],
      tags: ['wayfinding', 'wizard', 'onboarding'],
    },
  },
  {
    id: 'nav-mobile-bottom-bar',
    category: 'navigation',
    name: 'Mobile Bottom Tab Bar',
    description:
      'Thumb-zone floating or docked bottom navigation bar anchoring 4–5 primary destinations on mobile viewports.',
    bestFor: ['Mobile web apps', 'PWAs', 'Consumer tools'],
    defaultProps: {
      tabCount: 4,
      showLabels: true,
      showBadge: true,
      floating: false,
    },
    propsSchema: [
      { type: 'range', key: 'tabCount', label: 'Tab Destinations', defaultValue: 4, min: 3, max: 5, step: 1 },
      { type: 'boolean', key: 'showLabels', label: 'Show Text Labels', defaultValue: true },
      { type: 'boolean', key: 'showBadge', label: 'Show Unread Indicator', defaultValue: true },
      { type: 'boolean', key: 'floating', label: 'Floating Capsule Bar', defaultValue: false },
    ],
    promptSpec: {
      summary: 'A thumb-friendly bottom tab bar anchoring primary app routes within effortless one-handed mobile reach.',
      layoutRules: [
        'Fix at `bottom: 0` respecting `env(safe-area-inset-bottom)` with equal-width touch columns (`min-height: 52px`).',
      ],
      visualRules: [
        'Differentiate the active tab with `--vp-accent` glyph/label tint and medium weight.',
      ],
      interactionRules: ['Preserve scroll position per tab and provide instant active highlight feedback (< 100ms).'],
      responsiveRules: {
        mobile: 'Primary persistent navigation chrome across phones.',
        tablet: 'Optionally elevate into a left icon rail or compact top bar.',
        desktop: 'Replace with sidebar or top navigation bar on viewports >= 1024px.',
      },
      accessibilityRules: ['Give each tab a concise label and `aria-current="page"` when active; never exceed 5 items.'],
      implementationNotes: ['Pad main page content bottom by bar height + safe-area inset so content is never obscured.'],
      hciRules: ['Directly optimizes Fitts’s Law in the mobile thumb zone and Hick’s Law (≤ 5 destinations).'],
      testingRules: ['Confirm every tap target measures ≥ 44×44px and respects safe-area padding.'],
      tags: ['mobile', 'bottom-bar', 'tabs'],
    },
  },
  {
    id: 'nav-workspace-switcher',
    category: 'navigation',
    name: 'Workspace & Org Switcher',
    description:
      'Multi-tenant application header with organization selector, environment badge, and account menu trigger.',
    bestFor: ['B2B SaaS', 'Multi-tenant consoles', 'Agency portals'],
    defaultProps: {
      orgName: 'Northwind Labs',
      envLabel: 'Production',
      showAvatar: true,
    },
    propsSchema: [
      { type: 'text', key: 'orgName', label: 'Organization Name', defaultValue: 'Northwind Labs' },
      { type: 'text', key: 'envLabel', label: 'Environment Tag', defaultValue: 'Production' },
      { type: 'boolean', key: 'showAvatar', label: 'Show User Avatar', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A multi-tenant header making current organization, workspace, and environment unmistakably clear.',
      layoutRules: ['Anchor org/workspace dropdown left with crisp slash delimiter, environment chip adjacent, and user controls right.'],
      visualRules: ['Tint production vs staging environment chips distinctly to prevent destructive mistakes.'],
      interactionRules: ['Switching organizations cleanly re-scopes cached queries and updates URL workspace slug.'],
      responsiveRules: {
        mobile: 'Condense org label with truncation while preserving environment badge dot and menu button.',
        tablet: 'Show org selector, environment pill, and avatar menu.',
        desktop: 'Show full multi-tenant context with quick switch affordance.',
      },
      accessibilityRules: ['Expose switcher as an accessible listbox/menu button with `aria-expanded` state.'],
      implementationNotes: ['Always reflect tenant context in both UI chrome and API request headers.'],
      hciRules: ['Prevents cross-environment errors (Nielsen #5) by keeping active workspace/env continuously visible.'],
      tags: ['enterprise', 'switcher', 'workspace'],
    },
  },
  {
    id: 'nav-tab-bar',
    category: 'navigation',
    name: 'Underline / Pill Tab Bar',
    description:
      'Clean secondary section navigation switching views within a single workspace or detail page.',
    bestFor: ['Settings pages', 'Project sub-views', 'Profile tabs'],
    defaultProps: {
      tabLabels: 'Overview, Members, Tokens, Audit',
      style: 'underline',
      showCounts: true,
    },
    propsSchema: [
      { type: 'text', key: 'tabLabels', label: 'Tabs (comma-separated)', defaultValue: 'Overview, Members, Tokens, Audit' },
      {
        type: 'segmented',
        key: 'style',
        label: 'Indicator Style',
        defaultValue: 'underline',
        options: [
          { value: 'underline', label: 'Underline' },
          { value: 'pill', label: 'Pill' },
        ],
      },
      { type: 'boolean', key: 'showCounts', label: 'Show Tab Counters', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A crisp horizontal sub-navigation strip enabling zero-reload switching between closely related views.',
      layoutRules: ['Align tabs horizontally inside an overflow-x scrollable track with hairline bottom border.'],
      visualRules: ['Style active underline with 2px `--vp-accent` bar or subtle `--vp-surface-subtle` pill indicator.'],
      interactionRules: ['Animate active indicator position smoothly and support arrow-key tab navigation.'],
      responsiveRules: {
        mobile: 'Enable smooth horizontal touch scroll without wrapping tabs onto two lines.',
        tablet: 'Keep all tabs aligned flush on a single baseline.',
        desktop: 'Pair directly beneath page header titles for effortless local wayfinding.',
      },
      accessibilityRules: ['Use `role="tablist"`, `role="tab"`, `aria-selected`, and `aria-controls` linking tab panels.'],
      implementationNotes: ['Sync active tab with URL query param when users may share direct links to sub-views.'],
      tags: ['wayfinding', 'tabs', 'secondary'],
    },
  },
  {
    id: 'nav-pagination',
    category: 'navigation',
    name: 'Structured Pagination Bar',
    description:
      'Data collection footer navigation combining result summary, previous/next buttons, numbered pages, and page-size selector.',
    bestFor: ['Data tables', 'Search results', 'Catalog archives'],
    defaultProps: {
      currentPage: 2,
      totalPages: 8,
      showPageSize: true,
    },
    propsSchema: [
      { type: 'range', key: 'currentPage', label: 'Current Page', defaultValue: 2, min: 1, max: 8, step: 1 },
      { type: 'range', key: 'totalPages', label: 'Total Pages', defaultValue: 8, min: 3, max: 12, step: 1 },
      { type: 'boolean', key: 'showPageSize', label: 'Show Rows / Page', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A scannable tabular-nums pagination bar anchoring large record collections with predictable navigation.',
      layoutRules: ['Left-align "Showing X–Y of Z" summary; center or right-align Previous, numbered buttons, and Next controls.'],
      visualRules: ['Use `tabular-nums` on every page digit so button widths stay steady as counts change.'],
      interactionRules: ['Scroll collection top gently on page change and disable Previous/Next at range boundaries.'],
      responsiveRules: {
        mobile: 'Collapse numbered buttons to crisp "Page 2 of 8" label flanked by Previous and Next buttons.',
        tablet: 'Display condensed window with ellipsis for skipped ranges.',
        desktop: 'Show full summary, optional page-size select, and clear page buttons.',
      },
      accessibilityRules: ['Wrap in `<nav aria-label="Pagination">` and mark active page with `aria-current="page"`.'],
      implementationNotes: ['Handle out-of-range page numbers gracefully after filter changes by resetting to page 1.'],
      tags: ['wayfinding', 'pagination', 'data'],
    },
  },
];
