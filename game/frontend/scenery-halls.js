// Architectural details outside the playing field. A bay looks down local +Z
// towards the board. The column at its right end belongs to the next bay.
import * as THREE from 'three';
import { rng } from './scenery-materials.js';

export function hallPlan(width, height) {
  const rand = rng(width * 17 + height * 13);
  const cx = (width - 1) / 2, cz = (height - 1) / 2;
  const columns = [], bays = [];
  for (let side = 0; side < 4; side++) {
    const length = (side % 2 ? height : width) + 10;
    const run = ((side % 2 ? width : height) + 10) / 2;
    const count = Math.max(3, Math.round(length / 5.7)), span = length / count;
    const yaw = -side * Math.PI / 2, cos = Math.cos(yaw), sin = Math.sin(yaw);
    for (let i = 0; i < count; i++) {
      const along = i * span - length / 2;
      const x = cx + along * cos - run * sin, z = cz - along * sin - run * cos;
      columns.push([x, z, rand(), (4 - side) % 4 / 4]);
      bays.push({ x: x + span / 2 * cos, z: z - span / 2 * sin, span, yaw, cos, sin, i });
    }
  }
  return { columns, bays };
}

// Leaded glass, with an eight-lobed rose above three lancets. Use the same
// glass to cast a softer, foreshortened pool of colour on the paving below.
export function stainedGlass(violet, amber = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 384; canvas.height = 512;
  const c = canvas.getContext('2d'), rand = rng(712);
  const gold = '#e9b568', lead = '#161020';
  const panes = amber ? ['#d77220', '#d79b3e', '#e3b467', '#ffbc55', '#ffffca', '#ffc069']
    : violet ? ['#412880', '#9656bf', '#365095', '#bd6ab0', '#567fc1', '#7451b6']
    : ['#7f1639', '#cb3e32', '#385a83', '#37848b', '#a74239', '#23577c'];
  c.translate(192, 0);
  c.beginPath();
  c.moveTo(-182, 512); c.lineTo(-182, 207);
  c.quadraticCurveTo(-182, 74, 0, 5);
  c.quadraticCurveTo(182, 74, 182, 207); c.lineTo(182, 512);
  c.closePath();
  c.fillStyle = lead; c.fill();
  c.save();
  c.clip();
  c.strokeStyle = lead; c.lineWidth = 3;
  for (let y = -1; y < 22; y++) for (let x = -6; x <= 6; x++) {
    const px = x * 40 + (y % 2) * 20, py = y * 26;
    c.beginPath();
    c.moveTo(px, py - 26); c.lineTo(px + 20, py);
    c.lineTo(px, py + 26); c.lineTo(px - 20, py); c.closePath();
    c.fillStyle = panes[Math.floor(rand() * panes.length)];
    c.fill(); c.stroke();
  }
  for (const x of [-116, 0, 116]) {
    c.beginPath();
    c.moveTo(x - 54, 512); c.lineTo(x - 54, 356);
    c.quadraticCurveTo(x - 54, 303, x, 266);
    c.quadraticCurveTo(x + 54, 303, x + 54, 356); c.lineTo(x + 54, 512);
    c.strokeStyle = lead; c.lineWidth = 16; c.stroke();
    c.strokeStyle = gold; c.lineWidth = 3; c.stroke();
    c.beginPath();
    c.moveTo(x, 336); c.lineTo(x + 17, 404); c.lineTo(x, 461); c.lineTo(x - 17, 404);
    c.closePath(); c.fillStyle = '#ffcb6a'; c.fill(); c.strokeStyle = lead; c.stroke();
  }
  c.translate(0, 170);
  for (const [radius, color] of [[121, lead], [110, gold], [104, lead]]) {
    c.beginPath(); c.arc(0, 0, radius, 0, Math.PI * 2); c.fillStyle = color; c.fill();
  }
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    c.beginPath(); c.moveTo(0, 9);
    c.bezierCurveTo(-29, 48, -32, 81, 0, 100);
    c.bezierCurveTo(32, 81, 29, 48, 0, 9);
    c.fillStyle = i % 2 ? '#f2b85c' : violet ? '#db90ff' : amber ? '#fff0b8' : '#db4833'; c.fill();
    c.beginPath(); c.ellipse(0, 63, 12, 21, 0, 0, Math.PI * 2);
    c.fillStyle = panes[i % panes.length]; c.fill();
  }
  c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.fillStyle = '#ffec9e'; c.fill();
  c.restore();
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function vault() {
  // Voussoirs share one geometry. Slight gaps pick out each wedge of stone.
  const shapes = [];
  for (let i = 0; i < 13; i++) {
    const a = i * Math.PI / 13 + 0.006, b = (i + 1) * Math.PI / 13 - 0.006;
    const wedge = new THREE.Shape();
    const [inner, outer] = i === 6 ? [2.30, 2.98] : [2.44, 2.87];
    const x = (r, t) => r * Math.cos(t);
    const y = (r, t) => 2.24 + 0.94 * r * Math.sin(t);
    wedge.moveTo(x(inner, a), y(inner, a));
    wedge.lineTo(x(inner, b), y(inner, b));
    wedge.lineTo(x(outer, b), y(outer, b));
    wedge.lineTo(x(outer, a), y(outer, a));
    wedge.closePath(); shapes.push(wedge);
  }
  return new THREE.ExtrudeGeometry(shapes, { depth: 0.68, bevelSize: 0.018, bevelThickness: 0.04, bevelSegments: 1 }).translate(0, 0, -0.34);
}

