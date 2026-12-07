import React from 'react';
import { ChevronRight } from 'lucide-react';

// Komponen UI bersama untuk halaman pengurus (Dashboard, Data Warga, dst.)
// Style kelas `dash-*` ada di src/index.css

// ---------- Token warna (selaras dengan Portal Warga) ----------
export const C = {
  primary: '#3B7594',
  primaryDark: '#254d63',
  primarySoft: '#eaf3f8',
  ink: '#0f172a',
  inkSoft: '#334155',
  muted: '#64748b',
  line: '#e2e8f0',
  track: '#eef2f6',
  good: '#15803d',
  goodSoft: '#dcfce7',
  bad: '#b91c1c',
  badSoft: '#fee2e2',
  warn: '#b45309',
  warnSoft: '#fef3c7'
};

export const rupiah = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
export const pct = (part, total) => (total ? Math.round((part / total) * 100) : 0);

// Kartu statistik. Bisa diklik bila diberi onClick.
export function StatTile({ icon: Icon, iconBg = C.primarySoft, iconColor = C.primary, label, value, unit, children, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      {...(onClick ? { type: 'button', onClick } : {})}
      className={`dash-card dash-tile${onClick ? ' is-clickable' : ''}`}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <span style={{ fontSize: '13px', fontWeight: 700, color: C.muted }}>{label}</span>
        <span style={{
          width: '36px', height: '36px', borderRadius: '10px',
          background: iconBg, color: iconColor,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Icon size={18} />
        </span>
      </div>
      <div style={{ fontSize: '26px', fontWeight: 800, color: C.ink, lineHeight: 1.15 }}>
        {value} {unit && <span style={{ fontSize: '14px', fontWeight: 700, color: C.muted }}>{unit}</span>}
      </div>
      {children && (
        <div style={{ fontSize: '12px', color: C.muted, marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px 10px', alignItems: 'center' }}>
          {children}
        </div>
      )}
    </Tag>
  );
}

// Judul seksi di dalam panel. `actions` = elemen kustom di kanan (opsional).
export function SectionHeader({ icon: Icon, title, subtitle, actionLabel, onAction, actions }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
      <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
        <span style={{
          width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0,
          background: C.primarySoft, color: C.primary,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Icon size={17} />
        </span>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: C.ink, margin: 0 }}>{title}</h3>
          {subtitle && <p style={{ fontSize: '12.5px', color: C.muted, margin: '2px 0 0' }}>{subtitle}</p>}
        </div>
      </div>
      {actions}
      {actionLabel && (
        <button type="button" className="dash-link-btn" onClick={onAction}>
          {actionLabel} <ChevronRight size={15} />
        </button>
      )}
    </div>
  );
}

// Label status: selalu warna + ikon + teks (tidak bergantung warna saja)
export function Pill({ tone = 'neutral', icon: Icon, children }) {
  const tones = {
    good: [C.goodSoft, C.good],
    bad: [C.badSoft, C.bad],
    warn: [C.warnSoft, C.warn],
    neutral: [C.primarySoft, C.primary]
  };
  const [bg, fg] = tones[tone] || tones.neutral;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '999px',
      background: bg, color: fg, whiteSpace: 'nowrap'
    }}>
      {Icon && <Icon size={12} />} {children}
    </span>
  );
}

// Bar horizontal tipis (satu seri → satu warna; label & angka pakai warna teks)
export function BarRow({ label, value, total, unit = 'Jiwa' }) {
  const p = pct(value, total);
  return (
    <div title={`${label}: ${value} ${unit} (${p}%)`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '5px' }}>
        <span style={{ color: C.inkSoft, fontWeight: 600 }}>{label}</span>
        <span style={{ color: C.ink, fontWeight: 700 }}>
          {value} <span style={{ color: C.muted, fontWeight: 600 }}>· {p}%</span>
        </span>
      </div>
      <div style={{ height: '8px', background: C.track, borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{ width: `${p}%`, height: '100%', background: C.primary, borderRadius: '4px' }} />
      </div>
    </div>
  );
}

// Tombol di atas banner biru (primary = kuning)
export function HeroButton({ icon: Icon, children, onClick, primary, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="dash-hero-btn"
      style={primary
        ? { background: '#f5c443', color: '#1a3848', boxShadow: '0 4px 12px rgba(245, 196, 67, 0.35)' }
        : { background: 'rgba(255,255,255,0.14)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.25)' }}
    >
      <Icon size={17} /> {children}
    </button>
  );
}

export function EmptyState({ text }) {
  return (
    <div style={{ textAlign: 'center', padding: '28px 16px', color: C.muted, fontSize: '13px', border: `1px dashed ${C.line}`, borderRadius: '12px' }}>
      {text}
    </div>
  );
}
