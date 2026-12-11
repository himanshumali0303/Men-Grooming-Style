import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export function LoadingState({ label = "Loading..." }) {
  return (
    <div className="api-state api-state--loading" role="status">
      <span className="api-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({
  message = "Something went wrong. Please try again.",
  onRetry,
}) {
  return (
    <div className="api-state api-state--error" role="alert">
      <AlertTriangle size={18} aria-hidden="true" />
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="api-retry" onClick={onRetry}>
          <RefreshCw size={14} aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}
