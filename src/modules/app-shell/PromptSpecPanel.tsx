import React from 'react';
import { Layers, Link2 } from 'lucide-react';
import type { ComponentVariantDefinition } from '@/types/schema';
import { getSevenLayerSpec } from '@/modules/architecture-engine';

interface PromptSpecPanelProps {
  definition: ComponentVariantDefinition;
}

const LAYER_COLORS: Record<string, string> = {
  Visual: 'bg-sky-500/10 text-sky-800',
  HCI: 'bg-emerald-500/10 text-emerald-800',
  Interaction: 'bg-violet-500/10 text-violet-800',
  Accessibility: 'bg-amber-500/12 text-amber-900',
  Responsive: 'bg-slate-500/12 text-slate-800',
  Engineering: 'bg-indigo-500/10 text-indigo-800',
  Testing: 'bg-rose-500/10 text-rose-800',
};

export const PromptSpecPanel: React.FC<PromptSpecPanelProps> = ({ definition }) => {
  const layers = getSevenLayerSpec(definition);
  const deps = definition.promptSpec.dependencies ?? [];

  return (
    <div className="flex flex-col gap-3.5 text-[11.5px]">
      <div>
        <div className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#818597] mb-1">
          <Layers size={12} />
          7-Layer Specification
        </div>
        <div className="font-mono text-[10.5px] text-[#6557E8] mb-1">{definition.id}</div>
        <p className="text-[#515466] leading-relaxed">{definition.promptSpec.summary}</p>
      </div>

      <div className="flex flex-col gap-2.5">
        {layers.map((entry) => (
          <div
            key={entry.layer}
            className="p-2.5 rounded-xl bg-[#FAFAFC] border border-black/[0.06]"
          >
            <div className="mb-1.5">
              <span
                className={`inline-block text-[10px] font-semibold uppercase tracking-[0.05em] px-2 py-0.5 rounded-full ${
                  LAYER_COLORS[entry.layer] ?? 'bg-black/[0.06] text-[#171923]'
                }`}
              >
                {entry.layer}
              </span>
            </div>
            <ul className="space-y-1 text-[#171923]/85 list-disc pl-3.5 leading-snug">
              {entry.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {deps.length > 0 && (
        <div>
          <h4 className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#818597] mb-1.5">
            <Link2 size={11} />
            Dependencies
          </h4>
          <div className="space-y-1.5">
            {deps.map((d, i) => (
              <div
                key={i}
                className="p-2 rounded-lg bg-[#F7F8FC] border border-black/[0.06] text-[11px]"
              >
                <div className="flex items-center justify-between gap-2 font-medium text-[#171923]">
                  <span className="capitalize">{d.targetCategory}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      d.kind === 'required'
                        ? 'bg-red-500/10 text-red-700'
                        : 'bg-[#6557E8]/10 text-[#6557E8]'
                    }`}
                  >
                    {d.kind}
                  </span>
                </div>
                <p className="text-[#515466] mt-0.5 leading-snug">{d.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
