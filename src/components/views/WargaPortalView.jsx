import React, { useState } from 'react';
import { 
  Home, FileText, Wallet, Bell, LogOut, CheckCircle2, 
  Clock, Plus, Calendar, AlertCircle, Phone, MapPin,
  Printer, MessageSquare, Eye, EyeOff, Menu
} from 'lucide-react';
import { RT_INFO } from '../../data/mockData';
import { maskNik, maskKk } from '../../utils/privacyUtils';
import Footer from '../Footer';
import WargaSidebarDrawer from '../WargaSidebarDrawer';
import { C, rupiah, StatTile, SectionHeader, Pill, HeroButton } from '../ui/DashUI';

const IURAN_PER_BULAN = 60000;
const BENDAHARA_WA_URL = 'https://wa.me/6285671239900?text=Halo%20Ibu%20Endang,%20saya%20ingin%20menanyakan%20iuran%20RT%20007.';

export default function WargaPortalView({ 
  citizen = {}, 
  suratList = [], 
  announcements = [],
  onAddSurat, 
  onOpenSuratModal,
  onLogout 
}) {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'surat' | 'iuran'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAddSuratModal, setShowAddSuratModal] = useState(false);
  const [revealPortalKk, setRevealPortalKk] = useState(false);
  const [paidMonths] = useState({
    'Januari 2026': true,
    'Februari 2026': true,
    'Maret 2026': citizen?.statusIuran === 'Lunas',
    'April 2026': false,
    'Mei 2026': false,
    'Juni 2026': false,
  });

  const MONTHS_DATA = [
    { bulan: 'Januari 2026', tgl: '08 Jan 2026' },
    { bulan: 'Februari 2026', tgl: '07 Feb 2026' },
    { bulan: 'Maret 2026', tgl: '12 Mar 2026' },
    { bulan: 'April 2026', tgl: '10 Apr 2026' },
    { bulan: 'Mei 2026', tgl: '10 Mei 2026' },
    { bulan: 'Juni 2026', tgl: '10 Jun 2026' },
  ];

  // Hitung apakah masih ada bulan di riwayat 2026 yang belum dibayar
  const unpaidMonthsList = MONTHS_DATA.filter(item => !paidMonths[item.bulan]);
  const isLunas = unpaidMonthsList.length === 0;
  const totalUnpaidNominal = unpaidMonthsList.length * IURAN_PER_BULAN;

  const activeAnnouncementsList = announcements.filter(a => a.status === 'Aktif');

  const [suratForm, setSuratForm] = useState({
    jenisSurat: 'Surat Pengantar SKCK (Catatan Kepolisian)',
    tujuan: '',
    urgensi: 'Biasa'
  });

  // Filter riwayat surat yang diajukan oleh warga ini (berdasarkan nama atau nik)
  const mySuratList = suratList.filter(s => 
    s.pemohon.toLowerCase() === citizen.nama.toLowerCase() ||
    s.nik === citizen.nik
  );

  const pendingSuratCount = mySuratList.filter(s => s.status === 'Menunggu Verifikasi').length;
  const approvedSuratCount = mySuratList.filter(s => s.status === 'Disetujui' || s.status === 'Selesai').length;

  const handleKirimSurat = (e) => {
    e.preventDefault();
    if (!suratForm.tujuan.trim()) {
      alert('Mohon cantumkan keperluan atau tujuan pengajuan surat!');
      return;
    }

    const newSurat = {
      id: `SRT-2026-${String(suratList.length + 1).padStart(3, '0')}`,
      noSurat: `0${50 + suratList.length}/RT.007-RW.030/TP/III/2026`,
      jenisSurat: suratForm.jenisSurat,
      pemohon: citizen.nama,
      nik: citizen.nik,
      alamat: citizen.alamat,
      tujuan: suratForm.tujuan,
      tanggalPengajuan: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      status: 'Menunggu Verifikasi',
      urgensi: suratForm.urgensi,
      catatan: 'Diajukan langsung oleh warga melalui Portal Warga SI-WARGA 07'
    };

    onAddSurat(newSurat);
    setShowAddSuratModal(false);
    setSuratForm({
      jenisSurat: 'Surat Pengantar SKCK (Catatan Kepolisian)',
      tujuan: '',
      urgensi: 'Biasa'
    });
    alert('Permohonan surat berhasil dikirim! Pengurus RT akan segera memverifikasi permohonan Anda.');
    setActiveTab('surat');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8fafc', color: '#1e293b' }}>
      {/* 1. Header Portal Warga */}
      <header style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          {/* Hamburger + Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              className="header-hamburger-btn"
              onClick={() => setIsSidebarOpen(true)}
              title="Buka Menu Navigasi"
              style={{
                color: '#3B7594',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '10px',
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                transition: 'all 0.2s',
                cursor: 'pointer'
              }}
            >
              <Menu size={24} strokeWidth={2.4} />
            </button>
            <div style={{
              width: '40px',
              height: '40px',
              background: '#3B7594',
              color: '#ffffff',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: '20px'
            }}>
              S
            </div>
            <div>
              <h2 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: '#1e293b' }}>
                SI-WARGA 07
              </h2>
              <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                Portal Layanan Warga RT 007 / RW 030 Teluk Pucung
              </span>
            </div>
          </div>

          {/* User info & Logout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1e293b' }}>
                {citizen.nama}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                {citizen.alamat}
              </div>
            </div>

            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#e0f2fe',
              color: '#0369a1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '14px'
            }}>
              {citizen.nama.charAt(0)}
            </div>

            {/* <button
              onClick={onLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '8px',
                background: '#fee2e2',
                color: '#dc2626',
                fontSize: '12.5px',
                fontWeight: 700,
                border: '1px solid #fecaca',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              title="Keluar dari Akun Warga"
            >
              <LogOut size={15} /> Keluar
            </button> */}
          </div>
        </div>
      </header>

      {/* Slide-out Navigation Drawer (sama seperti view Pengurus RT) */}
      <WargaSidebarDrawer
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingSuratCount={pendingSuratCount}
        isLunas={isLunas}
        citizenName={citizen.nama}
        citizenAlamat={citizen.alamat}
        onLogout={onLogout}
      />

      {/* 2. Main Content Body */}
      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '24px 20px 60px', boxSizing: 'border-box' }}>
        
        {/* ================= TAB 1: DASHBOARD INFORMASI ================= */}
        {activeTab === 'dashboard' && (
          <div>
            {/* Hero Welcome Card */}
            <div style={{
              background: 'linear-gradient(135deg, #3B7594 0%, #254d63 100%)',
              borderRadius: '20px',
              padding: '28px',
              color: '#ffffff',
              boxShadow: '0 10px 25px rgba(59, 117, 148, 0.25)',
              marginBottom: '24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '20px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    fontSize: '11.5px',
                    fontWeight: 700
                  }}>
                    RT 007 / RW 030 TELUK PUCUNG
                  </span>
                  <span style={{ fontSize: '12px', color: '#e2e8f0' }}>
                    • Warga {citizen.statusTinggal}
                  </span>
                </div>
                <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 6px' }}>
                  Halo, {citizen.nama} 👋
                </h1>
                <p style={{ fontSize: '13.5px', color: '#cbd5e1', maxWidth: '600px', lineHeight: 1.5, margin: 0 }}>
                  Akses layanan administrasi surat pengantar online dan bayar iuran kebersihan/keamanan RT 007 dengan mudah langsung dari gawai Anda.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setShowAddSuratModal(true)}
                  style={{
                    background: '#f5c443',
                    color: '#1a3848',
                    padding: '12px 20px',
                    borderRadius: '12px',
                    fontSize: '13.5px',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 12px rgba(245, 196, 67, 0.35)',
                    cursor: 'pointer'
                  }}
                >
                  <Plus size={18} /> Buat Surat Pengantar
                </button>

                {!isLunas && (
                  <button
                    onClick={() => setActiveTab('iuran')}
                    style={{
                      background: '#ffffff',
                      color: '#0f172a',
                      padding: '12px 20px',
                      borderRadius: '12px',
                      fontSize: '13.5px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    <Wallet size={18} /> Lihat Tunggakan Iuran
                  </button>
                )}
              </div>
            </div>

            {/* Quick Summary Cards (3 Columns) */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '18px',
              marginBottom: '28px'
            }}>
              {/* Card 1: Status Iuran Keluarga */}
              <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                padding: '20px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>
                    Status Iuran Tahun 2026
                  </span>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: isLunas ? '#dcfce7' : '#fee2e2',
                    color: isLunas ? '#15803d' : '#dc2626',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Wallet size={18} />
                  </div>
                </div>

                <div style={{ fontSize: '22px', fontWeight: 800, color: isLunas ? '#15803d' : '#dc2626', marginBottom: '4px' }}>
                  {isLunas ? '✓ Sudah Lunas' : `${unpaidMonthsList.length} Bulan Belum Bayar`}
                </div>
                <div style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '14px' }}>
                  {isLunas ? 'Semua tagihan iuran 2026 telah selesai' : `Total: Rp ${totalUnpaidNominal.toLocaleString('id-ID')} (${unpaidMonthsList.map(m => m.bulan.split(' ')[0]).join(', ')})`}
                </div>

                <button
                  onClick={() => setActiveTab('iuran')}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    background: isLunas ? '#f1f5f9' : '#3B7594',
                    color: isLunas ? '#334155' : '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                >
                  {isLunas ? 'Lihat Riwayat Iuran' : 'Lihat Rincian Tunggakan →'}
                </button>
              </div>

              {/* Card 2: Permohonan Surat Saya */}
              <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                padding: '20px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>
                    Permohonan Surat Saya
                  </span>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#e0f2fe',
                    color: '#0369a1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <FileText size={18} />
                  </div>
                </div>

                <div style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '4px' }}>
                  {mySuratList.length} <span style={{ fontSize: '15px', fontWeight: 600, color: '#64748b' }}>Pengajuan</span>
                </div>
                <div style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '14px', display: 'flex', gap: '8px' }}>
                  <span style={{ color: '#ea580c', fontWeight: 700 }}>{pendingSuratCount} Proses</span>
                  <span>•</span>
                  <span style={{ color: '#15803d', fontWeight: 700 }}>{approvedSuratCount} Disetujui</span>
                </div>

                <button
                  onClick={() => setActiveTab('surat')}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    background: '#f1f5f9',
                    color: '#334155',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Kelola Pengajuan Surat →
                </button>
              </div>

              {/* Card 3: Profil Hunian RT */}
              <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                padding: '20px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>
                    Data Hunian & Keluarga
                  </span>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#fef3c7',
                    color: '#b45309',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Home size={18} />
                  </div>
                </div>

                <div style={{ fontSize: '16px', fontWeight: 800, color: '#1e293b', marginBottom: '4px' }}>
                  {citizen.blok} No. {citizen.noRumah}
                </div>
                <div style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>No. KK: <code style={{ color: '#0f172a', fontWeight: 600 }}>{revealPortalKk ? citizen.noKk : (citizen.noKkMasked || maskKk(citizen.noKk))}</code></span>
                  <button
                    onClick={() => setRevealPortalKk(!revealPortalKk)}
                    style={{ background: 'none', border: 'none', color: '#3B7594', cursor: 'pointer', padding: '0 2px', display: 'inline-flex', alignItems: 'center' }}
                    title={revealPortalKk ? "Sensor No. KK (UU PDP)" : "Buka sensor No. KK"}
                  >
                    {revealPortalKk ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>

                <div style={{
                  fontSize: '11.5px',
                  background: '#f8fafc',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  color: '#475569'
                }}>
                  Terdaftar di database kependudukan Kel. Teluk Pucung
                </div>
              </div>
            </div>

            {/* Announcements & Emergency Contacts Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              {/* Pengumuman Warga */}
              <div style={{
                background: '#ffffff',
                borderRadius: '18px',
                border: '1px solid #e2e8f0',
                padding: '24px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bell size={18} />
                  </div>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                    Papan Informasi & Agenda RT 007
                  </h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {activeAnnouncementsList.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                      Belum ada agenda atau pengumuman aktif saat ini.
                    </div>
                  ) : (
                    activeAnnouncementsList.map((item) => (
                      <div 
                        key={item.id} 
                        style={{ 
                          background: '#f8fafc', 
                          borderRadius: '12px', 
                          padding: '14px', 
                          borderLeft: `4px solid ${item.color || '#3B7594'}` 
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                          <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#1e293b' }}>
                            {item.icon} {item.judul}
                          </span>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: item.color || '#3B7594', whiteSpace: 'nowrap', marginLeft: '8px' }}>
                            {item.tanggal}
                          </span>
                        </div>
                        <p style={{ fontSize: '12.5px', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
                          {item.deskripsi}
                        </p>
                        {(item.lokasi || item.waktu) && (
                          <div style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '11px', color: '#94a3b8' }}>
                            {item.waktu && <span>⏰ {item.waktu}</span>}
                            {item.lokasi && <span>📍 {item.lokasi}</span>}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Kontak Pengurus RT & Darurat */}
              <div style={{
                background: '#ffffff',
                borderRadius: '18px',
                border: '1px solid #e2e8f0',
                padding: '24px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#dcfce7', color: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Phone size={18} />
                  </div>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                    Kontak Pengurus RT & Siaga
                  </h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f8fafc', borderRadius: '10px' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#1e293b' }}>Ketua RT 007</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>H. Bambang Sugiarto, S.T.</div>
                    </div>
                    <a href="tel:081234567890" style={{ fontSize: '12px', color: '#3B7594', fontWeight: 700, textDecoration: 'none' }}>
                      0812-3456-7890
                    </a>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f8fafc', borderRadius: '10px' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#1e293b' }}>Sekretaris RT</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Ahmad Fauzi (Surat & Dokumen)</div>
                    </div>
                    <a href="tel:081388997711" style={{ fontSize: '12px', color: '#3B7594', fontWeight: 700, textDecoration: 'none' }}>
                      0813-8899-7711
                    </a>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f8fafc', borderRadius: '10px' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#1e293b' }}>Bendahara RT</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Hj. Endang Suryaningsih (Kas & Iuran)</div>
                    </div>
                    <a href="tel:085671239900" style={{ fontSize: '12px', color: '#3B7594', fontWeight: 700, textDecoration: 'none' }}>
                      0856-7123-9900
                    </a>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#fef2f2', borderRadius: '10px' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#b91c1c' }}>Pos Keamanan / Satpam 24 Jam</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Gerbang Utama Teluk Pucung</div>
                    </div>
                    <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: 800 }}>
                      0811-9988-7766
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: PENGAJUAN SURAT ================= */}
        {activeTab === 'surat' && (
          <div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
              marginBottom: '20px'
            }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 4px' }}>
                  Layanan Pengajuan Surat Pengantar Online
                </h2>
                <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
                  Surat yang Anda ajukan akan diverifikasi dan ditandatangani oleh Ketua RT 007
                </p>
              </div>

              <button
                onClick={() => setShowAddSuratModal(true)}
                style={{
                  background: '#3B7594',
                  color: '#ffffff',
                  padding: '10px 20px',
                  borderRadius: '10px',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(59, 117, 148, 0.3)',
                  cursor: 'pointer'
                }}
              >
                <Plus size={18} /> Ajukan Surat Baru
              </button>
            </div>

            {/* Riwayat Surat yang diajukan oleh Warga ini */}
            {mySuratList.length === 0 ? (
              <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '48px 24px',
                textAlign: 'center'
              }}>
                <FileText size={48} color="#94a3b8" style={{ marginBottom: '14px' }} />
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Belum Ada Permohonan Surat
                </h3>
                <p style={{ fontSize: '13px', color: '#64748b', maxWidth: '400px', margin: '0 auto 18px' }}>
                  Anda belum pernah mengajukan surat pengantar. Klik tombol di bawah untuk membuat permohonan baru.
                </p>
                <button
                  onClick={() => setShowAddSuratModal(true)}
                  style={{
                    background: '#3B7594',
                    color: '#ffffff',
                    padding: '8px 18px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  + Ajukan Surat Pengantar Sekarang
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {mySuratList.map((srt) => (
                  <div
                    key={srt.id}
                    style={{
                      background: '#ffffff',
                      borderRadius: '16px',
                      border: '1px solid #e2e8f0',
                      padding: '20px 24px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '16px'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 700,
                          background: srt.status === 'Menunggu Verifikasi' 
                            ? '#fef3c7' 
                            : srt.status === 'Ditolak'
                              ? '#fee2e2'
                              : '#dcfce7',
                          color: srt.status === 'Menunggu Verifikasi' 
                            ? '#b45309' 
                            : srt.status === 'Ditolak'
                              ? '#dc2626'
                              : '#15803d'
                        }}>
                          {srt.status}
                        </span>
                        <span style={{ fontSize: '12px', color: '#64748b', fontFamily: 'monospace' }}>
                          No: {srt.noSurat}
                        </span>
                        <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                          • {srt.tanggalPengajuan}
                        </span>
                      </div>

                      <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
                        {srt.jenisSurat}
                      </h3>

                      <p style={{ fontSize: '13px', color: '#475569', margin: '4px 0 0' }}>
                        <strong>Keperluan:</strong> {srt.tujuan}
                      </p>

                      {srt.status === 'Ditolak' && (
                        <div style={{
                          marginTop: '10px',
                          background: '#fef2f2',
                          border: '1px solid #fecaca',
                          borderRadius: '8px',
                          padding: '10px 14px',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '8px'
                        }}>
                          <AlertCircle size={16} color="#dc2626" style={{ marginTop: '2px', flexShrink: 0 }} />
                          <div>
                            <div style={{ fontSize: '12px', fontWeight: 800, color: '#991b1b' }}>
                              Permohonan Ditolak oleh Pengurus RT:
                            </div>
                            <div style={{ fontSize: '12.5px', color: '#b91c1c', marginTop: '2px' }}>
                              {srt.catatanPenolakan || 'Mohon melengkapi berkas administrasi atau menghubungi sekretariat RT 007.'}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => onOpenSuratModal(srt)}
                        style={{
                          background: srt.status === 'Disetujui' ? '#16a34a' : '#3B7594',
                          color: '#ffffff',
                          padding: '9px 16px',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        {srt.status === 'Disetujui' ? (
                          <><Printer size={15} /> Cetak / Unduh Surat Resmi</>
                        ) : (
                          <><FileText size={15} /> Pratinjau Permohonan</>
                        )}
                      </button>

                      {srt.status === 'Ditolak' && (
                        <button
                          onClick={() => {
                            setSuratForm({
                              jenisSurat: srt.jenisSurat,
                              tujuan: srt.tujuan,
                              urgensi: srt.urgensi || 'Biasa'
                            });
                            setShowAddSuratModal(true);
                          }}
                          style={{
                            background: '#ea580c',
                            color: '#ffffff',
                            padding: '9px 16px',
                            borderRadius: '8px',
                            fontSize: '12.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <Plus size={15} /> Perbaiki & Ajukan Ulang
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: INFO IURAN & TUNGGAKAN ================= */}
        {activeTab === 'iuran' && (
          <div className="dash">
            {/* Ringkasan status */}
            <section className="dash-hero">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 700 }}>
                    IURAN WARGA · TAHUN 2026
                  </span>
                </div>
                <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 6px' }}>
                  {isLunas ? 'Iuran Anda Lunas' : `Tunggakan ${rupiah(totalUnpaidNominal)}`}
                </h1>
                <p style={{ fontSize: '13.5px', color: '#cbd5e1', maxWidth: '560px', lineHeight: 1.5, margin: 0 }}>
                  {isLunas
                    ? `Terima kasih, Bapak/Ibu ${citizen?.nama || 'Warga'}. Tidak ada tagihan yang tertunggak.`
                    : `${unpaidMonthsList.length} bulan belum dibayar (${unpaidMonthsList.map(m => m.bulan.split(' ')[0]).join(', ')}). Silakan lunasi melalui Bendahara RT.`}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <HeroButton
                  primary
                  icon={MessageSquare}
                  onClick={() => window.open(BENDAHARA_WA_URL, '_blank', 'noopener,noreferrer')}
                >
                  Hubungi Bendahara
                </HeroButton>
              </div>
            </section>

            {/* KPI */}
            <section className="dash-kpi-grid">
              <StatTile icon={Wallet} label="Iuran per Bulan" value={rupiah(IURAN_PER_BULAN)} unit="/ KK">
                <span>Jatuh tempo tanggal 10</span>
              </StatTile>
              <StatTile
                icon={CheckCircle2}
                iconBg={C.goodSoft}
                iconColor={C.good}
                label="Bulan Lunas"
                value={`${MONTHS_DATA.length - unpaidMonthsList.length} / ${MONTHS_DATA.length}`}
                unit="bulan"
              >
                <span>Januari – Juni 2026</span>
              </StatTile>
              <StatTile
                icon={AlertCircle}
                iconBg={isLunas ? C.goodSoft : C.badSoft}
                iconColor={isLunas ? C.good : C.bad}
                label="Total Tunggakan"
                value={rupiah(totalUnpaidNominal)}
              >
                {isLunas
                  ? <Pill tone="good" icon={CheckCircle2}>Tidak ada tunggakan</Pill>
                  : <Pill tone="bad" icon={Clock}>{unpaidMonthsList.length} bulan</Pill>}
              </StatTile>
              <StatTile icon={Calendar} label="Jatuh Tempo Berikutnya" value={isLunas ? '-' : unpaidMonthsList[0].tgl}>
                <span>{isLunas ? 'Semua tagihan 2026 lunas' : `Tagihan ${unpaidMonthsList[0].bulan}`}</span>
              </StatTile>
            </section>

            <section className="dash-grid-2-1" style={{ alignItems: 'start' }}>
              {/* Kiri: riwayat & tunggakan */}
              <div className="dash-card dash-panel">
                <SectionHeader
                  icon={Calendar}
                  title="Status Pembayaran 2026"
                  subtitle="Riwayat iuran per bulan beserta tunggakan."
                />
                <div style={{ overflowX: 'auto' }}>
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Bulan</th>
                        <th>Nominal</th>
                        <th>Status</th>
                        <th>Keterangan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {MONTHS_DATA.map((item) => {
                        const isPaid = Boolean(paidMonths[item.bulan]);
                        return (
                          <tr key={item.bulan}>
                            <td style={{ fontWeight: 700, color: C.ink }}>{item.bulan}</td>
                            <td>{rupiah(IURAN_PER_BULAN)}</td>
                            <td>
                              {isPaid
                                ? <Pill tone="good" icon={CheckCircle2}>Lunas</Pill>
                                : <Pill tone="bad" icon={Clock}>Belum Dibayar</Pill>}
                            </td>
                            <td style={{ fontSize: '12px', color: C.muted }}>
                              {isPaid
                                ? (['Januari 2026', 'Februari 2026', 'Maret 2026'].includes(item.bulan) ? `Dibayar ${item.tgl}` : 'Telah dibayar')
                                : `Jatuh tempo ${item.tgl}`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    {!isLunas && (
                      <tfoot>
                        <tr>
                          <td style={{ padding: '12px 10px', fontWeight: 800, color: C.ink }}>Total Tunggakan</td>
                          <td style={{ padding: '12px 10px', fontWeight: 800, color: C.bad }}>{rupiah(totalUnpaidNominal)}</td>
                          <td colSpan={2} style={{ padding: '12px 10px', fontSize: '12px', color: C.muted }}>
                            {unpaidMonthsList.length} bulan × {rupiah(IURAN_PER_BULAN)}
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>

              {/* Kanan: info pembayaran */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="dash-card dash-panel">
                  <SectionHeader icon={MapPin} title="Tempat Pembayaran" subtitle="Bayar langsung ke pengurus RT." />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ background: '#f8fafc', border: `1px solid ${C.line}`, borderRadius: '12px', padding: '12px 14px' }}>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: C.ink }}>Rumah Bendahara RT (Ibu Hj. Endang)</div>
                      <div style={{ fontSize: '12px', color: C.inkSoft, marginTop: '2px' }}>Jl. Cempaka Blok C1 No. 04 (dekat Taman RT)</div>
                      <div style={{ fontSize: '11.5px', color: C.muted, marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} /> Setiap hari, 08.00 – 20.00 WIB
                      </div>
                    </div>
                    <div style={{ background: '#f8fafc', border: `1px solid ${C.line}`, borderRadius: '12px', padding: '12px 14px' }}>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: C.ink }}>Pos Sekretariat RT 007</div>
                      <div style={{ fontSize: '12px', color: C.inkSoft, marginTop: '2px' }}>Gerbang utama RT 007 Teluk Pucung</div>
                      <div style={{ fontSize: '11.5px', color: C.muted, marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} /> Sabtu & Minggu pagi saat piket
                      </div>
                    </div>
                    <a
                      href={BENDAHARA_WA_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="dash-btn dash-btn-good"
                      style={{ justifyContent: 'center', textDecoration: 'none' }}
                    >
                      <MessageSquare size={14} /> WhatsApp Bendahara
                    </a>
                  </div>
                </div>

                <div className="dash-card dash-panel">
                  <SectionHeader icon={Wallet} title="Rincian Iuran" subtitle="Per KK setiap bulan." />
                  <div className="dash-list">
                    <div className="dash-list-item">
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: C.ink }}>Sampah & Kebersihan</div>
                        <div style={{ fontSize: '11.5px', color: C.muted }}>Pengangkutan 3x seminggu</div>
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: C.ink, whiteSpace: 'nowrap' }}>{rupiah(35000)}</span>
                    </div>
                    <div className="dash-list-item">
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: C.ink }}>Keamanan & Pos Satpam</div>
                        <div style={{ fontSize: '11.5px', color: C.muted }}>Honor satpam & operasional</div>
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: C.ink, whiteSpace: 'nowrap' }}>{rupiah(25000)}</span>
                    </div>
                    <div className="dash-list-item">
                      <div style={{ fontSize: '13px', fontWeight: 800, color: C.ink }}>Total per bulan</div>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: C.primary, whiteSpace: 'nowrap' }}>{rupiah(IURAN_PER_BULAN)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* ================= MODAL 1: FORM AJUKAN SURAT ================= */}
      {showAddSuratModal && (
        <div className="modal-backdrop">
          <div className="modal-content-box" style={{ maxWidth: '580px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                  Ajukan Permohonan Surat Pengantar RT
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  Pemohon: <strong>{citizen.nama}</strong> (NIK: <span style={{ fontFamily: 'monospace' }}>{citizen.nikMasked || maskNik(citizen.nik)}</span>)
                </span>
              </div>
              <button 
                onClick={() => setShowAddSuratModal(false)}
                style={{ padding: '6px', borderRadius: '8px', background: '#f1f5f9', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleKirimSurat}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                  Jenis Surat yang Dibutuhkan *
                </label>
                <select 
                  value={suratForm.jenisSurat}
                  onChange={(e) => setSuratForm({ ...suratForm, jenisSurat: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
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
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748b', marginBottom: '4px' }}>
                    Alamat Pemohon (Tercatat di RT 007)
                  </label>
                  <input 
                    type="text" 
                    readOnly
                    value={citizen.alamat}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '12.5px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748b', marginBottom: '4px' }}>
                    Tingkat Urgensi
                  </label>
                  <select 
                    value={suratForm.urgensi}
                    onChange={(e) => setSuratForm({ ...suratForm, urgensi: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                  >
                    <option value="Biasa">Biasa (1-2 Hari)</option>
                    <option value="Penting / Cepat">Penting / Cepat (Hari ini)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                  Keperluan / Maksud Pengajuan Surat *
                </label>
                <textarea 
                  rows={3}
                  required
                  placeholder="Contoh: Persyaratan melamar pekerjaan di BUMN / pengurusan visa / perpanjangan KTP..."
                  value={suratForm.tujuan}
                  onChange={(e) => setSuratForm({ ...suratForm, tujuan: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
                />
              </div>

              <div style={{ background: '#f0f9ff', padding: '12px', borderRadius: '8px', marginBottom: '18px', border: '1px solid #bae6fd', fontSize: '12px', color: '#0369a1' }}>
                ℹ️ Setelah dikirim, surat akan masuk ke antrean verifikasi Sekretariat RT 007. Anda dapat mencetak surat resmi berstempel setelah disetujui.
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  type="button"
                  onClick={() => setShowAddSuratModal(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', color: '#64748b', cursor: 'pointer' }}
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', background: '#3B7594', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
                >
                  Kirim Permohonan Surat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer Portal Warga */}
      <Footer />
    </div>
  );
}
