import { hashPassword, writeAuditLog } from './db.js';
import { calculateMcdmScore, maskName } from './scoring.js';

/**
 * Mengisi data sintetis awal ke database apabila tabel masih kosong.
 * @param {import('node:sqlite').DatabaseSync} db
 */
export function seedDatabase(db) {
  const existingUsers = db.prepare('SELECT COUNT(*) as cnt FROM users').get();
  if (existingUsers.cnt > 0) return;

  const now = '2026-11-24T09:00:00.000Z';

  // 1. Roles
  const roleDefs = [
    ['operator', 'Operator Desa/Kelurahan'],
    ['verifikator', 'Petugas Verifikasi'],
    ['validator', 'Validator / Pejabat Berwenang'],
    ['admin', 'Administrator Dinas'],
    ['pimpinan', 'Pimpinan / Kepala Dinas'],
    ['auditor', 'Auditor / Pengawas Internal'],
  ];
  const insertRole = db.prepare('INSERT INTO roles (code, label) VALUES (?, ?)');
  const roleIds = {};
  for (const [code, label] of roleDefs) {
    const res = insertRole.run(code, label);
    roleIds[code] = Number(res.lastInsertRowid);
  }

  // 2. Regions (5 Kab/Kota di Provinsi Lampung dengan total 1.248 usulan)
  const insertRegion = db.prepare(
    'INSERT INTO regions (name, region_type, parent_id, aggregate_total) VALUES (?, ?, ?, ?)'
  );
  const regionDefs = [
    { name: 'Kota Bandar Lampung', total: 412, districts: ['Tanjung Karang Pusat', 'Sukarame', 'Kemiling'] },
    { name: 'Kab. Lampung Selatan', total: 332, districts: ['Kalianda', 'Natar', 'Sidomulyo'] },
    { name: 'Kota Metro', total: 128, districts: ['Metro Pusat', 'Metro Timur'] },
    { name: 'Kab. Pesawaran', total: 214, districts: ['Gedong Tataan', 'Padang Cermin'] },
    { name: 'Kab. Pringsewu', total: 162, districts: ['Pringsewu', 'Gadingrejo'] },
  ];
  const regionIds = {};
  for (const r of regionDefs) {
    const res = insertRegion.run(r.name, 'kabupaten_kota', null, r.total);
    const parentId = Number(res.lastInsertRowid);
    regionIds[r.name] = parentId;
    for (const d of r.districts) {
      insertRegion.run(d, 'kecamatan', parentId, 0);
    }
  }

  // 3. Users
  const defaultHash = hashPassword('password123');
  const insertUser = db.prepare(
    'INSERT INTO users (name, username, password_hash, status, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  const insertAssign = db.prepare(
    'INSERT INTO user_role_assignments (user_id, role_id, region_id) VALUES (?, ?, ?)'
  );

  const userDefs = [
    { name: 'Dian Wijayanti', username: 'dian', role: 'operator', regionId: null },
    { name: 'Operator Lamsel', username: 'op_lamsel', role: 'operator', regionId: regionIds['Kab. Lampung Selatan'] },
    { name: 'Petugas Lapangan', username: 'petugas', role: 'verifikator', regionId: null },
    { name: 'Budi Santoso', username: 'budi', role: 'validator', regionId: null },
    { name: 'Rina Lestari', username: 'rina', role: 'admin', regionId: null },
    { name: 'Kepala Dinas', username: 'pimpinan', role: 'pimpinan', regionId: null },
    { name: 'Pengawas Internal', username: 'auditor', role: 'auditor', regionId: null },
  ];
  const userIds = {};
  for (const u of userDefs) {
    const res = insertUser.run(u.name, u.username, defaultHash, 'aktif', now);
    const uid = Number(res.lastInsertRowid);
    userIds[u.username] = uid;
    insertAssign.run(uid, roleIds[u.role], u.regionId);
  }

  // 4. Program & Period
  const progRes = db
    .prepare('INSERT INTO assistance_programs (name, description, status) VALUES (?, ?, ?)')
    .run(
      'Bantuan Sosial Contoh — Periode 2026',
      'Program simulasi akademik pendukung prioritas pemeriksaan bantuan sosial daerah di Provinsi Lampung.',
      'aktif'
    );
  const programId = Number(progRes.lastInsertRowid);

  const periodRes = db
    .prepare('INSERT INTO program_periods (program_id, name, start_date, end_date, status) VALUES (?, ?, ?, ?, ?)')
    .run(programId, 'Triwulan I 2026 (Berjalan)', '2026-01-01', '2026-03-31', 'aktif');
  const periodId = Number(periodRes.lastInsertRowid);

  // 5. Rule Versions & Criteria (v1.0, v1.1, v1.2 Aktif)
  const insertRule = db.prepare(`
    INSERT INTO rule_versions (program_id, version_code, effective_date, status, change_reason, approved_by_official, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertCrit = db.prepare(`
    INSERT INTO criteria (rule_version_id, code, name, description, weight_pct, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const rv10 = Number(
    insertRule.run(programId, 'v1.0', '2026-01-10', 'Arsip', 'Inisialisasi aturan dasar periode 2026', 1, userIds.rina, '2026-01-10T08:00:00.000Z').lastInsertRowid
  );
  const rv11 = Number(
    insertRule.run(programId, 'v1.1', '2026-08-02', 'Arsip', 'Penyesuaian bobot kondisi ekonomi dan tempat tinggal', 1, userIds.rina, '2026-08-02T08:00:00.000Z').lastInsertRowid
  );
  const rv12 = Number(
    insertRule.run(programId, 'v1.2', '2026-11-15', 'Aktif', 'Penyelarasan kerentanan sesuai pedoman program Triwulan I', 1, userIds.rina, '2026-11-15T08:00:00.000Z').lastInsertRowid
  );

  const criteriaV10 = [
    ['ekonomi', 'Indikator Kondisi Ekonomi', 'Penghasilan rumah tangga dan status pekerjaan kepala keluarga', 30, 1],
    ['tanggungan', 'Beban Tanggungan', 'Jumlah anggota keluarga tanggungan aktif', 25, 2],
    ['hunian', 'Kondisi Tempat Tinggal', 'Kondisi struktur lantai, dinding, atap, dan sanitasi', 15, 3],
    ['kerentanan', 'Kerentanan Sesuai Program', 'Keberadaan lansia, balita, atau disabilitas sesuai pedoman', 20, 4],
    ['perubahan', 'Perubahan Kondisi Terverifikasi', 'Perubahan mendadak kondisi ekonomi keluarga yang terverifikasi', 10, 5],
  ];
  const criteriaV11 = [
    ['ekonomi', 'Indikator Kondisi Ekonomi', 'Penghasilan rumah tangga dan status pekerjaan kepala keluarga', 35, 1],
    ['tanggungan', 'Beban Tanggungan', 'Jumlah anggota keluarga tanggungan aktif', 20, 2],
    ['hunian', 'Kondisi Tempat Tinggal', 'Kondisi struktur lantai, dinding, atap, dan sanitasi', 20, 3],
    ['kerentanan', 'Kerentanan Sesuai Program', 'Keberadaan lansia, balita, atau disabilitas sesuai pedoman', 15, 4],
    ['perubahan', 'Perubahan Kondisi Terverifikasi', 'Perubahan mendadak kondisi ekonomi keluarga yang terverifikasi', 10, 5],
  ];
  const criteriaV12 = [
    ['ekonomi', 'Indikator Kondisi Ekonomi', 'Penghasilan rumah tangga dan status pekerjaan kepala keluarga', 35, 1],
    ['tanggungan', 'Beban Tanggungan', 'Jumlah anggota keluarga tanggungan aktif', 20, 2],
    ['hunian', 'Kondisi Tempat Tinggal', 'Kondisi struktur lantai, dinding, atap, dan sanitasi', 15, 3],
    ['kerentanan', 'Kerentanan Sesuai Program', 'Keberadaan lansia, balita, atau disabilitas sesuai pedoman', 20, 4],
    ['perubahan', 'Perubahan Kondisi Terverifikasi', 'Perubahan mendadak kondisi ekonomi keluarga yang terverifikasi', 10, 5],
  ];

  for (const c of criteriaV10) insertCrit.run(rv10, ...c);
  for (const c of criteriaV11) insertCrit.run(rv11, ...c);
  for (const c of criteriaV12) insertCrit.run(rv12, ...c);

  const activeCriteria = criteriaV12.map(([code, name, description, weight_pct]) => ({
    code,
    name,
    description,
    weight_pct,
  }));

  // 6. System settings (Kill Switch default ON)
  db.prepare('INSERT INTO system_settings (key, value, updated_by, updated_at) VALUES (?, ?, ?, ?)').run(
    'analysis_enabled',
    'true',
    'Rina Lestari',
    now
  );

  // 7. Seed Synthetic Applicants & Submissions (konsisten dengan Design (1).md)
  const samples = [
    {
      ref: 'BS-2026-00123',
      fullName: 'Siti Aminah',
      region: 'Kota Bandar Lampung',
      district: 'Tanjung Karang Pusat',
      village: 'Kel. Palapa',
      status: 'Direkomendasikan untuk Ditinjau',
      stage: 4,
      completeness: 100,
      missing: [],
      rank: 48,
      duplicate: false,
      members: [
        ['Kepala Keluarga', 44, 'Pekerja harian tidak tetap'],
        ['Anak', 11, 'Pelajar SD'],
        ['Orang Tua', 71, 'Lansia'],
      ],
      docs: [
        ['Kartu Keluarga', 'kk_00123.pdf', 'Terverifikasi'],
        ['Surat Keterangan Domisili', 'domisili_00123.pdf', 'Terverifikasi'],
        ['Foto Kondisi Hunian', 'hunian_00123.jpg', 'Terverifikasi'],
      ],
      values: [
        { criterion_code: 'ekonomi', normalized_value: 0.86, raw_summary: 'Pendapatan di bawah UMR lokal', source_label: 'Data Usulan & Surat Keterangan', verification_status: 'Terverifikasi' },
        { criterion_code: 'tanggungan', normalized_value: 0.90, raw_summary: '3 tanggungan aktif (termasuk lansia)', source_label: 'Kartu Keluarga', verification_status: 'Terverifikasi' },
        { criterion_code: 'hunian', normalized_value: 0.80, raw_summary: 'Lantai semen sebagian rusak', source_label: 'Foto Kondisi Hunian', verification_status: 'Menunggu Verifikasi' },
        { criterion_code: 'kerentanan', normalized_value: 0.75, raw_summary: 'Terdapat anggota keluarga lansia 71 tahun', source_label: 'Kartu Keluarga', verification_status: 'Terverifikasi' },
        { criterion_code: 'perubahan', normalized_value: 0.69, raw_summary: 'Pengurangan jam kerja 4 bulan terakhir', source_label: 'Catatan Operator Desa', verification_status: 'Menunggu Verifikasi' },
      ],
    },
    {
      ref: 'BS-2026-00802',
      fullName: 'Ahmad Fauzi',
      region: 'Kab. Lampung Selatan',
      district: 'Kalianda',
      village: 'Desa Kedaton',
      status: 'Menunggu Validasi',
      stage: 6,
      completeness: 94,
      missing: [],
      rank: 112,
      duplicate: false,
      members: [
        ['Kepala Keluarga', 39, 'Buruh tani'],
        ['Pasangan', 36, 'Ibu rumah tangga'],
        ['Anak', 8, 'Pelajar SD'],
      ],
      docs: [
        ['Kartu Keluarga', 'kk_00802.pdf', 'Terverifikasi'],
        ['Berita Acara Verifikasi Lapangan', 'bavl_00802.pdf', 'Terverifikasi'],
      ],
      // Exact 76.0: 35*0.80 (28.0) + 20*0.80 (16.0) + 15*0.80 (12.0) + 20*0.60 (12.0) + 10*0.80 (8.0) = 76.0
      values: [
        { criterion_code: 'ekonomi', normalized_value: 0.80, raw_summary: 'Buruh tani musiman', source_label: 'Hasil Verifikasi Lapangan', verification_status: 'Terverifikasi' },
        { criterion_code: 'tanggungan', normalized_value: 0.80, raw_summary: '2 tanggungan keluarga', source_label: 'Kartu Keluarga', verification_status: 'Terverifikasi' },
        { criterion_code: 'hunian', normalized_value: 0.80, raw_summary: 'Dinding papan sederhana', source_label: 'Berita Acara Verifikasi Lapangan', verification_status: 'Terverifikasi' },
        { criterion_code: 'kerentanan', normalized_value: 0.60, raw_summary: 'Anak usia sekolah dasar', source_label: 'Kartu Keluarga', verification_status: 'Terverifikasi' },
        { criterion_code: 'perubahan', normalized_value: 0.80, raw_summary: 'Gagal panen musim lalu', source_label: 'Hasil Verifikasi Lapangan', verification_status: 'Terverifikasi' },
      ],
      verificationTask: {
        status: 'Selesai',
        dueDate: '2026-11-23',
        dueSoon: false,
        result: {
          inspectionType: 'Lapangan',
          inspectionDate: '2026-11-21',
          findings: 'Kondisi rumah dan tanggungan sesuai dengan berkas usulan; dinding papan memerlukan perbaikan.',
          validatorNotes: 'Data lengkap dan siap ditinjau Validator untuk keputusan resmi.',
          evidence: 'foto_lapangan_00802.jpg',
          needsRecheck: false,
        },
      },
    },
    {
      ref: 'BS-2026-00419',
      fullName: 'Dewi Kartika',
      region: 'Kab. Pesawaran',
      district: 'Gedong Tataan',
      village: 'Desa Bagelen',
      status: 'Dalam Verifikasi',
      stage: 5,
      completeness: 88,
      missing: ['Lampiran rekening listrik terbaru'],
      rank: 89,
      duplicate: true,
      duplicateMatch: { matchedRef: 'BS-2026-00418', reason: 'Kesamaan alamat dusun & komposisi anggota keluarga — perlu ditinjau petugas' },
      members: [
        ['Kepala Keluarga', 47, 'Penjahit rumahan'],
        ['Anak', 14, 'Pelajar SMP'],
      ],
      docs: [
        ['Kartu Keluarga', 'kk_00419.pdf', 'Terverifikasi'],
        ['Surat Keterangan Domisili', 'domisili_00419.pdf', 'Menunggu Verifikasi'],
      ],
      values: [
        { criterion_code: 'ekonomi', normalized_value: 0.82, raw_summary: 'Pendapatan tidak menentu', source_label: 'Data Usulan', verification_status: 'Menunggu Verifikasi' },
        { criterion_code: 'tanggungan', normalized_value: 0.70, raw_summary: '1 anak usia sekolah', source_label: 'Kartu Keluarga', verification_status: 'Terverifikasi' },
        { criterion_code: 'hunian', normalized_value: 0.75, raw_summary: 'Rumah kontrakan sederhana', source_label: 'Data Usulan', verification_status: 'Menunggu Verifikasi' },
        { criterion_code: 'kerentanan', normalized_value: 0.80, raw_summary: 'Orang tua tunggal', source_label: 'Kartu Keluarga', verification_status: 'Terverifikasi' },
        { criterion_code: 'perubahan', normalized_value: 0.70, raw_summary: 'Pesanan menurun drastis', source_label: 'Data Usulan', verification_status: 'Menunggu Verifikasi' },
      ],
      verificationTask: {
        status: 'Dalam Verifikasi',
        dueDate: '2026-11-27',
        dueSoon: true,
      },
    },
    {
      ref: 'BS-2026-00651',
      fullName: 'Slamet Riyadi',
      region: 'Kab. Pringsewu',
      district: 'Pringsewu',
      village: 'Kel. Pringsewu Barat',
      status: 'Menunggu Verifikasi',
      stage: 5,
      completeness: 100,
      missing: [],
      rank: 64,
      duplicate: false,
      members: [
        ['Kepala Keluarga', 53, 'Pengemudi becak'],
        ['Pasangan', 49, 'Pedagang kecil'],
        ['Orang Tua', 76, 'Lansia dengan disabilitas'],
      ],
      docs: [
        ['Kartu Keluarga', 'kk_00651.pdf', 'Terverifikasi'],
        ['Surat Keterangan Domisili', 'domisili_00651.pdf', 'Terverifikasi'],
      ],
      values: [
        { criterion_code: 'ekonomi', normalized_value: 0.84, raw_summary: 'Pekerja sektor informal', source_label: 'Data Usulan', verification_status: 'Menunggu Verifikasi' },
        { criterion_code: 'tanggungan', normalized_value: 0.85, raw_summary: '2 tanggungan termasuk lansia', source_label: 'Kartu Keluarga', verification_status: 'Terverifikasi' },
        { criterion_code: 'hunian', normalized_value: 0.76, raw_summary: 'Bangunan semi permanen', source_label: 'Data Usulan', verification_status: 'Menunggu Verifikasi' },
        { criterion_code: 'kerentanan', normalized_value: 0.90, raw_summary: 'Terdapat anggota keluarga lansia disabilitas', source_label: 'Kartu Keluarga', verification_status: 'Terverifikasi' },
        { criterion_code: 'perubahan', normalized_value: 0.65, raw_summary: 'Biaya perawatan keluarga meningkat', source_label: 'Catatan Operator', verification_status: 'Menunggu Verifikasi' },
      ],
      verificationTask: {
        status: 'Ditugaskan',
        dueDate: '2026-11-28',
        dueSoon: true,
      },
    },
    {
      ref: 'BS-2026-00914',
      fullName: 'Nurul Hidayah',
      region: 'Kota Metro',
      district: 'Metro Pusat',
      village: 'Kel. Imopuro',
      status: 'Disetujui sesuai Proses Resmi',
      stage: 7,
      completeness: 100,
      missing: [],
      rank: 31,
      duplicate: false,
      members: [
        ['Kepala Keluarga', 61, 'Penjual gorengan'],
        ['Cucu', 7, 'Pelajar SD'],
      ],
      docs: [
        ['Kartu Keluarga', 'kk_00914.pdf', 'Terverifikasi'],
        ['Berita Acara Penetapan', 'ba_00914.pdf', 'Terverifikasi'],
      ],
      values: [
        { criterion_code: 'ekonomi', normalized_value: 0.88, raw_summary: 'Usaha mikro berpenghasilan rendah', source_label: 'Hasil Verifikasi', verification_status: 'Terverifikasi' },
        { criterion_code: 'tanggungan', normalized_value: 0.80, raw_summary: 'Menanggung cucu usia sekolah', source_label: 'Kartu Keluarga', verification_status: 'Terverifikasi' },
        { criterion_code: 'hunian', normalized_value: 0.82, raw_summary: 'Atap bocor dan ventilasi terbatas', source_label: 'Hasil Verifikasi', verification_status: 'Terverifikasi' },
        { criterion_code: 'kerentanan', normalized_value: 0.85, raw_summary: 'Kepala keluarga lansia', source_label: 'Kartu Keluarga', verification_status: 'Terverifikasi' },
        { criterion_code: 'perubahan', normalized_value: 0.80, raw_summary: 'Penurunan omzet berkepanjangan', source_label: 'Hasil Verifikasi', verification_status: 'Terverifikasi' },
      ],
      decision: {
        decision: 'Disetujui sesuai Proses Resmi',
        reason: 'Hasil verifikasi lapangan sesuai dengan dokumen dan memenuhi kriteria program periode Triwulan I 2026.',
        officialRef: 'BA-DINSOS-LPG/2026/XI/042',
      },
    },
    {
      ref: 'BS-2026-01045',
      fullName: 'Hendra Wijaya',
      region: 'Kota Bandar Lampung',
      district: 'Sukarame',
      village: 'Kel. Way Dadi',
      status: 'Perlu Perbaikan',
      stage: 2,
      completeness: 62,
      missing: ['Dokumen Kartu Keluarga tidak terbaca', 'Indikator kondisi ekonomi belum tersedia'],
      rank: null,
      duplicate: false,
      members: [['Kepala Keluarga', 34, 'Belum tersedia — perlu verifikasi']],
      docs: [
        ['Kartu Keluarga', 'kk_01045_blur.jpg', 'Perlu Unggah Ulang', 'Resolusi berkas terlalu rendah sehingga tulisan tidak terbaca'],
      ],
      values: [
        { criterion_code: 'ekonomi', normalized_value: null, raw_summary: 'Belum tersedia — perlu verifikasi', source_label: 'Belum tersedia', verification_status: 'Belum Tersedia' },
        { criterion_code: 'tanggungan', normalized_value: 0.60, raw_summary: '1 tanggungan tercatat', source_label: 'Data Usulan', verification_status: 'Menunggu Verifikasi' },
        { criterion_code: 'hunian', normalized_value: null, raw_summary: 'Belum tersedia — perlu verifikasi', source_label: 'Belum tersedia', verification_status: 'Belum Tersedia' },
        { criterion_code: 'kerentanan', normalized_value: 0.50, raw_summary: 'Tidak ada kerentanan khusus tercatat', source_label: 'Data Usulan', verification_status: 'Menunggu Verifikasi' },
        { criterion_code: 'perubahan', normalized_value: null, raw_summary: 'Belum tersedia — perlu verifikasi', source_label: 'Belum tersedia', verification_status: 'Belum Tersedia' },
      ],
    },
    {
      ref: 'BS-2026-01108',
      fullName: 'Ratna Sari',
      region: 'Kab. Lampung Selatan',
      district: 'Natar',
      village: 'Desa Hajimena',
      status: 'Draft',
      stage: 1,
      completeness: 50,
      missing: ['Foto kondisi tempat tinggal belum diunggah', 'Verifikasi data keluarga belum dilengkapi'],
      rank: null,
      duplicate: false,
      members: [['Kepala Keluarga', 41, 'Pekerja lepas']],
      docs: [],
      values: [
        { criterion_code: 'ekonomi', normalized_value: null, raw_summary: 'Belum tersedia — perlu verifikasi', source_label: 'Belum tersedia', verification_status: 'Belum Tersedia' },
        { criterion_code: 'tanggungan', normalized_value: 0.55, raw_summary: '2 anggota keluarga', source_label: 'Data Usulan', verification_status: 'Menunggu Verifikasi' },
        { criterion_code: 'hunian', normalized_value: null, raw_summary: 'Belum tersedia — perlu verifikasi', source_label: 'Belum tersedia', verification_status: 'Belum Tersedia' },
        { criterion_code: 'kerentanan', normalized_value: 0.40, raw_summary: 'Dalam proses pendataan', source_label: 'Data Usulan', verification_status: 'Menunggu Verifikasi' },
        { criterion_code: 'perubahan', normalized_value: 0.30, raw_summary: 'Belum diverifikasi', source_label: 'Data Usulan', verification_status: 'Menunggu Verifikasi' },
      ],
    },
  ];

  const insertApplicant = db.prepare(`
    INSERT INTO applicants (reference_code, full_name, masked_name, region_id, district_name, village_name, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertMember = db.prepare(
    'INSERT INTO household_members (applicant_id, relation, age, condition_indicator) VALUES (?, ?, ?, ?)'
  );
  const insertSubmission = db.prepare(`
    INSERT INTO submissions (
      applicant_id, program_period_id, submitted_at, status, current_stage,
      completeness_pct, missing_items_json, has_duplicate_flag, priority_score,
      priority_rank, data_quality_pct, rule_version, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertDoc = db.prepare(`
    INSERT INTO documents (submission_id, doc_type, file_name, file_key, mime_type, file_size, verification_status, error_message, uploaded_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertVal = db.prepare(`
    INSERT INTO criterion_values (submission_id, criterion_code, normalized_value, raw_summary, source_label, verification_status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertAnalysisRun = db.prepare(`
    INSERT INTO analysis_runs (submission_id, rule_version_code, total_score, data_quality_pct, insufficient_data, ai_summary_json, calculated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertAnalysisDetail = db.prepare(`
    INSERT INTO analysis_details (analysis_run_id, criterion_code, criterion_name, weight_pct, normalized_value, contribution, source_label, verification_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const s of samples) {
    const regionId = regionIds[s.region];
    const masked = maskName(s.fullName);
    const appId = Number(
      insertApplicant.run(s.ref, s.fullName, masked, regionId, s.district, s.village, 'aktif', now).lastInsertRowid
    );

    for (const m of s.members) {
      insertMember.run(appId, m[0], m[1], m[2]);
    }

    const analysis = calculateMcdmScore(activeCriteria, s.values, true);
    const subId = Number(
      insertSubmission.run(
        appId,
        periodId,
        now,
        s.status,
        s.stage,
        s.completeness,
        JSON.stringify(s.missing),
        s.duplicate ? 1 : 0,
        analysis.totalScore,
        s.rank,
        s.ref === 'BS-2026-00123' ? 78 : analysis.dataQualityPct,
        'v1.2',
        userIds.dian
      ).lastInsertRowid
    );

    for (const d of s.docs) {
      insertDoc.run(
        subId,
        d[0],
        d[1],
        `private/docs/${s.ref}/${d[1]}`,
        d[1].endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
        1240000,
        d[2],
        d[3] || null,
        now
      );
    }

    for (const v of s.values) {
      insertVal.run(subId, v.criterion_code, v.normalized_value, v.raw_summary, v.source_label, v.verification_status);
    }

    const runId = Number(
      insertAnalysisRun.run(
        subId,
        'v1.2',
        analysis.totalScore,
        s.ref === 'BS-2026-00123' ? 78 : analysis.dataQualityPct,
        analysis.insufficientData ? 1 : 0,
        JSON.stringify(analysis.aiSummary),
        '2026-11-20T10:15:00.000Z'
      ).lastInsertRowid
    );
    for (const det of analysis.details) {
      insertAnalysisDetail.run(
        runId,
        det.criterion_code,
        det.criterion_name,
        det.weight_pct,
        det.normalized_value,
        det.contribution,
        det.source_label,
        det.verification_status
      );
    }

    if (s.duplicate && s.duplicateMatch) {
      db.prepare(`
        INSERT INTO duplicate_reviews (submission_id, matched_reference_code, similarity_reason, status)
        VALUES (?, ?, ?, ?)
      `).run(subId, s.duplicateMatch.matchedRef, s.duplicateMatch.reason, 'Menunggu');
    }

    if (s.verificationTask) {
      const vtId = Number(
        db.prepare(`
          INSERT INTO verification_tasks (submission_id, assigned_to_user_id, assigned_by_user_id, due_date, status, is_due_soon, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          subId,
          userIds.petugas,
          userIds.rina,
          s.verificationTask.dueDate,
          s.verificationTask.status,
          s.verificationTask.dueSoon ? 1 : 0,
          '2026-11-20T11:00:00.000Z'
        ).lastInsertRowid
      );

      if (s.verificationTask.result) {
        const r = s.verificationTask.result;
        db.prepare(`
          INSERT INTO verification_results (
            task_id, submission_id, inspection_type, inspection_date,
            criteria_checks_json, findings, validator_notes, evidence_file_name,
            needs_recheck, submitted_by_user_id, submitted_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          vtId,
          subId,
          r.inspectionType,
          r.inspectionDate,
          JSON.stringify({
            ekonomi: 'Sesuai dengan berkas',
            tanggungan: 'Sesuai dengan berkas',
            hunian: 'Sesuai dengan berkas',
            kerentanan: 'Sesuai dengan berkas',
            perubahan: 'Sesuai dengan berkas',
          }),
          r.findings,
          r.validatorNotes,
          r.evidence,
          r.needsRecheck ? 1 : 0,
          userIds.petugas,
          '2026-11-21T15:30:00.000Z'
        );
      }
    }

    if (s.decision) {
      db.prepare(`
        INSERT INTO decisions (submission_id, decision, reason, official_ref, approver_id, decided_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(subId, s.decision.decision, s.decision.reason, s.decision.officialRef, userIds.budi, '2026-11-22T14:00:00.000Z');
    }
  }

  // Notifications
  const insertNotif = db.prepare(
    'INSERT INTO notifications (user_id, title, message, submission_id, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  insertNotif.run(userIds.petugas, 'Tugas Verifikasi Segera Jatuh Tempo', 'Usulan BS-2026-00419 di Kab. Pesawaran perlu diselesaikan sebelum 27 Nov 2026.', 3, 0, '2026-11-24T08:00:00.000Z');
  insertNotif.run(userIds.budi, 'Usulan Menunggu Validasi', 'Hasil verifikasi lapangan untuk BS-2026-00802 telah dikirim oleh Petugas Lapangan.', 2, 0, '2026-11-22T09:30:00.000Z');
  insertNotif.run(userIds.dian, 'Berkas Perlu Perbaikan', 'Berkas KK untuk BS-2026-01045 perlu diunggah ulang karena resolusi tidak terbaca.', 6, 0, '2026-11-23T11:10:00.000Z');

  // Audit Logs awal (immutable history)
  writeAuditLog(db, {
    userId: userIds.rina,
    userName: 'Rina Lestari',
    userRole: 'Admin',
    action: 'PERBARUI_ATURAN_BOBOT',
    objectType: 'rule_version',
    objectId: 'v1.2',
    beforeValue: 'v1.1 (Ekonomi 35%, Tanggungan 20%, Hunian 20%, Kerentanan 15%, Perubahan 10%)',
    afterValue: 'v1.2 (Ekonomi 35%, Tanggungan 20%, Hunian 15%, Kerentanan 20%, Perubahan 10%)',
    reason: 'Penyelarasan kerentanan sesuai pedoman program Triwulan I 2026 dengan persetujuan pejabat.',
    createdAt: '2026-11-15T08:00:00.000Z',
  });
  writeAuditLog(db, {
    userId: userIds.petugas,
    userName: 'Petugas Lapangan',
    userRole: 'Petugas Verifikasi',
    action: 'KIRIM_HASIL_VERIFIKASI',
    objectType: 'submission',
    objectId: 'BS-2026-00802',
    beforeValue: 'Dalam Verifikasi',
    afterValue: 'Menunggu Validasi',
    reason: 'Verifikasi lapangan selesai; seluruh indikator terverifikasi dan bukti foto terunggah.',
    createdAt: '2026-11-21T15:30:00.000Z',
  });
  writeAuditLog(db, {
    userId: userIds.budi,
    userName: 'Budi Santoso',
    userRole: 'Validator',
    action: 'CATAT_KEPUTUSAN',
    objectType: 'submission',
    objectId: 'BS-2026-00914',
    beforeValue: 'Menunggu Validasi',
    afterValue: 'Disetujui sesuai Proses Resmi',
    reason: 'Hasil verifikasi lapangan sesuai dengan dokumen dan memenuhi kriteria program periode Triwulan I 2026 (Ref: BA-DINSOS-LPG/2026/XI/042).',
    createdAt: '2026-11-22T14:00:00.000Z',
  });
}
