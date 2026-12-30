import React, { useState } from 'react';
import { Bell, Layers, X } from 'lucide-react';
import type { ProjectRecord, ViewportMode } from '@/types/schema';
import { getVariantById } from '@/modules/component-libraries/components/registry';
import { ComponentRenderer } from '@/modules/component-libraries/components/renderers/ComponentRenderer';
import { NavigationPreview } from '@/modules/component-libraries/navigation/NavigationPreview';
import { getContrastRatio, getWcagRating } from '@/modules/design-identity/tokens';
import { PreviewFrame } from './PreviewFrame';

export type PreviewRouteMode =
  | 'all'
  | 'landing'
  | 'dashboard'
  | 'auth'
  | 'settings';

export type PreviewLayerKey =
  | 'navigation'
  | 'hero'
  | 'sections'
  | 'actions'
  | 'cards'
  | 'apps'
  | 'charts'
  | 'auth'
  | 'content'
  | 'states'
  | 'tables'
  | 'forms'
  | 'overlays'
  | 'footer';

const ROUTE_LAYER_MAP: Record<Exclude<PreviewRouteMode, 'all' | 'auth'>, Set<PreviewLayerKey>> = {
  landing: new Set(['navigation', 'hero', 'actions', 'cards', 'sections', 'content', 'footer']),
  dashboard: new Set(['navigation', 'actions', 'cards', 'apps', 'charts', 'tables', 'states', 'overlays']),
  settings: new Set(['navigation', 'forms', 'content', 'overlays', 'footer']),
};

function isLayerInRoute(layer: PreviewLayerKey, routeMode: PreviewRouteMode): boolean {
  if (routeMode === 'all') return true;
  if (routeMode === 'auth') return layer === 'auth';
  return ROUTE_LAYER_MAP[routeMode].has(layer);
}

interface CombinedWebsitePreviewProps {
  project: ProjectRecord;
  viewport: ViewportMode;
  routeMode?: PreviewRouteMode;
  hiddenLayers?: Partial<Record<PreviewLayerKey, boolean>>;
  showGuides?: boolean;
  showHciLens?: boolean;
}

