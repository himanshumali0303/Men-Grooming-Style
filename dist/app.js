'use strict';

/* StyleMyLook — vanilla SPA.
   Hash router + fetch-based client for the public API.
   All DOM is built with createElement/textContent; no innerHTML. */

/* ---------- Constants (must match the shared enums) ---------- */

const FACE_SHAPES = [
  'oval', 'round', 'square', 'oblong', 'heart', 'diamond', 'triangular',
];
const HAIR_TYPES = ['straight', 'wavy', 'curly', 'coily', 'fine', 'thick'];
const LENGTHS = ['short', 'medium', 'long'];
const FACE_SHAPE_IMAGE_MAP = {
  oval: '/assets/Face%20Shape/oval.png',
  round: '/assets/Face%20Shape/round.png',
  square: '/assets/Face%20Shape/square.png',
  oblong: '/assets/Face%20Shape/OBLONG.png',
  heart: '/assets/Face%20Shape/HEART.png',
  diamond: '/assets/Face%20Shape/DIAMOND.png',
};

const HAIRSTYLE_IMAGE_MAP = {
  straight: '/assets/Hairstyles/STRAIGHT.png',
  wavy: '/assets/Hairstyles/WAVY.png',
  curly: '/assets/Hairstyles/CURLY.png',
  coily: '/assets/Hairstyles/COILY.png',
  taper: '/assets/Hairstyles/TAPER.png',
  'wolf cut': '/assets/Hairstyles/WOLF%20CUT.png',
};

const FAVORITES_KEY = 'sml:favorites';
const COMPARE_KEY = 'sml:compare';
const OWNER_KEY = 'sml:ownerKey';

const COMPARE_MAX = 3;

/* ---------- Tiny DOM helpers ---------- */

function appendChildren(node, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) {
      appendChildren(node, child);
    } else if (typeof child === 'string' || typeof child === 'number') {
      node.append(document.createTextNode(String(child)));
    } else {
      node.append(child);
    }
  }
}

function el(tag, props, ...children) {
  const node = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value === null || value === undefined) continue;
      if (key === 'class') {
        node.className = value;
      } else if (key === 'text') {
        node.textContent = value;
      } else if (key === 'dataset') {
        Object.assign(node.dataset, value);
      } else if (key === 'htmlFor') {
        node.htmlFor = value;
      } else if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2), value);
      } else if (
        key === 'checked' || key === 'disabled' || key === 'required' ||
        key === 'selected' || key === 'open' || key === 'multiple'
      ) {
        node[key] = Boolean(value);
      } else if (key === 'value') {
        node.value = value;
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }
  appendChildren(node, children);
  return node;
}

function capitalize(text) {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function clear(node) {
  node.replaceChildren();
  return node;
}

/* ---------- Shared UI fragments ---------- */

function loadingBox(text) {
  return el('div', { class: 'loading-box', role: 'status' }, text || 'Loading...');
}

function emptyState(text) {
  return el('p', { class: 'empty-state', text });
}

function errorBox(message, onRetry) {
  const box = el('div', { class: 'error-box', role: 'alert' },
    el('p', { text: message }));
  if (onRetry) {
    box.append(el('div', { class: 'btn-row' },
      el('button', { type: 'button', class: 'btn', text: 'Retry', onclick: onRetry })));
  }
  return box;
}

function metaRow(label, value) {
  return el('li', {},
    el('span', { class: 'meta-label', text: label + ': ' }),
    el('span', { text: value }));
}

function tagList(tags) {
  if (!Array.isArray(tags) || tags.length === 0) return null;
  const list = el('ul', { class: 'tags', 'aria-label': 'Tags' });
  for (const tag of tags) {
    list.append(el('li', { class: 'tag', text: tag }));
  }
  return list;
}

/* ---------- Local storage ---------- */

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch (err) {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    /* storage full or unavailable — non-fatal */
  }
}

