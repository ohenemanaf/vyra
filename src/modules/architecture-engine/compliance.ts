import type {
  ComplianceConfig,
  ProductionCheckId,
  ProjectRecord,
  SubprocessorRecord,
  ValidationIssue,
} from '@/types/schema';

export interface ProductionCheckMeta {
  id: ProductionCheckId;
  number: number;
  group:
    | 'Dependencies & Secrets'
    | 'Auth & Access'
    | 'Inputs & Web Defense'
    | 'Infrastructure & Data';
  title: string;
  directive: string;
  verifyHint: string;
}

export const PRODUCTION_HARDENING_CHECKS: ProductionCheckMeta[] = [
  {
    id: 'unused-packages',
    number: 1,
    group: 'Dependencies & Secrets',
    title: 'Remove unused packages',
    directive: 'Prune dead dependencies, unused plugins, and obsolete dev tooling to minimize supply-chain risk and bundle size.',
    verifyHint: 'Audit package.json imports before release and confirm lockfile is clean.',
  },
  {
    id: 'disable-debug',
    number: 2,
    group: 'Dependencies & Secrets',
    title: 'Turn off debug mode & verbose stack traces',
    directive: 'Disable debug flags, verbose console dumps, and raw server stack traces in production responses.',
    verifyHint: 'Verify NODE_ENV=production and errors return sanitized correlation IDs.',
  },
  {
    id: 'scan-git-secrets',
    number: 3,
    group: 'Dependencies & Secrets',
    title: 'Scan Git history & repo for leaked secrets',
    directive: 'Check working tree and full commit history for API keys, tokens, private keys, or database credentials; rotate any leaked secret immediately.',
    verifyHint: 'Run secret scanning before pushing or cutting release tags.',
  },
  {
    id: 'update-dependencies',
    number: 4,
    group: 'Dependencies & Secrets',
    title: 'Audit & update vulnerable dependencies',
    directive: 'Upgrade outdated packages with known high/critical CVEs and lock verified versions.',
    verifyHint: 'Run npm audit and verify tests remain green after upgrades.',
  },
  {
    id: 'rate-limiting',
    number: 5,
    group: 'Auth & Access',
    title: 'Add rate limiting on auth, API & AI routes',
    directive: 'Enforce per-IP and per-account rate limits (plus exponential backoff) on login, OTP, signup, webhooks, and AI inference endpoints.',
    verifyHint: 'Confirm HTTP 429 Too Many Requests triggers cleanly with Retry-After headers.',
  },
  {
    id: 'user-access-checks',
    number: 6,
    group: 'Auth & Access',
    title: 'Enforce user & object-level access control (IDOR / RBAC)',
    directive: 'Verify resource ownership and role/permission scopes on every read and write endpoint — never trust client-supplied user IDs.',
    verifyHint: 'Write negative tests confirming User A cannot access or mutate User B records.',
  },
  {
    id: 'password-hashing',
    number: 7,
    group: 'Auth & Access',
    title: 'Hash passwords properly (Argon2id / bcrypt)',
    directive: 'Hash all stored passwords using Argon2id or bcrypt with strong work factors and unique per-user salts; never store plaintext or MD5/SHA1 hashes.',
    verifyHint: 'Inspect user auth service and password reset flows for constant-time comparison.',
  },
  {
    id: 'hide-api-keys',
    number: 8,
    group: 'Auth & Access',
    title: 'Keep API keys server-side only',
    directive: 'Proxy third-party paid/privileged APIs (Stripe, OpenAI, email, DB) through server routes; never bundle secret keys with VITE_ / NEXT_PUBLIC_ prefixes.',
    verifyHint: 'Search built dist/ output to confirm zero secret prefixes or tokens leaked.',
  },
  {
    id: 'proper-auth',
    number: 9,
    group: 'Auth & Access',
    title: 'Harden authentication & session rotation',
    directive: 'Use HttpOnly, Secure, SameSite cookies (or short-lived rotated tokens), expire reset/OTP codes rapidly, and revoke all sessions on password change or account deletion.',
    verifyHint: 'Verify logout and deletion immediately invalidate active sessions server-side.',
  },
  {
    id: 'secure-admin-routes',
    number: 10,
    group: 'Auth & Access',
    title: 'Lock down admin routes (MFA, RBAC, audit logs)',
    directive: 'Gate every administrative route behind strict server-side role checks, MFA/passkeys, and immutable audit logs for privileged mutations.',
    verifyHint: 'Confirm standard users receive 403 Forbidden on all /admin routes and APIs.',
  },
  {
    id: 'sanitize-forms',
    number: 11,
    group: 'Inputs & Web Defense',
    title: 'Sanitize & validate all form inputs',
    directive: 'Validate every form and API payload server-side with strict runtime schemas (type, length, format, enum) and reject unexpected fields.',
    verifyHint: 'Test malformed, oversized, and unexpected-property payloads against handlers.',
  },
  {
    id: 'xss-protection',
    number: 12,
    group: 'Inputs & Web Defense',
    title: 'Protect against XSS (encoding + safe DOM + CSP)',
    directive: 'Escape all dynamic output, forbid unsafe HTML injection without strict allowlist sanitization, and enforce script-src CSP policies.',
    verifyHint: 'Test script/event-handler payloads in text fields, markdown views, and URL params.',
  },
  {
    id: 'strict-cors',
    number: 13,
    group: 'Inputs & Web Defense',
    title: 'Configure strict CORS allowlist',
    directive: 'Explicitly allowlist trusted production origins, methods, and headers; never pair wildcard "*" origins with credentials.',
    verifyHint: 'Verify untrusted Origin headers are rejected by preflight and response checks.',
  },
  {
    id: 'security-headers',
    number: 14,
    group: 'Inputs & Web Defense',
    title: 'Enforce HTTP security headers',
    directive: 'Serve Content-Security-Policy, Strict-Transport-Security (HSTS), X-Content-Type-Options: nosniff, Referrer-Policy, and frame-ancestors protections.',
    verifyHint: 'Inspect live HTTP response headers on document and API responses.',
  },
  {
    id: 'check-env-vars',
    number: 15,
    group: 'Infrastructure & Data',
    title: 'Validate environment variables at startup',
    directive: 'Maintain an up-to-date .env.example (no real values), validate required env vars at boot, and fail fast with clear missing-key errors.',
    verifyHint: 'Confirm .env and .env.* are listed in .gitignore and excluded from commits.',
  },
  {
    id: 'block-exposed-files',
    number: 16,
    group: 'Infrastructure & Data',
    title: 'Block exposed sensitive files',
    directive: 'Ensure .env, .git, database dumps, private backups, internal logs, and unauthenticated public sourcemaps are inaccessible over HTTP.',
    verifyHint: 'Probe /.env, /.git/HEAD, and backup paths in staging before launch.',
  },
  {
    id: 'secure-api-endpoints',
    number: 17,
    group: 'Infrastructure & Data',
    title: 'Secure API endpoints (limits, pagination, idempotency)',
    directive: 'Enforce request body size limits, bounded pagination, timeouts, and idempotency keys on mutating financial/transfer/webhook endpoints.',
    verifyHint: 'Verify unauthenticated requests fail closed (401) and oversized bodies return 413.',
  },
  {
    id: 'secure-db-access',
    number: 18,
    group: 'Infrastructure & Data',
    title: 'Secure database access (least privilege, TLS, RLS)',
    directive: 'Use parameterized queries/ORM exclusively, enforce TLS in transit, grant least-privilege DB roles, disable public DB exposure, and enable Row-Level Security where supported.',
    verifyHint: 'Confirm zero raw string-concatenated SQL and verify automated encrypted backups.',
  },
];

