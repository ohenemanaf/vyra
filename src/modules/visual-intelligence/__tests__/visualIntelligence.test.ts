import { describe, expect, it } from 'vitest';
import type { DesignReferenceItem, ProjectRecord } from '@/types/schema';
import {
  extractPaletteFromRgbSamples,
  suggestPalettePatchFromSwatches,
  synthesizeVisualDirection,
} from '@/modules/visual-intelligence';
import { getContrastRatio } from '@/modules/design-identity/tokens';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import {
  DEFAULT_ARCHITECTURE_CONFIG,
  DEFAULT_EXPERIENCE_CONFIG,
  normalizeProjectRecord,
} from '@/modules/architecture-engine';
import { cloneIdentity, getPersonalityById } from '@/modules/design-identity/presets';
import { createEmptySelectedComponents, makeInstance } from '@/modules/storage/seedData';

function pushColor(buf: number[], r: number, g: number, b: number, count: number, a = 255) {
  for (let i = 0; i < count; i++) {
    buf.push(r, g, b, a);
  }
}

function makeFixture(references: DesignReferenceItem[]): ProjectRecord {
  const now = Date.now();
  const selected = createEmptySelectedComponents();
  const btn = makeInstance('btn-solid-primary');
  if (btn && btn.category !== 'navigation') selected[btn.category].push(btn);

  return normalizeProjectRecord({
    id: 'vis_test_proj',
    name: 'Visual Studio Fixture',
    description: 'Testing visual intelligence synthesis.',
    metadata: {
      targetStack: 'React, TypeScript, Tailwind CSS',
      domain: 'SaaS',
      audience: 'Product designers',
      goals: 'Cohesive original visual system',
      notes: '',
    },
    designIdentity: cloneIdentity(getPersonalityById('clearspace-calm').identity),
    selectedNavigation: makeInstance('nav-minimal-top', { brandName: 'Studio' }),
    selectedComponents: selected,
    experienceConfig: {
      ...DEFAULT_EXPERIENCE_CONFIG,
      enabledHeuristics: [...DEFAULT_EXPERIENCE_CONFIG.enabledHeuristics],
      motionConfig: {
        ...DEFAULT_EXPERIENCE_CONFIG.motionConfig,
        enabledPatterns: [...DEFAULT_EXPERIENCE_CONFIG.motionConfig.enabledPatterns],
        signatureAnimations: [...(DEFAULT_EXPERIENCE_CONFIG.motionConfig.signatureAnimations ?? [])],
      },
    },
    architectureConfig: {
      ...DEFAULT_ARCHITECTURE_CONFIG,
      securityControls: { ...DEFAULT_ARCHITECTURE_CONFIG.securityControls },
      performanceTargets: { ...DEFAULT_ARCHITECTURE_CONFIG.performanceTargets },
      testingSuite: { ...DEFAULT_ARCHITECTURE_CONFIG.testingSuite },
    },
    tasteBrief: {
      moodKeywords: ['Calm', 'Architectural'],
      originalityRule: 'Take inspiration, never copy.',
      antiPatterns: ['Excessive gradients'],
      references,
    },
    customPromptOverride: null,
    promptEditedAt: null,
    createdAt: now,
    updatedAt: now,
  });
}

