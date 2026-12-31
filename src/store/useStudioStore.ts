import { create } from 'zustand';
import type {
  ApiEndpointSpec,
  ApplicationDomainId,
  ArchitectureConfig,
  BlueprintModuleDecision,
  BlueprintPlan,
  ColorPaletteTokens,
  ComplianceConfig,
  ComponentCategory,
  CustomPaletteRecord,
  DesignIdentity,
  DesignReferenceItem,
  ExperienceConfig,
  LayoutConfig,
  NonNavCategory,
  ProductionCheckId,
  ProjectMetadata,
  ProjectRecord,
  PromptHistoryRecord,
  RadiusConfig,
  SavedConfigurationRecord,
  SchemaFieldSpec,
  SelectedComponentInstance,
  ShadowConfig,
  SpacingConfig,
  StudioSection,
  SubprocessorRecord,
  TasteBriefConfig,
  TypographyConfig,
  UserJourneyStep,
  ValidationIssue,
} from '@/types/schema';
import {
  cloneIdentity,
  getPersonalityById,
} from '@/modules/design-identity/presets';
import { getCompositionById } from '@/modules/explore/compositions';
import {
  buildStarterEndpointsForDomain,
  buildStarterSchemaForDomain,
  DEFAULT_ARCHITECTURE_CONFIG,
  DEFAULT_EXPERIENCE_CONFIG,
  getDomainBlueprint,
  normalizeProjectRecord,
  PRODUCTION_HARDENING_CHECKS,
  resolveComplianceConfig,
  resolveTasteBrief,
} from '@/modules/architecture-engine';
import { analyzeProjectIdea } from '@/modules/blueprint-engine';
import {
  getCategoryMeta,
  getVariantById,
} from '@/modules/component-libraries/components/registry';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import {
  createId,
  dbDelete,
  dbGetAll,
  dbPut,
} from '@/modules/storage/indexedDb';
import {
  createEmptySelectedComponents,
  ensureInitialSeed,
  makeInstance,
} from '@/modules/storage/seedData';

export interface CreateProjectInput {
  name: string;
  description: string;
  metadata?: Partial<ProjectMetadata>;
  personalityId?: string;
  domainId?: ApplicationDomainId;
  fromConfigId?: string;
}

interface StudioState {
  projects: ProjectRecord[];
  activeProjectId: string | null;
  savedConfigurations: SavedConfigurationRecord[];
  customPalettes: CustomPaletteRecord[];
  promptHistory: PromptHistoryRecord[];
  activeSection: StudioSection;
  activeComponentCategory: NonNavCategory;
  pendingFocusVariantId: string | null;
  undoStack: ProjectRecord[];
  redoStack: ProjectRecord[];
  isHydrated: boolean;
  saveStatus: 'saved' | 'saving' | 'error';
  toastMessage: string | null;

  hydrate: () => Promise<void>;
  setActiveSection: (section: StudioSection) => void;
  setActiveComponentCategory: (category: NonNavCategory) => void;
  focusVariantInStudio: (category: ComponentCategory, variantId: string) => void;
  clearPendingFocusVariant: () => void;
  undo: () => void;
  redo: () => void;
  showToast: (message: string) => void;
  clearToast: () => void;

