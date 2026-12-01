import React, { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { AuditConfirmModal, Icon, WarningBanner } from '../components/Shared';

export function CriteriaWeightsPage() {
  const { user, refreshMeta } = useAuth();
  const [versions, setVersions] = useState<any[]>([]);
  const [analysisEnabled, setAnalysisEnabled] = useState(true);
  const [weights, setWeights] = useState<Array<{ code: string; name: string; description: string; weight_pct: number }>>([]);
  const [changeReason, setChangeReason] = useState('');
  const [approvedOfficial, setApprovedOfficial] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<any>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Kill Switch modal state
  const [killModalOpen, setKillModalOpen] = useState(false);
  const [killReason, setKillReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const res = await apiFetch('/api/admin/criteria');
    setVersions(res.versions || []);
    setAnalysisEnabled(res.analysisEnabled);
    const active = (res.versions || []).find((v: any) => v.status === 'Aktif');
    if (active) {
      setWeights(
        active.criteria.map((c: any) => ({
          code: c.code,
          name: c.name,
          description: c.description,
          weight_pct: Number(c.weight_pct),
        }))
      );
      setSelectedHistory(active);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const totalWeight = useMemo(
    () => Math.round(weights.reduce((acc, w) => acc + Number(w.weight_pct || 0), 0) * 100) / 100,
    [weights]
  );
  const isTotalValid = Math.abs(totalWeight - 100) < 0.001;
  const activeVersion = versions.find((v) => v.status === 'Aktif');

  const handleSaveNewVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!isTotalValid) {
      setError(`Total bobot harus 100% (saat ini ${totalWeight}%).`);
      return;
    }
    if (changeReason.trim().length < 5) {
      setError('Alasan perubahan wajib diisi.');
      return;
    }
    if (!approvedOfficial) {
      setError('Centang konfirmasi persetujuan pejabat berwenang terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/admin/criteria', {
        method: 'POST',
        body: JSON.stringify({
          criteria: weights,
          change_reason: changeReason,
          approved_by_official: approvedOfficial,
        }),
      });
      setSuccess(`Berhasil menyimpan versi aturan baru ${res.version_code} dan mengarsipkan versi sebelumnya.`);
      setChangeReason('');
      setApprovedOfficial(false);
      await load();
      await refreshMeta();
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan versi kriteria.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAnalysis = async () => {
    if (killReason.trim().length < 5) {
      setError('Alasan penghentian/pengaktifan fitur analisis wajib diisi.');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/api/admin/analysis-toggle', {
        method: 'POST',
        body: JSON.stringify({ enabled: !analysisEnabled, reason: killReason }),
      });
      setKillModalOpen(false);
      setKillReason('');
      await load();
      await refreshMeta();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 pb-20 md:pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-on-surface">Kriteria dan Bobot Analisis</h1>
            {activeVersion ? (
              <span className="rounded-full bg-primary px-3 py-0.5 font-mono text-xs font-semibold text-white">
                Aktif: Aturan {activeVersion.version_code}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-on-surface-variant">
            Versi aturan sebelumnya tetap tersimpan read-only dan dapat ditelusuri untuk keperluan audit.
          </p>
        </div>
      </div>

      {!isTotalValid ? (
        <WarningBanner title="Total Bobot Tidak Valid">
          Total bobot seluruh kriteria wajib tepat <strong>100%</strong>. Saat ini total bobot bernilai{' '}
          <strong className="font-mono">{totalWeight}%</strong>; tombol simpan dinonaktifkan.
        </WarningBanner>
      ) : null}

      {error ? <WarningBanner title="Periksa Input">{error}</WarningBanner> : null}
      {success ? (
        <div role="status" className="rounded-md border border-blue-scale-2 bg-info-container px-4 py-3 text-sm text-on-info-container">
          {success}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Weight Editor */}
        <form onSubmit={handleSaveNewVersion} className="lg:col-span-7 rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <h2 className="text-base font-semibold">Konfigurasi 5 Kriteria Resmi</h2>
            <span
              className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                isTotalValid ? 'bg-primary-container text-primary' : 'bg-warning-container text-on-warning-container'
              }`}
            >
              Total: {totalWeight}%
            </span>
          </div>

          <div className="space-y-4">
            {weights.map((c, idx) => (
              <div key={c.code} className="rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-on-surface">{c.name}</div>
                    <div className="text-xs text-on-surface-variant">{c.description}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={c.weight_pct}
                      aria-label={`Bobot ${c.name}`}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                        setWeights((prev) => prev.map((it, i) => (i === idx ? { ...it, weight_pct: val } : it)));
                      }}
                      className="w-20 rounded-DEFAULT border border-outline-variant bg-white px-2.5 py-1 text-right font-mono text-sm font-semibold"
                    />
                    <span className="font-mono text-sm font-semibold">%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={c.weight_pct}
                  aria-label={`Slider bobot ${c.name}`}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setWeights((prev) => prev.map((it, i) => (i === idx ? { ...it, weight_pct: val } : it)));
                  }}
                  className="w-full accent-primary"
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="change-reason" className="block text-sm font-semibold mb-1.5">
              Alasan Perubahan <span className="text-warning">*</span>
            </label>
            <textarea
              id="change-reason"
              rows={2}
              value={changeReason}
              onChange={(e) => setChangeReason(e.target.value)}
              placeholder="Jelaskan dasar penyesuaian bobot sesuai pedoman atau berita acara program..."
              className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={approvedOfficial}
              onChange={(e) => setApprovedOfficial(e.target.checked)}
              className="accent-primary"
            />
            <span>Perubahan kriteria dan bobot ini telah disetujui oleh pejabat berwenang.</span>
          </label>

          <div className="fixed bottom-16 inset-x-4 md:static pt-2">
            <button
              type="submit"
              disabled={!isTotalValid || submitting || user?.role !== 'admin'}
              className="w-full md:w-auto rounded-DEFAULT bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-secondary disabled:opacity-45"
            >
              {submitting ? 'Menyimpan...' : 'Simpan sebagai Versi Baru'}
            </button>
          </div>
        </form>

        {/* Right: Version History + Kill Switch */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
            <h2 className="text-base font-semibold">Riwayat Versi Aturan (Read-Only)</h2>
            <div className="space-y-2">
              {versions.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedHistory(v)}
                  className={`w-full text-left rounded-DEFAULT border p-3 transition-colors ${
                    selectedHistory?.id === v.id
                      ? 'border-primary bg-primary-container/50'
                      : 'border-outline-variant bg-surface-container-low hover:bg-surface-container'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-primary">{v.version_code}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        v.status === 'Aktif' ? 'bg-primary text-white' : 'bg-slate-container text-on-slate-container'
                      }`}
                    >
                      {v.status}
                    </span>
                  </div>
                  <div className="text-xs text-on-surface-variant mt-1">Berlaku: <span className="font-mono">{v.effective_date}</span></div>
                  <div className="text-xs text-on-surface mt-0.5">{v.change_reason}</div>
                </button>
              ))}
            </div>

            {selectedHistory ? (
              <div className="rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3 text-xs space-y-1">
                <div className="font-semibold text-on-surface">Detail Bobot {selectedHistory.version_code}:</div>
                {selectedHistory.criteria.map((c: any) => (
                  <div key={c.code} className="flex justify-between">
                    <span>{c.name}</span>
                    <span className="font-mono font-semibold">{c.weight_pct}%</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* Kill Switch Card */}
          <div className="rounded-md border-2 border-amber-400 bg-warning-container/40 p-5 space-y-3">
            <div className="flex items-center gap-2 text-on-warning-container font-semibold">
              <Icon name="power_settings_new" className="text-[22px] text-warning" />
              <span>Pengaman Sistem: {analysisEnabled ? 'Hentikan Fitur Analisis' : 'Aktifkan Kembali Analisis'}</span>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Sesuai prinsip tata kelola model, Admin dapat menghentikan sementara fitur perhitungan skor prioritas apabila ditemukan bias atau ketidakwajaran hasil. Proses verifikasi manual tetap berjalan.
            </p>
            <div className="space-y-2">
              <input
                type="text"
                value={killReason}
                onChange={(e) => setKillReason(e.target.value)}
                placeholder="Alasan wajib penghentian/pengaktifan..."
                className="w-full rounded-DEFAULT border border-outline-variant bg-white px-3 py-2 text-xs"
              />
              <button
                type="button"
                disabled={user?.role !== 'admin'}
                onClick={() => {
                  if (killReason.trim().length < 5) {
                    setError('Isi alasan penghentian/pengaktifan minimal 5 karakter sebelum konfirmasi.');
                    return;
                  }
                  setKillModalOpen(true);
                }}
                className={`w-full rounded-DEFAULT py-2 text-xs font-semibold ${
                  analysisEnabled
                    ? 'bg-warning text-white hover:opacity-90'
                    : 'bg-primary text-white hover:bg-secondary'
                }`}
              >
                {analysisEnabled ? 'Hentikan Fitur Analisis Sekarang' : 'Aktifkan Kembali Fitur Analisis'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <AuditConfirmModal
        open={killModalOpen}
        title={analysisEnabled ? 'Konfirmasi Penghentian Fitur Analisis' : 'Konfirmasi Pengaktifan Fitur Analisis'}
        decisionLabel={analysisEnabled ? 'Hentikan Fitur Analisis (Kill Switch)' : 'Aktifkan Fitur Analisis'}
        officerName={`${user?.name} (${user?.roleLabel})`}
        reason={killReason}
        onCancel={() => setKillModalOpen(false)}
        onConfirm={handleToggleAnalysis}
        submitting={submitting}
      />
    </div>
  );
}
