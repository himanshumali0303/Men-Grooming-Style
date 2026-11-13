import crypto from 'node:crypto';

const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 };
const HASH_LENGTH = 64;
const SALT_BYTES = 16;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 60_000;
const LOGIN_MAX_FAILURES = 5;

const loginAttempts = new Map();

export function hashPassword(password) {
  const salt = crypto.randomBytes(SALT_BYTES).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, HASH_LENGTH, SCRYPT_OPTIONS).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, saltHex, expectedHashHex) {
  const expected = Buffer.from(String(expectedHashHex || ''), 'hex');
  const salt = String(saltHex || '');
  if (expected.length !== HASH_LENGTH) {
    crypto.scryptSync(String(password), salt || '00', HASH_LENGTH, SCRYPT_OPTIONS);
    return false;
  }
  const actual = crypto.scryptSync(String(password), salt, HASH_LENGTH, SCRYPT_OPTIONS);
  return crypto.timingSafeEqual(actual, expected);
}

export function createSession(db, username) {
  const token = crypto.randomBytes(32).toString('hex');
  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + SESSION_TTL_MS).toISOString();
  db.prepare(
    'INSERT INTO admin_sessions (token, username, expires_at, created_at) VALUES (?, ?, ?, ?)',
  ).run(token, String(username), expiresAt, createdAt.toISOString());
  return { token, expiresAt, username: String(username) };
}

export function verifySession(db, token) {
  if (typeof token !== 'string' || token === '') return null;
  const row = db.prepare('SELECT username, expires_at FROM admin_sessions WHERE token = ?').get(token);
  if (!row) return null;
  if (Date.parse(row.expires_at) <= Date.now()) {
    db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
    return null;
  }
  return row.username;
}

export function destroySession(db, token) {
  if (typeof token !== 'string' || token === '') return false;
  const result = db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
  return Number(result.changes) > 0;
}

export function checkLoginRate(username) {
  const key = String(username ?? '');
  const entry = loginAttempts.get(key);
  if (!entry) return true;
  if (Date.now() - entry.windowStartedAt >= LOGIN_WINDOW_MS) {
    loginAttempts.delete(key);
    return true;
  }
  return entry.count < LOGIN_MAX_FAILURES;
}

export function recordLoginFailure(username) {
  const key = String(username ?? '');
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.windowStartedAt >= LOGIN_WINDOW_MS) {
    loginAttempts.set(key, { count: 1, windowStartedAt: now });
    return;
  }
  entry.count += 1;
}

export function resetLoginRate(username) {
  if (username === undefined) {
    loginAttempts.clear();
    return;
  }
  loginAttempts.delete(String(username));
}

export const resetLoginRateForTests = resetLoginRate;
