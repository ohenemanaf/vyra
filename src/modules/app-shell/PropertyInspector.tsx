import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { PropertyControlSchema } from '@/types/schema';

interface PropertyInspectorProps {
  schema: PropertyControlSchema[];
  values: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  onReset?: () => void;
  title?: string;
  subtitle?: string;
}

export const PropertyInspector: React.FC<PropertyInspectorProps> = ({
  schema,
  values,
  onChange,
  onReset,
  title,
  subtitle,
}) => {
  return (
    <div className="flex flex-col gap-4">
      {(title || onReset) && (
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-black/[0.07]">
          <div className="min-w-0">
            {title && (
              <h3 className="text-[13px] font-semibold text-[#171923] tracking-[-0.01em] truncate">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-[11.5px] text-[#818597] mt-0.5 leading-snug">
                {subtitle}
              </p>
            )}
          </div>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              title="Reset to defaults"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#515466] hover:text-[#171923] px-2 py-1 rounded-md hover:bg-black/[0.05] transition-colors shrink-0"
            >
              <RotateCcw size={11} />
              Reset
            </button>
          )}
        </div>
      )}

      {schema.length === 0 ? (
        <p className="text-[12px] text-[#818597]">
          No configurable properties for this variant.
        </p>
      ) : (
        <div className="flex flex-col gap-3.5">
          {schema.map((control) => {
            const currentValue = values[control.key] ?? control.defaultValue;

            if (control.type === 'text') {
              return (
                <div key={control.key} className="flex flex-col gap-1.5">
                  <label className="text-[11.5px] font-medium text-[#515466]">
                    {control.label}
                  </label>
                  <input
                    type="text"
                    value={typeof currentValue === 'string' ? currentValue : ''}
                    placeholder={control.placeholder}
                    onChange={(e) => onChange(control.key, e.target.value)}
                    className="w-full h-8 px-2.5 text-[12.5px] text-[#171923] bg-[#F7F8FC] border border-black/[0.1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25 focus:border-[#6557E8] focus:bg-white transition-all"
                  />
                </div>
              );
            }

            if (control.type === 'boolean') {
              const checked = Boolean(currentValue);
              return (
                <label
                  key={control.key}
                  className="flex items-center justify-between gap-3 py-0.5 cursor-pointer select-none"
                >
                  <span className="text-[12px] font-medium text-[#171923]">
                    {control.label}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => onChange(control.key, !checked)}
                    className={`w-8 h-[18px] rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                      checked ? 'bg-[#6557E8] justify-end' : 'bg-black/[0.14] justify-start'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
                  </button>
                </label>
              );
            }

            if (control.type === 'range') {
              const numVal =
                typeof currentValue === 'number'
                  ? currentValue
                  : control.defaultValue;
              return (
                <div key={control.key} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11.5px] font-medium text-[#515466]">
                      {control.label}
                    </span>
                    <span className="text-[11.5px] font-medium text-[#171923] vp-tabular font-mono">
                      {numVal}
                      {control.unit ?? ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={control.min}
                    max={control.max}
                    step={control.step}
                    value={numVal}
                    onChange={(e) => onChange(control.key, Number(e.target.value))}
                    className="studio-range w-full"
                  />
                </div>
              );
            }

            if (control.type === 'segmented') {
              const val = String(currentValue);
              return (
                <div key={control.key} className="flex flex-col gap-1.5">
                  <span className="text-[11.5px] font-medium text-[#515466]">
                    {control.label}
                  </span>
                  <div className="grid auto-cols-fr grid-flow-col p-0.5 rounded-lg bg-black/[0.05] border border-black/[0.05]">
                    {control.options.map((opt) => {
                      const active = val === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => onChange(control.key, opt.value)}
                          className={`text-[11.5px] py-1 px-2 rounded-md transition-all truncate ${
                            active
                              ? 'bg-white text-[#171923] font-medium shadow-xs'
                              : 'text-[#515466] hover:text-[#171923]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }

            if (control.type === 'select') {
              return (
                <div key={control.key} className="flex flex-col gap-1.5">
                  <label className="text-[11.5px] font-medium text-[#515466]">
                    {control.label}
                  </label>
                  <select
                    value={String(currentValue)}
                    onChange={(e) => onChange(control.key, e.target.value)}
                    className="w-full h-8 px-2 text-[12px] text-[#171923] bg-[#F7F8FC] border border-black/[0.1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25"
                  >
                    {control.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            // tone swatch picker
            const activeTone = String(currentValue);
            return (
              <div key={control.key} className="flex flex-col gap-1.5">
                <span className="text-[11.5px] font-medium text-[#515466]">
                  {control.label}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {control.options.map((opt) => {
                    const active = activeTone === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChange(control.key, opt.value)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all ${
                          active
                            ? 'bg-white border-[#6557E8] text-[#171923] shadow-xs'
                            : 'bg-[#F7F8FC] border-black/[0.08] text-[#515466] hover:border-black/[0.16]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: opt.color }}
                        />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
