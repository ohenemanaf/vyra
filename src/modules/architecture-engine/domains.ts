import type {
  ApiEndpointSpec,
  AppleMaterialTreatment,
  ApplicationDomainId,
  ArchitectureConfig,
  ExperienceConfig,
  MotionConfig,
  MotionPatternId,
  SchemaEntitySpec,
  SchemaFieldSpec,
  SchemaFieldType,
  SignatureAnimationId,
  UserJourneyStep,
} from '@/types/schema';

export interface SignatureAnimationSpec {
  id: SignatureAnimationId;
  number: number;
  name: string;
  tagline: string;
  promptDirective: string;
  reducedMotionFallback: string;
}

export const SIGNATURE_ANIMATIONS: SignatureAnimationSpec[] = [
  {
    id: 'magnetic-button',
    number: 1,
    name: 'Magnetic Button',
    tagline: 'Cursor proximity pull with crisp spring snap-back.',
    promptDirective: 'Translate the primary CTA smoothly toward pointer coordinates within a subtle radius (~6–10px max offset) and snap back using a damped spring on mouse leave.',
    reducedMotionFallback: 'Disable magnetic translation; retain crisp color/shadow hover feedback.',
  },
  {
    id: 'cursor-spotlight',
    number: 2,
    name: 'Cursor Spotlight',
    tagline: 'Soft radial light following the mouse across nearby card borders.',
    promptDirective: 'Track pointer coordinates on card grids with CSS custom properties (`--mx`, `--my`) to project a restrained radial spotlight glow along nearby card borders.',
    reducedMotionFallback: 'Replace dynamic spotlight with a subtle static border highlight on hover.',
  },
  {
    id: 'tilt-card',
    number: 3,
    name: '3D Tilt Card',
    tagline: 'Cards lean gently with pointer position rather than only shifting color.',
    promptDirective: 'Apply subtle pointer-tracked `perspective(600px) rotateX/rotateY` capped at <= 6 degrees with smooth return easing on leave.',
    reducedMotionFallback: 'Disable 3D rotation; keep flat border emphasis on hover.',
  },
  {
    id: 'scroll-reveal',
    number: 4,
    name: 'Scroll Reveal (Once)',
    tagline: 'Each section fades up smoothly once when entering the viewport.',
    promptDirective: 'Reveal major sections via IntersectionObserver (`opacity: 0 -> 1`, `translateY(16px -> 0)`), configured with `once: true` so sections never hide again on scroll-up.',
    reducedMotionFallback: 'Render all sections at full opacity immediately.',
  },
  {
    id: 'sticky-frosted-nav',
    number: 5,
    name: 'Sticky Shrinking Frosted Nav',
    tagline: 'Header stays anchored, shrinks compactly on scroll, and adds subtle blur.',
    promptDirective: 'Transition the sticky top bar after ~40px scroll from generous height to compact height with subtle backdrop blur and hairline bottom border.',
    reducedMotionFallback: 'Use instant opaque surface switch without animated height scaling.',
  },
  {
    id: 'hover-feedback',
    number: 6,
    name: 'Hover Feedback',
    tagline: 'Clear border, surface, and micro-lift response on interactive targets.',
    promptDirective: 'Apply crisp 150ms transitions on border color, tonal fill, or subtle 1px elevation for every clickable card, row, and button.',
    reducedMotionFallback: 'Keep color/border transition instant with zero transform movement.',
  },
  {
    id: 'animated-dropdown',
    number: 7,
    name: 'Animated Dropdown Menus',
    tagline: 'Origin-anchored scale and fade menus with keyboard navigation.',
    promptDirective: 'Animate dropdowns/popovers from `transform-origin` with subtle scale (`0.96 -> 1`) and opacity fade, supporting Arrow keys and Escape dismissal.',
    reducedMotionFallback: 'Open and close menus immediately with intact focus management.',
  },
  {
    id: 'custom-cursor',
    number: 8,
    name: 'Custom Cursor',
    tagline: 'Refined fine-pointer dot/ring accent strictly on desktop devices.',
    promptDirective: 'Enhance pointer presence with a lightweight CSS-transform cursor indicator enabled ONLY on `(pointer: fine)` devices; never hijack native hit-testing.',
    reducedMotionFallback: 'Always fall back to the native OS cursor.',
  },
  {
    id: 'smooth-scrolling',
    number: 9,
    name: 'Smooth Scrolling',
    tagline: 'Silky in-page anchor transitions between sections.',
    promptDirective: 'Enable smooth scrolling (`scroll-behavior: smooth`) for anchor jumps while disabling it automatically under `prefers-reduced-motion: reduce`.',
    reducedMotionFallback: 'Jump directly to target anchor with `scroll-behavior: auto`.',
  },
  {
    id: 'back-to-top',
    number: 10,
    name: 'Back-to-Top Button',
    tagline: 'Threshold-revealed floating button returning users smoothly to top.',
    promptDirective: 'Reveal an accessible Back-to-Top button after ~400px scroll with aria-label and subtle bottom-right placement that never obscures critical CTAs.',
    reducedMotionFallback: 'Scroll instantly to top on activation.',
  },
];

