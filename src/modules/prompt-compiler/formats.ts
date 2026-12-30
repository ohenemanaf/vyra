import type {
  CompiledPromptSection,
  PromptOutputFormat,
} from '@/types/schema';
import type { ResolvedDesignContext } from '@/modules/context-resolver';
import {
  buildComplianceMarkdown,
  buildProductionHardeningMarkdown,
  generateSqlDdlPreview,
  getDomainBlueprint,
  getSevenLayerSpec,
  INTERACTION_STATE_MODEL,
  NIELSEN_HEURISTICS,
} from '@/modules/architecture-engine';
import { buildCssCustomPropertiesBlock } from '@/modules/design-identity/tokens';
import { stripMarkdownToPlainText } from './formatters';

function sec(number: number, id: string, title: string, body: string): CompiledPromptSection {
  const markdown = `## ${number}. ${title}\n\n${body.trim()}`;
  const divider = '='.repeat(Math.min(72, `${number}. ${title}`.length + 4));
  const plainText = `${number}. ${title.toUpperCase()}\n${divider}\n\n${stripMarkdownToPlainText(body)}`;
  return { number, id, title, markdown, plainText };
}

export function buildArchitectureSummaryMarkdown(context: ResolvedDesignContext): string {
  const arch = context.project.architectureConfig;
  const domain = getDomainBlueprint(arch.domainId);
  const enabledSecurity = Object.entries(arch.securityControls)
    .filter(([, v]) => v)
    .map(([k]) => k);
  const enabledPerf = Object.entries(arch.performanceTargets)
    .filter(([, v]) => v)
    .map(([k]) => k);
  const enabledTests = Object.entries(arch.testingSuite)
    .filter(([, v]) => v)
    .map(([k]) => k);

  const lines = [
    `**Domain Blueprint:** ${domain.name} · **Traffic Tier:** \`${arch.trafficTier}\``,
    `- **Frontend Architecture:** \`${arch.frontendArchitecture}\` · Rendering: \`${arch.renderingStrategy}\` · State: \`${arch.stateStrategy}\``,
    `- **Backend & APIs:** \`${arch.backendPattern}\` · API Style: \`${arch.apiStyle}\``,
    `- **Data & Caching:** Database \`${arch.databaseEngine}\` · Caching \`${arch.cachingLayer}\``,
    `- **Auth & Authorization:** Auth \`${arch.authStrategy}\` · Authorization \`${arch.authorizationModel}\``,
    `- **Security Controls:** ${enabledSecurity.length > 0 ? enabledSecurity.map((s) => `\`${s}\``).join(', ') : 'Baseline only'}`,
    `- **Performance Targets:** ${enabledPerf.length > 0 ? enabledPerf.map((s) => `\`${s}\``).join(', ') : 'Standard optimization'}`,
    `- **Testing Strategy:** ${enabledTests.length > 0 ? enabledTests.map((s) => `\`${s}\``).join(', ') : 'Manual QA'}`,
    domain.complianceNotes.length > 0
      ? `- **Domain Compliance:** ${domain.complianceNotes.join('; ')}.`
      : null,
  ];

  if (arch.schemaEntities.length > 0) {
    lines.push(
      `- **Modeled Entities (${arch.schemaEntities.length}):** ${arch.schemaEntities.map((e) => `\`${e.name}\` (${e.fields.length} fields)`).join(', ')}`,
    );
  }
  if (arch.apiEndpoints.length > 0) {
    lines.push(
      `- **Modeled Endpoints (${arch.apiEndpoints.length}):** ${arch.apiEndpoints.map((ep) => `\`${ep.method} ${ep.path}\``).join(', ')}`,
    );
  }

  return lines.filter(Boolean).join('\n');
}

function buildEndpointsTable(context: ResolvedDesignContext): string {
  const endpoints = context.project.architectureConfig.apiEndpoints;
  if (endpoints.length === 0) {
    return 'No custom API endpoints defined yet. Design endpoints in Architecture Studio → API Contract Planner.';
  }
  const rows = endpoints.map(
    (ep) =>
      `| \`${ep.method}\` | \`${ep.path}\` | ${ep.summary} | \`${ep.authScope}\`${ep.idempotent ? ' (idempotent)' : ''} | ${ep.requestSummary || '—'} | ${ep.responseSummary || '—'} |`,
  );
  return [
    '| Method | Path | Purpose | Auth Scope | Request | Response |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows,
  ].join('\n');
}

