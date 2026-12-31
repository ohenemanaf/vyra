import { describe, expect, it } from 'vitest';
import type { ProjectRecord } from '@/types/schema';
import {
  analyzeProjectIdea,
  BLUEPRINT_EXAMPLE_IDEAS,
  computeJourneyProgress,
} from '@/modules/blueprint-engine';
import { VISUAL_PERSONALITY_PRESETS } from '@/modules/design-identity/presets';
import { NAVIGATION_VARIANTS } from '@/modules/component-libraries/navigation/definitions';
import { ALL_VARIANTS } from '@/modules/component-libraries/components/registry';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import {
  DEFAULT_ARCHITECTURE_CONFIG,
  DEFAULT_EXPERIENCE_CONFIG,
  normalizeProjectRecord,
} from '@/modules/architecture-engine';
import { cloneIdentity, getPersonalityById } from '@/modules/design-identity/presets';
import { createEmptySelectedComponents, makeInstance } from '@/modules/storage/seedData';

function makeFixtureProject(overrides?: Partial<ProjectRecord>): ProjectRecord {
  const now = Date.now();
  const selected = createEmptySelectedComponents();
  const btn = makeInstance('btn-solid-primary');
  if (btn && btn.category !== 'navigation') selected[btn.category].push(btn);

  return normalizeProjectRecord({
    id: 'bp_test_proj',
    name: 'Campus Portal',
    description: 'Academic platform blueprint test project.',
    metadata: {
      targetStack: 'React, TypeScript, Tailwind CSS',
      domain: '',
      audience: '',
      goals: '',
      notes: '',
    },
    designIdentity: cloneIdentity(getPersonalityById('clearspace-calm').identity),
    selectedNavigation: makeInstance('nav-sidebar-collapsible', { brandName: 'Campus' }),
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
    customPromptOverride: null,
    promptEditedAt: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  });
}

const DOMAIN_TRIGGER_PHRASES = [
  'university student lecturer course enrollment academic records',
  'personal finance budgeting ledger expense spending wallet',
  'digital banking treasury kyc transfer account',
  'healthcare clinic patient appointment clinical hipaa',
  'ecommerce storefront product catalog shopping cart checkout',
  'collaborative project management kanban sprint tasks roadmap',
  'crm sales pipeline leads deals contacts',
  'erp procurement inventory purchase order warehouse',
  'social community feed forum creator messaging',
  'real estate property rental tenant lease listing',
  'travel booking itinerary hotel flight',
  'logistics shipping shipment fleet delivery dispatch',
  'church ministry congregation sermon parish',
  'devtools cli api platform sdk observability deployment',
  'ai assistant chatbot copilot agent prompt llm rag',
  'editorial blog magazine publication newsletter landing page',
  'b2b saas subscription analytics dashboard workspace',
];

