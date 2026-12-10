import React, { useState } from 'react';
import { PEKON_LIST } from '../data/mockData';
import { getTranslations } from '../i18n/translations';
import { KpmPhoto, KpmRecord, Language, PriorityCategory } from '../types';
import { analyzeKpmWithAi } from '../utils/aiAnalyzer';

interface PetugasFormPageProps {
  language: Language;
  existingKpm: KpmRecord[];
  onCreateKpm: (newKpm: KpmRecord) => void;
  onCancel: () => void;
}

export const PetugasFormPage: React.FC<PetugasFormPageProps> = ({
  language,
  existingKpm,
  onCreateKpm,
  onCancel,
}) => {
  const t = getTranslations(language);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('081272009911');
  const [nik, setNik] = useState('');
  const [kk, setKk] = useState('');
  const [address, setAddress] = useState('');
  const [pekon, setPekon] = useState<string>(PEKON_LIST[0]);
  const [rt, setRt] = useState('02');
  const [rw, setRw] = useState('01');
  const [programs, setPrograms] = useState<string[]>(['PKH', 'BPNT']);

  const [employmentStatus, setEmploymentStatus] = useState('Pekerja Lepas / Serabutan');
  const [incomeSource, setIncomeSource] = useState('Upah Harian');
  const [monthlyIncome, setMonthlyIncome] = useState(950000);
  const [dependents, setDependents] = useState(3);
  const [houseCondition, setHouseCondition] = useState(
    'Semi Permanen (Sebagian tembok, lantai semen kasar)'
  );
  const [houseOwnership, setHouseOwnership] = useState('Sewa / Kontrak');
  const [electricity, setElectricity] = useState('450VA Subsidi');
  const [waterSource, setWaterSource] = useState('Sumur Bor Bersama');

  // Auto-analisis AI state
  const [aiPreview, setAiPreview] = useState<{ score: number; category: PriorityCategory } | null>(null);
  const [surveyNotes, setSurveyNotes] = useState('');

  const [gpsCoord, setGpsCoord] = useState('-5.58455, 104.31642');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [uploadedTypes, setUploadedTypes] = useState<string[]>(['depan', 'ruang_tamu', 'meteran', 'ktp_kk']);
  const [duplicateWarning, setDuplicateWarning] = useState<KpmRecord | null>(null);

  const checkDuplicateAndNext = () => {
    const cleanName = name.trim().toLowerCase();
    const match = existingKpm.find(
      (k) =>
        k.pekon === pekon &&
        k.rt === rt &&
        (k.name.toLowerCase().includes(cleanName) || cleanName.includes(k.name.toLowerCase())) &&
        cleanName.length >= 4
    );
    if (match) {
      setDuplicateWarning(match);
      return;
    }
    setStep(2);
  };

  const handleRunAutoAi = () => {
    const res = analyzeKpmWithAi({
      name: name || 'Calon KPM',
      pekon,
      monthlyIncome,
      dependents,
      employmentStatus,
      houseCondition,
      houseOwnership,
      electricity,
      waterSource,
    });
    setAiPreview({ score: res.score, category: res.category });
    setSurveyNotes(res.narrative);
  };

  const handleCaptureGps = () => {
    setGpsLoading(true);
    setTimeout(() => {
      const jitterLat = (-5.584 + Math.random() * 0.025).toFixed(5);
      const jitterLon = (104.315 + Math.random() * 0.025).toFixed(5);
      setGpsCoord(`${jitterLat}, ${jitterLon}`);
      setGpsLoading(false);
    }, 450);
  };

  const toggleProgram = (p: string) => {
    setPrograms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  const togglePhotoMock = (type: string) => {
    setUploadedTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = existingKpm.length + 1;
    const krtCode = `KRT-${String(num + 10).padStart(3, '0')}`;
    const maskedNik = nik.length >= 10 ? `${nik.slice(0, 6)}********${nik.slice(-2)}` : '181305********99';
    const maskedKk = kk.length >= 10 ? `${kk.slice(0, 6)}********${kk.slice(-2)}` : '181305********88';

    const analysis = analyzeKpmWithAi({
      name: name.trim(),
      pekon,
      monthlyIncome,
      dependents,
      employmentStatus,
      houseCondition,
      houseOwnership,
      electricity,
      waterSource,
    });

    const photoMap: Record<string, KpmPhoto> = {
      depan: {
        id: `p-${Date.now()}-1`,
        type: 'depan',
        label: 'Tampak Depan Rumah',
        caption: `Foto tampak depan rumah ${name} di ${pekon}`,
        url: '/images/house-front-1.svg',
        timestamp: 'Baru saja',
        gps: gpsCoord,
      },
      ruang_tamu: {
        id: `p-${Date.now()}-2`,
        type: 'ruang_tamu',
        label: 'Ruang Tamu & Lantai',
        caption: 'Kondisi lantai ruang dalam hasil survei lapangan',
        url: '/images/house-living-1.jpg',
        timestamp: 'Baru saja',
        gps: gpsCoord,
      },
      meteran: {
        id: `p-${Date.now()}-3`,
        type: 'meteran',
        label: `Meteran Listrik (${electricity.split(' ')[0]})`,
        caption: `Foto meteran PLN ${electricity}`,
        url: electricity.includes('450') ? '/images/house-meter-450.svg' : '/images/house-meter-900.svg',
        timestamp: 'Baru saja',
        gps: gpsCoord,
      },
      ktp_kk: {
        id: `p-${Date.now()}-4`,
        type: 'ktp_kk',
        label: 'Berkas KTP & KK',
        caption: 'Verifikasi dokumen kependudukan asli',
        url: '/images/house-doc-ktp.svg',
        timestamp: 'Baru saja',
        gps: gpsCoord,
      },
    };

    const newRecord: KpmRecord = {
      id: `kpm-${Date.now()}`,
      krtCode,
      householdCode: `KK-BGK-${String(num + 20).padStart(3, '0')}`,
      name: name.trim(),
      phone: phone.trim() || '081272009911',
      maskedNik,
      fullNik: nik || '1813051205820099',
      maskedKk,
      fullKk: kk || '1813051408120088',
      address: address.trim(),
      pekon,
      rt,
      rw,
      programs: programs.length ? programs : ['BPNT'],
      monthlyIncome,
      familySize: dependents + 1,
      dependents,
      dependentsDetail: `${dependents} Jiwa Tanggungan`,
      employmentStatus,
      incomeSource,
      houseCondition,
      houseOwnership,
      electricity,
      waterSource,
      floorType: houseCondition.includes('Permanen') ? 'Keramik' : 'Semen Kasar',
      wallType: houseCondition.includes('Permanen') ? 'Tembok Cat' : 'Setengah Tembok',
      additionalNotes: surveyNotes || 'Usulan baru diinput melalui aplikasi lapangan Kecamatan Bangkunat.',
      aiScore: analysis.score,
      aiCategory: analysis.category,
      analysisStatus: 'ACTIVE',
      aiNarrative: analysis.narrative,
      shapFactors: analysis.shapFactors,
      verificationStatus: 'SEDANG_DIVERIFIKASI',
      finalDecision: null,
      muskelStatus: 'MENUNGGU',
      verificationNotes: surveyNotes,
      decisionReason: '',
      gpsCoord,
      photos: uploadedTypes.map((t) => photoMap[t]).filter(Boolean),
      updatedAt: 'Baru saja',
    };

    onCreateKpm(newRecord);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      {/* Header & Stepper */}
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft space-y-4">
        <div>
          <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900">
            {t.formPage.title}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.formPage.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1, label: t.formPage.step1 },
            { num: 2, label: t.formPage.step2 },
            { num: 3, label: t.formPage.step3 },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num as 1 | 2 | 3)}
              className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition text-center ${
                step === s.num
                  ? 'bg-secondary-container border-primary text-on-secondary-container'
                  : step > s.num
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface-low border-outline-variant/60 text-slate-500'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-outline-variant/60 p-5 sm:p-6 shadow-soft space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-display font-bold text-base text-slate-900">
              Langkah 1 — Identitas, Nomor WA & Wilayah Pekon
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Kepala Keluarga *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Ibu Ratna (coba 'Ratna' utk tes duplikat)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor WhatsApp Aktif (Untuk Notif Fonnte)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm font-mono focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">NIK Kepala Keluarga</label>
                <input
                  type="text"
                  value={nik}
                  onChange={(e) => setNik(e.target.value)}
                  placeholder="16 digit NIK (otomatis disensor)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm font-mono focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Kartu Keluarga (KK)</label>
                <input
                  type="text"
                  value={kk}
                  onChange={(e) => setKk(e.target.value)}
                  placeholder="16 digit No. KK"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm font-mono focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pekon (Desa) di Kec. Bangkunat</label>
                <select
                  value={pekon}
                  onChange={(e) => setPekon(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm bg-white"
                >
                  {PEKON_LIST.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">RT</label>
                  <select
                    value={rt}
                    onChange={(e) => setRt(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-outline-variant text-sm bg-white"
                  >
                    {['01', '02', '03', '04', '05'].map((r) => (
                      <option key={r} value={r}>
                        RT {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pemangku/RW</label>
                  <select
                    value={rw}
                    onChange={(e) => setRw(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-outline-variant text-sm bg-white"
                  >
                    {['01', '02', '03', '04'].map((r) => (
                      <option key={r} value={r}>
                        RW {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Domisili *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Pemangku / Dusun / Jalan..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Program Bansos Diusulkan</label>
                <div className="flex flex-wrap gap-2">
                  {['PKH', 'BPNT', 'BLT-DD', 'PBI-JK'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => toggleProgram(p)}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition ${
                        programs.includes(p)
                          ? 'bg-secondary-container border-primary text-on-secondary-container'
                          : 'border-outline-variant text-slate-600'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-outline-variant/50">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={checkDuplicateAndNext}
                disabled={!name.trim() || !address.trim()}
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container disabled:opacity-50"
              >
                Lanjut ke Langkah 2 →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-slate-900">
                Langkah 2 — Kondisi Sosial-Ekonomi & Analisis AI Otomatis
              </h2>
              <button
                type="button"
                onClick={handleRunAutoAi}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-primary to-primary-container text-white text-xs font-bold shadow-sm hover:opacity-95 inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                {t.formPage.autoAnalyzeAi}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pekerjaan Utama</label>
                <select
                  value={employmentStatus}
                  onChange={(e) => setEmploymentStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm bg-white"
                >
                  <option>Tidak Bekerja / Menganggur</option>
                  <option>Pekerja Lepas / Serabutan</option>
                  <option>Buruh / Petani / Nelayan</option>
                  <option>Karyawan Swasta / Wiraswasta Kecil</option>
                  <option>PNS / TNI / Polri / Pegawai Tetap</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sumber Penghasilan</label>
                <select
                  value={incomeSource}
                  onChange={(e) => setIncomeSource(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm bg-white"
                >
                  <option>Tidak Ada / Bergantung Bantuan</option>
                  <option>Upah Harian</option>
                  <option>Hasil Pertanian / Melaut</option>
                  <option>Gaji Bulanan / Usaha</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Rata-rata Penghasilan Bulanan (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jumlah Tanggungan (Sekolah/Lansia/Disabilitas)
                </label>
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={dependents}
                  onChange={(e) => setDependents(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Daya Listrik PLN</label>
                <select
                  value={electricity}
                  onChange={(e) => setElectricity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm bg-white"
                >
                  <option>450VA Subsidi</option>
                  <option>900VA Subsidi</option>
                  <option>900VA Non-Subsidi</option>
                  <option>1300VA+ Non-Subsidi</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sumber Air Bersih</label>
                <select
                  value={waterSource}
                  onChange={(e) => setWaterSource(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm bg-white"
                >
                  <option>Sumur Bor Bersama</option>
                  <option>Sumur Gali</option>
                  <option>PDAM Subsidi</option>
                  <option>PDAM Mandiri</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kondisi Lantai & Dinding Rumah</label>
                <select
                  value={houseCondition}
                  onChange={(e) => setHouseCondition(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm bg-white"
                >
                  <option>Tidak Layak Huni (Lantai tanah, dinding bambu/kayu lapuk, atap bocor)</option>
                  <option>Semi Permanen (Sebagian tembok, lantai semen kasar)</option>
                  <option>Permanen Sederhana (Tembok penuh, lantai keramik/plester baik)</option>
                  <option>Permanen Mewah / Sangat Baik</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status Kepemilikan Rumah</label>
                <select
                  value={houseOwnership}
                  onChange={(e) => setHouseOwnership(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant text-sm bg-white"
                >
                  <option>Menumpang / Tidak Punya Rumah</option>
                  <option>Sewa / Kontrak</option>
                  <option>Milik Keluarga / Warisan</option>
                  <option>Milik Sendiri</option>
                </select>
              </div>
            </div>

            {/* Real-time AI Result Box */}
            {aiPreview && (
              <div className="p-4 rounded-2xl bg-secondary-container/45 border border-primary/40 flex flex-wrap items-center justify-between gap-3 animate-fade-up">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-primary text-white font-display font-extrabold flex items-center justify-center text-sm">
                    {aiPreview.score}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-primary">
                      Estimasi Skor Kelayakan Real-Time: {aiPreview.score}/100 ({aiPreview.category})
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Narasi catatan survei telah terisi otomatis di bawah berdasarkan data ekonomi & rumah.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Narasi Catatan Hasil Survei (Bisa Diisi Otomatis oleh AI)
              </label>
              <textarea
                rows={3}
                value={surveyNotes}
                onChange={(e) => setSurveyNotes(e.target.value)}
                placeholder='Klik "Analisis Otomatis dengan AI" di atas untuk mengisi narasi dan estimasi skor kelayakan...'
                className="w-full rounded-xl border border-outline-variant p-3 text-xs sm:text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex justify-between pt-4 border-t border-outline-variant/50">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700"
              >
                ← Kembali
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container"
              >
                Lanjut ke Langkah 3 →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-display font-bold text-base text-slate-900">
              Langkah 3 — Unggah Bukti Foto Rumah & Geotagging GPS
            </h2>

            <div className="p-4 rounded-2xl bg-surface-low border border-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-900">Koordinat Lokasi ({pekon})</p>
                <p className="font-mono text-xs text-primary mt-0.5">{gpsCoord} (Akurasi ±4m)</p>
              </div>
              <button
                type="button"
                onClick={handleCaptureGps}
                className="px-4 py-2 rounded-xl bg-white border border-primary text-primary text-xs font-semibold hover:bg-secondary-container/40 inline-flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">my_location</span>
                {gpsLoading ? 'Mengambil GPS...' : 'Ambil Koordinat GPS Otomatis'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                { key: 'depan', title: 'Tampak Depan Rumah', preview: '/images/house-front-1.svg' },
                { key: 'ruang_tamu', title: 'Ruang Tamu & Lantai', preview: '/images/house-living-1.jpg' },
                { key: 'meteran', title: 'Meteran Listrik PLN', preview: '/images/house-meter-450.svg' },
                { key: 'ktp_kk', title: 'Foto KTP & KK Asli', preview: '/images/house-doc-ktp.svg' },
              ].map((slot) => {
                const active = uploadedTypes.includes(slot.key);
                return (
                  <button
                    key={slot.key}
                    type="button"
                    onClick={() => togglePhotoMock(slot.key)}
                    className={`rounded-2xl border p-3 text-left transition flex items-center gap-3 ${
                      active ? 'border-primary bg-secondary-container/25' : 'border-dashed border-outline-variant bg-surface-low'
                    }`}
                  >
                    <img
                      src={slot.preview}
                      alt={slot.title}
                      className={`w-20 h-14 rounded-xl object-cover shrink-0 ${active ? '' : 'opacity-40 grayscale'}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{slot.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {active ? 'Terlampir • Klik untuk ubah' : 'Klik untuk lampirkan foto'}
                      </p>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        active ? 'text-primary' : 'text-slate-400'
                      }`}
                    >
                      {active ? 'check_circle' : 'add_a_photo'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between pt-4 border-t border-outline-variant/50">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700"
              >
                ← Kembali
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">save</span>
                Simpan & Analisis AI Otomatis
              </button>
            </div>
          </div>
        )}
      </form>

      {duplicateWarning && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-amber-300 p-5 space-y-4 shadow-elevated">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined">warning</span>
              </span>
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  Terindikasi Potensi Data Ganda!
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Ditemukan warga dengan nama mirip di {duplicateWarning.pekon} (RT {duplicateWarning.rt}):{' '}
                  <strong>
                    {duplicateWarning.krtCode} — {duplicateWarning.name}
                  </strong>{' '}
                  ({duplicateWarning.address}).
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDuplicateWarning(null)}
                className="px-4 py-2 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700"
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  setDuplicateWarning(null);
                  setStep(2);
                }}
                className="px-4 py-2 rounded-xl bg-amber-700 text-white text-xs font-semibold"
              >
                Tetap Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
