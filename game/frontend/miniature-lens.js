// Light the miniatures independently from the landscape. The direct path also
// runs on software WebGL and devices without floating-point render targets.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const OUTDOOR = new Set(['woodland', 'winter', 'frost']);
const LOOKS = {
  study: {
    hemi: ['#c5d5ef', '#72513c', 1.58], key: ['#ffe3bd', 3.25], fill: ['#91bdf2', 1.1],
    rim: ['#ffd79b', 1.35], lamp: 1.7,
    grade: { lift: [0.002, 0.001, 0.002], gamma: [1, 1, 1.02], gain: [1.035, 1, 0.98], sat: 1.05, vignette: 0.38 },
    exposure: 1.04, bloom: [0.29, 0.55, 1.16],
  },
  woodland: {
    skyTop: '#5d86a3', skyHorizon: '#c9cdb0',
    hemi: ['#e2ecd8', '#33402a', 1.7], key: ['#ffe1b2', 3.82], fill: ['#7fb3c4', 0.8], rim: ['#fff1c9', 1.5],
    grade: { lift: [0.0, 0.002, 0.0], gamma: [1.0, 1.0, 1.02], gain: [1.03, 1.02, 0.96], sat: 1.04, vignette: 0.36 },
    exposure: 1.0, bloom: [0.3, 0.6, 0.92], shafts: '#fff2c0',
  },
  winter: {
    skyTop: '#4d6688', skyHorizon: '#bccadb',
    hemi: ['#d4e2f2', '#3e4e66', 1.0], key: ['#ffdcb4', 2.5], fill: ['#7896c4', 0.6], rim: ['#d9ebff', 1.2],
    grade: { lift: [0.0, 0.004, 0.012], gamma: [0.93, 0.95, 0.98], gain: [0.98, 1.0, 1.03], sat: 1.06, vignette: 0.4 },
    exposure: 0.86, bloom: [0.14, 0.5, 1.05], shafts: '#e8f2ff', haze: '#8fa3ba', hazeRange: [11, 60],
  },
  dungeon: {
    skyTop: '#000000', skyHorizon: '#000000',
    hemi: [null, null, 1.15], key: [null, 2.3], fill: [null, 0.55], rim: ['#ffd9a8', 1.4], lamp: 2.6,
    grade: { lift: [0.0, 0.0, 0.002], gamma: [1.0, 1.0, 1.0], gain: [1.05, 1.0, 0.97], sat: 1.02, vignette: 0.4 },
    exposure: 1.2, bloom: [0.34, 0.62, 0.94], shafts: null,
  },
};
export function lookFor(theme, study = false) {
  if (study) return LOOKS.study;
  const base = theme.base || theme.id;
  if (base === 'woodland') return LOOKS.woodland;
  if (base === 'winter' || base === 'frost') return LOOKS.winter;
  return LOOKS.dungeon;
}

// Only the key light casts a shadow. Make it the dominant source and
// keep the cooler bounce light on the shaded side of the miniatures.
export function lightFor(theme, study, mode) {
  const look = lookFor(theme, study);
  const bright = mode === 'bright';
  if (!bright && mode !== 'directional') return look;
  const hall = look === LOOKS.dungeon;
  const [strength, radius, threshold] = look.bloom;
  return {
    ...look,
    keyOffset: [-14, 12, 6],
    // Lift shaded faces with reflected light without bleaching the snow.
    hemi: [hall ? '#c1cceb' : look.hemi[0], bright ? '#bcb1a4' : look.hemi[1], look.hemi[2] * (bright ? 1.18 : 0.74)],
    key: [look.key[0], look.key[1] * (hall ? 1.65 : 1.34)],
    fill: [look.fill[0], look.fill[1] * (bright ? 1.35 : 0.78)],
    rim: [look.rim[0], look.rim[1] * 0.82],
    lamp: (look.lamp || 0) * 0.31,
    exposure: look.exposure * (bright ? 1.08 : 1),
    bloom: [strength * 0.65, radius, threshold + 0.1],
  };
}

