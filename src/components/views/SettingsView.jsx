import React, { useState } from 'react';
import { 
  Settings, Shield, User, Key, CheckCircle, Building, 
  Edit3, Trash2, UserPlus, ShieldAlert, Check, X, ShieldCheck, AlertCircle, Eye
} from 'lucide-react';
import { RT_INFO } from '../../data/mockData';
import { C, StatTile, SectionHeader, Pill, HeroButton } from '../ui/DashUI';

export default function SettingsView({ 
  users, 
  currentUserRole, 
  onChangeCurrentRole, 
  onUpdateUser, 
  onAddUser, 
  onDeleteUser 
}) {
  const [activeTab, setActiveTab] = useState('pengurus');
  const [editingUser, setEditingUser] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Cek apakah peran saat ini berhak mengedit user & role (Hanya Ketua RT & Sekretaris)
  const isAuthorized = currentUserRole === 'Ketua RT' || currentUserRole === 'Sekretaris';

  // Form state untuk Edit User
  const [editForm, setEditForm] = useState({
    nama: '',
    jabatan: '',
    role: '',
    email: '',
    telp: '',
    status: 'Aktif'
  });

  // Form state untuk Tambah User Baru
  const [newUserForm, setNewUserForm] = useState({
    nama: '',
    jabatan: '',
    role: 'Bendahara',
    email: '',
    telp: '',
    status: 'Aktif'
  });

  const handleOpenEdit = (user) => {
    if (!isAuthorized) {
      alert('Akses Ditolak: Hanya Ketua RT dan Sekretaris yang memiliki wewenang mengedit data dan role user.');
      return;
    }
    setEditingUser(user);
    setEditForm({
      nama: user.nama,
      jabatan: user.jabatan,
      role: user.role,
      email: user.email,
      telp: user.telp,
      status: user.status
    });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editForm.nama) {
      alert('Nama tidak boleh kosong');
      return;
    }
    onUpdateUser(editingUser.id, editForm);
    setEditingUser(null);
  };

  const handleSaveNewUser = (e) => {
    e.preventDefault();
    if (!newUserForm.nama || !newUserForm.email) {
      alert('Nama dan Email wajib diisi');
      return;
    }
    const initials = newUserForm.nama.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    onAddUser({
      ...newUserForm,
      id: Date.now(),
      avatarInitial: initials || 'US'
    });
    setShowAddModal(false);
    setNewUserForm({
      nama: '',
      jabatan: '',
      role: 'Bendahara',
      email: '',
      telp: '',
      status: 'Aktif'
    });
  };

  const availableRoles = [
    { value: 'Ketua RT', desc: 'Akses penuh seluruh modul (Kependudukan, Keuangan, Surat, Pengguna & Role)' },
    { value: 'Sekretaris', desc: 'Kelola Surat Pengantar, Data Warga, & Edit Role Pengguna' },
    { value: 'Bendahara', desc: 'Kelola Kas Masuk, Kas Keluar, & Status Iuran Warga' },
  ];

  const activeUsers = users.filter(u => u.status === 'Aktif').length;
  const editorCount = users.filter(u => u.role === 'Ketua RT' || u.role === 'Sekretaris').length;

  const SUB_TABS = [
    { key: 'pengurus', label: 'Pengguna & Role' },
    { key: 'matriks', label: 'Matriks Hak Akses' },
    { key: 'wilayah', label: 'Profil Wilayah' }
  ];
  const PANEL_HEADERS = {
    pengurus: { icon: User, title: 'Pengguna & Hak Akses', subtitle: `${users.length} akun pengurus terdaftar di SI-WARGA 07.` },
    matriks: { icon: Key, title: 'Matriks Hak Akses', subtitle: 'Kewenangan setiap peran pada modul sistem.' },
    wilayah: { icon: Building, title: 'Profil Wilayah RT / RW', subtitle: 'Identitas wilayah yang tampil di kop surat & portal.' }
  };
  const panelHeader = PANEL_HEADERS[activeTab];

  const ACCESS = {
    full: (label) => <Pill tone="good" icon={Check}>{label}</Pill>,
    view: (label) => <Pill tone="neutral" icon={Eye}>{label}</Pill>,
    none: (label) => <Pill tone="bad" icon={X}>{label}</Pill>
  };
  const MATRIX = [
    { role: 'Ketua RT', cells: [ACCESS.full('Akses Penuh'), ACCESS.full('Akses Penuh'), ACCESS.full('Akses & TTD'), ACCESS.full('Bisa Edit')] },
    { role: 'Sekretaris', cells: [ACCESS.full('Akses Penuh'), ACCESS.view('Lihat Laporan'), ACCESS.full('Buat & Cetak'), ACCESS.full('Bisa Edit')] },
    { role: 'Bendahara', cells: [ACCESS.view('Lihat Data'), ACCESS.full('Kelola Kas & Iuran'), ACCESS.none('Tidak Ada'), ACCESS.none('Tidak Bisa')] }
  ];

  const WILAYAH = [
    { label: 'Rukun Tetangga (RT)', value: `RT ${RT_INFO.rt}` },
    { label: 'Rukun Warga (RW)', value: `RW ${RT_INFO.rw}` },
    { label: 'Kelurahan', value: RT_INFO.kelurahan },
    { label: 'Kecamatan', value: RT_INFO.kecamatan },
    { label: 'Kota & Provinsi', value: `${RT_INFO.kota}, ${RT_INFO.provinsi}` },
    { label: 'Alamat Sekretariat Pos RT', value: RT_INFO.alamatSekretariat }
  ];

  return (
    <div className="dash">
      {/* ===== HERO ===== */}
      <section className="dash-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 700 }}>
              PENGATURAN · RT 007 / RW 030
            </span>
            <span style={{ fontSize: '12px', color: isAuthorized ? '#bbf7d0' : '#fef08a', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              {isAuthorized ? <ShieldCheck size={13} /> : <ShieldAlert size={13} />}
              {isAuthorized ? 'Anda dapat mengelola pengguna & role' : 'Mode lihat saja'}
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 6px' }}>
            Pengaturan Sistem
          </h1>
          <p style={{ fontSize: '13.5px', color: '#cbd5e1', maxWidth: '560px', lineHeight: 1.5, margin: 0 }}>
            Kelola akun pengurus, peran & hak akses, serta identitas wilayah RT 007.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          {isAuthorized && (
            <HeroButton primary icon={UserPlus} onClick={() => setShowAddModal(true)}>Tambah Pengguna</HeroButton>
          )}
        </div>
      </section>

      {/* ===== SIMULASI ROLE ===== */}
      <div className="dash-card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: isAuthorized ? C.goodSoft : C.warnSoft,
            color: isAuthorized ? C.good : C.warn,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {isAuthorized ? <ShieldCheck size={18} /> : <ShieldAlert size={18} />}
          </span>
          <div>
            <div style={{ fontSize: '12px', color: C.muted }}>Simulasi pengguna aktif (role-based access)</div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: C.ink }}>
              Login sebagai <span style={{ color: C.primary }}>{currentUserRole}</span>
            </div>
          </div>
        </div>
        <select
          className="dash-select"
          style={{ width: 'auto' }}
          value={currentUserRole}
          onChange={(e) => onChangeCurrentRole(e.target.value)}
          aria-label="Ganti akun simulasi"
        >
          <option value="Ketua RT">Ketua RT (bisa edit user & role)</option>
          <option value="Sekretaris">Sekretaris (bisa edit user & role)</option>
          <option value="Bendahara">Bendahara (tanpa akses edit)</option>
        </select>
      </div>

      {/* ===== KPI ===== */}
      <section className="dash-kpi-grid">
        <StatTile icon={User} label="Total Pengguna" value={users.length} unit="akun" onClick={() => setActiveTab('pengurus')}>
          <span>Pengurus RT 007</span>
        </StatTile>
        <StatTile icon={CheckCircle} iconBg={C.goodSoft} iconColor={C.good} label="Akun Aktif" value={activeUsers} unit="akun">
          {users.length - activeUsers > 0
            ? <Pill tone="warn" icon={AlertCircle}>{users.length - activeUsers} nonaktif</Pill>
            : <Pill tone="good" icon={CheckCircle}>Semua aktif</Pill>}
        </StatTile>
        <StatTile icon={Key} label="Pengelola Role" value={editorCount} unit="akun" onClick={() => setActiveTab('matriks')}>
          <span>Ketua RT & Sekretaris</span>
        </StatTile>
        <StatTile icon={Building} label="Wilayah" value={`RT ${RT_INFO.rt}`} unit={`/ RW ${RT_INFO.rw}`} onClick={() => setActiveTab('wilayah')}>
          <span>{RT_INFO.kelurahan}</span>
        </StatTile>
      </section>

      {/* ===== PANEL UTAMA ===== */}
      <section className="dash-card dash-panel">
        <SectionHeader
          icon={panelHeader.icon}
          title={panelHeader.title}
          subtitle={panelHeader.subtitle}
          actions={
            <div className="dash-seg" role="tablist" aria-label="Sub menu pengaturan">
              {SUB_TABS.map(t => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === t.key}
                  className={`dash-seg-btn${activeTab === t.key ? ' active' : ''}`}
                  onClick={() => setActiveTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          }
        />

        {activeTab === 'pengurus' && (
          <>
            <div className={`dash-privacy${isAuthorized ? '' : ' is-open'}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                {isAuthorized ? <ShieldCheck size={20} color={C.good} /> : <ShieldAlert size={20} color={C.warn} />}
                <div style={{ fontSize: '12.5px', color: isAuthorized ? '#166534' : '#92400e', fontWeight: 700 }}>
                  {isAuthorized
                    ? 'Anda berwenang mengubah data pengguna dan menetapkan role / hak akses.'
                    : 'Anda tidak memiliki hak edit. Hanya Ketua RT dan Sekretaris yang dapat mengubah pengguna & role.'}
                </div>
              </div>
            </div>

            <div style={{ overflowX: 'auto', marginTop: '16px' }}>
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Pengguna</th>
                    <th>Kontak</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{
                            width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                            background: C.primarySoft, color: C.primary, fontWeight: 800, fontSize: '13px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            {u.avatarInitial || u.nama.charAt(0)}
                          </span>
                          <div>
                            <div style={{ fontWeight: 700, color: C.ink }}>{u.nama}</div>
                            <div style={{ fontSize: '11.5px', color: C.muted }}>{u.jabatan}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '12.5px', color: C.inkSoft }}>{u.email || '-'}</div>
                        <div style={{ fontSize: '11.5px', color: C.muted, fontFamily: 'monospace' }}>{u.telp || '-'}</div>
                      </td>
                      <td><Pill tone="neutral" icon={Shield}>{u.role}</Pill></td>
                      <td>
                        {u.status === 'Aktif'
                          ? <Pill tone="good" icon={CheckCircle}>Aktif</Pill>
                          : <Pill tone="warn" icon={AlertCircle}>{u.status}</Pill>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="dash-btn"
                            onClick={() => handleOpenEdit(u)}
                            disabled={!isAuthorized}
                            style={!isAuthorized ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                            title={isAuthorized ? 'Edit profil & role pengguna' : 'Hanya Ketua RT & Sekretaris yang dapat mengedit'}
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          {isAuthorized && u.role !== 'Ketua RT' && (
                            <button
                              type="button"
                              className="dash-icon-btn is-danger"
                              onClick={() => onDeleteUser(u.id)}
                              title="Hapus pengguna"
                              aria-label={`Hapus ${u.nama}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'matriks' && (
          <div style={{ overflowX: 'auto' }}>
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Data Warga</th>
                  <th>Keuangan & Iuran</th>
                  <th>Pelayanan Surat</th>
                  <th>Edit User & Role</th>
                </tr>
              </thead>
              <tbody>
                {MATRIX.map(row => (
                  <tr key={row.role}>
                    <td style={{ fontWeight: 800, color: C.ink }}>{row.role}</td>
                    {row.cells.map((cell, i) => <td key={i}>{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'wilayah' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '12px' }}>
            {WILAYAH.map(w => (
              <div key={w.label} style={{ background: '#f8fafc', border: `1px solid ${C.line}`, padding: '12px 14px', borderRadius: '12px' }}>
                <div style={{ fontSize: '11.5px', color: C.muted, fontWeight: 600 }}>{w.label}</div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: C.ink, marginTop: '2px' }}>{w.value}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MODAL 1: EDIT USER & ROLE (Fitur Khusus Ketua RT & Sekretaris) */}
      {editingUser && (
        <div className="modal-backdrop">
          <div className="modal-content-box" style={{ maxWidth: '560px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                  Edit Pengguna & Ubah Role
                </h3>
                <p style={{ fontSize: '12px', color: '#16a34a', fontWeight: 600 }}>
                  Wewenang: Dilakukan oleh {currentUserRole}
                </p>
              </div>
              <button 
                onClick={() => setEditingUser(null)}
                style={{ padding: '6px', borderRadius: '8px', background: '#f1f5f9' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Nama Lengkap *
                </label>
                <input 
                  type="text" 
                  required
                  value={editForm.nama}
                  onChange={(e) => setEditForm({ ...editForm, nama: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              {/* UBAH ROLE PENGGUNA (PENTING) */}
              <div style={{ marginBottom: '16px', background: '#f0f9ff', padding: '14px', borderRadius: '10px', border: '1px solid #bae6fd' }}>
                <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 800, color: '#0369a1', marginBottom: '6px' }}>
                  🛡️ Tetapkan Role / Hak Akses User:
                </label>
                <select 
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #38bdf8',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    background: '#ffffff',
                    color: '#0f172a'
                  }}
                >
                  {availableRoles.map(r => (
                    <option key={r.value} value={r.value}>
                      {r.value}
                    </option>
                  ))}
                </select>
                <p style={{ fontSize: '11.5px', color: '#0284c7', marginTop: '6px' }}>
                  Role menentukan menu dan aksi apa saja yang diizinkan untuk akun ini.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Jabatan Organisasi
                  </label>
                  <input 
                    type="text" 
                    value={editForm.jabatan}
                    onChange={(e) => setEditForm({ ...editForm, jabatan: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Status Akun
                  </label>
                  <select 
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Email
                  </label>
                  <input 
                    type="email" 
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    No. WhatsApp / HP
                  </label>
                  <input 
                    type="text" 
                    value={editForm.telp}
                    onChange={(e) => setEditForm({ ...editForm, telp: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  type="button"
                  onClick={() => setEditingUser(null)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', color: '#64748b' }}
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', background: '#3B7594', color: '#fff', fontWeight: 700 }}
                >
                  Simpan Perubahan Role & User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: TAMBAH USER BARU */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-content-box" style={{ maxWidth: '560px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                Tambah Akun Pengguna Baru
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                style={{ padding: '6px', borderRadius: '8px', background: '#f1f5f9' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveNewUser}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Nama Lengkap *
                </label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: Dedi Kurniawan"
                  value={newUserForm.nama}
                  onChange={(e) => setNewUserForm({ ...newUserForm, nama: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '16px', background: '#f0f9ff', padding: '14px', borderRadius: '10px', border: '1px solid #bae6fd' }}>
                <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 800, color: '#0369a1', marginBottom: '6px' }}>
                  Pilih Role / Hak Akses:
                </label>
                <select 
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #38bdf8',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    background: '#ffffff'
                  }}
                >
                  {availableRoles.map(r => (
                    <option key={r.value} value={r.value}>{r.value}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Jabatan Organisasi
                  </label>
                  <input 
                    type="text" 
                    placeholder="Misal: Staf Tata Usaha RT"
                    value={newUserForm.jabatan}
                    onChange={(e) => setNewUserForm({ ...newUserForm, jabatan: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Status Akun
                  </label>
                  <select 
                    value={newUserForm.status}
                    onChange={(e) => setNewUserForm({ ...newUserForm, status: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Email *
                  </label>
                  <input 
                    type="email" 
                    required
                    placeholder="email@gmail.com"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    No. WhatsApp / HP
                  </label>
                  <input 
                    type="text" 
                    placeholder="0812-..."
                    value={newUserForm.telp}
                    onChange={(e) => setNewUserForm({ ...newUserForm, telp: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', color: '#64748b' }}
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', background: '#3B7594', color: '#fff', fontWeight: 700 }}
                >
                  Simpan Pengguna Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
