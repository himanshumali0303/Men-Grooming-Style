import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import net from 'node:net';
import path from 'node:path';

import { startServer } from '../src/server.mjs';
import { seedCatalog } from '../src/seed.mjs';

let handle;
let base;
let tmpDir;

before(async () => {
  tmpDir = mkdtempSync(path.join(tmpdir(), 'sml-api-'));
  handle = await startServer({ port: 0, dbPath: path.join(tmpDir, 'api-test.db') });
  seedCatalog(handle.db);
  base = `http://127.0.0.1:${handle.port}`;
});

after(async () => {
  await handle.close();
  rmSync(tmpDir, { recursive: true, force: true });
});

function rawHttpRequest(rawPath) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(handle.port, '127.0.0.1', () => {
      socket.write(`GET ${rawPath} HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n`);
    });
    const chunks = [];
    socket.on('data', (chunk) => chunks.push(chunk));
    socket.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    socket.on('error', reject);
  });
}

test('GET /api/hairstyles returns camelCase catalog rows', async () => {
  const res = await fetch(`${base}/api/hairstyles`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body.hairstyles));
  assert.equal(body.hairstyles.length, 8);
  for (const style of body.hairstyles) {
    assert.equal(typeof style.id, 'number');
    assert.equal(typeof style.name, 'string');
    assert.equal(typeof style.description, 'string');
    assert.ok(Array.isArray(style.faceShapes));
    assert.ok(Array.isArray(style.hairTypes));
    assert.ok(['short', 'medium', 'long'].includes(style.length));
    assert.ok(['low', 'medium', 'high'].includes(style.maintenance));
    assert.ok(Array.isArray(style.tags));
    assert.equal(typeof style.createdAt, 'string');
    assert.equal(typeof style.updatedAt, 'string');
    assert.ok(!('face_shapes' in style));
    assert.ok(!('hair_types' in style));
    assert.ok(!('created_at' in style));
  }
});

test('GET /api/hairstyles supports faceShape, hairType, length, and q filters', async () => {
  const heart = await (await fetch(`${base}/api/hairstyles?faceShape=heart`)).json();
  assert.equal(heart.hairstyles.length, 4);
  for (const style of heart.hairstyles) assert.ok(style.faceShapes.includes('heart'));

  const coily = await (await fetch(`${base}/api/hairstyles?hairType=coily`)).json();
  assert.equal(coily.hairstyles.length, 1);
  assert.equal(coily.hairstyles[0].name, 'Top Knot');

  const long = await (await fetch(`${base}/api/hairstyles?length=long`)).json();
  assert.equal(long.hairstyles.length, 1);
  assert.equal(long.hairstyles[0].name, 'Top Knot');

  const combined = await (await fetch(`${base}/api/hairstyles?faceShape=round&hairType=curly`)).json();
  assert.deepEqual(combined.hairstyles.map((style) => style.name).sort(), ['Messy Waves', 'Textured Crop']);

  const byName = await (await fetch(`${base}/api/hairstyles?q=crew`)).json();
  assert.equal(byName.hairstyles.length, 1);
  assert.equal(byName.hairstyles[0].name, 'Classic Crew Cut');

  const byTag = await (await fetch(`${base}/api/hairstyles?q=retro`)).json();
  assert.equal(byTag.hairstyles.length, 1);
  assert.equal(byTag.hairstyles[0].name, 'Pompadour');

  const byDescription = await (await fetch(`${base}/api/hairstyles?q=forehead`)).json();
  assert.deepEqual(byDescription.hairstyles.map((style) => style.name).sort(), ['Pompadour', 'Textured Crop']);

  const caseInsensitive = await (await fetch(`${base}/api/hairstyles?q=CREW`)).json();
  assert.equal(caseInsensitive.hairstyles.length, 1);
  assert.equal(caseInsensitive.hairstyles[0].name, 'Classic Crew Cut');
});

