export type StudioSection =
  | 'blueprint'
  | 'overview'
  | 'compose'
  | 'references'
  | 'explore'
  | 'identity'
  | 'navigation'
  | 'components'
  | 'preview'
  | 'experience'
  | 'architecture'
  | 'prompt'
  | 'initialize';

export type BlueprintModulePriority = 'required' | 'recommended' | 'optional';

export type BlueprintModuleCategory = 'core' | 'auth' | 'data' | 'workflow' | 'ops' | 'ux';

export interface BlueprintModuleDecision {
  id: string;
  name: string;
  category: BlueprintModuleCategory;
  priority: BlueprintModulePriority;
  rationale: string;
  accepted: boolean;
  linkedVariantIds?: string[];
  linkedEntities?: string[];
  phase: 1 | 2 | 3 | 4;
}

export interface BlueprintPlan {
  ideaStatement: string;
  inferredDomainId: ApplicationDomainId;
  applicationType: string;
  confidenceScore: number;
  targetAudience: string;
  userRoles: string[];
  coreWorkflows: string[];
  modules: BlueprintModuleDecision[];
  recommendedPersonalityId: string;
  recommendedNavigationId: string;
  offlineFirst: boolean;
  realtimeNeeded: boolean;
  multiTenant: boolean;
  generatedAt: number;
  appliedAt?: number;
}

export type ApplicationDomainId =
  | 'saas'
  | 'fintech'
  | 'banking'
  | 'ecommerce'
  | 'education'
  | 'healthcare'
  | 'crm'
  | 'erp'
  | 'project-mgmt'
  | 'social'
  | 'real-estate'
  | 'travel'
  | 'logistics'
  | 'church'
  | 'devtools'
  | 'ai-app'
  | 'editorial';

export type PromptOutputFormat =
  | 'master'
  | 'frontend'
  | 'backend'
  | 'database'
  | 'ui-component'
  | 'design-system'
  | 'architecture'
  | 'api'
  | 'testing'
  | 'debugging'
  | 'refactoring'
  | 'deployment'
  | 'documentation'
  | 'feature'
  | 'code-review'
  | 'production-hardening';

export type ProductionCheckId =
  | 'unused-packages'
  | 'disable-debug'
  | 'scan-git-secrets'
  | 'rate-limiting'
  | 'user-access-checks'
  | 'password-hashing'
  | 'hide-api-keys'
  | 'proper-auth'
  | 'update-dependencies'
  | 'sanitize-forms'
  | 'xss-protection'
  | 'check-env-vars'
  | 'block-exposed-files'
  | 'secure-admin-routes'
  | 'secure-api-endpoints'
  | 'strict-cors'
  | 'security-headers'
  | 'secure-db-access';

export interface SubprocessorRecord {
  id: string;
  name: string;
  purpose: string;
  dataCategories: string[];
  disclosedInPolicy: boolean;
}

export interface ComplianceConfig {
  adaStrictCompliance: boolean;
  requireScreenReaderAndKeyboard: boolean;
  gdprCcpaHardDelete: boolean;
  hardDeleteCascadesToAllEntities: boolean;
  anonymizeFinancialLedgers: boolean;
  dataExportEndpoint: boolean;
  privacyAttorneyReviewed: boolean;
  subprocessors: SubprocessorRecord[];
  productionHardening: Record<ProductionCheckId, boolean>;
}

export type ReferenceElementTag =
  | 'navigation'
  | 'hero'
  | 'dashboard-layout'
  | 'cards'
  | 'typography'
  | 'color-atmosphere'
  | 'motion'
  | 'forms';

export interface DesignReferenceItem {
  id: string;
  title: string;
  sourceHint: string;
  borrowNotes: string;
  avoidNotes: string;
  imageDataUrl?: string;
  extractedColors?: string[];
  borrowedElements?: ReferenceElementTag[];
  inspirationMode?: 'structural-rhythm' | 'visual-mood' | 'interaction-cue';
}

export interface TasteBriefConfig {
  moodKeywords: string[];
  originalityRule: string;
  references: DesignReferenceItem[];
  antiPatterns: string[];
}

export type SchemaFieldType =
  | 'uuid'
  | 'string'
  | 'text'
  | 'integer'
  | 'decimal'
  | 'boolean'
  | 'timestamp'
  | 'json';

