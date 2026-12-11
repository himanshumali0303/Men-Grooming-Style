import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Image as ImageIcon,
  Loader2,
  LogIn,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import AdminModal from "../components/admin/AdminModal.jsx";
import BrandLoader from "../components/BrandLoader.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { clearFaceShapesCache } from "../hooks/useFaceShapes.js";
import { apiRequest } from "../lib/api.js";
import "../styles/admin.css";

const TABS = [
  { id: "face-shapes", label: "Face Shapes" },
  { id: "hairstyles", label: "Hairstyles" },
  { id: "beards", label: "Beards" },
  { id: "recommendations", label: "Recommendations" },
];

const EMPTY_DATA = {
  shapes: [],
  hairstyles: [],
  beards: [],
  recommendations: [],
};

function toRequestBody(payload, file, fileField = "image") {
  if (!file) return payload;
  const body = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (typeof value === "boolean") {
      body.append(key, value ? "true" : "false");
      return;
    }
    body.append(key, value);
  });
  if (file) body.append(fileField, file);
  return body;
}

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

function useObjectUrl(file) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setUrl("");
      return undefined;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  return url;
}

function FormImageField({ currentUrl, file, onFile, label = "Image" }) {
  const objectUrl = useObjectUrl(file);
  const preview = objectUrl || currentUrl;

  return (
    <div className="admin-image-field">
      <div className="admin-image-preview">
        {preview ? (
          <img src={preview} alt="" />
        ) : (
          <ImageIcon size={28} aria-hidden="true" />
        )}
      </div>
      <div className="admin-image-controls">
        <span className="admin-field-label">{label}</span>
        <label className="admin-file-btn">
          <Upload size={15} aria-hidden="true" />
          {file ? "Replace image" : "Upload image"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/bmp"
            onChange={(event) => onFile(event.target.files?.[0] || null)}
          />
        </label>
        {file ? (
          <button
            type="button"
            className="admin-link-btn"
            onClick={() => onFile(null)}
          >
            Remove selection
          </button>
        ) : (
          <p className="admin-help">
            JPG, PNG, WebP, GIF, or BMP. Existing image is kept if unchanged.
          </p>
        )}
      </div>
    </div>
  );
}

function FaceShapeForm({ item, busy, error, onCancel, onSubmit }) {
  const [draft, setDraft] = useState({
    code: item?.code || "",
    name: item?.name || "",
    description: item?.description || "",
    illustration: item?.illustration || "",
    recommendationSupported: item?.recommendationSupported ?? true,
    sortOrder: item?.sortOrder ?? 0,
  });
  const [file, setFile] = useState(null);

  const update = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSubmit({
      path: item
        ? `/admin/face-shapes/${encodeURIComponent(item.code)}`
        : "/admin/face-shapes",
      method: item ? "PATCH" : "POST",
      payload: {
        ...draft,
        sortOrder: Number(draft.sortOrder) || 0,
      },
      file,
      message: item ? "Face shape updated." : "Face shape created.",
    });
  };

  return (
    <form id="admin-face-shape-form" onSubmit={submit} className="admin-form">
      {error ? <div className="admin-form-error">{error}</div> : null}
      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Code</span>
          <input
            value={draft.code}
            onChange={(event) => update("code", event.target.value)}
            required
            maxLength={32}
            disabled={Boolean(item)}
            pattern="[a-z0-9-]+"
            placeholder="oval"
          />
          <small>Lowercase letters, numbers, and hyphens.</small>
        </label>
        <label className="admin-field">
          <span>Name</span>
          <input
            value={draft.name}
            onChange={(event) => update("name", event.target.value)}
            required
            maxLength={64}
            placeholder="Oval"
          />
        </label>
        <label className="admin-field admin-field--full">
          <span>Description</span>
          <textarea
            rows={3}
            value={draft.description}
            onChange={(event) => update("description", event.target.value)}
          />
        </label>
        <label className="admin-field">
          <span>Illustration key</span>
          <input
            value={draft.illustration}
            onChange={(event) => update("illustration", event.target.value)}
            placeholder="oval"
          />
        </label>
        <label className="admin-field">
          <span>Sort order</span>
          <input
            type="number"
            min="0"
            value={draft.sortOrder}
            onChange={(event) => update("sortOrder", event.target.value)}
          />
        </label>
        <label className="admin-check admin-field--full">
          <input
            type="checkbox"
            checked={draft.recommendationSupported}
            onChange={(event) =>
              update("recommendationSupported", event.target.checked)
            }
          />
          <span>Show recommendations for this face shape</span>
        </label>
        <div className="admin-field admin-field--full">
          <FormImageField
            currentUrl={item?.imageUrl}
            file={file}
            onFile={setFile}
          />
        </div>
      </div>
      <div className="admin-modal-actions">
        <button
          type="button"
          className="admin-btn admin-btn--ghost"
          onClick={onCancel}
          disabled={busy}
        >
          Cancel
        </button>
        <button type="submit" className="admin-btn" disabled={busy}>
          {busy ? <Loader2 className="admin-spin" size={16} /> : null}
          {item ? "Save changes" : "Create face shape"}
        </button>
      </div>
    </form>
  );
}

