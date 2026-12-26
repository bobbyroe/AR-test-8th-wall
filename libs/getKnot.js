import * as THREE from "three";

export default function getKnot({ color = 0xff0066, radius = 0.2, z = 0.45 } = {}) {
  const geo = new THREE.TorusKnotGeometry(radius, radius * 0.35, 128, 32);
  const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness: 0.15 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.z = z;

  function update(t) {
    mesh.rotation.y = t * 0.6;
    mesh.position.z = z + Math.sin(t * 1.5) * 0.04;
  }

  return { mesh, update };
}
