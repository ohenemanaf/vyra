import React, { useState } from 'react';
import { ArrowRight, Check, ChevronDown, Layers, Shield } from 'lucide-react';
import type { ViewportMode } from '@/types/schema';

const str = (v: unknown, fallback: string) =>
  typeof v === 'string' && v.trim().length > 0 ? v : fallback;
const bool = (v: unknown, fallback = false) =>
  typeof v === 'boolean' ? v : fallback;
const num = (v: unknown, fallback: number) =>
  typeof v === 'number' && !Number.isNaN(v) ? v : fallback;

export const LandingSectionPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
  viewport?: ViewportMode;
  compact?: boolean;
}> = ({ variantId, props, viewport = 'desktop', compact = false }) => {
  const isMobile = viewport === 'mobile';
  const [annual, setAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState<number>(0);

  if (variantId === 'sec-logo-trust-strip') {
    const heading = str(props.heading, 'Trusted by product teams crafting reliable software');
    const count = Math.min(6, Math.max(4, num(props.columns, 5)));
    const showDiv = bool(props.showDivider, true);
    const brands = ['MERIDIAN', 'NORTHWIND', 'ATELIER', 'KINETIK', 'STRATA', 'MONOLITH'].slice(0, count);

    return (
      <section
        style={{
          padding: compact ? '16px 14px' : '24px 28px',
          background: 'var(--vp-bg)',
          borderTop: showDiv ? '1px solid var(--vp-border)' : 'none',
          borderBottom: showDiv ? '1px solid var(--vp-border)' : 'none',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--vp-text-muted)', marginBottom: 12 }}>
          {heading}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : `repeat(${count}, 1fr)`, gap: 12, alignItems: 'center' }}>
          {brands.map((b) => (
            <span key={b} style={{ fontFamily: 'var(--vp-font-heading)', fontWeight: 700, fontSize: 11.5, letterSpacing: '0.12em', color: 'var(--vp-text-muted)', opacity: 0.78 }}>
              {b}
            </span>
          ))}
        </div>
      </section>
    );
  }

  if (variantId === 'sec-testimonials') {
    const heading = str(props.heading, 'Teams ship clearer products');
    const count = Math.min(3, Math.max(2, num(props.columns, 3)));
    const showRole = bool(props.showRole, true);
    const quotes = [
      { q: 'Cut design-to-prompt handoff time in half while catching contrast issues early.', name: 'Elena R.', role: 'Staff Designer' },
      { q: 'Finally a tool that thinks in architecture and HCI, not just pretty cards.', name: 'Marcus T.', role: 'Frontend Lead' },
      { q: 'Our whole team shares one consistent token language across projects.', name: 'Priya K.', role: 'Product Director' },
    ].slice(0, count);

    return (
      <section style={{ padding: compact ? 14 : 26, background: 'var(--vp-surface-subtle)' }}>
        <h2 style={{ fontFamily: 'var(--vp-font-heading)', fontSize: compact ? 15 : 20, fontWeight: 600, color: 'var(--vp-text)', margin: '0 0 14px' }}>
          {heading}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : `repeat(${count}, 1fr)`, gap: 10 }}>
          {quotes.map((item) => (
            <div key={item.name} style={{ padding: 12, borderRadius: 'var(--vp-radius-card)', background: 'var(--vp-card-bg)', border: '1px solid var(--vp-card-border)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
              <p style={{ fontSize: 11.5, color: 'var(--vp-text-secondary)', lineHeight: 1.5, margin: 0 }}>“{item.q}”</p>
              <div style={{ fontSize: 11 }}>
                <div style={{ fontWeight: 600, color: 'var(--vp-text)' }}>{item.name}</div>
                {showRole && <div style={{ color: 'var(--vp-text-muted)', fontSize: 10 }}>{item.role}</div>}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (variantId === 'sec-pricing-comparison') {
    const heading = str(props.heading, 'Simple, transparent pricing');
    const badge = str(props.annualDiscount, 'Save 20%');
    const showEnt = bool(props.showEnterprise, true);
    const plans = [
      { name: 'Starter', price: annual ? '$0' : '$0', feats: ['Local projects', 'Core exports'] },
      { name: 'Studio Pro', price: annual ? '$24' : '$29', highlight: true, feats: ['Unlimited systems', 'HCI & Arch audits', 'Custom palettes'] },
      ...(showEnt ? [{ name: 'Team', price: annual ? '$59' : '$74', feats: ['Shared blueprints', 'Audit exports'] }] : []),
    ];

    return (
      <section style={{ padding: compact ? 14 : 26, background: 'var(--vp-bg)' }}>
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <h2 style={{ fontFamily: 'var(--vp-font-heading)', fontSize: compact ? 15 : 21, fontWeight: 600, color: 'var(--vp-text)', margin: 0 }}>
            {heading}
          </h2>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: 3, borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-surface-subtle)', border: '1px solid var(--vp-border)', marginTop: 8 }}>
            <button type="button" onClick={() => setAnnual(false)} style={{ padding: '4px 9px', fontSize: 10.5, borderRadius: 'max(0px, calc(var(--vp-radius-button) - 3px))', background: !annual ? 'var(--vp-surface)' : 'transparent', color: 'var(--vp-text)', border: 'none', fontWeight: !annual ? 600 : 400 }}>
              Monthly
            </button>
            <button type="button" onClick={() => setAnnual(true)} style={{ padding: '4px 9px', fontSize: 10.5, borderRadius: 'max(0px, calc(var(--vp-radius-button) - 3px))', background: annual ? 'var(--vp-surface)' : 'transparent', color: 'var(--vp-text)', border: 'none', fontWeight: annual ? 600 : 400 }}>
              Annual · {badge}
            </button>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : `repeat(${plans.length}, 1fr)`, gap: 10 }}>
          {plans.map((pl) => (
            <div key={pl.name} style={{ padding: 12, borderRadius: 'var(--vp-radius-card)', background: 'var(--vp-card-bg)', border: `1px solid ${pl.highlight ? 'var(--vp-accent)' : 'var(--vp-card-border)'}`, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--vp-text)' }}>{pl.name}</div>
              <div className="vp-tabular" style={{ fontSize: 20, fontWeight: 700, color: 'var(--vp-text)' }}>
                {pl.price}<span style={{ fontSize: 10, fontWeight: 400, color: 'var(--vp-text-muted)' }}>/mo</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 2 }}>
                {pl.feats.map((f) => (
                  <span key={f} style={{ fontSize: 10.5, color: 'var(--vp-text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Check size={10} style={{ color: 'var(--vp-accent)' }} /> {f}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (variantId === 'sec-faq-accordion') {
    const heading = str(props.heading, 'Frequently asked questions');
    const count = Math.min(5, Math.max(3, num(props.itemCount, 4)));
    const faqs = [
      { q: 'Does Visual Prompt Studio require an API key?', a: 'No. Everything compiles and persists locally in IndexedDB.' },
      { q: 'Are fonts bundled offline?', a: 'Yes, all six font families ship inside the production bundle.' },
      { q: 'Can I customize component prompt specs?', a: 'Every variant exposes live property controls and full manual editing.' },
      { q: 'How does HCI validation work?', a: 'It evaluates 7 canonical laws live against your tokens and selections.' },
      { q: 'Which export formats are supported?', a: 'Copy directly or download Markdown (.md) and Plain Text (.txt).' },
    ].slice(0, count);

    return (
      <section style={{ padding: compact ? 14 : 26, background: 'var(--vp-bg)' }}>
        <h2 style={{ fontFamily: 'var(--vp-font-heading)', fontSize: compact ? 15 : 20, fontWeight: 600, color: 'var(--vp-text)', margin: '0 0 10px' }}>
          {heading}
        </h2>
        <div style={{ borderTop: '1px solid var(--vp-border)' }}>
          {faqs.map((item, i) => {
            const open = openFaq === i;
            return (
              <div key={item.q} style={{ borderBottom: '1px solid var(--vp-border)' }}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? -1 : i)}
                  style={{ width: '100%', padding: '9px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, background: 'transparent', border: 'none', textAlign: 'left', fontSize: 12, fontWeight: 500, color: 'var(--vp-text)' }}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={13} style={{ color: 'var(--vp-text-muted)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 160ms ease', flexShrink: 0 }} />
                </button>
                {open && (
                  <p style={{ fontSize: 11.5, color: 'var(--vp-text-secondary)', margin: '0 0 10px', lineHeight: 1.5 }}>{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (variantId === 'sec-process-timeline') {
    const heading = str(props.heading, 'From visual choices to clean spec');
    const count = Math.min(4, Math.max(3, num(props.steps, 3)));
    const numbered = bool(props.numbered, true);
    const steps = [
      { n: '01', t: 'Explore & Select', d: 'Pick design tokens, nav, and UI patterns.' },
      { n: '02', t: 'Validate HCI', d: 'Verify contrast, proximity, and security.' },
      { n: '03', t: 'Compile Prompt', d: 'Export structured instructions for AI tools.' },
      { n: '04', t: 'Ship Cleanly', d: 'Build cohesive software without drift.' },
    ].slice(0, count);

    return (
      <section style={{ padding: compact ? 14 : 26, background: 'var(--vp-surface-subtle)' }}>
        <h2 style={{ fontFamily: 'var(--vp-font-heading)', fontSize: compact ? 15 : 20, fontWeight: 600, color: 'var(--vp-text)', margin: '0 0 12px' }}>
          {heading}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : `repeat(${count}, 1fr)`, gap: 10 }}>
          {steps.map((s) => (
            <div key={s.n} style={{ padding: 12, borderRadius: 'var(--vp-radius-card)', background: 'var(--vp-surface)', border: '1px solid var(--vp-border)' }}>
              {numbered && <div style={{ fontFamily: 'var(--vp-font-mono)', fontSize: 11, fontWeight: 600, color: 'var(--vp-accent)', marginBottom: 4 }}>{s.n}</div>}
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vp-text)' }}>{s.t}</div>
              <div style={{ fontSize: 11, color: 'var(--vp-text-muted)', marginTop: 3, lineHeight: 1.45 }}>{s.d}</div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (variantId === 'sec-integrations-grid') {
    const heading = str(props.heading, 'Connects with your existing stack');
    const cols = Math.min(4, Math.max(3, num(props.columns, 4)));
    const tools = ['React', 'TypeScript', 'Tailwind', 'PostgreSQL', 'Vitest', 'OpenAPI', 'Playwright', 'IndexedDB'].slice(0, cols === 3 ? 6 : 8);

    return (
      <section style={{ padding: compact ? 14 : 24, background: 'var(--vp-bg)' }}>
        <h2 style={{ fontFamily: 'var(--vp-font-heading)', fontSize: compact ? 15 : 19, fontWeight: 600, color: 'var(--vp-text)', margin: '0 0 12px' }}>
          {heading}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : `repeat(${cols}, 1fr)`, gap: 8 }}>
          {tools.map((t) => (
            <div key={t} style={{ padding: '9px 10px', borderRadius: 'var(--vp-radius-md)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5, fontWeight: 500, color: 'var(--vp-text)' }}>
              <Layers size={12} style={{ color: 'var(--vp-accent)', flexShrink: 0 }} />
              <span>{t}</span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (variantId === 'sec-final-cta') {
    const headline = str(props.headline, 'Ready to design with complete clarity?');
    const primary = str(props.primaryLabel, 'Start Locally');
    const showSec = bool(props.showSecondary, true);

    return (
      <section style={{ padding: compact ? 14 : 26, background: 'var(--vp-bg)' }}>
        <div style={{ padding: compact ? 18 : 30, borderRadius: 'var(--vp-radius-xl)', background: 'color-mix(in srgb, var(--vp-accent) 8%, var(--vp-surface))', border: '1px solid var(--vp-border)', display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'flex-start' : 'center', justifyContent: 'space-between', gap: 14 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--vp-font-heading)', fontSize: compact ? 16 : 22, fontWeight: 600, color: 'var(--vp-text)', margin: 0 }}>
              {headline}
            </h2>
            <p style={{ fontSize: 11.5, color: 'var(--vp-text-secondary)', margin: '4px 0 0' }}>
              No accounts, no API keys — everything runs smoothly on localhost.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <span style={{ padding: '7px 14px', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)', fontSize: 11.5, fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              {primary} <ArrowRight size={12} />
            </span>
            {showSec && (
              <span style={{ padding: '7px 12px', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-surface)', border: '1px solid var(--vp-border)', color: 'var(--vp-text)', fontSize: 11.5, fontWeight: 500 }}>
                Explore
              </span>
            )}
          </div>
        </div>
      </section>
    );
  }

  // sec-cookie-privacy
  const msg = str(props.message, 'We use strictly essential local storage. Optional analytics stay off until you opt in.');
  const showManage = bool(props.showManage, true);

  return (
    <div style={{ padding: 12, background: 'var(--vp-surface-subtle)' }}>
      <div style={{ padding: '12px 14px', borderRadius: 'var(--vp-radius-lg)', background: 'var(--vp-surface)', border: '1px solid var(--vp-border)', boxShadow: 'var(--vp-shadow-md)', display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'flex-start' : 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: 'var(--vp-text-secondary)' }}>
          <Shield size={14} style={{ color: 'var(--vp-accent)', flexShrink: 0 }} />
          <span>{msg}</span>
        </div>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          {showManage && (
            <span style={{ padding: '5px 10px', borderRadius: 'var(--vp-radius-button)', border: '1px solid var(--vp-border)', fontSize: 11, color: 'var(--vp-text)' }}>
              Preferences
            </span>
          )}
          <span style={{ padding: '5px 10px', borderRadius: 'var(--vp-radius-button)', border: '1px solid var(--vp-border)', fontSize: 11, color: 'var(--vp-text)' }}>
            Decline
          </span>
          <span style={{ padding: '5px 10px', borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)', fontSize: 11, fontWeight: 500 }}>
            Accept
          </span>
        </div>
      </div>
    </div>
  );
};