export interface SchemaFieldSpec {
  id: string;
  name: string;
  type: SchemaFieldType;
  required: boolean;
  unique?: boolean;
  indexed?: boolean;
  relationTo?: string;
}

export interface SchemaEntitySpec {
  id: string;
  name: string;
  description: string;
  fields: SchemaFieldSpec[];
}

export type ApiHttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiEndpointSpec {
  id: string;
  method: ApiHttpMethod;
  path: string;
  summary: string;
  authScope: 'public' | 'authenticated' | 'role-restricted';
  requestSummary: string;
  responseSummary: string;
  idempotent?: boolean;
}

export type MotionPatternId =
  | 'fade'
  | 'slide'
  | 'scale'
  | 'spring'
  | 'stagger'
  | 'expand'
  | 'skeleton-morph'
  | 'shared-element';

export type SignatureAnimationId =
  | 'magnetic-button'
  | 'cursor-spotlight'
  | 'tilt-card'
  | 'scroll-reveal'
  | 'sticky-frosted-nav'
  | 'hover-feedback'
  | 'animated-dropdown'
  | 'custom-cursor'
  | 'smooth-scrolling'
  | 'back-to-top';

export interface MotionConfig {
  preset: 'snappy' | 'apple-fluid' | 'gentle-editorial' | 'instant';
  durationMs: number;
  easingCurve: string;
  enabledPatterns: MotionPatternId[];
  signatureAnimations?: SignatureAnimationId[];
}

export interface UserJourneyStep {
  id: string;
  stage: string;
  userAction: string;
  systemFeedback: string;
  recoveryPath: string;
}

export interface AppleMaterialTreatment {
  surfaceMaterial: 'opaque-crisp' | 'subtle-translucent' | 'layered-depth';
  backdropBlurPx: number;
  hairlineBorders: boolean;
  depthAwareModals: boolean;
}

export interface ExperienceConfig {
  wcagTarget: 'AA' | 'AAA';
  dohertyFeedbackMs: number;
  progressiveDisclosure: 'strict' | 'balanced' | 'open';
  destructiveConfirmation: 'always' | 'high-risk' | 'undo-only';
  reducedMotionPolicy: 'respect-system' | 'minimal-always';
  enforceFullStateModel: boolean;
  enabledHeuristics: string[];
  primaryUserJourney: string;
  motionConfig: MotionConfig;
  journeySteps: UserJourneyStep[];
  materialTreatment: AppleMaterialTreatment;
}

export interface ArchitectureConfig {
  domainId: ApplicationDomainId;
  trafficTier: 'low' | 'medium' | 'high';
  frontendArchitecture: 'feature-based' | 'atomic' | 'layered';
  renderingStrategy: 'csr' | 'ssr' | 'ssg' | 'hybrid';
  stateStrategy: 'zustand-query' | 'context-hooks' | 'redux-toolkit' | 'minimal-local';
  backendPattern:
    | 'none-static'
    | 'bff-routes'
    | 'modular-monolith'
    | 'microservices'
    | 'serverless';
  apiStyle: 'none' | 'rest' | 'graphql' | 'rpc';
  databaseEngine: 'none' | 'indexeddb-local' | 'sqlite' | 'postgresql' | 'document-nosql';
  cachingLayer: 'none' | 'browser-http' | 'redis-distributed';
  authStrategy: 'none' | 'session-cookie' | 'jwt-oauth' | 'passkeys-mfa';
  authorizationModel: 'none' | 'owner-scoped' | 'rbac' | 'abac';
  securityControls: {
    owaspBaseline: boolean;
    inputValidation: boolean;
    rateLimiting: boolean;
    auditLogging: boolean;
    cspHeaders: boolean;
    encryptionAtRest: boolean;
  };
  performanceTargets: {
    coreWebVitals: boolean;
    codeSplitting: boolean;
    virtualization: boolean;
  };
  testingSuite: {
    unit: boolean;
    integration: boolean;
    e2e: boolean;
    accessibility: boolean;
    security: boolean;
  };
  schemaEntities: SchemaEntitySpec[];
  apiEndpoints: ApiEndpointSpec[];
}

