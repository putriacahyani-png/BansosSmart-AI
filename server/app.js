import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { verifyPassword, writeAuditLog } from './db.js';
import { calculateMcdmScore, maskName, validateWeights } from './scoring.js';

const TOKEN_SECRET = process.env.SESSION_SECRET || 'bansossmart-academic-demo-secret-2026';

export function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createApp(db) {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Helper: get user with role & region
  function getUserProfile(userId) {
    return db
      .prepare(`
        SELECT u.id, u.name, u.username, u.status,
               r.code as role, r.label as roleLabel,
               ura.region_id as regionId, reg.name as regionName
        FROM users u
        JOIN user_role_assignments ura ON ura.user_id = u.id
        JOIN roles r ON r.id = ura.role_id
        LEFT JOIN regions reg ON reg.id = ura.region_id
        WHERE u.id = ?
      `)
      .get(userId);
  }

  function getActiveRuleAndCriteria() {
    const rv = db
      .prepare("SELECT * FROM rule_versions WHERE status = 'Aktif' ORDER BY id DESC LIMIT 1")
      .get();
    if (!rv) return { ruleVersion: null, criteria: [] };
    const criteria = db
      .prepare('SELECT * FROM criteria WHERE rule_version_id = ? ORDER BY sort_order ASC')
      .all(rv.id);
    return { ruleVersion: rv, criteria };
  }

  function isAnalysisEnabled() {
    const row = db.prepare("SELECT value FROM system_settings WHERE key = 'analysis_enabled'").get();
    return row ? row.value === 'true' : true;
  }

  function findSubmission(refOrId) {
    const isNum = /^\d+$/.test(String(refOrId));
    return db
      .prepare(`
        SELECT s.*, a.reference_code, a.full_name, a.masked_name, a.region_id, a.district_name, a.village_name,
               reg.name as region_name, pp.name as period_name, ap.name as program_name
        FROM submissions s
        JOIN applicants a ON a.id = s.applicant_id
        JOIN regions reg ON reg.id = a.region_id
        JOIN program_periods pp ON pp.id = s.program_period_id
        JOIN assistance_programs ap ON ap.id = pp.program_id
        WHERE ${isNum ? 's.id = ?' : 'a.reference_code = ?'}
      `)
      .get(isNum ? Number(refOrId) : String(refOrId));
  }

  // Auth Middleware
  function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const payload = verifyToken(token);
    if (!payload) {
      return res.status(401).json({ error: 'Sesi berakhir atau tidak valid. Silakan masuk kembali.' });
    }
    const profile = getUserProfile(payload.userId);
    if (!profile || profile.status !== 'aktif') {
      return res.status(401).json({ error: 'Akun tidak aktif atau tidak ditemukan.' });
    }
    req.user = profile;
    next();
  }

  function requireRole(...allowedRoles) {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ error: 'Autentikasi diperlukan.' });
      }
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          error: `Akses ditolak: peran ${req.user.roleLabel} tidak berwenang melakukan tindakan ini.`,
        });
      }
      next();
    };
  }

  // ================== AUTH ENDPOINTS ==================
  app.get('/api/auth/demo-users', (req, res) => {
    const users = db
      .prepare(`
        SELECT u.id, u.name, u.username, r.code as role, r.label as roleLabel, reg.name as regionName
        FROM users u
        JOIN user_role_assignments ura ON ura.user_id = u.id
        JOIN roles r ON r.id = ura.role_id
        LEFT JOIN regions reg ON reg.id = ura.region_id
        WHERE u.status = 'aktif'
        ORDER BY u.id ASC
      `)
      .all();
    res.json({ users });
  });

  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'Username dan kata sandi wajib diisi.' });
    }
    const userRow = db.prepare('SELECT * FROM users WHERE username = ?').get(String(username).trim());
    if (!userRow || !verifyPassword(String(password), userRow.password_hash)) {
      return res.status(401).json({ error: 'Username atau kata sandi salah' });
    }
    const profile = getUserProfile(userRow.id);
    const token = signToken({ userId: profile.id, role: profile.role, exp: Date.now() + 24 * 60 * 60 * 1000 });
    writeAuditLog(db, {
      userId: profile.id,
      userName: profile.name,
      userRole: profile.roleLabel,
      action: 'MASUK_SISTEM',
      objectType: 'session',
      objectId: profile.username,
      reason: 'Pengguna berhasil masuk ke aplikasi.',
    });
    res.json({ token, user: profile });
  });

  app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json({ user: req.user });
  });

  // ================== META ENDPOINTS ==================
  app.get('/api/meta', requireAuth, (req, res) => {
    const programs = db.prepare('SELECT * FROM assistance_programs').all();
    const periods = db.prepare('SELECT * FROM program_periods').all();
    const kabKota = db
      .prepare("SELECT * FROM regions WHERE region_type = 'kabupaten_kota' ORDER BY id ASC")
      .all();
    const kecamatan = db
      .prepare("SELECT * FROM regions WHERE region_type = 'kecamatan' ORDER BY id ASC")
      .all();
    const { ruleVersion, criteria } = getActiveRuleAndCriteria();
    const analysisEnabled = isAnalysisEnabled();
    const disabledReasonRow = db
      .prepare("SELECT value FROM system_settings WHERE key = 'analysis_disabled_reason'")
      .get();

    res.json({
      programs,
      periods,
      regions: kabKota.map((k) => ({
        ...k,
        districts: kecamatan.filter((d) => d.parent_id === k.id),
      })),
      activeRule: ruleVersion,
      criteria,
      analysisEnabled,
      analysisDisabledReason: disabledReasonRow?.value || null,
    });
  });

  // ================== DASHBOARDS ==================
  app.get('/api/dashboard/operational', requireAuth, (req, res) => {
    const regions = db
      .prepare("SELECT id, name, aggregate_total FROM regions WHERE region_type = 'kabupaten_kota' ORDER BY aggregate_total DESC")
      .all();
    const seededBaseCount = 7;
    const totalActual = db.prepare('SELECT COUNT(*) as c FROM submissions').get().c;
    const extraCount = Math.max(0, totalActual - seededBaseCount);

    // Tambahan per wilayah jika ada usulan baru di DB
    const extraByRegion = db
      .prepare(`
        SELECT a.region_id, COUNT(*) as c
        FROM submissions s JOIN applicants a ON a.id = s.applicant_id
        WHERE s.id > 7
        GROUP BY a.region_id
      `)
      .all();
    const extraMap = new Map(extraByRegion.map((r) => [r.region_id, r.c]));

    const regionalCounts = regions.map((r) => ({
      id: r.id,
      name: r.name,
      count: r.aggregate_total + (extraMap.get(r.id) || 0),
    }));
    const totalProposals = 1248 + extraCount;

    const statusCountsLive = db
      .prepare('SELECT status, COUNT(*) as c FROM submissions WHERE id > 7 GROUP BY status')
      .all();
    const liveStatusMap = new Map(statusCountsLive.map((s) => [s.status, s.c]));

    const kpis = {
      totalUsulan: totalProposals,
      menungguPemeriksaan: 312 + (liveStatusMap.get('Diajukan') || 0) + (liveStatusMap.get('Draft') || 0),
      dalamVerifikasi: 418 + (liveStatusMap.get('Dalam Verifikasi') || 0) + (liveStatusMap.get('Menunggu Verifikasi') || 0),
      perluPerbaikan: 47 + (liveStatusMap.get('Perlu Perbaikan') || 0),
      menungguValidasi: 295 + (liveStatusMap.get('Menunggu Validasi') || 0),
      tugasBelumSelesai: 176 + db.prepare("SELECT COUNT(*) as c FROM verification_tasks WHERE status != 'Selesai' AND id > 2").get().c,
      kelengkapanWajibPct: 89.4,
    };

    const actionItems = db
      .prepare(`
        SELECT s.id, a.reference_code, a.masked_name, reg.name as region_name, s.status, s.has_duplicate_flag, s.priority_score
        FROM submissions s
        JOIN applicants a ON a.id = s.applicant_id
        JOIN regions reg ON reg.id = a.region_id
        ORDER BY s.id DESC
        LIMIT 5
      `)
      .all();

    const recentLogs = db
      .prepare('SELECT id, user_name, user_role, action, object_id, reason, created_at FROM audit_logs ORDER BY id DESC LIMIT 6')
      .all();

    res.json({
      kpis,
      regionalCounts,
      statusBreakdown: [
        { label: 'Dalam Verifikasi', value: kpis.dalamVerifikasi },
        { label: 'Menunggu Pemeriksaan', value: kpis.menungguPemeriksaan },
        { label: 'Menunggu Validasi', value: kpis.menungguValidasi },
        { label: 'Perlu Perbaikan', value: kpis.perluPerbaikan },
        { label: 'Selesai / Diputuskan', value: Math.max(0, totalProposals - kpis.dalamVerifikasi - kpis.menungguPemeriksaan - kpis.menungguValidasi - kpis.perluPerbaikan) },
      ],
      quarterlyTrend: [
        { label: 'Triwulan I', value: totalProposals },
        { label: 'Triwulan II (Proyeksi)', value: 1180 },
        { label: 'Triwulan III (Proyeksi)', value: 1310 },
        { label: 'Triwulan IV (Proyeksi)', value: 1290 },
      ],
      stageDurations: [
        { stage: 'Pencatatan & Kelengkapan', days: 1.2 },
        { stage: 'Pemeriksaan Duplikasi', days: 0.8 },
        { stage: 'Analisis Prioritas', days: 0.3 },
        { stage: 'Verifikasi Lapangan', days: 3.1 },
        { stage: 'Validasi & Keputusan', days: 1.6 },
      ],
      actionItems,
      recentLogs,
    });
  });

  app.get('/api/dashboard/executive', requireAuth, requireRole('pimpinan', 'admin', 'auditor'), (req, res) => {
    const totalActual = db.prepare('SELECT COUNT(*) as c FROM submissions').get().c;
    const extraCount = Math.max(0, totalActual - 7);
    const extraDecisions = db.prepare('SELECT decision, COUNT(*) as c FROM decisions WHERE id > 1 GROUP BY decision').all();
    const decMap = new Map(extraDecisions.map((d) => [d.decision, d.c]));

    const regions = db
      .prepare("SELECT id, name, aggregate_total FROM regions WHERE region_type = 'kabupaten_kota' ORDER BY aggregate_total DESC")
      .all();
    const extraByRegion = db
      .prepare('SELECT a.region_id, COUNT(*) as c FROM submissions s JOIN applicants a ON a.id = s.applicant_id WHERE s.id > 7 GROUP BY a.region_id')
      .all();
    const extraRegMap = new Map(extraByRegion.map((r) => [r.region_id, r.c]));

    const approved = 384 + (decMap.get('Disetujui sesuai Proses Resmi') || 0);
    const rejected = 142 + (decMap.get('Tidak Disetujui') || 0);
    const postponed = 68 + (decMap.get('Ditunda') || 0);
    const returned = 48 + (decMap.get('Kembalikan untuk Perbaikan') || 0);
    const totalDecisions = approved + rejected + postponed + returned;

    const dupRows = db.prepare('SELECT status, COUNT(*) as c FROM duplicate_reviews WHERE id > 1 GROUP BY status').all();
    const dupMap = new Map(dupRows.map((d) => [d.status, d.c]));
    const dupConfirmed = 19 + (dupMap.get('Duplikat') || 0);
    const dupNot = 32 + (dupMap.get('Bukan Duplikat') || 0);
    const dupPending = 13 + (dupMap.get('Menunggu') || 0);

    const regionalStats = regions.map((r) => {
      const total = r.aggregate_total + (extraRegMap.get(r.id) || 0);
      const ratioMap = {
        'Kota Bandar Lampung': { verifPct: 76, approved: 132, inProgress: 185, returned: 95 },
        'Kab. Lampung Selatan': { verifPct: 71, approved: 102, inProgress: 152, returned: 78 },
        'Kab. Pesawaran': { verifPct: 68, approved: 64, inProgress: 98, returned: 52 },
        'Kab. Pringsewu': { verifPct: 74, approved: 49, inProgress: 74, returned: 39 },
        'Kota Metro': { verifPct: 82, approved: 37, inProgress: 61, returned: 30 },
      };
      const meta = ratioMap[r.name] || { verifPct: 70, approved: 0, inProgress: total, returned: 0 };
      return {
        id: r.id,
        name: r.name,
        total,
        verificationProgressPct: meta.verifPct,
        approved: meta.approved,
        inProgress: meta.inProgress,
        returned: meta.returned,
      };
    });

    res.json({
      aggregateOnly: true,
      kpis: {
        kelengkapanDataWajibPct: 89.4,
        usulanDiproses: 1248 + extraCount,
        rekomendasiDenganAlasanPct: 100.0,
        keputusanTercatat: totalDecisions,
      },
      regionalStats,
      stageDurations: [
        { stage: 'Pencatatan & Kelengkapan', days: 1.2 },
        { stage: 'Pemeriksaan Duplikasi', days: 0.8 },
        { stage: 'Analisis Prioritas', days: 0.3 },
        { stage: 'Verifikasi Lapangan', days: 3.1 },
        { stage: 'Validasi & Keputusan', days: 1.6 },
      ],
      totalDurationDays: 7.0,
      decisionSummary: {
        disetujui: approved,
        tidakDisetujui: rejected,
        ditunda: postponed,
        perbaikan: returned,
      },
      duplicateSummary: {
        total: dupConfirmed + dupNot + dupPending,
        duplikat: dupConfirmed,
        bukanDuplikat: dupNot,
        menunggu: dupPending,
      },
    });
  });

  // ================== SUBMISSIONS & APPLICANTS ==================
  app.get('/api/submissions', requireAuth, (req, res) => {
    const { q, region_id, status, completeness, duplicate, page = '1', limit = '6' } = req.query;

    const conditions = [];
    const params = [];

    // Pembatasan wilayah jika akun terikat wilayah tertentu
    if (req.user.role === 'operator' && req.user.regionId) {
      conditions.push('a.region_id = ?');
      params.push(req.user.regionId);
    }

    if (q) {
      conditions.push('(a.reference_code LIKE ? OR a.masked_name LIKE ? OR reg.name LIKE ?)');
      const term = `%${String(q).trim()}%`;
      params.push(term, term, term);
    }
    if (region_id) {
      conditions.push('a.region_id = ?');
      params.push(Number(region_id));
    }
    if (status) {
      conditions.push('s.status = ?');
      params.push(String(status));
    }
    if (completeness === 'lengkap') {
      conditions.push('s.completeness_pct >= 90');
    } else if (completeness === 'kurang') {
      conditions.push('s.completeness_pct < 90');
    }
    if (duplicate === 'ya') {
      conditions.push('s.has_duplicate_flag = 1');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const pageNum = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 6));
    const offset = (pageNum - 1) * pageSize;

    const rows = db
      .prepare(`
        SELECT s.id, a.reference_code, a.masked_name, a.region_id, reg.name as region_name,
               a.district_name, s.status, s.current_stage, s.completeness_pct,
               s.has_duplicate_flag, s.priority_score, s.priority_rank, s.data_quality_pct, s.rule_version, s.submitted_at
        FROM submissions s
        JOIN applicants a ON a.id = s.applicant_id
        JOIN regions reg ON reg.id = a.region_id
        ${whereClause}
        ORDER BY COALESCE(s.priority_score, -1) DESC, s.id DESC
        LIMIT ? OFFSET ?
      `)
      .all(...params, pageSize, offset);

    const actualTotal = db
      .prepare(`
        SELECT COUNT(*) as c
        FROM submissions s
        JOIN applicants a ON a.id = s.applicant_id
        JOIN regions reg ON reg.id = a.region_id
        ${whereClause}
      `)
      .get(...params).c;

    // Untuk tampilan demo tanpa filter, tampilkan konteks total dataset 1.248
    const hasFilter = Boolean(q || region_id || status || completeness || duplicate || (req.user.role === 'operator' && req.user.regionId));
    const displayTotal = hasFilter ? actualTotal : 1248 + Math.max(0, actualTotal - 7);

    res.json({
      items: rows,
      pagination: {
        page: pageNum,
        limit: pageSize,
        actualTotal,
        displayTotal,
      },
    });
  });

  app.get('/api/submissions/:refOrId', requireAuth, (req, res) => {
    const sub = findSubmission(req.params.refOrId);
    if (!sub) {
      return res.status(404).json({ error: 'Usulan tidak ditemukan.' });
    }
    if (req.user.role === 'operator' && req.user.regionId && sub.region_id !== req.user.regionId) {
      return res.status(403).json({ error: 'Akses ditolak: usulan berada di luar wilayah kewenangan Anda.' });
    }

    const members = db.prepare('SELECT * FROM household_members WHERE applicant_id = ?').all(sub.applicant_id);
    const documents = db.prepare('SELECT * FROM documents WHERE submission_id = ?').all(sub.id);
    const criterionValues = db.prepare('SELECT * FROM criterion_values WHERE submission_id = ?').all(sub.id);
    const latestRun = db
      .prepare('SELECT * FROM analysis_runs WHERE submission_id = ? ORDER BY id DESC LIMIT 1')
      .get(sub.id);
    const analysisDetails = latestRun
      ? db.prepare('SELECT * FROM analysis_details WHERE analysis_run_id = ?').all(latestRun.id)
      : [];
    const verificationTask = db
      .prepare(`
        SELECT vt.*, u.name as assigned_to_name
        FROM verification_tasks vt
        JOIN users u ON u.id = vt.assigned_to_user_id
        WHERE vt.submission_id = ?
        ORDER BY vt.id DESC LIMIT 1
      `)
      .get(sub.id);
    const verificationResult = verificationTask
      ? db.prepare('SELECT * FROM verification_results WHERE task_id = ? ORDER BY id DESC LIMIT 1').get(verificationTask.id)
      : null;
    const decision = db
      .prepare(`
        SELECT d.*, u.name as approver_name
        FROM decisions d
        JOIN users u ON u.id = d.approver_id
        WHERE d.submission_id = ?
        ORDER BY d.id DESC LIMIT 1
      `)
      .get(sub.id);
    const duplicateReviews = db
      .prepare('SELECT * FROM duplicate_reviews WHERE submission_id = ?')
      .all(sub.id);
    const historyLogs = db
      .prepare('SELECT * FROM audit_logs WHERE object_id = ? ORDER BY id DESC')
      .all(sub.reference_code);

    // Jangan kirim full_name jika tidak berwenang; selalu kirim masked_name di ringkasan
    const analysisEnabled = isAnalysisEnabled();

    res.json({
      submission: {
        id: sub.id,
        reference_code: sub.reference_code,
        masked_name: sub.masked_name,
        region_id: sub.region_id,
        region_name: sub.region_name,
        district_name: sub.district_name,
        village_name: sub.village_name,
        program_name: sub.program_name,
        period_name: sub.period_name,
        submitted_at: sub.submitted_at,
        status: sub.status,
        current_stage: sub.current_stage,
        completeness_pct: sub.completeness_pct,
        missing_items: JSON.parse(sub.missing_items_json || '[]'),
        has_duplicate_flag: Boolean(sub.has_duplicate_flag),
        priority_score: analysisEnabled ? sub.priority_score : null,
        priority_rank: analysisEnabled ? sub.priority_rank : null,
        data_quality_pct: sub.data_quality_pct,
        rule_version: sub.rule_version,
      },
      analysisEnabled,
      members,
      documents,
      criterionValues,
      analysis: latestRun
        ? {
            ...latestRun,
            insufficient_data: Boolean(latestRun.insufficient_data),
            ai_summary: JSON.parse(latestRun.ai_summary_json || '[]'),
            details: analysisDetails,
          }
        : null,
      verificationTask,
      verificationResult: verificationResult
        ? {
            ...verificationResult,
            criteria_checks: JSON.parse(verificationResult.criteria_checks_json || '{}'),
            needs_recheck: Boolean(verificationResult.needs_recheck),
          }
        : null,
      decision,
      duplicateReviews,
      historyLogs,
    });
  });

  app.post('/api/submissions', requireAuth, requireRole('operator', 'admin'), (req, res) => {
    const {
      full_name,
      region_id,
      district_name,
      village_name,
      program_period_id,
      members = [],
      documents = [],
      criteria_inputs = {},
      save_as_draft = false,
    } = req.body || {};

    if (!full_name || String(full_name).trim().length < 2) {
      return res.status(400).json({ error: 'Nama calon penerima wajib diisi (minimal 2 karakter).' });
    }
    if (!region_id || !district_name || !village_name) {
      return res.status(400).json({ error: 'Wilayah bertingkat (Kabupaten/Kota, Kecamatan, Desa/Kelurahan) wajib dilengkapi.' });
    }
    if (req.user.role === 'operator' && req.user.regionId && Number(region_id) !== req.user.regionId) {
      return res.status(403).json({ error: 'Akses ditolak: Operator hanya dapat mencatat usulan pada wilayah tugasnya.' });
    }

    const region = db.prepare('SELECT * FROM regions WHERE id = ?').get(Number(region_id));
    if (!region) {
      return res.status(400).json({ error: 'Wilayah tidak ditemukan.' });
    }

    // Generate next BS-2026-01249+
    const lastApp = db.prepare("SELECT reference_code FROM applicants WHERE reference_code LIKE 'BS-2026-%' ORDER BY id DESC LIMIT 1").get();
    let nextNum = 1249;
    if (lastApp) {
      const parsed = Number(lastApp.reference_code.replace('BS-2026-', ''));
      if (!Number.isNaN(parsed) && parsed >= 1249) nextNum = parsed + 1;
    }
    const refCode = `BS-2026-${String(nextNum).padStart(5, '0')}`;
    const now = new Date().toISOString();
    const masked = maskName(full_name);

    const periodRow = program_period_id
      ? db.prepare('SELECT id FROM program_periods WHERE id = ?').get(Number(program_period_id))
      : db.prepare('SELECT id FROM program_periods LIMIT 1').get();

    const appRes = db
      .prepare('INSERT INTO applicants (reference_code, full_name, masked_name, region_id, district_name, village_name, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(refCode, String(full_name).trim(), masked, Number(region_id), String(district_name).trim(), String(village_name).trim(), 'aktif', now);
    const applicantId = Number(appRes.lastInsertRowid);

    const insertMember = db.prepare('INSERT INTO household_members (applicant_id, relation, age, condition_indicator) VALUES (?, ?, ?, ?)');
    for (const m of members) {
      if (m.relation) {
        insertMember.run(applicantId, String(m.relation), Number(m.age) || 0, String(m.condition_indicator || 'Belum tersedia — perlu verifikasi'));
      }
    }

    // Check completeness honestly
    const missing = [];
    if (members.length === 0) missing.push('Daftar anggota keluarga belum diisi');
    const validDocs = (documents || []).filter((d) => !d.failed);
    if (validDocs.length === 0) missing.push('Dokumen pendukung wajib belum terunggah');
    const { ruleVersion, criteria } = getActiveRuleAndCriteria();

    const valuesToInsert = criteria.map((c) => {
      const inp = criteria_inputs[c.code];
      const hasVal = inp !== undefined && inp !== null && inp !== '';
      if (!hasVal) missing.push(`${c.name} belum tersedia`);
      return {
        criterion_code: c.code,
        normalized_value: hasVal ? Number(inp) : null,
        raw_summary: hasVal ? 'Diinput oleh operator pada pendataan' : 'Belum tersedia — perlu verifikasi',
        source_label: hasVal ? 'Formulir Usulan' : 'Belum tersedia',
        verification_status: hasVal ? 'Menunggu Verifikasi' : 'Belum Tersedia',
      };
    });

    const totalChecks = 2 + criteria.length;
    const completedChecks = totalChecks - missing.length;
    const completenessPct = Math.round((completedChecks / totalChecks) * 100);

    // Duplicate heuristic check (nama sama di wilayah yang sama)
    const possibleDup = db
      .prepare('SELECT reference_code FROM applicants WHERE region_id = ? AND LOWER(full_name) = LOWER(?) AND id != ?')
      .get(Number(region_id), String(full_name).trim(), applicantId);

    const analysisEnabled = isAnalysisEnabled();
    const analysis = calculateMcdmScore(criteria, valuesToInsert, analysisEnabled);

    let status = 'Draft';
    let stage = 1;
    if (!save_as_draft) {
      if (completenessPct < 75) {
        status = 'Perlu Perbaikan';
        stage = 2;
      } else if (analysis.insufficientData) {
        status = 'Diajukan';
        stage = 3;
      } else {
        status = 'Direkomendasikan untuk Ditinjau';
        stage = 4;
      }
    }

    const subRes = db
      .prepare(`
        INSERT INTO submissions (
          applicant_id, program_period_id, submitted_at, status, current_stage,
          completeness_pct, missing_items_json, has_duplicate_flag, priority_score,
          priority_rank, data_quality_pct, rule_version, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        applicantId,
        periodRow.id,
        now,
        status,
        stage,
        completenessPct,
        JSON.stringify(missing),
        possibleDup ? 1 : 0,
        analysis.totalScore,
        analysis.totalScore !== null ? 150 : null,
        analysis.dataQualityPct,
        ruleVersion?.version_code || 'v1.2',
        req.user.id
      );
    const submissionId = Number(subRes.lastInsertRowid);

    const insertDoc = db.prepare(`
      INSERT INTO documents (submission_id, doc_type, file_name, file_key, mime_type, file_size, verification_status, error_message, uploaded_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const d of documents || []) {
      insertDoc.run(
        submissionId,
        d.doc_type || 'Dokumen Pendukung',
        d.file_name || 'berkas.pdf',
        `private/docs/${refCode}/${d.file_name || 'berkas.pdf'}`,
        d.mime_type || 'application/pdf',
        Number(d.file_size) || 512000,
        d.failed ? 'Perlu Unggah Ulang' : 'Menunggu Verifikasi',
        d.failed ? 'Gagal unggah: ukuran melebihi 5 MB atau format tidak didukung' : null,
        now
      );
    }

    const insertVal = db.prepare(`
      INSERT INTO criterion_values (submission_id, criterion_code, normalized_value, raw_summary, source_label, verification_status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const v of valuesToInsert) {
      insertVal.run(submissionId, v.criterion_code, v.normalized_value, v.raw_summary, v.source_label, v.verification_status);
    }

    const runId = Number(
      db
        .prepare('INSERT INTO analysis_runs (submission_id, rule_version_code, total_score, data_quality_pct, insufficient_data, ai_summary_json, calculated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(submissionId, ruleVersion?.version_code || 'v1.2', analysis.totalScore, analysis.dataQualityPct, analysis.insufficientData ? 1 : 0, JSON.stringify(analysis.aiSummary), now)
        .lastInsertRowid
    );
    const insertDet = db.prepare('INSERT INTO analysis_details (analysis_run_id, criterion_code, criterion_name, weight_pct, normalized_value, contribution, source_label, verification_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    for (const det of analysis.details) {
      insertDet.run(runId, det.criterion_code, det.criterion_name, det.weight_pct, det.normalized_value, det.contribution, det.source_label, det.verification_status);
    }

    if (possibleDup) {
      db.prepare('INSERT INTO duplicate_reviews (submission_id, matched_reference_code, similarity_reason, status) VALUES (?, ?, ?, ?)').run(
        submissionId,
        possibleDup.reference_code,
        'Kesamaan nama pada wilayah kabupaten/kota yang sama — perlu tinjauan petugas',
        'Menunggu'
      );
    }

    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: save_as_draft ? 'SIMPAN_DRAFT_USULAN' : 'KIRIM_USULAN',
      objectType: 'submission',
      objectId: refCode,
      beforeValue: null,
      afterValue: `${status} (Kelengkapan ${completenessPct}%)`,
      reason: 'Pencatatan usulan baru calon penerima bantuan.',
    });

    res.status(201).json({
      id: submissionId,
      reference_code: refCode,
      status,
      completeness_pct: completenessPct,
      priority_score: analysis.totalScore,
      has_duplicate_flag: Boolean(possibleDup),
    });
  });

  app.post('/api/submissions/:refOrId/documents', requireAuth, requireRole('operator', 'verifikator', 'admin'), (req, res) => {
    const sub = findSubmission(req.params.refOrId);
    if (!sub) return res.status(404).json({ error: 'Usulan tidak ditemukan.' });

    const { doc_type = 'Dokumen Tambahan', file_name, mime_type = 'application/pdf', file_size = 500000 } = req.body || {};
    if (!file_name) return res.status(400).json({ error: 'Nama berkas wajib diisi.' });
    if (Number(file_size) > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'Ukuran berkas melebihi batas maksimal 5 MB.' });
    }
    const allowedExt = ['.pdf', '.jpg', '.jpeg', '.png'];
    if (!allowedExt.some((ext) => String(file_name).toLowerCase().endsWith(ext))) {
      return res.status(400).json({ error: 'Format berkas harus PDF, JPG, atau PNG.' });
    }

    const now = new Date().toISOString();
    const docRes = db
      .prepare('INSERT INTO documents (submission_id, doc_type, file_name, file_key, mime_type, file_size, verification_status, error_message, uploaded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(sub.id, doc_type, file_name, `private/docs/${sub.reference_code}/${file_name}`, mime_type, Number(file_size), 'Menunggu Verifikasi', null, now);

    // Perbaiki status jika sebelumnya Perlu Perbaikan karena dokumen
    const newCompleteness = Math.min(100, sub.completeness_pct + 15);
    db.prepare('UPDATE submissions SET completeness_pct = ? WHERE id = ?').run(newCompleteness, sub.id);

    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: 'UNGGAH_DOKUMEN',
      objectType: 'document',
      objectId: sub.reference_code,
      beforeValue: `Kelengkapan ${sub.completeness_pct}%`,
      afterValue: `${file_name} (Kelengkapan ${newCompleteness}%)`,
      reason: `Unggah susulan dokumen: ${doc_type}`,
    });

    res.status(201).json({ id: Number(docRes.lastInsertRowid), file_name, verification_status: 'Menunggu Verifikasi' });
  });

  app.get('/api/documents/:id/preview', requireAuth, (req, res) => {
    const doc = db
      .prepare(`
        SELECT d.*, a.reference_code, a.region_id
        FROM documents d
        JOIN submissions s ON s.id = d.submission_id
        JOIN applicants a ON a.id = s.applicant_id
        WHERE d.id = ?
      `)
      .get(Number(req.params.id));
    if (!doc) return res.status(404).json({ error: 'Dokumen tidak ditemukan.' });
    if (req.user.role === 'operator' && req.user.regionId && doc.region_id !== req.user.regionId) {
      return res.status(403).json({ error: 'Akses ditolak untuk dokumen di luar wilayah.' });
    }

    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: 'PRATINJAU_DOKUMEN_AMAN',
      objectType: 'document',
      objectId: doc.reference_code,
      reason: `Pratinjau aman dokumen ${doc.doc_type} (${doc.file_name}).`,
    });

    res.json({
      id: doc.id,
      doc_type: doc.doc_type,
      file_name: doc.file_name,
      mime_type: doc.mime_type,
      file_size: doc.file_size,
      verification_status: doc.verification_status,
      preview_note: 'Dokumen disajikan melalui jalur pratinjau aman terotorisasi (tidak tersedia sebagai URL publik).',
    });
  });

  app.post('/api/submissions/:refOrId/duplicate-review', requireAuth, requireRole('operator', 'verifikator', 'validator', 'admin'), (req, res) => {
    const sub = findSubmission(req.params.refOrId);
    if (!sub) return res.status(404).json({ error: 'Usulan tidak ditemukan.' });
    const { status, notes } = req.body || {};
    if (!['Duplikat', 'Bukan Duplikat'].includes(status)) {
      return res.status(400).json({ error: 'Status peninjauan duplikasi harus "Duplikat" atau "Bukan Duplikat".' });
    }
    const now = new Date().toISOString();
    db.prepare('UPDATE duplicate_reviews SET status = ?, notes = ?, reviewed_by = ?, reviewed_at = ? WHERE submission_id = ?').run(
      status,
      notes || '-',
      req.user.id,
      now,
      sub.id
    );

    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: 'TINJAU_POTENSI_DUPLIKASI',
      objectType: 'submission',
      objectId: sub.reference_code,
      beforeValue: 'Menunggu Peninjauan',
      afterValue: status,
      reason: notes || 'Peninjauan manual potensi data ganda oleh petugas.',
    });

    res.json({ ok: true, status });
  });

  // ================== VERIFICATION WORKFLOW ==================
  app.post('/api/submissions/:refOrId/assign', requireAuth, requireRole('admin'), (req, res) => {
    const sub = findSubmission(req.params.refOrId);
    if (!sub) return res.status(404).json({ error: 'Usulan tidak ditemukan.' });

    const petugas = db
      .prepare(`
        SELECT u.id, u.name FROM users u
        JOIN user_role_assignments ura ON ura.user_id = u.id
        JOIN roles r ON r.id = ura.role_id
        WHERE r.code = 'verifikator' LIMIT 1
      `)
      .get();

    const assigneeId = req.body?.assigned_to_user_id || petugas?.id || req.user.id;
    const dueDate = req.body?.due_date || '2026-12-02';
    const now = new Date().toISOString();

    const taskRes = db
      .prepare('INSERT INTO verification_tasks (submission_id, assigned_to_user_id, assigned_by_user_id, due_date, status, is_due_soon, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(sub.id, assigneeId, req.user.id, dueDate, 'Ditugaskan', 1, now);

    const prevStatus = sub.status;
    db.prepare("UPDATE submissions SET status = 'Menunggu Verifikasi', current_stage = 5 WHERE id = ?").run(sub.id);

    db.prepare('INSERT INTO notifications (user_id, title, message, submission_id, is_read, created_at) VALUES (?, ?, ?, ?, 0, ?)').run(
      assigneeId,
      'Penugasan Verifikasi Baru',
      `Usulan ${sub.reference_code} (${sub.region_name}) ditugaskan untuk verifikasi sebelum ${dueDate}.`,
      sub.id,
      now
    );

    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: 'TUGASKAN_VERIFIKASI',
      objectType: 'submission',
      objectId: sub.reference_code,
      beforeValue: prevStatus,
      afterValue: 'Menunggu Verifikasi',
      reason: `Penugasan verifikasi kepada Petugas (Batas waktu: ${dueDate}).`,
    });

    res.status(201).json({ taskId: Number(taskRes.lastInsertRowid), status: 'Menunggu Verifikasi' });
  });

  app.post('/api/submissions/:refOrId/request-assignment', requireAuth, (req, res) => {
    const sub = findSubmission(req.params.refOrId);
    if (!sub) return res.status(404).json({ error: 'Usulan tidak ditemukan.' });
    const adminUser = db
      .prepare(`
        SELECT u.id FROM users u
        JOIN user_role_assignments ura ON ura.user_id = u.id
        JOIN roles r ON r.id = ura.role_id
        WHERE r.code = 'admin' LIMIT 1
      `)
      .get();
    const now = new Date().toISOString();
    if (adminUser) {
      db.prepare('INSERT INTO notifications (user_id, title, message, submission_id, is_read, created_at) VALUES (?, ?, ?, ?, 0, ?)').run(
        adminUser.id,
        'Pengajuan Penugasan Verifikasi',
        `${req.user.name} (${req.user.roleLabel}) mengajukan penugasan verifikasi untuk ${sub.reference_code}.`,
        sub.id,
        now
      );
    }
    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: 'AJUKAN_PENUGASAN_VERIFIKASI',
      objectType: 'submission',
      objectId: sub.reference_code,
      reason: 'Mengajukan penugasan verifikasi ke Koordinator/Admin sesuai kewenangan.',
    });
    res.json({ ok: true, message: 'Pengajuan penugasan telah dikirim ke Admin/Koordinator.' });
  });

  app.get('/api/verifications', requireAuth, requireRole('verifikator', 'admin', 'validator'), (req, res) => {
    const { region_id, sort = 'priority' } = req.query;
    const conds = [];
    const params = [];
    if (region_id) {
      conds.push('a.region_id = ?');
      params.push(Number(region_id));
    }
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const orderBy =
      sort === 'due_date'
        ? 'vt.due_date ASC, COALESCE(s.priority_score, 0) DESC'
        : 'COALESCE(s.priority_score, 0) DESC, vt.due_date ASC';

    const tasks = db
      .prepare(`
        SELECT vt.id as task_id, vt.submission_id, vt.due_date, vt.status as task_status, vt.is_due_soon,
               a.reference_code, a.masked_name, a.region_id, reg.name as region_name, a.district_name,
               s.priority_score, s.status as submission_status
        FROM verification_tasks vt
        JOIN submissions s ON s.id = vt.submission_id
        JOIN applicants a ON a.id = s.applicant_id
        JOIN regions reg ON reg.id = a.region_id
        ${where}
        ORDER BY ${orderBy}
      `)
      .all(...params);

    res.json({ tasks });
  });

  app.post('/api/verifications/:taskId/submit', requireAuth, requireRole('verifikator', 'admin'), (req, res) => {
    const task = db
      .prepare(`
        SELECT vt.*, a.reference_code, s.status as submission_status
        FROM verification_tasks vt
        JOIN submissions s ON s.id = vt.submission_id
        JOIN applicants a ON a.id = s.applicant_id
        WHERE vt.id = ?
      `)
      .get(Number(req.params.taskId));
    if (!task) return res.status(404).json({ error: 'Tugas verifikasi tidak ditemukan.' });

    const {
      inspection_type = 'Lapangan',
      inspection_date,
      criteria_checks = {},
      findings = '',
      validator_notes = '',
      evidence_file_name = null,
      needs_recheck = false,
      save_only = false,
    } = req.body || {};

    if (!save_only && (!inspection_date || !findings.trim())) {
      return res.status(400).json({ error: 'Tanggal pemeriksaan dan temuan wajib diisi sebelum mengirim ke Validator.' });
    }

    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO verification_results (
        task_id, submission_id, inspection_type, inspection_date,
        criteria_checks_json, findings, validator_notes, evidence_file_name,
        needs_recheck, submitted_by_user_id, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      task.id,
      task.submission_id,
      inspection_type,
      inspection_date || now.slice(0, 10),
      JSON.stringify(criteria_checks),
      findings,
      validator_notes,
      evidence_file_name,
      needs_recheck ? 1 : 0,
      req.user.id,
      now
    );

    const newTaskStatus = save_only ? 'Dalam Verifikasi' : 'Selesai';
    const newSubStatus = save_only
      ? 'Dalam Verifikasi'
      : needs_recheck
        ? 'Perlu Perbaikan'
        : 'Menunggu Validasi';
    const newStage = save_only ? 5 : needs_recheck ? 2 : 6;

    db.prepare('UPDATE verification_tasks SET status = ? WHERE id = ?').run(newTaskStatus, task.id);
    db.prepare('UPDATE submissions SET status = ?, current_stage = ? WHERE id = ?').run(newSubStatus, newStage, task.submission_id);

    // Update status verifikasi kriteria jika sesuai berkas
    for (const [code, checkVal] of Object.entries(criteria_checks)) {
      const mappedStatus =
        checkVal === 'Sesuai dengan berkas'
          ? 'Terverifikasi'
          : checkVal === 'Belum tersedia'
            ? 'Belum Tersedia'
            : 'Perlu Klarifikasi';
      db.prepare('UPDATE criterion_values SET verification_status = ? WHERE submission_id = ? AND criterion_code = ?').run(
        mappedStatus,
        task.submission_id,
        code
      );
    }

    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: save_only ? 'SIMPAN_DRAFT_VERIFIKASI' : 'KIRIM_HASIL_VERIFIKASI',
      objectType: 'submission',
      objectId: task.reference_code,
      beforeValue: task.submission_status,
      afterValue: newSubStatus,
      reason: findings || 'Penyimpanan hasil pemeriksaan verifikasi.',
    });

    res.json({ ok: true, taskStatus: newTaskStatus, submissionStatus: newSubStatus });
  });

  // ================== VALIDATOR DECISIONS ==================
  app.post('/api/decisions/:refOrId', requireAuth, requireRole('validator', 'admin'), (req, res) => {
    const sub = findSubmission(req.params.refOrId);
    if (!sub) return res.status(404).json({ error: 'Usulan tidak ditemukan.' });

    const { decision, reason, official_ref } = req.body || {};
    const validDecisions = [
      'Disetujui sesuai Proses Resmi',
      'Tidak Disetujui',
      'Ditunda',
      'Kembalikan untuk Perbaikan',
    ];
    if (!validDecisions.includes(decision)) {
      return res.status(400).json({ error: 'Pilihan keputusan tidak valid.' });
    }
    if (!reason || String(reason).trim().length < 5) {
      return res.status(400).json({ error: 'Alasan keputusan wajib diisi secara jelas.' });
    }
    if (!official_ref || String(official_ref).trim().length < 3) {
      return res.status(400).json({ error: 'Referensi proses penetapan resmi wajib diisi.' });
    }

    const now = new Date().toISOString();
    db.prepare('INSERT INTO decisions (submission_id, decision, reason, official_ref, approver_id, decided_at) VALUES (?, ?, ?, ?, ?, ?)').run(
      sub.id,
      decision,
      String(reason).trim(),
      String(official_ref).trim(),
      req.user.id,
      now
    );

    const newStatus = decision === 'Kembalikan untuk Perbaikan' ? 'Perlu Perbaikan' : decision;
    const newStage = decision === 'Kembalikan untuk Perbaikan' ? 2 : 7;
    const prevStatus = sub.status;

    db.prepare('UPDATE submissions SET status = ?, current_stage = ? WHERE id = ?').run(newStatus, newStage, sub.id);

    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: 'CATAT_KEPUTUSAN',
      objectType: 'submission',
      objectId: sub.reference_code,
      beforeValue: prevStatus,
      afterValue: `${newStatus} (Ref: ${official_ref})`,
      reason: String(reason).trim(),
    });

    res.status(201).json({ ok: true, status: newStatus, decided_at: now });
  });

  // ================== ADMIN: CRITERIA, KILL SWITCH, AUDIT LOG ==================
  app.get('/api/admin/criteria', requireAuth, (req, res) => {
    const versions = db.prepare('SELECT * FROM rule_versions ORDER BY id DESC').all();
    const result = versions.map((v) => ({
      ...v,
      approved_by_official: Boolean(v.approved_by_official),
      criteria: db.prepare('SELECT * FROM criteria WHERE rule_version_id = ? ORDER BY sort_order ASC').all(v.id),
    }));
    const analysisEnabled = isAnalysisEnabled();
    res.json({ versions: result, analysisEnabled });
  });

  app.post('/api/admin/criteria', requireAuth, requireRole('admin'), (req, res) => {
    const { criteria, change_reason, approved_by_official } = req.body || {};
    const check = validateWeights(criteria);
    if (!check.valid) {
      return res.status(400).json({ error: check.error });
    }
    if (!change_reason || String(change_reason).trim().length < 5) {
      return res.status(400).json({ error: 'Alasan perubahan kriteria wajib diisi.' });
    }
    if (!approved_by_official) {
      return res.status(400).json({ error: 'Konfirmasi persetujuan pejabat berwenang wajib dicentang.' });
    }

    const { ruleVersion: oldRule, criteria: oldCriteria } = getActiveRuleAndCriteria();
    const versionsCount = db.prepare('SELECT COUNT(*) as c FROM rule_versions').get().c;
    const nextVersionCode = `v1.${versionsCount}`;
    const now = new Date().toISOString();

    db.prepare("UPDATE rule_versions SET status = 'Arsip' WHERE status = 'Aktif'").run();
    const rvRes = db
      .prepare('INSERT INTO rule_versions (program_id, version_code, effective_date, status, change_reason, approved_by_official, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(oldRule.program_id, nextVersionCode, now.slice(0, 10), 'Aktif', String(change_reason).trim(), 1, req.user.id, now);
    const newRvId = Number(rvRes.lastInsertRowid);

    const insertCrit = db.prepare('INSERT INTO criteria (rule_version_id, code, name, description, weight_pct, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
    criteria.forEach((c, idx) => {
      insertCrit.run(newRvId, c.code, c.name, c.description || '', Number(c.weight_pct), idx + 1);
    });

    // Hitung ulang skor untuk seluruh usulan menggunakan versi baru bila analisis aktif
    const analysisEnabled = isAnalysisEnabled();
    if (analysisEnabled) {
      const subs = db.prepare('SELECT id FROM submissions').all();
      for (const s of subs) {
        const vals = db.prepare('SELECT * FROM criterion_values WHERE submission_id = ?').all(s.id);
        const calc = calculateMcdmScore(criteria, vals, true);
        db.prepare('UPDATE submissions SET priority_score = ?, rule_version = ? WHERE id = ?').run(
          calc.totalScore,
          nextVersionCode,
          s.id
        );
      }
    }

    const oldSummary = oldCriteria.map((c) => `${c.name} ${c.weight_pct}%`).join(', ');
    const newSummary = criteria.map((c) => `${c.name} ${c.weight_pct}%`).join(', ');

    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: 'PERBARUI_ATURAN_BOBOT',
      objectType: 'rule_version',
      objectId: nextVersionCode,
      beforeValue: `${oldRule.version_code} (${oldSummary})`,
      afterValue: `${nextVersionCode} (${newSummary})`,
      reason: String(change_reason).trim(),
    });

    res.status(201).json({ version_code: nextVersionCode });
  });

  app.post('/api/admin/analysis-toggle', requireAuth, requireRole('admin'), (req, res) => {
    const { enabled, reason } = req.body || {};
    if (!reason || String(reason).trim().length < 5) {
      return res.status(400).json({ error: 'Alasan penghentian/pengaktifan fitur analisis wajib diisi.' });
    }
    const prev = isAnalysisEnabled();
    const nextVal = Boolean(enabled);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO system_settings (key, value, updated_by, updated_at)
      VALUES ('analysis_enabled', ?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at
    `).run(nextVal ? 'true' : 'false', req.user.name, now);

    db.prepare(`
      INSERT INTO system_settings (key, value, updated_by, updated_at)
      VALUES ('analysis_disabled_reason', ?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at
    `).run(nextVal ? '' : String(reason).trim(), req.user.name, now);

    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: nextVal ? 'AKTIFKAN_FITUR_ANALISIS' : 'HENTIKAN_FITUR_ANALISIS',
      objectType: 'system_setting',
      objectId: 'analysis_enabled',
      beforeValue: prev ? 'Aktif' : 'Dihentikan',
      afterValue: nextVal ? 'Aktif' : 'Dihentikan',
      reason: String(reason).trim(),
    });

    res.json({ analysisEnabled: nextVal });
  });

  app.get('/api/admin/audit-logs', requireAuth, requireRole('admin', 'auditor'), (req, res) => {
    const { q, start_date, end_date } = req.query;
    const conds = [];
    const params = [];
    if (q) {
      const term = `%${String(q).trim()}%`;
      conds.push('(user_name LIKE ? OR action LIKE ? OR object_id LIKE ? OR reason LIKE ?)');
      params.push(term, term, term, term);
    }
    if (start_date) {
      conds.push('created_at >= ?');
      params.push(`${start_date}T00:00:00.000Z`);
    }
    if (end_date) {
      conds.push('created_at <= ?');
      params.push(`${end_date}T23:59:59.999Z`);
    }
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const logs = db.prepare(`SELECT * FROM audit_logs ${where} ORDER BY id DESC LIMIT 200`).all(...params);
    res.json({ logs });
  });

  // ================== EXPORTS (LOGGED TO AUDIT) ==================
  app.post('/api/exports/:type', requireAuth, (req, res) => {
    const { type } = req.params;
    if (type === 'audit-logs' && !['admin', 'auditor'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Hanya Admin atau Auditor berizin yang dapat mengekspor Audit Log.' });
    }
    if ((type === 'executive-pdf' || type === 'executive-excel') && !['pimpinan', 'admin', 'auditor'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Ekspor laporan eksekutif terbatas untuk Pimpinan dan Admin.' });
    }

    writeAuditLog(db, {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.roleLabel,
      action: 'EKSPOR_LAPORAN',
      objectType: 'export',
      objectId: type,
      reason: `Pengunduhan laporan (${type}) oleh ${req.user.name}.`,
    });

    if (type === 'audit-logs') {
      const logs = db.prepare('SELECT id, user_name, user_role, action, object_id, before_value, after_value, reason, created_at FROM audit_logs ORDER BY id DESC').all();
      const csv = ['ID,Pengguna,Peran,Aksi,Objek,Sebelum,Sesudah,Alasan,Waktu']
        .concat(
          logs.map((l) =>
            [l.id, l.user_name, l.user_role, l.action, l.object_id, l.before_value || '', l.after_value || '', l.reason, l.created_at]
              .map((v) => `"${String(v).replace(/"/g, '""')}"`)
              .join(',')
          )
        )
        .join('\n');
      return res.json({ filename: 'audit_log_bansossmart.csv', content: csv, mimeType: 'text/csv;charset=utf-8' });
    }

    if (type === 'applicants') {
      const rows = db
        .prepare(`
          SELECT a.reference_code, a.masked_name, reg.name as region_name, s.status, s.completeness_pct, s.priority_score
          FROM submissions s
          JOIN applicants a ON a.id = s.applicant_id
          JOIN regions reg ON reg.id = a.region_id
          ORDER BY s.id DESC
        `)
        .all();
      const csv = ['Kode Referensi,Nama (Tersamar),Wilayah,Status,Kelengkapan (%),Skor Urutan Pemeriksaan']
        .concat(
          rows.map((r) =>
            [r.reference_code, r.masked_name, r.region_name, r.status, r.completeness_pct, r.priority_score ?? 'Belum cukup data']
              .map((v) => `"${String(v).replace(/"/g, '""')}"`)
              .join(',')
          )
        )
        .join('\n');
      return res.json({ filename: 'daftar_usulan_tersamar_2026.csv', content: csv, mimeType: 'text/csv;charset=utf-8' });
    }

    const regions = db.prepare("SELECT name, aggregate_total FROM regions WHERE region_type = 'kabupaten_kota'").all();
    const csvExec = ['Wilayah,Total Usulan Agregat,Kelengkapan Wajib (%),Catatan']
      .concat(regions.map((r) => `"${r.name}",${r.aggregate_total},"89.4","Data Agregat Tanpa Identitas Individu"`))
      .join('\n');
    res.json({
      filename: type === 'executive-pdf' ? 'laporan_pimpinan_agregat.txt' : 'laporan_pimpinan_agregat.csv',
      content: csvExec,
      mimeType: 'text/csv;charset=utf-8',
    });
  });

  // ================== NOTIFICATIONS ==================
  app.get('/api/notifications', requireAuth, (req, res) => {
    const items = db
      .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 30')
      .all(req.user.id);
    res.json({ items });
  });

  app.post('/api/notifications/:id/read', requireAuth, (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
    res.json({ ok: true });
  });

  // Serve built frontend in production if dist exists
  const distDir = path.join(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}