function getFavorites() {
  const list = loadJson(FAVORITES_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.filter((entry) =>
    entry && (entry.type === 'hairstyle' || entry.type === 'beard') &&
    Number.isInteger(entry.id));
}

function isFavorite(type, id) {
  return getFavorites().some((f) => f.type === type && f.id === id);
}

function toggleFavorite(type, id) {
  const favorites = getFavorites();
  const index = favorites.findIndex((f) => f.type === type && f.id === id);
  if (index >= 0) {
    favorites.splice(index, 1);
  } else {
    favorites.push({ type, id });
  }
  saveJson(FAVORITES_KEY, favorites);
  return index < 0;
}

function getCompareSelections() {
  const list = loadJson(COMPARE_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.filter((entry) =>
    entry && (entry.type === 'hairstyle' || entry.type === 'beard') &&
    Number.isInteger(entry.id)).slice(0, COMPARE_MAX);
}

function setCompareSelections(list) {
  saveJson(COMPARE_KEY, list.slice(0, COMPARE_MAX));
}

function inCompare(type, id) {
  return getCompareSelections().some((s) => s.type === type && s.id === id);
}

function generateOwnerKey() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  let hex = '';
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

function getOwnerKey() {
  let key = null;
  try {
    key = localStorage.getItem(OWNER_KEY);
  } catch (err) {
    key = null;
  }
  if (!key) {
    key = generateOwnerKey();
    try {
      localStorage.setItem(OWNER_KEY, key);
    } catch (err) {
      /* storage unavailable — key lives for this page load only */
    }
  }
  return key;
}

/* ---------- API client (public endpoints only) ---------- */

async function apiFetch(path, options, controller) {
  const opts = Object.assign({}, options);
  opts.headers = Object.assign({ Accept: 'application/json' }, opts.headers || {});
  if (controller) opts.signal = controller.signal;
  let res;
  try {
    res = await fetch(path, opts);
  } catch (err) {
    if (err && err.name === 'AbortError') throw err;
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  if (res.status === 204) return null;
  let body = null;
  try {
    body = await res.json();
  } catch (err) {
    body = null;
  }
  if (!res.ok) {
    const message = body && body.error && body.error.message
      ? body.error.message
      : 'Request failed (HTTP ' + res.status + ').';
    throw new Error(message);
  }
  return body;
}

function queryString(params) {
  const parts = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(value));
  }
  return parts.length ? '?' + parts.join('&') : '';
}

function fetchHairstyles(params, controller) {
  return apiFetch('/api/hairstyles' + queryString(params || {}), {}, controller);
}

function fetchHairstyleById(id, controller) {
  return apiFetch('/api/hairstyles/' + encodeURIComponent(id), {}, controller);
}

function fetchBeards(params, controller) {
  return apiFetch('/api/beards' + queryString(params || {}), {}, controller);
}

function fetchBeardById(id, controller) {
  return apiFetch('/api/beards/' + encodeURIComponent(id), {}, controller);
}

function postRecommend(payload, controller) {
  return apiFetch('/api/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, controller);
}

function fetchCards(ownerKey, controller) {
  return apiFetch('/api/cards' + queryString({ ownerKey }), {}, controller);
}

function createCard(payload, controller) {
  return apiFetch('/api/cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, controller);
}

function updateCard(id, payload, controller) {
  return apiFetch('/api/cards/' + encodeURIComponent(id), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, controller);
}

function deleteCardRequest(id, ownerKey, controller) {
  return apiFetch('/api/cards/' + encodeURIComponent(id) +
    queryString({ ownerKey }), { method: 'DELETE' }, controller);
}

/* ---------- Catalog card (hairstyle / beard) ---------- */

function renderCatalogCard(item, type, ctx) {
  const card = el('li', { class: 'style-card' });
  card.append(el('h3', { text: item.name }));
  card.append(el('p', { class: 'description', text: item.description }));

  const meta = el('ul', { class: 'meta-list' });
  meta.append(metaRow('Face shapes', (item.faceShapes || []).join(', ')));
  if (type === 'hairstyle') {
    meta.append(metaRow('Hair types', (item.hairTypes || []).join(', ')));
  }
  meta.append(metaRow('Length', capitalize(item.length)));
  if (type === 'hairstyle') {
    meta.append(metaRow('Maintenance', capitalize(item.maintenance)));
  }
  card.append(meta);

  const tags = tagList(item.tags);
  if (tags) card.append(tags);

  const fav = ctx.isFavorite(item.id);
  const favBtn = el('button', {
    type: 'button',
    class: 'btn btn-fav',
    'aria-pressed': String(fav),
    text: fav ? 'Favorited' : 'Add to favorites',
    onclick: () => {
      const nowFav = ctx.onToggleFavorite(item.id);
      favBtn.setAttribute('aria-pressed', String(nowFav));
      favBtn.textContent = nowFav ? 'Favorited' : 'Add to favorites';
    },
  });

  const selected = ctx.inCompare(item.id);
  const compareBtn = el('button', {
    type: 'button',
    class: 'btn btn-compare',
    'aria-pressed': String(selected),
    text: selected ? 'In compare' : 'Add to compare',
    onclick: () => {
      ctx.onToggleCompare(item.id);
      const nowSelected = ctx.inCompare(item.id);
      const blocked = !nowSelected && ctx.compareFull();
      compareBtn.setAttribute('aria-pressed', String(nowSelected));
      compareBtn.textContent = nowSelected ? 'In compare' : 'Add to compare';
      compareBtn.disabled = Boolean(blocked);
      compareBtn.title = blocked
        ? 'Compare holds up to ' + COMPARE_MAX + ' styles. Remove one on the Compare page first.'
        : '';
    },
  });
  compareBtn.disabled = Boolean(!selected && ctx.compareFull());
  if (compareBtn.disabled) {
    compareBtn.title =
      'Compare holds up to ' + COMPARE_MAX + ' styles. Remove one on the Compare page first.';
  }

  card.append(el('div', { class: 'btn-row' }, favBtn, compareBtn));
  return card;
}

const OVAL_OUTPUT_IMAGE_MAP = {
  straight: {
    short: 'oval-straight-short.png',
    medium: 'oval-straight-medium.png',
    long: 'oval-straight-long.png',
  },
  wavy: {
    short: 'oval-wavy-short.png',
    medium: 'oval-wavy-medium.png',
    long: 'oval-wavy-long.png',
  },
  curly: {
    short: 'oval-curly-short.png',
    medium: 'oval-curly-medium.png',
    long: 'oval-curly-long.png',
  },
  coily: {
    short: 'oval-coily-short.png',
    medium: 'oval-coily-medium.png',
    long: 'oval-coily-long.png',
  },
  taper: {
    short: 'oval-taper-short.png',
    medium: 'oval-taper-medium.png',
    long: 'oval-taper-long.png',
  },
  'wolf cut': {
    short: 'oval-wolf cut-short.png',
    medium: 'oval-wolf cut-medium.png',
    long: 'oval-wolf cut-long.png',
  },
};

const OVAL_STYLE_TIPS = {
  straight: {
    short: 'Keeps a crisp, professional edge with minimal product — perfect for a clean daily look.',
    medium: 'Offers structure with natural control; a light cream keeps shape without weighing it down.',
    long: 'Sleek and refined. Keep well-trimmed ends to avoid bulk while showcasing length.',
  },
  wavy: {
    short: 'Adds definition and subtle movement while keeping sides tight and easy to maintain.',
    medium: 'Strikes the sweet spot for waves — use a sea salt spray to enhance texture naturally.',
    long: 'Effortlessly tousled with great body. Use a lightweight product to avoid flattening the wave pattern.',
  },
  curly: {
    short: 'Tight, sculpted curls with a sharp profile. Keeps volume controlled without sacrificing shape.',
    medium: 'Showcases bouncy curls with structure; layering helps prevent excess width around the cheeks.',
    long: 'Bold and full of character. Prioritize hydration to keep curls defined and frizz under control.',
  },
  coily: {
    short: 'Tight coils with a clean silhouette — low maintenance with maximum impact.',
    medium: 'Well-defined coils with balanced shape. Regular shaping keeps the form crisp and polished.',
    long: 'A strong statement look. Focus on moisture retention and gentle shaping to maintain form.',
  },
  taper: {
    short: 'Barbershop classic — a clean taper creates a sharp transition with timeless appeal.',
    medium: 'Balanced blend of length and structure. Keeps enough on top for styling while sides stay refined.',
    long: 'Modern and controlled. The taper removes bulk while letting longer hair be styled with precision.',
  },
  'wolf cut': {
    short: 'Choppy layers create high crown volume with textured movement — adds dimension to an oval face shape.',
    medium: 'Edgy, layered shape with great flow. Use a matte texturizer to enhance separation and lift.',
    long: 'Maximum texture with dramatic layers. Maintains high volume at the crown and short textured movement on the sides, perfect for adding dimension to an oval face shape.',
  },
};

function getOvalImagePath(hairType, length) {
  const ht = (hairType || '').toString().trim().toLowerCase();
  const len = (length || '').toString().trim().toLowerCase();
  const file = OVAL_OUTPUT_IMAGE_MAP[ht]?.[len];
  if (!file) return null;
  return '/assets/output/oval/' + encodeURI(file);
}

function getOvalStyleTip(hairType, length) {
  const ht = (hairType || '').toString().trim().toLowerCase();
  const len = (length || '').toString().trim().toLowerCase();
  return OVAL_STYLE_TIPS[ht]?.[len] || 'A sharp, masculine cut tailored to suit your selected combination.';
}
const WIREFRAME_ROWS = [
  {
    id: 'faceShape',
    label: 'Face Shape',
    step: 'Section 01',
    hint: 'Select the geometry of your face to define your structural profile.',
    options: FACE_SHAPES.filter((shape) => shape !== 'triangular'),
  },
  {
    id: 'hairType',
    label: 'Hair Type',
    step: 'Section 02',
    hint: 'Define your natural texture so the engine can weigh compatibility.',
    options: ['straight', 'wavy', 'curly', 'coily', 'taper', 'wolf cut'],
  },
  {
    id: 'length',
    label: 'Length',
    step: 'Section 03',
    hint: 'Choose the target length for your next cut.',
    options: LENGTHS,
  },
];

function assetImg(src, alt) {
  if (!src) return null;
  const img = el('img', {
    src,
    alt: alt || '',
    class: 'img-card-image',
    loading: 'lazy',
    decoding: 'async',
  });
  img.onerror = () => {
    img.classList.add('img-card-image-fallback');
    img.alt = (alt || 'Image') + ' (image unavailable)';
  };
  return img;
}

function imageCard(label, src, selected, onSelect) {
  const button = el('button', {
    type: 'button',
    class: 'img-select-card' + (selected ? ' img-select-card-active' : ''),
    'aria-pressed': String(selected),
    'aria-label': label + (selected ? ', selected' : ''),
    onclick: onSelect,
  });
  const media = el('div', { class: 'img-select-card-media' });
  const img = assetImg(src, label);
  if (img) media.append(img);
  button.append(media);
  button.append(el('div', { class: 'img-select-card-label', text: label }));
  button.append(el('span', { class: 'img-select-card-tick', 'aria-hidden': 'true' }));
  return button;
}

function wireframeCard(label, selected, onSelect, wide) {
  return imageCard(label, null, selected, onSelect);
}

function wireframeRow(row, activeValue, onSelect) {
  const section = el('section', { class: 'wire-row', 'aria-labelledby': 'wire-' + row.id });
  const header = el('div', { class: 'wire-row-header' });
  const heading = el('div', {});
  heading.append(el('h2', { id: 'wire-' + row.id, class: 'wire-row-title', text: row.step + ' — ' + row.label }));
  heading.append(el('p', { class: 'wire-row-hint', text: row.hint }));
  header.append(heading);
  if (activeValue) {
    header.append(el('span', { class: 'wire-chip', text: capitalize(activeValue) }));
  }
  section.append(header);

  const grid = el('div', {
    class: 'wire-grid wire-grid-img' + (row.id === 'length' ? ' wire-grid-length' : ''),
  });
  for (const option of row.options) {
    let src = null;
    if (row.id === 'faceShape') {
      src = FACE_SHAPE_IMAGE_MAP[option] || null;
    } else if (row.id === 'hairType') {
      src = HAIRSTYLE_IMAGE_MAP[option] || null;
    }
    grid.append(imageCard(capitalize(option), src, activeValue === option, () => onSelect(activeValue === option ? null : option)));
  }
  section.append(grid);
  return section;
}

async function renderCatalog(view, controller, type) {
  const isHair = type === 'hairstyle';
  const state = { faceShape: '', hairType: '', length: '', q: '', favOnly: false, localHairType: '' };
  const active = { faceShape: null, hairType: null, length: null };
  let appliedProfile = null;

  view.append(el('div', { class: 'view-intro' },
    el('h1', { text: isHair ? 'Hairstyles' : 'Beards' }),
    el('p', {
      text: isHair
        ? 'Configure your traits manually across each dimension, then apply to see matching styles. Add styles to favorites or to the side-by-side compare.'
        : 'Configure your traits manually across each dimension, then apply to see matching styles. Add styles to favorites or to the side-by-side compare.',
    })));

  /* Card-based manual configuration (wireframe layout). */
  let wire = el('section', { class: 'wire-panel', 'aria-label': 'Style configuration' });
  const rows = isHair ? WIREFRAME_ROWS : WIREFRAME_ROWS.filter((row) => row.id !== 'hairType');
  for (const row of rows) {
    wire.append(wireframeRow(row, active[row.id], (value) => {
      active[row.id] = value;
      refreshWire();
    }));
  }
  view.append(wire);

  /* Search + favorites remain available alongside the card configuration. */
  const form = el('form', { class: 'filter-bar', role: 'search', 'aria-label': isHair ? 'Search hairstyles' : 'Search beards' });
  const qInput = el('input', {
    type: 'search',
    id: 'filter-q',
    placeholder: 'Search names, descriptions, tags',
  });
  form.append(el('div', { class: 'field' },
    el('label', { htmlFor: 'filter-q', text: 'Search' }), qInput));

  const favOnly = el('input', { type: 'checkbox', id: 'filter-fav-only' });
  form.append(el('div', { class: 'field field-check' }, favOnly,
    el('label', { htmlFor: 'filter-fav-only', text: 'Favorites only' })));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    state.q = qInput.value.trim();
    state.favOnly = favOnly.checked;
    load();
  });
  view.append(form);

  /* Reactive output matrix: shows the applied trait profile. */
  const output = el('div', { class: 'wire-output', role: 'status', 'aria-live': 'polite' });
  view.append(output);

  /* Action controls: APPLY and CLEAR sit side by side. */
  const controls = el('div', { class: 'wire-controls' });
  const applyBtn = el('button', {
    type: 'button',
    class: 'btn btn-primary wire-apply',
    text: 'Apply',
    onclick: () => {
      // Only values present in the shared API enums are sent as server filters.
      state.faceShape = FACE_SHAPES.includes(active.faceShape) ? active.faceShape : '';
      const hair = isHair ? active.hairType : null;
      state.hairType = HAIR_TYPES.includes(hair) ? hair : '';
      state.localHairType = hair && !HAIR_TYPES.includes(hair) ? hair : '';
      state.length = LENGTHS.includes(active.length) ? active.length : '';
      state.q = qInput.value.trim();
      state.favOnly = favOnly.checked;
      appliedProfile = [active.faceShape, active.hairType, active.length].filter(Boolean);
      renderOutput();
      load();
    },
  });
  const clearBtn = el('button', {
    type: 'button',
    class: 'btn wire-clear',
    text: 'Clear',
    onclick: () => {
      active.faceShape = null;
      active.hairType = null;
      active.length = null;
      state.faceShape = '';
      state.hairType = '';
      state.length = '';
      state.localHairType = '';
      state.q = '';
      state.favOnly = false;
      appliedProfile = null;
      qInput.value = '';
      favOnly.checked = false;
      refreshWire();
      renderOutput();
      load();
    },
  });
  controls.append(applyBtn, clearBtn);
  view.append(controls);

  function refreshWire() {
    const rebuilt = el('section', { class: 'wire-panel', 'aria-label': 'Style configuration' });
    const activeRows = isHair ? WIREFRAME_ROWS : WIREFRAME_ROWS.filter((row) => row.id !== 'hairType');
    for (const row of activeRows) {
      rebuilt.append(wireframeRow(row, active[row.id], (value) => {
        active[row.id] = value;
        refreshWire();
      }));
    }
    wire.replaceWith(rebuilt);
    wire = rebuilt;
  }

  function renderOutput() {
    clear(output);
    const selectedFace = active.faceShape;
    const selectedHair = active.hairType;
    const selectedLength = active.length;
    const isOval = selectedFace === 'oval';

    if (!appliedProfile || appliedProfile.length === 0) {
      // Only show applied profile when something has been applied
      return;
    }

    const traits = appliedProfile.map((trait) => capitalize(trait));
    const panel = el('div', { class: 'wire-output-panel' });
    const info = el('div', { class: 'wire-output-info' });
    info.append(el('span', { class: 'wire-output-label', text: 'Output Matrix — Asset Rendering' }));
    info.append(el('p', { class: 'wire-output-title' },
      'Active Selection Profile: ',
      el('span', { class: 'wire-output-traits', text: traits.join(' + ') })));
    info.append(el('p', { class: 'wire-output-sub', text: 'Applied selection' }));
    panel.append(info);

    const list = el('ul', { class: 'wire-output-list' });
    const labels = ['Face', 'Hair', 'Length'];
    appliedProfile.forEach((trait, index) => {
      list.append(el('li', { class: 'wire-output-item' },
        el('span', { class: 'muted', text: labels[index] || 'Trait' }),
        el('strong', { text: capitalize(trait) })));
    });
    panel.append(list);
    output.append(panel);

    /* Render premium single image card */
    const cardWrap = el('div', { class: 'oval-result-wrap' });
    if (!isOval) {
      cardWrap.append(el('article', { class: 'oval-result-card oval-result-coming-soon' },
        el('div', { class: 'oval-result-body' },
          el('h3', { class: 'oval-result-title', text: 'Asset Package Coming Soon - Only Oval Face Shape is currently active for testing.' }),
          el('p', { class: 'oval-result-tip', text: 'Please select Oval to preview the mapped hairstyle images.' })
        )
      ));
      output.append(cardWrap);
      return;
    }

    if (!selectedHair || !selectedLength) {
      cardWrap.append(el('article', { class: 'oval-result-card oval-result-coming-soon' },
        el('div', { class: 'oval-result-body' },
          el('h3', { class: 'oval-result-title', text: 'Select Hair Type and Length' }),
          el('p', { class: 'oval-result-tip', text: 'Choose a hair style and hair size before applying.' })
        )
      ));
      output.append(cardWrap);
      return;
    }

    const imgPath = getOvalImagePath(selectedHair, selectedLength);
    const title = 'MENS OVAL FACE — ' + String(selectedLength).toUpperCase() + ' ' + String(selectedHair).toUpperCase();
    const tip = getOvalStyleTip(selectedHair, selectedLength);
    const card = el('article', { class: 'oval-result-card' });
    const imgBox = el('div', { class: 'oval-result-image-box' });
    if (imgPath) {
      const img = el('img', {
        src: imgPath,
        alt: 'Oval face - ' + selectedHair + ' - ' + selectedLength + ' hairstyle',
        class: 'oval-result-image',
        loading: 'lazy',
      });
      imgBox.append(img);
    } else {
      imgBox.append(el('div', { class: 'oval-result-image-fallback', text: 'Image not available for this combination.' }));
    }
    card.append(imgBox);
    const body = el('div', { class: 'oval-result-body' });
    body.append(el('h3', { class: 'oval-result-title', text: title }));
    body.append(el('p', { class: 'oval-result-tip', text: tip }));
    card.append(body);
    cardWrap.append(card);
    output.append(cardWrap);
  }

  const compareNote = el('p', { class: 'muted small no-print' });
  const statusLine = el('p', { class: 'visually-hidden', role: 'status', 'aria-live': 'polite' });
  const results = el('section', {
    'aria-label': isHair ? 'Hairstyle results' : 'Beard results',
  });
  view.append(compareNote, statusLine, results);

  function updateCompareNote() {
    const count = getCompareSelections().length;
    compareNote.textContent =
      'Compare: ' + count + ' of ' + COMPARE_MAX + ' slots used. Manage selections on the Compare page.';
  }

  async function load() {
    results.replaceChildren(loadingBox('Loading styles...'));
    try {
      const params = {};
      if (state.faceShape) params.faceShape = state.faceShape;
      if (isHair && state.hairType) params.hairType = state.hairType;
      if (state.length) params.length = state.length;
      if (state.q) params.q = state.q;
      const body = isHair
        ? await fetchHairstyles(params, controller)
        : await fetchBeards(params, controller);
      let items = isHair ? body.hairstyles : body.beards;
      if (!Array.isArray(items)) items = [];
      // Hair types outside the shared API enum are narrowed client-side.
      if (state.localHairType) {
        const needle = state.localHairType;
        items = items.filter((item) => {
          const haystack = (item.name + ' ' + item.description + ' ' +
            (item.tags || []).join(' ')).toLowerCase();
          return haystack.includes(needle);
        });
      }
      if (state.favOnly) {
        items = items.filter((item) => isFavorite(type, item.id));
      }
      clear(results);
      statusLine.textContent = items.length + ' ' +
        (isHair ? 'hairstyles' : 'beards') + ' found.';
      if (items.length === 0) {
        if (state.localHairType) {
          results.append(emptyState(
            'No styles are tagged "' + capitalize(state.localHairType) +
            '" yet. Try another hair type or clear the configuration.'
          ));
          return;
        }
        results.append(emptyState('No styles match your filters.'));
        return;
      }
      const grid = el('ul', { class: 'card-grid' });
      for (const item of items) {
        grid.append(renderCatalogCard(item, type, {
          isFavorite: (id) => isFavorite(type, id),
          onToggleFavorite: (id) => {
            const added = toggleFavorite(type, id);
            if (state.favOnly) {
              load();
            }
            return added;
          },
          inCompare: (id) => inCompare(type, id),
          compareFull: () =>
            getCompareSelections().length >= COMPARE_MAX && !inCompare(type, item.id),
          onToggleCompare: (id) => {
            const selections = getCompareSelections();
            if (inCompare(type, id)) {
              setCompareSelections(selections.filter((s) =>
                !(s.type === type && s.id === id)));
            } else if (selections.length < COMPARE_MAX) {
              selections.push({ type, id });
              setCompareSelections(selections);
            }
            updateCompareNote();
            load();
          },
        }));
      }
      results.append(grid);
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      clear(results);
      results.append(errorBox(err.message, load));
    }
  }

  updateCompareNote();
  await load();
}

/* ---------- Compare view ---------- */

const COMPARE_ATTRIBUTES = [
  {
    label: 'Type',
    get: (entry) => entry.type === 'hairstyle' ? 'Hairstyle' : 'Beard',
  },
  { label: 'Name', get: (entry) => entry.item.name },
  { label: 'Description', get: (entry) => entry.item.description },
  {
    label: 'Face shapes',
    get: (entry) => (entry.item.faceShapes || []).join(', '),
  },
  {
    label: 'Hair types',
    get: (entry) => entry.type === 'hairstyle'
      ? (entry.item.hairTypes || []).join(', ') : null,
  },
  {
    label: 'Length',
    get: (entry) => entry.item.length ? capitalize(entry.item.length) : null,
  },
  {
    label: 'Maintenance',
    get: (entry) => entry.type === 'hairstyle' && entry.item.maintenance
      ? capitalize(entry.item.maintenance) : null,
  },
  { label: 'Tags', get: (entry) => (entry.item.tags || []).join(', ') },
];

async function renderCompare(view, controller) {
  view.append(el('div', { class: 'view-intro' },
    el('h1', { text: 'Compare' }),
    el('p', {
      text: 'Compare up to ' + COMPARE_MAX +
        ' styles side by side. Add styles from the Hairstyles or Beards pages.',
    })));

  const region = el('section', { 'aria-label': 'Comparison' });
  view.append(region);

  const selections = getCompareSelections();
  if (selections.length === 0) {
    region.append(emptyState('Nothing selected yet. Browse the Hairstyles or Beards pages and use "Add to compare".'));
    return;
  }

  region.replaceChildren(loadingBox('Loading comparison...'));

  const settled = await Promise.allSettled(selections.map((sel) =>
    sel.type === 'hairstyle'
      ? fetchHairstyleById(sel.id, controller).then((b) => ({
        type: 'hairstyle', item: b.hairstyle, id: sel.id,
      }))
      : fetchBeardById(sel.id, controller).then((b) => ({
        type: 'beard', item: b.beard, id: sel.id,
      }))));

  if (controller.signal.aborted) return;

  const entries = [];
  let failures = 0;
  for (const result of settled) {
    if (result.status === 'fulfilled' && result.value && result.value.item) {
      entries.push(result.value);
    } else {
      failures += 1;
    }
  }

  clear(region);

  if (failures > 0) {
    region.append(errorBox(
      failures + ' selected style' + (failures === 1 ? '' : 's') +
      ' could not be loaded (it may have been removed). ' +
      'Remove ' + (failures === 1 ? 'it' : 'them') + ' below to continue.'));
  }

  if (entries.length === 0) {
    region.append(emptyState('Nothing to compare. Your remaining selections could not be loaded.'));
    return;
  }

  const toolbar = el('div', { class: 'btn-row compare-toolbar no-print' },
    el('button', {
      type: 'button',
      class: 'btn-danger',
      text: 'Clear all',
      onclick: () => {
        setCompareSelections([]);
        render();
      },
    }));
  region.append(toolbar);

  const table = el('table', { class: 'compare-table' });
  const caption = el('caption', {
    class: 'visually-hidden',
    text: 'Side-by-side comparison of selected styles',
  });
  const thead = el('thead');
  const headRow = el('tr');
  headRow.append(el('th', { scope: 'col', text: 'Attribute' }));
  for (const entry of entries) {
    headRow.append(el('th', { scope: 'col' },
      el('span', { text: entry.item.name }),
      el('div', { class: 'btn-row no-print' },
        el('button', {
          type: 'button',
          class: 'btn-danger',
          text: 'Remove',
          'aria-label': 'Remove ' + entry.item.name + ' from compare',
          onclick: () => {
            setCompareSelections(getCompareSelections().filter((s) =>
              !(s.type === entry.type && s.id === entry.id)));
            render();
          },
        }))));
  }
  thead.append(headRow);
  table.append(caption, thead);

  const tbody = el('tbody');
  for (const attr of COMPARE_ATTRIBUTES) {
    const values = entries.map((entry) => attr.get(entry));
    if (values.every((value) => value === null || value === undefined || value === '')) {
      continue;
    }
    const row = el('tr');
    row.append(el('th', { scope: 'row', text: attr.label }));
    for (const value of values) {
      if (value === null || value === undefined || value === '') {
        row.append(el('td', { class: 'cell-empty', text: 'Not applicable' }));
      } else {
        row.append(el('td', { text: String(value) }));
      }
    }
    tbody.append(row);
  }
  table.append(tbody);
  region.append(el('div', { class: 'compare-wrap' }, table));
}

/* ---------- Builder view (rule-based recommendations) ---------- */

async function renderBuilder(view, controller) {
  view.append(el('div', { class: 'view-intro' },
    el('h1', { text: 'Recommendation Builder' }),
    el('p', {
      text: 'Enter your face shape and hair type to see which catalog styles the rules match. ' +
        'Every result shows the exact rules that fired.',
    })));

  view.append(el('p', { class: 'engine-note' },
    el('strong', { text: 'Rule-based recommendations — not AI. ' }),
    'How these results are computed: each hairstyle scores +3 for a face-shape match, ' +
    '+2 for a hair-type match, +1 for a length match (if you pick one), and +1 when a ' +
    'low-maintenance style suits fine or straight hair. Only styles with a score above ' +
    'zero are shown, best first. No randomness, no model — just transparent rules.'));

  const state = { faceShape: '', hairType: '', length: '' };

  const form = el('form', {
    class: 'builder-form',
    'aria-label': 'Recommendation inputs',
  });

  const faceSelect = el('select', { id: 'builder-face-shape', required: true });
  faceSelect.append(el('option', { value: '', text: 'Select face shape...' }));
  for (const shape of FACE_SHAPES) {
    faceSelect.append(el('option', { value: shape, text: capitalize(shape) }));
  }
  faceSelect.addEventListener('change', () => {
    state.faceShape = faceSelect.value;
  });

  const hairSelect = el('select', { id: 'builder-hair-type', required: true });
  hairSelect.append(el('option', { value: '', text: 'Select hair type...' }));
  for (const hair of HAIR_TYPES) {
    hairSelect.append(el('option', { value: hair, text: capitalize(hair) }));
  }
  hairSelect.addEventListener('change', () => {
    state.hairType = hairSelect.value;
  });

  const lengthSelect = el('select', { id: 'builder-length' });
  lengthSelect.append(el('option', { value: '', text: 'Any length (optional)' }));
  for (const len of LENGTHS) {
    lengthSelect.append(el('option', { value: len, text: capitalize(len) }));
  }
  lengthSelect.addEventListener('change', () => {
    state.length = lengthSelect.value;
  });

  form.append(
    el('div', { class: 'field' },
      el('label', { htmlFor: 'builder-face-shape', text: 'Face shape (required)' }),
      faceSelect),
    el('div', { class: 'field' },
      el('label', { htmlFor: 'builder-hair-type', text: 'Hair type (required)' }),
      hairSelect),
    el('div', { class: 'field' },
      el('label', { htmlFor: 'builder-length', text: 'Length (optional)' }),
      lengthSelect),
    el('div', { class: 'btn-row' },
      el('button', { type: 'submit', class: 'btn-primary', text: 'Build recommendations' })));

  view.append(form);

  const results = el('section', { 'aria-label': 'Recommendation results' });
  view.append(results);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    state.faceShape = faceSelect.value;
    state.hairType = hairSelect.value;
    state.length = lengthSelect.value;
    if (!state.faceShape || !state.hairType) {
      clear(results);
      results.append(errorBox(
        'Face shape and hair type are both required. Pick one of each and try again.'));
      return;
    }
    results.replaceChildren(loadingBox('Computing rule matches...'));
    try {
      const payload = {
        faceShape: state.faceShape,
        hairType: state.hairType,
      };
      if (state.length) payload.length = state.length;
      const data = await postRecommend(payload, controller);
      clear(results);
      const matches = Array.isArray(data.matches) ? data.matches : [];
      const rulesApplied = Array.isArray(data.rulesApplied) ? data.rulesApplied : [];

      results.append(el('h2', {
        text: matches.length === 1
          ? '1 match'
          : matches.length + ' matches',
      }));

      const why = el('details', { class: 'why no-print' });
      why.append(el('summary', { text: 'Why? How these results are computed' }));
      if (rulesApplied.length === 0) {
        why.append(el('p', { class: 'muted', text: 'No rules fired for these inputs.' }));
      } else {
        why.append(el('p', {
          class: 'muted small',
          text: 'Rule-based engine. These are the distinct rules that fired across all matches (sorted alphabetically):',
        }));
        const ruleList = el('ul', { class: 'matched-rules' });
        for (const rule of rulesApplied) {
          ruleList.append(el('li', { class: 'rule-code', text: rule }));
        }
        why.append(ruleList);
      }
      results.append(why);

      if (matches.length === 0) {
        results.append(emptyState(
          'No styles matched these rules. Try a different face shape, hair type, or length.'));
        return;
      }

      const grid = el('ul', { class: 'card-grid' });
      for (const match of matches) {
        const card = renderCatalogCard(match, 'hairstyle', {
          isFavorite: (id) => isFavorite('hairstyle', id),
          onToggleFavorite: (id) => toggleFavorite('hairstyle', id),
          inCompare: (id) => inCompare('hairstyle', id),
          compareFull: () =>
            getCompareSelections().length >= COMPARE_MAX &&
            !inCompare('hairstyle', match.id),
          onToggleCompare: (id) => {
            const selections = getCompareSelections();
            if (inCompare('hairstyle', id)) {
              setCompareSelections(selections.filter((s) =>
                !(s.type === 'hairstyle' && s.id === id)));
            } else if (selections.length < COMPARE_MAX) {
              selections.push({ type: 'hairstyle', id });
              setCompareSelections(selections);
            }
          },
        });
        // Score + matched rules sit directly under the description.
        const badge = el('span', {
          class: 'score-badge',
          text: 'Score ' + match.score,
        });
        card.querySelector('h3').append(document.createTextNode(' '), badge);
        const rules = Array.isArray(match.matchedRules) ? match.matchedRules : [];
        const ruleList = el('ul', { class: 'matched-rules' });
        for (const rule of rules) {
          ruleList.append(el('li', { class: 'rule-code', text: rule }));
        }
        card.insertBefore(
          el('div', {},
            el('h4', { class: 'small', text: 'Rules that matched' }),
            ruleList),
          card.querySelector('.btn-row'));
        grid.append(card);
      }
      results.append(grid);
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      clear(results);
      results.append(errorBox(err.message, () => {
        form.requestSubmit();
      }));
    }
  });
}