  // Project CRUD
  createProject: (input: CreateProjectInput) => Promise<string>;
  openProject: (id: string, navigateTo?: StudioSection) => void;
  duplicateProject: (id: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  updateProjectDetails: (patch: {
    name?: string;
    description?: string;
    metadata?: Partial<ProjectMetadata>;
  }) => void;

  // Design Identity
  applyPersonality: (personalityId: string) => void;
  updatePalette: (patch: Partial<ColorPaletteTokens>) => void;
  setFullPalette: (tokens: ColorPaletteTokens, colorMode?: 'light' | 'dark') => void;
  setColorMode: (mode: 'light' | 'dark') => void;
  updateTypography: (patch: Partial<TypographyConfig>) => void;
  updateSpacing: (patch: Partial<SpacingConfig>) => void;
  updateRadius: (radius: RadiusConfig) => void;
  updateShadow: (shadow: ShadowConfig) => void;
  updateLayout: (patch: Partial<LayoutConfig>) => void;

  // Custom Palettes
  saveCustomPalette: (name: string, description: string) => Promise<void>;
  applyCustomPalette: (id: string) => void;
  deleteCustomPalette: (id: string) => Promise<void>;

  // Saved Configurations & Compositions
  saveCurrentAsConfiguration: (name: string, description: string) => Promise<void>;
  applyConfigurationToActiveProject: (id: string) => void;
  deleteConfiguration: (id: string) => Promise<void>;
  applyComposition: (compositionId: string, mode: 'full' | 'identity-only') => void;

  // Experience & Architecture Studios
  updateExperienceConfig: (patch: Partial<ExperienceConfig>) => void;
  addJourneyStep: (step: Omit<UserJourneyStep, 'id'>) => void;
  deleteJourneyStep: (stepId: string) => void;
  moveJourneyStep: (stepId: string, direction: 'up' | 'down') => void;
  importProjectJson: (rawJson: string) => Promise<{ ok: boolean; error?: string }>;
  updateArchitectureConfig: (patch: Partial<ArchitectureConfig>) => void;
  updateComplianceConfig: (patch: Partial<ComplianceConfig>) => void;
  toggleProductionCheck: (id: ProductionCheckId) => void;
  enableAllProductionChecks: () => void;
  addSubprocessor: (sub: Omit<SubprocessorRecord, 'id'>) => void;
  toggleSubprocessorDisclosed: (id: string) => void;
  deleteSubprocessor: (id: string) => void;
  updateTasteBrief: (patch: Partial<TasteBriefConfig>) => void;
  addDesignReference: (ref: Omit<DesignReferenceItem, 'id'>) => void;
  updateDesignReference: (
    id: string,
    patch: Partial<Omit<DesignReferenceItem, 'id'>>,
  ) => void;
  deleteDesignReference: (id: string) => void;
  generateBlueprintFromIdea: (idea: string) => BlueprintPlan | null;
  toggleBlueprintModule: (moduleId: string) => void;
  addCustomBlueprintModule: (mod: Omit<BlueprintModuleDecision, 'id'>) => void;
  removeBlueprintModule: (moduleId: string) => void;
  updateBlueprintPlan: (
    patch: Partial<
      Pick<
        BlueprintPlan,
        | 'offlineFirst'
        | 'realtimeNeeded'
        | 'multiTenant'
        | 'recommendedPersonalityId'
        | 'recommendedNavigationId'
        | 'targetAudience'
        | 'userRoles'
        | 'applicationType'
      >
    >,
  ) => void;
  applyBlueprintToProject: (options?: {
    applyVisuals?: boolean;
    applyArchitecture?: boolean;
    applyComponents?: boolean;
  }) => void;
  applyDomainBlueprint: (domainId: ApplicationDomainId, includeComponents?: boolean) => void;
  applySecurityBaseline: () => void;
  addSchemaEntity: (name: string, description: string) => void;
  deleteSchemaEntity: (entityId: string) => void;
  addSchemaField: (entityId: string, field: Omit<SchemaFieldSpec, 'id'>) => void;
  deleteSchemaField: (entityId: string, fieldId: string) => void;
  addApiEndpoint: (endpoint: Omit<ApiEndpointSpec, 'id'>) => void;
  deleteApiEndpoint: (endpointId: string) => void;
  seedDomainDataModel: (domainId: ApplicationDomainId) => void;

  // Navigation & Component selection
  selectNavigation: (variantId: string) => void;
  updateNavigationProp: (key: string, value: unknown) => void;
  resetNavigationProps: () => void;
  toggleComponentVariant: (category: NonNavCategory, variantId: string) => void;
  setPrimaryComponentVariant: (category: NonNavCategory, variantId: string) => void;
  updateComponentProp: (
    category: NonNavCategory,
    variantId: string,
    key: string,
    value: unknown,
  ) => void;
  resetComponentProps: (category: NonNavCategory, variantId: string) => void;
  applyQuickFix: (issue: ValidationIssue) => void;

  // Prompt & Readiness
  setCustomPromptOverride: (content: string | null) => void;
  toggleChecklistOverride: (
    itemId: string,
    nextValue: boolean,
    autoValue: boolean,
  ) => void;
  resetChecklistOverrides: () => void;
  savePromptSnapshot: (title?: string) => Promise<PromptHistoryRecord | null>;
  deletePromptHistory: (id: string) => Promise<void>;
}

const persistTimers = new Map<string, ReturnType<typeof setTimeout>>();

function scheduleProjectPersist(
  project: ProjectRecord,
  setSaveStatus: (s: 'saved' | 'saving' | 'error') => void,
) {
  setSaveStatus('saving');
  const existing = persistTimers.get(project.id);
  if (existing) clearTimeout(existing);

  const timer = setTimeout(() => {
    persistTimers.delete(project.id);
    dbPut('projects', project)
      .then(() => setSaveStatus('saved'))
      .catch(() => setSaveStatus('error'));
  }, 280);

  persistTimers.set(project.id, timer);
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

function deepCloneSelected(
  selected: Record<NonNavCategory, SelectedComponentInstance[]>,
): Record<NonNavCategory, SelectedComponentInstance[]> {
  return JSON.parse(JSON.stringify(selected)) as Record<
    NonNavCategory,
    SelectedComponentInstance[]
  >;
}

function cloneProjectSnapshot(project: ProjectRecord): ProjectRecord {
  return JSON.parse(JSON.stringify(project)) as ProjectRecord;
}

const MAX_UNDO_STEPS = 30;
let lastMutateAt = 0;

export const useStudioStore = create<StudioState>((set, get) => {
  const mutateActiveProject = (
    updater: (project: ProjectRecord) => ProjectRecord,
  ) => {
    const { projects, activeProjectId, undoStack } = get();
    if (!activeProjectId) return;
    const idx = projects.findIndex((p) => p.id === activeProjectId);
    if (idx === -1) return;

    const now = Date.now();
    const shouldPushSnapshot = now - lastMutateAt > 600;
    lastMutateAt = now;

    const nextUndoStack = shouldPushSnapshot
      ? [...undoStack.slice(-(MAX_UNDO_STEPS - 1)), cloneProjectSnapshot(projects[idx])]
      : undoStack;

    const updated = {
      ...updater(projects[idx]),
      updatedAt: now,
    };
    const nextProjects = [...projects];
    nextProjects[idx] = updated;
    set({
      projects: nextProjects,
      undoStack: nextUndoStack,
      redoStack: [],
    });

    scheduleProjectPersist(updated, (status) => set({ saveStatus: status }));
  };

  return {
    projects: [],
    activeProjectId: null,
    savedConfigurations: [],
    customPalettes: [],
    promptHistory: [],
    activeSection: 'overview',
    activeComponentCategory: 'buttons',
    pendingFocusVariantId: null,
    undoStack: [],
    redoStack: [],
    isHydrated: false,
    saveStatus: 'saved',
    toastMessage: null,

    hydrate: async () => {
      try {
        await ensureInitialSeed();
        const [rawProjects, savedConfigurations, customPalettes, promptHistory] =
          await Promise.all([
            dbGetAll('projects'),
            dbGetAll('savedConfigurations'),
            dbGetAll('customPalettes'),
            dbGetAll('promptHistory'),
          ]);

        const projects = rawProjects.map(normalizeProjectRecord);
        projects.sort((a, b) => b.updatedAt - a.updatedAt);
        savedConfigurations.sort((a, b) => b.createdAt - a.createdAt);
        customPalettes.sort((a, b) => b.createdAt - a.createdAt);
        promptHistory.sort((a, b) => b.createdAt - a.createdAt);

        set({
          projects,
          activeProjectId: projects[0]?.id ?? null,
          savedConfigurations,
          customPalettes,
          promptHistory,
          isHydrated: true,
          saveStatus: 'saved',
        });
      } catch (err) {
        console.error('Hydration failed:', err);
        set({ isHydrated: true, saveStatus: 'error' });
      }
    },

    setActiveSection: (activeSection) => set({ activeSection }),
    setActiveComponentCategory: (activeComponentCategory) =>
      set({ activeComponentCategory }),
    focusVariantInStudio: (category, variantId) => {
      if (category === 'navigation') {
        set({ activeSection: 'navigation', pendingFocusVariantId: variantId });
      } else {
        set({
          activeSection: 'components',
          activeComponentCategory: category,
          pendingFocusVariantId: variantId,
        });
      }
    },
    clearPendingFocusVariant: () => set({ pendingFocusVariantId: null }),

    undo: () => {
      const { undoStack, redoStack, projects, activeProjectId } = get();
      if (!activeProjectId || undoStack.length === 0) return;
      const idx = projects.findIndex((p) => p.id === activeProjectId);
      if (idx === -1) return;

      const previous = undoStack[undoStack.length - 1];
      const currentSnap = cloneProjectSnapshot(projects[idx]);
      const restored = { ...previous, updatedAt: Date.now() };
      const nextProjects = [...projects];
      nextProjects[idx] = restored;

      lastMutateAt = 0;
      set({
        projects: nextProjects,
        undoStack: undoStack.slice(0, -1),
        redoStack: [...redoStack.slice(-(MAX_UNDO_STEPS - 1)), currentSnap],
      });
      scheduleProjectPersist(restored, (status) => set({ saveStatus: status }));
      get().showToast('Undid last change');
    },

    redo: () => {
      const { undoStack, redoStack, projects, activeProjectId } = get();
      if (!activeProjectId || redoStack.length === 0) return;
      const idx = projects.findIndex((p) => p.id === activeProjectId);
      if (idx === -1) return;

      const next = redoStack[redoStack.length - 1];
      const currentSnap = cloneProjectSnapshot(projects[idx]);
      const restored = { ...next, updatedAt: Date.now() };
      const nextProjects = [...projects];
      nextProjects[idx] = restored;

      lastMutateAt = 0;
      set({
        projects: nextProjects,
        redoStack: redoStack.slice(0, -1),
        undoStack: [...undoStack.slice(-(MAX_UNDO_STEPS - 1)), currentSnap],
      });
      scheduleProjectPersist(restored, (status) => set({ saveStatus: status }));
      get().showToast('Redid change');
    },

    showToast: (toastMessage) => {
      if (toastTimer) clearTimeout(toastTimer);
      set({ toastMessage });
      toastTimer = setTimeout(() => set({ toastMessage: null }), 2800);
    },
    clearToast: () => set({ toastMessage: null }),

    createProject: async (input) => {
      const now = Date.now();
      const sourceConfig = input.fromConfigId
        ? get().savedConfigurations.find((c) => c.id === input.fromConfigId)
        : undefined;

      const identity: DesignIdentity = sourceConfig
        ? cloneIdentity(sourceConfig.designIdentity)
        : cloneIdentity(
            getPersonalityById(input.personalityId ?? 'precision-minimal').identity,
          );

      const selected = sourceConfig
        ? deepCloneSelected(sourceConfig.selectedComponents)
        : createEmptySelectedComponents();

      if (!sourceConfig) {
        const defaults = [
          'btn-solid-primary',
          'btn-outlined',
          'hero-centered-showcase',
          'card-feature-metric',
          'badge-tonal-pill',
          'icon-minimal-stroke',
          'footer-multi-column',
        ];
        for (const id of defaults) {
          const inst = makeInstance(id);
          if (inst && inst.category !== 'navigation') {
            selected[inst.category].push(inst);
          }
        }
      }

      const domainBp = getDomainBlueprint(input.domainId ?? 'saas');
      const project: ProjectRecord = {
        id: createId('proj'),
        name: input.name.trim() || 'Untitled Project',
        description: input.description.trim(),
        metadata: {
          targetStack: input.metadata?.targetStack ?? 'React, TypeScript, Tailwind CSS',
          domain: input.metadata?.domain || domainBp.name,
          audience: input.metadata?.audience ?? '',
          goals: input.metadata?.goals ?? '',
          notes: input.metadata?.notes ?? '',
        },
        designIdentity: identity,
        selectedNavigation: sourceConfig?.selectedNavigation
          ? { ...sourceConfig.selectedNavigation, props: { ...sourceConfig.selectedNavigation.props } }
          : makeInstance('nav-minimal-top', { brandName: input.name.trim() || 'Studio' }),
        selectedComponents: selected,
        experienceConfig: JSON.parse(JSON.stringify(domainBp.recommendedExperience ?? DEFAULT_EXPERIENCE_CONFIG)),
        architectureConfig: JSON.parse(JSON.stringify(domainBp.recommendedArchitecture ?? DEFAULT_ARCHITECTURE_CONFIG)),
        customPromptOverride: null,
        promptEditedAt: null,
        createdAt: now,
        updatedAt: now,
      };

      await dbPut('projects', project);
      lastMutateAt = 0;
      set((state) => ({
        projects: [project, ...state.projects],
        activeProjectId: project.id,
        activeSection: 'identity',
        undoStack: [],
        redoStack: [],
        saveStatus: 'saved',
      }));
      get().showToast(`Created "${project.name}"`);
      return project.id;
    },

    openProject: (id, navigateTo) => {
      lastMutateAt = 0;
      set((state) => ({
        activeProjectId: id,
        activeSection: navigateTo ?? state.activeSection,
        undoStack: state.activeProjectId === id ? state.undoStack : [],
        redoStack: state.activeProjectId === id ? state.redoStack : [],
      }));
    },

    duplicateProject: async (id) => {
      const source = get().projects.find((p) => p.id === id);
      if (!source) return;
      const now = Date.now();
      const copy: ProjectRecord = {
        ...JSON.parse(JSON.stringify(source)),
        id: createId('proj'),
        name: `${source.name} Copy`,
        createdAt: now,
        updatedAt: now,
      };
      await dbPut('projects', copy);
      set((state) => ({
        projects: [copy, ...state.projects],
        activeProjectId: copy.id,
        saveStatus: 'saved',
      }));
      get().showToast(`Duplicated "${source.name}"`);
    },

    deleteProject: async (id) => {
      await dbDelete('projects', id);
      const pending = persistTimers.get(id);
      if (pending) {
        clearTimeout(pending);
        persistTimers.delete(id);
      }
      set((state) => {
        const remaining = state.projects.filter((p) => p.id !== id);
        return {
          projects: remaining,
          activeProjectId:
            state.activeProjectId === id
              ? (remaining[0]?.id ?? null)
              : state.activeProjectId,
          undoStack: state.activeProjectId === id ? [] : state.undoStack,
          redoStack: state.activeProjectId === id ? [] : state.redoStack,
        };
      });
      get().showToast('Project deleted');
    },

    updateProjectDetails: (patch) => {
      mutateActiveProject((p) => ({
        ...p,
        name: patch.name !== undefined ? patch.name : p.name,
        description: patch.description !== undefined ? patch.description : p.description,
        metadata: patch.metadata ? { ...p.metadata, ...patch.metadata } : p.metadata,
      }));
    },

    applyPersonality: (personalityId) => {
      const preset = getPersonalityById(personalityId);
      mutateActiveProject((p) => ({
        ...p,
        designIdentity: cloneIdentity(preset.identity),
      }));
      get().showToast(`Applied ${preset.name} personality`);
    },

    updatePalette: (patch) => {
      mutateActiveProject((p) => ({
        ...p,
        designIdentity: {
          ...p.designIdentity,
          palette: { ...p.designIdentity.palette, ...patch },
        },
      }));
    },

    setFullPalette: (tokens, colorMode) => {
      mutateActiveProject((p) => ({
        ...p,
        designIdentity: {
          ...p.designIdentity,
          colorMode: colorMode ?? p.designIdentity.colorMode,
          palette: { ...tokens },
        },
      }));
    },

    setColorMode: (colorMode) => {
      mutateActiveProject((p) => ({
        ...p,
        designIdentity: { ...p.designIdentity, colorMode },
      }));
    },

    updateTypography: (patch) => {
      mutateActiveProject((p) => ({
        ...p,
        designIdentity: {
          ...p.designIdentity,
          typography: { ...p.designIdentity.typography, ...patch },
        },
      }));
    },

    updateSpacing: (patch) => {
      mutateActiveProject((p) => ({
        ...p,
        designIdentity: {
          ...p.designIdentity,
          spacing: { ...p.designIdentity.spacing, ...patch },
        },
      }));
    },

    updateRadius: (radius) => {
      mutateActiveProject((p) => ({
        ...p,
        designIdentity: { ...p.designIdentity, radius: { ...radius } },
      }));
    },

    updateShadow: (shadow) => {
      mutateActiveProject((p) => ({
        ...p,
        designIdentity: { ...p.designIdentity, shadow: { ...shadow } },
      }));
    },

    updateLayout: (patch) => {
      mutateActiveProject((p) => ({
        ...p,
        designIdentity: {
          ...p.designIdentity,
          layout: { ...p.designIdentity.layout, ...patch },
        },
      }));
    },

    saveCustomPalette: async (name, description) => {
      const active = get().projects.find((p) => p.id === get().activeProjectId);
      if (!active) return;
      const now = Date.now();
      const record: CustomPaletteRecord = {
        id: createId('pal'),
        name: name.trim() || 'Custom Palette',
        description: description.trim() || 'Saved from active project tokens',
        tokens: { ...active.designIdentity.palette },
        createdAt: now,
        updatedAt: now,
      };
      await dbPut('customPalettes', record);
      set((state) => ({ customPalettes: [record, ...state.customPalettes] }));
      get().showToast(`Saved palette "${record.name}"`);
    },

    applyCustomPalette: (id) => {
      const pal = get().customPalettes.find((c) => c.id === id);
      if (!pal) return;
      get().setFullPalette(pal.tokens);
      get().showToast(`Applied palette "${pal.name}"`);
    },

    deleteCustomPalette: async (id) => {
      await dbDelete('customPalettes', id);
      set((state) => ({
        customPalettes: state.customPalettes.filter((c) => c.id !== id),
      }));
      get().showToast('Custom palette removed');
    },

    saveCurrentAsConfiguration: async (name, description) => {
      const active = get().projects.find((p) => p.id === get().activeProjectId);
      if (!active) return;
      const record: SavedConfigurationRecord = {
        id: createId('cfg'),
        name: name.trim() || `${active.name} Preset`,
        description:
          description.trim() ||
          `${active.designIdentity.personalityName} configuration snapshot.`,
        designIdentity: cloneIdentity(active.designIdentity),
        selectedNavigation: active.selectedNavigation
          ? JSON.parse(JSON.stringify(active.selectedNavigation))
          : null,
        selectedComponents: deepCloneSelected(active.selectedComponents),
        createdAt: Date.now(),
      };
      await dbPut('savedConfigurations', record);
      set((state) => ({
        savedConfigurations: [record, ...state.savedConfigurations],
      }));
      get().showToast(`Saved configuration "${record.name}"`);
    },

    applyConfigurationToActiveProject: (id) => {
      const cfg = get().savedConfigurations.find((c) => c.id === id);
      if (!cfg) return;
      mutateActiveProject((p) => ({
        ...p,
        designIdentity: cloneIdentity(cfg.designIdentity),
        selectedNavigation: cfg.selectedNavigation
          ? JSON.parse(JSON.stringify(cfg.selectedNavigation))
          : null,
        selectedComponents: deepCloneSelected(cfg.selectedComponents),
      }));
      get().showToast(`Applied "${cfg.name}" to project`);
    },

    deleteConfiguration: async (id) => {
      await dbDelete('savedConfigurations', id);
      set((state) => ({
        savedConfigurations: state.savedConfigurations.filter((c) => c.id !== id),
      }));
      get().showToast('Configuration removed');
    },

    applyComposition: (compositionId, mode) => {
      const comp = getCompositionById(compositionId);
      if (!comp) return;
      const personality = getPersonalityById(comp.personalityId);

      if (mode === 'identity-only') {
        mutateActiveProject((p) => ({
          ...p,
          designIdentity: cloneIdentity(personality.identity),
        }));
        get().showToast(`Applied ${comp.name} style tokens`);
        return;
      }

      const selected = createEmptySelectedComponents();
      for (const item of comp.componentSelections) {
        const inst = makeInstance(item.variantId, item.props ?? {});
        if (inst && inst.category !== 'navigation') {
          selected[inst.category].push(inst);
        }
      }

      mutateActiveProject((p) => ({
        ...p,
        designIdentity: cloneIdentity(personality.identity),
        selectedNavigation: makeInstance(comp.navigationId, comp.navigationProps ?? {}),
        selectedComponents: selected,
      }));
      get().showToast(`Loaded "${comp.name}" composition`);
    },

    updateExperienceConfig: (patch) => {
      mutateActiveProject((p) => ({
        ...p,
        experienceConfig: {
          ...p.experienceConfig,
          ...patch,
          motionConfig: patch.motionConfig
            ? { ...p.experienceConfig.motionConfig, ...patch.motionConfig }
            : p.experienceConfig.motionConfig,
          materialTreatment: patch.materialTreatment
            ? { ...p.experienceConfig.materialTreatment, ...patch.materialTreatment }
            : p.experienceConfig.materialTreatment,
        },
      }));
    },

    addJourneyStep: (step) => {
      if (!step.stage.trim() || !step.userAction.trim()) return;
      mutateActiveProject((p) => ({
        ...p,
        experienceConfig: {
          ...p.experienceConfig,
          journeySteps: [
            ...p.experienceConfig.journeySteps,
            { ...step, id: createId('step'), stage: step.stage.trim() },
          ],
        },
      }));
      get().showToast(`Added journey step "${step.stage.trim()}"`);
    },

    deleteJourneyStep: (stepId) => {
      mutateActiveProject((p) => ({
        ...p,
        experienceConfig: {
          ...p.experienceConfig,
          journeySteps: p.experienceConfig.journeySteps.filter((s) => s.id !== stepId),
        },
      }));
    },

    moveJourneyStep: (stepId, direction) => {
      mutateActiveProject((p) => {
        const list = [...p.experienceConfig.journeySteps];
        const idx = list.findIndex((s) => s.id === stepId);
        if (idx === -1) return p;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= list.length) return p;
        const [item] = list.splice(idx, 1);
        list.splice(targetIdx, 0, item);
        return {
          ...p,
          experienceConfig: { ...p.experienceConfig, journeySteps: list },
        };
      });
    },

    importProjectJson: async (rawJson) => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<ProjectRecord>;
        if (!parsed || typeof parsed.name !== 'string' || !parsed.designIdentity) {
          return { ok: false, error: 'Invalid project JSON file (missing name or designIdentity).' };
        }
        const now = Date.now();
        const normalized = normalizeProjectRecord({
          ...(parsed as ProjectRecord),
          id: createId('proj'),
          name: `${parsed.name} (Imported)`,
          createdAt: now,
          updatedAt: now,
        });
        await dbPut('projects', normalized);
        lastMutateAt = 0;
        set((state) => ({
          projects: [normalized, ...state.projects],
          activeProjectId: normalized.id,
          activeSection: 'overview',
          undoStack: [],
          redoStack: [],
          saveStatus: 'saved',
        }));
        get().showToast(`Imported "${normalized.name}"`);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },

    updateArchitectureConfig: (patch) => {
      mutateActiveProject((p) => ({
        ...p,
        architectureConfig: {
          ...p.architectureConfig,
          ...patch,
          securityControls: patch.securityControls
            ? { ...p.architectureConfig.securityControls, ...patch.securityControls }
            : p.architectureConfig.securityControls,
          performanceTargets: patch.performanceTargets
            ? { ...p.architectureConfig.performanceTargets, ...patch.performanceTargets }
            : p.architectureConfig.performanceTargets,
          testingSuite: patch.testingSuite
            ? { ...p.architectureConfig.testingSuite, ...patch.testingSuite }
            : p.architectureConfig.testingSuite,
        },
      }));
    },

    applyDomainBlueprint: (domainId, includeComponents = false) => {
      const bp = getDomainBlueprint(domainId);
      mutateActiveProject((p) => {
        let nextNav = p.selectedNavigation;
        const nextComponents = deepCloneSelected(p.selectedComponents);

        if (includeComponents) {
          for (const id of bp.recommendedVariantIds) {
            const def = getVariantById(id);
            if (!def) continue;
            if (def.category === 'navigation') {
              nextNav = makeInstance(id);
            } else {
              const cat = def.category as NonNavCategory;
              const meta = getCategoryMeta(cat);
              if (meta.selectionMode === 'single') {
                const inst = makeInstance(id);
                if (inst) nextComponents[cat] = [inst];
              } else if (!nextComponents[cat].some((i) => i.variantId === id)) {
                const inst = makeInstance(id);
                if (inst) nextComponents[cat].push(inst);
              }
            }
          }
        }

        return {
          ...p,
          metadata: { ...p.metadata, domain: bp.name },
          selectedNavigation: nextNav,
          selectedComponents: nextComponents,
          architectureConfig: JSON.parse(JSON.stringify(bp.recommendedArchitecture)),
          experienceConfig: JSON.parse(JSON.stringify(bp.recommendedExperience)),
        };
      });
      get().showToast(
        includeComponents
          ? `Applied ${bp.name} blueprint & recommended components`
          : `Applied ${bp.name} architecture & experience blueprint`,
      );
    },

    applySecurityBaseline: () => {
      mutateActiveProject((p) => ({
        ...p,
        architectureConfig: {
          ...p.architectureConfig,
          backendPattern:
            p.architectureConfig.backendPattern === 'none-static'
              ? 'modular-monolith'
              : p.architectureConfig.backendPattern,
          apiStyle:
            p.architectureConfig.apiStyle === 'none'
              ? 'rest'
              : p.architectureConfig.apiStyle,
          authStrategy:
            p.architectureConfig.authStrategy === 'none'
              ? 'passkeys-mfa'
              : p.architectureConfig.authStrategy,
          authorizationModel:
            p.architectureConfig.authorizationModel === 'none' ||
            p.architectureConfig.authorizationModel === 'owner-scoped'
              ? 'rbac'
              : p.architectureConfig.authorizationModel,
          securityControls: {
            owaspBaseline: true,
            inputValidation: true,
            rateLimiting: true,
            auditLogging: true,
            cspHeaders: true,
            encryptionAtRest: true,
          },
          testingSuite: {
            ...p.architectureConfig.testingSuite,
            integration: true,
            security: true,
          },
        },
      }));
      get().showToast('Enabled regulated security & testing baseline');
    },

    addSchemaEntity: (name, description) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      mutateActiveProject((p) => ({
        ...p,
        architectureConfig: {
          ...p.architectureConfig,
          schemaEntities: [
            ...p.architectureConfig.schemaEntities,
            {
              id: createId('ent'),
              name: cleanName,
              description: description.trim() || `${cleanName} domain record`,
              fields: [
                { id: createId('fld'), name: 'id', type: 'uuid', required: true, unique: true, indexed: true },
                { id: createId('fld'), name: 'created_at', type: 'timestamp', required: true, indexed: true },
              ],
            },
          ],
        },
      }));
      get().showToast(`Added entity "${cleanName}"`);
    },

    deleteSchemaEntity: (entityId) => {
      mutateActiveProject((p) => ({
        ...p,
        architectureConfig: {
          ...p.architectureConfig,
          schemaEntities: p.architectureConfig.schemaEntities.filter((e) => e.id !== entityId),
        },
      }));
    },

    addSchemaField: (entityId, field) => {
      if (!field.name.trim()) return;
      mutateActiveProject((p) => ({
        ...p,
        architectureConfig: {
          ...p.architectureConfig,
          schemaEntities: p.architectureConfig.schemaEntities.map((ent) =>
            ent.id === entityId
              ? {
                  ...ent,
                  fields: [
                    ...ent.fields,
                    { ...field, id: createId('fld'), name: field.name.trim() },
                  ],
                }
              : ent,
          ),
        },
      }));
    },

    deleteSchemaField: (entityId, fieldId) => {
      mutateActiveProject((p) => ({
        ...p,
        architectureConfig: {
          ...p.architectureConfig,
          schemaEntities: p.architectureConfig.schemaEntities.map((ent) =>
            ent.id === entityId
              ? { ...ent, fields: ent.fields.filter((f) => f.id !== fieldId) }
              : ent,
          ),
        },
      }));
    },

    addApiEndpoint: (endpoint) => {
      if (!endpoint.path.trim()) return;
      mutateActiveProject((p) => ({
        ...p,
        architectureConfig: {
          ...p.architectureConfig,
          apiEndpoints: [
            ...p.architectureConfig.apiEndpoints,
            { ...endpoint, id: createId('ep'), path: endpoint.path.trim() },
          ],
        },
      }));
      get().showToast(`Added ${endpoint.method} ${endpoint.path.trim()}`);
    },

    deleteApiEndpoint: (endpointId) => {
      mutateActiveProject((p) => ({
        ...p,
        architectureConfig: {
          ...p.architectureConfig,
          apiEndpoints: p.architectureConfig.apiEndpoints.filter((ep) => ep.id !== endpointId),
        },
      }));
    },

    seedDomainDataModel: (domainId) => {
      mutateActiveProject((p) => ({
        ...p,
        architectureConfig: {
          ...p.architectureConfig,
          schemaEntities: buildStarterSchemaForDomain(domainId),
          apiEndpoints: buildStarterEndpointsForDomain(domainId),
        },
      }));
      get().showToast(`Seeded schema & API contracts for ${getDomainBlueprint(domainId).name}`);
    },

    selectNavigation: (variantId) => {
      const def = getVariantById(variantId);
      if (!def || def.category !== 'navigation') return;
      mutateActiveProject((p) => ({
        ...p,
        selectedNavigation:
          p.selectedNavigation?.variantId === variantId
            ? p.selectedNavigation
            : {
                variantId: def.id,
                category: 'navigation',
                props: { ...def.defaultProps },
                enabled: true,
                addedAt: Date.now(),
              },
      }));
    },

    updateNavigationProp: (key, value) => {
      mutateActiveProject((p) => {
        if (!p.selectedNavigation) return p;
        return {
          ...p,
          selectedNavigation: {
            ...p.selectedNavigation,
            props: { ...p.selectedNavigation.props, [key]: value },
          },
        };
      });
    },

    resetNavigationProps: () => {
      mutateActiveProject((p) => {
        if (!p.selectedNavigation) return p;
        const def = getVariantById(p.selectedNavigation.variantId);
        if (!def) return p;
        return {
          ...p,
          selectedNavigation: {
            ...p.selectedNavigation,
            props: { ...def.defaultProps },
          },
        };
      });
      get().showToast('Reset navigation properties');
    },

    toggleComponentVariant: (category, variantId) => {
      const def = getVariantById(variantId);
      if (!def) return;
      const meta = getCategoryMeta(category);

      mutateActiveProject((p) => {
        const current = p.selectedComponents[category] ?? [];
        const exists = current.some((i) => i.variantId === variantId);

        let nextList: SelectedComponentInstance[];
        if (meta.selectionMode === 'single') {
          nextList = exists
            ? []
            : [
                {
                  variantId: def.id,
                  category: category as ComponentCategory,
                  props: { ...def.defaultProps },
                  enabled: true,
                  addedAt: Date.now(),
                },
              ];
        } else {
          nextList = exists
            ? current.filter((i) => i.variantId !== variantId)
            : [
                ...current,
                {
                  variantId: def.id,
                  category: category as ComponentCategory,
                  props: { ...def.defaultProps },
                  enabled: true,
                  addedAt: Date.now(),
                },
              ];
        }

        return {
          ...p,
          selectedComponents: {
            ...p.selectedComponents,
            [category]: nextList,
          },
        };
      });
    },

    setPrimaryComponentVariant: (category, variantId) => {
      const def = getVariantById(variantId);
      if (!def) return;
      const meta = getCategoryMeta(category);

      mutateActiveProject((p) => {
        const current = p.selectedComponents[category] ?? [];
        const existingIdx = current.findIndex((i) => i.variantId === variantId);

        let nextList: SelectedComponentInstance[];
        if (meta.selectionMode === 'single') {
          const existing = existingIdx >= 0 ? current[existingIdx] : null;
          nextList = [
            existing ?? {
              variantId: def.id,
              category,
              props: { ...def.defaultProps },
              enabled: true,
              addedAt: Date.now(),
            },
          ];
        } else if (existingIdx >= 0) {
          const chosen = current[existingIdx];
          nextList = [chosen, ...current.filter((_, idx) => idx !== existingIdx)];
        } else {
          nextList = [
            {
              variantId: def.id,
              category,
              props: { ...def.defaultProps },
              enabled: true,
              addedAt: Date.now(),
            },
            ...current,
          ];
        }

        return {
          ...p,
          selectedComponents: {
            ...p.selectedComponents,
            [category]: nextList,
          },
        };
      });
    },

    updateComponentProp: (category, variantId, key, value) => {
      mutateActiveProject((p) => {
        const list = p.selectedComponents[category] ?? [];
        const nextList = list.map((item) =>
          item.variantId === variantId
            ? { ...item, props: { ...item.props, [key]: value } }
            : item,
        );
        return {
          ...p,
          selectedComponents: { ...p.selectedComponents, [category]: nextList },
        };
      });
    },

    resetComponentProps: (category, variantId) => {
      const def = getVariantById(variantId);
      if (!def) return;
      mutateActiveProject((p) => {
        const list = p.selectedComponents[category] ?? [];
        const nextList = list.map((item) =>
          item.variantId === variantId
            ? { ...item, props: { ...def.defaultProps } }
            : item,
        );
        return {
          ...p,
          selectedComponents: { ...p.selectedComponents, [category]: nextList },
        };
      });
      get().showToast(`Reset ${def.name} properties`);
    },

    applyQuickFix: (issue) => {
      if (issue.quickFixVariantId) {
        const def = getVariantById(issue.quickFixVariantId);
        if (!def) return;
        if (def.category === 'navigation') {
          get().selectNavigation(def.id);
          get().showToast(`Added ${def.name}`);
        } else {
          const cat = def.category as NonNavCategory;
          const active = get().projects.find((p) => p.id === get().activeProjectId);
          const already = active?.selectedComponents[cat].some((i) => i.variantId === def.id);
          if (!already) {
            get().toggleComponentVariant(cat, def.id);
            get().showToast(`Added ${def.name}`);
          }
        }
        return;
      }

      if (issue.targetSection) {
        set({ activeSection: issue.targetSection });
        if (issue.targetCategory && issue.targetCategory !== 'navigation') {
          set({ activeComponentCategory: issue.targetCategory });
        }
      }
    },

    setCustomPromptOverride: (content) => {
      mutateActiveProject((p) => ({
        ...p,
        customPromptOverride: content,
        promptEditedAt: content === null ? null : Date.now(),
      }));
    },

    toggleChecklistOverride: (itemId, nextValue, autoValue) => {
      mutateActiveProject((p) => {
        const next = { ...(p.checklistOverrides ?? {}) };
        if (nextValue === autoValue) {
          delete next[itemId];
        } else {
          next[itemId] = nextValue;
        }
        return {
          ...p,
          checklistOverrides: next,
        };
      });
    },

    resetChecklistOverrides: () => {
      mutateActiveProject((p) => ({
        ...p,
        checklistOverrides: {},
      }));
      get().showToast('Reset checklist overrides');
    },

    updateComplianceConfig: (patch) => {
      mutateActiveProject((p) => ({
        ...p,
        complianceConfig: {
          ...resolveComplianceConfig(p),
          ...patch,
        },
      }));
    },

    toggleProductionCheck: (id) => {
      mutateActiveProject((p) => {
        const curr = resolveComplianceConfig(p);
        return {
          ...p,
          complianceConfig: {
            ...curr,
            productionHardening: {
              ...curr.productionHardening,
              [id]: !curr.productionHardening[id],
            },
          },
        };
      });
    },

    enableAllProductionChecks: () => {
      mutateActiveProject((p) => {
        const curr = resolveComplianceConfig(p);
        const allTrue = { ...curr.productionHardening };
        for (const item of PRODUCTION_HARDENING_CHECKS) {
          allTrue[item.id] = true;
        }
        return {
          ...p,
          complianceConfig: {
            ...curr,
            productionHardening: allTrue,
          },
        };
      });
      get().showToast('All 18 production hardening checks enabled');
    },

    addSubprocessor: (sub) => {
      mutateActiveProject((p) => {
        const curr = resolveComplianceConfig(p);
        const exists = curr.subprocessors.some(
          (s) => s.name.toLowerCase() === sub.name.trim().toLowerCase(),
        );
        if (exists) return p;
        return {
          ...p,
          complianceConfig: {
            ...curr,
            subprocessors: [
              ...curr.subprocessors,
              {
                ...sub,
                id: createId('sub'),
                name: sub.name.trim(),
                purpose: sub.purpose.trim(),
                dataCategories: sub.dataCategories.map((c) => c.trim()).filter(Boolean),
              },
            ],
          },
        };
      });
      get().showToast(`Added ${sub.name.trim()} to data-flow manifest`);
    },

    toggleSubprocessorDisclosed: (id) => {
      mutateActiveProject((p) => {
        const curr = resolveComplianceConfig(p);
        return {
          ...p,
          complianceConfig: {
            ...curr,
            subprocessors: curr.subprocessors.map((s) =>
              s.id === id ? { ...s, disclosedInPolicy: !s.disclosedInPolicy } : s,
            ),
          },
        };
      });
    },

    deleteSubprocessor: (id) => {
      mutateActiveProject((p) => {
        const curr = resolveComplianceConfig(p);
        return {
          ...p,
          complianceConfig: {
            ...curr,
            subprocessors: curr.subprocessors.filter((s) => s.id !== id),
          },
        };
      });
    },

    updateTasteBrief: (patch) => {
      mutateActiveProject((p) => ({
        ...p,
        tasteBrief: {
          ...resolveTasteBrief(p),
          ...patch,
        },
      }));
    },

    addDesignReference: (ref) => {
      mutateActiveProject((p) => {
        const curr = resolveTasteBrief(p);
        return {
          ...p,
          tasteBrief: {
            ...curr,
            references: [
              ...curr.references,
              {
                ...ref,
                id: createId('ref'),
                title: ref.title.trim(),
                sourceHint: ref.sourceHint.trim(),
                borrowNotes: ref.borrowNotes.trim(),
                avoidNotes: ref.avoidNotes.trim(),
                extractedColors: ref.extractedColors ? [...ref.extractedColors] : undefined,
                borrowedElements: ref.borrowedElements ? [...ref.borrowedElements] : undefined,
              },
            ],
          },
        };
      });
      get().showToast(`Added reference "${ref.title.trim()}"`);
    },

    updateDesignReference: (id, patch) => {
      mutateActiveProject((p) => {
        const curr = resolveTasteBrief(p);
        return {
          ...p,
          tasteBrief: {
            ...curr,
            references: curr.references.map((r) =>
              r.id === id
                ? {
                    ...r,
                    ...patch,
                    extractedColors:
                      patch.extractedColors !== undefined
                        ? [...patch.extractedColors]
                        : r.extractedColors,
                    borrowedElements:
                      patch.borrowedElements !== undefined
                        ? [...patch.borrowedElements]
                        : r.borrowedElements,
                  }
                : r,
            ),
          },
        };
      });
    },

    deleteDesignReference: (id) => {
      mutateActiveProject((p) => {
        const curr = resolveTasteBrief(p);
        return {
          ...p,
          tasteBrief: {
            ...curr,
            references: curr.references.filter((r) => r.id !== id),
          },
        };
      });
    },

    generateBlueprintFromIdea: (idea) => {
      const active = get().projects.find((p) => p.id === get().activeProjectId);
      if (!active) return null;
      const plan = analyzeProjectIdea(idea, active);
      mutateActiveProject((p) => ({
        ...p,
        blueprint: plan,
        metadata: {
          ...p.metadata,
          problemStatement: p.metadata.problemStatement?.trim()
            ? p.metadata.problemStatement
            : plan.ideaStatement,
        },
      }));
      get().showToast(`Blueprint generated (${plan.modules.length} modules suggested)`);
      return plan;
    },

    toggleBlueprintModule: (moduleId) => {
      mutateActiveProject((p) => {
        if (!p.blueprint) return p;
        return {
          ...p,
          blueprint: {
            ...p.blueprint,
            modules: p.blueprint.modules.map((m) =>
              m.id === moduleId ? { ...m, accepted: !m.accepted } : m,
            ),
          },
        };
      });
    },

    addCustomBlueprintModule: (mod) => {
      mutateActiveProject((p) => {
        if (!p.blueprint) return p;
        return {
          ...p,
          blueprint: {
            ...p.blueprint,
            modules: [
              ...p.blueprint.modules,
              {
                ...mod,
                id: createId('mod_custom'),
                name: mod.name.trim(),
                rationale: mod.rationale.trim() || 'Custom module added by user.',
              },
            ],
          },
        };
      });
      get().showToast(`Added module "${mod.name.trim()}"`);
    },

    removeBlueprintModule: (moduleId) => {
      mutateActiveProject((p) => {
        if (!p.blueprint) return p;
        return {
          ...p,
          blueprint: {
            ...p.blueprint,
            modules: p.blueprint.modules.filter((m) => m.id !== moduleId),
          },
        };
      });
    },

    updateBlueprintPlan: (patch) => {
      mutateActiveProject((p) => {
        if (!p.blueprint) return p;
        return {
          ...p,
          blueprint: {
            ...p.blueprint,
            ...patch,
            userRoles: patch.userRoles ? [...patch.userRoles] : p.blueprint.userRoles,
          },
        };
      });
    },

    applyBlueprintToProject: (options) => {
      const applyVisuals = options?.applyVisuals !== false;
      const applyArchitecture = options?.applyArchitecture !== false;
      const applyComponents = options?.applyComponents !== false;

      mutateActiveProject((p) => {
        const bp = p.blueprint;
        if (!bp) return p;

        const domainBp = getDomainBlueprint(bp.inferredDomainId);
        const acceptedModules = bp.modules.filter((m) => m.accepted);
        const coreFeatures = acceptedModules
          .filter((m) => m.priority !== 'optional')
          .map((m) => m.name);
        const secondaryFeatures = acceptedModules
          .filter((m) => m.priority === 'optional')
          .map((m) => m.name);

        const traitTags: string[] = [];
        if (bp.offlineFirst) traitTags.push('Offline-first / local-first storage required');
        if (bp.realtimeNeeded) traitTags.push('Real-time updates & optimistic UI');
        if (bp.multiTenant) traitTags.push('Multi-tenant workspace & RBAC isolation');

        const existingConstraints = p.metadata.technicalConstraints?.trim() ?? '';
        const nextConstraintParts = existingConstraints ? [existingConstraints] : [];
        for (const tag of traitTags) {
          if (!existingConstraints.toLowerCase().includes(tag.toLowerCase())) {
            nextConstraintParts.push(tag);
          }
        }

        let nextIdentity = p.designIdentity;
        let nextNav = p.selectedNavigation;
        if (applyVisuals) {
          nextIdentity = cloneIdentity(getPersonalityById(bp.recommendedPersonalityId).identity);
          const navInst = makeInstance(bp.recommendedNavigationId, {
            brandName: p.name || 'Studio',
          });
          if (navInst && navInst.category === 'navigation') {
            nextNav = navInst;
          }
        }

        let nextArch = p.architectureConfig;
        if (applyArchitecture) {
          const domainChanged = p.architectureConfig.domainId !== bp.inferredDomainId;
          const baseArch: ArchitectureConfig = domainChanged
            ? JSON.parse(JSON.stringify(domainBp.recommendedArchitecture))
            : {
                ...p.architectureConfig,
                securityControls: { ...p.architectureConfig.securityControls },
                performanceTargets: { ...p.architectureConfig.performanceTargets },
                testingSuite: { ...p.architectureConfig.testingSuite },
              };

          if (bp.offlineFirst) {
            baseArch.databaseEngine = 'indexeddb-local';
          }
          if (bp.multiTenant) {
            baseArch.securityControls.auditLogging = true;
          }
          if (domainChanged || baseArch.schemaEntities.length === 0) {
            baseArch.schemaEntities = buildStarterSchemaForDomain(bp.inferredDomainId);
          }
          if (domainChanged || baseArch.apiEndpoints.length === 0) {
            baseArch.apiEndpoints = buildStarterEndpointsForDomain(bp.inferredDomainId);
          }
          baseArch.domainId = bp.inferredDomainId;
          nextArch = baseArch;
        }

        const nextSelected = applyComponents
          ? deepCloneSelected(p.selectedComponents)
          : p.selectedComponents;

        if (applyComponents) {
          for (const mod of acceptedModules) {
            for (const variantId of mod.linkedVariantIds ?? []) {
              const def = getVariantById(variantId);
              if (!def || def.category === 'navigation') continue;
              const cat = def.category as NonNavCategory;
              const existingList = nextSelected[cat];
              if (existingList.some((inst) => inst.variantId === variantId)) continue;
              const inst = makeInstance(variantId);
              if (!inst) continue;
              const meta = getCategoryMeta(cat);
              if (meta.selectionMode === 'single') {
                nextSelected[cat] = [inst];
              } else {
                nextSelected[cat] = [...existingList, inst];
              }
            }
          }
        }

        return {
          ...p,
          designIdentity: nextIdentity,
          selectedNavigation: nextNav,
          selectedComponents: nextSelected,
          architectureConfig: nextArch,
          metadata: {
            ...p.metadata,
            domain: domainBp.name,
            audience: bp.targetAudience,
            userRoles: [...bp.userRoles],
            problemStatement: p.metadata.problemStatement?.trim()
              ? p.metadata.problemStatement
              : bp.ideaStatement,
            coreFeatures,
            secondaryFeatures,
            technicalConstraints: nextConstraintParts.join('; '),
          },
          blueprint: {
            ...bp,
            appliedAt: Date.now(),
          },
        };
      });
      get().showToast('Blueprint applied to workspace');
    },

    savePromptSnapshot: async (title) => {
      const active = get().projects.find((p) => p.id === get().activeProjectId);
      if (!active) return null;
      const compiled = compileDevelopmentPrompt(active);
      const md = active.customPromptOverride ?? compiled.fullMarkdown;
      const record: PromptHistoryRecord = {
        id: createId('hist'),
        projectId: active.id,
        projectName: active.name,
        title: title?.trim() || `${active.name} — ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        markdownContent: md,
        plainTextContent: active.customPromptOverride ?? compiled.fullPlainText,
        wordCount: md.trim().split(/\s+/).filter(Boolean).length,
        estimatedTokens: Math.ceil(md.length / 4),
        errorCount: compiled.validationIssues.filter((i) => i.severity === 'error').length,
        warningCount: compiled.validationIssues.filter((i) => i.severity === 'warning').length,
        createdAt: Date.now(),
      };
      await dbPut('promptHistory', record);
      set((state) => ({ promptHistory: [record, ...state.promptHistory] }));
      get().showToast('Saved prompt snapshot to IndexedDB');
      return record;
    },

    deletePromptHistory: async (id) => {
      await dbDelete('promptHistory', id);
      set((state) => ({
        promptHistory: state.promptHistory.filter((h) => h.id !== id),
      }));
      get().showToast('Snapshot removed');
    },
  };
});

export function useActiveProject(): ProjectRecord | null {
  return useStudioStore(
    (state) => state.projects.find((p) => p.id === state.activeProjectId) ?? null,
  );
}
