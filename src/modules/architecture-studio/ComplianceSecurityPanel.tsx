import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Plus,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  countEnabledProductionChecks,
  PRODUCTION_HARDENING_CHECKS,
  resolveComplianceConfig,
  SUBPROCESSOR_PRESETS,
} from '@/modules/architecture-engine';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

const FINANCIAL_ENTITY_PATTERN =
  /(invoice|payment|transaction|ledger|order|payout|receipt|billing|audit)/i;

export const ComplianceSecurityPanel: React.FC = () => {
  const project = useActiveProject();
  const updateComplianceConfig = useStudioStore((s) => s.updateComplianceConfig);
  const toggleProductionCheck = useStudioStore((s) => s.toggleProductionCheck);
  const enableAllProductionChecks = useStudioStore((s) => s.enableAllProductionChecks);
  const addSubprocessor = useStudioStore((s) => s.addSubprocessor);
  const toggleSubprocessorDisclosed = useStudioStore((s) => s.toggleSubprocessorDisclosed);
  const deleteSubprocessor = useStudioStore((s) => s.deleteSubprocessor);

  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [categories, setCategories] = useState('');

  if (!project) return null;

  const cfg = resolveComplianceConfig(project);
  const enabledCount = countEnabledProductionChecks(cfg);
  const percent = Math.round((enabledCount / PRODUCTION_HARDENING_CHECKS.length) * 100);
  const entities = project.architectureConfig.schemaEntities ?? [];
  const groups = Array.from(new Set(PRODUCTION_HARDENING_CHECKS.map((c) => c.group)));

  const handleAddSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addSubprocessor({
      name,
      purpose: purpose.trim() || 'Third-party service',
      dataCategories: categories
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      disclosedInPolicy: false,
    });
    setName('');
    setPurpose('');
    setCategories('');
  };

  const ToggleRow: React.FC<{
    label: string;
    description: string;
    checked: boolean;
    onToggle: () => void;
    risk?: boolean;
  }> = ({ label, description, checked, onToggle, risk = false }) => (
    <button
      type="button"
      onClick={onToggle}
      className="w-full text-left p-3 rounded-xl border border-[#EAEAE6] bg-[#F9F9F8]/60 hover:bg-[#F9F9F8] flex items-start justify-between gap-3 transition-colors"
    >
      <div className="min-w-0">
        <div className="text-[12.5px] font-semibold text-[#1A1C1E] flex items-center gap-1.5">
          {label}
          {risk && !checked && (
            <span className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded-full bg-red-500/12 text-red-700">
              High Risk
            </span>
          )}
        </div>
        <div className="text-[11px] text-[#5A5E63] mt-0.5 leading-snug">
          {description}
        </div>
      </div>
      <span
        className={`mt-0.5 w-9 h-5 rounded-full p-0.5 shrink-0 transition-colors flex items-center ${
          checked ? 'bg-[#6557E8] justify-end' : 'bg-black/[0.16] justify-start'
        }`}
      >
        <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
      </span>
    </button>
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Legal Notice Banner */}
      <div className="rounded-xl border border-amber-600/25 bg-amber-500/[0.08] p-3.5 flex items-start gap-2.5 text-[12px] text-amber-950">
        <Scale size={16} className="shrink-0 mt-0.5 text-amber-700" />
        <p className="leading-relaxed">
          <span className="font-semibold">Legal Disclaimer:</span> VYRA generates technical engineering specifications and data-flow inventories — not legal advice. Never copy-paste random privacy policies from the web; provide the manifest below to a qualified attorney.
        </p>
      </div>

      {/* Section A: ADA, Privacy & GDPR/CCPA Hard-Delete Shield */}
      <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert size={16} className="text-[#6557E8]" />
            <h2 className="text-[14.5px] font-semibold text-[#1A1C1E]">
              ADA, Privacy &amp; GDPR / CCPA Hard-Delete Shield
            </h2>
          </div>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F5F3FF] text-[#6557E8]">
            Injected into all specs
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <ToggleRow
            label="Strict ADA / WCAG 2.2 AA Compliance"
            description="Mandatory semantic HTML landmarks, contrast ratios, and accessible controls to minimize ADA lawsuit exposure."
            checked={cfg.adaStrictCompliance}
            onToggle={() => updateComplianceConfig({ adaStrictCompliance: !cfg.adaStrictCompliance })}
            risk
          />
          <ToggleRow
            label="Screen-Reader & Keyboard Navigation"
            description="Enforces ARIA names, tab order, focus traps, Escape dismissal, and visible focus rings on every component."
            checked={cfg.requireScreenReaderAndKeyboard}
            onToggle={() =>
              updateComplianceConfig({
                requireScreenReaderAndKeyboard: !cfg.requireScreenReaderAndKeyboard,
              })
            }
            risk
          />
          <ToggleRow
            label="GDPR / CCPA Hard Account Deletion"
            description="Permanently purges user PII from the database — explicitly forbids soft-deleting or merely hiding profiles."
            checked={cfg.gdprCcpaHardDelete}
            onToggle={() => updateComplianceConfig({ gdprCcpaHardDelete: !cfg.gdprCcpaHardDelete })}
            risk
          />
          <ToggleRow
            label="Cascade Delete Across All Entities"
            description="Executes atomic cascading removal across every user-owned table plus immediate session & token revocation."
            checked={cfg.hardDeleteCascadesToAllEntities}
            onToggle={() =>
              updateComplianceConfig({
                hardDeleteCascadesToAllEntities: !cfg.hardDeleteCascadesToAllEntities,
              })
            }
          />
          <ToggleRow
            label="Anonymize Financial Ledgers"
            description="Scrubs personal identifiers while preserving immutable non-PII accounting totals where legally required."
            checked={cfg.anonymizeFinancialLedgers}
            onToggle={() =>
              updateComplianceConfig({
                anonymizeFinancialLedgers: !cfg.anonymizeFinancialLedgers,
              })
            }
          />
          <ToggleRow
            label="Self-Service Data Export (JSON)"
            description="Specifies an authenticated machine-readable data download before irreversible account deletion."
            checked={cfg.dataExportEndpoint}
            onToggle={() => updateComplianceConfig({ dataExportEndpoint: !cfg.dataExportEndpoint })}
          />
          <ToggleRow
            label="Privacy Policy Attorney-Reviewed"
            description="Mark checked only after legal counsel verifies your privacy policy discloses every connected subprocessor."
            checked={cfg.privacyAttorneyReviewed}
            onToggle={() =>
              updateComplianceConfig({
                privacyAttorneyReviewed: !cfg.privacyAttorneyReviewed,
              })
            }
          />
        </div>

        {/* Live Entity Cascade Preview */}
        {cfg.gdprCcpaHardDelete && entities.length > 0 && (
          <div className="mt-1 pt-3 border-t border-[#EAEAE6]">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96] mb-2">
              Live Cascade Deletion Map ({entities.length} modeled entities)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {entities.map((ent) => {
                const anon =
                  cfg.anonymizeFinancialLedgers && FINANCIAL_ENTITY_PATTERN.test(ent.name);
                return (
                  <span
                    key={ent.id}
                    className={`inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg border font-mono ${
                      anon
                        ? 'bg-amber-500/[0.08] border-amber-600/25 text-amber-900'
                        : 'bg-red-500/[0.06] border-red-600/20 text-red-800'
                    }`}
                  >
                    <span>{ent.name}</span>
                    <span className="font-sans text-[10px] opacity-80">
                      → {anon ? 'Anonymize PII' : 'Hard-delete'}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Section B: Third-Party Subprocessor & Data-Flow Manifest */}
      <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#1A1C1E]">
              Third-Party Subprocessors &amp; Data-Flow Manifest ({cfg.subprocessors.length})
            </h2>
            <p className="text-[11.5px] text-[#5A5E63]">
              Declare every service receiving user data (Stripe, OpenAI, Analytics, Email) so nothing goes undisclosed.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SUBPROCESSOR_PRESETS.map((preset) => {
            const added = cfg.subprocessors.some(
              (s) => s.name.toLowerCase() === preset.name.toLowerCase(),
            );
            return (
              <button
                key={preset.name}
                type="button"
                disabled={added}
                onClick={() => addSubprocessor(preset)}
                className="h-7 px-2.5 inline-flex items-center gap-1 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] hover:border-[#6557E8] text-[11px] font-medium text-[#1A1C1E] disabled:opacity-45 transition-colors"
              >
                {added ? <Check size={11} className="text-[#2F7A5D]" /> : <Plus size={11} />}
                {preset.name}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleAddSub} className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr_1.2fr_auto] gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Provider name"
            className="h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px] text-[#1A1C1E]"
          />
          <input
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Purpose (e.g., billing, telemetry)"
            className="h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px] text-[#1A1C1E]"
          />
          <input
            value={categories}
            onChange={(e) => setCategories(e.target.value)}
            placeholder="Data sent (comma-separated)"
            className="h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px] text-[#1A1C1E]"
          />
          <button
            type="submit"
            className="h-8.5 px-3 rounded-lg bg-[#1A1C1E] hover:bg-[#26293A] text-white text-[12px] font-medium"
          >
            Add
          </button>
        </form>

        {cfg.subprocessors.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-[#EAEAE6] text-center text-[12px] text-[#8B8F96]">
            No external subprocessors declared yet. Click a preset above if your app integrates payments, AI, analytics, or email.
          </div>
        ) : (
          <div className="rounded-xl border border-[#EAEAE6] divide-y divide-[#EAEAE6] overflow-hidden">
            {cfg.subprocessors.map((sub) => (
              <div
                key={sub.id}
                className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 bg-white"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold text-[#1A1C1E]">{sub.name}</div>
                  <div className="text-[11px] text-[#5A5E63]">
                    {sub.purpose}
                    {sub.dataCategories.length > 0 && (
                      <span className="text-[#8B8F96]"> · {sub.dataCategories.join(', ')}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleSubprocessorDisclosed(sub.id)}
                    className={`h-7 px-2.5 inline-flex items-center gap-1 rounded-full text-[10.5px] font-semibold transition-colors ${
                      sub.disclosedInPolicy
                        ? 'bg-emerald-500/12 text-[#2F7A5D]'
                        : 'bg-amber-500/15 text-amber-900'
                    }`}
                  >
                    {sub.disclosedInPolicy ? (
                      <>
                        <CheckCircle2 size={11} /> Disclosed
                      </>
                    ) : (
                      <>
                        <AlertTriangle size={11} /> Needs Disclosure
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSubprocessor(sub.id)}
                    aria-label={`Remove ${sub.name}`}
                    className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-[#C33D4D] flex items-center justify-center text-[#8B8F96]"
                  >
                    <Trash2 size={12.5} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section C: 18-Point Production Launch Hardening Gate */}
      <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-[#2F7A5D]" />
              <h2 className="text-[14.5px] font-semibold text-[#1A1C1E]">
                18-Point Production Launch Hardening Gate
              </h2>
              <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F9F9F8] text-[#1A1C1E] vp-tabular">
                {enabledCount}/18 · {percent}%
              </span>
            </div>
            <p className="text-[11.5px] text-[#5A5E63] mt-0.5">
              Enforced in the <code className="font-mono">Production Hardening</code> prompt format and via{' '}
              <code className="font-mono">vyra validate --production</code>.
            </p>
          </div>

          <button
            type="button"
            onClick={enableAllProductionChecks}
            className="h-8 px-3 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-white text-[11.5px] font-medium transition-colors"
          >
            Enable All 18
          </button>
        </div>

        <div className="w-full h-2 rounded-full bg-black/[0.08] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              enabledCount === 18
                ? 'bg-[#2F7A5D]'
                : enabledCount >= 12
                  ? 'bg-[#6557E8]'
                  : 'bg-[#A96812]'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {groups.map((group) => (
            <div key={group} className="rounded-xl border border-[#EAEAE6] overflow-hidden">
              <div className="px-3.5 py-2 bg-[#F9F9F8] border-b border-[#EAEAE6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5A5E63]">
                {group}
              </div>
              <div className="divide-y divide-[#EAEAE6] bg-white">
                {PRODUCTION_HARDENING_CHECKS.filter((c) => c.group === group).map((item) => {
                  const checked = cfg.productionHardening[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleProductionCheck(item.id)}
                      className="w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 hover:bg-[#F9F9F8] transition-colors"
                    >
                      <span
                        className={`mt-0.5 w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#2F7A5D] border-[#2F7A5D] text-white'
                            : 'bg-white border-black/[0.2] text-transparent'
                        }`}
                      >
                        <Check size={11} strokeWidth={3} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[12px] font-medium text-[#1A1C1E]">
                          <span className="font-mono text-[10.5px] text-[#8B8F96] mr-1.5 vp-tabular">
                            {String(item.number).padStart(2, '0')}
                          </span>
                          {item.title}
                        </div>
                        <div className="text-[10.5px] text-[#8B8F96] leading-snug mt-0.5">
                          {item.directive}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
