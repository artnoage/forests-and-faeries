// Shared materials for the landscape and the candlelit table. All texture
// coordinates are in board squares, including the ground beyond the edge.
import * as THREE from 'three';

export const TEX_DIR = 'textures/diorama/';
export const MODEL_DIR = 'props/diorama/';

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, oct = 4) {
  let s = 0, amp = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += amp * vnoise(x * f, y * f); f *= 2.03; amp *= 0.5; }
  return s;
}
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}

// Wind: tree tops sway a little; the phase comes from each instance's position.
export function swayPatch(mat, minY, amp, swayTime) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, r) => {
    prev?.call(mat, shader, r);
    shader.uniforms.swayTime = swayTime;
    shader.uniforms.swayMinY = { value: minY };
    shader.uniforms.swayAmp = { value: amp };
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'uniform float swayTime; uniform float swayMinY; uniform float swayAmp;\nvoid main() {')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
        #ifdef USE_INSTANCING
          vec2 swB = vec2(instanceMatrix[3].x, instanceMatrix[3].z);
        #else
          vec2 swB = vec2(0.0);
        #endif
          float swH = max(position.y - swayMinY, 0.0); swH *= swH;
          float swP = swB.x * 0.37 + swB.y * 0.53;
          transformed.x += (sin(swayTime * 1.25 + swP) + 0.35 * sin(swayTime * 2.9 + swP * 1.7)) * swayAmp * swH;
          transformed.z += cos(swayTime * 1.05 + swP * 1.3) * swayAmp * 0.7 * swH;
        }`);
  };
  const prevKey = mat.customProgramCacheKey?.call(mat) || '';
  mat.customProgramCacheKey = () => `${prevKey}|sway`;
  mat.needsUpdate = true;
  return mat;
}

export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(-0.4, 0.6, 0.5).normalize() } },
    vertexShader: /* glsl */`varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }`,
    fragmentShader: /* glsl */`
      uniform vec3 top; uniform vec3 horizon; uniform vec3 sun; varying vec3 vDir;
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 col = mix(horizon, top, smoothstep(0.0, 0.65, h));
        float s = max(dot(normalize(vDir), sun), 0.0);
        col += horizon * 0.35 * pow(s, 12.0) + vec3(1.0, 0.95, 0.8) * 0.25 * pow(s, 200.0);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

