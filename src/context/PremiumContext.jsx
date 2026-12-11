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
import { loadRazorpayScript } from "../utils/razorpay.js";

const PremiumContext = createContext(null);

function createIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function PremiumProvider({ children }) {
  const { user, accountOpen, openAccount, refreshEntitlements } = useAuth();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [packs, setPacks] = useState([]);
  const [packsLoading, setPacksLoading] = useState(false);
  const [packsError, setPacksError] = useState("");
  const [busyCardId, setBusyCardId] = useState(null);
  const [paymentError, setPaymentError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const pendingAuthUpgrade = useRef(false);
  const pendingPurchaseCard = useRef(null);

  const loadPacks = useCallback(async () => {
    setPacksLoading(true);
    setPacksError("");
    try {
      const data = await apiRequest("/premium/packs", { auth: false });
      const results = Array.isArray(data?.results) ? data.results : [];
      setPacks(results);
      return results;
    } catch (error) {
      setPacksError(
        error?.message || "Premium packs could not be loaded right now.",
      );
      return [];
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
    if (!user && pendingPurchaseCard.current && !accountOpen) {
      pendingPurchaseCard.current = null;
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

  const openUpgrade = useCallback(() => {
    setPaymentError("");
    setSuccessMessage("");
    if (!user) {
      pendingAuthUpgrade.current = true;
      openAccount();
      return;
    }
    setUpgradeOpen(true);
  }, [user, openAccount]);

  const closeUpgrade = useCallback(() => setUpgradeOpen(false), []);

  const purchaseCard = useCallback(
    async (card, options = {}) => {
      const recommendationId = card?.recommendationId;
      const styleType = card?.type || card?.styleType;
      if (!recommendationId || !styleType) {
        setPaymentError(
          "This guide could not be identified. Refresh the page and try again.",
        );
        return;
      }
      if (!user) {
        pendingPurchaseCard.current = { card, options };
        openAccount();
        return;
      }

      setBusyCardId(recommendationId);
      setPaymentError("");
      setSuccessMessage("");

      try {
        const RazorpayCheckout = await loadRazorpayScript();
        const order = await apiRequest("/payments/razorpay/orders", {
          method: "POST",
          body: { recommendationId, type: styleType },
          headers: { "Idempotency-Key": createIdempotencyKey() },
        });

        const checkoutKey =
          order?.razorpayKeyId || import.meta.env.VITE_RAZORPAY_KEY_ID || "";
        if (!checkoutKey || !order?.razorpayOrderId) {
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

          const checkout = new RazorpayCheckout({
            key: checkoutKey,
            amount: order.amount,
            currency: order.currency,
            name: "StyleMyLook",
            description: card.name || "Premium barber guide",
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

          options.onCheckoutOpen?.();
          checkout.open();
        });

        if (result?.verified) {
          setSuccessMessage(
            "Payment verified. This guide is now unlocked.",
          );
        } else {
          setPaymentError(
            "Checkout was closed before the payment was completed. You can try again whenever you are ready.",
          );
        }
      } catch (error) {
        if (error?.status === 409) {
          try {
            await refreshEntitlements();
          } catch {}
          setSuccessMessage(
            "This guide is already unlocked on your account. Refreshing access.",
          );
          return;
        }
        setPaymentError(
          error?.message || "The payment could not be completed. Please try again.",
        );
      } finally {
        setBusyCardId(null);
      }
    },
    [user, openAccount, refreshEntitlements],
  );

  const unlockCard = useCallback(
    async (card, options = {}) => {
      setPaymentError("");
      setSuccessMessage("");
      if (!card?.recommendationId) {
        setPaymentError(
          "This guide cannot be purchased yet. Please choose another premium card.",
        );
        return;
      }
      if (!user) {
        pendingPurchaseCard.current = { card, options };
        openAccount();
        return;
      }
      await purchaseCard(card, options);
    },
    [user, openAccount, purchaseCard],
  );

  useEffect(() => {
    if (!user || !pendingPurchaseCard.current) return;
    const pending = pendingPurchaseCard.current;
    pendingPurchaseCard.current = null;
    purchaseCard(pending.card, pending.options);
  }, [user, purchaseCard]);

  const value = useMemo(
    () => ({
      upgradeOpen,
      packs,
      packsLoading,
      packsError,
      busyCardId,
      paymentError,
      successMessage,
      openUpgrade,
      closeUpgrade,
      purchaseCard,
      unlockCard,
      reloadPacks: loadPacks,
    }),
    [
      upgradeOpen,
      packs,
      packsLoading,
      packsError,
      busyCardId,
      paymentError,
      successMessage,
      openUpgrade,
      closeUpgrade,
      purchaseCard,
      unlockCard,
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
