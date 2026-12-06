import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import nodemailer from 'nodemailer';
import { db, writeAuditLog } from './db';

export const SESSION_COOKIE_NAME = 'farmaa_sid';
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 45 * 1000; // 45 seconds
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface AuthenticatedSession {
  userId: string;
  role: 'farmer' | 'admin';
  tokenHash: string;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthenticatedSession | null;
    }
  }
}

export function normalizeIdentifier(channel: 'email' | 'mobile', raw: string): string | null {
  const trimmed = String(raw || '').trim();
  if (channel === 'email') {
    const email = trimmed.toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) {
      return null;
    }
    return email;
  }
  const digits = trimmed.replace(/[\s\-()]/g, '');
  // Accept +91XXXXXXXXXX or 10-digit Indian mobile numbers or E.164 international numbers
  if (/^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  if (/^\+91[6-9]\d{9}$/.test(digits)) {
    return digits;
  }
  if (/^\+[1-9]\d{7,14}$/.test(digits)) {
    return digits;
  }
  return null;
}

function hashOtp(otp: string, salt: string): string {
  return crypto.scryptSync(otp, salt, 32).toString('hex');
}

function verifyOtpHash(otp: string, salt: string, expectedHex: string): boolean {
  const computed = crypto.scryptSync(otp, salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

export function setSessionCookie(req: Request, res: Response, rawToken: string) {
  const isHttps =
    req.secure ||
    String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https';

  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];

  if (isHttps) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: Request, res: Response) {
  const isHttps =
    req.secure ||
    String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https';
  const parts = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function attachAuth(req: Request, _res: Response, next: NextFunction) {
  req.auth = null;
  const authHeader = String(req.headers.authorization || '');
  let rawToken = '';
  if (authHeader.startsWith('Bearer ')) {
    rawToken = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    rawToken = cookies[SESSION_COOKIE_NAME] || '';
  }

  if (!rawToken || rawToken.length < 24) {
    return next();
  }

  const tokenHash = hashSessionToken(rawToken);
  const now = Date.now();
  const row = db
    .prepare(
      `SELECT s.token_hash, s.user_id, s.role, s.expires_at, u.is_active, u.deleted_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as any;

  if (!row || row.expires_at < now || !row.is_active || row.deleted_at) {
    if (row) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    }
    return next();
  }

  // Rolling renewal if session has > 12h elapsed since last seen
  if (now + SESSION_TTL_MS - row.expires_at > 12 * 60 * 60 * 1000) {
    db.prepare('UPDATE sessions SET expires_at = ?, last_seen_at = ? WHERE token_hash = ?').run(
      now + SESSION_TTL_MS,
      now,
      tokenHash
    );
  }

  req.auth = {
    userId: row.user_id,
    role: row.role,
    tokenHash,
  };
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.auth) {
    return res.status(401).json({ error: 'Authentication required. Please sign in or continue as guest.' });
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.auth) {
    return res.status(401).json({ error: 'Admin authentication required' });
  }
  if (req.auth.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Administrator role required' });
  }
  next();
}

export function createUserSession(userId: string, role: 'farmer' | 'admin', req: Request): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const now = Date.now();
  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, role, expires_at, created_at, last_seen_at, ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    tokenHash,
    userId,
    role,
    now + SESSION_TTL_MS,
    now,
    now,
    req.ip || '',
    String(req.headers['user-agent'] || '').slice(0, 200)
  );
  return rawToken;
}

export async function dispatchOtpDelivery(params: {
  channel: 'email' | 'mobile';
  identifier: string;
  otp: string;
}): Promise<{ delivered: boolean; mode: 'smtp' | 'sms-gateway' | 'sandbox-preview'; message: string }> {
  const { channel, identifier, otp } = params;

  if (channel === 'email' && process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: identifier,
        subject: 'Your FARMAA.AI Verification Code',
        text: `Namaste! Your FARMAA.AI one-time verification code is ${otp}. It is valid for 5 minutes. Never share this code with anyone.`,
        html: `<div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #dde5da;border-radius:12px;">
          <h2 style="color:#14532D;margin:0 0 8px;">FARMAA.AI Verification Code</h2>
          <p style="color:#445648;font-size:14px;">Use this one-time code to sign in to your FARMAA.AI account. It expires in 5 minutes.</p>
          <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#14532D;padding:14px 20px;background:#F0FDF4;border-radius:8px;text-align:center;margin:16px 0;">${otp}</div>
          <p style="color:#5A6B5E;font-size:12px;">If you did not request this code, you can safely ignore this message.</p>
        </div>`,
      });
      return {
        delivered: true,
        mode: 'smtp',
        message: 'Verification code sent to your email address.',
      };
    } catch (err: any) {
      console.error('SMTP OTP send failed:', err?.message || err);
    }
  }

  if (channel === 'mobile' && process.env.SMS_WEBHOOK_URL) {
    try {
      const resp = await fetch(process.env.SMS_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.SMS_API_KEY ? { Authorization: `Bearer ${process.env.SMS_API_KEY}` } : {}),
        },
        body: JSON.stringify({
          to: identifier,
          message: `Namaste! Your FARMAA.AI OTP is ${otp}. Valid for 5 minutes. Do not share.`,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (resp.ok) {
        return {
          delivered: true,
          mode: 'sms-gateway',
          message: 'Verification code sent via SMS to your mobile number.',
        };
      }
    } catch (err: any) {
      console.error('SMS OTP webhook failed:', err?.message || err);
    }
  }

  // Honest non-production sandbox preview mode when external SMTP/SMS keys are unconfigured
  return {
    delivered: false,
    mode: 'sandbox-preview',
    message:
      channel === 'email'
        ? 'Email SMTP gateway is not configured in environment Secrets. Verification sandbox code generated for local testing.'
        : 'SMS gateway webhook is not configured in environment Secrets. Verification sandbox code generated for local testing.',
  };
}

export interface OtpIssueResult {
  ok: boolean;
  otp?: string;
  challengeId?: string;
  cooldownRemainingSec?: number;
  status?: number;
  error?: string;
}

export interface OtpVerifyResult {
  ok: boolean;
  challengeId?: string;
  status?: number;
  error?: string;
}

export function issueOtpChallenge(params: {
  channel: 'email' | 'mobile';
  identifier: string;
  purpose?: string;
  ipAddress?: string;
}): OtpIssueResult {
  const now = Date.now();
  const recent = db
    .prepare(
      `SELECT created_at FROM otp_challenges
       WHERE channel = ? AND identifier = ?
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(params.channel, params.identifier) as { created_at: number } | undefined;

  if (recent && now - recent.created_at < RESEND_COOLDOWN_MS) {
    const remaining = Math.ceil((RESEND_COOLDOWN_MS - (now - recent.created_at)) / 1000);
    return {
      ok: false,
      status: 429,
      error: `Please wait ${remaining}s before requesting a new verification code.`,
      cooldownRemainingSec: remaining,
    };
  }

  // Hourly abuse guard per identifier
  const hourCount = db
    .prepare(
      `SELECT COUNT(*) as c FROM otp_challenges
       WHERE channel = ? AND identifier = ? AND created_at > ?`
    )
    .get(params.channel, params.identifier, now - 60 * 60 * 1000) as { c: number };
  if (hourCount.c >= 10) {
    return {
      ok: false,
      status: 429,
      error: 'Too many verification requests for this contact. Please try again later.',
    };
  }

  // Invalidate prior unconsumed challenges for same channel/identifier
  db.prepare(
    `UPDATE otp_challenges SET consumed = 1
     WHERE channel = ? AND identifier = ? AND consumed = 0`
  ).run(params.channel, params.identifier);

  const otp = String(crypto.randomInt(100000, 1000000));
  const salt = crypto.randomBytes(16).toString('hex');
  const otpHash = hashOtp(otp, salt);
  const challengeId = `OTP_${crypto.randomUUID()}`;

  db.prepare(
    `INSERT INTO otp_challenges (id, channel, identifier, otp_hash, salt, expires_at, attempts, max_attempts, consumed, purpose, ip_address, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, 5, 0, ?, ?, ?)`
  ).run(
    challengeId,
    params.channel,
    params.identifier,
    otpHash,
    salt,
    now + OTP_TTL_MS,
    params.purpose || 'login',
    params.ipAddress || '',
    now
  );

  return {
    ok: true,
    otp,
    challengeId,
    cooldownRemainingSec: Math.ceil(RESEND_COOLDOWN_MS / 1000),
  };
}

export function verifyOtpChallenge(params: {
  channel: 'email' | 'mobile';
  identifier: string;
  otp: string;
}): OtpVerifyResult {
  const cleanOtp = String(params.otp || '').trim();
  if (!/^\d{6}$/.test(cleanOtp)) {
    return { ok: false, status: 400, error: 'Please enter a valid 6-digit verification code.' };
  }

  const now = Date.now();
  const challenge = db
    .prepare(
      `SELECT * FROM otp_challenges
       WHERE channel = ? AND identifier = ? AND consumed = 0
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(params.channel, params.identifier) as any;

  if (!challenge) {
    return { ok: false, status: 400, error: 'No active verification code found. Please request a new code.' };
  }

  if (challenge.expires_at < now) {
    db.prepare('UPDATE otp_challenges SET consumed = 1 WHERE id = ?').run(challenge.id);
    return { ok: false, status: 400, error: 'Verification code has expired. Please request a new code.' };
  }

  if (challenge.attempts >= challenge.max_attempts) {
    db.prepare('UPDATE otp_challenges SET consumed = 1 WHERE id = ?').run(challenge.id);
    return { ok: false, status: 429, error: 'Maximum verification attempts exceeded. Please request a new code.' };
  }

  const isValid = verifyOtpHash(cleanOtp, challenge.salt, challenge.otp_hash);
  if (!isValid) {
    const nextAttempts = challenge.attempts + 1;
    const exhausted = nextAttempts >= challenge.max_attempts ? 1 : 0;
    db.prepare('UPDATE otp_challenges SET attempts = ?, consumed = ? WHERE id = ?').run(
      nextAttempts,
      exhausted,
      challenge.id
    );
    const remaining = Math.max(0, challenge.max_attempts - nextAttempts);
    return {
      ok: false,
      status: 400,
      error:
        remaining > 0
          ? `Incorrect verification code. ${remaining} attempt(s) remaining.`
          : 'Maximum attempts reached. Please request a new verification code.',
    };
  }

  // Mark consumed atomically so replay fails
  const result = db
    .prepare('UPDATE otp_challenges SET consumed = 1 WHERE id = ? AND consumed = 0')
    .run(challenge.id);
  if (result.changes === 0) {
    return { ok: false, status: 400, error: 'Verification code has already been used.' };
  }

  return { ok: true, challengeId: challenge.id };
}

export function sanitizeUserRow(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email || null,
    phone: row.phone || null,
    fullName: row.full_name || '',
    role: row.role,
    preferredLanguage: row.preferred_language || 'en',
    state: row.state || 'Maharashtra',
    district: row.district || 'Nashik',
    village: row.village || '',
    avatarUrl: row.avatar_url || '',
    consentDpdp: Boolean(row.consent_dpdp),
    consentMarketing: Boolean(row.consent_marketing),
    createdAt: row.created_at,
  };
}

export function verifyAdminPasscode(passcode: string): { ok: boolean; needsSetup: boolean } {
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPass);
    if (a.length !== b.length) return { ok: false, needsSetup: false };
    return { ok: crypto.timingSafeEqual(a, b), needsSetup: false };
  }

  const stored = db.prepare('SELECT * FROM admin_credentials WHERE id = ?').get('PRIMARY_ADMIN') as any;
  if (!stored) {
    return { ok: false, needsSetup: true };
  }
  const ok = verifyOtpHash(passcode, stored.salt, stored.passcode_hash);
  return { ok, needsSetup: false };
}

export function setupInitialAdminPasscode(passcode: string): { ok: boolean; error?: string } {
  if ((process.env.ADMIN_PASSCODE || '').trim()) {
    return { ok: false, error: 'ADMIN_PASSCODE is configured via server environment secrets.' };
  }
  const existing = db.prepare('SELECT id FROM admin_credentials WHERE id = ?').get('PRIMARY_ADMIN');
  if (existing) {
    return { ok: false, error: 'Admin passcode is already initialized.' };
  }
  if (!passcode || passcode.length < 8) {
    return { ok: false, error: 'Admin passcode must be at least 8 characters.' };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const passcodeHash = hashOtp(passcode, salt);
  db.prepare(
    'INSERT INTO admin_credentials (id, passcode_hash, salt, setup_at) VALUES (?, ?, ?, ?)'
  ).run('PRIMARY_ADMIN', passcodeHash, salt, new Date().toISOString());
  return { ok: true };
}

export function findOrCreateAdminUser(req: Request) {
  const existing = db
    .prepare("SELECT * FROM users WHERE role = 'admin' AND deleted_at IS NULL LIMIT 1")
    .get() as any;
  if (existing) return existing;

  const id = `ADM_${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO users (id, email, phone, full_name, role, preferred_language, state, district, village, consent_dpdp, consent_marketing, is_active, created_at, updated_at)
     VALUES (?, NULL, NULL, 'System Administrator', 'admin', 'en', 'Delhi', 'New Delhi', '', 1, 0, 1, ?, ?)`
  ).run(id, now, now);

  writeAuditLog({
    actorId: id,
    actorRole: 'admin',
    action: 'ADMIN_ACCOUNT_CREATED',
    targetType: 'user',
    targetId: id,
    details: 'Administrator account initialized',
    ipAddress: req.ip,
  });

  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}
