import http from "node:http";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  openDb,
  mapHairstyle,
  mapBeard,
  mapCard,
  nowIso,
  isValidFaceShape,
  isValidHairType,
  isValidLength,
  isValidMaintenance,
} from "./db.mjs";
import { recommend } from "./rules.mjs";
import {
  verifyPassword,
  createSession,
  verifySession,
  destroySession,
  checkLoginRate,
  recordLoginFailure,
  resetLoginRate,
} from "./admin-auth.mjs";

const BODY_LIMIT_BYTES = 256 * 1024;
const PUBLIC_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
);
const RESPONDED = Symbol("responded");

const STATIC_FILES = new Map([
  ["/", { file: "index.html", type: "text/html; charset=utf-8" }],
  ["/styles.css", { file: "styles.css", type: "text/css; charset=utf-8" }],
  ["/app.js", { file: "app.js", type: "text/javascript; charset=utf-8" }],
]);

const IMAGES_PREFIX = "/images/";
const IMAGES_DIRS = [
  path.resolve(PUBLIC_DIR, "images"),
  path.resolve(PUBLIC_DIR, "assest", "images"),
];

const ASSETS_PREFIX = "/assets/";
const ASSETS_DIR = path.resolve(PUBLIC_DIR, "assest");

const IMAGE_CONTENT_TYPES = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
  [".avif", "image/avif"],
  [".gif", "image/gif"],
  [".svg", "image/svg+xml"],
]);

function baseHeaders(extra) {
  return {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    ...(extra || {}),
  };
}

function sendJson(res, status, payload, extra) {
  if (res.headersSent) return;
  const body = JSON.stringify(payload);
  res.writeHead(
    status,
    baseHeaders({
      "Content-Type": "application/json; charset=utf-8",
      "Content-Length": String(Buffer.byteLength(body)),
      ...(extra || {}),
    }),
  );
  res.end(body);
}

function sendError(res, status, code, message, extra) {
  sendJson(res, status, { error: { code, message } }, extra);
}

function sendNoContent(res) {
  if (res.headersSent) return;
  res.writeHead(204, baseHeaders());
  res.end();
}

function methodGuard(res, method, allowed) {
  if (allowed.includes(method)) return true;
  sendError(res, 405, "method_not_allowed", "Method not allowed.", {
    Allow: allowed.join(", "),
  });
  return false;
}

function readRawBody(req, res) {
  return new Promise((resolve) => {
    const chunks = [];
    let total = 0;
    let overLimit = false;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (overLimit) return;
      if (total > BODY_LIMIT_BYTES) {
        overLimit = true;
        chunks.length = 0;
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (overLimit) {
        sendError(res, 413, "payload_too_large", "Request body too large.", {
          Connection: "close",
        });
        res.on("finish", () => res.destroy());
        resolve(RESPONDED);
        return;
      }
      resolve(Buffer.concat(chunks));
    });
    req.on("error", () => {
      if (overLimit) {
        resolve(RESPONDED);
        return;
      }
      resolve(Buffer.concat(chunks));
    });
  });
}

async function readJsonBody(req, res) {
  const raw = await readRawBody(req, res);
  if (raw === RESPONDED) return RESPONDED;
  if (raw.length === 0) return {};
  let parsed;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch {
    sendError(res, 400, "invalid_request", "Invalid JSON body.");
    return RESPONDED;
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    sendError(res, 400, "invalid_request", "Invalid JSON body.");
    return RESPONDED;
  }
  return parsed;
}

