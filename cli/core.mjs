import fs from 'node:fs';
import path from 'node:path';

export const VYRA_VERSION = '1.0.0';

export const PRODUCTION_CHECK_KEYS = [
  { id: 'unused-packages', label: 'Remove unused packages', fix: 'Prune dead dependencies from package.json and lockfile.' },
  { id: 'disable-debug', label: 'Turn off debug mode', fix: 'Disable debug flags and verbose stack traces in production.' },
  { id: 'scan-git-secrets', label: 'Scan Git history for secrets', fix: 'Scan repository & history for leaked tokens or keys.' },
  { id: 'update-dependencies', label: 'Update vulnerable dependencies', fix: 'Run npm audit and upgrade high/critical packages.' },
  { id: 'rate-limiting', label: 'Add rate limiting', fix: 'Protect auth, API, and AI endpoints with rate limits (HTTP 429).' },
  { id: 'user-access-checks', label: 'Enforce user access control', fix: 'Verify resource ownership and RBAC on every endpoint.' },
  { id: 'password-hashing', label: 'Hash passwords properly', fix: 'Use Argon2id or bcrypt with per-user salts.' },
  { id: 'hide-api-keys', label: 'Hide API keys server-side', fix: 'Never expose secret keys in client bundles.' },
  { id: 'proper-auth', label: 'Harden authentication', fix: 'Use HttpOnly/Secure sessions and revoke on logout/delete.' },
  { id: 'secure-admin-routes', label: 'Secure admin routes', fix: 'Require server-side RBAC, MFA, and audit logs on /admin.' },
  { id: 'sanitize-forms', label: 'Sanitize form inputs', fix: 'Validate every payload server-side with strict schemas.' },
  { id: 'xss-protection', label: 'Protect against XSS', fix: 'Escape dynamic output and forbid unsafe HTML injection.' },
  { id: 'strict-cors', label: 'Check CORS allowlist', fix: 'Allowlist trusted origins explicitly; never pair "*" with credentials.' },
  { id: 'security-headers', label: 'Add HTTP security headers', fix: 'Serve CSP, HSTS, X-Content-Type-Options, and frame protections.' },
  { id: 'check-env-vars', label: 'Validate environment variables', fix: 'Verify required env vars at startup and maintain .env.example.' },
  { id: 'block-exposed-files', label: 'Block exposed sensitive files', fix: 'Block HTTP access to .env, .git, dumps, and backups.' },
  { id: 'secure-api-endpoints', label: 'Secure API endpoints', fix: 'Enforce schema limits, pagination caps, and idempotency keys.' },
  { id: 'secure-db-access', label: 'Secure database access', fix: 'Use parameterized queries, TLS, least-privilege roles, and RLS.' },
];

export function slugifyName(name) {
  const cleaned = String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'my-vyra-project';
}

function parseHex(hex) {
  if (typeof hex !== 'string') return null;
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(rgb) {
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb[0]) + 0.7152 * toLinear(rgb[1]) + 0.0722 * toLinear(rgb[2]);
}

