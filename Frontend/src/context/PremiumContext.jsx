import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext.jsx";
import { apiRequest } from "../lib/api.js";

const PremiumContext = createContext(null);
const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
let razorpayScriptPromise = null;

function loadRazorpayScript() {
  if (typeof window !== "undefined" && window.Razorpay) {
    return Promise.resolve();
  }
  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = RAZORPAY_SCRIPT;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        razorpayScriptPromise = null;
        reject(
          new Error(
            "Razorpay checkout could not be loaded. Check your connection and try again.",
          ),
        );
      };
      document.head.appendChild(script);
    });
  }
  return razorpayScriptPromise;
}

function createIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function PremiumProvider({ children }) {
  const {
    user,
    entitlements,
    accountOpen,
    openAccount,
    refreshEntitlements,
  } = useAuth();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [packs, setPacks] = useState([]);
  const [packsLoading, setPacksLoading] = useState(false);
  const [packsError, setPacksError] = useState("");
  const [preferredPackId, setPreferredPackId] = useState(null);
  const [busyPackId, setBusyPackId] = useState(null);
  const [paymentError, setPaymentError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const pendingAuthUpgrade = useRef(false);

  const loadPacks = useCallback(async () => {
    setPacksLoading(true);
    setPacksError("");
    try {
      const data = await apiRequest("/premium/packs", { auth: false });
      setPacks(Array.isArray(data?.results) ? data.results : []);
    } catch (error) {
      setPacksError(
        error?.message || "Premium packs could not be loaded right now.",
      );
    } finally {
      setPacksLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && pendingAuthUpgrade.current) {
      pendingAuthUpgrade.current = false;
      setUpgradeOpen(true);
      return;
    }
    if (!user && pendingAuthUpgrade.current && !accountOpen) {
      pendingAuthUpgrade.current = false;
    }
    if (!user) {
      setUpgradeOpen(false);
    }
  }, [user, accountOpen]);

  useEffect(() => {
    if (!upgradeOpen) return;
    loadPacks();
  }, [upgradeOpen, loadPacks]);

  useEffect(() => {
    if (!upgradeOpen) {
      setPaymentError("");
      setSuccessMessage("");
    }
  }, [upgradeOpen]);

  const openUpgrade = useCallback(
    (packId = null) => {
      setPreferredPackId(packId || null);
      setPaymentError("");
      setSuccessMessage("");
      if (!user) {
        pendingAuthUpgrade.current = true;
        openAccount();
        return;
      }
      setUpgradeOpen(true);
    },
    [user, openAccount],
  );

  const closeUpgrade = useCallback(() => setUpgradeOpen(false), []);

  const purchasePack = useCallback(
    async (pack) => {
      if (!user) {
        openUpgrade(pack?.id || null);
        return;
      }

      setBusyPackId(pack.id);
      setPaymentError("");
      setSuccessMessage("");

      try {
        await loadRazorpayScript();
        const order = await apiRequest("/payments/razorpay/orders", {
          method: "POST",
          body: { packId: pack.id },
          headers: { "Idempotency-Key": createIdempotencyKey() },
        });

        if (!order?.razorpayKeyId || !order?.razorpayOrderId) {
          throw new Error(
            "Razorpay is not configured on the server yet. Please try again later.",
          );
        }

        const result = await new Promise((resolve, reject) => {
          let settled = false;
          const finish = (callback, value) => {
            if (settled) return;
            settled = true;
            callback(value);
          };

          const checkout = new window.Razorpay({
            key: order.razorpayKeyId,
            amount: order.amount,
            currency: order.currency,
            name: "StyleMyLook",
            description: pack.name,
            order_id: order.razorpayOrderId,
            prefill: {
              email: user.email || "",
              name: user.displayName || "",
            },
            theme: { color: "#a9825b" },
            handler: async (response) => {
              try {
                await apiRequest("/payments/razorpay/verify", {
                  method: "POST",
                  body: {
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                  },
                });
                try {
                  await refreshEntitlements();
                } catch {}
                finish(resolve, { verified: true });
              } catch (error) {
                finish(reject, error);
              }
            },
            modal: {
              ondismiss: () => finish(resolve, { verified: false }),
            },
          });

          checkout.on("payment.failed", (response) => {
            finish(
              reject,
              new Error(
                response?.error?.description ||
                  "The payment could not be completed. Please try again.",
              ),
            );
          });

          checkout.open();
        });

        if (result?.verified) {
          setSuccessMessage(
            "Payment verified. Your premium guides are now unlocked.",
          );
        }
      } catch (error) {
        setPaymentError(
          error?.message || "The payment could not be completed. Please try again.",
        );
      } finally {
        setBusyPackId(null);
      }
    },
    [user, openUpgrade, refreshEntitlements],
  );

  const ownedPackIds = useMemo(
    () =>
      new Set(
        entitlements
          .filter((entitlement) => entitlement.status === "active")
          .map((entitlement) => entitlement.packId),
      ),
    [entitlements],
  );

  const value = useMemo(
    () => ({
      upgradeOpen,
      packs,
      packsLoading,
      packsError,
      preferredPackId,
      busyPackId,
      paymentError,
      successMessage,
      ownedPackIds,
      openUpgrade,
      closeUpgrade,
      purchasePack,
      reloadPacks: loadPacks,
    }),
    [
      upgradeOpen,
      packs,
      packsLoading,
      packsError,
      preferredPackId,
      busyPackId,
      paymentError,
      successMessage,
      ownedPackIds,
      openUpgrade,
      closeUpgrade,
      purchasePack,
      loadPacks,
    ],
  );

  return (
    <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>
  );
}

export function usePremium() {
  const context = useContext(PremiumContext);
  if (!context) {
    throw new Error("usePremium must be used inside PremiumProvider");
  }
  return context;
}