test('GET /api/hairstyles rejects invalid enum filters with 400', async () => {
  for (const queryString of ['faceShape=banana', 'hairType=bald', 'length=tiny']) {
    const res = await fetch(`${base}/api/hairstyles?${queryString}`);
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error.code, 'invalid_request');
  }
});

test('GET /api/hairstyles/:id returns 200, 400 for non-numeric, 404 for missing', async () => {
  const list = await (await fetch(`${base}/api/hairstyles`)).json();
  const first = list.hairstyles[0];

  const ok = await fetch(`${base}/api/hairstyles/${first.id}`);
  assert.equal(ok.status, 200);
  const okBody = await ok.json();
  assert.equal(okBody.hairstyle.name, first.name);

  const bad = await fetch(`${base}/api/hairstyles/abc`);
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error.code, 'invalid_request');

  const missing = await fetch(`${base}/api/hairstyles/999999`);
  assert.equal(missing.status, 404);
  const missingBody = await missing.json();
  assert.equal(missingBody.error.code, 'not_found');
  assert.equal(missingBody.error.message, 'Hairstyle not found.');
});

test('GET /api/beards list, filters, and by-id behave per contract', async () => {
  const list = await (await fetch(`${base}/api/beards`)).json();
  assert.equal(list.beards.length, 6);
  for (const beard of list.beards) {
    assert.ok(Array.isArray(beard.faceShapes));
    assert.ok(Array.isArray(beard.tags));
    assert.ok(!('face_shapes' in beard));
    assert.ok(!('beard_ids' in beard));
  }

  const round = await (await fetch(`${base}/api/beards?faceShape=round`)).json();
  assert.equal(round.beards.length, 3);

  const long = await (await fetch(`${base}/api/beards?length=long`)).json();
  assert.equal(long.beards.length, 1);
  assert.equal(long.beards[0].name, 'Long Beard');

  const search = await (await fetch(`${base}/api/beards?q=goatee`)).json();
  assert.equal(search.beards.length, 1);
  assert.equal(search.beards[0].name, 'Goatee and Mustache');

  const invalid = await fetch(`${base}/api/beards?faceShape=nope`);
  assert.equal(invalid.status, 400);

  const byId = await fetch(`${base}/api/beards/${list.beards[0].id}`);
  assert.equal(byId.status, 200);
  assert.equal((await byId.json()).beard.id, list.beards[0].id);

  const badId = await fetch(`${base}/api/beards/xyz`);
  assert.equal(badId.status, 400);

  const missingId = await fetch(`${base}/api/beards/999999`);
  assert.equal(missingId.status, 404);
  assert.equal((await missingId.json()).error.message, 'Beard not found.');
});

test('POST /api/recommend returns transparent rule-based matches', async () => {
  const res = await fetch(`${base}/api/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ faceShape: 'round', hairType: 'fine', length: 'short' }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();

  assert.ok(Array.isArray(body.matches));
  assert.ok(Array.isArray(body.rulesApplied));

  const top = body.matches[0];
  assert.equal(top.name, 'Classic Crew Cut');
  assert.equal(top.score, 7);
  assert.ok(top.matchedRules.includes('faceShape match: Classic Crew Cut'));
  assert.ok(top.matchedRules.includes('hairType match: Classic Crew Cut'));
  assert.ok(top.matchedRules.includes('length match: Classic Crew Cut'));
  assert.ok(top.matchedRules.includes('low maintenance suits fine'));

  for (let i = 1; i < body.matches.length; i += 1) {
    assert.ok(body.matches[i].score <= body.matches[i - 1].score);
  }
  for (const rule of body.rulesApplied) {
    assert.equal(typeof rule, 'string');
  }
  assert.deepEqual(body.rulesApplied, [...body.rulesApplied].sort());
  assert.ok(body.rulesApplied.includes('low maintenance suits fine'));
  assert.ok(body.rulesApplied.every((rule) => /^(faceShape|hairType|length) match: |^low maintenance suits /.test(rule)));
});

test('POST /api/recommend rejects invalid bodies with 400', async () => {
  const cases = [
    {},
    { faceShape: 'round' },
    { hairType: 'fine' },
    { faceShape: 'alien', hairType: 'fine' },
    { faceShape: 'round', hairType: 'bald' },
    { faceShape: 'round', hairType: 'fine', length: 'enormous' },
  ];
  for (const payload of cases) {
    const res = await fetch(`${base}/api/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(payload)}`);
    assert.equal((await res.json()).error.code, 'invalid_request');
  }

  const notJson = await fetch(`${base}/api/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: 'not-json',
  });
  assert.equal(notJson.status, 400);
});

