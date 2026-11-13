import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export const FACE_SHAPES = ['oval', 'round', 'square', 'oblong', 'heart', 'diamond', 'triangular'];
export const HAIR_TYPES = ['straight', 'wavy', 'curly', 'coily', 'fine', 'thick'];
export const LENGTHS = ['short', 'medium', 'long'];
export const BEARD_SHAPES = ['none', 'stubble', 'short', 'medium', 'full', 'styled'];
export const MAINTENANCE_LEVELS = ['low', 'medium', 'high'];

export function isValidFaceShape(value) {
  return FACE_SHAPES.includes(value);
}

export function isValidHairType(value) {
  return HAIR_TYPES.includes(value);
}

export function isValidLength(value) {
  return LENGTHS.includes(value);
}

export function isValidMaintenance(value) {
  return MAINTENANCE_LEVELS.includes(value);
}

export function isValidBeardShape(value) {
  return BEARD_SHAPES.includes(value);
}

export function nowIso() {
  return new Date().toISOString();
}

function parseJsonArray(text) {
  try {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function mapHairstyle(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    faceShapes: parseJsonArray(row.face_shapes),
    hairTypes: parseJsonArray(row.hair_types),
    length: row.length,
    maintenance: row.maintenance,
    tags: parseJsonArray(row.tags),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapBeard(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    faceShapes: parseJsonArray(row.face_shapes),
    length: row.length,
    tags: parseJsonArray(row.tags),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCard(row) {
  if (!row) return null;
  return {
    id: row.id,
    ownerKey: row.owner_key,
    title: row.title,
    notes: row.notes,
    hairstyleId: row.hairstyle_id === null || row.hairstyle_id === undefined ? null : row.hairstyle_id,
    beardIds: parseJsonArray(row.beard_ids),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS hairstyles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  face_shapes TEXT NOT NULL,
  hair_types TEXT NOT NULL,
  length TEXT NOT NULL,
  maintenance TEXT NOT NULL,
  tags TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS beards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  face_shapes TEXT NOT NULL,
  length TEXT NOT NULL,
  tags TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_key TEXT NOT NULL,
  title TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  hairstyle_id INTEGER REFERENCES hairstyles(id) ON DELETE SET NULL,
  beard_ids TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cards_owner_key ON cards(owner_key);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON admin_sessions(token);
`;

export function defaultDbPath() {
  return process.env.STYLEMYLOOK_DB_PATH || path.join('.', 'data', 'stylemylook.db');
}

export function openDb(dbPath) {
  const target = dbPath || defaultDbPath();
  if (target !== ':memory:') {
    mkdirSync(path.dirname(path.resolve(target)), { recursive: true });
  }
  const db = new DatabaseSync(target);
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(SCHEMA_SQL);
  return {
    db,
    close() {
      db.close();
    },
  };
}
