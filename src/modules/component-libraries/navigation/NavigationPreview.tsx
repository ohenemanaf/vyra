import React from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Command,
  FileText,
  Folder,
  Home,
  Inbox,
  Layers,
  Menu,
  Search,
  Settings,
  Share2,
  Sparkles,
  User,
  X,
  Check,
} from 'lucide-react';
import type { ViewportMode } from '@/types/schema';

export interface NavigationPreviewProps {
  variantId: string;
  props: Record<string, unknown>;
  viewport?: ViewportMode;
  compact?: boolean;
  onTriggerCommand?: () => void;
}

const str = (v: unknown, fallback: string) =>
  typeof v === 'string' && v.trim().length > 0 ? v : fallback;
const bool = (v: unknown, fallback = false) =>
  typeof v === 'boolean' ? v : fallback;
const num = (v: unknown, fallback: number) =>
  typeof v === 'number' && !Number.isNaN(v) ? v : fallback;

const SAMPLE_LINKS = ['Product', 'Systems', 'Pricing', 'Docs', 'Changelog', 'Company'];

export const NavigationPreview: React.FC<NavigationPreviewProps> = ({
  variantId,
  props,
  viewport = 'desktop',
  compact = false,
  onTriggerCommand,
}) => {
  const isMobile = viewport === 'mobile';
  const isTablet = viewport === 'tablet';

  const brandBoxStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    fontFamily: 'var(--vp-font-heading)',
    fontWeight: 600,
    fontSize: 13,
    letterSpacing: '-0.02em',
    color: 'var(--vp-text)',
    whiteSpace: 'nowrap',
  };

  const brandGlyph = (
    <span
      style={{
        width: 20,
        height: 20,
        borderRadius: 'calc(var(--vp-radius-sm) + 2px)',
        background: 'var(--vp-accent)',
        color: 'var(--vp-accent-fg)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 10,
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      {str(props.brandName, 'V')[0]?.toUpperCase()}
    </span>
  );

  const ctaBtn = (label: string, extra?: React.CSSProperties) => (
    <button
      type="button"
      style={{
        padding: compact ? '5px 10px' : '6px 12px',
        fontSize: 12,
        fontWeight: 500,
        borderRadius: 'var(--vp-radius-button)',
        background: 'var(--vp-accent)',
        color: 'var(--vp-accent-fg)',
        border: 'none',
        whiteSpace: 'nowrap',
        flexShrink: 0,
        ...extra,
      }}
    >
      {label}
    </button>
  );

  if (variantId === 'nav-minimal-top') {
    const brandName = str(props.brandName, 'Meridian');
    const linkCount = Math.min(num(props.linkCount, 4), SAMPLE_LINKS.length);
    const heightPx = compact ? Math.min(num(props.heightPx, 56), 58) : num(props.heightPx, 60);
    const showBorder = bool(props.showBorder, true);
    const showSearch = bool(props.showSearch, false);
    const ctaLabel = str(props.ctaLabel, 'Get Started');

    return (
      <header
        style={{
          height: heightPx,
          paddingInline: isMobile ? 14 : 20,
          background: 'var(--vp-surface)',
          borderBottom: showBorder ? '1px solid var(--vp-border)' : '1px solid transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={brandBoxStyle}>
          {brandGlyph}
          <span>{brandName}</span>
        </div>

        {!isMobile && (
          <nav style={{ display: 'flex', alignItems: 'center', gap: isTablet ? 12 : 18 }}>
            {SAMPLE_LINKS.slice(0, isTablet ? Math.min(linkCount, 3) : linkCount).map((link, idx) => (
              <span
                key={link}
                style={{
                  fontSize: 12.5,
                  fontWeight: idx === 0 ? 500 : 400,
                  color: idx === 0 ? 'var(--vp-text)' : 'var(--vp-text-secondary)',
                  whiteSpace: 'nowrap',
                }}
              >
                {link}
              </span>
            ))}
          </nav>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {showSearch && !isMobile && (
            <button
              type="button"
              onClick={onTriggerCommand}
              aria-label="Search"
              style={{
                width: 28,
                height: 28,
                borderRadius: 'var(--vp-radius-button)',
                border: '1px solid var(--vp-border)',
                background: 'var(--vp-surface-subtle)',
                color: 'var(--vp-text-secondary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Search size={13} />
            </button>
          )}
          {!isMobile && ctaBtn(ctaLabel)}
          {isMobile && (
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--vp-radius-button)',
                border: '1px solid var(--vp-border)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--vp-text)',
              }}
            >
              <Menu size={15} />
            </span>
          )}
        </div>
      </header>
    );
  }

  if (variantId === 'nav-floating-pill') {
    const brandName = str(props.brandName, 'Kinetik');
    const linkCount = Math.min(num(props.linkCount, 4), 4);
    const elevated = bool(props.elevated, true);
    const maxWidth = str(props.maxWidth, 'compact');
    const ctaLabel = str(props.ctaLabel, 'Launch App');

    return (
      <div
        style={{
          padding: compact ? '12px 10px' : '16px 18px',
          background: 'var(--vp-surface-subtle)',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <header
          style={{
            width: '100%',
            maxWidth: maxWidth === 'wide' ? 860 : maxWidth === 'balanced' ? 680 : 540,
            padding: '6px 6px 6px 14px',
            borderRadius: 9999,
            background: 'var(--vp-surface)',
            border: '1px solid var(--vp-border)',
            boxShadow: elevated ? 'var(--vp-shadow-md)' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={brandBoxStyle}>
            {brandGlyph}
            <span>{brandName}</span>
          </div>
          {!isMobile && (
            <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {SAMPLE_LINKS.slice(0, isTablet ? 2 : linkCount).map((link, idx) => (
                <span
                  key={link}
                  style={{
                    fontSize: 12,
                    padding: '4px 9px',
                    borderRadius: 9999,
                    background: idx === 0 ? 'var(--vp-surface-subtle)' : 'transparent',
                    color: idx === 0 ? 'var(--vp-text)' : 'var(--vp-text-secondary)',
                    fontWeight: idx === 0 ? 500 : 400,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {link}
                </span>
              ))}
            </nav>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {ctaBtn(ctaLabel, { borderRadius: 9999 })}
            {isMobile && <Menu size={15} style={{ color: 'var(--vp-text)', marginInline: 4 }} />}
          </div>
        </header>
      </div>
    );
  }

  if (variantId === 'nav-mega-menu') {
    const brandName = str(props.brandName, 'Strata Cloud');
    const dropdownLabel = str(props.dropdownLabel, 'Platform');
    const columns = Math.min(4, Math.max(2, num(props.columns, 3)));
    const showCallout = bool(props.showCalloutCard, true);
    const showExpanded = bool(props.showPreviewOpen, !compact);

    const groups = [
      { title: 'Tokens', desc: 'Semantic design scales' },
      { title: 'Compiler', desc: 'Structured prompt engine' },
      { title: 'Preview', desc: 'Multi-viewport frame' },
      { title: 'Exports', desc: 'Markdown & TXT bundles' },
    ];

    return (
      <div style={{ background: 'var(--vp-surface)', borderBottom: '1px solid var(--vp-border)' }}>
        <header
          style={{
            height: 54,
            paddingInline: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: showExpanded && !isMobile ? '1px solid var(--vp-border)' : 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={brandBoxStyle}>
              {brandGlyph}
              <span>{brandName}</span>
            </div>
            {!isMobile && (
              <nav style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12.5 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    fontWeight: 500,
                    color: 'var(--vp-text)',
                  }}
                >
                  {dropdownLabel}
                  <ChevronDown size={12} />
                </span>
                <span style={{ color: 'var(--vp-text-secondary)' }}>Pricing</span>
                <span style={{ color: 'var(--vp-text-secondary)' }}>Docs</span>
              </nav>
            )}
          </div>
          {isMobile ? <Menu size={15} /> : ctaBtn('Console')}
        </header>

        {showExpanded && !isMobile && (
          <div
            style={{
              padding: compact ? 10 : 14,
              background: 'var(--vp-surface)',
              display: 'grid',
              gridTemplateColumns: showCallout
                ? `repeat(${Math.min(columns, isTablet ? 2 : columns)}, 1fr) 1.1fr`
                : `repeat(${Math.min(columns, isTablet ? 2 : columns)}, 1fr)`,
              gap: 10,
            }}
          >
            {groups.slice(0, Math.min(columns, isTablet ? 2 : columns)).map((g) => (
              <div
                key={g.title}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: 8,
                  borderRadius: 'var(--vp-radius-md)',
                  background: 'var(--vp-surface-subtle)',
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 'var(--vp-radius-sm)',
                    background: 'var(--vp-surface)',
                    border: '1px solid var(--vp-border)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--vp-accent)',
                    flexShrink: 0,
                  }}
                >
                  <Layers size={12} />
                </span>
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--vp-text)' }}>{g.title}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)' }}>{g.desc}</div>
                </div>
              </div>
            ))}
            {showCallout && (
              <div
                style={{
                  padding: 10,
                  borderRadius: 'var(--vp-radius-md)',
                  border: '1px solid var(--vp-border)',
                  background: 'var(--vp-bg)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--vp-accent)' }}>Featured Guide</div>
                <div style={{ fontSize: 11, color: 'var(--vp-text-secondary)', marginTop: 4 }}>
                  Token architecture checklist
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (variantId === 'nav-centered-brand') {
    const brandName = str(props.brandName, 'ATELIER');
    const leftLinks = str(props.leftLinks, 'Journal, Archive').split(',').map((s) => s.trim()).filter(Boolean);
    const rightLinks = str(props.rightLinks, 'About, Studio').split(',').map((s) => s.trim()).filter(Boolean);
    const uppercase = bool(props.uppercaseBrand, true);
    const showDot = bool(props.showUtilityDot, true);

    return (
      <header
        style={{
          height: 58,
          paddingInline: isMobile ? 14 : 22,
          background: 'var(--vp-surface)',
          borderBottom: '1px solid var(--vp-border)',
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, justifySelf: 'start' }}>
          {isMobile ? (
            <Menu size={15} style={{ color: 'var(--vp-text)' }} />
          ) : (
            leftLinks.slice(0, 2).map((l) => (
              <span key={l} style={{ fontSize: 12, color: 'var(--vp-text-secondary)', whiteSpace: 'nowrap' }}>
                {l}
              </span>
            ))
          )}
        </div>
        <div
          style={{
            fontFamily: 'var(--vp-font-heading)',
            fontWeight: 600,
            fontSize: uppercase ? 13 : 15,
            letterSpacing: uppercase ? '0.16em' : '-0.02em',
            textTransform: uppercase ? 'uppercase' : 'none',
            color: 'var(--vp-text)',
            whiteSpace: 'nowrap',
          }}
        >
          {brandName}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, justifySelf: 'end' }}>
          {!isMobile &&
            rightLinks.slice(0, 2).map((l) => (
              <span key={l} style={{ fontSize: 12, color: 'var(--vp-text-secondary)', whiteSpace: 'nowrap' }}>
                {l}
              </span>
            ))}
          {showDot && (
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 9999,
                background: 'var(--vp-accent)',
                flexShrink: 0,
              }}
            />
          )}
        </div>
      </header>
    );
  }

  if (variantId === 'nav-command-bar') {
    const brandName = str(props.brandName, 'Linearis');
    const workspaceName = str(props.workspaceName, 'Product Core');
    const placeholder = str(props.placeholderText, 'Jump to page, action, or setting…');
    const showHint = bool(props.showShortcutHint, true);
    const showQuick = bool(props.showQuickCreate, true);

    return (
      <header
        style={{
          height: 54,
          paddingInline: 14,
          background: 'var(--vp-surface)',
          borderBottom: '1px solid var(--vp-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ ...brandBoxStyle, fontSize: 12.5 }}>
          {brandGlyph}
          <span>{brandName}</span>
          {!isMobile && (
            <>
              <span style={{ color: 'var(--vp-border-strong)' }}>/</span>
              <span style={{ color: 'var(--vp-text-secondary)', fontWeight: 400 }}>{workspaceName}</span>
            </>
          )}
        </div>

        {!isMobile ? (
          <button
            type="button"
            onClick={onTriggerCommand}
            style={{
              flex: 1,
              maxWidth: 320,
              height: 32,
              paddingInline: 10,
              borderRadius: 'var(--vp-radius-input)',
              border: '1px solid var(--vp-border)',
              background: 'var(--vp-surface-subtle)',
              color: 'var(--vp-text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: 11.5,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <Search size={12} />
              <span>{placeholder}</span>
            </span>
            {showHint && (
              <kbd
                style={{
                  fontFamily: 'var(--vp-font-mono)',
                  fontSize: 10,
                  padding: '1px 5px',
                  borderRadius: 4,
                  background: 'var(--vp-surface)',
                  border: '1px solid var(--vp-border)',
                  color: 'var(--vp-text-secondary)',
                  flexShrink: 0,
                }}
              >
                ⌘K
              </kbd>
            )}
          </button>
        ) : null}

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {isMobile && (
            <button
              type="button"
              onClick={onTriggerCommand}
              aria-label="Open command bar"
              style={{
                width: 30,
                height: 30,
                borderRadius: 'var(--vp-radius-input)',
                border: '1px solid var(--vp-border)',
                background: 'var(--vp-surface-subtle)',
                color: 'var(--vp-text-secondary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Command size={13} />
            </button>
          )}
          {showQuick && ctaBtn('+ New')}
        </div>
      </header>
    );
  }

  if (variantId === 'nav-double-tier') {
    const brandName = str(props.brandName, 'Northwind');
    const msg = str(props.utilityMessage, 'Release 4.2 is now live — Read changelog');
    const showRegion = bool(props.showRegionSwitch, true);
    const showDivider = bool(props.showSecondaryTabs, true);

    return (
      <header style={{ background: 'var(--vp-surface)', borderBottom: '1px solid var(--vp-border)' }}>
        <div
          style={{
            height: 28,
            paddingInline: 16,
            background: 'var(--vp-surface-subtle)',
            borderBottom: showDivider ? '1px solid var(--vp-border)' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 10.5,
            color: 'var(--vp-text-secondary)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
            <Sparkles size={10} style={{ color: 'var(--vp-accent)', flexShrink: 0 }} />
            {msg}
          </span>
          {showRegion && !isMobile && (
            <span style={{ display: 'flex', gap: 10, color: 'var(--vp-text-muted)', flexShrink: 0 }}>
              <span>EN</span>
              <span>Status</span>
              <span>Sign in</span>
            </span>
          )}
        </div>
        <div
          style={{
            height: 48,
            paddingInline: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={brandBoxStyle}>
            {brandGlyph}
            <span>{brandName}</span>
          </div>
          {!isMobile && (
            <nav style={{ display: 'flex', gap: 16, fontSize: 12.5, color: 'var(--vp-text-secondary)' }}>
              {SAMPLE_LINKS.slice(0, 4).map((l) => (
                <span key={l}>{l}</span>
              ))}
            </nav>
          )}
          {isMobile ? <Menu size={15} /> : ctaBtn('Get Access')}
        </div>
      </header>
    );
  }

  if (variantId === 'nav-sidebar-collapsible') {
    const brandName = str(props.brandName, 'Fieldwork');
    const collapsed = bool(props.collapsed, false) || isTablet;
    const showGroups = bool(props.showGroupLabels, true);
    const showBadges = bool(props.showBadges, true);

    if (isMobile) {
      return (
        <header
          style={{
            height: 52,
            paddingInline: 14,
            background: 'var(--vp-surface)',
            borderBottom: '1px solid var(--vp-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={brandBoxStyle}>
            {brandGlyph}
            <span>{brandName}</span>
          </div>
          <Menu size={16} style={{ color: 'var(--vp-text)' }} />
        </header>
      );
    }

    const navItems = [
      { label: 'Overview', icon: Home, active: true },
      { label: 'Projects', icon: Folder, badge: '8' },
      { label: 'Inbox', icon: Inbox, badge: '3' },
      { label: 'Specs', icon: FileText },
    ];

    return (
      <div
        style={{
          display: 'flex',
          background: 'var(--vp-bg)',
          minHeight: compact ? 148 : 220,
          borderBottom: compact ? '1px solid var(--vp-border)' : 'none',
        }}
      >
        <aside
          style={{
            width: collapsed ? 54 : Math.min(200, num(props.widthPx, 200)),
            background: 'var(--vp-surface)',
            borderRight: '1px solid var(--vp-border)',
            padding: compact ? 8 : 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            flexShrink: 0,
          }}
        >
          <div style={{ ...brandBoxStyle, justifyContent: collapsed ? 'center' : 'flex-start', paddingInline: 4 }}>
            {brandGlyph}
            {!collapsed && <span>{brandName}</span>}
          </div>
          {showGroups && !collapsed && (
            <div style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--vp-text-muted)', paddingInline: 6, marginTop: 4 }}>
              Workspace
            </div>
          )}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'space-between',
                    padding: collapsed ? '6px 0' : '5px 8px',
                    borderRadius: 'var(--vp-radius-sm)',
                    background: item.active ? 'var(--vp-surface-subtle)' : 'transparent',
                    color: item.active ? 'var(--vp-accent)' : 'var(--vp-text-secondary)',
                    fontSize: 12,
                    fontWeight: item.active ? 500 : 400,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                    <Icon size={13} />
                    {!collapsed && <span>{item.label}</span>}
                  </span>
                  {showBadges && !collapsed && item.badge && (
                    <span
                      style={{
                        fontSize: 10,
                        padding: '1px 5px',
                        borderRadius: 'var(--vp-radius-badge)',
                        background: 'var(--vp-bg)',
                        border: '1px solid var(--vp-border)',
                        color: 'var(--vp-text-muted)',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>
        <div style={{ flex: 1, padding: compact ? 10 : 16, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--vp-text)' }}>Overview</span>
            <span style={{ fontSize: 9.5, padding: '1px 6px', borderRadius: 'var(--vp-radius-badge)', background: 'color-mix(in srgb, var(--vp-accent) 12%, transparent)', color: 'var(--vp-accent)', fontWeight: 500 }}>Live</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {[
              { k: 'Tokens', v: '48' },
              { k: 'Modules', v: '12' },
            ].map((m) => (
              <div
                key={m.k}
                style={{
                  padding: '6px 8px',
                  borderRadius: 'var(--vp-radius-sm)',
                  background: 'var(--vp-surface)',
                  border: '1px solid var(--vp-border)',
                }}
              >
                <div style={{ fontSize: 9.5, color: 'var(--vp-text-muted)' }}>{m.k}</div>
                <div className="vp-tabular" style={{ fontSize: 13, fontWeight: 600, color: 'var(--vp-text)' }}>{m.v}</div>
              </div>
            ))}
          </div>
          <div
            style={{
              flex: 1,
              borderRadius: 'var(--vp-radius-sm)',
              background: 'var(--vp-surface)',
              border: '1px solid var(--vp-border)',
              padding: 7,
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
            }}
          >
            {['Design Identity', 'Navigation Bar'].map((row) => (
              <div key={row} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10, color: 'var(--vp-text-secondary)' }}>
                <span>{row}</span>
                <span style={{ width: 6, height: 6, borderRadius: 99, background: 'var(--vp-success)' }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variantId === 'nav-icon-rail') {
    const sectionTitle = str(props.sectionTitle, 'Library');
    const showSubpanel = bool(props.showSecondaryPanel, true) && !isMobile;
    const railWidth = Math.min(58, Math.max(44, num(props.railWidthPx, 48)));

    if (isMobile) {
      return (
        <div
          style={{
            background: 'var(--vp-surface)',
            borderTop: '1px solid var(--vp-border)',
            borderBottom: '1px solid var(--vp-border)',
            display: 'flex',
            justifyContent: 'space-around',
            padding: '10px 8px',
          }}
        >
          {[Home, Layers, Folder, Settings].map((Icon, i) => (
            <Icon
              key={i}
              size={16}
              style={{ color: i === 0 ? 'var(--vp-accent)' : 'var(--vp-text-muted)' }}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        style={{
          display: 'flex',
          background: 'var(--vp-bg)',
          minHeight: compact ? 140 : 210,
          borderBottom: compact ? '1px solid var(--vp-border)' : 'none',
        }}
      >
        <div
          style={{
            width: railWidth,
            background: 'var(--vp-surface-subtle)',
            borderRight: '1px solid var(--vp-border)',
            paddingBlock: 10,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            flexShrink: 0,
          }}
        >
          {brandGlyph}
          {[Home, Layers, Folder, Settings].map((Icon, i) => (
            <span
              key={i}
              style={{
                width: 30,
                height: 30,
                borderRadius: 'var(--vp-radius-sm)',
                background: i === 1 ? 'var(--vp-surface)' : 'transparent',
                border: i === 1 ? '1px solid var(--vp-border)' : '1px solid transparent',
                color: i === 1 ? 'var(--vp-accent)' : 'var(--vp-text-muted)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon size={14} />
            </span>
          ))}
        </div>
        {showSubpanel && (
          <div
            style={{
              width: 140,
              background: 'var(--vp-surface)',
              borderRight: '1px solid var(--vp-border)',
              padding: 10,
              flexShrink: 0,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--vp-text)', marginBottom: 8 }}>
              {sectionTitle}
            </div>
            {['All Items', 'Components', 'Tokens', 'Drafts'].map((item, i) => (
              <div
                key={item}
                style={{
                  fontSize: 11.5,
                  padding: '4px 7px',
                  borderRadius: 'var(--vp-radius-sm)',
                  background: i === 0 ? 'var(--vp-surface-subtle)' : 'transparent',
                  color: i === 0 ? 'var(--vp-text)' : 'var(--vp-text-secondary)',
                }}
              >
                {item}
              </div>
            ))}
          </div>
        )}
        <div style={{ flex: 1, padding: 10, display: 'flex', flexDirection: 'column', gap: 7, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--vp-text)' }}>Active View</span>
            <span style={{ fontSize: 9.5, fontFamily: 'var(--vp-font-mono)', color: 'var(--vp-text-muted)' }}>100%</span>
          </div>
          <div
            style={{
              flex: 1,
              borderRadius: 'var(--vp-radius-md)',
              background: 'var(--vp-surface)',
              border: '1px solid var(--vp-border)',
              padding: 9,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ height: 7, width: '58%', borderRadius: 3, background: 'var(--vp-accent)', opacity: 0.22 }} />
            <div style={{ height: 6, width: '84%', borderRadius: 3, background: 'var(--vp-surface-subtle)' }} />
            <div style={{ height: 6, width: '68%', borderRadius: 3, background: 'var(--vp-surface-subtle)' }} />
            <div style={{ marginTop: 'auto', display: 'flex', gap: 5 }}>
              <span style={{ height: 14, width: 42, borderRadius: 'var(--vp-radius-sm)', background: 'var(--vp-accent)', opacity: 0.85 }} />
              <span style={{ height: 14, width: 34, borderRadius: 'var(--vp-radius-sm)', border: '1px solid var(--vp-border)' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variantId === 'nav-sticky-editorial') {
    const brandName = str(props.brandName, 'Monograph');
    const articleTitle = str(props.articleTitle, 'Design Systems at Scale');
    const progress = Math.max(0, Math.min(100, num(props.progressPercent, 42)));
    const showReadTime = bool(props.showReadTime, true);
    const showShare = bool(props.showShareButton, true);

    return (
      <header
        style={{
          position: 'relative',
          height: 52,
          paddingInline: isMobile ? 14 : 20,
          background: 'var(--vp-surface)',
          borderBottom: '1px solid var(--vp-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <span
            style={{
              fontFamily: 'var(--vp-font-heading)',
              fontWeight: 600,
              fontSize: 13,
              color: 'var(--vp-text)',
              whiteSpace: 'nowrap',
            }}
          >
            {brandName}
          </span>
          <span style={{ color: 'var(--vp-border-strong)' }}>/</span>
          <span
            style={{
              fontSize: 12,
              color: 'var(--vp-text-secondary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {articleTitle}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          {showReadTime && !isMobile && (
            <span className="vp-tabular" style={{ fontSize: 11, color: 'var(--vp-text-muted)' }}>
              6 min read
            </span>
          )}
          {showShare && (
            <span
              style={{
                width: 26,
                height: 26,
                borderRadius: 'var(--vp-radius-button)',
                border: '1px solid var(--vp-border)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--vp-text-secondary)',
              }}
            >
              <Share2 size={12} />
            </span>
          )}
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: -1,
            height: 2,
            background: 'transparent',
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              background: 'var(--vp-accent)',
            }}
          />
        </div>
      </header>
    );
  }

  if (variantId === 'nav-breadcrumbs') {
    const rootLabel = str(props.rootLabel, 'Workspace');
    const depth = Math.min(4, Math.max(2, num(props.depth, 3)));
    const showAction = bool(props.showTrailingAction, true);
    const segments = [rootLabel, 'Design Systems', 'Tokens', 'Colors'].slice(0, depth);

    return (
      <div
        style={{
          height: 46,
          paddingInline: 16,
          background: 'var(--vp-surface)',
          borderBottom: '1px solid var(--vp-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, minWidth: 0, overflow: 'hidden' }}>
          {segments.map((seg, i) => {
            const last = i === segments.length - 1;
            return (
              <React.Fragment key={seg + i}>
                {i > 0 && <ChevronRight size={12} style={{ color: 'var(--vp-text-muted)', flexShrink: 0 }} />}
                <span
                  style={{
                    color: last ? 'var(--vp-text)' : 'var(--vp-text-muted)',
                    fontWeight: last ? 600 : 400,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {seg}
                </span>
              </React.Fragment>
            );
          })}
        </nav>
        {showAction && !isMobile && (
          <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--vp-accent)', whiteSpace: 'nowrap' }}>
            + New File
          </span>
        )}
      </div>
    );
  }

  if (variantId === 'nav-step-wizard') {
    const stepCount = Math.min(5, Math.max(3, num(props.stepCount, 4)));
    const currentStep = Math.min(stepCount, Math.max(1, num(props.currentStep, 2)));
    const showDesc = bool(props.showDescriptions, true);
    const stepMeta = [
      { title: 'Identity', desc: 'Colors & type' },
      { title: 'Layout', desc: 'Nav & hero' },
      { title: 'Experience', desc: 'HCI rules' },
      { title: 'Architecture', desc: 'Stack & auth' },
      { title: 'Compile', desc: 'Export spec' },
    ].slice(0, stepCount);

    if (isMobile) {
      return (
        <div style={{ padding: '12px 14px', background: 'var(--vp-surface)', borderBottom: '1px solid var(--vp-border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 6 }}>
            <span style={{ fontWeight: 600, color: 'var(--vp-text)' }}>{stepMeta[currentStep - 1]?.title}</span>
            <span className="vp-tabular" style={{ color: 'var(--vp-text-muted)' }}>Step {currentStep} of {stepCount}</span>
          </div>
          <div style={{ height: 4, borderRadius: 99, background: 'var(--vp-surface-subtle)', overflow: 'hidden' }}>
            <div style={{ width: `${(currentStep / stepCount) * 100}%`, height: '100%', background: 'var(--vp-accent)' }} />
          </div>
        </div>
      );
    }

    return (
      <div style={{ padding: '14px 16px', background: 'var(--vp-surface)', borderBottom: '1px solid var(--vp-border)', display: 'flex', alignItems: 'center', gap: 6 }}>
        {stepMeta.map((step, i) => {
          const idx = i + 1;
          const done = idx < currentStep;
          const active = idx === currentStep;
          return (
            <React.Fragment key={step.title}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 9999,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10.5,
                    fontWeight: 600,
                    background: done || active ? 'var(--vp-accent)' : 'var(--vp-surface-subtle)',
                    color: done || active ? 'var(--vp-accent-fg)' : 'var(--vp-text-muted)',
                    border: done || active ? 'none' : '1px solid var(--vp-border)',
                  }}
                >
                  {done ? <Check size={11} /> : idx}
                </span>
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: active ? 600 : 500, color: active || done ? 'var(--vp-text)' : 'var(--vp-text-muted)' }}>
                    {step.title}
                  </div>
                  {showDesc && !compact && (
                    <div style={{ fontSize: 9.5, color: 'var(--vp-text-muted)' }}>{step.desc}</div>
                  )}
                </div>
              </div>
              {i < stepMeta.length - 1 && (
                <div style={{ flex: 1, height: 1.5, background: done ? 'var(--vp-accent)' : 'var(--vp-border)', minWidth: 10 }} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  if (variantId === 'nav-mobile-bottom-bar') {
    const tabCount = Math.min(5, Math.max(3, num(props.tabCount, 4)));
    const showLabels = bool(props.showLabels, true);
    const showBadge = bool(props.showBadge, true);
    const floating = bool(props.floating, false);
    const tabs = [
      { label: 'Home', icon: Home },
      { label: 'Explore', icon: Search },
      { label: 'Inbox', icon: Inbox, badge: true },
      { label: 'Library', icon: Layers },
      { label: 'Account', icon: User },
    ].slice(0, tabCount);

    return (
      <div style={{ padding: floating ? 10 : 0, background: 'var(--vp-surface-subtle)', display: 'flex', justifyContent: 'center' }}>
        <nav
          aria-label="Bottom tabs"
          style={{
            width: '100%',
            maxWidth: 420,
            background: 'var(--vp-surface)',
            border: floating ? '1px solid var(--vp-border)' : 'none',
            borderTop: floating ? undefined : '1px solid var(--vp-border)',
            borderRadius: floating ? 9999 : 0,
            boxShadow: floating ? 'var(--vp-shadow-md)' : 'none',
            display: 'grid',
            gridTemplateColumns: `repeat(${tabCount}, 1fr)`,
            padding: '8px 6px',
          }}
        >
          {tabs.map((t, i) => {
            const Icon = t.icon;
            const active = i === 0;
            return (
              <div
                key={t.label}
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  color: active ? 'var(--vp-accent)' : 'var(--vp-text-muted)',
                  fontSize: 9.5,
                  fontWeight: active ? 600 : 400,
                }}
              >
                <span style={{ position: 'relative', display: 'inline-flex' }}>
                  <Icon size={15} />
                  {showBadge && t.badge && (
                    <span style={{ position: 'absolute', top: -1, right: -3, width: 6, height: 6, borderRadius: 99, background: 'var(--vp-danger)' }} />
                  )}
                </span>
                {showLabels && <span>{t.label}</span>}
              </div>
            );
          })}
        </nav>
      </div>
    );
  }

  if (variantId === 'nav-workspace-switcher') {
    const orgName = str(props.orgName, 'Northwind Labs');
    const envLabel = str(props.envLabel, 'Production');
    const showAvatar = bool(props.showAvatar, true);

    return (
      <header
        style={{
          height: 52,
          paddingInline: 14,
          background: 'var(--vp-surface)',
          borderBottom: '1px solid var(--vp-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          {brandGlyph}
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vp-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {orgName}
          </span>
          <ChevronDown size={12} style={{ color: 'var(--vp-text-muted)', flexShrink: 0 }} />
          <span
            style={{
              fontSize: 10,
              fontWeight: 600,
              padding: '2px 7px',
              borderRadius: 'var(--vp-radius-badge)',
              background: 'color-mix(in srgb, var(--vp-success) 12%, transparent)',
              color: 'var(--vp-success)',
              whiteSpace: 'nowrap',
            }}
          >
            {envLabel}
          </span>
        </div>
        {showAvatar && (
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: 9999,
              background: 'var(--vp-surface-subtle)',
              border: '1px solid var(--vp-border)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 10,
              fontWeight: 600,
              color: 'var(--vp-text)',
              flexShrink: 0,
            }}
          >
            AK
          </span>
        )}
      </header>
    );
  }

  if (variantId === 'nav-tab-bar') {
    const rawTabs = str(props.tabLabels, 'Overview, Members, Tokens, Audit')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const pillStyle = str(props.style, 'underline') === 'pill';
    const showCounts = bool(props.showCounts, true);

    return (
      <div
        style={{
          paddingInline: 14,
          paddingTop: pillStyle ? 10 : 6,
          paddingBottom: pillStyle ? 10 : 0,
          background: 'var(--vp-surface)',
          borderBottom: '1px solid var(--vp-border)',
          display: 'flex',
          alignItems: 'center',
          gap: pillStyle ? 4 : 16,
          overflowX: 'auto',
        }}
      >
        {rawTabs.slice(0, 5).map((label, i) => {
          const active = i === 0;
          return (
            <span
              key={label + i}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: pillStyle ? '5px 10px' : '8px 0 9px',
                fontSize: 12,
                fontWeight: active ? 600 : 400,
                color: active ? (pillStyle ? 'var(--vp-text)' : 'var(--vp-accent)') : 'var(--vp-text-secondary)',
                background: pillStyle && active ? 'var(--vp-surface-subtle)' : 'transparent',
                borderRadius: pillStyle ? 'var(--vp-radius-button)' : 0,
                borderBottom: !pillStyle ? `2px solid ${active ? 'var(--vp-accent)' : 'transparent'}` : 'none',
                whiteSpace: 'nowrap',
              }}
            >
              <span>{label}</span>
              {showCounts && i === 1 && (
                <span className="vp-tabular" style={{ fontSize: 10, padding: '0 5px', borderRadius: 99, background: 'var(--vp-surface-subtle)', color: 'var(--vp-text-muted)' }}>
                  8
                </span>
              )}
            </span>
          );
        })}
      </div>
    );
  }

  if (variantId === 'nav-pagination') {
    const total = Math.max(3, num(props.totalPages, 8));
    const current = Math.min(total, Math.max(1, num(props.currentPage, 2)));
    const showSize = bool(props.showPageSize, true);

    return (
      <div
        style={{
          padding: '10px 14px',
          background: 'var(--vp-surface)',
          borderTop: '1px solid var(--vp-border)',
          borderBottom: '1px solid var(--vp-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          fontSize: 11.5,
          color: 'var(--vp-text-secondary)',
        }}
      >
        <span className="vp-tabular" style={{ color: 'var(--vp-text-muted)' }}>
          {showSize && !isMobile ? '20 / page · ' : ''}Page {current} of {total}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 26, height: 26, borderRadius: 'var(--vp-radius-sm)', border: '1px solid var(--vp-border)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <ChevronLeft size={12} />
          </span>
          {!isMobile &&
            [1, 2, 3].map((p) => (
              <span
                key={p}
                className="vp-tabular"
                style={{
                  minWidth: 26,
                  height: 26,
                  borderRadius: 'var(--vp-radius-sm)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11.5,
                  fontWeight: p === current ? 600 : 400,
                  background: p === current ? 'var(--vp-accent)' : 'transparent',
                  color: p === current ? 'var(--vp-accent-fg)' : 'var(--vp-text)',
                  border: p === current ? 'none' : '1px solid var(--vp-border)',
                }}
              >
                {p}
              </span>
            ))}
          <span style={{ width: 26, height: 26, borderRadius: 'var(--vp-radius-sm)', border: '1px solid var(--vp-border)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <ChevronRight size={12} />
          </span>
        </div>
      </div>
    );
  }

  // nav-drawer-hybrid
  const brandName = str(props.brandName, 'Vespera');
  const ctaLabel = str(props.ctaLabel, 'Inquire');
  const position = str(props.drawerPosition, 'right');
  const showDrawer = bool(props.showDrawerPreview, true);

  return (
    <div style={{ background: 'var(--vp-bg)', borderBottom: '1px solid var(--vp-border)' }}>
      <header
        style={{
          height: 52,
          paddingInline: 16,
          background: 'var(--vp-surface)',
          borderBottom: '1px solid var(--vp-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={brandBoxStyle}>
          {brandGlyph}
          <span>{brandName}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {!isMobile && (
            <span style={{ fontSize: 12, color: 'var(--vp-text-secondary)', fontWeight: 500 }}>
              {ctaLabel}
            </span>
          )}
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 'var(--vp-radius-button)',
              border: '1px solid var(--vp-border)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--vp-text)',
            }}
          >
            <Menu size={14} />
          </span>
        </div>
      </header>
      {showDrawer && (
        <div
          style={{
            display: 'flex',
            justifyContent: position === 'left' ? 'flex-start' : 'flex-end',
            background: 'rgba(0,0,0,0.08)',
            padding: 8,
          }}
        >
          <div
            style={{
              width: isMobile ? '100%' : 210,
              padding: 12,
              borderRadius: 'var(--vp-radius-md)',
              background: 'var(--vp-surface)',
              border: '1px solid var(--vp-border)',
              boxShadow: 'var(--vp-shadow-md)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--vp-text-muted)' }}>
                Menu
              </span>
              <X size={12} style={{ color: 'var(--vp-text-muted)' }} />
            </div>
            {['01 Work', '02 Practice', '03 Journal', '04 Contact'].map((item) => (
              <div
                key={item}
                style={{
                  fontSize: 12.5,
                  fontFamily: 'var(--vp-font-heading)',
                  padding: '4px 0',
                  borderBottom: '1px solid var(--vp-border)',
                  color: 'var(--vp-text)',
                }}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