export const SUBPROCESSOR_PRESETS: Array<Omit<SubprocessorRecord, 'id'>> = [
  {
    name: 'Stripe',
    purpose: 'Payments, billing & subscriptions',
    dataCategories: ['Name', 'Email', 'Payment tokens', 'Billing address', 'Transaction history'],
    disclosedInPolicy: false,
  },
  {
    name: 'OpenAI / LLM API',
    purpose: 'AI inference & generation features',
    dataCategories: ['User prompts', 'Uploaded context', 'Account identifiers'],
    disclosedInPolicy: false,
  },
  {
    name: 'Analytics (PostHog / GA4)',
    purpose: 'Product usage & funnel telemetry',
    dataCategories: ['IP/region', 'Device metadata', 'Page events', 'Session ID'],
    disclosedInPolicy: false,
  },
  {
    name: 'Sentry',
    purpose: 'Error tracking & performance monitoring',
    dataCategories: ['Error stack traces', 'Browser/OS info', 'Request metadata'],
    disclosedInPolicy: false,
  },
  {
    name: 'Resend / Transactional Email',
    purpose: 'Auth codes, receipts & notifications',
    dataCategories: ['Email address', 'Display name', 'Message metadata'],
    disclosedInPolicy: false,
  },
  {
    name: 'Supabase / Managed Auth',
    purpose: 'Authentication, database & storage',
    dataCategories: ['Email', 'Password hash/passkeys', 'User profile', 'App records'],
    disclosedInPolicy: false,
  },
];

export const DEFAULT_PRODUCTION_HARDENING: Record<ProductionCheckId, boolean> = {
  'unused-packages': false,
  'disable-debug': true,
  'scan-git-secrets': false,
  'update-dependencies': false,
  'rate-limiting': true,
  'user-access-checks': true,
  'password-hashing': true,
  'hide-api-keys': true,
  'proper-auth': true,
  'secure-admin-routes': true,
  'sanitize-forms': true,
  'xss-protection': true,
  'strict-cors': false,
  'security-headers': true,
  'check-env-vars': false,
  'block-exposed-files': false,
  'secure-api-endpoints': true,
  'secure-db-access': true,
};

