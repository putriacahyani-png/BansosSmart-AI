export type UserRole = 'ADMIN' | 'PETUGAS';
export type Language = 'id' | 'en' | 'ko';

export type PageId =
  | 'admin-dashboard'
  | 'admin-penerima'
  | 'admin-analisis-ai'
  | 'admin-petugas'
  | 'admin-laporan'
  | 'admin-whatsapp'
  | 'admin-log'
  | 'petugas-dashboard'
  | 'petugas-penerima'
  | 'petugas-form'
  | 'petugas-verifikasi'
  | 'petugas-asisten'
  | 'edukasi';

export type PriorityCategory = 'TINGGI' | 'SEDANG' | 'RENDAH';
export type VerificationStatus = 'BELUM_DIVERIFIKASI' | 'SEDANG_DIVERIFIKASI' | 'SELESAI';
export type FinalDecision = 'LAYAK' | 'REVISI' | 'TIDAK_LAYAK' | null;
export type MuskelStatus = 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK';

export interface KpmPhoto {
  id: string;
  type: 'depan' | 'ruang_tamu' | 'meteran' | 'ktp_kk';
  label: string;
  caption: string;
  url: string;
  timestamp: string;
  gps: string;
}

export interface ShapFactor {
  feature: string;
  label: string;
  value: string;
  contribution: number;
  positive: boolean;
}

export interface KpmRecord {
  id: string;
  krtCode: string;
  householdCode: string;
  name: string;
  phone: string;
  maskedNik: string;
  fullNik: string;
  maskedKk: string;
  fullKk: string;
  address: string;
  pekon: string;
  rt: string;
  rw: string;
  programs: string[];
  monthlyIncome: number;
  familySize: number;
  dependents: number;
  dependentsDetail: string;
  employmentStatus: string;
  incomeSource: string;
  houseCondition: string;
  houseOwnership: string;
  electricity: string;
  waterSource: string;
  floorType: string;
  wallType: string;
  additionalNotes: string;
  aiScore: number;
  aiCategory: PriorityCategory;
  analysisStatus: 'ACTIVE' | 'OUTDATED';
  shapFactors: ShapFactor[];
  aiNarrative: string;
  anomalyFlag?: string;
  verificationStatus: VerificationStatus;
  finalDecision: FinalDecision;
  muskelStatus: MuskelStatus;
  verificationNotes: string;
  decisionReason: string;
  gpsCoord: string;
  photos: KpmPhoto[];
  updatedAt: string;
}

export interface OfficerAccount {
  id: string;
  name: string;
  nip: string;
  email: string;
  phone: string;
  assignedPekons: string[];
  isActive: boolean;
  targetSurveys: number;
  completedSurveys: number;
  lastActive: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  activity:
    | 'UNMASK_NIK'
    | 'VERIFY_FIELD'
    | 'MUSKEL_APPROVE'
    | 'AI_WEIGHT_UPDATE'
    | 'CREATE_DATA'
    | 'EXPORT_REPORT'
    | 'WHATSAPP_SEND';
  target: string;
  description: string;
}

export interface AiWeights {
  ekonomi: number;
  kondisiRumah: number;
  tanggungan: number;
  kesehatan: number;
  threshold: number;
}

export interface PekonSummary {
  pekon: string;
  totalKpm: number;
  layakAi: number;
  perluVerifikasi: number;
  graduasi: number;
  surveyProgress: number;
  officerName: string;
}

export interface AccessibilitySettings {
  elderlyText: boolean;
  highContrast: boolean;
}

export interface FonnteConfig {
  apiToken: string;
  deviceNumber: string;
  deviceLabel: string;
  isConnected: boolean;
  defaultSchedule: string;
}

export interface WaLogEntry {
  id: string;
  timestamp: string;
  recipientName: string;
  phone: string;
  pekon: string;
  message: string;
  status: 'TERKIRIM' | 'SIMULASI' | 'GAGAL';
  mode: 'SINGLE' | 'BLAST';
}
