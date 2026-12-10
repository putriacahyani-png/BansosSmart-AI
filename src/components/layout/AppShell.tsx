import React, { useState } from 'react';
import { ACTIVE_BATCH } from '../../data/mockData';
import { getTranslations } from '../../i18n/translations';
import { AccessibilitySettings, Language, PageId, UserRole } from '../../types';
import { LanguageSwitcher } from '../common/LanguageSwitcher';

const ADMIN_NAV_IDS: { id: PageId; icon: string }[] = [
  { id: 'admin-dashboard', icon: 'dashboard' },
  { id: 'admin-penerima', icon: 'groups' },
  { id: 'admin-analisis-ai', icon: 'psychology' },
  { id: 'admin-petugas', icon: 'manage_accounts' },
  { id: 'admin-laporan', icon: 'description' },
  { id: 'admin-whatsapp', icon: 'chat' },
  { id: 'admin-log', icon: 'history' },
  { id: 'edukasi', icon: 'menu_book' },
];

const PETUGAS_NAV_IDS: { id: PageId; icon: string }[] = [
  { id: 'petugas-dashboard', icon: 'dashboard' },
  { id: 'petugas-penerima', icon: 'groups' },
  { id: 'petugas-verifikasi', icon: 'fact_check' },
  { id: 'petugas-form', icon: 'person_add' },
  { id: 'petugas-asisten', icon: 'smart_toy' },
  { id: 'edukasi', icon: 'menu_book' },
];

