import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CreditCard,
  LoaderCircle,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { usePremium } from "../context/PremiumContext.jsx";

export default function LockedGuidePanel({
  access,
  title = "Unlock the complete barber guide",
  description = "This face-shape card includes the full cut details, barber instructions, protected reference views, and printable guide.",
}) {
  const { unlockCard, busyCardId, paymentError, successMessage } = usePremium();
  const [open, setOpen] = useState(true);
  const checkoutStarted = useRef(false);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (access?.state !== "locked") return undefined;
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => {
      if (event.key === "Escape") close();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [access?.state, open, close]);

  useEffect(() => {
    if (checkoutStarted.current && paymentError) setOpen(true);
  }, [paymentError]);

  if (access?.state !== "locked") return null;

  const priceLabel = access?.price?.display;
  const unlockLabel = priceLabel
    ? `Pay now · ${priceLabel}`
    : "Pay now";
  const busy = Boolean(busyCardId) && busyCardId === access?.recommendationId;

  const handleUnlock = () => {
    checkoutStarted.current = true;
    unlockCard(
      {
        recommendationId: access.recommendationId,
        type: access.styleType,
        name: access.name,
        price: access.price,
      },
      {
        onCheckoutOpen: () => setOpen(false),
      },
    );
  };

  if (!open) {
    return (
      <button
        type="button"
        className="premium-lock-reopen"
        onClick={() => setOpen(true)}
      >
        <Lock size={15} aria-hidden="true" />
        {priceLabel ? `Unlock this guide · ${priceLabel}` : "Unlock this guide"}
      </button>
    );
  }

  return (
    <div
      className="sml-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        className="sml-modal premium-unlock-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="premium-unlock-title"
      >
        <button
          type="button"
          className="sml-modal-close"
          onClick={close}
          aria-label="Close unlock dialog"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <header className="sml-modal-head">
          <span className="sml-modal-icon" aria-hidden="true">
            <Lock size={20} />
          </span>
          <div>
            <span className="sml-modal-eyebrow">
              <Sparkles size={13} aria-hidden="true" />
              Premium guide
            </span>
            <h2 id="premium-unlock-title">{title}</h2>
            <p>{description}</p>
          </div>
        </header>

        <div className="premium-unlock-card">
          <div>
            <strong>{access?.name || "Premium guide"}</strong>
            <span>
              {access?.styleType === "beard" ? "Beard guide" : "Hairstyle guide"}
              {access?.faceShape ? ` · ${access.faceShape} face shape` : ""}
            </span>
          </div>
          <strong>{priceLabel || "Price confirmed at checkout"}</strong>
        </div>

        {paymentError && (
          <p className="sml-form-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" />
            {paymentError}
          </p>
        )}
        {successMessage && (
          <p className="sml-form-success" role="status">
            <Check size={15} aria-hidden="true" />
            {successMessage}
          </p>
        )}

        <button
          type="button"
          className="premium-unlock-btn premium-unlock-btn--modal"
          onClick={handleUnlock}
          disabled={busy}
        >
          {busy ? (
            <>
              <LoaderCircle size={15} className="sml-spin" aria-hidden="true" />
              Preparing secure checkout...
            </>
          ) : (
            <>
              <CreditCard size={16} aria-hidden="true" />
              {unlockLabel}
            </>
          )}
        </button>

        <button
          type="button"
          className="premium-buy-later"
          onClick={close}
          disabled={busy}
        >
          Buy later
        </button>

        <p className="sml-modal-note">
          <ShieldCheck size={14} aria-hidden="true" />
          This purchase unlocks only this face-shape card. Razorpay checkout
          opens only after the payment script and order are ready.
        </p>
      </div>
    </div>
  );
}
