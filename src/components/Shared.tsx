import React from 'react';
import { PROCESS_STAGES_LABELS } from './constants';

export function Icon({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

export function SyntheticBadge({ light = false }: { light?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        light
          ? 'bg-white/15 text-white border border-white/25'
          : 'bg-primary-container text-on-primary-container border border-outline-variant'
      }`}
    >
      <Icon name="science" className="text-[15px]" />
      Data Sintetis (Demo Akademik)
    </span>
  );
}

export function PrincipleBanner({ extraText }: { extraText?: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-md border border-blue-scale-2 bg-info-container px-4 py-3 text-on-info-container"
    >
      <Icon name="info" className="mt-0.5 text-[20px] text-info shrink-0" />
      <div className="text-sm leading-5">
        <span className="font-semibold">Prinsip Sistem: </span>
        Skor ini alat bantu urutan pemeriksaan, bukan keputusan kelayakan.
        {extraText ? <span className="block mt-0.5 text-xs opacity-90">{extraText}</span> : null}
      </div>
    </div>
  );
}

export function WarningBanner({
  icon = 'warning',
  title,
  children,
}: {
  icon?: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-md border border-amber-300 bg-warning-container px-4 py-3 text-on-warning-container"
    >
      <Icon name={icon} className="mt-0.5 text-[20px] text-warning shrink-0" />
      <div className="text-sm leading-5">
        {title ? <div className="font-semibold">{title}</div> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}

const STATUS_STYLE_MAP: Record<string, { bg: string; icon: string }> = {
  Draft: { bg: 'bg-slate-container text-on-slate-container border border-outline-variant', icon: 'edit_note' },
  Diajukan: { bg: 'bg-slate-container text-on-slate-container border border-outline-variant', icon: 'send' },
  'Perlu Perbaikan': { bg: 'bg-warning-container text-on-warning-container border border-amber-300', icon: 'build' },
  'Menunggu Verifikasi': { bg: 'bg-info-container text-on-info-container border border-blue-scale-2', icon: 'hourglass_top' },
  'Dalam Verifikasi': { bg: 'bg-info-container text-on-info-container border border-blue-scale-2', icon: 'fact_check' },
  'Menunggu Validasi': { bg: 'bg-primary-container text-on-primary-container border border-sky-300', icon: 'pending_actions' },
  'Direkomendasikan untuk Ditinjau': { bg: 'bg-info-container text-on-info-container border border-blue-scale-2', icon: 'low_priority' },
  'Disetujui sesuai Proses Resmi': { bg: 'bg-primary text-on-primary', icon: 'verified' },
  'Tidak Disetujui': { bg: 'bg-slate-neutral text-white', icon: 'cancel' },
  Ditunda: { bg: 'bg-warning-container text-on-warning-container border border-amber-300', icon: 'pause_circle' },
  Diarsipkan: { bg: 'bg-slate-container text-on-slate-container border border-outline-variant', icon: 'inventory_2' },
};

export function StatusChip({ status }: { status: string }) {
  const style = STATUS_STYLE_MAP[status] || STATUS_STYLE_MAP.Draft;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${style.bg}`}>
      <Icon name={style.icon} className="text-[14px]" />
      {status}
    </span>
  );
}

