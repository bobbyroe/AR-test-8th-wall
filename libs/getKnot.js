import * as THREE from "three";

export default function getKnot({ color = "#ffffff", radius = 0.2, z = 0.45 } = {}) {
  const geo = new THREE.TorusKnotGeometry(radius, radius * 0.35, 128, 32);
  const mat = new THREE.MeshPhysicalMaterial({ 
    color, 
    metalness: 0, 
    roughness: 0,
    transmission: 1,
    thickness: 2,
    transparent: true
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.z = z;

  function update(t) {
    mesh.rotation.y = t * 0.6;
    mesh.position.z = z + Math.sin(t * 1.5) * 0.04;
  }

  return { mesh, update };
}
