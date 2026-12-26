import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

const easeOutCubic = (x) => 1 - (1 - x) ** 3;
const easeOutBack = (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;

// The font file only holds 天山 and katakana. See the README to add characters.
export default function getText({
  bevel = 0.02,
  color = "#4a6bff",
  depth = 0.08,
  duration = 1.6, // seconds for each character to emerge
  path = "./fonts/yuji-syuku-subset.json",
  size = 0.42,
  spacing = 0.92, // distance between stacked characters, relative to size
  stagger = 0.3, // seconds between characters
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
  const mesh = new THREE.Group();
  const chars = [];

  new FontLoader().load(path, (font) => {
    [...text].forEach((char, i, all) => {
      const geo = new TextGeometry(char, {
        font,
        size,
        depth,
        curveSegments: 6,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelOffset: -bevel * 0.5, // keeps the strokes from getting much fatter
        bevelSegments: 5,
      });
      // TextGeometry is flat shaded, so blend the normals across the rounded edges
      const charMesh = new THREE.Mesh(toCreasedNormals(geo, Math.PI / 3), mat);
      charMesh.geometry.center();
      charMesh.castShadow = true;
      charMesh.position.y = ((all.length - 1) / 2 - i) * size * spacing;
      charMesh.visible = false;
      mesh.add(charMesh);
      chars.push(charMesh);
    });
  });

  let startTime = null;
  let shouldPlay = false;

  // moves at least 60 degrees around the color wheel, so it never looks the same twice in a row
  function setRandomColor() {
    const { h } = mat.color.getHSL({}, THREE.SRGBColorSpace);
    const hue = (h + THREE.MathUtils.randFloat(1 / 6, 5 / 6)) % 1;
    const lightness = THREE.MathUtils.randFloat(0.25, 0.35);
    mat.color.setHSL(hue, 0.85, lightness, THREE.SRGBColorSpace);
  }

  function play() {
    shouldPlay = true;
  }

  // Each character rises out of the patch upright and spinning, then tips back to lie flat
  function update(t) {
    if (shouldPlay && chars.length) {
      shouldPlay = false;
      if (startTime !== null) setRandomColor(); // the first entrance keeps the original color
      startTime = t;
    }
    if (startTime === null) return;

    const { clamp, lerp } = THREE.MathUtils;
    chars.forEach((char, i) => {
      const p = (t - startTime - i * stagger) / duration;
      const rise = easeOutCubic(clamp(p / 0.6, 0, 1));
      const settle = clamp((p - 0.45) / 0.55, 0, 1);
      const bob = Math.sin((t - startTime) * 1.5) * 0.03 * settle;

      char.visible = p > 0;
      char.position.z = lerp(lerp(-size * 0.6, size * 0.6, rise), z, easeOutCubic(settle)) + bob;
      char.rotation.x = (1 - easeOutBack(settle)) * Math.PI * 0.5;
      char.rotation.y = (1 - rise) * Math.PI;
    });
  }

  return { mesh, play, update };
}
