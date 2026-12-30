import React, { useState } from 'react';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { getDomainBlueprint } from '@/modules/architecture-engine';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import type { ApiEndpointSpec, ApiHttpMethod } from '@/types/schema';

const METHOD_COLORS: Record<ApiHttpMethod, string> = {
  GET: 'bg-emerald-500/12 text-emerald-800',
  POST: 'bg-sky-500/12 text-sky-800',
  PUT: 'bg-amber-500/15 text-amber-900',
  PATCH: 'bg-amber-500/15 text-amber-900',
  DELETE: 'bg-red-500/12 text-red-800',
};

export const ApiContractPlanner: React.FC = () => {
  const project = useActiveProject();
  const addApiEndpoint = useStudioStore((s) => s.addApiEndpoint);
  const deleteApiEndpoint = useStudioStore((s) => s.deleteApiEndpoint);
  const seedDomainDataModel = useStudioStore((s) => s.seedDomainDataModel);

  const [method, setMethod] = useState<ApiHttpMethod>('POST');
  const [path, setPath] = useState('/api/v1/');
  const [summary, setSummary] = useState('');
  const [authScope, setAuthScope] = useState<ApiEndpointSpec['authScope']>('authenticated');
  const [requestSummary, setRequestSummary] = useState('');
  const [responseSummary, setResponseSummary] = useState('201 Created');
  const [idempotent, setIdempotent] = useState(false);

  if (!project) return null;

  const endpoints = project.architectureConfig.apiEndpoints;
  const domain = getDomainBlueprint(project.architectureConfig.domainId);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!path.trim()) return;
    addApiEndpoint({
      method,
      path,
      summary: summary.trim() || `${method} ${path.trim()}`,
      authScope,
      requestSummary: requestSummary.trim(),
      responseSummary: responseSummary.trim(),
      idempotent,
    });
    setPath('/api/v1/');
    setSummary('');
    setRequestSummary('');
    setIdempotent(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Add Endpoint Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-semibold text-[#1A1C1E]">Add API Endpoint Contract</h2>
          <button
            type="button"
            onClick={() => seedDomainDataModel(domain.id)}
            className="h-7 px-2.5 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-[#F9F9F8] hover:bg-white text-[11px] font-medium text-[#1A1C1E]"
          >
            <Sparkles size={11.5} className="text-[#6557E8]" />
            Seed {domain.name} Endpoints
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as ApiHttpMethod)}
            className="sm:col-span-2 h-8 px-2 font-mono text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          >
            {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as ApiHttpMethod[]).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <input
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="/api/v1/resource/:id"
            className="sm:col-span-4 h-8 px-2.5 font-mono text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          />
          <input
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Endpoint purpose"
            className="sm:col-span-4 h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          />
          <select
            value={authScope}
            onChange={(e) => setAuthScope(e.target.value as ApiEndpointSpec['authScope'])}
            className="sm:col-span-2 h-8 px-2 text-[11.5px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          >
            <option value="public">Public</option>
            <option value="authenticated">Auth Required</option>
            <option value="role-restricted">Role Restricted</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
          <input
            value={requestSummary}
            onChange={(e) => setRequestSummary(e.target.value)}
            placeholder="Request payload / query params"
            className="sm:col-span-5 h-8 px-2.5 text-[11.5px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          />
          <input
            value={responseSummary}
            onChange={(e) => setResponseSummary(e.target.value)}
            placeholder="Response contract (e.g., 200 OK · { items })"
            className="sm:col-span-4 h-8 px-2.5 text-[11.5px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          />
          <label className="sm:col-span-1 inline-flex items-center gap-1 text-[11px] text-[#5A5E63]">
            <input
              type="checkbox"
              checked={idempotent}
              onChange={(e) => setIdempotent(e.target.checked)}
            />
            Idemp.
          </label>
          <button
            type="submit"
            disabled={!path.trim()}
            className="sm:col-span-2 h-8 px-3 inline-flex items-center justify-center gap-1 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12px] font-medium disabled:opacity-45"
          >
            <Plus size={13} /> Add
          </button>
        </div>
      </form>

      {/* Endpoint Registry */}
      <div className="rounded-2xl bg-white border border-black/[0.08] overflow-hidden">
        {endpoints.length === 0 ? (
          <div className="p-8 text-center text-[12.5px] text-[#8B8F96]">
            No API contracts defined yet. Add an endpoint above or seed from {domain.name}.
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06]">
            {endpoints.map((ep) => (
              <div
                key={ep.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FAFAFC]"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10.5px] font-mono font-semibold px-2 py-0.5 rounded-md ${
                        METHOD_COLORS[ep.method]
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="font-mono text-[12.5px] font-medium text-[#1A1C1E]">
                      {ep.path}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F9F9F8] text-[#5A5E63]">
                      {ep.authScope}
                    </span>
                    {ep.idempotent && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-800 font-medium">
                        idempotent
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] text-[#5A5E63]">{ep.summary}</div>
                  {(ep.requestSummary || ep.responseSummary) && (
                    <div className="text-[10.5px] font-mono text-[#8B8F96]">
                      {ep.requestSummary && `REQ: ${ep.requestSummary}`}
                      {ep.requestSummary && ep.responseSummary && '  ·  '}
                      {ep.responseSummary && `RES: ${ep.responseSummary}`}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => deleteApiEndpoint(ep.id)}
                  title="Delete endpoint"
                  className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-red-600 flex items-center justify-center text-[#8B8F96] shrink-0 self-end sm:self-center"
                >
                  <Trash2 size={12.5} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
