import React, { useState } from 'react';
import {
  ShieldCheck, Lock, Mail, Users, ArrowRight, Home, FileText, Wallet,
  Eye, EyeOff, AlertCircle, CreditCard, Loader2
} from 'lucide-react';
import { INITIAL_CITIZENS } from '../../data/mockData';
import api from '../../services/api';

// Akun demo (sesuai DatabaseSeeder di warga-be, kata sandi: "password")
const DEMO_PASSWORD = 'password';
const DEMO_PENGURUS = [
  { role: 'Ketua RT', name: 'H. Bambang Sugiarto, S.T.', email: 'ketua.rt007@gmail.com' },
  { role: 'Sekretaris', name: 'Ahmad Fauzi', email: 'sekretaris.rt007@gmail.com' },
  { role: 'Bendahara', name: 'Hj. Endang Suryaningsih', email: 'bendahara.rt007@gmail.com' }
];
const DEMO_WARGA = INITIAL_CITIZENS.slice(0, 4);

const FEATURES = [
  { icon: FileText, title: 'Surat Digital', desc: 'Ajukan & verifikasi surat pengantar secara online' },
  { icon: Wallet, title: 'Iuran & Kas RT', desc: 'Bayar iuran dan pantau kas secara transparan' },
  { icon: Users, title: 'Data Kependudukan', desc: 'Data warga tersimpan aman sesuai UU PDP' }
];

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: 700,
  color: '#334155',
  marginBottom: '8px'
};

const inputStyle = {
  width: '100%',
  padding: '12px 12px 12px 40px',
  borderRadius: '10px',
  border: '1px solid #cbd5e1',
  fontSize: '13.5px',
  color: '#0f172a',
  background: '#ffffff',
  outline: 'none',
  boxSizing: 'border-box'
};

