import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

export const JourneyMapperPanel: React.FC = () => {
  const project = useActiveProject();
  const addJourneyStep = useStudioStore((s) => s.addJourneyStep);
  const deleteJourneyStep = useStudioStore((s) => s.deleteJourneyStep);
  const moveJourneyStep = useStudioStore((s) => s.moveJourneyStep);

  const [stage, setStage] = useState('');
  const [userAction, setUserAction] = useState('');
  const [systemFeedback, setSystemFeedback] = useState('');
  const [recoveryPath, setRecoveryPath] = useState('');

  if (!project) return null;

  const steps = project.experienceConfig.journeySteps;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stage.trim() || !userAction.trim()) return;
    addJourneyStep({
      stage,
      userAction: userAction.trim(),
      systemFeedback: systemFeedback.trim() || 'Provide immediate visual confirmation (< 150ms).',
      recoveryPath: recoveryPath.trim() || 'Allow safe Undo or non-destructive Retry.',
    });
    setStage('');
    setUserAction('');
    setSystemFeedback('');
    setRecoveryPath('');
  };

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-3"
      >
        <div className="text-[13px] font-semibold text-[#1A1C1E]">
          Add User Journey Step
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <input
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            placeholder="Stage (e.g., Checkout Review)"
            className="h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          />
          <input
            value={userAction}
            onChange={(e) => setUserAction(e.target.value)}
            placeholder="User Action (e.g., Confirms transfer details)"
            className="h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          />
          <input
            value={systemFeedback}
            onChange={(e) => setSystemFeedback(e.target.value)}
            placeholder="System Feedback (e.g., Shows pending state & receipt)"
            className="h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
          />
          <div className="flex gap-2">
            <input
              value={recoveryPath}
              onChange={(e) => setRecoveryPath(e.target.value)}
              placeholder="Failure / Recovery Path"
              className="flex-1 h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
            />
            <button
              type="submit"
              disabled={!stage.trim() || !userAction.trim()}
              className="h-8 px-3 inline-flex items-center gap-1 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12px] font-medium disabled:opacity-45 shrink-0"
            >
              <Plus size={13} /> Add
            </button>
          </div>
        </div>
      </form>

      <div className="flex flex-col gap-3">
        {steps.map((st, idx) => (
          <div
            key={st.id}
            className="rounded-2xl bg-white border border-black/[0.08] p-4 flex items-start gap-3.5"
          >
            <div className="w-7 h-7 rounded-lg bg-[#1A1C1E] text-white text-[11.5px] font-mono flex items-center justify-center shrink-0">
              {idx + 1}
            </div>
            <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-3 gap-3 text-[12px]">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6557E8]">
                  {st.stage}
                </div>
                <p className="text-[#1A1C1E] font-medium mt-0.5 leading-snug">
                  {st.userAction}
                </p>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
                  System Feedback
                </div>
                <p className="text-[#5A5E63] mt-0.5 leading-snug">{st.systemFeedback}</p>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
                  Error / Recovery
                </div>
                <p className="text-[#5A5E63] mt-0.5 leading-snug">{st.recoveryPath}</p>
              </div>
            </div>
            <div className="flex flex-col gap-0.5 shrink-0">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveJourneyStep(st.id, 'up')}
                aria-label="Move step up"
                className="p-1 rounded hover:bg-black/[0.06] text-[#5A5E63] disabled:opacity-25"
              >
                <ArrowUp size={12} />
              </button>
              <button
                type="button"
                disabled={idx === steps.length - 1}
                onClick={() => moveJourneyStep(st.id, 'down')}
                aria-label="Move step down"
                className="p-1 rounded hover:bg-black/[0.06] text-[#5A5E63] disabled:opacity-25"
              >
                <ArrowDown size={12} />
              </button>
              <button
                type="button"
                onClick={() => deleteJourneyStep(st.id)}
                aria-label={`Delete step ${st.stage}`}
                className="p-1 rounded hover:bg-red-500/10 hover:text-red-600 text-[#8B8F96]"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
