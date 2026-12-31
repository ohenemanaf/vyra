import type {
  ComponentCategory,
  ProjectRecord,
  StudioSection,
  ValidationIssue,
} from '@/types/schema';
import {
  countEnabledProductionChecks,
  normalizeProjectRecord,
  PRODUCTION_HARDENING_CHECKS,
  resolveComplianceConfig,
} from '@/modules/architecture-engine';
import { resolveDesignContext } from '@/modules/context-resolver';
import { resolveDependencies } from '@/modules/dependency-manager';
import { evaluateHciPrinciples } from '@/modules/hci-evaluator';
import { validateProjectConfiguration } from './index';

export type QualityDimensionId =
  | 'design-system'
  | 'navigation'
  | 'database-api'
  | 'error-handling'
  | 'compliance'
  | 'ai-handoff';

export interface QualityDimensionResult {
  id: QualityDimensionId;
  label: string;
  status: 'ready' | 'attention' | 'missing';
  score: number;
  summary: string;
  fixLabel: string;
  targetSection: StudioSection;
  targetCategory?: ComponentCategory;
  quickFixVariantId?: string;
}

export interface ProjectQualityReport {
  readinessScore: number;
  grade: 'Production Ready' | 'Nearly Ready' | 'Needs Clarification' | 'Early Draft';
  dimensions: QualityDimensionResult[];
  conflicts: ValidationIssue[];
  topGaps: ValidationIssue[];
}

function statusFromScore(score: number): 'ready' | 'attention' | 'missing' {
  if (score >= 82) return 'ready';
  if (score >= 55) return 'attention';
  return 'missing';
}

/**
 * Pure local Project Quality Inspector across 6 engineering & design dimensions.
 * Zero circular imports with prompt-compiler.
 */
