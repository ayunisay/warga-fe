import React, { useState } from 'react';
import { 
  FileText, CheckCircle2, Clock, Printer, Plus, 
  Search, Eye, EyeOff, ShieldCheck, AlertCircle, XCircle, X,
  QrCode, ExternalLink, Lock, Inbox, Files, Archive
} from 'lucide-react';
import { maskNik } from '../../utils/privacyUtils';
import { C, StatTile, SectionHeader, Pill, HeroButton, EmptyState } from '../ui/DashUI';

export default function SuratView({ 
  suratList, 
  activeSubMenu, 
  onSelectSubMenu, 
  onOpenSuratModal,
  onApproveSurat,
  onRejectSurat,
  onAddSurat,
  currentUserRole = 'Ketua RT',
  onOpenVerify
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddSuratModal, setShowAddSuratModal] = useState(false);
  const [rejectingSurat, setRejectingSurat] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isSuratNikMasked, setIsSuratNikMasked] = useState(true);
  const [formData, setFormData] = useState({
    jenisSurat: 'Surat Pengantar SKCK (Catatan Kepolisian)',
    pemohon: '',
    nik: '',
    alamat: 'Jl. Melati Blok A1 No. 01',
    tujuan: '',
    urgensi: 'Biasa'
  });

  const isBendahara = currentUserRole === 'Bendahara';
  const canPengajuanSurat = !isBendahara;

  const filteredSurat = suratList.filter(s => {
    if (activeSubMenu === 'masuk' && s.status !== 'Menunggu Verifikasi') {
      return false; // Hanya tampilkan surat yang membutuhkan verifikasi
    }
    if (activeSubMenu === 'arsip' && s.status !== 'Disetujui' && s.status !== 'Selesai') {
      return false; // Hanya tampilkan arsip surat yang telah disetujui/selesai
    }
    return (
      s.jenisSurat.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.pemohon.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.noSurat.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleCreateSurat = (e) => {
    e.preventDefault();
    if (!canPengajuanSurat) {
      alert('Akses Ditolak: Bendahara tidak memiliki akses untuk pengajuan surat.');
      return;
    }
    if (!formData.pemohon || !formData.nik || !formData.tujuan) {
      alert('Semua kolom wajib diisi!');
      return;
    }

    const newSurat = {
      id: `SRT-2026-${String(suratList.length + 1).padStart(3, '0')}`,
      noSurat: `0${50 + suratList.length}/RT.007-RW.030/TP/III/2026`,
      jenisSurat: formData.jenisSurat,
      pemohon: formData.pemohon,
      nik: formData.nik,
      alamat: formData.alamat,
      tujuan: formData.tujuan,
      tanggalPengajuan: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      status: 'Menunggu Verifikasi',
      urgensi: formData.urgensi,
      catatan: 'Permohonan surat baru saja diajukan.'
    };

    onAddSurat(newSurat);
    setShowAddSuratModal(false);
    setFormData({
      jenisSurat: 'Surat Pengantar SKCK (Catatan Kepolisian)',
      pemohon: '',
      nik: '',
      alamat: 'Jl. Melati Blok A1 No. 01',
      tujuan: '',
      urgensi: 'Biasa'
    });
  };

  if (currentUserRole === 'Bendahara') {
    return null;
  }

  const pendingCount = suratList.filter(s => s.status === 'Menunggu Verifikasi').length;
  const approvedCount = suratList.filter(s => s.status === 'Disetujui').length;
  const doneCount = suratList.filter(s => s.status === 'Selesai').length;
  const rejectedCount = suratList.filter(s => s.status === 'Ditolak').length;

  const SUB_TABS = [
    { key: 'masuk', label: 'Surat Masuk', count: pendingCount },
    { key: 'buat', label: 'Semua & Cetak PDF' },
    { key: 'arsip', label: 'Arsip Surat Keluar' }
  ];

  const PANEL_HEADERS = {
    masuk: { icon: Inbox, title: 'Permohonan Masuk & Verifikasi', subtitle: 'Permohonan warga yang menunggu persetujuan pengurus.' },
    buat: { icon: Files, title: 'Semua Permohonan Surat', subtitle: 'Pratinjau dan cetak surat ke PDF secara otomatis.' },
    arsip: { icon: Archive, title: 'Arsip Surat Keluar', subtitle: 'Surat yang sudah disetujui atau selesai diterbitkan.' }
  };
  const panelHeader = PANEL_HEADERS[activeSubMenu] || PANEL_HEADERS.buat;

  const statusPill = (status) => {
    if (status === 'Menunggu Verifikasi') return <Pill tone="warn" icon={Clock}>Menunggu Verifikasi</Pill>;
    if (status === 'Disetujui') return <Pill tone="good" icon={CheckCircle2}>Disetujui</Pill>;
    if (status === 'Ditolak') return <Pill tone="bad" icon={XCircle}>Ditolak</Pill>;
    return <Pill tone="neutral" icon={CheckCircle2}>{status}</Pill>;
  };

  return (
    <div className="dash">
      {/* ===== HERO ===== */}
      <section className="dash-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 700 }}>
              LAYANAN SURAT · RT 007 / RW 030
            </span>
            {pendingCount > 0 && (
              <span style={{ fontSize: '12px', color: '#fef08a', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={13} /> {pendingCount} permohonan menunggu verifikasi
              </span>
            )}
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 6px' }}>
            Persuratan Warga
          </h1>
          <p style={{ fontSize: '13.5px', color: '#cbd5e1', maxWidth: '560px', lineHeight: 1.5, margin: 0 }}>
            Verifikasi permohonan, terbitkan surat pengantar ber-QR, dan simpan arsip surat keluar.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {canPengajuanSurat && (
            <HeroButton primary icon={Plus} onClick={() => setShowAddSuratModal(true)}>Buat Permohonan</HeroButton>
          )}
          <HeroButton icon={Inbox} onClick={() => onSelectSubMenu('surat', 'masuk')}>
            Verifikasi ({pendingCount})
          </HeroButton>
        </div>
      </section>

      {/* ===== KPI ===== */}
      <section className="dash-kpi-grid">
        <StatTile icon={FileText} label="Total Permohonan" value={suratList.length} unit="surat" onClick={() => onSelectSubMenu('surat', 'buat')}>
          <span>{approvedCount + doneCount} sudah diterbitkan</span>
        </StatTile>
        <StatTile
          icon={Clock}
          iconBg={pendingCount > 0 ? C.warnSoft : C.goodSoft}
          iconColor={pendingCount > 0 ? C.warn : C.good}
          label="Menunggu Verifikasi"
          value={pendingCount}
          unit="surat"
          onClick={() => onSelectSubMenu('surat', 'masuk')}
        >
          {pendingCount > 0
            ? <Pill tone="warn" icon={AlertCircle}>Perlu tindakan</Pill>
            : <Pill tone="good" icon={CheckCircle2}>Tidak ada antrean</Pill>}
        </StatTile>
        <StatTile
          icon={CheckCircle2}
          iconBg={C.goodSoft}
          iconColor={C.good}
          label="Disetujui & Selesai"
          value={approvedCount + doneCount}
          unit="surat"
          onClick={() => onSelectSubMenu('surat', 'arsip')}
        >
          <span>{approvedCount} disetujui · {doneCount} selesai</span>
        </StatTile>
        <StatTile icon={XCircle} iconBg={C.badSoft} iconColor={C.bad} label="Ditolak" value={rejectedCount} unit="surat">
          <span>Disertai alasan penolakan</span>
        </StatTile>
      </section>

      {/* ===== PANEL UTAMA ===== */}
      <section className="dash-card dash-panel">
        <SectionHeader
          icon={panelHeader.icon}
          title={panelHeader.title}
          subtitle={panelHeader.subtitle}
          actions={
            <div className="dash-seg" role="tablist" aria-label="Sub menu surat">
              {SUB_TABS.map(t => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={activeSubMenu === t.key}
                  className={`dash-seg-btn${activeSubMenu === t.key ? ' active' : ''}`}
                  onClick={() => onSelectSubMenu('surat', t.key)}
                >
                  {t.label}
                  {t.count > 0 && <span className="dash-seg-count is-alert">{t.count}</span>}
                </button>
              ))}
            </div>
          }
        />

        {/* Pencarian */}
        <div className="dash-toolbar">
          <div style={{ position: 'relative', flex: '1 1 320px' }}>
            <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="dash-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nomor surat, jenis surat, atau nama pemohon..."
              style={{ paddingLeft: '36px' }}
            />
          </div>
          <span style={{ fontSize: '12.5px', color: C.muted }}>
            Menampilkan <strong style={{ color: C.ink }}>{filteredSurat.length}</strong> surat
          </span>
        </div>

        {/* Keterangan UU PDP */}
        <div className={`dash-privacy${isSuratNikMasked ? '' : ' is-open'}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            {isSuratNikMasked ? <ShieldCheck size={20} color={C.good} /> : <Lock size={20} color={C.warn} />}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: isSuratNikMasked ? '#166534' : '#92400e' }}>
                {isSuratNikMasked ? 'NIK pemohon disensor' : 'Sensor NIK dibuka'}
                <span style={{ fontSize: '10px', fontWeight: 700, marginLeft: '6px', padding: '1px 6px', borderRadius: '4px', background: '#ffffff', border: `1px solid ${C.line}`, color: C.muted }}>
                  UU PDP
                </span>
              </div>
              <div style={{ fontSize: '11.5px', color: C.inkSoft }}>
                {isSuratNikMasked
                  ? 'NIK hanya tampil sebagian di layar untuk melindungi data pribadi warga.'
                  : 'NIK tampil lengkap untuk verifikasi administratif. Jaga kerahasiaan data.'}
              </div>
            </div>
          </div>
          <button
            type="button"
            className={`dash-btn ${isSuratNikMasked ? '' : 'dash-btn-primary'}`}
            onClick={() => setIsSuratNikMasked(!isSuratNikMasked)}
          >
            {isSuratNikMasked ? <><Eye size={14} /> Buka Sensor</> : <><EyeOff size={14} /> Kunci Kembali</>}
          </button>
        </div>

        {/* Daftar surat */}
        {filteredSurat.length === 0 ? (
          <EmptyState text={searchTerm ? 'Tidak ada surat yang cocok dengan pencarian.' : 'Belum ada surat di kategori ini.'} />
        ) : (
          <div className="dash-list">
            {filteredSurat.map((srt) => (
              <div key={srt.id} className="dash-list-item dash-surat-item">
                <div style={{ flex: '1 1 420px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    {statusPill(srt.status)}
                    {srt.urgensi === 'Tinggi' && <Pill tone="bad" icon={AlertCircle}>Urgensi Tinggi</Pill>}
                    <span style={{ fontSize: '11.5px', color: C.muted, fontFamily: 'monospace' }}>{srt.noSurat}</span>
                    <span style={{ fontSize: '11.5px', color: C.muted }}>· Diajukan {srt.tanggalPengajuan}</span>
                  </div>

                  <div style={{ fontSize: '15px', fontWeight: 800, color: C.ink, marginBottom: '4px' }}>
                    {srt.jenisSurat}
                  </div>

                  <div style={{ fontSize: '12.5px', color: C.inkSoft, display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
                    <span><span style={{ color: C.muted }}>Pemohon:</span> <strong>{srt.pemohon}</strong></span>
                    <span>
                      <span style={{ color: C.muted }}>NIK:</span>{' '}
                      <span style={{ fontFamily: 'monospace' }}>{isSuratNikMasked ? (srt.nikMasked || maskNik(srt.nik)) : srt.nik}</span>
                    </span>
                    <span><span style={{ color: C.muted }}>Alamat:</span> {srt.alamat}</span>
                  </div>

                  <div style={{ fontSize: '12.5px', color: C.inkSoft, marginTop: '8px', background: '#f8fafc', border: `1px solid ${C.line}`, padding: '8px 12px', borderRadius: '10px' }}>
                    <span style={{ color: C.muted, fontWeight: 700 }}>Keperluan:</span> {srt.tujuan}
                  </div>

                  {srt.status === 'Ditolak' && (
                    <div style={{ fontSize: '12.5px', marginTop: '8px', background: C.badSoft, border: '1px solid #fecaca', padding: '8px 12px', borderRadius: '10px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                      <AlertCircle size={15} color={C.bad} style={{ marginTop: '2px', flexShrink: 0 }} />
                      <div style={{ color: '#7f1d1d' }}>
                        <strong style={{ color: C.bad }}>Alasan penolakan:</strong>{' '}
                        {srt.catatanPenolakan || 'Permohonan surat belum memenuhi persyaratan administratif RT 007.'}
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button type="button" className="dash-btn dash-btn-primary" onClick={() => onOpenSuratModal(srt)}>
                    <Printer size={14} /> Cetak & Pratinjau
                  </button>

                  {(srt.status === 'Disetujui' || srt.status === 'Selesai') && onOpenVerify && (
                    <button
                      type="button"
                      className="dash-btn"
                      onClick={() => onOpenVerify(srt.verifyToken || srt.verify_token || srt.id)}
                      title="Buka halaman verifikasi keaslian surat (SHA-256)"
                    >
                      <QrCode size={14} /> Verifikasi
                    </button>
                  )}

                  {canPengajuanSurat && srt.status === 'Menunggu Verifikasi' && (
                    <>
                      <button type="button" className="dash-btn dash-btn-good" onClick={() => onApproveSurat(srt.id)}>
                        <CheckCircle2 size={14} /> Setujui
                      </button>
                      <button
                        type="button"
                        className="dash-btn dash-btn-danger"
                        onClick={() => {
                          setRejectingSurat(srt);
                          setRejectReason('');
                        }}
                      >
                        <XCircle size={14} /> Tolak
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modal Tambah Permohonan Surat */}
      {showAddSuratModal && (
        <div className="modal-backdrop">
          <div className="modal-content-box" style={{ maxWidth: '580px', padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px', color: '#0f172a' }}>
              Ajukan Permohonan Surat Pengantar Baru
            </h3>
            <form onSubmit={handleCreateSurat}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Jenis Surat Pengantar *
                </label>
                <select 
                  value={formData.jenisSurat}
                  onChange={(e) => setFormData({ ...formData, jenisSurat: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                >
                  <option value="Surat Pengantar SKCK (Catatan Kepolisian)">Surat Pengantar SKCK (Catatan Kepolisian)</option>
                  <option value="Surat Keterangan Domisili Tempat Tinggal">Surat Keterangan Domisili Tempat Tinggal</option>
                  <option value="Surat Pengantar Pembuatan KTP Baru">Surat Pengantar Pembuatan KTP Baru</option>
                  <option value="Surat Keterangan Usaha (SKU - UMKM)">Surat Keterangan Usaha (SKU - UMKM)</option>
                  <option value="Surat Pengantar Pengurusan Nikah (N1-N4)">Surat Pengantar Pengurusan Nikah (N1-N4)</option>
                  <option value="Surat Keterangan Kematian">Surat Keterangan Kematian</option>
                  <option value="Surat Pengantar Pindah Domisili Keluar">Surat Pengantar Pindah Domisili Keluar</option>
                  <option value="Surat Keterangan Tidak Mampu (SKTM)">Surat Keterangan Tidak Mampu (SKTM)</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Nama Lengkap Pemohon *
                  </label>
                  <input 
                    type="text" 
                    required
                    placeholder="Nama warga..."
                    value={formData.pemohon}
                    onChange={(e) => setFormData({ ...formData, pemohon: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    NIK Pemohon *
                  </label>
                  <input 
                    type="text" 
                    required
                    maxLength={16}
                    placeholder="327501..."
                    value={formData.nik}
                    onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Alamat Lengkap di RT 007
                </label>
                <input 
                  type="text" 
                  value={formData.alamat}
                  onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Tujuan / Keperluan Surat *
                </label>
                <textarea 
                  rows={3}
                  required
                  placeholder="Misal: Persyaratan pengurusan visa / perpanjangan KTP..."
                  value={formData.tujuan}
                  onChange={(e) => setFormData({ ...formData, tujuan: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  type="button"
                  onClick={() => setShowAddSuratModal(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', color: '#64748b' }}
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', background: '#3B7594', color: '#fff', fontWeight: 700 }}
                >
                  Ajukan Permohonan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Dialog Tolak Permohonan Surat */}
      {rejectingSurat && (
        <div className="modal-backdrop">
          <div className="modal-content-box" style={{ maxWidth: '520px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid #fee2e2', paddingBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <XCircle size={20} />
                </div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: '#991b1b' }}>
                  Tolak Permohonan Surat
                </h3>
              </div>
              <button 
                onClick={() => setRejectingSurat(null)}
                style={{ padding: '6px', borderRadius: '6px', background: '#f1f5f9', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '10px', marginBottom: '16px', border: '1px solid #e2e8f0', fontSize: '12.5px' }}>
              <div><strong>Pemohon:</strong> {rejectingSurat.pemohon} ({rejectingSurat.nik})</div>
              <div style={{ marginTop: '2px' }}><strong>Jenis Surat:</strong> {rejectingSurat.jenisSurat}</div>
              <div style={{ marginTop: '2px', color: '#64748b' }}>No: {rejectingSurat.noSurat}</div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                Pilih Alasan Penolakan (Template Cepat):
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                {[
                  'Lampiran KTP / KK belum jelas atau tidak terbaca',
                  'Ada tunggakan iuran bulanan RT yang belum diselesaikan',
                  'Keperluan surat di luar kewenangan pengurus RT 007',
                  'Data pemohon tidak cocok dengan database kependudukan'
                ].map((tpl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setRejectReason(tpl)}
                    style={{
                      background: rejectReason === tpl ? '#fee2e2' : '#f1f5f9',
                      color: rejectReason === tpl ? '#991b1b' : '#475569',
                      border: `1px solid ${rejectReason === tpl ? '#fca5a5' : '#cbd5e1'}`,
                      padding: '5px 10px',
                      borderRadius: '6px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    • {tpl}
                  </button>
                ))}
              </div>

              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                Catatan Penolakan (Akan dibaca oleh pemohon di portal warga) *
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Tuliskan catatan perbaikan atau alasan penolakan secara spesifik..."
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setRejectingSurat(null)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', color: '#64748b', cursor: 'pointer' }}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!rejectReason.trim()) {
                    alert('Mohon cantumkan alasan penolakan agar warga mengetahui kekurangan berkasnya!');
                    return;
                  }
                  onRejectSurat(rejectingSurat.id, rejectReason);
                  setRejectingSurat(null);
                }}
                style={{
                  padding: '8px 18px',
                  borderRadius: '8px',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <XCircle size={15} /> Konfirmasi Tolak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