export type ComponentCategory =
  | 'navigation'
  | 'buttons'
  | 'heroes'
  | 'sections'
  | 'cards'
  | 'forms'
  | 'badges'
  | 'icons'
  | 'footers'
  | 'tables'
  | 'modals'
  | 'notifications'
  | 'auth'
  | 'apps'
  | 'charts'
  | 'content'
  | 'states';

export type NonNavCategory = Exclude<ComponentCategory, 'navigation'>;

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export interface ColorPaletteTokens {
  background: string;
  surface: string;
  surfaceSubtle: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentForeground: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
}

export interface CustomPaletteRecord {
  id: string;
  name: string;
  description: string;
  tokens: ColorPaletteTokens;
  createdAt: number;
  updatedAt: number;
}

export interface TypographyConfig {
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  baseSizePx: number;
  scaleRatio: number;
  headingWeight: 400 | 500 | 600 | 700;
  bodyWeight: 400 | 500;
  headingTracking: number; // em
  bodyLineHeight: number;
}

export interface SpacingConfig {
  baseUnitPx: number;
  density: 'compact' | 'comfortable' | 'spacious';
  sectionGapPx: number;
  containerMaxWidthPx: number;
  gridColumns: 12 | 16;
  gutterPx: number;
}

export interface RadiusConfig {
  preset: 'none' | 'subtle' | 'rounded' | 'pill';
  sm: number;
  md: number;
  lg: number;
  xl: number;
  button: number;
  card: number;
  input: number;
  badge: number;
}

export interface ShadowConfig {
  style: 'flat' | 'subtle' | 'layered' | 'crisp-offset';
  sm: string;
  md: string;
  lg: string;
}

export interface LayoutConfig {
  pageWidth: 'contained' | 'fluid' | 'narrow-editorial';
  alignment: 'left' | 'centered';
  surfaceStrategy: 'flat-borders' | 'tonal-surfaces' | 'elevated-cards';
  stickyHeader: boolean;
  motionIntensity: 'none' | 'subtle' | 'expressive';
}

export interface DesignIdentity {
  personalityId: string;
  personalityName: string;
  colorMode: 'light' | 'dark';
  palette: ColorPaletteTokens;
  typography: TypographyConfig;
  spacing: SpacingConfig;
  radius: RadiusConfig;
  shadow: ShadowConfig;
  layout: LayoutConfig;
}

export interface SelectOption {
  value: string;
  label: string;
}

export type PropertyControlSchema =
  | {
      type: 'select';
      key: string;
      label: string;
      description?: string;
      defaultValue: string;
      options: SelectOption[];
    }
  | {
      type: 'segmented';
      key: string;
      label: string;
      description?: string;
      defaultValue: string;
      options: SelectOption[];
    }
  | {
      type: 'boolean';
      key: string;
      label: string;
      description?: string;
      defaultValue: boolean;
    }
  | {
      type: 'range';
      key: string;
      label: string;
      description?: string;
      defaultValue: number;
      min: number;
      max: number;
      step: number;
      unit?: string;
    }
  | {
      type: 'text';
      key: string;
      label: string;
      description?: string;
      defaultValue: string;
      placeholder?: string;
    }
  | {
      type: 'tone';
      key: string;
      label: string;
      description?: string;
      defaultValue: string;
      options: { value: string; label: string; color: string }[];
    };

export interface ComponentDependencySpec {
  targetCategory: ComponentCategory;
  targetVariantId?: string;
  kind: 'required' | 'recommended';
  reason: string;
}

export interface ComponentPromptSpec {
  summary: string;
  layoutRules: string[];
  visualRules: string[];
  interactionRules: string[];
  responsiveRules: {
    mobile: string;
    tablet: string;
    desktop: string;
  };
  accessibilityRules: string[];
  implementationNotes: string[];
  hciRules?: string[];
  testingRules?: string[];
  propPromptMappers?: Record<string, (value: unknown) => string>;
  dependencies?: ComponentDependencySpec[];
  tags?: string[];
}

export interface ComponentVariantDefinition {
  id: string;
  category: ComponentCategory;
  name: string;
  description: string;
  bestFor: string[];
  defaultProps: Record<string, unknown>;
  propsSchema: PropertyControlSchema[];
  promptSpec: ComponentPromptSpec;
}

export interface SelectedComponentInstance {
  variantId: string;
  category: ComponentCategory;
  props: Record<string, unknown>;
  enabled: boolean;
  addedAt: number;
}