export const MOTION_PATTERNS: Array<{
  id: MotionPatternId;
  name: string;
  description: string;
  useCase: string;
}> = [
  { id: 'fade', name: 'Fade Transition', description: 'Subtle opacity cross-fade avoiding harsh cuts.', useCase: 'View changes & tooltips' },
  { id: 'slide', name: 'Directional Slide', description: 'Crisp lateral/vertical translate conveying spatial origin.', useCase: 'Drawers & side sheets' },
  { id: 'scale', name: 'Micro Scale', description: 'Restrained 0.96→1 zoom communicating focus arrival.', useCase: 'Modals & command palettes' },
  { id: 'spring', name: 'Apple Spring', description: 'Physically damped spring curve with zero excessive bounce.', useCase: 'Segmented thumbs & switches' },
  { id: 'stagger', name: 'Stagger Cascade', description: 'Brief 30ms–50ms rhythmic delay across sibling items.', useCase: 'Card grids & lists' },
  { id: 'expand', name: 'Height Expand', description: 'Smooth disclosure reveal keeping neighbors steady.', useCase: 'Accordions & FAQs' },
  { id: 'skeleton-morph', name: 'Skeleton Morph', description: 'Calm pulse fading seamlessly into loaded content.', useCase: 'Async data views' },
  { id: 'shared-element', name: 'Shared Element', description: 'Continuous active indicator gliding between selections.', useCase: 'Tabs & nav pills' },
];

export const DEFAULT_MOTION_CONFIG: MotionConfig = {
  preset: 'apple-fluid',
  durationMs: 220,
  easingCurve: 'cubic-bezier(0.22, 1, 0.36, 1)',
  enabledPatterns: ['fade', 'slide', 'scale', 'spring', 'expand', 'shared-element'],
  signatureAnimations: [
    'scroll-reveal',
    'sticky-frosted-nav',
    'hover-feedback',
    'animated-dropdown',
    'smooth-scrolling',
  ],
};

export const DEFAULT_MATERIAL_TREATMENT: AppleMaterialTreatment = {
  surfaceMaterial: 'subtle-translucent',
  backdropBlurPx: 12,
  hairlineBorders: true,
  depthAwareModals: true,
};

export const DEFAULT_JOURNEY_STEPS: UserJourneyStep[] = [
  {
    id: 'step_discover',
    stage: 'Discover',
    userAction: 'Lands on hero and scans value proposition & primary CTA',
    systemFeedback: 'Crisp visual hierarchy renders above the fold with clear contrast',
    recoveryPath: 'Explore secondary links or command search if goal is unclear',
  },
  {
    id: 'step_configure',
    stage: 'Configure',
    userAction: 'Selects visual tokens, components, and domain settings',
    systemFeedback: 'Immediate preview update within 150ms & auto-save indicator',
    recoveryPath: 'Undo/Redo (⌘Z) restores prior state cleanly without data loss',
  },
  {
    id: 'step_validate',
    stage: 'Validate',
    userAction: 'Reviews HCI scorecard, WCAG contrast & architecture audit',
    systemFeedback: 'Live pass/caution/error badges highlight concrete fixes',
    recoveryPath: 'One-click auto-fix adds missing dependencies or jumps to section',
  },
  {
    id: 'step_complete',
    stage: 'Complete',
    userAction: 'Copies prompt or exports Markdown/TXT specification',
    systemFeedback: 'Toast confirms copy/download and snapshot saves to IndexedDB',
    recoveryPath: 'Manual fallback copy & Snapshot Diff if edits are needed later',
  },
];

export interface DomainBlueprint {
  id: ApplicationDomainId;
  name: string;
  tagline: string;
  coreEntities: string[];
  criticalWorkflows: string[];
  complianceNotes: string[];
  recommendedVariantIds: string[];
  recommendedArchitecture: ArchitectureConfig;
  recommendedExperience: ExperienceConfig;
}

export const BASE_EXPERIENCE_CONFIG: ExperienceConfig = {
  wcagTarget: 'AA',
  dohertyFeedbackMs: 150,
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
  primaryUserJourney:
    'Discover core capabilities, configure workspace settings, review structured output, and complete primary actions without friction.',
  motionConfig: DEFAULT_MOTION_CONFIG,
  journeySteps: DEFAULT_JOURNEY_STEPS,
  materialTreatment: DEFAULT_MATERIAL_TREATMENT,
};

export const BASE_ARCHITECTURE_CONFIG: ArchitectureConfig = {
  domainId: 'saas',
  trafficTier: 'medium',
  frontendArchitecture: 'feature-based',
  renderingStrategy: 'hybrid',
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
    encryptionAtRest: true,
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
  schemaEntities: [],
  apiEndpoints: [],
};

function fld(
  prefix: string,
  name: string,
  type: SchemaFieldType,
  opts: Partial<Omit<SchemaFieldSpec, 'id' | 'name' | 'type'>> = {},
): SchemaFieldSpec {
  return {
    id: `${prefix}_${name}`,
    name,
    type,
    required: opts.required ?? true,
    unique: opts.unique,
    indexed: opts.indexed,
    relationTo: opts.relationTo,
  };
}