function parseIdSegment(segment) {
  if (!/^\d+$/.test(segment)) return null;
  return Number.parseInt(segment, 10);
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function listHairstyles(res, db, query) {
  const faceShape = query.get("faceShape");
  const hairType = query.get("hairType");
  const length = query.get("length");
  const search = query.get("q");

  if (faceShape && !isValidFaceShape(faceShape)) {
    return sendError(res, 400, "invalid_request", "Invalid faceShape filter.");
  }
  if (hairType && !isValidHairType(hairType)) {
    return sendError(res, 400, "invalid_request", "Invalid hairType filter.");
  }
  if (length && !isValidLength(length)) {
    return sendError(res, 400, "invalid_request", "Invalid length filter.");
  }

  const rows = db.prepare("SELECT * FROM hairstyles ORDER BY id ASC").all();
  let styles = rows.map(mapHairstyle);
  if (faceShape)
    styles = styles.filter((style) => style.faceShapes.includes(faceShape));
  if (hairType)
    styles = styles.filter((style) => style.hairTypes.includes(hairType));
  if (length) styles = styles.filter((style) => style.length === length);
  if (search) {
    const needle = search.toLowerCase();
    styles = styles.filter((style) => {
      const haystack = (
        style.name +
        " " +
        style.description +
        " " +
        style.tags.join(" ")
      ).toLowerCase();
      return haystack.includes(needle);
    });
  }
  sendJson(res, 200, { hairstyles: styles });
}

function getHairstyleById(res, db, idSegment) {
  const id = parseIdSegment(idSegment);
  if (id === null) {
    return sendError(res, 400, "invalid_request", "Invalid hairstyle id.");
  }
  const row = db.prepare("SELECT * FROM hairstyles WHERE id = ?").get(id);
  if (!row) {
    return sendError(res, 404, "not_found", "Hairstyle not found.");
  }
  sendJson(res, 200, { hairstyle: mapHairstyle(row) });
}

function listBeards(res, db, query) {
  const faceShape = query.get("faceShape");
  const length = query.get("length");
  const search = query.get("q");

  if (faceShape && !isValidFaceShape(faceShape)) {
    return sendError(res, 400, "invalid_request", "Invalid faceShape filter.");
  }
  if (length && !isValidLength(length)) {
    return sendError(res, 400, "invalid_request", "Invalid length filter.");
  }

  const rows = db.prepare("SELECT * FROM beards ORDER BY id ASC").all();
  let beards = rows.map(mapBeard);
  if (faceShape)
    beards = beards.filter((beard) => beard.faceShapes.includes(faceShape));
  if (length) beards = beards.filter((beard) => beard.length === length);
  if (search) {
    const needle = search.toLowerCase();
    beards = beards.filter((beard) => {
      const haystack = (
        beard.name +
        " " +
        beard.description +
        " " +
        beard.tags.join(" ")
      ).toLowerCase();
      return haystack.includes(needle);
    });
  }
  sendJson(res, 200, { beards });
}

function getBeardById(res, db, idSegment) {
  const id = parseIdSegment(idSegment);
  if (id === null) {
    return sendError(res, 400, "invalid_request", "Invalid beard id.");
  }
  const row = db.prepare("SELECT * FROM beards WHERE id = ?").get(id);
  if (!row) {
    return sendError(res, 404, "not_found", "Beard not found.");
  }
  sendJson(res, 200, { beard: mapBeard(row) });
}

function handleRecommend(res, db, body) {
  const faceShape = body.faceShape;
  const hairType = body.hairType;
  const length = body.length === null ? undefined : body.length;

  if (!isValidFaceShape(faceShape)) {
    return sendError(
      res,
      400,
      "invalid_request",
      "A valid faceShape is required.",
    );
  }
  if (!isValidHairType(hairType)) {
    return sendError(
      res,
      400,
      "invalid_request",
      "A valid hairType is required.",
    );
  }
  if (length !== undefined && !isValidLength(length)) {
    return sendError(
      res,
      400,
      "invalid_request",
      "length must be a valid length.",
    );
  }

  const rows = db.prepare("SELECT * FROM hairstyles ORDER BY id ASC").all();
  const result = recommend({
    hairstyles: rows.map(mapHairstyle),
    faceShape,
    hairType,
    length,
  });
  sendJson(res, 200, result);
}

function validateOwnerKey(value) {
  if (typeof value !== "string" || value.trim() === "" || value.length > 128)
    return null;
  return value;
}

function validateTitle(value) {
  if (typeof value !== "string" || value.trim() === "" || value.length > 200)
    return null;
  return value;
}

function resolveHairstyleId(db, value) {
  if (!Number.isInteger(value)) {
    return { ok: false, message: "hairstyleId must be an integer or null." };
  }
  const row = db.prepare("SELECT id FROM hairstyles WHERE id = ?").get(value);
  if (!row) {
    return {
      ok: false,
      message: "hairstyleId must reference an existing hairstyle.",
    };
  }
  return { ok: true, value };
}

function resolveBeardIds(db, value) {
  if (!Array.isArray(value)) {
    return { ok: false, message: "beardIds must be an array of integers." };
  }
  for (const id of value) {
    if (!Number.isInteger(id)) {
      return { ok: false, message: "beardIds must be an array of integers." };
    }
    const row = db.prepare("SELECT id FROM beards WHERE id = ?").get(id);
    if (!row) {
      return { ok: false, message: "beardIds must reference existing beards." };
    }
  }
  return { ok: true, value };
}

function createCard(res, db, body) {
  const ownerKey = validateOwnerKey(body.ownerKey);
  if (ownerKey === null) {
    return sendError(
      res,
      400,
      "invalid_request",
      "ownerKey must be a non-empty string of at most 128 characters.",
    );
  }
  const title = validateTitle(body.title);
  if (title === null) {
    return sendError(
      res,
      400,
      "invalid_request",
      "title must be a non-empty string of at most 200 characters.",
    );
  }
  const notes = body.notes === undefined ? "" : body.notes;
  if (typeof notes !== "string") {
    return sendError(res, 400, "invalid_request", "notes must be a string.");
  }

  let hairstyleId = null;
  if (
    hasOwn(body, "hairstyleId") &&
    body.hairstyleId !== null &&
    body.hairstyleId !== undefined
  ) {
    const resolved = resolveHairstyleId(db, body.hairstyleId);
    if (!resolved.ok) {
      return sendError(res, 400, "invalid_request", resolved.message);
    }
    hairstyleId = resolved.value;
  }

  let beardIds = [];
  if (
    hasOwn(body, "beardIds") &&
    body.beardIds !== null &&
    body.beardIds !== undefined
  ) {
    const resolved = resolveBeardIds(db, body.beardIds);
    if (!resolved.ok) {
      return sendError(res, 400, "invalid_request", resolved.message);
    }
    beardIds = resolved.value;
  }

  const timestamp = nowIso();
  const result = db
    .prepare(
      "INSERT INTO cards (owner_key, title, notes, hairstyle_id, beard_ids, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      ownerKey,
      title,
      notes,
      hairstyleId,
      JSON.stringify(beardIds),
      timestamp,
      timestamp,
    );
  const row = db
    .prepare("SELECT * FROM cards WHERE id = ?")
    .get(Number(result.lastInsertRowid));
  sendJson(res, 201, { card: mapCard(row) });
}

function listCards(res, db, query) {
  const ownerKey = validateOwnerKey(query.get("ownerKey"));
  if (ownerKey === null) {
    return sendError(
      res,
      400,
      "invalid_request",
      "ownerKey query parameter is required.",
    );
  }
  const rows = db
    .prepare("SELECT * FROM cards WHERE owner_key = ? ORDER BY id ASC")
    .all(ownerKey);
  sendJson(res, 200, { cards: rows.map(mapCard) });
}

function updateCard(res, db, idSegment, body) {
  const id = parseIdSegment(idSegment);
  if (id === null) {
    return sendError(res, 400, "invalid_request", "Invalid card id.");
  }
  const ownerKey = validateOwnerKey(body.ownerKey);
  if (ownerKey === null) {
    return sendError(
      res,
      400,
      "invalid_request",
      "ownerKey must be a non-empty string of at most 128 characters.",
    );
  }

  const updatableFields = ["title", "notes", "hairstyleId", "beardIds"];
  if (!updatableFields.some((field) => hasOwn(body, field))) {
    return sendError(
      res,
      400,
      "invalid_request",
      "At least one field must be provided.",
    );
  }

  const existing = db.prepare("SELECT * FROM cards WHERE id = ?").get(id);
  if (!existing || existing.owner_key !== ownerKey) {
    return sendError(res, 404, "not_found", "Card not found.");
  }

  const sets = [];
  const values = [];

  if (hasOwn(body, "title")) {
    const title = validateTitle(body.title);
    if (title === null) {
      return sendError(
        res,
        400,
        "invalid_request",
        "title must be a non-empty string of at most 200 characters.",
      );
    }
    sets.push("title = ?");
    values.push(title);
  }

  if (hasOwn(body, "notes")) {
    if (typeof body.notes !== "string") {
      return sendError(res, 400, "invalid_request", "notes must be a string.");
    }
    sets.push("notes = ?");
    values.push(body.notes);
  }

  if (hasOwn(body, "hairstyleId")) {
    if (body.hairstyleId === null || body.hairstyleId === undefined) {
      sets.push("hairstyle_id = ?");
      values.push(null);
    } else {
      const resolved = resolveHairstyleId(db, body.hairstyleId);
      if (!resolved.ok) {
        return sendError(res, 400, "invalid_request", resolved.message);
      }
      sets.push("hairstyle_id = ?");
      values.push(resolved.value);
    }
  }

  if (hasOwn(body, "beardIds")) {
    if (body.beardIds === null || body.beardIds === undefined) {
      sets.push("beard_ids = ?");
      values.push("[]");
    } else {
      const resolved = resolveBeardIds(db, body.beardIds);
      if (!resolved.ok) {
        return sendError(res, 400, "invalid_request", resolved.message);
      }
      sets.push("beard_ids = ?");
      values.push(JSON.stringify(resolved.value));
    }
  }

  sets.push("updated_at = ?");
  values.push(nowIso());

  db.prepare(`UPDATE cards SET ${sets.join(", ")} WHERE id = ?`).run(
    ...values,
    id,
  );
  const row = db.prepare("SELECT * FROM cards WHERE id = ?").get(id);
  sendJson(res, 200, { card: mapCard(row) });
}

function deleteCard(res, db, idSegment, query) {
  const id = parseIdSegment(idSegment);
  if (id === null) {
    return sendError(res, 400, "invalid_request", "Invalid card id.");
  }
  const ownerKey = validateOwnerKey(query.get("ownerKey"));
  const existing = db.prepare("SELECT * FROM cards WHERE id = ?").get(id);
  if (ownerKey === null || !existing || existing.owner_key !== ownerKey) {
    return sendError(res, 404, "not_found", "Card not found.");
  }
  db.prepare("DELETE FROM cards WHERE id = ?").run(id);
  sendNoContent(res);
}

function getBearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header !== "string") return null;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header);
  return match ? match[1] : null;
}

