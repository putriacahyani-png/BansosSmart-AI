import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { CompletenessMeter, Icon, PrincipleBanner, StatusChip, WarningBanner } from '../components/Shared';

export function AnalysisRecommendationPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/submissions/${id}`)
      .then(setData)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center text-sm text-on-surface-variant">Memuat rekomendasi analisis...</div>;
  if (!data) return <div className="p-8 text-center text-sm text-warning">Usulan tidak ditemukan.</div>;

  const { submission: sub, analysis, analysisEnabled } = data;
  const score = analysisEnabled ? sub.priority_score : null;

  const handleAssignOrRequest = async () => {
    if (user?.role === 'admin') {
      await apiFetch(`/api/submissions/${sub.reference_code}/assign`, { method: 'POST', body: JSON.stringify({}) });
      setMsg('Penugasan verifikasi telah dibuat dan dicatat ke audit log.');
    } else {
      const res = await apiFetch(`/api/submissions/${sub.reference_code}/request-assignment`, { method: 'POST' });
      setMsg(res.message);
    }
  };

  // Blue gauge stroke offset
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const pct = score !== null && score !== undefined ? Math.max(0, Math.min(100, Number(score))) : 0;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div className="space-y-5 pb-16 md:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-on-surface">Rekomendasi Analisis Prioritas</h1>
            <span className="rounded-full bg-info-container px-3 py-0.5 font-mono text-xs font-semibold text-on-info-container">
              Aturan {sub.rule_version}
            </span>
          </div>
          <p className="mt-1 text-sm text-on-surface-variant">
            Kode Referensi: <span className="font-mono font-semibold text-primary">{sub.reference_code}</span> · {sub.masked_name} · {sub.region_name}
          </p>
        </div>
        <StatusChip status={sub.status} />
      </div>

      <PrincipleBanner />

      {msg ? (
        <div role="status" className="rounded-DEFAULT border border-blue-scale-2 bg-info-container px-4 py-2.5 text-sm text-on-info-container">
          {msg}
        </div>
      ) : null}

      {!analysisEnabled ? (
        <WarningBanner title="Analisis Skor Dihentikan">
          Admin telah menonaktifkan sementara fitur perhitungan skor. Lakukan pemeriksaan manual melalui Detail Usulan.
        </WarningBanner>
      ) : null}

      {/* Top Gauge + Kualitas Data Terpisah */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-md border border-outline-variant bg-surface-container-lowest p-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
            <svg className="h-36 w-36 -rotate-90" viewBox="0 0 140 140" role="img" aria-label={`Skor urutan pemeriksaan ${score ?? 'belum cukup data'}`}>
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#DBEAFE" strokeWidth="12" />
              {score !== null ? (
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#1D4ED8"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              ) : null}
            </svg>
            <div className="absolute text-center">
              <div className="font-mono text-3xl font-bold text-blue-scale-5 tabular-nums">
                {score !== null ? Math.round(score) : '—'}
              </div>
              <div className="text-xs text-on-surface-variant">/ 100</div>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="font-semibold text-on-surface">
              {score !== null
                ? `Urutan #${sub.priority_rank || 48} dari 1.248 usulan`
                : 'Data belum cukup untuk dianalisis'}
            </div>
            <div className="text-xs text-on-surface-variant">
              Tanggal hitung:{' '}
              <span className="font-mono">
                {analysis?.calculated_at ? new Date(analysis.calculated_at).toLocaleDateString('id-ID') : '20 Nov 2026'}
              </span>
            </div>
            <div className="text-xs text-on-surface-variant">
              Versi aturan bobot: <span className="font-mono font-semibold text-primary">{sub.rule_version}</span>
            </div>
          </div>
        </div>

        {/* Kartu Kualitas Data Terpisah */}
        <div className="lg:col-span-7 rounded-md border border-outline-variant bg-surface-container-lowest p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-on-surface">Kualitas Data (Terpisah dari Skor)</h2>
            <span className="font-mono text-lg font-bold text-primary tabular-nums">{sub.data_quality_pct}%</span>
          </div>
          <CompletenessMeter pct={sub.data_quality_pct} label="Tingkat Keterverifikasian & Ketersediaan Sumber" />
          <div className="rounded-DEFAULT border border-amber-300 bg-warning-container px-3.5 py-2.5 text-xs text-on-warning-container flex items-center gap-2">
            <Icon name="info" className="text-[18px] text-warning shrink-0" />
            <span>
              <strong>Nilai belum tersedia — tidak diasumsikan.</strong> Indikator yang belum memiliki bukti hanya ditandai dan tidak mengubah skor menjadi nol ataupun tinggi.
            </span>
          </div>
        </div>
      </div>

      {/* Penjelasan Sederhana (Ringkasan AI dari data terverifikasi dengan kutipan sumber) */}
      <details open className="rounded-md border border-outline-variant bg-surface-container-lowest p-5">
        <summary className="cursor-pointer list-none flex items-center justify-between text-base font-semibold text-on-surface">
          <span className="flex items-center gap-2">
            <Icon name="auto_awesome" className="text-[20px] text-info" />
            Penjelasan Sederhana (Ringkasan Berbasis Data Terverifikasi)
          </span>
          <Icon name="expand_more" className="text-[20px] lg:hidden" />
        </summary>
        <div className="mt-3 space-y-2 text-sm text-on-surface">
          {(analysis?.ai_summary || []).map((item: any, idx: number) => (
            <div key={idx} className="rounded-DEFAULT bg-surface-container-low p-3 flex flex-wrap items-baseline justify-between gap-2">
              <span>{item.text}</span>
              <span className="rounded-full bg-info-container px-2.5 py-0.5 text-xs font-semibold text-on-info-container shrink-0">
                [Sumber: {item.source}]
              </span>
            </div>
          ))}
        </div>
      </details>

      {/* Tabel Rincian Kontribusi Skor */}
      <details open className="rounded-md border border-outline-variant bg-surface-container-lowest p-5">
        <summary className="cursor-pointer list-none flex items-center justify-between text-base font-semibold text-on-surface">
          <span>Rincian Kontribusi Skor (5 Kriteria Resmi)</span>
          <Icon name="expand_more" className="text-[20px] lg:hidden" />
        </summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-surface-container-low border-b border-outline-variant text-xs font-semibold text-on-surface-variant">
              <tr>
                <th className="px-3 py-2.5">Kriteria</th>
                <th className="px-3 py-2.5">Bobot</th>
                <th className="px-3 py-2.5">Nilai Ternormalisasi</th>
                <th className="px-3 py-2.5">Kontribusi</th>
                <th className="px-3 py-2.5">Sumber Data</th>
                <th className="px-3 py-2.5">Status Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {(analysis?.details || []).map((d: any) => (
                <tr key={d.criterion_code}>
                  <td className="px-3 py-2.5 font-medium text-on-surface">{d.criterion_name}</td>
                  <td className="px-3 py-2.5 font-mono tabular-nums">{d.weight_pct}%</td>
                  <td className="px-3 py-2.5 font-mono tabular-nums">
                    {d.normalized_value !== null ? Number(d.normalized_value).toFixed(2).replace('.', ',') : (
                      <span className="text-warning font-sans text-xs">Belum tersedia</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 font-mono font-semibold text-blue-scale-5 tabular-nums">
                    {d.contribution !== null ? `+${Number(d.contribution).toFixed(1).replace('.', ',')}` : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-on-surface-variant">{d.source_label}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        d.verification_status === 'Terverifikasi'
                          ? 'bg-primary-container text-primary'
                          : d.verification_status === 'Belum Tersedia'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-info-container text-on-info-container'
                      }`}
                    >
                      {d.verification_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-surface-container-low border-t border-outline-variant font-semibold">
              <tr>
                <td className="px-3 py-2.5">Total Skor Urutan Pemeriksaan</td>
                <td className="px-3 py-2.5 font-mono">100%</td>
                <td className="px-3 py-2.5" />
                <td className="px-3 py-2.5 font-mono text-blue-scale-5 tabular-nums">
                  {score !== null ? Number(score).toFixed(1).replace('.', ',') : 'Belum cukup data'}
                </td>
                <td colSpan={2} className="px-3 py-2.5 text-xs font-normal text-on-surface-variant">
                  Alat bantu urutan pemeriksaan
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </details>

      {/* Action Buttons */}
      <div className="fixed bottom-16 inset-x-4 md:static flex gap-3 justify-end">
        <Link
          to={`/decisions/${sub.reference_code}`}
          className="flex-1 md:flex-none text-center rounded-DEFAULT border border-warning bg-warning-container px-4 py-2.5 text-sm font-semibold text-on-warning-container"
        >
          Kembalikan untuk Perbaikan
        </Link>
        <button
          type="button"
          onClick={handleAssignOrRequest}
          className="flex-1 md:flex-none rounded-DEFAULT bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-secondary"
        >
          {user?.role === 'admin' ? 'Tugaskan Verifikasi' : 'Ajukan Penugasan'}
        </button>
      </div>
    </div>
  );
}
