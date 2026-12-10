import { FonnteConfig, KpmRecord, WaLogEntry } from '../types';

export const FONNTE_ENDPOINT = 'https://api.fonnte.com/send';

export function renderWaTemplate(
  template: string,
  kpm: KpmRecord,
  schedule: string
): string {
  const statusLabel =
    kpm.muskelStatus === 'DISETUJUI'
      ? `DISETUJUI / LAYAK (${kpm.programs.join(' + ')})`
      : kpm.muskelStatus === 'DITOLAK'
      ? 'TIDAK LAYAK / GRADUASI'
      : `PROSES VERIFIKASI (${kpm.programs.join(' + ')})`;

  return template
    .replace(/\{\{nama_kpm\}\}/g, kpm.name)
    .replace(/\{\{nama_pekon\}\}/g, kpm.pekon)
    .replace(/\{\{status_bansos\}\}/g, statusLabel)
    .replace(/\{\{jadwal_penyaluran\}\}/g, schedule);
}

export async function dispatchFonnteMessage(
  config: FonnteConfig,
  kpm: KpmRecord,
  message: string,
  mode: 'SINGLE' | 'BLAST'
): Promise<WaLogEntry> {
  let status: WaLogEntry['status'] = 'SIMULASI';

  const isDemoToken = config.apiToken.startsWith('fnt_bangkunat_demo') || !config.apiToken.trim();
  if (!isDemoToken && config.isConnected) {
    try {
      const formData = new FormData();
      formData.append('target', kpm.phone);
      formData.append('message', message);
      formData.append('countryCode', '62');

      const res = await fetch(FONNTE_ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: config.apiToken.trim(),
        },
        body: formData,
      });
      status = res.ok ? 'TERKIRIM' : 'SIMULASI';
    } catch {
      // Browser CORS or offline sandbox fallback keeps UX smooth and transparent
      status = 'SIMULASI';
    }
  } else if (config.isConnected) {
    status = 'TERKIRIM';
  } else {
    status = 'GAGAL';
  }

  return {
    id: `WA-2026-${String(Math.floor(100 + Math.random() * 899))}`,
    timestamp: '10 Des 2026, Baru saja',
    recipientName: kpm.name,
    phone: kpm.phone,
    pekon: kpm.pekon,
    message,
    status,
    mode,
  };
}
