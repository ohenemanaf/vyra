import React from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Command,
  Copy,
  FileText,
  Info,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  UploadCloud,
  X,
} from 'lucide-react';
import type { ViewportMode } from '@/types/schema';

const str = (v: unknown, fallback: string) =>
  typeof v === 'string' && v.trim().length > 0 ? v : fallback;
const bool = (v: unknown, fallback = false) =>
  typeof v === 'boolean' ? v : fallback;
const num = (v: unknown, fallback: number) =>
  typeof v === 'number' && !Number.isNaN(v) ? v : fallback;

function toneColor(tone: string): string {
  switch (tone) {
    case 'success':
      return 'var(--vp-success)';
    case 'warning':
      return 'var(--vp-warning)';
    case 'danger':
      return 'var(--vp-danger)';
    default:
      return 'var(--vp-info)';
  }
}

export const FormPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
  viewport?: ViewportMode;
}> = ({ variantId, props, viewport = 'desktop' }) => {
  const isMobile = viewport === 'mobile';
  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '7px 10px',
    fontSize: 12,
    borderRadius: 'var(--vp-radius-input)',
    border: '1px solid var(--vp-border)',
    background: 'var(--vp-surface)',
    color: 'var(--vp-text)',
  };

  if (variantId === 'form-clean-stacked') {
    const submitLabel = str(props.submitLabel, 'Save Changes');
    const showHelper = bool(props.showHelperText, true);
    const showErr = bool(props.showValidationState, false);

    return (
      <div
        style={{
          width: '100%',
          maxWidth: 380,
          padding: 16,
          borderRadius: 'var(--vp-radius-card)',
          border: '1px solid var(--vp-border)',
          background: 'var(--vp-card-bg)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 500, color: 'var(--vp-text)', marginBottom: 4 }}>
            Project Name
          </label>
          <input readOnly value="Meridian Analytics" style={inputStyle} />
          {showHelper && (
            <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)', marginTop: 3 }}>
              Used as the specification title in exported prompts.
            </div>
          )}
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 500, color: 'var(--vp-text)', marginBottom: 4 }}>
            Contact Email
          </label>
          <input
            readOnly
            value={showErr ? 'invalid-email' : 'design@meridian.app'}
            style={{
              ...inputStyle,
              borderColor: showErr ? 'var(--vp-danger)' : 'var(--vp-border)',
            }}
          />
          {showErr && (
            <div style={{ fontSize: 10.5, color: 'var(--vp-danger)', marginTop: 3 }}>
              Enter a valid email address.
            </div>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <span
            style={{
              padding: '7px 14px',
              borderRadius: 'var(--vp-radius-button)',
              background: 'var(--vp-accent)',
              color: 'var(--vp-accent-fg)',
              fontSize: 12,
              fontWeight: 500,
            }}
          >
            {submitLabel}
          </span>
        </div>
      </div>
    );
  }

  if (variantId === 'form-split-settings') {
    const title = str(props.sectionTitle, 'Workspace Identity');
    const showToggle = bool(props.showToggleRow, true);
    const showSaveBar = bool(props.showSaveBar, true);

    return (
      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '1fr 1.6fr',
          gap: 16,
          padding: 14,
          borderRadius: 'var(--vp-radius-card)',
          border: '1px solid var(--vp-border)',
          background: 'var(--vp-bg)',
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
          <div style={{ fontSize: 11, color: 'var(--vp-text-muted)', marginTop: 4, lineHeight: 1.45 }}>
            Configure default output preferences for this workspace.
          </div>
        </div>
        <div
          style={{
            background: 'var(--vp-surface)',
            border: '1px solid var(--vp-border)',
            borderRadius: 'var(--vp-radius-md)',
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <input readOnly value="Visual Prompt Studio" style={inputStyle} />
          {showToggle && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5, color: 'var(--vp-text-secondary)' }}>
              <span>Auto-save locally</span>
              <span style={{ width: 28, height: 16, borderRadius: 99, background: 'var(--vp-accent)', padding: 2, display: 'inline-flex', justifyContent: 'flex-end' }}>
                <span style={{ width: 12, height: 12, borderRadius: 99, background: '#FFF' }} />
              </span>
            </div>
          )}
          {showSaveBar && (
            <div style={{ paddingTop: 8, borderTop: '1px solid var(--vp-border)', display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
              <span style={{ padding: '4px 10px', fontSize: 11, borderRadius: 'var(--vp-radius-button)', border: '1px solid var(--vp-border)', color: 'var(--vp-text-secondary)' }}>
                Reset
              </span>
              <span style={{ padding: '4px 10px', fontSize: 11, fontWeight: 500, borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)' }}>
                Save
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (variantId === 'form-inline-capture') {
    const placeholder = str(props.placeholder, 'you@studio.com');
    const cta = str(props.ctaLabel, 'Subscribe');
    const showNote = bool(props.showPrivacyNote, true);

    return (
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 8 }}>
          <input readOnly placeholder={placeholder} style={{ ...inputStyle, flex: 1 }} />
          <span
            style={{
              padding: '7px 15px',
              borderRadius: 'var(--vp-radius-button)',
              background: 'var(--vp-accent)',
              color: 'var(--vp-accent-fg)',
              fontSize: 12,
              fontWeight: 500,
              whiteSpace: 'nowrap',
              textAlign: 'center',
            }}
          >
            {cta}
          </span>
        </div>
        {showNote && (
          <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)', marginTop: 6 }}>
            No spam. Stored locally in this demo.
          </div>
        )}
      </div>
    );
  }

  if (variantId === 'form-date-range') {
    const label = str(props.label, 'Reporting Window');
    const showCal = bool(props.showRangeHighlight, true);
    const showPresets = bool(props.showQuickPresets, true);
    return (
      <div style={{ width: '100%', maxWidth: 340, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--vp-text)' }}>{label}</div>
        <div style={{ ...inputStyle, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={13} style={{ color: 'var(--vp-accent)' }} />
          <span className="vp-tabular">Dec 12 – Dec 29, 2026</span>
        </div>
        {showCal && (
          <div style={{ padding: 10, borderRadius: 'var(--vp-radius-md)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', boxShadow: 'var(--vp-shadow-sm)' }}>
            {showPresets && (
              <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                {['7D', '30D', 'QTD'].map((p, i) => (
                  <span key={p} style={{ fontSize: 10, padding: '2px 7px', borderRadius: 'var(--vp-radius-badge)', background: i === 1 ? 'var(--vp-accent)' : 'var(--vp-surface-subtle)', color: i === 1 ? 'var(--vp-accent-fg)' : 'var(--vp-text-secondary)', fontWeight: 500 }}>
                    {p}
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, textAlign: 'center', fontSize: 10.5 }} className="vp-tabular">
              {Array.from({ length: 14 }, (_, i) => {
                const day = i + 10;
                const isEnd = day === 12 || day === 21;
                const inRange = day > 12 && day < 21;
                return (
                  <span
                    key={day}
                    style={{
                      padding: '4px 0',
                      borderRadius: isEnd ? 'var(--vp-radius-sm)' : 0,
                      background: isEnd ? 'var(--vp-accent)' : inRange ? 'color-mix(in srgb, var(--vp-accent) 14%, transparent)' : 'transparent',
                      color: isEnd ? 'var(--vp-accent-fg)' : 'var(--vp-text)',
                      fontWeight: isEnd ? 600 : 400,
                    }}
                  >
                    {day}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (variantId === 'form-combobox-tags') {
    const label = str(props.label, 'Categories');
    const tags = str(props.tags, 'Design System, HCI, Tokens').split(',').map((t) => t.trim()).filter(Boolean);
    const showDrop = bool(props.showDropdownPreview, true);
    return (
      <div style={{ width: '100%', maxWidth: 340, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--vp-text)' }}>{label}</span>
        <div style={{ ...inputStyle, display: 'flex', flexWrap: 'wrap', gap: 5, padding: 6 }}>
          {tags.slice(0, 4).map((t) => (
            <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, padding: '2px 7px', borderRadius: 'var(--vp-radius-badge)', background: 'var(--vp-surface-subtle)', border: '1px solid var(--vp-border)', color: 'var(--vp-text)' }}>
              {t} <X size={9} style={{ color: 'var(--vp-text-muted)' }} />
            </span>
          ))}
        </div>
        {showDrop && (
          <div style={{ padding: 5, borderRadius: 'var(--vp-radius-md)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', boxShadow: 'var(--vp-shadow-sm)', fontSize: 11.5, color: 'var(--vp-text-secondary)' }}>
            {['Accessibility', 'Architecture'].map((opt, i) => (
              <div key={opt} style={{ padding: '4px 8px', borderRadius: 'var(--vp-radius-sm)', background: i === 0 ? 'var(--vp-surface-subtle)' : 'transparent', color: i === 0 ? 'var(--vp-text)' : undefined }}>
                + Add “{opt}”
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (variantId === 'form-file-dropzone') {
    const types = str(props.acceptedTypes, 'PNG, SVG, PDF, or JSON');
    const max = str(props.maxSizeLabel, 'Max 25 MB');
    const showRow = bool(props.showUploadingRow, true);
    return (
      <div style={{ width: '100%', maxWidth: 360, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div
          style={{
            padding: 18,
            borderRadius: 'var(--vp-radius-card)',
            border: '1.5px dashed var(--vp-border-strong)',
            background: 'var(--vp-surface-subtle)',
            textAlign: 'center',
          }}
        >
          <UploadCloud size={18} style={{ color: 'var(--vp-accent)', margin: '0 auto 6px' }} />
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--vp-text)' }}>Drop files here or browse</div>
          <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)', marginTop: 2 }}>{types} · {max}</div>
        </div>
        {showRow && (
          <div style={{ padding: '7px 10px', borderRadius: 'var(--vp-radius-md)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={13} style={{ color: 'var(--vp-accent)', flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: 'var(--vp-text)', fontWeight: 500 }}>tokens-v2.json</span>
                <span className="vp-tabular" style={{ color: 'var(--vp-text-muted)' }}>74%</span>
              </div>
              <div style={{ height: 3, borderRadius: 99, background: 'var(--vp-surface-subtle)', marginTop: 4, overflow: 'hidden' }}>
                <div style={{ width: '74%', height: '100%', background: 'var(--vp-accent)' }} />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (variantId === 'form-otp-pin') {
    const digits = num(props.digits, 6) === 4 ? 4 : 6;
    const masked = bool(props.masked, false);
    const showErr = bool(props.showErrorState, false);
    const sample = ['4', '8', '2', '9', '1', ''];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {Array.from({ length: digits }, (_, i) => (
            <React.Fragment key={i}>
              {digits === 6 && i === 3 && <span style={{ color: 'var(--vp-border-strong)' }}>–</span>}
              <span
                style={{
                  width: 34,
                  height: 40,
                  borderRadius: 'var(--vp-radius-input)',
                  border: `1.5px solid ${showErr ? 'var(--vp-danger)' : i === 5 ? 'var(--vp-accent)' : 'var(--vp-border)'}`,
                  background: 'var(--vp-surface)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--vp-font-mono)',
                  fontSize: 16,
                  fontWeight: 600,
                  color: 'var(--vp-text)',
                }}
              >
                {sample[i] ? (masked ? '•' : sample[i]) : ''}
              </span>
            </React.Fragment>
          ))}
        </div>
        {showErr && (
          <span style={{ fontSize: 10.5, color: 'var(--vp-danger)' }}>Invalid code. Try again.</span>
        )}
      </div>
    );
  }

  if (variantId === 'form-multi-step-wizard') {
    const stepCount = Math.min(4, Math.max(2, Math.round(num(props.stepCount, 3))));
    const initialActive = Math.min(stepCount, Math.max(1, Math.round(num(props.activeStep, 2))));
    const showDesc = bool(props.showStepDescriptions, true);
    const submitLabel = str(props.submitLabel, 'Finish Setup');
    const stepMeta = [
      { title: 'Identity', desc: 'Project name & domain', field: 'Workspace Name', value: 'Meridian Analytics' },
      { title: 'Team', desc: 'Roles & invite access', field: 'Primary Role', value: 'Design Engineer' },
      { title: 'Tokens', desc: 'Contrast & motion rules', field: 'WCAG Target', value: 'AA · 4.5:1 min' },
      { title: 'Review', desc: 'Confirm final spec', field: 'Export Format', value: 'Master Spec + Tasks' },
    ].slice(0, stepCount);
    const progressPct = Math.round((initialActive / stepCount) * 100);
    const current = stepMeta[initialActive - 1] ?? stepMeta[0];

    return (
      <div
        style={{
          width: '100%',
          maxWidth: 420,
          padding: 16,
          borderRadius: 'var(--vp-radius-card)',
          border: '1px solid var(--vp-border)',
          background: 'var(--vp-surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {stepMeta.map((s, idx) => {
            const stepNum = idx + 1;
            const done = stepNum < initialActive;
            const active = stepNum === initialActive;
            return (
              <div
                key={s.title}
                aria-current={active ? 'step' : undefined}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '3px 8px',
                  borderRadius: 'var(--vp-radius-badge)',
                  fontSize: 10.5,
                  fontWeight: active ? 600 : 500,
                  background: active
                    ? 'var(--vp-accent)'
                    : done
                      ? 'color-mix(in srgb, var(--vp-success) 14%, transparent)'
                      : 'var(--vp-surface-subtle)',
                  color: active
                    ? 'var(--vp-accent-fg)'
                    : done
                      ? 'var(--vp-success)'
                      : 'var(--vp-text-muted)',
                }}
              >
                <span className="vp-tabular">{done ? '✓' : stepNum}</span>
                <span>{s.title}</span>
              </div>
            );
          })}
        </div>

        <div style={{ height: 4, borderRadius: 99, background: 'var(--vp-surface-subtle)', overflow: 'hidden' }}>
          <div style={{ width: `${progressPct}%`, height: '100%', borderRadius: 99, background: 'var(--vp-accent)' }} />
        </div>

        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vp-text)' }}>
            Step {initialActive} of {stepCount}: {current.title}
          </div>
          {showDesc && (
            <div style={{ fontSize: 11, color: 'var(--vp-text-muted)', marginTop: 2 }}>{current.desc}</div>
          )}
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: 'var(--vp-text)', marginBottom: 4 }}>
            {current.field}
          </label>
          <input readOnly value={current.value} style={inputStyle} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4, borderTop: '1px solid var(--vp-border)' }}>
          <span
            style={{
              padding: '6px 11px',
              borderRadius: 'var(--vp-radius-button)',
              border: '1px solid var(--vp-border)',
              fontSize: 11.5,
              color: initialActive === 1 ? 'var(--vp-text-muted)' : 'var(--vp-text)',
            }}
          >
            Back
          </span>
          <span
            style={{
              padding: '6px 13px',
              borderRadius: 'var(--vp-radius-button)',
              background: 'var(--vp-accent)',
              color: 'var(--vp-accent-fg)',
              fontSize: 11.5,
              fontWeight: 500,
            }}
          >
            {initialActive === stepCount ? submitLabel : 'Continue'}
          </span>
        </div>
      </div>
    );
  }

  // form-filter-toolbar
  const placeholder = str(props.searchPlaceholder, 'Search components…');
  const showSort = bool(props.showSortSelect, true);
  const showChip = bool(props.showActiveChip, true);

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 8,
        padding: 10,
        borderRadius: 'var(--vp-radius-md)',
        border: '1px solid var(--vp-border)',
        background: 'var(--vp-surface)',
      }}
    >
      <div
        style={{
          flex: 1,
          minWidth: 160,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '5px 9px',
          borderRadius: 'var(--vp-radius-input)',
          background: 'var(--vp-surface-subtle)',
          border: '1px solid var(--vp-border)',
          fontSize: 11.5,
          color: 'var(--vp-text-muted)',
        }}
      >
        <Search size={12} />
        <span>{placeholder}</span>
      </div>
      {showChip && (
        <span
          style={{
            fontSize: 11,
            padding: '4px 9px',
            borderRadius: 'var(--vp-radius-badge)',
            background: 'color-mix(in srgb, var(--vp-accent) 12%, transparent)',
            color: 'var(--vp-accent)',
            fontWeight: 500,
          }}
        >
          Active · 2
        </span>
      )}
      {showSort && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 11,
            padding: '5px 9px',
            borderRadius: 'var(--vp-radius-input)',
            border: '1px solid var(--vp-border)',
            color: 'var(--vp-text-secondary)',
          }}
        >
          <SlidersHorizontal size={11} />
          Sort
        </span>
      )}
    </div>
  );
};

const TABLE_ROWS = [
  { name: 'Design Tokens', category: 'Core', status: 'Synced', value: '48' },
  { name: 'Minimal Top Bar', category: 'Navigation', status: 'Active', value: '12' },
  { name: 'Prompt Compiler', category: 'Engine', status: 'Verified', value: '13' },
  { name: 'Contrast Audit', category: 'A11y', status: 'AA Pass', value: '100%' },
  { name: 'Markdown Export', category: 'Output', status: 'Ready', value: '2' },
  { name: 'IndexedDB Store', category: 'Storage', status: 'Local', value: '4' },
];

export const TablePreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
}> = ({ variantId, props }) => {
  if (variantId === 'table-key-value-spec') {
    const showCopy = bool(props.showCopyValues, true);
    const mono = bool(props.monospaceValues, true);
    const compact = bool(props.compact, false);
    const rows = [
      ['--vp-radius-card', '14px'],
      ['--vp-accent', '#0071E3'],
      ['Contrast Ratio', '16.4:1 (AAA)'],
    ];

    return (
      <div
        style={{
          width: '100%',
          borderRadius: 'var(--vp-radius-card)',
          border: '1px solid var(--vp-border)',
          background: 'var(--vp-surface)',
          overflow: 'hidden',
        }}
      >
        {rows.map(([k, v], i) => (
          <div
            key={k}
            style={{
              display: 'grid',
              gridTemplateColumns: '1.1fr 1fr',
              padding: compact ? '6px 12px' : '9px 14px',
              borderBottom: i < rows.length - 1 ? '1px solid var(--vp-border)' : 'none',
              fontSize: 11.5,
              alignItems: 'center',
            }}
          >
            <span style={{ color: 'var(--vp-text-muted)' }}>{k}</span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
                color: 'var(--vp-text)',
                fontFamily: mono ? 'var(--vp-font-mono)' : 'var(--vp-font-body)',
              }}
            >
              <span>{v}</span>
              {showCopy && <Copy size={11} style={{ color: 'var(--vp-text-muted)' }} />}
            </span>
          </div>
        ))}
      </div>
    );
  }

  const rowCount = Math.min(6, Math.max(3, num(props.rowCount, 4)));
  const rows = TABLE_ROWS.slice(0, rowCount);
  const isZebra = variantId === 'table-zebra-dense';
  const isInteractive = variantId === 'table-interactive-actions';
  const showChecks = bool(props.showCheckboxes, false);
  const showStatus = bool(props.showStatusColumn, true);
  const cellPad = isZebra || str(props.density, 'comfortable') === 'compact' ? '6px 10px' : '9px 12px';

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 'var(--vp-radius-card)',
        border: '1px solid var(--vp-border)',
        background: 'var(--vp-surface)',
        overflow: 'hidden',
      }}
    >
      {isInteractive && bool(props.showToolbar, true) && (
        <div
          style={{
            padding: '8px 12px',
            borderBottom: '1px solid var(--vp-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            fontSize: 11.5,
            color: 'var(--vp-text-muted)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Search size={12} /> Filter records…
          </span>
          <span style={{ fontSize: 10.5, color: 'var(--vp-accent)', fontWeight: 500 }}>Export CSV</span>
        </div>
      )}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5 }}>
          <thead>
            <tr style={{ background: 'var(--vp-surface-subtle)', borderBottom: '1px solid var(--vp-border)' }}>
              {showChecks && <th style={{ padding: cellPad, width: 28 }} />}
              <th style={{ padding: cellPad, textAlign: 'left', fontWeight: 600, fontSize: 10.5, color: 'var(--vp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Module
              </th>
              <th style={{ padding: cellPad, textAlign: 'left', fontWeight: 600, fontSize: 10.5, color: 'var(--vp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Category
              </th>
              {showStatus && (
                <th style={{ padding: cellPad, textAlign: 'left', fontWeight: 600, fontSize: 10.5, color: 'var(--vp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Status
                </th>
              )}
              <th style={{ padding: cellPad, textAlign: 'right', fontWeight: 600, fontSize: 10.5, color: 'var(--vp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Count
              </th>
              {isInteractive && <th style={{ padding: cellPad, width: 28 }} />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={r.name}
                style={{
                  background: isZebra && i % 2 === 1 ? 'var(--vp-surface-subtle)' : 'transparent',
                  borderBottom: i < rows.length - 1 ? '1px solid var(--vp-border)' : 'none',
                }}
              >
                {showChecks && (
                  <td style={{ padding: cellPad }}>
                    <span style={{ width: 12, height: 12, display: 'inline-block', borderRadius: 3, border: '1px solid var(--vp-border-strong)' }} />
                  </td>
                )}
                <td style={{ padding: cellPad, fontWeight: 500, color: 'var(--vp-text)' }}>{r.name}</td>
                <td style={{ padding: cellPad, color: 'var(--vp-text-secondary)' }}>{r.category}</td>
                {showStatus && (
                  <td style={{ padding: cellPad }}>
                    <span
                      style={{
                        fontSize: 10.5,
                        padding: '1px 7px',
                        borderRadius: 'var(--vp-radius-badge)',
                        background: 'color-mix(in srgb, var(--vp-success) 12%, transparent)',
                        color: 'var(--vp-success)',
                        fontWeight: 500,
                      }}
                    >
                      {r.status}
                    </span>
                  </td>
                )}
                <td
                  className="vp-tabular"
                  style={{
                    padding: cellPad,
                    textAlign: 'right',
                    color: 'var(--vp-text)',
                    fontFamily: isZebra && bool(props.monospaceMetrics, true) ? 'var(--vp-font-mono)' : 'var(--vp-font-body)',
                  }}
                >
                  {r.value}
                </td>
                {isInteractive && (
                  <td style={{ padding: cellPad, color: 'var(--vp-text-muted)' }}>
                    <MoreHorizontal size={13} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isInteractive && bool(props.showPagination, true) && (
        <div
          style={{
            padding: '7px 12px',
            borderTop: '1px solid var(--vp-border)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 10.5,
            color: 'var(--vp-text-muted)',
          }}
        >
          <span>Showing 1–{rows.length} of 12</span>
          <span>Prev · Next</span>
        </div>
      )}
    </div>
  );
};

export const ModalPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
}> = ({ variantId, props }) => {
  const panelBase: React.CSSProperties = {
    width: '100%',
    maxWidth: 340,
    background: 'var(--vp-surface)',
    border: '1px solid var(--vp-border)',
    borderRadius: 'var(--vp-radius-xl)',
    boxShadow: 'var(--vp-shadow-lg)',
    overflow: 'hidden',
  };

  if (variantId === 'modal-centered-confirm') {
    const title = str(props.title, 'Delete project configuration?');
    const confirmLabel = str(props.confirmLabel, 'Delete Project');
    const destructive = bool(props.destructive, true);
    const showIcon = bool(props.showIcon, true);

    return (
      <div style={{ ...panelBase, padding: 16 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          {showIcon && (
            <span
              style={{
                width: 30,
                height: 30,
                borderRadius: 'var(--vp-radius-md)',
                background: destructive
                  ? 'color-mix(in srgb, var(--vp-danger) 12%, transparent)'
                  : 'color-mix(in srgb, var(--vp-accent) 12%, transparent)',
                color: destructive ? 'var(--vp-danger)' : 'var(--vp-accent)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <AlertTriangle size={15} />
            </span>
          )}
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
            <div style={{ fontSize: 11.5, color: 'var(--vp-text-muted)', marginTop: 4, lineHeight: 1.45 }}>
              This permanently removes local snapshots from IndexedDB.
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
          <span style={{ padding: '6px 12px', fontSize: 11.5, borderRadius: 'var(--vp-radius-button)', border: '1px solid var(--vp-border)', color: 'var(--vp-text)' }}>
            Cancel
          </span>
          <span
            style={{
              padding: '6px 12px',
              fontSize: 11.5,
              fontWeight: 500,
              borderRadius: 'var(--vp-radius-button)',
              background: destructive ? 'var(--vp-danger)' : 'var(--vp-accent)',
              color: '#FFFFFF',
            }}
          >
            {confirmLabel}
          </span>
        </div>
      </div>
    );
  }

  if (variantId === 'modal-config-form') {
    const title = str(props.title, 'Create New Project');
    const submitLabel = str(props.submitLabel, 'Create Project');
    const showDesc = bool(props.showDescription, true);

    return (
      <div style={panelBase}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--vp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
            {showDesc && <div style={{ fontSize: 11, color: 'var(--vp-text-muted)' }}>Initialize tokens and preset layout.</div>}
          </div>
          <X size={14} style={{ color: 'var(--vp-text-muted)' }} />
        </div>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ height: 30, borderRadius: 'var(--vp-radius-input)', border: '1px solid var(--vp-border)', background: 'var(--vp-bg)', paddingInline: 10, display: 'flex', alignItems: 'center', fontSize: 11.5, color: 'var(--vp-text-muted)' }}>
            Studio Redesign
          </div>
          <div style={{ height: 30, borderRadius: 'var(--vp-radius-input)', border: '1px solid var(--vp-border)', background: 'var(--vp-bg)', paddingInline: 10, display: 'flex', alignItems: 'center', fontSize: 11.5, color: 'var(--vp-text-muted)' }}>
            React + Tailwind CSS
          </div>
        </div>
        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--vp-border)', background: 'var(--vp-surface-subtle)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <span style={{ padding: '5px 11px', fontSize: 11.5, borderRadius: 'var(--vp-radius-button)', border: '1px solid var(--vp-border)', background: 'var(--vp-surface)', color: 'var(--vp-text)' }}>
            Cancel
          </span>
          <span style={{ padding: '5px 11px', fontSize: 11.5, fontWeight: 500, borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)' }}>
            {submitLabel}
          </span>
        </div>
      </div>
    );
  }

  if (variantId === 'modal-slide-over') {
    const title = str(props.title, 'Component Specification');
    const showFooter = bool(props.showFooterActions, true);

    return (
      <div style={{ width: '100%', background: 'rgba(0,0,0,0.06)', borderRadius: 'var(--vp-radius-lg)', display: 'flex', justifyContent: 'flex-end', padding: 6 }}>
        <div style={{ width: 220, background: 'var(--vp-surface)', border: '1px solid var(--vp-border)', borderRadius: 'var(--vp-radius-md)', boxShadow: 'var(--vp-shadow-lg)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--vp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</span>
            <X size={13} style={{ color: 'var(--vp-text-muted)' }} />
          </div>
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ height: 8, width: '65%', borderRadius: 4, background: 'var(--vp-surface-subtle)' }} />
            <div style={{ height: 8, width: '90%', borderRadius: 4, background: 'var(--vp-surface-subtle)' }} />
            <div style={{ height: 28, borderRadius: 'var(--vp-radius-sm)', border: '1px solid var(--vp-border)', marginTop: 4 }} />
          </div>
          {showFooter && (
            <div style={{ padding: '8px 12px', borderTop: '1px solid var(--vp-border)', display: 'flex', justifyContent: 'flex-end' }}>
              <span style={{ padding: '4px 10px', fontSize: 11, fontWeight: 500, borderRadius: 'var(--vp-radius-button)', background: 'var(--vp-accent)', color: 'var(--vp-accent-fg)' }}>
                Apply
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // modal-command-palette
  const placeholder = str(props.placeholder, 'Type a command or search pages…');
  const showHints = bool(props.showKeyHints, true);
  const showGroups = bool(props.showGroupLabels, true);

  return (
    <div style={panelBase}>
      <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--vp-border)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--vp-text-muted)' }}>
        <Command size={13} />
        <span style={{ flex: 1 }}>{placeholder}</span>
        <kbd style={{ fontFamily: 'var(--vp-font-mono)', fontSize: 9.5, padding: '1px 5px', border: '1px solid var(--vp-border)', borderRadius: 4 }}>ESC</kbd>
      </div>
      <div style={{ padding: 6 }}>
        {showGroups && (
          <div style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--vp-text-muted)', padding: '3px 8px' }}>
            Actions
          </div>
        )}
        {['Compile 13-section prompt', 'Switch to Technical Dark', 'Export Markdown'].map((cmd, i) => (
          <div
            key={cmd}
            style={{
              padding: '6px 8px',
              borderRadius: 'var(--vp-radius-sm)',
              background: i === 0 ? 'var(--vp-surface-subtle)' : 'transparent',
              color: i === 0 ? 'var(--vp-text)' : 'var(--vp-text-secondary)',
              fontSize: 11.5,
              fontWeight: i === 0 ? 500 : 400,
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>{cmd}</span>
            {i === 0 && <span style={{ fontFamily: 'var(--vp-font-mono)', fontSize: 10, color: 'var(--vp-text-muted)' }}>↵</span>}
          </div>
        ))}
      </div>
      {showHints && (
        <div style={{ padding: '6px 12px', borderTop: '1px solid var(--vp-border)', background: 'var(--vp-surface-subtle)', fontSize: 10, color: 'var(--vp-text-muted)', display: 'flex', gap: 12 }}>
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>Esc Close</span>
        </div>
      )}
    </div>
  );
};

export const NotificationPreview: React.FC<{
  variantId: string;
  props: Record<string, unknown>;
}> = ({ variantId, props }) => {
  const tone = str(props.tone, variantId === 'notif-toast-stack' ? 'success' : variantId === 'notif-contextual-callout' ? 'warning' : 'info');
  const tc = toneColor(tone);
  const ToneIcon =
    tone === 'success' ? CheckCircle2 : tone === 'warning' || tone === 'danger' ? AlertTriangle : Info;

  if (variantId === 'notif-toast-stack') {
    const title = str(props.title, 'Prompt copied to clipboard');
    const description = str(props.description, '13 structured sections ready to paste.');
    const showAction = bool(props.showAction, true);

    return (
      <div
        style={{
          width: '100%',
          maxWidth: 320,
          padding: '11px 12px',
          borderRadius: 'var(--vp-radius-lg)',
          background: 'var(--vp-surface)',
          border: '1px solid var(--vp-border)',
          boxShadow: 'var(--vp-shadow-md)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 9,
        }}
      >
        <ToneIcon size={15} style={{ color: tc, flexShrink: 0, marginTop: 1 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
          <div style={{ fontSize: 11, color: 'var(--vp-text-muted)', marginTop: 2 }}>{description}</div>
        </div>
        {showAction && (
          <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--vp-accent)', flexShrink: 0 }}>
            View
          </span>
        )}
      </div>
    );
  }

  if (variantId === 'notif-inline-banner') {
    const message = str(props.message, 'Local-first storage active. Changes persist automatically in IndexedDB.');
    const dismissible = bool(props.dismissible, true);
    const showLink = bool(props.showLink, true);

    return (
      <div
        style={{
          width: '100%',
          padding: '8px 12px',
          borderRadius: 'var(--vp-radius-md)',
          background: `color-mix(in srgb, ${tc} 9%, var(--vp-surface))`,
          border: `1px solid color-mix(in srgb, ${tc} 24%, transparent)`,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 11.5,
          color: 'var(--vp-text)',
        }}
      >
        <ToneIcon size={13} style={{ color: tc, flexShrink: 0 }} />
        <span style={{ flex: 1 }}>{message}</span>
        {showLink && <span style={{ color: tc, fontWeight: 500, whiteSpace: 'nowrap' }}>Learn more</span>}
        {dismissible && <X size={13} style={{ color: 'var(--vp-text-muted)', flexShrink: 0 }} />}
      </div>
    );
  }

  if (variantId === 'notif-contextual-callout') {
    const title = str(props.title, 'Contrast recommendation');
    const body = str(props.body, 'Body text passes WCAG AAA (14.2:1). Muted metadata meets AA compliance.');
    const leftBar = bool(props.leftAccentBar, true);

    return (
      <div
        style={{
          width: '100%',
          padding: '12px 14px',
          borderRadius: 'var(--vp-radius-md)',
          background: `color-mix(in srgb, ${tc} 8%, var(--vp-surface))`,
          border: `1px solid color-mix(in srgb, ${tc} 22%, transparent)`,
          borderLeft: leftBar ? `3px solid ${tc}` : undefined,
          display: 'flex',
          gap: 9,
          alignItems: 'flex-start',
        }}
      >
        <ToneIcon size={15} style={{ color: tc, flexShrink: 0, marginTop: 1 }} />
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vp-text)' }}>{title}</div>
          <div style={{ fontSize: 11.5, color: 'var(--vp-text-secondary)', marginTop: 2, lineHeight: 1.45 }}>
            {body}
          </div>
        </div>
      </div>
    );
  }

  // notif-status-pill
  const label = str(props.label, 'All changes saved locally');
  const elevated = bool(props.elevated, true);

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        padding: '6px 12px',
        borderRadius: 9999,
        background: 'var(--vp-surface)',
        border: '1px solid var(--vp-border)',
        boxShadow: elevated ? 'var(--vp-shadow-sm)' : 'none',
        fontSize: 11.5,
        fontWeight: 500,
        color: 'var(--vp-text-secondary)',
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: 9999, background: tc }} />
      {label}
    </span>
  );
};
