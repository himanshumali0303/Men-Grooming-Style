import React from "react";
import { Check, Lock } from "lucide-react";

const BADGES = {
  free: {
    compact: "Free",
    full: "Free guide",
    title: "Free guide",
    icon: Check,
  },
  owned: {
    compact: "Unlocked",
    full: "Unlocked guide",
    title: "Unlocked guide",
    icon: Check,
  },
  locked: {
    compact: "Premium",
    full: "Premium guide",
    title: "Premium guide",
    icon: Lock,
  },
};

export default function AccessBadge({ access, compact = false }) {
  const badge = BADGES[access?.state];
  if (!badge) return null;

  const Icon = badge.icon;
  return (
    <span
      className={`access-badge access-badge--${access.state}${
        compact ? " access-badge--compact" : ""
      }`}
      title={badge.title}
    >
      <Icon size={compact ? 11 : 12} aria-hidden="true" />
      {compact ? badge.compact : badge.full}
    </span>
  );
}
