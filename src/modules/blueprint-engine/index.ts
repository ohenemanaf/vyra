import type {
  ApplicationDomainId,
  BlueprintModuleCategory,
  BlueprintModuleDecision,
  BlueprintModulePriority,
  BlueprintPlan,
  ProjectRecord,
  StudioSection,
} from '@/types/schema';

export const BLUEPRINT_EXAMPLE_IDEAS: Array<{ label: string; prompt: string }> = [
  {
    label: 'University Management',
    prompt:
      'I want to build a university management system with student enrollment, lecturer portals, course registration, and academic records.',
  },
  {
    label: 'Offline Finance App',
    prompt:
      'An offline-first personal finance and budgeting desktop app with transaction ledgers and visual spending charts.',
  },
  {
    label: 'Multi-Tenant SaaS',
    prompt:
      'A multi-tenant B2B SaaS analytics and project management platform with real-time team collaboration.',
  },
  {
    label: 'Healthcare Portal',
    prompt:
      'A healthcare clinic patient portal with appointment scheduling, clinical records, and strict privacy compliance.',
  },
];

interface DomainSeedTemplate {
  domainId: ApplicationDomainId;
  applicationType: string;
  targetAudience: string;
  keywords: Array<{ term: string; weight: number }>;
  userRoles: string[];
  coreWorkflows: string[];
  recommendedPersonalityId: string;
  recommendedNavigationId: string;
  defaultMultiTenant?: boolean;
  defaultComplianceSensitive?: boolean;
  modules: Array<{
    id: string;
    name: string;
    category: BlueprintModuleCategory;
    priority: BlueprintModulePriority;
    rationale: string;
    linkedVariantIds: string[];
    linkedEntities?: string[];
    phase: 1 | 2 | 3 | 4;
  }>;
}