export const DEFAULT_COMPLIANCE_CONFIG: ComplianceConfig = {
  adaStrictCompliance: true,
  requireScreenReaderAndKeyboard: true,
  gdprCcpaHardDelete: true,
  hardDeleteCascadesToAllEntities: true,
  anonymizeFinancialLedgers: true,
  dataExportEndpoint: true,
  privacyAttorneyReviewed: false,
  subprocessors: [],
  productionHardening: { ...DEFAULT_PRODUCTION_HARDENING },
};

export function resolveComplianceConfig(project: ProjectRecord): ComplianceConfig {
  const raw = project.complianceConfig;
  if (!raw) {
    return {
      ...DEFAULT_COMPLIANCE_CONFIG,
      subprocessors: [],
      productionHardening: { ...DEFAULT_PRODUCTION_HARDENING },
    };
  }

  return {
    ...DEFAULT_COMPLIANCE_CONFIG,
    ...raw,
    subprocessors: Array.isArray(raw.subprocessors)
      ? raw.subprocessors.map((s) => ({
          ...s,
          dataCategories: Array.isArray(s.dataCategories) ? [...s.dataCategories] : [],
        }))
      : [],
    productionHardening: {
      ...DEFAULT_PRODUCTION_HARDENING,
      ...(raw.productionHardening ?? {}),
    },
  };
}

export function countEnabledProductionChecks(cfg: ComplianceConfig): number {
  return PRODUCTION_HARDENING_CHECKS.filter(
    (item) => cfg.productionHardening[item.id],
  ).length;
}

export function validateComplianceAndHardening(
  project: ProjectRecord,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const cfg = resolveComplianceConfig(project);
  const arch = project.architectureConfig;

  if (!cfg.adaStrictCompliance || !cfg.requireScreenReaderAndKeyboard) {
    issues.push({
      id: 'comp-ada-gap',
      severity: 'warning',
      category: 'compliance',
      title: 'ADA / keyboard & screen-reader compliance weakened',
      description:
        'AI-generated UIs frequently omit ARIA names, keyboard navigation, and focus traps — creating high ADA lawsuit exposure.',
      suggestion:
        'Re-enable Strict ADA Compliance and Screen-Reader & Keyboard enforcement in Systems → Compliance & Hardening.',
      targetSection: 'architecture',
    });
  }

  if (arch.authStrategy !== 'none' && !cfg.gdprCcpaHardDelete) {
    issues.push({
      id: 'comp-gdpr-hard-delete',
      severity: 'warning',
      category: 'compliance',
      title: 'GDPR / CCPA hard account deletion disabled',
      description:
        'Users have the legal right to be forgotten. Soft-deleting or hiding profiles while retaining PII in the database violates GDPR/CCPA.',
      suggestion:
        'Enable GDPR/CCPA Hard-Delete with cascading PII purge across all modeled entities.',
      targetSection: 'architecture',
    });
  }

  const undisclosed = cfg.subprocessors.filter((s) => !s.disclosedInPolicy);
  if (undisclosed.length > 0) {
    issues.push({
      id: 'comp-subprocessor-undisclosed',
      severity: 'warning',
      category: 'compliance',
      title: `${undisclosed.length} third-party subprocessor(s) not marked disclosed`,
      description: `Data flows to ${undisclosed.map((u) => u.name).join(', ')} are not marked as disclosed in your privacy policy.`,
      suggestion:
        'Declare every data destination to legal counsel and mark disclosed once verified in your attorney-reviewed privacy policy.',
      targetSection: 'architecture',
    });
  }

  if (cfg.subprocessors.length > 0 && !cfg.privacyAttorneyReviewed) {
    issues.push({
      id: 'comp-attorney-review',
      severity: 'info',
      category: 'compliance',
      title: 'Privacy policy pending legal counsel review',
      description:
        'Do not copy-paste generic privacy templates from the web when sending user data to third-party processors.',
      suggestion:
        'Have a qualified attorney review your privacy policy against the exact subprocessor manifest before launch.',
      targetSection: 'architecture',
    });
  }

  const enabledCount = countEnabledProductionChecks(cfg);
  if (enabledCount < PRODUCTION_HARDENING_CHECKS.length) {
    issues.push({
      id: 'comp-hardening-incomplete',
      severity: enabledCount < 12 ? 'warning' : 'info',
      category: 'compliance',
      title: `Production hardening checklist: ${enabledCount}/18 checks enabled`,
      description: `${PRODUCTION_HARDENING_CHECKS.length - enabledCount} pre-launch security checks remain unchecked before going live.`,
      suggestion:
        'Review remaining checks in Systems → Compliance & Hardening and run `vyra validate --production`.',
      targetSection: 'architecture',
    });
  }

  return issues;
}

