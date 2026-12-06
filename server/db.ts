import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import {
  AGRI_NEWS_ARTICLES,
  GOVERNMENT_SCHEMES,
  MARKETPLACE_CATALOG,
  TRANSPORT_PROVIDERS,
} from './agriData';

const dbFile = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.resolve(process.cwd(), 'data', 'farmaa.db');

fs.mkdirSync(path.dirname(dbFile), { recursive: true });

export const db = new DatabaseSync(dbFile);

export function initDatabase() {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      phone TEXT UNIQUE,
      full_name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'farmer' CHECK(role IN ('farmer', 'admin')),
      preferred_language TEXT NOT NULL DEFAULT 'en',
      state TEXT NOT NULL DEFAULT 'Maharashtra',
      district TEXT NOT NULL DEFAULT 'Nashik',
      village TEXT NOT NULL DEFAULT '',
      avatar_url TEXT DEFAULT '',
      consent_dpdp INTEGER NOT NULL DEFAULT 1,
      consent_marketing INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS otp_challenges (
      id TEXT PRIMARY KEY,
      channel TEXT NOT NULL CHECK(channel IN ('email', 'mobile')),
      identifier TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      max_attempts INTEGER NOT NULL DEFAULT 5,
      consumed INTEGER NOT NULL DEFAULT 0,
      purpose TEXT NOT NULL DEFAULT 'login',
      ip_address TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_otp_identifier ON otp_challenges(channel, identifier, created_at DESC);

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS user_workspaces (
      user_id TEXT PRIMARY KEY,
      workspace_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_farms (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      farm_name TEXT NOT NULL,
      area_value REAL NOT NULL DEFAULT 1,
      area_unit TEXT NOT NULL DEFAULT 'Acres',
      soil_type TEXT NOT NULL DEFAULT 'Black Cotton (Regur)',
      irrigation_method TEXT NOT NULL DEFAULT 'Drip',
      crops_json TEXT NOT NULL DEFAULT '[]',
      season TEXT NOT NULL DEFAULT 'Kharif',
      sowing_date TEXT DEFAULT '',
      expected_harvest_date TEXT DEFAULT '',
      location_label TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS catalog_products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      data_json TEXT NOT NULL,
      verified_seller INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS schemes_cms (
      id TEXT PRIMARY KEY,
      scheme_code TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      data_json TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transport_providers_cms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      provider_type TEXT NOT NULL,
      data_json TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS news_cms (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      data_json TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports_complaints (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      contact_label TEXT NOT NULL DEFAULT 'Guest Farmer',
      category TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open' CHECK(status IN ('Open', 'In Review', 'Resolved')),
      admin_notes TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT DEFAULT '',
      details TEXT NOT NULL,
      ip_address TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_credentials (
      id TEXT PRIMARY KEY,
      passcode_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      setup_at TEXT NOT NULL
    );
  `);

  seedInitialCmsData();
}

function seedInitialCmsData() {
  const now = new Date().toISOString();

  const prodCount = db.prepare('SELECT COUNT(*) as c FROM catalog_products').get() as { c: number };
  if (prodCount.c === 0) {
    const insertProd = db.prepare(
      'INSERT INTO catalog_products (id, name, category, data_json, verified_seller, is_active, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?)'
    );
    for (const p of MARKETPLACE_CATALOG) {
      const enriched = {
        ...p,
        verifiedSeller: true,
        reviews: (p as any).reviews || [
          {
            id: `REV_${p.id}_1`,
            authorLabel: 'Verified Farm User',
            rating: 5,
            comment: 'Matched label active ingredient and clear dosage instructions.',
            cropUsed: p.targetCrop.split(',')[0]?.trim() || 'Field Crop',
            createdAt: '2026-03-20',
            verifiedPurchase: true,
          },
        ],
      };
      insertProd.run(p.id, p.name, p.category, JSON.stringify(enriched), 1, now);
    }
  }

  const schemeCount = db.prepare('SELECT COUNT(*) as c FROM schemes_cms').get() as { c: number };
  if (schemeCount.c === 0) {
    const insertScheme = db.prepare(
      'INSERT INTO schemes_cms (id, scheme_code, name, category, data_json, is_active, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?)'
    );
    for (const s of GOVERNMENT_SCHEMES) {
      insertScheme.run(s.id, s.schemeCode, s.name, s.category, JSON.stringify(s), now);
    }
    // Add PM-KMY Farmer Pension Scheme if not present
    const hasKmy = GOVERNMENT_SCHEMES.some((s) => s.id === 'SCHEME_PMKMY');
    if (!hasKmy) {
      const pmkmy = {
        id: 'SCHEME_PMKMY',
        schemeCode: 'PM-KMY',
        name: 'Pradhan Mantri Kisan Maandhan Yojana (PM-KMY Pension)',
        category: 'Direct Income Support',
        sponsoringGovt: 'Central Government',
        stateScope: 'All India',
        benefitAmount: '₹3,000 / month assured pension after age 60 for small & marginal farmers',
        shortDescription: 'Voluntary contributory social security pension scheme for smallholders aged 18–40.',
        fullDetails:
          'Provides old-age income security with matching 50% central government contribution matched into LIC-managed pension fund.',
        eligibilityCriteria: [
          'Small and marginal farmers aged 18 to 40 years with cultivable land up to 2 hectares',
          'Not covered under EPFO/ESIC/NPS or income-tax payee criteria',
        ],
        eligibilityTags: ['small', 'marginal', 'all-crops'],
        requiredDocuments: ['Aadhaar Card', 'Savings Bank Account / Jan Dhan', 'Land Record'],
        applicationDeadline: 'Open Year-Round',
        applicationProcess: 'Enroll at nearest Common Service Centre (CSC) or via maandhan.in.',
        steps: [
          'Visit CSC with Aadhaar and savings bank passbook.',
          'Complete biometric authentication and choose auto-debit monthly contribution (₹55–₹200 based on entry age).',
          'Receive Kisan Pension Account Card.',
        ],
        officialPortalUrl: 'https://maandhan.in',
        helplineNumber: '1800-267-6888',
        sourceLabel: 'Ministry of Agriculture & LIC (maandhan.in)',
        lastVerified: '2026-04-01',
        isPopular: true,
      };
      insertScheme.run(pmkmy.id, pmkmy.schemeCode, pmkmy.name, pmkmy.category, JSON.stringify(pmkmy), now);
    }
  }

  const trCount = db.prepare('SELECT COUNT(*) as c FROM transport_providers_cms').get() as { c: number };
  if (trCount.c === 0) {
    const insertTr = db.prepare(
      'INSERT INTO transport_providers_cms (id, name, provider_type, data_json, is_verified, is_active, updated_at) VALUES (?, ?, ?, ?, 1, 1, ?)'
    );
    for (const tr of TRANSPORT_PROVIDERS) {
      insertTr.run(tr.id, tr.name, tr.providerType, JSON.stringify(tr), now);
    }
  }

  const newsCount = db.prepare('SELECT COUNT(*) as c FROM news_cms').get() as { c: number };
  if (newsCount.c === 0) {
    const insertNews = db.prepare(
      'INSERT INTO news_cms (id, title, category, data_json, is_active, updated_at) VALUES (?, ?, ?, ?, 1, ?)'
    );
    for (const art of AGRI_NEWS_ARTICLES) {
      insertNews.run(art.id, art.title, art.category, JSON.stringify(art), now);
    }
  }
}

export function writeAuditLog(params: {
  actorId: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId?: string;
  details: string;
  ipAddress?: string;
}) {
  try {
    const id = `AUD_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    db.prepare(
      `INSERT INTO audit_logs (id, actor_id, actor_role, action, target_type, target_id, details, ip_address, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      params.actorId,
      params.actorRole,
      params.action,
      params.targetType,
      params.targetId || '',
      params.details.slice(0, 1000),
      params.ipAddress || '',
      new Date().toISOString()
    );
  } catch (err) {
    console.error('Audit log error:', err);
  }
}

export function exportFullDatabaseSnapshot() {
  return {
    exportedAt: new Date().toISOString(),
    dbPath: dbFile,
    counts: {
      users: (db.prepare('SELECT COUNT(*) as c FROM users WHERE deleted_at IS NULL').get() as { c: number }).c,
      products: (db.prepare('SELECT COUNT(*) as c FROM catalog_products').get() as { c: number }).c,
      schemes: (db.prepare('SELECT COUNT(*) as c FROM schemes_cms').get() as { c: number }).c,
      transportProviders: (db.prepare('SELECT COUNT(*) as c FROM transport_providers_cms').get() as { c: number }).c,
      news: (db.prepare('SELECT COUNT(*) as c FROM news_cms').get() as { c: number }).c,
      reports: (db.prepare('SELECT COUNT(*) as c FROM reports_complaints').get() as { c: number }).c,
      auditLogs: (db.prepare('SELECT COUNT(*) as c FROM audit_logs').get() as { c: number }).c,
    },
    tables: {
      users: db.prepare('SELECT id, email, phone, full_name, role, preferred_language, state, district, village, consent_dpdp, consent_marketing, is_active, created_at, updated_at FROM users WHERE deleted_at IS NULL').all(),
      catalog_products: db.prepare('SELECT * FROM catalog_products').all(),
      schemes_cms: db.prepare('SELECT * FROM schemes_cms').all(),
      transport_providers_cms: db.prepare('SELECT * FROM transport_providers_cms').all(),
      news_cms: db.prepare('SELECT * FROM news_cms').all(),
      reports_complaints: db.prepare('SELECT * FROM reports_complaints').all(),
      audit_logs: db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 500').all(),
    },
  };
}