function handleLogin(res, db, body) {
  const username = typeof body.username === "string" ? body.username : null;
  const password = typeof body.password === "string" ? body.password : null;

  if (
    username === null ||
    password === null ||
    username === "" ||
    password === ""
  ) {
    if (username !== null) recordLoginFailure(username);
    return sendError(
      res,
      401,
      "invalid_credentials",
      "Invalid username or password.",
    );
  }

  if (!checkLoginRate(username)) {
    return sendError(
      res,
      429,
      "rate_limited",
      "Too many login attempts. Try again later.",
    );
  }

  const row = db
    .prepare(
      "SELECT username, password_salt, password_hash FROM admin_users WHERE username = ?",
    )
    .get(username);
  if (!row || !verifyPassword(password, row.password_salt, row.password_hash)) {
    recordLoginFailure(username);
    return sendError(
      res,
      401,
      "invalid_credentials",
      "Invalid username or password.",
    );
  }

  resetLoginRate(username);
  const session = createSession(db, row.username);
  sendJson(res, 200, {
    token: session.token,
    expiresAt: session.expiresAt,
    username: session.username,
  });
}

const HAIRSTYLE_FIELDS = [
  "name",
  "description",
  "faceShapes",
  "hairTypes",
  "length",
  "maintenance",
  "tags",
];