interface AppShellProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  role: UserRole;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onSwitchRole: () => void;
  onLogout: () => void;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (next: AccessibilitySettings) => void;
  onOpenCmdK: () => void;
  onStartTour: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  language,
  onChangeLanguage,
  role,
  activePage,
  onNavigate,
  onSwitchRole,
  onLogout,
  accessibility,
  onUpdateAccessibility,
  onOpenCmdK,
  onStartTour,
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const t = getTranslations(language);
  const navIds = role === 'ADMIN' ? ADMIN_NAV_IDS : PETUGAS_NAV_IDS;
  const activeNavLabel = t.nav[activePage]?.label ?? t.nav[navIds[0].id].label;
  const mobileBottomNav = navIds.slice(0, 4);

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-screen relative text-slate-800 flex flex-col">
      {/* Dual Background: /images/bg-dalam.jpg with soft readable overlay */}
      <div
        className="no-print fixed inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/bg-dalam.jpg')" }}
        aria-hidden="true"
      />
      <div
        className="no-print fixed inset-0 -z-10 bg-surface/90 backdrop-blur-[2px]"
        aria-hidden="true"
      />

      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* UNIFIED SIDEBAR */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 w-72 bg-surface-low/95 backdrop-blur-md border-r border-outline-variant/60 flex flex-col justify-between transition-transform duration-300 ease-out lg:translate-x-0 ${
          drawerOpen ? 'translate-x-0 shadow-elevated' : '-translate-x-full'
        }`}
        aria-label="Sidebar Navigasi Utama"
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-outline-variant/60 bg-white shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/images/logo-bansossmart.png"
                alt="Logo BansosSmart AI"
                className="w-10 h-10 rounded-xl object-cover border border-outline-variant/50 shadow-sm shrink-0"
              />
              <div className="min-w-0">
                <span className="font-display font-extrabold text-primary text-base block leading-tight truncate">
                  BansosSmart AI
                </span>
                <span className="text-[11px] font-medium text-slate-500 block truncate">
                  Kec. Bangkunat • {role === 'ADMIN' ? t.shell.portalAdmin : t.shell.portalPetugas}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Tutup Menu"
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-surface-low"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Active User Card */}
          <div className="px-4 pt-4 pb-2">
            <div className="p-3 rounded-xl bg-white border border-outline-variant/60 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-secondary-container text-primary flex items-center justify-center font-display font-bold text-sm shrink-0">
                {role === 'ADMIN' ? 'AP' : 'SA'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {role === 'ADMIN' ? 'Andi Pratama' : 'Siti Aminah'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {role === 'ADMIN' ? t.shell.roleDescAdmin : t.shell.roleDescPetugas}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-4 py-2 space-y-1 overflow-y-auto flex-1" data-tour="sidebar-nav">
            {navIds.map((item) => {
              const isActive = item.id === activePage;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition text-left ${
                    isActive
                      ? 'font-semibold bg-secondary-container text-on-secondary-container shadow-sm'
                      : 'font-medium text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px] shrink-0">{item.icon}</span>
                  <span className="truncate">{t.nav[item.id].label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-outline-variant/60 space-y-2 bg-surface-low shrink-0">
          <button
            type="button"
            onClick={() => {
              onStartTour();
              setDrawerOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-outline-variant/80 bg-white text-xs font-semibold text-primary hover:bg-secondary-container/30 transition"
          >
            <span className="material-symbols-outlined text-[18px]">explore</span>
            {t.shell.tourBtn}
          </button>
          <button
            type="button"
            onClick={onSwitchRole}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-outline-variant bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
            {role === 'ADMIN' ? t.shell.switchToPetugas : t.shell.switchToAdmin}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 transition"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            {t.shell.logout}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="lg:pl-72 min-h-screen flex flex-col flex-1">
        {/* Top Header */}
        <header className="no-print sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-outline-variant/60 px-2.5 sm:px-5 lg:px-8 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka Menu Navigasi"
              className="lg:hidden p-1.5 rounded-xl text-slate-700 hover:bg-surface-low shrink-0"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>

            <img
              src="/images/logo-bansossmart.png"
              alt="BansosSmart AI"
              className="lg:hidden w-8 h-8 rounded-lg object-cover border border-outline-variant/60 shrink-0"
            />

            {/* Dynamic Breadcrumb */}
            <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 min-w-0">
              <span className="hidden sm:inline truncate">
                {role === 'ADMIN' ? t.shell.portalAdmin : t.shell.portalPetugas}
              </span>
              <span className="hidden sm:inline">/</span>
              <span className="font-display font-bold text-primary truncate">{activeNavLabel}</span>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Command Palette (Ctrl+K) */}
            <button
              type="button"
              data-tour="cmdk-btn"
              onClick={onOpenCmdK}
              aria-label="Ctrl+K"
              className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-surface-low border border-outline-variant/70 text-xs text-slate-600 hover:border-primary hover:text-primary transition"
            >
              <span className="material-symbols-outlined text-[18px]">search</span>
              <span className="hidden md:inline font-medium">{t.shell.quickSearch}</span>
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-white border border-outline-variant text-[10px] font-mono font-semibold text-slate-500">
                Ctrl+K
              </kbd>
            </button>

            {/* Language Switcher: ID | EN | KO */}
            <LanguageSwitcher language={language} onChange={onChangeLanguage} compact />

            {/* Mode Ramah Lansia / Aksesibilitas Popover */}
            <div className="relative">
              <button
                type="button"
                data-tour="accessibility-btn"
                onClick={() => {
                  setA11yOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label={t.a11y.elderlyTitle}
                className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                  accessibility.elderlyText || accessibility.highContrast
                    ? 'bg-secondary-container border-primary text-on-secondary-container'
                    : 'bg-white border-outline-variant/80 text-slate-700 hover:bg-surface-low'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">accessibility_new</span>
                <span className="hidden xl:inline">{t.a11y.elderlyMode}</span>
              </button>

              {a11yOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-outline-variant shadow-elevated p-4 space-y-3 z-50 animate-fade-up">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-bold text-sm text-slate-900">{t.a11y.elderlyTitle}</h4>
                    <button
                      type="button"
                      onClick={() => setA11yOpen(false)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{t.a11y.elderlyDesc}</p>

                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface-low cursor-pointer">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">{t.a11y.largeTextTitle}</span>
                      <span className="text-[11px] text-slate-500">{t.a11y.largeTextSub}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={accessibility.elderlyText}
                      onChange={(e) =>
                        onUpdateAccessibility({ ...accessibility, elderlyText: e.target.checked })
                      }
                      className="w-4 h-4 accent-primary"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface-low cursor-pointer">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">{t.a11y.contrastTitle}</span>
                      <span className="text-[11px] text-slate-500">{t.a11y.contrastSub}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={accessibility.highContrast}
                      onChange={(e) =>
                        onUpdateAccessibility({ ...accessibility, highContrast: e.target.checked })
                      }
                      className="w-4 h-4 accent-primary"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Batch Pill */}
            <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-secondary-container/70 text-primary">
              {ACTIVE_BATCH} • Bangkunat
            </span>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setA11yOpen(false);
                }}
                aria-label={t.shell.notifications}
                className="p-1.5 sm:p-2 rounded-full text-slate-600 hover:bg-surface-low relative"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                <span className="w-2 h-2 rounded-full bg-amber-600 absolute top-1.5 right-1.5" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl border border-outline-variant shadow-elevated p-3.5 space-y-2.5 z-50 animate-fade-up">
                  <div className="flex items-center justify-between px-1">
                    <span className="font-display font-bold text-xs text-slate-900">{t.shell.notifications}</span>
                    <span className="text-[10px] font-semibold text-primary bg-secondary-container px-2 py-0.5 rounded-full">
                      {t.shell.newBadge}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs">
                    <p className="font-semibold text-amber-950">KRT-004 Ibu Ratna Juwita</p>
                    <p className="text-[11px] text-amber-900 mt-0.5">
                      Pekon Kota Jawa • Anomali daya 900VA menunggu konfirmasi lapangan.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-surface-low border border-outline-variant/60 text-xs">
                    <p className="font-semibold text-slate-800">KRT-007 Ibu Mariana</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Pekon Tanjung Rejo • Status analisis AI perlu pembaruan.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-6">{children}</main>

        {/* Official Footer inside AppShell */}
        <footer className="no-print px-4 sm:px-8 py-4 pb-24 lg:pb-5 border-t border-outline-variant/50 bg-white/80 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
            <div className="flex items-center gap-2.5">
              <img src="/images/logo-kemensos.png" alt="Logo Kemensos RI" className="w-6 h-6 object-contain" />
              <img src="/images/logo-pesisir-barat.png" alt="Logo Pesisir Barat" className="w-6 h-6 object-contain" />
              <span className="font-semibold text-slate-700">{t.agencyShort}</span>
            </div>
            <span className="text-[11px] text-slate-500 text-center sm:text-right">
              BansosSmart AI • {t.regionLabel}
            </span>
          </div>
        </footer>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-outline-variant/80 px-1 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      >
        {mobileBottomNav.map((item) => {
          const isActive = item.id === activePage;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl min-w-[58px] transition ${
                isActive ? 'text-primary font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[21px] px-2.5 py-0.5 rounded-full transition ${
                  isActive ? 'bg-secondary-container text-on-secondary-container' : ''
                }`}
              >
                {item.icon}
              </span>
              <span className="text-[10px] leading-tight truncate max-w-[66px]">
                {t.nav[item.id].short}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl min-w-[58px] text-slate-500 hover:text-slate-800"
        >
          <span className="material-symbols-outlined text-[21px] px-2.5 py-0.5">apps</span>
          <span className="text-[10px] leading-tight">{t.shell.menu}</span>
        </button>
      </nav>
    </div>
  );
};
