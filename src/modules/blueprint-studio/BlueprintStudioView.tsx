import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Cpu,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  WifiOff,
  Radio,
  Building2,
  X,
} from 'lucide-react';
import type {
  BlueprintModuleCategory,
  BlueprintModulePriority,
} from '@/types/schema';
import {
  BLUEPRINT_EXAMPLE_IDEAS,
  computeJourneyProgress,
} from '@/modules/blueprint-engine';
import { VISUAL_PERSONALITY_PRESETS } from '@/modules/design-identity/presets';
import { NAVIGATION_VARIANTS } from '@/modules/component-libraries/navigation/definitions';
import { getVariantById } from '@/modules/component-libraries/components/registry';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

type ModuleFilter = 'all' | 'required' | 'recommended' | 'optional' | 'accepted';

const PRIORITY_STYLES: Record<BlueprintModulePriority, string> = {
  required: 'bg-[#1A1C1E] text-white',
  recommended: 'bg-[#F5F3FF] text-[#6557E8] border border-[#6557E8]/20',
  optional: 'bg-[#F2F2F0] text-[#5A5E63]',
};

export const BlueprintStudioView: React.FC = () => {
  const project = useActiveProject();
  const promptHistory = useStudioStore((s) => s.promptHistory);
  const setActiveSection = useStudioStore((s) => s.setActiveSection);
  const generateBlueprintFromIdea = useStudioStore((s) => s.generateBlueprintFromIdea);
  const toggleBlueprintModule = useStudioStore((s) => s.toggleBlueprintModule);
  const addCustomBlueprintModule = useStudioStore((s) => s.addCustomBlueprintModule);
  const removeBlueprintModule = useStudioStore((s) => s.removeBlueprintModule);
  const updateBlueprintPlan = useStudioStore((s) => s.updateBlueprintPlan);
  const applyBlueprintToProject = useStudioStore((s) => s.applyBlueprintToProject);

  const [ideaDraft, setIdeaDraft] = useState(
    () => project?.blueprint?.ideaStatement || project?.description || '',
  );
  const [filter, setFilter] = useState<ModuleFilter>('all');
  const [roleDraft, setRoleDraft] = useState('');
  const [showAddModule, setShowAddModule] = useState(false);
  const [modName, setModName] = useState('');
  const [modRationale, setModRationale] = useState('');
  const [modPriority, setModPriority] = useState<BlueprintModulePriority>('recommended');
  const [modCategory, setModCategory] = useState<BlueprintModuleCategory>('core');
  const [modPhase, setModPhase] = useState<1 | 2 | 3 | 4>(3);

  const [applyArchitecture, setApplyArchitecture] = useState(true);
  const [applyVisuals, setApplyVisuals] = useState(true);
  const [applyComponents, setApplyComponents] = useState(true);

  const journey = useMemo(() => {
    if (!project) return null;
    const compiled = compileDevelopmentPrompt(project);
    const hasSavedSnapshot = promptHistory.some((h) => h.projectId === project.id);
    return computeJourneyProgress(project, {
      errorCount: compiled.validationIssues.filter((i) => i.severity === 'error').length,
      hciScore: compiled.hciReport.overallScore,
      hasSavedSnapshot,
    });
  }, [project, promptHistory]);

  if (!project) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#F9F9F8] px-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#EAEAE6] flex items-center justify-center mb-3">
          <Sparkles size={20} className="text-[#6557E8]" />
        </div>
        <h2 className="text-[16px] font-semibold text-[#1A1C1E]">No active project</h2>
        <p className="text-[13px] text-[#5A5E63] mt-1 max-w-sm">
          Create or select a project from Overview to start shaping your VYRA Blueprint.
        </p>
        <button
          type="button"
          onClick={() => setActiveSection('overview')}
          className="mt-4 h-9 px-4 rounded-full bg-[#1A1C1E] text-white text-[12.5px] font-medium"
        >
          Go to Overview
        </button>
      </div>
    );
  }

  const bp = project.blueprint;

  const filteredModules = bp
    ? bp.modules.filter((m) => {
        if (filter === 'all') return true;
        if (filter === 'accepted') return m.accepted;
        return m.priority === filter;
      })
    : [];

  const acceptedCount = bp ? bp.modules.filter((m) => m.accepted).length : 0;
  const offlineAuthConflict =
    Boolean(bp?.offlineFirst) &&
    (project.architectureConfig.authStrategy === 'jwt-oauth' ||
      project.architectureConfig.authStrategy === 'session-cookie');

  const handleAnalyze = (textOverride?: string) => {
    const source = (textOverride ?? ideaDraft).trim();
    if (!source) return;
    setIdeaDraft(source);
    generateBlueprintFromIdea(source);
  };

  const handleAddRole = () => {
    if (!bp) return;
    const clean = roleDraft.trim();
    if (!clean || bp.userRoles.includes(clean)) return;
    updateBlueprintPlan({ userRoles: [...bp.userRoles, clean] });
    setRoleDraft('');
  };

  const handleAddModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modName.trim()) return;
    addCustomBlueprintModule({
      name: modName,
      category: modCategory,
      priority: modPriority,
      rationale: modRationale,
      accepted: true,
      phase: modPhase,
    });
    setModName('');
    setModRationale('');
    setShowAddModule(false);
  };

  return (
    <div className="h-full overflow-y-auto studio-scrollbar bg-[#F9F9F8]">
      <div className="max-w-[1060px] mx-auto px-7 py-8 flex flex-col gap-6 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6557E8] mb-1">
              <Sparkles size={12} />
              01 · VYRA Blueprint
            </div>
            <h1 className="text-[26px] font-semibold tracking-[-0.03em] text-[#1A1C1E]">
              One idea. One complete blueprint.
            </h1>
            <p className="text-[13.5px] text-[#5A5E63] mt-1 max-w-2xl">
              Describe what you are building in plain English. VYRA infers the domain, roles, required vs. optional modules, and smart architectural defaults locally — zero API keys required.
            </p>
          </div>
          {journey && (
            <div className="px-3 py-1.5 rounded-full bg-white border border-[#EAEAE6] text-[12px] font-medium text-[#1A1C1E] vp-tabular shrink-0 self-start sm:self-auto">
              Journey:{' '}
              <span className="text-[#2F7A5D] font-semibold">
                {journey.completedCount}/{journey.total}
              </span>{' '}
              complete
            </div>
          )}
        </div>

        {/* 6-Stage Guided Journey Strip */}
        {journey && (
          <div className="rounded-2xl bg-white border border-[#EAEAE6] p-3 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            {journey.stages.map((stage, idx) => (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveSection(stage.targetSection)}
                className={`text-left p-2.5 rounded-xl border transition-all ${
                  stage.targetSection === 'blueprint'
                    ? 'bg-[#F5F3FF] border-[#6557E8]/25'
                    : 'bg-[#F9F9F8] border-transparent hover:border-[#EAEAE6]'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 mb-1">
                  <span
                    className={`w-4.5 h-4.5 rounded-full flex items-center justify-center text-[10px] font-semibold ${
                      stage.done
                        ? 'bg-[#2F7A5D] text-white'
                        : 'bg-white border border-[#EAEAE6] text-[#5A5E63]'
                    }`}
                  >
                    {stage.done ? <Check size={10} strokeWidth={2.8} /> : idx + 1}
                  </span>
                  <span className="text-[10px] font-mono text-[#8B8F96]">{stage.targetTime}</span>
                </div>
                <div className="text-[11.5px] font-semibold text-[#1A1C1E] truncate">
                  {stage.label}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Idea Composer Card */}
        <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="blueprint-idea-input"
              className="text-[13.5px] font-semibold text-[#1A1C1E]"
            >
              Describe your software idea
            </label>
            <span className="text-[11px] text-[#8B8F96]">Target time: 3–5 minutes</span>
          </div>

          <textarea
            id="blueprint-idea-input"
            rows={3}
            value={ideaDraft}
            onChange={(e) => setIdeaDraft(e.target.value)}
            placeholder="e.g., I want to build a university management system with student enrollment, lecturer portals, course registration, and academic records."
            className="w-full p-3 rounded-xl border border-[#EAEAE6] bg-[#F9F9F8] text-[13px] text-[#1A1C1E] placeholder:text-[#8B8F96] focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25 resize-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#8B8F96] mr-1">Try an example:</span>
              {BLUEPRINT_EXAMPLE_IDEAS.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => handleAnalyze(ex.prompt)}
                  className="px-2.5 py-1 rounded-full bg-[#F9F9F8] hover:bg-[#F5F3FF] border border-[#EAEAE6] hover:border-[#6557E8]/30 text-[11px] font-medium text-[#5A5E63] hover:text-[#6557E8] transition-colors"
                >
                  {ex.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handleAnalyze()}
              disabled={!ideaDraft.trim()}
              className="h-9 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#1A1C1E] hover:bg-[#2C2F34] text-white text-[12.5px] font-medium disabled:opacity-40 transition-colors shrink-0"
            >
              <Sparkles size={13.5} />
              Analyze Idea &amp; Build Blueprint
            </button>
          </div>
        </section>

        {/* Generated Blueprint Sections */}
        {bp && (
          <>
            {/* Product Understanding & Architectural Traits */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#8B8F96]">
                      Inferred Product Profile
                    </div>
                    <h2 className="text-[16px] font-semibold text-[#1A1C1E] mt-0.5">
                      {bp.applicationType}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-[#F5F3FF] text-[#6557E8] text-[11px] font-semibold font-mono">
                      {bp.inferredDomainId}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#2F7A5D]/10 text-[#2F7A5D] text-[11px] font-semibold vp-tabular">
                      {bp.confidenceScore}% match
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bp-audience-input"
                    className="block text-[11.5px] font-semibold text-[#1A1C1E] mb-1"
                  >
                    Target Audience
                  </label>
                  <input
                    id="bp-audience-input"
                    value={bp.targetAudience}
                    onChange={(e) => updateBlueprintPlan({ targetAudience: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12.5px] text-[#1A1C1E] focus:outline-none focus:ring-2 focus:ring-[#6557E8]/20"
                  />
                </div>

                <div>
                  <div className="text-[11.5px] font-semibold text-[#1A1C1E] mb-1.5">
                    User Roles
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {bp.userRoles.map((role) => (
                      <span
                        key={role}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] text-[11.5px] font-medium text-[#1A1C1E]"
                      >
                        {role}
                        <button
                          type="button"
                          onClick={() =>
                            updateBlueprintPlan({
                              userRoles: bp.userRoles.filter((r) => r !== role),
                            })
                          }
                          aria-label={`Remove role ${role}`}
                          className="text-[#8B8F96] hover:text-[#C33D4D]"
                        >
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-1.5 max-w-sm">
                    <input
                      value={roleDraft}
                      onChange={(e) => setRoleDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddRole();
                        }
                      }}
                      placeholder="Add role (e.g., Dean, Support)"
                      className="flex-1 h-8 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px]"
                    />
                    <button
                      type="button"
                      onClick={handleAddRole}
                      disabled={!roleDraft.trim()}
                      className="h-8 px-3 rounded-lg border border-[#EAEAE6] bg-white hover:bg-[#F9F9F8] text-[11.5px] font-medium disabled:opacity-40"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-[11.5px] font-semibold text-[#1A1C1E] mb-1.5">
                    Primary Workflows
                  </div>
                  <ul className="flex flex-col gap-1.5">
                    {bp.coreWorkflows.map((wf) => (
                      <li key={wf} className="flex items-start gap-2 text-[12px] text-[#5A5E63]">
                        <CheckCircle2 size={13} className="text-[#2F7A5D] shrink-0 mt-0.5" />
                        <span>{wf}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Architectural Trait Toggles */}
              <div className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Cpu size={14.5} className="text-[#6557E8]" />
                  <h3 className="text-[13.5px] font-semibold text-[#1A1C1E]">
                    Architectural Traits
                  </h3>
                </div>
                <p className="text-[11.5px] text-[#5A5E63]">
                  Toggle core runtime constraints detected from your idea.
                </p>

                {[
                  {
                    key: 'offlineFirst' as const,
                    label: 'Offline-First',
                    desc: 'Local persistence (IndexedDB / SQLite) and resilient sync UX.',
                    active: bp.offlineFirst,
                    icon: WifiOff,
                  },
                  {
                    key: 'realtimeNeeded' as const,
                    label: 'Real-Time Updates',
                    desc: 'Live feeds, presence cues, notifications, and optimistic state.',
                    active: bp.realtimeNeeded,
                    icon: Radio,
                  },
                  {
                    key: 'multiTenant' as const,
                    label: 'Multi-Tenant Workspaces',
                    desc: 'Organization scoping, RBAC boundaries, and audit logs.',
                    active: bp.multiTenant,
                    icon: Building2,
                  },
                ].map((trait) => {
                  const Icon = trait.icon;
                  return (
                    <button
                      key={trait.key}
                      type="button"
                      onClick={() => updateBlueprintPlan({ [trait.key]: !trait.active })}
                      className={`text-left p-3 rounded-xl border transition-all ${
                        trait.active
                          ? 'bg-[#F5F3FF] border-[#6557E8]/35'
                          : 'bg-[#F9F9F8] border-[#EAEAE6] hover:border-[#D4D4CE]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#1A1C1E]">
                          <Icon
                            size={13.5}
                            className={trait.active ? 'text-[#6557E8]' : 'text-[#8B8F96]'}
                          />
                          {trait.label}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            trait.active
                              ? 'bg-[#6557E8] text-white'
                              : 'bg-white border border-[#EAEAE6] text-[#8B8F96]'
                          }`}
                        >
                          {trait.active ? 'On' : 'Off'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5A5E63] mt-1 leading-snug">{trait.desc}</p>
                    </button>
                  );
                })}

                {offlineAuthConflict && (
                  <div className="p-3 rounded-xl bg-amber-500/[0.08] border border-amber-600/25 flex items-start gap-2">
                    <AlertTriangle size={14} className="text-amber-700 shrink-0 mt-0.5" />
                    <div className="text-[11px] text-amber-900 leading-snug">
                      <strong>Conflict noticed:</strong> Offline-first is enabled while Systems uses cloud auth ({project.architectureConfig.authStrategy}). Review Auth strategy in{' '}
                      <button
                        type="button"
                        onClick={() => setActiveSection('architecture')}
                        className="underline font-semibold"
                      >
                        Systems &amp; Stack
                      </button>{' '}
                      to support offline sessions or local-only unlock.
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Recommended Modules (Accept / Reject) */}
            <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Layers size={15} className="text-[#6557E8]" />
                    <h2 className="text-[15px] font-semibold text-[#1A1C1E]">
                      Recommended Modules ({acceptedCount}/{bp.modules.length} accepted)
                    </h2>
                  </div>
                  <p className="text-[12px] text-[#5A5E63] mt-0.5">
                    Required and recommended modules start accepted; optional modules stay off until you opt in. Rejected modules are explicitly flagged as out of scope in your AI prompt.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddModule((v) => !v)}
                  className="h-8 px-3 inline-flex items-center gap-1.5 rounded-full border border-[#EAEAE6] bg-[#F9F9F8] hover:border-[#D4D4CE] text-[12px] font-medium text-[#1A1C1E] self-start sm:self-auto shrink-0"
                >
                  <Plus size={13} />
                  Add Custom Module
                </button>
              </div>

              {showAddModule && (
                <form
                  onSubmit={handleAddModule}
                  className="p-3.5 rounded-xl bg-[#F9F9F8] border border-[#EAEAE6] grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end"
                >
                  <div className="md:col-span-3">
                    <label className="block text-[10.5px] font-semibold text-[#5A5E63] mb-1">
                      Module Name
                    </label>
                    <input
                      value={modName}
                      onChange={(e) => setModName(e.target.value)}
                      placeholder="e.g., Library Inventory"
                      className="w-full h-8 px-2.5 rounded-lg border border-[#EAEAE6] bg-white text-[12px]"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block text-[10.5px] font-semibold text-[#5A5E63] mb-1">
                      Rationale
                    </label>
                    <input
                      value={modRationale}
                      onChange={(e) => setModRationale(e.target.value)}
                      placeholder="Why this module matters"
                      className="w-full h-8 px-2.5 rounded-lg border border-[#EAEAE6] bg-white text-[12px]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10.5px] font-semibold text-[#5A5E63] mb-1">
                      Priority
                    </label>
                    <select
                      value={modPriority}
                      onChange={(e) => setModPriority(e.target.value as BlueprintModulePriority)}
                      className="w-full h-8 px-2 rounded-lg border border-[#EAEAE6] bg-white text-[12px]"
                    >
                      <option value="required">Required</option>
                      <option value="recommended">Recommended</option>
                      <option value="optional">Optional</option>
                    </select>
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-[10.5px] font-semibold text-[#5A5E63] mb-1">
                      Phase
                    </label>
                    <select
                      value={modPhase}
                      onChange={(e) => setModPhase(Number(e.target.value) as 1 | 2 | 3 | 4)}
                      className="w-full h-8 px-1.5 rounded-lg border border-[#EAEAE6] bg-white text-[12px]"
                    >
                      <option value={1}>01</option>
                      <option value={2}>02</option>
                      <option value={3}>03</option>
                      <option value={4}>04</option>
                    </select>
                  </div>
                  <div className="md:col-span-2 flex gap-1.5">
                    <select
                      value={modCategory}
                      onChange={(e) => setModCategory(e.target.value as BlueprintModuleCategory)}
                      className="sr-only"
                    >
                      <option value="core">core</option>
                    </select>
                    <button
                      type="submit"
                      disabled={!modName.trim()}
                      className="flex-1 h-8 rounded-lg bg-[#1A1C1E] text-white text-[12px] font-medium disabled:opacity-40"
                    >
                      Add
                    </button>
                  </div>
                </form>
              )}

              {/* Filter Pills */}
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'required', 'recommended', 'optional', 'accepted'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1 rounded-full text-[11.5px] font-medium capitalize transition-colors ${
                      filter === f
                        ? 'bg-[#1A1C1E] text-white'
                        : 'bg-[#F9F9F8] border border-[#EAEAE6] text-[#5A5E63] hover:text-[#1A1C1E]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredModules.map((mod) => {
                  const isCustom = mod.id.startsWith('mod_custom');
                  return (
                    <div
                      key={mod.id}
                      className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                        mod.accepted
                          ? 'bg-white border-[#EAEAE6]'
                          : 'bg-[#F9F9F8] border-[#EAEAE6] opacity-75'
                      }`}
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${PRIORITY_STYLES[mod.priority]}`}
                            >
                              {mod.priority}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] text-[#5A5E63]">
                              Phase 0{mod.phase}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {isCustom && (
                              <button
                                type="button"
                                onClick={() => removeBlueprintModule(mod.id)}
                                aria-label={`Delete ${mod.name}`}
                                className="p-1 rounded-lg text-[#8B8F96] hover:text-[#C33D4D] hover:bg-red-50"
                              >
                                <Trash2 size={12.5} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleBlueprintModule(mod.id)}
                              className={`h-7 px-2.5 rounded-full text-[11px] font-semibold transition-colors inline-flex items-center gap-1 ${
                                mod.accepted
                                  ? 'bg-[#2F7A5D]/12 text-[#2F7A5D] hover:bg-[#2F7A5D]/20'
                                  : 'bg-white border border-[#EAEAE6] text-[#5A5E63] hover:text-[#1A1C1E]'
                              }`}
                            >
                              {mod.accepted ? (
                                <>
                                  <Check size={11} strokeWidth={2.6} />
                                  Accepted
                                </>
                              ) : (
                                'Include'
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="text-[13px] font-semibold text-[#1A1C1E]">{mod.name}</div>
                        <p className="text-[11.5px] text-[#5A5E63] leading-relaxed">
                          {mod.rationale}
                        </p>
                      </div>

                      {((mod.linkedEntities?.length ?? 0) > 0 ||
                        (mod.linkedVariantIds?.length ?? 0) > 0) && (
                        <div className="flex flex-wrap gap-1 pt-2 border-t border-[#EAEAE6]/70">
                          {mod.linkedEntities?.map((ent) => (
                            <span
                              key={ent}
                              className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F9F9F8] border border-[#EAEAE6] text-[#5A5E63]"
                            >
                              Entity: {ent}
                            </span>
                          ))}
                          {mod.linkedVariantIds?.map((vid) => {
                            const v = getVariantById(vid);
                            return (
                              <span
                                key={vid}
                                className="text-[10px] px-1.5 py-0.5 rounded bg-[#F5F3FF] text-[#6557E8]"
                              >
                                UI: {v?.name ?? vid}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Visual Direction & One-Click Apply Card */}
            <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#1A1C1E]">
                    Visual Defaults &amp; Apply Blueprint
                  </h2>
                  <p className="text-[12px] text-[#5A5E63] mt-0.5">
                    Apply these inferred defaults directly across Design Identity, Navigation, Components, and Systems.
                  </p>
                </div>
                {bp.appliedAt && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2F7A5D]/12 text-[#2F7A5D] text-[11.5px] font-semibold">
                    <Check size={12} strokeWidth={2.6} />
                    Applied
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="bp-personality-select"
                    className="block text-[11.5px] font-semibold text-[#1A1C1E] mb-1"
                  >
                    Recommended Visual Personality
                  </label>
                  <select
                    id="bp-personality-select"
                    value={bp.recommendedPersonalityId}
                    onChange={(e) =>
                      updateBlueprintPlan({ recommendedPersonalityId: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12.5px] text-[#1A1C1E]"
                  >
                    {VISUAL_PERSONALITY_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.name} — {preset.tagline}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bp-nav-select"
                    className="block text-[11.5px] font-semibold text-[#1A1C1E] mb-1"
                  >
                    Recommended Navigation Architecture
                  </label>
                  <select
                    id="bp-nav-select"
                    value={bp.recommendedNavigationId}
                    onChange={(e) =>
                      updateBlueprintPlan({ recommendedNavigationId: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12.5px] text-[#1A1C1E]"
                  >
                    {NAVIGATION_VARIANTS.map((nav) => (
                      <option key={nav.id} value={nav.id}>
                        {nav.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-[12px] text-[#1A1C1E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyArchitecture}
                    onChange={(e) => setApplyArchitecture(e.target.checked)}
                    className="rounded border-[#D4D4CE] accent-[#6557E8]"
                  />
                  Apply Architecture &amp; Data Model
                </label>
                <label className="inline-flex items-center gap-2 text-[12px] text-[#1A1C1E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyVisuals}
                    onChange={(e) => setApplyVisuals(e.target.checked)}
                    className="rounded border-[#D4D4CE] accent-[#6557E8]"
                  />
                  Apply Visual Direction &amp; Navigation
                </label>
                <label className="inline-flex items-center gap-2 text-[12px] text-[#1A1C1E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyComponents}
                    onChange={(e) => setApplyComponents(e.target.checked)}
                    className="rounded border-[#D4D4CE] accent-[#6557E8]"
                  />
                  Merge Linked UI Components
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#EAEAE6]">
                <button
                  type="button"
                  onClick={() =>
                    applyBlueprintToProject({
                      applyArchitecture,
                      applyVisuals,
                      applyComponents,
                    })
                  }
                  className="h-9 px-5 inline-flex items-center gap-1.5 rounded-full bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12.5px] font-medium transition-colors"
                >
                  <Check size={14} />
                  Apply Blueprint to Workspace
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('compose')}
                  className="h-9 px-4 inline-flex items-center gap-1.5 rounded-full border border-[#EAEAE6] bg-white hover:border-[#D4D4CE] text-[#1A1C1E] text-[12.5px] font-medium transition-colors"
                >
                  Continue to 02 · Studio
                  <ArrowRight size={13.5} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('references')}
                  className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-full text-[#5A5E63] hover:text-[#1A1C1E] hover:bg-[#F9F9F8] text-[12px] font-medium transition-colors"
                >
                  Add Visual References
                </button>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