export const STONE_TINT = {
  ossuary: '#e6dccb', catacombs: '#c9cfb8', reliquary: '#d2c9e4', sanctum: '#c2b6dc', forged_hall: '#dccbb8',
};
export function groundSpec(theme) {
  const base = theme.base || theme.id;
  if (base === 'woodland') return { a: 'grass', b: 'dirt', c: 'leaves', stage: 'calm_moss', repeat: 3.8, tint: '#c7d5aa', grid: ['#162608', 0.3] };
  if (base === 'winter' || base === 'frost') return { a: 'snow', b: 'snow2', c: 'snow2', repeat: 4.2, tint: '#d6dfea', grid: ['#30445f', 0.26] };
  if (base === 'caverns') return { a: 'cave', b: 'cave2', c: 'cave2', repeat: 3.0, tint: '#c8d2e0', grid: ['#04060a', 0.34] };
  if (base === 'crucible') return { a: 'kiln', b: 'kiln', c: 'kiln', repeat: 3.2, tint: '#73605a', grid: ['#1c0a04', 0.32] };
  return { a: 'flag', b: 'moss', c: 'flag', stage: 'honed_slate', repeat: 3.0, tint: STONE_TINT[theme.id] || STONE_TINT[base] || '#d8d4cc', grid: ['#0b0a09', 0.3] };
}
const NEUTRAL_TILE = new THREE.DataTexture(new Uint8Array([86, 87, 76, 255]), 1, 1);
NEUTRAL_TILE.needsUpdate = true;
export function groundMaterial(spec, boardRect, mask, roughness = 0.94) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness, metalness: 0 });
  const u = {
    stageMap: { value: NEUTRAL_TILE }, stageBlend: { value: 0 }, winterPath: { value: 0 },
    tA: { value: NEUTRAL_TILE }, tB: { value: NEUTRAL_TILE }, tC: { value: NEUTRAL_TILE }, gRepeat: { value: spec.repeat },
    gTint: { value: new THREE.Color(spec.tint) }, gGrid: { value: new THREE.Color(spec.grid[0]) }, gGridA: { value: spec.grid[1] },
    gBoard: { value: new THREE.Vector4(...boardRect) }, gMask: { value: mask || NEUTRAL_TILE }, gHasMask: { value: mask ? 1 : 0 },
  };
  m.userData.ground = u;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vWPos;\nvoid main() {')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `
        varying vec3 vWPos;
        uniform sampler2D stageMap; uniform float stageBlend; uniform float winterPath;
        uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tC; uniform float gRepeat; uniform vec3 gTint;
        uniform vec3 gGrid; uniform float gGridA; uniform vec4 gBoard; uniform sampler2D gMask; uniform float gHasMask;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
          return mix(mix(h21(i), h21(i+vec2(1,0)), u.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), u.x), u.y); }
        float fb(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*vn(p); p*=2.07; a*=0.5; } return s; }
        float gSd(vec2 p) { vec2 q = abs(p - gBoard.xy) - gBoard.zw; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
        void main() {`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (gHasMask > 0.5 && gSd(vWPos.xz) <= 0.0) {
          vec2 cellUv = (vWPos.xz + 0.5) / (gBoard.zw * 2.0);
          if (texture2D(gMask, cellUv).r < 0.5) discard;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 wp = vWPos.xz;
        vec2 uv = wp / gRepeat;
        float inside = 1.0 - smoothstep(-0.4, 1.6, gSd(wp));
        float n1 = fb(wp * 0.23 + 3.1), n2 = fb(wp * 0.07 + 11.0);
        vec3 ca = texture2D(tA, uv).rgb;
        vec3 cb = texture2D(tB, uv * 0.83 + vec2(0.37, 0.61)).rgb;
        vec3 cc = texture2D(tC, uv * 0.9 + vec2(0.11, 0.29)).rgb;
        vec3 g = mix(ca, cb, smoothstep(0.56, 0.72, n1) * (0.35 + 0.65 * inside));
        g = mix(g, cc, (1.0 - inside) * smoothstep(0.42, 0.6, n2 + 0.1 * n1));
        // Quiet moss/slate where the figures stand, richer colour at the margins.
        vec3 stage = texture2D(stageMap, wp * 0.24).rgb;
        g = mix(g, stage, stageBlend * inside * (0.85 + 0.15 * n2));
        float trail = abs(wp.y - gBoard.y - sin(wp.x * 0.42 + 0.5) * 1.15);
        g = mix(g, cc * vec3(0.78, 0.87, 0.98), winterPath * (1.0 - smoothstep(0.55, 1.5, trail + n1 - 0.5)) * inside);
        vec2 rel = (wp - gBoard.xy) / gBoard.zw;
        float falloff = smoothstep(0.42, 1.52, length(rel));
        g *= gTint * (1.02 - 0.20 * falloff + 0.24 * (n2 - 0.5));
        // A faint chalk grid on the play area only.
        vec2 cp = wp + 0.5;
        vec2 dd = abs(fract(cp + 0.5) - 0.5);
        vec2 fw = fwidth(cp);
        vec2 ln = 1.0 - smoothstep(vec2(0.011) - fw * 0.5, vec2(0.011) + fw, dd);
        float onBoard = 1.0 - step(0.0, gSd(wp));
        g = mix(g, gGrid, max(ln.x, ln.y) * gGridA * onBoard);
        float tick = 1.0 - smoothstep(0.012, 0.024 + length(fw) * 0.35, length(dd));
        g = mix(g, vec3(0.88, 0.72, 0.42), tick * 0.22 * onBoard);
        diffuseColor.rgb *= g;`);
  };
  m.customProgramCacheKey = () => 'diorama-ground';
  return m;
}

// Volumetric-looking light shaft: a slanted cone with an additive gradient.
export function shaftMaterial(color) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { color: { value: new THREE.Color(color) }, strength: { value: 0.11 }, time: { value: 0 } },
    vertexShader: /* glsl */`varying vec2 vUv; varying vec3 vN; varying vec3 vView;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vView = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform vec3 color; uniform float strength; uniform float time; varying vec2 vUv; varying vec3 vN; varying vec3 vView;
      void main(){ float along = vUv.y; float rim = pow(abs(dot(vN, vView)), 1.6);
        float flick = 0.85 + 0.15 * sin(time * 0.0007 + vUv.x * 6.2831);
        float a = strength * rim * smoothstep(0.0, 0.35, along) * (1.0 - smoothstep(0.75, 1.0, along)) * flick;
        gl_FragColor = vec4(color * a, a); }`,
  });
}

