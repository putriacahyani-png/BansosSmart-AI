import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  AuditConfirmModal,
  Icon,
  PrincipleBanner,
  PriorityScoreBar,
  StatusChip,
  WarningBanner,
} from '../components/Shared';

const DECISION_OPTIONS = [
  'Disetujui sesuai Proses Resmi',
  'Tidak Disetujui',
  'Ditunda',
  'Kembalikan untuk Perbaikan',
] as const;

export function DecisionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [decision, setDecision] = useState<string>('Disetujui sesuai Proses Resmi');
  const [reason, setReason] = useState('');
  const [officialRef, setOfficialRef] = useState('BA-DINSOS-LPG/2026/XI/042');
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/submissions/${id}`)
      .then((res) => {
        setData(res);
        if (res.decision) {
          setDecision(res.decision.decision);
          setReason(res.decision.reason);
          setOfficialRef(res.decision.official_ref);
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center text-sm text-on-surface-variant">Memuat halaman keputusan...</div>;
  if (!data) return <div className="p-8 text-center text-sm text-warning">Usulan tidak ditemukan.</div>;

  const { submission: sub, members, verificationResult, analysis, analysisEnabled } = data;

  const handlePreConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (reason.trim().length < 5) {
      setError('Alasan keputusan wajib diisi dengan jelas (minimal 5 karakter).');
      return;
    }
    if (officialRef.trim().length < 3) {
      setError('Referensi proses penetapan resmi wajib diisi.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    setSubmitting(true);
    try {
      await apiFetch(`/api/decisions/${sub.reference_code}`, {
        method: 'POST',
        body: JSON.stringify({ decision, reason, official_ref: officialRef }),
      });
      setConfirmOpen(false);
      navigate(`/submissions/${sub.reference_code}`);
    } catch (err: any) {
      setError(err.message || 'Gagal mencatat keputusan.');
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 pb-20 md:pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-on-surface">Keputusan dan Alasan Validator</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Kode Referensi: <span className="font-mono font-semibold text-primary">{sub.reference_code}</span> · {sub.masked_name} · {sub.region_name}
          </p>
        </div>
        <StatusChip status={sub.status} />
      </div>

      {/* Banners */}
      <div className="space-y-2">
        <div role="status" className="flex items-center gap-2.5 rounded-md border border-primary bg-primary-container px-4 py-3 text-sm font-semibold text-on-primary-container">
          <Icon name="gavel" className="text-[20px] text-primary shrink-0" />
          Anda tidak wajib mengikuti rekomendasi sistem. Keputusan akhir berada di tangan pejabat berwenang.
        </div>
        <PrincipleBanner />
      </div>

      {error ? <WarningBanner title="Data Keputusan Belum Lengkap">{error}</WarningBanner> : null}

      {/* 3 Columns Comparison (Desktop) / Accordions (Mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <details open className="rounded-md border border-outline-variant bg-surface-container-lowest p-4">
          <summary className="cursor-pointer list-none font-semibold text-sm text-primary flex items-center justify-between">
            <span>1. Ringkasan Data Usulan</span>
            <Icon name="expand_more" className="lg:hidden text-[18px]" />
          </summary>
          <div className="mt-3 space-y-2 text-xs text-on-surface">
            <div><span className="text-on-surface-variant">Wilayah:</span> {sub.region_name} ({sub.district_name})</div>
            <div><span className="text-on-surface-variant">Kelengkapan Data:</span> <strong className="font-mono">{sub.completeness_pct}%</strong></div>
            <div><span className="text-on-surface-variant">Anggota Keluarga:</span> {members.length} orang tercatat</div>
            <div><span className="text-on-surface-variant">Potensi Duplikasi:</span> {sub.has_duplicate_flag ? 'Ada penanda (perlu tinjauan)' : 'Tidak terdeteksi'}</div>
          </div>
        </details>

        <details open className="rounded-md border border-outline-variant bg-surface-container-lowest p-4">
          <summary className="cursor-pointer list-none font-semibold text-sm text-primary flex items-center justify-between">
            <span>2. Hasil Verifikasi Petugas</span>
            <Icon name="expand_more" className="lg:hidden text-[18px]" />
          </summary>
          <div className="mt-3 space-y-2 text-xs text-on-surface">
            {verificationResult ? (
              <>
                <div><span className="text-on-surface-variant">Jenis & Tanggal:</span> {verificationResult.inspection_type} ({verificationResult.inspection_date})</div>
                <div><span className="text-on-surface-variant">Temuan:</span> {verificationResult.findings}</div>
                <div><span className="text-on-surface-variant">Catatan Validator:</span> {verificationResult.validator_notes}</div>
              </>
            ) : (
              <p className="text-warning">Belum tersedia hasil verifikasi lapangan/administrasi.</p>
            )}
          </div>
        </details>

        <details open className="rounded-md border border-outline-variant bg-surface-container-lowest p-4">
          <summary className="cursor-pointer list-none font-semibold text-sm text-primary flex items-center justify-between">
            <span>3. Rekomendasi Analisis Sistem</span>
            <Icon name="expand_more" className="lg:hidden text-[18px]" />
          </summary>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">Aturan Aktif:</span>
              <span className="font-mono font-semibold text-primary">{sub.rule_version}</span>
            </div>
            <PriorityScoreBar score={sub.priority_score} disabled={!analysisEnabled} />
            <div className="pt-1 space-y-1 text-on-surface-variant">
              {(analysis?.details || []).slice(0, 3).map((d: any) => (
                <div key={d.criterion_code} className="flex justify-between">
                  <span className="truncate">{d.criterion_name}</span>
                  <span className="font-mono text-blue-scale-5">{d.contribution !== null ? `+${d.contribution}` : '—'}</span>
                </div>
              ))}
            </div>
          </div>
        </details>
      </div>

      {/* Form Keputusan */}
      <form onSubmit={handlePreConfirm} className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
        <h2 className="text-base font-semibold text-on-surface">Penetapan Keputusan Resmi</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {DECISION_OPTIONS.map((opt) => (
            <label
              key={opt}
              className={`flex items-center gap-2 rounded-DEFAULT border p-3 text-sm font-medium cursor-pointer transition-colors ${
                decision === opt
                  ? 'border-primary bg-primary-container text-on-primary-container font-semibold'
                  : 'border-outline-variant bg-surface-container-low text-on-surface'
              }`}
            >
              <input
                type="radio"
                name="decision"
                checked={decision === opt}
                onChange={() => setDecision(opt)}
                className="accent-primary"
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <label htmlFor="decision-reason" className="block text-sm font-semibold mb-1.5">
              Alasan Keputusan <span className="text-warning">*</span>
            </label>
            <textarea
              id="decision-reason"
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tuliskan dasar pertimbangan keputusan sesuai hasil verifikasi dan pedoman resmi program..."
              className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="official-ref" className="block text-sm font-semibold mb-1.5">
              Referensi Proses Penetapan Resmi <span className="text-warning">*</span>
            </label>
            <input
              id="official-ref"
              type="text"
              required
              value={officialRef}
              onChange={(e) => setOfficialRef(e.target.value)}
              className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-2.5 font-mono text-sm"
            />
            <p className="mt-1 text-xs text-on-surface-variant">Nomor berita acara / surat keputusan penetapan resmi.</p>
          </div>
        </div>

        <div className="fixed bottom-16 inset-x-4 md:static flex justify-end">
          <button
            type="submit"
            disabled={!['validator', 'admin'].includes(user?.role || '')}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-DEFAULT bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary hover:bg-secondary disabled:opacity-50"
          >
            <Icon name="verified_user" className="text-[18px]" />
            Catat Keputusan
          </button>
        </div>
      </form>

      <AuditConfirmModal
        open={confirmOpen}
        title="Konfirmasi Pencatatan Audit Log Keputusan"
        decisionLabel={`${decision} (${officialRef})`}
        officerName={`${user?.name} (${user?.roleLabel})`}
        reason={reason}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSave}
        submitting={submitting}
      />
    </div>
  );
}
