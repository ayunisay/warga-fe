import React, { useState } from 'react';
import { 
  ShieldCheck, History, Search, Filter, Download, RotateCcw, 
  Eye, X, Wallet, Users, FileText, Bell, Lock, UserCheck, CheckCircle2, AlertCircle, ArrowUpRight, ArrowDownRight, Globe
} from 'lucide-react';
import { exportAuditLogsToCsv } from '../../utils/exportUtils';
import { C, StatTile, SectionHeader, Pill, HeroButton, EmptyState } from '../ui/DashUI';

export default function AuditLogView({ logs = [], currentUserRole = 'Ketua RT' }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModule, setFilterModule] = useState('Semua');
  const [filterAction, setFilterAction] = useState('Semua');
  const [filterActor, setFilterActor] = useState('Semua');
  const [selectedLog, setSelectedLog] = useState(null);

  // Filter calculation
  const filteredLogs = logs.filter(log => {
    // Module filter
    if (filterModule !== 'Semua' && log.module !== filterModule) return false;

    // Action filter
    if (filterAction !== 'Semua' && log.actionType !== filterAction) return false;

    // Actor filter
    if (filterActor !== 'Semua' && log.actorRole !== filterActor && log.actorName !== filterActor) return false;

    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const match = 
        log.id?.toLowerCase().includes(q) ||
        log.actorName?.toLowerCase().includes(q) ||
        log.actorRole?.toLowerCase().includes(q) ||
        log.module?.toLowerCase().includes(q) ||
        log.actionType?.toLowerCase().includes(q) ||
        log.description?.toLowerCase().includes(q) ||
        log.target?.toLowerCase().includes(q) ||
        log.ipAddress?.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  // KPI calculations
  const totalCount = logs.length;
  const countKeuangan = logs.filter(l => l.module.includes('Keuangan')).length;
  const countWarga = logs.filter(l => l.module.includes('Warga')).length;
  const countSurat = logs.filter(l => l.module.includes('Surat')).length;

  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterModule('Semua');
    setFilterAction('Semua');
    setFilterActor('Semua');
  };

  const isFilterActive = searchTerm !== '' || filterModule !== 'Semua' || filterAction !== 'Semua' || filterActor !== 'Semua';

  // Badge helpers
  const getActionBadge = (type) => {
    switch (type) {
      case 'CREATE':
        return { bg: '#dcfce7', text: '#15803d', label: 'CREATE' };
      case 'UPDATE':
        return { bg: '#fef3c7', text: '#d97706', label: 'UPDATE' };
      case 'DELETE':
        return { bg: '#fee2e2', text: '#dc2626', label: 'DELETE' };
      case 'APPROVE':
        return { bg: '#e0f2fe', text: '#0284c7', label: 'APPROVE' };
      case 'REJECT':
        return { bg: '#ffe4e6', text: '#e11d48', label: 'REJECT' };
      case 'EXPORT':
        return { bg: '#f3e8ff', text: '#7e22ce', label: 'EXPORT' };
      case 'LOGIN':
        return { bg: '#f1f5f9', text: '#475569', label: 'LOGIN' };
      default:
        return { bg: '#f1f5f9', text: '#475569', label: type };
    }
  };

  const getModuleBadge = (mod) => {
    if (mod.includes('Keuangan')) return { bg: 'rgba(56, 189, 248, 0.15)', text: '#0284c7', icon: Wallet };
    if (mod.includes('Warga')) return { bg: 'rgba(34, 197, 94, 0.15)', text: '#16a34a', icon: Users };
    if (mod.includes('Surat')) return { bg: 'rgba(234, 88, 12, 0.15)', text: '#ea580c', icon: FileText };
    if (mod.includes('Informasi')) return { bg: 'rgba(168, 85, 247, 0.15)', text: '#9333ea', icon: Bell };
    return { bg: 'rgba(100, 116, 139, 0.15)', text: '#475569', icon: ShieldCheck };
  };


  const ACTION_TONE = {
    CREATE: 'good', UPDATE: 'warn', DELETE: 'bad', APPROVE: 'good',
    REJECT: 'bad', EXPORT: 'neutral', LOGIN: 'neutral'
  };
  const countAuth = logs.filter(l => l.module.includes('Keamanan') || l.actionType === 'LOGIN').length;

  return (
    <div className="dash">
      {/* ===== HERO ===== */}
      <section className="dash-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 700 }}>
              AUDIT TRAIL · RT 007 / RW 030
            </span>
            <span style={{ fontSize: '12px', color: '#bbf7d0', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={13} /> Rekam jejak terlindungi UU PDP
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 6px' }}>
            Rekam Jejak Pengurus
          </h1>
          <p style={{ fontSize: '13.5px', color: '#cbd5e1', maxWidth: '560px', lineHeight: 1.5, margin: 0 }}>
            Riwayat aktivitas pengurus: transaksi kas, verifikasi surat, dan perubahan data kependudukan.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <HeroButton
            primary
            icon={Download}
            onClick={() => exportAuditLogsToCsv(filteredLogs)}
            title="Unduh rekam jejak audit (sesuai filter) ke file CSV (Excel)"
          >
            Unduh Log (CSV)
          </HeroButton>
        </div>
      </section>

      {/* ===== KPI ===== */}
      <section className="dash-kpi-grid">
        <StatTile icon={History} label="Total Aktivitas" value={totalCount} unit="log" onClick={handleResetFilters}>
          <span>{countAuth} aktivitas login & keamanan</span>
        </StatTile>
        <StatTile icon={Wallet} label="Kas & Keuangan" value={countKeuangan} unit="log" onClick={() => setFilterModule('Keuangan & Kas')}>
          <span>Kas masuk, kas keluar & iuran</span>
        </StatTile>
        <StatTile icon={Users} label="Data Warga" value={countWarga} unit="log" onClick={() => setFilterModule('Data Warga')}>
          <span>Tambah, ubah & mutasi warga</span>
        </StatTile>
        <StatTile icon={FileText} label="Persuratan" value={countSurat} unit="log" onClick={() => setFilterModule('Permohonan Surat')}>
          <span>Persetujuan & penolakan surat</span>
        </StatTile>
      </section>

      {/* ===== PANEL UTAMA ===== */}
      <section className="dash-card dash-panel">
        <SectionHeader
          icon={ShieldCheck}
          title="Log Aktivitas"
          subtitle={`Menampilkan ${filteredLogs.length} dari ${logs.length} catatan aktivitas pengurus.`}
        />

        {/* Filter */}
        <div className="dash-toolbar">
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="dash-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari ID, pengurus, deskripsi, target, atau IP..."
              style={{ paddingLeft: '36px' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className={`dash-select${filterModule !== 'Semua' ? ' is-active' : ''}`}
              style={{ width: 'auto' }}
              value={filterModule}
              onChange={(e) => setFilterModule(e.target.value)}
              aria-label="Filter modul"
            >
              <option value="Semua">Semua Modul</option>
              <option value="Data Warga">Data Warga</option>
              <option value="Keuangan & Kas">Keuangan & Kas</option>
              <option value="Permohonan Surat">Permohonan Surat</option>
              <option value="Papan Informasi">Papan Informasi</option>
              <option value="Keamanan & Autentikasi">Keamanan & Login</option>
            </select>
            <select
              className={`dash-select${filterAction !== 'Semua' ? ' is-active' : ''}`}
              style={{ width: 'auto' }}
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              aria-label="Filter tipe aksi"
            >
              <option value="Semua">Semua Aksi</option>
              <option value="CREATE">CREATE (Tambah)</option>
              <option value="UPDATE">UPDATE (Ubah)</option>
              <option value="DELETE">DELETE (Hapus)</option>
              <option value="APPROVE">APPROVE (Setujui)</option>
              <option value="REJECT">REJECT (Tolak)</option>
              <option value="EXPORT">EXPORT (Unduh)</option>
              <option value="LOGIN">LOGIN (Sesi)</option>
            </select>
            <select
              className={`dash-select${filterActor !== 'Semua' ? ' is-active' : ''}`}
              style={{ width: 'auto' }}
              value={filterActor}
              onChange={(e) => setFilterActor(e.target.value)}
              aria-label="Filter pengurus"
            >
              <option value="Semua">Semua Pengurus</option>
              <option value="Ketua RT">Ketua RT</option>
              <option value="Sekretaris">Sekretaris</option>
              <option value="Bendahara">Bendahara</option>
            </select>
            {isFilterActive && (
              <button type="button" className="dash-btn" onClick={handleResetFilters}>
                <RotateCcw size={13} /> Reset
              </button>
            )}
          </div>
        </div>

        {/* Tabel */}
        {filteredLogs.length === 0 ? (
          <div style={{ marginTop: '16px' }}>
            <EmptyState text="Tidak ada catatan aktivitas yang sesuai dengan filter." />
          </div>
        ) : (
          <div style={{ overflowX: 'auto', marginTop: '16px' }}>
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Waktu & ID</th>
                  <th>Pengurus</th>
                  <th>Modul</th>
                  <th>Aksi</th>
                  <th>Deskripsi</th>
                  <th>Target</th>
                  <th>IP / Perangkat</th>
                  <th style={{ textAlign: 'center' }}>Rincian</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map(log => {
                  const actionStyle = getActionBadge(log.actionType);
                  const ModuleIcon = getModuleBadge(log.module).icon;
                  return (
                    <tr key={log.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 700, fontFamily: 'monospace', color: C.ink, fontSize: '11.5px' }}>{log.id}</div>
                        <div style={{ fontSize: '11px', color: C.muted }}>{log.formattedTime}</div>
                        <div style={{ fontSize: '10.5px', color: C.primary, fontWeight: 600 }}>{log.relativeTime}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: C.ink }}>{log.actorName}</div>
                        <div style={{ fontSize: '11px', color: C.muted }}>{log.actorRole}</div>
                      </td>
                      <td>
                        <Pill tone="neutral" icon={ModuleIcon}>{log.module}</Pill>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'monospace' }}>
                          <Pill tone={ACTION_TONE[log.actionType] || 'neutral'}>{actionStyle.label}</Pill>
                        </span>
                      </td>
                      <td style={{ maxWidth: '320px', color: C.inkSoft, lineHeight: 1.4 }}>{log.description}</td>
                      <td style={{ color: C.ink, fontWeight: 600, fontSize: '12px' }}>{log.target}</td>
                      <td>
                        <div style={{ fontSize: '11.5px', fontFamily: 'monospace', color: C.inkSoft }}>{log.ipAddress}</div>
                        <div style={{ fontSize: '10.5px', color: C.muted }}>{log.device}</div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          onClick={() => setSelectedLog(log)}
                          title="Lihat detail log"
                          aria-label={`Lihat detail log ${log.id}`}
                        >
                          <Eye size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal Detail Jejak Audit */}
      {selectedLog && (
        <div className="modal-backdrop">
          <div className="modal-content-box" style={{ maxWidth: '580px', padding: '0', overflow: 'hidden' }}>
            {/* Header Modal */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '18px 24px',
              borderBottom: '1px solid #e2e8f0',
              background: '#f8fafc'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  background: '#e0f2fe',
                  color: '#0284c7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <History size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Rincian Jejak Audit Aktivitas
                  </h3>
                  <p style={{ fontSize: '11.5px', color: '#64748b', margin: '2px 0 0 0', fontFamily: 'monospace' }}>
                    ID: {selectedLog.id} • {selectedLog.formattedTime}
                  </p>
                </div>
              </div>

              <button 
                type="button"
                onClick={() => setSelectedLog(null)}
                style={{
                  background: '#e2e8f0',
                  border: 'none',
                  color: '#475569',
                  borderRadius: '6px',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex'
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Content */}
            <div style={{ padding: '24px' }}>
              {/* Grid 2 Columns */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '18px' }}>
                <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '11px', color: '#64748b', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>
                    Pengurus / Aktor
                  </span>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                    {selectedLog.actorName}
                  </div>
                  <span style={{ fontSize: '11px', color: '#0284c7', fontWeight: 700 }}>
                    {selectedLog.actorRole}
                  </span>
                </div>

                <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '11px', color: '#64748b', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>
                    Modul & Tipe Aksi
                  </span>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                    {selectedLog.module}
                  </div>
                  <span style={{ fontSize: '11px', color: '#059669', fontWeight: 800 }}>
                    {selectedLog.actionType}
                  </span>
                </div>
              </div>

              {/* Deskripsi Aktivitas */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>
                  Deskripsi Tindakan
                </label>
                <div style={{
                  padding: '12px 14px',
                  background: '#f1f5f9',
                  borderRadius: '8px',
                  fontSize: '13.5px',
                  color: '#1e293b',
                  lineHeight: 1.5,
                  fontWeight: 500
                }}>
                  {selectedLog.description}
                </div>
              </div>

              {/* Target & Perangkat */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
                    Objek Target
                  </label>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace' }}>
                    {selectedLog.target}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
                    IP Address & Perangkat
                  </label>
                  <div style={{ fontSize: '12px', color: '#334155' }}>
                    {selectedLog.ipAddress}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                    {selectedLog.device}
                  </div>
                </div>
              </div>

              {/* Raw Payload / Details JSON */}
              {selectedLog.details && (
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>
                    Payload Parameter / Snapshot Nilai
                  </label>
                  <pre style={{
                    background: '#0f172a',
                    color: '#38bdf8',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    fontSize: '11.5px',
                    overflowX: 'auto',
                    fontFamily: 'monospace',
                    margin: 0
                  }}>
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </pre>
                </div>
              )}

              {/* Status Validasi */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '8px',
                color: '#047857',
                fontSize: '12px',
                fontWeight: 600
              }}>
                <CheckCircle2 size={16} />
                <span>Log tercatat secara immutable dan terverifikasi oleh sistem RT 007.</span>
              </div>

              {/* Footer Close */}
              <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setSelectedLog(null)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    background: '#3B7594',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
