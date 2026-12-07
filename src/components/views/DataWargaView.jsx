import React, { useState } from 'react';
import { 
  Users, UserCheck, Home, Baby, UserPlus, Search, Filter, 
  Calendar, RotateCcw, Eye, EyeOff, Trash2, Edit3, MapPin, Phone, ShieldCheck, Lock, Download,
  CheckCircle2, Clock, AlertCircle
} from 'lucide-react';
import { DEMOGRAFI_DATA } from '../../data/mockData';
import { maskNik, maskKk, maskPhone } from '../../utils/privacyUtils';
import { exportCitizensToCsv } from '../../utils/exportUtils';
import { C, StatTile, SectionHeader, Pill, HeroButton } from '../ui/DashUI';

const NAMA_BULAN = [
  { code: '01', name: 'Januari' },
  { code: '02', name: 'Februari' },
  { code: '03', name: 'Maret' },
  { code: '04', name: 'April' },
  { code: '05', name: 'Mei' },
  { code: '06', name: 'Juni' },
  { code: '07', name: 'Juli' },
  { code: '08', name: 'Agustus' },
  { code: '09', name: 'September' },
  { code: '10', name: 'Oktober' },
  { code: '11', name: 'November' },
  { code: '12', name: 'Desember' }
];

export default function DataWargaView({ 
  citizens, 
  activeSubMenu, 
  onSelectSubMenu, 
  onOpenAddModal, 
  onDeleteCitizen,
  onEditCitizen 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBulan, setFilterBulan] = useState('Semua');
  const [filterTahun, setFilterTahun] = useState('Semua');
  const [selectedCitizen, setSelectedCitizen] = useState(null);
  
  // UU PDP No. 27/2022 Data Masking States
  const [isPrivacyMasked, setIsPrivacyMasked] = useState(true);
  const [revealedIds, setRevealedIds] = useState(new Set());
  const [isDetailMasked, setIsDetailMasked] = useState(true);

  const toggleRevealRow = (id) => {
    setRevealedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Quick period presets
  const handleSetPeriod = (bulan, tahun) => {
    setFilterBulan(bulan);
    setFilterTahun(tahun);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterBulan('Semua');
    setFilterTahun('Semua');
  };

  const isFilterActive = searchTerm !== '' || filterBulan !== 'Semua' || filterTahun !== 'Semua';

  // Filter logic based on submenu, month, year, and search
  const filteredCitizens = citizens.filter((citizen) => {
    // 1. Submenu filter
    if (activeSubMenu === 'sementara' && citizen.statusTinggal !== 'Sementara / Kontrak') {
      return false;
    }
    if (activeSubMenu === 'mutasi' && !citizen.statusTinggal.includes('Mutasi')) {
      return false;
    }

    // 3. Filter Per-Bulan dan Per-Tahun
    if (citizen.tanggalDaftar) {
      const [year, month] = citizen.tanggalDaftar.split('-');
      if (filterTahun !== 'Semua' && year !== filterTahun) {
        return false;
      }
      if (filterBulan !== 'Semua' && month !== filterBulan) {
        return false;
      }
    }

    // 4. Search query
    const matchQuery = 
      citizen.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      citizen.nik.includes(searchTerm) ||
      citizen.alamat.toLowerCase().includes(searchTerm.toLowerCase());

    return matchQuery;
  });

  const formatTanggalIndo = (tglStr) => {
    if (!tglStr) return '-';
    const [thn, bln, tgl] = tglStr.split('-');
    const bulanObj = NAMA_BULAN.find(b => b.code === bln);
    return `${tgl} ${bulanObj ? bulanObj.name : bln} ${thn}`;
  };

  const PERIOD_PRESETS = [
    { label: 'Semua Waktu', bulan: 'Semua', tahun: 'Semua' },
    { label: 'Bulan Ini (Maret 2026)', bulan: '03', tahun: '2026' },
    { label: 'Februari 2026', bulan: '02', tahun: '2026' },
    { label: 'Januari 2026', bulan: '01', tahun: '2026' },
    { label: 'Tahun Penuh 2026', bulan: 'Semua', tahun: '2026' },
    { label: 'Tahun 2025', bulan: 'Semua', tahun: '2025' }
  ];

  const SUB_TABS = [
    { key: 'master', label: 'Data Master', count: citizens.length },
    { key: 'sementara', label: 'Sementara / Domisili', count: citizens.filter(c => c.statusTinggal === 'Sementara / Kontrak').length },
    { key: 'mutasi', label: 'Mutasi', count: citizens.filter(c => c.statusTinggal.includes('Mutasi')).length }
  ];

  const statusTinggalPill = (status) => {
    if (status === 'Tetap') return <Pill tone="good" icon={CheckCircle2}>{status}</Pill>;
    if (status.includes('Mutasi')) return <Pill tone="bad" icon={AlertCircle}>{status}</Pill>;
    return <Pill tone="warn" icon={Home}>{status}</Pill>;
  };

  const activeFilterLabel = [
    filterBulan !== 'Semua' ? `Bulan ${NAMA_BULAN.find(b => b.code === filterBulan)?.name}` : '',
    filterTahun !== 'Semua' ? `Tahun ${filterTahun}` : ''
  ].filter(Boolean).join(' ');

  return (
    <div className="dash data-warga-page">
      {/* ===== HERO ===== */}
      <section className="dash-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 700 }}>
              KEPENDUDUKAN · RT 007 / RW 030
            </span>
            <span style={{ fontSize: '12px', color: '#e2e8f0', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={13} /> Kel. Teluk Pucung, Bekasi Utara
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 6px' }}>
            Data Kependudukan Warga
          </h1>
          <p style={{ fontSize: '13.5px', color: '#cbd5e1', maxWidth: '560px', lineHeight: 1.5, margin: 0 }}>
            Kelola data penduduk tetap, domisili sementara, dan mutasi kependudukan RT 007.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <HeroButton primary icon={UserPlus} onClick={onOpenAddModal}>Tambah Warga</HeroButton>
          <HeroButton
            icon={Download}
            onClick={() => exportCitizensToCsv(filteredCitizens)}
            title="Unduh data warga yang sedang ditampilkan ke file CSV (Excel)"
          >
            Unduh CSV ({filteredCitizens.length})
          </HeroButton>
        </div>
      </section>

      {/* ===== KPI ===== */}
      <section className="dash-kpi-grid">
        <StatTile icon={Users} label="Total Penduduk" value={DEMOGRAFI_DATA.totalWarga} unit="Jiwa">
          <span>{DEMOGRAFI_DATA.pria} Pria · {DEMOGRAFI_DATA.wanita} Wanita</span>
        </StatTile>
        <StatTile icon={Home} label="Kepala Keluarga" value={DEMOGRAFI_DATA.totalKK} unit="KK">
          <span>Kepala rumah tangga terdata</span>
        </StatTile>
        <StatTile icon={UserCheck} label="Usia Produktif" value={DEMOGRAFI_DATA.usiaProduktif} unit="Jiwa">
          <span><Baby size={12} style={{ verticalAlign: '-2px' }} /> {DEMOGRAFI_DATA.balita} anak · {DEMOGRAFI_DATA.lansia} lansia</span>
        </StatTile>
        <StatTile icon={MapPin} iconBg={C.warnSoft} iconColor={C.warn} label="Domisili Sementara" value={DEMOGRAFI_DATA.wargaSementara} unit="Jiwa">
          <Pill tone="warn" icon={Home}>Kontrak / Kos</Pill>
        </StatTile>
      </section>

      {/* ===== DAFTAR WARGA ===== */}
      <section className="dash-card dash-panel">
        <SectionHeader
          icon={Users}
          title="Daftar Warga RT 007"
          subtitle={`${filteredCitizens.length} data ditampilkan${activeFilterLabel ? ` · Filter: ${activeFilterLabel}` : ''}`}
          actions={
            <div className="dash-seg" role="tablist" aria-label="Kategori data warga">
              {SUB_TABS.map(t => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={activeSubMenu === t.key}
                  className={`dash-seg-btn${activeSubMenu === t.key ? ' active' : ''}`}
                  onClick={() => onSelectSubMenu('warga', t.key)}
                >
                  {t.label} <span className="dash-seg-count">{t.count}</span>
                </button>
              ))}
            </div>
          }
        />

        {/* Pencarian & filter */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: '1 1 260px', position: 'relative' }}>
            <Search size={17} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="dash-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama, NIK, atau alamat..."
              style={{ paddingLeft: '38px' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={16} color={C.primary} />
            <select
              className={`dash-select${filterBulan !== 'Semua' ? ' is-active' : ''}`}
              value={filterBulan}
              onChange={(e) => setFilterBulan(e.target.value)}
              title="Filter berdasarkan bulan terdaftar"
            >
              <option value="Semua">Semua Bulan</option>
              {NAMA_BULAN.map(b => (
                <option key={b.code} value={b.code}>{b.name}</option>
              ))}
            </select>
          </div>

          <select
            className={`dash-select${filterTahun !== 'Semua' ? ' is-active' : ''}`}
            value={filterTahun}
            onChange={(e) => setFilterTahun(e.target.value)}
            title="Filter berdasarkan tahun terdaftar"
          >
            <option value="Semua">Semua Tahun</option>
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>

          {isFilterActive && (
            <button type="button" className="dash-btn" onClick={handleResetFilters} title="Reset semua filter">
              <RotateCcw size={14} /> Reset
            </button>
          )}
        </div>

        {/* Preset periode */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '12px' }}>
          <span style={{ fontSize: '12px', color: C.muted, fontWeight: 700, marginRight: '2px' }}>
            <Filter size={12} style={{ verticalAlign: '-2px' }} /> Periode:
          </span>
          {PERIOD_PRESETS.map(p => (
            <button
              key={p.label}
              type="button"
              className={`dash-chip${filterBulan === p.bulan && filterTahun === p.tahun ? ' active' : ''}`}
              onClick={() => handleSetPeriod(p.bulan, p.tahun)}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Pelindungan data pribadi (UU PDP) */}
        <div className={`dash-privacy${isPrivacyMasked ? '' : ' is-open'}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            {isPrivacyMasked ? <ShieldCheck size={20} color={C.good} /> : <Lock size={20} color={C.warn} />}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: isPrivacyMasked ? '#166534' : '#92400e' }}>
                {isPrivacyMasked ? 'Mode Pelindungan Data Pribadi aktif' : 'Sensor data dibuka'}
                <span style={{ fontSize: '10px', fontWeight: 700, marginLeft: '6px', padding: '1px 6px', borderRadius: '4px', background: '#ffffff', border: `1px solid ${C.line}`, color: C.muted }}>
                  UU PDP · AES-256
                </span>
              </div>
              <div style={{ fontSize: '11.5px', color: C.inkSoft }}>
                {isPrivacyMasked
                  ? 'NIK, No. KK, dan kontak disensor di layar serta terenkripsi di basis data.'
                  : 'NIK & No. KK tampil lengkap untuk verifikasi administratif. Jaga kerahasiaan data.'}
              </div>
            </div>
          </div>
          <button
            type="button"
            className={`dash-btn ${isPrivacyMasked ? '' : 'dash-btn-primary'}`}
            onClick={() => {
              const nextState = !isPrivacyMasked;
              setIsPrivacyMasked(nextState);
              if (nextState) setRevealedIds(new Set());
            }}
          >
            {isPrivacyMasked ? <><Eye size={14} /> Buka Sensor</> : <><EyeOff size={14} /> Kunci Kembali</>}
          </button>
        </div>

        {/* Tabel */}
        <div style={{ overflowX: 'auto', marginTop: '16px' }}>
          <table className="dash-table">
            <thead>
              <tr>
                <th>Nama & NIK</th>
                <th>Jenis Kelamin</th>
                <th>Alamat / Blok</th>
                <th>Pekerjaan</th>
                <th>Status Tinggal</th>
                <th>Tgl Terdaftar</th>
                <th>Iuran RT</th>
                <th style={{ textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredCitizens.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '36px', textAlign: 'center', color: C.muted }}>
                    Tidak ada data warga yang cocok dengan pencarian atau filter periode ini.
                  </td>
                </tr>
              ) : (
                filteredCitizens.map((c) => {
                  const masked = isPrivacyMasked && !revealedIds.has(c.id);
                  return (
                    <tr key={c.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: C.ink, fontSize: '13.5px' }}>{c.nama}</div>
                        <div style={{ fontSize: '11.5px', color: C.muted, fontFamily: 'monospace', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                          <span>NIK: {masked ? (c.nikMasked || maskNik(c.nik)) : c.nik}</span>
                          <button
                            type="button"
                            onClick={() => toggleRevealRow(c.id)}
                            style={{ background: 'none', border: 'none', padding: '0 2px', cursor: 'pointer', color: masked ? '#94a3b8' : '#0284c7', display: 'inline-flex', alignItems: 'center' }}
                            title={masked ? 'Buka sensor NIK (UU PDP)' : 'Sensor kembali NIK'}
                          >
                            {masked ? <Eye size={12} /> : <EyeOff size={12} />}
                          </button>
                        </div>
                      </td>
                      <td style={{ color: C.inkSoft }}>{c.jenisKelamin}</td>
                      <td>
                        <div style={{ fontWeight: 600, color: C.ink }}>{c.alamat}</div>
                        <div style={{ fontSize: '11px', color: C.muted }}>Blok {c.blok} · No. {c.noRumah}</div>
                      </td>
                      <td style={{ color: C.inkSoft }}>{c.pekerjaan}</td>
                      <td>{statusTinggalPill(c.statusTinggal)}</td>
                      <td style={{ color: C.inkSoft, whiteSpace: 'nowrap' }}>{formatTanggalIndo(c.tanggalDaftar)}</td>
                      <td>
                        {c.statusIuran === 'Lunas'
                          ? <Pill tone="good" icon={CheckCircle2}>Lunas</Pill>
                          : <Pill tone="bad" icon={Clock}>{c.statusIuran}</Pill>}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button type="button" className="dash-icon-btn" onClick={() => setSelectedCitizen(c)} title="Lihat detail profil">
                            <Eye size={15} />
                          </button>
                          <button type="button" className="dash-icon-btn" onClick={() => onEditCitizen && onEditCitizen(c)} title="Edit data kependudukan">
                            <Edit3 size={15} />
                          </button>
                          <button type="button" className="dash-icon-btn is-danger" onClick={() => onDeleteCitizen(c.id)} title="Hapus warga">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Citizen Detail Popup */}
      {selectedCitizen && (
        <div className="modal-backdrop">
          <div className="modal-content-box" style={{ maxWidth: '540px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>{selectedCitizen.nama}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: 0, fontFamily: 'monospace' }}>
                    NIK: <strong style={{ color: '#0f172a' }}>{isDetailMasked ? (selectedCitizen.nikMasked || maskNik(selectedCitizen.nik)) : selectedCitizen.nik}</strong> | 
                    KK: <strong style={{ color: '#0f172a' }}>{isDetailMasked ? (selectedCitizen.noKkMasked || maskKk(selectedCitizen.noKk)) : selectedCitizen.noKk}</strong>
                  </p>
                  <button 
                    onClick={() => setIsDetailMasked(!isDetailMasked)}
                    style={{
                      background: isDetailMasked ? '#f1f5f9' : '#e0f2fe',
                      border: isDetailMasked ? '1px solid #cbd5e1' : '1px solid #38bdf8',
                      borderRadius: '6px',
                      padding: '2px 8px',
                      fontSize: '11px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                      color: isDetailMasked ? '#475569' : '#0284c7',
                      fontWeight: 600
                    }}
                    title="Buka / Sensor data sensitif"
                  >
                    {isDetailMasked ? <><Eye size={12} /> Buka Sensor</> : <><EyeOff size={12} /> Kunci Sensor</>}
                  </button>
                </div>
                <div style={{ marginTop: '6px' }}>
                  <span style={{
                    fontSize: '10.5px',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    background: '#dcfce7',
                    color: '#166534',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <ShieldCheck size={12} /> Terenkripsi AES-256 At-Rest (UU PDP No. 27/2022)
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedCitizen(null)}
                style={{ padding: '6px', borderRadius: '8px', background: '#f1f5f9', border: 'none', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', fontSize: '13px' }}>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>TEMPAT, TGL LAHIR</span>
                <span style={{ fontWeight: 600 }}>{selectedCitizen.tempatLahir}, {selectedCitizen.tanggalLahir}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>TANGGAL TERDAFTAR / MUTASI</span>
                <span style={{ fontWeight: 700, color: '#3B7594' }}>{formatTanggalIndo(selectedCitizen.tanggalDaftar)}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>AGAMA</span>
                <span style={{ fontWeight: 600 }}>{selectedCitizen.agama}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>PERAN DALAM KELUARGA</span>
                <span style={{ fontWeight: 600 }}>{selectedCitizen.peranKeluarga}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>PEKERJAAN</span>
                <span style={{ fontWeight: 600 }}>{selectedCitizen.pekerjaan}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>ALAMAT</span>
                <span style={{ fontWeight: 600 }}>{selectedCitizen.alamat}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>KONTAK / HP</span>
                <span style={{ fontWeight: 600 }}>
                  {isDetailMasked ? (selectedCitizen.teleponMasked || maskPhone(selectedCitizen.telepon)) : selectedCitizen.telepon}
                </span>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>STATUS TINGGAL</span>
                <span style={{ fontWeight: 600, color: '#15803d' }}>{selectedCitizen.statusTinggal}</span>
              </div>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button 
                onClick={() => {
                  const citizen = selectedCitizen;
                  setSelectedCitizen(null);
                  if (onEditCitizen) onEditCitizen(citizen);
                }}
                style={{
                  background: '#fef3c7',
                  color: '#d97706',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: '1px solid #fde68a',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Edit3 size={15} /> Edit Data Warga
              </button>
              <button 
                onClick={() => setSelectedCitizen(null)}
                style={{
                  background: '#3B7594',
                  color: '#ffffff',
                  padding: '8px 18px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