export interface ProjectMetadata {
  targetStack: string;
  domain: string;
  audience: string;
  goals: string;
  notes: string;
  problemStatement?: string;
  userRoles?: string[];
  coreFeatures?: string[];
  secondaryFeatures?: string[];
  businessRules?: string[];
  functionalRequirements?: string[];
  nonFunctionalRequirements?: string[];
  technicalConstraints?: string;
}

export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  metadata: ProjectMetadata;
  designIdentity: DesignIdentity;
  selectedNavigation: SelectedComponentInstance | null;
  selectedComponents: Record<NonNavCategory, SelectedComponentInstance[]>;
  experienceConfig: ExperienceConfig;
  architectureConfig: ArchitectureConfig;
  complianceConfig?: ComplianceConfig;
  tasteBrief?: TasteBriefConfig;
  blueprint?: BlueprintPlan;
  customPromptOverride: string | null;
  promptEditedAt: number | null;
  checklistOverrides?: Record<string, boolean>;
  createdAt: number;
  updatedAt: number;
}

export interface SavedConfigurationRecord {
  id: string;
  name: string;
  description: string;
  designIdentity: DesignIdentity;
  selectedNavigation: SelectedComponentInstance | null;
  selectedComponents: Record<NonNavCategory, SelectedComponentInstance[]>;
  createdAt: number;
}

export interface PromptHistoryRecord {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  markdownContent: string;
  plainTextContent: string;
  wordCount: number;
  estimatedTokens: number;
  errorCount: number;
  warningCount: number;
  createdAt: number;
}

export type HciPrincipleId =
  | 'fitts'
  | 'hick'
  | 'gestalt'
  | 'norman'
  | 'miller'
  | 'jakob'
  | 'ergonomics'
  | 'tesler'
  | 'peak-end';

export interface HciCriterionResult {
  id: HciPrincipleId;
  lawName: string;
  shortLabel: string;
  score: number;
  status: 'pass' | 'caution' | 'fail';
  metricLabel: string;
  summary: string;
  recommendation: string;
  targetSection: StudioSection;
  targetCategory?: ComponentCategory;
  quickFixVariantId?: string;
}

export interface HciEvaluationReport {
  overallScore: number;
  grade: 'Exemplary' | 'Strong' | 'Needs Refinement' | 'At Risk';
  criteria: HciCriterionResult[];
  promptDirectives: string[];
}

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  category:
    | 'contradiction'
    | 'missing'
    | 'accessibility'
    | 'dependency'
    | 'hci'
    | 'architecture'
    | 'compliance';
  title: string;
  description: string;
  suggestion: string;
  targetSection?: StudioSection;
  targetCategory?: ComponentCategory;
  quickFixVariantId?: string;
}

export interface DependencyItem {
  sourceVariantId: string;
  sourceName: string;
  targetCategory: ComponentCategory;
  targetVariantId?: string;
  kind: 'required' | 'recommended';
  reason: string;
  status: 'satisfied' | 'missing';
}

export interface CompiledPromptSection {
  number: number;
  id: string;
  title: string;
  markdown: string;
  plainText: string;
}

export interface CompiledPrompt {
  format: PromptOutputFormat;
  sections: CompiledPromptSection[];
  fullMarkdown: string;
  fullPlainText: string;
  wordCount: number;
  estimatedTokens: number;
  compiledAt: number;
  validationIssues: ValidationIssue[];
  dependencies: DependencyItem[];
  hciReport: HciEvaluationReport;
}

export interface ComponentCategoryMeta {
  id: NonNavCategory;
  label: string;
  shortLabel: string;
  description: string;
  selectionMode: 'single' | 'multiple';
}

export interface VisualPersonalityPreset {
  id: string;
  name: string;
  tagline: string;
  description: string;
  identity: DesignIdentity;
}

export type CompositionCategory =
  | 'SaaS'
  | 'Editorial'
  | 'Developer'
  | 'Organic'
  | 'Brutalist'
  | 'Workspace';

export interface VisualCompositionPreset {
  id: string;
  name: string;
  category: CompositionCategory;
  tagline: string;
  description: string;
  tags: string[];
  personalityId: string;
  navigationId: string;
  navigationProps?: Record<string, unknown>;
  componentSelections: Array<{
    variantId: string;
    props?: Record<string, unknown>;
  }>;
}