function validateHairstyleBody(body, partial) {
  const present = HAIRSTYLE_FIELDS.filter((field) =>
    partial ? hasOwn(body, field) : true,
  );
  if (partial && present.length === 0) {
    return { ok: false, message: "At least one field must be provided." };
  }

  const out = {};

  if (present.includes("name")) {
    if (typeof body.name !== "string" || body.name.trim() === "") {
      return { ok: false, message: "name must be a non-empty string." };
    }
    out.name = body.name;
  }
  if (present.includes("description")) {
    if (
      typeof body.description !== "string" ||
      body.description.trim() === ""
    ) {
      return { ok: false, message: "description must be a non-empty string." };
    }
    out.description = body.description;
  }
  if (present.includes("faceShapes")) {
    if (
      !Array.isArray(body.faceShapes) ||
      !body.faceShapes.every(isValidFaceShape)
    ) {
      return {
        ok: false,
        message: "faceShapes must be an array of valid face shapes.",
      };
    }
    out.face_shapes = JSON.stringify(body.faceShapes);
  }
  if (present.includes("hairTypes")) {
    if (
      !Array.isArray(body.hairTypes) ||
      !body.hairTypes.every(isValidHairType)
    ) {
      return {
        ok: false,
        message: "hairTypes must be an array of valid hair types.",
      };
    }
    out.hair_types = JSON.stringify(body.hairTypes);
  }
  if (present.includes("length")) {
    if (!isValidLength(body.length)) {
      return { ok: false, message: "length must be a valid length." };
    }
    out.length = body.length;
  }
  if (present.includes("maintenance")) {
    if (!isValidMaintenance(body.maintenance)) {
      return {
        ok: false,
        message: "maintenance must be a valid maintenance level.",
      };
    }
    out.maintenance = body.maintenance;
  }
  if (present.includes("tags")) {
    if (
      !Array.isArray(body.tags) ||
      !body.tags.every((tag) => typeof tag === "string")
    ) {
      return { ok: false, message: "tags must be an array of strings." };
    }
    out.tags = JSON.stringify(body.tags);
  }

  return { ok: true, value: out };
}

