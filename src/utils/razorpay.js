const RAZORPAY_SCRIPT_ID = "razorpay-checkout-script";
const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
const SCRIPT_TIMEOUT_MS = 15000;

let scriptPromise = null;

export function loadRazorpayScript() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.reject(
      new Error("Razorpay checkout is only available in the browser."),
    );
  }
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    let script = document.getElementById(RAZORPAY_SCRIPT_ID);
    let settled = false;

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      script?.removeEventListener("load", handleLoad);
      script?.removeEventListener("error", handleError);
    };

    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      cleanup();
      callback(value);
    };

    const handleLoad = () => {
      if (!window.Razorpay) {
        script.dataset.razorpayStatus = "failed";
        finish(
          reject,
          new Error(
            "Razorpay Checkout loaded without initializing. Disable any script blockers and try again.",
          ),
        );
        return;
      }
      script.dataset.razorpayStatus = "loaded";
      finish(resolve, window.Razorpay);
    };

    const handleError = () => {
      if (script) script.dataset.razorpayStatus = "failed";
      finish(
        reject,
        new Error(
          "Razorpay Checkout could not be loaded. Check your connection and try again.",
        ),
      );
    };

    if (script?.dataset.razorpayStatus === "failed") {
      script.remove();
      script = null;
    }

    if (!script) {
      script = document.createElement("script");
      script.id = RAZORPAY_SCRIPT_ID;
      script.src = RAZORPAY_SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }

    const timeoutId = window.setTimeout(() => {
      finish(
        reject,
        new Error(
          "Razorpay Checkout is taking too long to load. Check your connection and try again.",
        ),
      );
    }, SCRIPT_TIMEOUT_MS);

    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });
  }).finally(() => {
    scriptPromise = null;
  });

  return scriptPromise;
}
