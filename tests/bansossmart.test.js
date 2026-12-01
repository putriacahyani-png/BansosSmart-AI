import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { PassThrough } from 'node:stream';
import fs from 'node:fs';
import path from 'node:path';
import { createDatabase } from '../server/db.js';
import { seedDatabase } from '../server/seed.js';
import { createApp } from '../server/app.js';
import { calculateMcdmScore, maskName, validateWeights } from '../server/scoring.js';

const CRITERIA_V12 = [
  { code: 'ekonomi', name: 'Indikator Kondisi Ekonomi', weight_pct: 35 },
  { code: 'tanggungan', name: 'Beban Tanggungan', weight_pct: 20 },
  { code: 'hunian', name: 'Kondisi Tempat Tinggal', weight_pct: 15 },
  { code: 'kerentanan', name: 'Kerentanan Sesuai Program', weight_pct: 20 },
  { code: 'perubahan', name: 'Perubahan Kondisi Terverifikasi', weight_pct: 10 },
];

test('Unit: validateWeights harus menerima 100% dan menolak selain 100%', () => {
  assert.equal(validateWeights(CRITERIA_V12).valid, true);
  const low = validateWeights(CRITERIA_V12.map((c, i) => (i === 0 ? { ...c, weight_pct: 30 } : c)));
  assert.equal(low.valid, false);
  assert.equal(low.total, 95);

  const high = validateWeights(CRITERIA_V12.map((c, i) => (i === 0 ? { ...c, weight_pct: 40 } : c)));
  assert.equal(high.valid, false);
  assert.equal(high.total, 105);
});

test('Unit: calculateMcdmScore menghitung skor 82.0 dan 76.0 secara akurat', () => {
  const res82 = calculateMcdmScore(CRITERIA_V12, [
    { criterion_code: 'ekonomi', normalized_value: 0.86, source_label: 'KK', verification_status: 'Terverifikasi' },
    { criterion_code: 'tanggungan', normalized_value: 0.90, source_label: 'KK', verification_status: 'Terverifikasi' },
    { criterion_code: 'hunian', normalized_value: 0.80, source_label: 'Foto', verification_status: 'Terverifikasi' },
    { criterion_code: 'kerentanan', normalized_value: 0.75, source_label: 'KK', verification_status: 'Terverifikasi' },
    { criterion_code: 'perubahan', normalized_value: 0.69, source_label: 'Form', verification_status: 'Terverifikasi' },
  ]);
  assert.equal(res82.insufficientData, false);
  assert.equal(res82.totalScore, 82.0);
  assert.equal(res82.dataQualityPct, 100);

  const res76 = calculateMcdmScore(CRITERIA_V12, [
    { criterion_code: 'ekonomi', normalized_value: 0.80 },
    { criterion_code: 'tanggungan', normalized_value: 0.80 },
    { criterion_code: 'hunian', normalized_value: 0.80 },
    { criterion_code: 'kerentanan', normalized_value: 0.60 },
    { criterion_code: 'perubahan', normalized_value: 0.80 },
  ]);
  assert.equal(res76.totalScore, 76.0);
});

test('Unit: Data kosong tidak diasumsikan dan Kill Switch menghentikan perhitungan', () => {
  const missing = calculateMcdmScore(CRITERIA_V12, [
    { criterion_code: 'ekonomi', normalized_value: null },
    { criterion_code: 'tanggungan', normalized_value: 0.7 },
  ]);
  assert.equal(missing.insufficientData, true);
  assert.equal(missing.totalScore, null);
  assert.match(missing.statusLabel, /Data belum cukup untuk dianalisis/i);

  const killed = calculateMcdmScore(CRITERIA_V12, [{ criterion_code: 'ekonomi', normalized_value: 0.9 }], false);
  assert.equal(killed.analysisEnabled, false);
  assert.equal(killed.totalScore, null);
});

test('Unit: maskName menyamarkan nama asli dengan benar', () => {
  assert.equal(maskName('Siti Aminah'), 'S*** A*****');
});

test('Guardrail: Tidak ada kata terlarang (layak, berhak, lolos) pada UI & scoring', () => {
  const srcDir = path.join(process.cwd(), 'src');
  const files = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
    }
  }
  walk(srcDir);
  const forbiddenRegex = /\b(layak|berhak|lolos)\b/i;
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(forbiddenRegex.test(content), false, `Kata terlarang ditemukan di ${file}`);
  }
});

async function startTestApp() {
  const db = createDatabase(':memory:');
  seedDatabase(db);
  const app = createApp(db);
  return { app, db };
}

async function reqJson(app, pathname, options = {}) {
  const socket = new PassThrough();
  const req = new http.IncomingMessage(socket);
  req.method = options.method || 'GET';
  req.url = pathname;
  req.headers = {
    'content-type': 'application/json',
    ...Object.fromEntries(
      Object.entries(options.headers || {}).map(([k, v]) => [k.toLowerCase(), v])
    ),
  };

  if (options.body) {
    const buf = Buffer.from(options.body, 'utf8');
    req.headers['content-length'] = String(buf.length);
    process.nextTick(() => {
      req.push(buf);
      req.push(null);
    });
  } else {
    process.nextTick(() => req.push(null));
  }

  return new Promise((resolve, reject) => {
    const res = new http.ServerResponse(req);
    const chunks = [];
    res.assignSocket(socket);
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);
    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      return origWrite(chunk, encoding, cb);
    };
    res.end = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      const raw = Buffer.concat(chunks).toString('utf8');
      let data = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = { raw };
      }
      resolve({ status: res.statusCode, data });
      return origEnd(chunk, encoding, cb);
    };
    res.on('error', reject);
    app(req, res);
  });
}

