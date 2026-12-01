import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api';
import { Icon, PrivacyFooter, SyntheticBadge } from './Shared';

interface NavItem {
  label: string;
  shortLabel?: string;
  path: string;
  icon: string;
}

const ROLE_MENUS: Record<string, NavItem[]> = {
  operator: [
    { label: 'Dashboard', shortLabel: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { label: 'Data Calon Penerima', shortLabel: 'Calon', path: '/applicants', icon: 'group' },
    { label: 'Tambah Usulan', shortLabel: 'Tambah', path: '/submissions/new', icon: 'person_add' },
    { label: 'Pemeriksaan Berkas', shortLabel: 'Periksa', path: '/applicants?completeness=kurang', icon: 'rule_folder' },
    { label: 'Status Usulan', shortLabel: 'Status', path: '/applicants?view=status', icon: 'track_changes' },
    { label: 'Laporan Wilayah', path: '/dashboard?tab=wilayah', icon: 'assessment' },
    { label: 'Profil', path: '/profile', icon: 'account_circle' },
  ],
  verifikator: [
    { label: 'Dashboard Tugas', shortLabel: 'Tugas', path: '/verifications', icon: 'assignment' },
    { label: 'Daftar Verifikasi', shortLabel: 'Daftar', path: '/applicants', icon: 'fact_check' },
    { label: 'Riwayat Verifikasi', shortLabel: 'Riwayat', path: '/verifications?tab=riwayat', icon: 'history' },
    { label: 'Notifikasi', shortLabel: 'Notifikasi', path: '/notifications', icon: 'notifications' },
  ],
  validator: [
    { label: 'Dashboard Validasi', shortLabel: 'Validasi', path: '/dashboard', icon: 'dashboard' },
    { label: 'Menunggu Validasi', shortLabel: 'Tinjau', path: '/applicants?status=Menunggu+Validasi', icon: 'pending_actions' },
    { label: 'Rekomendasi Analisis', shortLabel: 'Analisis', path: '/analysis/BS-2026-00123', icon: 'analytics' },
    { label: 'Keputusan & Alasan', shortLabel: 'Keputusan', path: '/decisions/BS-2026-00802', icon: 'gavel' },
    { label: 'Riwayat Keputusan', path: '/applicants?status=Disetujui+sesuai+Proses+Resmi', icon: 'history_edu' },
  ],
  admin: [
    { label: 'Dashboard Operasional', path: '/dashboard', icon: 'dashboard' },
    { label: 'Pengguna dan Hak Akses', path: '/admin/users', icon: 'manage_accounts' },
    { label: 'Wilayah & Program', path: '/admin/regions', icon: 'map' },
    { label: 'Data Usulan', path: '/applicants', icon: 'folder_shared' },
    { label: 'Kriteria dan Bobot', path: '/admin/criteria', icon: 'tune' },
    { label: 'Audit Log', path: '/admin/audit-logs', icon: 'policy' },
    { label: 'Ringkasan Pimpinan', path: '/executive', icon: 'bar_chart' },
  ],
  pimpinan: [
    { label: 'Ringkasan Dashboard', shortLabel: 'Ringkasan', path: '/executive', icon: 'insights' },
    { label: 'Statistik per Wilayah', shortLabel: 'Wilayah', path: '/executive?section=wilayah', icon: 'map' },
    { label: 'Progres Verifikasi', shortLabel: 'Verifikasi', path: '/executive?section=verifikasi', icon: 'checklist' },
    { label: 'Ringkasan Keputusan', shortLabel: 'Keputusan', path: '/executive?section=keputusan', icon: 'pie_chart' },
    { label: 'Laporan Kinerja', shortLabel: 'Laporan', path: '/executive?section=laporan', icon: 'summarize' },
  ],
  auditor: [
    { label: 'Audit Log', shortLabel: 'Audit', path: '/admin/audit-logs', icon: 'policy' },
    { label: 'Ringkasan Agregat', shortLabel: 'Ringkasan', path: '/executive', icon: 'bar_chart' },
    { label: 'Riwayat Keputusan', shortLabel: 'Keputusan', path: '/applicants?status=Disetujui+sesuai+Proses+Resmi', icon: 'history_edu' },
  ],
};

function getMobileBottomNav(role: string): NavItem[] {
  if (role === 'operator') {
    return [
      { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
      { label: 'Calon', path: '/applicants', icon: 'group' },
      { label: 'Periksa', path: '/applicants?completeness=kurang', icon: 'rule_folder' },
      { label: 'Status', path: '/applicants?view=status', icon: 'track_changes' },
    ];
  }
  if (role === 'verifikator') {
    return [
      { label: 'Tugas', path: '/verifications', icon: 'assignment' },
      { label: 'Daftar', path: '/applicants', icon: 'fact_check' },
      { label: 'Riwayat', path: '/verifications?tab=riwayat', icon: 'history' },
      { label: 'Notifikasi', path: '/notifications', icon: 'notifications' },
    ];
  }
  if (role === 'pimpinan') {
    return [
      { label: 'Ringkasan', path: '/executive', icon: 'insights' },
      { label: 'Wilayah', path: '/executive?section=wilayah', icon: 'map' },
      { label: 'Verifikasi', path: '/executive?section=verifikasi', icon: 'checklist' },
      { label: 'Laporan', path: '/executive?section=laporan', icon: 'summarize' },
    ];
  }
  const items = ROLE_MENUS[role] || ROLE_MENUS.operator;
  return items.slice(0, 4).map((i) => ({ ...i, label: i.shortLabel || i.label }));
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, demoUsers, meta, switchDemoRole, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchCode, setSearchCode] = useState('');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ items: any[] }>('/api/notifications')
      .then((res) => setNotifications(res.items || []))
      .catch(() => {});
  }, [user, location.pathname]);

  if (!user) return null;

  const menuItems = ROLE_MENUS[user.role] || ROLE_MENUS.operator;
  const mobileItems = getMobileBottomNav(user.role);
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCode.trim()) return;
    navigate(`/applicants?q=${encodeURIComponent(searchCode.trim())}`);
  };

  const handleRoleSwitch = async (username: string) => {
    const nextUser = await switchDemoRole(username);
    setRoleMenuOpen(false);
    const defaultRoutes: Record<string, string> = {
      operator: '/dashboard',
      verifikator: '/verifications',
      validator: '/decisions/BS-2026-00802',
      admin: '/admin/criteria',
      pimpinan: '/executive',
      auditor: '/admin/audit-logs',
    };
    navigate(defaultRoutes[nextUser.role] || '/dashboard');
  };

  const isActivePath = (itemPath: string) => {
    const [base, query] = itemPath.split('?');
    if (query) return `${location.pathname}${location.search}` === itemPath;
    return location.pathname === base && !location.search;
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={`hidden md:flex flex-col justify-between border-r border-outline-variant bg-surface-container-lowest transition-all duration-enter shrink-0 ${
          collapsed ? 'w-20' : 'md:w-20 lg:w-[288px]'
        }`}
        aria-label="Navigasi Utama"
      >
        <div>
          {/* Brand Header */}
          <div className="flex h-16 items-center justify-between border-b border-outline-variant px-4">
            <Link to="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-DEFAULT bg-primary text-white">
                <Icon name="shield_person" className="text-[22px]" />
              </span>
              {!collapsed ? (
                <div className="hidden lg:block truncate">
                  <div className="text-sm font-bold text-primary leading-tight">BansosSmart AI</div>
                  <div className="text-[11px] text-on-surface-variant truncate">Dinas Sosial Prov. Lampung</div>
                </div>
              ) : null}
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              className="hidden lg:inline-flex rounded-DEFAULT p-1.5 text-on-surface-variant hover:bg-surface-container"
            >
              <Icon name={collapsed ? 'chevron_right' : 'chevron_left'} className="text-[20px]" />
            </button>
          </div>

          {/* Menu List */}
          <nav className="p-3 space-y-1">
            {menuItems.map((item) => {
              const active = isActivePath(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  title={item.label}
                  className={`flex items-center gap-3 rounded-DEFAULT px-3 py-2.5 text-sm font-medium transition-colors duration-state focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    active
                      ? 'bg-primary-container text-primary font-semibold'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <Icon name={item.icon} className="text-[20px] shrink-0" />
                  {!collapsed ? <span className="hidden lg:inline truncate">{item.label}</span> : null}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Note */}
        {!collapsed ? (
          <div className="hidden lg:block m-3 rounded-md border border-outline-variant bg-surface-container-low p-3 text-xs text-on-surface-variant leading-relaxed">
            <div className="font-semibold text-primary mb-1 flex items-center gap-1">
              <Icon name="verified_user" className="text-[15px]" />
              Kendali Manusia
            </div>
            Keputusan akhir selalu ditetapkan oleh petugas manusia disertai jejak audit.
          </div>
        ) : null}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 flex w-72 flex-col justify-between bg-surface-container-lowest p-4 shadow-xl">
            <div>
              <div className="flex items-center justify-between border-b border-outline-variant pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-DEFAULT bg-primary text-white">
                    <Icon name="shield_person" className="text-[20px]" />
                  </span>
                  <span className="font-bold text-primary">BansosSmart AI</span>
                </div>
                <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Tutup menu" className="p-1">
                  <Icon name="close" className="text-[20px]" />
                </button>
              </div>
              <nav className="space-y-1">
                {menuItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 rounded-DEFAULT px-3 py-2.5 text-sm font-medium ${
                      isActivePath(item.path)
                        ? 'bg-primary-container text-primary font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <Icon name={item.icon} className="text-[20px]" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>
            </div>
            <div className="border-t border-outline-variant pt-3 text-xs text-on-surface-variant">
              Keputusan akhir selalu ditetapkan oleh petugas manusia disertai jejak audit.
            </div>
          </div>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar 64px */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-outline-variant bg-surface-container-lowest px-4 lg:px-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className="md:hidden rounded-DEFAULT p-2 text-on-surface hover:bg-surface-container"
            >
              <Icon name="menu" className="text-[22px]" />
            </button>

            <form onSubmit={handleSearch} className="hidden sm:flex items-center relative">
              <Icon name="search" className="absolute left-3 text-[18px] text-outline" />
              <input
                type="search"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Cari kode BS-2026-..."
                aria-label="Cari kode referensi usulan"
                className="w-48 lg:w-64 rounded-DEFAULT border border-outline-variant bg-surface-container-low py-1.5 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </form>

            <div className="hidden xl:flex items-center gap-2 rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-1.5 text-xs">
              <Icon name="event_note" className="text-[16px] text-primary" />
              <span className="font-medium text-on-surface">
                {meta?.programs?.[0]?.name || 'Bantuan Sosial Contoh — Periode 2026'}
              </span>
              <span className="text-outline">·</span>
              <span className="text-on-surface-variant">
                {meta?.periods?.[0]?.name || 'Triwulan I 2026 (Berjalan)'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <SyntheticBadge />
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifikasi"
                className="relative rounded-DEFAULT p-2 text-on-surface-variant hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Icon name="notifications" className="text-[22px]" />
                {unreadCount > 0 ? (
                  <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-warning ring-2 ring-white" />
                ) : null}
              </button>

              {notifOpen ? (
                <div className="absolute right-0 mt-2 w-80 rounded-md border border-outline-variant bg-surface-container-lowest p-3 shadow-lg z-40">
                  <div className="flex items-center justify-between border-b border-outline-variant pb-2 mb-2">
                    <span className="text-sm font-semibold">Notifikasi ({unreadCount} baru)</span>
                    <button type="button" onClick={() => setNotifOpen(false)} className="text-xs text-primary font-semibold">
                      Tutup
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-on-surface-variant py-2">Belum ada notifikasi baru.</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`rounded-DEFAULT p-2.5 text-xs ${
                            n.is_read ? 'bg-surface-container-low' : 'bg-info-container border border-blue-scale-2'
                          }`}
                        >
                          <div className="font-semibold text-on-surface">{n.title}</div>
                          <div className="mt-0.5 text-on-surface-variant">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* User & Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-DEFAULT border border-outline-variant bg-surface-container-low px-2.5 py-1.5 text-left hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  {user.name[0]}
                </span>
                <div className="hidden md:block leading-tight">
                  <div className="text-xs font-semibold text-on-surface">{user.name}</div>
                  <div className="text-[11px] text-primary font-medium">{user.roleLabel}</div>
                </div>
                <Icon name="expand_more" className="text-[18px] text-on-surface-variant" />
              </button>

              {roleMenuOpen ? (
                <div className="absolute right-0 mt-2 w-72 rounded-md border border-outline-variant bg-surface-container-lowest p-3 shadow-lg z-40">
                  <div className="text-xs font-semibold text-on-surface-variant mb-2">
                    Simulasi Ganti Peran (Demo Akademik)
                  </div>
                  <div className="space-y-1">
                    {demoUsers
                      .filter((du) => du.username !== 'op_lamsel')
                      .map((du) => (
                        <button
                          key={du.username}
                          type="button"
                          onClick={() => handleRoleSwitch(du.username)}
                          className={`flex w-full items-center justify-between rounded-DEFAULT px-2.5 py-2 text-left text-xs ${
                            du.username === user.username
                              ? 'bg-primary-container text-primary font-semibold'
                              : 'hover:bg-surface-container-low text-on-surface'
                          }`}
                        >
                          <span>{du.name}</span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] border border-outline-variant">
                            {du.roleLabel}
                          </span>
                        </button>
                      ))}
                  </div>
                  <div className="mt-3 border-t border-outline-variant pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        navigate('/login');
                      }}
                      className="flex w-full items-center gap-2 rounded-DEFAULT px-2.5 py-2 text-xs font-semibold text-warning hover:bg-warning-container"
                    >
                      <Icon name="logout" className="text-[16px]" />
                      Keluar dari Sesi
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* Main Content Container (max 1440px) */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 py-5 pb-24 md:pb-8 lg:px-8">
          {meta && meta.analysisEnabled === false ? (
            <div className="mb-4 flex items-start gap-3 rounded-md border border-amber-300 bg-warning-container px-4 py-3 text-sm text-on-warning-container" role="alert">
              <Icon name="power_settings_new" className="text-[20px] text-warning shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Fitur Analisis Skor Dihentikan Sementara oleh Admin. </span>
                {meta.analysisDisabledReason || 'Proses pemeriksaan manual tetap berjalan.'}
              </div>
            </div>
          ) : null}
          {children}
          <PrivacyFooter />
        </main>
      </div>

      {/* Mobile Bottom Navigation (4 items) */}
      <nav
        aria-label="Navigasi Bawah Seluler"
        className="fixed bottom-0 inset-x-0 z-30 grid grid-cols-4 border-t border-outline-variant bg-surface-container-lowest md:hidden"
      >
        {mobileItems.map((item) => {
          const active = isActivePath(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center py-2 text-[11px] font-medium ${
                active ? 'text-primary font-semibold' : 'text-on-surface-variant'
              }`}
            >
              <Icon name={item.icon} className="text-[20px]" />
              <span className="mt-0.5 truncate max-w-[80px]">{item.shortLabel || item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
