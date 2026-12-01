import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { Icon } from '../components/Shared';

export function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const load = () => {
    apiFetch('/api/notifications').then((res) => setItems(res.items || []));
  };
  useEffect(load, []);

  const markRead = async (id: number) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'POST' });
    load();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Notifikasi Tugas & Status</h1>
      <div className="rounded-md border border-outline-variant bg-surface-container-lowest divide-y divide-outline-variant">
        {items.length === 0 ? (
          <div className="p-6 text-sm text-on-surface-variant">Belum ada notifikasi.</div>
        ) : (
          items.map((n) => (
            <div key={n.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm flex items-center gap-2">
                  {!n.is_read ? <span className="h-2 w-2 rounded-full bg-warning" /> : null}
                  {n.title}
                </div>
                <p className="text-xs text-on-surface-variant mt-0.5">{n.message}</p>
                <div className="font-mono text-[11px] text-outline mt-1">{new Date(n.created_at).toLocaleString('id-ID')}</div>
              </div>
              {!n.is_read ? (
                <button
                  type="button"
                  onClick={() => markRead(n.id)}
                  className="rounded-DEFAULT border border-primary px-3 py-1 text-xs font-semibold text-primary"
                >
                  Tandai Dibaca
                </button>
              ) : (
                <span className="text-xs text-on-surface-variant">Sudah dibaca</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">Profil Pengguna</h1>
      <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3 text-sm">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
            {user.name[0]}
          </span>
          <div>
            <div className="font-bold text-base">{user.name}</div>
            <div className="text-primary font-semibold text-xs">{user.roleLabel}</div>
          </div>
        </div>
        <div className="border-t border-outline-variant pt-3 space-y-1.5">
          <div><span className="text-on-surface-variant">Username:</span> <span className="font-mono">{user.username}</span></div>
          <div><span className="text-on-surface-variant">Cakupan Wilayah:</span> {user.regionName || 'Provinsi Lampung (Seluruh Wilayah)'}</div>
        </div>
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const { demoUsers } = useAuth();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Pengguna dan Hak Akses (RBAC)</h1>
      <p className="text-sm text-on-surface-variant">Daftar akun pengguna aktif beserta peran dan pembatasan wilayah.</p>
      <div className="overflow-hidden rounded-md border border-outline-variant bg-surface-container-lowest">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-surface-container-low border-b border-outline-variant text-xs font-semibold uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Peran</th>
              <th className="px-4 py-3">Batasan Wilayah</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {demoUsers.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 font-mono text-xs">{u.username}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-primary-container px-2.5 py-0.5 text-xs font-semibold text-primary">{u.roleLabel}</span>
                </td>
                <td className="px-4 py-3 text-on-surface-variant">{u.regionName || 'Semua Wilayah'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminRegionsPage() {
  const { meta } = useAuth();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Wilayah, Program Bantuan, dan Periode</h1>
        <Link to="/admin/criteria" className="inline-flex items-center gap-1 rounded-DEFAULT bg-primary px-3.5 py-2 text-xs font-semibold text-white">
          <Icon name="tune" className="text-[16px]" />
          Kelola Kriteria & Bobot
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
          <h2 className="font-semibold text-base">Program & Periode Aktif</h2>
          {(meta?.programs || []).map((p: any) => (
            <div key={p.id} className="rounded-DEFAULT bg-surface-container-low p-3 text-sm">
              <div className="font-semibold text-primary">{p.name}</div>
              <div className="text-xs text-on-surface-variant mt-1">{p.description}</div>
            </div>
          ))}
          {(meta?.periods || []).map((pr: any) => (
            <div key={pr.id} className="rounded-DEFAULT border border-outline-variant p-3 text-xs flex justify-between">
              <span className="font-semibold">{pr.name}</span>
              <span className="font-mono text-on-surface-variant">{pr.start_date} s.d. {pr.end_date}</span>
            </div>
          ))}
        </div>

        <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
          <h2 className="font-semibold text-base">Wilayah Layanan Provinsi Lampung</h2>
          <div className="space-y-2">
            {(meta?.regions || []).map((r: any) => (
              <div key={r.id} className="rounded-DEFAULT bg-surface-container-low p-3 text-xs">
                <div className="flex justify-between font-semibold text-sm">
                  <span>{r.name}</span>
                  <span className="font-mono text-primary">{r.aggregate_total} usulan</span>
                </div>
                <div className="text-on-surface-variant mt-1">
                  Kecamatan: {(r.districts || []).map((d: any) => d.name).join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