export function computeContrastRatio(hexA, hexB) {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  if (!a || !b) return 0;
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function createStarterConfig(projectName = 'My VYRA Project') {
  const now = Date.now();
  return {
    id: `proj_${slugifyName(projectName)}`,
    name: projectName,
    description:
      'Turn your vision into something buildable. Starter VYRA specification configured for light-first precision and AI-assisted development.',
    metadata: {
      targetStack: 'React 19, TypeScript, Vite, Tailwind CSS',
      domain: 'Web Application',
      audience: 'Design engineers, product teams, and developers',
      goals: 'Deliver a clear, accessible, token-driven software product',
      notes: 'Prepared locally with VYRA CLI',
      problemStatement: 'Keep visual design decisions aligned with engineering implementation.',
      userRoles: ['Admin', 'Member'],
      coreFeatures: ['Authentication & onboarding', 'Core dashboard workspace', 'Settings & tokens'],
      secondaryFeatures: ['Exportable reports'],
      businessRules: ['Validate all external inputs strictly'],
      functionalRequirements: ['Responsive desktop, tablet, and mobile layouts'],
      nonFunctionalRequirements: ['WCAG 2.2 AA contrast', 'Sub-200ms UI feedback'],
      technicalConstraints: 'Local-first development with zero secret leakage',
    },
    designIdentity: {
      personalityId: 'vyra-electric-violet',
      personalityName: 'VYRA Electric Violet',
      colorMode: 'light',
      palette: {
        background: '#FFFFFF',
        surface: '#FFFFFF',
        surfaceSubtle: '#F7F8FC',
        border: '#E6E8EF',
        borderStrong: '#CFD4E0',
        textPrimary: '#171923',
        textSecondary: '#515466',
        textMuted: '#818597',
        accent: '#6557E8',
        accentHover: '#5144CB',
        accentForeground: '#FFFFFF',
        success: '#17865B',
        warning: '#A96812',
        danger: '#C33D4D',
        info: '#6557E8',
      },
      typography: {
        headingFont: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        bodyFont: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        monoFont: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
        baseSizePx: 14,
        scaleRatio: 1.25,
        headingWeight: 600,
        bodyWeight: 400,
        headingTracking: -0.02,
        bodyLineHeight: 1.55,
      },
      spacing: {
        baseUnitPx: 4,
        density: 'comfortable',
        sectionGapPx: 64,
        containerMaxWidthPx: 1200,
        gridColumns: 12,
        gutterPx: 24,
      },
      radius: {
        preset: 'rounded',
        sm: 6,
        md: 8,
        lg: 12,
        xl: 16,
        button: 9,
        card: 12,
        input: 8,
        badge: 9999,
      },
      shadow: {
        style: 'subtle',
        sm: '0 1px 2px rgba(23, 25, 35, 0.05)',
        md: '0 4px 12px rgba(23, 25, 35, 0.08)',
        lg: '0 12px 32px rgba(23, 25, 35, 0.12)',
      },
      layout: {
        pageWidth: 'contained',
        alignment: 'left',
        surfaceStrategy: 'flat-borders',
        stickyHeader: true,
        motionIntensity: 'subtle',
      },
    },
    selectedNavigation: {
      variantId: 'nav-minimal-top',
      category: 'navigation',
      props: { brandName: projectName, linkCount: 4, ctaLabel: 'Get Started' },
      enabled: true,
      addedAt: now,
    },
    selectedComponents: {
      buttons: [
        { variantId: 'btn-solid-primary', category: 'buttons', props: { label: 'Get Started' }, enabled: true, addedAt: now },
      ],
      heroes: [
        { variantId: 'hero-centered-showcase', category: 'heroes', props: {}, enabled: true, addedAt: now },
      ],
      sections: [],
      cards: [
        { variantId: 'card-feature-metric', category: 'cards', props: {}, enabled: true, addedAt: now },
      ],
      forms: [
        { variantId: 'form-clean-stacked', category: 'forms', props: {}, enabled: true, addedAt: now },
      ],
      badges: [
        { variantId: 'badge-status-dot', category: 'badges', props: {}, enabled: true, addedAt: now },
      ],
      icons: [
        { variantId: 'icon-minimal-stroke', category: 'icons', props: {}, enabled: true, addedAt: now },
      ],
      footers: [
        { variantId: 'footer-multi-column', category: 'footers', props: {}, enabled: true, addedAt: now },
      ],
      tables: [],
      modals: [],
      notifications: [
        { variantId: 'notif-toast-stack', category: 'notifications', props: {}, enabled: true, addedAt: now },
      ],
      auth: [],
      apps: [],
      charts: [],
      content: [],
      states: [
        { variantId: 'state-empty-canvas', category: 'states', props: {}, enabled: true, addedAt: now },
      ],
    },
    experienceConfig: {
      wcagTarget: 'AA',
      dohertyFeedbackMs: 200,
      progressiveDisclosure: 'balanced',
      destructiveConfirmation: 'high-risk',
      reducedMotionPolicy: 'respect-system',
      enforceFullStateModel: true,
      enabledHeuristics: [
        'n1-status',
        'n2-real-world',
        'n3-control',
        'n4-consistency',
        'n5-error-prevention',
        'n6-recognition',
        'n7-flexibility',
        'n8-minimalism',
        'n9-error-recovery',
        'n10-help',
      ],
      primaryUserJourney: 'Land -> Explore -> Configure -> Initialize -> Develop',
      motionConfig: {
        preset: 'apple-fluid',
        durationMs: 220,
        easingCurve: 'cubic-bezier(0.22, 1, 0.36, 1)',
        enabledPatterns: ['fade', 'slide', 'scale'],
        signatureAnimations: [
          'scroll-reveal',
          'sticky-frosted-nav',
          'hover-feedback',
          'animated-dropdown',
          'smooth-scrolling',
        ],
      },
      journeySteps: [
        {
          id: 'step_1',
          stage: 'Discover',
          userAction: 'Review overview and visual direction',
          systemFeedback: 'Clear system status and active palette shown',
          recoveryPath: 'Return to Explore presets',
        },
        {
          id: 'step_2',
          stage: 'Configure',
          userAction: 'Customize components and architecture rules',
          systemFeedback: 'Immediate preview and validation update',
          recoveryPath: 'Undo last change (Ctrl/Cmd+Z)',
        },
        {
          id: 'step_3',
          stage: 'Initialize',
          userAction: 'Export vyra.json and run npx vyra init',
          systemFeedback: 'Local documentation and AI rules generated',
          recoveryPath: 'Re-run with --force after reviewing conflicts',
        },
      ],
      materialTreatment: {
        surfaceMaterial: 'opaque-crisp',
        backdropBlurPx: 0,
        hairlineBorders: true,
        depthAwareModals: true,
      },
    },
    architectureConfig: {
      domainId: 'saas',
      trafficTier: 'medium',
      frontendArchitecture: 'feature-based',
      renderingStrategy: 'csr',
      stateStrategy: 'zustand-query',
      backendPattern: 'modular-monolith',
      apiStyle: 'rest',
      databaseEngine: 'postgresql',
      cachingLayer: 'browser-http',
      authStrategy: 'session-cookie',
      authorizationModel: 'rbac',
      securityControls: {
        owaspBaseline: true,
        inputValidation: true,
        rateLimiting: true,
        auditLogging: false,
        cspHeaders: true,
        encryptionAtRest: false,
      },
      performanceTargets: {
        coreWebVitals: true,
        codeSplitting: true,
        virtualization: false,
      },
      testingSuite: {
        unit: true,
        integration: true,
        e2e: false,
        accessibility: true,
        security: false,
      },
      schemaEntities: [
        {
          id: 'ent_users',
          name: 'User',
          description: 'Authenticated workspace member',
          fields: [
            { id: 'f_id', name: 'id', type: 'uuid', required: true, unique: true },
            { id: 'f_email', name: 'email', type: 'string', required: true, unique: true, indexed: true },
            { id: 'f_role', name: 'role', type: 'string', required: true },
          ],
        },
      ],
      apiEndpoints: [
        {
          id: 'ep_me',
          method: 'GET',
          path: '/api/v1/me',
          summary: 'Fetch active user profile and permissions',
          authScope: 'authenticated',
          requestSummary: '—',
          responseSummary: '200 UserProfile',
          idempotent: true,
        },
      ],
    },
    customPromptOverride: null,
    promptEditedAt: null,
    checklistOverrides: {},
    tasteBrief: {
      moodKeywords: ['Structured', 'Calm', 'High-Signal'],
      originalityRule:
        'Take inspiration, do not copy — translate structural rhythm, hierarchy, and restraint into original components built strictly on our design tokens.',
      references: [],
      antiPatterns: ['Generic AI gradients', 'Cluttered chrome', 'Copy-pasted layouts'],
    },
    complianceConfig: {
      adaStrictCompliance: true,
      requireScreenReaderAndKeyboard: true,
      gdprCcpaHardDelete: true,
      hardDeleteCascadesToAllEntities: true,
      anonymizeFinancialLedgers: true,
      dataExportEndpoint: true,
      privacyAttorneyReviewed: false,
      subprocessors: [],
      productionHardening: {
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
      },
    },
    createdAt: now,
    updatedAt: now,
  };
}

function listEnabledComponents(config) {
  const selected = config?.selectedComponents ?? {};
  const entries = [];
  for (const [category, list] of Object.entries(selected)) {
    if (!Array.isArray(list)) continue;
    const enabled = list.filter((item) => item && item.enabled !== false);
    if (enabled.length > 0) {
      entries.push({ category, items: enabled });
    }
  }
  return entries;
}

export function validateVyraConfig(config, options = {}) {
  const errors = [];
  const warnings = [];
  const production = Boolean(options.production);

  if (!config || typeof config !== 'object') {
    errors.push({
      code: 'CONFIG_INVALID',
      message: 'Configuration must be a valid JSON object.',
      fix: 'Export vyra.json from VYRA or generate one with `vyra init`.',
    });
    return {
      errors,
      warnings,
      contrast: { primaryRatio: 0, accentRatio: 0 },
      summary: { componentCount: 0, entityCount: 0, endpointCount: 0 },
    };
  }

  if (!config.name || typeof config.name !== 'string' || !config.name.trim()) {
    errors.push({
      code: 'NAME_MISSING',
      message: 'Project "name" is missing or empty.',
      fix: 'Set a clear project name in vyra.json.',
    });
  }

  const palette = config.designIdentity?.palette ?? {};
  const wcagTarget = config.experienceConfig?.wcagTarget === 'AAA' ? 'AAA' : 'AA';
  const primaryMin = wcagTarget === 'AAA' ? 7.0 : 4.5;
  const accentMin = wcagTarget === 'AAA' ? 4.5 : 3.0;

  const primaryRatio = computeContrastRatio(palette.textPrimary, palette.background);
  const accentRatio = computeContrastRatio(palette.accentForeground, palette.accent);

  if (primaryRatio === 0) {
    errors.push({
      code: 'PALETTE_INVALID',
      message: 'designIdentity.palette.textPrimary or background is missing/invalid hex.',
      fix: 'Provide 6-digit hex colors (e.g., #171923 and #FFFFFF).',
    });
  } else if (primaryRatio < primaryMin) {
    errors.push({
      code: 'CONTRAST_PRIMARY',
      message: `Primary text contrast is ${primaryRatio}:1 (WCAG ${wcagTarget} requires >= ${primaryMin}:1).`,
      fix: 'Darken textPrimary or lighten background for accessible readability.',
    });
  }

  if (accentRatio > 0 && accentRatio < accentMin) {
    warnings.push({
      code: 'CONTRAST_ACCENT',
      message: `Accent button contrast is ${accentRatio}:1 (WCAG ${wcagTarget} target >= ${accentMin}:1).`,
      fix: 'Adjust accentForeground or accent hue for stronger CTA legibility.',
    });
  }

  if (!config.selectedNavigation) {
    warnings.push({
      code: 'NAV_MISSING',
      message: 'No navigation variant is selected.',
      fix: 'Select a navigation shell in VYRA Navigation Studio.',
    });
  }

  const compGroups = listEnabledComponents(config);
  const componentCount = compGroups.reduce((sum, g) => sum + g.items.length, 0);
  const hasCat = (cat) => compGroups.some((g) => g.category === cat);

  if (!hasCat('heroes')) {
    warnings.push({
      code: 'HERO_MISSING',
      message: 'No hero section selected.',
      fix: 'Add a hero variant if this project includes a landing page.',
    });
  }
  if (!hasCat('buttons')) {
    warnings.push({
      code: 'BUTTONS_MISSING',
      message: 'No button variants selected.',
      fix: 'Select at least one primary button variant for clear action hierarchy.',
    });
  }
  if (!hasCat('footers')) {
    warnings.push({
      code: 'FOOTER_MISSING',
      message: 'No footer variant selected.',
      fix: 'Add a footer variant to anchor global site links and legal info.',
    });
  }

  const arch = config.architectureConfig ?? {};
  const regulated =
    arch.domainId === 'fintech' ||
    arch.domainId === 'banking' ||
    arch.domainId === 'healthcare';

  if (
    arch.backendPattern === 'microservices' &&
    (arch.domainId === 'editorial' || arch.trafficTier === 'low')
  ) {
    warnings.push({
      code: 'ARCH_OVERENGINEERED',
      message: `Microservices selected for "${arch.domainId}" with "${arch.trafficTier}" traffic.`,
      fix: 'Prefer modular-monolith or none-static until scale demands distributed services.',
    });
  }

  if (regulated && arch.authStrategy === 'none') {
    errors.push({
      code: 'SECURITY_NO_AUTH',
      message: `Regulated domain "${arch.domainId}" cannot ship without authentication.`,
      fix: 'Set architectureConfig.authStrategy to "passkeys-mfa" or "session-cookie".',
    });
  }

  if (regulated && !arch.securityControls?.auditLogging) {
    warnings.push({
      code: 'SECURITY_NO_AUDIT',
      message: `Audit logging is disabled for regulated domain "${arch.domainId}".`,
      fix: 'Enable architectureConfig.securityControls.auditLogging.',
    });
  }

  if (arch.authStrategy && arch.authStrategy !== 'none' && arch.backendPattern === 'none-static') {
    warnings.push({
      code: 'AUTH_NO_BACKEND',
      message: 'Authentication is configured on a static-only backend pattern.',
      fix: 'Choose bff-routes, serverless, or modular-monolith for session enforcement.',
    });
  }

  // Wave C Blueprint & Cross-Domain Architectural Conflicts
  const bp = config.blueprint;
  if (
    (bp?.offlineFirst || arch.databaseEngine === 'indexeddb-local') &&
    (arch.authStrategy === 'jwt-oauth' || arch.authStrategy === 'session-cookie')
  ) {
    warnings.push({
      code: 'CONFLICT_OFFLINE_CLOUD_AUTH',
      message: `Offline-first/local storage (${arch.databaseEngine}) conflicts with cloud-only auth (${arch.authStrategy}).`,
      fix: 'Use local-first unlock, passkeys/WebAuthn, or define an offline session grace period.',
    });
  }

  if (bp?.realtimeNeeded && arch.backendPattern === 'none-static') {
    warnings.push({
      code: 'CONFLICT_REALTIME_STATIC',
      message: 'Real-time updates require a live backend (currently none-static).',
      fix: 'Switch backendPattern to bff-routes, modular-monolith, or serverless with WebSockets/SSE.',
    });
  }

  if (
    bp?.multiTenant &&
    (arch.authorizationModel === 'none' || arch.authorizationModel === 'owner-scoped')
  ) {
    warnings.push({
      code: 'CONFLICT_MULTITENANT_NO_RBAC',
      message: `Multi-tenant workspaces lack RBAC/ABAC isolation (currently ${arch.authorizationModel}).`,
      fix: 'Switch authorizationModel to rbac or abac with strict tenant query scoping.',
    });
  }

  let productionPassed = 0;
  if (production) {
    const comp = config.complianceConfig ?? {};
    if (comp.adaStrictCompliance === false || comp.requireScreenReaderAndKeyboard === false) {
      errors.push({
        code: 'COMP_ADA_GAP',
        message: 'ADA / screen-reader & keyboard compliance is disabled.',
        fix: 'Enable complianceConfig.adaStrictCompliance and requireScreenReaderAndKeyboard.',
      });
    }
    if (arch.authStrategy && arch.authStrategy !== 'none' && comp.gdprCcpaHardDelete === false) {
      errors.push({
        code: 'COMP_GDPR_HARD_DELETE',
        message: 'GDPR/CCPA hard account deletion is disabled while auth is active.',
        fix: 'Enable complianceConfig.gdprCcpaHardDelete (never use soft-delete profile hiding for PII).',
      });
    }
    const subs = Array.isArray(comp.subprocessors) ? comp.subprocessors : [];
    const undisclosed = subs.filter((s) => !s.disclosedInPolicy);
    if (undisclosed.length > 0) {
      errors.push({
        code: 'COMP_SUBPROCESSOR_UNDISCLOSED',
        message: `${undisclosed.length} subprocessor(s) not disclosed in privacy policy: ${undisclosed.map((u) => u.name).join(', ')}.`,
        fix: 'Disclose every third-party data destination in your attorney-reviewed privacy policy.',
      });
    }
    if (subs.length > 0 && !comp.privacyAttorneyReviewed) {
      warnings.push({
        code: 'COMP_ATTORNEY_REVIEW',
        message: 'Subprocessors declared but privacy policy is not marked attorney-reviewed.',
        fix: 'Review your privacy policy with legal counsel before public launch.',
      });
    }

    const hardening = comp.productionHardening ?? {};
    for (const check of PRODUCTION_CHECK_KEYS) {
      if (hardening[check.id] === true) {
        productionPassed += 1;
      } else {
        errors.push({
          code: `PROD_${check.id.replace(/-/g, '_').toUpperCase()}`,
          message: `Production check pending: ${check.label}.`,
          fix: check.fix,
        });
      }
    }
  }

  const entityCount = Array.isArray(arch.schemaEntities) ? arch.schemaEntities.length : 0;
  const endpointCount = Array.isArray(arch.apiEndpoints) ? arch.apiEndpoints.length : 0;
  const conflictCount = warnings.filter((w) => w.code.startsWith('CONFLICT_')).length;
  const hasStates = hasCat('states');
  const compCfg = config.complianceConfig ?? {};
  const hardeningMap = compCfg.productionHardening ?? {};
  const hardeningChecked = PRODUCTION_CHECK_KEYS.filter((k) => hardeningMap[k.id] === true).length;

  let readiness = 20;
  if (primaryRatio >= 4.5) readiness += 16;
  if (accentRatio >= 3.0) readiness += 8;
  if (config.selectedNavigation) readiness += 10;
  if (componentCount >= 3) readiness += 10;
  if (entityCount > 0 || arch.databaseEngine === 'none') readiness += 8;
  if (endpointCount > 0 || arch.backendPattern === 'none-static') readiness += 8;
  if (hasStates) readiness += 8;
  readiness += Math.round((hardeningChecked / PRODUCTION_CHECK_KEYS.length) * 12);
  readiness -= errors.length * 10 + conflictCount * 8;
  const readinessScore = Math.max(0, Math.min(100, readiness));

  return {
    errors,
    warnings,
    contrast: { primaryRatio, accentRatio },
    summary: {
      componentCount,
      entityCount,
      endpointCount,
      productionPassed,
      productionTotal: PRODUCTION_CHECK_KEYS.length,
      readinessScore,
    },
  };
}

const REFERENCE_ELEMENT_LABELS = {
  navigation: 'Navigation',
  hero: 'Hero Section',
  'dashboard-layout': 'Dashboard Layout',
  cards: 'Cards & Surfaces',
  typography: 'Typography',
  'color-atmosphere': 'Color Atmosphere',
  motion: 'Motion & Rhythm',
  forms: 'Forms & Inputs',
};

export function buildCliVisualSynthesis(config) {
  const refs = Array.isArray(config?.tasteBrief?.references)
    ? config.tasteBrief.references
    : [];
  const elementMap = new Map();
  const paletteSet = new Set();

  for (const ref of refs) {
    const label = String(ref?.title || ref?.sourceHint || 'Reference').trim();
    const elems = Array.isArray(ref?.borrowedElements) ? ref.borrowedElements : [];
    for (const el of elems) {
      if (!elementMap.has(el)) elementMap.set(el, []);
      const arr = elementMap.get(el);
      if (!arr.includes(label)) arr.push(label);
    }
    const colors = Array.isArray(ref?.extractedColors) ? ref.extractedColors : [];
    for (const hex of colors) {
      const upper = String(hex || '').trim().toUpperCase();
      if (/^#[0-9A-F]{6}$/.test(upper) && paletteSet.size < 12) {
        paletteSet.add(upper);
      }
    }
  }

  const orderedEntries = [];
  for (const [id, label] of Object.entries(REFERENCE_ELEMENT_LABELS)) {
    if (elementMap.has(id)) {
      orderedEntries.push({ id, label, sources: elementMap.get(id) });
    }
  }

  let summarySentence = '';
  if (orderedEntries.length > 0) {
    const clauses = orderedEntries.map((e) => `${e.label} from ${e.sources.join(' & ')}`);
    const joined =
      clauses.length === 1
        ? clauses[0]
        : `${clauses.slice(0, -1).join(', ')}, and ${clauses[clauses.length - 1]}`;
    summarySentence = `Borrowing ${joined} — synthesized into an original system governed by your VYRA design tokens.`;
  } else if (refs.length > 0) {
    summarySentence = `Synthesizing visual rhythm and restraint across ${refs.length} saved ${refs.length === 1 ? 'reference' : 'references'}.`;
  }

  return {
    entries: orderedEntries,
    combinedPalette: Array.from(paletteSet),
    summarySentence,
  };
}

export function buildCliPhasedRoadmap(config) {
  const id = config?.designIdentity ?? {};
  const arch = config?.architectureConfig ?? {};
  const exp = config?.experienceConfig ?? {};
  const bpModules = Array.isArray(config?.blueprint?.modules)
    ? config.blueprint.modules.filter((m) => m && m.accepted !== false)
    : [];
  const byPhase = (num) => bpModules.filter((m) => m.phase === num).map((m) => m.name);
  const compCfg = config?.complianceConfig ?? {};
  const hardeningMap = compCfg.productionHardening ?? {};
  const hardeningCount = PRODUCTION_CHECK_KEYS.filter((k) => hardeningMap[k.id] === true).length;

  const entities = Array.isArray(arch.schemaEntities) ? arch.schemaEntities : [];
  const endpoints = Array.isArray(arch.apiEndpoints) ? arch.apiEndpoints : [];

  const dedup = (arr) => Array.from(new Set(arr.filter(Boolean)));

  return [
    {
      phaseNumber: 1,
      code: 'PHASE 01',
      title: 'FOUNDATION',
      items: dedup([
        'Project setup & modular folders',
        'Dependencies & local font bundling',
        `Design tokens (tokens.css, ${id.personalityName ?? 'VYRA Electric Violet'})`,
        ...byPhase(1),
      ]),
    },
    {
      phaseNumber: 2,
      code: 'PHASE 02',
      title: 'APPLICATION SHELL',
      items: dedup([
        `Primary navigation (${config?.selectedNavigation?.variantId ?? 'navigation'})`,
        'Responsive layout & routing shell',
        arch.authStrategy && arch.authStrategy !== 'none'
          ? `Authentication (${arch.authStrategy})`
          : 'Workspace state & access boundaries',
        ...byPhase(2),
      ]),
    },
    {
      phaseNumber: 3,
      code: 'PHASE 03',
      title: 'CORE FEATURES',
      items: dedup([
        ...(byPhase(3).length > 0
          ? byPhase(3)
          : [`Core ${arch.domainId ?? 'saas'} workflows & views`]),
        entities.length > 0
          ? `Database schema (${entities.length} entities)`
          : `Persistence (${arch.databaseEngine ?? 'postgresql'})`,
        endpoints.length > 0
          ? `API contracts (${endpoints.length} endpoints)`
          : `API layer (${arch.apiStyle ?? 'rest'})`,
      ]),
    },
    {
      phaseNumber: 4,
      code: 'PHASE 04',
      title: 'QUALITY',
      items: dedup([
        `Accessibility (WCAG 2.2 ${exp.wcagTarget ?? 'AA'})`,
        'Error, empty & loading recovery states',
        `Security & GDPR hardening (${hardeningCount}/${PRODUCTION_CHECK_KEYS.length} checks)`,
        'Automated testing & build verification',
        ...byPhase(4),
      ]),
    },
  ];
}

export function decodeDataUrlImage(dataUrl) {
  if (typeof dataUrl !== 'string') return null;
  const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl.trim());
  if (!match) return null;
  const rawExt = match[1].toLowerCase();
  const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
  try {
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0) return null;
    return { ext, buffer };
  } catch {
    return null;
  }
}

