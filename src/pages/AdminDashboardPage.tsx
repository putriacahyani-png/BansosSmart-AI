import React from 'react';
import { WelcomeHeroIllustration } from '../components/illustrations/VectorIllustrations';
import {
  ACTIVE_BATCH,
  ADMIN_KPI_TOTALS,
  PEKON_SUMMARIES,
  PROGRAM_DISTRIBUTION,
} from '../data/mockData';
import { getTranslations } from '../i18n/translations';
import { KpmRecord, Language, PageId } from '../types';

interface AdminDashboardPageProps {
  language: Language;
  kpmList: KpmRecord[];
  onNavigate: (page: PageId) => void;
  onSelectKpm: (kpm: KpmRecord) => void;
  onMuskelAction: (kpmId: string, decision: 'DISETUJUI' | 'DITOLAK') => void;
  onSendWa: (kpm: KpmRecord) => void;
  onBlastWaMuskel: (targets: KpmRecord[]) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  language,
  kpmList,
  onNavigate,
  onSelectKpm,
  onMuskelAction,
  onSendWa,
  onBlastWaMuskel,
}) => {
  const t = getTranslations(language);
  const pendingMuskel = kpmList.filter((k) => k.muskelStatus === 'MENUNGGU').slice(0, 4);
  const approvedList = kpmList.filter((k) => k.muskelStatus === 'DISETUJUI');

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Welcome Banner */}
      <section
        data-tour="welcome-banner"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary-container text-white p-5 sm:p-7 shadow-soft"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-8 space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-secondary-container text-xs font-semibold">
              <span className="material-symbols-outlined text-[15px]">verified</span>
              {t.regionLabel} • {ACTIVE_BATCH}
            </div>
            <h1 className="font-display font-extrabold text-xl sm:text-2xl lg:text-3xl leading-snug">
              {t.dashboard.welcomeAdmin}
            </h1>
            <p className="text-xs sm:text-sm text-white/85 max-w-2xl leading-relaxed">
              {t.dashboard.welcomeAdminDesc}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('admin-penerima')}
                className="px-4 py-2 rounded-xl bg-white text-primary text-xs font-bold hover:bg-secondary-container transition inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">groups</span>
                {t.dashboard.btnManageKpm}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin-whatsapp')}
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
                {t.dashboard.btnWhatsapp}
              </button>
            </div>
          </div>
          <div className="md:col-span-4 flex justify-center md:justify-end">
            <WelcomeHeroIllustration className="w-40 sm:w-48 h-auto" />
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">{t.kpi.totalTitle}</span>
            <span className="w-9 h-9 rounded-xl bg-surface-low text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">groups</span>
            </span>
          </div>
          <p className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-2">
            {ADMIN_KPI_TOTALS.totalKpm.toLocaleString('id-ID')} <span className="text-sm font-semibold text-slate-500">KPM</span>
          </p>
          <p className="text-[11px] text-primary font-semibold mt-1">{t.kpi.totalSub}</p>
        </div>

        <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">{t.kpi.layakTitle}</span>
            <span className="w-9 h-9 rounded-xl bg-secondary-container text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
            </span>
          </div>
          <p className="font-display font-extrabold text-2xl sm:text-3xl text-primary mt-2">
            {ADMIN_KPI_TOTALS.layakAi.toLocaleString('id-ID')} <span className="text-sm font-semibold text-slate-500">KPM</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">{t.kpi.layakSub}</p>
        </div>

        <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">{t.kpi.verifTitle}</span>
            <span className="w-9 h-9 rounded-xl bg-tertiary-container text-tertiary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">fact_check</span>
            </span>
          </div>
          <p className="font-display font-extrabold text-2xl sm:text-3xl text-tertiary mt-2">
            {ADMIN_KPI_TOTALS.perluVerifikasi.toLocaleString('id-ID')} <span className="text-sm font-semibold text-slate-500">KPM</span>
          </p>
          <p className="text-[11px] text-tertiary font-medium mt-1">{t.kpi.verifSub}</p>
        </div>

        <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">{t.kpi.gradTitle}</span>
            <span className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">trending_up</span>
            </span>
          </div>
          <p className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-2">
            {ADMIN_KPI_TOTALS.tidakLayakGraduasi.toLocaleString('id-ID')} <span className="text-sm font-semibold text-slate-500">KPM</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">{t.kpi.gradSub}</p>
        </div>
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900">{t.dashboard.distTitle}</h2>
              <p className="text-xs text-slate-500">{t.dashboard.distSub}</p>
            </div>
            <span className="material-symbols-outlined text-primary">pie_chart</span>
          </div>

          <div className="space-y-3.5 pt-1">
            {PROGRAM_DISTRIBUTION.map((prog) => (
              <div key={prog.code} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{prog.code}</span>
                    <span className="text-slate-500 ml-1.5 hidden sm:inline">• {prog.name}</span>
                  </div>
                  <span className="font-mono font-semibold text-slate-700">
                    {prog.count} KPM ({prog.percentage}%)
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-surface-low overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${prog.percentage}%`, backgroundColor: prog.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Progres Pendataan 8 Pekon */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900">
                {t.dashboard.pekonTitle}
              </h2>
              <p className="text-xs text-slate-500">{t.dashboard.pekonSub}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admin-laporan')}
              className="text-xs font-semibold text-primary hover:underline"
            >
              {t.dashboard.fullRecap}
            </button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 pt-2 items-end h-48">
            {PEKON_SUMMARIES.map((pk) => {
              const shortPekon = pk.pekon.replace('Pekon ', '');
              return (
                <div key={pk.pekon} className="flex flex-col items-center h-full justify-end gap-1.5">
                  <span className="text-[11px] font-mono font-bold text-primary">{pk.surveyProgress}%</span>
                  <div className="w-full max-w-[34px] flex-1 bg-surface-low rounded-xl flex items-end overflow-hidden border border-outline-variant/40">
                    <div
                      className="w-full rounded-t-xl bg-gradient-to-t from-primary to-primary-container transition-all duration-500"
                      style={{ height: `${pk.surveyProgress}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-600 text-center leading-tight line-clamp-2">
                    {shortPekon}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Panel Persetujuan Cepat Muskel + WA Blast */}
      <section
        data-tour="quick-action"
        className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
              {t.dashboard.muskelTitle}
            </h2>
            <p className="text-xs text-slate-500">
              {t.dashboard.muskelSub}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {approvedList.length > 0 && (
              <button
                type="button"
                onClick={() => onBlastWaMuskel(approvedList)}
                className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">campaign</span>
                {t.dashboard.blastApproved} ({approvedList.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('admin-penerima')}
              className="px-3.5 py-2 rounded-xl border border-outline-variant text-xs font-semibold text-primary hover:bg-surface-low transition"
            >
              {t.dashboard.viewAllKpm}
            </button>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/60 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3 px-3">Kode & Nama KPM</th>
                <th className="py-3 px-3">Pekon</th>
                <th className="py-3 px-3">Program</th>
                <th className="py-3 px-3">Skor AI</th>
                <th className="py-3 px-3">Bukti Foto</th>
                <th className="py-3 px-3 text-right">Aksi Muskel & WA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 text-sm">
              {pendingMuskel.map((kpm) => (
                <tr key={kpm.id} className="hover:bg-surface-low/60 transition">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-surface-low text-slate-700">
                        {kpm.krtCode}
                      </span>
                      <span className="font-semibold text-slate-900">{kpm.name}</span>
                    </div>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">{kpm.maskedNik}</p>
                  </td>
                  <td className="py-3 px-3 text-xs font-semibold text-slate-700">{kpm.pekon}</td>
                  <td className="py-3 px-3 text-xs font-semibold text-slate-700">
                    {kpm.programs.join(', ')}
                  </td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-tertiary-container text-tertiary">
                      {kpm.aiScore}/100 ({kpm.aiCategory})
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => onSelectKpm(kpm)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <span className="material-symbols-outlined text-[16px]">photo_library</span>
                      {kpm.photos.length} Foto Rumah
                    </button>
                  </td>
                  <td className="py-3 px-3 text-right">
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
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {pendingMuskel.map((kpm) => (
            <div
              key={kpm.id}
              className="rounded-2xl border border-outline-variant/60 bg-surface-low/50 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-outline-variant text-slate-700">
                    {kpm.krtCode}
                  </span>
                  <h3 className="font-display font-bold text-base text-slate-900 mt-1">{kpm.name}</h3>
                  <p className="text-xs text-slate-500">
                    {kpm.pekon} • {kpm.programs.join(', ')}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-tertiary-container text-tertiary shrink-0">
                  Skor {kpm.aiScore}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-outline-variant/40">
                <button
                  type="button"
                  onClick={() => onSelectKpm(kpm)}
                  className="py-2 rounded-xl border border-outline-variant bg-white text-xs font-semibold text-primary"
                >
                  Foto ({kpm.photos.length})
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
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
