function waitForImages(documentRef, timeoutMs = 6000) {
  const images = Array.from(documentRef?.images || []);
  const pending = images
    .filter((image) => !image.complete)
    .map(
      (image) =>
        new Promise((resolve) => {
          image.addEventListener("load", resolve, { once: true });
          image.addEventListener("error", resolve, { once: true });
        }),
    );

  if (pending.length === 0) return Promise.resolve();

  return Promise.race([
    Promise.all(pending),
    new Promise((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}

function printWhenReady(targetWindow) {
  const trigger = () => {
    waitForImages(targetWindow.document).finally(() => {
      targetWindow.focus();
      targetWindow.print();
    });
  };

  if (targetWindow.document.readyState === "complete") {
    window.setTimeout(trigger, 80);
    return;
  }

  targetWindow.addEventListener("load", trigger, { once: true });
  window.setTimeout(trigger, 200);
}

export default function printHtml(html) {
  const preview = window.open("", "_blank", "width=920,height=760");
  if (preview) {
    preview.document.open();
    preview.document.write(html);
    preview.document.close();
    printWhenReady(preview);
    return true;
  }

  try {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.position = "fixed";
    frame.style.right = "0";
    frame.style.bottom = "0";
    frame.style.width = "0";
    frame.style.height = "0";
    frame.style.border = "0";
    document.body.appendChild(frame);
    const frameWindow = frame.contentWindow;
    if (!frameWindow) {
      frame.remove();
      return false;
    }
    frameWindow.document.open();
    frameWindow.document.write(html);
    frameWindow.document.close();
    printWhenReady(frameWindow);
    window.setTimeout(() => frame.remove(), 10000);
    return true;
  } catch {
    return false;
  }
}