const STYLE_FIELDS = [
  ["name", "Name", "text"],
  ["slug", "Slug", "text"],
  ["category", "Category", "text"],
  ["maintenance", "Maintenance", "text"],
  ["compatibility", "Compatibility", "text"],
  ["hairLength", "Hair length", "text"],
  ["beardLength", "Beard length", "text"],
];

function StyleForm({ item, styleType, busy, error, onCancel, onSubmit }) {
  const [draft, setDraft] = useState({
    styleType,
    name: item?.name || "",
    slug: item?.slug || "",
    category: item?.category || "",
    description: item?.description || "",
    maintenance: item?.maintenance || "",
    hairLength: item?.hairLength || "",
    beardLength: item?.beardLength || "",
    compatibility: item?.compatibility || "",
    whyItSuits: item?.whyItSuits || "",
    cut: item?.cut || "",
    blend: item?.blend || "",
    upkeep: item?.upkeep || "",
    accessTier: item?.accessTier || "free",
    premiumPack: item?.premiumPack || "",
  });
  const [file, setFile] = useState(null);

  const update = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSubmit({
      path: item ? `/admin/styles/${item.id}` : "/admin/styles",
      method: item ? "PATCH" : "POST",
      payload: {
        ...draft,
        styleType,
        premiumPack: draft.premiumPack.trim() || null,
      },
      file,
      message: item ? "Style updated." : "Style created.",
    });
  };

  return (
    <form id="admin-style-form" onSubmit={submit} className="admin-form">
      {error ? <div className="admin-form-error">{error}</div> : null}
      <div className="admin-form-grid">
        {STYLE_FIELDS.map(([key, label, type]) => (
          <label
            key={key}
            className={`admin-field${
              ["description", "whyItSuits"].includes(key)
                ? " admin-field--full"
                : ""
            }`}
          >
            <span>{label}</span>
            <input
              type={type}
              value={draft[key]}
              onChange={(event) => update(key, event.target.value)}
              required={["name", "slug"].includes(key)}
              placeholder={
                key === "slug" ? "classic-taper-fade" : undefined
              }
            />
          </label>
        ))}
        <label className="admin-field admin-field--full">
          <span>Description</span>
          <textarea
            rows={3}
            value={draft.description}
            onChange={(event) => update("description", event.target.value)}
          />
        </label>
        <label className="admin-field admin-field--full">
          <span>Why it suits</span>
          <textarea
            rows={2}
            value={draft.whyItSuits}
            onChange={(event) => update("whyItSuits", event.target.value)}
          />
        </label>
        <label className="admin-field admin-field--full">
          <span>Cut and taper specification</span>
          <textarea
            rows={3}
            value={draft.cut}
            onChange={(event) => update("cut", event.target.value)}
          />
        </label>
        <label className="admin-field admin-field--full">
          <span>Sides and back blending</span>
          <textarea
            rows={3}
            value={draft.blend}
            onChange={(event) => update("blend", event.target.value)}
          />
        </label>
        <label className="admin-field admin-field--full">
          <span>Upkeep</span>
          <textarea
            rows={2}
            value={draft.upkeep}
            onChange={(event) => update("upkeep", event.target.value)}
          />
        </label>
        <label className="admin-field">
          <span>Access tier</span>
          <select
            value={draft.accessTier}
            onChange={(event) => update("accessTier", event.target.value)}
          >
            <option value="free">Free</option>
            <option value="premium">Premium</option>
          </select>
        </label>
        <label className="admin-field">
          <span>Premium pack slug</span>
          <input
            value={draft.premiumPack}
            onChange={(event) => update("premiumPack", event.target.value)}
            placeholder="optional"
          />
        </label>
        <div className="admin-field admin-field--full">
          <FormImageField
            currentUrl={item?.imageUrl || item?.image_url}
            file={file}
            onFile={setFile}
            label="Style image"
          />
        </div>
      </div>
      <div className="admin-modal-actions">
        <button
          type="button"
          className="admin-btn admin-btn--ghost"
          onClick={onCancel}
          disabled={busy}
        >
          Cancel
        </button>
        <button type="submit" className="admin-btn" disabled={busy}>
          {busy ? <Loader2 className="admin-spin" size={16} /> : null}
          {item ? "Save changes" : "Create style"}
        </button>
      </div>
    </form>
  );
}

