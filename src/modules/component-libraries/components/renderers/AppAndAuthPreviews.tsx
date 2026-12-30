import React from 'react';
import {
  Check,
  FileText,
  Fingerprint,
  Folder,
  KeyRound,
  Lock,
  Plus,
  Send,
  Sparkles,
  Square,
} from 'lucide-react';
import type { ViewportMode } from '@/types/schema';

const str = (v: unknown, fallback: string) =>
  typeof v === 'string' && v.trim().length > 0 ? v : fallback;
const bool = (v: unknown, fallback = false) =>
  typeof v === 'boolean' ? v : fallback;
const num = (v: unknown, fallback: number) =>
  typeof v === 'number' && !Number.isNaN(v) ? v : fallback;

export const AuthPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
}> = ({ variantId, props }) => {
  const card: React.CSSProperties = {
    width: '100%',
    maxWidth: 340,
    marginInline: 'auto',
    padding: 18,
    borderRadius: 'var(--vp-radius-xl)',
    background: 'var(--vp-surface)',
    border: '1px solid var(--vp-border)',
    boxShadow: 'var(--vp-shadow-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  };

  if (variantId === 'auth-sign-in') {
    const title = str(props.title, 'Sign in to workspace');
    const showSso = bool(props.showSso, true);
    const showRemember = bool(props.showRemember, true);

    return (
      <div style={card}>
        <div style={{ textAlign: 'center', marginBottom: 4 }}>
          <div style={{ fontFamily: 'var(--vp-font-heading)', fontSize: 16, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
          <div style={{ fontSize: 11, color: 'var(--vp-text-muted)', marginTop: 2 }}>Access your local &amp; shared systems</div>
        </div>
        <input readOnly value="alex@meridian.app" style={{ padding: '7px 10px', borderRadius: 'var(--vp-radius-input)', border: '1px solid var(--vp-border)', fontSize: 11.5, background: 'var(--vp-bg)' }} />
        <input readOnly type="password" value="••••••••" style={{ padding: '7px 10px', borderRadius: 'var(--vp-radius-input)', border: '1px solid var(--vp-border)', fontSize: 11.5, background: 'var(--vp-bg)' }} />
        {showRemember && (
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--vp-text-muted)' }}>
            <span>Remember device</span>
            <span style={{ color: 'var(--vp-accent)' }}>Forgot password?</span>
          </div>
        )}
        <div style={{ padding: '8px', textAlign: 'center', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)', fontSize: 12, fontWeight: 500 }}>
          Continue
        </div>
        {showSso && (
          <div style={{ padding: '7px', textAlign: 'center', borderRadius: 'var(--vp-radius-button)', border: '1px solid var(--vp-border)', fontSize: 11.5, color: 'var(--vp-text)' }}>
            Continue with Passkey / SSO
          </div>
        )}
      </div>
    );
  }

  if (variantId === 'auth-otp-verify') {
    const title = str(props.title, 'Verify your identity');
    const maskedEmail = str(props.maskedEmail, 'd•••@meridian.app');
    const showResend = bool(props.showResend, true);
    return (
      <div style={{ ...card, alignItems: 'center', textAlign: 'center' }}>
        <span style={{ width: 34, height: 34, borderRadius: 'var(--vp-radius-md)', background: 'color-mix(in srgb, var(--vp-accent) 12%, transparent)', color: 'var(--vp-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <KeyRound size={16} />
        </span>
        <div style={{ fontFamily: 'var(--vp-font-heading)', fontSize: 15, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
        <div style={{ fontSize: 11, color: 'var(--vp-text-muted)' }}>Code sent to {maskedEmail}</div>
        <div style={{ display: 'flex', gap: 5, marginBlock: 4 }}>
          {['7', '3', '9', '2', '', ''].map((d, i) => (
            <span key={i} style={{ width: 30, height: 36, borderRadius: 'var(--vp-radius-input)', border: `1.5px solid ${i === 4 ? 'var(--vp-accent)' : 'var(--vp-border)'}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--vp-font-mono)', fontWeight: 600, fontSize: 14, color: 'var(--vp-text)' }}>
              {d}
            </span>
          ))}
        </div>
        <div style={{ width: '100%', padding: '7px', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)', fontSize: 12, fontWeight: 500 }}>
          Verify Code
        </div>
        {showResend && <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)' }}>Resend available in 0:24</div>}
      </div>
    );
  }

  if (variantId === 'auth-onboarding-wizard') {
    const title = str(props.title, 'Personalize your workspace');
    const stepLabel = str(props.stepLabel, 'Step 2 of 3');
    const showSkip = bool(props.showSkip, true);
    return (
      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontFamily: 'var(--vp-font-mono)', color: 'var(--vp-accent)' }}>
          <span>{stepLabel}</span>
          {showSkip && <span style={{ color: 'var(--vp-text-muted)', fontFamily: 'var(--vp-font-body)' }}>Skip</span>}
        </div>
        <div style={{ fontFamily: 'var(--vp-font-heading)', fontSize: 15, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {['Product Design', 'Engineering', 'Founding Team', 'Agency'].map((role, i) => (
            <div key={role} style={{ padding: '8px 10px', borderRadius: 'var(--vp-radius-md)', border: `1px solid ${i === 0 ? 'var(--vp-accent)' : 'var(--vp-border)'}`, background: i === 0 ? 'color-mix(in srgb, var(--vp-accent) 8%, transparent)' : 'var(--vp-bg)', fontSize: 11, fontWeight: i === 0 ? 600 : 400, color: 'var(--vp-text)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{role}</span>
              {i === 0 && <Check size={11} style={{ color: 'var(--vp-accent)' }} />}
            </div>
          ))}
        </div>
        <div style={{ padding: '7px', textAlign: 'center', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)', fontSize: 12, fontWeight: 500 }}>
          Continue
        </div>
      </div>
    );
  }

  if (variantId === 'auth-account-deletion') {
    const title = str(props.title, 'Delete account permanently');
    const requireWord = bool(props.requireConfirmWord, true);
    const showExport = bool(props.showDataExport, true);
    const showCascade = bool(props.showCascadeSummary, true);

    return (
      <div
        style={{
          ...card,
          maxWidth: 380,
          borderColor: 'color-mix(in srgb, var(--vp-danger) 42%, var(--vp-border))',
          background: 'var(--vp-surface)',
        }}
      >
        <div>
          <div style={{ fontFamily: 'var(--vp-font-heading)', fontSize: 14.5, fontWeight: 600, color: 'var(--vp-danger)' }}>
            {title}
          </div>
          <div style={{ fontSize: 11, color: 'var(--vp-text-secondary)', marginTop: 2, lineHeight: 1.45 }}>
            Complies with GDPR &amp; CCPA right-to-be-forgotten. Permanently removes your personal data — never soft-hidden.
          </div>
        </div>

        {showCascade && (
          <div style={{ padding: '8px 10px', borderRadius: 'var(--vp-radius-md)', background: 'color-mix(in srgb, var(--vp-danger) 6%, var(--vp-surface))', fontSize: 10.5, color: 'var(--vp-text-secondary)', lineHeight: 1.5 }}>
            <div>• Hard-deletes profile, workspace data &amp; uploaded files</div>
            <div>• Revokes active sessions, tokens &amp; API keys immediately</div>
            <div>• Dispatches deletion requests to connected subprocessors</div>
          </div>
        )}

        {showExport && (
          <div style={{ padding: '6px 10px', textAlign: 'center', borderRadius: 'var(--vp-radius-button)', border: '1px solid var(--vp-border)', fontSize: 11, fontWeight: 500, color: 'var(--vp-text)' }}>
            Export My Data (JSON) First
          </div>
        )}

        {requireWord && (
          <div>
            <div style={{ fontSize: 10, color: 'var(--vp-text-muted)', marginBottom: 4 }}>
              Type <span style={{ fontFamily: 'var(--vp-font-mono)', fontWeight: 600, color: 'var(--vp-text)' }}>DELETE</span> to confirm
            </div>
            <input
              readOnly
              placeholder="DELETE"
              style={{
                width: '100%',
                padding: '6px 9px',
                borderRadius: 'var(--vp-radius-input)',
                border: '1px solid var(--vp-border)',
                fontSize: 11,
                fontFamily: 'var(--vp-font-mono)',
                background: 'var(--vp-bg)',
                color: 'var(--vp-text)',
              }}
            />
          </div>
        )}

        <div style={{ padding: '8px', textAlign: 'center', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-danger)', color: '#FFFFFF', fontSize: 11.5, fontWeight: 600 }}>
          Delete Account Permanently
        </div>
      </div>
    );
  }

  // auth-passkey-mfa
  const title = str(props.title, 'Use your passkey');
  const showFallback = bool(props.showFallback, true);
  return (
    <div style={{ ...card, alignItems: 'center', textAlign: 'center' }}>
      <span style={{ width: 42, height: 42, borderRadius: 9999, background: 'color-mix(in srgb, var(--vp-accent) 12%, transparent)', color: 'var(--vp-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <Fingerprint size={21} />
      </span>
      <div style={{ fontFamily: 'var(--vp-font-heading)', fontSize: 15, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
      <div style={{ fontSize: 11, color: 'var(--vp-text-muted)', lineHeight: 1.45 }}>Phishing-resistant authentication backed by your device security key.</div>
      <div style={{ width: '100%', padding: '8px', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)', fontSize: 12, fontWeight: 500, display: 'inline-flex', justifyContent: 'center', gap: 6, alignItems: 'center' }}>
        <Lock size={12} /> Authenticate
      </div>
      {showFallback && <div style={{ fontSize: 10.5, color: 'var(--vp-accent)' }}>Use recovery code instead</div>}
    </div>
  );
};

export const AppInterfacePreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
  viewport?: ViewportMode;
}> = ({ variantId, props, viewport = 'desktop' }) => {
  const isMobile = viewport === 'mobile';

  if (variantId === 'app-kanban-board') {
    const colCount = Math.min(3, Math.max(2, num(props.columnCount, 3)));
    const showCounts = bool(props.showCounts, true);
    const showAdd = bool(props.showAddButton, true);
    const cols = [
      { title: 'Backlog', count: 4, cards: ['Audit color tokens', 'Add dark shadows'] },
      { title: 'In Progress', count: 2, cards: ['HCI Lens overlay', 'Prompt diff view'] },
      { title: 'Verified', count: 6, cards: ['16 nav patterns'] },
    ].slice(0, colCount);

    return (
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : `repeat(${colCount}, 1fr)`, gap: 8, width: '100%' }}>
        {cols.map((col) => (
          <div key={col.title} style={{ padding: 8, borderRadius: 'var(--vp-radius-md)', background: 'var(--vp-surface-subtle)', border: '1px solid var(--vp-border)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 600, color: 'var(--vp-text)' }}>
              <span>{col.title}</span>
              {showCounts && <span className="vp-tabular" style={{ color: 'var(--vp-text-muted)' }}>{col.count}</span>}
            </div>
            {col.cards.map((c) => (
              <div key={c} style={{ padding: '8px 9px', borderRadius: 'var(--vp-radius-sm)', background: 'var(--vp-surface)', border: '1px solid var(--vp-border)', fontSize: 11, color: 'var(--vp-text)' }}>
                {c}
              </div>
            ))}
            {showAdd && (
              <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)', display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 4px' }}>
                <Plus size={10} /> Add task
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (variantId === 'app-ai-chat') {
    const modelLabel = str(props.modelLabel, 'Local Engine');
    const showTool = bool(props.showToolCall, true);
    const showStop = bool(props.showStopHint, true);

    return (
      <div style={{ width: '100%', borderRadius: 'var(--vp-radius-card)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '7px 12px', borderBottom: '1px solid var(--vp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
          <span style={{ fontWeight: 600, color: 'var(--vp-text)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Sparkles size={11} style={{ color: 'var(--vp-accent)' }} /> {modelLabel}
          </span>
          {showStop && <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 'var(--vp-radius-badge)', border: '1px solid var(--vp-border)', color: 'var(--vp-text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}><Square size={8} /> Stop</span>}
        </div>
        <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ alignSelf: 'flex-end', maxWidth: '82%', padding: '7px 10px', borderRadius: 'var(--vp-radius-md)', background: 'var(--vp-surface-subtle)', fontSize: 11, color: 'var(--vp-text)' }}>
            Compile a fintech specification with WCAG AAA contrast.
          </div>
          {showTool && (
            <div style={{ fontFamily: 'var(--vp-font-mono)', fontSize: 9.5, color: 'var(--vp-accent)', padding: '3px 8px', borderRadius: 'var(--vp-radius-badge)', background: 'color-mix(in srgb, var(--vp-accent) 10%, transparent)', alignSelf: 'flex-start' }}>
              ● validateArchitectureProportionality()
            </div>
          )}
          <div style={{ fontSize: 11, color: 'var(--vp-text-secondary)', lineHeight: 1.5 }}>
            Enabled passkeys + MFA, immutable audit logging, and 7.2:1 contrast hierarchy across ledger views.
          </div>
        </div>
        <div style={{ margin: '0 10px 10px', padding: '6px 10px', borderRadius: 'var(--vp-radius-input)', border: '1px solid var(--vp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: 'var(--vp-text-muted)' }}>
          <span>Ask a follow-up…</span>
          <Send size={12} style={{ color: 'var(--vp-accent)' }} />
        </div>
      </div>
    );
  }

  if (variantId === 'app-calendar-schedule') {
    const viewLabel = str(props.viewLabel, 'Today · Dec 29');
    const showDots = bool(props.showStatusDots, true);
    const events = [
      { time: '09:30', title: 'Design token review', tone: 'var(--vp-accent)' },
      { time: '11:00', title: 'HCI usability check', tone: 'var(--vp-success)' },
      { time: '14:30', title: 'Architecture sign-off', tone: 'var(--vp-warning)' },
    ];
    return (
      <div style={{ width: '100%', borderRadius: 'var(--vp-radius-card)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', padding: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--vp-text)', marginBottom: 8 }}>{viewLabel}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {events.map((ev) => (
            <div key={ev.time} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span className="vp-tabular" style={{ fontFamily: 'var(--vp-font-mono)', fontSize: 10.5, color: 'var(--vp-text-muted)', width: 38 }}>{ev.time}</span>
              <div style={{ flex: 1, padding: '6px 9px', borderRadius: 'var(--vp-radius-sm)', background: 'var(--vp-surface-subtle)', borderLeft: `3px solid ${ev.tone}`, fontSize: 11.5, color: 'var(--vp-text)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{ev.title}</span>
                {showDots && <span style={{ width: 6, height: 6, borderRadius: 99, background: ev.tone }} />}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variantId === 'app-activity-inbox') {
    const showUnread = bool(props.showUnreadOnly, false);
    const showMark = bool(props.showMarkRead, true);
    const items = [
      { who: 'AR', msg: 'Updated spacing tokens to spacious', time: '2m', unread: true },
      { who: 'MK', msg: 'Exported Fintech Master Spec', time: '18m', unread: true },
      { who: 'JP', msg: 'Verified WCAG AAA palette', time: '1h', unread: false },
    ].filter((i) => !showUnread || i.unread);

    return (
      <div style={{ width: '100%', borderRadius: 'var(--vp-radius-card)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', overflow: 'hidden' }}>
        <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--vp-border)', display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
          <span style={{ fontWeight: 600, color: 'var(--vp-text)' }}>Activity</span>
          {showMark && <span style={{ color: 'var(--vp-accent)', fontSize: 10.5 }}>Mark all read</span>}
        </div>
        {items.map((it, i) => (
          <div key={it.msg} style={{ padding: '8px 12px', borderBottom: i < items.length - 1 ? '1px solid var(--vp-border)' : 'none', display: 'flex', alignItems: 'center', gap: 8, fontSize: 11 }}>
            <span style={{ width: 22, height: 22, borderRadius: 99, background: 'var(--vp-surface-subtle)', fontSize: 9.5, fontWeight: 600, color: 'var(--vp-text)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{it.who}</span>
            <span style={{ flex: 1, color: 'var(--vp-text-secondary)' }}>{it.msg}</span>
            <span style={{ fontSize: 10, color: 'var(--vp-text-muted)' }}>{it.time}</span>
            {it.unread && <span style={{ width: 6, height: 6, borderRadius: 99, background: 'var(--vp-accent)' }} />}
          </div>
        ))}
      </div>
    );
  }

  if (variantId === 'app-analytics-charts') {
    const tf = str(props.timeframe, '30D');
    const showComp = bool(props.showComparison, true);
    const accentMetric = str(props.accentMetric, 'Net Retention');
    const seriesMap: Record<string, number[]> = {
      '7D': [38, 44, 41, 56, 62, 59, 74],
      '30D': [32, 39, 45, 42, 54, 60, 68, 72, 81],
      '90D': [24, 30, 38, 49, 46, 58, 66, 77, 88],
    };
    const pts = seriesMap[tf] ?? seriesMap['30D'];
    const svgW = 240;
    const svgH = 68;
    const pathD = pts
      .map((val, idx) => {
        const x = Math.round((idx / Math.max(1, pts.length - 1)) * (svgW - 12) + 6);
        const y = Math.round(svgH - 8 - (val / 100) * (svgH - 18));
        return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
    const areaD = `${pathD} L ${svgW - 6} ${svgH - 4} L 6 ${svgH - 4} Z`;

    const kpis = [
      { label: accentMetric, value: tf === '7D' ? '114.2%' : tf === '90D' ? '121.8%' : '118.4%', delta: '+4.2%' },
      { label: 'Active Workspaces', value: tf === '7D' ? '1,284' : tf === '90D' ? '4,912' : '2,840', delta: '+12.8%' },
      { label: 'Avg. Task Time', value: tf === '7D' ? '18s' : tf === '90D' ? '14s' : '16s', delta: '−11%' },
    ];
    const bars = [
      { label: 'Organic', pct: 68 },
      { label: 'Direct', pct: 46 },
      { label: 'Partner', pct: 29 },
    ];

    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(3, 1fr)', gap: 8 }}>
          {kpis.map((k) => (
            <div key={k.label} style={{ padding: '10px 11px', borderRadius: 'var(--vp-radius-md)', background: 'var(--vp-surface)', border: '1px solid var(--vp-border)' }}>
              <div style={{ fontSize: 10, color: 'var(--vp-text-muted)' }}>{k.label}</div>
              <div className="vp-tabular" style={{ fontSize: 16, fontWeight: 600, fontFamily: 'var(--vp-font-heading)', color: 'var(--vp-text)', marginTop: 2 }}>{k.value}</div>
              {showComp && (
                <div className="vp-tabular" style={{ fontSize: 10, fontWeight: 600, color: 'var(--vp-success)', marginTop: 1 }}>{k.delta} vs prior</div>
              )}
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.4fr 1fr', gap: 8 }}>
          <div style={{ padding: '10px 12px', borderRadius: 'var(--vp-radius-md)', background: 'var(--vp-surface)', border: '1px solid var(--vp-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--vp-text)' }}>Trend ({tf})</span>
              <span style={{ fontSize: 9.5, fontFamily: 'var(--vp-font-mono)', color: 'var(--vp-text-muted)' }}>tabular-nums</span>
            </div>
            <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', height: 68, display: 'block' }} role="img" aria-label={`Trend sparkline for ${tf}`}>
              <path d={areaD} fill="var(--vp-accent)" fillOpacity="0.12" />
              <path d={pathD} fill="none" stroke="var(--vp-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ padding: '10px 12px', borderRadius: 'var(--vp-radius-md)', background: 'var(--vp-surface)', border: '1px solid var(--vp-border)', display: 'flex', flexDirection: 'column', gap: 7, justifyContent: 'center' }}>
            {bars.map((b) => (
              <div key={b.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--vp-text-secondary)' }}>
                  <span>{b.label}</span>
                  <span className="vp-tabular" style={{ fontFamily: 'var(--vp-font-mono)', color: 'var(--vp-text)' }}>{b.pct}%</span>
                </div>
                <div style={{ height: 5, borderRadius: 99, background: 'var(--vp-surface-subtle)', overflow: 'hidden' }}>
                  <div style={{ width: `${b.pct}%`, height: '100%', borderRadius: 99, background: 'var(--vp-accent)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variantId === 'app-fintech-ledger') {
    const accountLabel = str(props.accountLabel, 'Operating Treasury');
    const showPending = bool(props.showPending, true);
    const currency = str(props.currency, 'USD');
    const sym = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    const rows = [
      { merchant: 'Stripe Payout', meta: 'ACH · Settled', amount: `+${sym}12,480.00`, positive: true, pending: false },
      { merchant: 'Cloud Compute Inc.', meta: 'Card ·••4412 · Pending', amount: `−${sym}642.10`, positive: false, pending: true },
      { merchant: 'Design Guild Retainer', meta: 'Wire · Settled', amount: `−${sym}3,200.00`, positive: false, pending: false },
    ].filter((r) => showPending || !r.pending);

    return (
      <div style={{ width: '100%', borderRadius: 'var(--vp-radius-card)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', overflow: 'hidden' }}>
        <div style={{ padding: '12px 14px', background: 'var(--vp-surface-subtle)', borderBottom: '1px solid var(--vp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
          <div>
            <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--vp-text-muted)', fontWeight: 600 }}>{accountLabel}</div>
            <div className="vp-tabular" style={{ fontSize: 20, fontWeight: 600, fontFamily: 'var(--vp-font-heading)', color: 'var(--vp-text)' }}>{sym}148,920.45</div>
          </div>
          <span style={{ fontSize: 10, fontFamily: 'var(--vp-font-mono)', padding: '2px 7px', borderRadius: 'var(--vp-radius-badge)', border: '1px solid var(--vp-border)', color: 'var(--vp-text-secondary)' }}>{currency}</span>
        </div>
        {rows.map((r, i) => (
          <div key={r.merchant} style={{ padding: '9px 14px', borderBottom: i < rows.length - 1 ? '1px solid var(--vp-border)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--vp-text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{r.merchant}</span>
                {r.pending && (
                  <span style={{ fontSize: 9.5, padding: '1px 6px', borderRadius: 'var(--vp-radius-badge)', background: 'color-mix(in srgb, var(--vp-warning) 16%, transparent)', color: 'var(--vp-warning)', fontWeight: 600 }}>Pending</span>
                )}
              </div>
              <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)' }}>{r.meta}</div>
            </div>
            <span className="vp-tabular" style={{ fontFamily: 'var(--vp-font-mono)', fontSize: 12, fontWeight: 600, color: r.positive ? 'var(--vp-success)' : 'var(--vp-text)', whiteSpace: 'nowrap' }}>
              {r.amount}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (variantId === 'app-ecommerce-checkout') {
    const shippingLabel = str(props.shippingLabel, 'Express (2 days)');
    const showPromo = bool(props.showPromoCode, true);
    const showTrust = bool(props.showTrustNote, true);
    const items = [
      { name: 'Studio Pro License', qty: 1, price: '$129.00' },
      { name: 'Token Sync Add-on', qty: 2, price: '$58.00' },
    ];

    return (
      <div style={{ width: '100%', maxWidth: 380, borderRadius: 'var(--vp-radius-card)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vp-text)' }}>Order Summary</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, borderBottom: '1px solid var(--vp-border)', paddingBottom: 9 }}>
          {items.map((it) => (
            <div key={it.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5 }}>
              <span style={{ color: 'var(--vp-text)' }}>{it.name} <span style={{ color: 'var(--vp-text-muted)' }}>× {it.qty}</span></span>
              <span className="vp-tabular" style={{ fontFamily: 'var(--vp-font-mono)', color: 'var(--vp-text)' }}>{it.price}</span>
            </div>
          ))}
        </div>
        {showPromo && (
          <div style={{ display: 'flex', gap: 6 }}>
            <input readOnly placeholder="Promo code" style={{ flex: 1, padding: '6px 9px', borderRadius: 'var(--vp-radius-input)', border: '1px solid var(--vp-border)', fontSize: 11, background: 'var(--vp-bg)', color: 'var(--vp-text)' }} />
            <span style={{ padding: '6px 10px', borderRadius: 'var(--vp-radius-input)', border: '1px solid var(--vp-border)', fontSize: 11, fontWeight: 500, color: 'var(--vp-text)' }}>Apply</span>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, color: 'var(--vp-text-secondary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span className="vp-tabular" style={{ fontFamily: 'var(--vp-font-mono)' }}>$187.00</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{shippingLabel}</span><span className="vp-tabular" style={{ fontFamily: 'var(--vp-font-mono)' }}>$12.00</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 6, marginTop: 2, borderTop: '1px solid var(--vp-border)', fontSize: 13, fontWeight: 600, color: 'var(--vp-text)' }}>
            <span>Total</span><span className="vp-tabular" style={{ fontFamily: 'var(--vp-font-mono)' }}>$199.00</span>
          </div>
        </div>
        <div style={{ padding: '9px', textAlign: 'center', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)', fontSize: 12, fontWeight: 600 }}>
          Complete Purchase
        </div>
        {showTrust && (
          <div style={{ fontSize: 10, textAlign: 'center', color: 'var(--vp-text-muted)' }}>Encrypted checkout · 30-day instant refund guarantee</div>
        )}
      </div>
    );
  }

  // app-file-manager
  const path = str(props.pathLabel, 'Projects / Visual Prompt');
  const showSizes = bool(props.showSizes, true);
  const files = [
    { name: 'Components', dir: true, size: '15 dirs' },
    { name: 'master-spec.md', dir: false, size: '42 KB' },
    { name: 'tokens.css', dir: false, size: '4.1 KB' },
  ];
  return (
    <div style={{ width: '100%', borderRadius: 'var(--vp-radius-card)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', overflow: 'hidden' }}>
      <div style={{ padding: '7px 12px', background: 'var(--vp-surface-subtle)', borderBottom: '1px solid var(--vp-border)', fontFamily: 'var(--vp-font-mono)', fontSize: 10.5, color: 'var(--vp-text-secondary)' }}>
        {path}
      </div>
      {files.map((f, i) => (
        <div key={f.name} style={{ padding: '8px 12px', borderBottom: i < files.length - 1 ? '1px solid var(--vp-border)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11.5 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: 'var(--vp-text)', fontWeight: f.dir ? 500 : 400 }}>
            {f.dir ? <Folder size={13} style={{ color: 'var(--vp-accent)' }} /> : <FileText size={13} style={{ color: 'var(--vp-text-muted)' }} />}
            {f.name}
          </span>
          {showSizes && <span className="vp-tabular" style={{ fontSize: 10.5, fontFamily: 'var(--vp-font-mono)', color: 'var(--vp-text-muted)' }}>{f.size}</span>}
        </div>
      ))}
    </div>
  );
};
