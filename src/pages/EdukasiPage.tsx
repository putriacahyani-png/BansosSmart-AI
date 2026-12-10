import React, { useState } from 'react';
import {
  EdukasiFieldIllustration,
  EdukasiPrivacyIllustration,
  EdukasiXaiIllustration,
} from '../components/illustrations/VectorIllustrations';
import { EDUKASI_MODULES } from '../data/mockData';
import { getTranslations } from '../i18n/translations';
import { Language } from '../types';

const FAQ_ITEMS = [
  {
    q: 'Apakah skor AI 70+ otomatis membuat warga menerima bantuan sosial?',
    a: 'Tidak. Sesuai prinsip utama BansosSmart AI, model Machine Learning hanya menghasilkan urutan prioritas survei agar petugas tahu rumah mana yang perlu dicek lebih dulu. Penetapan kelayakan tetap melalui verifikasi faktual petugas dan Musyawarah Kelurahan (Muskel).',
  },
  {
    q: 'Mengapa meteran listrik 900VA bisa muncul sebagai faktor pengurang skor?',
    a: 'Model AI menganggap daya 900VA Non-Subsidi sebagai indikator kemampuan ekonomi lebih tinggi. Namun, di lapangan sering ditemukan 1 meteran dipakai bersama oleh 2–3 KK rumah petak. Petugas dapat memotret meteran tersebut dan menjelaskan pada Catatan Faktual.',
  },
  {
    q: 'Bagaimana perlindungan privasi NIK warga di aplikasi ini?',
    a: 'Seluruh tabel menyamarkan 8 digit tengah NIK dan No. KK (contoh: 327301********04). Fitur "Buka Sensor NIK (Audit)" hanya bisa dilakukan saat verifikasi detail dan otomatis tercatat permanen di Log Aktivitas Audit Trail.',
  },
];

export const EdukasiPage: React.FC<{ language: Language }> = ({ language }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const t = getTranslations(language);

  const illustrations = [
    <EdukasiFieldIllustration key="field" />,
    <EdukasiXaiIllustration key="xai" />,
    <EdukasiPrivacyIllustration key="priv" />,
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header Banner */}
      <section className="bg-white rounded-3xl border border-outline-variant/60 p-6 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold">
            <span className="material-symbols-outlined text-[15px]">school</span>
            {t.edukasiPage.badge}
          </span>
          <h1 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900">
            {t.edukasiPage.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            {t.edukasiPage.subtitle}
          </p>
        </div>
      </section>

      {/* 3 Illustrated Educational Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {EDUKASI_MODULES.map((mod, idx) => (
          <article
            key={mod.id}
            className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft flex flex-col gap-4"
          >
            <div className="rounded-xl overflow-hidden">{illustrations[idx]}</div>
            <div className="space-y-2 flex-1">
              <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-secondary-container/70 text-primary">
                {mod.badge}
              </span>
              <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">{mod.title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{mod.summary}</p>
              <ul className="space-y-1.5 pt-2 text-xs text-slate-700 list-disc pl-4">
                {mod.points.map((pt, i) => (
                  <li key={i} className="leading-relaxed">
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      {/* FAQ Accordion */}
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-5 sm:p-6 shadow-soft space-y-4">
        <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">help</span>
          {t.edukasiPage.faqTitle}
        </h2>

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={idx} className="rounded-2xl border border-outline-variant/70 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="w-full px-4 py-3.5 bg-surface-low/60 flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-bold text-slate-900"
                >
                  <span>{item.q}</span>
                  <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                    {open ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {open && (
                  <div className="px-4 py-3.5 bg-white text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-outline-variant/40">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
