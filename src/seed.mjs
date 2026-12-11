import { pathToFileURL } from 'node:url';
import { openDb, nowIso } from './db.mjs';
import { hashPassword, verifyPassword } from './admin-auth.mjs';

export const SEED_HAIRSTYLES = [
  {
    name: 'Classic Crew Cut',
    description: 'A short, tapered cut clipped close at the sides and left slightly longer on top for a clean, low-fuss profile that works in any setting.',
    faceShapes: ['oval', 'square', 'round'],
    hairTypes: ['straight', 'wavy', 'fine', 'thick'],
    length: 'short',
    maintenance: 'low',
    tags: ['classic', 'professional', 'low-effort'],
  },
  {
    name: 'Textured Crop',
    description: 'A forward-swept cut with a blunt or ragged fringe that uses natural texture to add movement and soften a high forehead.',
    faceShapes: ['round', 'square', 'heart'],
    hairTypes: ['curly', 'wavy', 'thick'],
    length: 'short',
    maintenance: 'low',
    tags: ['textured', 'modern', 'fringe'],
  },
  {
    name: 'Side Part',
    description: 'A timeless parted style combed to one side with light hold, giving a structured, office-ready look that flatters most face shapes.',
    faceShapes: ['oval', 'heart', 'oblong', 'diamond'],
    hairTypes: ['straight', 'fine', 'wavy'],
    length: 'medium',
    maintenance: 'medium',
    tags: ['classic', 'professional', 'comb-over'],
  },
  {
    name: 'Skin Fade Undercut',
    description: 'Closely faded sides blend into a longer top that can be styled up or across, creating sharp contrast and a modern silhouette.',
    faceShapes: ['oval', 'square', 'diamond'],
    hairTypes: ['straight', 'wavy', 'thick'],
    length: 'short',
    maintenance: 'medium',
    tags: ['fade', 'modern', 'contrast'],
  },
  {
    name: 'Pompadour',
    description: 'A volume-driven style swept upward and back from the forehead, requiring blow-dry and hold product for a bold, statement profile.',
    faceShapes: ['oval', 'square', 'heart'],
    hairTypes: ['straight', 'wavy', 'thick'],
    length: 'medium',
    maintenance: 'high',
    tags: ['volume', 'statement', 'retro'],
  },
  {
    name: 'Messy Waves',
    description: 'A relaxed medium-length cut that lets natural waves do the work, styled with a matte paste for an effortless, lived-in finish.',
    faceShapes: ['oval', 'round', 'square'],
    hairTypes: ['wavy', 'curly'],
    length: 'medium',
    maintenance: 'low',
    tags: ['casual', 'beachy', 'textured'],
  },
  {
    name: 'Top Knot',
    description: 'Long hair gathered into a tied knot at the crown, keeping length controlled while showing off natural density and texture.',
    faceShapes: ['oval', 'square', 'diamond'],
    hairTypes: ['straight', 'wavy', 'curly', 'coily'],
    length: 'long',
    maintenance: 'medium',
    tags: ['long', 'tied-back', 'statement'],
  },
  {
    name: 'Ivy League',
    description: 'A neat short cut with enough length on top to sweep to the side, balancing polish with versatility for formal or casual days.',
    faceShapes: ['oval', 'heart', 'oblong'],
    hairTypes: ['straight', 'fine', 'thick'],
    length: 'short',
    maintenance: 'low',
    tags: ['neat', 'professional', 'versatile'],
  },
];