/* ---------- Cards view (persistent printable style cards) ---------- */

function formatTimestamp(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString();
}

function renderSavedCard(card, hairstyleNames, beardNames, hooks) {
  const li = el('li', { class: 'style-card', dataset: { cardId: String(card.id) } });
  li.append(el('h3', { text: card.title }));

  const meta = el('ul', { class: 'meta-list' });
  const hairstyleName = Number.isInteger(card.hairstyleId) && card.hairstyleId !== null
    ? (hairstyleNames.get(card.hairstyleId) || ('Style #' + card.hairstyleId))
    : null;
  meta.append(metaRow('Hairstyle', hairstyleName || 'None'));
  const beardList = Array.isArray(card.beardIds) ? card.beardIds : [];
  const beardText = beardList.length
    ? beardList.map((id) => beardNames.get(id) || ('Beard #' + id)).join(', ')
    : 'None';
  meta.append(metaRow('Beards', beardText));
  const updated = formatTimestamp(card.updatedAt);
  if (updated) meta.append(metaRow('Last updated', updated));
  li.append(meta);

  if (card.notes) {
    li.append(el('p', { class: 'card-notes', text: card.notes }));
  }

  li.append(el('div', { class: 'btn-row card-actions no-print' },
    el('button', {
      type: 'button',
      text: 'Edit',
      'aria-label': 'Edit card ' + card.title,
      onclick: () => hooks.onEdit(card),
    }),
    el('button', {
      type: 'button',
      class: 'btn-danger',
      text: 'Delete',
      'aria-label': 'Delete card ' + card.title,
      onclick: () => hooks.onDelete(card),
    }),
    el('button', {
      type: 'button',
      class: 'btn-primary',
      text: 'Print',
      'aria-label': 'Print card ' + card.title,
      onclick: () => hooks.onPrint(li),
    })));

  // Print-only summary block (hidden on screen, shown by the print stylesheet).
  const sheet = el('div', { class: 'print-sheet' });
  sheet.append(el('p', { class: 'print-brand', text: 'StyleMyLook — style card' }));
  sheet.append(el('p', {}, el('strong', { text: card.title })));
  sheet.append(el('p', { text: 'Hairstyle: ' + (hairstyleName || 'None') }));
  sheet.append(el('p', { text: 'Beards: ' + beardText }));
  if (card.notes) {
    sheet.append(el('p', {}, el('strong', { text: 'Notes: ' }), card.notes));
  }
  li.append(sheet);

  return li;
}

