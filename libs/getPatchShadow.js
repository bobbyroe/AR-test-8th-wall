import * as THREE from "three";

// Invisible plane lying on the patch that only shows shadows, plus the light that casts them.
// It also writes depth, which hides anything still below the patch as the text emerges.
export default function getPatchShadow({ opacity = 0.45, softness = 6 } = {}) {
  const mesh = new THREE.Group();

  const geo = new THREE.PlaneGeometry(2, 2);
  // Kept in the opaque pass, but still blended, so the glass can refract the shadow
  const mat = new THREE.ShadowMaterial({
    opacity,
    transparent: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  const plane = new THREE.Mesh(geo, mat);
  plane.receiveShadow = true;
  plane.renderOrder = -1;
  mesh.add(plane);

  const light = new THREE.DirectionalLight(0xffeedd, 1.0);
  light.position.set(-0.8, 1, 1.6);
  light.castShadow = true;
  light.shadow.mapSize.set(512, 512);
  light.shadow.radius = softness;
  light.shadow.bias = -0.002;
  mesh.add(light, light.target);
  // mesh.add(new THREE.CameraHelper(light.shadow.camera));

  // the shadow camera ignores the anchor's scale, so match it here
  const worldScale = new THREE.Vector3();
  let lastScale = 0;
  function update() {
    const s = mesh.getWorldScale(worldScale).x;
    if (s === lastScale) return;
    lastScale = s;
    const cam = light.shadow.camera;
    cam.left = cam.bottom = -0.8 * s;
    cam.right = cam.top = 0.8 * s;
    cam.near = 0.5 * s;
    cam.far = 4 * s;
    cam.updateProjectionMatrix();
  }

  return { mesh, update };
}
