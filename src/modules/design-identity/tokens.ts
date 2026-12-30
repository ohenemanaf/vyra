import type {
  DesignIdentity,
  RadiusConfig,
  ShadowConfig,
  SpacingConfig,
  TypographyConfig,
} from '@/types/schema';

export interface TypeScaleStep {
  token: string;
  label: string;
  px: number;
  rem: number;
  lineHeight: number;
}

export interface SpacingScaleStep {
  token: string;
  px: number;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return { r, g, b };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

function channelToLinear(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5;
  return (
    0.2126 * channelToLinear(rgb.r) +
    0.7152 * channelToLinear(rgb.g) +
    0.0722 * channelToLinear(rgb.b)
  );
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export type WcagRating = 'AAA' | 'AA' | 'AA Large' | 'Fail';

export function getWcagRating(ratio: number): WcagRating {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}

export function isColorDark(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.42;
}

export function darkenHex(hex: string, amount = 0.12): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const f = Math.max(0, 1 - amount);
  const r = Math.round(rgb.r * f)
    .toString(16)
    .padStart(2, '0');
  const g = Math.round(rgb.g * f)
    .toString(16)
    .padStart(2, '0');
  const b = Math.round(rgb.b * f)
    .toString(16)
    .padStart(2, '0');
  return `#${r}${g}${b}`;
}

export function pickReadableForeground(bgHex: string): string {
  const darkContrast = getContrastRatio(bgHex, '#111113');
  const lightContrast = getContrastRatio(bgHex, '#FFFFFF');
  return lightContrast >= darkContrast ? '#FFFFFF' : '#111113';
}

export function roundPx(val: number): number {
  return Math.round(val * 10) / 10;
}

export function computeTypeScale(typography: TypographyConfig): TypeScaleStep[] {
  const base = typography.baseSizePx;
  const r = typography.scaleRatio;
  const steps: Array<{ token: string; label: string; exp: number; lineHeight: number }> = [
    { token: 'display', label: 'Display', exp: 4, lineHeight: 1.06 },
    { token: 'h1', label: 'Heading 1', exp: 3, lineHeight: 1.12 },
    { token: 'h2', label: 'Heading 2', exp: 2, lineHeight: 1.18 },
    { token: 'h3', label: 'Heading 3', exp: 1.35, lineHeight: 1.26 },
    { token: 'h4', label: 'Heading 4', exp: 0.75, lineHeight: 1.34 },
    { token: 'body', label: 'Body', exp: 0, lineHeight: typography.bodyLineHeight },
    { token: 'sm', label: 'Small', exp: -0.6, lineHeight: 1.45 },
    { token: 'xs', label: 'Caption', exp: -1.1, lineHeight: 1.4 },
  ];

  return steps.map((s) => {
    const rawPx = base * Math.pow(r, s.exp);
    const px = Math.max(11, Math.round(rawPx * 10) / 10);
    return {
      token: s.token,
      label: s.label,
      px,
      rem: Math.round((px / 16) * 1000) / 1000,
      lineHeight: s.lineHeight,
    };
  });
}

export function computeSpacingScale(spacing: SpacingConfig): SpacingScaleStep[] {
  const u = spacing.baseUnitPx;
  const densityMultiplier =
    spacing.density === 'compact' ? 0.85 : spacing.density === 'spacious' ? 1.25 : 1;

  const mult = (factor: number) => Math.max(2, Math.round(u * factor * densityMultiplier));

  return [
    { token: 'xs', px: mult(1) },
    { token: 'sm', px: mult(2) },
    { token: 'md', px: mult(4) },
    { token: 'lg', px: mult(6) },
    { token: 'xl', px: mult(9) },
    { token: '2xl', px: mult(14) },
    { token: 'section', px: spacing.sectionGapPx },
  ];
}

export function buildRadiusConfig(preset: RadiusConfig['preset']): RadiusConfig {
  switch (preset) {
    case 'none':
      return { preset, sm: 0, md: 0, lg: 0, xl: 0, button: 0, card: 0, input: 0, badge: 0 };
    case 'subtle':
      return { preset, sm: 2, md: 4, lg: 6, xl: 8, button: 4, card: 6, input: 4, badge: 3 };
    case 'rounded':
      return { preset, sm: 6, md: 10, lg: 14, xl: 20, button: 10, card: 14, input: 10, badge: 999 };
    case 'pill':
      return { preset, sm: 8, md: 14, lg: 20, xl: 28, button: 999, card: 20, input: 999, badge: 999 };
  }
}

export function buildShadowConfig(
  style: ShadowConfig['style'],
  colorMode: 'light' | 'dark' = 'light',
): ShadowConfig {
  const isDark = colorMode === 'dark';
  switch (style) {
    case 'flat':
      return { style, sm: 'none', md: 'none', lg: 'none' };
    case 'subtle':
      return isDark
        ? {
            style,
            sm: '0 1px 2px rgba(0, 0, 0, 0.45)',
            md: '0 4px 12px rgba(0, 0, 0, 0.48)',
            lg: '0 12px 32px rgba(0, 0, 0, 0.56)',
          }
        : {
            style,
            sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
            md: '0 4px 14px rgba(0, 0, 0, 0.07)',
            lg: '0 14px 36px rgba(0, 0, 0, 0.1)',
          };
    case 'layered':
      return isDark
        ? {
            style,
            sm: '0 1px 2px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.04)',
            md: '0 6px 16px rgba(0, 0, 0, 0.46), 0 2px 4px rgba(0, 0, 0, 0.35)',
            lg: '0 20px 44px rgba(0, 0, 0, 0.6), 0 4px 12px rgba(0, 0, 0, 0.4)',
          }
        : {
            style,
            sm: '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06)',
            md: '0 8px 20px rgba(15, 23, 42, 0.07), 0 2px 6px rgba(15, 23, 42, 0.04)',
            lg: '0 22px 48px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(15, 23, 42, 0.06)',
          };
    case 'crisp-offset':
      return isDark
        ? {
            style,
            sm: '2px 2px 0px rgba(255, 255, 255, 0.28)',
            md: '4px 4px 0px rgba(255, 255, 255, 0.32)',
            lg: '6px 6px 0px rgba(255, 255, 255, 0.38)',
          }
        : {
            style,
            sm: '2px 2px 0px rgba(10, 10, 10, 0.9)',
            md: '4px 4px 0px rgba(10, 10, 10, 0.9)',
            lg: '6px 6px 0px rgba(10, 10, 10, 0.9)',
          };
  }
}

export function buildPreviewCssVariables(identity: DesignIdentity): Record<string, string> {
  const { palette, typography, spacing, radius, shadow, layout } = identity;
  const typeScale = computeTypeScale(typography);
  const spaceScale = computeSpacingScale(spacing);

  const typeMap = Object.fromEntries(typeScale.map((s) => [s.token, s]));
  const spaceMap = Object.fromEntries(spaceScale.map((s) => [s.token, s]));

  const containerMax =
    layout.pageWidth === 'fluid'
      ? '100%'
      : layout.pageWidth === 'narrow-editorial'
        ? '860px'
        : `${spacing.containerMaxWidthPx}px`;

  return {
    '--vp-bg': palette.background,
    '--vp-surface': palette.surface,
    '--vp-surface-subtle': palette.surfaceSubtle,
    '--vp-border': palette.border,
    '--vp-border-strong': palette.borderStrong,
    '--vp-text': palette.textPrimary,
    '--vp-text-secondary': palette.textSecondary,
    '--vp-text-muted': palette.textMuted,
    '--vp-accent': palette.accent,
    '--vp-accent-hover': palette.accentHover,
    '--vp-accent-fg': palette.accentForeground,
    '--vp-success': palette.success,
    '--vp-warning': palette.warning,
    '--vp-danger': palette.danger,
    '--vp-info': palette.info,

    '--vp-font-heading': typography.headingFont,
    '--vp-font-body': typography.bodyFont,
    '--vp-font-mono': typography.monoFont,
    '--vp-heading-weight': String(typography.headingWeight),
    '--vp-body-weight': String(typography.bodyWeight),
    '--vp-heading-tracking': `${typography.headingTracking}em`,
    '--vp-body-lh': String(typography.bodyLineHeight),
    '--vp-text-display': `${typeMap.display.px}px`,
    '--vp-text-h1': `${typeMap.h1.px}px`,
    '--vp-text-h2': `${typeMap.h2.px}px`,
    '--vp-text-h3': `${typeMap.h3.px}px`,
    '--vp-text-h4': `${typeMap.h4.px}px`,
    '--vp-text-body': `${typeMap.body.px}px`,
    '--vp-text-sm': `${typeMap.sm.px}px`,
    '--vp-text-xs': `${typeMap.xs.px}px`,

    '--vp-space-xs': `${spaceMap.xs.px}px`,
    '--vp-space-sm': `${spaceMap.sm.px}px`,
    '--vp-space-md': `${spaceMap.md.px}px`,
    '--vp-space-lg': `${spaceMap.lg.px}px`,
    '--vp-space-xl': `${spaceMap.xl.px}px`,
    '--vp-space-2xl': `${spaceMap['2xl'].px}px`,
    '--vp-section-gap': `${spacing.sectionGapPx}px`,
    '--vp-gutter': `${spacing.gutterPx}px`,
    '--vp-container-max': containerMax,

    '--vp-radius-sm': `${radius.sm}px`,
    '--vp-radius-md': `${radius.md}px`,
    '--vp-radius-lg': `${radius.lg}px`,
    '--vp-radius-xl': `${radius.xl}px`,
    '--vp-radius-button': `${radius.button}px`,
    '--vp-radius-card': `${radius.card}px`,
    '--vp-radius-input': `${radius.input}px`,
    '--vp-radius-badge': `${radius.badge}px`,

    '--vp-shadow-sm': shadow.sm,
    '--vp-shadow-md': shadow.md,
    '--vp-shadow-lg': shadow.lg,
    '--vp-card-shadow':
      layout.surfaceStrategy === 'elevated-cards' ? shadow.md : shadow.sm,
    '--vp-card-bg':
      layout.surfaceStrategy === 'tonal-surfaces'
        ? palette.surfaceSubtle
        : palette.surface,
    '--vp-card-border':
      layout.surfaceStrategy === 'tonal-surfaces' ? 'transparent' : palette.border,
  };
}

export function buildCssCustomPropertiesBlock(identity: DesignIdentity): string {
  const vars = buildPreviewCssVariables(identity);
  const lines = Object.entries(vars)
    .filter(([key]) => !key.startsWith('--vp-card-'))
    .map(([key, value]) => `  ${key}: ${value};`);
  return `:root {\n${lines.join('\n')}\n}`;
}

export function getShortFontName(fontStack: string): string {
  const first = fontStack.split(',')[0]?.trim() ?? fontStack;
  return first.replace(/^["']|["']$/g, '');
}