async function renderCards(view, controller) {
  view.append(el('div', { class: 'view-intro' },
    el('h1', { text: 'Style Cards' }),
    el('p', {
      text: 'Build a printable card from one hairstyle and any number of beards, with your own notes. ' +
        'Cards are saved on the server and stay with this browser.',
    })));

  let editingId = null;

  const formWrap = el('section', { class: 'card-form-wrap' });
  const formHeading = el('h2', { text: 'Create a style card' });
  const form = el('form', { class: 'card-form', 'aria-label': 'Style card form' });

  const titleInput = el('input', {
    type: 'text',
    id: 'card-title',
    required: true,
    maxlength: '200',
    placeholder: 'e.g. Weekend sharp',
  });
  const notesInput = el('textarea', {
    id: 'card-notes',
    maxlength: '4000',
    placeholder: 'Stylist instructions, products, barber notes...',
  });

  const hairstyleSelect = el('select', { id: 'card-hairstyle' });
  const beardGroup = el('div', {
    class: 'checkbox-group',
    role: 'group',
    id: 'card-beards',
    'aria-label': 'Beards',
  });

  const submitBtn = el('button', {
    type: 'submit', class: 'btn-primary', text: 'Save card',
  });
  const cancelBtn = el('button', {
    type: 'button',
    text: 'Cancel editing',
    onclick: () => resetForm(),
  });
  cancelBtn.hidden = true;

  const formStatus = el('p', {
    class: 'visually-hidden', role: 'status', 'aria-live': 'polite',
  });
  const formError = el('div');

  form.append(
    el('div', { class: 'field' },
      el('label', { htmlFor: 'card-title', text: 'Title (required)' }), titleInput),
    el('div', { class: 'field' },
      el('label', { htmlFor: 'card-notes', text: 'Notes' }), notesInput),
    el('div', { class: 'field' },
      el('label', { htmlFor: 'card-hairstyle', text: 'Hairstyle (optional)' }),
      hairstyleSelect),
    el('div', { class: 'field' },
      el('span', { class: 'label', id: 'card-beards-label', text: 'Beards (optional)' }),
      beardGroup),
    el('div', { class: 'btn-row' }, submitBtn, cancelBtn),
    formError,
    formStatus);

  formWrap.append(formHeading, form);
  view.append(formWrap);

  const listSection = el('section', { 'aria-label': 'Saved cards' });
  const listHeading = el('h2', { text: 'Your cards' });
  const listRegion = el('div');
  listSection.append(listHeading, listRegion);
  view.append(listSection);

  let hairstyleNames = new Map();
  let beardNames = new Map();
  let cards = [];

  function resetForm() {
    editingId = null;
    form.reset();
    formHeading.textContent = 'Create a style card';
    submitBtn.textContent = 'Save card';
    cancelBtn.hidden = true;
    formStatus.textContent = '';
    clear(formError);
  }

  function startEdit(card) {
    editingId = card.id;
    titleInput.value = card.title || '';
    notesInput.value = card.notes || '';
    hairstyleSelect.value = Number.isInteger(card.hairstyleId) && card.hairstyleId !== null
      ? String(card.hairstyleId) : '';
    const selected = new Set(Array.isArray(card.beardIds) ? card.beardIds : []);
    beardGroup.querySelectorAll('input[type="checkbox"]').forEach((box) => {
      box.checked = selected.has(Number(box.value));
    });
    formHeading.textContent = 'Edit style card';
    submitBtn.textContent = 'Update card';
    cancelBtn.hidden = false;
    formStatus.textContent = 'Editing card: ' + card.title;
    titleInput.focus();
    formWrap.scrollIntoView({ block: 'start' });
  }

  async function loadPickers() {
    hairstyleSelect.replaceChildren(el('option', { value: '', text: 'None' }));
    beardGroup.replaceChildren(el('p', { class: 'muted small', text: 'Loading beards...' }));
    const [hairBody, beardBody] = await Promise.all([
      fetchHairstyles({}, controller),
      fetchBeards({}, controller),
    ]);
    hairstyleNames = new Map();
    beardNames = new Map();
    for (const style of hairBody.hairstyles || []) {
      hairstyleNames.set(style.id, style.name);
      hairstyleSelect.append(el('option', {
        value: String(style.id), text: style.name,
      }));
    }
    beardGroup.replaceChildren();
    if ((beardBody.beards || []).length === 0) {
      beardGroup.append(el('p', { class: 'muted small', text: 'No beards in the catalog yet.' }));
    }
    for (const beard of beardBody.beards || []) {
      beardNames.set(beard.id, beard.name);
      const boxId = 'card-beard-' + beard.id;
      beardGroup.append(el('div', { class: 'checkbox-item' },
        el('input', { type: 'checkbox', id: boxId, value: String(beard.id) }),
        el('label', { htmlFor: boxId, text: beard.name })));
    }
  }

  async function loadCards() {
    listRegion.replaceChildren(loadingBox('Loading cards...'));
    try {
      const body = await fetchCards(getOwnerKey(), controller);
      cards = Array.isArray(body.cards) ? body.cards : [];
      clear(listRegion);
      if (cards.length === 0) {
        listRegion.append(emptyState('No cards yet. Create one above.'));
        return;
      }
      const list = el('ul', { class: 'saved-cards' });
      for (const card of cards) {
        list.append(renderSavedCard(card, hairstyleNames, beardNames, {
          onEdit: startEdit,
          onDelete: async (target) => {
            if (!window.confirm('Delete the card "' + target.title + '"? This cannot be undone.')) {
              return;
            }
            try {
              await deleteCardRequest(target.id, getOwnerKey(), controller);
              if (editingId === target.id) resetForm();
              loadCards();
            } catch (err) {
              if (err && err.name === 'AbortError') return;
              clear(listRegion);
              listRegion.append(errorBox(err.message, loadCards));
            }
          },
          onPrint: printCard,
        }));
      }
      listRegion.append(list);
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      clear(listRegion);
      listRegion.append(errorBox(err.message, loadCards));
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (!title) {
      formStatus.textContent = 'A title is required.';
      titleInput.focus();
      return;
    }
    const notes = notesInput.value;
    const beardIds = Array.from(
      beardGroup.querySelectorAll('input[type="checkbox"]:checked')
    ).map((box) => Number(box.value));
    const hairstyleId = hairstyleSelect.value
      ? Number(hairstyleIdSafe(hairstyleSelect.value)) : null;

    submitBtn.disabled = true;
    clear(formError);
    formStatus.textContent = editingId ? 'Updating card...' : 'Saving card...';
    try {
      const payload = {
        ownerKey: getOwnerKey(),
        title,
        notes,
        beardIds,
      };
      if (editingId === null) {
        if (hairstyleId !== null) payload.hairstyleId = hairstyleId;
        await createCard(payload, controller);
      } else {
        payload.hairstyleId = hairstyleId;
        await updateCard(editingId, payload, controller);
      }
      resetForm();
      await loadCards();
      formStatus.textContent = 'Card saved.';
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      formStatus.textContent = '';
      formError.replaceChildren(
        errorBox(err.message + ' Your changes were not saved.', null));
    } finally {
      submitBtn.disabled = false;
    }
  });

  try {
    await loadPickers();
    await loadCards();
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    clear(listRegion);
    listRegion.append(errorBox(err.message, () => render()));
  }
}

