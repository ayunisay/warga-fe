import React from 'react';
import { X, Home, FileText, Wallet, LogOut, UserCheck } from 'lucide-react';

export default function WargaSidebarDrawer({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  pendingSuratCount = 0,
  isLunas = false,
  citizenName = '',
  citizenAlamat = '',
  onLogout
}) {
  const selectTab = (tab) => {
    onSelectTab(tab);
    onClose();
  };

  const badgeStyle = {
    fontSize: '10px',
    padding: '2px 7px',
    borderRadius: '10px',
    fontWeight: 800,
    whiteSpace: 'nowrap'
  };

  return (
    <>
      {/* Overlay Backdrop */}
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className={`sidebar-drawer ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-logo-s">S</div>
            <div className="brand-text">
              <h2>SI-WARGA 07</h2>
              <span>Portal Layanan Warga RT 007</span>
            </div>
          </div>
          <button
            className="close-drawer-btn"
            onClick={onClose}
            title="Tutup Menu"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {/* 1. Dashboard Informasi */}
          <div
            className={`nav-section-title ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => selectTab('dashboard')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Home size={18} />
              <span>Dashboard Informasi</span>
            </div>
          </div>

          {/* 2. Pengajuan Surat */}
          <div
            className={`nav-section-title ${activeTab === 'surat' ? 'active' : ''}`}
            onClick={() => selectTab('surat')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FileText size={18} />
              <span>Pengajuan Surat</span>
            </div>
            {pendingSuratCount > 0 && (
              <span style={{ ...badgeStyle, background: '#ea580c', color: '#fff' }}>
                {pendingSuratCount}
              </span>
            )}
          </div>

          {/* 3. Info Iuran & Tunggakan */}
          <div
            className={`nav-section-title ${activeTab === 'iuran' ? 'active' : ''}`}
            onClick={() => selectTab('iuran')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Wallet size={18} />
              <span>Iuran & Tunggakan</span>
            </div>
            <span style={{
              ...badgeStyle,
              background: isLunas ? '#dcfce7' : '#fee2e2',
              color: isLunas ? '#15803d' : '#b91c1c'
            }}>
              {isLunas ? 'Lunas' : 'Belum Lunas'}
            </span>
          </div>
        </nav>

        {/* Tombol Keluar */}
        {onLogout && (
          <div style={{ padding: '0 16px 12px' }}>
            <button
              onClick={() => { onClose(); onLogout(); }}
              title="Keluar dari Akun Warga"
              style={{
                width: '100%',
                background: '#fee2e2',
                color: '#dc2626',
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                border: '1px solid #fecaca',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.2s'
              }}
            >
              <LogOut size={14} /> Keluar
            </button>
          </div>
        )}

        {/* User Footer Profile */}
        <div className="sidebar-user-footer">
          <div className="user-avatar-circle" style={{ width: '38px', height: '38px', background: '#2c5c75' }}>
            <UserCheck size={18} />
          </div>
          <div className="info">
            <h4 style={{ fontSize: '13.5px', margin: 0 }}>{citizenName}</h4>
            <p style={{ fontSize: '11px', margin: 0 }}>{citizenAlamat || 'Warga RT 007'}</p>
          </div>
        </div>
      </aside>
    </>
  );
}