function makeEntity(
  domain: string,
  name: string,
  description: string,
  extraFields: SchemaFieldSpec[],
): SchemaEntitySpec {
  const key = `${domain}_${name.toLowerCase()}`;
  return {
    id: `ent_${key}`,
    name,
    description,
    fields: [
      fld(key, 'id', 'uuid', { unique: true, indexed: true }),
      ...extraFields,
      fld(key, 'created_at', 'timestamp', { indexed: true }),
    ],
  };
}

export function buildStarterSchemaForDomain(domainId: ApplicationDomainId): SchemaEntitySpec[] {
  switch (domainId) {
    case 'editorial':
      return [];
    case 'fintech':
    case 'banking':
      return [
        makeEntity(domainId, 'Account', 'Holder balance & currency account.', [
          fld(domainId, 'owner_id', 'uuid', { indexed: true, relationTo: 'User' }),
          fld(domainId, 'account_number', 'string', { unique: true }),
          fld(domainId, 'currency', 'string'),
          fld(domainId, 'balance', 'decimal'),
          fld(domainId, 'status', 'string', { indexed: true }),
        ]),
        makeEntity(domainId, 'LedgerEntry', 'Immutable double-entry ledger line.', [
          fld(domainId, 'account_id', 'uuid', { indexed: true, relationTo: 'Account' }),
          fld(domainId, 'transaction_id', 'uuid', { indexed: true, relationTo: 'Transaction' }),
          fld(domainId, 'direction', 'string'),
          fld(domainId, 'amount', 'decimal'),
        ]),
        makeEntity(domainId, 'Transaction', 'Idempotent payment or transfer record.', [
          fld(domainId, 'idempotency_key', 'string', { unique: true }),
          fld(domainId, 'reference', 'string', { indexed: true }),
          fld(domainId, 'state', 'string', { indexed: true }),
          fld(domainId, 'metadata', 'json', { required: false }),
        ]),
      ];
    case 'ecommerce':
      return [
        makeEntity(domainId, 'Product', 'Catalog item with pricing & visibility.', [
          fld(domainId, 'sku', 'string', { unique: true }),
          fld(domainId, 'title', 'string', { indexed: true }),
          fld(domainId, 'price', 'decimal'),
          fld(domainId, 'stock_qty', 'integer'),
          fld(domainId, 'description', 'text', { required: false }),
        ]),
        makeEntity(domainId, 'Order', 'Customer checkout & fulfillment record.', [
          fld(domainId, 'customer_id', 'uuid', { indexed: true, relationTo: 'Customer' }),
          fld(domainId, 'status', 'string', { indexed: true }),
          fld(domainId, 'total_amount', 'decimal'),
          fld(domainId, 'items', 'json'),
        ]),
      ];
    case 'healthcare':
      return [
        makeEntity(domainId, 'Patient', 'Protected clinical patient profile.', [
          fld(domainId, 'mrn', 'string', { unique: true }),
          fld(domainId, 'full_name', 'string', { indexed: true }),
          fld(domainId, 'date_of_birth', 'string'),
          fld(domainId, 'active', 'boolean'),
        ]),
        makeEntity(domainId, 'Appointment', 'Scheduled clinician-patient visit.', [
          fld(domainId, 'patient_id', 'uuid', { indexed: true, relationTo: 'Patient' }),
          fld(domainId, 'clinician_id', 'uuid', { indexed: true }),
          fld(domainId, 'scheduled_at', 'timestamp', { indexed: true }),
          fld(domainId, 'status', 'string'),
        ]),
        makeEntity(domainId, 'AccessLog', 'Immutable chart access audit record.', [
          fld(domainId, 'actor_id', 'uuid', { indexed: true }),
          fld(domainId, 'patient_id', 'uuid', { indexed: true, relationTo: 'Patient' }),
          fld(domainId, 'action', 'string'),
        ]),
      ];
    case 'education':
      return [
        makeEntity(domainId, 'Course', 'Structured curriculum & instructor course.', [
          fld(domainId, 'title', 'string', { indexed: true }),
          fld(domainId, 'slug', 'string', { unique: true }),
          fld(domainId, 'published', 'boolean'),
        ]),
        makeEntity(domainId, 'Enrollment', 'Student course enrollment & progress.', [
          fld(domainId, 'course_id', 'uuid', { indexed: true, relationTo: 'Course' }),
          fld(domainId, 'student_id', 'uuid', { indexed: true }),
          fld(domainId, 'progress_pct', 'integer'),
        ]),
      ];
    case 'church':
      return [
        makeEntity(domainId, 'Member', 'Congregation member & family directory entry.', [
          fld(domainId, 'full_name', 'string', { indexed: true }),
          fld(domainId, 'email', 'string', { required: false, unique: true }),
          fld(domainId, 'phone', 'string', { required: false }),
          fld(domainId, 'active', 'boolean'),
        ]),
        makeEntity(domainId, 'Attendance', 'Service & small-group attendance record.', [
          fld(domainId, 'member_id', 'uuid', { indexed: true, relationTo: 'Member' }),
          fld(domainId, 'event_id', 'uuid', { indexed: true, relationTo: 'Event' }),
          fld(domainId, 'checked_in_at', 'timestamp', { indexed: true }),
        ]),
        makeEntity(domainId, 'GivingRecord', 'Tithe, offering & receipted donation entry.', [
          fld(domainId, 'member_id', 'uuid', { required: false, indexed: true, relationTo: 'Member' }),
          fld(domainId, 'fund', 'string', { indexed: true }),
          fld(domainId, 'amount', 'decimal'),
          fld(domainId, 'receipt_ref', 'string', { unique: true }),
        ]),
      ];
    case 'real-estate':
      return [
        makeEntity(domainId, 'Property', 'Listed property with pricing & coordinates.', [
          fld(domainId, 'title', 'string', { indexed: true }),
          fld(domainId, 'listing_type', 'string', { indexed: true }),
          fld(domainId, 'price', 'decimal', { indexed: true }),
          fld(domainId, 'location', 'json'),
        ]),
        makeEntity(domainId, 'Inquiry', 'Buyer or renter viewing request.', [
          fld(domainId, 'property_id', 'uuid', { indexed: true, relationTo: 'Property' }),
          fld(domainId, 'contact_email', 'string'),
          fld(domainId, 'status', 'string'),
        ]),
      ];
    case 'logistics':
      return [
        makeEntity(domainId, 'Shipment', 'Tracked parcel or freight consignment.', [
          fld(domainId, 'tracking_code', 'string', { unique: true }),
          fld(domainId, 'status', 'string', { indexed: true }),
          fld(domainId, 'origin', 'string'),
          fld(domainId, 'destination', 'string'),
          fld(domainId, 'eta', 'timestamp', { required: false }),
        ]),
        makeEntity(domainId, 'RouteEvent', 'Checkpoint scan & courier event.', [
          fld(domainId, 'shipment_id', 'uuid', { indexed: true, relationTo: 'Shipment' }),
          fld(domainId, 'location', 'string'),
          fld(domainId, 'note', 'text', { required: false }),
        ]),
      ];
    case 'travel':
      return [
        makeEntity(domainId, 'Listing', 'Stay, flight, or experience inventory.', [
          fld(domainId, 'title', 'string', { indexed: true }),
          fld(domainId, 'city', 'string', { indexed: true }),
          fld(domainId, 'nightly_rate', 'decimal'),
        ]),
        makeEntity(domainId, 'Booking', 'Confirmed reservation & itinerary.', [
          fld(domainId, 'listing_id', 'uuid', { indexed: true, relationTo: 'Listing' }),
          fld(domainId, 'traveler_id', 'uuid', { indexed: true }),
          fld(domainId, 'check_in', 'string', { indexed: true }),
          fld(domainId, 'check_out', 'string'),
          fld(domainId, 'status', 'string'),
        ]),
      ];
    case 'social':
      return [
        makeEntity(domainId, 'Profile', 'Public member profile & handle.', [
          fld(domainId, 'handle', 'string', { unique: true }),
          fld(domainId, 'display_name', 'string'),
          fld(domainId, 'bio', 'text', { required: false }),
        ]),
        makeEntity(domainId, 'Post', 'User feed item & reaction metadata.', [
          fld(domainId, 'author_id', 'uuid', { indexed: true, relationTo: 'Profile' }),
          fld(domainId, 'body', 'text'),
          fld(domainId, 'visibility', 'string', { indexed: true }),
        ]),
      ];
    case 'erp':
      return [
        makeEntity(domainId, 'InventoryItem', 'Warehouse SKU & reorder threshold.', [
          fld(domainId, 'sku', 'string', { unique: true }),
          fld(domainId, 'department', 'string', { indexed: true }),
          fld(domainId, 'quantity', 'integer'),
          fld(domainId, 'unit_cost', 'decimal'),
        ]),
        makeEntity(domainId, 'PurchaseOrder', 'Procurement order & approval state.', [
          fld(domainId, 'vendor', 'string', { indexed: true }),
          fld(domainId, 'total_amount', 'decimal'),
          fld(domainId, 'approval_state', 'string', { indexed: true }),
        ]),
      ];
    case 'project-mgmt':
      return [
        makeEntity(domainId, 'Project', 'Tracked initiative & target timeline.', [
          fld(domainId, 'name', 'string', { indexed: true }),
          fld(domainId, 'status', 'string', { indexed: true }),
          fld(domainId, 'lead_id', 'uuid', { indexed: true }),
        ]),
        makeEntity(domainId, 'Task', 'Work item with stage & priority.', [
          fld(domainId, 'project_id', 'uuid', { indexed: true, relationTo: 'Project' }),
          fld(domainId, 'title', 'string'),
          fld(domainId, 'stage', 'string', { indexed: true }),
          fld(domainId, 'priority', 'string'),
        ]),
      ];
    case 'crm':
      return [
        makeEntity(domainId, 'Contact', 'Customer or lead directory entry.', [
          fld(domainId, 'email', 'string', { unique: true }),
          fld(domainId, 'full_name', 'string', { indexed: true }),
          fld(domainId, 'company', 'string', { required: false }),
        ]),
        makeEntity(domainId, 'Deal', 'Sales opportunity & pipeline stage.', [
          fld(domainId, 'contact_id', 'uuid', { indexed: true, relationTo: 'Contact' }),
          fld(domainId, 'stage', 'string', { indexed: true }),
          fld(domainId, 'amount', 'decimal'),
        ]),
      ];
    case 'devtools':
      return [
        makeEntity(domainId, 'Deployment', 'Build & release deployment record.', [
          fld(domainId, 'env', 'string', { indexed: true }),
          fld(domainId, 'commit_sha', 'string', { indexed: true }),
          fld(domainId, 'status', 'string', { indexed: true }),
        ]),
        makeEntity(domainId, 'ApiKey', 'Hashed scoped API token record.', [
          fld(domainId, 'prefix', 'string', { unique: true }),
          fld(domainId, 'scopes', 'json'),
          fld(domainId, 'revoked', 'boolean'),
        ]),
      ];
    case 'ai-app':
      return [
        makeEntity(domainId, 'Conversation', 'Durable chat session & model config.', [
          fld(domainId, 'user_id', 'uuid', { indexed: true }),
          fld(domainId, 'title', 'string'),
          fld(domainId, 'model_id', 'string'),
        ]),
        makeEntity(domainId, 'Message', 'Ordered prompt/response turn with citations.', [
          fld(domainId, 'conversation_id', 'uuid', { indexed: true, relationTo: 'Conversation' }),
          fld(domainId, 'role', 'string'),
          fld(domainId, 'content', 'text'),
          fld(domainId, 'tool_calls', 'json', { required: false }),
        ]),
      ];
    default: // saas
      return [
        makeEntity(domainId, 'Workspace', 'Multi-tenant customer workspace.', [
          fld(domainId, 'name', 'string'),
          fld(domainId, 'slug', 'string', { unique: true }),
          fld(domainId, 'plan', 'string', { indexed: true }),
        ]),
        makeEntity(domainId, 'Project', 'User-owned workspace project.', [
          fld(domainId, 'workspace_id', 'uuid', { indexed: true, relationTo: 'Workspace' }),
          fld(domainId, 'name', 'string', { indexed: true }),
          fld(domainId, 'config', 'json', { required: false }),
        ]),
      ];
  }
}