describe('Visual Intelligence Engine', () => {
  it('extracts distinct dominant hex swatches and deduplicates near-identical shades', () => {
    const pixels: number[] = [];
    pushColor(pixels, 101, 87, 232, 60); // VYRA violet
    pushColor(pixels, 103, 88, 230, 50); // near-identical violet -> should collapse
    pushColor(pixels, 47, 122, 93, 45); // Clearspace sage green
    pushColor(pixels, 26, 28, 30, 40); // Deep ink
    pushColor(pixels, 249, 249, 248, 35); // Alabaster
    pushColor(pixels, 255, 0, 0, 30, 0); // Transparent -> ignored

    const swatches = extractPaletteFromRgbSamples(new Uint8ClampedArray(pixels), 4);
    expect(swatches.length).toBeGreaterThanOrEqual(3);
    expect(swatches.length).toBeLessThanOrEqual(4);
    expect(swatches.some((h) => h.startsWith('#6'))).toBe(true); // violet family
    expect(swatches.some((h) => h.startsWith('#2F'))).toBe(true); // sage green
    expect(swatches.every((h) => h !== '#FF0000')).toBe(true); // transparent ignored
  });

  it('picks a saturated brand accent and guarantees readable WCAG contrast foreground', () => {
    const patch = suggestPalettePatchFromSwatches(
      ['#F9F9F8', '#1A1C1E', '#6557E8', '#EAEAE6'],
      'light',
    );
    expect(patch.accent).toBe('#6557E8');
    expect(patch.accentHover).toBeDefined();
    expect(patch.accentForeground).toBeDefined();
    const ratio = getContrastRatio(patch.accent!, patch.accentForeground!);
    expect(ratio).toBeGreaterThanOrEqual(4.5);

    // Light accent should automatically pick dark foreground
    const lightAccentPatch = suggestPalettePatchFromSwatches(['#FDE047'], 'light');
    expect(lightAccentPatch.accentForeground).toBe('#111113');
    expect(
      getContrastRatio(lightAccentPatch.accent!, lightAccentPatch.accentForeground!),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('synthesizes borrowed elements and deduplicates swatches across multiple references', () => {
    const refs: DesignReferenceItem[] = [
      {
        id: 'r1',
        title: 'Site A',
        sourceHint: 'sitea.example',
        borrowNotes: 'Clean floating pill rhythm',
        avoidNotes: 'Brand copy',
        borrowedElements: ['navigation'],
        extractedColors: ['#6557E8', '#F9F9F8'],
      },
      {
        id: 'r2',
        title: 'Site B',
        sourceHint: 'siteb.example',
        borrowNotes: 'Editorial split balance',
        avoidNotes: 'Stock imagery',
        borrowedElements: ['hero'],
        extractedColors: ['#6557E8', '#2F7A5D'],
      },
      {
        id: 'r3',
        title: 'Site C',
        sourceHint: 'sitec.example',
        borrowNotes: 'Low-noise KPI card density',
        avoidNotes: 'Dark-only lock',
        borrowedElements: ['dashboard-layout'],
        extractedColors: ['#1A1C1E'],
      },
    ];

    const synthesis = synthesizeVisualDirection(refs);
    expect(synthesis.elementMap).toHaveLength(3);
    expect(synthesis.combinedPalette).toEqual(['#6557E8', '#F9F9F8', '#2F7A5D', '#1A1C1E']);
    expect(synthesis.summarySentence).toContain('Navigation from Site A');
    expect(synthesis.summarySentence).toContain('Hero Section from Site B');
    expect(synthesis.summarySentence).toContain('Dashboard Layout from Site C');
  });

  it('embeds visual direction synthesis and borrowed elements in compiled prompt markdown', () => {
    const project = makeFixture([
      {
        id: 'r1',
        title: 'Site A',
        sourceHint: 'sitea.app',
        borrowNotes: 'Crisp navigation restraint',
        avoidNotes: 'Copy',
        borrowedElements: ['navigation'],
        extractedColors: ['#6557E8'],
      },
      {
        id: 'r2',
        title: 'Site B',
        sourceHint: 'siteb.app',
        borrowNotes: 'Balanced split hero',
        avoidNotes: 'Logos',
        borrowedElements: ['hero'],
        extractedColors: ['#2F7A5D'],
      },
    ]);

    const compiled = compileDevelopmentPrompt(project);
    expect(compiled.fullMarkdown).toContain('Visual Direction Synthesis:');
    expect(compiled.fullMarkdown).toContain('Navigation from Site A');
    expect(compiled.fullMarkdown).toContain('Hero Section from Site B');
    expect(compiled.fullMarkdown).toContain('Elements Borrowed');
    expect(compiled.fullMarkdown).toContain('`#6557E8`');
  });
});