// Project light onto the uneven floor, clipped to a strip outside the
// play area. A single indexed mesh covers every opening in a hall.
function lightOnStone(world, heightAt, material, bays, reach) {
  const vertices = [], uv = [], colors = [], indices = [];
  const n = 8;
  for (const { x, z, sin, cos, span } of bays) {
    for (let row = 0; row <= n; row++) for (let col = 0; col <= n; col++) {
      const u = col / n, v = row / n, across = (u - 0.5) * span * 0.87, along = 0.34 + v * reach;
      const px = x + cos * across + sin * along, pz = z - sin * across + cos * along;
      const k = vertices.length / 3;
      vertices.push(px, heightAt(px, pz) + 0.036, pz);
      uv.push(u, v);
      const fade = (1 - v) * Math.sin(Math.PI * u);
      colors.push(fade, fade, fade);
      if (row && col) indices.push(k, k - n - 2, k - 1, k, k - n - 1, k - n - 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  const spill = new THREE.Mesh(geo, material);
  spill.renderOrder = 2;
  world.add(spill);
}

// Coals go from a dark clinker crust to a hot core at the bottom of each
// grate. Vary the flames by position, using the existing scene clock.
function firebox(time) {
  const mat = new THREE.MeshBasicMaterial();
  mat.onBeforeCompile = shader => {
    shader.uniforms.coalTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vCoals;\nvoid main() {')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vCoals = vec3(uv, 0.0);
        #ifdef USE_INSTANCING
          vCoals.z = dot(instanceMatrix[3].xz, vec2(0.61, 2.19));
        #endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'varying vec3 vCoals; uniform float coalTime;\nvoid main() {')
      .replace('#include <map_fragment>', `
        float x = vCoals.x, y = vCoals.y, phase = vCoals.z;
        float t = coalTime * 2.65 + phase;
        float wave = 0.14 * sin(x * 12.0 + phase + 1.8 * cos(y * 6.0 - t))
                   + 0.076 * sin(x * 30.0 + sin(x * 43.0 + t) - t * 1.23)
                   + 0.05 * sin(x * 42.0 + y * 23.0 - t * 1.6);
        float heat = 1.12 + wave - y - abs(x - 0.5) * 0.42;
        vec3 coals = mix(vec3(0.07, 0.006, 0.001), vec3(2.42, 0.16, 0.012), smoothstep(0.0, 0.54, heat));
        diffuseColor.rgb = mix(coals, vec3(3.4, 1.35, 0.16), smoothstep(0.49, 0.97, heat));
      `);
  };
  mat.customProgramCacheKey = () => 'banked-coals';
  return mat;
}

export function gallery({ world, bays, heightAt, theme, own, ownSee, glow, texture, swayTime = { value: 0 } }) {
  const base = theme.base || theme.id;
  const glass = base === 'sanctum' || base === 'reliquary';
  const forge = base === 'crucible' || base === 'forged_hall';
  const infernal = base === 'crucible';
  const frames = new Map(), block = new THREE.BoxGeometry(), transform = new THREE.Object3D();
  const stone = ownSee(new THREE.MeshStandardMaterial({ color: '#b7aca0', roughness: 0.96 }));
  texture('calm_ashlar', { srgb: true, repeat: true, anisotropy: 2 }, map => {
    stone.map = map;
    stone.needsUpdate = true;
  });
  const metal = ownSee(new THREE.MeshStandardMaterial({ color: forge ? '#62391e' : '#966c37', roughness: 0.53, metalness: 0.5 }));
  const iron = ownSee(new THREE.MeshStandardMaterial({ color: '#262121', metalness: 0.48, roughness: 0.71 }));
  const fire = ownSee(infernal ? firebox(swayTime)
    : new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffbc65').multiplyScalar(forge ? 1.48 : 2.7) }));
  // Batch by geometry and material, including the small lights and ironwork.
  function part(geo, mat, bay, u, v, t, w = 1, h = 1, d = 1, tilt = 0) {
    const { x, z, sin, cos, yaw } = bay;
    transform.position.set(x + u * cos + t * sin, heightAt(x, z) + v, z - u * sin + t * cos);
    transform.rotation.set(0, yaw, tilt, 'YXZ');
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    if (!frames.has(geo)) frames.set(geo, new Map());
    const batch = frames.get(geo);
    if (!batch.has(mat)) batch.set(mat, []);
    batch.get(mat).push(transform.matrix.clone());
  }
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 12);
  const ball = new THREE.SphereGeometry(1, 10, 7);
  const openings = [];
  let lightMap = glow, intensity = infernal ? 1.65 : 0.82;
  if (glass || base === 'ossuary') {
    const arch = vault();
    const sheet = new THREE.PlaneGeometry(1, 1);
    let pane;
    if (glass) {
      lightMap = own(stainedGlass(base === 'sanctum'));
      intensity = 0.52;
      pane = ownSee(new THREE.MeshBasicMaterial({ map: lightMap, color: new THREE.Color(0.7, 0.66, 0.8),
        alphaTest: 0.4 }));
    }
    const wax = ownSee(new THREE.MeshStandardMaterial({ color: '#f7d29d', emissive: '#854615' }));
    for (const bay of bays) {
      const w = bay.span;
      part(arch, stone, bay, 0, 0, 0, w / 5.7);
      if (glass && (base === 'sanctum' || bay.i % 2 === 0)) {
        part(sheet, pane, bay, 0, 2.37, -0.37, w * 0.84, 4.41);
        part(block, stone, bay, 0, 0.18, 0, w * 0.89, 0.46, 0.85);
        part(block, metal, bay, 0, 0.4, 0, w * 0.91, 0.07, 0.91);
        openings.push(bay);
      } else {
        const shift = base === 'ossuary' ? 0 : -0.65;
        part(cylinder, stone, bay, shift, 0.16, 0.52, 0.67, 0.36, 0.67);
        part(cylinder, metal, bay, shift, 0.35, 0.52, 0.73, 0.065, 0.73);
        for (const [u, t, h] of [[-0.27, 0.39, 0.7], [0.09, 0.34, 1.08], [0.28, 0.71, 0.53], [-0.13, 0.8, 0.32]]) {
          part(cylinder, wax, bay, shift + u, 0.38 + h / 2, t, 0.12, h, 0.12);
          part(ball, fire, bay, shift + u, 0.55 + h, t, 0.062, 0.16, 0.062);
        }
        if (!glass) openings.push(bay);
      }
    }
  } else if (forge) {
    const flue = new THREE.CylinderGeometry(0.53, 1.36, 3.9, 12);
    const link = new THREE.TorusGeometry(0.12, 0.037, 5, 10);
    for (const bay of bays) {
      if (infernal) {
        part(block, stone, bay, 0, 1.04, 0, 3, 2.18, 2.32);
        part(flue, iron, bay, 0, 4.14, 0);
        for (const y of [2.26, 3.48, 5.91]) {
          const r = 1.43 - (y - 2.26) * 0.21;
          part(cylinder, metal, bay, 0, y, 0, r, 0.16, r);
        }
        for (const y of [0.2, 1.94]) part(block, iron, bay, 0, y, 0, 3.24, 0.24, 2.62);
        part(block, iron, bay, 0, 0.96, 1.21, 2.31, 1.5, 0.29);
        part(block, fire, bay, 0, 0.96, 1.37, 1.98, 1.08, 0.06);
        for (let i = -3; i <= 3; i++) part(block, iron, bay, i * 0.27, 1, 1.45, 0.117, 1.29, 0.13);
        for (const side of [-1, 1]) {
          part(block, metal, bay, side * 1.34, 1, 1.2, 0.12, 1.7, 0.08);
          for (const h of [0.42, 1.03, 1.58]) part(ball, metal, bay, side * 1.08, h, 1.36, 0.057, 0.057, 0.067);
        }
      } else {
        // A catenary of chain links holds an amber lantern between each pair of piers.
        for (let i = -12; i <= 12; i++) {
          const t = i / 24, y = 2.78 + 0.82 * (Math.cosh(t * 3.5) - 1);
          part(link, metal, bay, bay.span * t, y, 0, 1.74, i % 2 ? 0.42 : 1, 1, Math.atan(2.87 * Math.sinh(3.5 * t) / bay.span));
        }
        part(cylinder, fire, bay, 0, 2.02, 0, 0.42, 0.96, 0.42);
        for (const y of [1.50, 2.54]) part(cylinder, iron, bay, 0, y, 0, 0.57, 0.17, 0.57);
        for (let i = 0; i < 6; i++) part(block, metal, bay, Math.sin(i * Math.PI / 3) * 0.44, 2.02, Math.cos(i * Math.PI / 3) * 0.44, 0.077, 1.02, 0.077);
        part(ball, metal, bay, 0, 1.28, 0, 0.12, 0.21, 0.12);
        part(cylinder, metal, bay, 0, 2.64, 0, 0.14, 0.3, 0.14);
      }
      openings.push(bay);
    }
  }
  for (const [geo, batch] of frames) for (const [mat, matrices] of batch) {
    const mesh = new THREE.InstancedMesh(geo, mat, matrices.length);
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.castShadow = mat === stone || mat === iron;
    mesh.receiveShadow = true;
    world.add(mesh);
  }
  if (openings.length) {
    const spill = own(new THREE.MeshBasicMaterial({
      color: glass ? '#e5c4ff' : infernal ? '#ff5410' : '#ff983e', map: lightMap,
      transparent: true, depthWrite: false, vertexColors: true, blending: THREE.AdditiveBlending,
    }));
    spill.color.multiplyScalar(intensity);
    lightOnStone(world, heightAt, spill, openings, glass ? 4.28 : 3.88);
  }
}