function RecommendationForm({
  item,
  styleType,
  styles,
  shapes,
  busy,
  error,
  onCancel,
  onSubmit,
}) {
  const [draft, setDraft] = useState({
    styleId: item?.styleId || styles[0]?.id || "",
    faceShape: item?.faceShape || shapes[0]?.code || "",
    recommendationId: item?.recommendationId || "",
    whyItSuits: item?.whyItSuits || "",
    faceShapeAdvice: item?.faceShapeAdvice || "",
    sortOrder: item?.sortOrder ?? 0,
  });

  const update = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSubmit({
      path: item
        ? `/admin/recommendations/${item.id}`
        : "/admin/recommendations",
      method: item ? "PATCH" : "POST",
      payload: {
        ...draft,
        styleId: Number(draft.styleId),
        sortOrder: Number(draft.sortOrder) || 0,
      },
      message: item ? "Recommendation updated." : "Recommendation created.",
    });
  };

  const noStyles = styles.length === 0;

  return (
    <form id="admin-recommendation-form" onSubmit={submit} className="admin-form">
      {error ? <div className="admin-form-error">{error}</div> : null}
      {noStyles ? (
        <div className="admin-form-error">
          Create a {styleType} before adding recommendations.
        </div>
      ) : null}
      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Style</span>
          <select
            value={draft.styleId}
            onChange={(event) => update("styleId", event.target.value)}
            required
          >
            <option value="">Select a style</option>
            {styles.map((style) => (
              <option key={style.id} value={style.id}>
                {style.name}
              </option>
            ))}
          </select>
        </label>
        <label className="admin-field">
          <span>Face shape</span>
          <select
            value={draft.faceShape}
            onChange={(event) => update("faceShape", event.target.value)}
            required
          >
            <option value="">Select a face shape</option>
            {shapes.map((shape) => (
              <option key={shape.code} value={shape.code}>
                {shape.name}
              </option>
            ))}
          </select>
        </label>
        <label className="admin-field admin-field--full">
          <span>Recommendation ID</span>
          <input
            value={draft.recommendationId}
            onChange={(event) =>
              update("recommendationId", event.target.value)
            }
            required
            maxLength={160}
            placeholder="hair-oval-classic-taper-fade"
          />
        </label>
        <label className="admin-field admin-field--full">
          <span>Why it suits</span>
          <textarea
            rows={3}
            value={draft.whyItSuits}
            onChange={(event) => update("whyItSuits", event.target.value)}
          />
        </label>
        <label className="admin-field admin-field--full">
          <span>Face shape advice</span>
          <textarea
            rows={3}
            value={draft.faceShapeAdvice}
            onChange={(event) => update("faceShapeAdvice", event.target.value)}
          />
        </label>
        <label className="admin-field">
          <span>Sort order</span>
          <input
            type="number"
            min="0"
            value={draft.sortOrder}
            onChange={(event) => update("sortOrder", event.target.value)}
          />
        </label>
      </div>
      <div className="admin-modal-actions">
        <button
          type="button"
          className="admin-btn admin-btn--ghost"
          onClick={onCancel}
          disabled={busy}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="admin-btn"
          disabled={busy || noStyles}
        >
          {busy ? <Loader2 className="admin-spin" size={16} /> : null}
          {item ? "Save changes" : "Create recommendation"}
        </button>
      </div>
    </form>
  );
}

