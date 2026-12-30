import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { VISUAL_PERSONALITY_PRESETS } from '@/modules/design-identity/presets';
import { APPLICATION_DOMAIN_BLUEPRINTS } from '@/modules/architecture-engine';
import { useStudioStore } from '@/store/useStudioStore';
import type { ApplicationDomainId } from '@/types/schema';

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({ open, onClose }) => {
  const createProject = useStudioStore((s) => s.createProject);
  const savedConfigurations = useStudioStore((s) => s.savedConfigurations);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetStack, setTargetStack] = useState('React, TypeScript, Tailwind CSS');
  const [domain, setDomain] = useState('');
  const [domainId, setDomainId] = useState<ApplicationDomainId>('saas');
  const [audience, setAudience] = useState('');
  const [startMode, setStartMode] = useState<'personality' | 'config'>('personality');
  const [personalityId, setPersonalityId] = useState('precision-minimal');
  const [fromConfigId, setFromConfigId] = useState(savedConfigurations[0]?.id ?? '');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await createProject({
        name,
        description,
        domainId,
        metadata: { targetStack, domain, audience },
        personalityId: startMode === 'personality' ? personalityId : undefined,
        fromConfigId: startMode === 'config' ? fromConfigId : undefined,
      });
      setName('');
      setDescription('');
      setDomain('');
      setAudience('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-project-title"
        className="w-full max-w-[540px] max-h-[88vh] flex flex-col bg-white rounded-2xl border border-black/[0.1] shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-black/[0.07] flex items-center justify-between">
          <div>
            <h2 id="new-project-title" className="text-[15px] font-semibold text-[#1A1C1E] tracking-[-0.015em]">
              Create New Project
            </h2>
            <p className="text-[12px] text-[#8B8F96] mt-0.5">
              Stored locally in IndexedDB — zero cloud accounts required.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-7 h-7 rounded-lg hover:bg-black/[0.06] flex items-center justify-center text-[#5A5E63]"
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto studio-scrollbar p-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3.5">
            <div>
              <label htmlFor="np-name" className="block text-[12px] font-medium text-[#5A5E63] mb-1">
                Project Name <span className="text-red-600">*</span>
              </label>
              <input
                id="np-name"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Atelier Design System"
                className="w-full h-9 px-3 text-[13px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25 focus:border-[#6557E8] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="np-desc" className="block text-[12px] font-medium text-[#5A5E63] mb-1">
                Description
              </label>
              <textarea
                id="np-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe the product, mood, and core user flows…"
                className="w-full px-3 py-2 text-[12.5px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25 focus:border-[#6557E8] focus:bg-white resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="np-stack" className="block text-[11.5px] font-medium text-[#5A5E63] mb-1">
                  Target Stack
                </label>
                <input
                  id="np-stack"
                  value={targetStack}
                  onChange={(e) => setTargetStack(e.target.value)}
                  className="w-full h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25 focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor="np-domain" className="block text-[11.5px] font-medium text-[#5A5E63] mb-1">
                  Domain Blueprint
                </label>
                <select
                  id="np-domain"
                  value={domainId}
                  onChange={(e) => {
                    const nextId = e.target.value as ApplicationDomainId;
                    setDomainId(nextId);
                    const bp = APPLICATION_DOMAIN_BLUEPRINTS.find((b) => b.id === nextId);
                    if (bp) setDomain(bp.name);
                  }}
                  className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25 focus:bg-white"
                >
                  {APPLICATION_DOMAIN_BLUEPRINTS.map((bp) => (
                    <option key={bp.id} value={bp.id}>
                      {bp.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="np-audience" className="block text-[11.5px] font-medium text-[#5A5E63] mb-1">
                Target Audience
              </label>
              <input
                id="np-audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="e.g., Independent creators, engineering teams"
                className="w-full h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25 focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-black/[0.06]">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[12px] font-medium text-[#5A5E63]">Starting Baseline</span>
              {savedConfigurations.length > 0 && (
                <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11px]">
                  <button
                    type="button"
                    onClick={() => setStartMode('personality')}
                    className={`px-2.5 py-1 rounded-md transition-all ${
                      startMode === 'personality' ? 'bg-white text-[#1A1C1E] font-medium shadow-xs' : 'text-[#5A5E63]'
                    }`}
                  >
                    Personality
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStartMode('config');
                      if (!fromConfigId && savedConfigurations[0]) {
                        setFromConfigId(savedConfigurations[0].id);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-md transition-all ${
                      startMode === 'config' ? 'bg-white text-[#1A1C1E] font-medium shadow-xs' : 'text-[#5A5E63]'
                    }`}
                  >
                    Saved Config
                  </button>
                </div>
              )}
            </div>

            {startMode === 'personality' ? (
              <div className="grid grid-cols-2 gap-2">
                {VISUAL_PERSONALITY_PRESETS.map((preset) => {
                  const selected = personalityId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setPersonalityId(preset.id)}
                      className={`text-left p-2.5 rounded-xl border transition-all ${
                        selected
                          ? 'border-[#6557E8] bg-[#6557E8]/[0.05] ring-1 ring-[#6557E8]/20'
                          : 'border-black/[0.08] hover:border-black/[0.16] bg-[#FAFAFC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-semibold text-[#1A1C1E] truncate">
                          {preset.name}
                        </span>
                        <div className="flex -space-x-1 shrink-0">
                          {[preset.identity.palette.background, preset.identity.palette.textPrimary, preset.identity.palette.accent].map(
                            (hex, i) => (
                              <span
                                key={i}
                                className="w-3 h-3 rounded-full border border-black/15"
                                style={{ backgroundColor: hex }}
                              />
                            ),
                          )}
                        </div>
                      </div>
                      <p className="text-[10.5px] text-[#8B8F96] mt-0.5 truncate">
                        {preset.tagline}
                      </p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {savedConfigurations.map((cfg) => {
                  const selected = fromConfigId === cfg.id;
                  return (
                    <button
                      key={cfg.id}
                      type="button"
                      onClick={() => setFromConfigId(cfg.id)}
                      className={`text-left p-3 rounded-xl border transition-all ${
                        selected
                          ? 'border-[#6557E8] bg-[#6557E8]/[0.05]'
                          : 'border-black/[0.08] hover:border-black/[0.16] bg-[#FAFAFC]'
                      }`}
                    >
                      <div className="text-[12.5px] font-semibold text-[#1A1C1E]">{cfg.name}</div>
                      <div className="text-[11px] text-[#8B8F96] mt-0.5">{cfg.description}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-black/[0.07] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-8 px-3.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[12px] font-medium text-[#1A1C1E]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || submitting}
              className="h-8 px-4 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-[12px] font-medium text-white disabled:opacity-50"
            >
              {submitting ? 'Creating…' : 'Create & Open Studio'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
