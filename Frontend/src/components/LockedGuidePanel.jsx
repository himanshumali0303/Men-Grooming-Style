import React from "react";
import { Lock, ShieldCheck, Sparkles } from "lucide-react";
import { usePremium } from "../context/PremiumContext.jsx";

export default function LockedGuidePanel({
  access,
  title = "Unlock the complete barber guide",
  description = "The full cut details, barber instructions, side and back references, and printable guide are included in this premium face-shape pack.",
}) {
  const { openUpgrade } = usePremium();

  if (access?.state !== "locked") return null;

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
        <p className="premium-lock-assurance">
          <ShieldCheck size={15} aria-hidden="true" />
          Access is verified securely on our server after checkout.
        </p>
      </div>
      <button
        type="button"
        className="premium-unlock-btn"
        onClick={() => openUpgrade(access.packId)}
      >
        Unlock premium guide
      </button>
    </section>
  );
}
