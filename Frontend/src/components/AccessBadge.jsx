import React from "react";
import { Lock } from "lucide-react";

export default function AccessBadge({ access, compact = false }) {
  if (access?.state !== "locked") return null;

  return (
    <span
      className={`access-badge${compact ? " access-badge--compact" : ""}`}
      title="Premium guide"
    >
      <Lock size={compact ? 11 : 12} aria-hidden="true" />
      {compact ? "Premium" : "Premium guide"}
    </span>
  );
}
