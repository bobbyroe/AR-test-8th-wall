import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

// The font file only holds 天山 and katakana. See the README to add characters.
export default function getText({
  bevel = 0.02,
  color = "#4a6bff",
  depth = 0.08,
  path = "./fonts/yuji-syuku-subset.json",
  size = 0.42,
  spacing = 0.92, // distance between stacked characters, relative to size
  text = "天山",
  z = 0.14, // height of the text's center above the patch
} = {}) {
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0,
    roughness: 0.3,
    transmission: 1,
    thickness: 0.3,
  });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.castShadow = true;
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
    mesh.visible = true;
  });

  function update(t) {
    mesh.position.z = z + Math.sin(t * 1.5) * 0.03;
  }

  return { mesh, update };
}