export function buildTokensCss(config) {
  const identity = config.designIdentity ?? {};
  const p = identity.palette ?? {};
  const t = identity.typography ?? {};
  const s = identity.spacing ?? {};
  const r = identity.radius ?? {};
  const sh = identity.shadow ?? {};

  return [
    `/* VYRA Design Tokens — ${config.name ?? 'Project'} */`,
    '/* Design. Define. Develop. */',
    ':root {',
    '  /* Brand & Palette */',
    `  --vyra-primary: ${p.accent ?? '#6557E8'};`,
    `  --vyra-primary-hover: ${p.accentHover ?? '#5144CB'};`,
    `  --vyra-ink: ${p.textPrimary ?? '#171923'};`,
    `  --vyra-text-secondary: ${p.textSecondary ?? '#515466'};`,
    `  --vyra-text-muted: ${p.textMuted ?? '#818597'};`,
    `  --vyra-background: ${p.background ?? '#FFFFFF'};`,
    `  --vyra-surface: ${p.surfaceSubtle ?? '#F7F8FC'};`,
    `  --vyra-surface-raised: ${p.surface ?? '#FFFFFF'};`,
    `  --vyra-border: ${p.border ?? '#E6E8EF'};`,
    `  --vyra-success: ${p.success ?? '#17865B'};`,
    `  --vyra-warning: ${p.warning ?? '#A96812'};`,
    `  --vyra-danger: ${p.danger ?? '#C33D4D'};`,
    '',
    '  /* Typography */',
    `  --vyra-font-heading: ${t.headingFont ?? '"Inter", sans-serif'};`,
    `  --vyra-font-sans: ${t.bodyFont ?? '"Inter", sans-serif'};`,
    `  --vyra-font-mono: ${t.monoFont ?? '"JetBrains Mono", monospace'};`,
    `  --vyra-font-size-base: ${t.baseSizePx ?? 14}px;`,
    `  --vyra-type-scale: ${t.scaleRatio ?? 1.25};`,
    '',
    '  /* Spacing & Shape */',
    `  --vyra-space-unit: ${s.baseUnitPx ?? 4}px;`,
    `  --vyra-section-gap: ${s.sectionGapPx ?? 64}px;`,
    `  --vyra-container-max: ${s.containerMaxWidthPx ?? 1200}px;`,
    `  --vyra-radius-sm: ${r.sm ?? 6}px;`,
    `  --vyra-radius-md: ${r.md ?? 8}px;`,
    `  --vyra-radius-button: ${r.button ?? 9}px;`,
    `  --vyra-radius-lg: ${r.card ?? r.lg ?? 12}px;`,
    `  --vyra-radius-xl: ${r.xl ?? 16}px;`,
    '',
    '  /* Elevation */',
    `  --vyra-shadow-sm: ${sh.sm ?? '0 1px 2px rgba(23, 25, 35, 0.05)'};`,
    `  --vyra-shadow-md: ${sh.md ?? '0 4px 12px rgba(23, 25, 35, 0.08)'};`,
    `  --vyra-shadow-lg: ${sh.lg ?? '0 12px 32px rgba(23, 25, 35, 0.12)'};`,
    '',
    '  /* Compatible preview aliases (--vp-*) */',
    '  --vp-bg: var(--vyra-background);',
    '  --vp-surface: var(--vyra-surface-raised);',
    '  --vp-surface-subtle: var(--vyra-surface);',
    '  --vp-border: var(--vyra-border);',
    '  --vp-text: var(--vyra-ink);',
    '  --vp-text-secondary: var(--vyra-text-secondary);',
    '  --vp-text-muted: var(--vyra-text-muted);',
    '  --vp-accent: var(--vyra-primary);',
    '  --vp-accent-hover: var(--vyra-primary-hover);',
    `  --vp-accent-fg: ${p.accentForeground ?? '#FFFFFF'};`,
    '}',
    '',
  ].join('\n');
}