const BEARD_FIELDS = ["name", "description", "faceShapes", "length", "tags"];

function validateBeardBody(body, partial) {
  const present = BEARD_FIELDS.filter((field) =>
    partial ? hasOwn(body, field) : true,
  );
  if (partial && present.length === 0) {
    return { ok: false, message: "At least one field must be provided." };
  }

  const out = {};

  if (present.includes("name")) {
    if (typeof body.name !== "string" || body.name.trim() === "") {
      return { ok: false, message: "name must be a non-empty string." };
    }
    out.name = body.name;
  }
  if (present.includes("description")) {
    if (
      typeof body.description !== "string" ||
      body.description.trim() === ""
    ) {
      return { ok: false, message: "description must be a non-empty string." };
    }
    out.description = body.description;
  }
  if (present.includes("faceShapes")) {
    if (
      !Array.isArray(body.faceShapes) ||
      !body.faceShapes.every(isValidFaceShape)
    ) {
      return {
        ok: false,
        message: "faceShapes must be an array of valid face shapes.",
      };
    }
    out.face_shapes = JSON.stringify(body.faceShapes);
  }
  if (present.includes("length")) {
    if (!isValidLength(body.length)) {
      return { ok: false, message: "length must be a valid length." };
    }
    out.length = body.length;
  }
  if (present.includes("tags")) {
    if (
      !Array.isArray(body.tags) ||
      !body.tags.every((tag) => typeof tag === "string")
    ) {
      return { ok: false, message: "tags must be an array of strings." };
    }
    out.tags = JSON.stringify(body.tags);
  }

  return { ok: true, value: out };
}

function listAdminCatalog(res, db, mapper, key, table) {
  const rows = db.prepare(`SELECT * FROM ${table} ORDER BY id ASC`).all();
  sendJson(res, 200, { [key]: rows.map(mapper) });
}

function createAdminRecord(res, db, body, table, key, mapper, validate) {
  const validated = validate(body, false);
  if (!validated.ok) {
    return sendError(res, 400, "invalid_request", validated.message);
  }
  const timestamp = nowIso();
  const columns = Object.keys(validated.value);
  const placeholders = columns.map(() => "?").join(", ");
  const result = db
    .prepare(
      `INSERT INTO ${table} (${columns.join(", ")}, created_at, updated_at) VALUES (${placeholders}, ?, ?)`,
    )
    .run(
      ...columns.map((column) => validated.value[column]),
      timestamp,
      timestamp,
    );
  const row = db
    .prepare(`SELECT * FROM ${table} WHERE id = ?`)
    .get(Number(result.lastInsertRowid));
  sendJson(res, 201, { [key]: mapper(row) });
}

