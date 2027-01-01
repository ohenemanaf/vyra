import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FileJson,
  FileText,
  FolderOpen,
  Monitor,
  Terminal,
} from 'lucide-react';
import { VyraLogo } from '@/components/VyraLogo';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import {
  compileAssistantAdapter,
  buildPhasedRoadmap,
  type AssistantExportTarget,
} from '@/modules/prompt-compiler/assistants';
import { inspectProjectQuality } from '@/modules/validation-engine/inspector';
import { buildThreeStagePlaybook } from '@/modules/prompt-compiler/playbook';
import { buildCssCustomPropertiesBlock } from '@/modules/design-identity/tokens';
import {
  copyToClipboard,
  downloadNamedFile,
  sanitizeFilename,
} from '@/modules/export-utils';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

export const InitializeCliView: React.FC = () => {
  const project = useActiveProject();
  const showToast = useStudioStore((s) => s.showToast);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [nativeInitResult, setNativeInitResult] = useState<{
    dir: string;
    writtenCount: number;
  } | null>(null);
  const [nativeBusy, setNativeBusy] = useState(false);

  const desktop = window.vyraDesktop;
  const setActiveSection = useStudioStore((s) => s.setActiveSection);

  const slug = useMemo(
    () => (project ? sanitizeFilename(project.name) : 'my-project'),
    [project],
  );

  const compiled = useMemo(
    () => (project ? compileDevelopmentPrompt(project, 'master') : null),
    [project],
  );

  const playbookStages = useMemo(
    () => (project ? buildThreeStagePlaybook(project) : []),
    [project],
  );

  const roadmap = useMemo(
    () => (project ? buildPhasedRoadmap(project) : []),
    [project],
  );

  const qualityReport = useMemo(
    () => (project ? inspectProjectQuality(project) : null),
    [project],
  );

  if (!project || !compiled) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <VyraLogo variant="mark" size={40} className="mb-3" />
        <h1 className="text-[18px] font-semibold text-[#1A1C1E]">
          Start with an idea. Build its foundation.
        </h1>
        <p className="text-[13px] text-[#5A5E63] mt-1 max-w-md">
          Create or select a project to export <code className="font-mono">vyra.json</code> and initialize it with VYRA CLI.
        </p>
      </div>
    );
  }

  const copyText = async (key: string, value: string, label: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1600);
      showToast(`Copied ${label}`);
    } else {
      showToast('Clipboard access failed');
    }
  };

  const handleExportVyraJson = () => {
    downloadNamedFile(
      'vyra.json',
      JSON.stringify(project, null, 2),
      'application/json',
    );
    showToast('Downloaded vyra.json');
  };

  const handleNativeInit = async () => {
    if (!desktop) return;
    setNativeBusy(true);
    try {
      const res = await desktop.initWorkspaceNative(
        JSON.stringify(project, null, 2),
        project.name,
      );
      if (res.canceled) return;
      if (res.ok && res.dir) {
        setNativeInitResult({ dir: res.dir, writtenCount: res.written?.length ?? 0 });
        showToast(`Initialized workspace at ${res.dir}`);
      } else {
        showToast(res.error ?? 'Failed to initialize workspace folder');
      }
    } finally {
      setNativeBusy(false);
    }
  };

  const handleBundle = (target: AssistantExportTarget, action: 'copy' | 'download') => {
    const bundle = compileAssistantAdapter(project, target);
    if (action === 'copy') {
      copyText(target, bundle.content, bundle.filename);
      return;
    }
    downloadNamedFile(bundle.filename, bundle.content, 'text/markdown');
    showToast(`Downloaded ${bundle.filename}`);
  };

  const handleTokensCss = (action: 'copy' | 'download') => {
    const css = `/* VYRA Design Tokens — ${project.name} */\n${buildCssCustomPropertiesBlock(project.designIdentity)}\n`;
    if (action === 'copy') {
      copyText('tokens', css, 'tokens.css');
      return;
    }
    downloadNamedFile('tokens.css', css, 'text/css');
    showToast('Downloaded tokens.css');
  };

  const handleSpecMd = (action: 'copy' | 'download') => {
    const md = project.customPromptOverride ?? compiled.fullMarkdown;
    if (action === 'copy') {
      copyText('spec', md, 'SPECIFICATION.md');
      return;
    }
    downloadNamedFile('SPECIFICATION.md', md, 'text/markdown');
    showToast('Downloaded SPECIFICATION.md');
  };

  const commands = [
    {
      id: 'init',
      label: 'Initialize project workspace',
      cmd: `npx vyra init --config ./vyra.json --dir ./${slug}`,
    },
    {
      id: 'validate',
      label: 'Validate contrast, schema & architecture',
      cmd: 'npx vyra validate --config ./vyra.json',
    },
    {
      id: 'validate-prod',
      label: 'Run 18-point production & compliance gate',
      cmd: 'npx vyra validate --config ./vyra.json --production',
    },
    {
      id: 'export',
      label: 'Export Claude Code instructions',
      cmd: 'npx vyra export --config ./vyra.json --format claude-md --out ./CLAUDE.md',
    },
    {
      id: 'preview',
      label: 'Inspect project summary in terminal',
      cmd: 'npx vyra preview --config ./vyra.json',
    },
  ];

  const compCount = Object.values(project.selectedComponents).reduce(
    (sum, list) => sum + list.length,
    0,
  );

  return (
    <div className="h-full overflow-y-auto studio-scrollbar bg-[#F9F9F8]">
      <div className="max-w-[1060px] mx-auto px-6 py-7 flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#EAEAE6] shadow-xs flex items-center justify-center shrink-0">
              <VyraLogo variant="mark" size={28} />
            </div>
            <div>
              <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[#1A1C1E]">
                Initialize &amp; VYRA CLI
              </h1>
              <p className="text-[13px] text-[#5A5E63] mt-0.5">
                Prepare your local development workspace and AI handoff files for{' '}
                <span className="font-medium text-[#1A1C1E]">{project.name}</span>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            {desktop?.isDesktop && (
              <button
                type="button"
                disabled={nativeBusy}
                onClick={handleNativeInit}
                className="h-9 px-4 inline-flex items-center gap-2 rounded-[9px] bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12.5px] font-medium shadow-xs transition-colors disabled:opacity-60"
              >
                <FolderOpen size={14} />
                {nativeBusy ? 'Initializing…' : 'Initialize Folder Directly'}
              </button>
            )}
            <button
              type="button"
              onClick={handleExportVyraJson}
              className={`h-9 px-4 inline-flex items-center gap-2 rounded-[9px] text-[12.5px] font-medium shadow-xs transition-colors ${
                desktop?.isDesktop
                  ? 'bg-white border border-[#EAEAE6] hover:bg-[#F9F9F8] text-[#1A1C1E]'
                  : 'bg-[#6557E8] hover:bg-[#5144CB] text-white'
              }`}
            >
              <FileJson size={14} />
              Export vyra.json
            </button>
          </div>
        </div>

        {nativeInitResult && (
          <div className="rounded-xl bg-emerald-500/[0.08] border border-emerald-600/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[12px] text-emerald-950">
            <div className="min-w-0">
              <span className="font-semibold">Workspace initialized!</span> Wrote{' '}
              <span className="font-mono font-semibold">{nativeInitResult.writtenCount}</span> files to{' '}
              <code className="font-mono break-all">{nativeInitResult.dir}</code>
            </div>
            <button
              type="button"
              onClick={() => desktop?.revealPath(nativeInitResult.dir)}
              className="h-7 px-3 rounded-lg bg-white border border-emerald-600/30 hover:bg-emerald-50 text-emerald-900 text-[11.5px] font-medium shrink-0"
            >
              Reveal in Folder
            </button>
          </div>
        )}

        {/* Phased AI Execution Order (PHASE 01–04) */}
        <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#1A1C1E]">
                Phased AI Execution Order
              </h2>
              <p className="text-[12px] text-[#5A5E63] mt-0.5">
                Embedded automatically inside <code className="font-mono">CLAUDE.md</code> and <code className="font-mono">IMPLEMENTATION_TASKS.md</code> so coding assistants build in dependency order.
              </p>
            </div>
            {qualityReport && (
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold vp-tabular ${
                    qualityReport.readinessScore >= 82
                      ? 'bg-[#2F7A5D]/12 text-[#2F7A5D]'
                      : 'bg-amber-500/12 text-[#A96812]'
                  }`}
                >
                  Readiness {qualityReport.readinessScore}%
                </span>
                {qualityReport.readinessScore < 80 && (
                  <button
                    type="button"
                    onClick={() => setActiveSection('prompt')}
                    className="px-2.5 py-1 rounded-full border border-[#EAEAE6] bg-[#F9F9F8] hover:border-[#6557E8]/40 text-[11px] font-medium text-[#6557E8]"
                  >
                    Open Inspector
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {roadmap.map((stage) => (
              <div
                key={stage.code}
                className="rounded-xl bg-[#F9F9F8] border border-[#EAEAE6] p-3.5 flex flex-col gap-2"
              >
                <div>
                  <div className="text-[10px] font-mono font-semibold text-[#6557E8]">
                    {stage.code}
                  </div>
                  <div className="text-[12.5px] font-semibold text-[#1A1C1E]">
                    {stage.title}
                  </div>
                </div>
                <ul className="flex flex-col gap-1">
                  {stage.items.map((item) => (
                    <li
                      key={item}
                      className="text-[11px] text-[#5A5E63] flex items-start gap-1.5 leading-snug"
                    >
                      <Check size={11} className="text-[#2F7A5D] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {!desktop?.isDesktop && (
          <div className="rounded-xl bg-[#F5F3FF] border border-[#EDE9FE] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#1A1C1E]">
            <div className="flex items-center gap-2.5">
              <Monitor size={15} className="text-[#6557E8] shrink-0" />
              <span>
                Running in web mode. Launch the native desktop app for one-click folder scaffolding:{' '}
                <code className="font-mono font-semibold text-[#6557E8]">npm run desktop:dev</code>
              </span>
            </div>
            <button
              type="button"
              onClick={() => copyText('desktop-dev', 'npm run desktop:dev', 'desktop dev command')}
              className="h-7 px-2.5 rounded-lg bg-white border border-[#EDE9FE] hover:border-[#6557E8] text-[11px] font-medium text-[#1A1C1E]"
            >
              {copiedKey === 'desktop-dev' ? 'Copied!' : 'Copy command'}
            </button>
          </div>
        )}

        {/* Live Terminal Preview Card */}
        <div className="rounded-2xl bg-[#1A1C1E] border border-[#26293A] p-5 text-white shadow-lg overflow-hidden">
          <div className="flex items-center justify-between gap-3 pb-3 mb-3.5 border-b border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              </div>
              <span className="font-mono text-[11px] text-[#B7ACFF]">
                VYRA CLI · Design. Define. Develop.
              </span>
            </div>
            <span className="font-mono text-[10.5px] text-white/45 vp-tabular">
              {compCount} components · {compiled.wordCount} words
            </span>
          </div>

          <div className="font-mono text-[12.5px] leading-[1.7] space-y-1">
            <div>
              <span className="text-[#7667F8] select-none">$ </span>
              <span className="text-white">npx vyra init --config ./vyra.json --dir ./{slug}</span>
            </div>
            <div className="text-white/60 pt-1">
              Preparing your development workspace for <span className="text-white font-medium">{project.name}</span>...
            </div>
            <div className="text-emerald-400">✓ Project structure prepared (./{slug}/prompts, ./{slug}/references/assets)</div>
            <div className="text-emerald-400">✓ Design specifications generated (SPECIFICATION.md, tokens.css)</div>
            <div className="text-emerald-400">✓ 3-stage playbook created (01-setup.md, 02-taste.md, 03-build.md)</div>
            <div className="text-emerald-400">✓ AI instructions configured (CLAUDE.md, AGENTS.md, .cursorrules, TASTE_BRIEF.md)</div>
            <div className="pt-2 text-white/75">
              Your workspace is ready. Run{' '}
              <span className="text-[#B7ACFF]">cd {slug}</span> to begin.
            </div>
          </div>
        </div>

        {/* 3-Step Handoff Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Step 1 */}
          <section className="rounded-xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#F5F3FF] text-[#6557E8] text-[11px] font-semibold flex items-center justify-center">
                1
              </span>
              <h2 className="text-[13.5px] font-semibold text-[#1A1C1E]">
                Export Project Config
              </h2>
            </div>
            <p className="text-[12px] text-[#5A5E63] leading-relaxed">
              Save your complete design identity, components, HCI policies, schema, and API contracts as a portable{' '}
              <code className="font-mono text-[#1A1C1E]">vyra.json</code> file.
            </p>
            <div className="mt-auto pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleExportVyraJson}
                className="w-full h-9 inline-flex items-center justify-center gap-2 rounded-[9px] bg-[#1A1C1E] hover:bg-[#26293A] text-white text-[12px] font-medium transition-colors"
              >
                <Download size={13} />
                Download vyra.json
              </button>
              <button
                type="button"
                onClick={() =>
                  copyText('vyra-json', JSON.stringify(project, null, 2), 'vyra.json')
                }
                className="w-full h-8 inline-flex items-center justify-center gap-1.5 rounded-[8px] border border-[#EAEAE6] hover:bg-[#F9F9F8] text-[#1A1C1E] text-[11.5px] font-medium transition-colors"
              >
                {copiedKey === 'vyra-json' ? <Check size={12} className="text-[#2F7A5D]" /> : <Copy size={12} />}
                Copy JSON
              </button>
            </div>
          </section>

          {/* Step 2 */}
          <section className="rounded-xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-3 lg:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#F5F3FF] text-[#6557E8] text-[11px] font-semibold flex items-center justify-center">
                  2
                </span>
                <h2 className="text-[13.5px] font-semibold text-[#1A1C1E]">
                  Run VYRA CLI Commands
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-[#8B8F96]">
                <Terminal size={11} /> Local repo: npm run vyra -- &lt;cmd&gt;
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {commands.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg bg-[#F9F9F8] border border-[#EAEAE6] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-[#5A5E63]">
                      {item.label}
                    </div>
                    <code className="block font-mono text-[11.5px] text-[#1A1C1E] truncate mt-0.5">
                      {item.cmd}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(item.id, item.cmd, item.label)}
                    aria-label={`Copy ${item.label} command`}
                    className="h-7 px-2.5 inline-flex items-center gap-1 rounded-[7px] bg-white border border-[#EAEAE6] hover:border-[#6557E8] text-[11px] font-medium text-[#1A1C1E] shrink-0 transition-colors"
                  >
                    {copiedKey === item.id ? (
                      <>
                        <Check size={11} className="text-[#2F7A5D]" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={11} /> Copy
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Step 3: Direct Downloads (No Terminal Required) */}
        <section className="rounded-xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-3.5">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#F5F3FF] text-[#6557E8] text-[11px] font-semibold flex items-center justify-center">
              3
            </span>
            <h2 className="text-[13.5px] font-semibold text-[#1A1C1E]">
              Direct Workspace Downloads
            </h2>
            <span className="text-[11px] text-[#8B8F96]">
              No terminal required
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {[
              {
                key: 'claude-md',
                file: 'CLAUDE.md',
                desc: 'AI project guide',
                icon: FileCode2,
                onCopy: () => handleBundle('claude-md', 'copy'),
                onDownload: () => handleBundle('claude-md', 'download'),
              },
              {
                key: 'cursorrules',
                file: '.cursorrules',
                desc: 'Editor ruleset',
                icon: FileCode2,
                onCopy: () => handleBundle('cursorrules', 'copy'),
                onDownload: () => handleBundle('cursorrules', 'download'),
              },
              {
                key: 'tasks',
                file: 'TASKS.md',
                desc: 'Phased ticket plan',
                icon: FileText,
                onCopy: () => handleBundle('tasks', 'copy'),
                onDownload: () => handleBundle('tasks', 'download'),
              },
              {
                key: 'spec',
                file: 'SPEC.md',
                desc: '13-part master spec',
                icon: FileText,
                onCopy: () => handleSpecMd('copy'),
                onDownload: () => handleSpecMd('download'),
              },
              {
                key: 'tokens',
                file: 'tokens.css',
                desc: 'CSS custom props',
                icon: FileCode2,
                onCopy: () => handleTokensCss('copy'),
                onDownload: () => handleTokensCss('download'),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.key}
                  className="p-3 rounded-lg bg-[#F9F9F8] border border-[#EAEAE6] flex flex-col gap-2.5"
                >
                  <div className="flex items-start gap-2">
                    <Icon size={14} className="text-[#6557E8] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-mono text-[11.5px] font-semibold text-[#1A1C1E] truncate">
                        {item.file}
                      </div>
                      <div className="text-[10.5px] text-[#8B8F96]">{item.desc}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 mt-auto">
                    <button
                      type="button"
                      onClick={item.onDownload}
                      className="flex-1 h-7 inline-flex items-center justify-center gap-1 rounded-[7px] bg-white border border-[#EAEAE6] hover:border-[#6557E8] text-[10.5px] font-medium text-[#1A1C1E] transition-colors"
                    >
                      <Download size={10.5} /> Save
                    </button>
                    <button
                      type="button"
                      onClick={item.onCopy}
                      aria-label={`Copy ${item.file}`}
                      className="w-7 h-7 inline-flex items-center justify-center rounded-[7px] bg-white border border-[#EAEAE6] hover:border-[#6557E8] text-[#5A5E63] transition-colors"
                    >
                      {copiedKey === item.key ? (
                        <Check size={11} className="text-[#2F7A5D]" />
                      ) : (
                        <Copy size={11} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {playbookStages.length > 0 && (
            <div className="pt-3 border-t border-[#EAEAE6] flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5A5E63]">
                3-Stage Sequential Prompt Playbook:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {playbookStages.map((stage) => (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => {
                      downloadNamedFile(stage.filename, stage.markdown, 'text/markdown');
                      showToast(`Downloaded ${stage.filename}`);
                    }}
                    className="h-7 px-2.5 inline-flex items-center gap-1 rounded-[7px] bg-[#F5F3FF] hover:bg-[#EDE9FE] text-[#6557E8] text-[11px] font-mono font-medium transition-colors"
                  >
                    <Download size={10.5} /> {stage.filename}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