export function buildSpecificationMd(config) {
  const meta = config.metadata ?? {};
  const id = config.designIdentity ?? {};
  const p = id.palette ?? {};
  const arch = config.architectureConfig ?? {};
  const exp = config.experienceConfig ?? {};
  const compGroups = listEnabledComponents(config);
  const validation = validateVyraConfig(config);

  const lines = [
    `# ${config.name ?? 'VYRA Project'} — Software Specification`,
    '',
    '> Generated locally by **VYRA** (Design. Define. Develop.)',
    '',
    '## 1. Project Context',
    config.description || 'Software project initialized with VYRA.',
    '',
    `- **Target Stack:** ${meta.targetStack ?? 'React, TypeScript, Tailwind CSS'}`,
    `- **Domain:** ${arch.domainId ?? 'saas'} (${arch.trafficTier ?? 'medium'} traffic)`,
    meta.audience ? `- **Audience:** ${meta.audience}` : null,
    meta.goals ? `- **Goals:** ${meta.goals}` : null,
    meta.problemStatement ? `- **Problem Statement:** ${meta.problemStatement}` : null,
    meta.technicalConstraints ? `- **Constraints:** ${meta.technicalConstraints}` : null,
  ];

  const bp = config.blueprint;
  if (bp && typeof bp === 'object') {
    const mods = Array.isArray(bp.modules) ? bp.modules : [];
    const accepted = mods.filter((m) => m && m.accepted !== false);
    const rejected = mods.filter((m) => m && m.accepted === false);
    const traits = [];
    if (bp.offlineFirst) traits.push('Offline-First');
    if (bp.realtimeNeeded) traits.push('Real-Time');
    if (bp.multiTenant) traits.push('Multi-Tenant');

    lines.push(
      '',
      `### VYRA Blueprint Plan (${bp.applicationType ?? 'Application'})`,
      `- **Original Idea:** ${bp.ideaStatement ?? '—'}`,
      `- **Architectural Traits:** ${traits.length > 0 ? traits.join(' · ') : 'Standard single-app web architecture'}`,
      '- **Accepted Modules:**',
      ...accepted.map(
        (m) => `  - [PHASE 0${m.phase ?? 3} · ${String(m.priority ?? 'recommended').toUpperCase()}] **${m.name}:** ${m.rationale ?? ''}`,
      ),
    );
    if (rejected.length > 0) {
      lines.push(
        '',
        '#### Out of Scope / Rejected Modules (Do Not Implement)',
        ...rejected.map((m) => `- **${m.name}** — explicitly excluded during Blueprint review.`),
      );
    }
  }

  const vis = buildCliVisualSynthesis(config);
  lines.push(
    '',
    '## 2. Design Identity & Tokens',
    `- **Personality:** ${id.personalityName ?? 'VYRA Electric Violet'} (${id.colorMode ?? 'light'} mode)`,
    `- **Primary Accent:** \`${p.accent ?? '#6557E8'}\` · **Ink:** \`${p.textPrimary ?? '#171923'}\` · **Background:** \`${p.background ?? '#FFFFFF'}\``,
    `- **Measured Contrast:** Primary \`${validation.contrast.primaryRatio}:1\` · Accent \`${validation.contrast.accentRatio}:1\``,
    `- **Typography:** Base \`${id.typography?.baseSizePx ?? 14}px\`, Scale \`${id.typography?.scaleRatio ?? 1.25}x\``,
    `- **Spacing:** Base unit \`${id.spacing?.baseUnitPx ?? 4}px\`, Density \`${id.spacing?.density ?? 'comfortable'}\`, Section gap \`${id.spacing?.sectionGapPx ?? 64}px\``,
    `- **Shape & Elevation:** Radius \`${id.radius?.preset ?? 'rounded'}\`, Shadow \`${id.shadow?.style ?? 'subtle'}\``,
    vis.summarySentence ? `- **Visual Direction Synthesis:** ${vis.summarySentence}` : null,
    vis.combinedPalette.length > 0
      ? `- **Extracted Reference Swatches:** ${vis.combinedPalette.map((h) => `\`${h}\``).join(' ')}`
      : null,
    '',
    '## 3. Navigation & Components',
    config.selectedNavigation
      ? `- **Navigation:** \`${config.selectedNavigation.variantId}\``
      : '- **Navigation:** Not yet configured',
    ...compGroups.map(
      (g) => `- **${g.category}:** ${g.items.map((i) => `\`${i.variantId}\``).join(', ')}`,
    ),
    '',
    '## 4. Architecture & Data Model',
    `- **Frontend:** \`${arch.frontendArchitecture ?? 'feature-based'}\` · Rendering: \`${arch.renderingStrategy ?? 'csr'}\` · State: \`${arch.stateStrategy ?? 'zustand-query'}\``,
    `- **Backend / API:** \`${arch.backendPattern ?? 'modular-monolith'}\` · Style: \`${arch.apiStyle ?? 'rest'}\``,
    `- **Database / Caching:** \`${arch.databaseEngine ?? 'postgresql'}\` · Cache: \`${arch.cachingLayer ?? 'browser-http'}\``,
    `- **Auth / AuthZ:** \`${arch.authStrategy ?? 'session-cookie'}\` · Model: \`${arch.authorizationModel ?? 'rbac'}\``,
  );

  if (Array.isArray(arch.schemaEntities) && arch.schemaEntities.length > 0) {
    lines.push('', '### Schema Entities');
    for (const ent of arch.schemaEntities) {
      lines.push(`- **${ent.name}** (${ent.fields?.length ?? 0} fields): ${ent.description ?? ''}`);
    }
  }

  if (Array.isArray(arch.apiEndpoints) && arch.apiEndpoints.length > 0) {
    lines.push('', '### API Contracts');
    for (const ep of arch.apiEndpoints) {
      lines.push(`- \`${ep.method} ${ep.path}\` — ${ep.summary} (\`${ep.authScope}\`)`);
    }
  }

  lines.push(
    '',
    '## 5. Experience, HCI & Accessibility',
    `- **WCAG Target:** 2.2 \`${exp.wcagTarget ?? 'AA'}\``,
    `- **Motion Policy:** \`${exp.motionConfig?.preset ?? 'apple-fluid'}\` (${exp.motionConfig?.durationMs ?? 220}ms) · Reduced motion: \`${exp.reducedMotionPolicy ?? 'respect-system'}\``,
    `- **Destructive Confirmation:** \`${exp.destructiveConfirmation ?? 'high-risk'}\``,
    `- **Doherty Feedback Budget:** <= ${exp.dohertyFeedbackMs ?? 200}ms`,
    '',
  );

  return lines.filter((line) => line !== null).join('\n');
}

