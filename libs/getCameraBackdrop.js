import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D cameraMap;
  varying vec2 vUv;
  void main() {
    gl_FragColor = vec4(sRGBTransferEOTF(texture2D(cameraMap, vUv)).rgb, 1.0);
    #include <colorspace_fragment>
  }
`;

// 8th Wall draws the camera feed outside the three.js scene, where transmissive
// materials can't see it. This redraws it as an opaque object so they can refract it.
export default function getCameraBackdrop({ cameraTexture, renderer } = {}) {
  const geo = new THREE.PlaneGeometry(2, 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: { cameraMap: { value: cameraTexture } },
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  mesh.visible = false;

  function update() {
    // 8th Wall fills this in once camera frames arrive
    mesh.visible = Boolean(renderer.properties.get(cameraTexture).__webglTexture);
  }

  return { mesh, update };
}
