import React, { useMemo, useState } from 'react';
import { EmptyStateIllustration } from '../components/illustrations/VectorIllustrations';
import { PEKON_LIST } from '../data/mockData';
import { getTranslations } from '../i18n/translations';
import { KpmPhoto, KpmRecord, Language } from '../types';

interface AdminPenerimaPageProps {
  language: Language;
  kpmList: KpmRecord[];
  onSelectKpm: (kpm: KpmRecord) => void;
  onOpenLightbox: (photos: KpmPhoto[], index: number, kpmName: string) => void;
  onMuskelAction: (kpmId: string, decision: 'DISETUJUI' | 'DITOLAK') => void;
  onSendWa: (kpm: KpmRecord) => void;
  onBlastWa: (targets: KpmRecord[]) => void;
}

export const AdminPenerimaPage: React.FC<AdminPenerimaPageProps> = ({
  language,
  kpmList,
  onSelectKpm,
  onOpenLightbox,
  onMuskelAction,
  onSendWa,
  onBlastWa,
}) => {
  const t = getTranslations(language);
  const [search, setSearch] = useState('');
  const [pekonFilter, setPekonFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [programFilter, setProgramFilter] = useState('ALL');

  const filtered = useMemo(() => {
    return kpmList.filter((k) => {
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q ||
        k.name.toLowerCase().includes(q) ||
        k.krtCode.toLowerCase().includes(q) ||
        k.address.toLowerCase().includes(q) ||
        k.pekon.toLowerCase().includes(q);
      const matchPekon = pekonFilter === 'ALL' || k.pekon === pekonFilter;
      const matchStatus = statusFilter === 'ALL' || k.verificationStatus === statusFilter;
      const matchProg = programFilter === 'ALL' || k.programs.includes(programFilter);
      return matchQuery && matchPekon && matchStatus && matchProg;
    });
  }, [kpmList, search, pekonFilter, statusFilter, programFilter]);

  const resetFilters = () => {
    setSearch('');
    setPekonFilter('ALL');
    setStatusFilter('ALL');
    setProgramFilter('ALL');
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header & Filter Bar */}
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-4 sm:p-5 shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900">
              {t.penerima.titleAdmin}
            </h1>
            <p className="text-xs text-slate-500">
              {t.penerima.subtitleAdmin} ({filtered.length} / {kpmList.length})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {filtered.length > 0 && (
              <button
                type="button"
                onClick={() => onBlastWa(filtered)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition"
              >
                <span className="material-symbols-outlined text-[16px]">campaign</span>
                {t.dashboard.blastApproved} ({filtered.length})
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-low border border-outline-variant/60 text-xs font-semibold text-slate-600">
              <span className="material-symbols-outlined text-[16px] text-primary">shield_lock</span>
              {t.penerima.uuPdpBadge}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <span className="material-symbols-outlined text-[18px] text-slate-400 absolute left-3 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.penerima.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-outline-variant text-xs sm:text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <select
            aria-label="Filter Pekon"
            value={pekonFilter}
            onChange={(e) => setPekonFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-outline-variant text-xs sm:text-sm bg-white focus:outline-none focus:border-primary"
          >
            <option value="ALL">{t.penerima.allPekon}</option>
            {PEKON_LIST.map((pekon) => (
              <option key={pekon} value={pekon}>
                {pekon}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Status Verifikasi"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-outline-variant text-xs sm:text-sm bg-white focus:outline-none focus:border-primary"
          >
            <option value="ALL">Semua Status Verifikasi</option>
            <option value="BELUM_DIVERIFIKASI">Belum Diverifikasi</option>
            <option value="SEDANG_DIVERIFIKASI">Sedang Diverifikasi</option>
            <option value="SELESAI">Selesai Diverifikasi</option>
          </select>

          <select
            aria-label="Filter Program Bansos"
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-outline-variant text-xs sm:text-sm bg-white focus:outline-none focus:border-primary"
          >
            <option value="ALL">Semua Program Bansos</option>
            <option value="PKH">PKH</option>
            <option value="BPNT">BPNT</option>
            <option value="BLT-DD">BLT-DD</option>
            <option value="PBI-JK">PBI-JK</option>
          </select>
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="bg-white rounded-2xl border border-outline-variant/60 p-8 sm:p-12 text-center flex flex-col items-center">
          <EmptyStateIllustration />
          <h2 className="font-display font-bold text-lg text-slate-900 mt-3">
            {t.penerima.emptyTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mt-1">
            {t.penerima.emptyDesc}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition"
          >
            {t.penerima.resetFilter}
          </button>
        </section>
      ) : (
        <>
          {/* DESKTOP TABLE (>= 768px) */}
          <section className="hidden md:block bg-white rounded-2xl border border-outline-variant/60 shadow-soft overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-low border-b border-outline-variant/60 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Kode & Identitas KPM</th>
                    <th className="py-3.5 px-4">Pekon / Alamat</th>
                    <th className="py-3.5 px-4">Program</th>
                    <th className="py-3.5 px-4">Skor AI</th>
                    <th className="py-3.5 px-4">Galeri Rumah</th>
                    <th className="py-3.5 px-4">Muskel</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/40 text-sm">
                  {filtered.map((kpm) => (
                    <tr key={kpm.id} className="hover:bg-surface-low/50 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-surface-low text-slate-700">
                            {kpm.krtCode}
                          </span>
                          <span className="font-semibold text-slate-900">{kpm.name}</span>
                        </div>
                        <p className="font-mono text-xs text-slate-500 mt-0.5">NIK: {kpm.maskedNik}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <p className="font-bold text-primary">{kpm.pekon}</p>
                        <p>{kpm.address}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                        {kpm.programs.join(' + ')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            kpm.aiCategory === 'TINGGI'
                              ? 'bg-tertiary-container text-tertiary'
                              : kpm.aiCategory === 'SEDANG'
                              ? 'bg-secondary-container text-on-secondary-container'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {kpm.aiScore}/100
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          {kpm.photos.slice(0, 3).map((p, idx) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => onOpenLightbox(kpm.photos, idx, kpm.name)}
                              title={`Perbesar ${p.label}`}
                              className="w-10 h-8 rounded-lg overflow-hidden border border-outline-variant hover:border-primary transition shrink-0"
                            >
                              <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            kpm.muskelStatus === 'DISETUJUI'
                              ? 'bg-secondary-container text-on-secondary-container'
                              : kpm.muskelStatus === 'DITOLAK'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {kpm.muskelStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSendWa(kpm)}
                            title="Kirim Notifikasi WA via Fonnte"
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 inline-flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-[15px]">chat</span>
                            WA
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectKpm(kpm)}
                            className="px-2.5 py-1.5 rounded-lg border border-outline-variant text-xs font-semibold text-slate-700 hover:bg-surface-low"
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            onClick={() => onMuskelAction(kpm.id, 'DISETUJUI')}
                            className="px-2.5 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-container"
                          >
                            Setujui
                          </button>
                          <button
                            type="button"
                            onClick={() => onMuskelAction(kpm.id, 'DITOLAK')}
                            className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                          >
                            Tolak
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* MOBILE CARD VIEW (< 768px) */}
          <section className="md:hidden space-y-3.5">
            {filtered.map((kpm) => (
              <article
                key={kpm.id}
                className="bg-white rounded-2xl border border-outline-variant/60 p-4 shadow-soft space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-surface-low text-slate-700">
                        {kpm.krtCode}
                      </span>
                      <span className="text-xs font-semibold text-primary">{kpm.programs.join(' + ')}</span>
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-900 mt-1">{kpm.name}</h3>
                    <p className="font-mono text-[11px] text-slate-500">NIK: {kpm.maskedNik}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                      kpm.aiCategory === 'TINGGI'
                        ? 'bg-tertiary-container text-tertiary'
                        : kpm.aiCategory === 'SEDANG'
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    Skor {kpm.aiScore}
                  </span>
                </div>

                <p className="text-xs text-slate-600">
                  <strong>{kpm.pekon}</strong> • {kpm.address}
                </p>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {kpm.photos.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onOpenLightbox(kpm.photos, idx, kpm.name)}
                      className="relative shrink-0 w-24 h-16 rounded-xl overflow-hidden border border-outline-variant"
                    >
                      <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[9px] px-1.5 py-0.5 truncate">
                        {p.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-outline-variant/40">
                  <button
                    type="button"
                    onClick={() => onSelectKpm(kpm)}
                    className="py-2 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700"
                  >
                    Detail
                  </button>
                  <button
                    type="button"
                    onClick={() => onSendWa(kpm)}
                    className="py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold"
                  >
                    Kirim WA
                  </button>
                  <button
                    type="button"
                    onClick={() => onMuskelAction(kpm.id, 'DISETUJUI')}
                    className="py-2 rounded-xl bg-primary text-white text-xs font-semibold"
                  >
                    Setujui
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  );
};
