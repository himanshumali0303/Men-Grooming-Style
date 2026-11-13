import React, { useCallback, useEffect, useMemo } from "react";
import {
  AlertCircle,
  Check,
  CreditCard,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { usePremium } from "../context/PremiumContext.jsx";
import { FACE_SHAPE_LABELS } from "../utils/catalog.js";

function formatShapes(shapes) {
  if (!Array.isArray(shapes) || shapes.length === 0) return "All face shapes";
  return shapes
    .map((shape) => FACE_SHAPE_LABELS[shape] || shape)
    .join(", ");
}

export default function PremiumDialog() {
  const { user } = useAuth();
  const {
    upgradeOpen,
    packs,
    packsLoading,
    packsError,
    preferredPackId,
    busyPackId,
    paymentError,
    successMessage,
    ownedPackIds,
    closeUpgrade,
    openUpgrade,
    purchasePack,
    reloadPacks,
  } = usePremium();

  const orderedPacks = useMemo(() => {
    const next = [...packs];
    next.sort((left, right) => {
      if (left.id === preferredPackId) return -1;
      if (right.id === preferredPackId) return 1;
      return left.name.localeCompare(right.name);
    });
    return next;
  }, [packs, preferredPackId]);

  const handleEscape = useCallback(
    (event) => {
      if (event.key === "Escape") closeUpgrade();
    },
    [closeUpgrade],
  );

  useEffect(() => {
    if (!upgradeOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [upgradeOpen, handleEscape]);

  if (!upgradeOpen) return null;

  return (
    <div
      className="sml-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeUpgrade();
      }}
    >
      <div
        className="sml-modal sml-modal--premium"
        role="dialog"
        aria-modal="true"
        aria-labelledby="premium-dialog-title"
      >
        <button
          type="button"
          className="sml-modal-close"
          onClick={closeUpgrade}
          aria-label="Close premium packs dialog"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <header className="sml-modal-head">
          <span className="sml-modal-icon" aria-hidden="true">
            <Sparkles size={20} />
          </span>
          <div>
            <span className="sml-modal-eyebrow">Premium grooming guides</span>
            <h2 id="premium-dialog-title">Unlock your face-shape pack</h2>
            <p>
              Get complete barber instructions, all-angle references, and
              printable guides for the face shapes you own.
            </p>
          </div>
        </header>

        {!user ? (
          <div className="premium-signin-prompt">
            <ShieldCheck size={20} aria-hidden="true" />
            <div>
              <h3>Sign in to purchase</h3>
              <p>
                Free guides stay available without an account. A secure account
                is required so your purchase can be verified.
              </p>
            </div>
            <button
              type="button"
              className="sml-btn sml-btn--primary"
              onClick={() => {
                closeUpgrade();
                openUpgrade(preferredPackId);
              }}
            >
              Sign in
            </button>
          </div>
        ) : null}

        {successMessage && (
          <div className="sml-form-success" role="status">
            <Check size={17} aria-hidden="true" />
            {successMessage}
          </div>
        )}
        {paymentError && (
          <div className="sml-form-error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            {paymentError}
          </div>
        )}

        {packsLoading ? (
          <div className="api-state api-state--loading" role="status">
            <span className="api-spinner" aria-hidden="true" />
            Loading premium packs...
          </div>
        ) : packsError ? (
          <div className="api-state api-state--error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{packsError}</span>
            <button type="button" className="api-retry" onClick={reloadPacks}>
              <RefreshCw size={14} aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : packs.length === 0 ? (
          <div className="premium-empty">
            <ShieldCheck size={24} aria-hidden="true" />
            <h3>No premium packs are available yet</h3>
            <p>
              Paid packs have not been configured. Free guides continue to work
              normally, and premium access will appear here once packs are
              published.
            </p>
          </div>
        ) : (
          <div className="premium-pack-list">
            {orderedPacks.map((pack) => {
              const owned = ownedPackIds.has(pack.id || pack.slug);
              const preferred = pack.id === preferredPackId;
              const busy = busyPackId === pack.id;

              return (
                <article
                  className={`premium-pack${preferred ? " is-preferred" : ""}`}
                  key={pack.id || pack.slug}
                >
                  <div className="premium-pack-top">
                    <div>
                      {preferred && (
                        <span className="premium-pack-recommended">
                          Recommended for this guide
                        </span>
                      )}
                      <h3>{pack.name}</h3>
                      {pack.description && <p>{pack.description}</p>}
                    </div>
                    <strong className="premium-pack-price">
                      {pack.price?.display ||
                        `${pack.price?.currency || ""} ${pack.price?.amount || ""}`}
                    </strong>
                  </div>

                  <div className="premium-pack-meta">
                    <span>{formatShapes(pack.faceShapes)}</span>
                    {Array.isArray(pack.includes) && pack.includes.length > 0 && (
                      <span>{pack.includes.length} inclusions</span>
                    )}
                  </div>

                  {Array.isArray(pack.includes) && pack.includes.length > 0 && (
                    <ul className="premium-pack-includes">
                      {pack.includes.map((item) => (
                        <li key={item}>
                          <Check size={13} aria-hidden="true" />
                          {item.replaceAll("-", " ")}
                        </li>
                      ))}
                    </ul>
                  )}

                  <button
                    type="button"
                    className="sml-btn sml-btn--primary sml-btn--block"
                    disabled={owned || busy || !user}
                    onClick={() => purchasePack(pack)}
                  >
                    {owned ? (
                      <>
                        <Check size={16} aria-hidden="true" />
                        Already owned
                      </>
                    ) : busy ? (
                      <>
                        <LoaderCircle
                          size={16}
                          className="sml-spin"
                          aria-hidden="true"
                        />
                        Confirming payment...
                      </>
                    ) : (
                      <>
                        <CreditCard size={16} aria-hidden="true" />
                        Unlock pack
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        )}

        <p className="sml-modal-note">
          <ShieldCheck size={14} aria-hidden="true" />
          Payments are processed by Razorpay. Premium access is granted only
          after server-side verification.
        </p>
      </div>
    </div>
  );
}