async function loginAs(app, username) {
  const r = await reqJson(app, '/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password: 'password123' }),
  });
  assert.equal(r.status, 200);
  return r.data.token;
}

test('API & RBAC: Autentikasi, pembatasan peran, isolasi wilayah, dan validasi input', async () => {
  const { app } = await startTestApp();
  // 1. Unauthenticated blocked
  const unauth = await reqJson(app, '/api/submissions');
  assert.equal(unauth.status, 401);

  // 2. Wrong password returns 401
  const badLogin = await reqJson(app, '/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'dian', password: 'salah' }),
  });
  assert.equal(badLogin.status, 401);
  assert.equal(badLogin.data.error, 'Username atau kata sandi salah');

  const opToken = await loginAs(app, 'dian');
  const opLamselToken = await loginAs(app, 'op_lamsel');
  const verifToken = await loginAs(app, 'petugas');
  const valToken = await loginAs(app, 'budi');
  const adminToken = await loginAs(app, 'rina');
  const auditorToken = await loginAs(app, 'auditor');

  // 3. Operator tidak boleh mengakses Audit Log, Dashboard Pimpinan, atau Keputusan
  assert.equal((await reqJson(app, '/api/admin/audit-logs', { headers: { Authorization: `Bearer ${opToken}` } })).status, 403);
  assert.equal((await reqJson(app, '/api/dashboard/executive', { headers: { Authorization: `Bearer ${opToken}` } })).status, 403);
  assert.equal(
    (
      await reqJson(app, '/api/decisions/BS-2026-00802', {
        method: 'POST',
        headers: { Authorization: `Bearer ${opToken}` },
        body: JSON.stringify({ decision: 'Ditunda', reason: 'Test akses', official_ref: 'REF-1' }),
      })
    ).status,
    403
  );

  // 4. Isolasi wilayah: Operator Lamsel tidak boleh melihat usulan Bandar Lampung (BS-2026-00123)
  const crossRegion = await reqJson(app, '/api/submissions/BS-2026-00123', {
    headers: { Authorization: `Bearer ${opLamselToken}` },
  });
  assert.equal(crossRegion.status, 403);

  // 5. Auditor bisa membaca Audit Log & Executive, tapi ditolak saat mengubah bobot kriteria
  assert.equal((await reqJson(app, '/api/admin/audit-logs', { headers: { Authorization: `Bearer ${auditorToken}` } })).status, 200);
  assert.equal(
    (
      await reqJson(app, '/api/admin/criteria', {
        method: 'POST',
        headers: { Authorization: `Bearer ${auditorToken}` },
        body: JSON.stringify({ criteria: CRITERIA_V12, change_reason: 'Test', approved_by_official: true }),
      })
    ).status,
    403
  );

  // 6. Validasi input wajib sisi server
  const invalidSub = await reqJson(app, '/api/submissions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${opToken}` },
    body: JSON.stringify({ full_name: '' }),
  });
  assert.equal(invalidSub.status, 400);

  const invalidWeight = await reqJson(app, '/api/admin/criteria', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      criteria: CRITERIA_V12.map((c) => ({ ...c, weight_pct: 10 })),
      change_reason: 'Bobot salah',
      approved_by_official: true,
    }),
  });
  assert.equal(invalidWeight.status, 400);

  // 7. Alur End-to-End: Operator -> Admin Assign -> Verifikator -> Validator -> Audit Log
  const created = await reqJson(app, '/api/submissions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${opToken}` },
    body: JSON.stringify({
      full_name: 'Kartini Sari',
      region_id: 1,
      district_name: 'Sukarame',
      village_name: 'Kel. Way Dadi',
      members: [{ relation: 'Kepala Keluarga', age: 40, condition_indicator: 'Buruh' }],
      documents: [{ doc_type: 'Kartu Keluarga', file_name: 'kk.pdf', file_size: 400000 }],
      criteria_inputs: { ekonomi: 0.8, tanggungan: 0.8, hunian: 0.8, kerentanan: 0.6, perubahan: 0.8 },
    }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.reference_code, 'BS-2026-01249');
  assert.equal(created.data.priority_score, 76);

  const assigned = await reqJson(app, `/api/submissions/${created.data.reference_code}/assign`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ due_date: '2026-12-01' }),
  });
  assert.equal(assigned.status, 201);

  const verified = await reqJson(app, `/api/verifications/${assigned.data.taskId}/submit`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${verifToken}` },
    body: JSON.stringify({
      inspection_type: 'Lapangan',
      inspection_date: '2026-11-26',
      criteria_checks: { ekonomi: 'Sesuai dengan berkas' },
      findings: 'Sesuai kondisi lapangan.',
      validator_notes: 'Siap divalidasi.',
    }),
  });
  assert.equal(verified.status, 200);
  assert.equal(verified.data.submissionStatus, 'Menunggu Validasi');

  const decided = await reqJson(app, `/api/decisions/${created.data.reference_code}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${valToken}` },
    body: JSON.stringify({
      decision: 'Disetujui sesuai Proses Resmi',
      reason: 'Telah diverifikasi sesuai pedoman program.',
      official_ref: 'BA-DINSOS-LPG/2026/XI/099',
    }),
  });
  assert.equal(decided.status, 201);
  assert.equal(decided.data.status, 'Disetujui sesuai Proses Resmi');

  const logs = await reqJson(app, `/api/admin/audit-logs?q=${created.data.reference_code}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(logs.status, 200);
  assert.ok(logs.data.logs.length >= 4);
});
