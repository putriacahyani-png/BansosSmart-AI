import React, { useEffect, useState } from 'react';
import { ShapExplanationChart } from '../components/common/ShapExplanationChart';
import { getTranslations } from '../i18n/translations';
import { FinalDecision, KpmPhoto, KpmRecord, Language, PriorityCategory } from '../types';
import { analyzeKpmWithAi } from '../utils/aiAnalyzer';

interface PetugasVerifikasiPageProps {
  language: Language;
  kpmList: KpmRecord[];
  selectedKpmId: string;
  onSelectKpmId: (id: string) => void;
  onUnmaskNik: (kpm: KpmRecord) => void;
  onOpenLightbox: (photos: KpmPhoto[], index: number, kpmName: string) => void;
  onSaveVerification: (
    kpmId: string,
    payload: {
      decision: FinalDecision;
      notes: string;
      decisionReason: string;
      isDraft: boolean;
    }
  ) => void;
}

export const PetugasVerifikasiPage: React.FC<PetugasVerifikasiPageProps> = ({
  language,
  kpmList,
  selectedKpmId,
  onSelectKpmId,
  onUnmaskNik,
  onOpenLightbox,
  onSaveVerification,
}) => {
  const t = getTranslations(language);
  const kpm = kpmList.find((k) => k.id === selectedKpmId) ?? kpmList[0];
  const [unmasked, setUnmasked] = useState(false);
  const [decision, setDecision] = useState<FinalDecision>(kpm?.finalDecision ?? 'LAYAK');
  const [notes, setNotes] = useState(kpm?.verificationNotes ?? '');
  const [decisionReason, setDecisionReason] = useState(kpm?.decisionReason ?? '');
  const [aiEstimate, setAiEstimate] = useState<{ score: number; category: PriorityCategory } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!kpm) return;
    setUnmasked(false);
    setDecision(kpm.finalDecision ?? 'LAYAK');
    setNotes(kpm.verificationNotes ?? '');
    setDecisionReason(kpm.decisionReason ?? '');
    setAiEstimate(null);
    setFeedback(null);
  }, [kpm?.id]);

  if (!kpm) return null;

  const needsDiffReason =
    (kpm.aiCategory === 'TINGGI' && decision === 'TIDAK_LAYAK') ||
    (kpm.aiCategory === 'RENDAH' && decision === 'LAYAK');

  const handleToggleNik = () => {
    if (!unmasked) onUnmaskNik(kpm);
    setUnmasked((v) => !v);
  };

  const handleAutoAnalyzeAi = () => {
    const res = analyzeKpmWithAi({
      name: kpm.name,
      pekon: kpm.pekon,
      monthlyIncome: kpm.monthlyIncome,
      dependents: kpm.dependents,
      employmentStatus: kpm.employmentStatus,
      houseCondition: kpm.houseCondition,
      houseOwnership: kpm.houseOwnership,
      electricity: kpm.electricity,
      waterSource: kpm.waterSource,
      decision,
    });
    setAiEstimate({ score: res.score, category: res.category });
    setNotes(res.narrative);
    if (res.diffReason) {
      setDecisionReason(res.diffReason);
    }
    setFeedback(
      `Analisis AI selesai: estimasi skor kelayakan real-time ${res.score}/100 (${res.category}) dan catatan survei terisi otomatis.`
    );
  };

  const handleSubmit = (e: React.FormEvent, isDraft: boolean) => {
    e.preventDefault();
    if (!isDraft && !notes.trim()) {
      setFeedback('Harap lengkapi Catatan Faktual Petugas sebelum mengesahkan hasil verifikasi.');
      return;
    }
    if (!isDraft && needsDiffReason && !decisionReason.trim()) {
      setFeedback('Keputusan berbeda dengan rekomendasi AI. Wajib mengisi Alasan Perbedaan untuk evaluasi model.');
      return;
    }
    onSaveVerification(kpm.id, {
      decision,
      notes: notes.trim(),
      decisionReason: decisionReason.trim(),
      isDraft,
    });
    setFeedback(
      isDraft
        ? `Draf verifikasi ${kpm.krtCode} berhasil disimpan sementara.`
        : `Berita Acara Survei ${kpm.krtCode} (${kpm.name}) berhasil disahkan dan dicatat ke Log Audit.`
    );
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Selector Bar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-outline-variant/60 p-4 shadow-soft">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <span className="material-symbols-outlined text-primary text-[20px]">swap_calls</span>
          {t.verifPage.selectKpm}
        </div>
        <select
          aria-label="Pilih Data KPM"
          value={kpm.id}
          onChange={(e) => onSelectKpmId(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-outline-variant text-xs sm:text-sm font-semibold bg-surface-low focus:outline-none focus:border-primary"
        >
          {kpmList.map((item) => (
            <option key={item.id} value={item.id}>
              {item.krtCode} — {item.name} ({item.pekon} • Skor {item.aiScore})
            </option>
          ))}
        </select>
      </section>

      {/* Header Kontekstual KPM */}
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-slate-100 text-slate-700">
              {kpm.krtCode}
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
              Flag AI: {kpm.aiCategory === 'TINGGI' ? 'Perlu Konfirmasi Lapangan' : `Prioritas ${kpm.aiCategory}`} (Skor {aiEstimate ? aiEstimate.score : kpm.aiScore}/100)
            </span>
          </div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-slate-900 mt-1.5">{kpm.name}</h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            NIK: {unmasked ? kpm.fullNik : kpm.maskedNik} • {kpm.address}, {kpm.pekon} (RT {kpm.rt}/RW {kpm.rw})
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleNik}
          className="px-3.5 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700 hover:bg-surface-low flex items-center justify-center gap-1.5 shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">
            {unmasked ? 'visibility_off' : 'visibility'}
          </span>
          {unmasked ? t.verifPage.maskNik : t.verifPage.unmaskNik}
        </button>
      </section>

      {/* SPLIT-SCREEN 12-COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT PANEL */}
        <section className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-4">
            <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">psychology</span>
              {t.verifPage.aiTitle}
            </h2>

            {kpm.anomalyFlag && (
              <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-xs text-amber-950 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">warning</span>
                  Anomali Terdeteksi oleh Sistem:
                </p>
                <p className="leading-relaxed">{kpm.anomalyFlag}</p>
              </div>
            )}

            <ShapExplanationChart factors={kpm.shapFactors} narrative={kpm.aiNarrative} />

            <div className="divide-y divide-outline-variant/40 text-xs sm:text-sm pt-2 border-t border-outline-variant/40">
              <div className="py-2.5 flex justify-between gap-2">
                <span className="text-slate-500">Pekon</span>
                <span className="font-semibold text-primary text-right">{kpm.pekon}</span>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <span className="text-slate-500">Program Usulan</span>
                <span className="font-semibold text-slate-900">{kpm.programs.join(' + ')}</span>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <span className="text-slate-500">Jumlah Tanggungan</span>
                <span className="font-semibold text-slate-900 text-right">{kpm.dependentsDetail}</span>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <span className="text-slate-500">Penghasilan Dilaporkan</span>
                <span className="font-semibold text-slate-900">
                  Rp {kpm.monthlyIncome.toLocaleString('id-ID')} / bln
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <span className="text-slate-500">Daya Listrik & Air</span>
                <span className="font-semibold text-slate-900 text-right">
                  {kpm.electricity} • {kpm.waterSource}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <span className="text-slate-500">Koordinat Geotag</span>
                <span className="font-mono text-xs text-primary">{kpm.gpsCoord} (Valid)</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-outline-variant/60 p-4 shadow-soft space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-display font-bold text-slate-900 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[18px]">map</span>
                Titik Koordinat Rumah ({kpm.pekon})
              </span>
              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-bold">
                Radius Kec. Bangkunat Valid
              </span>
            </div>
            <div className="relative h-28 rounded-xl bg-gradient-to-br from-[#e3f1ec] to-[#d0e5dd] border border-outline-variant/60 overflow-hidden flex items-center justify-center">
              <div
                className="absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    'linear-gradient(#005341 1px, transparent 1px), linear-gradient(90deg, #005341 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />
              <div className="relative flex flex-col items-center">
                <span className="material-symbols-outlined text-primary text-[30px] drop-shadow">location_on</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/95 border border-outline-variant text-[10px] font-mono font-bold text-slate-800 shadow-sm">
                  {kpm.gpsCoord}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">photo_camera</span>
                {t.verifPage.photoTitle}
              </h2>
              <span className="text-xs text-primary font-semibold">{t.verifPage.clickZoom}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {kpm.photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => onOpenLightbox(kpm.photos, idx, kpm.name)}
                  className="group relative rounded-xl overflow-hidden border border-outline-variant/70 bg-surface-low text-left hover:border-primary transition shadow-sm"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-slate-200">
                    <img
                      src={photo.url}
                      alt={photo.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center">
                    <span className="material-symbols-outlined text-[16px]">zoom_in</span>
                  </div>
                  <div className="p-2 bg-white">
                    <p className="text-[11px] font-bold text-slate-800 truncate">{photo.label}</p>
                    <p className="text-[10px] text-slate-500 truncate">{photo.timestamp}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Decision Form + Analisis Otomatis dengan AI */}
            <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-4 pt-3 border-t border-outline-variant/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.verifPage.decisionLabel}
                </label>
                <button
                  type="button"
                  onClick={handleAutoAnalyzeAi}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-primary to-primary-container text-white text-xs font-bold shadow-sm hover:opacity-95 inline-flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[17px]">auto_awesome</span>
                  {t.formPage.autoAnalyzeAi}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { value: 'LAYAK' as const, label: t.verifPage.optLayak },
                  { value: 'REVISI' as const, label: t.verifPage.optRevisi },
                  { value: 'TIDAK_LAYAK' as const, label: t.verifPage.optTolak },
                ].map((opt) => {
                  const active = decision === opt.value;
                  return (
                    <label
                      key={opt.value}
                      className={`flex items-center gap-2 p-3 rounded-xl border text-xs cursor-pointer transition ${
                        active
                          ? 'border-primary bg-secondary-container/40 font-bold text-primary'
                          : 'border-outline-variant font-medium text-slate-700 hover:bg-surface-low'
                      }`}
                    >
                      <input
                        type="radio"
                        name="keputusan"
                        checked={active}
                        onChange={() => setDecision(opt.value)}
                        className="accent-primary"
                      />
                      {opt.label}
                    </label>
                  );
                })}
              </div>

              {needsDiffReason && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                  <label htmlFor="diff-reason" className="block text-xs font-bold text-amber-950">
                    Alasan Perbedaan dengan Rekomendasi AI (Wajib Sesuai PRD FR-37)
                  </label>
                  <textarea
                    id="diff-reason"
                    rows={2}
                    value={decisionReason}
                    onChange={(e) => setDecisionReason(e.target.value)}
                    placeholder="Jelaskan mengapa keputusan lapangan berbeda dengan skor AI..."
                    className="w-full rounded-xl border border-amber-300 bg-white p-2.5 text-xs sm:text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              )}

              <div>
                <label htmlFor="catatan" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.verifPage.notesLabel}
                </label>
                <textarea
                  id="catatan"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder='...'
                  className="w-full rounded-xl border border-outline-variant p-3 text-xs sm:text-sm focus:outline-none focus:border-primary"
                />
              </div>

              {feedback && (
                <div className="p-3 rounded-xl bg-secondary-container/70 text-on-secondary-container text-xs font-semibold flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">info</span>
                  {feedback}
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                <button
                  type="button"
                  onClick={(e) => handleSubmit(e, true)}
                  className="px-4 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700 hover:bg-surface-low"
                >
                  {t.verifPage.saveDraft}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition"
                >
                  {t.verifPage.approveVerify}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};