const DOMAIN_TEMPLATES: DomainSeedTemplate[] = [
  {
    domainId: 'education',
    applicationType: 'University & Academic Management System',
    targetAudience: 'Students, lecturers, registrars, and academic administrators',
    keywords: [
      { term: 'university', weight: 6 },
      { term: 'campus', weight: 5 },
      { term: 'academic', weight: 5 },
      { term: 'lecturer', weight: 5 },
      { term: 'student', weight: 4 },
      { term: 'course', weight: 4 },
      { term: 'enrollment', weight: 4 },
      { term: 'enrolment', weight: 4 },
      { term: 'school', weight: 4 },
      { term: 'grading', weight: 4 },
      { term: 'transcript', weight: 4 },
      { term: 'lms', weight: 4 },
      { term: 'education', weight: 3 },
      { term: 'faculty', weight: 3 },
      { term: 'semester', weight: 3 },
    ],
    userRoles: ['System Administrator', 'Registrar', 'Lecturer', 'Student'],
    coreWorkflows: [
      'Authenticate and route users to role-specific academic dashboards',
      'Enroll students, manage profiles, and assign faculties or cohorts',
      'Publish course catalogs, enforce prerequisites, and process registration',
      'Record attendance, assessments, grades, and verifiable academic transcripts',
      'Broadcast announcements, deadlines, and registration alerts',
    ],
    recommendedPersonalityId: 'enterprise-clarity',
    recommendedNavigationId: 'nav-sidebar-collapsible',
    defaultMultiTenant: true,
    defaultComplianceSensitive: true,
    modules: [
      {
        id: 'mod_edu_auth',
        name: 'Authentication & Role Permissions',
        category: 'auth',
        priority: 'required',
        rationale: 'Separates student, lecturer, registrar, and admin capabilities with strict access boundaries.',
        linkedVariantIds: ['auth-sign-in', 'auth-passkey-mfa'],
        linkedEntities: ['User', 'RolePermission'],
        phase: 2,
      },
      {
        id: 'mod_edu_students',
        name: 'Student Management',
        category: 'core',
        priority: 'required',
        rationale: 'Maintains enrollment status, cohort membership, advising history, and student directories.',
        linkedVariantIds: ['table-interactive-actions', 'form-clean-stacked'],
        linkedEntities: ['Student', 'Enrollment'],
        phase: 3,
      },
      {
        id: 'mod_edu_lecturers',
        name: 'Lecturer & Faculty Management',
        category: 'core',
        priority: 'required',
        rationale: 'Coordinates faculty profiles, teaching loads, office hours, and course assignments.',
        linkedVariantIds: ['table-clean-hairline', 'form-split-settings'],
        linkedEntities: ['Lecturer', 'Department'],
        phase: 3,
      },
      {
        id: 'mod_edu_courses',
        name: 'Course Catalog & Registration',
        category: 'workflow',
        priority: 'required',
        rationale: 'Handles semester schedules, seat caps, prerequisites, and add/drop registration windows.',
        linkedVariantIds: ['form-filter-toolbar', 'form-multi-step-wizard'],
        linkedEntities: ['Course', 'Section', 'Registration'],
        phase: 3,
      },
      {
        id: 'mod_edu_records',
        name: 'Academic Records & Grading',
        category: 'data',
        priority: 'required',
        rationale: 'Stores assessment weights, GPA calculations, final grades, and tamper-evident transcripts.',
        linkedVariantIds: ['table-zebra-dense', 'table-key-value-spec'],
        linkedEntities: ['Assessment', 'GradeRecord', 'Transcript'],
        phase: 3,
      },
      {
        id: 'mod_edu_dashboard',
        name: 'Administrative Dashboards',
        category: 'ux',
        priority: 'recommended',
        rationale: 'Gives leadership live visibility into enrollment trends, capacity utilization, and retention.',
        linkedVariantIds: ['app-analytics-charts', 'chart-grouped-bar'],
        linkedEntities: ['MetricSnapshot'],
        phase: 3,
      },
      {
        id: 'mod_edu_notifications',
        name: 'Announcements & Notifications',
        category: 'workflow',
        priority: 'recommended',
        rationale: 'Delivers schedule changes, grade releases, and registration reminders across roles.',
        linkedVariantIds: ['notif-toast-stack', 'app-activity-inbox'],
        linkedEntities: ['Notification'],
        phase: 3,
      },
      {
        id: 'mod_edu_privacy',
        name: 'Privacy, GDPR Hard-Delete & Audit Trail',
        category: 'ops',
        priority: 'recommended',
        rationale: 'Protects educational records with export workflows, retention rules, and right-to-erasure flows.',
        linkedVariantIds: ['auth-account-deletion', 'modal-centered-confirm'],
        linkedEntities: ['AuditLog'],
        phase: 4,
      },
      {
        id: 'mod_edu_tuition',
        name: 'Tuition & Financial Aid Ledger',
        category: 'data',
        priority: 'optional',
        rationale: 'Useful when billing, scholarships, and fee holds are managed inside the same system.',
        linkedVariantIds: ['app-fintech-ledger', 'card-feature-metric'],
        linkedEntities: ['Invoice', 'Payment'],
        phase: 3,
      },
      {
        id: 'mod_edu_calendar',
        name: 'Timetable & Exam Scheduler',
        category: 'ux',
        priority: 'optional',
        rationale: 'Visualizes weekly lecture slots, room allocations, and conflict-free exam calendars.',
        linkedVariantIds: ['app-calendar-schedule'],
        linkedEntities: ['ScheduleSlot', 'Room'],
        phase: 3,
      },
    ],
  },
  {
    domainId: 'fintech',
    applicationType: 'Personal Finance & Ledger Application',
    targetAudience: 'Individuals, founders, and finance teams tracking cashflow and budgets',
    keywords: [
      { term: 'finance', weight: 6 },
      { term: 'budget', weight: 5 },
      { term: 'budgeting', weight: 5 },
      { term: 'fintech', weight: 6 },
      { term: 'expense', weight: 4 },
      { term: 'ledger', weight: 5 },
      { term: 'accounting', weight: 5 },
      { term: 'invoice', weight: 4 },
      { term: 'spending', weight: 4 },
      { term: 'wallet', weight: 4 },
      { term: 'crypto', weight: 4 },
      { term: 'portfolio', weight: 3 },
    ],
    userRoles: ['Account Owner', 'Reviewer', 'Auditor'],
    coreWorkflows: [
      'Capture and categorize income, expense, and transfer entries accurately',
      'Inspect account balances, category limits, and monthly cashflow trends',
      'Reconcile recurring bills, CSV imports, and ledger discrepancies',
      'Export reports and protect sensitive financial data locally or at rest',
    ],
    recommendedPersonalityId: 'clearspace-calm',
    recommendedNavigationId: 'nav-sidebar-collapsible',
    defaultComplianceSensitive: true,
    modules: [
      {
        id: 'mod_fin_ledger',
        name: 'Transaction Ledger & Categorization',
        category: 'core',
        priority: 'required',
        rationale: 'Immutable double-entry or signed ledger prevents rounding drift and silent balance errors.',
        linkedVariantIds: ['app-fintech-ledger', 'table-zebra-dense'],
        linkedEntities: ['Account', 'Transaction', 'Category'],
        phase: 3,
      },
      {
        id: 'mod_fin_charts',
        name: 'Spending & Cashflow Charts',
        category: 'data',
        priority: 'required',
        rationale: 'Turns raw ledger entries into scannable burn, savings, and category allocation visuals.',
        linkedVariantIds: ['chart-animated-area', 'chart-donut-gauge'],
        linkedEntities: ['BudgetPeriod'],
        phase: 3,
      },
      {
        id: 'mod_fin_entry',
        name: 'Fast Entry & Filter Controls',
        category: 'workflow',
        priority: 'required',
        rationale: 'Low-friction transaction entry and date/category filtering keep daily tracking sustainable.',
        linkedVariantIds: ['form-clean-stacked', 'form-filter-toolbar'],
        phase: 3,
      },
      {
        id: 'mod_fin_security',
        name: 'Vault Lock & Access Controls',
        category: 'auth',
        priority: 'required',
        rationale: 'Financial data requires explicit lock/authentication boundaries and secure storage defaults.',
        linkedVariantIds: ['auth-passkey-mfa', 'modal-centered-confirm'],
        linkedEntities: ['User'],
        phase: 2,
      },
      {
        id: 'mod_fin_budgets',
        name: 'Budget Targets & Alert Thresholds',
        category: 'ops',
        priority: 'recommended',
        rationale: 'Alerts users proactively before recurring bills or categories exceed planned limits.',
        linkedVariantIds: ['notif-inline-banner', 'card-feature-metric'],
        linkedEntities: ['BudgetGoal'],
        phase: 3,
      },
      {
        id: 'mod_fin_privacy',
        name: 'Data Export & Erasure Controls',
        category: 'ops',
        priority: 'recommended',
        rationale: 'Ensures full user ownership with portable backups and compliant data deletion.',
        linkedVariantIds: ['auth-account-deletion'],
        phase: 4,
      },
      {
        id: 'mod_fin_forecast',
        name: 'Net Worth Forecast & Scenarios',
        category: 'data',
        priority: 'optional',
        rationale: 'Projects future runway or savings milestones using recurring cashflow assumptions.',
        linkedVariantIds: ['chart-grouped-bar'],
        phase: 4,
      },
    ],
  },
  {
    domainId: 'banking',
    applicationType: 'Digital Banking & Treasury Platform',
    targetAudience: 'Retail or commercial banking customers and compliance officers',
    keywords: [
      { term: 'banking', weight: 6 },
      { term: 'bank', weight: 5 },
      { term: 'treasury', weight: 6 },
      { term: 'wire', weight: 4 },
      { term: 'transfer', weight: 4 },
      { term: 'kyc', weight: 5 },
      { term: 'aml', weight: 5 },
    ],
    userRoles: ['Customer', 'Relationship Manager', 'Compliance Officer', 'Admin'],
    coreWorkflows: [
      'Complete MFA-verified onboarding and KYC identity checks',
      'Execute idempotent transfers with real-time balance validation',
      'Audit suspicious activity, statements, and approval queues',
    ],
    recommendedPersonalityId: 'enterprise-clarity',
    recommendedNavigationId: 'nav-sidebar-collapsible',
    defaultComplianceSensitive: true,
    defaultMultiTenant: true,
    modules: [
      {
        id: 'mod_bnk_auth',
        name: 'Strong Auth, Passkeys & MFA',
        category: 'auth',
        priority: 'required',
        rationale: 'Banking transfers demand phishing-resistant MFA and step-up verification.',
        linkedVariantIds: ['auth-passkey-mfa', 'auth-otp-verify'],
        linkedEntities: ['User', 'Session'],
        phase: 2,
      },
      {
        id: 'mod_bnk_ledger',
        name: 'Double-Entry Accounts & Transfers',
        category: 'core',
        priority: 'required',
        rationale: 'Guarantees atomic, idempotent balance updates with zero duplicate charges.',
        linkedVariantIds: ['app-fintech-ledger', 'modal-centered-confirm'],
        linkedEntities: ['Account', 'Transaction', 'Transfer'],
        phase: 3,
      },
      {
        id: 'mod_bnk_audit',
        name: 'Compliance & Audit Review Queue',
        category: 'ops',
        priority: 'required',
        rationale: 'Logs every privileged read and approval action for regulatory traceability.',
        linkedVariantIds: ['table-interactive-actions', 'notif-inline-banner'],
        linkedEntities: ['AuditLog'],
        phase: 4,
      },
      {
        id: 'mod_bnk_analytics',
        name: 'Balance & Treasury Insights',
        category: 'data',
        priority: 'recommended',
        rationale: 'Visualizes liquidity, settlement timing, and fee breakdowns.',
        linkedVariantIds: ['chart-animated-area', 'card-feature-metric'],
        phase: 3,
      },
      {
        id: 'mod_bnk_cards',
        name: 'Virtual Card Controls',
        category: 'workflow',
        priority: 'optional',
        rationale: 'Freeze/unfreeze cards and set per-merchant spending limits.',
        linkedVariantIds: ['form-split-settings'],
        phase: 3,
      },
    ],
  },
  {
    domainId: 'healthcare',
    applicationType: 'Healthcare Patient & Clinic Portal',
    targetAudience: 'Patients, clinicians, care coordinators, and clinic administrators',
    keywords: [
      { term: 'healthcare', weight: 6 },
      { term: 'health', weight: 4 },
      { term: 'clinic', weight: 5 },
      { term: 'hospital', weight: 5 },
      { term: 'patient', weight: 5 },
      { term: 'doctor', weight: 4 },
      { term: 'clinical', weight: 5 },
      { term: 'medical', weight: 5 },
      { term: 'appointment', weight: 4 },
      { term: 'telehealth', weight: 5 },
      { term: 'hipaa', weight: 6 },
      { term: 'ehr', weight: 5 },
    ],
    userRoles: ['Patient', 'Clinician', 'Care Coordinator', 'Clinic Admin'],
    coreWorkflows: [
      'Verify identity and enforce strict role-based clinical record access',
      'Book, reschedule, and remind patients about upcoming appointments',
      'Review clinical notes, lab results, prescriptions, and care plans',
      'Audit access logs and support privacy consent / data erasure workflows',
    ],
    recommendedPersonalityId: 'soft-organic',
    recommendedNavigationId: 'nav-drawer-hybrid',
    defaultComplianceSensitive: true,
    defaultMultiTenant: true,
    modules: [
      {
        id: 'mod_med_auth',
        name: 'MFA Auth & Role-Based PHI Access',
        category: 'auth',
        priority: 'required',
        rationale: 'Protects sensitive health information with least-privilege clinician and patient scopes.',
        linkedVariantIds: ['auth-passkey-mfa', 'auth-sign-in'],
        linkedEntities: ['User', 'RolePermission'],
        phase: 2,
      },
      {
        id: 'mod_med_schedule',
        name: 'Appointment Scheduling & Reminders',
        category: 'workflow',
        priority: 'required',
        rationale: 'Reduces missed visits with calendar booking, triage intake, and clear confirmations.',
        linkedVariantIds: ['app-calendar-schedule', 'form-multi-step-wizard'],
        linkedEntities: ['Appointment', 'Clinician'],
        phase: 3,
      },
      {
        id: 'mod_med_records',
        name: 'Clinical Records & Visit Summaries',
        category: 'data',
        priority: 'required',
        rationale: 'Presents diagnoses, lab trends, and visit history in a calm, scannable layout.',
        linkedVariantIds: ['table-key-value-spec', 'table-clean-hairline'],
        linkedEntities: ['Patient', 'ClinicalRecord'],
        phase: 3,
      },
      {
        id: 'mod_med_privacy',
        name: 'Privacy Consent, Audit & Account Deletion',
        category: 'ops',
        priority: 'required',
        rationale: 'Healthcare apps require explicit consent logs, policy disclosures, and erasure handling.',
        linkedVariantIds: ['auth-account-deletion', 'sec-cookie-privacy'],
        linkedEntities: ['ConsentRecord', 'AuditLog'],
        phase: 4,
      },
      {
        id: 'mod_med_inbox',
        name: 'Secure Care Team Messaging',
        category: 'workflow',
        priority: 'recommended',
        rationale: 'Handles follow-up questions and lab notifications without exposing raw email threads.',
        linkedVariantIds: ['app-activity-inbox', 'notif-toast-stack'],
        linkedEntities: ['Message'],
        phase: 3,
      },
      {
        id: 'mod_med_docs',
        name: 'Insurance & Lab Document Vault',
        category: 'data',
        priority: 'optional',
        rationale: 'Stores uploaded referrals, PDFs, and insurance cards with preview and retention limits.',
        linkedVariantIds: ['app-file-manager', 'form-file-dropzone'],
        phase: 3,
      },
    ],
  },
  {
    domainId: 'ecommerce',
    applicationType: 'E-Commerce Storefront & Order Platform',
    targetAudience: 'Shoppers, merchandisers, and fulfillment operators',
    keywords: [
      { term: 'ecommerce', weight: 6 },
      { term: 'e-commerce', weight: 6 },
      { term: 'store', weight: 4 },
      { term: 'shop', weight: 4 },
      { term: 'checkout', weight: 5 },
      { term: 'cart', weight: 5 },
      { term: 'product catalog', weight: 5 },
      { term: 'marketplace', weight: 5 },
      { term: 'merchant', weight: 4 },
    ],
    userRoles: ['Shopper', 'Store Manager', 'Fulfillment Staff', 'Admin'],
    coreWorkflows: [
      'Browse, filter, and compare products quickly on mobile and desktop',
      'Add variants to cart and complete idempotent server-verified checkout',
      'Manage inventory, orders, refunds, and shipping notifications',
    ],
    recommendedPersonalityId: 'editorial-swiss',
    recommendedNavigationId: 'nav-mega-menu',
    modules: [
      {
        id: 'mod_eco_catalog',
        name: 'Product Catalog & Filtering',
        category: 'core',
        priority: 'required',
        rationale: 'Drives discovery with responsive cards, facets, and clear pricing hierarchy.',
        linkedVariantIds: ['hero-asymmetric-split', 'form-filter-toolbar', 'card-editorial-media'],
        linkedEntities: ['Product', 'Variant'],
        phase: 3,
      },
      {
        id: 'mod_eco_checkout',
        name: 'Cart & Server-Verified Checkout',
        category: 'workflow',
        priority: 'required',
        rationale: 'Prevents price tampering and duplicate charges via idempotent order creation.',
        linkedVariantIds: ['app-ecommerce-checkout', 'form-multi-step-wizard'],
        linkedEntities: ['Cart', 'Order', 'Payment'],
        phase: 3,
      },
      {
        id: 'mod_eco_orders',
        name: 'Order & Fulfillment Console',
        category: 'ops',
        priority: 'required',
        rationale: 'Tracks packing, shipment updates, returns, and customer receipts.',
        linkedVariantIds: ['table-interactive-actions', 'badge-status-dot'],
        linkedEntities: ['Shipment', 'Refund'],
        phase: 3,
      },
      {
        id: 'mod_eco_auth',
        name: 'Customer Accounts & Privacy',
        category: 'auth',
        priority: 'recommended',
        rationale: 'Supports saved addresses, order history, and GDPR account deletion.',
        linkedVariantIds: ['auth-sign-in', 'auth-account-deletion'],
        phase: 2,
      },
      {
        id: 'mod_eco_analytics',
        name: 'Conversion & Revenue Analytics',
        category: 'data',
        priority: 'optional',
        rationale: 'Monitors AOV, cart drop-off, and top-performing SKUs.',
        linkedVariantIds: ['chart-animated-area', 'card-feature-metric'],
        phase: 4,
      },
    ],
  },
  {
    domainId: 'project-mgmt',
    applicationType: 'Collaborative Project Management Platform',
    targetAudience: 'Product teams, engineers, designers, and delivery managers',
    keywords: [
      { term: 'project management', weight: 6 },
      { term: 'kanban', weight: 6 },
      { term: 'tasks', weight: 4 },
      { term: 'roadmap', weight: 5 },
      { term: 'sprint', weight: 5 },
      { term: 'issue tracker', weight: 5 },
      { term: 'collaboration', weight: 4 },
      { term: 'team', weight: 2 },
    ],
    userRoles: ['Workspace Owner', 'Project Lead', 'Member', 'Guest'],
    coreWorkflows: [
      'Create workspaces, projects, and milestone backlogs',
      'Move tasks through Kanban states with clear ownership and due dates',
      'Review sprint velocity, blockers, and team activity streams',
    ],
    recommendedPersonalityId: 'precision-minimal',
    recommendedNavigationId: 'nav-workspace-switcher',
    defaultMultiTenant: true,
    modules: [
      {
        id: 'mod_pm_board',
        name: 'Task Board & List Views',
        category: 'core',
        priority: 'required',
        rationale: 'Lets teams organize and update work status fluidly across Kanban and table layouts.',
        linkedVariantIds: ['app-kanban-board', 'table-interactive-actions'],
        linkedEntities: ['Project', 'Task', 'Status'],
        phase: 3,
      },
      {
        id: 'mod_pm_auth',
        name: 'Workspace Auth & Team Roles',
        category: 'auth',
        priority: 'required',
        rationale: 'Isolates projects per workspace with owner, member, and guest permissions.',
        linkedVariantIds: ['auth-sign-in', 'auth-onboarding-wizard'],
        linkedEntities: ['Workspace', 'Membership'],
        phase: 2,
      },
      {
        id: 'mod_pm_cmd',
        name: 'Command Palette & Keyboard Flow',
        category: 'ux',
        priority: 'recommended',
        rationale: 'Dramatically speeds up task creation, filtering, and switching for daily users.',
        linkedVariantIds: ['modal-command-palette'],
        phase: 2,
      },
      {
        id: 'mod_pm_analytics',
        name: 'Delivery Analytics & Insights',
        category: 'data',
        priority: 'recommended',
        rationale: 'Surfaces cycle time, completion velocity, and overdue bottlenecks.',
        linkedVariantIds: ['app-analytics-charts', 'chart-grouped-bar'],
        phase: 3,
      },
      {
        id: 'mod_pm_calendar',
        name: 'Milestone Calendar & Deadlines',
        category: 'ux',
        priority: 'optional',
        rationale: 'Complements task boards when teams schedule releases against hard dates.',
        linkedVariantIds: ['app-calendar-schedule'],
        phase: 3,
      },
    ],
  },
  {
    domainId: 'crm',
    applicationType: 'CRM & Sales Pipeline Workspace',
    targetAudience: 'Account executives, SDRs, and revenue operations teams',
    keywords: [
      { term: 'crm', weight: 6 },
      { term: 'sales', weight: 5 },
      { term: 'pipeline', weight: 5 },
      { term: 'leads', weight: 4 },
      { term: 'deals', weight: 4 },
      { term: 'customers', weight: 3 },
      { term: 'contacts', weight: 3 },
    ],
    userRoles: ['Sales Rep', 'Sales Manager', 'RevOps Admin'],
    coreWorkflows: [
      'Capture leads, enrich contacts, and assign deal ownership',
      'Advance opportunities across customizable pipeline stages',
      'Track follow-up inbox, forecasts, and closed-won conversion',
    ],
    recommendedPersonalityId: 'precision-minimal',
    recommendedNavigationId: 'nav-sidebar-collapsible',
    defaultMultiTenant: true,
    modules: [
      {
        id: 'mod_crm_pipeline',
        name: 'Deal Pipeline Board',
        category: 'core',
        priority: 'required',
        rationale: 'Visualizes deal stages, values, and close dates at a glance.',
        linkedVariantIds: ['app-kanban-board', 'card-feature-metric'],
        linkedEntities: ['Deal', 'Stage'],
        phase: 3,
      },
      {
        id: 'mod_crm_contacts',
        name: 'Accounts & Contact Directory',
        category: 'data',
        priority: 'required',
        rationale: 'Centralizes organizations, touchpoints, and searchable relationship history.',
        linkedVariantIds: ['table-interactive-actions', 'form-filter-toolbar'],
        linkedEntities: ['Account', 'Contact'],
        phase: 3,
      },
      {
        id: 'mod_crm_auth',
        name: 'Team Authentication & Territory Access',
        category: 'auth',
        priority: 'required',
        rationale: 'Controls visibility across sales pods, managers, and executive views.',
        linkedVariantIds: ['auth-sign-in'],
        phase: 2,
      },
      {
        id: 'mod_crm_inbox',
        name: 'Activity Timeline & Follow-Up Inbox',
        category: 'workflow',
        priority: 'recommended',
        rationale: 'Prevents stalled deals with clear reminders and chronological touchpoint logs.',
        linkedVariantIds: ['app-activity-inbox', 'notif-toast-stack'],
        phase: 3,
      },
      {
        id: 'mod_crm_forecast',
        name: 'Revenue Forecast Charts',
        category: 'data',
        priority: 'optional',
        rationale: 'Summarizes weighted pipeline and quota attainment.',
        linkedVariantIds: ['chart-animated-area'],
        phase: 4,
      },
    ],
  },
  {
    domainId: 'erp',
    applicationType: 'Enterprise Resource & Operations System',
    targetAudience: 'Operations leaders, procurement, inventory, and finance teams',
    keywords: [
      { term: 'erp', weight: 6 },
      { term: 'procurement', weight: 5 },
      { term: 'inventory', weight: 5 },
      { term: 'purchase order', weight: 5 },
      { term: 'supply chain', weight: 5 },
      { term: 'warehouse', weight: 4 },
    ],
    userRoles: ['Operations Manager', 'Procurement Officer', 'Finance Controller', 'Admin'],
    coreWorkflows: [
      'Raise, approve, and audit purchase orders with role separation',
      'Track SKU inventory levels, suppliers, and fulfillment exceptions',
      'Monitor unit costs, margin variance, and operational KPIs',
    ],
    recommendedPersonalityId: 'enterprise-clarity',
    recommendedNavigationId: 'nav-double-tier',
    defaultMultiTenant: true,
    modules: [
      {
        id: 'mod_erp_orders',
        name: 'Purchase Order & Approval Workflows',
        category: 'core',
        priority: 'required',
        rationale: 'Prevents unauthorized spend with auditable multi-stage approvals.',
        linkedVariantIds: ['table-zebra-dense', 'modal-centered-confirm'],
        linkedEntities: ['PurchaseOrder', 'Vendor'],
        phase: 3,
      },
      {
        id: 'mod_erp_inventory',
        name: 'Inventory & Warehouse Ledger',
        category: 'data',
        priority: 'required',
        rationale: 'Reconciles stock movements and triggers low-stock reorder alerts.',
        linkedVariantIds: ['table-interactive-actions', 'badge-status-dot'],
        linkedEntities: ['InventoryItem', 'Warehouse'],
        phase: 3,
      },
      {
        id: 'mod_erp_auth',
        name: 'RBAC & Audit Governance',
        category: 'auth',
        priority: 'required',
        rationale: 'Separates requester, approver, and finance reconciliation roles.',
        linkedVariantIds: ['auth-passkey-mfa'],
        phase: 2,
      },
      {
        id: 'mod_erp_kpi',
        name: 'Operations KPI Dashboards',
        category: 'data',
        priority: 'recommended',
        rationale: 'Surfaces lead times, stock turns, and supplier SLA trends.',
        linkedVariantIds: ['chart-grouped-bar', 'card-feature-metric'],
        phase: 3,
      },
    ],
  },
  {
    domainId: 'social',
    applicationType: 'Community & Social Network Platform',
    targetAudience: 'Community members, creators, and moderators',
    keywords: [
      { term: 'social', weight: 6 },
      { term: 'community', weight: 5 },
      { term: 'feed', weight: 4 },
      { term: 'forum', weight: 5 },
      { term: 'creator', weight: 4 },
      { term: 'messaging', weight: 4 },
    ],
    userRoles: ['Member', 'Creator', 'Moderator', 'Admin'],
    coreWorkflows: [
      'Publish posts, react, comment, and discover curated communities',
      'Receive real-time replies, mentions, and moderation alerts',
      'Report unsafe content and manage profile privacy controls',
    ],
    recommendedPersonalityId: 'soft-organic',
    recommendedNavigationId: 'nav-floating-pill',
    modules: [
      {
        id: 'mod_soc_feed',
        name: 'Content Feed & Discovery',
        category: 'core',
        priority: 'required',
        rationale: 'Structures posts, media, and author context cleanly without visual overload.',
        linkedVariantIds: ['card-editorial-media', 'card-horizontal-row'],
        linkedEntities: ['Post', 'Comment'],
        phase: 3,
      },
      {
        id: 'mod_soc_auth',
        name: 'Member Onboarding & Privacy',
        category: 'auth',
        priority: 'required',
        rationale: 'Supports smooth sign-up, handle selection, and real account erasure.',
        linkedVariantIds: ['auth-onboarding-wizard', 'auth-account-deletion'],
        phase: 2,
      },
      {
        id: 'mod_soc_inbox',
        name: 'Notifications & Activity Inbox',
        category: 'workflow',
        priority: 'recommended',
        rationale: 'Keeps members engaged with grouped replies and moderation updates.',
        linkedVariantIds: ['app-activity-inbox', 'notif-toast-stack'],
        phase: 3,
      },
      {
        id: 'mod_soc_mod',
        name: 'Moderation & Report Queue',
        category: 'ops',
        priority: 'optional',
        rationale: 'Equips moderators to review flagged posts with audit history.',
        linkedVariantIds: ['table-interactive-actions'],
        phase: 4,
      },
    ],
  },
  {
    domainId: 'real-estate',
    applicationType: 'Real Estate & Property Management Platform',
    targetAudience: 'Buyers, tenants, property managers, and agents',
    keywords: [
      { term: 'real estate', weight: 6 },
      { term: 'property', weight: 5 },
      { term: 'rental', weight: 5 },
      { term: 'tenant', weight: 5 },
      { term: 'lease', weight: 5 },
      { term: 'listing', weight: 4 },
    ],
    userRoles: ['Seeker / Tenant', 'Agent', 'Property Manager', 'Admin'],
    coreWorkflows: [
      'Filter listings by location, price, bedrooms, and availability',
      'Schedule property viewings and manage tenant applications',
      'Track leases, documents, and maintenance requests',
    ],
    recommendedPersonalityId: 'editorial-swiss',
    recommendedNavigationId: 'nav-minimal-top',
    modules: [
      {
        id: 'mod_re_listings',
        name: 'Property Listings & Search Filters',
        category: 'core',
        priority: 'required',
        rationale: 'High-clarity cards and fast filters help users evaluate properties quickly.',
        linkedVariantIds: ['card-editorial-media', 'form-filter-toolbar'],
        linkedEntities: ['Property', 'Listing'],
        phase: 3,
      },
      {
        id: 'mod_re_viewings',
        name: 'Viewing Scheduler',
        category: 'workflow',
        priority: 'required',
        rationale: 'Eliminates back-and-forth when booking tours and inspections.',
        linkedVariantIds: ['app-calendar-schedule'],
        linkedEntities: ['Viewing'],
        phase: 3,
      },
      {
        id: 'mod_re_docs',
        name: 'Lease & Inspection Documents',
        category: 'data',
        priority: 'recommended',
        rationale: 'Keeps signed leases, receipts, and disclosures organized per unit.',
        linkedVariantIds: ['app-file-manager'],
        phase: 3,
      },
      {
        id: 'mod_re_auth',
        name: 'Accounts & Role Portals',
        category: 'auth',
        priority: 'required',
        rationale: 'Separates public browsing from tenant and landlord data.',
        linkedVariantIds: ['auth-sign-in'],
        phase: 2,
      },
    ],
  },
  {
    domainId: 'travel',
    applicationType: 'Travel Booking & Itinerary Platform',
    targetAudience: 'Travelers, hosts, and booking operations staff',
    keywords: [
      { term: 'travel', weight: 6 },
      { term: 'booking', weight: 5 },
      { term: 'itinerary', weight: 5 },
      { term: 'hotel', weight: 5 },
      { term: 'flight', weight: 5 },
      { term: 'tourism', weight: 4 },
    ],
    userRoles: ['Traveler', 'Host / Partner', 'Support Agent'],
    coreWorkflows: [
      'Search destinations by dates, guests, and budget constraints',
      'Compare options, finalize bookings, and manage itineraries',
      'Handle cancellations, refunds, and travel alerts clearly',
    ],
    recommendedPersonalityId: 'soft-organic',
    recommendedNavigationId: 'nav-centered-brand',
    modules: [
      {
        id: 'mod_trv_search',
        name: 'Search & Date Range Picker',
        category: 'core',
        priority: 'required',
        rationale: 'Date availability and transparent pricing are central to booking confidence.',
        linkedVariantIds: ['hero-asymmetric-split', 'form-date-range', 'card-editorial-media'],
        linkedEntities: ['Listing', 'Booking'],
        phase: 3,
      },
      {
        id: 'mod_trv_checkout',
        name: 'Booking & Cancellation Flow',
        category: 'workflow',
        priority: 'required',
        rationale: 'Clearly displays policies, totals, and idempotent payment confirmation.',
        linkedVariantIds: ['form-multi-step-wizard', 'modal-centered-confirm'],
        phase: 3,
      },
      {
        id: 'mod_trv_calendar',
        name: 'Itinerary Timeline',
        category: 'ux',
        priority: 'recommended',
        rationale: 'Presents check-ins, flights, and reminders chronologically.',
        linkedVariantIds: ['app-calendar-schedule'],
        phase: 3,
      },
      {
        id: 'mod_trv_auth',
        name: 'Traveler Account & Privacy',
        category: 'auth',
        priority: 'required',
        rationale: 'Protects passport/billing metadata and enables deletion requests.',
        linkedVariantIds: ['auth-sign-in', 'auth-account-deletion'],
        phase: 2,
      },
    ],
  },
  {
    domainId: 'logistics',
    applicationType: 'Logistics, Fleet & Shipment Tracker',
    targetAudience: 'Dispatchers, drivers, warehouse teams, and enterprise shippers',
    keywords: [
      { term: 'logistics', weight: 6 },
      { term: 'shipping', weight: 5 },
      { term: 'shipment', weight: 5 },
      { term: 'fleet', weight: 5 },
      { term: 'delivery', weight: 4 },
      { term: 'dispatch', weight: 5 },
      { term: 'tracking', weight: 4 },
    ],
    userRoles: ['Dispatcher', 'Driver', 'Customer', 'Ops Admin'],
    coreWorkflows: [
      'Create manifests, assign carriers, and update delivery milestones',
      'Spot delayed shipments, exceptions, and SLA breaches immediately',
      'Provide public or authenticated shipment status views',
    ],
    recommendedPersonalityId: 'enterprise-clarity',
    recommendedNavigationId: 'nav-icon-rail',
    modules: [
      {
        id: 'mod_log_table',
        name: 'Shipment Tracking Table',
        category: 'core',
        priority: 'required',
        rationale: 'High-density sortable table keeps dispatchers focused on status exceptions.',
        linkedVariantIds: ['table-zebra-dense', 'badge-status-dot', 'form-filter-toolbar'],
        linkedEntities: ['Shipment', 'Carrier', 'Event'],
        phase: 3,
      },
      {
        id: 'mod_log_alerts',
        name: 'Delay & SLA Exception Alerts',
        category: 'workflow',
        priority: 'recommended',
        rationale: 'Highlights stuck deliveries before customers escalate.',
        linkedVariantIds: ['notif-inline-banner', 'notif-toast-stack'],
        phase: 3,
      },
      {
        id: 'mod_log_auth',
        name: 'Role Auth & Carrier Scopes',
        category: 'auth',
        priority: 'required',
        rationale: 'Restricts route manifests to authorized staff and assigned drivers.',
        linkedVariantIds: ['auth-sign-in'],
        phase: 2,
      },
      {
        id: 'mod_log_metrics',
        name: 'Fleet & On-Time Analytics',
        category: 'data',
        priority: 'optional',
        rationale: 'Visualizes on-time delivery %, transit time, and carrier costs.',
        linkedVariantIds: ['chart-grouped-bar'],
        phase: 4,
      },
    ],
  },
  {
    domainId: 'church',
    applicationType: 'Church & Community Ministry Platform',
    targetAudience: 'Pastors, ministry leaders, volunteers, and congregation members',
    keywords: [
      { term: 'church', weight: 6 },
      { term: 'ministry', weight: 6 },
      { term: 'congregation', weight: 6 },
      { term: 'sermon', weight: 5 },
      { term: 'tithe', weight: 5 },
      { term: 'parish', weight: 5 },
    ],
    userRoles: ['Admin', 'Pastor / Leader', 'Volunteer', 'Member'],
    coreWorkflows: [
      'Manage member directory, households, and small group participation',
      'Schedule services, volunteer rosters, and community events',
      'Track attendance, announcements, and optional giving ledgers',
    ],
    recommendedPersonalityId: 'clearspace-calm',
    recommendedNavigationId: 'nav-sidebar-collapsible',
    modules: [
      {
        id: 'mod_ch_members',
        name: 'Member & Household Directory',
        category: 'core',
        priority: 'required',
        rationale: 'Organizes contact info, attendance, and pastoral care notes respectfully.',
        linkedVariantIds: ['table-clean-hairline', 'form-clean-stacked'],
        linkedEntities: ['Member', 'Household', 'Group'],
        phase: 3,
      },
      {
        id: 'mod_ch_events',
        name: 'Service Calendar & Volunteers',
        category: 'workflow',
        priority: 'required',
        rationale: 'Simplifies event RSVPs and Sunday volunteer scheduling.',
        linkedVariantIds: ['app-calendar-schedule', 'card-horizontal-row'],
        linkedEntities: ['Event', 'Assignment'],
        phase: 3,
      },
      {
        id: 'mod_ch_auth',
        name: 'Privacy & Role Access',
        category: 'auth',
        priority: 'required',
        rationale: 'Protects private member details and counseling records.',
        linkedVariantIds: ['auth-sign-in', 'auth-account-deletion'],
        phase: 2,
      },
      {
        id: 'mod_ch_giving',
        name: 'Giving & Contribution Ledger',
        category: 'data',
        priority: 'optional',
        rationale: 'Adds transparent receipt tracking when online or recorded giving is needed.',
        linkedVariantIds: ['app-fintech-ledger'],
        phase: 3,
      },
    ],
  },
  {
    domainId: 'devtools',
    applicationType: 'Developer Tooling & Platform Console',
    targetAudience: 'Software engineers, SREs, and platform teams',
    keywords: [
      { term: 'devtools', weight: 6 },
      { term: 'developer tool', weight: 6 },
      { term: 'cli', weight: 5 },
      { term: 'api platform', weight: 5 },
      { term: 'sdk', weight: 5 },
      { term: 'observability', weight: 5 },
      { term: 'deployment', weight: 4 },
      { term: 'monitoring', weight: 4 },
    ],
    userRoles: ['Developer', 'Maintainer', 'Org Admin'],
    coreWorkflows: [
      'Provision API keys, environments, and project configurations quickly',
      'Inspect deployments, logs, latency charts, and error spikes',
      'Navigate rapidly via keyboard command palette and clear docs',
    ],
    recommendedPersonalityId: 'technical-dark',
    recommendedNavigationId: 'nav-command-bar',
    defaultMultiTenant: true,
    modules: [
      {
        id: 'mod_dev_console',
        name: 'Telemetry & Deployment Dashboard',
        category: 'core',
        priority: 'required',
        rationale: 'Gives engineers fast visual feedback on builds, latency, and failures.',
        linkedVariantIds: ['app-analytics-charts', 'chart-sparkline-wall', 'table-zebra-dense'],
        linkedEntities: ['Project', 'Deployment', 'ApiKey'],
        phase: 3,
      },
      {
        id: 'mod_dev_cmd',
        name: 'Command Palette & Shortcuts',
        category: 'ux',
        priority: 'required',
        rationale: 'Developers expect keyboard-first navigation across environments and logs.',
        linkedVariantIds: ['modal-command-palette'],
        phase: 2,
      },
      {
        id: 'mod_dev_auth',
        name: 'SSO / Passkeys & Scoped Tokens',
        category: 'auth',
        priority: 'required',
        rationale: 'Secures production environments and granular CI token scopes.',
        linkedVariantIds: ['auth-passkey-mfa', 'form-split-settings'],
        phase: 2,
      },
      {
        id: 'mod_dev_errors',
        name: 'Empty & Error Recovery States',
        category: 'ux',
        priority: 'recommended',
        rationale: 'Actionable diagnostics beat blank screens when builds or requests fail.',
        linkedVariantIds: ['state-error-recovery', 'state-empty-canvas'],
        phase: 4,
      },
    ],
  },
  {
    domainId: 'ai-app',
    applicationType: 'AI Assistant & Agentic Workspace',
    targetAudience: 'Knowledge workers, builders, and technical operators',
    keywords: [
      { term: 'ai app', weight: 6 },
      { term: 'ai assistant', weight: 6 },
      { term: 'chatbot', weight: 5 },
      { term: 'copilot', weight: 5 },
      { term: 'agent', weight: 4 },
      { term: 'prompt', weight: 4 },
      { term: 'llm', weight: 6 },
      { term: 'rag', weight: 5 },
    ],
    userRoles: ['End User', 'Prompt Engineer', 'Workspace Admin'],
    coreWorkflows: [
      'Start conversations with structured context, files, and prompt controls',
      'Inspect streaming output, citations, tool calls, and retry gracefully',
      'Manage history, privacy disclosures, and usage boundaries',
    ],
    recommendedPersonalityId: 'precision-minimal',
    recommendedNavigationId: 'nav-sidebar-collapsible',
    modules: [
      {
        id: 'mod_ai_chat',
        name: 'Streaming AI Conversation Studio',
        category: 'core',
        priority: 'required',
        rationale: 'Balances readable responses, inline citations, and clear follow-up inputs.',
        linkedVariantIds: ['app-ai-chat', 'hero-command-input'],
        linkedEntities: ['Conversation', 'Message'],
        phase: 3,
      },
      {
        id: 'mod_ai_files',
        name: 'Context & Document Library',
        category: 'data',
        priority: 'recommended',
        rationale: 'Lets users attach, inspect, and prune reference sources cleanly.',
        linkedVariantIds: ['app-file-manager', 'form-file-dropzone'],
        phase: 3,
      },
      {
        id: 'mod_ai_auth',
        name: 'Accounts, Data Controls & Privacy',
        category: 'auth',
        priority: 'required',
        rationale: 'Users need explicit clarity on third-party model vendors and data deletion.',
        linkedVariantIds: ['auth-sign-in', 'auth-account-deletion'],
        phase: 2,
      },
      {
        id: 'mod_ai_errors',
        name: 'Fallback, Retry & Rate-Limit UX',
        category: 'ux',
        priority: 'recommended',
        rationale: 'AI endpoints timeout and throttle; calm recovery UI prevents frustration.',
        linkedVariantIds: ['state-error-recovery', 'notif-inline-banner'],
        phase: 4,
      },
    ],
  },
  {
    domainId: 'editorial',
    applicationType: 'Editorial Publication & Marketing Site',
    targetAudience: 'Readers, prospective customers, and content editors',
    keywords: [
      { term: 'editorial', weight: 6 },
      { term: 'blog', weight: 5 },
      { term: 'magazine', weight: 6 },
      { term: 'landing page', weight: 5 },
      { term: 'portfolio', weight: 4 },
      { term: 'publication', weight: 5 },
      { term: 'newsletter', weight: 4 },
      { term: 'website', weight: 3 },
    ],
    userRoles: ['Reader', 'Editor', 'Author'],
    coreWorkflows: [
      'Present a strong visual hierarchy and effortless long-form reading',
      'Discover stories, case studies, or product highlights quickly',
      'Capture newsletter sign-ups and contact inquiries with minimal friction',
    ],
    recommendedPersonalityId: 'editorial-swiss',
    recommendedNavigationId: 'nav-sticky-editorial',
    modules: [
      {
        id: 'mod_ed_hero',
        name: 'Editorial Hero & Storytelling Sections',
        category: 'core',
        priority: 'required',
        rationale: 'Strong typography and restrained pacing establish authority immediately.',
        linkedVariantIds: ['hero-editorial-type', 'card-editorial-media'],
        phase: 3,
      },
      {
        id: 'mod_ed_capture',
        name: 'Newsletter & Inquiry Capture',
        category: 'workflow',
        priority: 'recommended',
        rationale: 'Turns engaged readers into subscribers without aggressive popups.',
        linkedVariantIds: ['form-inline-capture', 'footer-multi-column'],
        phase: 3,
      },
      {
        id: 'mod_ed_faq',
        name: 'FAQ & Privacy Notice',
        category: 'ops',
        priority: 'recommended',
        rationale: 'Answers reader questions transparently and honors cookie/privacy expectations.',
        linkedVariantIds: ['sec-faq-accordion', 'sec-cookie-privacy'],
        phase: 4,
      },
    ],
  },
  {
    domainId: 'saas',
    applicationType: 'B2B SaaS Web Application',
    targetAudience: 'Teams and operators managing recurring digital workflows',
    keywords: [
      { term: 'saas', weight: 6 },
      { term: 'b2b', weight: 5 },
      { term: 'subscription', weight: 4 },
      { term: 'analytics', weight: 4 },
      { term: 'dashboard', weight: 3 },
      { term: 'platform', weight: 2 },
      { term: 'workspace', weight: 3 },
    ],
    userRoles: ['Workspace Owner', 'Admin', 'Team Member', 'Viewer'],
    coreWorkflows: [
      'Onboard new workspaces with guided setup and clear empty states',
      'Configure records, settings, and team permissions smoothly',
      'Monitor key metrics, alerts, and subscription usage',
    ],
    recommendedPersonalityId: 'clearspace-calm',
    recommendedNavigationId: 'nav-sidebar-collapsible',
    defaultMultiTenant: true,
    modules: [
      {
        id: 'mod_saas_auth',
        name: 'Authentication & Onboarding Flow',
        category: 'auth',
        priority: 'required',
        rationale: 'Guides new customers cleanly from sign-up into their first productive outcome.',
        linkedVariantIds: ['auth-sign-in', 'auth-onboarding-wizard'],
        linkedEntities: ['User', 'Workspace'],
        phase: 2,
      },
      {
        id: 'mod_saas_dash',
        name: 'Core Analytics Dashboard',
        category: 'core',
        priority: 'required',
        rationale: 'Gives users an immediate summary of status, trends, and next actions.',
        linkedVariantIds: ['app-analytics-charts', 'card-feature-metric', 'chart-animated-area'],
        linkedEntities: ['MetricSnapshot'],
        phase: 3,
      },
      {
        id: 'mod_saas_data',
        name: 'Primary Data Table & Filters',
        category: 'data',
        priority: 'required',
        rationale: 'Supports search, sorting, bulk actions, and clean empty states.',
        linkedVariantIds: ['table-interactive-actions', 'form-filter-toolbar', 'state-empty-canvas'],
        linkedEntities: ['Project'],
        phase: 3,
      },
      {
        id: 'mod_saas_pricing',
        name: 'Pricing Plans & Settings',
        category: 'workflow',
        priority: 'recommended',
        rationale: 'Communicates tiers transparently and organizes account configuration cleanly.',
        linkedVariantIds: ['card-pricing-tier', 'form-split-settings'],
        linkedEntities: ['Subscription'],
        phase: 3,
      },
      {
        id: 'mod_saas_privacy',
        name: 'Privacy, GDPR Hard-Delete & Error States',
        category: 'ops',
        priority: 'recommended',
        rationale: 'Reduces legal exposure and handles unexpected failures gracefully.',
        linkedVariantIds: ['auth-account-deletion', 'state-error-recovery'],
        phase: 4,
      },
    ],
  },
];