describe('VYRA Blueprint Engine', () => {
  it('analyzes a university management system idea with required vs optional modules', () => {
    const plan = analyzeProjectIdea(BLUEPRINT_EXAMPLE_IDEAS[0].prompt);
    expect(plan.inferredDomainId).toBe('education');
    expect(plan.userRoles).toEqual(expect.arrayContaining(['Student', 'Lecturer', 'Registrar']));

    const moduleNames = plan.modules.map((m) => m.name.toLowerCase());
    expect(moduleNames.some((n) => n.includes('student'))).toBe(true);
    expect(moduleNames.some((n) => n.includes('lecturer'))).toBe(true);
    expect(moduleNames.some((n) => n.includes('course'))).toBe(true);
    expect(moduleNames.some((n) => n.includes('academic records'))).toBe(true);

    const required = plan.modules.filter((m) => m.priority === 'required');
    const optional = plan.modules.filter((m) => m.priority === 'optional');
    expect(required.length).toBeGreaterThanOrEqual(4);
    expect(required.every((m) => m.accepted)).toBe(true);
    expect(optional.length).toBeGreaterThanOrEqual(1);
    expect(optional.every((m) => !m.accepted)).toBe(true);
  });

  it('detects offline-first finance desktop app traits and adds offline sync module', () => {
    const plan = analyzeProjectIdea(
      'An offline-first personal finance and budgeting desktop app with transaction ledgers and visual spending charts.',
    );
    expect(plan.inferredDomainId).toBe('fintech');
    expect(plan.offlineFirst).toBe(true);
    expect(plan.recommendedNavigationId).toBe('nav-sidebar-collapsible');
    expect(plan.modules.some((m) => m.id === 'mod_trait_offline')).toBe(true);
  });

  it('detects multi-tenant real-time collaboration traits on project boards', () => {
    const plan = analyzeProjectIdea(
      'A multi-tenant project management kanban board with real-time team collaboration and live notifications.',
    );
    expect(plan.inferredDomainId).toBe('project-mgmt');
    expect(plan.multiTenant).toBe(true);
    expect(plan.realtimeNeeded).toBe(true);
    expect(plan.modules.some((m) => m.id === 'mod_trait_realtime')).toBe(true);
  });

  it('returns only valid registry IDs across all 17 domain triggers', () => {
    const personalityIds = new Set(VISUAL_PERSONALITY_PRESETS.map((p) => p.id));
    const navIds = new Set(NAVIGATION_VARIANTS.map((n) => n.id));
    const variantIds = new Set(ALL_VARIANTS.map((v) => v.id));

    for (const phrase of DOMAIN_TRIGGER_PHRASES) {
      const plan = analyzeProjectIdea(phrase);
      expect(personalityIds.has(plan.recommendedPersonalityId)).toBe(true);
      expect(navIds.has(plan.recommendedNavigationId)).toBe(true);
      for (const mod of plan.modules) {
        for (const vid of mod.linkedVariantIds ?? []) {
          expect(variantIds.has(vid)).toBe(true);
        }
      }
    }
  });

  it('compiles accepted phased modules and explicit out-of-scope rejected modules into prompt', () => {
    const plan = analyzeProjectIdea(BLUEPRINT_EXAMPLE_IDEAS[0].prompt);
    const project = makeFixtureProject({ blueprint: plan });
    const compiled = compileDevelopmentPrompt(project);

    expect(compiled.fullMarkdown).toContain('VYRA Blueprint Plan');
    expect(compiled.fullMarkdown).toContain('PHASE 03 — CORE FEATURES');
    expect(compiled.fullMarkdown).toContain('Out of Scope / Rejected Modules');
    expect(compiled.fullMarkdown).toContain('Tuition & Financial Aid Ledger');
  });

  it('computes 6-stage journey progress accurately', () => {
    const emptyProj = makeFixtureProject({ blueprint: undefined });
    const initial = computeJourneyProgress(emptyProj, {
      errorCount: 1,
      hciScore: 60,
      hasSavedSnapshot: false,
    });
    expect(initial.total).toBe(6);
    expect(initial.stages.find((s) => s.id === 'describe')?.done).toBe(false);
    expect(initial.stages.find((s) => s.id === 'visual')?.done).toBe(true);
    expect(initial.stages.find((s) => s.id === 'validate')?.done).toBe(false);

    const plan = analyzeProjectIdea(BLUEPRINT_EXAMPLE_IDEAS[0].prompt);
    const progressed = makeFixtureProject({
      blueprint: { ...plan, appliedAt: Date.now() },
    });
    const after = computeJourneyProgress(progressed, {
      errorCount: 0,
      hciScore: 88,
      hasSavedSnapshot: true,
    });
    expect(after.stages.find((s) => s.id === 'describe')?.done).toBe(true);
    expect(after.stages.find((s) => s.id === 'architecture')?.done).toBe(true);
    expect(after.stages.find((s) => s.id === 'validate')?.done).toBe(true);
    expect(after.stages.find((s) => s.id === 'initialize')?.done).toBe(true);
  });
});
