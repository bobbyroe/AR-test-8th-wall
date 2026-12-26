// Add ?debug to the URL to use. Press "s" to save the current frame as a PNG.
export default function getDebugPipeline({ hasWorldTracking = false } = {}) {
  const hud = document.createElement("pre");
  hud.style.cssText =
    "position:fixed;top:0;left:0;margin:0;padding:12px;z-index:10;pointer-events:none;color:#fff;background:#000a;font:14px/1.5 monospace";
  document.body.appendChild(hud);

  let status = "starting";
  let video = "?";
  const inView = new Set();
  let world = hasWorldTracking ? "starting" : "off";
  let numFound = 0;
  let needsSnapshot = false;

  function draw() {
    hud.textContent = `target: ${inView.size ? [...inView].join(", ") : status}\nfound:  ${numFound}x\nworld:  ${world}\ncamera: ${video}\n"s" saves a frame`;
  }
  draw();

  function setStatus(value) {
    status = value;
    draw();
  }

  window.addEventListener("keydown", (evt) => {
    if (evt.key === "s" && !evt.metaKey && !evt.ctrlKey) needsSnapshot = true;
  });

  function setVideoSize({ videoWidth, videoHeight }) {
    video = `${videoWidth}x${videoHeight}`;
    draw();
  }

  function onRender() {
    if (!needsSnapshot) return;
    needsSnapshot = false;
    // must be read in the same frame it was drawn
    const link = document.createElement("a");
    link.href = document.getElementById("camerafeed").toDataURL("image/png");
    link.download = "ar-frame.png";
    link.click();
  }

  return {
    name: "debug",
    onStart: setVideoSize,
    onVideoSizeChange: setVideoSize,
    onRender,
    listeners: [
      {
        event: "reality.trackingstatus",
        process: ({ detail }) => {
          if (!hasWorldTracking) return;
          world = `${detail.status} ${detail.reason}`;
          draw();
        },
      },
      { event: "reality.imageloading", process: () => setStatus("loading") },
      { event: "reality.imagescanning", process: () => setStatus("scanning") },
      {
        event: "reality.imagefound",
        process: ({ detail }) => {
          numFound += 1;
          inView.add(detail.name);
          setStatus("FOUND");
        },
      },
      {
        event: "reality.imagelost",
        process: ({ detail }) => {
          inView.delete(detail.name);
          setStatus("lost, scanning");
        },
      },
    ],
  };
}
