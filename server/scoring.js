/**
 * Modul Analisis Prioritas (MCDM Weighted Scoring) & Kualitas Data
 * Memastikan data kosong tidak diasumsikan dan skor terpisah dari kelengkapan.
 */

export const FORBIDDEN_TERMS = ['layak', 'berhak', 'lolos'];

export const OFFICIAL_STATUSES = [
  'Draft',
  'Diajukan',
  'Perlu Perbaikan',
  'Menunggu Verifikasi',
  'Dalam Verifikasi',
  'Menunggu Validasi',
  'Direkomendasikan untuk Ditinjau',
  'Disetujui sesuai Proses Resmi',
  'Tidak Disetujui',
  'Ditunda',
  'Diarsipkan',
];

export const PROCESS_STAGES = [
  'Pencatatan',
  'Kelengkapan',
  'Duplikasi',
  'Analisis',
  'Verifikasi',
  'Validasi',
  'Keputusan',
];

/**
 * Menyamarkan nama asli untuk perlindungan privasi pada daftar internal.
 * Contoh: "Siti Aminah" -> "S**** A****"
 * @param {string} fullName
 * @returns {string}
 */
export function maskName(fullName) {
  if (!fullName || typeof fullName !== 'string') return '****';
  return fullName
    .trim()
    .split(/\s+/)
    .map((part) => {
      if (part.length <= 1) return '*';
      return `${part[0]}${'*'.repeat(Math.min(5, Math.max(3, part.length - 1)))}`;
    })
    .join(' ');
}

/**
 * Validasi total bobot kriteria wajib tepat 100%.
 * @param {Array<{ code: string, name: string, weight_pct: number }>} criteria
 * @returns {{ valid: boolean, total: number, error?: string }}
 */
export function validateWeights(criteria) {
  if (!Array.isArray(criteria) || criteria.length === 0) {
    return { valid: false, total: 0, error: 'Daftar kriteria tidak boleh kosong.' };
  }
  let total = 0;
  for (const item of criteria) {
    const w = Number(item.weight_pct);
    if (Number.isNaN(w) || w < 0 || w > 100) {
      return { valid: false, total, error: `Bobot untuk "${item.name}" harus antara 0% dan 100%.` };
    }
    total += w;
  }
  const roundedTotal = Math.round(total * 100) / 100;
  if (Math.abs(roundedTotal - 100) > 0.001) {
    return {
      valid: false,
      total: roundedTotal,
      error: `Total bobot saat ini ${roundedTotal}%. Total bobot wajib tepat 100%.`,
    };
  }
  return { valid: true, total: 100 };
}

/**
 * Menghitung skor prioritas MCDM Weighted Scoring secara deterministik.
 * Formula: S_i = sum(w_j * x_ij) * 100 dengan sum(w_j) = 100%.
 * Data kosong (null/undefined) TIDAK diasumsikan sebagai 0 atau kondisi baik/buruk.
 *
 * @param {Array<{ code: string, name: string, weight_pct: number }>} criteria
 * @param {Array<{ criterion_code: string, normalized_value: number | null, raw_summary?: string, source_label?: string, verification_status?: string }>} values
 * @param {boolean} analysisEnabled
 */
export function calculateMcdmScore(criteria, values, analysisEnabled = true) {
  if (!analysisEnabled) {
    return {
      analysisEnabled: false,
      insufficientData: true,
      totalScore: null,
      dataQualityPct: computeDataQuality(criteria, values),
      statusLabel: 'Fitur analisis sedang dihentikan oleh Administrator',
      details: [],
      aiSummary: [],
    };
  }

  const valueMap = new Map();
  for (const v of values || []) {
    valueMap.set(v.criterion_code, v);
  }

  let availableCount = 0;
  let missingCount = 0;
  let sumScore = 0;
  const details = [];

  for (const c of criteria) {
    const val = valueMap.get(c.code);
    const hasValue = val && val.normalized_value !== null && val.normalized_value !== undefined && !Number.isNaN(Number(val.normalized_value));
    const norm = hasValue ? Math.max(0, Math.min(1, Number(val.normalized_value))) : null;

    if (hasValue) {
      availableCount += 1;
    } else {
      missingCount += 1;
    }

    const contribution = hasValue ? Math.round(c.weight_pct * norm * 10) / 10 : null;
    if (contribution !== null) {
      sumScore += contribution;
    }

    details.push({
      criterion_code: c.code,
      criterion_name: c.name,
      weight_pct: c.weight_pct,
      normalized_value: norm,
      contribution,
      raw_summary: hasValue ? val.raw_summary || 'Tercatat' : 'Belum tersedia — perlu verifikasi',
      source_label: hasValue ? val.source_label || 'Data Usulan' : 'Belum tersedia',
      verification_status: val?.verification_status || (hasValue ? 'Menunggu Verifikasi' : 'Belum Tersedia'),
    });
  }

  const dataQualityPct = computeDataQuality(criteria, values);
  const insufficientData = missingCount >= 2 || details.some((d) => d.criterion_code === 'ekonomi' && d.normalized_value === null);
  const totalScore = insufficientData ? null : Math.round(sumScore * 10) / 10;

  const aiSummary = buildVerifiedExplanation(details, insufficientData);

  return {
    analysisEnabled: true,
    insufficientData,
    totalScore,
    dataQualityPct,
    statusLabel: insufficientData
      ? 'Data belum cukup untuk dianalisis'
      : 'Skor alat bantu urutan pemeriksaan (bukan keputusan akhir)',
    details,
    aiSummary,
  };
}

function computeDataQuality(criteria, values) {
  if (!criteria || criteria.length === 0) return 0;
  const valueMap = new Map((values || []).map((v) => [v.criterion_code, v]));
  let score = 0;
  for (const c of criteria) {
    const v = valueMap.get(c.code);
    if (v && v.normalized_value !== null && v.normalized_value !== undefined) {
      score += v.verification_status === 'Terverifikasi' ? 1 : 0.7;
    }
  }
  return Math.round((score / criteria.length) * 100);
}

function buildVerifiedExplanation(details, insufficientData) {
  if (insufficientData) {
    return [
      {
        text: 'Data belum cukup untuk dianalisis karena indikator utama masih berstatus belum tersedia — tidak diasumsikan.',
        source: 'Pemeriksaan Kelengkapan Sistem',
      },
    ];
  }

  const sentences = [];
  for (const d of details) {
    if (d.normalized_value === null) {
      sentences.push({
        text: `Indikator ${d.criterion_name} belum tersedia sehingga tidak diasumsikan dalam penilaian kualitas data.`,
        source: 'Status Data Belum Tersedia',
      });
    } else if (d.contribution >= 10) {
      sentences.push({
        text: `${d.criterion_name} (${d.raw_summary}) menyumbang +${d.contribution.toFixed(1).replace('.', ',')} poin terhadap urutan pemeriksaan.`,
        source: d.source_label,
      });
    }
  }

  if (sentences.length === 0) {
    sentences.push({
      text: 'Seluruh kriteria yang tersedia telah dihitung sesuai bobot aturan aktif sebagai alat bantu urutan pemeriksaan.',
      source: 'Aturan Pembobotan Aktif',
    });
  }
  return sentences;
}