export function buildClaudeMd(config) {
  const meta = config.metadata ?? {};
  const id = config.designIdentity ?? {};
  const arch = config.architectureConfig ?? {};
  const exp = config.experienceConfig ?? {};
  const security = Object.entries(arch.securityControls ?? {})
    .filter(([, v]) => v)
    .map(([k]) => `\`${k}\``);
  const roadmap = buildCliPhasedRoadmap(config);
  const vis = buildCliVisualSynthesis(config);
  const rejected = Array.isArray(config.blueprint?.modules)
    ? config.blueprint.modules.filter((m) => m && m.accepted === false)
    : [];

  return [
    `# CLAUDE.md — ${config.name ?? 'VYRA Project'}`,
    '',
    config.description || 'Software project prepared locally by VYRA (Design. Define. Develop.).',
    '',
    '## Architecture & Stack',
    `- **Stack:** ${meta.targetStack ?? 'React, TypeScript, Tailwind CSS'}`,
    `- **Domain:** ${arch.domainId ?? 'saas'} (${arch.trafficTier ?? 'medium'} traffic)`,
    `- **Frontend:** \`${arch.frontendArchitecture ?? 'feature-based'}\` · Rendering: \`${arch.renderingStrategy ?? 'csr'}\` · State: \`${arch.stateStrategy ?? 'zustand-query'}\``,
    `- **Backend / API:** \`${arch.backendPattern ?? 'modular-monolith'}\` · API: \`${arch.apiStyle ?? 'rest'}\` · DB: \`${arch.databaseEngine ?? 'postgresql'}\``,
    `- **Auth / AuthZ:** \`${arch.authStrategy ?? 'session-cookie'}\` · \`${arch.authorizationModel ?? 'rbac'}\``,
    '',
    '## Design System Rules',
    `- Follow the **${id.personalityName ?? 'VYRA Electric Violet'}** (${id.colorMode ?? 'light'} mode) identity.`,
    '- Consume CSS custom properties from `tokens.css` (`--vyra-*` / `--vp-*`) instead of hardcoded hex values.',
    '- Use Inter for interface copy, JetBrains Mono for code/CLI/tabular metadata, and Lucide for icons.',
    vis.summarySentence ? `- **Visual Direction:** ${vis.summarySentence}` : null,
    '',
    '## Recommended Execution Order (PHASE 01–04)',
    ...roadmap.map((s) => `- **${s.code} — ${s.title}:** ${s.items.join(' → ')}`),
    ...(rejected.length > 0
      ? [
          '',
          '## Out of Scope / Rejected Modules (Do Not Implement)',
          ...rejected.map((m) => `- **${m.name}**`),
        ]
      : []),
    '',
    '## HCI, Accessibility & Quality',
    `- Target **WCAG 2.2 ${exp.wcagTarget ?? 'AA'}** contrast across all surfaces.`,
    `- Support keyboard navigation, visible \`:focus-visible\` outlines, and \`prefers-reduced-motion\` (${exp.reducedMotionPolicy ?? 'respect-system'}).`,
    `- Enabled security controls: ${security.join(', ') || 'baseline validation'}.`,
    '- Never ship dead placeholder buttons or swallow errors silently.',
    '- Run typecheck, tests, and build before finishing changes.',
    '',
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export function buildAgentsMd(config) {
  const meta = config.metadata ?? {};
  const id = config.designIdentity ?? {};
  const arch = config.architectureConfig ?? {};
  const roadmap = buildCliPhasedRoadmap(config);
  const vis = buildCliVisualSynthesis(config);
  const rejected = Array.isArray(config.blueprint?.modules)
    ? config.blueprint.modules.filter((m) => m && m.accepted === false)
    : [];

  return [
    `# AGENTS.md — ${config.name ?? 'VYRA Project'}`,
    '',
    '> Structured AI coding handoff generated locally by **VYRA** (Design. Define. Develop.).',
    '> Read this file first before modifying code.',
    '',
    '## Project Overview',
    config.description || 'Software project prepared locally by VYRA.',
    `- **Stack:** ${meta.targetStack ?? 'React, TypeScript, Tailwind CSS'}`,
    `- **Domain:** \`${arch.domainId ?? 'saas'}\` · Personality: **${id.personalityName ?? 'VYRA Electric Violet'}** (${id.colorMode ?? 'light'} mode)`,
    vis.summarySentence ? `- **Visual Direction:** ${vis.summarySentence}` : null,
    '',
    '## Workspace Guide',
    '| File | Purpose |',
    '| --- | --- |',
    '| `tokens.css` | Authoritative `--vyra-*` and `--vp-*` design tokens |',
    '| `SPECIFICATION.md` | Complete architecture, data model, and component specification |',
    '| `IMPLEMENTATION_TASKS.md` | Ordered checklist of build tasks |',
    '| `references/TASTE_BRIEF.md` | Originality mandate, element borrowing, and local screenshots |',
    '| `prompts/01-setup.md` | Stage 1 setup & token calibration prompt |',
    '| `prompts/02-taste.md` | Stage 2 visual direction & component prompt |',
    '| `prompts/03-build.md` | Stage 3 feature build, compliance & hardening prompt |',
    '',
    '## Execution Sequence (PHASE 01–04)',
    ...roadmap.map((s) => `- **${s.code} — ${s.title}:** ${s.items.join(' · ')}`),
    ...(rejected.length > 0
      ? [
          '',
          '## Out of Scope (Do Not Implement)',
          ...rejected.map((m) => `- **${m.name}** — explicitly rejected during Blueprint planning.`),
        ]
      : []),
    '',
    '## Verification & Guardrails',
    '- Consume CSS tokens from `tokens.css` instead of scattering hardcoded hex colors.',
    '- Implement loading, empty, and error recovery states for interactive workflows.',
    '- Run typecheck, unit tests, and production build before concluding work.',
    '- Run `npx vyra validate --config ./vyra.json --production` before public release.',
    '',
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export function buildCursorRules(config) {
  const meta = config.metadata ?? {};
  const id = config.designIdentity ?? {};
  const arch = config.architectureConfig ?? {};
  const exp = config.experienceConfig ?? {};

  return [
    `# .cursorrules — ${config.name ?? 'VYRA Project'}`,
    '# Generated by VYRA CLI (Design. Define. Develop.)',
    '',
    '## Visual & Token Discipline',
    `- Follow "${id.personalityName ?? 'VYRA Electric Violet'}" (${id.colorMode ?? 'light'} mode).`,
    '- Reference --vyra-* / --vp-* tokens from tokens.css rather than scattering hex values.',
    '- Keep spacing anchored to a 4px grid and preserve clear visual hierarchy.',
    '- Use tabular-nums for numeric KPIs, ledgers, and timers.',
    '',
    '## Engineering & Security',
    `- Stack: ${meta.targetStack ?? 'React, TypeScript, Tailwind CSS'}.`,
    `- Structure: ${arch.frontendArchitecture ?? 'feature-based'} | Backend: ${arch.backendPattern ?? 'modular-monolith'} | DB: ${arch.databaseEngine ?? 'postgresql'}.`,
    `- Auth: ${arch.authStrategy ?? 'session-cookie'} | AuthZ: ${arch.authorizationModel ?? 'rbac'}.`,
    '- Validate external inputs strictly and keep domain logic separate from UI components.',
    '',
    '## Accessibility & HCI',
    `- Maintain WCAG 2.2 ${exp.wcagTarget ?? 'AA'} contrast.`,
    '- Provide keyboard access, ARIA names, Escape dismissal on overlays, and clear error recovery.',
    `- Respect prefers-reduced-motion (${exp.reducedMotionPolicy ?? 'respect-system'}).`,
    '',
    '## Forbidden Patterns',
    '- Do NOT leave placeholder buttons with empty handlers.',
    '- Do NOT rely on color alone for status, sign, or error communication.',
    '- Do NOT commit secrets or expose server credentials to client code.',
    '',
  ].join('\n');
}

export function buildImplementationTasksMd(config) {
  const arch = config.architectureConfig ?? {};
  const exp = config.experienceConfig ?? {};
  const compGroups = listEnabledComponents(config);
  const compCount = compGroups.reduce((s, g) => s + g.items.length, 0);
  const entities = Array.isArray(arch.schemaEntities) ? arch.schemaEntities : [];
  const endpoints = Array.isArray(arch.apiEndpoints) ? arch.apiEndpoints : [];
  const roadmap = buildCliPhasedRoadmap(config);
  const bpAccepted = Array.isArray(config.blueprint?.modules)
    ? config.blueprint.modules.filter((m) => m && m.accepted !== false)
    : [];
  const bpTaskLines = (phaseNum) =>
    bpAccepted
      .filter((m) => m.phase === phaseNum)
      .map(
        (m, idx) =>
          `- [ ] **BP-${phaseNum}${idx + 1} · ${m.name}** _(${String(m.priority ?? 'recommended').toUpperCase()})_\n  - ${m.rationale ?? ''}`,
      );

  return [
    `# Implementation Tasks — ${config.name ?? 'VYRA Project'}`,
    '',
    'Phased build plan generated locally by **VYRA CLI**.',
    '',
    '## Execution Sequence (PHASE 01–04)',
    ...roadmap.map((s) => `- **${s.code} — ${s.title}:** ${s.items.join(' · ')}`),
    '',
    '## Phase 1 · Foundations & Design Tokens',
    '- [ ] **T-01 · Import `tokens.css` & configure fonts** _(Design)_',
    '  - Apply `--vyra-*` CSS variables and verify bundled fonts load locally.',
    `- [ ] **T-02 · Build navigation shell (${config.selectedNavigation?.variantId ?? 'navigation'})** _(Frontend)_`,
    '  - Ensure responsive desktop, tablet, and mobile layouts with clear active states.',
    ...bpTaskLines(1),
    '',
    '## Phase 2 · Core Components & Views',
    `- [ ] **T-03 · Implement selected UI & section variants (${compCount} total)** _(Frontend)_`,
    ...compGroups.map((g) => `  - ${g.category}: ${g.items.map((i) => `\`${i.variantId}\``).join(', ')}`),
    ...bpTaskLines(2),
    '',
    '## Phase 3 · Data, APIs & Security',
    `- [ ] **T-04 · Configure \`${arch.databaseEngine ?? 'postgresql'}\` persistence (${entities.length} entities)** _(Backend)_`,
    `- [ ] **T-05 · Implement \`${arch.apiStyle ?? 'rest'}\` API contracts (${endpoints.length} endpoints)** _(Backend)_`,
    `- [ ] **T-06 · Enforce \`${arch.authStrategy ?? 'session-cookie'}\` auth & \`${arch.authorizationModel ?? 'rbac'}\` guards** _(Backend)_`,
    ...bpTaskLines(3),
    '',
    '## Phase 4 · Experience & Quality Verification',
    `- [ ] **T-07 · Verify WCAG 2.2 ${exp.wcagTarget ?? 'AA'} contrast, keyboard focus & reduced motion** _(QA)_`,
    '- [ ] **T-08 · Run typecheck, automated test suite, and production build** _(QA)_',
    ...bpTaskLines(4),
    '',
  ].join('\n');
}

export function loadVyraConfig(configPath) {
  const resolved = path.resolve(process.cwd(), configPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Configuration file not found: ${resolved}`);
  }
  const raw = fs.readFileSync(resolved, 'utf8');
  try {
    return { path: resolved, config: JSON.parse(raw) };
  } catch (err) {
    throw new Error(`Invalid JSON in ${resolved}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

export function buildTasteBriefMd(config, assetMap = new Map()) {
  const taste = config.tasteBrief ?? {};
  const rule =
    taste.originalityRule ||
    'Take inspiration, do not copy — translate structural rhythm and restraint into original components.';
  const mood = Array.isArray(taste.moodKeywords) ? taste.moodKeywords : ['Structured', 'Calm'];
  const anti = Array.isArray(taste.antiPatterns) ? taste.antiPatterns : [];
  const refs = Array.isArray(taste.references) ? taste.references : [];
  const vis = buildCliVisualSynthesis(config);

  const lines = [
    `# Design Taste & Originality Brief — ${config.name ?? 'VYRA Project'}`,
    '',
    `> **Originality Mandate:** ${rule}`,
    '',
    `- **Mood Keywords:** ${mood.map((m) => `\`${m}\``).join(', ')}`,
    anti.length > 0 ? `- **Anti-Patterns:** ${anti.join('; ')}` : null,
    vis.summarySentence ? `- **Visual Direction Synthesis:** ${vis.summarySentence}` : null,
    vis.combinedPalette.length > 0
      ? `- **Extracted Reference Swatches:** ${vis.combinedPalette.map((h) => `\`${h}\``).join(' ')}`
      : null,
  ];

  if (refs.length > 0) {
    lines.push(
      '',
      '## Visual References',
      '| Reference | Source Note | Elements Borrowed | Swatches | Screenshot | Borrow | Avoid |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      ...refs.map((r, idx) => {
        const elems =
          Array.isArray(r.borrowedElements) && r.borrowedElements.length > 0
            ? r.borrowedElements.map((t) => REFERENCE_ELEMENT_LABELS[t] ?? t).join(', ')
            : '—';
        const swatches =
          Array.isArray(r.extractedColors) && r.extractedColors.length > 0
            ? r.extractedColors.map((h) => `\`${h}\``).join(' ')
            : '—';
        const relImg = assetMap.get(r.id || idx);
        const shot = relImg ? `\`${relImg}\`` : '—';
        return `| ${r.title} | ${r.sourceHint || '—'} | ${elems} | ${swatches} | ${shot} | ${r.borrowNotes || '—'} | ${r.avoidNotes || '—'} |`;
      }),
    );
  }
  lines.push('');
  return lines.filter((l) => l !== null).join('\n');
}

