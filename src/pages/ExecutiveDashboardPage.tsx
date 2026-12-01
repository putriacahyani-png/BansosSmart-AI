import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { apiFetch, triggerDownload } from '../api';
import { Icon, KpiCard, PrincipleBanner } from '../components/Shared';

const LAMPUNG_MAP_SHAPES = [
  {
    name: 'Kab. Pringsewu',
    d: 'M 40 90 L 115 70 L 130 140 L 55 155 Z',
    labelX: 82,
    labelY: 118,
  },
  {
    name: 'Kab. Pesawaran',
    d: 'M 115 70 L 185 85 L 180 185 L 105 190 L 130 140 Z',
    labelX: 150,
    labelY: 138,
  },
  {
    name: 'Kota Bandar Lampung',
    d: 'M 185 85 L 240 105 L 235 165 L 180 160 Z',
    labelX: 210,
    labelY: 130,
  },
  {
    name: 'Kota Metro',
    d: 'M 195 35 L 250 35 L 255 85 L 195 85 Z',
    labelX: 225,
    labelY: 62,
  },
  {
    name: 'Kab. Lampung Selatan',
    d: 'M 240 105 L 340 85 L 355 205 L 235 195 L 235 165 Z',
    labelX: 295,
    labelY: 148,
  },
];

function getBlueFill(total: number) {
  if (total >= 400) return '#1E3A8A';
  if (total >= 300) return '#1D4ED8';
  if (total >= 200) return '#3B82F6';
  if (total >= 150) return '#93C5FD';
  return '#DBEAFE';
}

