import { FinalDecision, PriorityCategory, ShapFactor } from '../types';

export interface AiAnalysisInput {
  name?: string;
  pekon?: string;
  monthlyIncome: number;
  dependents: number;
  employmentStatus: string;
  houseCondition: string;
  houseOwnership: string;
  electricity: string;
  waterSource?: string;
  decision?: FinalDecision;
}

export interface AiAnalysisOutput {
  score: number;
  category: PriorityCategory;
  narrative: string;
  diffReason: string;
  shapFactors: ShapFactor[];
}

export function analyzeKpmWithAi(input: AiAnalysisInput): AiAnalysisOutput {
  const {
    name = 'Calon KPM',
    pekon = 'Kecamatan Bangkunat',
    monthlyIncome,
    dependents,
    employmentStatus,
    houseCondition,
    houseOwnership,
    electricity,
    decision,
  } = input;

  // Weighted scoring aligned with BansosSmart AI RF-v1.2 rules
  let ecoPts = 8;
  if (monthlyIncome <= 700000) ecoPts = 32;
  else if (monthlyIncome <= 1200000) ecoPts = 25;
  else if (monthlyIncome <= 1800000) ecoPts = 16;

  let depPts = Math.min(24, dependents * 6);

  let housePts = 6;
  if (houseCondition.includes('Tidak Layak')) housePts = 24;
  else if (houseCondition.includes('Semi Permanen')) housePts = 17;
  else if (houseCondition.includes('Permanen Sederhana')) housePts = 9;

  let ownerPts = 0;
  if (houseOwnership.includes('Menumpang')) ownerPts = 10;
  else if (houseOwnership.includes('Sewa')) ownerPts = 8;
  else if (houseOwnership.includes('Keluarga')) ownerPts = 4;

  let elecPts = 0;
  if (electricity.includes('450VA')) elecPts = 10;
  else if (electricity.includes('900VA Subsidi')) elecPts = 6;
  else if (electricity.includes('1300VA')) elecPts = -10;

  let jobPts = 0;
  if (employmentStatus.includes('Tidak Bekerja')) jobPts = 10;
  else if (employmentStatus.includes('Serabutan') || employmentStatus.includes('Buruh')) jobPts = 6;
  else if (employmentStatus.includes('PNS')) jobPts = -20;

  const rawScore = ecoPts + depPts + housePts + ownerPts + elecPts + jobPts;
  const score = Math.min(98, Math.max(15, Math.round(rawScore)));
  const category: PriorityCategory = score >= 70 ? 'TINGGI' : score >= 40 ? 'SEDANG' : 'RENDAH';

  const shapFactors: ShapFactor[] = [
    {
      feature: 'monthly_income',
      label: 'Penghasilan Bulanan',
      value: `Rp ${monthlyIncome.toLocaleString('id-ID')} / bln`,
      contribution: ecoPts - 10,
      positive: ecoPts >= 15,
    },
    {
      feature: 'dependents',
      label: 'Jumlah Tanggungan',
      value: `${dependents} Jiwa`,
      contribution: depPts,
      positive: dependents > 0,
    },
    {
      feature: 'house_condition',
      label: 'Kondisi Fisik Rumah',
      value: houseCondition.split('(')[0].trim(),
      contribution: housePts - 6,
      positive: housePts >= 12,
    },
    {
      feature: 'electricity',
      label: 'Daya Listrik PLN',
      value: electricity,
      contribution: elecPts === 0 ? -4 : elecPts,
      positive: elecPts > 0,
    },
  ];

  const prioritySentence =
    category === 'TINGGI'
      ? 'direkomendasikan prioritas tinggi untuk verifikasi/penyaluran bantuan sosial'
      : category === 'SEDANG'
      ? 'berada pada prioritas sedang sesuai kuota pekon'
      : 'terindikasi mampu (prioritas rendah / kandidat graduasi mandiri)';

  const narrative = `[Analisis AI Otomatis] ${name} (${pekon}) memperoleh estimasi skor kelayakan ${score}/100 (${category}) dan ${prioritySentence}. Indikator utama: penghasilan Rp ${monthlyIncome.toLocaleString(
    'id-ID'
  )}/bulan (${employmentStatus}), menanggung ${dependents} jiwa, kondisi tempat tinggal ${houseCondition
    .split('(')[0]
    .trim()} (${houseOwnership}), dengan daya listrik ${electricity}.`;

  let diffReason = '';
  if (category === 'TINGGI' && decision === 'TIDAK_LAYAK') {
    diffReason =
      'Berdasarkan temuan fisik lapangan, aset aktual keluarga dan kondisi rumah dinilai sudah melebihi kriteria kelayakan meskipun skor administratif awal tinggi.';
  } else if (category === 'RENDAH' && decision === 'LAYAK') {
    diffReason =
      'Berdasarkan observasi faktual petugas, meteran/rumah menumpang milik keluarga dan terdapat kerentanan mendesak yang belum tercatat di data awal.';
  }

  return { score, category, narrative, diffReason, shapFactors };
}
