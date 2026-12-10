import React, { useState } from 'react';
import { PEKON_LIST } from '../data/mockData';
import { getTranslations } from '../i18n/translations';
import { Language, OfficerAccount } from '../types';

interface AdminPetugasPageProps {
  language: Language;
  officers: OfficerAccount[];
  onToggleActive: (id: string) => void;
  onAddOfficer: (officer: Omit<OfficerAccount, 'id' | 'completedSurveys' | 'lastActive'>) => void;
}

export const AdminPetugasPage: React.FC<AdminPetugasPageProps> = ({
  language,
  officers,
  onToggleActive,
  onAddOfficer,
}) => {
  const t = getTranslations(language);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [nip, setNip] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [pekons, setPekons] = useState<string[]>([PEKON_LIST[0]]);

  const togglePekon = (pekon: string) => {
    setPekons((prev) => (prev.includes(pekon) ? prev.filter((p) => p !== pekon) : [...prev, pekon]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || pekons.length === 0) return;
    onAddOfficer({
      name: name.trim(),
      nip: nip.trim() || '19950101 202401 1 001',
      email: email.trim(),
      phone: phone.trim() || '081272000111',
      assignedPekons: pekons,
      isActive: true,
      targetSurveys: 160,
    });
    setName('');
    setNip('');
    setEmail('');
    setPhone('');
    setPekons([PEKON_LIST[0]]);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900">
            {t.petugasPage.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.petugasPage.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition inline-flex items-center justify-center gap-2 shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">person_add</span>
          {t.petugasPage.addOfficer}
        </button>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {officers.map((off) => {
          const pct = Math.min(100, Math.round((off.completedSurveys / off.targetSurveys) * 100));
          return (
            <article
              key={off.id}
              className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-secondary-container text-primary font-display font-extrabold flex items-center justify-center shrink-0">
                    {off.name
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-base text-slate-900 truncate">{off.name}</h2>
                    <p className="text-xs text-slate-500 truncate">{off.email}</p>
                    <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                      NIP: {off.nip} • WA: {off.phone}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                    off.isActive
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {off.isActive ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600">
                    Wilayah Tugas: <strong className="text-primary">{off.assignedPekons.join(', ')}</strong>
                  </span>
                  <span className="font-mono font-semibold text-slate-700">
                    {off.completedSurveys}/{off.targetSurveys} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-low overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-outline-variant/40 text-xs">
                <span className="text-slate-500">Aktivitas: {off.lastActive}</span>
                <button
                  type="button"
                  onClick={() => onToggleActive(off.id)}
                  className={`px-3 py-1.5 rounded-xl border font-semibold transition ${
                    off.isActive
                      ? 'border-red-200 text-red-700 hover:bg-red-50'
                      : 'border-primary text-primary hover:bg-secondary-container/40'
                  }`}
                >
                  {off.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 flex items-end sm:items-center justify-center sm:p-4 animate-fade-up"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-outline-variant p-5 sm:p-6 space-y-4 shadow-elevated max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-slate-900">Tambah Akun Petugas Pekon</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Rina Marlina"
                  className="w-full px-3 py-2.5 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NIP / ID Pegawai</label>
                  <input
                    type="text"
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    placeholder="19950101 202401 2 003"
                    className="w-full px-3 py-2.5 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor WA</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full px-3 py-2.5 rounded-xl border border-outline-variant text-sm font-mono focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Resmi</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rina.petugas@bangkunat.pesisirbaratkab.go.id"
                  className="w-full px-3 py-2.5 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Wilayah Tugas Pekon (Kecamatan Bangkunat)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PEKON_LIST.map((pekon) => (
                    <button
                      key={pekon}
                      type="button"
                      onClick={() => togglePekon(pekon)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold text-left transition ${
                        pekons.includes(pekon)
                          ? 'bg-secondary-container border-primary text-on-secondary-container'
                          : 'border-outline-variant text-slate-600'
                      }`}
                    >
                      {pekon}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold">
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
