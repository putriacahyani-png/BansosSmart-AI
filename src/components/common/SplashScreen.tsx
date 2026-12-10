import React, { useEffect, useState } from 'react';
import { getTranslations } from '../../i18n/translations';
import { Language } from '../../types';

interface SplashScreenProps {
  language: Language;
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ language, onFinish }) => {
  const [exiting, setExiting] = useState(false);
  const t = getTranslations(language);

  useEffect(() => {
    const t1 = setTimeout(() => setExiting(true), 1750);
    const t2 = setTimeout(() => onFinish(), 2200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between p-6 sm:p-10 bg-gradient-to-br from-[#003b2e] via-primary to-primary-container text-white transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="Layar Pembuka BansosSmart AI"
    >
      {/* Top Official Agency Header */}
      <div className="flex items-center gap-3 sm:gap-4 bg-white/95 text-slate-900 px-4 py-2 rounded-2xl shadow-soft animate-splash-zoom">
        <img
          src="/images/logo-kemensos.png"
          alt="Logo Kementerian Sosial RI"
          className="h-9 w-9 sm:h-10 sm:w-10 object-contain"
        />
        <div className="h-7 w-px bg-outline-variant" />
        <img
          src="/images/logo-pesisir-barat.png"
          alt="Logo Kabupaten Pesisir Barat"
          className="h-9 w-9 sm:h-10 sm:w-10 object-contain"
        />
        <div className="text-left pl-1">
          <p className="text-[10px] sm:text-xs font-bold text-primary uppercase tracking-wider leading-tight">
            {t.agencyShort}
          </p>
          <p className="text-[10px] text-slate-600 leading-tight">Kecamatan Bangkunat, Lampung</p>
        </div>
      </div>

      {/* Center Brand Logo + Tagline */}
      <div className="flex flex-col items-center text-center space-y-5 animate-splash-zoom">
        <div className="p-3 sm:p-4 rounded-3xl bg-white shadow-elevated ring-4 ring-secondary-container/40">
          <img
            src="/images/logo-bansossmart.png"
            alt="Logo BansosSmart AI"
            className="w-24 h-24 sm:w-32 sm:h-32 object-contain rounded-2xl"
          />
        </div>

        <div className="space-y-2">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
            BansosSmart <span className="text-secondary-container">AI</span>
          </h1>
          <p className="text-sm sm:text-base font-medium text-secondary-container tracking-wide">
            {t.tagline}
          </p>
        </div>

        <div className="w-48 h-1.5 rounded-full bg-white/20 overflow-hidden mt-2">
          <div className="h-full bg-secondary-container rounded-full animate-splash-bar" />
        </div>
      </div>

      <p className="text-[11px] sm:text-xs text-white/85 text-center">{t.splashSub}</p>
    </div>
  );
};
