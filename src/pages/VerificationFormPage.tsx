import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api';
import { Icon, StatusChip, WarningBanner } from '../components/Shared';

const CRITERIA_LABELS = [
  ['ekonomi', 'Indikator Kondisi Ekonomi'],
  ['tanggungan', 'Beban Tanggungan'],
  ['hunian', 'Kondisi Tempat Tinggal'],
  ['kerentanan', 'Kerentanan Sesuai Program'],
  ['perubahan', 'Perubahan Kondisi Terverifikasi'],
] as const;

const CHECK_OPTIONS = ['Sesuai dengan berkas', 'Perlu klarifikasi', 'Belum tersedia'] as const;

export function VerificationFormPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();

  const [taskInfo, setTaskInfo] = useState<any>(null);
  const [inspectionType, setInspectionType] = useState<'Administrasi' | 'Lapangan'>('Lapangan');
  const [inspectionDate, setInspectionDate] = useState('2026-11-26');
  const [checks, setChecks] = useState<Record<string, string>>({
    ekonomi: 'Sesuai dengan berkas',
    tanggungan: 'Sesuai dengan berkas',
    hunian: 'Sesuai dengan berkas',
    kerentanan: 'Sesuai dengan berkas',
    perubahan: 'Perlu klarifikasi',
  });
  const [findings, setFindings] = useState('');
  const [validatorNotes, setValidatorNotes] = useState('');
  const [evidenceName, setEvidenceName] = useState('');
  const [needsRecheck, setNeedsRecheck] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch('/api/verifications').then((res) => {
      const found = (res.tasks || []).find((t: any) => String(t.task_id) === String(taskId));
      setTaskInfo(found || null);
    });
  }, [taskId]);

  const handleSubmit = async (saveOnly: boolean) => {
    setError('');
    if (!saveOnly && !findings.trim()) {
      setError('Temuan hasil pemeriksaan wajib diisi sebelum mengirim ke Validator.');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch(`/api/verifications/${taskId}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          inspection_type: inspectionType,
          inspection_date: inspectionDate,
          criteria_checks: checks,
          findings,
          validator_notes: validatorNotes,
          evidence_file_name: evidenceName || null,
          needs_recheck: needsRecheck,
          save_only: saveOnly,
        }),
      });
      navigate('/verifications');
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan hasil verifikasi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 pb-20 md:pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-on-surface">Form Hasil Verifikasi</h1>
          {taskInfo ? (
            <p className="mt-1 text-sm text-on-surface-variant">
              Usulan: <span className="font-mono font-semibold text-primary">{taskInfo.reference_code}</span> · {taskInfo.masked_name} · {taskInfo.region_name}
            </p>
          ) : null}
        </div>
        {taskInfo ? <StatusChip status={taskInfo.submission_status} /> : null}
      </div>

      {error ? <WarningBanner title="Periksa Input">{error}</WarningBanner> : null}

      <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-6">
        {/* Informasi Pemeriksaan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5">Jenis Pemeriksaan</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Administrasi', 'Lapangan'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setInspectionType(t)}
                  className={`rounded-DEFAULT border py-2 text-sm font-semibold ${
                    inspectionType === t
                      ? 'border-primary bg-primary-container text-primary'
                      : 'border-outline-variant bg-surface-container-low text-on-surface-variant'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="inspection-date" className="block text-sm font-semibold mb-1.5">Tanggal Pemeriksaan</label>
            <input
              id="inspection-date"
              type="date"
              value={inspectionDate}
              onChange={(e) => setInspectionDate(e.target.value)}
              className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-2 font-mono text-sm"
            />
          </div>
        </div>

        {/* Hasil per Kriteria */}
        <div className="space-y-3">
          <h2 className="text-base font-semibold">Hasil Pemeriksaan per Kriteria</h2>
          <div className="divide-y divide-outline-variant border border-outline-variant rounded-DEFAULT">
            {CRITERIA_LABELS.map(([code, label]) => (
              <div key={code} className="p-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
                <span className="text-sm font-medium text-on-surface">{label}</span>
                <div className="flex flex-wrap gap-3">
                  {CHECK_OPTIONS.map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                      <input
                        type="radio"
                        name={`check-${code}`}
                        checked={checks[code] === opt}
                        onChange={() => setChecks((p) => ({ ...p, [code]: opt }))}
                        className="accent-primary"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Temuan & Catatan */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="findings" className="block text-sm font-semibold mb-1.5">
              Temuan Lapangan / Pemeriksaan <span className="text-warning">*</span>
            </label>
            <textarea
              id="findings"
              rows={4}
              value={findings}
              onChange={(e) => setFindings(e.target.value)}
              placeholder="Tuliskan fakta kondisi objektif yang ditemukan di lapangan..."
              className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="validator-notes" className="block text-sm font-semibold mb-1.5">Catatan untuk Validator</label>
            <textarea
              id="validator-notes"
              rows={4}
              value={validatorNotes}
              onChange={(e) => setValidatorNotes(e.target.value)}
              placeholder="Catatan tambahan atau hal yang perlu perhatian khusus saat validasi..."
              className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3 text-sm"
            />
          </div>
        </div>

        {/* Upload Bukti */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">Unggah Bukti Verifikasi (Foto/Dokumen, maks. 5 MB)</label>
          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3.5 py-2 text-xs font-semibold hover:bg-surface-container">
              <Icon name="attach_file" className="text-[16px]" />
              Pilih File Bukti
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => setEvidenceName(e.target.files?.[0]?.name || '')}
              />
            </label>
            {evidenceName ? <span className="font-mono text-xs text-primary">{evidenceName}</span> : <span className="text-xs text-on-surface-variant">Belum ada file dipilih</span>}
          </div>
        </div>

        {/* Kotak centang amber */}
        <label className="flex items-start gap-2.5 rounded-md border border-amber-300 bg-warning-container p-3.5 text-sm text-on-warning-container cursor-pointer">
          <input
            type="checkbox"
            checked={needsRecheck}
            onChange={(e) => setNeedsRecheck(e.target.checked)}
            className="mt-1 accent-warning"
          />
          <div>
            <span className="font-semibold">Data tidak sesuai / perlu pemeriksaan ulang</span>
            <p className="text-xs mt-0.5">Centang opsi ini bila usulan perlu dikembalikan ke Operator untuk perbaikan data.</p>
          </div>
        </label>

        {/* Sticky Actions */}
        <div className="fixed bottom-16 inset-x-4 md:static flex gap-3 justify-end bg-surface-container-lowest pt-2 border-t border-outline-variant md:pt-4">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit(true)}
            className="flex-1 md:flex-none rounded-DEFAULT border border-primary px-5 py-2.5 text-sm font-semibold text-primary hover:bg-primary-container"
          >
            Simpan
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit(false)}
            className="flex-1 md:flex-none rounded-DEFAULT bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-secondary"
          >
            {submitting ? 'Mengirim...' : 'Kirim ke Validator'}
          </button>
        </div>
      </div>
    </div>
  );
}
