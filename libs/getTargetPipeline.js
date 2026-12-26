import * as THREE from "three";
import getCameraBackdrop from "./getCameraBackdrop.js";
import getCameraEnvironment from "./getCameraEnvironment.js";
import getPatchShadow from "./getPatchShadow.js";
import getScanHint from "./getScanHint.js";
import getText from "./getText.js";

// Anchor space: 1 unit = height of the cropped target, +Z points out of the image
export default function getTargetPipeline({ targetNames = [], isPersistent = false } = {}) {
  const anchor = new THREE.Group();
  anchor.visible = false;

  const shadow = getPatchShadow();
  anchor.add(shadow.mesh);

  const text = getText();
  anchor.add(text.mesh);

  const hint = getScanHint();
  let backdrop = null;
  let environment = null;

  // Several targets can match the one patch, so follow a single target
  // until it's lost, then hand over to another that's still in view.
  const inView = new Map();
  let activeName = null;
  let hiddenTime = -Infinity;
  const replayDelay = 1000; // ms out of sight before the entrance plays again

  // With world tracking the patch holds still while the camera moves, so easing
  // hides jitter. Without it the patch does the moving, and easing would lag.
  const goal = {
    position: new THREE.Vector3(),
    quaternion: new THREE.Quaternion(),
    scale: new THREE.Vector3(1, 1, 1),
  };
  const easeRate = 12;
  let lastTime = 0;

  function moveAnchor(alpha) {
    anchor.position.lerp(goal.position, alpha);
    anchor.quaternion.slerp(goal.quaternion, alpha);
    anchor.scale.lerp(goal.scale, alpha);
  }

  function placeAnchor({ position, rotation, scale }) {
    goal.position.copy(position);
    goal.quaternion.copy(rotation);
    goal.scale.setScalar(scale);
    if (!isPersistent || !anchor.visible) moveAnchor(1);
  }

  function showTarget({ detail }) {
    if (!targetNames.includes(detail.name)) return;
    inView.set(detail.name, detail);
    activeName ??= detail.name;
    if (detail.name !== activeName) return;
    placeAnchor(detail);
    if (!anchor.visible && performance.now() - hiddenTime > replayDelay) text.play();
    anchor.visible = true;
    hint.setVisible(false);
  }

  function hideTarget({ detail }) {
    inView.delete(detail.name);
    if (detail.name !== activeName) return;
    const [next] = inView.values();
    activeName = next?.name ?? null;
    if (next) placeAnchor(next);
    // with world tracking, leave the content where the patch was last seen
    if (isPersistent) return;
    anchor.visible = Boolean(next);
    if (!next) hiddenTime = performance.now();
    hint.setVisible(!next);
  }

  // tap anywhere to replay the entrance
  function handlePointerDown() {
    if (anchor.visible) text.play();
  }
  window.addEventListener("pointerdown", handlePointerDown, false);

  function onStart() {
    const { scene, camera, renderer, cameraTexture } = XR8.Threejs.xrScene();
    scene.add(anchor);
    hint.setVisible(true);

    backdrop = getCameraBackdrop({ cameraTexture, renderer });
    scene.add(backdrop.mesh);

    environment = getCameraEnvironment({ camera, cameraTexture, renderer, scene });

    // the key light is in getPatchShadow, since the camera image can't tell us
    // where the light comes from
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.3);
    scene.add(hemiLight);

    renderer.shadowMap.enabled = true;

    // 8th Wall needs a starting height above y = 0
    camera.position.set(0, 2, 0);
    XR8.XrController.updateCameraProjectionMatrix({
      origin: camera.position,
      facing: camera.quaternion,
    });
  }

  function onUpdate() {
    const t = performance.now() * 0.001;
    if (isPersistent) moveAnchor(1 - Math.exp(-easeRate * (t - lastTime)));
    lastTime = t;
    backdrop?.update();
    environment?.update(t);
    shadow.update();
    text.update(t);
  }

  return {
    name: "patch-target",
    onStart,
    onUpdate,
    listeners: [
      { event: "reality.imagefound", process: showTarget },
      { event: "reality.imageupdated", process: showTarget },
      { event: "reality.imagelost", process: hideTarget },
    ],
  };
}
