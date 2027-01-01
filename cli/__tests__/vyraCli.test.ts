import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import {
  buildAgentsMd,
  buildClaudeMd,
  buildCursorRules,
  buildImplementationTasksMd,
  buildTokensCss,
  createStarterConfig,
  PRODUCTION_CHECK_KEYS,
  runInitWorkspace,
  validateVyraConfig,
  VYRA_VERSION,
} from '../core.mjs';

const CLI_ENTRY = path.resolve(process.cwd(), 'cli/vyra.mjs');

describe('VYRA CLI Core & Commands', () => {
  it('creates a valid light-first VYRA Electric Violet starter config', () => {
    const cfg = createStarterConfig('Atlas Spec');
    expect(cfg.name).toBe('Atlas Spec');
    expect(cfg.designIdentity.palette.accent).toBe('#6557E8');
    expect(cfg.designIdentity.palette.textPrimary).toBe('#171923');

    const report = validateVyraConfig(cfg);
    expect(report.errors).toHaveLength(0);
    expect(report.contrast.primaryRatio).toBeGreaterThanOrEqual(4.5);
  });

  it('flags low contrast and regulated domain security gaps', () => {
    const cfg = createStarterConfig('Ledger Core');
    cfg.designIdentity.palette.textPrimary = '#E6E8EF';
    cfg.designIdentity.palette.background = '#FFFFFF';
    cfg.architectureConfig.domainId = 'fintech';
    cfg.architectureConfig.authStrategy = 'none';
    cfg.architectureConfig.securityControls.auditLogging = false;

    const report = validateVyraConfig(cfg);
    expect(report.errors.some((e) => e.code === 'CONTRAST_PRIMARY')).toBe(true);
    expect(report.errors.some((e) => e.code === 'SECURITY_NO_AUTH')).toBe(true);
    expect(report.warnings.some((w) => w.code === 'SECURITY_NO_AUDIT')).toBe(true);
  });

  it('generates tokens.css, CLAUDE.md, .cursorrules, and IMPLEMENTATION_TASKS.md', () => {
    const cfg = createStarterConfig('Nova Workspace');
    const tokens = buildTokensCss(cfg);
    const claude = buildClaudeMd(cfg);
    const cursor = buildCursorRules(cfg);
    const tasks = buildImplementationTasksMd(cfg);

    expect(tokens).toContain('--vyra-primary: #6557E8;');
    expect(tokens).toContain('--vp-accent: var(--vyra-primary);');
    expect(claude).toContain('# CLAUDE.md — Nova Workspace');
    expect(cursor).toContain('# .cursorrules — Nova Workspace');
    expect(tasks).toContain('# Implementation Tasks — Nova Workspace');
    expect(tasks).toContain('T-01');
  });

  it('executes --help, --version, init, validate, export, and preview end-to-end in a temp dir', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vyra-cli-test-'));
    try {
      const helpOut = execFileSync(process.execPath, [CLI_ENTRY, '--help'], {
        encoding: 'utf8',
      });
      expect(helpOut).toContain('VYRA CLI');
      expect(helpOut).toContain('Design. Define. Develop.');

      const verOut = execFileSync(process.execPath, [CLI_ENTRY, '--version'], {
        encoding: 'utf8',
      });
      expect(verOut.trim()).toBe(`vyra v${VYRA_VERSION}`);

      const wsDir = path.join(tmpDir, 'demo-app');
      const initOut = execFileSync(
        process.execPath,
        [CLI_ENTRY, 'init', '--name', 'Demo App', '--dir', wsDir],
        { encoding: 'utf8' },
      );
      expect(initOut).toContain('Project structure prepared');

      const configFile = path.join(wsDir, 'vyra.json');
      expect(fs.existsSync(configFile)).toBe(true);
      expect(fs.existsSync(path.join(wsDir, 'tokens.css'))).toBe(true);
      expect(fs.existsSync(path.join(wsDir, 'SPECIFICATION.md'))).toBe(true);
      expect(fs.existsSync(path.join(wsDir, 'CLAUDE.md'))).toBe(true);
      expect(fs.existsSync(path.join(wsDir, '.cursorrules'))).toBe(true);
      expect(fs.existsSync(path.join(wsDir, 'IMPLEMENTATION_TASKS.md'))).toBe(true);
      expect(fs.existsSync(path.join(wsDir, 'references', 'TASTE_BRIEF.md'))).toBe(true);
      expect(fs.existsSync(path.join(wsDir, 'prompts', '01-setup.md'))).toBe(true);
      expect(fs.existsSync(path.join(wsDir, 'prompts', '02-taste.md'))).toBe(true);
      expect(fs.existsSync(path.join(wsDir, 'prompts', '03-build.md'))).toBe(true);

      const tasteOut = execFileSync(
        process.execPath,
        [CLI_ENTRY, 'export', '--config', configFile, '--format', 'taste'],
        { encoding: 'utf8' },
      );
      expect(tasteOut).toContain('Take inspiration, do not copy');

      const pb2Out = execFileSync(
        process.execPath,
        [CLI_ENTRY, 'export', '--config', configFile, '--format', 'playbook-2'],
        { encoding: 'utf8' },
      );
      expect(pb2Out).toContain('Prompt 2 — Taste & Design Calibration');

      const validateOut = execFileSync(
        process.execPath,
        [CLI_ENTRY, 'validate', '--config', configFile],
        { encoding: 'utf8' },
      );
      expect(validateOut).toContain('Configuration is clean and ready for development.');

      const exportOut = execFileSync(
        process.execPath,
        [CLI_ENTRY, 'export', '--config', configFile, '--format', 'claude-md'],
        { encoding: 'utf8' },
      );
      expect(exportOut).toContain('# CLAUDE.md — Demo App');

      const previewOut = execFileSync(
        process.execPath,
        [CLI_ENTRY, 'preview', '--config', configFile],
        { encoding: 'utf8' },
      );
      expect(previewOut).toContain('Demo App');
      expect(previewOut).toContain('Ready');

      // --production fails on starter config (6 checks intentionally unchecked)
      expect(() =>
        execFileSync(
          process.execPath,
          [CLI_ENTRY, 'validate', '--config', configFile, '--production'],
          { encoding: 'utf8' },
        ),
      ).toThrow();

      // Enable all 18 checks and verify --production exits 0 cleanly
      const loaded = JSON.parse(fs.readFileSync(configFile, 'utf8'));
      for (const item of PRODUCTION_CHECK_KEYS) {
        loaded.complianceConfig.productionHardening[item.id] = true;
      }
      fs.writeFileSync(configFile, JSON.stringify(loaded, null, 2), 'utf8');

      const prodOkOut = execFileSync(
        process.execPath,
        [CLI_ENTRY, 'validate', '--config', configFile, '--production'],
        { encoding: 'utf8' },
      );
      expect(prodOkOut).toContain('Hardening 18/18');
      expect(prodOkOut).toContain('Configuration is clean');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('flags Wave C architectural conflicts in validateVyraConfig', () => {
    const cfg = createStarterConfig('Conflict Audit') as Record<string, unknown> & ReturnType<typeof createStarterConfig>;
    cfg.blueprint = {
      offlineFirst: true,
      realtimeNeeded: true,
      multiTenant: true,
      modules: [],
    };
    cfg.architectureConfig.databaseEngine = 'indexeddb-local';
    cfg.architectureConfig.authStrategy = 'jwt-oauth';
    cfg.architectureConfig.backendPattern = 'none-static';
    cfg.architectureConfig.authorizationModel = 'owner-scoped';

    const report = validateVyraConfig(cfg);
    expect(report.warnings.some((w) => w.code === 'CONFLICT_OFFLINE_CLOUD_AUTH')).toBe(true);
    expect(report.warnings.some((w) => w.code === 'CONFLICT_REALTIME_STATIC')).toBe(true);
    expect(report.warnings.some((w) => w.code === 'CONFLICT_MULTITENANT_NO_RBAC')).toBe(true);
    expect(report.summary.readinessScore).toBeGreaterThanOrEqual(0);
    expect(report.summary.readinessScore).toBeLessThanOrEqual(100);
  });

  it('syncs Blueprint phases, out-of-scope rules, AGENTS.md, and decoded screenshots on init', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vyra-cli-rich-'));
    try {
      const cfg = createStarterConfig('University Hub') as Record<string, unknown> & ReturnType<typeof createStarterConfig>;
      cfg.blueprint = {
        ideaStatement: 'Build a university management portal',
        applicationType: 'University Management System',
        offlineFirst: false,
        realtimeNeeded: true,
        multiTenant: true,
        modules: [
          {
            id: 'm1',
            name: 'Student Directory',
            priority: 'required',
            phase: 3,
            rationale: 'Track enrolled students and advisors.',
            accepted: true,
          },
          {
            id: 'm2',
            name: 'Dormitory Billing',
            priority: 'optional',
            phase: 3,
            rationale: 'Optional housing invoices.',
            accepted: false,
          },
        ],
      };

      // Valid 1x1 transparent PNG data URL
      const tinyPngDataUrl =
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
      cfg.tasteBrief = {
        ...cfg.tasteBrief,
        references: [
          {
            id: 'ref_a',
            title: 'Site A',
            sourceHint: 'sitea.example',
            borrowNotes: 'Clean navigation restraint',
            avoidNotes: 'Brand copy',
            borrowedElements: ['navigation'],
            extractedColors: ['#6557E8'],
            imageDataUrl: tinyPngDataUrl,
          },
        ],
      };

      const cfgPath = path.join(tmpDir, 'vyra-source.json');
      fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2), 'utf8');

      const outDir = path.join(tmpDir, 'uni-workspace');
      const res = runInitWorkspace({ configPath: cfgPath, targetDir: outDir, force: true });
      expect(res.written).toContain('AGENTS.md');
      expect(res.written).toContain('references/assets/site-a-1.png');

      const agentsMd = buildAgentsMd(cfg);
      expect(agentsMd).toContain('PHASE 01 — FOUNDATION');
      expect(agentsMd).toContain('Dormitory Billing');

      const specMd = fs.readFileSync(path.join(outDir, 'SPECIFICATION.md'), 'utf8');
      expect(specMd).toContain('VYRA Blueprint Plan');
      expect(specMd).toContain('Student Directory');
      expect(specMd).toContain('Dormitory Billing');

      const claudeMd = fs.readFileSync(path.join(outDir, 'CLAUDE.md'), 'utf8');
      expect(claudeMd).toContain('Out of Scope / Rejected Modules');
      expect(claudeMd).toContain('Dormitory Billing');

      const tasksMd = fs.readFileSync(path.join(outDir, 'IMPLEMENTATION_TASKS.md'), 'utf8');
      expect(tasksMd).toContain('Student Directory');
      expect(tasksMd).toContain('Execution Sequence (PHASE 01–04)');

      const tasteMd = fs.readFileSync(path.join(outDir, 'references', 'TASTE_BRIEF.md'), 'utf8');
      expect(tasteMd).toContain('Navigation from Site A');
      expect(tasteMd).toContain('./assets/site-a-1.png');

      const imgBuf = fs.readFileSync(path.join(outDir, 'references', 'assets', 'site-a-1.png'));
      expect(imgBuf[0]).toBe(0x89);
      expect(imgBuf[1]).toBe(0x50);
      expect(imgBuf[2]).toBe(0x4e);
      expect(imgBuf[3]).toBe(0x47);

      const agentsExport = execFileSync(
        process.execPath,
        [CLI_ENTRY, 'export', '--config', cfgPath, '--format', 'agents-md'],
        { encoding: 'utf8' },
      );
      expect(agentsExport).toContain('# AGENTS.md — University Hub');

      const previewOut = execFileSync(
        process.execPath,
        [CLI_ENTRY, 'preview', '--config', cfgPath],
        { encoding: 'utf8' },
      );
      expect(previewOut).toContain('Readiness');
      expect(previewOut).toContain('1/2 modules accepted');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