export const SEED_BEARDS = [
  {
    name: 'Short Stubble',
    description: 'A one-to-two-millimeter beard that adds definition and jawline shadow with minimal trimming, ideal for a rugged but tidy look.',
    faceShapes: ['oval', 'square', 'round'],
    length: 'short',
    tags: ['rugged', 'low-maintenance', 'definition'],
  },
  {
    name: 'Corporate Beard',
    description: 'A neatly trimmed, close-length beard kept clean along the cheeks and neckline for a professional, put-together appearance.',
    faceShapes: ['oval', 'square', 'diamond', 'heart'],
    length: 'short',
    tags: ['neat', 'professional', 'trimmed'],
  },
  {
    name: 'Full Beard',
    description: 'A well-kept medium-length beard that adds volume across the jaw and chin, balanced with regular shaping to avoid bulk.',
    faceShapes: ['square', 'oval', 'oblong', 'triangular'],
    length: 'medium',
    tags: ['classic', 'full', 'masculine'],
  },
  {
    name: 'Long Beard',
    description: 'A grown-out beard past the chin that elongates the lower face profile, requiring conditioning and regular shaping.',
    faceShapes: ['round', 'square', 'heart'],
    length: 'long',
    tags: ['bold', 'long', 'statement'],
  },
  {
    name: 'Boxed Beard',
    description: 'A sculpted short-to-medium beard with defined corners along the jawline, adding structure and a sharper lower face.',
    faceShapes: ['square', 'diamond', 'oval'],
    length: 'medium',
    tags: ['structured', 'defined', 'sharp'],
  },
  {
    name: 'Goatee and Mustache',
    description: 'A chin-focused goatee paired with a mustache that draws attention to the center of the face and adds vertical balance.',
    faceShapes: ['round', 'oblong', 'heart', 'diamond'],
    length: 'short',
    tags: ['classic', 'chin-focus', 'framed'],
  },
];

export function seedCatalog(db) {
  const hairstyleCount = db.prepare('SELECT COUNT(*) AS c FROM hairstyles').get().c;
  const beardCount = db.prepare('SELECT COUNT(*) AS c FROM beards').get().c;
  let hairstylesSeeded = 0;
  let beardsSeeded = 0;

  if (hairstyleCount === 0) {
    const insertHairstyle = db.prepare(
      'INSERT INTO hairstyles (name, description, face_shapes, hair_types, length, maintenance, tags, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    );
    for (const style of SEED_HAIRSTYLES) {
      const timestamp = nowIso();
      insertHairstyle.run(
        style.name,
        style.description,
        JSON.stringify(style.faceShapes),
        JSON.stringify(style.hairTypes),
        style.length,
        style.maintenance,
        JSON.stringify(style.tags),
        timestamp,
        timestamp,
      );
      hairstylesSeeded += 1;
    }
  }

  if (hairstyleCount === 0 && beardCount === 0) {
    const insertBeard = db.prepare(
      'INSERT INTO beards (name, description, face_shapes, length, tags, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    );
    for (const beard of SEED_BEARDS) {
      const timestamp = nowIso();
      insertBeard.run(
        beard.name,
        beard.description,
        JSON.stringify(beard.faceShapes),
        beard.length,
        JSON.stringify(beard.tags),
        timestamp,
        timestamp,
      );
      beardsSeeded += 1;
    }
  }

  return { hairstyles: hairstylesSeeded, beards: beardsSeeded };
}

export function ensureAdmin(db, username, password) {
  const existing = db.prepare('SELECT id, password_salt, password_hash FROM admin_users WHERE username = ?').get(username);
  if (!existing) {
    const { salt, hash } = hashPassword(password);
    db.prepare('INSERT INTO admin_users (username, password_salt, password_hash, created_at) VALUES (?, ?, ?, ?)').run(username, salt, hash, nowIso());
    return { username, created: true, updated: false };
  }
  if (verifyPassword(password, existing.password_salt, existing.password_hash)) {
    return { username, created: false, updated: false };
  }
  const { salt, hash } = hashPassword(password);
  db.prepare('UPDATE admin_users SET password_salt = ?, password_hash = ? WHERE id = ?').run(salt, hash, existing.id);
  return { username, created: false, updated: true };
}

const isMainModule = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    process.stderr.write('ADMIN_PASSWORD is required.\n');
    process.exit(1);
  }
  const username = process.env.ADMIN_USERNAME || 'admin';
  const handle = openDb();
  try {
    const counts = seedCatalog(handle.db);
    ensureAdmin(handle.db, username, password);
    console.log(`Seeded ${counts.hairstyles} hairstyles, ${counts.beards} beards, admin user ${username}.`);
  } finally {
    handle.close();
  }
}
