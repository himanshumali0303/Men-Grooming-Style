import React from "react";
import useSiteAssets from "../hooks/useSiteAssets.js";
import "../styles/brand-loader.css";

export default function BrandLoader({
  variant = "inline",
  label = "Grooming Your Experience",
  className = "",
}) {
  const { assets } = useSiteAssets();
  const mark = assets["site.loader"]?.imageUrl;

  return (
    <div
      className={`brand-loader brand-loader--${variant}${
        className ? ` ${className}` : ""
      }`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="brand-loader-mark-wrap" aria-hidden="true">
        <span className="brand-loader-ring" />
        {mark && <img className="brand-loader-mark" src={mark} alt="" />}
        <span className="brand-loader-shine" />
      </div>
      <div className="brand-loader-copy">
        <span className="brand-loader-label">{label}</span>
        <span className="brand-loader-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </div>
    </div>
  );
}