export function buildPlaybookStageMd(config, stageNumber) {
  const name = config.name ?? 'VYRA Project';
  const meta = config.metadata ?? {};
  const id = config.designIdentity ?? {};
  const arch = config.architectureConfig ?? {};
  const compGroups = listEnabledComponents(config);

  if (stageNumber === 1) {
    return [
      `# Prompt 1 — Workspace & Tooling Setup (${name})`,
      '',
      `Stack: ${meta.targetStack ?? 'React, TypeScript, Tailwind CSS'}`,
      `Frontend: \`${arch.frontendArchitecture ?? 'feature-based'}\` · Backend: \`${arch.backendPattern ?? 'modular-monolith'}\` · DB: \`${arch.databaseEngine ?? 'postgresql'}\``,
      '',
      '## Folder Structure',
      '```text',
      'prompts/      # 01-setup.md, 02-taste.md, 03-build.md',
      'references/   # TASTE_BRIEF.md and visual inspiration notes',
      'tokens.css    # Root CSS custom properties (--vyra-* / --vp-*)',
      'src/          # Application source (pure engines decoupled from UI)',
      '```',
      '',
      '## Tokens',
      '```css',
      buildTokensCss(config).trim(),
      '```',
      '',
    ].join('\n');
  }

  if (stageNumber === 2) {
    return [
      `# Prompt 2 — Taste & Design Calibration (${name})`,
      '',
      `Personality: **${id.personalityName ?? 'VYRA Electric Violet'}** (${id.colorMode ?? 'light'} mode)`,
      '',
      buildTasteBriefMd(config).trim(),
      '',
      '## Selected Navigation & Components',
      config.selectedNavigation
        ? `- **Navigation:** \`${config.selectedNavigation.variantId}\``
        : '- **Navigation:** Not configured yet',
      ...compGroups.map(
        (g) => `- **${g.category}:** ${g.items.map((i) => `\`${i.variantId}\``).join(', ')}`,
      ),
      '',
    ].join('\n');
  }

  return [
    `# Prompt 3 — Feature Build, Compliance & Hardening (${name})`,
    '',
    buildSpecificationMd(config).trim(),
    '',
    '## Final Gate',
    '- Enforce GDPR/CCPA hard-delete cascade (never soft-delete profile hiding).',
    '- Run `npx vyra validate --config ./vyra.json --production` before shipping.',
    '',
  ].join('\n');
}

