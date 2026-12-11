import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as THREE from 'three';
import { validateBytes } from 'gltf-validator';
import { MAX_PROP_BYTES, MAX_TEXTURE_BYTES } from './assets.js';
import { validateGLB } from './skinned-cast.js';
import { ASSET_VERSIONS } from './asset-versions.js';
import { THEME_CATALOG, resolveTheme } from './dungeon-themes.js';
import { createLens, lookFor } from './miniature-lens.js';
import { createHorizon, groundMaterial, groundSpec, MODEL_DIR, TEX_DIR } from './scenery-materials.js';

const asset = path => new URL('../static/' + path, import.meta.url);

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

test('each theme has a complete ground palette and a common study light', () => {
  for (const { id } of THEME_CATALOG) {
    const theme = resolveTheme({}, id);
    const spec = groundSpec(theme);
    const maps = [spec.a, spec.b, spec.c];
    if (spec.stage) maps.push(spec.stage, spec.stage + '_normal', spec.stage + '_rough');
    for (const map of maps) assert.ok(ASSET_VERSIONS[TEX_DIR + map + '.webp'], map);
    assert.ok(lookFor(theme).exposure > 0);
    assert.equal(lookFor(theme, true), lookFor({}, true));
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
