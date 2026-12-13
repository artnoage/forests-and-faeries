// Scenery on playable squares. Mesh dimensions are presentation only. The
// group keeps the original object id, transform, visibility and picking data.
import * as THREE from 'three';
import { cachedPropModel, loadPropModel } from './assets.js';
import { glowPatch, MODEL_DIR, rng, weatherStone } from './scenery-materials.js';

export function createProps(renderer, requestRender, tier) {
  let disposed = false;
  const PROP_FILES = {
    // The packed chest with a small cask is named "barricade" in the model set.
    // Keep map kinds and picking IDs unchanged, including standalone barrels.
    barrel: 'barrel', crate: 'barricade', table: 'table', bench: 'bench', brazier: 'brazier', lantern_post: 'lantern',
    shelf: 'shelf', altar: 'altar', kiln: 'kiln', bell: 'bell', ore_vein: 'orevein', pillar: 'pillar', sarcophagus: 'sarcophagus',
    rock: ['boulder', 'boulder2'],
  };
  const PROP_H = { barrel: 0.58, crate: 0.68, ore_vein: 0.6, table: 0.56, bench: 0.45, shelf: 1.4, altar: 0.72, bell: 1.4,
    kiln: 1.1, lantern_post: 1.5, sarcophagus: 0.62, rock: 0.62 };
  const CLUSTER = new Set(['barrel', 'crate', 'ore_vein', 'rock']);
  const STRETCH = { table: 1.8, bench: 1.8, shelf: 1.6, altar: 1.5, sarcophagus: 1.35, kiln: 1.25, bell: 1.4 };
  const GLOW = {
    brazier: [[1, 0, -1], 0.3, 0.6, 2.6],
    kiln: [[0.5, 1, -1.6], 0.62, 0.88, 2.2],
    lantern_post: [[0.33, 0.33, 0.33], 0.5, 0.72, 2.2],
    altar: [[0.5, 1, -1.6], 0.72, 0.95, 1.6],
  };
  const propMats = new Map();   // `${kind}|${tint}` -> Map(source material -> prepared clone)
  function prepared(kind, tint, src) {
    const key = `${kind}|${tint || ''}`;
    if (!propMats.has(key)) propMats.set(key, new Map());
    const cache = propMats.get(key);
    if (!cache.has(src)) {
      const m = src.clone();
      if (tint) m.color.multiply(new THREE.Color(tint));
      if (GLOW[kind]) glowPatch(m, GLOW[kind]);
      if (kind === 'rock') weatherStone(m, !!tint);
      cache.set(src, m);
    }
    return cache.get(src);
  }
  function attachWhenReady(path, attach) {
    const cached = cachedPropModel(path);
    if (cached) attach(cached);
    else loadPropModel(path).then(attach);
  }
  function dressProp(group, prop, { wallHeight = 0.86, tint = null } = {}) {
    if (!Object.hasOwn(PROP_FILES, prop.kind)) return;
    const files = [].concat(PROP_FILES[prop.kind]);
    const r = rng((prop.x + 1) * 73 + (prop.y + 1) * 151);
    const file = files[Math.floor(r() * files.length) % files.length];
    const path = `${MODEL_DIR}${file}.glb`;
    const attach = template => {
      if (!template || disposed || !group.parent) return;
      const w = Number(prop.width) || 1, d = Number(prop.depth) || 1;
      let H = PROP_H[prop.kind] || 0.8;
      if (prop.kind === 'brazier') H = Math.max(0.4, Math.min(1.1, Number(prop.height) || 0.65)) + 0.06;
      if (prop.kind === 'pillar') H = Math.max(0.7, Math.min(2.1, Number(prop.height) || wallHeight + 0.26));
      template.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(template);
      const size = bb.getSize(new THREE.Vector3());
      const alongX = w >= d, modelAlongX = size.x >= size.z;
      const turn = (alongX !== modelAlongX ? Math.PI / 2 : 0) + (prop.kind === 'shelf' ? Math.PI : 0);
      const mLong = Math.max(size.x, size.z), mShort = Math.max(1e-3, Math.min(size.x, size.z));
      const long = Math.max(w, d), short = Math.min(w, d);
      const slots = [];   // [ox, oz, slotLong, slotShort, yawJitter, sizeJitter]
      if (CLUSTER.has(prop.kind)) {
        for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) {
          slots.push([i - (w - 1) / 2, j - (d - 1) / 2, 1, 1, (r() - 0.5) * 1.4 + (r() < 0.5 ? Math.PI : 0), 0.84 + r() * 0.18]);
        }
      } else {
        const stretch = STRETCH[prop.kind] || 1;
        const n = Math.max(1, Math.round((long / short) / ((mLong / mShort) * stretch)));
        for (let k = 0; k < n; k++) {
          const off = (k + 0.5) * long / n - long / 2;
          slots.push([alongX ? off : 0, alongX ? 0 : off, long / n, short, (prop.facing || w === d || r() < 0.5) ? 0 : Math.PI, 1]);
        }
      }
      // Procedural benches, shelves and coffins have already been turned by
      // their parent group. The fitted models use world-aligned footprints.
      if (w !== d && prop.kind !== 'rock') group.rotation.y = 0;
      const procedural = [...group.children];
      for (const [ox, oz, sl, ss, jitter, sj] of slots) {
        const m = template.clone(true);
        m.position.set(-(bb.min.x + size.x / 2), -bb.min.y, -(bb.min.z + size.z / 2));
        const wrap = new THREE.Group();
        wrap.add(m);
        // Uniform scale that fits the slot's short side and the kind's height...
        let su = Math.min((ss - 0.08) / mShort, H / size.y) * sj;
        if (CLUSTER.has(prop.kind)) su = Math.min((Math.min(sl, ss) - 0.06) / mLong, H / size.y) * sj;
        // ...then stretch along the long side (furniture) or thicken (pillars).
        let sLong = su;
        if (!CLUSTER.has(prop.kind)) sLong = Math.min((sl - 0.08) / mLong, su * (STRETCH[prop.kind] || 1));
        if (prop.kind === 'pillar') {
          const sh = 0.67 * Math.min(sl, ss) / mLong;
          wrap.scale.set(sh, H / size.y, sh);
        } else if (modelAlongX) wrap.scale.set(Math.max(su, sLong), su, su);
        else wrap.scale.set(su, su, Math.max(su, sLong));
        wrap.rotation.y = turn + jitter;
        wrap.position.set(ox, 0, oz);
        wrap.userData.keep = true;
        wrap.traverse(c => {
          if (!c.isMesh) return;
          c.material = Array.isArray(c.material) ? c.material.map(x => prepared(prop.kind, tint, x)) : prepared(prop.kind, tint, c.material);
          c.castShadow = true; c.receiveShadow = true;
          c.userData.keep = true;
          if (group.userData.objectId != null) c.userData.objectId = group.userData.objectId;
        });
        group.add(wrap);
      }
      for (const child of procedural) if (!child.isLight && !(prop.kind === 'brazier' && child.userData.keep === true)) child.visible = false;
      renderer.shadowMap.needsUpdate = true;
      requestRender?.();
    };
    attachWhenReady(path, attach);
  }

  // Board tree cells: the generated oak (or snowy fir), fitted to a cell.
  function dressTree(group, snowy, onAttached) {
    const name = snowy ? 'pine' : 'oak';
    // The lightweight distant oak is a different sculpt. Use the same oak
    // for playable cells at every tier, keeping the fir for snowy maps.
    const path = MODEL_DIR + name + (snowy && tier === 'low' ? '_lo' : '') + '.glb';
    attachWhenReady(path, template => {
      if (!template || disposed || !group.parent) return;
      const model = template.clone(true);
      model.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(model), size = bb.getSize(new THREE.Vector3());
      const k = (snowy ? 2.38 : 2.02) / Math.max(1e-3, size.y);
      model.scale.setScalar(k);
      model.position.set(-(bb.min.x + size.x / 2) * k, -bb.min.y * k, -(bb.min.z + size.z / 2) * k);
      for (const child of group.children) if (!child.userData.keep) child.visible = false;
      group.add(model);
      onAttached(model);
      renderer.shadowMap.needsUpdate = true;
      requestRender();
    });
  }

  return {
    dressProp, dressTree,
    dispose() {
      disposed = true;
      for (const cache of propMats.values()) for (const mat of cache.values()) mat.dispose();
      propMats.clear();
    },
  };
}
