import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Projects the camera image onto the front of a sphere and mirrors it onto the back,
// so there's no seam and nothing is left black.
const fragmentShader = `
  #include <common>
  uniform sampler2D cameraMap;
  uniform mat4 cameraMatrix;
  uniform float blend;
  varying vec2 vUv;
  void main() {
    float lon = (vUv.x - 0.5) * 2.0 * PI;
    float lat = (vUv.y - 0.5) * PI;
    vec3 worldDir = vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
    vec3 viewDir = worldDir * mat3(cameraMatrix);
    vec4 texel = texture2D(cameraMap, viewDir.xy * 0.5 + 0.5);
    gl_FragColor = vec4(sRGBTransferEOTF(texel).rgb, blend);
  }
`;

// Builds a blurred environment map from the live camera image.
// blend is how much of the new image is mixed in at each refresh, which hides flicker.
export default function getCameraEnvironment({
  blend = 0.3,
  camera,
  cameraTexture,
  interval = 0.1,
  renderer,
  scene,
  width = 512,
} = {}) {
  const target = new THREE.WebGLRenderTarget(width, width / 2, {
    depthBuffer: false,
    type: THREE.HalfFloatType,
  });
  target.texture.mapping = THREE.EquirectangularReflectionMapping;

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      blend: { value: 1 },
      cameraMap: { value: cameraTexture },
      cameraMatrix: { value: camera.matrixWorld },
    },
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  const quad = new FullScreenQuad(mat);
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envTarget = null;
  let lastTime = -Infinity;

  function update(t) {
    if (t - lastTime < interval) return;
    // 8th Wall fills this in once camera frames arrive
    if (!renderer.properties.get(cameraTexture).__webglTexture) return;
    lastTime = t;

    camera.updateMatrixWorld();
    mat.uniforms.blend.value = envTarget ? blend : 1;
    const oldTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    quad.render(renderer);
    renderer.setRenderTarget(oldTarget);

    envTarget = pmrem.fromEquirectangular(target.texture, envTarget);
    scene.environment = envTarget.texture;
  }

  return { update };
}