function updateAdminRecord(
  res,
  db,
  idSegment,
  body,
  table,
  key,
  mapper,
  validate,
) {
  const id = parseIdSegment(idSegment);
  if (id === null) {
    return sendError(res, 400, "invalid_request", `Invalid ${key} id.`);
  }
  const existing = db.prepare(`SELECT id FROM ${table} WHERE id = ?`).get(id);
  if (!existing) {
    return sendError(
      res,
      404,
      "not_found",
      `${key.startsWith("hairstyle") ? "Hairstyle" : "Beard"} not found.`,
    );
  }
  const validated = validate(body, true);
  if (!validated.ok) {
    return sendError(res, 400, "invalid_request", validated.message);
  }
  const columns = Object.keys(validated.value);
  if (columns.length === 0) {
    return sendError(
      res,
      400,
      "invalid_request",
      "At least one field must be provided.",
    );
  }
  const sets = columns.map((column) => `${column} = ?`);
  const values = columns.map((column) => validated.value[column]);
  sets.push("updated_at = ?");
  values.push(nowIso());
  db.prepare(`UPDATE ${table} SET ${sets.join(", ")} WHERE id = ?`).run(
    ...values,
    id,
  );
  const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id);
  sendJson(res, 200, { [key]: mapper(row) });
}

function deleteAdminRecord(res, db, idSegment, table, key) {
  const id = parseIdSegment(idSegment);
  if (id === null) {
    return sendError(res, 400, "invalid_request", `Invalid ${key} id.`);
  }
  const existing = db.prepare(`SELECT id FROM ${table} WHERE id = ?`).get(id);
  if (!existing) {
    return sendError(
      res,
      404,
      "not_found",
      `${key.startsWith("hairstyle") ? "Hairstyle" : "Beard"} not found.`,
    );
  }
  db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
  sendNoContent(res);
}

async function handleAdmin(req, res, db, method, segs) {
  const rest = segs.slice(2);

  if (rest.length === 1 && rest[0] === "login") {
    if (!methodGuard(res, method, ["POST"])) return;
    const body = await readJsonBody(req, res);
    if (body === RESPONDED) return;
    handleLogin(res, db, body);
    return;
  }

  const knownAuthed =
    (rest.length === 1 && (rest[0] === "logout" || rest[0] === "me")) ||
    (rest.length >= 1 &&
      rest.length <= 2 &&
      (rest[0] === "hairstyles" || rest[0] === "beards"));
  if (!knownAuthed) {
    sendError(res, 404, "not_found", "Not found.");
    return;
  }

  const token = getBearerToken(req);
  const username = token ? verifySession(db, token) : null;
  if (!username) {
    sendError(res, 401, "unauthorized", "Authentication required.");
    return;
  }

  if (rest.length === 1 && rest[0] === "logout") {
    if (!methodGuard(res, method, ["POST"])) return;
    destroySession(db, token);
    sendNoContent(res);
    return;
  }

  if (rest.length === 1 && rest[0] === "me") {
    if (!methodGuard(res, method, ["GET"])) return;
    sendJson(res, 200, { username });
    return;
  }

  const resource = rest[0];
  const isHairstyles = resource === "hairstyles";
  const table = isHairstyles ? "hairstyles" : "beards";
  const listKey = resource;
  const itemKey = isHairstyles ? "hairstyle" : "beard";
  const mapper = isHairstyles ? mapHairstyle : mapBeard;
  const validate = isHairstyles ? validateHairstyleBody : validateBeardBody;

  if (rest.length === 1) {
    if (methodGuard(res, method, ["GET", "POST"])) {
      if (method === "GET") {
        listAdminCatalog(res, db, mapper, listKey, table);
      } else {
        const body = await readJsonBody(req, res);
        if (body === RESPONDED) return;
        createAdminRecord(res, db, body, table, itemKey, mapper, validate);
      }
    }
    return;
  }

  if (methodGuard(res, method, ["PUT", "DELETE"])) {
    if (method === "PUT") {
      const body = await readJsonBody(req, res);
      if (body === RESPONDED) return;
      updateAdminRecord(
        res,
        db,
        rest[1],
        body,
        table,
        itemKey,
        mapper,
        validate,
      );
    } else {
      deleteAdminRecord(res, db, rest[1], table, listKey);
    }
  }
}