export function ExecutiveDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [selectedRegion, setSelectedRegion] = useState<any>(null);
  const [filterRegion, setFilterRegion] = useState('');
  const [exportMsg, setExportMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/dashboard/executive')
      .then((res) => {
        setData(res);
        setSelectedRegion(res.regionalStats?.[0] || null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (type: 'executive-pdf' | 'executive-excel') => {
    const res = await apiFetch(`/api/exports/${type}`, { method: 'POST' });
    triggerDownload(res.filename, res.content, res.mimeType);
    setExportMsg(`Laporan (${res.filename}) berhasil diunduh dan tercatat di audit log.`);
  };

  if (loading) return <div className="p-8 text-center text-sm text-on-surface-variant">Memuat Ringkasan Dashboard Pimpinan...</div>;
  if (!data) return null;

  const { kpis, regionalStats, stageDurations, totalDurationDays, decisionSummary, duplicateSummary } = data;
  const filteredRegions = filterRegion
    ? regionalStats.filter((r: any) => r.name === filterRegion)
    : regionalStats;

  const stackedData = {
    labels: filteredRegions.map((r: any) => r.name),
    datasets: [
      {
        label: 'Disetujui sesuai Proses Resmi',
        data: filteredRegions.map((r: any) => r.approved),
        backgroundColor: '#1E3A8A',
      },
      {
        label: 'Dalam Proses Verifikasi/Validasi',
        data: filteredRegions.map((r: any) => r.inProgress),
        backgroundColor: '#3B82F6',
      },
      {
        label: 'Perlu Perbaikan / Ditunda',
        data: filteredRegions.map((r: any) => r.returned),
        backgroundColor: '#93C5FD',
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-on-surface">Ringkasan Dashboard Pimpinan</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Pemantauan kinerja proses, kepatuhan dokumentasi, dan statistik wilayah Provinsi Lampung.
          </p>
        </div>

        <div className="flex flex-col items-end gap-1">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleDownload('executive-pdf')}
              className="inline-flex items-center gap-1.5 rounded-DEFAULT border border-primary bg-white px-3.5 py-2 text-xs font-semibold text-primary hover:bg-primary-container"
            >
              <Icon name="picture_as_pdf" className="text-[16px]" />
              Unduh Laporan (PDF)
            </button>
            <button
              type="button"
              onClick={() => handleDownload('executive-excel')}
              className="inline-flex items-center gap-1.5 rounded-DEFAULT bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-secondary"
            >
              <Icon name="table_view" className="text-[16px]" />
              Unduh Laporan (Excel)
            </button>
          </div>
          <span className="text-[11px] text-on-surface-variant">
            Akses terbatas Pimpinan & Admin; setiap pengunduhan tercatat di audit log.
          </span>
        </div>
      </div>

      {/* 2 Mandatory Banners */}
      <div className="space-y-2">
        <PrincipleBanner />
        <div role="status" className="flex items-center gap-2.5 rounded-md border border-primary bg-primary-container px-4 py-2.5 text-sm font-semibold text-on-primary-container">
          <Icon name="shield" className="text-[20px] text-primary shrink-0" />
          Hanya data agregat. Identitas individu tidak ditampilkan.
        </div>
      </div>

      {exportMsg ? (
        <div role="status" className="rounded-DEFAULT border border-blue-scale-2 bg-info-container px-4 py-2.5 text-xs font-medium text-on-info-container">
          {exportMsg}
        </div>
      ) : null}

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-md border border-outline-variant bg-surface-container-lowest p-4 text-sm">
        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1">Program</label>
          <input type="text" readOnly value="Bantuan Sosial Contoh — Periode 2026" className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-1.5 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1">Periode</label>
          <input type="text" readOnly value="Triwulan I 2026 (Berjalan)" className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-1.5 text-xs" />
        </div>
        <div>
          <label htmlFor="exec-region-filter" className="block text-xs font-semibold text-on-surface-variant mb-1">Filter Wilayah</label>
          <select
            id="exec-region-filter"
            value={filterRegion}
            onChange={(e) => setFilterRegion(e.target.value)}
            className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-1.5 text-xs"
          >
            <option value="">Seluruh Wilayah Lampung (5 Kab/Kota)</option>
            {regionalStats.map((r: any) => (
              <option key={r.id} value={r.name}>{r.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 KPI Cards (Snap scroll on mobile) */}
      <div className="flex gap-3 overflow-x-auto pb-2 snap-x no-scrollbar md:grid md:grid-cols-4 md:overflow-visible">
        <KpiCard label="Kelengkapan Data Wajib" value={`${kpis.kelengkapanDataWajibPct.toString().replace('.', ',')}%`} caption="Target pilot: ≥ 90%" icon="task_alt" />
        <KpiCard label="Usulan Diproses via Sistem" value={kpis.usulanDiproses.toLocaleString('id-ID')} caption="Agregat 5 Kab/Kota" icon="analytics" />
        <KpiCard label="Rekomendasi dengan Alasan Tampil" value={`${kpis.rekomendasiDenganAlasanPct}%`} caption="Sesuai target explainability" icon="fact_check" />
        <KpiCard label="Keputusan Tercatat" value={kpis.keputusanTercatat.toLocaleString('id-ID')} caption="Dengan alasan & referensi" icon="gavel" />
      </div>

      {/* Choropleth Map + Stacked Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Peta Agregat Provinsi Lampung</h2>
            <span className="text-xs text-on-surface-variant">Klik wilayah untuk detail</span>
          </div>

          <svg
            viewBox="0 0 400 230"
            role="img"
            aria-label="Peta choropleth agregat usulan per kabupaten/kota Provinsi Lampung"
            className="w-full h-60 rounded-DEFAULT border border-outline-variant bg-surface-container-low"
          >
            {LAMPUNG_MAP_SHAPES.map((shape) => {
              const stat = regionalStats.find((r: any) => r.name === shape.name);
              const total = stat?.total || 128;
              const isSelected = selectedRegion?.name === shape.name;
              return (
                <g
                  key={shape.name}
                  onClick={() => setSelectedRegion(stat)}
                  className="cursor-pointer transition-opacity hover:opacity-90"
                >
                  <path
                    d={shape.d}
                    fill={getBlueFill(total)}
                    stroke={isSelected ? '#0F172A' : '#FFFFFF'}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <text
                    x={shape.labelX}
                    y={shape.labelY}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill={total >= 200 ? '#FFFFFF' : '#0F172A'}
                  >
                    {total}
                  </text>
                </g>
              );
            })}
          </svg>

          {selectedRegion ? (
            <div className="rounded-DEFAULT border border-blue-scale-2 bg-info-container p-3 text-xs flex flex-wrap justify-between gap-2 text-on-info-container">
              <span><strong>{selectedRegion.name}</strong> · Total Agregat: <strong className="font-mono">{selectedRegion.total}</strong></span>
              <span>Progres Verifikasi: <strong className="font-mono">{selectedRegion.verificationProgressPct}%</strong></span>
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-6 rounded-md border border-outline-variant bg-surface-container-lowest p-5">
          <h2 className="text-base font-semibold mb-3">Status Usulan per Wilayah</h2>
          <div className="h-72" role="img" aria-label="Grafik batang bertumpuk status usulan per wilayah">
            <Bar
              data={stackedData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: { x: { stacked: true }, y: { stacked: true } },
              }}
            />
          </div>
        </div>
      </div>

      {/* Verification Progress + Stage Duration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
          <h2 className="text-base font-semibold">Progres Verifikasi per Wilayah</h2>
          <div className="space-y-3">
            {filteredRegions.map((r: any) => (
              <div key={r.id} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span>{r.name}</span>
                  <span className="font-mono font-semibold text-blue-scale-5 tabular-nums">{r.verificationProgressPct}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-blue-scale-1 overflow-hidden">
                  <div className="h-full rounded-full bg-blue-scale-4" style={{ width: `${r.verificationProgressPct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Rata-rata Durasi per Tahapan</h2>
            <span className="rounded-full bg-info-container px-2.5 py-0.5 font-mono text-xs font-semibold text-on-info-container">
              Total {totalDurationDays.toFixed(1).replace('.', ',')} hari
            </span>
          </div>
          <div className="space-y-2.5">
            {stageDurations.map((s: any) => (
              <div key={s.stage} className="flex items-center justify-between text-xs border-b border-outline-variant pb-2">
                <span>{s.stage}</span>
                <span className="font-mono font-semibold text-blue-scale-5">{s.days.toFixed(1).replace('.', ',')} hari</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Validator Decision Summary + Duplicate Review Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
          <h2 className="text-base font-semibold">Ringkasan Keputusan Validator</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-DEFAULT bg-primary-container p-3">
              <div className="font-mono text-xl font-bold text-primary tabular-nums">{decisionSummary.disetujui}</div>
              <div className="text-xs font-medium text-on-primary-container mt-0.5">Disetujui Resmi</div>
            </div>
            <div className="rounded-DEFAULT bg-slate-container p-3">
              <div className="font-mono text-xl font-bold text-on-slate-container tabular-nums">{decisionSummary.tidakDisetujui}</div>
              <div className="text-xs font-medium text-on-surface-variant mt-0.5">Tidak Disetujui</div>
            </div>
            <div className="rounded-DEFAULT bg-warning-container p-3">
              <div className="font-mono text-xl font-bold text-on-warning-container tabular-nums">{decisionSummary.ditunda}</div>
              <div className="text-xs font-medium text-on-warning-container mt-0.5">Ditunda</div>
            </div>
            <div className="rounded-DEFAULT bg-info-container p-3">
              <div className="font-mono text-xl font-bold text-on-info-container tabular-nums">{decisionSummary.perbaikan}</div>
              <div className="text-xs font-medium text-on-info-container mt-0.5">Perbaikan</div>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
          <h2 className="text-base font-semibold">Ringkasan Peninjauan Duplikasi</h2>
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-on-surface-variant">Total Temuan Potensi Duplikasi</span>
            <span className="font-mono text-2xl font-bold text-on-surface tabular-nums">{duplicateSummary.total} temuan</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div className="rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3">
              <div className="font-mono text-lg font-bold text-on-surface">{duplicateSummary.duplikat}</div>
              <div className="text-on-surface-variant">Terkonfirmasi Duplikat</div>
            </div>
            <div className="rounded-DEFAULT border border-outline-variant bg-info-container p-3">
              <div className="font-mono text-lg font-bold text-on-info-container">{duplicateSummary.bukanDuplikat}</div>
              <div className="text-on-info-container">Bukan Duplikat</div>
            </div>
            <div className="rounded-DEFAULT border border-amber-300 bg-warning-container p-3">
              <div className="font-mono text-lg font-bold text-on-warning-container">{duplicateSummary.menunggu}</div>
              <div className="text-on-warning-container">Menunggu Tinjauan</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
