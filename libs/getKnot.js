import * as THREE from "three";

const easeOutCubic = (x) => 1 - (1 - x) ** 3;
const easeOutBack = (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;

export default function getKnot({
  color = "#ffffff",
  duration = 1.8, // seconds to emerge
  radius = 0.2,
  z = 0.45,
} = {}) {
  const geo = new THREE.TorusKnotGeometry(radius, radius * 0.35, 128, 32);
  const mat = new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: 0 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;

  let startTime = null;
  let shouldPlay = false;

  function play() {
    shouldPlay = true;
  }

  // Rises out of the patch, growing and swirling, then overshoots a little and settles
  function update(t) {
    if (shouldPlay) {
      shouldPlay = false;
      startTime = t;
    }
    if (startTime === null) return;

    const { clamp, lerp } = THREE.MathUtils;
    const p = clamp((t - startTime) / duration, 0, 1);
    const bob = Math.sin((t - startTime) * 1.5) * 0.04 * p;

    mesh.visible = true;
    mesh.scale.setScalar(lerp(0.4, 1, easeOutCubic(p)));
    mesh.position.z = lerp(-radius, z, easeOutBack(p)) + bob;
    mesh.rotation.y = t * 0.6;
    mesh.rotation.z = (1 - easeOutCubic(p)) * Math.PI * 3;
  }

  return { mesh, play, update };
}
