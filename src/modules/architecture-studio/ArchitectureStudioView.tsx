import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Database,
  Layers,
  Lock,
  Search,
  ShieldCheck,
  Webhook,
} from 'lucide-react';
import {
  APPLICATION_DOMAIN_BLUEPRINTS,
  countEnabledProductionChecks,
  getDomainBlueprint,
  resolveComplianceConfig,
  validateArchitectureProportionality,
} from '@/modules/architecture-engine';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import type { ArchitectureConfig } from '@/types/schema';
import { DatabaseSchemaPlanner } from './DatabaseSchemaPlanner';
import { ApiContractPlanner } from './ApiContractPlanner';
import { ComplianceSecurityPanel } from './ComplianceSecurityPanel';

type ArchTab = 'stack' | 'schema' | 'api' | 'compliance';

export const ArchitectureStudioView: React.FC = () => {
  const project = useActiveProject();
  const updateArchitectureConfig = useStudioStore((s) => s.updateArchitectureConfig);
  const applyDomainBlueprint = useStudioStore((s) => s.applyDomainBlueprint);
  const applySecurityBaseline = useStudioStore((s) => s.applySecurityBaseline);

  const [tab, setTab] = useState<ArchTab>('stack');
  const [domainQuery, setDomainQuery] = useState('');

  const issues = useMemo(() => {
    if (!project) return [];
    return validateArchitectureProportionality(project);
  }, [project]);

  const filteredDomains = useMemo(() => {
    const q = domainQuery.trim().toLowerCase();
    if (!q) return APPLICATION_DOMAIN_BLUEPRINTS;
    return APPLICATION_DOMAIN_BLUEPRINTS.filter(
      (bp) =>
        bp.name.toLowerCase().includes(q) ||
        bp.tagline.toLowerCase().includes(q) ||
        bp.coreEntities.some((e) => e.toLowerCase().includes(q)),
    );
  }, [domainQuery]);

  if (!project) return null;

  const arch = project.architectureConfig;
  const activeDomain = getDomainBlueprint(arch.domainId);
  const hardeningDone = countEnabledProductionChecks(resolveComplianceConfig(project));

  const toggleSecurity = (key: keyof ArchitectureConfig['securityControls']) => {
    updateArchitectureConfig({
      securityControls: {
        ...arch.securityControls,
        [key]: !arch.securityControls[key],
      },
    });
  };

  const togglePerf = (key: keyof ArchitectureConfig['performanceTargets']) => {
    updateArchitectureConfig({
      performanceTargets: {
        ...arch.performanceTargets,
        [key]: !arch.performanceTargets[key],
      },
    });
  };

  const toggleTest = (key: keyof ArchitectureConfig['testingSuite']) => {
    updateArchitectureConfig({
      testingSuite: {
        ...arch.testingSuite,
        [key]: !arch.testingSuite[key],
      },
    });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header & Sub-Tabs */}
      <div className="px-6 pt-5 pb-3 border-b border-black/[0.07] bg-white/80 shrink-0">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-3">
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#6557E8] mb-0.5">
              03 · Architecture Studio
            </div>
            <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[#1A1C1E]">
              System Design &amp; Full-Stack Engineering
            </h1>
            <p className="text-[12px] text-[#5A5E63]">
              {APPLICATION_DOMAIN_BLUEPRINTS.length} domain blueprints, visual schema DDL, API contracts, security &amp; proportionality auditing.
            </p>
          </div>

          <button
            type="button"
            onClick={applySecurityBaseline}
            className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[12px] font-medium text-[#1A1C1E]"
          >
            <ShieldCheck size={13.5} className="text-emerald-700" />
            Apply Security Baseline
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              ['stack', `Stack & Blueprints (${APPLICATION_DOMAIN_BLUEPRINTS.length})`, Layers],
              ['schema', `Database Schema (${arch.schemaEntities.length})`, Database],
              ['api', `API Contracts (${arch.apiEndpoints.length})`, Webhook],
              ['compliance', `Compliance & Hardening (${hardeningDone}/18)`, Lock],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] transition-colors ${
                tab === id
                  ? 'bg-[#1A1C1E] text-white font-medium'
                  : 'text-[#5A5E63] bg-black/[0.04] hover:bg-black/[0.08]'
              }`}
            >
              <Icon size={13} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto studio-scrollbar">
        <div className="max-w-[1160px] mx-auto px-6 py-5 flex flex-col gap-5 pb-10">
          {/* Proportionality Banner */}
          {tab === 'stack' && (
            <>
              <div
                className={`rounded-2xl border p-4 flex flex-col gap-2 ${
                  issues.some((i) => i.severity === 'error')
                    ? 'bg-red-500/[0.06] border-red-600/20 text-red-950'
                    : issues.length > 0
                      ? 'bg-amber-500/[0.08] border-amber-600/25 text-amber-950'
                      : 'bg-emerald-500/[0.07] border-emerald-600/20 text-emerald-950'
                }`}
              >
                <div className="flex items-center gap-2 text-[12.5px] font-semibold">
                  {issues.length === 0 ? (
                    <>
                      <CheckCircle2 size={15} className="text-emerald-700" />
                      Architecture proportional &amp; coherent for {activeDomain.name} ({arch.trafficTier} traffic)
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={15} />
                      {issues.length} architecture advisory{issues.length > 1 ? ' notices' : ''} detected
                    </>
                  )}
                </div>
                {issues.length > 0 && (
                  <div className="flex flex-col gap-1.5 text-[11.5px] pl-6">
                    {issues.map((i) => (
                      <div key={i.id}>
                        <span className="font-semibold">{i.title}:</span> {i.description}{' '}
                        <span className="opacity-80">({i.suggestion})</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Domain Blueprints */}
              <section>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h2 className="text-[13.5px] font-semibold text-[#1A1C1E]">
                    Application Domain Blueprints ({filteredDomains.length})
                  </h2>
                  <div className="relative w-56">
                    <Search size={12.5} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8B8F96]" />
                    <input
                      value={domainQuery}
                      onChange={(e) => setDomainQuery(e.target.value)}
                      placeholder="Search 17 industries…"
                      className="w-full h-7 pl-7 pr-2.5 text-[11.5px] bg-white border border-black/[0.1] rounded-lg"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {filteredDomains.map((bp) => {
                    const active = arch.domainId === bp.id;
                    return (
                      <div
                        key={bp.id}
                        className={`rounded-2xl bg-white border p-3.5 flex flex-col justify-between gap-2.5 transition-all ${
                          active
                            ? 'border-[#6557E8] ring-1 ring-[#6557E8]/20 shadow-xs'
                            : 'border-black/[0.08] hover:border-black/[0.16]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12.5px] font-semibold text-[#1A1C1E] truncate">
                              {bp.name}
                            </span>
                            {active && (
                              <span className="w-4 h-4 rounded-full bg-[#6557E8] text-white flex items-center justify-center shrink-0">
                                <Check size={10} />
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#8B8F96] mt-1 leading-snug line-clamp-2">
                            {bp.tagline}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {bp.coreEntities.slice(0, 3).map((e) => (
                              <span
                                key={e}
                                className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-[#F9F9F8] text-[#5A5E63]"
                              >
                                {e}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 pt-2 border-t border-black/[0.05]">
                          <button
                            type="button"
                            onClick={() => applyDomainBlueprint(bp.id, false)}
                            className="flex-1 h-7 rounded-lg bg-[#F9F9F8] hover:bg-black/[0.08] text-[10.5px] font-medium text-[#1A1C1E]"
                          >
                            Apply Stack
                          </button>
                          <button
                            type="button"
                            onClick={() => applyDomainBlueprint(bp.id, true)}
                            className="flex-1 h-7 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-[10.5px] font-medium text-white"
                          >
                            + UI Kit
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Stack Matrix */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-3.5">
                  <h2 className="text-[13.5px] font-semibold text-[#1A1C1E]">
                    Frontend &amp; Scale Tier
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">
                        Expected Traffic
                      </label>
                      <select
                        value={arch.trafficTier}
                        onChange={(e) =>
                          updateArchitectureConfig({
                            trafficTier: e.target.value as ArchitectureConfig['trafficTier'],
                          })
                        }
                        className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
                      >
                        <option value="low">Low (Small / Static / Internal)</option>
                        <option value="medium">Medium (Growing SaaS)</option>
                        <option value="high">High (Enterprise / Critical)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">
                        Frontend Architecture
                      </label>
                      <select
                        value={arch.frontendArchitecture}
                        onChange={(e) =>
                          updateArchitectureConfig({
                            frontendArchitecture: e.target.value as ArchitectureConfig['frontendArchitecture'],
                          })
                        }
                        className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
                      >
                        <option value="feature-based">Feature-Based Modules</option>
                        <option value="atomic">Atomic Design</option>
                        <option value="layered">Layered Architecture</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">
                        Rendering Strategy
                      </label>
                      <select
                        value={arch.renderingStrategy}
                        onChange={(e) =>
                          updateArchitectureConfig({
                            renderingStrategy: e.target.value as ArchitectureConfig['renderingStrategy'],
                          })
                        }
                        className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
                      >
                        <option value="csr">CSR (SPA App)</option>
                        <option value="ssr">SSR (Dynamic Server)</option>
                        <option value="ssg">SSG (Static Build)</option>
                        <option value="hybrid">Hybrid (SSG + SSR)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">
                        State Management
                      </label>
                      <select
                        value={arch.stateStrategy}
                        onChange={(e) =>
                          updateArchitectureConfig({
                            stateStrategy: e.target.value as ArchitectureConfig['stateStrategy'],
                          })
                        }
                        className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
                      >
                        <option value="zustand-query">Zustand + Server Cache</option>
                        <option value="context-hooks">React Context + Hooks</option>
                        <option value="redux-toolkit">Redux Toolkit</option>
                        <option value="minimal-local">Minimal Local State</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-3.5">
                  <h2 className="text-[13.5px] font-semibold text-[#1A1C1E]">
                    Backend, Data &amp; Auth
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">
                        Backend Pattern
                      </label>
                      <select
                        value={arch.backendPattern}
                        onChange={(e) =>
                          updateArchitectureConfig({
                            backendPattern: e.target.value as ArchitectureConfig['backendPattern'],
                          })
                        }
                        className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
                      >
                        <option value="none-static">None / Static Only</option>
                        <option value="bff-routes">BFF Route Handlers</option>
                        <option value="modular-monolith">Modular Monolith</option>
                        <option value="serverless">Serverless Functions</option>
                        <option value="microservices">Microservices</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">
                        API Contract Style
                      </label>
                      <select
                        value={arch.apiStyle}
                        onChange={(e) =>
                          updateArchitectureConfig({
                            apiStyle: e.target.value as ArchitectureConfig['apiStyle'],
                          })
                        }
                        className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
                      >
                        <option value="none">None</option>
                        <option value="rest">REST (OpenAPI)</option>
                        <option value="graphql">GraphQL</option>
                        <option value="rpc">Typed RPC (tRPC)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">
                        Database Engine
                      </label>
                      <select
                        value={arch.databaseEngine}
                        onChange={(e) =>
                          updateArchitectureConfig({
                            databaseEngine: e.target.value as ArchitectureConfig['databaseEngine'],
                          })
                        }
                        className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
                      >
                        <option value="none">None</option>
                        <option value="indexeddb-local">IndexedDB (Local-First)</option>
                        <option value="sqlite">SQLite</option>
                        <option value="postgresql">PostgreSQL</option>
                        <option value="document-nosql">Document NoSQL</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">
                        Caching Layer
                      </label>
                      <select
                        value={arch.cachingLayer}
                        onChange={(e) =>
                          updateArchitectureConfig({
                            cachingLayer: e.target.value as ArchitectureConfig['cachingLayer'],
                          })
                        }
                        className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
                      >
                        <option value="none">None</option>
                        <option value="browser-http">Browser / HTTP Cache</option>
                        <option value="redis-distributed">Redis Distributed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">
                        Authentication
                      </label>
                      <select
                        value={arch.authStrategy}
                        onChange={(e) =>
                          updateArchitectureConfig({
                            authStrategy: e.target.value as ArchitectureConfig['authStrategy'],
                          })
                        }
                        className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
                      >
                        <option value="none">None</option>
                        <option value="session-cookie">HttpOnly Session Cookies</option>
                        <option value="jwt-oauth">JWT + OAuth 2.0 / OIDC</option>
                        <option value="passkeys-mfa">Passkeys + MFA</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#5A5E63] mb-1">
                        Authorization Model
                      </label>
                      <select
                        value={arch.authorizationModel}
                        onChange={(e) =>
                          updateArchitectureConfig({
                            authorizationModel: e.target.value as ArchitectureConfig['authorizationModel'],
                          })
                        }
                        className="w-full h-8 px-2 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg"
                      >
                        <option value="none">None (Public)</option>
                        <option value="owner-scoped">Resource Owner-Scoped</option>
                        <option value="rbac">RBAC (Roles)</option>
                        <option value="abac">ABAC (Attribute Policies)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </section>

              {/* Toggles */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-2">
                  <h3 className="text-[13px] font-semibold text-[#1A1C1E] mb-1">Security (OWASP)</h3>
                  {(
                    [
                      ['owaspBaseline', 'OWASP Top 10 baseline'],
                      ['inputValidation', 'Strict input validation'],
                      ['rateLimiting', 'Rate limiting'],
                      ['auditLogging', 'Immutable audit logs'],
                      ['cspHeaders', 'CSP security headers'],
                      ['encryptionAtRest', 'Encryption at rest'],
                    ] as Array<[keyof ArchitectureConfig['securityControls'], string]>
                  ).map(([k, label]) => (
                    <label key={k} className="flex items-center justify-between text-[12px] cursor-pointer py-0.5">
                      <span className="text-[#1A1C1E]">{label}</span>
                      <input type="checkbox" checked={arch.securityControls[k]} onChange={() => toggleSecurity(k)} className="accent-[#6557E8] w-3.5 h-3.5" />
                    </label>
                  ))}
                </div>
                <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-2">
                  <h3 className="text-[13px] font-semibold text-[#1A1C1E] mb-1">Performance</h3>
                  {(
                    [
                      ['coreWebVitals', 'Core Web Vitals (LCP/INP/CLS)'],
                      ['codeSplitting', 'Route & chunk code splitting'],
                      ['virtualization', 'List / table virtualization'],
                    ] as Array<[keyof ArchitectureConfig['performanceTargets'], string]>
                  ).map(([k, label]) => (
                    <label key={k} className="flex items-center justify-between text-[12px] cursor-pointer py-0.5">
                      <span className="text-[#1A1C1E]">{label}</span>
                      <input type="checkbox" checked={arch.performanceTargets[k]} onChange={() => togglePerf(k)} className="accent-[#6557E8] w-3.5 h-3.5" />
                    </label>
                  ))}
                </div>
                <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-2">
                  <h3 className="text-[13px] font-semibold text-[#1A1C1E] mb-1">Testing Suite</h3>
                  {(
                    [
                      ['unit', 'Unit tests (pure logic)'],
                      ['integration', 'Integration / API tests'],
                      ['e2e', 'End-to-end user flows'],
                      ['accessibility', 'Accessibility & focus tests'],
                      ['security', 'Auth / security tests'],
                    ] as Array<[keyof ArchitectureConfig['testingSuite'], string]>
                  ).map(([k, label]) => (
                    <label key={k} className="flex items-center justify-between text-[12px] cursor-pointer py-0.5">
                      <span className="text-[#1A1C1E]">{label}</span>
                      <input type="checkbox" checked={arch.testingSuite[k]} onChange={() => toggleTest(k)} className="accent-[#6557E8] w-3.5 h-3.5" />
                    </label>
                  ))}
                </div>
              </section>
            </>
          )}

          {tab === 'schema' && <DatabaseSchemaPlanner />}
          {tab === 'api' && <ApiContractPlanner />}
          {tab === 'compliance' && <ComplianceSecurityPanel />}
        </div>
      </div>
    </div>
  );
};