function hairstyleIdSafe(value) {
  const num = Number(value);
  return Number.isInteger(num) ? num : null;
}

/* ---------- Home view ---------- */

async function renderHome(view, controller) {
  // Hero Banner
  view.append(
    el('section', { class: 'home-hero' },
      el('div', { class: 'home-hero-inner' },
        el('span', { class: 'home-hero-badge', text: 'Transparent · Deterministic · Rule-Based' }),
        el('div', { class: 'home-hero-logo-wrap' },
          el('img', {
            src: '/assets/LOGO/logo.png',
            alt: 'StyleMyLook official logo',
            class: 'home-hero-logo',
            width: '640',
            height: '360',
          })
        ),
        el('p', { class: 'home-hero-subtitle', text: 'The Ultimate Rule-Based Men’s Grooming Engine. Engineered with mathematical clarity, zero AI guesswork.' }),
        el('p', { class: 'home-hero-desc', text: 'A premium dashboard for structured style discovery. Filter catalogs, compare with precision, build explainable recommendations, and create barber-ready style cards.' }),
        el('div', { class: 'home-hero-actions' },
          el('a', { href: '#/builder', class: 'btn btn-primary btn-lg', text: 'Launch Style Builder →' }),
          el('a', { href: '#/hairstyles', class: 'btn btn-lg', text: 'Browse Catalog' })
        )
      )
    )
  );

  // Dynamic Stats Widget
  const statsSection = el('section', { class: 'home-stats', 'aria-labelledby': 'home-stats-heading' });
  statsSection.append(
    el('div', { class: 'home-section-header' },
      el('h2', { id: 'home-stats-heading', class: 'home-section-title', text: 'Catalog at a glance' }),
      el('p', { class: 'home-section-subtitle', text: 'Precision metrics for your grooming library' })
    )
  );
  
  const statsGrid = el('div', { class: 'home-stats-grid' });
  const hairstylesStat = el('article', { class: 'home-stat-card' },
    el('div', { class: 'home-stat-content' },
      el('p', { class: 'home-stat-label', text: 'Hairstyles Loaded' }),
      el('p', { class: 'home-stat-value', text: '—' })
    ),
    el('div', { class: 'home-stat-icon', 'aria-hidden': 'true' }, '◆')
  );
  const beardsStat = el('article', { class: 'home-stat-card' },
    el('div', { class: 'home-stat-content' },
      el('p', { class: 'home-stat-label', text: 'Beard Configurations Loaded' }),
      el('p', { class: 'home-stat-value', text: '—' })
    ),
    el('div', { class: 'home-stat-icon', 'aria-hidden': 'true' }, '◆')
  );
  statsGrid.append(hairstylesStat, beardsStat);
  statsSection.append(statsGrid);
  view.append(statsSection);

  // Feature Grid
  const featureSection = el('section', { class: 'home-features', 'aria-labelledby': 'home-features-heading' });
  featureSection.append(
    el('div', { class: 'home-section-header' },
      el('h2', { id: 'home-features-heading', class: 'home-section-title', text: 'Core Modules' }),
      el('p', { class: 'home-section-subtitle', text: 'Explore every tool engineered for precision grooming' })
    )
  );
  
  const featureGrid = el('div', { class: 'home-features-grid' });
  const featureCards = [
    {
      href: '#/hairstyles',
      title: 'Hairstyles',
      desc: 'Browse and filter the curated hairstyle catalog by face shape, hair type, and length.',
      ariaLabel: 'Explore Hairstyles Catalog'
    },
    {
      href: '#/beards',
      title: 'Beards',
      desc: 'Discover precision beard styles tailored to complement your unique face structure.',
      ariaLabel: 'Explore Beard Configurations'
    },
    {
      href: '#/compare',
      title: 'Compare Matrix',
      desc: 'Analyze up to three styles side by side with a detailed, data-driven comparison breakdown.',
      ariaLabel: 'Compare Styles Side by Side'
    },
    {
      href: '#/builder',
      title: 'Recommendation Builder',
      desc: 'Generate mathematically accurate style matches based on your inputs with full rule transparency.',
      ariaLabel: 'Launch Recommendation Builder'
    },
    {
      href: '#/cards',
      title: 'Style Cards',
      desc: 'Create, save, and print persistent, barber-ready style cards for your next appointment.',
      ariaLabel: 'Manage Style Cards'
    },
    {
      href: '#/hairstyles',
      title: 'Favorites',
      desc: 'Curate your personal shortlist of go-to styles for instant access across your sessions.',
      ariaLabel: 'View Favorite Styles'
    },
  ];
  
  for (const card of featureCards) {
    const cardEl = el('article', { class: 'home-feature-card', tabindex: '0' },
      el('header', { class: 'home-feature-header' },
        el('h3', { class: 'home-feature-title', text: card.title }),
        el('span', { class: 'home-feature-arrow', 'aria-hidden': 'true', text: '→' })
      ),
      el('p', { class: 'home-feature-desc', text: card.desc }),
      el('footer', { class: 'home-feature-footer' },
        el('a', { href: card.href, class: 'home-feature-link', 'aria-label': card.ariaLabel },
          el('span', { text: 'Explore' }),
          el('span', { 'aria-hidden': 'true', text: '→' })
        )
      )
    );
    featureGrid.append(cardEl);
  }
  featureSection.append(featureGrid);
  view.append(featureSection);

  try {
    const [hairBody, beardBody] = await Promise.all([
      fetchHairstyles({}, controller),
      fetchBeards({}, controller),
    ]);
    if (controller.signal.aborted) return;
    const hairCount = (hairBody.hairstyles || []).length;
    const beardCount = (beardBody.beards || []).length;
    hairstylesStat.querySelector('.home-stat-value').textContent = hairCount.toLocaleString();
    beardsStat.querySelector('.home-stat-value').textContent = beardCount.toLocaleString();
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    // Gracefully keep dashes on error
  }
}

