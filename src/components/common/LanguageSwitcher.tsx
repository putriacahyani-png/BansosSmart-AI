import React from 'react';
import { Language } from '../../types';

interface LanguageSwitcherProps {
  language: Language;
  onChange: (lang: Language) => void;
  compact?: boolean;
}

const LANG_OPTIONS: { code: Language; flag: string; label: string }[] = [
  { code: 'id', flag: '🇮🇩', label: 'ID' },
  { code: 'en', flag: '🇺🇸', label: 'EN' },
  { code: 'ko', flag: '🇰🇷', label: 'KO' },
];

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  language,
  onChange,
  compact = false,
}) => {
  return (
    <div
      className="inline-flex items-center rounded-xl border border-outline-variant/80 bg-white/95 p-0.5 shadow-sm"
      role="group"
      aria-label="Language Switcher"
    >
      {LANG_OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => onChange(opt.code)}
            className={`inline-flex items-center gap-1 rounded-lg font-bold transition ${
              compact ? 'px-1.5 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
            } ${
              active
                ? 'bg-primary text-white shadow-xs'
                : 'text-slate-700 hover:bg-surface-low'
            }`}
          >
            <span aria-hidden="true">{opt.flag}</span>
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};