test('cards: POST 201, GET scoped by ownerKey with isolation', async () => {
  const list = await (await fetch(`${base}/api/hairstyles`)).json();
  const beards = await (await fetch(`${base}/api/beards`)).json();

  const createdRes = await fetch(`${base}/api/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ownerKey: 'owner-a',
      title: 'Weekend look',
      notes: 'Keep it short.',
      hairstyleId: list.hairstyles[0].id,
      beardIds: [beards.beards[0].id],
    }),
  });
  assert.equal(createdRes.status, 201);
  const created = (await createdRes.json()).card;
  assert.equal(created.ownerKey, 'owner-a');
  assert.equal(created.title, 'Weekend look');
  assert.equal(created.notes, 'Keep it short.');
  assert.equal(created.hairstyleId, list.hairstyles[0].id);
  assert.deepEqual(created.beardIds, [beards.beards[0].id]);
  assert.equal(typeof created.createdAt, 'string');
  assert.equal(typeof created.updatedAt, 'string');
  assert.ok(!('owner_key' in created));
  assert.ok(!('beard_ids' in created));

  const second = await fetch(`${base}/api/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'owner-b', title: 'Boardroom look' }),
  });
  assert.equal(second.status, 201);
  const secondCard = (await second.json()).card;
  assert.equal(secondCard.hairstyleId, null);
  assert.deepEqual(secondCard.beardIds, []);
  assert.equal(secondCard.notes, '');

  const ownerACards = await (await fetch(`${base}/api/cards?ownerKey=owner-a`)).json();
  assert.equal(ownerACards.cards.length, 1);
  assert.equal(ownerACards.cards[0].id, created.id);

  const ownerBCards = await (await fetch(`${base}/api/cards?ownerKey=owner-b`)).json();
  assert.equal(ownerBCards.cards.length, 1);
  assert.equal(ownerBCards.cards[0].id, secondCard.id);

  const missingKey = await fetch(`${base}/api/cards`);
  assert.equal(missingKey.status, 400);

  const invalidRefs = [
    { ownerKey: 'owner-a', title: 'Bad style', hairstyleId: 999999 },
    { ownerKey: 'owner-a', title: 'Bad beard', beardIds: [999999] },
    { ownerKey: 'owner-a', title: 'Bad type', hairstyleId: 'three' },
    { ownerKey: 'owner-a', title: 'Bad list', beardIds: 'all' },
    { ownerKey: '', title: 'No owner' },
    { ownerKey: 'owner-a', title: '' },
  ];
  for (const payload of invalidRefs) {
    const res = await fetch(`${base}/api/cards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(payload)}`);
  }

  const emptyBody = await fetch(`${base}/api/cards`, { method: 'POST' });
  assert.equal(emptyBody.status, 400);
});

