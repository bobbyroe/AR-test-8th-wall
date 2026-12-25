import * as THREE from "three";

// Alignment check: this disc should sit exactly over the round patch.
// The patch is ~1370px wide in the 1400px aligned images, and the crop is 1080px tall.
const PATCH_RADIUS = 1370 / 1080 / 2;

export default function getPatchOverlay({ color = 0x44ddaa, opacity = 0.35 } = {}) {
  const geo = new THREE.CircleGeometry(PATCH_RADIUS, 64);
  const mat = new THREE.MeshBasicMaterial({
    color,
    depthWrite: false,
    opacity,
    side: THREE.DoubleSide,
    transparent: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  return { mesh };
}
