import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

// The font file only holds 天山 and katakana. See the README to add characters.
export default function getText({
  color = "#ffffff",
  depth = 0.1,
  direction = "ltr", // "tb" stacks the characters vertically
  path = "./fonts/yuji-syuku-subset.json",
  size = 0.42,
  text = "天山",
  z = 0.35,
} = {}) {
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0,
    roughness: 0.2,
    transmission: 1,
    thickness: 0.3,
  });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.position.z = z;
  mesh.visible = false;

  new FontLoader().load(path, (font) => {
    mesh.geometry = new TextGeometry(text, {
      font,
      size,
      depth,
      direction,
      curveSegments: 8,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.008,
      bevelSegments: 4,
    });
    mesh.geometry.center();
    mesh.visible = true;
  });

  // sways rather than spins, so the text never reads backwards
  function update(t) {
    mesh.rotation.y = Math.sin(t * 0.6) * 0.6;
    mesh.position.z = z + Math.sin(t * 1.5) * 0.04;
  }

  return { mesh, update };
}
