import React, { useMemo, useState } from 'react';
import { ShapExplanationChart } from '../components/common/ShapExplanationChart';
import { getTranslations } from '../i18n/translations';
import { AiWeights, KpmRecord, Language } from '../types';

interface AdminAnalisisAiPageProps {
  language: Language;
  kpmList: KpmRecord[];
  weights: AiWeights;
  onSaveWeights: (next: AiWeights) => void;
  onRunBatchAnalysis: () => void;
  onSelectKpm: (kpm: KpmRecord) => void;
}

export const AdminAnalisisAiPage: React.FC<AdminAnalisisAiPageProps> = ({
  language,
  kpmList,
  weights,
  onSaveWeights,
  onRunBatchAnalysis,
  onSelectKpm,
}) => {
  const t = getTranslations(language);
  const [draft, setDraft] = useState<AiWeights>(weights);
  const [selectedId, setSelectedId] = useState<string>(kpmList[0]?.id ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  const totalWeight = draft.ekonomi + draft.kondisiRumah + draft.tanggungan + draft.kesehatan;

  // Live simulated score recalculation when sliders move
  const rankedKpm = useMemo(() => {
    const scaleFactor = totalWeight > 0 ? 100 / totalWeight : 1;
    return kpmList
      .map((k) => {
        const ecoScore = Math.max(0, 100 - k.monthlyIncome / 30000);
        const houseScore = k.houseCondition.includes('Tidak Layak')
          ? 95
          : k.houseCondition.includes('Semi')
          ? 74
          : 32;
        const depScore = Math.min(100, k.dependents * 24);
        const healthScore = k.additionalNotes.toLowerCase().includes('disabilitas') ||
          k.additionalNotes.toLowerCase().includes('kronis') ||
          k.additionalNotes.toLowerCase().includes('lansia')
          ? 88
          : 42;

        const simulated = Math.round(
          ((ecoScore * draft.ekonomi +
            houseScore * draft.kondisiRumah +
            depScore * draft.tanggungan +
            healthScore * draft.kesehatan) *
            scaleFactor) /
            100
        );
        return { ...k, simulatedScore: Math.min(99, Math.max(10, simulated)) };
      })
      .sort((a, b) => b.simulatedScore - a.simulatedScore);
  }, [kpmList, draft, totalWeight]);

  const activeKpm = rankedKpm.find((k) => k.id === selectedId) ?? rankedKpm[0];
  const passCount = rankedKpm.filter((k) => k.simulatedScore >= draft.threshold).length;

  const handleSave = () => {
    onSaveWeights(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Action Header */}
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900">
            {t.aiPage.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.aiPage.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onRunBatchAnalysis}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition inline-flex items-center justify-center gap-2 shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">model_training</span>
          {t.aiPage.runBatch}
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Simulation & Weight Calibration Sliders */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">tune</span>
              {t.aiPage.calibrationTitle}
            </h2>
            <span
              className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full ${
                totalWeight === 100
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-tertiary-container text-tertiary'
              }`}
            >
              Total: {totalWeight}%
            </span>
          </div>

          <div className="space-y-4">
            {[
              { key: 'ekonomi' as const, label: 'Indikator Ekonomi & Penghasilan', color: 'accent-primary' },
              { key: 'kondisiRumah' as const, label: 'Kondisi Fisik Rumah & Listrik', color: 'accent-primary' },
              { key: 'tanggungan' as const, label: 'Rasio Tanggungan Sekolah/Keluarga', color: 'accent-primary' },
              { key: 'kesehatan' as const, label: 'Kerentanan Lansia / Disabilitas', color: 'accent-primary' },
            ].map((item) => (
              <div key={item.key} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">{item.label}</span>
                  <span className="font-mono text-primary">{draft[item.key]}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={60}
                  value={draft[item.key]}
                  onChange={(e) => setDraft({ ...draft, [item.key]: Number(e.target.value) })}
                  className={`w-full ${item.color}`}
                />
              </div>
            ))}

            <div className="pt-3 border-t border-outline-variant/50 space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-800">Ambang Batas Prioritas Tinggi (Threshold)</span>
                <span className="font-mono text-tertiary">Skor ≥ {draft.threshold}</span>
              </div>
              <input
                type="range"
                min={45}
                max={85}
                value={draft.threshold}
                onChange={(e) => setDraft({ ...draft, threshold: Number(e.target.value) })}
                className="w-full accent-amber-700"
              />
              <p className="text-[11px] text-slate-500">
                Simulasi saat ini: <strong>{passCount}</strong> dari {rankedKpm.length} sampel KPM masuk prioritas tinggi.
              </p>
            </div>
          </div>

          {savedNotice && (
            <div className="p-3 rounded-xl bg-secondary-container/70 text-on-secondary-container text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              Bobot model AI berhasil disimpan & dicatat ke Log Audit.
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setDraft(weights)}
              className="flex-1 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700 hover:bg-surface-low"
            >
              {t.aiPage.reset}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition"
            >
              {t.aiPage.applyWeights}
            </button>
          </div>
        </section>

        {/* Right: Priority Ranking & SHAP Explanation */}
        <section className="lg:col-span-7 space-y-5">
          {/* Active KPM SHAP Inspector */}
          {activeKpm && (
            <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-surface-low text-slate-700">
                    {activeKpm.krtCode}
                  </span>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 mt-1">
                    {activeKpm.name} — Skor Simulasi {activeKpm.simulatedScore}/100
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectKpm(activeKpm)}
                  className="px-3 py-1.5 rounded-xl border border-outline-variant text-xs font-semibold text-primary hover:bg-surface-low"
                >
                  Lihat Foto Rumah
                </button>
              </div>
              <ShapExplanationChart factors={activeKpm.shapFactors} narrative={activeKpm.aiNarrative} />
            </div>
          )}

          {/* Ranked Priority List */}
          <div className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-3">
            <h3 className="font-display font-bold text-base text-slate-900">
              {t.aiPage.rankingTitle}
            </h3>
            <div className="space-y-2">
              {rankedKpm.map((k, idx) => {
                const isSelected = activeKpm?.id === k.id;
                const isAbove = k.simulatedScore >= draft.threshold;
                return (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setSelectedId(k.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-primary bg-secondary-container/30'
                        : 'border-outline-variant/60 hover:bg-surface-low'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-surface-low font-mono text-xs font-bold text-slate-700 flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {k.krtCode} • {k.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {k.pekon} • {k.programs.join(', ')} • {k.analysisStatus === 'OUTDATED' ? 'Perlu Analisis Ulang' : 'Model Aktif'}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full font-mono text-xs font-bold shrink-0 ${
                        isAbove
                          ? 'bg-primary text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {k.simulatedScore}/100
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
