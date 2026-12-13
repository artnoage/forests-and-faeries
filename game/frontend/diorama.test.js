import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as THREE from 'three';
import { validateBytes } from 'gltf-validator';
import { MAX_PROP_BYTES, MAX_TEXTURE_BYTES, resetAssetCaches } from './assets.js';
import { createProps } from './scenery-props.js';
import { validateGLB } from './skinned-cast.js';
import { ASSET_VERSIONS } from './asset-versions.js';
import { THEME_CATALOG, resolveTheme } from './dungeon-themes.js';
import { createLens, lightFor, lookFor } from './miniature-lens.js';
import { gallery, hallPlan } from './scenery-halls.js';
import { createHorizon, groundMaterial, groundSpec, MODEL_DIR, TEX_DIR } from './scenery-materials.js';

const asset = path => new URL('../static/' + path, import.meta.url);

test('playable scenery uses the sculpted oak, chest, stone and fire models on every tier', t => {
  const requested = [];
  const location = Object.getOwnPropertyDescriptor(globalThis, 'location');
  t.after(() => {
    resetAssetCaches();
    if (location) Object.defineProperty(globalThis, 'location', location);
    else delete globalThis.location;
  });
  globalThis.location = { href: 'https://example.test/' };
  t.mock.method(globalThis, 'fetch', async url => {
    requested.push(new URL(url).pathname.split('/').pop());
    return { ok: false };
  });
  for (const tier of ['low', 'balanced', 'high']) {
    resetAssetCaches();
    requested.length = 0;
    const props = createProps({}, () => {}, tier);
    props.dressTree(new THREE.Group(), false, () => {});
    for (const kind of ['crate', 'barrel', 'pillar', 'brazier', 'sarcophagus']) {
      props.dressProp(new THREE.Group(), { kind, x: 2, y: 1 });
    }
    assert.deepEqual(requested, [
      'oak.glb', 'barricade.glb', 'barrel.glb', 'pillar.glb', 'brazier.glb', 'sarcophagus.glb',
    ]);
    props.dispose();
  }
});

test('all diorama meshes and textures fit the loader and have versioned URLs', async () => {
  for (const dir of [MODEL_DIR, TEX_DIR]) {
    const files = readdirSync(asset(dir));
    assert.deepEqual(files.sort(), Object.keys(ASSET_VERSIONS).filter(s => s.startsWith(dir)).map(s => s.slice(dir.length)).sort());
    for (const name of files) {
      const file = readFileSync(asset(dir + name));
      if (dir === TEX_DIR) {
        assert.ok(file.length <= MAX_TEXTURE_BYTES, name);
        assert.equal(file.toString('ascii', 8, 12), 'WEBP', name);
        continue;
      }
      assert.ok(file.length <= MAX_PROP_BYTES, name);
      const doc = validateGLB(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
      assert.ok(doc.meshes.length, name);
      const result = await validateBytes(new Uint8Array(file), { maxIssues: 10 });
      assert.equal(result.issues.numErrors, 0, name + ': ' + JSON.stringify(result.issues.messages));
    }
  }
});

test('each theme has a complete ground palette and lighting', () => {
  for (const { id } of THEME_CATALOG) {
    const theme = resolveTheme({}, id);
    const spec = groundSpec(theme);
    const maps = [spec.a, spec.b, spec.c];
    if (spec.stage) maps.push(spec.stage, spec.stage + '_normal', spec.stage + '_rough');
    for (const map of maps) assert.ok(ASSET_VERSIONS[TEX_DIR + map + '.webp'], map);
    assert.ok(lookFor(theme).exposure > 0);
  }
});

test('changing lighting preserves the original diorama palette for every theme', () => {
  for (const { id } of THEME_CATALOG) {
    const theme = resolveTheme({}, id);
    const original = structuredClone(lookFor(theme));
    const side = lightFor(theme, 'directional');
    const bright = lightFor(theme, 'bright');
    assert.ok(side.key[1] > original.key[1] && side.bloom[0] < original.bloom[0]);
    assert.ok(bright.hemi[2] > side.hemi[2] && bright.exposure > side.exposure);
    assert.deepEqual(bright.keyOffset, side.keyOffset);
    assert.deepEqual(lightFor(theme, 'classic'), original);
    assert.deepEqual(lightFor(theme, 'invalid'), original);
  }
});

test('horizon and pit masks coexist and the AO pass keeps its own shader variant', () => {
  const { patch, uniforms } = createHorizon(true);
  const mask = new THREE.DataTexture(new Uint8Array([0, 255]), 2, 1, THREE.RedFormat);
  const ground = patch(groundMaterial(groundSpec({ id: 'winter' }), [0.5, 0, 1, 0.5], mask));
  const shader = { ...THREE.ShaderLib.standard, uniforms: {} };
  ground.onBeforeCompile(shader);
  assert.equal(shader.uniforms.gMask.value, mask);
  assert.equal(shader.uniforms.stCam, uniforms.stCam);
  assert.ok(shader.fragmentShader.includes('texture2D(gMask'));
  assert.ok(shader.fragmentShader.includes('stFade'));
  const normals = patch(new THREE.MeshNormalMaterial(), { discardOnly: true });
  const normalShader = { ...THREE.ShaderLib.normal, uniforms: {} };
  normals.onBeforeCompile(normalShader);
  assert.match(normalShader.fragmentShader, /if \(stFade < 0\.5\) discard/);
  assert.match(normalShader.vertexShader, /vStCut/);
  assert.equal(normalShader.uniforms.stLow, uniforms.stLow);
  assert.notEqual(normals.customProgramCacheKey(), ground.customProgramCacheKey());
  mask.dispose();
  ground.dispose();
  normals.dispose();
});

test('software rendering and missing float buffers bypass postprocessing', () => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  for (const high of [false, true]) {
    let calls = 0;
    const renderer = { extensions: { has: () => false }, render(s, c) {
      assert.equal(s, scene);
      assert.equal(c, camera);
      calls++;
    } };
    const lens = createLens(renderer, scene, camera, high);
    lens.setSize(320, 480);
    lens.setLight(lookFor({ id: 'woodland' }));
    lens.render();
    assert.equal(calls, 1);
    lens.dispose();
  }
});