async function handleApi(req, res, db, method, segs, query) {
  if (segs.length === 1) {
    sendError(res, 404, "not_found", "Not found.");
    return;
  }

  const section = segs[1];

  if (section === "hairstyles") {
    if (segs.length === 2) {
      if (methodGuard(res, method, ["GET"])) listHairstyles(res, db, query);
      return;
    }
    if (segs.length === 3) {
      if (methodGuard(res, method, ["GET"])) getHairstyleById(res, db, segs[2]);
      return;
    }
    sendError(res, 404, "not_found", "Not found.");
    return;
  }

  if (section === "beards") {
    if (segs.length === 2) {
      if (methodGuard(res, method, ["GET"])) listBeards(res, db, query);
      return;
    }
    if (segs.length === 3) {
      if (methodGuard(res, method, ["GET"])) getBeardById(res, db, segs[2]);
      return;
    }
    sendError(res, 404, "not_found", "Not found.");
    return;
  }

  if (section === "recommend") {
    if (segs.length !== 2) {
      sendError(res, 404, "not_found", "Not found.");
      return;
    }
    if (!methodGuard(res, method, ["POST"])) return;
    const body = await readJsonBody(req, res);
    if (body === RESPONDED) return;
    handleRecommend(res, db, body);
    return;
  }

  if (section === "cards") {
    if (segs.length === 2) {
      if (methodGuard(res, method, ["GET", "POST"])) {
        if (method === "GET") {
          listCards(res, db, query);
        } else {
          const body = await readJsonBody(req, res);
          if (body === RESPONDED) return;
          createCard(res, db, body);
        }
      }
      return;
    }
    if (segs.length === 3) {
      if (methodGuard(res, method, ["PUT", "DELETE"])) {
        if (method === "PUT") {
          const body = await readJsonBody(req, res);
          if (body === RESPONDED) return;
          updateCard(res, db, segs[2], body);
        } else {
          deleteCard(res, db, segs[2], query);
        }
      }
      return;
    }
    sendError(res, 404, "not_found", "Not found.");
    return;
  }

  if (section === "admin") {
    await handleAdmin(req, res, db, method, segs);
    return;
  }

  sendError(res, 404, "not_found", "Not found.");
}

function sendStaticNotFound(res, method) {
  const body = "Not found.";
  res.writeHead(
    404,
    baseHeaders({
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Length": String(Buffer.byteLength(body)),
    }),
  );
  res.end(method === "HEAD" ? undefined : body);
}

function serveImage(res, method, pathname) {
  const name = pathname.slice(IMAGES_PREFIX.length);

  if (!name || name.includes("/") || name.includes("\\") || name.includes(" ")) {
    sendStaticNotFound(res, method);
    return;
  }

  const type = IMAGE_CONTENT_TYPES.get(path.extname(name).toLowerCase());
  if (!type) {
    sendStaticNotFound(res, method);
    return;
  }

  let content;
  for (const imagesDir of IMAGES_DIRS) {
    const filePath = path.resolve(imagesDir, name);
    if (!filePath.startsWith(imagesDir + path.sep)) {
      sendError(res, 400, "invalid_request", "Invalid path.");
      return;
    }

    try {
      content = readFileSync(filePath);
      break;
    } catch (err) {
      if (!err || err.code !== "ENOENT") {
        console.error(err);
        sendError(res, 500, "internal_error", "Internal server error.");
        return;
      }
    }
  }

  if (!content) {
    sendStaticNotFound(res, method);
    return;
  }

  res.writeHead(
    200,
    baseHeaders({
      "Content-Type": type,
      "Content-Length": String(content.length),
      "Cache-Control": "public, max-age=3600",
    }),
  );
  res.end(method === "HEAD" ? undefined : content);
}

function serveAsset(res, method, pathname) {
  const name = pathname.slice(ASSETS_PREFIX.length);

  if (
    !name ||
    name.includes("\\") ||
    name.split("/").some((part) => !part || part === "." || part === "..")
  ) {
    sendStaticNotFound(res, method);
    return;
  }

  const filePath = path.resolve(ASSETS_DIR, name);

  if (!filePath.startsWith(ASSETS_DIR + path.sep)) {
    sendError(res, 400, "invalid_request", "Invalid path.");
    return;
  }

  let content;
  try {
    content = readFileSync(filePath);
  } catch (err) {
    if (err && err.code === "ENOENT") {
      sendStaticNotFound(res, method);
      return;
    }

    console.error(err);
    sendError(res, 500, "internal_error", "Internal server error.");
    return;
  }

  const ext = path.extname(name).toLowerCase();
  const type =
    IMAGE_CONTENT_TYPES.get(ext) ||
    (ext === ".css"
      ? "text/css; charset=utf-8"
      : ext === ".js"
        ? "text/javascript; charset=utf-8"
        : ext === ".json"
          ? "application/json; charset=utf-8"
          : ext === ".woff"
            ? "font/woff"
            : ext === ".woff2"
              ? "font/woff2"
              : ext === ".ttf"
                ? "font/ttf"
                : ext === ".ico"
                  ? "image/x-icon"
                  : "application/octet-stream");

  res.writeHead(
    200,
    baseHeaders({
      "Content-Type": type,
      "Content-Length": String(content.length),
      "Cache-Control": "public, max-age=3600",
    }),
  );

  res.end(method === "HEAD" ? undefined : content);
}

