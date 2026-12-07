import React from 'react';
import { Menu } from 'lucide-react';

// Header Pengurus RT — layout disamakan dengan header Portal Warga
export default function Header({ title, onToggleSidebar, currentUserRole = 'Ketua RT', currentUserName }) {
  const displayName = currentUserName || currentUserRole;

  return (
    <header style={{
      background: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
      width: '100%'
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '12px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        boxSizing: 'border-box'
      }}>
        {/* Hamburger + Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            className="header-hamburger-btn"
            onClick={onToggleSidebar}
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
              {title || 'Panel Pengurus RT 007 / RW 030 Teluk Pucung'}
            </span>
          </div>
        </div>

        {/* User info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1e293b' }}>
              {displayName}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>
              {currentUserRole} RT 007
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
            {displayName.charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
}
