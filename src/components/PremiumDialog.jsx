import React, { useCallback, useEffect, useMemo } from "react";
import {
  AlertCircle,
  Check,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { usePremium } from "../context/PremiumContext.jsx";

const PREMIUM_STEPS = [
  {
    title: "Open a locked card",
    copy: "Premium hairstyle and beard cards show an orange Premium badge.",
  },
  {
    title: "Unlock that card only",
    copy: "The card price is set on the server for the selected face-shape recommendation.",
  },
  {
    title: "Keep the full guide",
    copy: "Protected side and back views, barber instructions, and printing become available.",
  },
];

export default function PremiumDialog() {
  const {
    upgradeOpen,
    packs,
    packsLoading,
    packsError,
    closeUpgrade,
    reloadPacks,
  } = usePremium();

  const lowestPrice = useMemo(() => {
    const prices = packs
      .map((pack) => pack.price)
      .filter((price) => price && Number.isFinite(price.amount));
    prices.sort((left, right) => left.amount - right.amount);
    return prices[0] || null;
  }, [packs]);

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
          aria-label="Close premium guide dialog"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <header className="sml-modal-head">
          <span className="sml-modal-icon" aria-hidden="true">
            <Sparkles size={20} />
          </span>
          <div>
            <span className="sml-modal-eyebrow">Premium grooming guides</span>
            <h2 id="premium-dialog-title">One card, one complete guide</h2>
            <p>
              Premium access is purchased per hairstyle or beard
              recommendation. Unlocking a card never unlocks another face shape
              or another style.
            </p>
          </div>
        </header>

        {packsError && (
          <div className="api-state api-state--error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{packsError}</span>
            <button type="button" className="api-retry" onClick={reloadPacks}>
              <RefreshCw size={14} aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        <div className="premium-signin-prompt">
          <ShieldCheck size={20} aria-hidden="true" />
          <div>
            <h3>How premium cards work</h3>
            <p>
              Open any card marked Premium to see its exact price and unlock
              prompt before checkout.
            </p>
          </div>
        </div>

        <ol className="premium-pack-list">
          {PREMIUM_STEPS.map((step) => (
            <li className="premium-pack" key={step.title}>
              <div className="premium-pack-top">
                <div>
                  <h3>
                    <Check size={15} aria-hidden="true" />
                    {step.title}
                  </h3>
                  <p>{step.copy}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>

        {packsLoading ? (
          <div className="api-state api-state--loading" role="status">
            <span className="api-spinner" aria-hidden="true" />
            Loading premium card pricing...
          </div>
        ) : (
          lowestPrice && (
            <p className="premium-lock-pack">
              <span>Premium cards from</span>
              <strong>{lowestPrice.display}</strong>
            </p>
          )
        )}

        <button
          type="button"
          className="sml-btn sml-btn--primary sml-btn--block"
          onClick={closeUpgrade}
        >
          <Sparkles size={16} aria-hidden="true" />
          Browse a locked card
        </button>

        <p className="sml-modal-note">
          <ShieldCheck size={14} aria-hidden="true" />
          Payments are processed by Razorpay. Access is granted only after
          server-side verification.
        </p>
      </div>
    </div>
  );
}
