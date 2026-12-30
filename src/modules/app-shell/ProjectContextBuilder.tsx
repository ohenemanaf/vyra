import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import { TasteBriefSection } from './TasteBriefSection';

interface ListEditorProps {
  label: string;
  placeholder: string;
  items: string[];
  onAdd: (value: string) => void;
  onRemove: (index: number) => void;
}

const ListEditor: React.FC<ListEditorProps> = ({
  label,
  placeholder,
  items,
  onAdd,
  onRemove,
}) => {
  const [draft, setDraft] = useState('');

  const submit = () => {
    const clean = draft.trim();
    if (!clean) return;
    onAdd(clean);
    setDraft('');
  };

  return (
    <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[12.5px] font-semibold text-[#1A1C1E]">{label}</span>
        <span className="text-[10.5px] font-mono text-[#8B8F96] vp-tabular">{items.length}</span>
      </div>
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={placeholder}
          className="flex-1 h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
        />
        <button
          type="button"
          disabled={!draft.trim()}
          onClick={submit}
          className="h-8 px-2.5 rounded-lg bg-[#1A1C1E] text-white text-[11.5px] font-medium inline-flex items-center gap-1 disabled:opacity-40"
        >
          <Plus size={12} /> Add
        </button>
      </div>
      {items.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {items.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F9F9F8] border border-black/[0.06] text-[11.5px] text-[#1A1C1E]"
            >
              <span>{item}</span>
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => onRemove(idx)}
                className="text-[#8B8F96] hover:text-red-600"
              >
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const ProjectContextBuilder: React.FC = () => {
  const project = useActiveProject();
  const updateProjectDetails = useStudioStore((s) => s.updateProjectDetails);

  if (!project) return null;

  const meta = project.metadata;

  const addItem = (
    key:
      | 'userRoles'
      | 'coreFeatures'
      | 'secondaryFeatures'
      | 'businessRules'
      | 'functionalRequirements'
      | 'nonFunctionalRequirements',
    value: string,
  ) => {
    const current = meta[key] ?? [];
    updateProjectDetails({ metadata: { [key]: [...current, value] } });
  };

  const removeItem = (
    key:
      | 'userRoles'
      | 'coreFeatures'
      | 'secondaryFeatures'
      | 'businessRules'
      | 'functionalRequirements'
      | 'nonFunctionalRequirements',
    index: number,
  ) => {
    const current = meta[key] ?? [];
    updateProjectDetails({ metadata: { [key]: current.filter((_, i) => i !== index) } });
  };

  return (
    <div className="max-w-[920px] mx-auto flex flex-col gap-4 pb-6">
      <div className="rounded-2xl bg-white border border-black/[0.08] p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-[12px] font-semibold text-[#1A1C1E] mb-1">
            Problem Statement
          </label>
          <textarea
            rows={2}
            value={meta.problemStatement ?? ''}
            onChange={(e) =>
              updateProjectDetails({ metadata: { problemStatement: e.target.value } })
            }
            placeholder="What concrete problem does this product solve, and why does it matter?"
            className="w-full px-3 py-2 text-[12.5px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg resize-none"
          />
        </div>

        <div>
          <label className="block text-[12px] font-semibold text-[#1A1C1E] mb-1">
            Primary Goals
          </label>
          <input
            value={meta.goals}
            onChange={(e) => updateProjectDetails({ metadata: { goals: e.target.value } })}
            placeholder="Measurable outcomes or launch milestones"
            className="w-full h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          />
        </div>

        <div>
          <label className="block text-[12px] font-semibold text-[#1A1C1E] mb-1">
            Technical Constraints
          </label>
          <input
            value={meta.technicalConstraints ?? ''}
            onChange={(e) =>
              updateProjectDetails({ metadata: { technicalConstraints: e.target.value } })
            }
            placeholder="e.g., Must run offline, no external CDNs, strict TS"
            className="w-full h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <ListEditor
          label="User Roles"
          placeholder="e.g., Workspace Admin"
          items={meta.userRoles ?? []}
          onAdd={(v) => addItem('userRoles', v)}
          onRemove={(i) => removeItem('userRoles', i)}
        />
        <ListEditor
          label="Core Features"
          placeholder="e.g., Idempotent transfer workflow"
          items={meta.coreFeatures ?? []}
          onAdd={(v) => addItem('coreFeatures', v)}
          onRemove={(i) => removeItem('coreFeatures', i)}
        />
        <ListEditor
          label="Secondary Features"
          placeholder="e.g., CSV export & saved filters"
          items={meta.secondaryFeatures ?? []}
          onAdd={(v) => addItem('secondaryFeatures', v)}
          onRemove={(i) => removeItem('secondaryFeatures', i)}
        />
        <ListEditor
          label="Business Rules"
          placeholder="e.g., Only admins can approve payouts"
          items={meta.businessRules ?? []}
          onAdd={(v) => addItem('businessRules', v)}
          onRemove={(i) => removeItem('businessRules', i)}
        />
        <ListEditor
          label="Functional Requirements"
          placeholder="e.g., Support Undo/Redo across edits"
          items={meta.functionalRequirements ?? []}
          onAdd={(v) => addItem('functionalRequirements', v)}
          onRemove={(i) => removeItem('functionalRequirements', i)}
        />
        <ListEditor
          label="Non-Functional Requirements"
          placeholder="e.g., LCP < 2.5s, WCAG 2.2 AA"
          items={meta.nonFunctionalRequirements ?? []}
          onAdd={(v) => addItem('nonFunctionalRequirements', v)}
          onRemove={(i) => removeItem('nonFunctionalRequirements', i)}
        />
      </div>

      <TasteBriefSection />
    </div>
  );
};
