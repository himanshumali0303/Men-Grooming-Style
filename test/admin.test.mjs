import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import crypto from 'node:crypto';
import path from 'node:path';

import { startServer } from '../src/server.mjs';
import { seedCatalog, ensureAdmin } from '../src/seed.mjs';
import { hashPassword, verifyPassword, resetLoginRateForTests } from '../src/admin-auth.mjs';

const ADMIN_USER = 'admin';
const ADMIN_PASSWORD = 'correct horse battery staple 99';

let handle;
let base;
let tmpDir;

async function login(username, password) {
  const res = await fetch(`${base}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return { status: res.status, body: await res.json() };
}

function adminFetch(token, method, apiPath, body) {
  const headers = { Authorization: `Bearer ${token}` };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  return fetch(`${base}${apiPath}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

before(async () => {
  tmpDir = mkdtempSync(path.join(tmpdir(), 'sml-admin-'));
  handle = await startServer({ port: 0, dbPath: path.join(tmpDir, 'admin-test.db') });
  seedCatalog(handle.db);
  ensureAdmin(handle.db, ADMIN_USER, ADMIN_PASSWORD);
  ensureAdmin(handle.db, 'rl-user', 'rl-password-1');
  resetLoginRateForTests();
  base = `http://127.0.0.1:${handle.port}`;
});

after(async () => {
  await handle.close();
  rmSync(tmpDir, { recursive: true, force: true });
});

test('scrypt hashing never stores or returns the raw password', () => {
  const { salt, hash } = hashPassword('secret-password');
  assert.equal(typeof salt, 'string');
  assert.match(salt, /^[0-9a-f]{32}$/);
  assert.match(hash, /^[0-9a-f]{128}$/);
  assert.notEqual(hash, 'secret-password');
  assert.ok(!hash.includes('secret-password'));
  assert.equal(verifyPassword('secret-password', salt, hash), true);
  assert.equal(verifyPassword('wrong-password', salt, hash), false);
  assert.equal(verifyPassword('secret-password', salt, 'zz'), false);
  assert.equal(verifyPassword('secret-password', salt, 'ab'.repeat(64)), false);
});

test('POST /api/admin/login returns a 24h bearer token', async () => {
  const { status, body } = await login(ADMIN_USER, ADMIN_PASSWORD);
  assert.equal(status, 200);
  assert.match(body.token, /^[0-9a-f]{64}$/);
  assert.equal(body.username, ADMIN_USER);
  const expiresAt = Date.parse(body.expiresAt);
  assert.ok(Number.isFinite(expiresAt));
  const deltaHours = (expiresAt - Date.now()) / (60 * 60 * 1000);
  assert.ok(deltaHours > 23.9 && deltaHours <= 24.1);
  assert.ok(!JSON.stringify(body).includes(ADMIN_PASSWORD));
});

test('wrong password and unknown user return identical 401 responses', async () => {
  const wrongPassword = await login(ADMIN_USER, 'definitely-wrong');
  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(wrongPassword.body, {
    error: { code: 'invalid_credentials', message: 'Invalid username or password.' },
  });

  const unknownUser = await login('no-such-user', 'whatever');
  assert.equal(unknownUser.status, 401);
  assert.deepEqual(unknownUser.body, wrongPassword.body);

  const missingFields = await fetch(`${base}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(missingFields.status, 401);
  assert.deepEqual(await missingFields.json(), wrongPassword.body);
});

test('login rate limit triggers 429 on the 6th rapid failure, then resets', async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { status } = await login('rl-user', `wrong-${attempt}`);
    assert.equal(status, 401, `attempt ${attempt + 1} should be 401`);
  }

  const limited = await login('rl-user', 'still-wrong');
  assert.equal(limited.status, 429);
  assert.deepEqual(limited.body, {
    error: { code: 'rate_limited', message: 'Too many login attempts. Try again later.' },
  });

  resetLoginRateForTests('rl-user');
  const afterReset = await login('rl-user', 'rl-password-1');
  assert.equal(afterReset.status, 200);
  assert.match(afterReset.body.token, /^[0-9a-f]{64}$/);
});

test('GET /api/admin/me authenticates with bearer and rejects bad tokens', async () => {
  const { body } = await login(ADMIN_USER, ADMIN_PASSWORD);

  const ok = await adminFetch(body.token, 'GET', '/api/admin/me');
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { username: ADMIN_USER });

  const noAuth = await fetch(`${base}/api/admin/me`);
  assert.equal(noAuth.status, 401);
  assert.deepEqual(await noAuth.json(), {
    error: { code: 'unauthorized', message: 'Authentication required.' },
  });

  const garbage = await adminFetch('garbage-token', 'GET', '/api/admin/me');
  assert.equal(garbage.status, 401);

  const emptyBearer = await fetch(`${base}/api/admin/me`, { headers: { Authorization: 'Bearer ' } });
  assert.equal(emptyBearer.status, 401);
});

test('admin hairstyle CRUD round-trip: create, list, update, delete, then 404', async () => {
  const { body: session } = await login(ADMIN_USER, ADMIN_PASSWORD);
  const token = session.token;

  const createRes = await adminFetch(token, 'POST', '/api/admin/hairstyles', {
    name: 'Admin Added Cut',
    description: 'A cut added through the admin API during verification.',
    faceShapes: ['oval', 'heart'],
    hairTypes: ['wavy'],
    length: 'medium',
    maintenance: 'medium',
    tags: ['test', 'admin'],
  });
  assert.equal(createRes.status, 201);
  const created = (await createRes.json()).hairstyle;
  assert.equal(created.name, 'Admin Added Cut');
  assert.deepEqual(created.faceShapes, ['oval', 'heart']);
  assert.deepEqual(created.tags, ['test', 'admin']);
  assert.equal(typeof created.createdAt, 'string');
  assert.equal(typeof created.updatedAt, 'string');

  const listRes = await adminFetch(token, 'GET', '/api/admin/hairstyles');
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json();
  assert.ok(listBody.hairstyles.some((style) => style.id === created.id));

  const publicList = await (await fetch(`${base}/api/hairstyles`)).json();
  assert.ok(publicList.hairstyles.some((style) => style.id === created.id));

  const updateRes = await adminFetch(token, 'PUT', `/api/admin/hairstyles/${created.id}`, {
    name: 'Admin Renamed Cut',
    maintenance: 'high',
  });
  assert.equal(updateRes.status, 200);
  const updated = (await updateRes.json()).hairstyle;
  assert.equal(updated.name, 'Admin Renamed Cut');
  assert.equal(updated.maintenance, 'high');
  assert.equal(updated.description, created.description);
  assert.deepEqual(updated.hairTypes, ['wavy']);

  const deleteRes = await adminFetch(token, 'DELETE', `/api/admin/hairstyles/${created.id}`);
  assert.equal(deleteRes.status, 204);
  assert.equal(deleteRes.headers.get('content-type'), null);

  const publicAfterDelete = await fetch(`${base}/api/hairstyles/${created.id}`);
  assert.equal(publicAfterDelete.status, 404);
  assert.equal((await publicAfterDelete.json()).error.message, 'Hairstyle not found.');

  const updateAfterDelete = await adminFetch(token, 'PUT', `/api/admin/hairstyles/${created.id}`, { name: 'Ghost' });
  assert.equal(updateAfterDelete.status, 404);

  const deleteAfterDelete = await adminFetch(token, 'DELETE', `/api/admin/hairstyles/${created.id}`);
  assert.equal(deleteAfterDelete.status, 404);
});

test('admin hairstyle create rejects invalid records with 400', async () => {
  const { body: session } = await login(ADMIN_USER, ADMIN_PASSWORD);
  const token = session.token;

  const invalidRecords = [
    { description: 'no name', faceShapes: [], hairTypes: [], length: 'short', maintenance: 'low', tags: [] },
    { name: 'Bad shapes', description: 'x', faceShapes: ['banana'], hairTypes: [], length: 'short', maintenance: 'low', tags: [] },
    { name: 'Bad types', description: 'x', faceShapes: [], hairTypes: ['bald'], length: 'short', maintenance: 'low', tags: [] },
    { name: 'Bad length', description: 'x', faceShapes: [], hairTypes: [], length: 'enormous', maintenance: 'low', tags: [] },
    { name: 'Bad maintenance', description: 'x', faceShapes: [], hairTypes: [], length: 'short', maintenance: 'extreme', tags: [] },
    { name: 'Bad tags', description: 'x', faceShapes: [], hairTypes: [], length: 'short', maintenance: 'low', tags: ['ok', 5] },
    { name: 'Not an array', description: 'x', faceShapes: 'oval', hairTypes: [], length: 'short', maintenance: 'low', tags: [] },
  ];
  for (const record of invalidRecords) {
    const res = await adminFetch(token, 'POST', '/api/admin/hairstyles', record);
    assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(record.name || record)}`);
    assert.equal((await res.json()).error.code, 'invalid_request');
  }
});

test('admin beard CRUD round-trip works identically', async () => {
  const { body: session } = await login(ADMIN_USER, ADMIN_PASSWORD);
  const token = session.token;

  const createRes = await adminFetch(token, 'POST', '/api/admin/beards', {
    name: 'Admin Added Beard',
    description: 'A beard added through the admin API during verification.',
    faceShapes: ['square'],
    length: 'medium',
    tags: ['test'],
  });
  assert.equal(createRes.status, 201);
  const created = (await createRes.json()).beard;
  assert.equal(created.name, 'Admin Added Beard');

  const updateRes = await adminFetch(token, 'PUT', `/api/admin/beards/${created.id}`, { length: 'long' });
  assert.equal(updateRes.status, 200);
  const updated = (await updateRes.json()).beard;
  assert.equal(updated.length, 'long');
  assert.equal(updated.name, 'Admin Added Beard');

  const emptyUpdate = await adminFetch(token, 'PUT', `/api/admin/beards/${created.id}`, {});
  assert.equal(emptyUpdate.status, 400);

  const invalidUpdate = await adminFetch(token, 'PUT', `/api/admin/beards/${created.id}`, { faceShapes: ['nope'] });
  assert.equal(invalidUpdate.status, 400);

  const deleteRes = await adminFetch(token, 'DELETE', `/api/admin/beards/${created.id}`);
  assert.equal(deleteRes.status, 204);

  const publicAfterDelete = await fetch(`${base}/api/beards/${created.id}`);
  assert.equal(publicAfterDelete.status, 404);

  const deleteAfterDelete = await adminFetch(token, 'DELETE', `/api/admin/beards/${created.id}`);
  assert.equal(deleteAfterDelete.status, 404);
});

test('all admin routes reject missing bearer tokens with 401', async () => {
  const requests = [
    ['GET', '/api/admin/hairstyles'],
    ['POST', '/api/admin/hairstyles'],
    ['PUT', '/api/admin/hairstyles/1'],
    ['DELETE', '/api/admin/hairstyles/1'],
    ['GET', '/api/admin/beards'],
    ['POST', '/api/admin/beards'],
    ['PUT', '/api/admin/beards/1'],
    ['DELETE', '/api/admin/beards/1'],
    ['GET', '/api/admin/me'],
    ['POST', '/api/admin/logout'],
  ];
  for (const [method, apiPath] of requests) {
    const res = await fetch(`${base}${apiPath}`, {
      method,
      headers: method === 'POST' || method === 'PUT' ? { 'Content-Type': 'application/json' } : {},
    });
    assert.equal(res.status, 401, `expected 401 for ${method} ${apiPath}`);
    const body = await res.json();
    assert.equal(body.error.code, 'unauthorized');
    assert.equal(body.error.message, 'Authentication required.');
  }

  const garbageToken = await adminFetch('deadbeef', 'GET', '/api/admin/hairstyles');
  assert.equal(garbageToken.status, 401);
});

test('logout invalidates the session token', async () => {
  const { body: session } = await login(ADMIN_USER, ADMIN_PASSWORD);
  const token = session.token;

  const meBefore = await adminFetch(token, 'GET', '/api/admin/me');
  assert.equal(meBefore.status, 200);

  const logoutRes = await adminFetch(token, 'POST', '/api/admin/logout');
  assert.equal(logoutRes.status, 204);

  const meAfter = await adminFetch(token, 'GET', '/api/admin/me');
  assert.equal(meAfter.status, 401);

  const logoutAgain = await adminFetch(token, 'POST', '/api/admin/logout');
  assert.equal(logoutAgain.status, 401);
});

test('expired sessions are rejected and removed', async () => {
  const token = crypto.randomBytes(32).toString('hex');
  const expiredAt = new Date(Date.now() - 1000).toISOString();
  handle.db
    .prepare('INSERT INTO admin_sessions (token, username, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .run(token, ADMIN_USER, expiredAt, new Date().toISOString());

  const res = await adminFetch(token, 'GET', '/api/admin/me');
  assert.equal(res.status, 401);

  const row = handle.db.prepare('SELECT token FROM admin_sessions WHERE token = ?').get(token);
  assert.equal(row, undefined);
});

test('no admin or catalog response ever contains the password or its hash', async () => {
  const { body: session } = await login(ADMIN_USER, ADMIN_PASSWORD);
  const stored = handle.db
    .prepare('SELECT password_hash FROM admin_users WHERE username = ?')
    .get(ADMIN_USER);
  const hash = stored.password_hash;

  const bodies = [];
  bodies.push(JSON.stringify(session));
  bodies.push(await (await adminFetch(session.token, 'GET', '/api/admin/me')).text());
  bodies.push(await (await adminFetch(session.token, 'GET', '/api/admin/hairstyles')).text());
  bodies.push(await (await adminFetch(session.token, 'GET', '/api/admin/beards')).text());
  bodies.push(await (await fetch(`${base}/api/hairstyles`)).text());
  bodies.push(await (await fetch(`${base}/api/beards`)).text());

  for (const body of bodies) {
    assert.ok(!body.includes(ADMIN_PASSWORD));
    assert.ok(!body.includes(hash));
    assert.ok(!body.includes('password_salt'));
    assert.ok(!body.includes('password_hash'));
  }
});