test('cards: PUT updates owned cards, 404 for wrong owner, null unsets hairstyleId', async () => {
  const list = await (await fetch(`${base}/api/hairstyles`)).json();
  const targetStyle = list.hairstyles[2];

  const createdRes = await fetch(`${base}/api/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'owner-put', title: 'Original title', notes: 'original' }),
  });
  const created = (await createdRes.json()).card;

  const updatedRes = await fetch(`${base}/api/cards/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'owner-put', title: 'Updated title' }),
  });
  assert.equal(updatedRes.status, 200);
  const updated = (await updatedRes.json()).card;
  assert.equal(updated.title, 'Updated title');
  assert.equal(updated.notes, 'original');

  const setStyle = await fetch(`${base}/api/cards/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'owner-put', hairstyleId: targetStyle.id }),
  });
  assert.equal(setStyle.status, 200);
  assert.equal((await setStyle.json()).card.hairstyleId, targetStyle.id);

  const clearStyle = await fetch(`${base}/api/cards/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'owner-put', hairstyleId: null }),
  });
  assert.equal(clearStyle.status, 200);
  assert.equal((await clearStyle.json()).card.hairstyleId, null);

  const wrongOwner = await fetch(`${base}/api/cards/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'someone-else', title: 'Hijack' }),
  });
  assert.equal(wrongOwner.status, 404);

  const onlyOwnerKey = await fetch(`${base}/api/cards/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'owner-put' }),
  });
  assert.equal(onlyOwnerKey.status, 400);

  const badRef = await fetch(`${base}/api/cards/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'owner-put', hairstyleId: 999999 }),
  });
  assert.equal(badRef.status, 400);

  const missingCard = await fetch(`${base}/api/cards/999999`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'owner-put', title: 'Ghost' }),
  });
  assert.equal(missingCard.status, 404);
});

test('cards: DELETE returns 204 then 404, and enforces owner scoping', async () => {
  const createdRes = await fetch(`${base}/api/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'owner-del', title: 'Doomed card' }),
  });
  const created = (await createdRes.json()).card;

  const wrongOwner = await fetch(`${base}/api/cards/${created.id}?ownerKey=not-the-owner`, { method: 'DELETE' });
  assert.equal(wrongOwner.status, 404);

  const missingKey = await fetch(`${base}/api/cards/${created.id}`, { method: 'DELETE' });
  assert.equal(missingKey.status, 404);

  const deleted = await fetch(`${base}/api/cards/${created.id}?ownerKey=owner-del`, { method: 'DELETE' });
  assert.equal(deleted.status, 204);
  assert.equal(deleted.headers.get('content-type'), null);

  const again = await fetch(`${base}/api/cards/${created.id}?ownerKey=owner-del`, { method: 'DELETE' });
  assert.equal(again.status, 404);

  const listed = await (await fetch(`${base}/api/cards?ownerKey=owner-del`)).json();
  assert.equal(listed.cards.length, 0);
});

test('unknown /api paths return JSON 404 and known paths reject wrong methods with 405 + Allow', async () => {
  const unknown = await fetch(`${base}/api/nope`);
  assert.equal(unknown.status, 404);
  assert.deepEqual(await unknown.json(), { error: { code: 'not_found', message: 'Not found.' } });

  const nested = await fetch(`${base}/api/hairstyles/1/extra`);
  assert.equal(nested.status, 404);

  const wrongMethod = await fetch(`${base}/api/hairstyles`, { method: 'POST' });
  assert.equal(wrongMethod.status, 405);
  assert.equal(wrongMethod.headers.get('allow'), 'GET');

  const recommendMethod = await fetch(`${base}/api/recommend`, { method: 'PUT' });
  assert.equal(recommendMethod.status, 405);
  assert.equal(recommendMethod.headers.get('allow'), 'POST');

  const cardsMethod = await fetch(`${base}/api/cards`, { method: 'DELETE' });
  assert.equal(cardsMethod.status, 405);
  assert.equal(cardsMethod.headers.get('allow'), 'GET, POST');
});