export function buildStarterEndpointsForDomain(domainId: ApplicationDomainId): ApiEndpointSpec[] {
  switch (domainId) {
    case 'editorial':
      return [];
    case 'fintech':
    case 'banking':
      return [
        {
          id: `ep_${domainId}_accounts`,
          method: 'GET',
          path: '/api/v1/accounts',
          summary: 'List authorized accounts with current balances',
          authScope: 'authenticated',
          requestSummary: 'Query: currency?, status?',
          responseSummary: '200 OK · { accounts: Account[] }',
        },
        {
          id: `ep_${domainId}_transfer`,
          method: 'POST',
          path: '/api/v1/transfers',
          summary: 'Initiate an idempotent double-entry transfer',
          authScope: 'role-restricted',
          requestSummary: 'Header: Idempotency-Key | Body: { fromId, toId, amount, memo }',
          responseSummary: '201 Created · { transaction: Transaction }',
          idempotent: true,
        },
      ];
    case 'ecommerce':
      return [
        {
          id: `ep_${domainId}_products`,
          method: 'GET',
          path: '/api/v1/products',
          summary: 'Search and filter catalog products',
          authScope: 'public',
          requestSummary: 'Query: q?, category?, sort?, page?',
          responseSummary: '200 OK · { items: Product[], total: number }',
        },
        {
          id: `ep_${domainId}_checkout`,
          method: 'POST',
          path: '/api/v1/orders',
          summary: 'Create server-verified order from cart',
          authScope: 'authenticated',
          requestSummary: 'Body: { cartId, shippingAddress, paymentIntentId }',
          responseSummary: '201 Created · { order: Order }',
          idempotent: true,
        },
      ];
    case 'healthcare':
      return [
        {
          id: `ep_${domainId}_patients`,
          method: 'GET',
          path: '/api/v1/patients',
          summary: 'List clinician-assigned patients (audited)',
          authScope: 'role-restricted',
          requestSummary: 'Query: q?, page?, limit?',
          responseSummary: '200 OK · { patients: Patient[], total: number }',
        },
        {
          id: `ep_${domainId}_appt`,
          method: 'POST',
          path: '/api/v1/appointments',
          summary: 'Schedule patient appointment',
          authScope: 'role-restricted',
          requestSummary: 'Body: { patientId, clinicianId, scheduledAt }',
          responseSummary: '201 Created · { appointment: Appointment }',
        },
      ];
    default: {
      const resource = domainId === 'church' ? 'members' : domainId === 'logistics' ? 'shipments' : domainId === 'real-estate' ? 'properties' : domainId === 'education' ? 'courses' : domainId === 'travel' ? 'bookings' : domainId === 'social' ? 'posts' : domainId === 'erp' ? 'purchase-orders' : domainId === 'project-mgmt' ? 'tasks' : domainId === 'crm' ? 'deals' : domainId === 'devtools' ? 'deployments' : domainId === 'ai-app' ? 'conversations' : 'projects';
      return [
        {
          id: `ep_${domainId}_list`,
          method: 'GET',
          path: `/api/v1/${resource}`,
          summary: `List ${resource} with pagination and filtering`,
          authScope: domainId === 'real-estate' || domainId === 'social' ? 'public' : 'authenticated',
          requestSummary: 'Query: q?, status?, page?, limit?',
          responseSummary: `200 OK · { items: [], total: number }`,
        },
        {
          id: `ep_${domainId}_create`,
          method: 'POST',
          path: `/api/v1/${resource}`,
          summary: `Create a validated ${resource.replace(/s$/, '')} record`,
          authScope: 'authenticated',
          requestSummary: 'JSON payload matching schema validation',
          responseSummary: `201 Created · { item }`,
          idempotent: domainId === 'ai-app',
        },
        {
          id: `ep_${domainId}_update`,
          method: 'PATCH',
          path: `/api/v1/${resource}/:id`,
          summary: `Update editable fields on ${resource.replace(/s$/, '')}`,
          authScope: 'role-restricted',
          requestSummary: 'Partial JSON payload',
          responseSummary: `200 OK · { item }`,
        },
      ];
    }
  }
}

