import * as THREE from "three";

// Invisible plane just under the patch's surface. It only writes depth, which hides
// anything still below the patch as the content emerges.
export default function getOccluder({ size = 4 } = {}) {
  const geo = new THREE.PlaneGeometry(size, size);
  const mat = new THREE.MeshBasicMaterial({ colorWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.z = -0.002;
  mesh.renderOrder = -1;
  return { mesh };
}
