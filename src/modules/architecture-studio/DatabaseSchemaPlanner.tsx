import React, { useMemo, useState } from 'react';
import { Copy, Database, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  generateSqlDdlPreview,
  getDomainBlueprint,
} from '@/modules/architecture-engine';
import { copyToClipboard } from '@/modules/export-utils';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import type { SchemaFieldType } from '@/types/schema';

const FIELD_TYPES: SchemaFieldType[] = [
  'uuid',
  'string',
  'text',
  'integer',
  'decimal',
  'boolean',
  'timestamp',
  'json',
];

export const DatabaseSchemaPlanner: React.FC = () => {
  const project = useActiveProject();
  const addSchemaEntity = useStudioStore((s) => s.addSchemaEntity);
  const deleteSchemaEntity = useStudioStore((s) => s.deleteSchemaEntity);
  const addSchemaField = useStudioStore((s) => s.addSchemaField);
  const deleteSchemaField = useStudioStore((s) => s.deleteSchemaField);
  const seedDomainDataModel = useStudioStore((s) => s.seedDomainDataModel);
  const showToast = useStudioStore((s) => s.showToast);

  const [newEntityName, setNewEntityName] = useState('');
  const [newEntityDesc, setNewEntityDesc] = useState('');
  const [fieldDrafts, setFieldDrafts] = useState<
    Record<string, { name: string; type: SchemaFieldType; required: boolean; unique: boolean; indexed: boolean; relationTo: string }>
  >({});

  const entities = project?.architectureConfig.schemaEntities ?? [];
  const sqlPreview = useMemo(() => generateSqlDdlPreview(entities), [entities]);

  if (!project) return null;

  const domain = getDomainBlueprint(project.architectureConfig.domainId);

  const getDraft = (entityId: string) =>
    fieldDrafts[entityId] ?? {
      name: '',
      type: 'string' as SchemaFieldType,
      required: true,
      unique: false,
      indexed: false,
      relationTo: '',
    };

  const setDraft = (
    entityId: string,
    patch: Partial<{ name: string; type: SchemaFieldType; required: boolean; unique: boolean; indexed: boolean; relationTo: string }>,
  ) => {
    setFieldDrafts((prev) => ({
      ...prev,
      [entityId]: { ...getDraft(entityId), ...patch },
    }));
  };

  const handleAddEntity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntityName.trim()) return;
    addSchemaEntity(newEntityName, newEntityDesc);
    setNewEntityName('');
    setNewEntityDesc('');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Add Entity + Seed Toolbar */}
      <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-wrap items-end justify-between gap-3">
        <form onSubmit={handleAddEntity} className="flex flex-wrap items-end gap-2.5 flex-1 min-w-[260px]">
          <div className="w-44">
            <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">Entity Name</label>
            <input
              value={newEntityName}
              onChange={(e) => setNewEntityName(e.target.value)}
              placeholder="e.g., Invoice"
              className="w-full h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
            />
          </div>
          <div className="flex-1 min-w-[180px]">
            <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">Description</label>
            <input
              value={newEntityDesc}
              onChange={(e) => setNewEntityDesc(e.target.value)}
              placeholder="Billing record issued to workspace"
              className="w-full h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={!newEntityName.trim()}
            className="h-8 px-3 inline-flex items-center gap-1 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12px] font-medium disabled:opacity-45"
          >
            <Plus size={13} /> Add Entity
          </button>
        </form>

        <button
          type="button"
          onClick={() => seedDomainDataModel(domain.id)}
          className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-[#F9F9F8] hover:bg-white text-[11.5px] font-medium text-[#1A1C1E]"
        >
          <Sparkles size={12.5} className="text-[#6557E8]" />
          Seed {domain.name} Model
        </button>
      </div>

      {/* Main Split: Entity Cards + Live SQL DDL */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-4 items-start">
        <div className="flex flex-col gap-3.5">
          {entities.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-dashed border-black/[0.15] text-center">
              <Database size={20} className="mx-auto text-[#8B8F96] mb-2" />
              <div className="text-[13px] font-medium text-[#1A1C1E]">No schema entities defined</div>
              <p className="text-[12px] text-[#8B8F96] mt-0.5">
                Add an entity above or seed the recommended {domain.name} schema.
              </p>
            </div>
          ) : (
            entities.map((ent) => {
              const draft = getDraft(ent.id);
              return (
                <div key={ent.id} className="rounded-2xl bg-white border border-black/[0.08] overflow-hidden">
                  <div className="px-4 py-3 border-b border-black/[0.06] flex items-start justify-between gap-2 bg-[#FAFAFC]">
                    <div>
                      <div className="text-[13.5px] font-semibold text-[#1A1C1E] font-mono">
                        {ent.name}
                      </div>
                      <div className="text-[11px] text-[#8B8F96]">{ent.description}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteSchemaEntity(ent.id)}
                      title={`Delete ${ent.name}`}
                      className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-red-600 flex items-center justify-center text-[#8B8F96]"
                    >
                      <Trash2 size={12.5} />
                    </button>
                  </div>

                  <div className="divide-y divide-black/[0.05]">
                    {ent.fields.map((f) => (
                      <div key={f.id} className="px-4 py-2 flex items-center justify-between gap-2 text-[11.5px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono font-medium text-[#1A1C1E]">{f.name}</span>
                          <span className="font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-[#F9F9F8] text-[#5A5E63]">
                            {f.type}
                          </span>
                          {f.relationTo && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#6557E8]/10 text-[#6557E8] font-mono">
                              → {f.relationTo}
                            </span>
                          )}
                          {f.unique && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-800">
                              unique
                            </span>
                          )}
                          {f.indexed && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-800">
                              idx
                            </span>
                          )}
                          {!f.required && (
                            <span className="text-[10px] text-[#8B8F96]">nullable</span>
                          )}
                        </div>
                        {f.name !== 'id' && (
                          <button
                            type="button"
                            onClick={() => deleteSchemaField(ent.id, f.id)}
                            className="p-1 rounded hover:bg-red-500/10 hover:text-red-600 text-[#8B8F96]"
                          >
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Inline Add Field Row */}
                  <div className="px-4 py-2.5 bg-[#FAFAFC] border-t border-black/[0.06] flex flex-wrap items-center gap-2">
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft(ent.id, { name: e.target.value })}
                      placeholder="field_name"
                      className="w-32 h-7 px-2 font-mono text-[11px] bg-white border border-black/[0.1] rounded-md"
                    />
                    <select
                      value={draft.type}
                      onChange={(e) => setDraft(ent.id, { type: e.target.value as SchemaFieldType })}
                      className="h-7 px-1.5 font-mono text-[11px] bg-white border border-black/[0.1] rounded-md"
                    >
                      {FIELD_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <input
                      value={draft.relationTo}
                      onChange={(e) => setDraft(ent.id, { relationTo: e.target.value })}
                      placeholder="FK entity?"
                      className="w-24 h-7 px-2 text-[11px] bg-white border border-black/[0.1] rounded-md"
                    />
                    <label className="inline-flex items-center gap-1 text-[10.5px] text-[#5A5E63]">
                      <input
                        type="checkbox"
                        checked={draft.unique}
                        onChange={(e) => setDraft(ent.id, { unique: e.target.checked })}
                      />
                      uniq
                    </label>
                    <label className="inline-flex items-center gap-1 text-[10.5px] text-[#5A5E63]">
                      <input
                        type="checkbox"
                        checked={draft.indexed}
                        onChange={(e) => setDraft(ent.id, { indexed: e.target.checked })}
                      />
                      idx
                    </label>
                    <button
                      type="button"
                      disabled={!draft.name.trim()}
                      onClick={() => {
                        addSchemaField(ent.id, {
                          name: draft.name,
                          type: draft.type,
                          required: draft.required,
                          unique: draft.unique,
                          indexed: draft.indexed,
                          relationTo: draft.relationTo.trim() || undefined,
                        });
                        setDraft(ent.id, { name: '', unique: false, indexed: false, relationTo: '' });
                      }}
                      className="h-7 px-2.5 rounded-md bg-[#1A1C1E] text-white text-[11px] font-medium disabled:opacity-40 ml-auto"
                    >
                      + Field
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Live SQL DDL Output */}
        <div className="rounded-2xl bg-white border border-black/[0.08] overflow-hidden sticky top-0">
          <div className="px-4 py-2.5 border-b border-black/[0.06] flex items-center justify-between bg-[#FAFAFC]">
            <span className="text-[11.5px] font-semibold text-[#1A1C1E]">
              Live SQL DDL Preview
            </span>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyToClipboard(sqlPreview);
                showToast(ok ? 'Copied SQL DDL to clipboard' : 'Copy failed');
              }}
              className="h-6 px-2 rounded-md hover:bg-black/[0.06] text-[10.5px] font-medium text-[#5A5E63] inline-flex items-center gap-1"
            >
              <Copy size={11} /> Copy SQL
            </button>
          </div>
          <pre className="p-4 m-0 font-mono text-[11px] leading-[1.6] text-[#1A1C1E] overflow-x-auto max-h-[480px] studio-scrollbar">
            {sqlPreview}
          </pre>
        </div>
      </div>
    </div>
  );
};
