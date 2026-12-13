// Surround the playable grid with a landscape or a storyteller's study.
// Everything in this group is scenery. Picking and movement use only the board.
import * as THREE from 'three';
import { loadPropModel, loadTexture } from './assets.js';
import { createLens, lightFor, OUTDOOR } from './miniature-lens.js';
import { createStudy } from './study.js';
import { bracken, hangings, verge } from './scenery-details.js';
import { gallery, hallPlan } from './scenery-halls.js';
import {
  createHorizon, fbm, vnoise, rng, glowPatch, weatherStone, skyMaterial, groundSpec, groundMaterial,
  shaftMaterial, triplanarPatch, swayPatch, poolTexture, STONE_TINT, TEX_DIR, MODEL_DIR,
} from './scenery-materials.js';

export function createDiorama({ renderer, scene, camera, controls, tier, hemiLight, keyLight, fillLight, requestRender }) {
  const high = tier === 'high';
  const { uniforms: ST, patch: seeThroughMaterial } = createHorizon(high);
  const lens = createLens(renderer, scene, camera, high, mat => seeThroughMaterial(mat, { discardOnly: true }));
  const swayTime = { value: 0 };
  const glow = poolTexture();
  const wallTextures = new Set();
  let study = null, disposed = false, buildGen = 0, worldKey = '';
  let current = null;
  let lighting = 'classic';
  let boardInfo;
  keyLight.shadow.radius = 2.3;
  keyLight.shadow.bias = -0.00025;
  keyLight.shadow.normalBias = 0.025;
  const rimLight = new THREE.DirectionalLight('#ffffff', 1.4);
  rimLight.castShadow = false;
  scene.add(rimLight, rimLight.target);
  // Indoors, a soft overhead lamp keeps the play area readable while the halls fall into shadow.
  const lamp = new THREE.SpotLight('#ffe7c4', 0, 0, 0.6, 0.75, 0);
  lamp.castShadow = false;
  scene.add(lamp, lamp.target);

  const world = new THREE.Group(); world.name = 'diorama';
  scene.add(world);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMaterial());
  sky.isSky = true;
  sky.renderOrder = -10; sky.frustumCulled = false;
  scene.add(sky);

  const shafts = [];
  const disposables = new Set();
  const own = (o) => { disposables.add(o); return o; };
  const ownSee = (m) => own(seeThroughMaterial(m));

  function clearWorld() {
    buildGen++;
    world.traverse(o => {
      if (o.isInstancedMesh || o.isLight) disposables.add(o);
      if (o.geometry && !o.userData.sharedGeometry) disposables.add(o.geometry);
    });
    for (const d of disposables) d.dispose?.();
    disposables.clear();
    world.clear();
    shafts.length = 0;
    study = null;
    scene.environment = null;
    scene.environmentIntensity = 1;
  }

  // A slow texture decode for a previous map must never paint the next one.
  function texture(name, options, apply) {
    const gen = buildGen;
    loadTexture(TEX_DIR + name + '.webp', options).then(t => {
      if (!t) return;
      if (gen !== buildGen || disposed) { t.dispose(); return; }
      apply(own(t));
      requestRender();
    });
  }

  function applyLook(theme, inStudy) {
    const L = lightFor(theme, inStudy, lighting);
    current = L;
    const outdoor = !inStudy && OUTDOOR.has(theme.base || theme.id);
    scene.fog = null;
    ST.stFogColor.value.set(outdoor ? (L.haze || L.skyHorizon) : theme.bg);
    ST.stFogRange.value.set(...(inStudy ? [35, 75] : L.hazeRange || (outdoor ? [6, 43] : [2.5, 17])));
    scene.background.set(outdoor ? L.skyHorizon : theme.bg);
    sky.visible = outdoor;
    if (outdoor) {
      sky.material.uniforms.top.value.set(L.skyTop);
      sky.material.uniforms.horizon.value.set(L.skyHorizon);
    }
    hemiLight.color.set(L.hemi[0] || theme.hemiSky);
    hemiLight.groundColor.set(L.hemi[1] || theme.hemiGround);
    hemiLight.intensity = L.hemi[2];
    keyLight.color.set(L.key[0] || theme.keyColor);
    keyLight.intensity = L.key[1];
    fillLight.color.set(L.fill[0] || theme.fillColor);
    fillLight.intensity = L.fill[1];
    rimLight.color.set(L.rim[0]); rimLight.intensity = L.rim[1];
    lamp.intensity = L.lamp || 0;
    const distance = Math.max(1, keyLight.shadow.camera.right / 19);
    keyLight.position.set(...(L.keyOffset || [-9, 16, 7])).multiplyScalar(distance).add(keyLight.target.position);
    renderer.shadowMap.needsUpdate = true;
    renderer.toneMappingExposure = L.exposure;
    lens.setLight(L);
  }

  // The ground: one continuous painted surface. Flat over the play area (just under the
  // dim/dark overlays at 0.032 and the figures' plinths), rising into hills beyond it.
  const FLOOR_Y = 0.022;
  function terrain(width, height, theme, outdoor, chasm, inStudy, ice) {
    const cx = (width - 1) / 2, cz = (height - 1) / 2;
    const S = outdoor ? 150 : 90, seg = inStudy ? 1 : outdoor ? (high ? 192 : 112) : 88;
    const geo = new THREE.PlaneGeometry(inStudy ? width : S, inStudy ? height : S, seg, seg);
    geo.rotateX(-Math.PI / 2);
    const hw = width / 2 + 0.6, hh = height / 2 + 0.6;
    const heightAt = (x, z) => {
      const dx = Math.max(0, Math.abs(x - cx) - hw), dz = Math.max(0, Math.abs(z - cz) - hh);
      const d = Math.hypot(dx, dz);
      if (d <= 0) return FLOOR_Y;
      const rise = outdoor ? Math.pow(Math.max(0, d - 0.8), 1.25) * 0.09 : Math.max(0, d - 1.5) * 0.025;
      return FLOOR_Y + rise + (fbm(x * 0.11, z * 0.11) - 0.5) * (outdoor ? 2.6 : 0.8) * Math.min(1, d / 6);
    };
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + cx, z = pos.getZ(i) + cz;
      pos.setY(i, heightAt(x, z));
    }
    geo.translate(cx, 0, cz);
    geo.computeVertexNormals();
    // Cut the holes only inside the play area. A pit at the edge should not cut the scenery.
    let mask = null;
    if (chasm?.size) {
      const data = new Uint8Array(width * height).fill(255);
      for (const k of chasm) { const [x, y] = k.split(',').map(Number); if (x >= 0 && y >= 0 && x < width && y < height) data[y * width + x] = 0; }
      mask = own(new THREE.DataTexture(data, width, height, THREE.RedFormat, THREE.UnsignedByteType));
      mask.magFilter = mask.minFilter = THREE.NearestFilter;
      mask.wrapS = mask.wrapT = THREE.ClampToEdgeWrapping;
      mask.needsUpdate = true;
    }

    const spec = groundSpec(theme);
    const mat = own(seeThroughMaterial(groundMaterial(spec, [cx, cz, width / 2, height / 2], mask,
      ice ? 0.32 : outdoor ? 0.94 : 0.82)));
    const u = mat.userData.ground;
    const anisotropy = high ? 8 : 2;
    const layers = new Map();
    for (const [key, name] of [['tA', spec.a], ['tB', spec.b], ['tC', spec.c]]) {
      if (!layers.has(name)) layers.set(name, []);
      layers.get(name).push(key);
    }
    for (const [name, keys] of layers) {
      texture(name, { srgb: true, anisotropy }, t => {
        for (const key of keys) u[key].value = t;
      });
    }
    u.winterPath.value = (theme.base || theme.id) === 'winter' ? 0.8 : 0;
    if (ice) {
      u.stageMap.value = ice;
      u.stageBlend.value = 0.95;
    } else if (spec.stage) {
      texture(spec.stage, { srgb: true, anisotropy }, t => {
        u.stageMap.value = t;
        u.stageBlend.value = inStudy ? 0.95 : outdoor ? 0.58 : 0.54;
      });
      if (high) {
        const uv = geo.attributes.uv;
        for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) * 0.24, pos.getZ(i) * 0.24);
        mat.normalScale.setScalar(0.35);
        texture(spec.stage + '_normal', { anisotropy }, t => { mat.normalMap = t; mat.needsUpdate = true; });
        texture(spec.stage + '_rough', { anisotropy }, t => { mat.roughnessMap = t; mat.needsUpdate = true; });
      }
    }
    const ground = new THREE.Mesh(own(geo), mat);
    ground.receiveShadow = true;
    world.add(ground);
    return heightAt;
  }

  // Scatter points in a ring around the board, denser near it, never on the board.
  function scatter(width, height, count, inner, outer, seed, minGap) {
    const r = rng(seed);
    const cx = (width - 1) / 2, cz = (height - 1) / 2;
    const pts = [];
    for (let tries = 0; tries < count * 30 && pts.length < count; tries++) {
      const a = r() * Math.PI * 2;
      const t = Math.pow(r(), 1.7);
      const ex = width / 2 + inner + t * (outer - inner), ez = height / 2 + inner + t * (outer - inner);
      const x = cx + Math.cos(a) * ex, z = cz + Math.sin(a) * ez;
      if (Math.abs(x - cx) < width / 2 + inner && Math.abs(z - cz) < height / 2 + inner) continue;
      if (pts.some(p => (p[0] - x) ** 2 + (p[1] - z) ** 2 < minGap * minGap)) continue;
      pts.push([x, z, r(), r()]);
    }
    return pts;
  }

  // Instance every mesh of a loaded model at the given transforms.
  function instanceModel(model, transforms, { tint = null, castShadow = true, glow = null, see = true, sway = 0, weather = false } = {}) {
    model.updateMatrixWorld(true);
    const groupInv = new THREE.Matrix4().copy(model.matrixWorld).invert();
    const m = new THREE.Matrix4(), local = new THREE.Matrix4();
    model.traverse(child => {
      if (!child.isMesh) return;
      local.multiplyMatrices(groupInv, child.matrixWorld);
      let mat = Array.isArray(child.material) ? child.material.map(x => x.clone()) : child.material.clone();
      for (const x of Array.isArray(mat) ? mat : [mat]) {
        if (tint) x.color?.multiply(new THREE.Color(tint));
        if (glow) glowPatch(x, glow);
        if (weather) weatherStone(x, weather === 'snow');
        if (sway) {
          child.geometry.computeBoundingBox();
          const bbox = child.geometry.boundingBox;
          swayPatch(x, bbox.min.y + (bbox.max.y - bbox.min.y) * 0.25, sway / Math.max(1e-3, bbox.max.y - bbox.min.y), swayTime);
        }
        if (see) ownSee(x); else own(x);
      }
      const inst = new THREE.InstancedMesh(child.geometry, mat, transforms.length);
      inst.userData.sharedGeometry = true;
      transforms.forEach((t, i) => { m.multiplyMatrices(t, local); inst.setMatrixAt(i, m); });
      inst.castShadow = castShadow; inst.receiveShadow = true;
      inst.computeBoundingSphere();
      world.add(inst);
    });
  }

  // Simple stylised tree (trunk + three foliage clumps) used until the model loads,
  // and for distant rows where a model would cost too much.
  function proceduralTrees(points, heightAt, snowy, seed) {
    const r = rng(seed);
    const trunkGeo = own(new THREE.CylinderGeometry(0.09, 0.16, 1.6, 7).translate(0, 0.8, 0));
    const clump = own(new THREE.IcosahedronGeometry(0.75, 1));
    const bark = ownSee(new THREE.MeshStandardMaterial({ color: snowy ? '#3a3330' : '#4a3a28', roughness: 0.95 }));
    const leaf = ownSee(new THREE.MeshStandardMaterial({ color: snowy ? '#e6eef6' : '#ffffff', roughness: 0.9 }));
    const trunks = new THREE.InstancedMesh(trunkGeo, bark, points.length);
    const crowns = new THREE.InstancedMesh(clump, leaf, points.length * 3);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    const greens = snowy ? ['#dfe9f3', '#c9d8e8', '#b4c6da'] : ['#2f4f22', '#3f6428', '#4f7330', '#2a4420'];
    points.forEach(([x, z, a, b], i) => {
      const y = heightAt(x, z);
      const sc = 1.1 + a * 1.6;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), b * 6.283);
      m.compose(p.set(x, y, z), q, s.set(sc, sc * (1 + b * 0.4), sc));
      trunks.setMatrixAt(i, m);
      for (let k = 0; k < 3; k++) {
        const ang = k * 2.1 + b * 3;
        const off = k === 0 ? 0 : 0.42;
        const cs = sc * (k === 0 ? 1.0 : 0.74) * (0.9 + r() * 0.25);
        m.compose(p.set(x + Math.cos(ang) * off * sc, y + sc * (1.75 + (k === 0 ? 0.45 : 0.05) + r() * 0.2), z + Math.sin(ang) * off * sc),
          q, s.set(cs, cs * (0.85 + r() * 0.3), cs));
        crowns.setMatrixAt(i * 3 + k, m);
        crowns.setColorAt(i * 3 + k, c.set(greens[(i + k) % greens.length]).multiplyScalar(0.85 + r() * 0.3));
      }
    });
    trunks.castShadow = crowns.castShadow = true;
    trunks.receiveShadow = crowns.receiveShadow = true;
    world.add(trunks, crowns);
    return [trunks, crowns];
  }

  function rocks(points, heightAt, color, scale = 1) {
    const geo = own(new THREE.DodecahedronGeometry(0.5, 1));
    const p0 = geo.attributes.position;
    for (let i = 0; i < p0.count; i++) {
      const x = p0.getX(i), y = p0.getY(i), z = p0.getZ(i);
      const k = 0.8 + 0.35 * vnoise(x * 3 + 7, z * 3 + y * 2);
      p0.setXYZ(i, x * k, y * k * (y < 0 ? 0.5 : 0.8), z * k);
    }
    geo.computeVertexNormals();
    const mat = ownSee(new THREE.MeshStandardMaterial({ color, roughness: 0.92, flatShading: true }));
    const inst = new THREE.InstancedMesh(geo, mat, points.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    points.forEach(([x, z, a, b], i) => {
      q.setFromEuler(new THREE.Euler(a * 0.4, b * 6.28, 0));
      const sc = scale * (0.4 + a * 1.4);
      m.compose(p.set(x, heightAt(x, z) + sc * 0.12, z), q, s.set(sc * (1 + b * 0.5), sc, sc));
      inst.setMatrixAt(i, m);
    });
    inst.castShadow = true; inst.receiveShadow = true;
    world.add(inst);
  }

  function addShafts(width, height, color) {
    const cx = (width - 1) / 2, cz = (height - 1) / 2;
    const geo = own(new THREE.CylinderGeometry(0.6, 2.6, 22, 24, 1, true).translate(0, -11, 0));
    for (let i = 0; i < 5; i++) {
      const mat = own(shaftMaterial(color));
      const shaft = new THREE.Mesh(geo, mat);
      shaft.position.set(cx - width * 0.35 + i * width * 0.19, 17, cz - height * 0.4 + (i % 2) * height * 0.5);
      shaft.rotation.set(0.32, 0, -0.42 + i * 0.05);
      shaft.renderOrder = 5;
      world.add(shaft);
      shafts.push(mat);
    }
  }

  // Halls and caves: the floor continues into darkness between massive columns.
  function hall(width, height, theme, heightAt, cave) {
    const cx = (width - 1) / 2, cz = (height - 1) / 2;
    const ringPts = (ex, ez, n, seed) => {
      const rr = rng(seed), out = [];
      for (let i = 0; i < n; i++) {
        const t = (i + rr() * 0.3) / n * Math.PI * 2;
        // A rounded rectangle leaves all four corners clear even on a 32-square map.
        const edge = Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t)));
        out.push([cx + Math.cos(t) * ex / edge, cz + Math.sin(t) * ez / edge, rr(), rr()]);
      }
      return out;
    };
    const base = theme.base || theme.id;
    const tint = STONE_TINT[theme.id] || STONE_TINT[base] || null;
    const fallback = () => hallProcedural(width, height, theme, heightAt, cave);
    if (cave) {
      const inner = ringPts(width / 2 + 4.5, height / 2 + 4.5, 22, 5);
      const outer = ringPts(width / 2 + 10, height / 2 + 10, 30, 6);
      const tintCave = '#c4cedb';
      plant(['stalagmite'], items(inner, 2.0, 2.6), heightAt, { tint: tintCave, sink: 0.05, onFail: fallback });
      plant(['stalagmite_lo', 'stalagmite'], items(outer, 3.5, 4.0), heightAt, { tint: tintCave, castShadow: false, sink: 0.05 });
      const glints = scatter(width, height, 9, 0.8, 7, width * 3 + 1, 2.2);
      plant(['crystal'], items(glints, 0.55, 0.7), heightAt, { sink: 0.06, glow: [[0.5, -0.6, 0.9], 0.08, 0.35, 2.2] });
      crystalPools(glints);
      plant(['boulder_lo', 'boulder2'], items(scatter(width, height, 26, 0.5, 9, width * 7 + 3, 0.9), 0.35, 0.7), heightAt, { tint: '#a9b2bd', sink: 0.12 });
    } else {
      const ruined = base === 'catacombs';
      const { columns, bays } = hallPlan(width, height);
      const inner = ruined ? ringPts(width / 2 + 5.5, height / 2 + 5.5, 16, 5) : columns;
      if (ruined) {
        const under = scatter(width, height, high ? 42 : 22, 0.9, 8, 41 + width, 1.16);
        plant(['bush'], items(under, 0.51, 0.62), heightAt, { tint: '#b8da99', sink: 0.14 });
        plant(['boulder_lo'], items(scatter(width, height, 28, 1.4, 7, 37 + height, 1.06), 0.48, 0.86),
          heightAt, { tint: '#889c78', sink: 0.13 });
        const points = scatter(width, height, high ? 94 : 38, 0.48, 4.8, 91 + height, 0.43);
        verge({ world, points, heightAt, snowy: false, ownSee, swayTime });
      } else {
        gallery({ world, bays, heightAt, theme, own, ownSee, glow, texture, swayTime });
      }
      const outer = ringPts(width / 2 + 11.5, height / 2 + 11.5, 22, 6);
      const generation = buildGen;
      plant(['column'], ruined ? items(inner, 2.4, 4.2) : items(inner, 6.2, 0.01), heightAt, { tint, sink: 0, onFail: fallback }).then(([ok]) => {
        if (!ok || buildGen !== generation || ruined || base === 'crucible') return;
        hangings({ world, columns: inner, heightAt, cx, cz, theme, own, ownSee });
        requestRender();
      });
      plant(['column_lo', 'column'], items(outer, 6.8, 0.01), heightAt, { tint, castShadow: false, sink: 0 });
      plant(['ruin'], items(scatter(width, height, 8, 1.2, 4.5, width * 5 + 2, 1.6), 0.8, 0.9), heightAt, { tint, sink: 0.04 });
      plant(['boulder2', 'boulder'], items(scatter(width, height, 26, 0.6, 9, width * 7 + 3, 0.8), 0.22, 0.4), heightAt, { tint: '#8f8a82', sink: 0.15 });
      const crypt = ['catacombs', 'ossuary', 'reliquary'].includes(theme.id) || base === 'catacombs';
      const forge = base === 'crucible' || theme.id === 'forged_hall';
      if (crypt) {
        const tombs = scatter(width, height, 7, 1.6, 4.2, width * 9 + 5, 2.2).map(([x, z, a, b], i) => [x, z, 0.62, (Math.abs(x - cx) > Math.abs(z - cz) ? 0 : Math.PI / 2) + (b - 0.5) * 0.3, i, [x, z, a, b]]);
        plant(['sarcophagus'], tombs, heightAt, { tint, sink: 0 });
      }
      if (forge) {
        plant(['barrel', 'crate', 'barricade'], items(scatter(width, height, 12, 0.7, 4, width * 11 + 7, 0.75), 0.48, 0.14), heightAt, { sink: 0 });
      }
    }
  }

  function crystalPools(points) {
    const geo = own(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
    const mat = own(new THREE.MeshBasicMaterial({ map: glow, color: new THREE.Color('#8a5cff').multiplyScalar(0.5),
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    for (const [x, z] of points) {
      const pool = new THREE.Mesh(geo, mat);
      pool.scale.set(3.2, 1, 3.2);
      pool.position.set(x, FLOOR_Y + 0.006, z);
      pool.renderOrder = 2;
      world.add(pool);
    }
  }

  function hallProcedural(width, height, theme, heightAt, cave) {
    const cx = (width - 1) / 2, cz = (height - 1) / 2;
    const r = rng(width * 131 + height * 17);
    const stone = ownSee(new THREE.MeshStandardMaterial({ color: theme.pillarBody || '#4a4a48', roughness: 0.86, metalness: 0.04 }));
    const trim = ownSee(new THREE.MeshStandardMaterial({ color: theme.pillarTrim || '#3a3a38', roughness: 0.6, metalness: 0.25 }));
    const colGeo = own(new THREE.CylinderGeometry(0.55, 0.62, 9, 16).translate(0, 4.5, 0));
    const capGeo = own(new THREE.BoxGeometry(1.6, 0.5, 1.6));
    const stalGeo = own(new THREE.ConeGeometry(0.9, 6, 9).translate(0, 3, 0));
    const pts = [];
    const ring = (ex, ez, n) => {
      for (let i = 0; i < n; i++) {
        const t = i / n * Math.PI * 2;
        pts.push([cx + Math.cos(t) * ex, cz + Math.sin(t) * ez]);
      }
    };
    ring(width / 2 + 6.5, height / 2 + 6.5, cave ? 26 : 20);
    ring(width / 2 + 13, height / 2 + 13, cave ? 34 : 26);
    const geo = cave ? stalGeo : colGeo;
    const inst = new THREE.InstancedMesh(geo, cave ? ownSee(new THREE.MeshStandardMaterial({ color: theme.wallCap || '#445', roughness: 0.9, flatShading: true })) : stone, pts.length);
    const caps = cave ? null : new THREE.InstancedMesh(capGeo, trim, pts.length * 2);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    pts.forEach(([x, z], i) => {
      const y = heightAt(x, z);
      const sc = cave ? 0.6 + r() * 1.2 : 1;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28);
      m.compose(p.set(x, y, z), q, s.set(sc, cave ? sc * (0.6 + r()) : 1, sc));
      inst.setMatrixAt(i, m);
      if (caps) {
        m.compose(p.set(x, y + 0.25, z), q, s.set(1, 1, 1)); caps.setMatrixAt(i * 2, m);
        m.compose(p.set(x, y + 8.8, z), q, s.set(1, 1, 1)); caps.setMatrixAt(i * 2 + 1, m);
      }
    });
    inst.castShadow = true; inst.receiveShadow = true;
    world.add(inst);
    if (caps) { caps.castShadow = true; caps.receiveShadow = true; world.add(caps); }
    // Rubble along the foot of the columns.
    rocks(scatter(width, height, 70, 1.2, 10, width * 7 + 3, 0.7), heightAt, theme.wallCap || '#555', 0.55);
  }

  const stoneDone = new WeakSet();
  function dressStone(theme, wallMat, extraMats) {
    const base = theme.base || theme.id;
    const cave = base === 'caverns';
    const name = cave ? 'cave2' : 'calm_ashlar';
    const tint = cave ? '#a8b6c8'
      : base === 'crucible' ? '#c0907a' : (STONE_TINT[theme.id] || STONE_TINT[base] || '#d8d4cc');
    const uniforms = [];
    for (const [m, k] of [[wallMat, 1], ...extraMats.map(x => [x, 1.18])]) {
      if (!m || stoneDone.has(m)) continue;
      stoneDone.add(m);
      uniforms.push(triplanarPatch(m, m.map, cave ? 1.3 : 2.7, new THREE.Color(tint).multiplyScalar(k)));
    }

    if (!uniforms.length) return;
    loadTexture(TEX_DIR + name + '.webp', { srgb: true, anisotropy: high ? 8 : 2 }).then(t => {
      if (!t) return;
      if (disposed) { t.dispose(); return; }
      wallTextures.add(t);
      for (const u of uniforms) u.tpMap.value = t;
      requestRender();
    });
  }

  // The light follows the actual floor. One batch covers all the visible
  // lamps, and stops at pits and the brass edge of the tabletop.
  const pools = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({
    map: glow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  pools.renderOrder = 2;
  pools.visible = false;
  scene.add(pools);
  function lightPools({ fires, width, height, chasm, theme }) {
    pools.visible = fires.length > 0;
    if (!pools.visible) return;
    const pos = [], uv = [], colors = [], indices = [];
    for (const p of fires) {
      const color = new THREE.Color(theme.torchColor || '#ffb060').multiplyScalar(p.kind === 'altar' ? 0.32 : 0.66);
      const r = p.kind === 'kiln' ? 3.9 : 2.6;
      const cx = p.x + ((p.width || 1) - 1) / 2, cz = p.y + ((p.depth || 1) - 1) / 2;
      for (let z = Math.max(0, Math.round(cz - r)); z <= Math.min(height - 1, cz + r + 0.5); z++) {
        for (let x = Math.max(0, Math.round(cx - r)); x <= Math.min(width - 1, cx + r + 0.5); x++) {
          if (chasm.has(`${x},${z}`)) continue;
          const i = pos.length / 3;
          for (const dx of [-0.5, 0.5]) for (const dz of [-0.5, 0.5]) {
            pos.push(x + dx, FLOOR_Y + 0.004, z + dz);
            uv.push(0.5 + (x + dx - cx) / (2 * r), 0.5 + (z + dz - cz) / (2 * r));
            colors.push(color.r, color.g, color.b);
          }
          indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
        }
      }
    }
    pools.geometry.dispose();
    pools.geometry = new THREE.BufferGeometry();
    pools.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    pools.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    pools.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    pools.geometry.setIndex(indices);
    pools.visible = indices.length > 0;
  }

  // ---- generated world models, normalised to unit height and centred on their footprint
  const UP = new THREE.Vector3(0, 1, 0);
  const unitCache = new Map();
  function unitModel(name) {
    if (!high && ['oak', 'oak2', 'oak3', 'pine', 'pine2', 'pine3', 'column', 'stalagmite', 'boulder'].includes(name)) name += '_lo';
    if (!unitCache.has(name)) unitCache.set(name, loadPropModel(`${MODEL_DIR}${name}.glb`).then(m => {
      if (!m) return null;
      m.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(m), size = bb.getSize(new THREE.Vector3());
      const k = 1 / Math.max(1e-3, size.y);
      const norm = new THREE.Matrix4().makeScale(k, k, k)
        .multiply(new THREE.Matrix4().makeTranslation(-(bb.min.x + size.x / 2), -bb.min.y, -(bb.min.z + size.z / 2)));
      return { model: m, norm };
    }).catch(() => null));
    return unitCache.get(name);
  }
  // items: [x, z, height, yaw, variant, point]; onFail gets the items whose model did not load.
  function plant(names, items, heightAt, { tint = null, castShadow = true, sink = 0.03, glow = null, sway = 0, onFail = null } = {}) {
    const gen = buildGen;
    const byName = new Map();
    for (const it of items) {
      const name = names[it[4] % names.length];
      if (!byName.has(name)) byName.set(name, []);
      byName.get(name).push(it);
    }
    return Promise.all([...byName].map(([name, list]) => unitModel(name).then(u => {
      if (gen !== buildGen) return true;
      if (!u) { onFail?.(list); return false; }
      const q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
      const transforms = list.map(([x, z, h, yaw]) => new THREE.Matrix4().compose(
        p.set(x, heightAt(x, z) - sink * h, z), q.setFromAxisAngle(UP, yaw), sc.setScalar(h)).multiply(u.norm));
      const base = boardInfo.theme.base || boardInfo.theme.id;
      const cold = base === 'winter' || base === 'frost';
      const weather = cold && (name === 'bush' || name.startsWith('boulder')) ? 'snow'
        : base === 'woodland' && name.startsWith('boulder') ? 'moss' : false;
      instanceModel(u.model, transforms, { tint, castShadow, glow, sway, weather });
      renderer.shadowMap.needsUpdate = true; requestRender?.();
      return true;
    })));
  }
  const items = (pts, hMin, hVar, offset = 0) => pts.map(([x, z, a, b], i) => [x, z, hMin + a * hVar, b * 6.283, i + offset, [x, z, a, b]]);

  // An object or lighting update rebuilds the interactive board. The landscape
  // has its own lifetime, so the sky, lights and ground stay put during play.
  function buildWorld(info, inStudy) {
    if (boardInfo !== info) lightPools(info);
    boardInfo = info;
    const { map, theme, width, height, wallMat, chasm, extraMats, ice, rimCells } = info;
    const base = theme.base || theme.id;
    const outdoor = OUTDOOR.has(base);
    if (!outdoor && !theme.textures) dressStone(theme, wallMat, extraMats);
    const key = JSON.stringify([inStudy, map.name, theme.id, width, height, !!ice, [...chasm].sort(), rimCells, map.scene?.props]);
    if (key === worldKey) return;
    worldKey = key;
    clearWorld();
    // Frame the board and its near ring before aiming the light.
    const cx = (width - 1) / 2, cz = (height - 1) / 2;
    const span = Math.hypot(width, height) / 2 + (outdoor ? 7 : 5);
    Object.assign(keyLight.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: 90 });
    keyLight.shadow.camera.updateProjectionMatrix();
    keyLight.target.position.set(cx, 0, cz);
    applyLook(theme, inStudy);
    const heightAt = terrain(width, height, theme, outdoor, chasm, inStudy, ice);
    const L = current;
    if (rimCells?.length) {
      const snowy = base !== 'woodland', r = rng(width * 17 + height);
      const points = [], stones = [];
      for (const [x, z] of rimCells) {
        if (r() < 0.48) stones.push([x, z, r(), r()]);
        if (r() < (snowy ? 0.33 : 0.79)) {
          points.push([x + (r() - 0.5) * 0.53, z + (r() - 0.5) * 0.53, 0.69 + r() * 0.48, r() * Math.PI * 2]);
        }
      }
      bracken({ world, points, ownSee, swayTime, snowy });
      plant(['boulder_lo'], items(stones, 0.32, 0.24), () => 0.09, { tint: snowy ? '#c6d6ee' : '#c8c0a3', sink: 0.1 });
    }
    if (inStudy) {
      study = createStudy({ world, scene, width, height, own, texture, high, glow,
        patch: seeThroughMaterial, requestRender });
    } else if (outdoor) {
      const snowy = base !== 'woodland';
      const pass = base === 'frost';
      const near = scatter(width, height, pass ? 14 : high ? 52 : 28, pass ? 4.5 : 1.9, 9.5, width * 31 + height, 1.55);
      const far = scatter(width, height, high ? 158 : 64, 7.5, 39, width * 13 + height * 7, 1.7);
      const under = scatter(width, height, high ? 34 : 10, 0.5, 5.5, width * 5 + 11, 0.8);
      const stones = scatter(width, height, high ? 18 : 8, 0.68, 9, 99 + width, 1.3);
      const odd = scatter(width, height, 9, 1.2, 8, 7 + height * 3, 2.5);
      const trees = snowy ? ['pine', 'pine2'] : ['oak', 'oak2', 'oak3', 'pine3', 'oak'];
      const treesLo = snowy ? ['pine_lo', 'pine2_lo'] : ['oak_lo', 'oak2_lo', 'oak3_lo', 'pine3_lo', 'oak_lo'];
      const tint = snowy ? '#e6edf4' : null;
      const fallback = list => proceduralTrees(list.map(it => it[5]), heightAt, snowy, 7);
      plant(trees, items(near, snowy ? 3.0 : 2.6, 2.0), heightAt, { tint, sink: snowy ? 0.075 : 0.03, sway: 0.022, onFail: fallback });
      plant(treesLo, items(far, snowy ? 4.2 : 3.8, 3.2), heightAt, { tint, sink: snowy ? 0.087 : 0.04, castShadow: false, sway: 0.02, onFail: fallback });
      plant(['bush'], items(under, 0.42, 0.42), heightAt, { tint: snowy ? '#cdd8e4' : '#d8e6c8', sink: 0.08 });
      plant(['boulder', 'boulder2'], items(stones, 0.45, 0.9), heightAt, { tint: snowy ? '#c2ccd8' : null, sink: 0.1 });
      plant(snowy ? ['stump', 'boulder2'] : ['stump', 'ruin', 'stump'], items(odd, 0.7, 0.6), heightAt, { tint: snowy ? '#c9d2dc' : null, sink: 0.05 });
      const points = scatter(width, height, high ? 130 : 42, 0.47, 4, 317 + height, 0.39);
      verge({ world, points, heightAt, snowy, ownSee, swayTime });
      if (pass) {
        const crags = scatter(width, height, high ? 33 : 18, 1.92, 9.5, 725 + width, 1.58);
        plant(['boulder', 'boulder2'], items(crags, 1.04, 1.47), heightAt, { tint: '#abc1de', sink: 0.13 });
        const spires = scatter(width, height, 14, 2.1, 7, 37 + height, 2.3);
        plant(['crystal'], items(spires, 0.59, 0.77), heightAt, { tint: '#96e9ff', sink: 0.07 });
      }
      if (high && L.shafts) addShafts(width, height, L.shafts);
    } else {
      hall(width, height, theme, heightAt, base === 'caverns');
    }
    ST.stRect.value.set((width - 1) / 2, (height - 1) / 2, width / 2 + 0.35, height / 2 + 0.35);
    const lampH = Math.max(width, height) * 0.8 + 7;
    lamp.position.set(cx, lampH, cz + 1.5);
    lamp.target.position.set(cx, 0, cz);
    lamp.angle = Math.min(1.2, Math.atan((Math.hypot(width, height) / 2 + 1.2) / lampH) * 1.08);
    fillLight.position.set(cx + 7.5, 5.5, cz - 6.5);
    fillLight.target.position.set(cx, 0, cz);
    fillLight.target.updateMatrixWorld();
  }

  const camDir = new THREE.Vector3();
  function render(now) {
    // Rim light from behind the figures, as seen from the camera.
    camera.getWorldDirection(camDir);
    const t = controls?.target || new THREE.Vector3();
    // Keep its reflection off the centre of the polished tabletop.
    rimLight.position.set(t.x + camDir.x * 12 - camDir.z * 6, t.y + 10, t.z + camDir.z * 12 + camDir.x * 6);
    rimLight.target.position.copy(t);
    ST.stCam.value.copy(camera.position);
    ST.stLow.value = study ? 0 : 1 - THREE.MathUtils.smoothstep(-camDir.y, 0.41, 0.66);
    sky.position.copy(camera.position);
    for (const s of shafts) s.uniforms.time.value = now;

    swayTime.value = (now * 0.001) % 10000;
    study?.tick(swayTime.value, camera);
    lens.render();
  }

  function dispose() {
    disposed = true;
    clearWorld();
    for (const t of wallTextures) t.dispose();
    wallTextures.clear();
    lens.dispose();
    pools.geometry.dispose();
    pools.material.dispose();
    glow.dispose();
    sky.geometry.dispose();
    sky.material.dispose();
  }

  return {
    buildWorld, render, dispose, setSize: lens.setSize,
    setLighting(mode) {
      if (disposed || lighting === mode) return;
      lighting = mode;
      if (boardInfo) { applyLook(boardInfo.theme, !!study); requestRender(); }
    },
    setStudy(on) { if (boardInfo) buildWorld(boardInfo, on); requestRender(); },
  };
}
