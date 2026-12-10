import React, { useState } from 'react';
import { LanguageSwitcher } from '../components/common/LanguageSwitcher';
import { LoginCivicIllustration } from '../components/illustrations/VectorIllustrations';
import { ACTIVE_BATCH } from '../data/mockData';
import { getTranslations } from '../i18n/translations';
import { AccessibilitySettings, Language, UserRole } from '../types';

interface LoginPageProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onLogin: (role: UserRole) => void;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (next: AccessibilitySettings) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  language,
  onChangeLanguage,
  onLogin,
  accessibility,
  onUpdateAccessibility,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('ADMIN');
  const [email, setEmail] = useState('andi.kesos@bangkunat.pesisirbaratkab.go.id');
  const [password, setPassword] = useState('••••••••••••');

  const t = getTranslations(language);

  const handleRolePick = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(
      role === 'ADMIN'
        ? 'andi.kesos@bangkunat.pesisirbaratkab.go.id'
        : 'siti.petugas@bangkunat.pesisirbaratkab.go.id'
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(selectedRole);
  };

  return (
    <div
      className="min-h-screen relative flex flex-col justify-between p-4 sm:p-6 lg:p-10 bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/images/bg-luar.jpg')" }}
    >
      {/* Bright frosted overlay over /images/bg-luar.jpg so dark hero text stays crisp & high-contrast */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/86 via-[#f2f9f6]/80 to-white/88 backdrop-blur-[2px]" />

      {/* Top Bar with Official Agency Logos + Language Switcher + Accessibility */}
      <header className="relative z-10 max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-slate-200/90 shadow-soft">
          <div className="flex items-center gap-2">
            <img
              src="/images/logo-kemensos.png"
              alt="Logo Kementerian Sosial RI"
              className="w-9 h-9 object-contain"
            />
            <img
              src="/images/logo-pesisir-barat.png"
              alt="Logo Kabupaten Pesisir Barat"
              className="w-9 h-9 object-contain"
            />
          </div>
          <div className="h-7 w-px bg-outline-variant" />
          <div className="flex items-center gap-2">
            <img
              src="/images/logo-bansossmart.png"
              alt="Logo BansosSmart AI"
              className="w-8 h-8 rounded-lg object-cover"
            />
            <div>
              <span className="font-display font-extrabold text-primary text-sm sm:text-base block leading-tight">
                BansosSmart AI
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-slate-600 block">
                Kec. Bangkunat • Kab. Pesisir Barat • {ACTIVE_BATCH}
              </span>
            </div>
          </div>
        </div>

        {/* Right Header Controls: Language Switcher + A+ Teks Besar + Kontras Tinggi */}
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSwitcher language={language} onChange={onChangeLanguage} />

          <button
            type="button"
            onClick={() =>
              onUpdateAccessibility({ ...accessibility, elderlyText: !accessibility.elderlyText })
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition shadow-sm ${
              accessibility.elderlyText
                ? 'bg-secondary-container border-primary text-on-secondary-container'
                : 'bg-white/95 border-outline-variant/80 text-slate-800 hover:bg-white'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">text_increase</span>
            {t.a11y.largeText}
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateAccessibility({ ...accessibility, highContrast: !accessibility.highContrast })
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition shadow-sm ${
              accessibility.highContrast
                ? 'bg-secondary-container border-primary text-on-secondary-container'
                : 'bg-white/95 border-outline-variant/80 text-slate-800 hover:bg-white'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">contrast</span>
            {t.a11y.highContrast}
          </button>
        </div>
      </header>

      {/* Main Split Card */}
      <main className="relative z-10 max-w-6xl w-full mx-auto my-6 lg:my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: High-Contrast Dark Text on Bright Background + Illustration */}
        <section className="lg:col-span-6 space-y-5 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/10 border border-emerald-900/20 text-emerald-950 text-xs font-bold shadow-xs">
            <span className="material-symbols-outlined text-[16px] text-primary">verified_user</span>
            {t.login.badge}
          </div>

          <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-slate-900 leading-tight">
            {t.login.heroTitlePre}
            <span className="text-emerald-950 underline decoration-primary/40 decoration-4 underline-offset-4">
              {t.login.heroTitleHighlight}
            </span>
            {t.login.heroTitlePost}
          </h1>

          <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed max-w-xl mx-auto lg:mx-0">
            {t.login.heroDesc}
          </p>

          <div className="max-w-md mx-auto lg:mx-0 bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200/90 p-4 shadow-elevated">
            <LoginCivicIllustration />
          </div>
        </section>

        {/* Right: Login & Role Switcher Form */}
        <section className="lg:col-span-6">
          <div className="bg-white/98 backdrop-blur-md rounded-3xl border border-slate-200 shadow-elevated p-6 sm:p-8 max-w-lg mx-auto">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900">
                  {t.login.cardTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.login.cardSubtitle}</p>
              </div>
              <img
                src="/images/logo-bansossmart.png"
                alt="BansosSmart AI"
                className="w-11 h-11 rounded-xl object-cover border border-outline-variant/60 shrink-0"
              />
            </div>

            {/* Role Selector Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
              <button
                type="button"
                onClick={() => handleRolePick('ADMIN')}
                className={`p-3.5 rounded-2xl border text-left transition ${
                  selectedRole === 'ADMIN'
                    ? 'border-primary bg-secondary-container/40 ring-2 ring-primary/20'
                    : 'border-outline-variant hover:bg-surface-low'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-primary text-[22px]">admin_panel_settings</span>
                  {selectedRole === 'ADMIN' && <span className="w-2.5 h-2.5 rounded-full bg-primary" />}
                </div>
                <p className="font-display font-bold text-sm text-slate-900 mt-2">{t.login.roleAdmin}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{t.login.roleAdminSub}</p>
              </button>

              <button
                type="button"
                onClick={() => handleRolePick('PETUGAS')}
                className={`p-3.5 rounded-2xl border text-left transition ${
                  selectedRole === 'PETUGAS'
                    ? 'border-primary bg-secondary-container/40 ring-2 ring-primary/20'
                    : 'border-outline-variant hover:bg-surface-low'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-primary text-[22px]">fact_check</span>
                  {selectedRole === 'PETUGAS' && <span className="w-2.5 h-2.5 rounded-full bg-primary" />}
                </div>
                <p className="font-display font-bold text-sm text-slate-900 mt-2">{t.login.rolePetugas}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{t.login.rolePetugasSub}</p>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-5">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.login.emailLabel}
                </label>
                <input
                  id="login-email"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.login.passwordLabel}
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white font-display font-bold text-sm transition flex items-center justify-center gap-2 shadow-sm"
              >
                <span>{selectedRole === 'ADMIN' ? t.login.submitAdmin : t.login.submitPetugas}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-outline-variant/50 flex items-center justify-between text-[11px] text-slate-600">
              <span className="flex items-center gap-1 font-medium">
                <span className="material-symbols-outlined text-[15px] text-primary">lock</span>
                {t.login.securityNote}
              </span>
              <span className="font-mono font-semibold text-slate-700">v1.3 Bangkunat</span>
            </div>
          </div>
        </section>
      </main>

      {/* Official Footer with dark crisp text */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-slate-800 font-medium bg-white/80 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-200/80">
        <div className="flex items-center gap-2">
          <img src="/images/logo-kemensos.png" alt="Kemensos RI" className="w-5 h-5 object-contain" />
          <img src="/images/logo-pesisir-barat.png" alt="Pesisir Barat" className="w-5 h-5 object-contain" />
          <span className="font-semibold text-slate-900">{t.agencyFooter}</span>
        </div>
        <span>{t.regionLabel}</span>
      </footer>
    </div>
  );
};