function detectTrait(text: string, pattern: RegExp): boolean {
  return pattern.test(text);
}

export function analyzeProjectIdea(
  rawIdea: string,
  existingProject?: ProjectRecord,
): BlueprintPlan {
  const ideaStatement =
    rawIdea.trim() || existingProject?.description?.trim() || 'A modern web application workspace';
  const haystack = `${ideaStatement} ${existingProject?.name ?? ''} ${existingProject?.metadata.domain ?? ''}`.toLowerCase();

  let bestTemplate = DOMAIN_TEMPLATES.find((t) => t.domainId === 'saas') ?? DOMAIN_TEMPLATES[DOMAIN_TEMPLATES.length - 1];
  let bestScore = 0;

  for (const template of DOMAIN_TEMPLATES) {
    let score = 0;
    for (const kw of template.keywords) {
      if (haystack.includes(kw.term)) {
        score += kw.weight;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTemplate = template;
    }
  }

  const confidenceScore = Math.min(98, Math.max(58, bestScore === 0 ? 60 : 62 + bestScore * 3));

  const offlineFirst = detectTrait(
    haystack,
    /\b(offline|local-first|local first|desktop|indexeddb|sqlite|no internet|on-device)\b/i,
  );
  const realtimeNeeded = detectTrait(
    haystack,
    /\b(real-time|realtime|live|chat|collaborative|collaboration|multiplayer|dispatch|notifications?|websocket|stream|streaming)\b/i,
  );
  const multiTenant =
    Boolean(bestTemplate.defaultMultiTenant) ||
    detectTrait(
      haystack,
      /\b(multi-tenant|multitenant|workspaces?|organizations?|organisations?|teams?|enterprise|b2b|agency|universities|schools|clinics)\b/i,
    );

  const modules: BlueprintModuleDecision[] = bestTemplate.modules.map((m) => ({
    ...m,
    linkedVariantIds: [...m.linkedVariantIds],
    linkedEntities: m.linkedEntities ? [...m.linkedEntities] : undefined,
    accepted: m.priority !== 'optional',
  }));

  const hasModule = (id: string) => modules.some((m) => m.id === id);

  if (offlineFirst && !hasModule('mod_trait_offline')) {
    modules.push({
      id: 'mod_trait_offline',
      name: 'Offline-First Storage & Sync Queue',
      category: 'data',
      priority: 'required',
      rationale:
        'Detected offline/local-first intent. Store state in IndexedDB or SQLite and surface sync status clearly.',
      accepted: true,
      linkedVariantIds: ['state-offline-sync'],
      linkedEntities: ['SyncQueue'],
      phase: 2,
    });
  }

  if (realtimeNeeded && !modules.some((m) => m.name.toLowerCase().includes('notification') || m.name.toLowerCase().includes('inbox'))) {
    modules.push({
      id: 'mod_trait_realtime',
      name: 'Real-Time Event & Notification Stream',
      category: 'workflow',
      priority: 'recommended',
      rationale:
        'Detected live/collaborative workflows. Provide optimistic updates, presence cues, and non-blocking toasts.',
      accepted: true,
      linkedVariantIds: ['notif-toast-stack', 'app-activity-inbox'],
      linkedEntities: ['EventStream'],
      phase: 3,
    });
  }

  if (multiTenant && !modules.some((m) => m.name.toLowerCase().includes('rbac') || m.name.toLowerCase().includes('workspace'))) {
    modules.push({
      id: 'mod_trait_multitenant',
      name: 'Multi-Tenant Workspace & RBAC Isolation',
      category: 'auth',
      priority: 'recommended',
      rationale:
        'Multiple organizations or role tiers share this platform. Enforce tenant scoping on every query and route.',
      accepted: true,
      linkedVariantIds: ['auth-passkey-mfa'],
      linkedEntities: ['Workspace', 'Membership'],
      phase: 2,
    });
  }

  if (
    bestTemplate.defaultComplianceSensitive &&
    !modules.some((m) => m.linkedVariantIds?.includes('auth-account-deletion'))
  ) {
    modules.push({
      id: 'mod_trait_privacy',
      name: 'Privacy, GDPR Hard-Delete & Audit Trail',
      category: 'ops',
      priority: 'recommended',
      rationale:
        'Domain handles sensitive personal or financial records. Include cascading deletion and audit logging.',
      accepted: true,
      linkedVariantIds: ['auth-account-deletion'],
      linkedEntities: ['AuditLog'],
      phase: 4,
    });
  }

  // Always include foundational shell & quality cues
  if (!modules.some((m) => m.linkedVariantIds?.includes('btn-solid-primary'))) {
    modules.unshift({
      id: 'mod_foundation_tokens',
      name: 'Design Tokens & Base Component Kit',
      category: 'core',
      priority: 'required',
      rationale: 'Establishes consistent spacing, typography, color contrast, and primary actions before building screens.',
      accepted: true,
      linkedVariantIds: ['btn-solid-primary', 'badge-tonal-pill'],
      phase: 1,
    });
  }

  return {
    ideaStatement,
    inferredDomainId: bestTemplate.domainId,
    applicationType: bestTemplate.applicationType,
    confidenceScore,
    targetAudience: existingProject?.metadata.audience?.trim() || bestTemplate.targetAudience,
    userRoles:
      existingProject?.metadata.userRoles && existingProject.metadata.userRoles.length > 0
        ? [...existingProject.metadata.userRoles]
        : [...bestTemplate.userRoles],
    coreWorkflows: [...bestTemplate.coreWorkflows],
    modules,
    recommendedPersonalityId: bestTemplate.recommendedPersonalityId,
    recommendedNavigationId: offlineFirst
      ? 'nav-sidebar-collapsible'
      : bestTemplate.recommendedNavigationId,
    offlineFirst,
    realtimeNeeded,
    multiTenant,
    generatedAt: Date.now(),
  };
}

export interface JourneyStageStatus {
  id: 'describe' | 'architecture' | 'visual' | 'compose' | 'validate' | 'initialize';
  label: string;
  targetTime: string;
  targetSection: StudioSection;
  done: boolean;
}

export function computeJourneyProgress(
  project: ProjectRecord,
  options?: { errorCount?: number; hciScore?: number; hasSavedSnapshot?: boolean },
): {
  stages: JourneyStageStatus[];
  completedCount: number;
  total: number;
} {
  const nonNavCategoriesWithSelection = Object.values(project.selectedComponents).filter(
    (list) => list.length > 0,
  ).length;

  const describeDone = Boolean(
    project.blueprint ||
      (project.description.trim().length > 12 && (project.metadata.userRoles?.length ?? 0) > 0),
  );
  const architectureDone = Boolean(
    project.blueprint?.appliedAt ||
      (project.architectureConfig.schemaEntities.length > 0 &&
        project.architectureConfig.apiEndpoints.length > 0),
  );
  const visualDone = Boolean(
    project.designIdentity.personalityId && project.designIdentity.palette.accent,
  );
  const composeDone =
    project.selectedNavigation !== null && nonNavCategoriesWithSelection >= 3;
  const validateDone =
    options?.errorCount !== undefined && options?.hciScore !== undefined
      ? options.errorCount === 0 && options.hciScore >= 75
      : Boolean(project.blueprint?.appliedAt && composeDone);
  const initializeDone = Boolean(
    options?.hasSavedSnapshot || (project.blueprint?.appliedAt && validateDone),
  );

  const stages: JourneyStageStatus[] = [
    { id: 'describe', label: 'Describe Idea', targetTime: '3–5m', targetSection: 'blueprint', done: describeDone },
    { id: 'architecture', label: 'Review Architecture', targetTime: '5–10m', targetSection: 'architecture', done: architectureDone },
    { id: 'visual', label: 'Visual Direction', targetTime: '5–10m', targetSection: 'identity', done: visualDone },
    { id: 'compose', label: 'Compose Screens', targetTime: '10–20m', targetSection: 'components', done: composeDone },
    { id: 'validate', label: 'Review & Validate', targetTime: '5–10m', targetSection: 'prompt', done: validateDone },
    { id: 'initialize', label: 'Initialize Project', targetTime: '2–5m', targetSection: 'initialize', done: initializeDone },
  ];

  return {
    stages,
    completedCount: stages.filter((s) => s.done).length,
    total: stages.length,
  };
}

const PHASE_TITLES: Record<1 | 2 | 3 | 4, string> = {
  1: 'PHASE 01 — FOUNDATION',
  2: 'PHASE 02 — APPLICATION SHELL & ACCESS',
  3: 'PHASE 03 — CORE FEATURES',
  4: 'PHASE 04 — QUALITY & COMPLIANCE',
};

export function buildBlueprintPromptSummary(blueprint: BlueprintPlan): string {
  const accepted = blueprint.modules.filter((m) => m.accepted);
  const rejected = blueprint.modules.filter((m) => !m.accepted);

  const traits: string[] = [];
  if (blueprint.offlineFirst) traits.push('Offline-First');
  if (blueprint.realtimeNeeded) traits.push('Real-Time');
  if (blueprint.multiTenant) traits.push('Multi-Tenant');

  const lines: string[] = [
    `### VYRA Blueprint Plan (${blueprint.applicationType})`,
    `- **Original Idea:** ${blueprint.ideaStatement}`,
    `- **Inferred Domain:** \`${blueprint.inferredDomainId}\` (${blueprint.confidenceScore}% confidence)`,
    traits.length > 0 ? `- **Architectural Traits:** ${traits.join(' · ')}` : `- **Architectural Traits:** Standard single-app web architecture`,
    '',
    '#### Accepted Modules by Implementation Phase',
  ];

  for (const phase of [1, 2, 3, 4] as const) {
    const inPhase = accepted.filter((m) => m.phase === phase);
    if (inPhase.length === 0) continue;
    lines.push(`- **${PHASE_TITLES[phase]}**`);
    for (const mod of inPhase) {
      const entityHint =
        mod.linkedEntities && mod.linkedEntities.length > 0
          ? ` (Entities: ${mod.linkedEntities.join(', ')})`
          : '';
      lines.push(`  - [${mod.priority.toUpperCase()}] **${mod.name}:** ${mod.rationale}${entityHint}`);
    }
  }

  if (rejected.length > 0) {
    lines.push('');
    lines.push('#### Out of Scope / Rejected Modules (Do Not Implement)');
    for (const mod of rejected) {
      lines.push(`- **${mod.name}** — explicitly excluded by user during Blueprint review.`);
    }
  }

  return lines.join('\n');
}
