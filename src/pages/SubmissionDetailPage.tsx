import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  CompletenessMeter,
  Icon,
  PrincipleBanner,
  PriorityScoreBar,
  ProcessStepper,
  StatusChip,
  WarningBanner,
} from '../components/Shared';

type TabKey = 'ringkasan' | 'keluarga' | 'dokumen' | 'analisis' | 'verifikasi' | 'riwayat';

export function SubmissionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState<TabKey>('ringkasan');
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');
  const [previewDoc, setPreviewDoc] = useState<any>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/submissions/${id}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <div className="p-8 text-center text-sm text-on-surface-variant">Memuat detail usulan...</div>;
  if (!data) return <div className="p-8 text-center text-sm text-warning">Data usulan tidak ditemukan.</div>;

  const { submission: sub, members, documents, analysis, verificationTask, verificationResult, decision, duplicateReviews, historyLogs, analysisEnabled } = data;

  const handleAssign = async () => {
    if (user?.role === 'admin') {
      await apiFetch(`/api/submissions/${sub.reference_code}/assign`, { method: 'POST', body: JSON.stringify({}) });
      setActionMsg('Tugas verifikasi berhasil ditugaskan kepada Petugas Lapangan dan dicatat di audit log.');
      await load();
    } else {
      const res = await apiFetch(`/api/submissions/${sub.reference_code}/request-assignment`, { method: 'POST' });
      setActionMsg(res.message);
    }
  };

  const handleDuplicateReview = async (status: 'Duplikat' | 'Bukan Duplikat') => {
    await apiFetch(`/api/submissions/${sub.reference_code}/duplicate-review`, {
      method: 'POST',
      body: JSON.stringify({ status, notes: `Ditandai sebagai ${status} setelah peninjauan manual petugas.` }),
    });
    setActionMsg(`Potensi duplikasi ditandai "${status}" dan tercatat di audit log.`);
    await load();
  };

  const handleSafePreview = async (docId: number) => {
    const res = await apiFetch(`/api/documents/${docId}/preview`);
    setPreviewDoc(res);
  };

  const handleReupload = async (docType: string) => {
    await apiFetch(`/api/submissions/${sub.reference_code}/documents`, {
      method: 'POST',
      body: JSON.stringify({
        doc_type: docType,
        file_name: `reupload_${sub.reference_code.toLowerCase()}.pdf`,
        file_size: 480000,
      }),
    });
    setActionMsg(`Dokumen ${docType} berhasil diunggah ulang.`);
    await load();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/applicants')}
            className="inline-flex items-center gap-1 rounded-DEFAULT border border-outline-variant bg-white px-3 py-1.5 text-xs font-semibold hover:bg-surface-container-low"
          >
            <Icon name="arrow_back" className="text-[16px]" />
            Kembali
          </button>
          <span className="font-mono text-xl font-bold text-primary">{sub.reference_code}</span>
          <span className="text-base font-semibold text-on-surface">{sub.masked_name}</span>
          <StatusChip status={sub.status} />
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to={`/analysis/${sub.reference_code}`}
            className="inline-flex items-center gap-1.5 rounded-DEFAULT border border-primary px-3.5 py-2 text-xs font-semibold text-primary hover:bg-primary-container"
          >
            <Icon name="analytics" className="text-[16px]" />
            Rekomendasi Analisis
          </Link>

          {user?.role === 'admin' ? (
            <button
              type="button"
              onClick={handleAssign}
              className="inline-flex items-center gap-1.5 rounded-DEFAULT bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:bg-secondary"
            >
              <Icon name="assignment_ind" className="text-[16px]" />
              Tugaskan Verifikasi
            </button>
          ) : (user?.role === 'validator' || user?.role === 'operator') ? (
            <button
              type="button"
              onClick={handleAssign}
              className="inline-flex items-center gap-1.5 rounded-DEFAULT bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:bg-secondary"
            >
              <Icon name="forward_to_inbox" className="text-[16px]" />
              Ajukan Penugasan
            </button>
          ) : null}

          {(user?.role === 'validator' || user?.role === 'admin') ? (
            <Link
              to={`/decisions/${sub.reference_code}`}
              className="inline-flex items-center gap-1.5 rounded-DEFAULT bg-secondary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary"
            >
              <Icon name="gavel" className="text-[16px]" />
              Catat Keputusan
            </Link>
          ) : null}
        </div>
      </div>

      {/* 7 Stage Stepper */}
      <ProcessStepper currentStage={sub.current_stage} />

      <PrincipleBanner />

      {actionMsg ? (
        <div role="status" className="rounded-DEFAULT border border-blue-scale-2 bg-info-container px-4 py-2.5 text-sm text-on-info-container">
          {actionMsg}
        </div>
      ) : null}

      {sub.has_duplicate_flag ? (
        <WarningBanner icon="content_copy" title="Potensi Duplikasi Terdeteksi">
          <p>
            Mungkin data ganda — perlu ditinjau petugas, bukan alasan otomatis menolak.
            {duplicateReviews[0] ? ` (Kecocokan: ${duplicateReviews[0].matched_reference_code} — ${duplicateReviews[0].similarity_reason})` : ''}
          </p>
          {duplicateReviews[0]?.status === 'Menunggu' ? (
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleDuplicateReview('Bukan Duplikat')}
                className="rounded-DEFAULT bg-white border border-amber-400 px-3 py-1 text-xs font-semibold text-on-warning-container hover:bg-amber-50"
              >
                Tandai Bukan Duplikat
              </button>
              <button
                type="button"
                onClick={() => handleDuplicateReview('Duplikat')}
                className="rounded-DEFAULT bg-warning px-3 py-1 text-xs font-semibold text-white hover:opacity-90"
              >
                Konfirmasi Duplikat
              </button>
            </div>
          ) : duplicateReviews[0] ? (
            <div className="mt-1 text-xs font-semibold">Status Peninjauan: {duplicateReviews[0].status}</div>
          ) : null}
        </WarningBanner>
      ) : null}

      {/* Scrollable Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-outline-variant pb-1 no-scrollbar" role="tablist">
        {(
          [
            ['ringkasan', 'Ringkasan'],
            ['keluarga', `Data Keluarga (${members.length})`],
            ['dokumen', `Dokumen (${documents.length})`],
            ['analisis', 'Analisis Skor'],
            ['verifikasi', 'Verifikasi'],
            ['riwayat', `Riwayat (${historyLogs.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`whitespace-nowrap rounded-t-DEFAULT px-4 py-2 text-sm font-semibold transition-colors ${
              tab === key
                ? 'border-b-2 border-primary text-primary bg-primary-container/40'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'ringkasan' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
              <h2 className="text-base font-semibold text-on-surface">Kualitas dan Kelengkapan Data</h2>
              <CompletenessMeter pct={sub.completeness_pct} label="Kelengkapan Berkas & Kolom Wajib" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2">
                <div className="rounded-DEFAULT bg-surface-container-low p-3">
                  <div className="text-xs text-on-surface-variant">Wilayah</div>
                  <div className="font-medium mt-0.5">{sub.region_name} · {sub.district_name} · {sub.village_name}</div>
                </div>
                <div className="rounded-DEFAULT bg-surface-container-low p-3">
                  <div className="text-xs text-on-surface-variant">Program & Periode</div>
                  <div className="font-medium mt-0.5">{sub.program_name}</div>
                </div>
              </div>
              {sub.missing_items?.length > 0 ? (
                <div className="rounded-DEFAULT border border-amber-300 bg-warning-container p-3 text-xs text-on-warning-container space-y-1">
                  <div className="font-semibold">Item Belum Tersedia (Tidak Diasumsikan):</div>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {sub.missing_items.map((m: string, idx: number) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
              <h2 className="text-base font-semibold text-on-surface">Daftar Dokumen Lampiran</h2>
              {documents.length === 0 ? (
                <p className="text-sm text-warning">Belum tersedia — perlu pengunggahan dokumen oleh Operator.</p>
              ) : (
                <div className="divide-y divide-outline-variant">
                  {documents.map((d: any) => (
                    <div key={d.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-medium text-on-surface">{d.doc_type}</div>
                        <div className="text-xs font-mono text-on-surface-variant">{d.file_name}</div>
                        {d.error_message ? <div className="text-xs text-warning mt-0.5">{d.error_message}</div> : null}
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            d.verification_status === 'Terverifikasi'
                              ? 'bg-primary-container text-primary'
                              : d.verification_status === 'Perlu Unggah Ulang'
                                ? 'bg-warning-container text-on-warning-container'
                                : 'bg-info-container text-on-info-container'
                          }`}
                        >
                          {d.verification_status}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSafePreview(d.id)}
                          className="inline-flex items-center gap-1 rounded-DEFAULT border border-outline-variant px-2.5 py-1 text-xs font-semibold hover:bg-surface-container-low"
                        >
                          <Icon name="visibility" className="text-[15px]" />
                          Pratinjau Aman
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right column: 5-criteria Score Summary Card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-on-surface">Skor Prioritas Pemeriksaan</h2>
                <span className="rounded-full bg-slate-container px-2.5 py-0.5 font-mono text-xs font-semibold text-on-slate-container">
                  Aturan {sub.rule_version}
                </span>
              </div>

              <PriorityScoreBar score={sub.priority_score} disabled={!analysisEnabled} />

              <div className="space-y-2 border-t border-outline-variant pt-3">
                <div className="text-xs font-semibold text-on-surface-variant">Kontribusi 5 Kriteria Resmi:</div>
                {(analysis?.details || []).map((det: any) => (
                  <div key={det.criterion_code} className="flex items-center justify-between text-xs gap-2">
                    <span className="text-on-surface truncate">
                      {det.criterion_name} ({det.weight_pct}%)
                    </span>
                    <span className="font-mono font-semibold text-blue-scale-5 shrink-0">
                      {det.contribution !== null ? `+${Number(det.contribution).toFixed(1)}` : 'Belum tersedia'}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                to={`/analysis/${sub.reference_code}`}
                className="block w-full text-center rounded-DEFAULT bg-info-container py-2 text-xs font-semibold text-on-info-container hover:bg-blue-scale-1"
              >
                Buka Rincian & Penjelasan Lengkap →
              </Link>
            </div>

            {decision ? (
              <div className="rounded-md border-2 border-primary bg-surface-container-lowest p-5 space-y-2">
                <div className="text-xs font-semibold text-primary">Keputusan Tercatat</div>
                <StatusChip status={decision.decision} />
                <p className="text-sm text-on-surface mt-1">{decision.reason}</p>
                <div className="text-xs text-on-surface-variant font-mono">
                  Ref: {decision.official_ref} · Oleh {decision.approver_name}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {tab === 'keluarga' ? (
        <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5">
          <h2 className="text-base font-semibold mb-3">Anggota Keluarga Tercatat</h2>
          <div className="divide-y divide-outline-variant text-sm">
            {members.map((m: any) => (
              <div key={m.id} className="py-2.5 flex justify-between gap-4">
                <div>
                  <span className="font-semibold">{m.relation}</span> · Usia <span className="font-mono">{m.age}</span> tahun
                </div>
                <span className="text-on-surface-variant">{m.condition_indicator}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'dokumen' ? (
        <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold">Berkas Pendukung Privat</h2>
            {(user?.role === 'operator' || user?.role === 'admin') ? (
              <button
                type="button"
                onClick={() => handleReupload('Kartu Keluarga')}
                className="rounded-DEFAULT bg-primary px-3 py-1.5 text-xs font-semibold text-white"
              >
                Unggah Susulan / Perbaikan
              </button>
            ) : null}
          </div>
          {documents.map((d: any) => (
            <div key={d.id} className="rounded-DEFAULT border border-outline-variant p-3 flex flex-wrap justify-between items-center gap-2">
              <div>
                <div className="font-semibold text-sm">{d.doc_type}</div>
                <div className="font-mono text-xs text-on-surface-variant">{d.file_name}</div>
                {d.error_message ? <div className="text-xs text-warning mt-1">{d.error_message}</div> : null}
              </div>
              <div className="flex items-center gap-2">
                {d.verification_status === 'Perlu Unggah Ulang' ? (
                  <button
                    type="button"
                    onClick={() => handleReupload(d.doc_type)}
                    className="rounded-DEFAULT bg-warning px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Unggah Ulang
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleSafePreview(d.id)}
                  className="rounded-DEFAULT border border-outline-variant px-3 py-1.5 text-xs font-semibold"
                >
                  Pratinjau Aman
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'analisis' ? (
        <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
          <h2 className="text-base font-semibold">Ringkasan Analisis Skor ({sub.rule_version})</h2>
          <p className="text-sm text-on-surface-variant">
            Untuk rincian lengkap tabel kontribusi dan kualitas data terpisah, buka halaman Rekomendasi Analisis.
          </p>
          <Link to={`/analysis/${sub.reference_code}`} className="inline-flex items-center gap-1 rounded-DEFAULT bg-primary px-4 py-2 text-sm font-semibold text-white">
            Buka Halaman Rekomendasi Analisis
          </Link>
        </div>
      ) : null}

      {tab === 'verifikasi' ? (
        <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
          <h2 className="text-base font-semibold">Status Tugas & Hasil Verifikasi</h2>
          {verificationTask ? (
            <div className="space-y-2 text-sm">
              <div>Petugas: <strong>{verificationTask.assigned_to_name}</strong> · Status Tugas: <StatusChip status={verificationTask.status === 'Ditugaskan' ? 'Menunggu Verifikasi' : verificationTask.status === 'Selesai' ? 'Menunggu Validasi' : verificationTask.status} /></div>
              <div>Batas Waktu: <span className="font-mono">{verificationTask.due_date}</span></div>
              {verificationResult ? (
                <div className="rounded-DEFAULT bg-surface-container-low p-3 space-y-1 mt-2">
                  <div className="font-semibold">Hasil Pemeriksaan ({verificationResult.inspection_type} — {verificationResult.inspection_date})</div>
                  <p>{verificationResult.findings}</p>
                  <div className="text-xs text-on-surface-variant">Catatan untuk Validator: {verificationResult.validator_notes}</div>
                </div>
              ) : (user?.role === 'verifikator' || user?.role === 'admin') ? (
                <Link to={`/verifications/${verificationTask.id}`} className="inline-flex rounded-DEFAULT bg-primary px-3.5 py-2 text-xs font-semibold text-white">
                  Isi Form Hasil Verifikasi
                </Link>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-on-surface-variant">Belum ada penugasan verifikasi untuk usulan ini.</p>
          )}
        </div>
      ) : null}

      {tab === 'riwayat' ? (
        <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5">
          <h2 className="text-base font-semibold mb-3">Riwayat Perubahan & Audit</h2>
          {historyLogs.length === 0 ? (
            <p className="text-sm text-on-surface-variant">Belum ada entri riwayat tambahan untuk kode ini.</p>
          ) : (
            <div className="space-y-3">
              {historyLogs.map((h: any) => (
                <div key={h.id} className="rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3 text-xs space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>{h.action} — {h.user_name} ({h.user_role})</span>
                    <span className="font-mono text-outline">{new Date(h.created_at).toLocaleString('id-ID')}</span>
                  </div>
                  {h.after_value ? <div>Perubahan: {h.before_value || '-'} → <strong>{h.after_value}</strong></div> : null}
                  <div className="text-on-surface-variant">Alasan: {h.reason}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Safe Preview Modal */}
      {previewDoc ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3 shadow-xl">
            <div className="flex justify-between items-center border-b border-outline-variant pb-2">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <Icon name="lock" className="text-primary text-[18px]" />
                Pratinjau Aman Dokumen
              </h3>
              <button type="button" onClick={() => setPreviewDoc(null)} className="text-xs font-semibold text-primary">Tutup</button>
            </div>
            <div className="rounded-DEFAULT bg-surface-container-low p-4 text-center space-y-2 border border-dashed border-outline-variant">
              <Icon name="description" className="text-[40px] text-primary" />
              <div className="font-semibold text-sm">{previewDoc.doc_type}</div>
              <div className="font-mono text-xs text-on-surface-variant">{previewDoc.file_name}</div>
              <div className="text-xs text-info">{previewDoc.preview_note}</div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
