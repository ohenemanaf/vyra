import type {
  ColorPaletteTokens,
  DesignReferenceItem,
  ReferenceElementTag,
} from '@/types/schema';
import {
  darkenHex,
  getContrastRatio,
  hexToRgb,
  pickReadableForeground,
} from '@/modules/design-identity/tokens';

export interface ReferenceElementOption {
  id: ReferenceElementTag;
  label: string;
  shortLabel: string;
}

export const REFERENCE_ELEMENT_OPTIONS: ReferenceElementOption[] = [
  { id: 'navigation', label: 'Navigation', shortLabel: 'Nav' },
  { id: 'hero', label: 'Hero Section', shortLabel: 'Hero' },
  { id: 'dashboard-layout', label: 'Dashboard Layout', shortLabel: 'Dashboard' },
  { id: 'cards', label: 'Cards & Surfaces', shortLabel: 'Cards' },
  { id: 'typography', label: 'Typography', shortLabel: 'Type' },
  { id: 'color-atmosphere', label: 'Color Atmosphere', shortLabel: 'Color' },
  { id: 'motion', label: 'Motion & Rhythm', shortLabel: 'Motion' },
  { id: 'forms', label: 'Forms & Inputs', shortLabel: 'Forms' },
];

export const INSPIRATION_MODE_LABELS: Record<
  NonNullable<DesignReferenceItem['inspirationMode']>,
  string
> = {
  'structural-rhythm': 'Structural Rhythm',
  'visual-mood': 'Visual Mood',
  'interaction-cue': 'Interaction Cue',
};

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbDistance(
  a: { r: number; g: number; b: number },
  b: { r: number; g: number; b: number },
): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function getSaturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  if (max === min) return 0;
  const d = max - min;
  const l = (max + min) / 2;
  return l > 0.5 ? d / (2 - max - min) : d / (max + min);
}

function getLightness(r: number, g: number, b: number): number {
  return (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
}

/**
 * Pure deterministic RGB palette quantizer (zero DOM dependencies).
 * Expects RGBA stride-4 pixel arrays (Uint8ClampedArray or number[]).
 */
export function extractPaletteFromRgbSamples(
  pixels: Uint8ClampedArray | number[],
  maxColors = 5,
): string[] {
  const buckets = new Map<number, { rSum: number; gSum: number; bSum: number; count: number }>();
  const len = pixels.length;

  for (let i = 0; i + 3 < len; i += 4) {
    const a = pixels[i + 3];
    if (a < 128) continue;
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const existing = buckets.get(key);
    if (existing) {
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.count += 1;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
  }

  if (buckets.size === 0) return [];

  const candidates = Array.from(buckets.values())
    .map((entry) => {
      const r = entry.rSum / entry.count;
      const g = entry.gSum / entry.count;
      const b = entry.bSum / entry.count;
      const sat = getSaturation(r, g, b);
      const light = getLightness(r, g, b);
      const isExtremeNeutral = sat < 0.08 && (light > 0.94 || light < 0.06);
      const weight = entry.count * (1 + sat * 0.45) * (isExtremeNeutral ? 0.65 : 1);
      return { r, g, b, count: entry.count, weight };
    })
    .sort((a, b) => b.weight - a.weight);

  const selected: Array<{ r: number; g: number; b: number }> = [];
  for (const cand of candidates) {
    if (selected.length >= maxColors) break;
    if (selected.every((s) => rgbDistance(s, cand) >= 38)) {
      selected.push({ r: cand.r, g: cand.g, b: cand.b });
    }
  }

  // Fill remaining slots with slightly relaxed threshold if image has subtle tones
  if (selected.length < maxColors) {
    for (const cand of candidates) {
      if (selected.length >= maxColors) break;
      if (selected.every((s) => rgbDistance(s, cand) >= 18)) {
        selected.push({ r: cand.r, g: cand.g, b: cand.b });
      }
    }
  }

  return selected.map((c) => rgbToHex(c.r, c.g, c.b));
}

/**
 * Local-only HTML5 Canvas screenshot compressor + palette extractor.
 * Never makes any network requests.
 */
export async function extractColorsAndCompressImage(
  file: File | Blob,
): Promise<{ imageDataUrl: string; extractedColors: string[] }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image file locally.'));
      el.src = objectUrl;
    });

    const maxWidth = 640;
    const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable.');
    }

    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    const extractedColors = extractPaletteFromRgbSamples(imageData.data, 5);
    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.78);

    return { imageDataUrl, extractedColors };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function blendHex(baseHex: string, tintHex: string, ratio: number): string {
  const base = hexToRgb(baseHex);
  const tint = hexToRgb(tintHex);
  if (!base || !tint) return baseHex;
  const r = base.r * (1 - ratio) + tint.r * ratio;
  const g = base.g * (1 - ratio) + tint.g * ratio;
  const b = base.b * (1 - ratio) + tint.b * ratio;
  return rgbToHex(r, g, b);
}

