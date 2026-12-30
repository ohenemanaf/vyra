import React from 'react';
import { ArrowRight, Check, Layers, Sparkles, TrendingUp } from 'lucide-react';
import type { ViewportMode } from '@/types/schema';

const str = (v: unknown, fallback: string) =>
  typeof v === 'string' && v.trim().length > 0 ? v : fallback;
const bool = (v: unknown, fallback = false) =>
  typeof v === 'boolean' ? v : fallback;
const num = (v: unknown, fallback: number) =>
  typeof v === 'number' && !Number.isNaN(v) ? v : fallback;

export const HeroPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
  viewport?: ViewportMode;
  compact?: boolean;
}> = ({ variantId, props, viewport = 'desktop', compact = false }) => {
  const isMobile = viewport === 'mobile';
  const headlineSize = compact ? (isMobile ? 19 : 22) : isMobile ? 26 : 36;

  if (variantId === 'hero-centered-showcase') {
    const eyebrow = str(props.eyebrow, 'Version 2.0 · Now Local-First');
    const headline = str(props.headline, 'Design systems that compile into clear engineering intent.');
    const showMedia = bool(props.showMediaFrame, true);
    const showSecondary = bool(props.showSecondaryCta, true);
    const showProof = bool(props.showSocialProof, false);

    return (
      <section
        style={{
          padding: compact ? '20px 14px' : isMobile ? '36px 18px' : '52px 28px',
          background: 'var(--vp-bg)',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 680, marginInline: 'auto' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 10px',
              borderRadius: 'var(--vp-radius-badge)',
              background: 'color-mix(in srgb, var(--vp-accent) 10%, transparent)',
              color: 'var(--vp-accent)',
              fontSize: 11,
              fontWeight: 500,
              marginBottom: compact ? 10 : 14,
            }}
          >
            <Sparkles size={11} />
            {eyebrow}
          </span>
          <h1
            style={{
              fontFamily: 'var(--vp-font-heading)',
              fontWeight: 'var(--vp-heading-weight)' as unknown as number,
              letterSpacing: 'var(--vp-heading-tracking)',
              fontSize: headlineSize,
              lineHeight: 1.1,
              color: 'var(--vp-text)',
              margin: 0,
            }}
          >
            {headline}
          </h1>
          <p
            style={{
              fontSize: compact ? 12 : 14.5,
              lineHeight: 1.55,
              color: 'var(--vp-text-secondary)',
              margin: compact ? '8px auto 14px' : '14px auto 22px',
              maxWidth: 520,
            }}
          >
            Compose typography, tokens, navigation, and components with immediate preview feedback.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              style={{
                padding: compact ? '6px 12px' : '9px 18px',
                fontSize: compact ? 11.5 : 13,
                fontWeight: 500,
                borderRadius: 'var(--vp-radius-button)',
                background: 'var(--vp-accent)',
                color: 'var(--vp-accent-fg)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              Get Started <ArrowRight size={13} />
            </span>
            {showSecondary && (
              <span
                style={{
                  padding: compact ? '6px 12px' : '9px 18px',
                  fontSize: compact ? 11.5 : 13,
                  fontWeight: 500,
                  borderRadius: 'var(--vp-radius-button)',
                  background: 'var(--vp-surface)',
                  color: 'var(--vp-text)',
                  border: '1px solid var(--vp-border)',
                }}
              >
                Explore Specs
              </span>
            )}
          </div>
          {showProof && (
            <div style={{ marginTop: 14, fontSize: 11, color: 'var(--vp-text-muted)' }}>
              Trusted by product engineering teams · 100% local-first
            </div>
          )}
        </div>

        {showMedia && (
          <div
            style={{
              marginTop: compact ? 16 : 28,
              maxWidth: 820,
              marginInline: 'auto',
              borderRadius: 'var(--vp-radius-xl)',
              border: '1px solid var(--vp-border)',
              background: 'var(--vp-surface)',
              boxShadow: 'var(--vp-shadow-lg)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '7px 12px',
                borderBottom: '1px solid var(--vp-border)',
                background: 'var(--vp-surface-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 10,
                color: 'var(--vp-text-muted)',
              }}
            >
              <span style={{ display: 'inline-flex', gap: 5 }}>
                <span style={{ width: 7, height: 7, borderRadius: 99, background: 'var(--vp-border-strong)' }} />
                <span style={{ width: 7, height: 7, borderRadius: 99, background: 'var(--vp-border-strong)' }} />
                <span style={{ width: 7, height: 7, borderRadius: 99, background: 'var(--vp-border-strong)' }} />
              </span>
              <span style={{ fontFamily: 'var(--vp-font-mono)' }}>studio / workspace</span>
              <span style={{ color: 'var(--vp-success)', fontWeight: 500 }}>● Synced</span>
            </div>
            <div
              style={{
                padding: compact ? 10 : 14,
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : '1.2fr 1fr 1fr',
                gap: 10,
              }}
            >
              {[
                { label: 'Token Health', val: '99.4%', note: 'WCAG AA verified' },
                { label: 'Components', val: '43', note: '10 active categories' },
                { label: 'Spec Output', val: '13', note: 'Structured sections' },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    padding: compact ? 10 : 14,
                    borderRadius: 'var(--vp-radius-md)',
                    background: 'var(--vp-surface-subtle)',
                    border: '1px solid var(--vp-border)',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)' }}>{item.label}</div>
                  <div
                    className="vp-tabular"
                    style={{ fontSize: compact ? 16 : 21, fontWeight: 600, color: 'var(--vp-text)', marginTop: 2 }}
                  >
                    {item.val}
                  </div>
                  {!compact && (
                    <div style={{ fontSize: 10.5, color: 'var(--vp-text-secondary)', marginTop: 3 }}>{item.note}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  if (variantId === 'hero-asymmetric-split') {
    const headline = str(props.headline, 'Built for teams that sweat every pixel and spec.');
    const mediaSide = str(props.mediaSide, 'right');
    const ratio = str(props.splitRatio, '50-50');
    const showMetrics = bool(props.showMetricsStrip, true);
    const cols = isMobile
      ? '1fr'
      : ratio === '55-45'
        ? '1.22fr 1fr'
        : ratio === '45-55'
          ? '1fr 1.22fr'
          : '1fr 1fr';

    const copyCol = (
      <div style={{ textAlign: 'left' }}>
        <h1
          style={{
            fontFamily: 'var(--vp-font-heading)',
            fontWeight: 'var(--vp-heading-weight)' as unknown as number,
            letterSpacing: 'var(--vp-heading-tracking)',
            fontSize: compact ? 18 : isMobile ? 24 : 32,
            lineHeight: 1.12,
            color: 'var(--vp-text)',
            margin: 0,
          }}
        >
          {headline}
        </h1>
        <p style={{ fontSize: compact ? 11.5 : 14, color: 'var(--vp-text-secondary)', marginTop: 10, lineHeight: 1.55 }}>
          Combine structured design identity tokens with live component previews before writing a single line of app code.
        </p>
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <span
            style={{
              padding: compact ? '6px 12px' : '8px 16px',
              fontSize: 12,
              fontWeight: 500,
              borderRadius: 'var(--vp-radius-button)',
              background: 'var(--vp-accent)',
              color: 'var(--vp-accent-fg)',
            }}
          >
            Start Building
          </span>
        </div>
        {showMetrics && (
          <div style={{ display: 'flex', gap: 20, marginTop: compact ? 12 : 20, paddingTop: 12, borderTop: '1px solid var(--vp-border)' }}>
            <div>
              <div className="vp-tabular" style={{ fontSize: compact ? 14 : 18, fontWeight: 600, color: 'var(--vp-text)' }}>10+</div>
              <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)' }}>Nav Variants</div>
            </div>
            <div>
              <div className="vp-tabular" style={{ fontSize: compact ? 14 : 18, fontWeight: 600, color: 'var(--vp-text)' }}>13</div>
              <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)' }}>Prompt Sections</div>
            </div>
          </div>
        )}
      </div>
    );

    const mediaCol = (
      <div
        style={{
          borderRadius: 'var(--vp-radius-xl)',
          border: '1px solid var(--vp-border)',
          background: 'var(--vp-surface-subtle)',
          padding: compact ? 12 : 18,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          minHeight: compact ? 120 : 210,
          justifyContent: 'center',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--vp-text)' }}>System Matrix</span>
          <span style={{ fontSize: 10, color: 'var(--vp-success)', fontWeight: 500 }}>● Verified</span>
        </div>
        {[78, 92, 64].map((w, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--vp-accent)', opacity: 1 - i * 0.25 }} />
            <div style={{ flex: 1, height: 8, borderRadius: 99, background: 'var(--vp-border)' }}>
              <div style={{ width: `${w}%`, height: '100%', borderRadius: 99, background: 'var(--vp-accent)', opacity: 0.75 }} />
            </div>
          </div>
        ))}
      </div>
    );

    return (
      <section
        style={{
          padding: compact ? 16 : isMobile ? '28px 18px' : '44px 28px',
          background: 'var(--vp-bg)',
          display: 'grid',
          gridTemplateColumns: cols,
          gap: compact ? 14 : 32,
          alignItems: 'center',
        }}
      >
        {mediaSide === 'left' && !isMobile ? (
          <>
            {mediaCol}
            {copyCol}
          </>
        ) : (
          <>
            {copyCol}
            {mediaCol}
          </>
        )}
      </section>
    );
  }

  if (variantId === 'hero-editorial-type') {
    const issue = str(props.issueLabel, 'Issue 014 · Systems & Craft');
    const headline = str(props.headline, 'Calm software begins with disciplined typographic hierarchy.');
    const showBar = bool(props.showHairlineMeta, true);
    const center = bool(props.alignCenter, false);

    return (
      <section
        style={{
          padding: compact ? '20px 16px' : isMobile ? '36px 18px' : '56px 32px',
          background: 'var(--vp-bg)',
          textAlign: center ? 'center' : 'left',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--vp-font-mono)',
            fontSize: 10.5,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: 'var(--vp-text-muted)',
            marginBottom: compact ? 8 : 14,
          }}
        >
          {issue}
        </div>
        <h1
          style={{
            fontFamily: 'var(--vp-font-heading)',
            fontWeight: 'var(--vp-heading-weight)' as unknown as number,
            letterSpacing: 'var(--vp-heading-tracking)',
            fontSize: compact ? 22 : isMobile ? 28 : 42,
            lineHeight: 1.05,
            color: 'var(--vp-text)',
            maxWidth: center ? 760 : 720,
            margin: center ? '0 auto' : 0,
          }}
        >
          {headline}
        </h1>
        {showBar && (
          <div
            style={{
              marginTop: compact ? 16 : 28,
              paddingTop: 12,
              borderTop: '1px solid var(--vp-border)',
              display: 'flex',
              justifyContent: center ? 'center' : 'space-between',
              gap: 16,
              fontSize: 11.5,
              color: 'var(--vp-text-secondary)',
            }}
          >
            <span>2026 Edition</span>
            <span style={{ color: 'var(--vp-accent)', fontWeight: 500 }}>Read Specification →</span>
          </div>
        )}
      </section>
    );
  }

  if (variantId === 'hero-bento-showcase') {
    const headline = str(props.headline, 'Every visual decision, unified in one workspace.');
    const count = Math.min(5, Math.max(3, num(props.tileCount, 4)));
    const showCaptions = bool(props.showCaptions, true);
    const tiles = [
      { title: 'Token Engine', sub: 'Semantic colors & scales' },
      { title: 'Navigation', sub: '10 responsive patterns' },
      { title: 'Validation', sub: 'WCAG & conflict checks' },
      { title: 'Prompt Export', sub: 'Structured 13-part spec' },
      { title: 'IndexedDB', sub: '100% local persistence' },
    ].slice(0, count);

    return (
      <section style={{ padding: compact ? 16 : isMobile ? '24px 16px' : '36px 28px', background: 'var(--vp-bg)' }}>
        <h1
          style={{
            fontFamily: 'var(--vp-font-heading)',
            fontSize: compact ? 18 : isMobile ? 22 : 28,
            fontWeight: 600,
            letterSpacing: 'var(--vp-heading-tracking)',
            color: 'var(--vp-text)',
            margin: '0 0 14px',
          }}
        >
          {headline}
        </h1>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
            gap: 10,
          }}
        >
          {tiles.map((t, i) => (
            <div
              key={t.title}
              style={{
                gridColumn: !isMobile && i === 0 ? 'span 2' : 'span 1',
                padding: compact ? 12 : 16,
                borderRadius: 'var(--vp-radius-card)',
                background: i === 0 ? 'var(--vp-surface-subtle)' : 'var(--vp-card-bg)',
                border: '1px solid var(--vp-border)',
                minHeight: compact ? 68 : 96,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Layers size={14} style={{ color: 'var(--vp-accent)' }} />
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vp-text)' }}>{t.title}</div>
                {showCaptions && (
                  <div style={{ fontSize: 11, color: 'var(--vp-text-muted)', marginTop: 2 }}>{t.sub}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // hero-command-input
  const headline = str(props.headline, 'Start from a clean specification, not guesswork.');
  const placeholder = str(props.inputPlaceholder, 'Enter your work email or project name…');
  const buttonLabel = str(props.buttonLabel, 'Start Free');
  const showChips = bool(props.showQuickChips, true);

  return (
    <section
      style={{
        padding: compact ? '22px 14px' : isMobile ? '34px 18px' : '50px 28px',
        background: 'var(--vp-bg)',
        textAlign: 'center',
      }}
    >
      <h1
        style={{
          fontFamily: 'var(--vp-font-heading)',
          fontSize: compact ? 19 : isMobile ? 24 : 32,
          fontWeight: 600,
          letterSpacing: 'var(--vp-heading-tracking)',
          color: 'var(--vp-text)',
          maxWidth: 580,
          margin: '0 auto 14px',
          lineHeight: 1.12,
        }}
      >
        {headline}
      </h1>
      <div
        style={{
          maxWidth: 440,
          marginInline: 'auto',
          padding: 4,
          borderRadius: 'var(--vp-radius-input)',
          border: '1px solid var(--vp-border-strong)',
          background: 'var(--vp-surface)',
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: 6,
          boxShadow: 'var(--vp-shadow-sm)',
        }}
      >
        <input
          type="text"
          readOnly
          placeholder={placeholder}
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            padding: '7px 10px',
            fontSize: 12,
            background: 'transparent',
            color: 'var(--vp-text)',
          }}
        />
        <span
          style={{
            padding: '7px 14px',
            borderRadius: 'max(0px, calc(var(--vp-radius-input) - 3px))',
            background: 'var(--vp-accent)',
            color: 'var(--vp-accent-fg)',
            fontSize: 12,
            fontWeight: 500,
            whiteSpace: 'nowrap',
          }}
        >
          {buttonLabel}
        </span>
      </div>
      {showChips && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
          {['SaaS App', 'Editorial', 'Dev Console'].map((c) => (
            <span
              key={c}
              style={{
                fontSize: 10.5,
                padding: '2px 8px',
                borderRadius: 'var(--vp-radius-badge)',
                border: '1px solid var(--vp-border)',
                color: 'var(--vp-text-secondary)',
                background: 'var(--vp-surface)',
              }}
            >
              {c}
            </span>
          ))}
        </div>
      )}
    </section>
  );
};

export const CardPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
}> = ({ variantId, props }) => {
  const baseCard: React.CSSProperties = {
    borderRadius: 'var(--vp-radius-card)',
    background: 'var(--vp-card-bg)',
    border: '1px solid var(--vp-card-border)',
    boxShadow: 'var(--vp-card-shadow)',
    padding: 16,
    width: '100%',
  };

  if (variantId === 'card-feature-metric') {
    const title = str(props.title, 'Monthly Active Teams');
    const value = str(props.value, '14,820');
    const delta = str(props.delta, '+18.4%');
    const showIcon = bool(props.showIcon, true);
    const showSpark = bool(props.showSparkline, true);

    return (
      <div style={baseCard}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--vp-text-secondary)', fontWeight: 500 }}>{title}</span>
          {showIcon && (
            <span
              style={{
                width: 26,
                height: 26,
                borderRadius: 'var(--vp-radius-sm)',
                background: 'var(--vp-surface-subtle)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--vp-accent)',
              }}
            >
              <TrendingUp size={13} />
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8 }}>
          <span className="vp-tabular" style={{ fontSize: 24, fontWeight: 600, color: 'var(--vp-text)', letterSpacing: '-0.02em' }}>
            {value}
          </span>
          <span
            className="vp-tabular"
            style={{
              fontSize: 11,
              fontWeight: 500,
              padding: '2px 7px',
              borderRadius: 'var(--vp-radius-badge)',
              background: 'color-mix(in srgb, var(--vp-success) 12%, transparent)',
              color: 'var(--vp-success)',
            }}
          >
            {delta}
          </span>
        </div>
        {showSpark && (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 22, marginTop: 12 }}>
            {[35, 50, 42, 68, 60, 82, 95].map((h, i) => (
              <span
                key={i}
                style={{
                  flex: 1,
                  height: `${h}%`,
                  borderRadius: 2,
                  background: i === 6 ? 'var(--vp-accent)' : 'var(--vp-border)',
                }}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (variantId === 'card-editorial-media') {
    const category = str(props.category, 'Design Systems');
    const title = str(props.title, 'Architecting semantic tokens for multi-brand teams');
    const aspect = str(props.aspectRatio, '16/10');
    const showDate = bool(props.showDate, true);
    const showLink = bool(props.showReadLink, true);

    return (
      <div style={{ ...baseCard, padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div
          style={{
            aspectRatio: aspect,
            borderRadius: 'max(0px, calc(var(--vp-radius-card) - 4px))',
            background: 'var(--vp-surface-subtle)',
            border: '1px solid var(--vp-border)',
            position: 'relative',
            overflow: 'hidden',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ width: 24, height: 24, borderRadius: 'var(--vp-radius-sm)', background: 'var(--vp-accent)', opacity: 0.9, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--vp-accent-fg)' }}>
              <Layers size={12} strokeWidth={1.8} />
            </span>
            <span style={{ fontFamily: 'var(--vp-font-mono)', fontSize: 9.5, color: 'var(--vp-text-muted)' }}>SPEC · 01</span>
          </div>
          <div
            style={{
              background: 'var(--vp-surface)',
              border: '1px solid var(--vp-border)',
              borderRadius: 'var(--vp-radius-sm)',
              padding: 8,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              boxShadow: 'var(--vp-shadow-sm)',
            }}
          >
            <div style={{ height: 5, width: '48%', borderRadius: 2, background: 'var(--vp-text)', opacity: 0.18 }} />
            <div style={{ height: 4, width: '82%', borderRadius: 2, background: 'var(--vp-accent)', opacity: 0.3 }} />
            <div style={{ height: 4, width: '64%', borderRadius: 2, background: 'var(--vp-border-strong)', opacity: 0.45 }} />
          </div>
        </div>
        <div style={{ paddingInline: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--vp-text-muted)' }}>
            <span style={{ color: 'var(--vp-accent)', fontWeight: 500 }}>{category}</span>
            {showDate && <span>Oct 2026</span>}
          </div>
          <div style={{ fontFamily: 'var(--vp-font-heading)', fontSize: 14, fontWeight: 600, color: 'var(--vp-text)', marginTop: 4, lineHeight: 1.3 }}>
            {title}
          </div>
          {showLink && (
            <div style={{ fontSize: 11.5, color: 'var(--vp-text-secondary)', marginTop: 8 }}>
              Read essay →
            </div>
          )}
        </div>
      </div>
    );
  }

  if (variantId === 'card-pricing-tier') {
    const planName = str(props.planName, 'Studio Pro');
    const price = str(props.price, '$29');
    const highlighted = bool(props.highlighted, true);
    const featCount = Math.min(6, Math.max(3, num(props.featureCount, 4)));
    const ctaLabel = str(props.ctaLabel, 'Start Pro Trial');
    const features = [
      'Unlimited local projects',
      'Full 13-section compiler',
      'Custom token palettes',
      'Contrast validation audit',
      'Markdown & TXT exports',
      'Prompt revision snapshots',
    ];

    return (
      <div
        style={{
          ...baseCard,
          borderColor: highlighted ? 'var(--vp-accent)' : 'var(--vp-card-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--vp-text)' }}>{planName}</span>
          {highlighted && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: 'var(--vp-radius-badge)',
                background: 'color-mix(in srgb, var(--vp-accent) 12%, transparent)',
                color: 'var(--vp-accent)',
              }}
            >
              Popular
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
          <span className="vp-tabular" style={{ fontSize: 26, fontWeight: 700, color: 'var(--vp-text)' }}>
            {price}
          </span>
          <span style={{ fontSize: 11.5, color: 'var(--vp-text-muted)' }}>/ month</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {features.slice(0, featCount).map((f) => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5, color: 'var(--vp-text-secondary)' }}>
              <Check size={12} style={{ color: 'var(--vp-accent)', flexShrink: 0 }} />
              <span>{f}</span>
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: 4,
            padding: '8px 12px',
            textAlign: 'center',
            borderRadius: 'var(--vp-radius-button)',
            background: highlighted ? 'var(--vp-accent)' : 'var(--vp-surface-subtle)',
            color: highlighted ? 'var(--vp-accent-fg)' : 'var(--vp-text)',
            fontSize: 12,
            fontWeight: 500,
          }}
        >
          {ctaLabel}
        </div>
      </div>
    );
  }

  if (variantId === 'card-horizontal-row') {
    const title = str(props.title, 'Production Design Tokens');
    const subtitle = str(props.subtitle, 'Updated 2 hours ago · 14 components linked');
    const showBadge = bool(props.showBadge, true);
    const showAction = bool(props.showAction, true);

    return (
      <div
        style={{
          ...baseCard,
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span
          style={{
            width: 34,
            height: 34,
            borderRadius: 'var(--vp-radius-md)',
            background: 'var(--vp-surface-subtle)',
            border: '1px solid var(--vp-border)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--vp-accent)',
            flexShrink: 0,
          }}
        >
          <Layers size={15} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vp-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {title}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--vp-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {subtitle}
          </div>
        </div>
        {showBadge && (
          <span
            style={{
              fontSize: 10.5,
              padding: '2px 8px',
              borderRadius: 'var(--vp-radius-badge)',
              background: 'color-mix(in srgb, var(--vp-success) 12%, transparent)',
              color: 'var(--vp-success)',
              fontWeight: 500,
              flexShrink: 0,
            }}
          >
            Active
          </span>
        )}
        {showAction && <ArrowRight size={14} style={{ color: 'var(--vp-text-muted)', flexShrink: 0 }} />}
      </div>
    );
  }

  // card-bento-highlight
  const eyebrow = str(props.eyebrow, 'Compiler Engine');
  const title = str(props.title, 'Zero disconnected templates.');
  const description = str(props.description, 'Resolves cross-component dependencies and surfaces conflicting tokens automatically.');
  const tonal = bool(props.tonalBackground, true);

  return (
    <div
      style={{
        ...baseCard,
        padding: 18,
        background: tonal ? 'var(--vp-surface-subtle)' : 'var(--vp-card-bg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <span style={{ fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--vp-accent)' }}>
        {eyebrow}
      </span>
      <div style={{ fontFamily: 'var(--vp-font-heading)', fontSize: 17, fontWeight: 600, color: 'var(--vp-text)', lineHeight: 1.2 }}>
        {title}
      </div>
      <div style={{ fontSize: 12, color: 'var(--vp-text-secondary)', lineHeight: 1.5 }}>{description}</div>
      <div
        style={{
          marginTop: 6,
          padding: 10,
          borderRadius: 'var(--vp-radius-md)',
          background: 'var(--vp-surface)',
          border: '1px solid var(--vp-border)',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 11,
          fontFamily: 'var(--vp-font-mono)',
          color: 'var(--vp-text-secondary)',
        }}
      >
        <span>validate()</span>
        <span style={{ color: 'var(--vp-success)' }}>0 errors</span>
      </div>
    </div>
  );
};

export const FooterPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
  viewport?: ViewportMode;
}> = ({ variantId, props, viewport = 'desktop' }) => {
  const isMobile = viewport === 'mobile';

  if (variantId === 'footer-multi-column') {
    const brandName = str(props.brandName, 'Meridian');
    const colCount = Math.min(4, Math.max(2, num(props.columns, 3)));
    const showStatus = bool(props.showStatusPill, true);
    const showLegal = bool(props.showLegalRow, true);
    const cols = ['Product', 'System', 'Resources', 'Company'].slice(0, colCount);

    return (
      <footer
        style={{
          background: 'var(--vp-surface)',
          borderTop: '1px solid var(--vp-border)',
          padding: isMobile ? '20px 16px' : '26px 24px',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr 1fr' : `1.5fr repeat(${colCount}, 1fr)`,
            gap: 18,
          }}
        >
          <div style={{ gridColumn: isMobile ? 'span 2' : 'span 1' }}>
            <div style={{ fontFamily: 'var(--vp-font-heading)', fontWeight: 600, fontSize: 13.5, color: 'var(--vp-text)' }}>
              {brandName}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--vp-text-muted)', marginTop: 6, maxWidth: 200, lineHeight: 1.5 }}>
              Local-first visual prompt studio for disciplined design systems.
            </div>
            {showStatus && (
              <div style={{ marginTop: 10, fontSize: 10.5, color: 'var(--vp-success)', fontWeight: 500 }}>
                ● Operational
              </div>
            )}
          </div>
          {cols.map((c) => (
            <div key={c}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--vp-text)', marginBottom: 8 }}>{c}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 11.5, color: 'var(--vp-text-secondary)' }}>
                <span>Overview</span>
                <span>Specs</span>
                <span>Guides</span>
              </div>
            </div>
          ))}
        </div>
        {showLegal && (
          <div
            style={{
              marginTop: 20,
              paddingTop: 14,
              borderTop: '1px solid var(--vp-border)',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 11,
              color: 'var(--vp-text-muted)',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span>© 2026 {brandName}</span>
            <span>Privacy · Terms</span>
          </div>
        )}
      </footer>
    );
  }

  if (variantId === 'footer-minimal-row') {
    const brandName = str(props.brandName, 'Meridian Studio');
    const showLinks = bool(props.showLinks, true);
    const showBadge = bool(props.showLocalBadge, true);

    return (
      <footer
        style={{
          background: 'var(--vp-surface)',
          borderTop: '1px solid var(--vp-border)',
          padding: '16px 20px',
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          justifyContent: 'space-between',
          alignItems: isMobile ? 'flex-start' : 'center',
          gap: 10,
          fontSize: 11.5,
          color: 'var(--vp-text-muted)',
        }}
      >
        <span>© 2026 {brandName}</span>
        {showLinks && (
          <div style={{ display: 'flex', gap: 14, color: 'var(--vp-text-secondary)' }}>
            <span>Docs</span>
            <span>Privacy</span>
            <span>Changelog</span>
          </div>
        )}
        {showBadge && (
          <span style={{ fontFamily: 'var(--vp-font-mono)', fontSize: 10.5 }}>v1.0 · Local</span>
        )}
      </footer>
    );
  }

  if (variantId === 'footer-newsletter-hybrid') {
    const brandName = str(props.brandName, 'Monograph');
    const title = str(props.newsletterTitle, 'Product notes, quarterly.');
    const cta = str(props.ctaLabel, 'Join');

    return (
      <footer
        style={{
          background: 'var(--vp-surface)',
          borderTop: '1px solid var(--vp-border)',
          padding: '22px 20px',
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '1.4fr 1fr 1fr',
          gap: 20,
        }}
      >
        <div>
          <div style={{ fontFamily: 'var(--vp-font-heading)', fontWeight: 600, fontSize: 13.5, color: 'var(--vp-text)' }}>
            {title}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10, maxWidth: 280 }}>
            <input
              readOnly
              placeholder="name@studio.com"
              style={{
                flex: 1,
                minWidth: 0,
                padding: '6px 10px',
                borderRadius: 'var(--vp-radius-input)',
                border: '1px solid var(--vp-border)',
                background: 'var(--vp-bg)',
                fontSize: 11.5,
              }}
            />
            <span
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--vp-radius-button)',
                background: 'var(--vp-accent)',
                color: 'var(--vp-accent-fg)',
                fontSize: 11.5,
                fontWeight: 500,
              }}
            >
              {cta}
            </span>
          </div>
        </div>
        {['Index', 'Studio'].map((col) => (
          <div key={col}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--vp-text)', marginBottom: 6 }}>{col}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11.5, color: 'var(--vp-text-secondary)' }}>
              <span>{brandName}</span>
              <span>Archive</span>
            </div>
          </div>
        ))}
      </footer>
    );
  }

  // footer-editorial-wordmark
  const wordmark = str(props.wordmark, 'VISUAL PROMPT');
  const tagline = str(props.tagline, 'Engineered for clarity and craft.');
  const showHairline = bool(props.showHairline, true);

  return (
    <footer
      style={{
        background: 'var(--vp-bg)',
        borderTop: showHairline ? '1px solid var(--vp-border)' : 'none',
        padding: isMobile ? '18px 14px 12px' : '24px 22px 14px',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--vp-text-secondary)', marginBottom: 14 }}>
        <span>{tagline}</span>
        <span>© 2026</span>
      </div>
      <div
        style={{
          fontFamily: 'var(--vp-font-heading)',
          fontWeight: 700,
          letterSpacing: '-0.04em',
          lineHeight: 0.9,
          fontSize: isMobile ? 28 : 46,
          color: 'var(--vp-text)',
          whiteSpace: 'nowrap',
        }}
      >
        {wordmark}
      </div>
    </footer>
  );
};
