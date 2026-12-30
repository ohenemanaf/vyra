import type {
  HciCriterionResult,
  HciEvaluationReport,
} from '@/types/schema';
import type { ResolvedDesignContext } from '@/modules/context-resolver';

function toStatus(score: number): 'pass' | 'caution' | 'fail' {
  if (score >= 82) return 'pass';
  if (score >= 58) return 'caution';
  return 'fail';
}

function toGrade(score: number): HciEvaluationReport['grade'] {
  if (score >= 90) return 'Exemplary';
  if (score >= 76) return 'Strong';
  if (score >= 58) return 'Needs Refinement';
  return 'At Risk';
}

export function evaluateHciPrinciples(
  context: ResolvedDesignContext,
): HciEvaluationReport {
  const { identity, contrast, navigation, components } = context;
  const criteria: HciCriterionResult[] = [];

  // 1. Fitts's Law — Target Ergonomics & Reach
  const primaryBtn = components.buttons.find(
    (b) => b.definition.id === 'btn-solid-primary',
  );
  const btnSize = typeof primaryBtn?.mergedProps.size === 'string'
    ? primaryBtn.mergedProps.size
    : 'md';
  const fullWidthMobile = Boolean(primaryBtn?.mergedProps.fullWidthMobile);
  const navHeight =
    typeof navigation?.mergedProps.heightPx === 'number'
      ? navigation.mergedProps.heightPx
      : 56;

  let fittsScore = 92;
  let fittsNote = `Primary button \`${btnSize}\`, nav bar ${navHeight}px.`;
  let fittsRec = 'Maintain ≥ 40×40px touch hit targets on mobile controls and keep primary actions easy to acquire.';
  if (!primaryBtn) {
    fittsScore = 66;
    fittsNote = 'No primary solid CTA defined.';
    fittsRec = 'Add Solid Primary Action with medium or large target sizing for reliable pointer acquisition.';
  } else if (btnSize === 'sm' && !fullWidthMobile) {
    fittsScore = 70;
    fittsNote = `Small default button (\`sm\`) without mobile full-width expansion.`;
    fittsRec = 'Increase default CTA size to `md` or enable Full-Width on Mobile to satisfy Fitts’s Law.';
  } else if (navHeight < 48) {
    fittsScore = 74;
    fittsNote = `Compact nav height (${navHeight}px) narrows vertical hit area.`;
    fittsRec = 'Use at least 48px–56px navigation bar height for comfortable target acquisition.';
  } else if (btnSize === 'lg' || fullWidthMobile) {
    fittsScore = 98;
    fittsNote = `Generous target geometry (${btnSize}${fullWidthMobile ? ' · full-width mobile' : ''}).`;
  }

  criteria.push({
    id: 'fitts',
    lawName: "Fitts's Law",
    shortLabel: 'Targets',
    score: fittsScore,
    status: toStatus(fittsScore),
    metricLabel: primaryBtn ? `${btnSize.toUpperCase()} · ${navHeight}px nav` : 'No primary CTA',
    summary: fittsNote,
    recommendation: fittsRec,
    targetSection: 'components',
    targetCategory: 'buttons',
    quickFixVariantId: !primaryBtn ? 'btn-solid-primary' : undefined,
  });

  // 2. Hick's Law — Decision Complexity
  const navLinkCount =
    typeof navigation?.mergedProps.linkCount === 'number'
      ? navigation.mergedProps.linkCount
      : 4;
  const heroCount = components.heroes.length;
  const buttonStyleCount = components.buttons.length;

  let hickScore = 94;
  const hickIssues: string[] = [];
  if (navLinkCount >= 6) {
    hickScore -= 24;
    hickIssues.push(`${navLinkCount} top-level nav links (ideal ≤ 5)`);
  }
  if (heroCount > 1) {
    hickScore -= 18;
    hickIssues.push(`${heroCount} simultaneous heroes compete for focus`);
  }
  if (buttonStyleCount > 4) {
    hickScore -= 14;
    hickIssues.push(`${buttonStyleCount} button styles increase visual choice`);
  }
  hickScore = Math.max(35, hickScore);

  criteria.push({
    id: 'hick',
    lawName: "Hick's Law",
    shortLabel: 'Choices',
    score: hickScore,
    status: toStatus(hickScore),
    metricLabel: `${navLinkCount} nav · ${buttonStyleCount} btn`,
    summary:
      hickIssues.length === 0
        ? `Calm choice architecture (${navLinkCount} nav links, ${buttonStyleCount} button styles).`
        : hickIssues.join('; ') + '.',
    recommendation:
      hickIssues.length === 0
        ? 'Keep one dominant primary action per section and progressive disclosure for secondary options.'
        : 'Trim top-level navigation to ≤ 5 items and group extra routes inside dropdowns or drawers.',
    targetSection: navLinkCount >= 6 ? 'navigation' : 'components',
    targetCategory: heroCount > 1 ? 'heroes' : 'buttons',
  });

  // 3. Gestalt Principles — Proximity & Figure-Ground Hierarchy
  const proximityRatio =
    Math.round((identity.spacing.sectionGapPx / Math.max(12, identity.spacing.gutterPx)) * 100) /
    100;
  const scaleRatio = identity.typography.scaleRatio;

  let gestaltScore = 95;
  const gestaltNotes: string[] = [];
  if (proximityRatio < 1.5) {
    gestaltScore -= 30;
    gestaltNotes.push(`tight section/gutter ratio (${proximityRatio}×) weakens grouping`);
  } else if (proximityRatio < 1.9) {
    gestaltScore -= 12;
    gestaltNotes.push(`moderate section/gutter separation (${proximityRatio}×)`);
  }
  if (scaleRatio < 1.15) {
    gestaltScore -= 18;
    gestaltNotes.push(`flat type scale (${scaleRatio}×) softens figure-ground hierarchy`);
  }
  gestaltScore = Math.max(35, gestaltScore);

  criteria.push({
    id: 'gestalt',
    lawName: 'Gestalt Proximity',
    shortLabel: 'Grouping',
    score: gestaltScore,
    status: toStatus(gestaltScore),
    metricLabel: `${proximityRatio}× gap · ${scaleRatio}× type`,
    summary:
      gestaltNotes.length === 0
        ? `Strong spatial grouping (${proximityRatio}× section-to-gutter ratio) and clear ${scaleRatio}× typographic scale.`
        : gestaltNotes.join('; ') + '.',
    recommendation:
      proximityRatio < 1.9
        ? 'Increase Section Gap to at least 2× the grid Gutter so related elements group clearly by proximity.'
        : 'Keep related controls tightly spaced inside cards while separating distinct page regions generously.',
    targetSection: 'identity',
  });

  // 4. Norman's Principles — Visibility, Feedback & Error Prevention
  const hasInteractiveInputs =
    components.forms.length > 0 ||
    components.modals.length > 0 ||
    components.tables.some((t) => t.definition.id === 'table-interactive-actions');
  const hasNotifications = components.notifications.length > 0;
  const hasConfirmOrValidation =
    components.modals.some((m) => m.definition.id === 'modal-centered-confirm') ||
    components.forms.some((f) => f.definition.id === 'form-clean-stacked' || f.definition.id === 'form-split-settings');

  let normanScore = 94;
  let normanSummary = 'Interactive flows provide visible state feedback and clear affordances.';
  let normanRec = 'Confirm user mutations within 150ms and pair destructive actions with safe confirmation dialogs.';
  let normanQuickFix: string | undefined;

  if (hasInteractiveInputs && !hasNotifications) {
    normanScore = 62;
    normanSummary = 'Interactive forms/modals selected without a Notification feedback system.';
    normanRec = 'Add Floating Corner Toast Stack or Top Inline Banner Alert so every action gives clear feedback.';
    normanQuickFix = 'notif-toast-stack';
  } else if (hasInteractiveInputs && !hasConfirmOrValidation) {
    normanScore = 80;
    normanSummary = 'Notification feedback active; consider explicit confirmation dialogs for destructive actions.';
  } else if (!hasInteractiveInputs && !hasNotifications) {
    normanScore = 86;
    normanSummary = 'Lightweight brochure scope; standard hover/active feedback suffices.';
  }

  criteria.push({
    id: 'norman',
    lawName: "Norman's Feedback",
    shortLabel: 'Feedback',
    score: normanScore,
    status: toStatus(normanScore),
    metricLabel: hasNotifications
      ? `${components.notifications.length} feedback pattern${components.notifications.length > 1 ? 's' : ''}`
      : 'No alert pattern',
    summary: normanSummary,
    recommendation: normanRec,
    targetSection: 'components',
    targetCategory: 'notifications',
    quickFixVariantId: normanQuickFix,
  });

  // 5. Miller's Law — Cognitive Chunking
  const megaCols =
    typeof navigation?.mergedProps.columns === 'number'
      ? navigation.mergedProps.columns
      : 3;
  const sidebarGroups =
    navigation?.definition.id === 'nav-sidebar-collapsible'
      ? Boolean(navigation.mergedProps.showGroupLabels)
      : true;
  const cardRowItems = components.cards.length;

  let millerScore = 92;
  const millerIssues: string[] = [];
  if (!sidebarGroups) {
    millerScore -= 18;
    millerIssues.push('sidebar lacks section group labels');
  }
  if (megaCols > 4) {
    millerScore -= 20;
    millerIssues.push(`mega menu spans ${megaCols} columns`);
  }
  if (cardRowItems > 5) {
    millerScore -= 10;
    millerIssues.push(`${cardRowItems} card styles risk visual overload`);
  }
  millerScore = Math.max(40, millerScore);

  criteria.push({
    id: 'miller',
    lawName: "Miller's Law",
    shortLabel: 'Chunking',
    score: millerScore,
    status: toStatus(millerScore),
    metricLabel: sidebarGroups ? 'Grouped cleanly' : 'Ungrouped nav',
    summary:
      millerIssues.length === 0
        ? 'Information architecture chunks controls into digestible scannable groups (≤ 5–7 items per zone).'
        : millerIssues.join('; ') + '.',
    recommendation:
      'Keep form groups, navigation sections, and card rows capped to 3–5 scannable items with clear headings.',
    targetSection: !sidebarGroups ? 'navigation' : 'components',
  });

  // 6. Jakob's Law — Familiar Mental Models
  const hasNav = Boolean(navigation);
  const hasIcons = components.icons.length > 0;
  const hasFooter = components.footers.length > 0;
  const jakobScore =
    (hasNav ? 40 : 0) + (hasIcons ? 25 : 0) + (hasFooter ? 25 : 0) + 10;

  criteria.push({
    id: 'jakob',
    lawName: "Jakob's Law",
    shortLabel: 'Conventions',
    score: jakobScore,
    status: toStatus(jakobScore),
    metricLabel: `${[hasNav, hasIcons, hasFooter].filter(Boolean).length}/3 landmarks`,
    summary:
      jakobScore >= 90
        ? 'Standard header, unified icon language, and closing footer match familiar web mental models.'
        : 'Missing one or more conventional UI landmarks (navigation, icon system, or footer).',
    recommendation:
      'Anchor brand left/center, keep predictable navigation landmarks, and close pages with a clear footer.',
    targetSection: !hasNav ? 'navigation' : 'components',
    targetCategory: !hasIcons ? 'icons' : !hasFooter ? 'footers' : undefined,
    quickFixVariantId: !hasNav
      ? 'nav-minimal-top'
      : !hasIcons
        ? 'icon-minimal-stroke'
        : !hasFooter
          ? 'footer-multi-column'
          : undefined,
  });

  // 7. Inclusive Ergonomics — Readability, Contrast & Reduced Motion
  const basePx = identity.typography.baseSizePx;
  const lineHeight = identity.typography.bodyLineHeight;
  let ergoScore = 96;
  const ergoNotes: string[] = [];
  if (contrast.primaryTextRatio < 4.5) {
    ergoScore -= 45;
    ergoNotes.push(`body contrast ${contrast.primaryTextRatio}:1 below WCAG AA`);
  } else if (contrast.primaryTextRatio < 7) {
    ergoScore -= 8;
    ergoNotes.push(`body contrast meets AA (${contrast.primaryTextRatio}:1)`);
  }
  if (contrast.accentButtonRatio < 4.5) {
    ergoScore -= 18;
    ergoNotes.push(`accent button contrast ${contrast.accentButtonRatio}:1`);
  }
  if (basePx < 14) {
    ergoScore -= 16;
    ergoNotes.push(`base font ${basePx}px is tight for sustained reading`);
  }
  if (lineHeight < 1.45) {
    ergoScore -= 10;
    ergoNotes.push(`tight line-height (${lineHeight})`);
  }
  ergoScore = Math.max(20, ergoScore);

  criteria.push({
    id: 'ergonomics',
    lawName: 'Inclusive Ergonomics',
    shortLabel: 'Legibility',
    score: ergoScore,
    status: toStatus(ergoScore),
    metricLabel: `${contrast.primaryTextRatio}:1 · ${basePx}px`,
    summary:
      ergoNotes.length === 0
        ? `WCAG AAA body legibility (${contrast.primaryTextRatio}:1), ${basePx}px base, ${lineHeight} leading.`
        : ergoNotes.join('; ') + '.',
    recommendation:
      'Maintain ≥ 14–16px body text, ≥ 1.5 line-height, WCAG AA+ contrast, and full `prefers-reduced-motion` support.',
    targetSection: 'identity',
  });

  // 8. Tesler's Law — Conservation of Complexity
  const hasCommandPalette =
    navigation?.definition.id === 'nav-command-bar' ||
    components.modals.some((m) => m.definition.id === 'modal-command-palette');
  const disclosureMode = context.project.experienceConfig?.progressiveDisclosure ?? 'balanced';
  const complexityCount = components.forms.length + components.tables.length;
  let teslerScore = 90;
  let teslerSummary = 'Inherent complexity is absorbed cleanly through sensible defaults and progressive disclosure.';
  if (disclosureMode === 'open' && complexityCount >= 3 && !hasCommandPalette) {
    teslerScore = 66;
    teslerSummary = 'High workflow complexity exposed upfront without progressive disclosure or ⌘K shortcuts.';
  } else if (hasCommandPalette && disclosureMode !== 'open') {
    teslerScore = 96;
    teslerSummary = 'Smart defaults, progressive disclosure, and ⌘K command discovery absorb system complexity.';
  }

  criteria.push({
    id: 'tesler',
    lawName: "Tesler's Law",
    shortLabel: 'Complexity',
    score: teslerScore,
    status: toStatus(teslerScore),
    metricLabel: `${disclosureMode}${hasCommandPalette ? ' · ⌘K' : ''}`,
    summary: teslerSummary,
    recommendation:
      'Shift complexity from users to smart defaults, blueprint presets, and on-demand drawers rather than crowded forms.',
    targetSection: 'experience',
  });

  // 9. Peak-End Rule — Memorable Finish & Closure
  const hasFinalCta = (components.sections ?? []).some((s) => s.definition.id === 'sec-final-cta');
  const peakScore =
    (hasNotifications ? 45 : 15) +
    (hasFooter ? 35 : 10) +
    (hasFinalCta ? 20 : 12);

  criteria.push({
    id: 'peak-end',
    lawName: 'Peak-End Rule',
    shortLabel: 'Closure',
    score: Math.min(100, peakScore),
    status: toStatus(Math.min(100, peakScore)),
    metricLabel: `${hasNotifications ? 'Feedback' : 'No toast'} · ${hasFooter ? 'Footer' : 'No footer'}`,
    summary:
      peakScore >= 85
        ? 'Completion feedback and closing landmarks leave users with a calm, reassuring finish.'
        : 'Add clear completion feedback (toast/confirmation) and a grounded closing footer or final CTA.',
    recommendation:
      'Celebrate completed actions calmly with clear confirmation feedback and close pages decisively.',
    targetSection: !hasNotifications ? 'components' : 'experience',
    targetCategory: !hasNotifications ? 'notifications' : undefined,
    quickFixVariantId: !hasNotifications ? 'notif-toast-stack' : undefined,
  });

  const overallScore = Math.round(
    criteria.reduce((sum, c) => sum + c.score, 0) / criteria.length,
  );

  const promptDirectives = [
    `**Fitts's Law (Target Ergonomics):** Size interactive controls comfortably (≥ 40×40px touch hit areas on mobile, default primary button \`${btnSize}\`, nav bar \`${navHeight}px\`) and keep primary actions near natural focus flow.`,
    `**Hick's Law (Choice Restraint):** Limit top-level navigation to ≤ 5 crisp items (currently ${navLinkCount}) and expose at most one dominant primary CTA per viewport region; disclose advanced options progressively.`,
    `**Gestalt Proximity & Hierarchy:** Preserve a \`${proximityRatio}×\` section-to-gutter ratio (\`${identity.spacing.sectionGapPx}px\` section rhythm vs \`${identity.spacing.gutterPx}px\` internal gutter) and \`${scaleRatio}×\` modular type scale so related controls group perceptually without extra boxes.`,
    `**Norman's Feedback & Error Prevention:** Acknowledge user actions immediately (< 150ms visual response), validate forms inline on blur/change, provide undo/reset paths where feasible, and guard destructive actions with explicit confirmation dialogs (default focus on Cancel).`,
    `**Miller's Law (Cognitive Chunking):** Organize navigation, settings, and card grids into labeled chunks of 3–5 scannable items with concise hierarchy.`,
    `**Jakob's Law (Conventional Mental Models):** Follow established web conventions — predictable header/footer landmarks, consistent vector icon metaphors, native scroll/keyboard behaviors, and recognizable \`⌘K\` / \`Esc\` patterns.`,
    `**Inclusive Ergonomics:** Maintain \`${basePx}px\` minimum body size, \`${lineHeight}\` line-height, visible \`:focus-visible\` rings, and respect \`prefers-reduced-motion: reduce\`.`,
    `**Tesler's Law (Conservation of Complexity):** Absorb configuration complexity inside smart defaults, presets, and progressive disclosure (${disclosureMode}).`,
    `**Peak-End Rule:** Provide reassuring, immediate closure on key workflows (save/export confirmation) and anchor page ends cleanly.`,
  ];

  return {
    overallScore,
    grade: toGrade(overallScore),
    criteria,
    promptDirectives,
  };
}
