import React, { useMemo, useState } from 'react';
import { PEKON_LIST } from '../data/mockData';
import { getTranslations } from '../i18n/translations';
import { FonnteConfig, KpmRecord, Language, WaLogEntry } from '../types';
import { FONNTE_ENDPOINT, renderWaTemplate } from '../utils/fonnteService';

interface AdminWhatsappPageProps {
  language: Language;
  config: FonnteConfig;
  onUpdateConfig: (next: FonnteConfig) => void;
  template: string;
  onUpdateTemplate: (next: string) => void;
  kpmList: KpmRecord[];
  waLogs: WaLogEntry[];
  onSendSingle: (kpm: KpmRecord, message: string) => Promise<void>;
  onBlastMass: (targets: KpmRecord[], template: string) => Promise<void>;
}

const TEMPLATE_VARIABLES = [
  '{{nama_kpm}}',
  '{{nama_pekon}}',
  '{{status_bansos}}',
  '{{jadwal_penyaluran}}',
];

export const AdminWhatsappPage: React.FC<AdminWhatsappPageProps> = ({
  language,
  config,
  onUpdateConfig,
  template,
  onUpdateTemplate,
  kpmList,
  waLogs,
  onSendSingle,
  onBlastMass,
}) => {
  const t = getTranslations(language);
  const [tokenVisible, setTokenVisible] = useState(false);
  const [draftConfig, setDraftConfig] = useState<FonnteConfig>(config);
  const [previewKpmId, setPreviewKpmId] = useState<string>(kpmList[0]?.id ?? '');
  const [blastPekon, setBlastPekon] = useState<string>('ALL_LAYAK');
  const [sending, setSending] = useState(false);
  const [configSaved, setConfigSaved] = useState(false);

  const previewKpm = kpmList.find((k) => k.id === previewKpmId) ?? kpmList[0];

  const previewMessage = useMemo(() => {
    if (!previewKpm) return template;
    return renderWaTemplate(template, previewKpm, draftConfig.defaultSchedule);
  }, [template, previewKpm, draftConfig.defaultSchedule]);

  const blastTargets = useMemo(() => {
    if (blastPekon === 'ALL_LAYAK') {
      return kpmList.filter((k) => k.muskelStatus === 'DISETUJUI' || k.aiCategory === 'TINGGI');
    }
    if (blastPekon === 'ALL') return kpmList;
    return kpmList.filter((k) => k.pekon === blastPekon);
  }, [kpmList, blastPekon]);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig(draftConfig);
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 3000);
  };

  const handleInsertVar = (v: string) => {
    onUpdateTemplate(`${template} ${v}`);
  };

  const handleSingleClick = async () => {
    if (!previewKpm) return;
    setSending(true);
    await onSendSingle(previewKpm, previewMessage);
    setSending(false);
  };

  const handleBlastClick = async () => {
    if (blastTargets.length === 0) return;
    setSending(true);
    await onBlastMass(blastTargets, template);
    setSending(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header Banner */}
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold mb-1.5">
            <span className="material-symbols-outlined text-[14px]">api</span>
            Endpoint: <span className="font-mono">{FONNTE_ENDPOINT}</span>
          </div>
          <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900">
            {t.whatsappPage.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.whatsappPage.subtitle}
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border shrink-0 ${
            config.isConnected
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              config.isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
            }`}
          />
          <div className="text-xs">
            <p className="font-bold">
              {config.isConnected ? t.whatsappPage.connected : t.whatsappPage.disconnected}
            </p>
            <p className="font-mono text-[11px] opacity-80">{config.deviceNumber}</p>
          </div>
        </div>
      </section>

      {/* Main Grid: Config & Template vs Live WhatsApp Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Fonnte Config + Dynamic Template Editor */}
        <section className="lg:col-span-7 space-y-5">
          {/* Fonnte Token Settings */}
          <form
            onSubmit={handleSaveConfig}
            className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">key</span>
                Pengaturan Token & Perangkat Fonnte
              </h2>
              <button
                type="button"
                onClick={() => {
                  const toggled = { ...draftConfig, isConnected: !draftConfig.isConnected };
                  setDraftConfig(toggled);
                  onUpdateConfig(toggled);
                }}
                className="text-xs font-semibold text-primary hover:underline"
              >
                {draftConfig.isConnected ? 'Simulasikan Putus' : 'Uji Koneksi Ulang'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Fonnte API Token</label>
                <div className="relative">
                  <input
                    type={tokenVisible ? 'text' : 'password'}
                    value={draftConfig.apiToken}
                    onChange={(e) => setDraftConfig({ ...draftConfig, apiToken: e.target.value })}
                    className="w-full pl-3 pr-9 py-2 rounded-xl border border-outline-variant text-xs font-mono focus:outline-none focus:border-primary"
                    placeholder="Masukkan token Fonnte..."
                  />
                  <button
                    type="button"
                    onClick={() => setTokenVisible((v) => !v)}
                    aria-label="Tampilkan atau sembunyikan token"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {tokenVisible ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Perangkat Pengirim</label>
                <input
                  type="text"
                  value={draftConfig.deviceNumber}
                  onChange={(e) => setDraftConfig({ ...draftConfig, deviceNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-outline-variant text-xs font-mono focus:outline-none focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jadwal Penyaluran Default ({`{{jadwal_penyaluran}}`})
                </label>
                <input
                  type="text"
                  value={draftConfig.defaultSchedule}
                  onChange={(e) => setDraftConfig({ ...draftConfig, defaultSchedule: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-outline-variant text-xs focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {configSaved ? (
                <span className="text-xs font-semibold text-primary flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  Konfigurasi Fonnte tersimpan
                </span>
              ) : (
                <span className="text-[11px] text-slate-500">
                  Isi token Fonnte aktif untuk pengiriman live, atau gunakan mode demo terintegrasi.
                </span>
              )}
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition"
              >
                Simpan Konfigurasi
              </button>
            </div>
          </form>

          {/* Dynamic Template Editor */}
          <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-3.5">
            <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">edit_note</span>
              Editor Template Pesan Dinamis
            </h2>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500 mr-1">Sisipkan Variabel:</span>
              {TEMPLATE_VARIABLES.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => handleInsertVar(v)}
                  className="px-2.5 py-1 rounded-lg bg-surface-low border border-outline-variant/80 font-mono text-[11px] font-semibold text-primary hover:bg-secondary-container/50"
                >
                  {v}
                </button>
              ))}
            </div>

            <textarea
              rows={5}
              value={template}
              onChange={(e) => onUpdateTemplate(e.target.value)}
              aria-label="Template Pesan WhatsApp"
              className="w-full rounded-xl border border-outline-variant p-3 text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-primary"
            />

            {/* Mass Blast Controls */}
            <div className="p-4 rounded-2xl bg-surface-low border border-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-800">Target Blast WA Massal</label>
                <select
                  aria-label="Target Blast WA Massal"
                  value={blastPekon}
                  onChange={(e) => setBlastPekon(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-outline-variant bg-white text-xs font-semibold"
                >
                  <option value="ALL_LAYAK">Semua KPM Prioritas / Disetujui Muskel</option>
                  <option value="ALL">Seluruh KPM Sampel (8 Pekon)</option>
                  {PEKON_LIST.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={sending || blastTargets.length === 0}
                onClick={handleBlastClick}
                className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition inline-flex items-center justify-center gap-2 disabled:opacity-50 shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">campaign</span>
                {sending ? 'Mengirim...' : `Blast WA Massal (${blastTargets.length} KPM)`}
              </button>
            </div>
          </div>
        </section>

        {/* Right: WhatsApp Live Chat Preview */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-700 text-[20px]">chat</span>
                Preview Chat WhatsApp
              </h2>
              <select
                aria-label="Pilih KPM Preview WhatsApp"
                value={previewKpm?.id ?? ''}
                onChange={(e) => setPreviewKpmId(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-outline-variant text-xs font-semibold bg-surface-low max-w-[200px]"
              >
                {kpmList.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.krtCode} • {k.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Simulated Phone Chat Frame */}
            <div className="rounded-2xl overflow-hidden border border-outline-variant shadow-sm">
              {/* WA Header */}
              <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold shrink-0">
                    BS
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">BansosSmart Kec. Bangkunat</p>
                    <p className="text-[10px] text-emerald-100 truncate">
                      Ke: {previewKpm?.name} ({previewKpm?.phone})
                    </p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[18px]">verified</span>
              </div>

              {/* WA Wallpaper & Bubble */}
              <div className="bg-[#EFEAE2] p-4 min-h-[240px] flex flex-col justify-end">
                <div className="bg-[#D9FDD3] text-slate-900 rounded-2xl rounded-tr-sm p-3.5 shadow-sm max-w-[92%] ml-auto space-y-1.5">
                  <p className="text-xs whitespace-pre-line leading-relaxed">{previewMessage}</p>
                  <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500">
                    <span>16:15</span>
                    <span className="material-symbols-outlined text-[14px] text-sky-600">done_all</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={sending || !previewKpm}
            onClick={handleSingleClick}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-bold transition inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
            {t.whatsappPage.sendSingleBtn} {previewKpm?.name}
          </button>
        </section>
      </div>

      {/* WA Delivery History Log (Desktop Table + Mobile Cards) */}
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-base text-slate-900">
              Log Riwayat Pengiriman WhatsApp ({waLogs.length} Pesan)
            </h2>
            <p className="text-xs text-slate-500">Rekaman pengiriman satuan maupun Blast WA Massal via Fonnte.</p>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-low border-b border-outline-variant/60 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">ID & Waktu</th>
                <th className="py-3 px-4">Penerima & Nomor WA</th>
                <th className="py-3 px-4">Pekon</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Cuplikan Pesan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 text-xs">
              {waLogs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-low/50">
                  <td className="py-3 px-4">
                    <span className="font-mono font-bold text-slate-800 block">{log.id}</span>
                    <span className="text-[11px] text-slate-500">{log.timestamp}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-slate-900 block">{log.recipientName}</span>
                    <span className="font-mono text-slate-500">{log.phone}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{log.pekon}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-surface-low font-mono font-semibold text-slate-700">
                      {log.mode}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                        log.status === 'TERKIRIM'
                          ? 'bg-secondary-container text-on-secondary-container'
                          : log.status === 'SIMULASI'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {waLogs.map((log) => (
            <article key={log.id} className="rounded-2xl border border-outline-variant/60 bg-surface-low/50 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-slate-700">
                  {log.id} • {log.mode}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary-container text-on-secondary-container">
                  {log.status}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-900">
                {log.recipientName} ({log.phone})
              </p>
              <p className="text-[11px] text-primary font-semibold">{log.pekon}</p>
              <p className="text-xs text-slate-600 line-clamp-2">{log.message}</p>
              <p className="text-[10px] text-slate-400">{log.timestamp}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