export function generateSqlDdlPreview(entities: SchemaEntitySpec[]): string {
  if (entities.length === 0) {
    return '-- No database entities defined yet.\n-- Add an entity or click "Seed from Domain".';
  }
  const typeMap: Record<SchemaFieldType, string> = {
    uuid: 'UUID',
    string: 'VARCHAR(255)',
    text: 'TEXT',
    integer: 'INTEGER',
    decimal: 'NUMERIC(14, 2)',
    boolean: 'BOOLEAN',
    timestamp: 'TIMESTAMPTZ',
    json: 'JSONB',
  };

  return entities
    .map((ent) => {
      const table = ent.name.toLowerCase().replace(/[^a-z0-9]+/g, '_') + 's';
      const lines = ent.fields.map((f) => {
        const parts = [`  ${f.name} ${typeMap[f.type]}`];
        if (f.name === 'id') parts.push('PRIMARY KEY');
        else if (f.required) parts.push('NOT NULL');
        if (f.unique && f.name !== 'id') parts.push('UNIQUE');
        if (f.relationTo) parts.push(`REFERENCES ${f.relationTo.toLowerCase()}s(id)`);
        return parts.join(' ');
      });
      const indexes = ent.fields
        .filter((f) => f.indexed && f.name !== 'id')
        .map((f) => `CREATE INDEX idx_${table}_${f.name} ON ${table} (${f.name});`);
      return [`CREATE TABLE ${table} (`, lines.join(',\n'), `);`, ...indexes].join('\n');
    })
    .join('\n\n');
}

