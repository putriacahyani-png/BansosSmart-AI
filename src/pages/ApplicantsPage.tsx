import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch, triggerDownload } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  BottomSheet,
  CompletenessMeter,
  Icon,
  PrincipleBanner,
  PriorityScoreBar,
  StatusChip,
} from '../components/Shared';
import { OFFICIAL_STATUS_LIST } from '../components/constants';

export function ApplicantsPage() {
  const { user, meta } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [regionId, setRegionId] = useState(searchParams.get('region_id') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [completeness, setCompleteness] = useState(searchParams.get('completeness') || '');
  const [duplicate, setDuplicate] = useState(searchParams.get('duplicate') || '');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 6, actualTotal: 0, displayTotal: 1248 });
  const [loading, setLoading] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [exportNote, setExportNote] = useState('');

  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setStatus(searchParams.get('status') || '');
    setCompleteness(searchParams.get('completeness') || '');
  }, [searchParams]);

  const loadData = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (regionId) params.set('region_id', regionId);
    if (status) params.set('status', status);
    if (completeness) params.set('completeness', completeness);
    if (duplicate) params.set('duplicate', duplicate);
    params.set('page', String(page));
    params.set('limit', '6');

    try {
      const res = await apiFetch(`/api/submissions?${params.toString()}`);
      setItems(res.items || []);
      setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [q, regionId, status, completeness, duplicate, page]);

  const handleExport = async () => {
    const res = await apiFetch('/api/exports/applicants', { method: 'POST' });
    triggerDownload(res.filename, res.content, res.mimeType);
    setExportNote('Daftar tersamar berhasil diekspor dan aktivitas telah dicatat ke audit log.');
  };

  const activeFilterCount = [regionId, status, completeness, duplicate, q].filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-on-surface">Data Calon Penerima & Status Usulan</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Daftar internal dengan nama tersamar. Urutan skor hanya membantu prioritas pemeriksaan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-col items-end">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-DEFAULT border border-outline-variant bg-white px-3.5 py-2 text-sm font-semibold text-on-surface hover:bg-surface-container-low"
            >
              <Icon name="download" className="text-[18px]" />
              Ekspor Daftar
            </button>
            <span className="mt-0.5 text-[11px] text-on-surface-variant">Ekspor tercatat di audit log</span>
          </div>

          {(user?.role === 'operator' || user?.role === 'admin') ? (
            <Link
              to="/submissions/new"
              className="inline-flex items-center gap-1.5 rounded-DEFAULT bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-secondary self-start"
            >
              <Icon name="person_add" className="text-[18px]" />
              Tambah Usulan
            </Link>
          ) : null}
        </div>
      </div>

      <PrincipleBanner />

      {exportNote ? (
        <div role="status" className="rounded-DEFAULT border border-blue-scale-2 bg-info-container px-4 py-2.5 text-xs font-medium text-on-info-container">
          {exportNote}
        </div>
      ) : null}

      {/* Search & Filter Bar (Desktop) */}
      <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-4 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-outline" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Cari kode referensi (mis. BS-2026-00802) atau wilayah..."
              aria-label="Cari kode referensi"
              className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-DEFAULT border border-outline-variant bg-white px-3.5 py-2 text-sm font-semibold text-on-surface"
          >
            <Icon name="filter_list" className="text-[18px]" />
            Filter ({activeFilterCount})
          </button>
        </div>

        <div className="hidden lg:grid lg:grid-cols-4 gap-3">
          <select
            aria-label="Filter Wilayah"
            value={regionId}
            onChange={(e) => {
              setPage(1);
              setRegionId(e.target.value);
            }}
            className="rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-2 text-sm"
          >
            <option value="">Semua Wilayah</option>
            {(meta?.regions || []).map((r: any) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>

          <select
            aria-label="Filter Status"
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-2 text-sm"
          >
            <option value="">Semua Status</option>
            {OFFICIAL_STATUS_LIST.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            aria-label="Filter Kelengkapan"
            value={completeness}
            onChange={(e) => {
              setPage(1);
              setCompleteness(e.target.value);
            }}
            className="rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-2 text-sm"
          >
            <option value="">Semua Kelengkapan</option>
            <option value="lengkap">Lengkap (≥ 90%)</option>
            <option value="kurang">Belum Lengkap (&lt; 90%)</option>
          </select>

          <select
            aria-label="Filter Potensi Duplikasi"
            value={duplicate}
            onChange={(e) => {
              setPage(1);
              setDuplicate(e.target.value);
            }}
            className="rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-2 text-sm"
          >
            <option value="">Semua Status Duplikasi</option>
            <option value="ya">Ada Potensi Duplikasi</option>
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-md border border-outline-variant bg-surface-container-lowest">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
              <tr>
                <th className="px-4 py-3">Kode Referensi</th>
                <th className="px-4 py-3">Nama (Tersamar)</th>
                <th className="px-4 py-3">Wilayah</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 w-36">Kelengkapan</th>
                <th className="px-4 py-3 w-44">Skor Prioritas</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-on-surface-variant">Memuat data usulan...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-on-surface-variant">Tidak ada usulan yang cocok dengan filter.</td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={row.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-primary whitespace-nowrap">
                      {row.reference_code}
                      {row.has_duplicate_flag ? (
                        <span className="ml-1.5 inline-flex items-center rounded-full bg-warning-container px-2 py-0.5 text-[10px] font-sans font-semibold text-on-warning-container">
                          Duplikasi?
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 font-medium text-on-surface">{row.masked_name}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{row.region_name}</td>
                    <td className="px-4 py-3"><StatusChip status={row.status} /></td>
                    <td className="px-4 py-3">
                      <CompletenessMeter pct={row.completeness_pct} label="" />
                    </td>
                    <td className="px-4 py-3">
                      <PriorityScoreBar score={row.priority_score} disabled={meta?.analysisEnabled === false} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/submissions/${row.reference_code}`}
                        className="inline-flex items-center rounded-DEFAULT border border-primary px-3 py-1 text-xs font-semibold text-primary hover:bg-primary-container"
                      >
                        Detail
                      </Link>
                      <Link
                        to={`/analysis/${row.reference_code}`}
                        className="inline-flex items-center rounded-DEFAULT bg-info-container px-2.5 py-1 text-xs font-semibold text-on-info-container hover:bg-blue-scale-1"
                      >
                        Skor
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="flex items-center justify-between border-t border-outline-variant bg-surface-container-low px-4 py-3 text-xs text-on-surface-variant">
          <span>
            Menampilkan {items.length > 0 ? (page - 1) * 6 + 1 : 0}–{(page - 1) * 6 + items.length} dari{' '}
            <strong className="font-mono text-on-surface">{pagination.displayTotal.toLocaleString('id-ID')}</strong> usulan
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-DEFAULT border border-outline-variant bg-white px-3 py-1 font-semibold disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={page * 6 >= pagination.actualTotal}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-DEFAULT border border-outline-variant bg-white px-3 py-1 font-semibold disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="space-y-3 md:hidden">
        {items.map((row) => (
          <div key={row.id} className="rounded-md border border-outline-variant bg-surface-container-lowest p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono text-sm font-semibold text-primary">{row.reference_code}</div>
                <div className="text-sm font-semibold text-on-surface">{row.masked_name}</div>
                <div className="text-xs text-on-surface-variant">{row.region_name}</div>
              </div>
              <StatusChip status={row.status} />
            </div>
            <CompletenessMeter pct={row.completeness_pct} />
            <div className="pt-1">
              <div className="text-xs font-medium text-on-surface-variant mb-1">Skor Urutan Pemeriksaan</div>
              <PriorityScoreBar score={row.priority_score} disabled={meta?.analysisEnabled === false} />
            </div>
            <div className="flex gap-2 pt-1">
              <Link
                to={`/submissions/${row.reference_code}`}
                className="flex-1 text-center rounded-DEFAULT bg-primary py-2 text-xs font-semibold text-on-primary"
              >
                Lihat Detail
              </Link>
              <Link
                to={`/analysis/${row.reference_code}`}
                className="flex-1 text-center rounded-DEFAULT border border-primary py-2 text-xs font-semibold text-primary"
              >
                Analisis Skor
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Filter Bottom Sheet */}
      <BottomSheet open={sheetOpen} title="Filter Daftar Usulan" onClose={() => setSheetOpen(false)}>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Wilayah</label>
            <select value={regionId} onChange={(e) => setRegionId(e.target.value)} className="w-full rounded-DEFAULT border border-outline-variant p-2 text-sm">
              <option value="">Semua Wilayah</option>
              {(meta?.regions || []).map((r: any) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-DEFAULT border border-outline-variant p-2 text-sm">
              <option value="">Semua Status</option>
              {OFFICIAL_STATUS_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Kelengkapan</label>
            <select value={completeness} onChange={(e) => setCompleteness(e.target.value)} className="w-full rounded-DEFAULT border border-outline-variant p-2 text-sm">
              <option value="">Semua</option>
              <option value="lengkap">Lengkap (≥ 90%)</option>
              <option value="kurang">Belum Lengkap (&lt; 90%)</option>
            </select>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setRegionId('');
                setStatus('');
                setCompleteness('');
                setDuplicate('');
                setSheetOpen(false);
              }}
              className="flex-1 rounded-DEFAULT border border-outline-variant py-2.5 text-sm font-semibold"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="flex-1 rounded-DEFAULT bg-primary py-2.5 text-sm font-semibold text-white"
            >
              Terapkan
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