export default function AdminDashboard() {
  const { user, loading: authLoading, openAccount } = useAuth();
  const [tab, setTab] = useState("face-shapes");
  const [recType, setRecType] = useState("hairstyle");
  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [modal, setModal] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [toast, setToast] = useState(null);

  const isStaff = Boolean(user?.isStaff);

  useEffect(() => {
    if (!authLoading && !user) openAccount();
  }, [authLoading, user, openAccount]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  const reloadAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [shapes, hairstyles, beards, recommendations] = await Promise.all([
        apiRequest("/admin/face-shapes"),
        apiRequest("/admin/styles?type=hairstyle"),
        apiRequest("/admin/styles?type=beard"),
        apiRequest("/admin/recommendations"),
      ]);
      setData({
        shapes: Array.isArray(shapes) ? shapes : [],
        hairstyles: Array.isArray(hairstyles) ? hairstyles : [],
        beards: Array.isArray(beards) ? beards : [],
        recommendations: Array.isArray(recommendations)
          ? recommendations
          : [],
      });
    } catch (error) {
      setLoadError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isStaff) reloadAll();
  }, [isStaff, reloadAll]);

  const openModal = (kind, item = null, extra = {}) => {
    setFormError("");
    setModal({ kind, item, ...extra });
  };

  const closeModal = () => {
    if (saving) return;
    setModal(null);
    setFormError("");
  };

  const handleSave = async ({ path, method, payload, file, message }) => {
    setSaving(true);
    setFormError("");
    try {
      await apiRequest(path, {
        method,
        body: toRequestBody(payload, file),
      });
      clearFaceShapesCache();
      setModal(null);
      showToast(message);
      try {
        await reloadAll();
      } catch {
        showToast("Saved, but the list could not refresh.", "error");
      }
    } catch (error) {
      setFormError(error.message || "Could not save this item.");
    } finally {
      setSaving(false);
    }
  };

  const requestDelete = (kind, item) => {
    setDeleteError("");
    setDeleting({ kind, item });
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    const { kind, item } = deleting;
    const path =
      kind === "shape"
        ? `/admin/face-shapes/${encodeURIComponent(item.code)}`
        : kind === "style"
          ? `/admin/styles/${item.id}`
          : `/admin/recommendations/${item.id}`;
    setSaving(true);
    setDeleteError("");
    try {
      await apiRequest(path, { method: "DELETE" });
      clearFaceShapesCache();
      setDeleting(null);
      showToast("Deleted.");
      try {
        await reloadAll();
      } catch {
        showToast("Deleted, but the list could not refresh.", "error");
      }
    } catch (error) {
      setDeleteError(error.message || "Could not delete this item.");
    } finally {
      setSaving(false);
    }
  };

  const shapes = data.shapes;
  const type =
    tab === "beards"
      ? "beard"
      : tab === "recommendations"
        ? recType
        : "hairstyle";
  const styles = type === "beard" ? data.beards : data.hairstyles;

  const visibleRecommendations = useMemo(
    () =>
      data.recommendations.filter((item) => item.styleType === recType),
    [data.recommendations, recType],
  );

  if (authLoading) {
    return (
      <main className="sml-dark min-h-screen">
        <BrandLoader variant="fullscreen" label="Checking your account" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="admin-page">
        <div className="admin-gate">
          <LogIn size={34} aria-hidden="true" />
          <h1>Sign in required</h1>
          <p>
            The administration dashboard is only available to signed-in staff
            accounts.
          </p>
          <button type="button" className="admin-btn" onClick={openAccount}>
            Sign in
          </button>
        </div>
      </main>
    );
  }

  if (!isStaff) {
    return (
      <main className="admin-page">
        <div className="admin-gate">
          <ShieldAlert size={34} aria-hidden="true" />
          <h1>Staff access only</h1>
          <p>
            This account does not have staff permissions. Ask an administrator
            to grant access.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-header">
        <div>
          <span className="admin-eyebrow">StyleMyLook Admin</span>
          <h1>Catalogue dashboard</h1>
          <p>Manage face shapes, styles, and card recommendations.</p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn--ghost"
          onClick={reloadAll}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "admin-spin" : undefined}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>

      <div className="admin-stats" aria-label="Catalogue totals">
        <div>
          <strong>{shapes.length}</strong>
          <span>Face shapes</span>
        </div>
        <div>
          <strong>{data.hairstyles.length}</strong>
          <span>Hairstyles</span>
        </div>
        <div>
          <strong>{data.beards.length}</strong>
          <span>Beards</span>
        </div>
        <div>
          <strong>{data.recommendations.length}</strong>
          <span>Recommendations</span>
        </div>
      </div>

      <div className="admin-tabs" role="tablist" aria-label="Catalogue sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`admin-tab${tab === item.id ? " is-active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loadError ? (
        <div className="admin-banner admin-banner--error">
          <span>
            {loadError.message || "Could not load the catalogue."}
          </span>
          <button type="button" className="admin-link-btn" onClick={reloadAll}>
            Try again
          </button>
        </div>
      ) : null}

      <section className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>
              {tab === "face-shapes"
                ? "Face shapes"
                : tab === "recommendations"
                  ? "Recommendations"
                  : tab === "hairstyles"
                    ? "Hairstyles"
                    : "Beards"}
            </h2>
            <p>
              {tab === "face-shapes"
                ? "Control the face shape cards shown during consultation."
                : tab === "recommendations"
                  ? "Assign styles to face shapes and write card copy."
                  : `Manage the ${tab === "hairstyles" ? "hairstyle" : "beard"} catalogue.`}
            </p>
          </div>
          <div className="admin-panel-actions">
            {tab === "recommendations" ? (
              <div className="admin-segmented">
                {["hairstyle", "beard"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={recType === item ? "is-active" : ""}
                    onClick={() => setRecType(item)}
                  >
                    {item === "hairstyle" ? "Hair" : "Beard"}
                  </button>
                ))}
              </div>
            ) : null}
            <button
              type="button"
              className="admin-btn"
              onClick={() => {
                if (tab === "face-shapes") openModal("shape");
                else if (tab === "recommendations") openModal("recommendation");
                else openModal("style", null, { type });
              }}
            >
              <Plus size={16} aria-hidden="true" />
              Add{" "}
              {tab === "face-shapes"
                ? "face shape"
                : tab === "recommendations"
                  ? "recommendation"
                  : "style"}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="admin-loading">
            <Loader2 className="admin-spin" size={26} aria-hidden="true" />
            <span>Loading catalogue…</span>
          </div>
        ) : null}

        {!loading && tab === "face-shapes" ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Face shape</th>
                  <th>Code</th>
                  <th>Recommendations</th>
                  <th>Order</th>
                  <th>Updated</th>
                  <th className="admin-col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shapes.map((shape) => (
                  <tr key={shape.code}>
                    <td>
                      <div className="admin-table-media">
                        <span className="admin-thumb">
                          {shape.imageUrl ? (
                            <img src={shape.imageUrl} alt="" />
                          ) : (
                            <ImageIcon size={16} aria-hidden="true" />
                          )}
                        </span>
                        <div>
                          <strong>{shape.name}</strong>
                          <small>{shape.description || "No description"}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code>{shape.code}</code>
                    </td>
                    <td>
                      <span
                        className={`admin-badge${
                          shape.recommendationSupported
                            ? " admin-badge--ok"
                            : " admin-badge--muted"
                        }`}
                      >
                        {shape.recommendationSupported ? "Enabled" : "Hidden"}
                      </span>
                    </td>
                    <td>{shape.sortOrder}</td>
                    <td>{formatDate(shape.updatedAt)}</td>
                    <td className="admin-col-actions">
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => openModal("shape", shape)}
                          aria-label={`Edit ${shape.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          onClick={() => requestDelete("shape", shape)}
                          aria-label={`Delete ${shape.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {shapes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="admin-empty">
                      No face shapes yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        ) : null}

        {!loading && (tab === "hairstyles" || tab === "beards") ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Style</th>
                  <th>Category</th>
                  <th>Access</th>
                  <th>Cards</th>
                  <th>Updated</th>
                  <th className="admin-col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {styles.map((style) => (
                  <tr key={style.id}>
                    <td>
                      <div className="admin-table-media">
                        <span className="admin-thumb">
                          {style.imageUrl || style.image_url ? (
                            <img
                              src={style.imageUrl || style.image_url}
                              alt=""
                            />
                          ) : (
                            <ImageIcon size={16} aria-hidden="true" />
                          )}
                        </span>
                        <div>
                          <strong>{style.name}</strong>
                          <small>
                            <code>{style.slug}</code>
                            {style.maintenance
                              ? ` · ${style.maintenance}`
                              : ""}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>{style.category || "—"}</td>
                    <td>
                      <span
                        className={`admin-badge${
                          style.accessTier === "premium"
                            ? " admin-badge--premium"
                            : ""
                        }`}
                      >
                        {style.accessTier}
                      </span>
                    </td>
                    <td>{style.recommendationCount}</td>
                    <td>{formatDate(style.updatedAt)}</td>
                    <td className="admin-col-actions">
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => openModal("style", style)}
                          aria-label={`Edit ${style.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          onClick={() => requestDelete("style", style)}
                          aria-label={`Delete ${style.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {styles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="admin-empty">
                      No styles in this section yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        ) : null}

        {!loading && tab === "recommendations" ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Style</th>
                  <th>Face shape</th>
                  <th>Recommendation ID</th>
                  <th>Order</th>
                  <th>Updated</th>
                  <th className="admin-col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleRecommendations.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.styleName}</strong>
                      <small>{item.styleType}</small>
                    </td>
                    <td>{item.faceShapeName}</td>
                    <td>
                      <code>{item.recommendationId}</code>
                    </td>
                    <td>{item.sortOrder}</td>
                    <td>{formatDate(item.updatedAt)}</td>
                    <td className="admin-col-actions">
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => openModal("recommendation", item)}
                          aria-label={`Edit ${item.recommendationId}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          onClick={() => requestDelete("recommendation", item)}
                          aria-label={`Delete ${item.recommendationId}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {visibleRecommendations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="admin-empty">
                      No recommendations for this type yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {modal?.kind === "shape" ? (
        <AdminModal
          title={modal.item ? "Edit face shape" : "New face shape"}
          description="Changes are reflected in the public face shape selector."
          onClose={closeModal}
          busy={saving}
        >
          <FaceShapeForm
            item={modal.item}
            busy={saving}
            error={formError}
            onCancel={closeModal}
            onSubmit={handleSave}
          />
        </AdminModal>
      ) : null}

      {modal?.kind === "style" ? (
        <AdminModal
          title={modal.item ? `Edit ${modal.item.name}` : "New style"}
          description="Update public card copy, access tier, and imagery."
          onClose={closeModal}
          busy={saving}
          wide
        >
          <StyleForm
            item={modal.item}
            styleType={modal.item?.styleType || modal.type || type}
            busy={saving}
            error={formError}
            onCancel={closeModal}
            onSubmit={handleSave}
          />
        </AdminModal>
      ) : null}

      {modal?.kind === "recommendation" ? (
        <AdminModal
          title={
            modal.item ? "Edit recommendation" : "New recommendation"
          }
          description="Recommendations connect one style to one face shape card."
          onClose={closeModal}
          busy={saving}
          wide
        >
          <RecommendationForm
            item={modal.item}
            styleType={modal.item?.styleType || recType}
            styles={
              modal.item?.styleType === "beard" ||
              (!modal.item && recType === "beard")
                ? data.beards
                : data.hairstyles
            }
            shapes={shapes}
            busy={saving}
            error={formError}
            onCancel={closeModal}
            onSubmit={handleSave}
          />
        </AdminModal>
      ) : null}

      {deleting ? (
        <AdminModal
          title="Delete item?"
          description="This action cannot be undone."
          onClose={() => {
            if (!saving) setDeleting(null);
          }}
          busy={saving}
        >
          {deleteError ? (
            <div className="admin-form-error">{deleteError}</div>
          ) : null}
          <p className="admin-confirm-copy">
            Delete{" "}
            <strong>
              {deleting.kind === "recommendation"
                ? deleting.item.recommendationId
                : deleting.item.name}
            </strong>
            ?
          </p>
          <div className="admin-modal-actions">
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={() => setDeleting(null)}
              disabled={saving}
            >
              Keep item
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={confirmDelete}
              disabled={saving}
            >
              {saving ? <Loader2 className="admin-spin" size={16} /> : null}
              Delete
            </button>
          </div>
        </AdminModal>
      ) : null}

      {toast ? (
        <div
          className={`admin-toast${
            toast.type === "error" ? " admin-toast--error" : ""
          }`}
          role="status"
        >
          {toast.message}
        </div>
      ) : null}
    </main>
  );
}