const FINANCIAL_ENTITY_PATTERN =
  /(invoice|payment|transaction|ledger|order|payout|receipt|billing|audit)/i;

export function buildComplianceMarkdown(project: ProjectRecord): string {
  const cfg = resolveComplianceConfig(project);
  const entities = project.architectureConfig.schemaEntities ?? [];
  const lines: string[] = [
    '### Legal, Privacy & Accessibility Shield',
    '',
    `- **ADA / WCAG 2.2 AA Enforcement:** ${cfg.adaStrictCompliance ? 'STRICT (mandatory semantic HTML, landmarks, focus management)' : 'Standard'}.`,
    `- **Screen Reader & Keyboard Navigation:** ${cfg.requireScreenReaderAndKeyboard ? 'MANDATORY — every control requires accessible names, keyboard reachability, Escape dismissal on overlays, and visible focus rings.' : 'Review manually before release.'}`,
    `- **GDPR / CCPA Hard Delete (Right to Be Forgotten):** ${cfg.gdprCcpaHardDelete ? 'MANDATORY — permanently purge PII from the database. NEVER implement "delete account" by merely hiding a profile or toggling `isDeleted = true`.' : 'Disabled (high regulatory risk when storing personal data).'}`,
    `- **Self-Service Data Export:** ${cfg.dataExportEndpoint ? 'Provide authenticated machine-readable JSON export of user data prior to deletion.' : 'Not requested.'}`,
  ];

  if (cfg.gdprCcpaHardDelete && entities.length > 0) {
    lines.push('', '**Entity Deletion Cascade Plan:**');
    for (const entity of entities) {
      const isLedger =
        cfg.anonymizeFinancialLedgers && FINANCIAL_ENTITY_PATTERN.test(entity.name);
      lines.push(
        isLedger
          ? `- \`${entity.name}\`: **Anonymize PII** (scrub name/email/IP; retain immutable accounting totals only if legally required).`
          : `- \`${entity.name}\`: **Hard-delete cascade** (permanently remove user-owned rows inside an atomic transaction).`,
      );
    }
    lines.push(
      '- **Sessions & Auth:** Immediately revoke all active sessions, refresh tokens, API keys, and cached profile entries.',
      '- **Third-Party Purge:** Dispatch deletion requests/webhooks to every connected subprocessor holding user PII.',
    );
  }

  lines.push('', '**Third-Party Subprocessors & Data-Flow Manifest:**');
  if (cfg.subprocessors.length === 0) {
    lines.push(
      '- No external subprocessors declared yet. If connecting Analytics, Stripe, OpenAI, Sentry, or Email providers, register them in Systems → Compliance & Hardening.',
    );
  } else {
    lines.push(
      '| Provider | Purpose | Data Categories | Disclosed in Policy |',
      '| --- | --- | --- | --- |',
      ...cfg.subprocessors.map(
        (s) =>
          `| ${s.name} | ${s.purpose} | ${s.dataCategories.join(', ') || '—'} | ${s.disclosedInPolicy ? 'Yes' : '**NO (Action Required)**'} |`,
      ),
    );
  }

  lines.push(
    '',
    `> **Legal Disclaimer:** ${cfg.privacyAttorneyReviewed ? 'Marked reviewed by legal counsel.' : 'NOT yet marked attorney-reviewed.'} Never copy-paste random privacy policies from the web. Provide the exact data-flow table above to a qualified attorney so every third-party destination is explicitly disclosed.`,
  );

  return lines.join('\n');
}

export function buildProductionHardeningMarkdown(project: ProjectRecord): string {
  const cfg = resolveComplianceConfig(project);
  const enabledCount = countEnabledProductionChecks(cfg);
  const groups = Array.from(new Set(PRODUCTION_HARDENING_CHECKS.map((c) => c.group)));

  const lines: string[] = [
    `Status: **${enabledCount}/${PRODUCTION_HARDENING_CHECKS.length}** production checks enabled.`,
    '',
  ];

  for (const group of groups) {
    lines.push(`### ${group}`);
    for (const item of PRODUCTION_HARDENING_CHECKS.filter((c) => c.group === group)) {
      const checked = cfg.productionHardening[item.id];
      lines.push(
        `- [${checked ? 'x' : ' '}] **${String(item.number).padStart(2, '0')}. ${item.title}**`,
      );
      lines.push(`  - *Requirement:* ${item.directive}`);
      lines.push(`  - *Verify:* ${item.verifyHint}`);
    }
    lines.push('');
  }

  return lines.join('\n').trim();
}
