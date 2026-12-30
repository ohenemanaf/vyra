import React, { useState } from 'react';
import { AlertCircle, ChevronDown, Copy, Layers, WifiOff } from 'lucide-react';

const str = (v: unknown, fallback: string) =>
  typeof v === 'string' && v.trim().length > 0 ? v : fallback;
const bool = (v: unknown, fallback = false) =>
  typeof v === 'boolean' ? v : fallback;
const num = (v: unknown, fallback: number) =>
  typeof v === 'number' && !Number.isNaN(v) ? v : fallback;

export const ContentPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
}> = ({ variantId, props }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [openAcc, setOpenAcc] = useState(0);

  if (variantId === 'cnt-tabs-panel') {
    const tabs = str(props.tabs, 'Overview, Specs, Usage').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 4);
    const showBorder = bool(props.showBorder, true);
    const bodies = [
      'Balanced visual summary using active spacing and surface tokens.',
      'Typed schema specification compiled cleanly into Markdown & TXT.',
      'Keyboard-navigable tablist supporting arrow keys and Escape.',
    ];

    return (
      <div style={{ width: '100%', borderRadius: 'var(--vp-radius-card)', border: showBorder ? '1px solid var(--vp-border)' : 'none', background: 'var(--vp-surface)', overflow: 'hidden' }}>
        <div role="tablist" style={{ display: 'flex', borderBottom: '1px solid var(--vp-border)', paddingInline: 8, gap: 4 }}>
          {tabs.map((t, i) => (
            <button
              key={t + i}
              type="button"
              role="tab"
              aria-selected={activeTab === i}
              onClick={() => setActiveTab(i)}
              style={{
                padding: '8px 10px',
                fontSize: 11.5,
                fontWeight: activeTab === i ? 600 : 400,
                color: activeTab === i ? 'var(--vp-accent)' : 'var(--vp-text-secondary)',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${activeTab === i ? 'var(--vp-accent)' : 'transparent'}`,
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div style={{ padding: 14, fontSize: 11.5, color: 'var(--vp-text-secondary)', lineHeight: 1.5 }}>
          {bodies[activeTab % bodies.length]}
        </div>
      </div>
    );
  }

  if (variantId === 'cnt-accordion-list') {
    const count = Math.min(4, Math.max(2, num(props.itemCount, 3)));
    const bordered = bool(props.bordered, true);
    const rows = [
      { t: 'Typography tokens', b: 'Local bundled fonts with modular scale ratio.' },
      { t: 'Interaction rules', b: 'Doherty threshold target feedback under 150ms.' },
      { t: 'Security controls', b: 'OWASP baseline, input validation, and audit logs.' },
      { t: 'Testing coverage', b: 'Unit, integration, e2e, and accessibility checks.' },
    ].slice(0, count);

    return (
      <div style={{ width: '100%', borderRadius: 'var(--vp-radius-card)', border: bordered ? '1px solid var(--vp-border)' : 'none', background: 'var(--vp-surface)', overflow: 'hidden' }}>
        {rows.map((r, i) => (
          <div key={r.t} style={{ borderBottom: i < rows.length - 1 ? '1px solid var(--vp-border)' : 'none' }}>
            <button
              type="button"
              onClick={() => setOpenAcc(openAcc === i ? -1 : i)}
              style={{ width: '100%', padding: '9px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'transparent', border: 'none', fontSize: 11.5, fontWeight: 500, color: 'var(--vp-text)' }}
            >
              <span>{r.t}</span>
              <ChevronDown size={13} style={{ transform: openAcc === i ? 'rotate(180deg)' : 'none', color: 'var(--vp-text-muted)', transition: 'transform 160ms ease' }} />
            </button>
            {openAcc === i && (
              <div style={{ padding: '0 12px 10px', fontSize: 11, color: 'var(--vp-text-secondary)' }}>{r.b}</div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (variantId === 'cnt-avatar-stack') {
    const visible = Math.min(5, Math.max(2, num(props.visibleCount, 4)));
    const overflow = str(props.overflowLabel, '+8');
    const presence = bool(props.showPresence, true);
    const initials = ['AK', 'ER', 'MT', 'PK', 'JL'].slice(0, visible);

    return (
      <div style={{ display: 'inline-flex', alignItems: 'center' }}>
        {initials.map((ini, i) => (
          <span
            key={ini}
            style={{
              position: 'relative',
              width: 30,
              height: 30,
              borderRadius: 9999,
              marginLeft: i === 0 ? 0 : -8,
              background: i % 2 === 0 ? 'var(--vp-accent)' : 'var(--vp-surface-subtle)',
              color: i % 2 === 0 ? 'var(--vp-accent-fg)' : 'var(--vp-text)',
              border: '2px solid var(--vp-surface)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 10,
              fontWeight: 600,
            }}
          >
            {ini}
            {presence && i === 0 && (
              <span style={{ position: 'absolute', bottom: -1, right: -1, width: 8, height: 8, borderRadius: 99, background: 'var(--vp-success)', border: '1.5px solid var(--vp-surface)' }} />
            )}
          </span>
        ))}
        <span
          className="vp-tabular"
          style={{
            height: 28,
            paddingInline: 8,
            marginLeft: -6,
            borderRadius: 9999,
            background: 'var(--vp-surface-subtle)',
            border: '2px solid var(--vp-surface)',
            fontSize: 10.5,
            fontWeight: 600,
            color: 'var(--vp-text-secondary)',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          {overflow}
        </span>
      </div>
    );
  }

  if (variantId === 'cnt-progress-metrics') {
    const label = str(props.label, 'Specification Readiness');
    const percent = Math.max(0, Math.min(100, num(props.percent, 78)));
    const showRing = bool(props.showRing, true);
    const circ = 2 * Math.PI * 16;

    return (
      <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: 12, borderRadius: 'var(--vp-radius-card)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 6 }}>
            <span style={{ fontWeight: 500, color: 'var(--vp-text)' }}>{label}</span>
            <span className="vp-tabular" style={{ fontFamily: 'var(--vp-font-mono)', color: 'var(--vp-text-secondary)' }}>{percent}%</span>
          </div>
          <div style={{ height: 6, borderRadius: 99, background: 'var(--vp-surface-subtle)', overflow: 'hidden' }}>
            <div style={{ width: `${percent}%`, height: '100%', background: 'var(--vp-accent)', borderRadius: 99 }} />
          </div>
        </div>
        {showRing && (
          <svg width="42" height="42" viewBox="0 0 42 42" style={{ flexShrink: 0 }}>
            <circle cx="21" cy="21" r="16" fill="none" stroke="var(--vp-surface-subtle)" strokeWidth="4" />
            <circle
              cx="21"
              cy="21"
              r="16"
              fill="none"
              stroke="var(--vp-accent)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - percent / 100)}
              transform="rotate(-90 21 21)"
            />
          </svg>
        )}
      </div>
    );
  }

  // cnt-code-tooltip
  const lang = str(props.language, 'css');
  const showTip = bool(props.showTooltipPreview, true);
  return (
    <div style={{ width: '100%', position: 'relative' }}>
      <div style={{ borderRadius: 'var(--vp-radius-md)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface-subtle)', overflow: 'hidden' }}>
        <div style={{ padding: '6px 10px', borderBottom: '1px solid var(--vp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10.5, fontFamily: 'var(--vp-font-mono)', color: 'var(--vp-text-muted)' }}>
          <span>{lang}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Copy size={11} /> Copy</span>
        </div>
        <pre style={{ margin: 0, padding: 10, fontFamily: 'var(--vp-font-mono)', fontSize: 11, color: 'var(--vp-text)', overflowX: 'auto' }}>
          {`:root {\n  --vp-accent: #0071E3;\n  --vp-radius-card: 14px;\n}`}
        </pre>
      </div>
      {showTip && (
        <span style={{ position: 'absolute', top: -10, right: 8, padding: '2px 7px', borderRadius: 6, background: 'var(--vp-text)', color: 'var(--vp-bg)', fontSize: 9.5, fontWeight: 500, boxShadow: 'var(--vp-shadow-sm)' }}>
          Click to copy tokens
        </span>
      )}
    </div>
  );
};

export const StatePreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
}> = ({ variantId, props }) => {
  if (variantId === 'state-skeleton-loader') {
    const rows = Math.min(4, Math.max(2, num(props.rows, 3)));
    const showAvatar = bool(props.showAvatar, true);
    return (
      <div style={{ width: '100%', padding: 12, borderRadius: 'var(--vp-radius-card)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', display: 'flex', flexDirection: 'column', gap: 9 }}>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="animate-pulse" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {showAvatar && <span style={{ width: 26, height: 26, borderRadius: 99, background: 'var(--vp-surface-subtle)', flexShrink: 0 }} />}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ height: 8, width: i % 2 === 0 ? '62%' : '48%', borderRadius: 4, background: 'var(--vp-surface-subtle)' }} />
              <span style={{ height: 6, width: '88%', borderRadius: 4, background: 'var(--vp-surface-subtle)', opacity: 0.7 }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variantId === 'state-empty-canvas') {
    const title = str(props.title, 'No projects yet');
    const cta = str(props.ctaLabel, 'Create First Project');
    const showSec = bool(props.showSecondary, true);
    return (
      <div style={{ width: '100%', padding: 20, borderRadius: 'var(--vp-radius-card)', border: '1px dashed var(--vp-border-strong)', background: 'var(--vp-surface)', textAlign: 'center' }}>
        <span style={{ width: 32, height: 32, borderRadius: 'var(--vp-radius-md)', background: 'var(--vp-surface-subtle)', color: 'var(--vp-text-muted)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
          <Layers size={15} />
        </span>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
        <div style={{ fontSize: 11, color: 'var(--vp-text-muted)', marginTop: 3 }}>Start from a curated visual blueprint or blank canvas.</div>
        <div style={{ marginTop: 10, display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <span style={{ padding: '6px 12px', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)', fontSize: 11, fontWeight: 500 }}>{cta}</span>
          {showSec && <span style={{ fontSize: 11, color: 'var(--vp-text-secondary)' }}>Browse Explore</span>}
        </div>
      </div>
    );
  }

  if (variantId === 'state-error-recovery') {
    const title = str(props.title, 'Could not load records');
    const retry = str(props.retryLabel, 'Try Again');
    const showDetails = bool(props.showDetails, true);
    return (
      <div style={{ width: '100%', padding: 14, borderRadius: 'var(--vp-radius-card)', border: '1px solid color-mix(in srgb, var(--vp-danger) 28%, transparent)', background: 'color-mix(in srgb, var(--vp-danger) 6%, var(--vp-surface))', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <AlertCircle size={16} style={{ color: 'var(--vp-danger)', flexShrink: 0, marginTop: 1 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
          <div style={{ fontSize: 11, color: 'var(--vp-text-secondary)', marginTop: 2 }}>Your local changes remain safe. Retry to refresh the view.</div>
          {showDetails && <div style={{ fontFamily: 'var(--vp-font-mono)', fontSize: 10, color: 'var(--vp-text-muted)', marginTop: 4 }}>REF: ERR_SYNC_TIMEOUT</div>}
          <span style={{ display: 'inline-block', marginTop: 8, padding: '5px 10px', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-surface)', border: '1px solid var(--vp-border)', fontSize: 11, fontWeight: 500, color: 'var(--vp-text)' }}>
            {retry}
          </span>
        </div>
      </div>
    );
  }

  // state-offline-sync
  const msg = str(props.message, 'Offline mode · 3 edits queued locally in IndexedDB');
  const showRetry = bool(props.showRetry, true);
  return (
    <div style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--vp-radius-md)', border: '1px solid color-mix(in srgb, var(--vp-warning) 30%, transparent)', background: 'color-mix(in srgb, var(--vp-warning) 10%, var(--vp-surface))', display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: 'var(--vp-text)' }}>
      <WifiOff size={13} style={{ color: 'var(--vp-warning)', flexShrink: 0 }} />
      <span style={{ flex: 1 }}>{msg}</span>
      {showRetry && <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--vp-warning)', whiteSpace: 'nowrap' }}>Sync Now</span>}
    </div>
  );
};
