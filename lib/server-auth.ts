import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { database } from './db.ts';

export const SESSION_COOKIE = 'silotec_session';
const sessionDays = 7;

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  since: string;
};

type UserRow = { id: number; name: string; email: string; created_at: string };
type LoginRow = UserRow & { salt: string; hash: string };

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

function passwordHash(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString('hex');
}

export function createUser(name: string, email: string, password: string): SessionUser | null {
  const db = database();
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) return null;
  const salt = randomBytes(16).toString('hex');
  const created = new Date().toISOString();
  const result = db
    .prepare(
      'INSERT INTO users (name, email, salt, hash, created_at) VALUES (?, ?, ?, ?, ?)',
    )
    .run(name, email, salt, passwordHash(password, salt), created);
  return {
    id: Number(result.lastInsertRowid),
    name,
    email,
    since: created,
  };
}

export function checkPassword(email: string, password: string): SessionUser | null {
  const row = database()
    .prepare('SELECT id, name, email, created_at, salt, hash FROM users WHERE email = ?')
    .get(email) as LoginRow | undefined;
  if (!row) return null;
  const attempt = Buffer.from(passwordHash(password, row.salt), 'hex');
  const known = Buffer.from(row.hash, 'hex');
  if (attempt.length !== known.length || !timingSafeEqual(attempt, known)) return null;
  return { id: row.id, name: row.name, email: row.email, since: row.created_at };
}

export function startSession(userId: number) {
  const token = randomBytes(32).toString('hex');
  const expires = Date.now() + sessionDays * 24 * 60 * 60 * 1000;
  const db = database();
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    hashToken(token),
    userId,
    expires,
  );
  return { token, maxAge: sessionDays * 24 * 60 * 60 };
}

export function endSession(token: string | undefined) {
  if (!token) return;
  database().prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
}

export function userForToken(token: string | undefined): SessionUser | null {
  if (!token || token.length < 32 || token.length > 200) return null;
  const row = database()
    .prepare(
      `SELECT u.id, u.name, u.email, u.created_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(hashToken(token), Date.now()) as UserRow | undefined;
  if (!row) return null;
  return { id: row.id, name: row.name, email: row.email, since: row.created_at };
}

const attempts = new Map<string, { count: number; reset: number }>();

/** Very small in-memory limit. Enough for one demo server, not for a cluster. */
export function allowAttempt(key: string, limit = 12, windowMs = 5 * 60 * 1000) {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.reset <= now) {
    attempts.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  current.count += 1;
  return current.count <= limit;
}

export function clientKey(request: Request, scope: string) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return scope + ':' + (forwarded || 'local');
}

export function adminEmail() {
  const value = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return value || '';
}
