import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Membuat hash kata sandi aman menggunakan scrypt + salt acak.
 * @param {string} password
 * @returns {string}
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/**
 * Memverifikasi kata sandi terhadap hash tersimpan.
 * @param {string} password
 * @param {string} storedHash
 * @returns {boolean}
 */
export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

/**
 * Membuka atau membuat database SQLite dan menginisialisasi seluruh skema tabel.
 * @param {string} dbPath
 * @returns {DatabaseSync}
 */
export function createDatabase(dbPath = path.join(process.cwd(), 'data', 'bansossmart.db')) {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'aktif',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      label TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS regions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      region_type TEXT NOT NULL,
      parent_id INTEGER NULL REFERENCES regions(id),
      aggregate_total INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS user_role_assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      role_id INTEGER NOT NULL REFERENCES roles(id),
      region_id INTEGER NULL REFERENCES regions(id)
    );

    CREATE TABLE IF NOT EXISTS assistance_programs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'aktif'
    );

    CREATE TABLE IF NOT EXISTS program_periods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      program_id INTEGER NOT NULL REFERENCES assistance_programs(id),
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'aktif'
    );

    CREATE TABLE IF NOT EXISTS applicants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      masked_name TEXT NOT NULL,
      region_id INTEGER NOT NULL REFERENCES regions(id),
      district_name TEXT NOT NULL,
      village_name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'aktif',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS household_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      applicant_id INTEGER NOT NULL REFERENCES applicants(id) ON DELETE CASCADE,
      relation TEXT NOT NULL,
      age INTEGER NOT NULL,
      condition_indicator TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      applicant_id INTEGER NOT NULL REFERENCES applicants(id),
      program_period_id INTEGER NOT NULL REFERENCES program_periods(id),
      submitted_at TEXT NOT NULL,
      status TEXT NOT NULL,
      current_stage INTEGER NOT NULL DEFAULT 1,
      completeness_pct INTEGER NOT NULL DEFAULT 0,
      missing_items_json TEXT NOT NULL DEFAULT '[]',
      has_duplicate_flag INTEGER NOT NULL DEFAULT 0,
      priority_score REAL NULL,
      priority_rank INTEGER NULL,
      data_quality_pct INTEGER NOT NULL DEFAULT 0,
      rule_version TEXT NOT NULL DEFAULT 'v1.2',
      created_by INTEGER REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_id INTEGER NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
      doc_type TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_key TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      verification_status TEXT NOT NULL,
      error_message TEXT NULL,
      uploaded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rule_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      program_id INTEGER NOT NULL REFERENCES assistance_programs(id),
      version_code TEXT NOT NULL UNIQUE,
      effective_date TEXT NOT NULL,
      status TEXT NOT NULL,
      change_reason TEXT NOT NULL,
      approved_by_official INTEGER NOT NULL DEFAULT 1,
      created_by INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS criteria (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rule_version_id INTEGER NOT NULL REFERENCES rule_versions(id) ON DELETE CASCADE,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      weight_pct REAL NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS criterion_values (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_id INTEGER NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
      criterion_code TEXT NOT NULL,
      normalized_value REAL NULL,
      raw_summary TEXT NULL,
      source_label TEXT NULL,
      verification_status TEXT NOT NULL DEFAULT 'Belum Tersedia'
    );

    CREATE TABLE IF NOT EXISTS analysis_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_id INTEGER NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
      rule_version_code TEXT NOT NULL,
      total_score REAL NULL,
      data_quality_pct INTEGER NOT NULL,
      insufficient_data INTEGER NOT NULL DEFAULT 0,
      ai_summary_json TEXT NOT NULL DEFAULT '[]',
      calculated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS analysis_details (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      analysis_run_id INTEGER NOT NULL REFERENCES analysis_runs(id) ON DELETE CASCADE,
      criterion_code TEXT NOT NULL,
      criterion_name TEXT NOT NULL,
      weight_pct REAL NOT NULL,
      normalized_value REAL NULL,
      contribution REAL NULL,
      source_label TEXT NOT NULL,
      verification_status TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS verification_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_id INTEGER NOT NULL REFERENCES submissions(id),
      assigned_to_user_id INTEGER NOT NULL REFERENCES users(id),
      assigned_by_user_id INTEGER NULL REFERENCES users(id),
      due_date TEXT NOT NULL,
      status TEXT NOT NULL,
      is_due_soon INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS verification_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL REFERENCES verification_tasks(id),
      submission_id INTEGER NOT NULL REFERENCES submissions(id),
      inspection_type TEXT NOT NULL,
      inspection_date TEXT NOT NULL,
      criteria_checks_json TEXT NOT NULL,
      findings TEXT NOT NULL,
      validator_notes TEXT NOT NULL,
      evidence_file_name TEXT NULL,
      needs_recheck INTEGER NOT NULL DEFAULT 0,
      submitted_by_user_id INTEGER NOT NULL REFERENCES users(id),
      submitted_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS decisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_id INTEGER NOT NULL REFERENCES submissions(id),
      decision TEXT NOT NULL,
      reason TEXT NOT NULL,
      official_ref TEXT NOT NULL,
      approver_id INTEGER NOT NULL REFERENCES users(id),
      decided_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      submission_id INTEGER NULL REFERENCES submissions(id),
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NULL REFERENCES users(id),
      user_name TEXT NOT NULL,
      user_role TEXT NOT NULL,
      action TEXT NOT NULL,
      object_type TEXT NOT NULL,
      object_id TEXT NOT NULL,
      before_value TEXT NULL,
      after_value TEXT NULL,
      reason TEXT NOT NULL,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS duplicate_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_id INTEGER NOT NULL REFERENCES submissions(id),
      matched_reference_code TEXT NOT NULL,
      similarity_reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Menunggu',
      notes TEXT NULL,
      reviewed_by INTEGER NULL REFERENCES users(id),
      reviewed_at TEXT NULL
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_by TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  return db;
}

/**
 * Mencatat aktivitas ke audit_logs (append-only).
 */
export function writeAuditLog(db, entry) {
  const stmt = db.prepare(`
    INSERT INTO audit_logs (
      user_id, user_name, user_role, action, object_type, object_id,
      before_value, after_value, reason, metadata_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    entry.userId ?? null,
    entry.userName || 'Sistem',
    entry.userRole || 'Sistem',
    entry.action,
    entry.objectType,
    String(entry.objectId),
    entry.beforeValue ?? null,
    entry.afterValue ?? null,
    entry.reason || '-',
    JSON.stringify(entry.metadata || {}),
    entry.createdAt || new Date().toISOString()
  );
}