test('oversized request bodies are rejected with 413 payload_too_large', async () => {
  const res = await fetch(`${base}/api/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerKey: 'big-owner', title: 'Big', notes: 'a'.repeat(300 * 1024) }),
  });
  assert.equal(res.status, 413);
  const body = await res.json();
  assert.equal(body.error.code, 'payload_too_large');
  assert.equal(body.error.message, 'Request body too large.');
});

test('static files are served with correct content types and security headers', async () => {
  const index = await fetch(`${base}/`);
  assert.equal(index.status, 200);
  assert.equal(index.headers.get('content-type'), 'text/html; charset=utf-8');
  const html = await index.text();
  assert.ok(html.includes('StyleMyLook'));
  assert.ok(html.includes('<title>'));

  const css = await fetch(`${base}/styles.css`);
  assert.equal(css.status, 200);
  assert.equal(css.headers.get('content-type'), 'text/css; charset=utf-8');

  const js = await fetch(`${base}/app.js`);
  assert.equal(js.status, 200);
  assert.equal(js.headers.get('content-type'), 'text/javascript; charset=utf-8');

  const indexHeaders = await fetch(`${base}/`);
  assert.equal(indexHeaders.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(indexHeaders.headers.get('x-frame-options'), 'DENY');
  assert.equal(indexHeaders.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(indexHeaders.headers.get('access-control-allow-origin'), null);
  assert.equal(indexHeaders.headers.get('set-cookie'), null);

  const apiHeaders = await fetch(`${base}/api/hairstyles`);
  assert.equal(apiHeaders.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(apiHeaders.headers.get('x-frame-options'), 'DENY');
  assert.equal(apiHeaders.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(apiHeaders.headers.get('access-control-allow-origin'), null);
  assert.equal(apiHeaders.headers.get('set-cookie'), null);
});

test('path traversal attempts never leak file contents', async () => {
  const viaFetch = await fetch(`${base}/package.json`);
  assert.equal(viaFetch.status, 404);
  const fetchBody = await viaFetch.text();
  assert.ok(!fetchBody.includes('"name": "stylemylook"'));
  assert.equal(fetchBody, 'Not found.');

  for (const rawPath of ['/../package.json', '/%2e%2e/package.json', '/..%2fpackage.json', '/styles.css/../package.json']) {
    const response = await rawHttpRequest(rawPath);
    const statusLine = response.split('\r\n')[0];
    assert.ok(
      statusLine.includes(' 400 ') || statusLine.includes(' 404 '),
      `unexpected status for ${rawPath}: ${statusLine}`,
    );
    assert.ok(!response.includes('"name": "stylemylook"'));
    assert.ok(!response.includes('DatabaseSync'));
    assert.ok(!response.includes('"type": "module"'));
  }
});

test('unknown non-API paths return a plain text 404 page', async () => {
  const res = await fetch(`${base}/definitely-not-here`);
  assert.equal(res.status, 404);
  assert.equal(res.headers.get('content-type'), 'text/plain; charset=utf-8');
  assert.equal(await res.text(), 'Not found.');
});

test('catalog images are served with an image content type', async () => {
  const image = await fetch(`${base}/images/Oval-Straight-%20Short.jpg`);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get('content-type'), 'image/jpeg');
  assert.equal(image.headers.get('x-content-type-options'), 'nosniff');
  const bytes = Buffer.from(await image.arrayBuffer());
  assert.ok(bytes.length > 0);
  assert.equal(bytes[0], 0xff);
  assert.equal(bytes[1], 0xd8);
});

test('unknown catalog images return 404 and image paths reject traversal', async () => {
  const missing = await fetch(`${base}/images/does-not-exist.jpg`);
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('content-type'), 'text/plain; charset=utf-8');

  for (const rawPath of [
    '/images/../package.json',
    '/images/..%2fpackage.json',
    '/images/%2e%2e%2fpackage.json',
  ]) {
    const response = await rawHttpRequest(rawPath);
    const statusLine = response.split('\r\n')[0];
    assert.ok(
      statusLine.includes(' 400 ') || statusLine.includes(' 404 '),
      `unexpected status for ${rawPath}: ${statusLine}`,
    );
    assert.ok(!response.includes('"name": "stylemylook"'));
  }
});