export function exportArtifact(config, format) {
  switch (format) {
    case 'spec':
      return { filename: 'SPECIFICATION.md', content: buildSpecificationMd(config) };
    case 'claude-md':
      return { filename: 'CLAUDE.md', content: buildClaudeMd(config) };
    case 'agents-md':
      return { filename: 'AGENTS.md', content: buildAgentsMd(config) };
    case 'cursorrules':
      return { filename: '.cursorrules', content: buildCursorRules(config) };
    case 'tasks':
      return { filename: 'IMPLEMENTATION_TASKS.md', content: buildImplementationTasksMd(config) };
    case 'tokens':
      return { filename: 'tokens.css', content: buildTokensCss(config) };
    case 'taste':
      return { filename: 'TASTE_BRIEF.md', content: buildTasteBriefMd(config) };
    case 'playbook-1':
      return { filename: '01-setup.md', content: buildPlaybookStageMd(config, 1) };
    case 'playbook-2':
      return { filename: '02-taste.md', content: buildPlaybookStageMd(config, 2) };
    case 'playbook-3':
      return { filename: '03-build.md', content: buildPlaybookStageMd(config, 3) };
    default:
      throw new Error(
        `Unknown export format "${format}". Supported: spec, claude-md, agents-md, cursorrules, tasks, tokens, taste, playbook-1, playbook-2, playbook-3.`,
      );
  }
}

