import React, { useState } from 'react';
import { 
  Bell, Plus, Search, Edit2, Trash2, Eye, EyeOff, Calendar, 
  MapPin, Clock, CheckCircle2, AlertCircle, Info, Sparkles,
  ArrowRight, ShieldCheck, Tag, Filter, RotateCcw
} from 'lucide-react';
import { C, StatTile, SectionHeader, Pill, HeroButton, EmptyState } from '../ui/DashUI';

export default function InformasiView({
  announcements = [],
  onAddAnnouncement,
  onUpdateAnnouncement,
  onDeleteAnnouncement,
  onToggleAnnouncement,
  currentUserRole = 'Ketua RT'
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form State
  const initialFormState = {
    judul: '',
    kategori: 'Kegiatan Lingkungan',
    tanggal: '',
    waktu: '',
    lokasi: 'Wilayah RT 007 Teluk Pucung',
    icon: '📢',
    color: '#3B7594',
    deskripsi: '',
    status: 'Aktif',
    prioritas: 'Penting',
    penulis: `${currentUserRole} RT 007`
  };

  const [formData, setFormData] = useState(initialFormState);

  // Quick Emoji Presets
  const emojiPresets = ['📢', '🧹', '👶', '🚛', '🚨', '🕌', '⚽', '🩺', '💡', '💧', '🌳', '🛡️'];

  // Color Presets
  const colorPresets = [
    { label: 'Biru RT', hex: '#3B7594' },
    { label: 'Hijau Sehat', hex: '#16a34a' },
    { label: 'Kuning / Oranye', hex: '#f59e0b' },
    { label: 'Merah Penting', hex: '#dc2626' },
    { label: 'Ungu Kegiatan', hex: '#7c3aed' },
  ];

  // Category Presets
  const kategoriList = [
    'Semua',
    'Kegiatan Lingkungan',
    'Kesehatan / Posyandu',
    'Layanan Kebersihan',
    'Keamanan & Ronda',
    'Pengumuman Penting',
    'Keagamaan & Sosial'
  ];

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      ...initialFormState,
      tanggal: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.judul.trim() || !formData.deskripsi.trim()) {
      alert('Mohon isi judul dan isi pengumuman!');
      return;
    }

    if (editingItem) {
      onUpdateAnnouncement(editingItem.id, formData);
    } else {
      const newItem = {
        ...formData,
        id: Date.now(),
        penulis: `${currentUserRole} RT 007`
      };
      onAddAnnouncement(newItem);
    }

    setIsModalOpen(false);
  };

  // Filtered list
  const filteredList = announcements.filter(item => {
    const matchesSearch = 
      item.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.deskripsi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.kategori.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesKategori = filterKategori === 'Semua' || item.kategori === filterKategori;
    const matchesStatus = filterStatus === 'Semua' || item.status === filterStatus;
    return matchesSearch && matchesKategori && matchesStatus;
  });

  // Active items for preview (sorted as seen by residents)
  const activeAnnouncements = announcements.filter(a => a.status === 'Aktif');

  const draftCount = announcements.length - activeAnnouncements.length;
  const usedKategori = new Set(announcements.map(a => a.kategori)).size;
  const isFilterActive = searchQuery !== '' || filterKategori !== 'Semua' || filterStatus !== 'Semua';

  return (
    <div className="dash">
      {/* ===== HERO ===== */}
      <section className="dash-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 700 }}>
              PAPAN INFORMASI · RT 007 / RW 030
            </span>
            <span style={{ fontSize: '12px', color: '#bbf7d0', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Eye size={13} /> {activeAnnouncements.length} sedang tayang di Portal Warga
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 6px' }}>
            Informasi & Agenda RT
          </h1>
          <p style={{ fontSize: '13.5px', color: '#cbd5e1', maxWidth: '560px', lineHeight: 1.5, margin: 0 }}>
            Kelola pengumuman, kerja bakti, posyandu, dan agenda yang langsung tampil di beranda warga.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <HeroButton primary icon={Plus} onClick={handleOpenAdd}>Buat Pengumuman</HeroButton>
        </div>
      </section>

      {/* ===== KPI ===== */}
      <section className="dash-kpi-grid">
        <StatTile icon={Bell} label="Total Informasi" value={announcements.length} unit="postingan" onClick={() => { setFilterStatus('Semua'); setFilterKategori('Semua'); setSearchQuery(''); }}>
          <span>Pengumuman & agenda</span>
        </StatTile>
        <StatTile icon={Eye} iconBg={C.goodSoft} iconColor={C.good} label="Tayang di Portal" value={activeAnnouncements.length} unit="aktif" onClick={() => setFilterStatus('Aktif')}>
          <Pill tone="good" icon={CheckCircle2}>Terlihat warga</Pill>
        </StatTile>
        <StatTile icon={EyeOff} iconBg={C.track} iconColor={C.muted} label="Draft / Disembunyikan" value={draftCount} unit="item" onClick={() => setFilterStatus('Draft')}>
          <span>Belum terlihat oleh warga</span>
        </StatTile>
        <StatTile icon={Tag} label="Kategori Terpakai" value={usedKategori} unit={`/ ${kategoriList.length - 1}`}>
          <span>Kegiatan, kesehatan, keamanan, dll.</span>
        </StatTile>
      </section>

      {/* ===== KELOLA + PRATINJAU ===== */}
      <section className="dash-grid-2-1" style={{ alignItems: 'start' }}>
        {/* Kiri: daftar pengumuman */}
        <div className="dash-card dash-panel">
          <SectionHeader
            icon={Bell}
            title="Daftar Pengumuman"
            subtitle={`Menampilkan ${filteredList.length} dari ${announcements.length} postingan.`}
          />

          <div className="dash-toolbar">
            <div style={{ position: 'relative', flex: '1 1 240px' }}>
              <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                className="dash-input"
                placeholder="Cari judul, isi, atau kategori..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '36px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                className={`dash-select${filterKategori !== 'Semua' ? ' is-active' : ''}`}
                style={{ width: 'auto' }}
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                aria-label="Filter kategori"
              >
                {kategoriList.map(kat => (
                  <option key={kat} value={kat}>{kat === 'Semua' ? 'Semua Kategori' : kat}</option>
                ))}
              </select>
              <select
                className={`dash-select${filterStatus !== 'Semua' ? ' is-active' : ''}`}
                style={{ width: 'auto' }}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                aria-label="Filter status"
              >
                <option value="Semua">Semua Status</option>
                <option value="Aktif">Aktif (Tayang)</option>
                <option value="Draft">Draft</option>
              </select>
              {isFilterActive && (
                <button type="button" className="dash-btn" onClick={() => { setSearchQuery(''); setFilterKategori('Semua'); setFilterStatus('Semua'); }}>
                  <RotateCcw size={13} /> Reset
                </button>
              )}
            </div>
          </div>

          <div style={{ marginTop: '14px' }}>
            {filteredList.length === 0 ? (
              <EmptyState text="Tidak ada pengumuman yang cocok. Ubah filter atau buat pengumuman baru." />
            ) : (
              <div className="dash-list">
                {filteredList.map((item) => (
                  <div key={item.id} className="dash-list-item dash-surat-item">
                    <div style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <span style={{
                        width: '40px', height: '40px', borderRadius: '12px', flexShrink: 0,
                        background: C.primarySoft, fontSize: '20px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderLeft: `3px solid ${item.color || C.primary}`
                      }}>
                        {item.icon}
                      </span>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                          {item.status === 'Aktif'
                            ? <Pill tone="good" icon={Eye}>Tayang</Pill>
                            : <Pill tone="warn" icon={EyeOff}>Draft</Pill>}
                          <span style={{ fontSize: '11.5px', color: C.muted, fontWeight: 600 }}>{item.kategori}</span>
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: 800, color: C.ink }}>{item.judul}</div>
                        <p style={{ fontSize: '12.5px', color: C.inkSoft, lineHeight: 1.5, margin: '4px 0 6px' }}>{item.deskripsi}</p>
                        <div style={{ fontSize: '11.5px', color: C.muted, display: 'flex', flexWrap: 'wrap', gap: '4px 14px', alignItems: 'center' }}>
                          {item.tanggal && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Calendar size={12} /> {item.tanggal}</span>}
                          {item.waktu && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Clock size={12} /> {item.waktu}</span>}
                          {item.lokasi && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><MapPin size={12} /> {item.lokasi}</span>}
                          <span>oleh <strong style={{ color: C.inkSoft }}>{item.penulis || 'Pengurus RT'}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <button
                        type="button"
                        className={`dash-btn${item.status === 'Aktif' ? '' : ' dash-btn-good'}`}
                        onClick={() => onToggleAnnouncement(item.id)}
                        title={item.status === 'Aktif' ? 'Sembunyikan dari Portal Warga' : 'Tampilkan di Portal Warga'}
                      >
                        {item.status === 'Aktif' ? <><EyeOff size={14} /> Sembunyikan</> : <><Eye size={14} /> Tayangkan</>}
                      </button>
                      <button
                        type="button"
                        className="dash-icon-btn"
                        onClick={() => handleOpenEdit(item)}
                        title="Edit pengumuman"
                        aria-label={`Edit ${item.judul}`}
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        className="dash-icon-btn is-danger"
                        onClick={() => {
                          if (window.confirm(`Yakin ingin menghapus pengumuman "${item.judul}"?`)) {
                            onDeleteAnnouncement(item.id);
                          }
                        }}
                        title="Hapus pengumuman"
                        aria-label={`Hapus ${item.judul}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Kanan: pratinjau Portal Warga */}
        <div className="dash-card dash-panel" style={{ position: 'sticky', top: '90px' }}>
          <SectionHeader
            icon={Sparkles}
            title="Pratinjau Portal Warga"
            subtitle="Yang dilihat warga di beranda, real-time."
          />

          {activeAnnouncements.length === 0 ? (
            <EmptyState text="Tidak ada pengumuman yang sedang tayang." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {activeAnnouncements.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: '#f8fafc',
                    border: `1px solid ${C.line}`,
                    borderLeft: `4px solid ${item.color || C.primary}`,
                    borderRadius: '10px',
                    padding: '10px 12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: C.ink }}>{item.icon} {item.judul}</span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: C.muted, whiteSpace: 'nowrap' }}>{item.tanggal}</span>
                  </div>
                  <p style={{ fontSize: '12px', color: C.muted, margin: 0, lineHeight: 1.5 }}>{item.deskripsi}</p>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: '12px', fontSize: '11.5px', color: C.muted, display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
            <Info size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
            Pengumuman berstatus Tayang otomatis muncul di beranda seluruh warga.
          </div>
        </div>
      </section>

      {/* ================= MODAL TAMBAH / EDIT PENGUMUMAN ================= */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content-box" style={{ maxWidth: '580px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '22px' }}>{formData.icon}</span>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    {editingItem ? 'Edit Pengumuman / Agenda' : 'Tambah Pengumuman Baru'}
                  </h3>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    Ditulis oleh: <strong>{currentUserRole} RT 007</strong>
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                style={{ padding: '6px', borderRadius: '8px', background: '#f1f5f9', cursor: 'pointer', border: 'none' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Judul */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#334155' }}>
                  Judul Pengumuman / Agenda *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kerja Bakti Massal Menyambut Idul Fitri"
                  value={formData.judul}
                  onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              {/* Emoji Icon Picker & Kategori */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px', color: '#334155' }}>
                    Ikon Emoji
                  </label>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {emojiPresets.map(em => (
                      <button
                        type="button"
                        key={em}
                        onClick={() => setFormData({ ...formData, icon: em })}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          fontSize: '16px',
                          border: formData.icon === em ? '2px solid #3B7594' : '1px solid #cbd5e1',
                          background: formData.icon === em ? '#e0f2fe' : '#ffffff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px', color: '#334155' }}>
                    Kategori Informasi
                  </label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="Kegiatan Lingkungan">Kegiatan Lingkungan</option>
                    <option value="Kesehatan / Posyandu">Kesehatan / Posyandu</option>
                    <option value="Layanan Kebersihan">Layanan Kebersihan</option>
                    <option value="Keamanan & Ronda">Keamanan & Ronda</option>
                    <option value="Pengumuman Penting">Pengumuman Penting</option>
                    <option value="Keagamaan & Sosial">Keagamaan & Sosial</option>
                  </select>
                </div>
              </div>

              {/* Tanggal & Waktu */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px', color: '#334155' }}>
                    Tanggal / Periode Pelaksanaan *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 12 Apr 2026 atau Rutin"
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px', color: '#334155' }}>
                    Waktu / Jam Kegiatan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: 08.00 WIB - Selesai"
                    value={formData.waktu}
                    onChange={(e) => setFormData({ ...formData, waktu: e.target.value })}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Lokasi & Warna Aksen */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px', color: '#334155' }}>
                    Lokasi / Tempat
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Balai Pos RT 007 / Lapangan"
                    value={formData.lokasi}
                    onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px', color: '#334155' }}>
                    Warna Garis Aksen
                  </label>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    {colorPresets.map(col => (
                      <div
                        key={col.hex}
                        onClick={() => setFormData({ ...formData, color: col.hex })}
                        title={col.label}
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '6px',
                          background: col.hex,
                          cursor: 'pointer',
                          border: formData.color === col.hex ? '3px solid #0f172a' : '2px solid transparent',
                          transform: formData.color === col.hex ? 'scale(1.15)' : 'scale(1)'
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Isi / Deskripsi */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#334155' }}>
                  Isi / Detail Pengumuman *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Tuliskan pesan lengkap yang ingin disampaikan kepada seluruh warga..."
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              {/* Status Tampil */}
              <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>
                    Tampilkan di Papan Informasi Portal Warga
                  </span>
                  <p style={{ fontSize: '11.5px', color: '#64748b', margin: '2px 0 0' }}>
                    Jika diaktifkan, informasi ini langsung dapat dibaca oleh warga saat login.
                  </p>
                </div>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: formData.status === 'Aktif' ? '1px solid #86efac' : '1px solid #cbd5e1',
                    background: formData.status === 'Aktif' ? '#dcfce7' : '#ffffff',
                    color: formData.status === 'Aktif' ? '#15803d' : '#64748b',
                    fontSize: '12.5px',
                    fontWeight: 700
                  }}
                >
                  <option value="Aktif">✓ Aktif (Tampil)</option>
                  <option value="Draft">Draft (Sembunyi)</option>
                </select>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', color: '#64748b', cursor: 'pointer', background: '#ffffff' }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', background: '#3B7594', color: '#ffffff', fontWeight: 700, cursor: 'pointer', border: 'none' }}
                >
                  {editingItem ? 'Simpan Perubahan' : 'Terbitkan Pengumuman'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
