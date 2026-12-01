import React, { useEffect, useState } from 'react';
import { apiFetch, triggerDownload } from '../api';
import { Icon } from '../components/Shared';

export function AuditLogPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [q, setQ] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [exportMsg, setExportMsg] = useState('');

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (startDate) params.set('start_date', startDate);
    if (endDate) params.set('end_date', endDate);
    try {
      const res = await apiFetch(`/api/admin/audit-logs?${params.toString()}`);
      const items = res.logs || [];
      setLogs(items);
      if (!selected && items.length > 0) setSelected(items[0]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [q, startDate, endDate]);

  const handleExport = async () => {
    const res = await apiFetch('/api/exports/audit-logs', { method: 'POST' });
    triggerDownload(res.filename, res.content, res.mimeType);
    setExportMsg('Audit log berhasil diekspor dan aktivitas pengunduhan telah dicatat.');
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-on-surface">Audit Log Sistem</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-container px-3 py-0.5 text-xs font-semibold text-primary">
              <Icon name="lock" className="text-[14px]" />
              Log Tidak Dapat Diubah
            </span>
          </div>
          <p className="mt-1 text-sm text-on-surface-variant">
            Rekaman permanen seluruh aktivitas penting, perubahan bobot, pratinjau dokumen, dan keputusan resmi.
          </p>
        </div>

        <div className="flex flex-col items-end">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-DEFAULT border border-primary bg-white px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-container"
          >
            <Icon name="download" className="text-[18px]" />
            Ekspor Audit Log
          </button>
          <span className="mt-0.5 text-[11px] text-on-surface-variant">Hanya Admin/Auditor berizin · Ekspor dicatat</span>
        </div>
      </div>

      {exportMsg ? (
        <div role="status" className="rounded-DEFAULT border border-blue-scale-2 bg-info-container px-4 py-2.5 text-xs font-medium text-on-info-container">
          {exportMsg}
        </div>
      ) : null}

      {/* Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-md border border-outline-variant bg-surface-container-lowest p-4">
        <div className="md:col-span-2 relative">
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-outline" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari pengguna, aksi, kode objek, atau alasan..."
            aria-label="Cari audit log"
            className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <input
          type="date"
          aria-label="Tanggal mulai"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-2 font-mono text-sm"
        />
        <input
          type="date"
          aria-label="Tanggal akhir"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-2 font-mono text-sm"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Desktop Table */}
        <div className="hidden md:block lg:col-span-8 overflow-hidden rounded-md border border-outline-variant bg-surface-container-lowest">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-surface-container-low border-b border-outline-variant text-xs font-semibold text-on-surface-variant uppercase">
              <tr>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Aksi</th>
                <th className="px-4 py-3">Objek</th>
                <th className="px-4 py-3">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-on-surface-variant">Memuat audit log...</td></tr>
              ) : logs.map((l) => (
                <tr
                  key={l.id}
                  onClick={() => setSelected(l)}
                  className={`cursor-pointer transition-colors ${
                    selected?.id === l.id ? 'bg-primary-container/50' : 'hover:bg-surface-container-low'
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-on-surface">{l.user_name}</div>
                    <div className="text-xs text-on-surface-variant">{l.user_role}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">{l.action}</td>
                  <td className="px-4 py-3 font-mono text-xs">{l.object_id}</td>
                  <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">
                    {new Date(l.created_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Desktop Detail Perubahan Panel */}
        <div className="hidden md:block lg:col-span-4 rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-4 h-fit">
          <h2 className="text-base font-semibold border-b border-outline-variant pb-2">Detail Perubahan</h2>
          {selected ? (
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs text-on-surface-variant">Aksi & Objek</div>
                <div className="font-mono text-xs font-bold text-primary mt-0.5">
                  {selected.action} · {selected.object_type} ({selected.object_id})
                </div>
              </div>
              <div className="rounded-DEFAULT bg-surface-container-low p-3 space-y-1">
                <div className="text-xs font-semibold text-on-surface-variant">Nilai Sebelum</div>
                <div className="text-xs text-on-surface">{selected.before_value || 'Tidak ada nilai sebelumnya'}</div>
              </div>
              <div className="rounded-DEFAULT bg-info-container p-3 space-y-1">
                <div className="text-xs font-semibold text-on-info-container">Nilai Sesudah</div>
                <div className="text-xs text-on-info-container font-medium">{selected.after_value || 'Tercatat'}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-on-surface-variant">Alasan Tercatat</div>
                <p className="text-xs text-on-surface mt-1 leading-relaxed">{selected.reason}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-on-surface-variant">Pilih baris log untuk melihat detail sebelum/sesudah.</p>
          )}
        </div>

        {/* Mobile Accordion Cards */}
        <div className="space-y-2.5 md:hidden">
          {logs.map((l) => (
            <details key={l.id} className="rounded-md border border-outline-variant bg-surface-container-lowest p-3.5 text-xs">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-2">
                <div>
                  <div className="font-mono font-bold text-primary">{l.action} · {l.object_id}</div>
                  <div className="text-on-surface-variant mt-0.5">{l.user_name} ({l.user_role})</div>
                </div>
                <Icon name="expand_more" className="text-[18px]" />
              </summary>
              <div className="mt-3 space-y-2 border-t border-outline-variant pt-2.5">
                <div><strong>Sebelum:</strong> {l.before_value || '-'}</div>
                <div><strong>Sesudah:</strong> {l.after_value || '-'}</div>
                <div><strong>Alasan:</strong> {l.reason}</div>
                <div className="font-mono text-[11px] text-outline">{new Date(l.created_at).toLocaleString('id-ID')}</div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
