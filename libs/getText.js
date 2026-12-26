import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

// The font file only holds 天山 and katakana. See the README to add characters.
export default function getText({
  bevel = 0.02,
  color = "#ff5533",
  depth = 0.08,
  path = "./fonts/yuji-syuku-subset.json",
  size = 0.42,
  spacing = 0.92, // distance between stacked characters, relative to size
  text = "天山",
  z = 0.08, // gap between the patch and the lowest character
} = {}) {
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0,
    roughness: 0.3,
    transmission: 1,
    thickness: 0.3,
  });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  // stands the text up, so it rises out of the patch and faces its bottom edge
  mesh.rotation.x = Math.PI / 2;
  mesh.position.z = z;
  mesh.visible = false;

  new FontLoader().load(path, (font) => {
    // three.js uses the ascender as the step between stacked characters
    font.data.ascender = font.data.resolution * spacing;
    const geo = new TextGeometry(text, {
      font,
      size,
      depth,
      direction: "tb",
      curveSegments: 6,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelOffset: -bevel * 0.5, // keeps the strokes from getting much fatter
      bevelSegments: 5,
    });
    // TextGeometry is flat shaded, so blend the normals across the rounded edges
    mesh.geometry = toCreasedNormals(geo, Math.PI / 3);
    mesh.geometry.center();
    mesh.geometry.translate(0, -mesh.geometry.boundingBox.min.y, 0);
    mesh.visible = true;
  });

  // sways rather than spins, so the text never reads backwards
  function update(t) {
    mesh.rotation.y = Math.sin(t * 0.6) * 0.25;
    mesh.position.z = z + Math.sin(t * 1.5) * 0.03;
  }

  return { mesh, update };
}
