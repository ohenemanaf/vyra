import { describe, expect, it } from 'vitest';
import type { ProjectRecord } from '@/types/schema';
import {
  analyzeProjectIdea,
  BLUEPRINT_EXAMPLE_IDEAS,
} from '@/modules/blueprint-engine';
import { inspectProjectQuality } from '@/modules/validation-engine/inspector';
import { validateProjectConfiguration } from '@/modules/validation-engine';
import { resolveDesignContext } from '@/modules/context-resolver';
import { resolveDependencies } from '@/modules/dependency-manager';
import { evaluateHciPrinciples } from '@/modules/hci-evaluator';
import {
  buildPhasedRoadmap,
  compileAssistantAdapter,
} from '@/modules/prompt-compiler/assistants';
import {
  DEFAULT_ARCHITECTURE_CONFIG,
  DEFAULT_EXPERIENCE_CONFIG,
  normalizeProjectRecord,
} from '@/modules/architecture-engine';
import { cloneIdentity, getPersonalityById } from '@/modules/design-identity/presets';
import { createEmptySelectedComponents, makeInstance } from '@/modules/storage/seedData';

function makeProject(overrides?: Partial<ProjectRecord>): ProjectRecord {
  const now = Date.now();
  const selected = createEmptySelectedComponents();
  const btn = makeInstance('btn-solid-primary');
  if (btn && btn.category !== 'navigation') selected[btn.category].push(btn);

  return normalizeProjectRecord({
    id: 'qi_test_proj',
    name: 'Quality Inspector Test',
    description: 'Testing conflicts, readiness score, and phased roadmap.',
    metadata: {
      targetStack: 'React, TypeScript, Tailwind CSS',
      domain: 'SaaS',
      audience: 'Builders',
      goals: 'Ship cleanly',
      notes: '',
    },
    designIdentity: cloneIdentity(getPersonalityById('clearspace-calm').identity),
    selectedNavigation: makeInstance('nav-sidebar-collapsible', { brandName: 'VYRA' }),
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

function getIssues(project: ProjectRecord) {
  const ctx = resolveDesignContext(project);
  const deps = resolveDependencies(ctx);
  const hci = evaluateHciPrinciples(ctx);
  return validateProjectConfiguration(ctx, deps, hci);
}

describe('Architecture Conflict Engine, Quality Inspector & Phased Handoff', () => {
  it('flags offline-first paired with cloud-only auth', () => {
    const bp = analyzeProjectIdea('An offline-first desktop notes app');
    const project = makeProject({
      blueprint: { ...bp, offlineFirst: true },
      architectureConfig: {
        ...makeProject().architectureConfig,
        databaseEngine: 'indexeddb-local',
        authStrategy: 'jwt-oauth',
      },
    });
    const issues = getIssues(project);
    expect(issues.some((i) => i.id === 'conflict-offline-cloud-auth')).toBe(true);
  });

  it('flags real-time updates paired with none-static backend', () => {
    const bp = analyzeProjectIdea('A real-time collaborative whiteboard app');
    const project = makeProject({
      blueprint: { ...bp, realtimeNeeded: true },
      architectureConfig: {
        ...makeProject().architectureConfig,
        backendPattern: 'none-static',
      },
    });
    const issues = getIssues(project);
    expect(issues.some((i) => i.id === 'conflict-realtime-static-backend')).toBe(true);
  });

  it('flags multi-tenant workspaces lacking RBAC/ABAC authorization', () => {
    const bp = analyzeProjectIdea('A multi-tenant B2B teams workspace');
    const project = makeProject({
      blueprint: { ...bp, multiTenant: true },
      architectureConfig: {
        ...makeProject().architectureConfig,
        authorizationModel: 'owner-scoped',
      },
    });
    const issues = getIssues(project);
    expect(issues.some((i) => i.id === 'conflict-multitenant-no-rbac')).toBe(true);
  });

  it('computes 6-dimension Project Quality Inspector report and improves score when error states are added', () => {
    const base = makeProject();
    const before = inspectProjectQuality(base);
    expect(before.dimensions).toHaveLength(6);
    expect(before.readinessScore).toBeGreaterThanOrEqual(0);
    expect(before.readinessScore).toBeLessThanOrEqual(100);
    const errDimBefore = before.dimensions.find((d) => d.id === 'error-handling')!;
    expect(errDimBefore.score).toBeLessThan(82);

    const errState = makeInstance('state-error-recovery');
    const emptyState = makeInstance('state-empty-canvas');
    const improved = makeProject({
      selectedComponents: {
        ...base.selectedComponents,
        states: [errState, emptyState].filter(Boolean) as ProjectRecord['selectedComponents']['states'],
      },
    });
    const after = inspectProjectQuality(improved);
    const errDimAfter = after.dimensions.find((d) => d.id === 'error-handling')!;
    expect(errDimAfter.score).toBeGreaterThan(errDimBefore.score);
    expect(after.readinessScore).toBeGreaterThan(before.readinessScore);
  });

  it('builds PHASE 01–04 roadmap incorporating accepted blueprint modules', () => {
    const bp = analyzeProjectIdea(BLUEPRINT_EXAMPLE_IDEAS[0].prompt);
    const project = makeProject({ blueprint: bp });
    const roadmap = buildPhasedRoadmap(project);

    expect(roadmap).toHaveLength(4);
    expect(roadmap.map((r) => r.code)).toEqual([
      'PHASE 01',
      'PHASE 02',
      'PHASE 03',
      'PHASE 04',
    ]);
    const phase3 = roadmap[2].items.join(' ').toLowerCase();
    expect(phase3).toContain('student management');
    expect(phase3).toContain('course catalog');

    const claudeMd = compileAssistantAdapter(project, 'claude-md');
    expect(claudeMd.content).toContain('PHASE 01 — FOUNDATION');
    expect(claudeMd.content).toContain('PHASE 04 — QUALITY');

    const tasksMd = compileAssistantAdapter(project, 'tasks');
    expect(tasksMd.content).toContain('Execution Sequence (PHASE 01–04)');
    expect(tasksMd.content).toContain('Blueprint Module: Student Management');
  });
});