function makeBp(
  id: ApplicationDomainId,
  name: string,
  tagline: string,
  coreEntities: string[],
  criticalWorkflows: string[],
  complianceNotes: string[],
  recommendedVariantIds: string[],
  archOverrides: Partial<ArchitectureConfig> = {},
  expOverrides: Partial<ExperienceConfig> = {},
): DomainBlueprint {
  const isRegulated = id === 'fintech' || id === 'banking' || id === 'healthcare';
  return {
    id,
    name,
    tagline,
    coreEntities,
    criticalWorkflows,
    complianceNotes,
    recommendedVariantIds,
    recommendedArchitecture: {
      ...BASE_ARCHITECTURE_CONFIG,
      domainId: id,
      securityControls: {
        ...BASE_ARCHITECTURE_CONFIG.securityControls,
        auditLogging: isRegulated ? true : (archOverrides.securityControls?.auditLogging ?? false),
        ...(archOverrides.securityControls ?? {}),
      },
      performanceTargets: {
        ...BASE_ARCHITECTURE_CONFIG.performanceTargets,
        ...(archOverrides.performanceTargets ?? {}),
      },
      testingSuite: {
        ...BASE_ARCHITECTURE_CONFIG.testingSuite,
        integration: isRegulated ? true : BASE_ARCHITECTURE_CONFIG.testingSuite.integration,
        security: isRegulated ? true : BASE_ARCHITECTURE_CONFIG.testingSuite.security,
        ...(archOverrides.testingSuite ?? {}),
      },
      ...archOverrides,
      schemaEntities: buildStarterSchemaForDomain(id),
      apiEndpoints: buildStarterEndpointsForDomain(id),
    },
    recommendedExperience: {
      ...BASE_EXPERIENCE_CONFIG,
      enabledHeuristics: [...BASE_EXPERIENCE_CONFIG.enabledHeuristics],
      wcagTarget: isRegulated || id === 'editorial' ? 'AAA' : 'AA',
      destructiveConfirmation: isRegulated ? 'always' : 'high-risk',
      ...expOverrides,
    },
  };
}

