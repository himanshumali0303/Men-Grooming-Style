import React, { useEffect, useState } from "react";
import { LogOut, ShieldCheck, Sparkles, UserRound, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { usePremium } from "../context/PremiumContext.jsx";

function entitlementLabel(entitlement) {
  if (!entitlement.recommendationId) {
    return entitlement.packId;
  }
  return entitlement.recommendationId
    .replace(/^(hair|beard)-[a-z]+-/, "")
    .replaceAll("-", " ");
}

export default function AuthDialog() {
  const {
    user,
    entitlements,
    accountOpen,
    login,
    register,
    logout,
    closeAccount,
  } = useAuth();
  const { openUpgrade } = usePremium();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [logoutBusy, setLogoutBusy] = useState(false);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeAccount();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [accountOpen, closeAccount]);

  useEffect(() => {
    if (!accountOpen) {
      setError("");
      setBusy(false);
    }
  }, [accountOpen]);

  if (!accountOpen) return null;

  const activeEntitlements = entitlements.filter(
    (entitlement) =>
      entitlement.status === "active" && entitlement.recommendationId,
  );

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "register") {
        await register({ email, password, displayName });
        setPassword("");
      } else {
        await login({ email, password });
        setPassword("");
      }
    } catch (caught) {
      setError(caught?.message || "Sign in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setLogoutBusy(true);
    try {
      await logout();
    } finally {
      setLogoutBusy(false);
    }
  };

  return (
    <div
      className="sml-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeAccount();
      }}
    >
      <div
        className="sml-modal sml-modal--account"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
      >
        <button
          type="button"
          className="sml-modal-close"
          onClick={closeAccount}
          aria-label="Close account dialog"
        >
          <X size={18} aria-hidden="true" />
        </button>

        {user ? (
          <>
            <header className="sml-modal-head">
              <span className="sml-modal-icon" aria-hidden="true">
                <UserRound size={20} />
              </span>
              <div>
                <span className="sml-modal-eyebrow">Your account</span>
                <h2 id="account-dialog-title">
                  {user.displayName || user.email}
                </h2>
                <p>{user.email}</p>
              </div>
            </header>

            <div className="account-summary">
              <div className="account-summary-row">
                <span>Account status</span>
                <strong>Signed in</strong>
              </div>
              <div className="account-summary-row">
                <span>Premium cards</span>
                <strong>
                  {activeEntitlements.length > 0
                    ? `${activeEntitlements.length} unlocked`
                    : "None unlocked yet"}
                </strong>
              </div>
            </div>

            {activeEntitlements.length > 0 ? (
              <ul className="account-entitlements">
                {activeEntitlements.map((entitlement) => (
                  <li
                    key={
                      entitlement.id ||
                      `${entitlement.recommendationId}-${entitlement.styleType}`
                    }
                  >
                    <ShieldCheck size={15} aria-hidden="true" />
                    <div>
                      <strong>{entitlementLabel(entitlement)}</strong>
                      <span>
                        {entitlement.styleType === "beard"
                          ? "Beard guide"
                          : "Hairstyle guide"}{" "}
                        · one face-shape card
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="account-actions">
              <button
                type="button"
                className="sml-btn sml-btn--primary"
                onClick={() => {
                  closeAccount();
                  openUpgrade();
                }}
              >
                <Sparkles size={16} aria-hidden="true" />
                How premium cards work
              </button>
              <button
                type="button"
                className="sml-btn sml-btn--ghost"
                onClick={handleLogout}
                disabled={logoutBusy}
              >
                <LogOut size={16} aria-hidden="true" />
                {logoutBusy ? "Signing out..." : "Sign out"}
              </button>
            </div>
          </>
        ) : (
          <>
            <header className="sml-modal-head">
              <span className="sml-modal-icon" aria-hidden="true">
                <UserRound size={20} />
              </span>
              <div>
                <span className="sml-modal-eyebrow">StyleMyLook account</span>
                <h2 id="account-dialog-title">
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </h2>
                <p>
                  Sign in to purchase premium guides. Free browsing and saved
                  guides stay available without an account.
                </p>
              </div>
            </header>

            <div className="auth-tabs" role="tablist" aria-label="Account access">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={mode === "login" ? "is-active" : ""}
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                className={mode === "register" ? "is-active" : ""}
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
              >
                Create account
              </button>
            </div>

            <form className="auth-form" onSubmit={submit}>
              {mode === "register" && (
                <label className="sml-field">
                  <span>Name</span>
                  <input
                    type="text"
                    name="displayName"
                    autoComplete="name"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    placeholder="Optional"
                    maxLength={120}
                  />
                </label>
              )}
              <label className="sml-field">
                <span>Email</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <label className="sml-field">
                <span>Password</span>
                <input
                  type="password"
                  name="password"
                  autoComplete={
                    mode === "register" ? "new-password" : "current-password"
                  }
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  minLength={8}
                />
              </label>

              {error && (
                <p className="sml-form-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="sml-btn sml-btn--primary sml-btn--block"
                disabled={busy}
              >
                {busy
                  ? "Please wait..."
                  : mode === "login"
                    ? "Sign in"
                    : "Create account"}
              </button>
            </form>

            <p className="sml-modal-note">
              Your saved guides remain on this device. Only your account and
              premium entitlements are sent to StyleMyLook.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
