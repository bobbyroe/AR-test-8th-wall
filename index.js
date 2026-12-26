import * as THREE from "three";
import getDebugPipeline from "./libs/getDebugPipeline.js";
import getTargetPipeline from "./libs/getTargetPipeline.js";

// XR8.Threejs.pipelineModule() looks for a global THREE
window.THREE = THREE;

// the same patch in different lighting, all aligned to share one anchor
const targetNames = ["patch", "patch-01", "patch-02", "patch-03"];

async function loadTarget(name) {
  const res = await fetch(`./image-targets/${name}.json`);
  return res.json();
}

async function main() {
  const imageTargetData = await Promise.all(targetNames.map(loadTarget));

  if (!window.XR8) {
    await new Promise((resolve) => {
      window.addEventListener("xrloaded", resolve, { once: true });
    });
  }

  // world tracking needs a phone's motion sensors, so desktops track the image only
  const hasWorldTracking = XR8.XrDevice.isDeviceBrowserCompatible({
    allowedDevices: XR8.XrConfig.device().MOBILE,
  });

  // must be configured before the pipeline modules are created
  XR8.XrController.configure({
    disableWorldTracking: !hasWorldTracking,
    imageTargetData,
  });

  XR8.addCameraPipelineModules([
    XR8.GlTextureRenderer.pipelineModule(),
    XR8.Threejs.pipelineModule(),
    XR8.XrController.pipelineModule(),
    XRExtras.FullWindowCanvas.pipelineModule(),
    XRExtras.Loading.pipelineModule(),
    XRExtras.RuntimeError.pipelineModule(),
    getTargetPipeline({ targetNames, isPersistent: hasWorldTracking }),
  ]);

  if (new URLSearchParams(window.location.search).has("debug")) {
    XR8.addCameraPipelineModule(getDebugPipeline({ hasWorldTracking }));
  }

  XR8.run({
    canvas: document.getElementById("camerafeed"),
    // ANY allows desktop webcams
    allowedDevices: XR8.XrConfig.device().ANY,
  });
}
main();
