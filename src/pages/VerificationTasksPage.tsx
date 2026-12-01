import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { BottomSheet, Icon, PrincipleBanner, PriorityScoreBar, StatusChip } from '../components/Shared';

export function VerificationTasksPage() {
  const { meta } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [regionId, setRegionId] = useState('');
  const [sort, setSort] = useState<'priority' | 'due_date'>('priority');
  const [loading, setLoading] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (regionId) params.set('region_id', regionId);
    params.set('sort', sort);
    apiFetch(`/api/verifications?${params.toString()}`)
      .then((res) => setTasks(res.tasks || []))
      .finally(() => setLoading(false));
  }, [regionId, sort]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-on-surface">Daftar Tugas Verifikasi</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Urutan pemeriksaan disusun dari skor prioritas dan batas waktu penugasan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="lg:hidden inline-flex items-center gap-1.5 rounded-DEFAULT border border-outline-variant bg-white px-3.5 py-2 text-sm font-semibold"
        >
          <Icon name="filter_list" className="text-[18px]" />
          Filter & Urutkan
        </button>
      </div>

      <PrincipleBanner />

      {/* Desktop Filter Bar */}
      <div className="hidden lg:flex items-center gap-3 rounded-md border border-outline-variant bg-surface-container-lowest p-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-on-surface-variant">Urutkan:</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as any)}
            aria-label="Urutkan tugas"
            className="rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-1.5 text-sm"
          >
            <option value="priority">Prioritas Tertinggi & Wilayah</option>
            <option value="due_date">Batas Waktu Terdekat</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-on-surface-variant">Wilayah:</span>
          <select
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
            aria-label="Filter wilayah tugas"
            className="rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-1.5 text-sm"
          >
            <option value="">Semua Wilayah</option>
            {(meta?.regions || []).map((r: any) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-md border border-outline-variant bg-surface-container-lowest">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-surface-container-low border-b border-outline-variant text-xs font-semibold text-on-surface-variant uppercase">
            <tr>
              <th className="px-4 py-3">Kode Referensi</th>
              <th className="px-4 py-3">Nama (Tersamar)</th>
              <th className="px-4 py-3">Wilayah</th>
              <th className="px-4 py-3 w-40">Skor Prioritas</th>
              <th className="px-4 py-3">Batas Waktu</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-on-surface-variant">Memuat tugas verifikasi...</td></tr>
            ) : tasks.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-on-surface-variant">Tidak ada tugas verifikasi pada wilayah ini.</td></tr>
            ) : (
              tasks.map((t) => (
                <tr key={t.task_id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-3 font-mono font-semibold text-primary">{t.reference_code}</td>
                  <td className="px-4 py-3 font-medium">{t.masked_name}</td>
                  <td className="px-4 py-3 text-on-surface-variant">{t.region_name}</td>
                  <td className="px-4 py-3"><PriorityScoreBar score={t.priority_score} /></td>
                  <td className="px-4 py-3 font-mono text-xs">
                    <div>{t.due_date}</div>
                    {t.is_due_soon && t.task_status !== 'Selesai' ? (
                      <span className="mt-1 inline-block rounded-full bg-warning-container px-2 py-0.5 font-sans text-[11px] font-semibold text-on-warning-container">
                        Segera Jatuh Tempo
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3"><StatusChip status={t.submission_status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/verifications/${t.task_id}`}
                      className="inline-flex rounded-DEFAULT bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-secondary"
                    >
                      {t.task_status === 'Ditugaskan' ? 'Mulai Verifikasi' : t.task_status === 'Selesai' ? 'Lihat Hasil' : 'Lanjutkan'}
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Task Cards */}
      <div className="space-y-3 md:hidden">
        {tasks.map((t) => (
          <div key={t.task_id} className="rounded-md border border-outline-variant bg-surface-container-lowest p-4 space-y-3">
            <div className="flex justify-between items-start gap-2">
              <div>
                <div className="font-mono text-sm font-semibold text-primary">{t.reference_code}</div>
                <div className="font-semibold text-sm">{t.masked_name}</div>
                <div className="text-xs text-on-surface-variant">{t.region_name}</div>
              </div>
              {t.is_due_soon && t.task_status !== 'Selesai' ? (
                <span className="rounded-full bg-warning-container px-2.5 py-0.5 text-[11px] font-semibold text-on-warning-container">
                  Segera Jatuh Tempo
                </span>
              ) : null}
            </div>
            <PriorityScoreBar score={t.priority_score} />
            <div className="flex items-center justify-between text-xs text-on-surface-variant">
              <span>Batas: <strong className="font-mono">{t.due_date}</strong></span>
              <StatusChip status={t.submission_status} />
            </div>
            <Link
              to={`/verifications/${t.task_id}`}
              className="block w-full text-center rounded-DEFAULT bg-primary py-2.5 text-xs font-semibold text-white"
            >
              {t.task_status === 'Ditugaskan' ? 'Mulai Verifikasi' : 'Lanjutkan'}
            </Link>
          </div>
        ))}
      </div>

      <BottomSheet open={sheetOpen} title="Filter & Urutkan Tugas" onClose={() => setSheetOpen(false)}>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Urutkan</label>
            <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="w-full rounded-DEFAULT border border-outline-variant p-2 text-sm">
              <option value="priority">Prioritas Tertinggi & Wilayah</option>
              <option value="due_date">Batas Waktu</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Wilayah</label>
            <select value={regionId} onChange={(e) => setRegionId(e.target.value)} className="w-full rounded-DEFAULT border border-outline-variant p-2 text-sm">
              <option value="">Semua Wilayah</option>
              {(meta?.regions || []).map((r: any) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <button type="button" onClick={() => setSheetOpen(false)} className="w-full rounded-DEFAULT bg-primary py-2.5 text-sm font-semibold text-white">
            Terapkan
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
