import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getTranslations } from '../../i18n/translations';
import { AccessibilitySettings, KpmRecord, Language, PageId, UserRole } from '../../types';

interface CommandPaletteProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  role: UserRole;
  kpmList: KpmRecord[];
  onNavigate: (page: PageId) => void;
  onSelectKpm: (kpm: KpmRecord) => void;
  onToggleRole: () => void;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (next: AccessibilitySettings) => void;
  onStartTour: () => void;
}

interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  icon: string;
  badge?: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  language,
  isOpen,
  onClose,
  role,
  kpmList,
  onNavigate,
  onSelectKpm,
  onToggleRole,
  accessibility,
  onUpdateAccessibility,
  onStartTour,
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const t = getTranslations(language);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const items = useMemo<PaletteItem[]>(() => {
    const pageIds: { id: PageId; icon: string; sub: string }[] =
      role === 'ADMIN'
        ? [
            { id: 'admin-dashboard', icon: 'dashboard', sub: '/admin/dashboard' },
            { id: 'admin-penerima', icon: 'groups', sub: '/admin/penerima' },
            { id: 'admin-analisis-ai', icon: 'psychology', sub: '/admin/analisis-ai' },
            { id: 'admin-petugas', icon: 'manage_accounts', sub: '/admin/petugas' },
            { id: 'admin-laporan', icon: 'description', sub: '/admin/laporan' },
            { id: 'admin-whatsapp', icon: 'chat', sub: '/admin/whatsapp' },
            { id: 'admin-log', icon: 'history', sub: '/admin/log-aktivitas' },
            { id: 'edukasi', icon: 'menu_book', sub: '/edukasi' },
          ]
        : [
            { id: 'petugas-dashboard', icon: 'dashboard', sub: '/petugas/dashboard' },
            { id: 'petugas-penerima', icon: 'groups', sub: '/petugas/penerima' },
            { id: 'petugas-verifikasi', icon: 'fact_check', sub: '/petugas/verifikasi' },
            { id: 'petugas-form', icon: 'person_add', sub: '/petugas/penerima/form' },
            { id: 'petugas-asisten', icon: 'smart_toy', sub: '/petugas/asisten' },
            { id: 'edukasi', icon: 'menu_book', sub: '/edukasi' },
          ];

    const pages: PaletteItem[] = pageIds.map((p) => ({
      id: `nav-${p.id}`,
      group: 'Navigation',
      title: t.nav[p.id].label,
      subtitle: p.sub,
      icon: p.icon,
      action: () => onNavigate(p.id),
    }));

    const kpmItems: PaletteItem[] = kpmList.map((k) => ({
      id: `kpm-${k.id}`,
      group: 'KPM',
      title: `${k.krtCode} — ${k.name}`,
      subtitle: `${k.pekon} • Skor AI ${k.aiScore}/100 • ${k.programs.join(', ')}`,
      icon: 'home_pin',
      badge: k.aiCategory,
      action: () => onSelectKpm(k),
    }));

    const quickActions: PaletteItem[] = [
      {
        id: 'act-elderly',
        group: 'Accessibility',
        title: t.a11y.largeTextTitle,
        subtitle: t.a11y.largeTextSub,
        icon: 'text_increase',
        action: () => onUpdateAccessibility({ ...accessibility, elderlyText: !accessibility.elderlyText }),
      },
      {
        id: 'act-contrast',
        group: 'Accessibility',
        title: t.a11y.contrastTitle,
        subtitle: t.a11y.contrastSub,
        icon: 'contrast',
        action: () => onUpdateAccessibility({ ...accessibility, highContrast: !accessibility.highContrast }),
      },
      {
        id: 'act-tour',
        group: 'Action',
        title: t.shell.tourBtn,
        subtitle: t.regionLabel,
        icon: 'explore',
        action: onStartTour,
      },
      {
        id: 'act-role',
        group: 'Action',
        title: role === 'ADMIN' ? t.shell.switchToPetugas : t.shell.switchToAdmin,
        subtitle: t.regionLabel,
        icon: 'swap_horiz',
        action: onToggleRole,
      },
    ];

    return [...pages, ...kpmItems, ...quickActions];
  }, [role, kpmList, accessibility, t, onNavigate, onSelectKpm, onUpdateAccessibility, onStartTour, onToggleRole]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      }
      if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault();
        filtered[activeIdx].action();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, filtered, activeIdx, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4 animate-fade-up"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-outline-variant shadow-elevated overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-outline-variant/60">
          <span className="material-symbols-outlined text-primary text-[22px]">search</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.cmdk.placeholder}
            className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded bg-surface-low border border-outline-variant text-[11px] font-mono text-slate-500">
            ESC
          </kbd>
        </div>

        <div className="max-h-[62vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              {t.cmdk.noResults} <span className="font-semibold text-slate-800">"{query}"</span>
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.action();
                  onClose();
                }}
                onMouseEnter={() => setActiveIdx(idx)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition ${
                  idx === activeIdx
                    ? 'bg-secondary-container/70 text-on-secondary-container'
                    : 'hover:bg-surface-low text-slate-700'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    idx === activeIdx ? 'bg-primary text-white' : 'bg-surface-low text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold truncate">{item.title}</span>
                    {item.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-outline-variant/60 text-primary">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 truncate">{item.subtitle}</p>
                </div>
                <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-wide text-slate-400 shrink-0">
                  {item.group}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 bg-surface-low border-t border-outline-variant/60 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>↑↓</span>
            <span>↵</span>
          </div>
          <span className="font-mono">{t.cmdk.footerHint}</span>
        </div>
      </div>
    </div>
  );
};
