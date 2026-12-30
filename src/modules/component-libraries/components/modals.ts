import type { ComponentVariantDefinition } from '@/types/schema';

export const MODAL_VARIANTS: ComponentVariantDefinition[] = [
  {
    id: 'modal-centered-confirm',
    category: 'modals',
    name: 'Centered Confirmation Dialog',
    description: 'Focused compact modal dialog clarifying high-stakes decisions with clear headline, consequence note, and decisive actions.',
    bestFor: ['Delete confirmations', 'Discard edits', 'Critical approvals'],
    defaultProps: {
      title: 'Delete project configuration?',
      confirmLabel: 'Delete Project',
      destructive: true,
      showIcon: true,
    },
    propsSchema: [
      { type: 'text', key: 'title', label: 'Dialog Title', defaultValue: 'Delete project configuration?' },
      { type: 'text', key: 'confirmLabel', label: 'Confirm Button Text', defaultValue: 'Delete Project' },
      { type: 'boolean', key: 'destructive', label: 'Destructive Danger Tone', defaultValue: true },
      { type: 'boolean', key: 'showIcon', label: 'Show Alert Icon Badge', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A concise, focused confirmation dialog designed to prevent accidental destructive actions with unambiguous button labeling.',
      layoutRules: ['Constrain width to `max-width: 420px`, centered vertically and horizontally with 16px safe viewport margin.'],
      visualRules: ['Backdrop scrim `rgba(0,0,0,0.32)` with subtle blur; panel uses `--vp-surface`, `--vp-radius-xl`, and `--vp-shadow-lg`.'],
      interactionRules: ['Open with fast scale-up (`0.96 -> 1`) + fade (180ms); dismiss via Cancel, `Escape`, or backdrop click (unless busy).'],
      responsiveRules: {
        mobile: 'Render near bottom or centered with comfortable side margins and full-width stacked action buttons.',
        tablet: 'Maintain centered 420px dialog silhouette.',
        desktop: 'Right-align footer buttons (`Cancel` left, `Confirm` right).',
      },
      accessibilityRules: ['Use `role="alertdialog"`, `aria-modal="true"`, `aria-labelledby`, trap focus inside, and return focus on close.'],
      implementationNotes: ['Default focus to Cancel on destructive confirmations to prevent accidental `Enter` deletion.'],
      dependencies: [
        { targetCategory: 'buttons', kind: 'required', reason: 'Dialog footer uses Outlined cancel and Solid/Danger confirm buttons.' },
      ],
      tags: ['confirm', 'dialog', 'destructive'],
    },
  },
  {
    id: 'modal-config-form',
    category: 'modals',
    name: 'Configuration Form Modal',
    description: 'Medium-width structured dialog with pinned header, scrollable form body, and anchored save/cancel footer.',
    bestFor: ['Create new item', 'Quick edit', 'Invite flow'],
    defaultProps: {
      title: 'Create New Project',
      submitLabel: 'Create Project',
      showDescription: true,
    },
    propsSchema: [
      { type: 'text', key: 'title', label: 'Modal Heading', defaultValue: 'Create New Project' },
      { type: 'text', key: 'submitLabel', label: 'Primary Action Label', defaultValue: 'Create Project' },
      { type: 'boolean', key: 'showDescription', label: 'Show Subtitle Line', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A versatile structured form modal handling quick creation and editing without pulling users away from their current context.',
      layoutRules: ['Use `max-width: 540px`, `max-height: 85dvh`, flex-column layout with sticky header/footer and scrollable body.'],
      visualRules: ['Separate header and footer softly with 1px `--vp-border` dividers when content scrolls.'],
      interactionRules: ['Autofocus the first text field upon opening and warn before discarding unsaved edits.'],
      responsiveRules: {
        mobile: 'Expand to full-width bottom sheet or near-fullscreen view for generous keyboard room.',
        tablet: 'Keep crisp centered modal with 24px viewport buffer.',
        desktop: 'Clean centered 520px–560px dialog with balanced internal padding.',
      },
      accessibilityRules: ['Use `role="dialog"`, `aria-modal="true"`, proper `<label>` associations, and full Escape-key handling.'],
      implementationNotes: ['Reset internal validation state cleanly each time the modal re-opens.'],
      dependencies: [
        { targetCategory: 'forms', kind: 'required', reason: 'Modal body uses stacked Form field layout and validation rules.' },
        { targetCategory: 'buttons', kind: 'required', reason: 'Footer actions consume Button variants.' },
      ],
      tags: ['form', 'modal', 'create'],
    },
  },
  {
    id: 'modal-slide-over',
    category: 'modals',
    name: 'Slide-Over Inspector Drawer',
    description: 'Full-height right-edge panel enabling detailed inspection or editing while keeping underlying workspace context visible.',
    bestFor: ['Record details', 'Property editors', 'Activity logs'],
    defaultProps: {
      title: 'Component Specification',
      width: 'md',
      showFooterActions: true,
    },
    propsSchema: [
      { type: 'text', key: 'title', label: 'Drawer Title', defaultValue: 'Component Specification' },
      {
        type: 'segmented',
        key: 'width',
        label: 'Panel Width',
        defaultValue: 'md',
        options: [
          { value: 'sm', label: 'SM' },
          { value: 'md', label: 'MD' },
          { value: 'lg', label: 'LG' },
        ],
      },
      { type: 'boolean', key: 'showFooterActions', label: 'Sticky Footer Actions', defaultValue: true },
    ],
    promptSpec: {
      summary: 'An architectural right-hand slide-over drawer suited for rich inspection panels, metadata editing, and contextual details.',
      layoutRules: ['Anchor `inset-block: 0; right: 0` with configurable width (`sm: 380px`, `md: 460px`, `lg: 580px`).'],
      visualRules: ['Use `--vp-surface`, 1px left `--vp-border`, and subtle directional `--vp-shadow-lg`.'],
      interactionRules: ['Slide smoothly from `translateX(100%)` to `0` (`220ms cubic-bezier(0.22, 1, 0.36, 1)`).'],
      responsiveRules: {
        mobile: 'Span 100% viewport width as a clean detail screen with explicit close/back arrow.',
        tablet: 'Cap width at `min(460px, 85vw)`.',
        desktop: 'Keep left edge of underlying page visible beneath subtle translucent scrim.',
      },
      accessibilityRules: ['Trap focus while open, lock background scroll, and restore focus to trigger row on dismiss.'],
      implementationNotes: ['Keep header close button always visible even when body scrolls extensively.'],
      dependencies: [
        { targetCategory: 'icons', kind: 'required', reason: 'Close icon and header metadata actions use uniform icons.' },
      ],
      tags: ['drawer', 'inspector', 'slide-over'],
    },
  },
  {
    id: 'modal-command-palette',
    category: 'modals',
    name: 'Command Palette (⌘K) Overlay',
    description: 'Fast keyboard-driven launcher combining live search input, grouped commands, keyboard hints, and zero-latency selection.',
    bestFor: ['Developer tools', 'Power-user SaaS', 'Quick navigation'],
    defaultProps: {
      placeholder: 'Type a command or search pages…',
      showKeyHints: true,
      showGroupLabels: true,
    },
    propsSchema: [
      { type: 'text', key: 'placeholder', label: 'Search Placeholder', defaultValue: 'Type a command or search pages…' },
      { type: 'boolean', key: 'showKeyHints', label: 'Show Footer Key Hints', defaultValue: true },
      { type: 'boolean', key: 'showGroupLabels', label: 'Show Category Headings', defaultValue: true },
    ],
    promptSpec: {
      summary: 'A spotlight-style keyboard launcher anchoring global search, quick navigation, and power-user actions behind `⌘K`.',
      layoutRules: ['Anchor slightly above vertical center (`top: 14vh`), `max-width: 580px`, capped scrollable result list (`max-height: 360px`).'],
      visualRules: ['Style with `--vp-surface`, 1px `--vp-border-strong`, `--vp-radius-xl`, and crisp `--vp-shadow-lg`.', 'Highlight active keyboard-selected row using `--vp-surface-subtle` and subtle left accent marker.'],
      interactionRules: ['Support `ArrowUp`/`ArrowDown` wrapping selection, `Enter` execute, live fuzzy filtering, and `Escape` dismiss.'],
      responsiveRules: {
        mobile: 'Anchor near top edge with 12px horizontal margin and hide desktop shortcut footer hints.',
        tablet: 'Centered near upper third with touch-friendly 44px row height.',
        desktop: 'Show full keyboard legend (`↑↓ Navigate · ↵ Select · Esc Close`) in compact bottom strip.',
      },
      accessibilityRules: ['Implement ARIA combobox pattern (`role="combobox"`, `aria-activedescendant`, `role="listbox"`).'],
      implementationNotes: ['Trigger globally via `Cmd+K` (macOS) / `Ctrl+K` (Windows/Linux) while ignoring key presses inside conflicting inputs if needed.'],
      dependencies: [
        { targetCategory: 'icons', kind: 'required', reason: 'Every command row pairs a crisp category icon.' },
      ],
      tags: ['command', 'spotlight', 'keyboard'],
    },
  },
];
