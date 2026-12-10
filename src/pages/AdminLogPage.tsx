import React, { useMemo, useState } from 'react';
import { getTranslations } from '../i18n/translations';
import { AuditLogEntry, Language } from '../types';

interface AdminLogPageProps {
  language: Language;
  logs: AuditLogEntry[];
}

const ACTIVITY_LABELS: Record<AuditLogEntry['activity'], { label: string; badgeClass: string }> = {
  UNMASK_NIK: { label: 'Buka Sensor NIK', badgeClass: 'bg-tertiary-container text-tertiary' },
  VERIFY_FIELD: { label: 'Verifikasi Lapangan', badgeClass: 'bg-secondary-container text-on-secondary-container' },
  MUSKEL_APPROVE: { label: 'Pengesahan Muskel', badgeClass: 'bg-primary text-white' },
  AI_WEIGHT_UPDATE: { label: 'Kalibrasi Bobot AI', badgeClass: 'bg-indigo-100 text-indigo-800' },
  CREATE_DATA: { label: 'Input Data KPM', badgeClass: 'bg-sky-100 text-sky-800' },
  EXPORT_REPORT: { label: 'Ekspor Laporan', badgeClass: 'bg-slate-200 text-slate-700' },
  WHATSAPP_SEND: { label: 'Notifikasi WA Fonnte', badgeClass: 'bg-emerald-100 text-emerald-800' },
};

export const AdminLogPage: React.FC<AdminLogPageProps> = ({ language, logs }) => {
  const t = getTranslations(language);
  const [filter, setFilter] = useState<string>('ALL');

  const filtered = useMemo(
    () => (filter === 'ALL' ? logs : logs.filter((l) => l.activity === filter)),
    [logs, filter]
  );

  return (
    <div className="space-y-5 animate-fade-up">
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900">
            {t.logPage.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.logPage.subtitle}
          </p>
        </div>

        <select
          aria-label="Filter Aktivitas Audit"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold bg-white"
        >
          <option value="ALL">{t.logPage.allActivities}</option>
          <option value="UNMASK_NIK">Buka Sensor NIK (UU PDP)</option>
          <option value="VERIFY_FIELD">Verifikasi Lapangan</option>
          <option value="MUSKEL_APPROVE">Pengesahan Muskel</option>
          <option value="AI_WEIGHT_UPDATE">Kalibrasi Bobot AI</option>
          <option value="CREATE_DATA">Input Data KPM</option>
          <option value="WHATSAPP_SEND">Notifikasi WA Fonnte</option>
          <option value="EXPORT_REPORT">Ekspor Laporan</option>
        </select>
      </section>

      {/* Desktop Table */}
      <section className="hidden md:block bg-white rounded-2xl border border-outline-variant/60 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-low border-b border-outline-variant/60 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">ID Log & Waktu</th>
                <th className="py-3.5 px-4">Aktor / Peran</th>
                <th className="py-3.5 px-4">Aktivitas</th>
                <th className="py-3.5 px-4">Entitas Target</th>
                <th className="py-3.5 px-4">Detail Kronologis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 text-sm">
              {filtered.map((log) => {
                const meta = ACTIVITY_LABELS[log.activity];
                return (
                  <tr key={log.id} className="hover:bg-surface-low/40">
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-xs font-bold text-slate-800 block">{log.id}</span>
                      <span className="text-[11px] text-slate-500">{log.timestamp}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <span className="font-semibold text-slate-900 block">{log.actor}</span>
                      <span className="text-[11px] text-slate-500">{log.role}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-primary">{log.target}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">{log.description}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mobile Cards */}
      <section className="md:hidden space-y-3">
        {filtered.map((log) => {
          const meta = ACTIVITY_LABELS[log.activity];
          return (
            <article
              key={log.id}
              className="bg-white rounded-2xl border border-outline-variant/60 p-4 shadow-soft space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-slate-700">{log.id}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${meta.badgeClass}`}>
                  {meta.label}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-900">
                {log.actor} • <span className="font-mono text-primary">{log.target}</span>
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">{log.description}</p>
              <p className="text-[11px] text-slate-400 font-mono">{log.timestamp}</p>
            </article>
          );
        })}
      </section>
    </div>
  );
};
