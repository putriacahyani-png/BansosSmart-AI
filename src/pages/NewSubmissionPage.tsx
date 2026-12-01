import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { CompletenessMeter, Icon, WarningBanner } from '../components/Shared';

const STEP_LABELS = [
  'Data Calon Penerima',
  'Data Keluarga',
  'Dokumen Pendukung',
  'Tinjau dan Kirim',
];

export function NewSubmissionPage() {
  const { meta } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [regionId, setRegionId] = useState('');
  const [districtName, setDistrictName] = useState('');
  const [villageName, setVillageName] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [members, setMembers] = useState([
    { relation: 'Kepala Keluarga', age: '42', condition_indicator: 'Pekerja sektor informal' },
  ]);

  const [docs, setDocs] = useState<
    Array<{ doc_type: string; file_name: string; file_size: number; failed?: boolean; error?: string }>
  >([
    { doc_type: 'Kartu Keluarga', file_name: 'kk_calon_01249.pdf', file_size: 840000, failed: false },
  ]);

  const [criteriaInputs, setCriteriaInputs] = useState<Record<string, string>>({
    ekonomi: '0.80',
    tanggungan: '0.75',
    hunian: '0.70',
    kerentanan: '',
    perubahan: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const selectedRegion = (meta?.regions || []).find((r: any) => String(r.id) === String(regionId));
  const districts = selectedRegion?.districts || [];

  const completenessInfo = useMemo(() => {
    const missing: string[] = [];
    if (!fullName.trim()) missing.push('Nama calon penerima');
    if (!regionId) missing.push('Kabupaten/Kota');
    if (!districtName) missing.push('Kecamatan');
    if (!villageName.trim()) missing.push('Desa/Kelurahan');
    if (members.length === 0) missing.push('Anggota keluarga');
    const okDocs = docs.filter((d) => !d.failed);
    if (okDocs.length === 0) missing.push('Minimal 1 dokumen berhasil diunggah');
    if (!criteriaInputs.kerentanan) missing.push('Kerentanan Sesuai Program (Belum tersedia)');
    if (!criteriaInputs.perubahan) missing.push('Perubahan Kondisi Terverifikasi (Belum tersedia)');

    const total = 8;
    const pct = Math.round(((total - missing.length) / total) * 100);
    return { pct, missing };
  }, [fullName, regionId, districtName, villageName, members, docs, criteriaInputs]);

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) errs.fullName = 'Nama calon penerima wajib diisi.';
    if (!regionId) errs.regionId = 'Pilih Kabupaten/Kota terlebih dahulu.';
    if (!districtName) errs.districtName = 'Pilih Kecamatan sesuai wilayah.';
    if (!villageName.trim()) errs.villageName = 'Isi nama Desa atau Kelurahan.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    setStep((s) => Math.min(4, s + 1));
  };

  const handleAddDoc = (file: File | null, simulateFail = false) => {
    if (simulateFail) {
      setDocs((prev) => [
        ...prev,
        {
          doc_type: 'Foto Kondisi Hunian',
          file_name: 'foto_hunian_besar.png',
          file_size: 6400000,
          failed: true,
          error: 'Gagal unggah: ukuran melebihi batas 5 MB. Silakan perkecil berkas dan unggah ulang.',
        },
      ]);
      return;
    }
    if (!file) return;
    const tooBig = file.size > 5 * 1024 * 1024;
    const validExt = /\.(pdf|jpe?g|png)$/i.test(file.name);
    setDocs((prev) => [
      ...prev,
      {
        doc_type: 'Dokumen Pendukung',
        file_name: file.name,
        file_size: file.size,
        failed: tooBig || !validExt,
        error: tooBig
          ? 'Ukuran berkas melebihi 5 MB.'
          : !validExt
            ? 'Format berkas harus PDF, JPG, atau PNG.'
            : undefined,
      },
    ]);
  };

  const handleRetryDoc = (idx: number) => {
    setDocs((prev) =>
      prev.map((d, i) =>
        i === idx
          ? {
              ...d,
              file_name: d.file_name.replace('_besar', '_terkompresi'),
              file_size: 1200000,
              failed: false,
              error: undefined,
            }
          : d
      )
    );
  };

  const handleSubmit = async (saveAsDraft: boolean) => {
    if (!saveAsDraft && !validateStep1()) {
      setStep(1);
      return;
    }
    setSubmitting(true);
    setServerError('');
    try {
      const res = await apiFetch('/api/submissions', {
        method: 'POST',
        body: JSON.stringify({
          full_name: fullName || 'Calon Draft',
          region_id: regionId || meta?.regions?.[0]?.id,
          district_name: districtName || 'Belum tersedia',
          village_name: villageName || 'Belum tersedia',
          members: members.map((m) => ({
            relation: m.relation,
            age: Number(m.age) || 0,
            condition_indicator: m.condition_indicator,
          })),
          documents: docs,
          criteria_inputs: criteriaInputs,
          save_as_draft: saveAsDraft,
        }),
      });
      navigate(`/submissions/${res.reference_code}`);
    } catch (err: any) {
      setServerError(err.message || 'Gagal menyimpan usulan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-on-surface">Tambah Usulan Calon Penerima</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Kumpulkan hanya data yang diperlukan program. Data kosong ditandai jujur tanpa nilai rekaan.
        </p>
      </div>

      {/* 4-Step Progress Bar */}
      <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-4">
        <div className="grid grid-cols-4 gap-2">
          {STEP_LABELS.map((label, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step;
            return (
              <div key={label} className="space-y-1.5">
                <div className={`h-2 rounded-full ${done || active ? 'bg-primary' : 'bg-surface-container'}`} />
                <div className={`text-xs ${active ? 'font-semibold text-primary' : 'text-on-surface-variant'}`}>
                  <span className="font-mono">{num}.</span> <span className="hidden sm:inline">{label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {serverError ? <WarningBanner title="Validasi Gagal">{serverError}</WarningBanner> : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Wizard Column */}
        <div className="lg:col-span-8 rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-5">
          {step === 1 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">1. Data Calon Penerima</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Kode Referensi Internal (Otomatis)</label>
                  <input
                    type="text"
                    readOnly
                    value="BS-2026-01249 (Otomatis saat disimpan)"
                    className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container px-3 py-2 font-mono text-sm text-on-surface-variant"
                  />
                </div>
                <div>
                  <label htmlFor="full-name" className="block text-sm font-semibold mb-1">
                    Nama Lengkap Calon Penerima <span className="text-warning">*</span>
                  </label>
                  <input
                    id="full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Budi Hartono"
                    className={`w-full rounded-DEFAULT border px-3 py-2 text-sm bg-surface-container-low ${
                      fieldErrors.fullName ? 'border-warning bg-warning-container/40' : 'border-outline-variant'
                    }`}
                  />
                  {fieldErrors.fullName ? (
                    <p className="mt-1 text-xs font-medium text-warning">{fieldErrors.fullName}</p>
                  ) : (
                    <p className="mt-1 text-xs text-on-surface-variant">
                      Nama akan disamarkan pada daftar internal dan tidak dipublikasikan.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Program Bantuan</label>
                  <input
                    type="text"
                    readOnly
                    value={meta?.programs?.[0]?.name || 'Bantuan Sosial Contoh — Periode 2026'}
                    className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Periode Aktif</label>
                  <input
                    type="text"
                    readOnly
                    value={meta?.periods?.[0]?.name || 'Triwulan I 2026 (Berjalan)'}
                    className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="region-select" className="block text-sm font-semibold mb-1">
                    Kabupaten / Kota <span className="text-warning">*</span>
                  </label>
                  <select
                    id="region-select"
                    value={regionId}
                    onChange={(e) => {
                      setRegionId(e.target.value);
                      setDistrictName('');
                    }}
                    className={`w-full rounded-DEFAULT border px-3 py-2 text-sm bg-surface-container-low ${
                      fieldErrors.regionId ? 'border-warning bg-warning-container/40' : 'border-outline-variant'
                    }`}
                  >
                    <option value="">Pilih Kab/Kota...</option>
                    {(meta?.regions || []).map((r: any) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                  {fieldErrors.regionId ? <p className="mt-1 text-xs text-warning">{fieldErrors.regionId}</p> : null}
                </div>

                <div>
                  <label htmlFor="district-select" className="block text-sm font-semibold mb-1">
                    Kecamatan <span className="text-warning">*</span>
                  </label>
                  <select
                    id="district-select"
                    value={districtName}
                    onChange={(e) => setDistrictName(e.target.value)}
                    className={`w-full rounded-DEFAULT border px-3 py-2 text-sm bg-surface-container-low ${
                      fieldErrors.districtName ? 'border-warning bg-warning-container/40' : 'border-outline-variant'
                    }`}
                  >
                    <option value="">Pilih Kecamatan...</option>
                    {districts.map((d: any) => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                  {fieldErrors.districtName ? (
                    <p className="mt-1 text-xs font-medium text-warning">{fieldErrors.districtName}</p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="village-input" className="block text-sm font-semibold mb-1">
                    Desa / Kelurahan <span className="text-warning">*</span>
                  </label>
                  <input
                    id="village-input"
                    type="text"
                    value={villageName}
                    onChange={(e) => setVillageName(e.target.value)}
                    placeholder="Contoh: Kel. Way Halim"
                    className={`w-full rounded-DEFAULT border px-3 py-2 text-sm bg-surface-container-low ${
                      fieldErrors.villageName ? 'border-warning bg-warning-container/40' : 'border-outline-variant'
                    }`}
                  />
                  {fieldErrors.villageName ? <p className="mt-1 text-xs text-warning">{fieldErrors.villageName}</p> : null}
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">2. Data Keluarga & Indikator Awal</h2>
                <button
                  type="button"
                  onClick={() => setMembers((m) => [...m, { relation: 'Anak', age: '10', condition_indicator: 'Pelajar' }])}
                  className="inline-flex items-center gap-1 rounded-DEFAULT border border-primary px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary-container"
                >
                  <Icon name="add" className="text-[16px]" />
                  Tambah Anggota
                </button>
              </div>

              <div className="space-y-3">
                {members.map((m, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3">
                    <div className="sm:col-span-4">
                      <label className="block text-xs font-semibold mb-1">Relasi</label>
                      <input
                        type="text"
                        value={m.relation}
                        onChange={(e) => setMembers((prev) => prev.map((it, i) => (i === idx ? { ...it, relation: e.target.value } : it)))}
                        className="w-full rounded-DEFAULT border border-outline-variant bg-white px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Usia</label>
                      <input
                        type="number"
                        value={m.age}
                        onChange={(e) => setMembers((prev) => prev.map((it, i) => (i === idx ? { ...it, age: e.target.value } : it)))}
                        className="w-full rounded-DEFAULT border border-outline-variant bg-white px-2.5 py-1.5 text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="block text-xs font-semibold mb-1">Indikator Kondisi</label>
                      <input
                        type="text"
                        value={m.condition_indicator}
                        onChange={(e) => setMembers((prev) => prev.map((it, i) => (i === idx ? { ...it, condition_indicator: e.target.value } : it)))}
                        className="w-full rounded-DEFAULT border border-outline-variant bg-white px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-1 text-right">
                      <button
                        type="button"
                        aria-label="Hapus anggota"
                        onClick={() => setMembers((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-DEFAULT p-1.5 text-warning hover:bg-warning-container"
                      >
                        <Icon name="delete" className="text-[18px]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-outline-variant pt-4 space-y-3">
                <h3 className="text-sm font-semibold">Indikator Awal Kriteria (Kosongkan jika belum tersedia)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {[
                    ['ekonomi', 'Indikator Kondisi Ekonomi (0–1)'],
                    ['tanggungan', 'Beban Tanggungan (0–1)'],
                    ['hunian', 'Kondisi Tempat Tinggal (0–1)'],
                    ['kerentanan', 'Kerentanan Sesuai Program (0–1)'],
                    ['perubahan', 'Perubahan Kondisi Terverifikasi (0–1)'],
                  ].map(([code, label]) => (
                    <div key={code}>
                      <label className="block text-xs font-semibold text-on-surface-variant mb-1">{label}</label>
                      <input
                        type="number"
                        step="0.05"
                        min="0"
                        max="1"
                        placeholder="Belum tersedia"
                        value={criteriaInputs[code] || ''}
                        onChange={(e) => setCriteriaInputs((p) => ({ ...p, [code]: e.target.value }))}
                        className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3 py-1.5 font-mono text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">3. Dokumen Pendukung</h2>
              <div className="rounded-md border-2 border-dashed border-outline-variant bg-surface-container-low p-6 text-center space-y-2">
                <Icon name="cloud_upload" className="text-[36px] text-primary" />
                <div className="text-sm font-semibold">Seret dan lepas berkas di sini, atau pilih berkas</div>
                <div className="text-xs text-on-surface-variant">Format yang diizinkan: PDF, JPG, PNG · Maksimal 5 MB</div>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <label className="cursor-pointer rounded-DEFAULT bg-primary px-3.5 py-2 text-xs font-semibold text-white">
                    Pilih Berkas
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => handleAddDoc(e.target.files?.[0] || null)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAddDoc(null, true)}
                    className="rounded-DEFAULT border border-warning px-3 py-2 text-xs font-semibold text-warning hover:bg-warning-container"
                  >
                    Simulasi Gagal Unggah
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {docs.map((d, idx) => (
                  <div
                    key={idx}
                    className={`rounded-DEFAULT border p-3 flex flex-wrap items-center justify-between gap-2 ${
                      d.failed ? 'border-warning bg-warning-container/60' : 'border-outline-variant bg-white'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{d.doc_type}</div>
                      <div className="font-mono text-xs text-on-surface-variant">{d.file_name}</div>
                      {d.failed && d.error ? <div className="text-xs font-medium text-on-warning-container mt-1">{d.error}</div> : null}
                    </div>
                    {d.failed ? (
                      <button
                        type="button"
                        onClick={() => handleRetryDoc(idx)}
                        className="rounded-DEFAULT bg-warning px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Unggah Ulang
                      </button>
                    ) : (
                      <span className="rounded-full bg-info-container px-2.5 py-0.5 text-xs font-semibold text-on-info-container">
                        Siap Diperiksa
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">4. Tinjau dan Kirim Usulan</h2>
              <div className="rounded-DEFAULT border border-outline-variant bg-surface-container-low p-4 space-y-2 text-sm">
                <div><span className="text-on-surface-variant">Nama Calon:</span> <strong>{fullName || 'Belum diisi'}</strong></div>
                <div><span className="text-on-surface-variant">Wilayah:</span> {selectedRegion?.name || '-'} · {districtName || '-'} · {villageName || '-'}</div>
                <div><span className="text-on-surface-variant">Anggota Keluarga:</span> {members.length} orang</div>
                <div><span className="text-on-surface-variant">Dokumen Siap:</span> {docs.filter((d) => !d.failed).length} berkas</div>
              </div>
              <div className="text-xs text-on-surface-variant flex items-center gap-1.5">
                <Icon name="lock" className="text-[15px] text-primary" />
                Kumpulkan hanya data yang diperlukan program. Identitas akan disamarkan pada daftar operasional.
              </div>
            </div>
          ) : null}

          {/* Sticky Bottom Action Bar */}
          <div className="sticky bottom-16 md:bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant bg-surface-container-lowest pt-4">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="rounded-DEFAULT border border-outline-variant px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              Kembali
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmit(true)}
                className="rounded-DEFAULT border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-container"
              >
                Simpan Draft
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-DEFAULT bg-primary px-5 py-2 text-sm font-semibold text-on-primary hover:bg-secondary"
                >
                  Lanjut
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmit(false)}
                  className="rounded-DEFAULT bg-primary px-5 py-2 text-sm font-semibold text-on-primary hover:bg-secondary"
                >
                  {submitting ? 'Mengirim...' : 'Kirim Usulan'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Completeness Meter */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
            <h3 className="text-base font-semibold">Meter Kelengkapan</h3>
            <CompletenessMeter pct={completenessInfo.pct} label="Kelengkapan Formulir & Dokumen" />
            {completenessInfo.missing.length > 0 ? (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-warning">Item Belum Lengkap:</div>
                <ul className="space-y-1 text-xs text-on-surface-variant">
                  {completenessInfo.missing.map((m) => (
                    <li key={m} className="flex items-start gap-1.5">
                      <Icon name="radio_button_unchecked" className="text-[14px] text-warning mt-0.5" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-xs text-primary font-medium">Seluruh kolom dan dokumen wajib sudah terisi.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
