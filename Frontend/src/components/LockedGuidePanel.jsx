import React, { useEffect, useMemo, useRef } from "react";
import {
  AlertCircle,
  Check,
  LoaderCircle,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { usePremium } from "../context/PremiumContext.jsx";
import { FACE_SHAPE_LABELS } from "../utils/catalog.js";

export default function LockedGuidePanel({
  access,
  faceShape,
  title = "Unlock the complete barber guide",
  description = "The full cut details, barber instructions, side and back references, and printable guide are included in this premium face-shape pack.",
}) {
  const {
    packs,
    packsLoading,
    packsError,
    loadPacks,
    unlockPack,
    busyPackId,
    paymentError,
    successMessage,
  } = usePremium();
  const packsRequested = useRef(false);

  useEffect(() => {
    if (
      access?.state !== "locked" ||
      packs.length > 0 ||
      packsLoading ||
      packsRequested.current
    ) {
      return;
    }
    packsRequested.current = true;
    loadPacks();
  }, [access?.state, packs.length, packsLoading, loadPacks]);

  const pack = useMemo(
    () =>
      packs.find(
        (item) => item.id === access?.packId || item.slug === access?.packId,
      ) || null,
    [packs, access?.packId],
  );

  if (access?.state !== "locked") return null;

  const packShape =
    !faceShape && Array.isArray(pack?.faceShapes) && pack.faceShapes.length === 1
      ? pack.faceShapes[0]
      : faceShape;
  const shapeLabel = FACE_SHAPE_LABELS[packShape] || packShape || "";
  const unlockLabel = shapeLabel ? `Unlock ${shapeLabel} Pack` : "Unlock Pack";
  const busy = Boolean(busyPackId) && (!pack || busyPackId === pack.id);

  const retryPacks = () => {
    packsRequested.current = true;
    loadPacks();
  };

  return (
    <section className="premium-lock-panel" aria-labelledby="premium-lock-title">
      <span className="premium-lock-icon" aria-hidden="true">
        <Lock size={22} />
      </span>
      <div className="premium-lock-copy">
        <span className="premium-lock-eyebrow">
          <Sparkles size={13} aria-hidden="true" />
          Premium guide
        </span>
        <h2 id="premium-lock-title">{title}</h2>
        <p>{description}</p>

        <div className="premium-lock-pack">
          {packsLoading && !pack ? (
            <span>Loading pack details...</span>
          ) : pack ? (
            <>
              <span>{pack.name}</span>
              {pack.price?.display && (
                <strong>{pack.price.display}</strong>
              )}
            </>
          ) : packsError ? (
            <span>
              Pack details are unavailable.{" "}
              <button
                type="button"
                className="premium-lock-retry"
                onClick={retryPacks}
              >
                <RefreshCw size={12} aria-hidden="true" />
                Retry
              </button>
            </span>
          ) : (
            <span>Premium face-shape pack</span>
          )}
        </div>

        {paymentError && (
          <p className="premium-lock-status premium-lock-status--error" role="alert">
            <AlertCircle size={14} aria-hidden="true" />
            {paymentError}
          </p>
        )}
        {successMessage && (
          <p
            className="premium-lock-status premium-lock-status--success"
            role="status"
          >
            <Check size={14} aria-hidden="true" />
            {successMessage}
          </p>
        )}

        <p className="premium-lock-assurance">
          <ShieldCheck size={15} aria-hidden="true" />
          Access is verified securely on our server after checkout.
        </p>
      </div>
      <button
        type="button"
        className="premium-unlock-btn"
        onClick={() => unlockPack(access.packId)}
        disabled={busy}
      >
        {busy ? (
          <>
            <LoaderCircle size={15} className="sml-spin" aria-hidden="true" />
            Opening checkout...
          </>
        ) : (
          unlockLabel
        )}
      </button>
    </section>
  );
}
