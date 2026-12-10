import React, { useMemo, useState } from 'react';
import { EmptyStateIllustration } from '../components/illustrations/VectorIllustrations';
import { PEKON_LIST } from '../data/mockData';
import { getTranslations } from '../i18n/translations';
import { KpmPhoto, KpmRecord, Language, PageId } from '../types';

interface PetugasPenerimaPageProps {
  language: Language;
  kpmList: KpmRecord[];
  onSelectKpm: (kpm: KpmRecord) => void;
  onStartVerify: (kpmId: string) => void;
  onOpenLightbox: (photos: KpmPhoto[], index: number, kpmName: string) => void;
  onNavigate: (page: PageId) => void;
}

export const PetugasPenerimaPage: React.FC<PetugasPenerimaPageProps> = ({
  language,
  kpmList,
  onSelectKpm,
  onStartVerify,
  onOpenLightbox,
  onNavigate,
}) => {
  const t = getTranslations(language);
  const [search, setSearch] = useState('');
  const [pekonFilter, setPekonFilter] = useState<string>('ASSIGNED');

  const wilayahList = useMemo(() => {
    return kpmList.filter((k) => {
      const matchPekon =
        pekonFilter === 'ASSIGNED'
          ? k.pekon === 'Pekon Kota Jawa' || k.pekon === 'Pekon Tanjung Kemala'
          : pekonFilter === 'ALL'
          ? true
          : k.pekon === pekonFilter;
      const q = search.trim().toLowerCase();
      const matchQ =
        !q ||
        k.name.toLowerCase().includes(q) ||
        k.krtCode.toLowerCase().includes(q) ||
        k.pekon.toLowerCase().includes(q);
      return matchPekon && matchQ;
    });
  }, [kpmList, pekonFilter, search]);

  return (
    <div className="space-y-5 animate-fade-up">
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900">
              {t.penerima.titlePetugas}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.penerima.subtitlePetugas}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('petugas-form')}
            className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container inline-flex items-center justify-center gap-1.5 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            {t.dashboard.btnAddKpm}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <span className="material-symbols-outlined text-[18px] text-slate-400 absolute left-3 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama warga, kode KRT, atau pekon..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-outline-variant text-xs sm:text-sm focus:outline-none focus:border-primary"
            />
          </div>
          <select
            aria-label="Filter Pekon Wilayah"
            value={pekonFilter}
            onChange={(e) => setPekonFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-outline-variant text-xs sm:text-sm bg-white"
          >
            <option value="ASSIGNED">Wilayah Tugas Saya (Kota Jawa & Tj. Kemala)</option>
            <option value="ALL">Seluruh 8 Pekon Kec. Bangkunat</option>
            {PEKON_LIST.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </section>

      {wilayahList.length === 0 ? (
        <section className="bg-white rounded-2xl border border-outline-variant/60 p-8 text-center flex flex-col items-center">
          <EmptyStateIllustration />
          <h2 className="font-display font-bold text-base text-slate-900 mt-3">Tidak Ada Warga Ditemukan</h2>
          <p className="text-xs text-slate-500 mt-1">Ubah kata kunci pencarian atau filter Pekon Anda.</p>
        </section>
      ) : (
        <>
          <section className="hidden md:block bg-white rounded-2xl border border-outline-variant/60 shadow-soft overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-low border-b border-outline-variant/60 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">KPM</th>
                    <th className="py-3.5 px-4">Pekon</th>
                    <th className="py-3.5 px-4">Skor AI</th>
                    <th className="py-3.5 px-4">Kelengkapan Foto</th>
                    <th className="py-3.5 px-4">Status Verifikasi</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/40 text-sm">
                  {wilayahList.map((kpm) => (
                    <tr key={kpm.id} className="hover:bg-surface-low/50">
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-surface-low text-slate-700 mr-2">
                          {kpm.krtCode}
                        </span>
                        <span className="font-semibold text-slate-900">{kpm.name}</span>
                        <p className="text-xs text-slate-500 mt-0.5">{kpm.address}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-primary">{kpm.pekon}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            kpm.aiCategory === 'TINGGI'
                              ? 'bg-tertiary-container text-tertiary'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {kpm.aiScore}/100
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => onOpenLightbox(kpm.photos, 0, kpm.name)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-low border border-outline-variant/60 text-xs font-semibold text-primary hover:bg-secondary-container/40"
                        >
                          <span className="material-symbols-outlined text-[16px]">photo_camera</span>
                          {kpm.photos.length}/4 Foto
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                        {kpm.verificationStatus.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectKpm(kpm)}
                            className="px-2.5 py-1.5 rounded-lg border border-outline-variant text-xs font-semibold text-slate-700"
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            onClick={() => onStartVerify(kpm.id)}
                            className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-container"
                          >
                            Verifikasi
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="md:hidden space-y-3">
            {wilayahList.map((kpm) => (
              <article
                key={kpm.id}
                className="bg-white rounded-2xl border border-outline-variant/60 p-4 shadow-soft space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-surface-low text-slate-700">
                      {kpm.krtCode}
                    </span>
                    <h3 className="font-display font-bold text-base text-slate-900 mt-1">{kpm.name}</h3>
                    <p className="text-xs text-slate-500">
                      <strong>{kpm.pekon}</strong> • {kpm.address}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-tertiary-container text-tertiary">
                    Skor {kpm.aiScore}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Foto: {kpm.photos.length}/4 Lengkap</span>
                  <span className="font-semibold">{kpm.verificationStatus.replace(/_/g, ' ')}</span>
                </div>

                <div className="flex gap-2 pt-2 border-t border-outline-variant/40">
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(kpm.photos, 0, kpm.name)}
                    className="flex-1 py-2 rounded-xl border border-outline-variant text-xs font-semibold text-primary"
                  >
                    Lihat Foto
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartVerify(kpm.id)}
                    className="flex-1 py-2 rounded-xl bg-primary text-white text-xs font-semibold"
                  >
                    Verifikasi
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
