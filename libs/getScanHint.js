export default function getScanHint({ text = "Hold steady over the patch" } = {}) {
  const elem = document.createElement("div");
  elem.textContent = text;
  elem.style.cssText =
    "position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom, 0px) + 32px);transform:translateX(-50%);padding:10px 18px;border-radius:999px;color:#fff;background:#000a;font:16px/1.4 system-ui,sans-serif;white-space:nowrap;pointer-events:none;transition:opacity 0.3s;opacity:0";
  document.body.appendChild(elem);

  function setVisible(isVisible) {
    elem.style.opacity = isVisible ? 1 : 0;
  }

  return { setVisible };
}