function handleStatic(res, method, pathname) {
  if (pathname.startsWith(IMAGES_PREFIX)) {
    if (method !== "GET" && method !== "HEAD") {
      sendError(res, 405, "method_not_allowed", "Method not allowed.", {
        Allow: "GET, HEAD",
      });
      return;
    }
    serveImage(res, method, pathname);
    return;
  }

  if (pathname.startsWith(ASSETS_PREFIX)) {
    if (method !== "GET" && method !== "HEAD") {
      sendError(res, 405, "method_not_allowed", "Method not allowed.", {
        Allow: "GET, HEAD",
      });
      return;
    }
    serveAsset(res, method, pathname);
    return;
  }

  const entry = STATIC_FILES.get(pathname);
  if (!entry) {
    sendStaticNotFound(res, method);
    return;
  }

  if (method !== "GET" && method !== "HEAD") {
    sendError(res, 405, "method_not_allowed", "Method not allowed.", {
      Allow: "GET, HEAD",
    });
    return;
  }

  const filePath = path.resolve(PUBLIC_DIR, entry.file);
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    sendError(res, 400, "invalid_request", "Invalid path.");
    return;
  }

  let content;
  try {
    content = readFileSync(filePath);
  } catch (err) {
    console.error(err);
    sendError(res, 500, "internal_error", "Internal server error.");
    return;
  }

  res.writeHead(
    200,
    baseHeaders({
      "Content-Type": entry.type,
      "Content-Length": String(content.length),
    }),
  );
  res.end(method === "HEAD" ? undefined : content);
}

async function handleRequest(req, res, db) {
  const method = req.method || "GET";
  const rawTarget = req.url || "/";
  const queryIndex = rawTarget.indexOf("?");
  const rawPath =
    queryIndex === -1 ? rawTarget : rawTarget.slice(0, queryIndex);
  const rawQuery = queryIndex === -1 ? "" : rawTarget.slice(queryIndex + 1);

  let pathname;
  try {
    pathname = decodeURIComponent(rawPath);
  } catch {
    sendError(res, 400, "invalid_request", "Invalid path.");
    return;
  }

  if (pathname.includes("\0") || pathname.split("/").includes("..")) {
    sendError(res, 400, "invalid_request", "Invalid path.");
    return;
  }

  const query = new URLSearchParams(rawQuery);

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    const segs = pathname.split("/").filter((segment) => segment !== "");
    await handleApi(req, res, db, method, segs, query);
    return;
  }

  handleStatic(res, method, pathname);
}

export async function startServer(options = {}) {
  const port = options.port ?? 3000;
  const handle = openDb(options.dbPath);

  const server = http.createServer((req, res) => {
    handleRequest(req, res, handle.db).catch((err) => {
      console.error(err);
      if (!res.headersSent) {
        sendError(res, 500, "internal_error", "Internal server error.");
      } else {
        res.end();
      }
    });
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      server.removeListener("error", reject);
      resolve();
    });
  });

  const actualPort = server.address().port;

  return {
    server,
    port: actualPort,
    db: handle.db,
    async close() {
      server.closeIdleConnections?.();
      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
      handle.close();
    },
  };
}

const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  const requestedPort = Number.parseInt(process.env.PORT || "3000", 10);
  const port =
    Number.isInteger(requestedPort) && requestedPort >= 0
      ? requestedPort
      : 3000;
  const handle = await startServer({ port });
  console.log(`StyleMyLook listening on http://127.0.0.1:${handle.port}`);
}