/* ---------- Not found ---------- */

function renderNotFound(view) {
  view.append(el('div', { class: 'view-intro' },
    el('h1', { text: 'Page not found' }),
    el('p', { text: 'That page does not exist.' }),
    el('p', {}, el('a', { href: '#/', text: 'Go back home' }))));
}

/* ---------- Router ---------- */

const ROUTES = {
  '/': { render: renderHome, nav: 'home', title: 'Home' },
  '/hairstyles': { render: renderCatalogHair, nav: 'hairstyles', title: 'Hairstyles' },
  '/beards': { render: renderCatalogBeards, nav: 'beards', title: 'Beards' },
  '/compare': { render: renderCompare, nav: 'compare', title: 'Compare' },
  '/builder': { render: renderBuilder, nav: 'builder', title: 'Builder' },
  '/cards': { render: renderCards, nav: 'cards', title: 'Cards' },
};

function renderCatalogHair(view, controller) {
  return renderCatalog(view, controller, 'hairstyle');
}

function renderCatalogBeards(view, controller) {
  return renderCatalog(view, controller, 'beard');
}

function currentPath() {
  const hash = window.location.hash || '#/';
  const path = hash.replace(/^#/, '');
  return path.startsWith('/') ? path : '/' + path;
}

function updateNav(path) {
  const route = ROUTES[path];
  const active = route ? route.nav : null;
  document.querySelectorAll('.site-nav a[data-nav]').forEach((link) => {
    if (link.dataset.nav === active) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  document.title = (route ? route.title + ' — ' : '') + 'StyleMyLook';
}

let activeController = null;

function printCard(li) {
  document.querySelectorAll('.saved-cards li.print-active').forEach((node) => {
    node.classList.remove('print-active');
  });
  document.body.classList.add('print-card');
  li.classList.add('print-active');
  window.print();
}

window.addEventListener('afterprint', () => {
  document.body.classList.remove('print-card');
  document.querySelectorAll('.print-active').forEach((node) => {
    node.classList.remove('print-active');
  });
});

async function render() {
  if (activeController) activeController.abort();
  activeController = new AbortController();
  const controller = activeController;
  const path = currentPath();
  const view = document.getElementById('view');
  clear(view);
  updateNav(path);
  const route = ROUTES[path];
  try {
    if (route) {
      await route.render(view, controller);
    } else {
      renderNotFound(view);
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    clear(view);
    view.append(errorBox(err.message || 'Something went wrong.', () => render()));
  }
}

window.addEventListener('hashchange', render);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', render);
} else {
  render();
}