export function runInitWorkspace({ configPath, targetDir, projectName, force = false } = {}) {
  const config = configPath
    ? loadVyraConfig(configPath).config
    : createStarterConfig(projectName || 'My VYRA Project');

  const resolvedName = projectName || config.name || 'My VYRA Project';
  const finalConfig = { ...config, name: resolvedName };
  const dir = path.resolve(process.cwd(), targetDir || slugifyName(resolvedName));

  fs.mkdirSync(dir, { recursive: true });

  const written = [];
  const skipped = [];

  // Decode and write local reference screenshots to references/assets/
  const assetMap = new Map();
  const refs = Array.isArray(finalConfig.tasteBrief?.references)
    ? finalConfig.tasteBrief.references
    : [];
  for (let i = 0; i < refs.length; i += 1) {
    const ref = refs[i];
    const decoded = decodeDataUrlImage(ref?.imageDataUrl);
    if (!decoded) continue;
    const filename = `${slugifyName(ref.title || `reference-${i + 1}`)}-${i + 1}.${decoded.ext}`;
    const relPath = `references/assets/${filename}`;
    assetMap.set(ref.id || i, `./assets/${filename}`);
    const dest = path.join(dir, relPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (fs.existsSync(dest) && !force) {
      skipped.push(relPath);
    } else {
      fs.writeFileSync(dest, decoded.buffer);
      written.push(relPath);
    }
  }

  const files = [
    { filename: 'vyra.json', content: `${JSON.stringify(finalConfig, null, 2)}\n` },
    { filename: 'tokens.css', content: buildTokensCss(finalConfig) },
    { filename: 'SPECIFICATION.md', content: buildSpecificationMd(finalConfig) },
    { filename: 'CLAUDE.md', content: buildClaudeMd(finalConfig) },
    { filename: 'AGENTS.md', content: buildAgentsMd(finalConfig) },
    { filename: '.cursorrules', content: buildCursorRules(finalConfig) },
    { filename: 'IMPLEMENTATION_TASKS.md', content: buildImplementationTasksMd(finalConfig) },
    { filename: 'references/TASTE_BRIEF.md', content: buildTasteBriefMd(finalConfig, assetMap) },
    { filename: 'prompts/01-setup.md', content: buildPlaybookStageMd(finalConfig, 1) },
    { filename: 'prompts/02-taste.md', content: buildPlaybookStageMd(finalConfig, 2) },
    { filename: 'prompts/03-build.md', content: buildPlaybookStageMd(finalConfig, 3) },
  ];

  for (const file of files) {
    const dest = path.join(dir, file.filename);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (fs.existsSync(dest) && !force) {
      skipped.push(file.filename);
      continue;
    }
    fs.writeFileSync(dest, file.content, 'utf8');
    written.push(file.filename);
  }

  return {
    dir,
    slug: path.basename(dir),
    projectName: resolvedName,
    written,
    skipped,
    validation: validateVyraConfig(finalConfig),
  };
}