// ---------------------------------------------------------------- shaders
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    lift: { value: new THREE.Vector3() }, gamma: { value: new THREE.Vector3(1, 1, 1) }, gain: { value: new THREE.Vector3(1, 1, 1) },
    saturation: { value: 1 }, vignette: { value: 0.4 }, grain: { value: 0.22 },
    resolution: { value: new THREE.Vector2(1, 1) },
  },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec3 lift; uniform vec3 gamma; uniform vec3 gain;
    uniform float saturation; uniform float vignette; uniform float grain; uniform vec2 resolution;
    varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 col = max(c.rgb, 0.0);
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = max(mix(vec3(l), col, saturation), 0.0);
      col = max(gain * col + lift * (1.0 - clamp(col, 0.0, 1.0)), 0.0);
      col = pow(col, 1.0 / gamma);
      vec2 d = (vUv - 0.5) * vec2(min(1.7, resolution.x / resolution.y), 1.0);
      col *= 1.0 - vignette * smoothstep(0.35, 1.05, length(d));
      float n = fract(sin(dot(floor(vUv * resolution), vec2(12.9898, 78.233))) * 43758.5453);
      col += (n - 0.5) * grain * 0.012;
      gl_FragColor = vec4(col, 1.0);
    }`,
};

// Tilt-shift: a sharp band across the middle of the screen, soft above and below, which is
// how close-up photographs of real miniatures look. Run once horizontally, once vertically.
const TiltShiftShader = {
  uniforms: {
    tDiffuse: { value: null }, delta: { value: new THREE.Vector2(1, 0) }, resolution: { value: new THREE.Vector2(1, 1) },
    focus: { value: 0.47 }, band: { value: 0.24 }, amount: { value: 0.78 },
  },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec2 delta; uniform vec2 resolution; uniform float focus; uniform float band; uniform float amount;
    varying vec2 vUv;
    void main() {
      float k = smoothstep(band, band + 0.32, abs(vUv.y - focus)) * amount;
      if (k < 0.01) { gl_FragColor = texture2D(tDiffuse, vUv); return; }
      vec4 sum = vec4(0.0); float ws = 0.0;
      for (int i = -4; i <= 4; i++) {
        float t = float(i) / 4.0; float w = exp(-t * t * 2.2);
        sum += texture2D(tDiffuse, vUv + delta * (t * k) / resolution) * w; ws += w;
      }
      gl_FragColor = sum / ws;
    }`,
};


// Depth for AO must not include labels, the invisible picking hulls or the
// transparent move/target quads. Three already excludes lines and particles.
class MiniatureAO extends GTAOPass {
  _overrideVisibility() {
    super._overrideVisibility();
    this.scene.traverseVisible(o => {
      if (!o.material) return;
      const hidden = m => !m.visible || m.transparent;
      if (o.isSprite || o.isSky || (Array.isArray(o.material) ? o.material.every(hidden) : hidden(o.material))) {
        this._visibilityCache.push(o);
        o.visible = false;
      }
    });
  }
}

export function createLens(renderer, scene, camera, high, patchNormals) {
  if (!high || !renderer.extensions.has('EXT_color_buffer_float')) {
    return { render: () => renderer.render(scene, camera), setSize() {}, setLight() {}, dispose() {} };
  }
  // Multisample the scene once, not the two ping-pong buffers used by
  // bloom, colour grading and focus. Bound both memory and fill on HiDPI.
  const sceneTarget = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType, samples: Math.min(4, renderer.capabilities.maxSamples),
  });
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType, depthBuffer: false,
  }));
  composer.setPixelRatio(1);
  const main = new RenderPass(scene, camera);
  const resolve = new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: GradeShader.vertexShader,
    fragmentShader: 'varying vec2 vUv; uniform sampler2D tDiffuse; void main(){ gl_FragColor = texture2D(tDiffuse, vUv); }',
  }, 'unused');
  resolve.uniforms.tDiffuse.value = sceneTarget.texture;
  composer.addPass(resolve);
  const ao = new MiniatureAO(scene, camera, 1, 1);
  ao.output = GTAOPass.OUTPUT.Default;
  ao.blendIntensity = 0.78;
  ao.updateGtaoMaterial({ radius: 0.53, distanceExponent: 1.6, thickness: 1.2, samples: 12, distanceFallOff: 1 });
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
  patchNormals(ao.normalMaterial);
  composer.addPass(ao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.34, 0.62, 0.94);
  composer.addPass(bloom);
  const tilt = [[6, 0], [0, 6]].map(d => {
    const pass = new ShaderPass(TiltShiftShader);
    pass.uniforms.delta.value.set(...d);
    composer.addPass(pass);
    return pass;
  });
  const grade = new ShaderPass(GradeShader);
  composer.addPass(grade);
  composer.addPass(new OutputPass());
  return {
    render() {
      main.render(renderer, null, sceneTarget);
      renderer.setRenderTarget(null);
      composer.render();
    },
    setLight(L) {
      const g = L.grade;
      grade.uniforms.lift.value.set(...g.lift);
      grade.uniforms.gamma.value.set(...g.gamma);
      grade.uniforms.gain.value.set(...g.gain);
      grade.uniforms.saturation.value = g.sat;
      grade.uniforms.vignette.value = g.vignette;
      [bloom.strength, bloom.radius, bloom.threshold] = L.bloom;
    },
    setSize(w, h) {
      const ratio = Math.min(renderer.getPixelRatio(), Math.sqrt(2700000 / (w * h)));
      const width = Math.max(1, Math.round(w * ratio)), height = Math.max(1, Math.round(h * ratio));
      if (sceneTarget.width === width && sceneTarget.height === height) return;
      sceneTarget.setSize(width, height);
      composer.setSize(width, height);
      for (const p of [...tilt, grade]) p.uniforms.resolution.value.set(width, height);
    },
    dispose() {
      sceneTarget.dispose();
      for (const p of composer.passes) p.dispose?.();
      composer.dispose();
    },
  };
}
