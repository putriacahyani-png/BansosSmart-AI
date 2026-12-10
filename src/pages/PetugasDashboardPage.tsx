import React from 'react';
import { WelcomeHeroIllustration } from '../components/illustrations/VectorIllustrations';
import { ACTIVE_BATCH } from '../data/mockData';
import { getTranslations } from '../i18n/translations';
import { KpmRecord, Language, PageId } from '../types';

interface PetugasDashboardPageProps {
  language: Language;
  kpmList: KpmRecord[];
  onNavigate: (page: PageId) => void;
  onStartVerify: (kpmId: string) => void;
  onSelectKpm: (kpm: KpmRecord) => void;
}

export const PetugasDashboardPage: React.FC<PetugasDashboardPageProps> = ({
  language,
  kpmList,
  onNavigate,
  onStartVerify,
  onSelectKpm,
}) => {
  const t = getTranslations(language);
  const assignedList = kpmList.filter(
    (k) => k.pekon === 'Pekon Kota Jawa' || k.pekon === 'Pekon Tanjung Kemala'
  );
  const priorityQueue = assignedList.filter((k) => k.verificationStatus !== 'SELESAI');

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Welcome Banner */}
      <section
        data-tour="welcome-banner"
        className="rounded-3xl bg-gradient-to-br from-primary to-primary-container text-white p-5 sm:p-7 shadow-soft"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-8 space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-secondary-container text-xs font-semibold">
              <span className="material-symbols-outlined text-[15px]">location_on</span>
              Pekon Kota Jawa & Pekon Tanjung Kemala • {t.regionLabel} ({ACTIVE_BATCH})
            </div>
            <h1 className="font-display font-extrabold text-xl sm:text-2xl lg:text-3xl leading-snug">
              {t.dashboard.welcomePetugas}
            </h1>
            <p className="text-xs sm:text-sm text-white/85 max-w-2xl leading-relaxed">
              {t.dashboard.welcomePetugasDesc} ({priorityQueue.length})
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onStartVerify('kpm-004')}
                className="px-4 py-2 rounded-xl bg-white text-primary text-xs font-bold hover:bg-secondary-container transition inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">fact_check</span>
                {t.dashboard.btnVerifyNow}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('petugas-form')}
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">person_add</span>
                {t.dashboard.btnAddKpm}
              </button>
            </div>
          </div>
          <div className="md:col-span-4 flex justify-center md:justify-end">
            <WelcomeHeroIllustration className="w-40 sm:w-48 h-auto" />
          </div>
        </div>
      </section>

      {/* Progress Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft">
          <p className="text-xs font-semibold text-slate-500">Target Survei Pekon Kota Jawa & Tj. Kemala</p>
          <p className="font-display font-extrabold text-2xl text-slate-900 mt-1.5">298 / 342 KPM</p>
          <div className="h-2 rounded-full bg-surface-low mt-3 overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: '87%' }} />
          </div>
          <p className="text-[11px] text-primary font-semibold mt-1.5">87,1% terselesaikan</p>
        </div>

        <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft">
          <p className="text-xs font-semibold text-slate-500">Antrean Flag AI Wilayah Anda</p>
          <p className="font-display font-extrabold text-2xl text-tertiary mt-1.5">{priorityQueue.length} Prioritas</p>
          <p className="text-[11px] text-slate-500 mt-2">
            Wajib cek kondisi fisik lantai, dinding & meteran listrik
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft">
          <p className="text-xs font-semibold text-slate-500">Kelengkapan Foto Bukti</p>
          <p className="font-display font-extrabold text-2xl text-primary mt-1.5">94% Lengkap</p>
          <p className="text-[11px] text-slate-500 mt-2">
            Tampak depan, ruang tamu, meteran PLN & KTP/KK
          </p>
        </div>
      </section>

      {/* Priority Visit Queue */}
      <section
        data-tour="quick-action"
        className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
              Daftar Kunjungan Prioritas AI (Pekon Kota Jawa & Pekon Tanjung Kemala)
            </h2>
            <p className="text-xs text-slate-500">
              Diurutkan otomatis berdasarkan skor kerentanan dan flag anomali sistem.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('edukasi')}
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">menu_book</span>
            Lihat SOP Foto Lapangan
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignedList.map((kpm) => (
            <article
              key={kpm.id}
              className="rounded-2xl border border-outline-variant/70 bg-surface-low/50 p-4 flex flex-col justify-between gap-3 hover:border-primary transition"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-outline-variant text-slate-700">
                      {kpm.krtCode}
                    </span>
                    <span className="text-xs font-bold text-primary">{kpm.pekon}</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      kpm.aiCategory === 'TINGGI'
                        ? 'bg-tertiary-container text-tertiary'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    Skor AI {kpm.aiScore}/100
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-slate-900">{kpm.name}</h3>
                <p className="text-xs text-slate-600">{kpm.address} • {kpm.programs.join(' + ')}</p>

                {kpm.anomalyFlag && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-950">
                    <strong>Flag AI:</strong> {kpm.anomalyFlag}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-outline-variant/40">
                <button
                  type="button"
                  onClick={() => onSelectKpm(kpm)}
                  className="flex-1 py-2 px-3 rounded-xl border border-outline-variant bg-white text-xs font-semibold text-slate-700 hover:bg-surface-low"
                >
                  Detail & Foto ({kpm.photos.length})
                </button>
                <button
                  type="button"
                  onClick={() => onStartVerify(kpm.id)}
                  className="flex-1 py-2 px-3 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition"
                >
                  {kpm.verificationStatus === 'SELESAI' ? 'Tinjau Hasil' : 'Mulai Verifikasi'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
