import React, { useState } from 'react';
import { getTranslations } from '../../i18n/translations';
import { KpmPhoto, KpmRecord, Language, UserRole } from '../../types';
import { ShapExplanationChart } from './ShapExplanationChart';

interface KpmDetailModalProps {
  language: Language;
  kpm: KpmRecord | null;
  role: UserRole;
  onClose: () => void;
  onUnmaskNik: (kpm: KpmRecord) => void;
  onOpenLightbox: (photos: KpmPhoto[], index: number, kpmName: string) => void;
  onMuskelAction?: (kpmId: string, decision: 'DISETUJUI' | 'DITOLAK') => void;
  onSendWa?: (kpm: KpmRecord) => void;
  onGoToVerify?: (kpmId: string) => void;
}

export const KpmDetailModal: React.FC<KpmDetailModalProps> = ({
  language,
  kpm,
  role,
  onClose,
  onUnmaskNik,
  onOpenLightbox,
  onMuskelAction,
  onSendWa,
  onGoToVerify,
}) => {
  const [unmasked, setUnmasked] = useState(false);
  const t = getTranslations(language);

  if (!kpm) return null;

  const handleToggleMask = () => {
    if (!unmasked) {
      onUnmaskNik(kpm);
    }
    setUnmasked((v) => !v);
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4 animate-fade-up"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail Data KPM ${kpm.name}`}
    >
      <div
        className="w-full sm:max-w-4xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-2xl border border-outline-variant shadow-elevated flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-outline-variant/60 flex items-start justify-between gap-4 bg-surface-low/60">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-white border border-outline-variant text-slate-700">
                {kpm.krtCode}
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-white border border-outline-variant/60 text-slate-500">
                {kpm.householdCode}
              </span>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  kpm.aiCategory === 'TINGGI'
                    ? 'bg-tertiary-container text-tertiary'
                    : kpm.aiCategory === 'SEDANG'
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                Skor AI {kpm.aiScore}/100 ({kpm.aiCategory})
              </span>
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 mt-1.5">{kpm.name}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              <strong className="text-primary">{kpm.pekon}</strong> • {kpm.address} (RT {kpm.rt}/RW {kpm.rw}) • WA:{' '}
              <span className="font-mono">{kpm.phone}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Detail KPM"
            className="p-2 rounded-xl bg-white border border-outline-variant/60 text-slate-600 hover:bg-surface-low shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* Privacy UU PDP Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-low border border-outline-variant/60">
            <div className="space-y-1 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="text-slate-500">
                  NIK:{' '}
                  <strong className="font-mono text-slate-900">
                    {unmasked ? kpm.fullNik : kpm.maskedNik}
                  </strong>
                </span>
                <span className="text-slate-500">
                  No. KK:{' '}
                  <strong className="font-mono text-slate-900">
                    {unmasked ? kpm.fullKk : kpm.maskedKk}
                  </strong>
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Kepatuhan UU PDP: Pembukaan sensor dicatat otomatis ke Log Aktivitas Audit Trail.
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleMask}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-outline-variant text-xs font-semibold text-primary hover:bg-secondary-container/30 transition"
            >
              <span className="material-symbols-outlined text-[18px]">
                {unmasked ? 'visibility_off' : 'visibility'}
              </span>
              {unmasked ? 'Tutup Sensor NIK' : 'Buka Sensor NIK (Audit)'}
            </button>
          </div>

          {/* Galeri Foto Kondisi Rumah */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">photo_library</span>
                {t.modal.galleryTitle} ({kpm.photos.length})
              </h3>
              <span className="text-xs text-slate-500 hidden sm:inline">Klik foto untuk Zoom-in Lightbox</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {kpm.photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => onOpenLightbox(kpm.photos, idx, kpm.name)}
                  className="group relative rounded-xl overflow-hidden border border-outline-variant/60 bg-surface-low text-left hover:border-primary transition shadow-sm"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-slate-200">
                    <img
                      src={photo.url}
                      alt={photo.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-85 group-hover:opacity-100">
                    <span className="material-symbols-outlined text-[16px]">zoom_in</span>
                  </div>
                  <div className="p-2 bg-white">
                    <p className="text-xs font-semibold text-slate-800 truncate">{photo.label}</p>
                    <p className="text-[10px] text-slate-500 font-mono truncate">{photo.gps}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Grid Info & Explainable AI */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-outline-variant/60 p-4 space-y-2.5">
              <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[18px]">home_work</span>
                {t.modal.profileTitle}
              </h3>
              <div className="divide-y divide-outline-variant/40 text-xs sm:text-sm">
                <div className="py-2 flex justify-between gap-3">
                  <span className="text-slate-500">Penghasilan / Bln</span>
                  <span className="font-semibold text-slate-900">
                    Rp {kpm.monthlyIncome.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="py-2 flex justify-between gap-3">
                  <span className="text-slate-500">Pekerjaan</span>
                  <span className="font-semibold text-slate-900 text-right">{kpm.employmentStatus}</span>
                </div>
                <div className="py-2 flex justify-between gap-3">
                  <span className="text-slate-500">Tanggungan</span>
                  <span className="font-semibold text-slate-900 text-right">{kpm.dependentsDetail}</span>
                </div>
                <div className="py-2 flex justify-between gap-3">
                  <span className="text-slate-500">Daya Listrik</span>
                  <span className="font-semibold text-slate-900 text-right">{kpm.electricity}</span>
                </div>
                <div className="py-2 flex justify-between gap-3">
                  <span className="text-slate-500">Lantai & Dinding</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {kpm.floorType} • {kpm.wallType}
                  </span>
                </div>
                <div className="py-2 flex justify-between gap-3">
                  <span className="text-slate-500">Status Kepemilikan</span>
                  <span className="font-semibold text-slate-900 text-right">{kpm.houseOwnership}</span>
                </div>
                <div className="py-2 flex justify-between gap-3">
                  <span className="text-slate-500">Koordinat Geotag</span>
                  <span className="font-mono text-xs text-primary">{kpm.gpsCoord}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-outline-variant/60 p-4 space-y-3">
              <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[18px]">psychology</span>
                {t.modal.shapTitle}
              </h3>
              <ShapExplanationChart factors={kpm.shapFactors} narrative={kpm.aiNarrative} />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-outline-variant/60 bg-surface-low flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Status Muskel: <strong className="text-slate-800">{kpm.muskelStatus}</strong>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {role === 'ADMIN' && onSendWa && (
              <button
                type="button"
                onClick={() => onSendWa(kpm)}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                Kirim Notif WA
              </button>
            )}
            {role === 'ADMIN' && onMuskelAction && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onMuskelAction(kpm.id, 'DITOLAK');
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 transition"
                >
                  {t.modal.rejectMuskel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onMuskelAction(kpm.id, 'DISETUJUI');
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition"
                >
                  {t.modal.approveMuskel}
                </button>
              </>
            )}
            {role === 'PETUGAS' && onGoToVerify && (
              <button
                type="button"
                onClick={() => {
                  onGoToVerify(kpm.id);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">fact_check</span>
                {t.modal.openVerify}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