/**
 * Picks the strongest brand accent from extracted hex swatches and computes
 * accessible accentHover + accentForeground tokens.
 */
export function suggestPalettePatchFromSwatches(
  swatches: string[],
  colorMode: 'light' | 'dark' = 'light',
): Partial<ColorPaletteTokens> {
  const valid = swatches
    .map((hex) => hex.trim().toUpperCase())
    .filter((hex) => /^#[0-9A-F]{6}$/.test(hex));

  if (valid.length === 0) return {};

  const scored = valid
    .map((hex) => {
      const rgb = hexToRgb(hex)!;
      const sat = getSaturation(rgb.r, rgb.g, rgb.b);
      const light = getLightness(rgb.r, rgb.g, rgb.b);
      const midBonus = 1 - Math.abs(light - 0.5) * 1.4;
      const usability = light > 0.12 && light < 0.9 ? 1 : 0.35;
      return { hex, score: (sat * 1.5 + Math.max(0, midBonus) * 0.6) * usability };
    })
    .sort((a, b) => b.score - a.score);

  const accent = scored[0].hex;
  const accentHover = darkenHex(accent, 0.14).toUpperCase();
  const accentForeground = pickReadableForeground(accent);

  const patch: Partial<ColorPaletteTokens> = {
    accent,
    accentHover,
    accentForeground,
  };

  if (colorMode === 'light') {
    const softTint = blendHex('#F9F9F8', accent, 0.06);
    if (getContrastRatio('#1A1C1E', softTint) >= 12) {
      patch.surfaceSubtle = softTint;
    }
  }

  return patch;
}

export interface VisualDirectionSynthesis {
  elementMap: Array<{
    element: ReferenceElementTag;
    label: string;
    sources: string[];
  }>;
  combinedPalette: string[];
  summarySentence: string;
}

export function synthesizeVisualDirection(
  references: DesignReferenceItem[],
): VisualDirectionSynthesis {
  const map = new Map<ReferenceElementTag, string[]>();
  const paletteSet = new Set<string>();

  for (const ref of references) {
    const label = ref.title.trim() || ref.sourceHint.trim() || 'Reference';
    for (const el of ref.borrowedElements ?? []) {
      const existing = map.get(el) ?? [];
      if (!existing.includes(label)) {
        existing.push(label);
        map.set(el, existing);
      }
    }
    for (const hex of ref.extractedColors ?? []) {
      const upper = hex.trim().toUpperCase();
      if (/^#[0-9A-F]{6}$/.test(upper) && paletteSet.size < 12) {
        paletteSet.add(upper);
      }
    }
  }

  const elementMap = REFERENCE_ELEMENT_OPTIONS.filter((opt) => map.has(opt.id)).map((opt) => ({
    element: opt.id,
    label: opt.label,
    sources: map.get(opt.id) ?? [],
  }));

  const combinedPalette = Array.from(paletteSet);

  let summarySentence = '';
  if (elementMap.length > 0) {
    const clauses = elementMap.map(
      (entry) => `${entry.label} from ${entry.sources.join(' & ')}`,
    );
    const joined =
      clauses.length === 1
        ? clauses[0]
        : `${clauses.slice(0, -1).join(', ')}, and ${clauses[clauses.length - 1]}`;
    summarySentence = `Borrowing ${joined} — synthesized into an original system governed by your VYRA design tokens.`;
  } else if (references.length > 0) {
    summarySentence = `Synthesizing visual rhythm and restraint across ${references.length} saved ${references.length === 1 ? 'reference' : 'references'} — tag specific elements to guide AI layout decisions precisely.`;
  }

  return {
    elementMap,
    combinedPalette,
    summarySentence,
  };
}
