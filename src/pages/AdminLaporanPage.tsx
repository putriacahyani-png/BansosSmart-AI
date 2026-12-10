import React, { useState } from 'react';
import {
  ACTIVE_BATCH,
  ADMIN_KPI_TOTALS,
  PEKON_SUMMARIES,
  REGION_FULL,
} from '../data/mockData';
import { getTranslations } from '../i18n/translations';
import { KpmRecord, Language } from '../types';

interface AdminLaporanPageProps {
  language: Language;
  kpmList: KpmRecord[];
  onExportLogged: (format: 'PDF' | 'CSV') => void;
}

export const AdminLaporanPage: React.FC<AdminLaporanPageProps> = ({
  language,
  kpmList,
  onExportLogged,
}) => {
  const t = getTranslations(language);
  const [pekonFilter, setPekonFilter] = useState('ALL');
  const [showBeritaAcara, setShowBeritaAcara] = useState(false);

  const visiblePekons =
    pekonFilter === 'ALL' ? PEKON_SUMMARIES : PEKON_SUMMARIES.filter((p) => p.pekon === pekonFilter);

  const handleDownloadCsv = () => {
    const header = ['KRT_CODE', 'KODE_KELUARGA', 'NAMA_KPM', 'PEKON', 'NO_WA', 'PROGRAM', 'SKOR_AI', 'STATUS_MUSKEL'];
    const rows = kpmList.map((k) => [
      k.krtCode,
      k.householdCode,
      `"${k.name}"`,
      `"${k.pekon}"`,
      k.phone,
      `"${k.programs.join('+')}"`,
      k.aiScore,
      k.muskelStatus,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_SIKSNG_Kec_Bangkunat_Q2_2025.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onExportLogged('CSV');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header & Export Controls */}
      <section className="no-print bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900">
            {t.laporanPage.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.laporanPage.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter Pekon Laporan"
            value={pekonFilter}
            onChange={(e) => setPekonFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold bg-white"
          >
            <option value="ALL">{t.penerima.allPekon}</option>
            {PEKON_SUMMARIES.map((p) => (
              <option key={p.pekon} value={p.pekon}>
                {p.pekon}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="px-4 py-2.5 rounded-xl border border-outline-variant bg-white text-xs font-semibold text-slate-700 hover:bg-surface-low inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">table_view</span>
            {t.laporanPage.exportCsv}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowBeritaAcara(true);
              onExportLogged('PDF');
            }}
            className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
            {t.laporanPage.previewPdf}
          </button>
        </div>
      </section>

      {/* Summary Totals */}
      <section className="no-print grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-outline-variant/60 p-4">
          <p className="text-xs text-slate-500">Total Terdata (8 Pekon)</p>
          <p className="font-display font-extrabold text-xl text-slate-900 mt-1">
            {ADMIN_KPI_TOTALS.totalKpm.toLocaleString('id-ID')} KPM
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-outline-variant/60 p-4">
          <p className="text-xs text-slate-500">Layak Rekomendasi AI</p>
          <p className="font-display font-extrabold text-xl text-primary mt-1">
            {ADMIN_KPI_TOTALS.layakAi.toLocaleString('id-ID')} KPM
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-outline-variant/60 p-4">
          <p className="text-xs text-slate-500">Perlu Verifikasi Lapangan</p>
          <p className="font-display font-extrabold text-xl text-tertiary mt-1">
            {ADMIN_KPI_TOTALS.perluVerifikasi.toLocaleString('id-ID')} KPM
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-outline-variant/60 p-4">
          <p className="text-xs text-slate-500">Tidak Layak / Graduasi</p>
          <p className="font-display font-extrabold text-xl text-slate-700 mt-1">
            {ADMIN_KPI_TOTALS.tidakLayakGraduasi.toLocaleString('id-ID')} KPM
          </p>
        </div>
      </section>

      {/* Desktop Table */}
      <section className="no-print hidden md:block bg-white rounded-2xl border border-outline-variant/60 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-low border-b border-outline-variant/60 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Nama Pekon</th>
                <th className="py-3.5 px-4">Petugas Penanggung Jawab</th>
                <th className="py-3.5 px-4 text-right">Total KPM</th>
                <th className="py-3.5 px-4 text-right">Layak AI</th>
                <th className="py-3.5 px-4 text-right">Perlu Verifikasi</th>
                <th className="py-3.5 px-4 text-right">Graduasi</th>
                <th className="py-3.5 px-4 text-right">Progres Survei</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 text-sm">
              {visiblePekons.map((p) => (
                <tr key={p.pekon} className="hover:bg-surface-low/50">
                  <td className="py-3.5 px-4 font-display font-bold text-slate-900">{p.pekon}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-700">{p.officerName}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold">{p.totalKpm}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-primary font-semibold">{p.layakAi}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-tertiary font-semibold">{p.perluVerifikasi}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-600">{p.graduasi}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-secondary-container text-on-secondary-container">
                      {p.surveyProgress}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mobile Cards */}
      <section className="no-print md:hidden space-y-3">
        {visiblePekons.map((p) => (
          <div key={p.pekon} className="bg-white rounded-2xl border border-outline-variant/60 p-4 shadow-soft space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">{p.pekon}</h3>
                <p className="text-xs text-slate-500">Petugas: {p.officerName}</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-secondary-container text-on-secondary-container">
                {p.surveyProgress}% Survei
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 pt-2 border-t border-outline-variant/40 text-center">
              <div>
                <p className="text-[10px] text-slate-500">Total</p>
                <p className="font-mono text-xs font-bold text-slate-900">{p.totalKpm}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Layak</p>
                <p className="font-mono text-xs font-bold text-primary">{p.layakAi}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Verifikasi</p>
                <p className="font-mono text-xs font-bold text-tertiary">{p.perluVerifikasi}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Graduasi</p>
                <p className="font-mono text-xs font-bold text-slate-700">{p.graduasi}</p>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Berita Acara Modal with Official Dual Crests (Kemensos RI + Pesisir Barat) */}
      {showBeritaAcara && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setShowBeritaAcara(false)}
        >
          <div
            className="w-full max-w-3xl bg-white rounded-2xl border border-outline-variant p-6 sm:p-10 space-y-6 shadow-elevated my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="no-print flex items-center justify-between border-b border-outline-variant/60 pb-3">
              <span className="text-xs font-semibold text-primary">Pratinjau Dokumen Resmi Muskel / Musdes</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">print</span>
                  Cetak / Simpan PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowBeritaAcara(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-surface-low"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            </div>

            {/* Official Dual-Logo Kop Surat */}
            <div className="flex items-center justify-between gap-4 border-b-2 border-slate-900 pb-4">
              <img src="/images/logo-kemensos.png" alt="Logo Kemensos RI" className="w-14 h-14 object-contain shrink-0" />
              <div className="text-center flex-1">
                <p className="text-[11px] uppercase tracking-widest font-bold text-slate-600">
                  Kementerian Sosial RI • Pemerintah Kabupaten Pesisir Barat
                </p>
                <h2 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 mt-0.5">
                  BERITA ACARA MUSYAWARAH VALIDASI BANSOS
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {REGION_FULL} — {ACTIVE_BATCH}
                </p>
              </div>
              <img src="/images/logo-pesisir-barat.png" alt="Logo Kabupaten Pesisir Barat" className="w-14 h-14 object-contain shrink-0" />
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Pada hari ini telah dilaksanakan verifikasi faktual lapangan berbantuan sistem pendukung
              keputusan <strong>BansosSmart AI</strong> di wilayah {REGION_FULL} mencakup 8 Pekon
              (Kota Jawa, Tanjung Kemala, Pagar Bukit, Penyandingan, Suka Marga, Suka Negeri, Tanjung Rejo,
              dan Bandar Dalam) dengan total rekapitulasi{' '}
              <strong>{ADMIN_KPI_TOTALS.totalKpm.toLocaleString('id-ID')} KPM</strong>: sebanyak{' '}
              <strong>{ADMIN_KPI_TOTALS.layakAi} KPM</strong> direkomendasikan layak,{' '}
              <strong>{ADMIN_KPI_TOTALS.perluVerifikasi} KPM</strong> dalam verifikasi lanjutan, dan{' '}
              <strong>{ADMIN_KPI_TOTALS.tidakLayakGraduasi} KPM</strong> dinyatakan graduasi/tidak layak.
            </p>

            {/* Digital Signature Blocks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              <div className="p-4 rounded-xl border border-dashed border-outline-variant text-center space-y-2">
                <p className="text-xs text-slate-500">Mengetahui & Mengesahkan,</p>
                <p className="text-sm font-bold text-slate-900">Camat Bangkunat</p>
                <div className="h-14 flex items-center justify-center">
                  <span className="px-3 py-1 rounded-lg bg-secondary-container/60 text-primary font-mono text-[11px] font-bold">
                    TTE TERVERIFIKASI • BSrE
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-800 underline">Drs. H. Ahmad Fauzi, M.Si</p>
              </div>
              <div className="p-4 rounded-xl border border-dashed border-outline-variant text-center space-y-2">
                <p className="text-xs text-slate-500">Disusun & Diverifikasi Oleh,</p>
                <p className="text-sm font-bold text-slate-900">Kasi Kesos Kecamatan Bangkunat</p>
                <div className="h-14 flex items-center justify-center">
                  <span className="px-3 py-1 rounded-lg bg-secondary-container/60 text-primary font-mono text-[11px] font-bold">
                    TTE TERVERIFIKASI • BSrE
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-800 underline">Andi Pratama, S.Sos</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
