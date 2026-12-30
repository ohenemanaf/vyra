import React from 'react';
import { motion } from 'motion/react';
import type { ViewportMode } from '@/types/schema';

const str = (v: unknown, fallback: string) =>
  typeof v === 'string' && v.trim().length > 0 ? v : fallback;
const bool = (v: unknown, fallback = false) =>
  typeof v === 'boolean' ? v : fallback;
const num = (v: unknown, fallback: number) =>
  typeof v === 'number' && !Number.isNaN(v) ? v : fallback;

export const ChartPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
  viewport?: ViewportMode;
}> = ({ variantId, props, viewport = 'desktop' }) => {
  const isMobile = viewport === 'mobile';
  const cardStyle: React.CSSProperties = {
    width: '100%',
    padding: 14,
    borderRadius: 'var(--vp-radius-card)',
    border: '1px solid var(--vp-border)',
    background: 'var(--vp-surface)',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  };

  if (variantId === 'chart-animated-area') {
    const title = str(props.title, 'Monthly Recurring Revenue');
    const comparison = str(props.seriesMode, 'comparison') === 'comparison';
    const showGrid = bool(props.showGrid, true);
    const showLegend = bool(props.showLegend, true);

    const w = 320;
    const h = 110;
    const primary = [22, 34, 30, 48, 56, 52, 71, 78, 92];
    const prior = [18, 22, 26, 30, 36, 40, 44, 51, 58];
    const toPath = (arr: number[]) =>
      arr
        .map((val, i) => {
          const x = Math.round(10 + (i / (arr.length - 1)) * (w - 20));
          const y = Math.round(h - 14 - (val / 100) * (h - 24));
          return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
        })
        .join(' ');
    const pPath = toPath(primary);
    const cPath = toPath(prior);
    const areaPath = `${pPath} L ${w - 10} ${h - 14} L 10 ${h - 14} Z`;

    return (
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</span>
          {showLegend && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 10, color: 'var(--vp-text-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 8, height: 2.5, borderRadius: 9, background: 'var(--vp-accent)' }} />
                Current
              </span>
              {comparison && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 8, height: 0, borderTop: '2px dashed var(--vp-text-muted)' }} />
                  Prior
                </span>
              )}
            </div>
          )}
        </div>
        <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 112, display: 'block' }} role="img" aria-label={`${title} showing upward trend from 22 to 92`}>
          {showGrid &&
            [24, 52, 80].map((y) => (
              <line key={y} x1="10" y1={y} x2={w - 10} y2={y} stroke="var(--vp-border)" strokeDasharray="3 3" strokeWidth="1" />
            ))}
          <motion.path d={areaPath} fill="var(--vp-accent)" initial={{ opacity: 0 }} animate={{ opacity: 0.13 }} transition={{ duration: 0.6 }} />
          {comparison && (
            <motion.path d={cPath} fill="none" stroke="var(--vp-text-muted)" strokeWidth="1.5" strokeDasharray="4 4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
          )}
          <motion.path d={pPath} fill="none" stroke="var(--vp-accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }} />
        </svg>
      </div>
    );
  }

  if (variantId === 'chart-grouped-bar') {
    const title = str(props.title, 'Pipeline by Quarter');
    const stacked = str(props.barStyle, 'grouped') === 'stacked';
    const showValues = bool(props.showValues, true);
    const showAvg = bool(props.showAverageLine, true);
    const quarters = [
      { label: 'Q1', a: 48, b: 30 },
      { label: 'Q2', a: 66, b: 38 },
      { label: 'Q3', a: 58, b: 42 },
      { label: 'Q4', a: 84, b: 48 },
    ];

    return (
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</span>
          <span style={{ fontSize: 10, fontFamily: 'var(--vp-font-mono)', color: 'var(--vp-text-muted)' }}>{stacked ? 'stacked' : 'grouped'}</span>
        </div>
        <div style={{ position: 'relative', height: 112, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '14px 8px 0', borderBottom: '1px solid var(--vp-border)' }}>
          {showAvg && (
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 58, borderTop: '1px dashed var(--vp-text-muted)', opacity: 0.55, pointerEvents: 'none' }} />
          )}
          {quarters.map((q) => (
            <div key={q.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              {showValues && (
                <span className="vp-tabular" style={{ fontSize: 9.5, fontFamily: 'var(--vp-font-mono)', color: 'var(--vp-text-secondary)' }}>
                  {stacked ? q.a + q.b : q.a}
                </span>
              )}
              {stacked ? (
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{ width: 22, height: Math.min(82, Math.round((q.a + q.b) * 0.62)), transformOrigin: 'bottom', display: 'flex', flexDirection: 'column', borderRadius: 4, overflow: 'hidden' }}
                >
                  <div style={{ flex: q.b, background: 'color-mix(in srgb, var(--vp-accent) 40%, var(--vp-surface))' }} />
                  <div style={{ flex: q.a, background: 'var(--vp-accent)' }} />
                </motion.div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 78 }}>
                  <motion.span initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.45 }} style={{ width: 11, height: `${q.a}%`, background: 'var(--vp-accent)', borderRadius: '3px 3px 0 0', transformOrigin: 'bottom', display: 'block' }} />
                  <motion.span initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.45, delay: 0.06 }} style={{ width: 11, height: `${q.b}%`, background: 'color-mix(in srgb, var(--vp-accent) 36%, var(--vp-surface))', borderRadius: '3px 3px 0 0', transformOrigin: 'bottom', display: 'block' }} />
                </div>
              )}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: 10.5, color: 'var(--vp-text-muted)', paddingInline: 8 }}>
          {quarters.map((q) => <span key={q.label}>{q.label}</span>)}
        </div>
      </div>
    );
  }

  if (variantId === 'chart-donut-gauge') {
    const title = str(props.title, 'Resource Allocation');
    const centerMetric = str(props.centerMetric, '78%');
    const showBreakdown = bool(props.showBreakdown, true);
    const strokeW = Math.min(18, Math.max(8, num(props.ringThickness, 12)));
    const r = 34;
    const circ = 2 * Math.PI * r;
    const segs = [
      { label: 'Product', pct: 46, color: 'var(--vp-accent)' },
      { label: 'Infra', pct: 22, color: 'var(--vp-success)' },
      { label: 'Design', pct: 10, color: 'var(--vp-warning)' },
    ];
    let offset = 0;

    return (
      <div style={cardStyle}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', gap: 18 }}>
          <div style={{ position: 'relative', width: 92, height: 92, shrink: 0 } as React.CSSProperties}>
            <svg viewBox="0 0 92 92" style={{ width: 92, height: 92, transform: 'rotate(-90deg)' }} role="img" aria-label={`${title}: ${centerMetric}`}>
              <circle cx="46" cy="46" r={r} fill="none" stroke="var(--vp-surface-subtle)" strokeWidth={strokeW} />
              {segs.map((seg) => {
                const len = (seg.pct / 100) * circ;
                const el = (
                  <motion.circle
                    key={seg.label}
                    cx="46"
                    cy="46"
                    r={r}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={strokeW}
                    strokeDasharray={`${len} ${circ}`}
                    strokeDashoffset={-offset}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.45 }}
                  />
                );
                offset += len;
                return el;
              })}
            </svg>
            <div className="vp-tabular" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--vp-font-heading)', fontSize: 16, fontWeight: 600, color: 'var(--vp-text)' }}>
              {centerMetric}
            </div>
          </div>

          {showBreakdown && (
            <div style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {segs.map((s) => (
                <div key={s.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11.5 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: 'var(--vp-text-secondary)' }}>
                    <span style={{ width: 8, height: 8, borderRadius: 99, background: s.color }} />
                    {s.label}
                  </span>
                  <span className="vp-tabular" style={{ fontFamily: 'var(--vp-font-mono)', fontWeight: 600, color: 'var(--vp-text)' }}>{s.pct}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (variantId === 'chart-activity-heatmap') {
    const title = str(props.title, 'Workspace Activity');
    const weeks = Math.min(16, Math.max(8, Math.round(num(props.weeks, 12))));
    const showLegend = bool(props.showLegend, true);
    const radius = str(props.cellShape, 'rounded') === 'rounded' ? 3 : 0;

    return (
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</span>
          {showLegend && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 9.5, color: 'var(--vp-text-muted)' }}>
              <span>Less</span>
              {[0.08, 0.25, 0.5, 0.78, 1].map((op) => (
                <span key={op} style={{ width: 8, height: 8, borderRadius: radius, background: op === 0.08 ? 'var(--vp-surface-subtle)' : 'var(--vp-accent)', opacity: op === 0.08 ? 1 : op, display: 'inline-block' }} />
              ))}
              <span>More</span>
            </div>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${weeks}, minmax(8px, 1fr))`, gap: 3 }} role="img" aria-label={`${title} across ${weeks} weeks`}>
          {Array.from({ length: weeks * 5 }, (_, idx) => {
            const level = ((idx * 7 + (idx % 5) * 3) % 11) / 10;
            const active = level > 0.2;
            return (
              <span
                key={idx}
                style={{
                  aspectRatio: '1 / 1',
                  borderRadius: radius,
                  background: active ? 'var(--vp-accent)' : 'var(--vp-surface-subtle)',
                  opacity: active ? Math.min(1, Math.max(0.22, level)) : 1,
                }}
              />
            );
          })}
        </div>
      </div>
    );
  }

  // chart-sparkline-wall
  const columns = Math.min(4, Math.max(2, Math.round(num(props.columns, 3))));
  const showDeltas = bool(props.showDeltas, true);
  const highlightTop = bool(props.highlightTop, true);
  const tiles = [
    { label: 'Conversion', value: '6.8%', delta: '+1.4%', pts: [18, 22, 20, 29, 34, 42] },
    { label: 'Active Users', value: '14.2k', delta: '+8.2%', pts: [20, 24, 28, 30, 36, 44] },
    { label: 'Error Rate', value: '0.18%', delta: '−0.04%', pts: [38, 34, 28, 22, 18, 12] },
    { label: 'P95 Latency', value: '84ms', delta: '−12ms', pts: [40, 38, 32, 28, 25, 20] },
  ].slice(0, columns);

  return (
    <div style={{ width: '100%', display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : `repeat(${columns}, 1fr)`, gap: 8 }}>
      {tiles.map((t, idx) => {
        const d = t.pts
          .map((v, i) => `${i === 0 ? 'M' : 'L'} ${Math.round(i * 18)} ${Math.round(28 - v * 0.52)}`)
          .join(' ');
        const lead = highlightTop && idx === 0;
        return (
          <div
            key={t.label}
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--vp-radius-md)',
              background: 'var(--vp-surface)',
              border: lead ? '1px solid var(--vp-accent)' : '1px solid var(--vp-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)' }}>{t.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 4 }}>
              <span className="vp-tabular" style={{ fontSize: 16, fontWeight: 600, fontFamily: 'var(--vp-font-heading)', color: 'var(--vp-text)' }}>{t.value}</span>
              {showDeltas && (
                <span className="vp-tabular" style={{ fontSize: 9.5, fontWeight: 600, color: 'var(--vp-success)' }}>{t.delta}</span>
              )}
            </div>
            <svg viewBox="0 0 92 26" style={{ width: '100%', height: 22 }} aria-hidden="true">
              <motion.path d={d} fill="none" stroke="var(--vp-accent)" strokeWidth="1.8" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.65, delay: idx * 0.06 }} />
            </svg>
          </div>
        );
      })}
    </div>
  );
};
