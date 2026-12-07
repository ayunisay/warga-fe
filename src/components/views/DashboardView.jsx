import React from 'react';
import {
  Users, Home, Wallet, FileText, CheckCircle2, Clock, Printer,
  ShieldAlert, ArrowDownRight, ArrowUpRight, Megaphone,
  Calendar, UserPlus, Receipt, PieChart
} from 'lucide-react';
import { DEMOGRAFI_DATA } from '../../data/mockData';

import { C, rupiah, pct, StatTile, SectionHeader, Pill, BarRow, HeroButton, EmptyState } from '../ui/DashUI';

const todayLabel = new Date().toLocaleDateString('id-ID', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
});


// ---------- Dashboard ----------
export default function DashboardView({
  citizens = [],
  suratList = [],
  transactions = [],
  onNavigate,
  onOpenSuratModal,
  onApproveSurat,
  currentUserRole = 'Ketua RT',
  currentUserName
}) {
  const isBendahara = currentUserRole === 'Bendahara';

  const pendingSurat = suratList.filter(s => s.status === 'Menunggu Verifikasi');
  const processedSurat = suratList.length - pendingSurat.length;
  const totalKasMasuk = transactions.filter(t => t.kategori === 'Pemasukan').reduce((acc, t) => acc + t.nominal, 0);
  const totalKasKeluar = transactions.filter(t => t.kategori === 'Pengeluaran').reduce((acc, t) => acc + t.nominal, 0);
  const saldoKas = 14520000 + totalKasMasuk - totalKasKeluar;
  const menunggak = citizens.filter(c => c.statusIuran === 'Menunggak');

  const D = DEMOGRAFI_DATA;
  const wargaTetap = D.totalWarga - D.wargaSementara;
  const blokList = [
    { label: 'Blok A · Jl. Melati', value: D.blokA },
    { label: 'Blok B · Jl. Mawar', value: D.blokB },
    { label: 'Blok C · Jl. Cempaka', value: D.blokC },
    { label: 'Blok D · Jl. Anggrek', value: D.blokD }
  ];

  return (
    <div className="dash">
      {/* ===== HERO ===== */}
      <section className="dash-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 700 }}>
              {currentUserRole.toUpperCase()} · RT 007 / RW 030
            </span>
            <span style={{ fontSize: '12px', color: '#e2e8f0', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Calendar size={13} /> {todayLabel}
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 6px' }}>
            Halo, {currentUserName || currentUserRole} 👋
          </h1>
          <p style={{ fontSize: '13.5px', color: '#cbd5e1', maxWidth: '560px', lineHeight: 1.5, margin: 0 }}>
            {isBendahara
              ? `Ada ${menunggak.length} KK yang masih menunggak iuran. Pantau kas dan konfirmasi pembayaran warga dari sini.`
              : pendingSurat.length > 0
                ? `Ada ${pendingSurat.length} permohonan surat yang menunggu verifikasi Anda hari ini.`
                : 'Semua permohonan surat sudah diproses. Kerja bagus!'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {isBendahara ? (
            <>
              <HeroButton primary icon={Receipt} onClick={() => onNavigate('keuangan', 'iuran')}>Catatan Iuran</HeroButton>
              <HeroButton icon={PieChart} onClick={() => onNavigate('keuangan', 'rekap')}>Rekap Kas</HeroButton>
            </>
          ) : (
            <>
              <HeroButton primary icon={FileText} onClick={() => onNavigate('surat', 'masuk')}>
                Verifikasi Surat{pendingSurat.length > 0 ? ` (${pendingSurat.length})` : ''}
              </HeroButton>
              <HeroButton icon={UserPlus} onClick={() => onNavigate('warga', 'master')}>Data Warga</HeroButton>
            </>
          )}
        </div>
      </section>

      {/* ===== KPI ===== */}
      <section className="dash-kpi-grid">
        <StatTile
          icon={Users} iconBg={C.primarySoft} iconColor={C.primary}
          label="Total Warga" value={D.totalWarga} unit="Jiwa"
          onClick={() => onNavigate('warga', 'master')}
        >
          <span>{D.pria} Pria · {D.wanita} Wanita</span>
          <Pill tone="good" icon={ArrowUpRight}>+3 bulan ini</Pill>
        </StatTile>

        <StatTile
          icon={Home} iconBg={C.primarySoft} iconColor={C.primary}
          label="Kepala Keluarga" value={D.totalKK} unit="KK"
          onClick={() => onNavigate('warga', 'master')}
        >
          <span>138 KK tetap · 4 domisili kontrak</span>
        </StatTile>

        <StatTile
          icon={Wallet} iconBg={C.goodSoft} iconColor={C.good}
          label="Saldo Kas RT" value={rupiah(saldoKas)}
          onClick={() => onNavigate('keuangan', 'rekap')}
        >
          <Pill tone="good" icon={CheckCircle2}>94% iuran lunas</Pill>
          <span>Rp 60.000 / KK / bln</span>
        </StatTile>

        {isBendahara ? (
          <StatTile
            icon={Receipt} iconBg={menunggak.length ? C.badSoft : C.goodSoft} iconColor={menunggak.length ? C.bad : C.good}
            label="Status Iuran Warga" value="138 / 142" unit="KK Lunas"
            onClick={() => onNavigate('keuangan', 'iuran')}
          >
            <Pill tone="bad" icon={ShieldAlert}>4 KK menunggak</Pill>
            <span>97,2% target</span>
          </StatTile>
        ) : (
          <StatTile
            icon={FileText} iconBg={pendingSurat.length ? C.warnSoft : C.goodSoft} iconColor={pendingSurat.length ? C.warn : C.good}
            label="Permohonan Surat" value={suratList.length} unit="Berkas"
            onClick={() => onNavigate('surat', 'masuk')}
          >
            {pendingSurat.length > 0
              ? <Pill tone="warn" icon={Clock}>{pendingSurat.length} perlu verifikasi</Pill>
              : <Pill tone="good" icon={CheckCircle2}>Semua diproses</Pill>}
            <span>{processedSurat} sudah diproses</span>
          </StatTile>
        )}
      </section>

      {/* ===== PERLU TINDAKAN + AGENDA ===== */}
      <section className="dash-grid-2-1">
        <div className="dash-card dash-panel">
          {isBendahara ? (
            <>
              <SectionHeader
                icon={ShieldAlert}
                title="Perlu Tindakan · Tunggakan Iuran"
                subtitle="KK yang belum menyelesaikan iuran kebersihan & keamanan bulan berjalan"
                actionLabel="Buka Catatan Iuran"
                onAction={() => onNavigate('keuangan', 'iuran')}
              />
              {menunggak.length === 0 ? (
                <EmptyState text="Tidak ada tunggakan iuran. Semua KK sudah lunas 🎉" />
              ) : (
                <div className="dash-list">
                  {menunggak.slice(0, 4).map((w) => (
                    <div key={w.id} className="dash-list-item">
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '3px' }}>
                          <span style={{ fontSize: '14px', fontWeight: 800, color: C.ink }}>{w.nama}</span>
                          <Pill tone="bad" icon={Clock}>Menunggak</Pill>
                        </div>
                        <div style={{ fontSize: '12px', color: C.muted }}>
                          {w.alamat} · Periode Maret 2026 · Rp 60.000
                        </div>
                      </div>
                      <button type="button" className="dash-btn dash-btn-primary" onClick={() => onNavigate('keuangan', 'iuran')}>
                        Konfirmasi
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <SectionHeader
                icon={ShieldAlert}
                title="Perlu Tindakan · Permohonan Surat"
                subtitle={`${pendingSurat.length} surat pengantar menunggu tanda tangan & persetujuan`}
                actionLabel={`Lihat Semua (${suratList.length})`}
                onAction={() => onNavigate('surat', 'masuk')}
              />
              {suratList.length === 0 ? (
                <EmptyState text="Belum ada permohonan surat masuk." />
              ) : (
                <div className="dash-list">
                  {[...pendingSurat, ...suratList.filter(s => s.status !== 'Menunggu Verifikasi')].slice(0, 4).map((srt) => {
                    const isPending = srt.status === 'Menunggu Verifikasi';
                    return (
                      <div key={srt.id} className="dash-list-item">
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '3px' }}>
                            <span style={{ fontSize: '14px', fontWeight: 800, color: C.ink }}>{srt.jenisSurat}</span>
                            <Pill tone={isPending ? 'warn' : 'good'} icon={isPending ? Clock : CheckCircle2}>{srt.status}</Pill>
                          </div>
                          <div style={{ fontSize: '12px', color: C.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {srt.pemohon} · {srt.alamat} · {srt.tanggalPengajuan}
                          </div>
                          {srt.tujuan && (
                            <div style={{ fontSize: '12px', color: C.inkSoft, marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              Keperluan: {srt.tujuan}
                            </div>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                          <button type="button" className="dash-btn" onClick={() => onOpenSuratModal(srt)} title="Pratinjau surat">
                            <Printer size={14} /> Pratinjau
                          </button>
                          {isPending && (
                            <button type="button" className="dash-btn dash-btn-good" onClick={() => onApproveSurat(srt.id)} title="Setujui dan beri stempel RT">
                              <CheckCircle2 size={14} /> Setujui
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Agenda / Pengumuman */}
        <div className="dash-card dash-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <SectionHeader
            icon={Megaphone}
            title={isBendahara ? 'Catatan Bendahara' : 'Agenda Terdekat'}
            actionLabel="Papan Info"
            onAction={() => onNavigate('informasi')}
          />
          <div style={{ background: C.warnSoft, borderRadius: '12px', padding: '14px 16px', flex: 1 }}>
            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#78350f', marginBottom: '6px' }}>
              {isBendahara ? 'Target Rekap Kas RT' : 'Kerja Bakti & Posyandu'}
            </div>
            <p style={{ fontSize: '12.5px', color: '#78350f', lineHeight: 1.55, margin: 0 }}>
              {isBendahara
                ? 'Rekapitulasi penerimaan iuran bulanan ditutup tiap akhir bulan untuk pelaporan ke pengurus RW 030 Teluk Pucung.'
                : 'Pembersihan saluran drainase menghadapi musim hujan, Minggu pagi 29 Maret 2026 di Lapangan RT 007.'}
            </p>
            <div style={{ fontSize: '11.5px', color: C.warn, fontWeight: 700, marginTop: '10px' }}>
              {isBendahara ? 'Wewenang: Bendahara RT 007' : 'Koordinator: Sie Keamanan & Lingkungan Hidup'}
            </div>
          </div>
        </div>
      </section>

      {/* ===== KEUANGAN ===== */}
      <section className="dash-card dash-panel">
        <SectionHeader
          icon={Wallet}
          title="Rekapitulasi Kas · Maret 2026"
          subtitle="Transparansi kas RT 007 untuk operasional satpam, sampah & fasilitas umum"
          actionLabel="Buka Rekap Keuangan"
          onAction={() => onNavigate('keuangan', 'rekap')}
        />

        <div className="dash-metric-grid">
          <Metric icon={ArrowDownRight} tone="good" label="Pemasukan bulan ini" value={rupiah(totalKasMasuk)} note="Iuran warga & infaq sukarela" />
          <Metric icon={ArrowUpRight} tone="bad" label="Pengeluaran operasional" value={rupiah(totalKasKeluar)} note="Gaji satpam, sampah & lampu jalan" />
          <Metric icon={Wallet} tone="neutral" label="Saldo kas tersedia" value={rupiah(saldoKas)} note="Rekening Kas RT 007" />
        </div>

        <div style={{ fontSize: '12px', fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.4px', margin: '20px 0 8px' }}>
          Mutasi kas terakhir
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="dash-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Keterangan</th>
                <th>Kategori</th>
                <th style={{ textAlign: 'right' }}>Nominal</th>
                <th>Petugas</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 5).map((trx) => {
                const masuk = trx.kategori === 'Pemasukan';
                return (
                  <tr key={trx.id}>
                    <td style={{ whiteSpace: 'nowrap', color: C.muted }}>{trx.tanggal}</td>
                    <td>
                      <div style={{ fontWeight: 700, color: C.ink }}>{trx.sumber}</div>
                      <div style={{ fontSize: '11.5px', color: C.muted }}>{trx.keterangan}</div>
                    </td>
                    <td>
                      <Pill tone={masuk ? 'good' : 'bad'} icon={masuk ? ArrowDownRight : ArrowUpRight}>{trx.kategori}</Pill>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 800, color: C.ink }}>
                      {masuk ? '+' : '−'} {rupiah(trx.nominal)}
                    </td>
                    <td style={{ color: C.muted, fontSize: '12px' }}>{trx.petugas}</td>
                  </tr>
                );
              })}
              {transactions.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: C.muted, padding: '18px' }}>Belum ada mutasi kas.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ===== DEMOGRAFI ===== */}
      <section className="dash-card dash-panel">
        <SectionHeader
          icon={Users}
          title="Demografi & Sebaran Penduduk"
          subtitle="Komposisi kelompok umur, sebaran per blok, dan status domisili warga"
          actionLabel="Detail Kependudukan"
          onAction={() => onNavigate('warga', 'master')}
        />

        <div className="dash-demo-grid">
          <div>
            <div className="dash-subtitle">Kelompok umur</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <BarRow label="Anak (<17 thn)" value={D.balita} total={D.totalWarga} />
              <BarRow label="Usia produktif (18–59)" value={D.usiaProduktif} total={D.totalWarga} />
              <BarRow label="Lansia (≥60 thn)" value={D.lansia} total={D.totalWarga} />
            </div>
          </div>

          <div>
            <div className="dash-subtitle">Sebaran per blok</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {blokList.map(b => <BarRow key={b.label} label={b.label} value={b.value} total={D.totalWarga} />)}
            </div>
          </div>

          <div>
            <div className="dash-subtitle">Status domisili</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <MiniStat label="Warga tetap" value={wargaTetap} note={`${pct(wargaTetap, D.totalWarga)}% dari total`} />
              <MiniStat label="Kontrak / sementara" value={D.wargaSementara} note={`${pct(D.wargaSementara, D.totalWarga)}% dari total`} />
            </div>
            <div style={{ fontSize: '12px', color: C.inkSoft, background: C.primarySoft, padding: '10px 12px', borderRadius: '10px', marginTop: '12px', lineHeight: 1.5 }}>
              💡 Data kependudukan terintegrasi dengan Kelurahan Teluk Pucung.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Metric({ icon: Icon, tone, label, value, note }) {
  const color = { good: C.good, bad: C.bad, neutral: C.primary }[tone];
  const bg = { good: C.goodSoft, bad: C.badSoft, neutral: C.primarySoft }[tone];
  return (
    <div style={{ border: `1px solid ${C.line}`, borderRadius: '12px', padding: '14px 16px', background: '#ffffff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 700, color: C.muted }}>
        <span style={{ width: '24px', height: '24px', borderRadius: '7px', background: bg, color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={14} />
        </span>
        {label}
      </div>
      <div style={{ fontSize: '21px', fontWeight: 800, color: C.ink, margin: '8px 0 2px' }}>{value}</div>
      <div style={{ fontSize: '11.5px', color: C.muted }}>{note}</div>
    </div>
  );
}

function MiniStat({ label, value, note }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, borderRadius: '12px', padding: '12px 14px' }}>
      <div style={{ fontSize: '11.5px', color: C.muted, fontWeight: 700 }}>{label}</div>
      <div style={{ fontSize: '22px', fontWeight: 800, color: C.ink, margin: '2px 0' }}>
        {value} <span style={{ fontSize: '12px', color: C.muted, fontWeight: 700 }}>Jiwa</span>
      </div>
      <div style={{ fontSize: '11px', color: C.muted }}>{note}</div>
    </div>
  );
}