export const CombinedWebsitePreview: React.FC<CombinedWebsitePreviewProps> = ({
  project,
  viewport,
  routeMode = 'all',
  hiddenLayers = {},
  showGuides = false,
  showHciLens = false,
}) => {
  const [openModalId, setOpenModalId] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);

  const isMobile = viewport === 'mobile';
  const nav = project.selectedNavigation;
  const navDef = nav ? getVariantById(nav.variantId) : undefined;
  const navProps = nav && navDef ? { ...navDef.defaultProps, ...nav.props } : {};

  const primaryHero = project.selectedComponents.heroes[0];
  const heroDef = primaryHero ? getVariantById(primaryHero.variantId) : undefined;
  const heroProps =
    primaryHero && heroDef ? { ...heroDef.defaultProps, ...primaryHero.props } : {};

  const primaryFooter = project.selectedComponents.footers[0];
  const footerDef = primaryFooter ? getVariantById(primaryFooter.variantId) : undefined;
  const footerProps =
    primaryFooter && footerDef ? { ...footerDef.defaultProps, ...primaryFooter.props } : {};

  const bannerNotif = project.selectedComponents.notifications.find(
    (n) => n.variantId === 'notif-inline-banner',
  );
  const toastNotif = project.selectedComponents.notifications.find(
    (n) => n.variantId !== 'notif-inline-banner',
  );

  const activeModalInstance = openModalId
    ? project.selectedComponents.modals.find((m) => m.variantId === openModalId)
    : undefined;
  const activeModalDef = activeModalInstance
    ? getVariantById(activeModalInstance.variantId)
    : undefined;

  const isSidebarNav =
    nav?.variantId === 'nav-sidebar-collapsible' || nav?.variantId === 'nav-icon-rail';

  const triggerCommand = () => {
    const cmdModal = project.selectedComponents.modals.find(
      (m) => m.variantId === 'modal-command-palette',
    );
    if (cmdModal) {
      setOpenModalId(cmdModal.variantId);
    } else if (project.selectedComponents.modals[0]) {
      setOpenModalId(project.selectedComponents.modals[0].variantId);
    }
  };

  const navLinkCount =
    typeof navProps.linkCount === 'number' ? navProps.linkCount : 4;
  const bodyContrast = getContrastRatio(
    project.designIdentity.palette.textPrimary,
    project.designIdentity.palette.background,
  );
  const proximityRatio =
    Math.round(
      (project.designIdentity.spacing.sectionGapPx /
        Math.max(12, project.designIdentity.spacing.gutterPx)) *
        10,
    ) / 10;

  const hciAnnotate = (badge: string, tone: 'ok' | 'warn', content: React.ReactNode) => {
    if (!showHciLens) return content;
    const bg = tone === 'ok' ? '#047857' : '#B45309';
    return (
      <div
        style={{
          position: 'relative',
          outline: `1.5px solid ${tone === 'ok' ? 'rgba(4,120,87,0.45)' : 'rgba(180,83,9,0.5)'}`,
          outlineOffset: -1.5,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 6,
            right: 8,
            zIndex: 14,
            padding: '2px 8px',
            borderRadius: 9999,
            background: bg,
            color: '#FFFFFF',
            fontSize: 9.5,
            fontFamily: 'var(--studio-font-sans, sans-serif)',
            fontWeight: 600,
            letterSpacing: '0.01em',
            boxShadow: '0 2px 6px rgba(0,0,0,0.16)',
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {badge}
        </span>
        {content}
      </div>
    );
  };

  const guideWrap = (label: string, content: React.ReactNode) => {
    if (!showGuides) return content;
    return (
      <div
        style={{
          position: 'relative',
          outline: '1px dashed rgba(0, 113, 227, 0.55)',
          outlineOffset: -1,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 4,
            left: 6,
            zIndex: 12,
            padding: '1px 6px',
            borderRadius: 4,
            background: '#6557E8',
            color: '#FFFFFF',
            fontSize: 9.5,
            fontFamily: 'var(--studio-font-mono, monospace)',
            fontWeight: 500,
            letterSpacing: '0.02em',
            pointerEvents: 'none',
          }}
        >
          {label}
        </span>
        {content}
      </div>
    );
  };

  const layerVisible = (layer: PreviewLayerKey) =>
    !hiddenLayers[layer] && isLayerInRoute(layer, routeMode);

  const mainSections = (
    <div style={{ flex: 1, minWidth: 0 }}>
      {/* Optional Inline Banner Notification */}
      {bannerNotif && layerVisible('overlays') && (
        <div style={{ padding: '10px 18px 0' }}>
          <ComponentRenderer
            category="notifications"
            variantId={bannerNotif.variantId}
            props={bannerNotif.props}
            viewport={viewport}
          />
        </div>
      )}

      {/* Hero Section */}
      {layerVisible('hero') &&
        hciAnnotate(
          `Ergonomics · ${bodyContrast}:1 (${getWcagRating(bodyContrast)}) · ${project.designIdentity.typography.scaleRatio}× scale`,
          bodyContrast >= 4.5 ? 'ok' : 'warn',
          guideWrap(
            `Hero · ${heroDef?.name ?? 'Default'}`,
            primaryHero && heroDef ? (
              <ComponentRenderer
                category="heroes"
                variantId={primaryHero.variantId}
                props={heroProps}
                viewport={viewport}
              />
            ) : (
              <section style={{ padding: '36px 24px', borderBottom: '1px solid var(--vp-border)' }}>
                <h1
                  style={{
                    fontFamily: 'var(--vp-font-heading)',
                    fontSize: isMobile ? 26 : 34,
                    fontWeight: 600,
                    color: 'var(--vp-text)',
                    margin: 0,
                  }}
                >
                  {project.name}
                </h1>
                <p style={{ fontSize: 14, color: 'var(--vp-text-secondary)', marginTop: 8, maxWidth: 540 }}>
                  {project.description || 'Configure a Hero Section in Component Studio to preview it here.'}
                </p>
              </section>
            ),
          ),
        )}

      {/* Badges & Buttons Showcase Band */}
      {layerVisible('actions') &&
        (project.selectedComponents.badges.length > 0 ||
          project.selectedComponents.buttons.length > 0 ||
          project.selectedComponents.icons.length > 0) &&
        hciAnnotate(
          "Fitts's Law · Target sizing",
          project.selectedComponents.buttons.some((b) => b.variantId === 'btn-solid-primary') ? 'ok' : 'warn',
          guideWrap(
            'Actions & Badges',
            <section
              style={{
                padding: isMobile ? '18px 16px' : '22px 28px',
                borderTop: '1px solid var(--vp-border)',
                borderBottom: '1px solid var(--vp-border)',
                background: 'var(--vp-surface-subtle)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                {project.selectedComponents.badges.map((b) => (
                  <ComponentRenderer
                    key={b.variantId}
                    category="badges"
                    variantId={b.variantId}
                    props={b.props}
                    viewport={viewport}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                {project.selectedComponents.buttons.map((b) => (
                  <ComponentRenderer
                    key={b.variantId}
                    category="buttons"
                    variantId={b.variantId}
                    props={b.props}
                    viewport={viewport}
                  />
                ))}
              </div>
            </section>,
          ),
        )}

      {/* Cards Section */}
      {layerVisible('cards') &&
        project.selectedComponents.cards.length > 0 &&
        hciAnnotate(
          `Gestalt Proximity · ${proximityRatio}× section/gutter`,
          proximityRatio >= 1.9 ? 'ok' : 'warn',
          guideWrap(
            `Cards (${project.selectedComponents.cards.length})`,
            <section
              style={{
                padding: isMobile ? '22px 16px' : '32px 28px',
                maxWidth: 'var(--vp-container-max)',
                marginInline: 'auto',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--vp-text-muted)', marginBottom: 12 }}>
                Featured Modules
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: isMobile ? '1fr' : project.selectedComponents.cards.length >= 2 ? 'repeat(2, 1fr)' : '1fr',
                  gap: 'var(--vp-gutter)',
                }}
              >
                {project.selectedComponents.cards.map((c) => (
                  <ComponentRenderer
                    key={c.variantId}
                    category="cards"
                    variantId={c.variantId}
                    props={c.props}
                    viewport={viewport}
                  />
                ))}
              </div>
            </section>,
          ),
        )}

      {/* Landing Page Sections */}
      {layerVisible('sections') &&
        (project.selectedComponents.sections ?? []).length > 0 &&
        guideWrap(
          `Landing Sections (${project.selectedComponents.sections.length})`,
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {project.selectedComponents.sections.map((s) => (
              <ComponentRenderer
                key={s.variantId}
                category="sections"
                variantId={s.variantId}
                props={s.props}
                viewport={viewport}
              />
            ))}
          </div>,
        )}

      {/* App Interfaces */}
      {routeMode === 'dashboard' &&
        (project.selectedComponents.apps ?? []).length === 0 &&
        (project.selectedComponents.charts ?? []).length === 0 &&
        project.selectedComponents.tables.length === 0 && (
          <section
            style={{
              padding: isMobile ? '18px 16px' : '24px 28px',
              maxWidth: 'var(--vp-container-max)',
              marginInline: 'auto',
            }}
          >
            <div
              style={{
                padding: '18px 20px',
                borderRadius: 'var(--vp-radius-card)',
                border: '1px dashed var(--vp-border-strong)',
                background: 'var(--vp-surface-subtle)',
                fontSize: 12,
                color: 'var(--vp-text-secondary)',
              }}
            >
              No App Interfaces, Charts, or Data Tables selected yet. Add variants from Component Studio → Apps, Charts, or Tables to populate this dashboard route.
            </div>
          </section>
        )}

      {layerVisible('charts') &&
        (project.selectedComponents.charts ?? []).length > 0 &&
        guideWrap(
          `Charts & Data Viz (${project.selectedComponents.charts.length})`,
          <section
            style={{
              padding: isMobile ? '18px 16px' : '24px 28px',
              maxWidth: 'var(--vp-container-max)',
              marginInline: 'auto',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--vp-text-muted)', marginBottom: 12 }}>
              Analytics &amp; Data Visualization
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 'var(--vp-gutter)',
              }}
            >
              {project.selectedComponents.charts.map((ch) => (
                <ComponentRenderer
                  key={ch.variantId}
                  category="charts"
                  variantId={ch.variantId}
                  props={ch.props}
                  viewport={viewport}
                />
              ))}
            </div>
          </section>,
        )}

      {layerVisible('apps') &&
        (project.selectedComponents.apps ?? []).length > 0 &&
        guideWrap(
          `App Interfaces (${project.selectedComponents.apps.length})`,
          <section
            style={{
              padding: isMobile ? '18px 16px' : '26px 28px',
              maxWidth: 'var(--vp-container-max)',
              marginInline: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--vp-text-muted)' }}>
              Application Views
            </div>
            {project.selectedComponents.apps.map((a) => (
              <ComponentRenderer
                key={a.variantId}
                category="apps"
                variantId={a.variantId}
                props={a.props}
                viewport={viewport}
              />
            ))}
          </section>,
        )}

      {/* Auth & Onboarding */}
      {layerVisible('auth') &&
        (project.selectedComponents.auth ?? []).length > 0 &&
        guideWrap(
          `Auth & Onboarding (${project.selectedComponents.auth.length})`,
          <section
            style={{
              padding: isMobile ? '20px 16px' : '28px 28px',
              background: 'var(--vp-surface-subtle)',
              borderTop: '1px solid var(--vp-border)',
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 16,
            }}
          >
            {project.selectedComponents.auth.map((a) => (
              <ComponentRenderer
                key={a.variantId}
                category="auth"
                variantId={a.variantId}
                props={a.props}
                viewport={viewport}
              />
            ))}
          </section>,
        )}

      {/* Content & Disclosure */}
      {layerVisible('content') &&
        (project.selectedComponents.content ?? []).length > 0 &&
        guideWrap(
          `Content & Disclosure (${project.selectedComponents.content.length})`,
          <section
            style={{
              padding: isMobile ? '18px 16px' : '26px 28px',
              maxWidth: 'var(--vp-container-max)',
              marginInline: 'auto',
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 16,
              alignItems: 'start',
            }}
          >
            {project.selectedComponents.content.map((c) => (
              <ComponentRenderer
                key={c.variantId}
                category="content"
                variantId={c.variantId}
                props={c.props}
                viewport={viewport}
              />
            ))}
          </section>,
        )}

      {/* States & Resilience */}
      {layerVisible('states') &&
        (project.selectedComponents.states ?? []).length > 0 &&
        guideWrap(
          `Resilience States (${project.selectedComponents.states.length})`,
          <section
            style={{
              padding: isMobile ? '18px 16px' : '24px 28px',
              maxWidth: 'var(--vp-container-max)',
              marginInline: 'auto',
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 14,
            }}
          >
            {project.selectedComponents.states.map((st) => (
              <ComponentRenderer
                key={st.variantId}
                category="states"
                variantId={st.variantId}
                props={st.props}
                viewport={viewport}
              />
            ))}
          </section>,
        )}

      {/* Tables Section */}
      {layerVisible('tables') &&
        project.selectedComponents.tables.length > 0 &&
        guideWrap(
          `Tables (${project.selectedComponents.tables.length})`,
          <section
            style={{
              padding: isMobile ? '12px 16px 26px' : '8px 28px 34px',
              maxWidth: 'var(--vp-container-max)',
              marginInline: 'auto',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--vp-text-muted)', marginBottom: 12 }}>
              Structured Data
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {project.selectedComponents.tables.map((t) => (
                <ComponentRenderer
                  key={t.variantId}
                  category="tables"
                  variantId={t.variantId}
                  props={t.props}
                  viewport={viewport}
                />
              ))}
            </div>
          </section>,
        )}

      {/* Forms Section */}
      {layerVisible('forms') &&
        project.selectedComponents.forms.length === 0 &&
        routeMode === 'settings' && (
          <section
            style={{
              padding: isMobile ? '20px 16px' : '28px 28px',
              background: 'var(--vp-surface-subtle)',
              borderTop: '1px solid var(--vp-border)',
            }}
          >
            <div style={{ maxWidth: 'var(--vp-container-max)', marginInline: 'auto' }}>
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--vp-text-muted)', marginBottom: 10 }}>
                Default Settings Preview
              </div>
              <ComponentRenderer
                category="forms"
                variantId="form-split-settings"
                props={{}}
                viewport={viewport}
              />
            </div>
          </section>
        )}

      {layerVisible('forms') &&
        project.selectedComponents.forms.length > 0 &&
        hciAnnotate(
          project.selectedComponents.notifications.length > 0
            ? "Norman Feedback · Active toast/alert"
            : "Norman Feedback · Add notification",
          project.selectedComponents.notifications.length > 0 ? 'ok' : 'warn',
          guideWrap(
            `Forms (${project.selectedComponents.forms.length})`,
            <section
              style={{
                padding: isMobile ? '20px 16px' : '28px 28px',
                background: 'var(--vp-surface-subtle)',
                borderTop: '1px solid var(--vp-border)',
              }}
            >
              <div style={{ maxWidth: 'var(--vp-container-max)', marginInline: 'auto' }}>
                <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--vp-text-muted)', marginBottom: 12 }}>
                  Interactive Input Patterns
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {project.selectedComponents.forms.map((f) => (
                    <ComponentRenderer
                      key={f.variantId}
                      category="forms"
                      variantId={f.variantId}
                      props={f.props}
                      viewport={viewport}
                    />
                  ))}
                </div>
              </div>
            </section>,
          ),
        )}

      {/* Interactive Overlay & Notification Trigger Bar */}
      {layerVisible('overlays') &&
        (project.selectedComponents.modals.length > 0 ||
          project.selectedComponents.notifications.length > 0) &&
        guideWrap(
          'Modals & Notifications',
          <section
            style={{
              padding: isMobile ? '16px' : '18px 28px',
              borderTop: '1px solid var(--vp-border)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 8,
              background: 'var(--vp-bg)',
            }}
          >
            <span style={{ fontSize: 11.5, color: 'var(--vp-text-muted)', marginRight: 4 }}>
              Interactive triggers:
            </span>
            {project.selectedComponents.modals.map((m) => {
              const def = getVariantById(m.variantId);
              return (
                <button
                  key={m.variantId}
                  type="button"
                  onClick={() => setOpenModalId(m.variantId)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 10px',
                    fontSize: 11.5,
                    fontWeight: 500,
                    borderRadius: 'var(--vp-radius-button)',
                    border: '1px solid var(--vp-border-strong)',
                    background: 'var(--vp-surface)',
                    color: 'var(--vp-text)',
                  }}
                >
                  <Layers size={12} />
                  Open {def?.name ?? m.variantId}
                </button>
              );
            })}
            {toastNotif && (
              <button
                type="button"
                onClick={() => setToastVisible((v) => !v)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '5px 10px',
                  fontSize: 11.5,
                  fontWeight: 500,
                  borderRadius: 'var(--vp-radius-button)',
                  border: '1px solid var(--vp-border-strong)',
                  background: 'var(--vp-surface)',
                  color: 'var(--vp-text)',
                }}
              >
                <Bell size={12} />
                {toastVisible ? 'Hide Toast' : 'Trigger Notification'}
              </button>
            )}
          </section>,
        )}

      {/* Footer */}
      {layerVisible('footer') &&
        primaryFooter &&
        footerDef &&
        guideWrap(
          `Footer · ${footerDef.name}`,
          <ComponentRenderer
            category="footers"
            variantId={primaryFooter.variantId}
            props={footerProps}
            viewport={viewport}
          />,
        )}
    </div>
  );

  if (routeMode === 'auth') {
    const authItems = project.selectedComponents.auth ?? [];
    const brandName =
      typeof navProps.brandName === 'string' && navProps.brandName.trim()
        ? navProps.brandName
        : project.name;
    return (
      <PreviewFrame
        identity={project.designIdentity}
        className="relative w-full min-h-[540px] overflow-hidden flex flex-col"
      >
        <div
          style={{
            minHeight: 540,
            flex: 1,
            background: 'var(--vp-surface-subtle)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <header
            style={{
              padding: '16px 24px',
              borderBottom: '1px solid var(--vp-border)',
              background: 'var(--vp-surface)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--vp-font-heading)',
                fontWeight: 600,
                fontSize: 15,
                color: 'var(--vp-text)',
              }}
            >
              {brandName}
            </span>
            <span
              style={{
                fontSize: 11,
                fontFamily: 'var(--vp-font-mono)',
                color: 'var(--vp-text-muted)',
              }}
            >
              Auth Route Preview
            </span>
          </header>

          <main
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              padding: isMobile ? '24px 16px' : '40px 24px',
            }}
          >
            {authItems.length > 0 ? (
              <div
                style={{
                  width: '100%',
                  maxWidth: authItems.length > 1 ? 760 : 380,
                  display: 'grid',
                  gridTemplateColumns:
                    isMobile || authItems.length === 1
                      ? '1fr'
                      : 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: 18,
                  alignItems: 'start',
                }}
              >
                {authItems.map((a) => (
                  <ComponentRenderer
                    key={a.variantId}
                    category="auth"
                    variantId={a.variantId}
                    props={a.props}
                    viewport={viewport}
                  />
                ))}
              </div>
            ) : (
              <>
                <ComponentRenderer
                  category="auth"
                  variantId="auth-sign-in"
                  props={{}}
                  viewport={viewport}
                />
                <div
                  style={{
                    fontSize: 11.5,
                    color: 'var(--vp-text-muted)',
                    textAlign: 'center',
                    maxWidth: 340,
                  }}
                >
                  Previewing default Sign-In — select Auth variants in Component Studio to customize
                </div>
              </>
            )}
          </main>
        </div>
      </PreviewFrame>
    );
  }

  return (
    <PreviewFrame
      identity={project.designIdentity}
      className="relative w-full min-h-full overflow-hidden flex flex-col"
    >
      {layerVisible('navigation') &&
        nav &&
        navDef &&
        !isSidebarNav &&
        hciAnnotate(
          `Hick's Law · ${navLinkCount} links (${navLinkCount <= 5 ? 'optimal ≤ 5' : 'high load'})`,
          navLinkCount <= 5 ? 'ok' : 'warn',
          guideWrap(
            `Navigation · ${navDef.name}`,
            <NavigationPreview
              variantId={nav.variantId}
              props={navProps}
              viewport={viewport}
              onTriggerCommand={triggerCommand}
            />,
          ),
        )}

      {layerVisible('navigation') && isSidebarNav && nav && !isMobile ? (
        <div className="flex flex-1 min-h-0">
          {guideWrap(
            `Navigation · ${navDef?.name ?? 'Sidebar'}`,
            <div style={{ width: nav.variantId === 'nav-icon-rail' ? 196 : 200, flexShrink: 0, height: '100%', borderRight: '1px solid var(--vp-border)', background: 'var(--vp-surface)' }}>
              <NavigationPreview
                variantId={nav.variantId}
                props={navProps}
                viewport={viewport}
                compact
              />
            </div>,
          )}
          {mainSections}
        </div>
      ) : (
        mainSections
      )}

      {/* Interactive Modal Overlay inside Preview Frame */}
      {activeModalInstance && activeModalDef && (
        <div
          onClick={() => setOpenModalId(null)}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.34)',
            backdropFilter: 'blur(2px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 20,
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setOpenModalId(null)}
              aria-label="Close overlay preview"
              style={{
                position: 'absolute',
                top: -32,
                right: 0,
                padding: '4px 8px',
                borderRadius: 6,
                background: 'rgba(255,255,255,0.9)',
                color: '#1D1D1F',
                fontSize: 11,
                border: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <X size={11} /> Close
            </button>
            <ComponentRenderer
              category="modals"
              variantId={activeModalInstance.variantId}
              props={activeModalInstance.props}
              viewport={viewport}
            />
          </div>
        </div>
      )}

      {/* Live Toast Overlay inside Preview Frame */}
      {toastVisible && toastNotif && (
        <div
          style={{
            position: 'absolute',
            right: 16,
            bottom: 16,
            zIndex: 25,
          }}
        >
          <ComponentRenderer
            category="notifications"
            variantId={toastNotif.variantId}
            props={toastNotif.props}
            viewport={viewport}
          />
        </div>
      )}
    </PreviewFrame>
  );
};