// ---------------------------------------------------------------- triplanar stone
// Walls, caps and pillars get a generated stone painting mapped in world space (no stretching
// on boxes of any size). The texture arrives later; until then the material looks as before.
export function triplanarPatch(mat, tex, scale, tint) {
  const u = { tpMap: { value: tex }, tpScale: { value: 1 / scale }, tpTint: { value: new THREE.Color(tint) } };
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, r) => {
    prev?.call(mat, shader, r);
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vTpPos; varying vec3 vTpNrm;\nvoid main() {')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 tpw = vec4(transformed, 1.0); vec3 tpn = objectNormal;
        #ifdef USE_INSTANCING
          tpw = instanceMatrix * tpw; tpn = mat3(instanceMatrix) * tpn;
        #endif
        vTpPos = (modelMatrix * tpw).xyz; vTpNrm = normalize(mat3(modelMatrix) * tpn);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'varying vec3 vTpPos; varying vec3 vTpNrm; uniform sampler2D tpMap; uniform float tpScale; uniform vec3 tpTint;\nvoid main() {')
      .replace('#include <map_fragment>', `
        vec3 tpN = pow(abs(normalize(vTpNrm)), vec3(4.0)); tpN /= (tpN.x + tpN.y + tpN.z);
        vec3 tpc = texture2D(tpMap, vTpPos.zy * tpScale).rgb * tpN.x
                 + texture2D(tpMap, vTpPos.xz * tpScale + 0.37).rgb * tpN.y
                 + texture2D(tpMap, vTpPos.xy * tpScale).rgb * tpN.z;
        diffuseColor.rgb = tpc * tpTint;`);
  };
  const prevKey = mat.customProgramCacheKey?.call(mat) || '';
  mat.customProgramCacheKey = () => `${prevKey}|triplanar`;
  mat.needsUpdate = true;
  return u;
}

// Warm pools of light on the floor around fires (additive decals; no extra real lights).

