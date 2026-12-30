import React, { useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronRight, Download, Layers, Loader2, Trash2 } from 'lucide-react';
import type { ViewportMode } from '@/types/schema';

const str = (v: unknown, fallback: string) =>
  typeof v === 'string' && v.trim().length > 0 ? v : fallback;
const bool = (v: unknown, fallback = false) =>
  typeof v === 'boolean' ? v : fallback;
const num = (v: unknown, fallback: number) =>
  typeof v === 'number' && !Number.isNaN(v) ? v : fallback;

export const ButtonPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
  viewport?: ViewportMode;
}> = ({ variantId, props, viewport = 'desktop' }) => {
  const [activeSeg, setActiveSeg] = useState(0);
  const size = str(props.size, 'md');
  const pad =
    size === 'sm' ? '6px 11px' : size === 'lg' ? '11px 20px' : '8px 15px';
  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 14 : 13;

  if (variantId === 'btn-solid-primary') {
    const label = str(props.label, 'Create Project');
    const showIcon = bool(props.showIcon, true);
    const fullMobile = bool(props.fullWidthMobile, false) && viewport === 'mobile';
    const uppercase = bool(props.uppercase, false);

    return (
      <button
        type="button"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 7,
          width: fullMobile ? '100%' : 'auto',
          padding: pad,
          fontSize: uppercase ? fontSize - 1 : fontSize,
          fontWeight: 500,
          letterSpacing: uppercase ? '0.06em' : '-0.01em',
          textTransform: uppercase ? 'uppercase' : 'none',
          borderRadius: 'var(--vp-radius-button)',
          background: 'var(--vp-accent)',
          color: 'var(--vp-accent-fg)',
          border: '1px solid transparent',
          boxShadow: 'var(--vp-shadow-sm)',
        }}
      >
        <span>{label}</span>
        {showIcon && <ArrowRight size={size === 'sm' ? 13 : 14} />}
      </button>
    );
  }

  if (variantId === 'btn-soft-tonal') {
    const label = str(props.label, 'Duplicate');
    const tintAccent = bool(props.tintAccent, true);
    const showIcon = bool(props.showIcon, true);

    return (
      <button
        type="button"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          padding: pad,
          fontSize,
          fontWeight: 500,
          borderRadius: 'var(--vp-radius-button)',
          background: tintAccent
            ? 'color-mix(in srgb, var(--vp-accent) 12%, transparent)'
            : 'var(--vp-surface-subtle)',
          color: tintAccent ? 'var(--vp-accent)' : 'var(--vp-text)',
          border: '1px solid transparent',
        }}
      >
        {showIcon && <Layers size={size === 'sm' ? 13 : 14} />}
        <span>{label}</span>
      </button>
    );
  }

  if (variantId === 'btn-outlined') {
    const label = str(props.label, 'Export Spec');
    const strong = bool(props.strongBorder, false);
    const showIcon = bool(props.showIcon, true);

    return (
      <button
        type="button"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          padding: pad,
          fontSize,
          fontWeight: 500,
          borderRadius: 'var(--vp-radius-button)',
          background: 'var(--vp-surface)',
          color: 'var(--vp-text)',
          border: `1px solid ${strong ? 'var(--vp-border-strong)' : 'var(--vp-border)'}`,
        }}
      >
        {showIcon && <Download size={size === 'sm' ? 13 : 14} />}
        <span>{label}</span>
      </button>
    );
  }

  if (variantId === 'btn-ghost-subtle') {
    const label = str(props.label, 'Learn more');
    const showIcon = bool(props.showIcon, true);
    const underline = bool(props.underlineOnHover, false);

    return (
      <button
        type="button"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: pad,
          fontSize,
          fontWeight: 500,
          borderRadius: 'var(--vp-radius-button)',
          background: 'transparent',
          color: 'var(--vp-text-secondary)',
          border: '1px solid transparent',
          textDecoration: underline ? 'underline' : 'none',
          textUnderlineOffset: 3,
        }}
      >
        <span>{label}</span>
        {showIcon && <ChevronRight size={14} />}
      </button>
    );
  }

  if (variantId === 'btn-destructive') {
    const label = str(props.label, 'Delete Workspace');
    const solid = str(props.style, 'solid') === 'solid';
    const showIcon = bool(props.showIcon, true);
    return (
      <button
        type="button"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          padding: pad,
          fontSize,
          fontWeight: 500,
          borderRadius: 'var(--vp-radius-button)',
          background: solid ? 'var(--vp-danger)' : 'transparent',
          color: solid ? '#FFFFFF' : 'var(--vp-danger)',
          border: `1px solid ${solid ? 'transparent' : 'var(--vp-danger)'}`,
        }}
      >
        {showIcon && <Trash2 size={size === 'sm' ? 13 : 14} />}
        <span>{label}</span>
      </button>
    );
  }

  if (variantId === 'btn-loading-async') {
    const label = str(props.label, 'Save Changes');
    const loadingText = str(props.loadingText, 'Saving…');
    const isLoading = bool(props.isLoading, true);
    return (
      <button
        type="button"
        disabled={isLoading}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          padding: pad,
          fontSize,
          fontWeight: 500,
          borderRadius: 'var(--vp-radius-button)',
          background: 'var(--vp-accent)',
          color: 'var(--vp-accent-fg)',
          opacity: isLoading ? 0.8 : 1,
          border: 'none',
        }}
      >
        {isLoading && <Loader2 size={14} className="animate-spin" />}
        <span>{isLoading ? loadingText : label}</span>
      </button>
    );
  }

  if (variantId === 'btn-split-dropdown') {
    const label = str(props.label, 'Export Markdown');
    const showMenu = bool(props.showMenuPreview, true);
    return (
      <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        <div
          style={{
            display: 'inline-flex',
            borderRadius: 'var(--vp-radius-button)',
            overflow: 'hidden',
            background: 'var(--vp-accent)',
            color: 'var(--vp-accent-fg)',
            boxShadow: 'var(--vp-shadow-sm)',
          }}
        >
          <span style={{ padding: pad, fontSize, fontWeight: 500 }}>{label}</span>
          <span
            style={{
              paddingInline: 9,
              display: 'inline-flex',
              alignItems: 'center',
              borderLeft: '1px solid rgba(255,255,255,0.22)',
            }}
          >
            <ChevronDown size={13} />
          </span>
        </div>
        {showMenu && (
          <div
            style={{
              padding: 4,
              borderRadius: 'var(--vp-radius-md)',
              background: 'var(--vp-surface)',
              border: '1px solid var(--vp-border)',
              boxShadow: 'var(--vp-shadow-md)',
              fontSize: 11,
              color: 'var(--vp-text)',
              minWidth: 140,
            }}
          >
            {['Export .TXT', 'Export .JSON'].map((it) => (
              <div key={it} style={{ padding: '4px 8px', borderRadius: 'var(--vp-radius-sm)' }}>
                {it}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // btn-segmented-group
  const count = Math.min(4, Math.max(2, num(props.optionCount, 3)));
  const labels = str(props.labels, 'Day, Week, Month')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const items = Array.from({ length: count }, (_, i) => labels[i] ?? `Option ${i + 1}`);
  const elevated = bool(props.elevatedThumb, true);
  const compact = bool(props.compact, false);

  return (
    <div
      role="radiogroup"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: 3,
        gap: 2,
        borderRadius: 'var(--vp-radius-button)',
        background: 'var(--vp-surface-subtle)',
        border: '1px solid var(--vp-border)',
      }}
    >
      {items.map((item, idx) => {
        const active = idx === activeSeg;
        return (
          <button
            key={item + idx}
            type="button"
            onClick={() => setActiveSeg(idx)}
            style={{
              padding: compact ? '4px 10px' : '6px 12px',
              fontSize: 12,
              fontWeight: active ? 600 : 400,
              borderRadius: 'max(0px, calc(var(--vp-radius-button) - 3px))',
              background: active ? 'var(--vp-surface)' : 'transparent',
              color: active ? 'var(--vp-text)' : 'var(--vp-text-secondary)',
              border: 'none',
              boxShadow: active && elevated ? 'var(--vp-shadow-sm)' : 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
};

function getToneVar(tone: string): string {
  switch (tone) {
    case 'success':
      return 'var(--vp-success)';
    case 'warning':
      return 'var(--vp-warning)';
    case 'danger':
      return 'var(--vp-danger)';
    case 'info':
      return 'var(--vp-info)';
    case 'neutral':
      return 'var(--vp-text-secondary)';
    case 'ink':
      return 'var(--vp-text)';
    default:
      return 'var(--vp-accent)';
  }
}

export const BadgePreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
}> = ({ variantId, props }) => {
  if (variantId === 'badge-tonal-pill') {
    const label = str(props.label, 'Design System');
    const toneColor = getToneVar(str(props.tone, 'accent'));
    const uppercase = bool(props.uppercase, false);
    const xs = str(props.size, 'sm') === 'xs';

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: xs ? '2px 7px' : '3px 10px',
          fontSize: xs ? 10.5 : 11.5,
          fontWeight: 500,
          letterSpacing: uppercase ? '0.06em' : '0',
          textTransform: uppercase ? 'uppercase' : 'none',
          borderRadius: 'var(--vp-radius-badge)',
          background: `color-mix(in srgb, ${toneColor} 12%, transparent)`,
          color: toneColor,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    );
  }

  if (variantId === 'badge-status-dot') {
    const label = str(props.label, 'Synced locally');
    const toneColor = getToneVar(str(props.tone, 'success'));
    const withBorder = bool(props.withBorder, true);

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: withBorder ? '3px 10px' : '2px 2px',
          fontSize: 11.5,
          fontWeight: 500,
          borderRadius: 'var(--vp-radius-badge)',
          background: withBorder ? 'var(--vp-surface)' : 'transparent',
          border: withBorder ? '1px solid var(--vp-border)' : 'none',
          color: 'var(--vp-text-secondary)',
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: 9999,
            background: toneColor,
            flexShrink: 0,
          }}
        />
        <span>{label}</span>
      </span>
    );
  }

  if (variantId === 'badge-outlined-tag') {
    const label = str(props.label, 'v1.4.0');
    const mono = bool(props.monospace, true);
    const strong = bool(props.strongBorder, false);

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '2px 8px',
          fontSize: 11,
          fontWeight: 500,
          fontFamily: mono ? 'var(--vp-font-mono)' : 'var(--vp-font-body)',
          borderRadius: 'var(--vp-radius-badge)',
          background: 'transparent',
          border: `1px solid ${strong ? 'var(--vp-border-strong)' : 'var(--vp-border)'}`,
          color: 'var(--vp-text-secondary)',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    );
  }

  // badge-metric-counter
  const count = str(props.count, '24');
  const prefix = typeof props.prefix === 'string' ? props.prefix : '';
  const toneColor = getToneVar(str(props.tone, 'neutral'));

  return (
    <span
      className="vp-tabular"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 22,
        padding: '2px 7px',
        fontSize: 11,
        fontWeight: 600,
        borderRadius: 'var(--vp-radius-badge)',
        background: `color-mix(in srgb, ${toneColor} 12%, transparent)`,
        color: toneColor,
        whiteSpace: 'nowrap',
      }}
    >
      {prefix}
      {count}
    </span>
  );
};

export const IconSystemPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
}> = ({ variantId, props }) => {
  const sampleIcons = [Layers, Check, Download, ArrowRight];

  if (variantId === 'icon-minimal-stroke' || variantId === 'icon-technical-fine') {
    const strokeWidth = num(props.strokeWidth, variantId === 'icon-technical-fine' ? 1.25 : 1.5);
    const sizePx = num(props.sizePx, variantId === 'icon-technical-fine' ? 16 : 18);
    const colorMode = str(props.colorMode, 'muted');
    const color =
      colorMode === 'accent'
        ? 'var(--vp-accent)'
        : colorMode === 'primary'
          ? 'var(--vp-text)'
          : 'var(--vp-text-secondary)';

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {sampleIcons.map((Icon, i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color }}>
            <Icon size={sizePx} strokeWidth={strokeWidth} />
          </span>
        ))}
        {bool(props.showGridLabels, false) && (
          <span style={{ fontFamily: 'var(--vp-font-mono)', fontSize: 10.5, color: 'var(--vp-text-muted)' }}>
            {sizePx}px / {strokeWidth}
          </span>
        )}
      </div>
    );
  }

  if (variantId === 'icon-framed-tile') {
    const size = num(props.containerSize, 36);
    const tinted = bool(props.tinted, true);
    const bordered = bool(props.bordered, true);

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {sampleIcons.map((Icon, i) => (
          <span
            key={i}
            style={{
              width: size,
              height: size,
              borderRadius: 'var(--vp-radius-md)',
              background: tinted
                ? 'color-mix(in srgb, var(--vp-accent) 10%, var(--vp-surface))'
                : 'var(--vp-surface-subtle)',
              border: bordered ? '1px solid var(--vp-border)' : '1px solid transparent',
              color: tinted ? 'var(--vp-accent)' : 'var(--vp-text-secondary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon size={Math.round(size * 0.48)} strokeWidth={1.6} />
          </span>
        ))}
      </div>
    );
  }

  // icon-solid-badge
  const size = num(props.containerSize, 36);
  const tone = getToneVar(str(props.tone, 'accent'));

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      {sampleIcons.map((Icon, i) => (
        <span
          key={i}
          style={{
            width: size,
            height: size,
            borderRadius: 'var(--vp-radius-md)',
            background: tone,
            color: '#FFFFFF',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--vp-shadow-sm)',
          }}
        >
          <Icon size={Math.round(size * 0.48)} strokeWidth={1.75} />
        </span>
      ))}
    </div>
  );
};