export function buildFocusedPromptSections(
  format: Exclude<PromptOutputFormat, 'master'>,
  context: ResolvedDesignContext,
  masterSections: CompiledPromptSection[],
): CompiledPromptSection[] {
  const { project, identity } = context;
  const arch = project.architectureConfig;
  const exp = project.experienceConfig;
  const meta = project.metadata;
  const domain = getDomainBlueprint(arch.domainId);
  const byId = (id: string) =>
    masterSections
      .find((s) => s.id === id)
      ?.markdown.replace(/^##\s+\d+\.\s+[^\n]+\n\n/, '') ?? '';

  if (format === 'frontend') {
    return [
      sec(1, 'project-context', 'Project Context', byId('project-context')),
      sec(2, 'design-tokens', 'Design Tokens', byId('design-tokens')),
      sec(3, 'navigation', 'Navigation System', byId('navigation')),
      sec(4, 'components', 'Hero & UI Components', `${byId('hero-sections')}\n\n${byId('components')}`),
      sec(5, 'typography', 'Typography & Responsive Rules', `${byId('typography')}\n\n${byId('responsive-requirements')}`),
      sec(
        6,
        'frontend-architecture',
        'Frontend Engineering Architecture',
        [
          `- **Structure:** \`${arch.frontendArchitecture}\` modular folder layout.`,
          `- **Rendering:** \`${arch.renderingStrategy}\` · **State:** \`${arch.stateStrategy}\`.`,
          `- **Interaction States:** ${exp.enforceFullStateModel ? INTERACTION_STATE_MODEL.join(', ') : 'Default, Hover, Focus, Disabled, Error, Loading'}.`,
          `- **Accessibility Target:** WCAG 2.2 \`${exp.wcagTarget}\` · Doherty Feedback target \`<= ${exp.dohertyFeedbackMs}ms\`.`,
          byId('accessibility'),
        ].join('\n'),
      ),
    ];
  }

  if (format === 'backend') {
    return [
      sec(1, 'project-context', 'Project & Domain Context', byId('project-context')),
      sec(
        2,
        'backend-architecture',
        'Backend & API Architecture',
        [
          `- **Backend Pattern:** \`${arch.backendPattern}\``,
          `- **API Contract Style:** \`${arch.apiStyle}\``,
          `- **Core Domain Entities:** ${domain.coreEntities.join(', ')}`,
          `- **Critical Workflows:** ${domain.criticalWorkflows.join(', ')}`,
          '',
          buildEndpointsTable(context),
        ].join('\n'),
      ),
      sec(
        3,
        'auth-security',
        'Authentication, Authorization & OWASP Security',
        [
          `- **Auth Strategy:** \`${arch.authStrategy}\``,
          `- **Authorization Model:** \`${arch.authorizationModel}\``,
          `- **Enabled Controls:** ${Object.entries(arch.securityControls).filter(([, v]) => v).map(([k]) => `\`${k}\``).join(', ')}`,
          ...domain.complianceNotes.map((n) => `- ${n}`),
        ].join('\n'),
      ),
      sec(
        4,
        'data-caching',
        'Persistence & Caching',
        `Database: \`${arch.databaseEngine}\` · Caching Layer: \`${arch.cachingLayer}\`. Keep repository access decoupled from HTTP handlers and enforce parameterized queries.`,
      ),
    ];
  }

  if (format === 'database') {
    const ddl = generateSqlDdlPreview(arch.schemaEntities);
    return [
      sec(1, 'project-context', 'Domain & Scale Context', `${byId('project-context')}\n\n**Traffic Tier:** \`${arch.trafficTier}\``),
      sec(
        2,
        'schema-design',
        'Database Engine & Modeled Schema',
        [
          `**Primary Database:** \`${arch.databaseEngine}\``,
          '',
          '```sql',
          ddl,
          '```',
        ].join('\n'),
      ),
      sec(
        3,
        'migrations-indexing',
        'Migrations, Transactions & Security',
        [
          '- Ship versioned, reversible database migrations and deterministic seed scripts.',
          '- Wrap multi-step mutations in atomic transactions with explicit rollback handling.',
          '- Index foreign keys and frequent filter/sort columns; eliminate N+1 query patterns.',
          arch.securityControls.auditLogging
            ? '- Maintain an append-only `audit_logs` table capturing actor, action, target, and timestamp.'
            : '- Add structured timestamp indexing for operational debugging.',
          arch.securityControls.encryptionAtRest
            ? '- Encrypt sensitive PII/financial columns at rest and never store plaintext secrets.'
            : null,
        ]
          .filter(Boolean)
          .join('\n'),
      ),
    ];
  }

  if (format === 'ui-component') {
    const blocks = context.allSelected.map((sel) => {
      const layers = getSevenLayerSpec(sel.definition);
      return [
        `### ${sel.definition.name} (\`${sel.definition.id}\`)`,
        ...layers.map((l) => `- **${l.layer}:** ${l.items.join(' ')}`),
      ].join('\n');
    });
    return [
      sec(1, 'tokens', 'Shared Visual Tokens', `\`\`\`css\n${buildCssCustomPropertiesBlock(identity)}\n\`\`\``),
      sec(
        2,
        'component-layers',
        `7-Layer Component Specifications (${context.allSelected.length} Selected)`,
        blocks.length > 0 ? blocks.join('\n\n') : 'No components selected yet.',
      ),
    ];
  }

  if (format === 'design-system') {
    return [
      sec(1, 'design-direction', 'Design Direction', byId('design-direction')),
      sec(2, 'design-tokens', 'Semantic CSS Tokens', `\`\`\`css\n${buildCssCustomPropertiesBlock(identity)}\n\`\`\``),
      sec(3, 'typography', 'Typography Scale', byId('typography')),
      sec(4, 'components', 'Component Variants & Consistency Rules', `${byId('components')}\n\n${byId('design-consistency-rules')}`),
    ];
  }

  if (format === 'architecture') {
    return [
      sec(1, 'project-context', 'Product & Domain Context', byId('project-context')),
      sec(2, 'architecture-matrix', 'Proportional Full-Stack Architecture', buildArchitectureSummaryMarkdown(context)),
      sec(3, 'data-api', 'Entities & API Surface', `### Entities\n${arch.schemaEntities.map((e) => `- **${e.name}**: ${e.description} (${e.fields.map((f) => `\`${f.name}:${f.type}\``).join(', ')})`).join('\n') || 'None modeled'}\n\n### Endpoints\n${buildEndpointsTable(context)}`),
      sec(4, 'quality-reliability', 'Security, Performance & Reliability', [`- Keep architectural complexity strictly proportional to \`${arch.trafficTier}\` traffic.`, '- Implement graceful error boundaries, health checks, structured logging, and zero silent failures.', ...domain.complianceNotes.map((n) => `- ${n}`)].join('\n')),
    ];
  }

  if (format === 'api') {
    return [
      sec(1, 'api-context', 'API Contract Overview', `**Style:** \`${arch.apiStyle}\` · **Backend:** \`${arch.backendPattern}\` · **Auth:** \`${arch.authStrategy}\` / \`${arch.authorizationModel}\``),
      sec(2, 'endpoints', 'Endpoint Specification Table', buildEndpointsTable(context)),
      sec(3, 'api-rules', 'Validation, Errors & Idempotency', ['- Validate every request body/query strictly with typed runtime schemas.', '- Return consistent JSON error envelopes (`{ code, message, fieldErrors?, requestId }`).', '- Enforce idempotency keys on mutating payment, transfer, booking, or webhook endpoints.', '- Version endpoints cleanly (`/api/v1/...`) and maintain OpenAPI documentation.'].join('\n')),
    ];
  }

  if (format === 'debugging') {
    return [
      sec(1, 'debug-context', 'System Profile', byId('architecture-matrix') || buildArchitectureSummaryMarkdown(context)),
      sec(2, 'triage-protocol', 'Systematic Debugging Protocol', ['1. Reproduce the failure deterministically with minimal input and capture exact error stack/network status.', '2. Isolate the failing boundary: UI state, validation schema, API contract, auth guard, DB query, or token mismatch.', '3. Check recent changes and inspect structured logs with request correlation IDs.', '4. Write a minimal failing regression test before applying the smallest clean fix.', '5. Verify related happy paths, empty states, and edge cases pass.'].join('\n')),
      sec(3, 'domain-hotspots', `${domain.name} Failure Hotspots`, domain.complianceNotes.concat(domain.criticalWorkflows.map((w) => `Verify edge cases and rollback behavior inside: ${w}`)).map((n) => `- ${n}`).join('\n')),
    ];
  }

  if (format === 'refactoring') {
    return [
      sec(1, 'refactor-scope', 'Target Architecture', buildArchitectureSummaryMarkdown(context)),
      sec(2, 'refactor-rules', 'Safe Refactoring Guardrails', ['- Keep visual behavior and public contracts unchanged while improving modularity.', '- Centralize duplicated styling constants into `--vp-*` CSS custom properties.', '- Separate pure domain/compilation logic cleanly from React presentation components.', '- Extract oversized components into single-responsibility feature modules.', '- Keep existing tests green after every incremental step and verify strict TypeScript (`tsc --noEmit`).'].join('\n')),
    ];
  }

  if (format === 'deployment') {
    return [
      sec(1, 'deploy-profile', 'Deployment Target Profile', buildArchitectureSummaryMarkdown(context)),
      sec(2, 'deploy-checklist', 'Production Readiness Checklist', ['- Configure environment variables securely (never commit secrets to git or expose server keys to client bundles).', `- Execute reversible \`${arch.databaseEngine}\` migrations safely before serving new traffic.`, arch.securityControls.cspHeaders ? '- Enforce strict Content-Security-Policy (CSP), HSTS, X-Content-Type-Options, and frame protections.' : '- Review HTTP security headers before launch.', '- Verify `/health` readiness probes, structured error logging, and rollback procedure.', '- Validate production build size, local font bundling, and Core Web Vitals baselines.'].join('\n')),
    ];
  }

  if (format === 'documentation') {
    return [
      sec(1, 'doc-overview', 'System & Product Overview', byId('project-context')),
      sec(2, 'doc-structure', 'Recommended Documentation Outline', ['1. **Quick Start:** Local prerequisites, environment setup, install, test, and build commands.', '2. **Architecture Map:** Feature modules, state flow, persistence boundaries, and domain decisions.', '3. **Design Token Reference:** Root CSS custom properties, typography scale, and spacing rhythm.', '4. **API & Schema Reference:** Modeled entities, relations, and endpoint contracts.', '5. **HCI & Accessibility Guide:** Contrast targets, keyboard navigation, and usability heuristics.'].join('\n')),
      sec(3, 'doc-api', 'Reference Tables', buildEndpointsTable(context)),
    ];
  }

  if (format === 'feature') {
    const core = meta.coreFeatures?.length ? meta.coreFeatures : domain.criticalWorkflows;
    return [
      sec(1, 'feature-context', 'Vertical Slice Brief', byId('project-context')),
      sec(2, 'feature-scope', 'Core Feature Scope', core.map((f, i) => `${i + 1}. **${f}**`).join('\n')),
      sec(3, 'feature-layers', 'End-to-End Implementation Slice', ['- **Data:** Update schema entities & migrations first.', '- **API:** Add validated endpoint handlers enforcing auth/authorization checks.', '- **UI:** Implement using selected Design Tokens and all interactive states (Loading, Empty, Error, Success).', '- **HCI:** Confirm changes with clear feedback and protect destructive paths.', '- **Tests:** Add unit/integration assertions covering both happy path and permission failures.'].join('\n')),
    ];
  }

  if (format === 'code-review') {
    const activeH = NIELSEN_HEURISTICS.filter((h) => exp.enabledHeuristics.includes(h.id));
    return [
      sec(1, 'review-rubric', 'Comprehensive Code Review Rubric', [`### 1. Visual & Token Discipline`, `- All colors, radii, fonts, and shadows map to \`--vp-*\` tokens from **${identity.personalityName}**.`, '', `### 2. HCI & Usability (${activeH.length}/10 Heuristics)`, ...activeH.map((h) => `- **${h.title}:** ${h.directive}`), '', '### 3. Accessibility', `- Verify WCAG 2.2 \`${exp.wcagTarget}\` contrast, visible \`:focus-visible\` rings, semantic HTML, and reduced-motion support.`, '', '### 4. Architecture & Security', buildArchitectureSummaryMarkdown(context), '', '### 5. Testing & Reliability', '- Confirm zero dead/mock handlers, safe error recovery, clean TypeScript (`tsc --noEmit`), and automated test coverage.'].join('\n')),
    ];
  }

  if (format === 'production-hardening') {
    return [
      sec(1, 'hardening-context', 'Project & Domain Risk Profile', buildArchitectureSummaryMarkdown(context)),
      sec(2, 'legal-shield', 'ADA, Privacy & GDPR / CCPA Hard-Delete Spec', buildComplianceMarkdown(project)),
      sec(3, 'hardening-checklist', '18-Point Production Security Hardening Gate', buildProductionHardeningMarkdown(project)),
      sec(
        4,
        'hardening-verify',
        'Pre-Launch Verification Commands & Sign-Off',
        [
          '- Run `npm run typecheck`, `npm run test`, `npm run build`, and `npm audit`.',
          '- Run `npx vyra validate --config ./vyra.json --production` — resolve every error before launch.',
          '- Probe production headers (CSP, HSTS, X-Content-Type-Options), CORS rejections, /.env & /.git blocking, and 401/403 authorization guards.',
          '- Confirm account deletion removes user PII rows across every table and invalidates active sessions immediately.',
        ].join('\n'),
      ),
    ];
  }

  // testing
  const activeHeuristics = NIELSEN_HEURISTICS.filter((h) =>
    exp.enabledHeuristics.includes(h.id),
  );
  return [
    sec(1, 'project-context', 'System Under Test', `${byId('project-context')}\n\n**Testing Matrix:** ${Object.entries(arch.testingSuite).filter(([, v]) => v).map(([k]) => `\`${k}\``).join(', ')}`),
    sec(
      2,
      'usability-tests',
      'HCI & Accessibility Verification',
      [
        `- Target WCAG 2.2 \`${exp.wcagTarget}\` contrast and keyboard operability across every interactive control.`,
        `- Validate \`${activeHeuristics.length}/10\` enabled Nielsen Usability Heuristics.`,
        `- Test critical component states: ${INTERACTION_STATE_MODEL.slice(0, 10).join(', ')}.`,
      ].join('\n'),
    ),
    sec(
      3,
      'engineering-tests',
      'Automated Test Coverage Plan',
      [
        arch.testingSuite.unit ? '- **Unit Tests:** Test pure domain logic, token math, validators, and state reducers.' : null,
        arch.testingSuite.integration ? '- **Integration Tests:** Verify API contracts, database transactions, validation failures, and permission guards.' : null,
        arch.testingSuite.e2e ? '- **End-to-End Tests:** Automate core user journeys from onboarding through primary CRUD and error recovery.' : null,
        arch.testingSuite.accessibility ? '- **Accessibility Tests:** Check focus traps on modals/drawers, ARIA labeling, and reduced-motion compliance.' : null,
        arch.testingSuite.security ? '- **Security Tests:** Validate auth boundaries, RBAC/ABAC rejections, XSS sanitization, and rate limits.' : null,
        exp.journeySteps.length > 0
          ? `\n**E2E Journey Scenarios (${exp.journeySteps.length} steps):**\n${exp.journeySteps.map((st, idx) => `${idx + 1}. **${st.stage}:** ${st.userAction} → Expect: ${st.systemFeedback} (Fallback: ${st.recoveryPath})`).join('\n')}`
          : null,
      ]
        .filter(Boolean)
        .join('\n'),
    ),
  ];
}