test('hall openings face inward and scenery and projected light stop outside the map', () => {
  for (const [width, height] of [[6, 6], [15, 11], [24, 20], [9, 28], [32, 8]]) {
    const { columns, bays } = hallPlan(width, height);
    const cx = (width - 1) / 2, cz = (height - 1) / 2;
    const distance = (x, z) => Math.max(Math.abs(x - cx) - width / 2, Math.abs(z - cz) - height / 2);
    assert.equal(columns.length, bays.length);
    for (const [i, bay] of bays.entries()) {
      const { x, z, sin, cos, span } = bay;
      assert.ok(Math.abs(distance(x, z) - 5) < 1e-6);
      assert.ok(distance(x + sin, z + cos) < 5);
      assert.ok(Math.abs(x - cos * span / 2 - columns[i][0]) < 1e-6);
      assert.ok(Math.abs(z + sin * span / 2 - columns[i][1]) < 1e-6);
    }
    for (const id of ['ossuary', 'forged_hall', 'crucible']) {
      const world = new THREE.Group();
      const allocated = new Set(), own = item => { allocated.add(item); return item; };
      gallery({ world, bays, heightAt: () => 0, theme: { id }, own, ownSee: own, glow: null, texture: () => {} });
      assert.ok(world.children.length < 16, 'batch repeats by material');
      const spill = world.children.find(mesh => !mesh.isInstancedMesh);
      const vertices = spill.geometry.attributes.position;
      for (let i = 0; i < vertices.count; i++) assert.ok(distance(vertices.getX(i), vertices.getZ(i)) > 0.25);
      for (const child of world.children) {
        if (child.isInstancedMesh) {
          const transform = new THREE.Matrix4();
          child.geometry.computeBoundingBox();
          for (let i = 0; i < child.count; i++) {
            child.getMatrixAt(i, transform);
            const box = child.geometry.boundingBox.clone().applyMatrix4(transform);
            assert.ok(box.max.x < -0.5 || box.min.x > width - 0.5 || box.max.z < -0.5 || box.min.z > height - 0.5);
          }
          child.dispose();
        }
        allocated.add(child.geometry);
      }
      for (const item of allocated) item.dispose();
    }
  }
});