export function PriorityScoreBar({
  score,
  compact = false,
  disabled = false,
}: {
  score: number | null | undefined;
  compact?: boolean;
  disabled?: boolean;
}) {
  if (disabled) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
        <Icon name="pause_circle" className="text-[15px]" />
        Analisis dihentikan sementara
      </span>
    );
  }
  if (score === null || score === undefined) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
        <Icon name="help" className="text-[15px]" />
        Data belum cukup untuk dianalisis
      </span>
    );
  }

  const pct = Math.max(0, Math.min(100, Number(score)));
  const barColor = pct >= 80 ? 'bg-blue-scale-5' : pct >= 60 ? 'bg-blue-scale-4' : 'bg-blue-scale-3';

  return (
    <div className={compact ? 'flex items-center gap-2' : 'space-y-1'}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-sm font-semibold text-blue-scale-5 tabular-nums">
          {pct.toFixed(0)}<span className="text-xs font-normal text-on-surface-variant">/100</span>
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Skor urutan prioritas pemeriksaan"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`h-2 overflow-hidden rounded-full bg-blue-scale-1 ${compact ? 'w-20' : 'w-full'}`}
      >
        <div className={`h-full rounded-full transition-all duration-enter ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CompletenessMeter({ pct, label = 'Kelengkapan Data' }: { pct: number; label?: string }) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const isComplete = clamped >= 90;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-on-surface-variant">{label}</span>
        <span className={`font-mono font-semibold tabular-nums ${isComplete ? 'text-primary' : 'text-warning'}`}>
          {clamped}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container"
      >
        <div
          className={`h-full rounded-full transition-all duration-enter ${isComplete ? 'bg-primary' : 'bg-warning'}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function KpiCard({
  label,
  value,
  caption,
  icon,
  highlightWarning = false,
}: {
  label: string;
  value: string | number;
  caption?: string;
  icon: string;
  highlightWarning?: boolean;
}) {
  return (
    <div className="min-w-[200px] snap-start rounded-md border border-outline-variant bg-surface-container-lowest p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-semibold text-on-surface-variant">{label}</span>
        <span
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-DEFAULT ${
            highlightWarning ? 'bg-warning-container text-warning' : 'bg-primary-container text-primary'
          }`}
        >
          <Icon name={icon} className="text-[20px]" />
        </span>
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-on-surface tabular-nums font-mono">{value}</div>
      {caption ? <div className="mt-1 text-xs font-medium text-on-surface-variant">{caption}</div> : null}
    </div>
  );
}

export function ProcessStepper({ currentStage }: { currentStage: number }) {
  const safeStage = Math.max(1, Math.min(7, currentStage || 1));
  const pct = Math.round((safeStage / 7) * 100);

  return (
    <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-4">
      {/* Desktop horizontal 7 steps */}
      <div className="hidden lg:grid lg:grid-cols-7 lg:gap-2">
        {PROCESS_STAGES_LABELS.map((stageName, idx) => {
          const stepNum = idx + 1;
          const isDone = stepNum < safeStage;
          const isCurrent = stepNum === safeStage;
          return (
            <div key={stageName} className="flex flex-col items-center text-center">
              <div className="flex w-full items-center">
                <div className={`h-0.5 flex-1 ${idx === 0 ? 'invisible' : isDone || isCurrent ? 'bg-primary' : 'bg-surface-container-high'}`} />
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    isDone
                      ? 'bg-primary text-white'
                      : isCurrent
                        ? 'bg-primary-container text-primary ring-2 ring-primary'
                        : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {isDone ? <Icon name="check" className="text-[16px]" /> : stepNum}
                </div>
                <div className={`h-0.5 flex-1 ${idx === 6 ? 'invisible' : isDone ? 'bg-primary' : 'bg-surface-container-high'}`} />
              </div>
              <span className={`mt-1.5 text-xs ${isCurrent ? 'font-semibold text-primary' : 'text-on-surface-variant'}`}>
                {stageName}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile compact progress bar */}
      <div className="lg:hidden space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-primary">
            Tahap {safeStage} dari 7: {PROCESS_STAGES_LABELS[safeStage - 1]}
          </span>
          <span className="font-mono text-on-surface-variant tabular-nums">{pct}%</span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={safeStage}
          aria-valuemin={1}
          aria-valuemax={7}
          className="h-2 w-full overflow-hidden rounded-full bg-surface-container"
        >
          <div className="h-full rounded-full bg-primary transition-all duration-enter" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

export function AuditConfirmModal({
  open,
  title,
  decisionLabel,
  officerName,
  reason,
  onCancel,
  onConfirm,
  submitting = false,
}: {
  open: boolean;
  title: string;
  decisionLabel: string;
  officerName: string;
  reason: string;
  onCancel: () => void;
  onConfirm: () => void;
  submitting?: boolean;
}) {
  if (!open) return null;
  const nowStr = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-labelledby="audit-modal-title">
      <div className="w-full max-w-lg rounded-md border-2 border-primary bg-surface-container-lowest p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-primary">
            <Icon name="verified_user" className="text-[22px]" />
          </span>
          <div>
            <h3 id="audit-modal-title" className="text-lg font-semibold text-on-surface">
              {title}
            </h3>
            <p className="mt-1 text-sm text-on-surface-variant">
              Tindakan ini akan direkam secara permanen ke dalam Audit Log yang tidak dapat diubah.
            </p>
          </div>
        </div>

        <dl className="mt-4 space-y-2 rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-on-surface-variant">Tindakan / Keputusan</dt>
            <dd className="font-semibold text-on-surface text-right">{decisionLabel}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-on-surface-variant">Petugas Pencatat</dt>
            <dd className="font-medium text-on-surface text-right">{officerName}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-on-surface-variant">Waktu Pencatatan</dt>
            <dd className="font-mono text-xs text-on-surface text-right">{nowStr}</dd>
          </div>
          <div className="border-t border-outline-variant pt-2">
            <dt className="text-xs text-on-surface-variant">Alasan Tercatat</dt>
            <dd className="mt-0.5 text-sm text-on-surface">{reason}</dd>
          </div>
        </dl>

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-DEFAULT border border-outline-variant bg-white px-4 py-2 text-sm font-semibold text-on-surface hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-DEFAULT bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-secondary disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Icon name="lock_clock" className="text-[18px]" />
            {submitting ? 'Menyimpan...' : 'Konfirmasi & Simpan'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function BottomSheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-slate-900/45 lg:hidden" role="dialog" aria-modal="true">
      <div className="w-full rounded-t-lg bg-surface-container-lowest p-5 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="mb-4 flex items-center justify-between border-b border-outline-variant pb-3">
          <h3 className="text-base font-semibold text-on-surface">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="rounded-full p-1 text-on-surface-variant hover:bg-surface-container"
          >
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PrivacyFooter() {
  return (
    <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-4 text-xs text-on-surface-variant">
      <div className="flex items-center gap-1.5">
        <Icon name="lock" className="text-[15px] text-primary" />
        <span>
          Data pribadi dilindungi. Identitas disamarkan pada daftar operasional dan tidak dibuka ke publik.
        </span>
      </div>
      <span>BansosSmart AI · Proyek Akhir PPSI · Provinsi Lampung</span>
    </footer>
  );
}