const iconInInput = { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' };

const toWargaUser = (citizen) => ({
  ...citizen,
  role: 'Warga',
  jabatan: `Warga (${citizen.blok} No. ${citizen.noRumah})`
});

export default function LoginPage({ onLogin }) {
  const [loginType, setLoginType] = useState('pengurus'); // 'pengurus' | 'warga'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const isPengurus = loginType === 'pengurus';

  const switchType = (type) => {
    if (type === loginType) return;
    setLoginType(type);
    setIdentifier('');
    setPassword('');
    setError('');
  };

  const fillDemo = (value) => {
    setIdentifier(value);
    setPassword(DEMO_PASSWORD);
    setError('');
  };

  // Dipakai hanya saat server backend tidak bisa dihubungi (mode demo offline)
  const offlineLogin = (id, pwd) => {
    if (pwd !== DEMO_PASSWORD) return null;
    if (isPengurus) {
      const idx = DEMO_PENGURUS.findIndex(p => p.email.toLowerCase() === id.toLowerCase());
      if (idx === -1) return null;
      const p = DEMO_PENGURUS[idx];
      return { id: idx + 1, nama: p.name, role: p.role, email: p.email, jabatan: `${p.role} RT 007` };
    }
    const citizen = INITIAL_CITIZENS.find(c => c.nik === id);
    return citizen ? toWargaUser(citizen) : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const id = identifier.trim();
    if (!id || !password) {
      setError(isPengurus ? 'Email dan kata sandi wajib diisi.' : 'NIK dan kata sandi wajib diisi.');
      return;
    }
    if (!isPengurus && !/^\d{16}$/.test(id)) {
      setError('NIK harus terdiri dari 16 digit angka.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const res = await api.auth.login(isPengurus ? { login: id, password } : { nik: id, password });
      if (res?.token) {
        localStorage.setItem('auth_token', res.token);
      }
      const user = res.user;
      onLogin(user?.citizen ? { ...user.citizen, ...user } : user);
    } catch (err) {
      if (err.status) {
        // Server merespons (mis. 401 sandi salah / 404 user tidak ditemukan)
        setError(err.message || 'Login gagal. Periksa kembali data Anda.');
      } else {
        // Server tidak bisa dihubungi → coba akun demo offline
        console.warn('API login tidak dapat dihubungi, mencoba mode demo offline:', err);
        const fallbackUser = offlineLogin(id, password);
        if (fallbackUser) {
          onLogin(fallbackUser);
        } else {
          setError('Server tidak dapat dihubungi. Coba lagi beberapa saat lagi.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const tabButtonStyle = (active) => ({
    flex: 1,
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 700,
    transition: 'all 0.2s',
    background: active ? '#ffffff' : 'transparent',
    color: active ? '#3B7594' : '#64748b',
    boxShadow: active ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    cursor: 'pointer'
  });

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e3a5f 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative Background Glows */}
      <div style={{
        position: 'absolute',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59, 117, 148, 0.25) 0%, rgba(0,0,0,0) 70%)',
        top: '-100px',
        left: '-100px',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(245, 196, 67, 0.15) 0%, rgba(0,0,0,0) 70%)',
        bottom: '-50px',
        right: '-50px',
        pointerEvents: 'none'
      }} />

      <div style={{
        width: '100%',
        maxWidth: '960px',
        background: '#ffffff',
        borderRadius: '24px',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.4)',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
        position: 'relative',
        zIndex: 2
      }}>
        {/* Left Side: Brand & Fitur */}
        <div style={{
          background: 'linear-gradient(180deg, #2c5c75 0%, #1a3848 100%)',
          color: '#ffffff',
          padding: '40px 32px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '28px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                background: '#f5c443',
                color: '#1a3848',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '24px',
                boxShadow: '0 6px 14px rgba(245, 196, 67, 0.35)'
              }}>
                S
              </div>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.5px', margin: 0, color: '#ffffff' }}>
                  SI-WARGA 07
                </h2>
                <span style={{ fontSize: '13px', color: '#cbd5e1' }}>
                  RT 007 / RW 030 Teluk Pucung
                </span>
              </div>
            </div>

            <p style={{ fontSize: '14px', color: '#e2e8f0', lineHeight: 1.6, marginBottom: '28px' }}>
              Sistem Informasi Pelayanan Warga, Administrasi Surat Digital, & Rekapitulasi Kas RT yang transparan.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    flexShrink: 0,
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    color: '#f5c443',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#ffffff' }}>{title}</div>
                    <div style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: 1.5 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: '11.5px', color: '#94a3b8', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
            Kecamatan Bekasi Utara • Kelurahan Teluk Pucung
          </div>
        </div>

        {/* Right Side: Form Login */}
        <div style={{ padding: '40px 36px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
              Selamat Datang
            </h3>
            <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0 }}>
              {isPengurus
                ? 'Masuk sebagai pengurus RT menggunakan email terdaftar'
                : 'Masuk sebagai warga menggunakan NIK Anda'}
            </p>
          </div>

          {/* Toggle Tipe Login */}
          <div style={{
            display: 'flex',
            background: '#f1f5f9',
            borderRadius: '12px',
            padding: '4px',
            marginBottom: '24px'
          }}>
            <button type="button" onClick={() => switchType('pengurus')} style={tabButtonStyle(isPengurus)}>
              <ShieldCheck size={16} /> Pengurus RT
            </button>
            <button type="button" onClick={() => switchType('warga')} style={tabButtonStyle(!isPengurus)}>
              <Home size={16} /> Warga RT 007
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {error && (
              <div role="alert" style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                padding: '10px 12px',
                marginBottom: '18px',
                borderRadius: '10px',
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: '13px',
                fontWeight: 600
              }}>
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{error}</span>
              </div>
            )}

            <div style={{ marginBottom: '18px' }}>
              <label htmlFor="login-identifier" style={labelStyle}>
                {isPengurus ? 'Email Pengurus' : 'Nomor Induk Kependudukan (NIK)'}
              </label>
              <div style={{ position: 'relative' }}>
                {isPengurus ? <Mail size={18} style={iconInInput} /> : <CreditCard size={18} style={iconInInput} />}
                <input
                  id="login-identifier"
                  type={isPengurus ? 'email' : 'text'}
                  inputMode={isPengurus ? 'email' : 'numeric'}
                  autoComplete={isPengurus ? 'email' : 'username'}
                  maxLength={isPengurus ? undefined : 16}
                  placeholder={isPengurus ? 'nama@email.com' : '16 digit NIK sesuai KTP'}
                  value={identifier}
                  onChange={(e) => setIdentifier(isPengurus ? e.target.value : e.target.value.replace(/\D/g, ''))}
                  disabled={isLoading}
                  style={{ ...inputStyle, fontFamily: isPengurus ? 'inherit' : 'monospace' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '22px' }}>
              <label htmlFor="login-password" style={labelStyle}>
                Kata Sandi
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={iconInInput} />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  style={{ ...inputStyle, paddingRight: '44px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  style={{
                    position: 'absolute',
                    right: '8px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#64748b',
                    background: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                background: isLoading ? '#64748b' : '#3B7594',
                color: '#ffffff',
                padding: '14px',
                borderRadius: '12px',
                fontSize: '14.5px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                boxShadow: '0 4px 14px rgba(59, 117, 148, 0.35)',
                transition: 'all 0.2s',
                cursor: isLoading ? 'wait' : 'pointer'
              }}
              onMouseEnter={(e) => { if (!isLoading) e.currentTarget.style.background = '#2c5c75'; }}
              onMouseLeave={(e) => { if (!isLoading) e.currentTarget.style.background = '#3B7594'; }}
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <span>Masuk Sekarang</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Akun Demo: klik untuk mengisi form */}
          <div style={{
            marginTop: '20px',
            padding: '12px 14px',
            borderRadius: '12px',
            background: '#f8fafc',
            border: '1px dashed #cbd5e1'
          }}>
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b', marginBottom: '8px' }}>
              Akun demo (kata sandi: <code>{DEMO_PASSWORD}</code>) — klik untuk mengisi:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {(isPengurus
                ? DEMO_PENGURUS.map(p => ({ key: p.email, label: p.role, value: p.email }))
                : DEMO_WARGA.map(c => ({ key: c.id, label: c.nama, value: c.nik }))
              ).map(item => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => fillDemo(item.value)}
                  disabled={isLoading}
                  style={{
                    fontSize: '11.5px',
                    fontWeight: 700,
                    padding: '5px 10px',
                    borderRadius: '999px',
                    border: '1px solid',
                    borderColor: identifier === item.value ? '#3B7594' : '#e2e8f0',
                    background: identifier === item.value ? '#e0f2fe' : '#ffffff',
                    color: identifier === item.value ? '#0369a1' : '#475569',
                    cursor: 'pointer'
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{
            marginTop: '18px',
            textAlign: 'center',
            fontSize: '12.5px',
            color: '#94a3b8'
          }}>
            Mengalami kesulitan login? Hubungi Sekretariat RT 007 di Pos RT Teluk Pucung
          </div>
        </div>
      </div>
    </div>
  );
}