export function inspectProjectQuality(rawProject: ProjectRecord): ProjectQualityReport {
  const project = normalizeProjectRecord(rawProject);
  const context = resolveDesignContext(project);
  const dependencies = resolveDependencies(context);
  const hciReport = evaluateHciPrinciples(context);
  const issues = validateProjectConfiguration(context, dependencies, hciReport);

  const arch = project.architectureConfig;
  const compliance = resolveComplianceConfig(project);
  const hardeningEnabled = countEnabledProductionChecks(compliance);
  const hardeningTotal = PRODUCTION_HARDENING_CHECKS.length;

  // 1. Design System
  const designContradictions = issues.filter(
    (i) => i.category === 'contradiction' && i.id !== 'contra-radius-pill-nav' && i.id !== 'contra-sidebar-narrow',
  );
  let designScore = 100;
  if (!project.designIdentity.personalityId) designScore -= 25;
  if (context.contrast.primaryTextRatio < 4.5) designScore -= 35;
  if (context.contrast.accentButtonRatio < 4.5) designScore -= 20;
  designScore -= Math.min(20, designContradictions.length * 10);
  designScore = Math.max(0, designScore);

  const designSummary =
    designScore >= 82
      ? 'Defined and consistent tokens with accessible contrast.'
      : context.contrast.primaryTextRatio < 4.5
        ? `Primary text contrast is ${context.contrast.primaryTextRatio}:1 (target >= 4.5:1).`
        : designContradictions.length > 0
          ? `${designContradictions.length} visual token contradiction(s) detected.`
          : 'Accent button contrast or visual defaults need tuning.';

  // 2. Navigation
  const navContradictions = issues.filter(
    (i) => i.id === 'contra-radius-pill-nav' || i.id === 'contra-sidebar-narrow',
  );
  let navScore = 100;
  if (!project.selectedNavigation) navScore = 20;
  else navScore -= Math.min(35, navContradictions.length * 20);
  navScore = Math.max(0, navScore);

  const navSummary = !project.selectedNavigation
    ? 'No primary navigation variant selected yet.'
    : navContradictions.length > 0
      ? navContradictions[0].title
      : 'Defined for desktop and mobile breakpoints.';

  // 3. Database & API Architecture
  const archConflicts = issues.filter((i) => i.id.startsWith('conflict-') && i.category === 'architecture');
  let dbScore = 100;
  const needsDb = arch.databaseEngine !== 'none';
  const needsApi = arch.backendPattern !== 'none-static';
  if (needsDb && arch.schemaEntities.length === 0) dbScore -= 30;
  if (needsApi && arch.apiEndpoints.length === 0) dbScore -= 25;
  dbScore -= Math.min(40, archConflicts.length * 20);
  dbScore = Math.max(0, dbScore);

  const dbSummary =
    archConflicts.length > 0
      ? archConflicts[0].title
      : needsDb && arch.schemaEntities.length === 0
        ? 'Database entities and relationships need clarification.'
        : needsApi && arch.apiEndpoints.length === 0
          ? 'API endpoints are not yet modeled.'
          : arch.schemaEntities.length > 0
            ? `${arch.schemaEntities.length} entities and ${arch.apiEndpoints.length} endpoints modeled.`
            : 'Static architecture configured cleanly without backend coupling.';

  // 4. Error Handling & States
  const states = project.selectedComponents.states ?? [];
  const hasErrorRecovery = states.some((s) => s.variantId === 'state-error-recovery');
  const hasEmptyCanvas = states.some((s) => s.variantId === 'state-empty-canvas');
  let errScore = 35;
  if (project.experienceConfig.enforceFullStateModel) errScore += 25;
  if (states.length > 0) errScore += 20;
  if (hasErrorRecovery) errScore += 12;
  if (hasEmptyCanvas) errScore += 8;
  errScore = Math.min(100, errScore);

  const errSummary =
    errScore >= 82
      ? 'Full state model and recovery views are defined.'
      : states.length === 0
        ? 'Error, empty, and loading states are not fully specified.'
        : 'Add Error Recovery or Empty Canvas states for resilient UX.';

  // 5. Security & Compliance
  const complianceErrors = issues.filter(
    (i) => i.category === 'compliance' && i.severity === 'error',
  );
  let compScore = 20;
  if (compliance.adaStrictCompliance) compScore += 15;
  if (compliance.gdprCcpaHardDelete) compScore += 20;
  compScore += Math.round((hardeningEnabled / Math.max(1, hardeningTotal)) * 45);
  compScore -= Math.min(30, complianceErrors.length * 15);
  compScore = Math.max(0, Math.min(100, compScore));

  const compSummary =
    complianceErrors.length > 0
      ? complianceErrors[0].title
      : `${hardeningEnabled}/${hardeningTotal} hardening checks active${compliance.gdprCcpaHardDelete ? ', GDPR hard-delete on.' : '.'}`;

  // 6. AI Instructions & Blueprint
  const errorCount = issues.filter((i) => i.severity === 'error').length;
  let aiScore = 40;
  if (project.description.trim() || project.blueprint) aiScore += 20;
  if (project.metadata.targetStack.trim()) aiScore += 15;
  if (errorCount === 0) aiScore += 25;
  else aiScore = Math.max(20, aiScore - errorCount * 10);
  aiScore = Math.max(0, Math.min(100, aiScore));

  const aiSummary =
    errorCount > 0
      ? `${errorCount} blocking issue(s) should be resolved before handoff.`
      : project.blueprint
        ? 'Blueprint, phased scope, and AI instructions validated.'
        : 'Generated and validated — add a Blueprint for phased tasks.';

  const dimensions: QualityDimensionResult[] = [
    {
      id: 'design-system',
      label: 'Design System',
      status: statusFromScore(designScore),
      score: designScore,
      summary: designSummary,
      fixLabel: designScore >= 82 ? 'Review' : 'Tune tokens',
      targetSection: 'identity',
    },
    {
      id: 'navigation',
      label: 'Navigation',
      status: statusFromScore(navScore),
      score: navScore,
      summary: navSummary,
      fixLabel: navScore >= 82 ? 'Review' : 'Fix navigation',
      targetSection: 'navigation',
      quickFixVariantId: !project.selectedNavigation ? 'nav-minimal-top' : undefined,
    },
    {
      id: 'database-api',
      label: 'Database & APIs',
      status: statusFromScore(dbScore),
      score: dbScore,
      summary: dbSummary,
      fixLabel: dbScore >= 82 ? 'Inspect' : 'Clarify schema',
      targetSection: 'architecture',
    },
    {
      id: 'error-handling',
      label: 'Error Handling',
      status: statusFromScore(errScore),
      score: errScore,
      summary: errSummary,
      fixLabel: errScore >= 82 ? 'Review' : 'Add recovery UI',
      targetSection: 'components',
      targetCategory: 'states',
      quickFixVariantId: !hasErrorRecovery ? 'state-error-recovery' : undefined,
    },
    {
      id: 'compliance',
      label: 'Security & Legal',
      status: statusFromScore(compScore),
      score: compScore,
      summary: compSummary,
      fixLabel: compScore >= 82 ? 'Review' : 'Harden checks',
      targetSection: 'architecture',
    },
    {
      id: 'ai-handoff',
      label: 'AI Instructions',
      status: statusFromScore(aiScore),
      score: aiScore,
      summary: aiSummary,
      fixLabel: project.blueprint ? 'Open Blueprint' : 'Create Blueprint',
      targetSection: 'blueprint',
    },
  ];

  const readinessScore = Math.round(
    dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length,
  );
  const grade: ProjectQualityReport['grade'] =
    readinessScore >= 88
      ? 'Production Ready'
      : readinessScore >= 72
        ? 'Nearly Ready'
        : readinessScore >= 52
          ? 'Needs Clarification'
          : 'Early Draft';

  const conflicts = issues.filter(
    (i) =>
      i.category === 'contradiction' ||
      (i.id.startsWith('conflict-') && i.id !== 'conflict-error-handling-missing'),
  );
  const topGaps = issues
    .filter((i) => i.severity === 'error' || i.severity === 'warning' || i.id === 'conflict-error-handling-missing')
    .slice(0, 6);

  return {
    readinessScore,
    grade,
    dimensions,
    conflicts,
    topGaps,
  };
}