// Self-lit texels: fire, lantern glass and candle flames glow from their own texture colour.
// chan weights the linear texel (e.g. red minus blue for embers); lo..hi is the ramp.
export function glowPatch(mat, [chan, lo, hi, strength]) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, r) => {
    prev?.call(mat, shader, r);
    shader.uniforms.glChan = { value: new THREE.Vector3(...chan) };
    shader.uniforms.glRange = { value: new THREE.Vector3(lo, hi, strength) };
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec3 glChan; uniform vec3 glRange;\nvoid main() {')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float glK = smoothstep(glRange.x, glRange.y, dot(diffuseColor.rgb, glChan));
          totalEmissiveRadiance += diffuseColor.rgb * glK * glRange.z; }`);
  };
  const prevKey = mat.customProgramCacheKey?.call(mat) || '';
  mat.customProgramCacheKey = () => `${prevKey}|glow`;
  mat.needsUpdate = true;
  return mat;
}

export function poolTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grd.addColorStop(0.6, 'rgba(255,255,255,0.16)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Two things every world material gets (never the board, figures or props):
// 1. See-through: whatever stands between the camera and the board fades out over a thin
//    band (alpha-to-coverage on the MSAA target; a hard discard in the AO normal pass).
// 2. Board-centred haze: colour fades to the horizon/darkness with distance from the board,
//    so the play area itself is never fogged, whatever the zoom.
export function createHorizon(multisample) {
  const ST = {
    stLow: { value: 0 }, stCam: { value: new THREE.Vector3() }, stTop: { value: 1.6 }, stRect: { value: new THREE.Vector4(0, 0, 5, 5) },
    stFogColor: { value: new THREE.Color('#000000') }, stFogRange: { value: new THREE.Vector2(4, 40) },
  };
  function worldPatch(shader, { discardOnly = false, fog = true } = {}) {
    Object.assign(shader.uniforms, ST);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', `varying vec3 vStW; varying float vStCut;
        uniform vec3 stCam; uniform vec4 stRect; uniform float stLow;
        void main() {`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 stw = vec4(transformed, 1.0);
        vStCut = 0.0;
        #ifdef USE_INSTANCING
          stw = instanceMatrix * stw;
          // At figure height, take down the near side of the hall as a unit.
          // A per-fragment aperture alone leaves roofs floating above the board.
          if (stLow > 0.0) {
            vec2 side = stCam.xz - stRect.xy;
            vec2 origin = (modelMatrix * instanceMatrix[3]).xz - stRect.xy;
            vec2 nearSide = step(stRect.zw, abs(side)) * step(stRect.zw, origin * sign(side));
            vStCut = max(nearSide.x, nearSide.y) * stLow;
          }
        #endif
        vStW = (modelMatrix * stw).xyz;`);
    let frag = shader.fragmentShader
      .replace('void main() {', `
        uniform vec3 stCam; uniform float stTop; uniform vec4 stRect;
        uniform vec3 stFogColor; uniform vec2 stFogRange; varying vec3 vStW; varying float vStCut;
        float stSd(vec2 p) { vec2 q = abs(p - stRect.xy) - stRect.zw; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
        void main() {`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float stFade = 1.0 - vStCut;
        float stOut = max(stSd(vStW.xz), 0.0);
        if (stOut > 0.0 && vStW.y > 0.14 && vStW.y < stCam.y - 0.01) {
          float k = 1.0 / (stCam.y - vStW.y);
          vec2 ray = vStW.xz - stCam.xz;
          vec2 a = stCam.xz + ray * max((stCam.y - stTop) * k, 1.0);   // where the ray leaves figure height
          vec2 b = stCam.xz + ray * (stCam.y * k);                     // where it reaches the floor
          float d = min(min(stSd(a), stSd(b)), stSd(0.5 * (a + b)));
          stFade *= smoothstep(-0.45, 0.55, d);
        }
        ${discardOnly ? 'if (stFade < 0.5) discard;' : '#ifndef ALPHA_TO_COVERAGE\n      if (stFade < 0.5) discard;\n      #endif'}`);
    if (!discardOnly) {
      frag = frag.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n      gl_FragColor.a *= stFade;');
      if (fog) frag = frag.replace('#include <fog_fragment>', `#include <fog_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, stFogColor, smoothstep(stFogRange.x, stFogRange.y, stOut));`);
    }
    shader.fragmentShader = frag;
  }
  function seeThroughMaterial(mat, opts = {}) {
    const prev = mat.onBeforeCompile;
    const prevKey = mat.customProgramCacheKey();
    mat.onBeforeCompile = (shader, r) => { prev.call(mat, shader, r); worldPatch(shader, opts); };
    mat.customProgramCacheKey = () => `${prevKey}|world-${opts.discardOnly ? 'd' : opts.fog === false ? 'room' : 'f'}`;
    if (!opts.discardOnly && multisample) mat.alphaToCoverage = true;
    return mat;
  }

  return { uniforms: ST, patch: seeThroughMaterial };
}

// Let snow collect on upward faces, and moss grow unevenly across the upper
// edges. Shared world coordinates keep the pattern continuous across rocks.
export function weatherStone(mat, snowy) {
  const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    prev?.call(mat, shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vCrag;\nvoid main() {')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 crag = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          crag = instanceMatrix * crag;
        #endif
        vCrag = (modelMatrix * crag).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'varying vec3 vCrag;\nvoid main() {')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float slope = dot(normal, viewMatrix[1].xyz);
        vec3 p = vCrag * vec3(7.5, 10.1, 8.3);
        float dirt = sin(p.x - p.z * 0.3) * cos(p.z + p.y) * 0.19
                   + cos(p.x * 2.4 + p.y) * sin(p.z * 3.2) * 0.13;
        float value = dot(diffuseColor.rgb, vec3(0.26, 0.6, 0.14));
        float patchiness = slope + dirt + 0.22 * value;
        ${snowy ? `
        vec3 stone = vec3(0.53, 0.66, 0.79) * (value * 0.87 + 0.043);
        vec3 cover = vec3(0.77, 0.89, 1.0) * (0.78 + 0.36 * value + 0.28 * dirt);
        diffuseColor.rgb = mix(stone, cover, smoothstep(0.14, 0.53, patchiness));` : `
        vec3 stone = vec3(1.0, 0.96, 0.79) * (value * 1.13 + 0.043);
        vec3 cover = vec3(0.13, 0.19, 0.042) * (0.75 + 0.6 * value + dirt);
        diffuseColor.rgb = mix(stone, cover, smoothstep(0.65, 1.10, patchiness));`}`);
  };
  mat.customProgramCacheKey = () => key + (snowy ? '|snow' : '|moss');
  return mat;
}
