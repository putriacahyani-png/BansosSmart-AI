import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  CompletenessMeter,
  Icon,
  KpiCard,
  PrincipleBanner,
  PriorityScoreBar,
  StatusChip,
  SyntheticBadge,
} from '../components/Shared';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend);

export function OperationalDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/dashboard/operational')
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-sm text-on-surface-variant">Memuat Dashboard Operasional...</div>;
  }
  if (!data) return null;

  const { kpis, regionalCounts, statusBreakdown, quarterlyTrend, stageDurations, actionItems, recentLogs } = data;

  const barData = {
    labels: regionalCounts.map((r: any) => r.name),
    datasets: [
      {
        label: 'Jumlah Usulan',
        data: regionalCounts.map((r: any) => r.count),
        backgroundColor: ['#1E3A8A', '#1D4ED8', '#3B82F6', '#60A5FA', '#93C5FD'],
        borderRadius: 6,
      },
    ],
  };

  const doughnutData = {
    labels: statusBreakdown.map((s: any) => s.label),
    datasets: [
      {
        data: statusBreakdown.map((s: any) => s.value),
        backgroundColor: ['#1D4ED8', '#93C5FD', '#0F4C5C', '#B45309', '#64748B'],
        borderWidth: 1,
      },
    ],
  };

  const lineData = {
    labels: quarterlyTrend.map((q: any) => q.label),
    datasets: [
      {
        label: 'Usulan per Periode',
        data: quarterlyTrend.map((q: any) => q.value),
        borderColor: '#1D4ED8',
        backgroundColor: '#DBEAFE',
        tension: 0.25,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl lg:text-3xl font-bold text-on-surface">Dashboard</h1>
            <SyntheticBadge />
          </div>
          <p className="mt-1 text-sm text-on-surface-variant">
            Pemantauan usulan, kelengkapan berkas, dan progres pemeriksaan — Triwulan I 2026 (Berjalan)
          </p>
        </div>

        {(user?.role === 'operator' || user?.role === 'admin') ? (
          <Link
            to="/submissions/new"
            className="hidden md:inline-flex items-center gap-2 rounded-DEFAULT bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-secondary"
          >
            <Icon name="person_add" className="text-[18px]" />
            Tambah Usulan
          </Link>
        ) : null}
      </div>

      <PrincipleBanner />

      {/* 6 KPI Cards (Horizontal snap on mobile, grid on desktop) */}
      <section aria-label="Ringkasan KPI Operasional">
        <div className="flex gap-3 overflow-x-auto pb-2 snap-x no-scrollbar md:grid md:grid-cols-3 xl:grid-cols-6 md:overflow-visible">
          <KpiCard label="Total Usulan" value={kpis.totalUsulan.toLocaleString('id-ID')} caption="Periode 2026 aktif" icon="folder_open" />
          <KpiCard label="Menunggu Pemeriksaan" value={kpis.menungguPemeriksaan} caption="Perlu cek kelengkapan" icon="pending" />
          <KpiCard label="Dalam Verifikasi" value={kpis.dalamVerifikasi} caption="Sedang diperiksa petugas" icon="fact_check" />
          <KpiCard label="Perlu Perbaikan" value={kpis.perluPerbaikan} caption="Berkas/data belum lengkap" icon="build" highlightWarning />
          <KpiCard label="Menunggu Validasi" value={kpis.menungguValidasi} caption="Siap tinjauan validator" icon="gavel" />
          <KpiCard label="Tugas Belum Selesai" value={kpis.tugasBelumSelesai} caption="Verifikasi aktif" icon="assignment_late" highlightWarning />
        </div>
      </section>

      {/* Completeness Progress vs Target + Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-md border border-outline-variant bg-surface-container-lowest p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-on-surface">Usulan per Wilayah (Provinsi Lampung)</h2>
            <span className="text-xs text-on-surface-variant">Skala Biru Tunggal</span>
          </div>
          <div className="h-64" role="img" aria-label="Grafik jumlah usulan per kabupaten/kota di Provinsi Lampung">
            <Bar
              data={barData}
              options={{
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-md border border-outline-variant bg-surface-container-lowest p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-on-surface mb-3">Distribusi Status Proses</h2>
            <div className="h-48" role="img" aria-label="Grafik donut distribusi status proses usulan">
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'right', labels: { boxWidth: 12, font: { size: 11 } } } },
                }}
              />
            </div>
          </div>

          <div className="rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3.5">
            <CompletenessMeter pct={kpis.kelengkapanWajibPct} label="Kelengkapan Data Wajib (Target Pilot ≥ 90%)" />
            <p className="mt-1.5 text-xs text-on-surface-variant">
              Saat ini <span className="font-mono font-semibold text-warning">{kpis.kelengkapanWajibPct.toString().replace('.', ',')}%</span> — perlu tindak lanjut pada 47 usulan berstatus Perlu Perbaikan.
            </p>
          </div>
        </div>
      </div>

      {/* Trend & Stage Duration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-md border border-outline-variant bg-surface-container-lowest p-5">
          <h2 className="text-base font-semibold text-on-surface mb-3">Tren Usulan per Periode (2026)</h2>
          <div className="h-52" role="img" aria-label="Grafik tren usulan Triwulan I sampai IV">
            <Line
              data={lineData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-6 rounded-md border border-outline-variant bg-surface-container-lowest p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-on-surface">Durasi Rata-rata per Tahapan</h2>
            <span className="rounded-full bg-info-container px-2.5 py-0.5 font-mono text-xs font-semibold text-on-info-container">
              Total 7,0 hari
            </span>
          </div>
          <div className="space-y-3 mt-4">
            {stageDurations.map((st: any) => (
              <div key={st.stage} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-on-surface">{st.stage}</span>
                  <span className="font-mono text-blue-scale-5 tabular-nums">{st.days.toFixed(1).replace('.', ',')} hari</span>
                </div>
                <div className="h-2 w-full rounded-full bg-blue-scale-1 overflow-hidden">
                  <div className="h-full rounded-full bg-blue-scale-4" style={{ width: `${Math.min(100, (st.days / 3.5) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Items & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-md border border-outline-variant bg-surface-container-lowest p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-on-surface">Perlu Tindakan</h2>
            <Link to="/applicants" className="text-xs font-semibold text-primary hover:underline">
              Lihat Semua →
            </Link>
          </div>
          <div className="divide-y divide-outline-variant">
            {actionItems.map((item: any) => (
              <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-primary">{item.reference_code}</span>
                    <span className="text-sm font-medium text-on-surface">{item.masked_name}</span>
                    <StatusChip status={item.status} />
                  </div>
                  <div className="text-xs text-on-surface-variant">{item.region_name}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-28">
                    <PriorityScoreBar score={item.priority_score} compact />
                  </div>
                  <Link
                    to={`/submissions/${item.reference_code}`}
                    className="rounded-DEFAULT border border-primary px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary-container"
                  >
                    Tinjau
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-md border border-outline-variant bg-surface-container-lowest p-5">
          <h2 className="text-base font-semibold text-on-surface mb-3">Aktivitas Terbaru</h2>
          <ol className="space-y-3 border-l-2 border-outline-variant pl-4 ml-1.5">
            {recentLogs.map((log: any) => (
              <li key={log.id} className="relative text-xs">
                <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-white" />
                <div className="font-semibold text-on-surface">
                  {log.user_name} <span className="font-normal text-on-surface-variant">({log.user_role})</span>
                </div>
                <div className="mt-0.5 text-on-surface-variant">
                  <span className="font-mono font-medium text-primary">{log.object_id}</span> · {log.reason}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-outline">
                  {new Date(log.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Mobile Sticky Action */}
      {(user?.role === 'operator' || user?.role === 'admin') ? (
        <div className="fixed bottom-16 inset-x-4 z-20 md:hidden">
          <Link
            to="/submissions/new"
            className="flex w-full items-center justify-center gap-2 rounded-DEFAULT bg-primary py-3 text-sm font-semibold text-on-primary shadow-lg"
          >
            <Icon name="person_add" className="text-[18px]" />
            Tambah Usulan
          </Link>
        </div>
      ) : null}
    </div>
  );
}