export const APPLICATION_DOMAIN_BLUEPRINTS: DomainBlueprint[] = [
  makeBp('saas', 'SaaS Platform', 'Multi-tenant product workspace & marketing site', ['Workspace', 'User', 'Subscription', 'Project', 'AuditEvent'], ['Onboarding', 'Team permissions', 'Plan upgrade', 'Workspace CRUD'], ['Tenant data isolation on every query', 'Explicit role-based authorization'], ['nav-minimal-top', 'hero-centered-showcase', 'btn-solid-primary', 'card-feature-metric', 'table-clean-hairline', 'modal-command-palette', 'notif-toast-stack', 'footer-multi-column']),
  makeBp('fintech', 'Fintech & Payments', 'Balances, ledgers, transfers & high-trust security', ['Account', 'LedgerEntry', 'Transaction', 'Beneficiary', 'Approval'], ['Idempotent transfer', 'Dual approval', 'Statement export', 'Fraud review'], ['Immutable double-entry ledger & idempotency keys', 'Mandatory MFA/passkeys & strict RBAC', 'Append-only audit trail for every mutation'], ['nav-sidebar-collapsible', 'card-feature-metric', 'table-zebra-dense', 'auth-passkey-mfa', 'modal-centered-confirm', 'notif-contextual-callout', 'footer-minimal-row'], { trafficTier: 'high', renderingStrategy: 'csr', cachingLayer: 'redis-distributed', authStrategy: 'passkeys-mfa', authorizationModel: 'rbac' }),
  makeBp('banking', 'Banking & Treasury', 'Accounts, cards, beneficiaries, approvals & compliance', ['Account', 'Card', 'Beneficiary', 'Approval', 'Statement'], ['Beneficiary verification', 'Wire approval', 'Card freeze', 'Audit export'], ['Dual-control approvals for high-value transfers', 'Mandatory passkeys/MFA & strict RBAC', 'Encrypted PII & immutable logs'], ['nav-sidebar-collapsible', 'card-feature-metric', 'table-zebra-dense', 'auth-otp-verify', 'modal-centered-confirm', 'footer-minimal-row'], { trafficTier: 'high', renderingStrategy: 'csr', cachingLayer: 'redis-distributed', authStrategy: 'passkeys-mfa', authorizationModel: 'rbac' }),
  makeBp('ecommerce', 'E-Commerce Storefront', 'Catalog discovery, cart, checkout & fulfillment', ['Product', 'Variant', 'Inventory', 'Cart', 'Order'], ['Catalog filter & search', 'Cart persistence', 'Checkout webhook', 'Order tracking'], ['Never trust client-side prices', 'Handle payment webhooks idempotently'], ['nav-double-tier', 'hero-asymmetric-split', 'card-editorial-media', 'form-filter-toolbar', 'sec-testimonials', 'notif-toast-stack', 'footer-multi-column'], { trafficTier: 'high', cachingLayer: 'redis-distributed' }),
  makeBp('education', 'Education & LMS', 'Courses, lessons, quizzes, progress & grading', ['Course', 'Lesson', 'Quiz', 'Enrollment', 'Grade'], ['Course enrollment', 'Lesson progression', 'Quiz submission', 'Certificate issue'], ['Scope instructor grading strictly to owned courses'], ['nav-sidebar-collapsible', 'cnt-progress-metrics', 'cnt-tabs-panel', 'card-editorial-media', 'sec-faq-accordion', 'footer-multi-column'], { renderingStrategy: 'hybrid' }),
  makeBp('healthcare', 'Healthcare Admin', 'Patient records, scheduling & clinical compliance', ['Patient', 'Appointment', 'Clinician', 'Record', 'AccessLog'], ['Patient intake', 'Scheduling', 'Protected chart access', 'Audit export'], ['Strict ABAC access per patient chart', 'Mandatory encryption at rest & in transit', 'Complete audit log of reads & mutations'], ['nav-sidebar-collapsible', 'app-calendar-schedule', 'table-interactive-actions', 'modal-slide-over', 'modal-centered-confirm', 'notif-contextual-callout', 'footer-minimal-row'], { renderingStrategy: 'csr', frontendArchitecture: 'layered', authStrategy: 'passkeys-mfa', authorizationModel: 'abac' }),
  makeBp('crm', 'CRM & Operations', 'Contacts, pipelines, activities & team reporting', ['Contact', 'Organization', 'Deal', 'Activity', 'Note'], ['Filter & bulk update', 'Pipeline progression', 'Activity log', 'Report export'], ['Enforce owner/team scoping on exported CSVs', 'Soft-delete critical customer records'], ['nav-sidebar-collapsible', 'app-kanban-board', 'table-interactive-actions', 'form-filter-toolbar', 'modal-slide-over', 'footer-minimal-row'], { renderingStrategy: 'csr' }),
  makeBp('erp', 'ERP & Supply Chain', 'Departments, inventory, procurement & finance', ['InventoryItem', 'PurchaseOrder', 'Vendor', 'Department', 'Ledger'], ['Reorder alerting', 'PO approval chain', 'Stock reconciliation', 'Finance export'], ['Enforce atomic stock updates and role approvals'], ['nav-sidebar-collapsible', 'table-zebra-dense', 'form-split-settings', 'card-feature-metric', 'footer-minimal-row'], { renderingStrategy: 'csr', trafficTier: 'high' }),
  makeBp('project-mgmt', 'Project Management', 'Boards, tasks, timelines, dependencies & workload', ['Project', 'Task', 'Milestone', 'Comment', 'Member'], ['Task triage', 'Kanban status move', 'Timeline review', 'Mentions'], ['Support non-drag keyboard status moves on boards'], ['nav-command-bar', 'app-kanban-board', 'app-activity-inbox', 'cnt-avatar-stack', 'modal-command-palette', 'footer-minimal-row'], { renderingStrategy: 'csr' }),
  makeBp('social', 'Social & Community', 'Profiles, feeds, reactions, messaging & moderation', ['Profile', 'Post', 'Reaction', 'Follow', 'Report'], ['Feed browsing', 'Post publish', 'Moderation report', 'Direct message'], ['Sanitize user content against XSS and rate-limit writes'], ['nav-mobile-bottom-bar', 'app-activity-inbox', 'cnt-avatar-stack', 'form-combobox-tags', 'footer-minimal-row'], { trafficTier: 'high', cachingLayer: 'redis-distributed' }),
  makeBp('real-estate', 'Real Estate Marketplace', 'Listings, maps, filters, agents & viewing inquiries', ['Property', 'Agent', 'Inquiry', 'SavedSearch', 'Viewing'], ['Faceted search', 'Listing inspection', 'Viewing booking', 'Inquiry capture'], ['Validate agent ownership on listing edits'], ['nav-minimal-top', 'hero-command-input', 'form-filter-toolbar', 'card-editorial-media', 'form-date-range', 'footer-multi-column'], { renderingStrategy: 'hybrid' }),
  makeBp('travel', 'Travel & Booking', 'Search, bookings, itineraries & payment holds', ['Listing', 'Availability', 'Booking', 'Itinerary', 'Payment'], ['Date-range search', 'Atomic booking lock', 'Itinerary view', 'Cancellation'], ['Prevent double-booking via transactional locks'], ['nav-double-tier', 'hero-asymmetric-split', 'form-date-range', 'card-pricing-tier', 'sec-faq-accordion', 'footer-multi-column'], { renderingStrategy: 'hybrid', trafficTier: 'high' }),
  makeBp('logistics', 'Logistics & Dispatch', 'Tracking, routes, deliveries & checkpoint scans', ['Shipment', 'RouteEvent', 'Driver', 'Vehicle', 'Manifest'], ['Dispatch assignment', 'Live scan tracking', 'Proof of delivery', 'Delay alerts'], ['Offline-capable driver queue with idempotent sync'], ['nav-sidebar-collapsible', 'table-interactive-actions', 'state-offline-sync', 'badge-status-dot', 'footer-minimal-row'], { renderingStrategy: 'csr' }),
  makeBp('church', 'Church Management', 'Members, attendance, small groups, giving & events', ['Member', 'Family', 'Attendance', 'GivingRecord', 'Event'], ['Member directory', 'Service check-in', 'Tithe receipting', 'Event registration'], ['Protect donor giving privacy via strict RBAC', 'Issue immutable receipt references'], ['nav-sidebar-collapsible', 'app-calendar-schedule', 'table-clean-hairline', 'form-clean-stacked', 'badge-status-dot', 'footer-multi-column'], { renderingStrategy: 'csr', authorizationModel: 'rbac' }),
  makeBp('devtools', 'Developer Tools', 'Repositories, logs, deployments, API keys & envs', ['Repository', 'Deployment', 'LogEntry', 'Environment', 'ApiKey'], ['Command search', 'Secret rotation', 'Live log filter', 'Rollback'], ['Mask secret values at rest and in logs', 'Scope API keys to least privilege'], ['nav-command-bar', 'hero-bento-showcase', 'table-zebra-dense', 'cnt-code-tooltip', 'modal-command-palette', 'footer-minimal-row'], { renderingStrategy: 'csr', apiStyle: 'rpc', authStrategy: 'jwt-oauth' }),
  makeBp('ai-app', 'AI Workspace App', 'Prompt flows, streaming output & tool orchestration', ['Conversation', 'Message', 'ModelConfig', 'ToolCall', 'Artifact'], ['Streaming run', 'Cancel / retry', 'Model switch', 'Citation review'], ['Sanitize rendered markdown against XSS', 'Enforce per-user rate & token quotas'], ['nav-command-bar', 'app-ai-chat', 'hero-command-input', 'modal-slide-over', 'notif-status-pill', 'footer-minimal-row'], { renderingStrategy: 'hybrid', backendPattern: 'bff-routes', cachingLayer: 'redis-distributed' }),
  makeBp('editorial', 'Editorial / Portfolio', 'Fast lightweight publications & brand monographs', ['Article', 'Author', 'Category', 'Subscriber'], ['Reading flow', 'Archive browse', 'Newsletter signup', 'Share'], ['Proportional architecture: avoid heavy backend/microservices for static content'], ['nav-centered-brand', 'hero-editorial-type', 'card-editorial-media', 'sec-final-cta', 'footer-editorial-wordmark'], { trafficTier: 'low', frontendArchitecture: 'atomic', renderingStrategy: 'ssg', stateStrategy: 'minimal-local', backendPattern: 'none-static', apiStyle: 'none', databaseEngine: 'none', authStrategy: 'none', authorizationModel: 'none', securityControls: { owaspBaseline: true, inputValidation: true, rateLimiting: false, auditLogging: false, cspHeaders: true, encryptionAtRest: false }, testingSuite: { unit: true, integration: false, e2e: false, accessibility: true, security: false } }),
];

export function getDomainBlueprint(id: ApplicationDomainId): DomainBlueprint {
  return (
    APPLICATION_DOMAIN_BLUEPRINTS.find((b) => b.id === id) ??
    APPLICATION_DOMAIN_BLUEPRINTS[0]
  );
}
