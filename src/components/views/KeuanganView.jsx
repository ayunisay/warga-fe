import React, { useState } from 'react';
import { 
  Wallet, ArrowDownRight, ArrowUpRight, Plus,
  Calendar, CheckCircle2, Clock, Filter, Check, Search,
  Download, RotateCcw
} from 'lucide-react';
import { exportKasLedgerToCsv, exportIuranToCsv } from '../../utils/exportUtils';
import { C, rupiah, StatTile, SectionHeader, Pill, HeroButton } from '../ui/DashUI';

export default function KeuanganView({ 
  transactions, 
  onAddTransaction, 
  activeSubMenu, 
  onSelectSubMenu,
  citizens,
  onToggleIuran,
  currentUserRole = 'Bendahara'
}) {
  const [showAddTrx, setShowAddTrx] = useState(false);
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [filterBulanKas, setFilterBulanKas] = useState('Semua');
  const [searchKas, setSearchKas] = useState('');
  const [trxForm, setTrxForm] = useState({
    kategori: 'Pemasukan',
    sumber: '',
    nominal: '',
    keterangan: '',
    petugas: 'Hj. Endang (Bendahara)'
  });

  const totalMasuk = transactions.filter(t => t.kategori === 'Pemasukan').reduce((a, b) => a + Number(b.nominal || 0), 0);
  const totalKeluar = transactions.filter(t => t.kategori === 'Pengeluaran').reduce((a, b) => a + Number(b.nominal || 0), 0);
  const saldo = 14520000 + totalMasuk - totalKeluar;

  // Extract unique months from transactions dynamically
  const availablePeriods = Array.from(new Set(
    transactions.map(t => {
      if (!t.tanggal) return null;
      const parts = t.tanggal.split(' ');
      if (parts.length >= 3) {
        return `${parts[1]} ${parts[2]}`;
      }
      return null;
    }).filter(Boolean)
  ));

  const filteredTrx = transactions.filter(t => {
    if (filterKategori !== 'Semua' && t.kategori !== filterKategori) return false;
    
    if (filterBulanKas !== 'Semua') {
      if (!t.tanggal?.toLowerCase().includes(filterBulanKas.toLowerCase())) return false;
    }

    if (searchKas.trim()) {
      const q = searchKas.toLowerCase();
      const match = 
        t.id?.toLowerCase().includes(q) ||
        t.sumber?.toLowerCase().includes(q) ||
        t.keterangan?.toLowerCase().includes(q) ||
        t.petugas?.toLowerCase().includes(q) ||
        t.tanggal?.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const filteredTotalMasuk = filteredTrx.filter(t => t.kategori === 'Pemasukan').reduce((a, b) => a + Number(b.nominal || 0), 0);
  const filteredTotalKeluar = filteredTrx.filter(t => t.kategori === 'Pengeluaran').reduce((a, b) => a + Number(b.nominal || 0), 0);

  const handleSubmitTrx = (e) => {
    e.preventDefault();
    if (!trxForm.sumber || !trxForm.nominal) {
      alert('Sumber dan nominal wajib diisi!');
      return;
    }
    onAddTransaction({
      id: `TRX-${Date.now()}`,
      tanggal: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      kategori: trxForm.kategori,
      sumber: trxForm.sumber,
      nominal: parseInt(trxForm.nominal, 10),
      keterangan: trxForm.keterangan || '-',
      petugas: trxForm.petugas
    });
    setShowAddTrx(false);
    setTrxForm({
      kategori: 'Pemasukan',
      sumber: '',
      nominal: '',
      keterangan: '',
      petugas: 'Hj. Endang (Bendahara)'
    });
  };

  const lunasCount = citizens.filter(c => c.statusIuran === 'Lunas').length;
  const isKasFilterActive = filterKategori !== 'Semua' || filterBulanKas !== 'Semua' || searchKas;
  const periodLabel = filterBulanKas !== 'Semua' ? filterBulanKas : 'Total';

  const SUB_TABS = [
    { key: 'rekap', label: 'Rekap Kas' },
    { key: 'iuran', label: 'Iuran Warga' },
    { key: 'laporan', label: 'Laporan & Audit' }
  ];

  const isIuranTab = activeSubMenu === 'iuran';

  const panelHeader = isIuranTab
    ? { icon: CheckCircle2, title: 'Status Iuran per KK', subtitle: 'Rp 60.000 / bulan · Sampah & Kebersihan Rp 35.000 + Keamanan Rp 25.000' }
    : { icon: Wallet, title: activeSubMenu === 'laporan' ? 'Laporan Keuangan & Audit' : 'Buku Kas Masuk & Keluar', subtitle: `${filteredTrx.length} catatan transaksi${filterBulanKas !== 'Semua' ? ` · ${filterBulanKas}` : ''}` };

  return (
    <div className="dash keuangan-page">
      {/* ===== HERO ===== */}
      <section className="dash-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 700 }}>
              KEUANGAN · RT 007 / RW 030
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 6px' }}>
            Keuangan & Kas RT
          </h1>
          <p style={{ fontSize: '13.5px', color: '#cbd5e1', maxWidth: '560px', lineHeight: 1.5, margin: 0 }}>
            Pembukuan kas masuk & keluar, iuran warga, dan status iuran yang dicatat manual oleh Bendahara.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <HeroButton primary icon={Plus} onClick={() => setShowAddTrx(true)}>Catat Transaksi</HeroButton>
          <HeroButton
            icon={Download}
            onClick={() => exportKasLedgerToCsv(transactions, {
              periode: 'Semua Periode',
              filename: `Buku_Kas_RT007_${new Date().toISOString().split('T')[0]}.csv`
            })}
            title="Unduh seluruh buku kas RT ke file CSV (Excel)"
          >
            Unduh Buku Kas
          </HeroButton>
        </div>
      </section>

      {/* ===== KPI ===== */}
      <section className="dash-kpi-grid">
        <StatTile icon={Wallet} label="Saldo Kas Saat Ini" value={rupiah(saldo)}>
          <span>Rekening Kas RT 007</span>
        </StatTile>
        <StatTile icon={ArrowDownRight} iconBg={C.goodSoft} iconColor={C.good} label={`Pemasukan (${periodLabel})`} value={rupiah(filterBulanKas !== 'Semua' ? filteredTotalMasuk : totalMasuk)}>
          <Pill tone="good" icon={ArrowDownRight}>Kas masuk</Pill>
        </StatTile>
        <StatTile icon={ArrowUpRight} iconBg={C.badSoft} iconColor={C.bad} label={`Pengeluaran (${periodLabel})`} value={rupiah(filterBulanKas !== 'Semua' ? filteredTotalKeluar : totalKeluar)}>
          <Pill tone="bad" icon={ArrowUpRight}>Kas keluar</Pill>
        </StatTile>
        <StatTile
          icon={CheckCircle2}
          iconBg={lunasCount === citizens.length ? C.goodSoft : C.warnSoft}
          iconColor={lunasCount === citizens.length ? C.good : C.warn}
          label="Iuran Lunas (Maret)"
          value={`${lunasCount} / ${citizens.length}`}
          unit="KK"
          onClick={() => onSelectSubMenu('keuangan', 'iuran')}
        >
          {citizens.length - lunasCount > 0
            ? <Pill tone="bad" icon={Clock}>{citizens.length - lunasCount} menunggak</Pill>
            : <Pill tone="good" icon={CheckCircle2}>Semua lunas</Pill>}
        </StatTile>
      </section>

      {/* ===== PANEL UTAMA ===== */}
      <section className="dash-card dash-panel">
        <SectionHeader
          icon={panelHeader.icon}
          title={panelHeader.title}
          subtitle={panelHeader.subtitle}
          actions={
            <div className="dash-seg" role="tablist" aria-label="Sub menu keuangan">
              {SUB_TABS.map(t => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={activeSubMenu === t.key}
                  className={`dash-seg-btn${activeSubMenu === t.key ? ' active' : ''}`}
                  onClick={() => onSelectSubMenu('keuangan', t.key)}
                >
                  {t.label}
                  {t.count > 0 && <span className="dash-seg-count is-alert">{t.count}</span>}
                </button>
              ))}
            </div>
          }
        />

        {isIuranTab ? (
          /* ---------- TAB IURAN ---------- */
          <>
            <div className="dash-toolbar">
              <span style={{ fontSize: '12.5px', color: C.muted }}>
                <strong style={{ color: C.ink }}>{lunasCount}</strong> lunas · <strong style={{ color: C.ink }}>{citizens.length - lunasCount}</strong> belum lunas
              </span>
              <button
                type="button"
                className="dash-btn"
                onClick={() => exportIuranToCsv(citizens, 'Maret 2026')}
                title="Unduh rekap pembayaran iuran warga ke file CSV (Excel)"
              >
                <Download size={14} /> Unduh Data Iuran (CSV)
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Kepala Keluarga</th>
                    <th>Alamat</th>
                    <th>Tagihan Maret</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {citizens.map(c => {
                    const lunas = c.statusIuran === 'Lunas';
                    return (
                      <tr key={c.id}>
                        <td>
                          <div style={{ fontWeight: 700, color: C.ink }}>{c.nama}</div>
                          <div style={{ fontSize: '11px', color: C.muted }}>{c.peranKeluarga}</div>
                        </td>
                        <td style={{ color: C.inkSoft }}>{c.alamat}</td>
                        <td style={{ fontWeight: 700, color: C.ink, whiteSpace: 'nowrap' }}>Rp 60.000</td>
                        <td>
                          {lunas
                            ? <Pill tone="good" icon={CheckCircle2}>Lunas</Pill>
                            : <Pill tone="bad" icon={Clock}>{c.statusIuran}</Pill>}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button
                            type="button"
                            className={`dash-btn${lunas ? '' : ' dash-btn-good'}`}
                            onClick={() => onToggleIuran(c.id)}
                          >
                            {lunas ? <><RotateCcw size={13} /> Batalkan Lunas</> : <><Check size={13} /> Tandai Lunas</>}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          /* ---------- TAB REKAP KAS & LAPORAN ---------- */
          <>
            <div className="dash-toolbar">
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', flex: '1 1 500px' }}>
                <div style={{ flex: '1 1 220px', position: 'relative' }}>
                  <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    className="dash-input"
                    value={searchKas}
                    onChange={(e) => setSearchKas(e.target.value)}
                    placeholder="Cari transaksi, sumber, petugas..."
                    style={{ paddingLeft: '36px' }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={16} color={C.primary} />
                  <select
                    className={`dash-select${filterBulanKas !== 'Semua' ? ' is-active' : ''}`}
                    value={filterBulanKas}
                    onChange={(e) => setFilterBulanKas(e.target.value)}
                  >
                    <option value="Semua">Semua Periode</option>
                    {availablePeriods.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                    {!availablePeriods.includes('Maret 2026') && <option value="Maret 2026">Maret 2026</option>}
                    {!availablePeriods.includes('Februari 2026') && <option value="Februari 2026">Februari 2026</option>}
                    {!availablePeriods.includes('Januari 2026') && <option value="Januari 2026">Januari 2026</option>}
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Filter size={16} color={C.primary} />
                  <select
                    className={`dash-select${filterKategori !== 'Semua' ? ' is-active' : ''}`}
                    value={filterKategori}
                    onChange={(e) => setFilterKategori(e.target.value)}
                  >
                    <option value="Semua">Semua Kategori</option>
                    <option value="Pemasukan">Pemasukan</option>
                    <option value="Pengeluaran">Pengeluaran</option>
                  </select>
                </div>

                {isKasFilterActive && (
                  <button
                    type="button"
                    className="dash-btn"
                    title="Reset semua filter kas"
                    onClick={() => {
                      setFilterKategori('Semua');
                      setFilterBulanKas('Semua');
                      setSearchKas('');
                    }}
                  >
                    <RotateCcw size={13} /> Reset
                  </button>
                )}
              </div>

              <button
                type="button"
                className="dash-btn"
                title="Unduh buku kas yang sedang ditampilkan ke file CSV (Excel)"
                onClick={() => exportKasLedgerToCsv(filteredTrx, {
                  periode: `${filterBulanKas !== 'Semua' ? filterBulanKas : 'Semua Periode'}${filterKategori !== 'Semua' ? ` (${filterKategori})` : ''}`,
                  filename: `Buku_Kas_RT007_${filterBulanKas !== 'Semua' ? filterBulanKas.replace(/\s+/g, '_') : 'Semua'}.csv`
                })}
              >
                <Download size={14} /> Unduh CSV ({filteredTrx.length})
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>No. Transaksi / Tgl</th>
                    <th>Kategori</th>
                    <th>Sumber / Penerima</th>
                    <th>Keterangan</th>
                    <th style={{ textAlign: 'right' }}>Nominal</th>
                    <th>Petugas</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTrx.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '36px 16px', textAlign: 'center', color: C.muted }}>
                        Tidak ada transaksi kas yang sesuai dengan filter pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredTrx.map((trx) => {
                      const masuk = trx.kategori === 'Pemasukan';
                      return (
                        <tr key={trx.id}>
                          <td>
                            <div style={{ fontWeight: 700, color: C.ink }}>{trx.id}</div>
                            <div style={{ fontSize: '11px', color: C.muted }}>{trx.tanggal}</div>
                          </td>
                          <td>
                            <Pill tone={masuk ? 'good' : 'bad'} icon={masuk ? ArrowDownRight : ArrowUpRight}>{trx.kategori}</Pill>
                          </td>
                          <td style={{ fontWeight: 600, color: C.ink }}>{trx.sumber}</td>
                          <td style={{ color: C.inkSoft }}>{trx.keterangan}</td>
                          <td style={{ textAlign: 'right', fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>
                            {masuk ? '+' : '−'} {rupiah(trx.nominal)}
                          </td>
                          <td style={{ color: C.muted, fontSize: '12px' }}>{trx.petugas}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Modal Catat Transaksi Baru */}
      {showAddTrx && (
        <div className="modal-backdrop">
          <div className="modal-content-box" style={{ maxWidth: '520px', padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px', color: '#0f172a' }}>
              Catat Transaksi Kas RT 007 Baru
            </h3>
            <form onSubmit={handleSubmitTrx}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Jenis Mutasi Kas
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    type="button" 
                    onClick={() => setTrxForm({ ...trxForm, kategori: 'Pemasukan' })}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      background: trxForm.kategori === 'Pemasukan' ? '#16a34a' : '#f1f5f9',
                      color: trxForm.kategori === 'Pemasukan' ? '#fff' : '#334155'
                    }}
                  >
                    Pemasukan Kas
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setTrxForm({ ...trxForm, kategori: 'Pengeluaran' })}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      background: trxForm.kategori === 'Pengeluaran' ? '#dc2626' : '#f1f5f9',
                      color: trxForm.kategori === 'Pengeluaran' ? '#fff' : '#334155'
                    }}
                  >
                    Pengeluaran Kas
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Sumber / Pos Pengeluaran *
                </label>
                <input 
                  type="text" 
                  required
                  placeholder="Misal: Iuran Warga Blok C atau Pembelian Lampu Jalan"
                  value={trxForm.sumber}
                  onChange={(e) => setTrxForm({ ...trxForm, sumber: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Nominal (Rp) *
                </label>
                <input 
                  type="number" 
                  required
                  placeholder="Contoh: 500000"
                  value={trxForm.nominal}
                  onChange={(e) => setTrxForm({ ...trxForm, nominal: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Keterangan Tambahan
                </label>
                <textarea 
                  rows={3}
                  placeholder="Catatan detail bukti atau peruntukan kas..."
                  value={trxForm.keterangan}
                  onChange={(e) => setTrxForm({ ...trxForm, keterangan: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  type="button"
                  onClick={() => setShowAddTrx(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', color: '#64748b' }}
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', background: '#3B7594', color: '#fff', fontWeight: 700 }}
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
