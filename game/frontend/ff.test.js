// Unit checks for the Forests and Faeries scene modules and page files.
//   cd webgame/ff/frontend && npm ci && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as THREE from 'three';
import { resolveCastKey, validateGLB, CAST_MODELS, createCastAsset, castVariant } from './skinned-cast.js';
import { THEMES, THEME_CATALOG, resolveTheme } from './dungeon-themes.js';
import { versioned } from './asset-versions.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const ff = path.resolve(here, '..');
const read = rel => readFileSync(path.join(ff, rel), 'utf8');
const json = rel => JSON.parse(read(rel));

const encounterFiles = dir => readdirSync(path.join(ff, dir)).filter(f => f.endsWith('.json')).map(f => json(`${dir}/${f}`));
const encounters = [...encounterFiles('encounters'), ...encounterFiles('encounters/private')];

test('every hero and monster of the catalogue has a figure', () => {
  for (const enc of encounters) {
    for (const preset of enc.presets) {
      for (const hero of preset.party) assert.ok(resolveCastKey({ content: hero, team: 'heroes', id: hero }), hero);
      for (const monster of preset.roster) {
        const key = resolveCastKey({ content: monster, team: 'monsters', id: `${monster}-1` });
        assert.ok(key && CAST_MODELS[key], monster);
      }
    }
  }
  assert.equal(resolveCastKey({ content: 'goblin_minion', team: 'monsters' }), 'goblin');
  assert.equal(resolveCastKey({ content: 'goblin_warrior', team: 'monsters' }), 'goblin');
  assert.equal(resolveCastKey({ content: 'goblin_boss', team: 'monsters' }), 'goblin_boss');
  assert.equal(resolveCastKey({ content: 'animated_armor', team: 'monsters', id: 'animated_armor-1' }), 'animated_armor');
  assert.equal(resolveCastKey({ content: 'kobold_warrior', team: 'monsters', id: 'kobold_warrior-1' }), 'kobold_warrior');
  for (const fey of ['violet_fungus', 'giant_wasp', 'satyr', 'steam_mephit', 'blink_dog', 'sprite',
    'dryad', 'bugbear_warrior', 'harpy', 'sea_hag', 'green_hag', 'will_o_wisp', 'ogre', 'owlbear']) {
    assert.equal(resolveCastKey({ content: fey, team: 'monsters', id: `${fey}-1` }), fey);
  }
  for (const base of ['guy', 'elion', 'curogana', 'mara', 'ilyra', 'chruna', 'vesper']) {
    for (const lv of [1, 2, 3]) {
      assert.equal(resolveCastKey({ content: `${base}_l${lv}`, base_id: base, level: lv, team: 'heroes', id: `${base}_l${lv}` }), base);
      assert.equal(resolveCastKey({ content: `${base}_l${lv}`, team: 'heroes', id: `${base}_l${lv}` }), base);
    }
  }
  assert.equal(resolveCastKey({ content: 'unknown_creature', team: 'monsters', id: 'unknown-1', kind: 'unknown' }), null);
});

test('every catalogue theme exists, and the mausoleum themes light violet', () => {
  const ids = new Set(THEME_CATALOG.map(t => t.id));
  for (const enc of encounters) {
    assert.ok(THEMES[enc.theme] && ids.has(enc.theme), enc.theme);
    for (const preset of enc.presets) if (preset.theme) assert.ok(THEMES[preset.theme], preset.theme);
  }
  for (const id of ['mausoleum', 'mausoleum_crypt', 'mausoleum_caves']) {
    assert.ok(THEMES[id].flame && /^#[89a-c]/i.test(THEMES[id].torchColor), id);
    assert.equal(resolveTheme({ theme: id }, null).id, id);
  }
  assert.ok(THEMES.woodland && ids.has('woodland'), 'woodland theme exists in catalog');
  assert.equal(resolveTheme({ scene: { theme: 'woodland' } }, null).id, 'woodland', 'scene.theme resolves to woodland');
  assert.equal(resolveTheme({ tiles: ['#####', '#.T.#', '#####'] }, null).id, 'woodland', 'T tree cells default to woodland');
  assert.equal(resolveTheme({ scene: { theme: 'woodland' }, tiles: ['#####', '#.T.#', '#####'] }, 'caverns').id, 'caverns', 'explicit override beats woodland');
  assert.equal(resolveTheme({ theme: 'ossuary' }, 'mausoleum').id, 'mausoleum', 'an explicit choice wins');
});

test('forest maps use woodland theme and oak_tree.glb prop is valid and versioned', async () => {
  const { createHash } = await import('node:crypto');
  for (const mapId of ['whispering_glade', 'bramble_hollow', 'mire_crossing']) {
    const doc = json(`maps/${mapId}.json`);
    assert.equal(doc.scene?.theme, 'woodland', `${mapId} sets scene.theme = woodland`);
  }
  const bytes = readFileSync(path.join(ff, 'static/props/oak_tree.glb'));
  const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const gltf = validateGLB(ab);
  assert.ok(gltf.meshes?.length >= 2, 'oak_tree.glb has trunk and canopy meshes');
  const digest = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  assert.equal(versioned('props/oak_tree.glb'), `props/oak_tree.glb?v=${digest}`, 'oak_tree.glb carries content hash');
  assert.ok(read('assets.py').includes("'props/oak_tree.glb'"), 'oak_tree.glb is in PROP_FILES');
  assert.ok(read('catalogue.py').includes("'woodland'"), 'woodland is in catalogue THEMES');
  assert.ok(read('static/app.js').includes("id: 'woodland'"), 'woodland is in THEME_SWATCHES');
});

test('winter and frost public themes are wired everywhere and used by The Fourteenth Chair', () => {
  const ids = new Set(THEME_CATALOG.map(t => t.id));
  for (const id of ['winter', 'frost']) {
    assert.ok(THEMES[id] && ids.has(id), `${id} theme exists in catalog`);
    assert.ok(THEMES[id].snowfall === true, `${id} enables snowfall`);
    assert.equal(resolveTheme({ theme: id }, null).id, id, `encounter theme resolves to ${id}`);
    assert.equal(resolveTheme({ scene: { theme: id } }, null).id, id, `scene.theme resolves to ${id}`);
    assert.equal(resolveTheme({ theme: 'woodland' }, id).id, id, `explicit override resolves to ${id}`);
    assert.ok(read('catalogue.py').includes(`'${id}'`), `${id} is in catalogue THEMES`);
    assert.ok(read('sandbox.py').includes(`'${id}'`), `${id} is in sandbox PUBLIC_THEMES`);
    assert.ok(read('static/app.js').includes(`id: '${id}'`), `${id} is in THEME_SWATCHES`);
    assert.ok(read('static/style.css').includes(`.th-${id}`), `.th-${id} swatch is in style.css`);
    assert.ok(read('static/sandbox.js').includes(`${id}:`), `${id} is in sandbox.js THEMES`);
    assert.ok(read('static/sandbox.css').includes(`[data-theme="${id}"]`), `${id} is in sandbox.css`);
  }
  for (const encId of ['fth_road', 'fth_tracks', 'fth_milestone']) {
    assert.equal(json(`encounters/${encId}.json`).theme, 'winter', `${encId} uses winter`);
  }
  for (const encId of ['fth_ridge', 'fth_mere', 'fth_bridge', 'fth_gorge']) {
    assert.equal(json(`encounters/${encId}.json`).theme, 'frost', `${encId} uses frost`);
  }
  assert.equal(json('encounters/fth_mere.json').scene?.surface, 'ice', 'fth_mere uses frozen ice surface');
  for (const file of readdirSync(path.join(ff, 'encounters')).filter(f => f.startsWith('fth_') && f.endsWith('.json'))) {
    const enc = json(`encounters/${file}`);
    assert.ok(!String(enc.theme).startsWith('mausoleum'), `${file} must not use private mausoleum themes`);
  }
});

test('the mausoleum texture paths are the ones the server allows', () => {
  const server = read('assets.py');
  for (const set of Object.values(THEMES.mausoleum.textures)) {
    for (const file of typeof set === 'string' ? [set] : Object.values(set)) {
      const name = path.basename(file, '.webp');
      assert.ok(server.includes(`'${name}'`), `${file} is in TEXTURE_FILES`);
    }
  }
});

test('GLB validation refuses external resources and bad headers', () => {
  const encode = obj => {
    const text = new TextEncoder().encode(JSON.stringify(obj));
    const padded = new Uint8Array(Math.ceil(text.length / 4) * 4).fill(0x20);
    padded.set(text);
    const buffer = new ArrayBuffer(12 + 8 + padded.length);
    const view = new DataView(buffer);
    view.setUint32(0, 0x46546c67, true); view.setUint32(4, 2, true); view.setUint32(8, buffer.byteLength, true);
    view.setUint32(12, padded.length, true); view.setUint32(16, 0x4e4f534a, true);
    new Uint8Array(buffer, 20).set(padded);
    return buffer;
  };
  assert.ok(validateGLB(encode({ asset: { version: '2.0' } })));
  assert.throws(() => validateGLB(encode({ asset: { version: '2.0' }, images: [{ uri: 'https://example.com/x.png' }] })));
  assert.throws(() => validateGLB(new ArrayBuffer(8)));
});

test('the page has no inline styles or scripts and no private paths', () => {
  const html = read('static/index.html');
  assert.doesNotMatch(html, /\sstyle\s*=/i);
  assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)[^>]*>\s*\S/i);
  assert.doesNotMatch(html, /\son[a-z]+\s*=\s*["']/i);
  for (const id of [
    'difficulty-step', 'levels-step', 'difficulty-tabs', 'hero-level-tabs', 'start-party-bar',
    'art-armor', 'art-kobold', 'art-barbarian', 'art-bard',
    'action-art-bardic_inspiration', 'action-art-faerie_fire', 'action-art-see_invisibility', 'action-art-vicious_mockery',
    'art-violet_fungus', 'art-giant_wasp', 'art-satyr', 'art-steam_mephit',
    'art-blink_dog', 'art-sprite', 'art-dryad', 'art-bugbear_warrior',
    'art-harpy', 'art-sea_hag', 'art-green_hag', 'art-will_o_wisp', 'art-ogre', 'art-owlbear',
  ]) {
    assert.ok(html.includes(`id="${id}"`), `index.html contains #${id}`);
  }
  const app = read('static/app.js');
  for (const fey of [
    'violet_fungus', 'giant_wasp', 'satyr', 'steam_mephit', 'blink_dog', 'sprite',
    'dryad', 'bugbear_warrior', 'harpy', 'sea_hag', 'green_hag', 'will_o_wisp', 'ogre', 'owlbear',
  ]) {
    assert.ok(app.includes(`'${fey}'`), `app.js maps portrait for ${fey}`);
  }
  assert.ok(app.includes('will_o_wisp: "Will-o\'-Wisp"'), 'app.js formats Will-o\'-Wisp name');
  assert.ok(app.includes('Invisible — heard here'), 'app.js tags non-hidden invisible creatures');
  assert.ok(app.includes('square_attack'), 'app.js supports attack-a-square actions');
  assert.ok(read('frontend/scene3d.js').includes('Invisible — heard here'), 'scene3d.js tags non-hidden invisible creatures');
  assert.ok(read('catalogue.py').includes("'will_o_wisp': \"Will-o'-Wisp\""), 'catalogue.py formats Will-o\'-Wisp name');
  assert.doesNotMatch(app, /\bstyle\s*=\s*\\?["'`]/i, 'no style="" built in app.js');
  for (const text of [html, app, read('static/style.css')]) {
    assert.doesNotMatch(text, /\/home\/|theater/i);
  }
});

test('the release models match the figures the scene knows', () => {
  const models = readdirSync(path.join(ff, 'static/models')).sort();
  assert.deepEqual(models, Object.values(CAST_MODELS).map(m => path.basename(m.file)).sort());
});


test('no inline style text: the canvas is sized by the stylesheet (Firefox CSP)', () => {
  // Gecko refuses style text under style-src 'self'; single CSSOM properties set by
  // three.js and OrbitControls (cursor, touchAction) are allowed in every browser.
  const bundle = read('static/scene3d.js');
  assert.doesNotMatch(bundle, /cssText/, 'no style.cssText in the bundle');
  assert.doesNotMatch(bundle, /setAttribute\(\s*["']style["']/, 'no style attribute writes in the bundle');
  for (const file of ['scene3d.js', 'dungeon-themes.js', 'assets.js', 'skinned-cast.js', 'combat-effects.js', 'character-motion.js']) {
    let source;
    try { source = read(`frontend/${file}`); } catch { continue; }
    assert.doesNotMatch(source, /\.style\.[A-Za-z]+\s*=[^=]|cssText|setAttribute\(\s*["']style/, `${file} sets no inline style`);
  }
  assert.doesNotMatch(read('static/app.js'), /cssText|setAttribute\(\s*["']style/);
  const css = read('static/style.css');
  const rule = css.match(/\.scene-view canvas\s*\{([^}]*)\}/);
  assert.ok(rule && /width:\s*100%/.test(rule[1]) && /height:\s*100%/.test(rule[1]) && /touch-action:\s*none/.test(rule[1]));
  assert.match(css, /\.scene-view canvas\.is-busy\s*\{[^}]*cursor:\s*progress/);
});

function fakeGltf({ clips = [] } = {}) {
  const scene = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
  mesh.name = 'Body';
  scene.add(mesh);
  const animations = clips.map(name => new THREE.AnimationClip(name, 1, [
    new THREE.NumberKeyframeTrack('Body.position[y]', [0, 1], [0, 0.1]),
  ]));
  return { scene, animations };
}

test('a static figure is not treated as rigged; a figure with clips is', () => {
  const still = createCastAsset(fakeGltf(), 'goblin').createInstance({ id: 'goblin_warrior-1', content: 'goblin_warrior', team: 'monsters' });
  assert.equal(still.rig.isSkinned, false, 'no clips: tips over and dissolves on death');
  assert.equal(still.rig.death(500), false);
  const rigged = createCastAsset(fakeGltf({ clips: ['idle', 'death'] }), 'goblin').createInstance({ id: 'goblin_warrior-1', content: 'goblin_warrior', team: 'monsters' });
  assert.equal(rigged.rig.isSkinned, true);
  assert.equal(rigged.rig.death(500), true);
});

test('a figure that dies after another clip lies down; a revived one stands', () => {
  // Each clip holds Body at its own height: idle 0, hit 0.2, death -1 (lying).
  const scene = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), new THREE.MeshStandardMaterial());
  body.name = 'Body'; scene.add(body);
  const clip = (name, y) => new THREE.AnimationClip(name, 1, [new THREE.NumberKeyframeTrack('Body.position[y]', [0, 1], [y, y])]);
  const inst = createCastAsset({ scene, animations: [clip('idle', 0), clip('hit', 0.2), clip('death', -1)] }, 'goblin')
    .createInstance({ id: 'goblin_warrior-1', content: 'goblin_warrior', team: 'monsters' });
  const y = () => { let v = null; inst.model.traverse(o => { if (o.name === 'Body') v = o.position.y; }); return v; };
  inst.rig.idle(120000);
  assert.equal(y(), 0);
  inst.rig.hit(500);   // a hit settles back into idle
  inst.rig.death(9999);
  assert.ok(Math.abs(y() + 1) < 1e-6, `lying after death(9999), got ${y()}`);
  inst.rig.death(9999);
  assert.ok(Math.abs(y() + 1) < 1e-6, 'still lying on the next update');
  inst.rig.reset();
  assert.equal(y(), 0, 'reset stands the figure up');
});

test('the goblin minion is a smaller, paler goblin than the warrior', () => {
  assert.deepEqual(castVariant({ content: 'goblin_minion' }), { scale: 0.9, tint: '#e6edcf' });
  assert.equal(castVariant({ content: 'goblin_warrior' }), null);
  assert.equal(castVariant({ id: 'goblin_minion-2' })?.scale, 0.9);
  const asset = createCastAsset(fakeGltf(), 'goblin');
  const colorOf = inst => { let c = null; inst.model.traverse(o => { if (o.isMesh) c = o.material.color.getHexString(); }); return c; };
  const scaleOf = inst => inst.model.children[0].scale.x;
  const minion = asset.createInstance({ id: 'goblin_minion-1', content: 'goblin_minion', team: 'monsters' });
  const warrior = asset.createInstance({ id: 'goblin_warrior-1', content: 'goblin_warrior', team: 'monsters' });
  assert.equal(scaleOf(minion), 0.9);
  assert.equal(scaleOf(warrior), 1);
  assert.equal(colorOf(warrior), 'ffffff');
  assert.equal(colorOf(minion), new THREE.Color('#ffffff').multiply(new THREE.Color('#e6edcf')).getHexString());
  assert.ok(minion.height < warrior.height);
});

test('catalogue blurbs list three heroes with commas', () => {
  for (const enc of encounters) {
    for (const preset of enc.presets) {
      assert.doesNotMatch(preset.blurb, /\b\w+ and \w+ and \w+/, `${enc.id}/${preset.id}: ${preset.blurb}`);
      assert.doesNotMatch(preset.blurb, /mummys/);
    }
  }
});


test('every figure is rigged with the clips the scene plays', async () => {
  const { createHash } = await import('node:crypto');
  const need = { mara: ['slash', 'cast', 'guard'], ilyra: ['cast', 'cast_area'], chruna: ['slash', 'cast', 'guard'], vesper: ['slash', 'cast', 'guard'], goblin: ['slash', 'arrow'],
    goblin_boss: ['slash', 'arrow'], animated_armor: ['slash', 'guard'], kobold_warrior: ['slash', 'arrow', 'guard'],
    ogre: ['slash', 'arrow'], owlbear: ['slash'],
    guy: ['slash'], elion: ['cast'], curogana: ['cast'] };
  for (const [key, spec] of Object.entries(CAST_MODELS)) {
    const bytes = readFileSync(path.join(ff, 'static', spec.file));
    const doc = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'));
    const clips = new Set((doc.animations || []).map(a => a.name));
    for (const name of ['idle', 'walk', 'hit', 'death', ...(need[key] || [])]) assert.ok(clips.has(name), `${key} has ${name}`);
    assert.ok(!(doc.images || []).some(i => i.uri) && !(doc.buffers || []).some(b => b.uri), `${key} is self-contained`);
    const packRe = new RegExp(['quater' + 'nius', 'Warrior_' + 'Texture', 'Rogue_' + 'Texture', 'Wizard_' + 'Texture'].join('|'), 'i');
    assert.doesNotMatch(JSON.stringify(doc), packRe, key);
    // The scene asks for the content-hashed URL, so a new figure is never a cached old one.
    const digest = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    assert.equal(versioned(spec.file), `${spec.file}?v=${digest}`, `${key} URL carries its hash`);
    const rigidExpected = {
      guy: [['Guy_Sword', 'Weapon.R']],
      mara: [['Mara_Sword', 'Weapon.R'], ['Mara_Shield', 'Shield.L']],
      elion: [['Elion_Warhammer', 'Weapon.R'], ['Elion_Shield', 'Shield.L']],
      ilyra: [['Ilyra_Staff', 'Weapon.R']],
      chruna: [['Chruna_Halberd', 'Weapon.R']],
      kobold_warrior: [['Kobold_Dagger', 'Weapon.R']],
      bugbear_warrior: [['Bugbear_Hammer', 'Weapon.R']],
      sprite: [['Sprite_Needle_Sword', 'Weapon.R']],
      ogre: [['Ogre_Greatclub', 'Weapon.R']],
    };
    if (Object.hasOwn(rigidExpected, key)) {
      const nodes = doc.nodes || [];
      for (const [objName, sockName] of rigidExpected[key]) {
        const sock = nodes.find(n => n.name === sockName);
        const obj = nodes.find(n => n.name === objName);
        assert.ok(sock && obj && obj.mesh !== undefined && obj.skin === undefined, `${key}: ${objName} is a rigid non-skinned mesh`);
        assert.ok((sock.children || []).map(i => nodes[i]?.name).includes(objName), `${key}: ${objName} is parented under ${sockName}`);
      }
      // Only the gear on the character sheet is modelled (one halberd for Chruna, Elion's shield on his arm).
      const gear = nodes.filter(n => n.mesh !== undefined && n.skin === undefined).map(n => n.name).sort();
      assert.deepEqual(gear, rigidExpected[key].map(([objName]) => objName).sort(), `${key}: no gear beyond the sheet`);
    }
  }
  assert.equal(versioned('not/listed.glb'), 'not/listed.glb');
});

test('clip transitions crossfade smoothly and reset snaps deterministically', () => {
  const scene = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
  body.name = 'Body';
  scene.add(body);
  const animations = [
    new THREE.AnimationClip('idle', 1, [new THREE.NumberKeyframeTrack('Body.position[y]', [0, 1], [0, 0])]),
    new THREE.AnimationClip('walk', 1, [new THREE.NumberKeyframeTrack('Body.position[y]', [0, 1], [1, 1])]),
  ];
  const inst = createCastAsset({ scene, animations }, 'guy').createInstance({ id: 'guy', content: 'guy', team: 'heroes' });
  const mesh = inst.model.getObjectByName('Body');
  inst.rig.idle(1000);
  assert.equal(mesh.position.y, 0);
  // Start walking at clock 0 -> 70ms is halfway through the 140ms smoothstep crossfade (weight 0.5)!
  inst.rig.walk(0, false);
  inst.rig.walk(70, false);
  assert.ok(mesh.position.y > 0.35 && mesh.position.y < 0.65, `mid-blend y=${mesh.position.y}`);
  // After 140ms the crossfade completes cleanly onto the target clip
  inst.rig.walk(160, false);
  assert.ok(Math.abs(mesh.position.y - 1) < 1e-4, `post-blend y=${mesh.position.y}`);
  // reset() snaps cleanly back to idle without waiting for a blend
  inst.rig.reset();
  assert.equal(mesh.position.y, 0);
  inst.rig.dispose();
});

test('r9 combat rules UI guards cover, Scorching Ray follow-ups, OA/heal warnings, and dice tags', () => {
  const app = read('static/app.js');
  assert.match(app, /for \(const k of \[[^\]]*'cover'[^\]]*'aid_no_hp_targets'/, 'expandState unpacks cover and aid_no_hp_targets');
  assert.match(app, /if \(t === 'death_saving_throw'\) return 'Death save';/, 'death_saving_throw has its own dice label');
  assert.match(app, /if \(t === 'savage_attacker'\) return 'Savage Attacker';/, 'savage_attacker has its own dice label');
  assert.match(app, /\$\('chooser-back'\)\.hidden = rayLocked;/, 'Scorching Ray follow-ups cannot be dismissed');
  assert.match(app, /moveProvokers\(/, 'opportunity-attack move guard is wired');
  assert.match(app, /cursedWarning\(/, 'cursed-target heal warning is wired');
  assert.match(app, /champion-free-move/, 'Remarkable Athlete free movement badge is rendered');
  const html = read('static/index.html');
  assert.match(html, /Scorching Ray.*one ray at a time/i, 'How to play documents ray-by-ray Scorching Ray');
  assert.match(html, /cover.*corner-to-corner/i, 'How to play documents corner-to-corner cover');
  assert.match(html, /Command.*Grovel\/Halt/i, 'How to play documents the current Command limitation');
  // Verify DAMAGE_DEFENSES in app.js stays in exact sync with engine/content/srd/*.json
  const m = app.match(/const DAMAGE_DEFENSES = (\{[\s\S]*?\n  \});/);
  assert.ok(m, 'DAMAGE_DEFENSES table present in app.js');
  const uiDefenses = Function(`"use strict"; return (${m[1]});`)();
  const srdDir = path.resolve(ff, '../engine/content/srd');
  const expected = {};
  for (const file of readdirSync(srdDir).filter(f => f.endsWith('.json')).sort()) {
    const doc = JSON.parse(readFileSync(path.join(srdDir, file), 'utf8'));
    const dmg = doc.damage || {};
    if ((dmg.resistances?.length || 0) + (dmg.immunities?.length || 0) + (dmg.vulnerabilities?.length || 0) > 0) {
      expected[doc.id] = {
        resistances: [...(dmg.resistances || [])].sort(),
        immunities: [...(dmg.immunities || [])].sort(),
        vulnerabilities: [...(dmg.vulnerabilities || [])].sort(),
      };
    }
  }
  assert.deepEqual(Object.keys(uiDefenses).sort(), Object.keys(expected).sort(), 'DAMAGE_DEFENSES keys match SRD content pack');
  for (const [id, exp] of Object.entries(expected)) {
    assert.deepEqual({
      resistances: [...uiDefenses[id].resistances].sort(),
      immunities: [...uiDefenses[id].immunities].sort(),
      vulnerabilities: [...uiDefenses[id].vulnerabilities].sort(),
    }, exp, `${id} defenses match SRD JSON`);
  }
});

test('release copy covers Unbeatable tier, reaction refresh, engine credits, and sheet clarifications', () => {
  const app = read('static/app.js');
  const html = read('static/index.html');
  const licenses = read('static/licenses.html');
  const css = read('static/style.css');

  // Unbeatable fourth difficulty tier & accurate threshold copy
  assert.match(app, /id:\s*'Unbeatable'/, 'DIFFICULTIES includes Unbeatable');
  assert.match(app, /No language-model player won these levels, and both game AIs won fewer than half of their 500 games\./, 'Unbeatable description states the AI win threshold');
  assert.match(css, /\.tier-unbeatable\b/, 'style.css styles .tier-unbeatable');
  assert.match(css, /\.level-tier\.unbeatable\b/, 'style.css styles .level-tier.unbeatable');

  // Reaction refresh and engine attribution copy
  assert.match(html, /regain your reaction at the start of your turn/i, 'How to play explains when reactions refresh');
  assert.match(html, /Reactions are currently automatic/i, 'How to play notes automatic reactions');
  assert.match(html, /ember-rs/i, 'meta description credits ember-rs');
  assert.match(licenses, /ember-rs/i, 'licenses.html credits ember-rs');
  assert.match(licenses, /rules reference/i, 'licenses.html describes Natural20 as rules reference');

  // Sheet-text clarifications for the r9 wheel (codex rules-review.md)
  const fnMatch = app.match(/function normalizeSheetItem\(item\)\s*\{[\s\S]*?\n  \}/);
  assert.ok(fnMatch, 'normalizeSheetItem helper present in app.js');
  const normalizeSheetItem = Function(`"use strict"; ${fnMatch[0]}; return normalizeSheetItem;`)();

  const cmd = normalizeSheetItem({ name: 'Command', text: 'Level 1. WIS save or the target falls Prone.' });
  assert.match(cmd.text, /Grovel/i);
  assert.match(cmd.text, /Halt/i);

  const glare = normalizeSheetItem({ name: 'Dreadful Glare', text: "One creature within 60 ft makes a WIS save (DC 11) or is Frightened until the end of the mummy's next turn. On a success it is immune to this mummy's Glare." });
  assert.match(glare.text, /can see/i);
  assert.match(glare.text, /24 hours/i);

  const savage = normalizeSheetItem({ name: 'Savage Attacker', text: "Once per turn, roll a weapon hit's damage dice twice and keep the higher total." });
  assert.match(savage.text, /either roll/i);
  assert.match(savage.text, /automatically/i);

  const surge = normalizeSheetItem({ name: 'Action Surge', text: 'Take one extra action this turn. One use.' });
  assert.match(surge.text, /except the Magic action/i);
  const surgeL3 = normalizeSheetItem({ name: 'Action Surge', text: 'Once per Short or Long Rest, take one extra action on your turn, except the Magic action.' });
  assert.equal(surgeL3.text, 'Once per Short or Long Rest, take one extra action on your turn, except the Magic action.');

  const orb = normalizeSheetItem({ name: 'Chromatic Orb', text: 'Level 1. Ranged attack, 3d8 damage of a type you pick.' });
  assert.match(orb.text, /leaps to another target within 30 ft/i);

  const shield = normalizeSheetItem({ name: 'Shield', text: 'Level 1 reaction (automatic): +5 AC against the triggering hit.' });
  assert.match(shield.text, /start of your next turn/i);
  assert.match(shield.text, /Magic Missile/i);

  // Practice classification is per-preset: the 11 original Crypt & Vault fights stay Classic;
  // both graded Vault Ogre fights and both Whispering Glade Owlbear fights appear under their measured grades (12 / 13 / 15 / 3 + 11 Classic).
  const pubEncounters = encounterFiles('encounters');
  const legacyPresets = new Set([
    'crypt/bone_patrol', 'crypt/ghoul_pack', 'crypt/haunting', 'crypt/wights_retinue',
    'crypt/two_wights', 'crypt/whole_crypt', 'crypt/mummies_tomb',
    'vault/goblin_raiders', 'vault/boss_guard', 'vault/warband', 'vault/three_bosses',
  ]);
  const rankedCounts = { Easy: 0, Medium: 0, Hard: 0, Unbeatable: 0 };
  let classicCount = 0;
  for (const e of pubEncounters) {
    for (const p of e.presets.filter(p => !p.story)) {   // a story's own chapter levels are not in Practice
      if (legacyPresets.has(`${e.id}/${p.id}`)) classicCount++;
      else rankedCounts[p.difficulty] = (rankedCounts[p.difficulty] || 0) + 1;
      assert.doesNotMatch(p.name, /\(\+[12] monsters?\)/i, `${e.id}/${p.id} has no dev suffix`);
    }
  }
  assert.deepEqual(rankedCounts, { Easy: 10, Medium: 11, Hard: 19, Unbeatable: 3 });
  assert.equal(classicCount, 11);
  assert.match(app, /const LEGACY_PRESETS = new Set\(/, 'app.js classifies the 11 legacy Classic presets individually');
  assert.match(app, /isLegacyPreset\(level\?\.group, p\) \? 'Classic · ungraded' : p\.difficulty/, 'setup preset dropdown classifies per preset');
  assert.match(app, /const tierLabel = isLegacyPreset\(group, lv\) \? 'Classic' : lv\.difficulty;/, 'chooser level cards classify per preset');
  assert.match(app, /const tag = p => isLegacyPreset\(group, p\) \? 'classic, ungraded' : p\.difficulty\.toLowerCase\(\);/, 'How to Play classifies per preset');
  const unbeatable = pubEncounters.flatMap(e => e.presets.filter(p => !p.story && !legacyPresets.has(`${e.id}/${p.id}`) && p.difficulty === 'Unbeatable').map(p => `${e.id}/${p.id}`)).sort();
  assert.deepEqual(unbeatable, [
    'bell_court/l1_the_bell_steps_plus1_v3',
    'reed_lock/l1_the_towpath_v3',
    'reed_lock/l3_the_stone_sill_plus1_v3',
  ]);
});

test('camera: no top-down mode; the director, its zoom option and the HUD-free framing are wired', () => {
  const html = read('static/index.html'), app = read('static/app.js'), scene = read('frontend/scene3d.js');
  assert.doesNotMatch(html, /data-cam="overhead"|Top-down/, 'the top-down button is gone');
  assert.doesNotMatch(app + scene, /'overhead'|'topdown'/, 'the top-down mode is gone');
  assert.match(html, /id="overview-toggle"/);
  assert.match(html, /<kbd>V<\/kbd> toggle overview/);
  for (const name of ['directTurn', 'setAutoCamera', 'setActionZoom', 'getDirectorState', 'setSafeArea']) {
    assert.match(scene, new RegExp(`function ${name}\\(`), name);
    assert.match(scene, new RegExp(`\\b${name},`), `${name} is exported`);
  }
  assert.match(app, /viewer\.directTurn\?\.\(u\.id/, 'turn starts go to the director');
  assert.match(app, /viewer\.setSafeArea\?\.\(sceneSafeArea\(\)\)/, 'the HUD-free area reaches the camera');
  assert.match(app, /localStorage\.setItem\(HERO_CARD_KEY/, 'the hero card toggle is remembered');
  // The player's drag or wheel takes the camera; reduced motion never zooms in on action.
  assert.match(scene, /function wheelInterrupt\(\) \{ takeCamera\(\); \}/);
  assert.match(scene, /const zoom = actionZoom && !reducedMotion/);
});

// Pull named top-level helpers out of app.js, with optional page dependencies.
const appHelpers = (...names) => scopedAppHelpers({}, ...names);
const scopedAppHelpers = (scope, ...names) => {
  const app = read('static/app.js');
  const parts = names.map(n => {
    const fn = app.match(new RegExp(`\\n  function ${n}\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}`));
    const konst = app.match(new RegExp(`\\n  const ${n} = [^\\n]*;`)) || app.match(new RegExp(`\\n  const ${n} = [\\[{]\\n[\\s\\S]*?\\n  [\\]}];`));
    assert.ok(fn || konst, `${n} present in app.js`);
    return (fn || konst)[0];
  });
  return Function(...Object.keys(scope), `"use strict"; ${parts.join('\n')}; return { ${names.join(', ')} };`)(...Object.values(scope));
};

test('a chapter fits the visible board once, before the first move, even when reusing a viewer', () => {
  const calls = [];
  const layer = { hidden: false };
  const viewer = {
    setSafeArea: () => calls.push('measure'),
    resetCamera: () => calls.push('fit'),
  };
  const { setBoardCovered, cameraCues } = scopedAppHelpers({
    viewer, sceneUnavailable: false, framedViewer: null, directedTurn: '',
    startScreenOpen: false, storyLayerCovered: true, playing: false,
    state: { phase: 'hero', encounter_id: 1, turn_id: 'guy', round: 1 },
    activeCamPreset: 'tactical', followCamEnabled: false, activeUnit: () => ({ id: 'guy' }),
    $: id => id === 'story-layer' ? layer : { hidden: false, offsetParent: {} },
    syncViewer: () => calls.push('load'), sceneSafeArea: () => ({}),
  }, 'isBattleBoardCovered', 'setBoardCovered', 'syncBoardSuspended', 'cameraCues');
  cameraCues();
  assert.deepEqual(calls, [], 'the chapter is still behind the loading screen');
  layer.hidden = true;
  setBoardCovered(false);
  assert.deepEqual(calls, ['load', 'measure', 'fit']);
  cameraCues();
  setBoardCovered(true);
  setBoardCovered(false);
  assert.deepEqual(calls, ['load', 'measure', 'fit', 'load'], 'a move or a trip to the map preserves zoom');
});

test('idle animation defaults on, remembers opt-out and honours reduced motion without saving it', () => {
  let saved = null, reduced = false, running;
  const boot = () => {
    const button = {
      classList: { toggle() {} },
      setAttribute(k, v) { this[k] = v; },
      addEventListener(k, fn) { this[k] = fn; },
    };
    const checkbox = { addEventListener: button.addEventListener };
    const motionPreference = { addEventListener: button.addEventListener };
    const { initIdleAnimation } = scopedAppHelpers({
      $: id => id === 'anim-toggle' ? button : checkbox,
      localStorage: { getItem: () => saved, setItem: (_, value) => { saved = value; } },
      viewer: { setIdleLoop: on => { running = on; } },
      motionPreference, reducedMotion: () => reduced, requestAnimationFrame: fn => fn(),
    }, 'IDLE_KEY', 'initIdleAnimation');
    initIdleAnimation();
    return { button, checkbox, motionPreference };
  };
  const first = boot();
  assert.equal(first.button['aria-pressed'], 'true');
  assert.equal(first.checkbox.checked, true);
  assert.equal(running, true);
  assert.equal(saved, null);
  first.button.click();
  assert.equal(saved, 'off');
  const { button, checkbox, motionPreference } = boot();
  assert.equal(checkbox.checked, false);
  assert.equal(running, false);
  checkbox.checked = true;
  checkbox.change();
  assert.equal(saved, 'on');
  reduced = true;
  motionPreference.change();
  assert.equal(button.disabled && checkbox.disabled, true);
  assert.equal(button['aria-pressed'], 'false');
  assert.equal(running, false);
  assert.equal(saved, 'on');
  reduced = false;
  motionPreference.change();
  assert.equal(running, true);
});

test('downed heroes: the death-save tally is read from the engine log (SRD 5.2.1)', () => {
  const { deathSaveTally, deathSaveNote } = appHelpers('deathSaveTally', 'deathSaveNote');
  const log = [
    { id: 1, text: 'Guy falls unconscious.' },
    { id: 2, text: 'Wight 2 makes the Wisdom save against Sanctuary on Guy (13 vs DC 13). The attack proceeds.' },
    { id: 3, text: 'Guy takes damage while unconscious: 1 death-save failure.' },
    { id: 4, text: 'Guy: death save d20(14) = 14.' },
    { id: 5, text: 'Guy Junior: death fail d20(3) = 3.' },
    { id: 6, text: 'Guy takes a critical hit: 2 death-save failures.' },
  ];
  const a = deathSaveTally(log.slice(0, 4), ['Guy', 'Guy Junior']);
  assert.deepEqual(a.tally.Guy, { saves: 1, fails: 1 });
  assert.deepEqual(a.notes[3], { name: 'Guy', kind: 'hit', saves: 0, fails: 1 });
  assert.equal(deathSaveNote(a.notes[4]), 'Death saves: 1 success, 1 failure (of 3).');
  const b = deathSaveTally(log, ['Guy', 'Guy Junior']);
  assert.deepEqual(b.tally['Guy Junior'], { saves: 0, fails: 1 }, 'the longest name wins');
  assert.equal(deathSaveNote(b.notes[6]), 'Three failures: dead.');
  assert.deepEqual(b.tally.Guy, { saves: 0, fails: 0 }, 'reset after the third failure');
  // A natural 1 is two failures; three successes and healing reset the tally; so does Stable.
  const c = deathSaveTally([
    { id: 1, text: 'Mara falls unconscious.' },
    { id: 2, text: 'Mara: death fail d20(1) = 1 (2 failures).' },
    { id: 3, text: 'Mara regains 6 HP from Healing Word (2d4(3, 1) + 3 = 7).' },
    { id: 4, text: 'Mara falls unconscious.' },
    { id: 5, text: 'Mara: death save d20(12) = 12.' },
    { id: 6, text: 'Elion casts Spare the Dying.' },
    { id: 7, text: 'Mara takes damage while unconscious: 1 death-save failure.' },
  ], ['Mara'], [[6, 'Mara']]);
  assert.deepEqual(c.notes[2], { name: 'Mara', kind: 'fail', saves: 0, fails: 2 });
  assert.deepEqual(c.notes[5], { name: 'Mara', kind: 'save', saves: 1, fails: 0 });
  assert.deepEqual(c.tally.Mara, { saves: 0, fails: 1 }, 'Spare the Dying cleared the earlier success');
  const d = deathSaveTally([{ id: 1, text: 'Ilyra: death save d20(20) = 20.' }], ['Ilyra']);
  assert.match(deathSaveNote(d.notes[1]), /natural 20/);
});

test('Sanctuary: its end is read from the action records, with the reason', () => {
  const { wardEndNotes } = appHelpers('wardEndNotes');
  const unit = (id, marks = [], extra = {}) => ({ id, marks, conditions: [], ...extra });
  const rec = (id, kind, source_id, before, after) => ({ id, kind, source_id, before: { log_id: 10 * id, units: before }, after: { log_id: 10 * id + 3, units: after } });
  const names = { elion: 'Elion', guy: 'Guy', 'wight-1': 'Wight 1' };
  const notes = wardEndNotes([
    rec(1, 'attack', 'elion', [unit('elion', ['sanctuary'])], [unit('elion')]),
    rec(2, 'spell', 'guy', [unit('guy', ['sanctuary'])], [unit('guy')]),
    rec(3, 'attack', 'wight-1', [unit('guy', ['sanctuary'])], [unit('guy', ['sanctuary'])]),
    rec(4, 'end_turn', 'wight-1', [unit('elion', ['sanctuary'])], [unit('elion')]),
  ], id => names[id]);
  assert.deepEqual(notes.map(n => n.text), [
    'Sanctuary on Elion ends: Elion made an attack roll.',
    'Sanctuary on Guy ends: Guy cast a spell.',
    'Sanctuary on Elion ends.',
  ]);
  assert.equal(notes[0].after, 13);
  const app = read('static/app.js');
  assert.match(app, /const WARD_SAVE = /, 'the engine Sanctuary save line is recognised');
  assert.match(app, /recordCues\(rec, data\.log, data\.units\)/, 'replayed records carry the ward and death-save cues');
});

test('a figure that died stands up again in the next fight (retry, Practice restart, healing)', () => {
  const scene = read('frontend/scene3d.js');
  assert.match(scene, /entry\.lying = true;/);
  assert.match(scene, /if \(entry\.lying\) \{ entry\.rig\.reset\?\.\(\); entry\.lying = false; \}/);
  assert.match(scene, /stableRing/, 'Stable has its own ring');
  assert.match(scene, /'DYING'/, 'the label of a dying hero says so, with its death-save pips');
});

test('one card per ability: damage types, thrown use and exchanges are variants of one card', () => {
  const { groupKey, variantOf, variantsOf, variantNoun, pickVariant, variantText } = appHelpers('catOf', 'VARIANT_DAMAGE', 'variantOf', 'groupKey', 'variantsOf', 'variantNoun', 'pickVariant', 'variantText');
  const spell = (label, at) => ({ category: 'spell', kind: 'spell', label, spell: 'chromatic_orb', spell_level: 1, at_level: at });
  const orbs = ['acid', 'cold', 'fire', 'lightning', 'poison', 'thunder'].flatMap(t => [spell(`Chromatic Orb (${t})`, 1), spell(`Chromatic Orb (${t})`, 2)]);
  assert.equal(new Set(orbs.map(groupKey)).size, 1, 'every Chromatic Orb is one card');
  assert.deepEqual(variantsOf(orbs), ['acid', 'cold', 'fire', 'lightning', 'poison', 'thunder']);
  assert.equal(variantNoun(orbs), 'Damage type');
  assert.equal(variantText('Damage type', 'fire'), 'Fire');
  // The variant the player picked wins, then the one remembered for this card, then the first.
  assert.equal(pickVariant(variantsOf(orbs), 'cold', 'fire'), 'cold');
  assert.equal(pickVariant(variantsOf(orbs), null, 'fire'), 'fire');
  assert.equal(pickVariant(variantsOf(orbs), 'psychic', 'gone'), 'acid');
  // Sorcerous Burst and Dragon's Breath also come in damage types; the exhale is its own card.
  assert.equal(groupKey({ category: 'spell', label: 'Sorcerous Burst (psychic)' }), groupKey({ category: 'spell', label: 'Sorcerous Burst (acid)' }));
  assert.notEqual(groupKey({ category: 'spell', label: "Dragon's Breath (fire)" }), groupKey({ category: 'spell', label: "Dragon's Breath: exhale" }));
  // A dagger and its thrown use: Melee first.
  const daggers = [{ category: 'attack', label: 'Dagger (thrown)' }, { category: 'attack', label: 'Dagger' }];
  assert.equal(groupKey(daggers[0]), groupKey(daggers[1]));
  assert.deepEqual(variantsOf(daggers), ['', 'thrown']);
  assert.deepEqual(variantsOf(daggers).map(v => variantText(variantNoun(daggers), v)), ['Melee', 'Thrown']);
  // Font of Magic's exchanges and Preserve Life's shares are one card each.
  const fom = ['create level 1 spell slot (2 sorcery points)', 'convert level 2 spell slot to sorcery points'].map(t => ({ category: 'feature', label: `Font of Magic: ${t}` }));
  assert.equal(groupKey(fom[0]), groupKey(fom[1]));
  assert.equal(variantText('Exchange', variantOf(fom[0]).value), 'Create a level 1 slot (2 points)');
  assert.equal(variantOf({ label: 'Preserve Life (Guy +8 HP, Chruna +7 HP)' }).base, 'Preserve Life');
  // Not variants: Mage Armor already active, Spiritual Weapon's strike, and Divine Spark's modes
  // (one label; its heal/harm modes are the existing Mode pills).
  assert.notEqual(groupKey({ category: 'spell', label: 'Mage Armor (already active)' }), groupKey({ category: 'spell', label: 'Mage Armor' }));
  assert.notEqual(groupKey({ category: 'spell', label: 'Spiritual Weapon: strike' }), groupKey({ category: 'spell', label: 'Spiritual Weapon' }));
  assert.equal(groupKey({ category: 'feature', label: 'Divine Spark', option: 'heal' }), groupKey({ category: 'feature', label: 'Divine Spark', option: 'harm' }));
  // UI only: the actions themselves (and their ids) are untouched.
  assert.deepEqual(orbs[0], spell('Chromatic Orb (acid)', 1));
});

test('ability info: the sheet text (with its corrections), cost, uses, range, roll and dice', () => {
  const { abilityInfo } = appHelpers('catOf', 'VARIANT_DAMAGE', 'variantOf', 'variantText', 'normalizeSheetItem', 'BASIC_INFO', 'UNARMED_INFO', 'SPELL_RANGE', 'THROWN_RANGE', 'nameKey', 'sheetNames', 'findSheetItem', 'poolsFor', 'poolLeft', 'abilityInfo');
  const facts = info => Object.fromEntries(info.facts);
  const sorcerer = {
    stats: 'High elf · CHA 18 CON 20 · Spell save DC 14, attack +6 · Speed 30 ft',
    features: [{ name: 'Font of Magic', text: 'Three sorcery points, spent on Metamagic.' }],
    spells: [
      { name: 'Chromatic Orb', text: 'Level 1. Ranged attack, 3d8 damage of a type you pick.' },
      { name: 'Burning Hands', text: 'Level 1. 15-ft cone, DEX save, 3d6 fire (half on a success).' },
      { name: 'Magic Missile', text: 'Level 1. Three darts of 1d4+1 force that never miss; split them as you like. One free cast.' },
    ],
  };
  const pools = [{ label: 'Level 1 slots', value: 2, max: 3 }, { label: 'Sorcery points', value: 1, max: 3 }, { label: 'Magic Initiate (magic missile)', value: 1, max: 1 }];
  const orb = abilityInfo('Chromatic Orb', [{ category: 'spell', kind: 'spell', label: 'Chromatic Orb (fire)', spell: 'chromatic_orb', spell_level: 1, at_level: 1, cost: 'action + level 1 slot' }], sorcerer, pools);
  assert.match(orb.text, /leaps to another target/, 'normalizeSheetItem corrections apply');
  assert.equal(orb.variant, 'Fire');
  assert.deepEqual(facts(orb), { Cost: 'Action + level 1 slot · Level 1 slots: 2 of 3 left', Range: '90 ft', Roll: 'Spell attack +6', Damage: '3d8 fire' });
  const hands = abilityInfo('Burning Hands', [{ category: 'spell', kind: 'spell', label: 'Burning Hands', spell: 'burning_hands', spell_level: 1, at_level: 2, metamagic: 'empowered_spell', cost: 'action + level 2 slot + sorcery points' }], sorcerer, pools);
  assert.equal(facts(hands).Area, '15-ft cone');
  assert.equal(facts(hands).Roll, 'DEX save, DC 14 (half on a success)');
  assert.match(facts(hands).Cost, /Sorcery points: 1 of 3 left/);
  assert.equal(facts(hands).Upcast, 'Cast with a level 2 slot');
  const missile = abilityInfo('Magic Missile', [{ category: 'spell', kind: 'spell', label: 'Magic Missile', spell: 'magic_missile', spell_level: 1, at_level: 1, free_cast: true, cost: 'action + Magic Initiate free cast' }], sorcerer, pools);
  assert.equal(facts(missile).Roll, 'None: it always hits');
  assert.match(facts(missile).Cost, /Magic Initiate \(magic missile\): 1 of 1 left/);
  const fom = abilityInfo('Font of Magic', [{ category: 'feature', kind: 'create_spell_slot', label: 'Font of Magic: create level 1 spell slot (2 sorcery points)', cost: 'bonus action' }], sorcerer, pools);
  assert.match(fom.text, /2 points for a level 1 slot/);
  // Weapons: reach, thrown range, two-weapon lines and monster lines.
  const barb = { features: [{ name: 'Halberd', text: '+5, 1d10+3 slashing. Heavy, reach 10 ft, two-handed. Mastery: Cleave.' }] };
  assert.deepEqual(facts(abilityInfo('Halberd', [{ category: 'attack', kind: 'attack', label: 'Halberd', cost: 'action' }], barb, [])), { Cost: 'Action', Range: 'Reach 10 ft', Roll: 'Attack roll +5', Damage: '1d10+3 slashing' });
  const wiz = { features: [{ name: 'Dagger', text: '+4 to hit, 1d4+2 piercing.' }], spells: [{ name: 'Fire Bolt', text: '' }] };
  assert.equal(facts(abilityInfo('Dagger', [{ category: 'attack', kind: 'attack', label: 'Dagger (thrown)', cost: 'action' }], wiz, [])).Range, 'Thrown 20/60 ft');
  assert.equal(abilityInfo('Fire Bolt', [{ category: 'spell', kind: 'spell', label: 'Fire Bolt', spell: 'fire_bolt', spell_level: 0, cost: 'action' }], wiz, []).text, 'Cantrip. Ranged attack, 1d10 fire.', 'an empty sheet text falls back');
  const wight = { features: [{ name: 'Necrotic Sword / Bow', text: '+4, 1d8+2 plus 1d8 necrotic. Two attacks per action.' }] };
  assert.match(abilityInfo('Necrotic Bow', [{ category: 'attack', kind: 'attack', label: 'Necrotic Bow', cost: 'action' }], wight, []).text, /Two attacks/);
  const mummy = { features: [{ name: 'Rotting Fist (x2)', text: '+5, 1d10+3 bludgeoning plus 3d6 necrotic.' }] };
  assert.equal(facts(abilityInfo('Rotting Fist', [{ category: 'attack', kind: 'attack', label: 'Rotting Fist', cost: 'action' }], mummy, [])).Damage, '1d10+3 bludgeoning · 3d6 necrotic');
  // Basic actions every creature has, in SRD 5.2.1 wording.
  assert.match(abilityInfo('Dash', [{ category: 'dash', kind: 'dash', label: 'Dash', cost: 'action' }], barb, []).text, /extra movement equal to your Speed/);
  assert.match(abilityInfo('Dodge', [{ category: 'dodge', kind: 'dodge', label: 'Dodge', cost: 'action' }], barb, []).text, /Disadvantage if you can see the attacker/);
  assert.match(abilityInfo('Disengage', [{ category: 'feature', kind: 'disengage', label: 'Disengage', cost: 'action' }], barb, []).text, /doesn’t provoke Opportunity Attacks/);
  assert.match(abilityInfo('Move', [{ category: 'move', kind: 'move', label: 'Move', cost: '10 ft' }], barb, []).text, /up to your Speed/);
  assert.match(abilityInfo('Unarmed Attack', [{ category: 'attack', kind: 'attack', label: 'Unarmed Attack', cost: 'action' }], barb, []).text, /1 \+ your Strength modifier/);
  assert.match(abilityInfo('Stand', [{ category: 'stand', kind: 'stand', label: 'Stand', cost: 'movement' }], barb, []).text, /half your Speed/);
  assert.match(abilityInfo('First Aid', [{ category: 'feature', kind: 'first_aid', label: 'First Aid', cost: 'action' }], barb, []).text, /DC 10 Wisdom \(Medicine\).*Stable/);
  assert.match(abilityInfo('Escape Grapple', [{ category: 'feature', kind: 'escape_grapple', label: 'Escape Grapple', cost: 'action' }], barb, []).text, /Athletics.*Acrobatics.*Grappled/);
  assert.match(abilityInfo('Break Free', [{ category: 'feature', kind: 'break_free', label: 'Break Free', cost: 'action' }], barb, []).text, /Athletics.*Restrained/);
});

test('the game and workshop always open in the diorama regardless of old saved room preferences', () => {
  const page = read('static/index.html');
  assert.doesNotMatch(page, /data-setting=|setting-select|Candlelit study|ui\/study\.webp/);
  assert.match(page, /id="lighting-select"/);
  for (const path of ['static/app.js', 'static/sandbox.js']) {
    assert.doesNotMatch(read(path), /ff-battle-setting|setting-select/);
    assert.match(read(path), /setLighting/);
  }
});

test('2D surrounds use the landscape and stay stable across turns', () => {
  const { flatBorderArt } = appHelpers('flatBorderArt');
  const { order, turns, columns } = JSON.parse(read('static/ui/maps.json')).props;
  const cell = kind => {
    const n = order.indexOf(kind) * turns;
    assert.ok(n >= 0, 'missing painted prop ' + kind);
    return [n % columns, Math.floor(n / columns)];
  };
  for (const { id } of THEME_CATALOG) {
    for (const [w, h] of [[6, 6], [15, 11], [22, 18]]) {
      const border = flatBorderArt(w, h, id, cell);
      assert.equal(border, flatBorderArt(w, h, id, cell));
      assert.match(border, /#flat-prop-sheet/);
      assert.doesNotMatch(border, /#rim-candle|NaN|undefined|Infinity/);
    }
  }
  assert.doesNotThrow(() => flatBorderArt(15, 11, 'woodland', undefined));
});

test('short party lists reveal a new active hero without undoing manual scrolling', () => {
  const { revealActiveHero } = appHelpers('revealActiveHero');
  let card = { top: 198, bottom: 258 };
  const party = {
    dataset: {}, scrollHeight: 420, clientHeight: 130, scrollTop: 0,
    getBoundingClientRect: () => ({ top: 80, bottom: 210 }),
    querySelector: () => card && { parentElement: { getBoundingClientRect: () => card } },
  };
  revealActiveHero(party, 'elion');
  assert.equal(party.scrollTop, 48);
  party.scrollTop = 18;
  revealActiveHero(party, 'elion');
  assert.equal(party.scrollTop, 18);
  card = null;
  revealActiveHero(party, 'owlbear-1');
  assert.equal(party.scrollTop, 18);
  card = { top: 62, bottom: 122 };
  revealActiveHero(party, 'guy');
  assert.equal(party.scrollTop, 0);
});

test('the character sheet and the ability info are wired into the page', () => {
  const html = read('static/index.html'), app = read('static/app.js'), css = read('static/style.css');
  for (const id of ['sheet-dialog', 'sheet-units', 'sheet-body', 'close-sheet', 'ability-info', 'ability-info-inline', 'ability-info-toggle']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(app, /\$\('hero-roster'\)\.innerHTML = heroList\.map\(u => slot\(u\)\)/, 'every hero card has a Sheet button');
  assert.match(app, /poolsSeen\.set\(data\.turn_id/, 'the sheet keeps the last pools seen for each figure');
  assert.match(css, /@media \(max-width: 900px\), \(hover: none\)/, 'touch screens get the ⓘ About toggle');
});

test('Practice preset classification grades both Vault Ogre fights while keeping the 11 legacy and private fights Classic', () => {
  const { isLegacyPreset, bucketFor } = appHelpers('DIFFICULTIES', 'LEGACY_PRESETS', 'isLegacyPreset', 'normalizeDifficulty', 'bucketFor');
  const pubEncounters = encounterFiles('encounters');
  const privEncounters = encounterFiles('encounters/private').map(e => ({ ...e, private: true }));

  const counts = { Easy: 0, Medium: 0, Hard: 0, Unbeatable: 0, Classic: 0 };
  for (const e of pubEncounters) {
    for (const p of e.presets.filter(p => !p.story)) {
      const b = bucketFor(e, p);
      counts[b] = (counts[b] || 0) + 1;
    }
  }
  assert.deepEqual(counts, { Easy: 10, Medium: 11, Hard: 19, Unbeatable: 3, Classic: 11 });

  for (const e of privEncounters) {
    for (const p of e.presets) {
      assert.equal(isLegacyPreset(e, p), true, `private ${e.id}/${p.id} stays legacy`);
      assert.equal(bucketFor(e, p), 'Classic', `private ${e.id}/${p.id} stays Classic`);
    }
  }

  const vault = pubEncounters.find(e => e.id === 'vault');
  assert.ok(vault, 'vault encounter exists');
  const byId = id => vault.presets.find(p => p.id === id);

  for (const [id, expectedTier, expectedHelp] of [
    ['ogre_raiders', 'Medium', 'medium'],
    ['ogre_warband', 'Hard', 'hard'],
  ]) {
    const p = byId(id);
    assert.ok(p, `vault/${id} exists`);
    assert.equal(isLegacyPreset(vault, p), false, `vault/${id} is graded, not legacy`);
    assert.equal(bucketFor(vault, p), expectedTier, `vault/${id} chooser bucket`);
    assert.equal(isLegacyPreset(vault, p) ? 'Classic' : p.difficulty, expectedTier, `vault/${id} card tier label`);
    assert.equal(isLegacyPreset(vault, p) ? 'Classic · ungraded' : p.difficulty, expectedTier, `vault/${id} setup dropdown label`);
    assert.equal(isLegacyPreset(vault, p) ? 'classic, ungraded' : p.difficulty.toLowerCase(), expectedHelp, `vault/${id} How to Play tag`);
  }

  for (const id of ['goblin_raiders', 'boss_guard', 'warband', 'three_bosses']) {
    const p = byId(id);
    assert.ok(p, `vault/${id} exists`);
    assert.equal(isLegacyPreset(vault, p), true, `original vault/${id} stays Classic`);
    assert.equal(bucketFor(vault, p), 'Classic', `original vault/${id} stays Classic`);
  }
});

test('2D and 3D unit footprint, hit-test, and center follow wire cells when squeezed and restore on exit', () => {
  const pullBlock = (src, name) => {
    const m = src.match(new RegExp(`\\n  const ${name} = [^\\n]*;`))
      || src.match(new RegExp(`\\n  const ${name} = [^\\n]*\\{\\n[\\s\\S]*?\\n  \\};`));
    assert.ok(m, `${name} present`);
    return m[0];
  };
  const appSrc = read('static/app.js');
  const app = Function(`"use strict"; ${['unitSize', 'unitCellsOf', 'atCell'].map(n => pullBlock(appSrc, n)).join('\n')}; return { unitSize, unitCellsOf, atCell };`)();
  const sceneSrc = read('frontend/scene3d.js');
  const scene = Function(`"use strict"; ${['unitSize', 'unitCells', 'unitEffectiveSize', 'unitCenter', 'unitOccupies'].map(n => pullBlock(sceneSrc, n)).join('\n')}; return { unitSize, unitCells, unitEffectiveSize, unitCenter, unitOccupies };`)();

  const squeezedOgre = { id: 'ogre-1', x: 5, y: 3, token_size: 2, cells: [[5, 3]], conditions: ['squeezed'] };
  const openOgre = { id: 'ogre-1', x: 4, y: 4, token_size: 2, cells: [[4, 4], [4, 5], [5, 4], [5, 5]], conditions: [] };

  // 2D helpers: squeezed occupies only (5,3) and never hits wall (6,3) or neighboring cells.
  assert.deepEqual(app.unitCellsOf(squeezedOgre), [[5, 3]]);
  assert.equal(app.atCell(squeezedOgre, 5, 3), true);
  assert.equal(app.atCell(squeezedOgre, 6, 3), false);
  assert.equal(app.atCell(squeezedOgre, 5, 4), false);
  assert.equal(app.atCell(squeezedOgre, 6, 4), false);
  // 2D exit restores all four cells.
  assert.deepEqual(app.unitCellsOf(openOgre), [[4, 4], [4, 5], [5, 4], [5, 5]]);
  for (const [cx, cy] of openOgre.cells) assert.equal(app.atCell(openOgre, cx, cy), true);
  assert.equal(app.atCell(openOgre, 6, 4), false);

  // 3D helpers: squeezed occupies only (5,3), center is (5,3), effective size is 1.
  assert.deepEqual(scene.unitCells(squeezedOgre), [[5, 3]]);
  assert.equal(scene.unitEffectiveSize(squeezedOgre), 1);
  assert.deepEqual(scene.unitCenter(squeezedOgre), { x: 5, z: 3 });
  assert.equal(scene.unitOccupies(squeezedOgre, 5, 3), true);
  assert.equal(scene.unitOccupies(squeezedOgre, 6, 3), false);
  assert.equal(scene.unitOccupies(squeezedOgre, 5, 4), false);
  assert.equal(scene.unitOccupies(squeezedOgre, 6, 4), false);
  // 3D exit restores all four cells, center (4.5, 4.5), and effective size 2.
  assert.deepEqual(scene.unitCells(openOgre), [[4, 4], [4, 5], [5, 4], [5, 5]]);
  assert.equal(scene.unitEffectiveSize(openOgre), 2);
  assert.deepEqual(scene.unitCenter(openOgre), { x: 4.5, z: 4.5 });
  for (const [cx, cy] of openOgre.cells) assert.equal(scene.unitOccupies(openOgre, cx, cy), true);
  assert.equal(scene.unitOccupies(openOgre, 6, 4), false);

  // Setup-phase fallback (explicit placement coords without wire cells) still uses token_size.
  const rosterOgre = { id: 'ogre-1', token_size: 2 };
  assert.deepEqual(app.unitCellsOf(rosterOgre, 4, 4), [[4, 4], [4, 5], [5, 4], [5, 5]]);
  assert.deepEqual(scene.unitCells(rosterOgre, 4, 4), [[4, 4], [4, 5], [5, 4], [5, 5]]);
});

test('Practice Character Builder UI hooks, storage key, and custom-hero portrait resolution', () => {
  const html = read('static/index.html');
  const appSrc = read('static/app.js');
  assert.ok(html.includes('id="open-builder-btn"'), 'Create Hero button present in Practice party bar');
  assert.ok(html.includes('id="builder-dialog"'), 'Builder dialog present in index.html');
  assert.ok(!/\bstyle\s*=/.test(html), 'No inline style attributes in index.html');
  assert.ok(appSrc.includes("'ff-custom-heroes-v1'"), 'Versioned custom hero localStorage key present');
  assert.ok(appSrc.includes('builder/options') && appSrc.includes('builder/preview'), 'Builder API endpoints wired');
  assert.ok(appSrc.includes('opts.story ? { party: null, custom_heroes: null }'), 'Story launches never send custom_heroes');

  // Verify portraitSymbol respects explicit model_key (base_id) on custom heroes
  const m = appSrc.match(/const HERO_MODEL_PORTRAIT = \{[\s\S]*?\};\s*function portraitSymbol\(unit\) \{[\s\S]*?\n  \}/);
  assert.ok(m, 'HERO_MODEL_PORTRAIT + portraitSymbol present');
  const portraitSymbol = Function(`"use strict"; ${m[0]}; return portraitSymbol;`)();
  assert.equal(portraitSymbol({ team: 'heroes', base_id: 'guy', class: 'bard', name: 'Tamsin' }), 'fighter');
  assert.equal(portraitSymbol({ team: 'heroes', base_id: 'vesper', class: 'fighter', name: 'Toren' }), 'bard');
  assert.equal(portraitSymbol({ team: 'heroes', base_id: 'ilyra', class: 'cleric', name: 'Sera' }), 'mage');
});

test('Step 2 Fighter Levels 4-5 UI: per-class cap, L4 ASI controls, Extra Attack & Tactical Shift HUD', () => {
  const appSrc = read('static/app.js');
  const css = read('static/style.css');
  assert.ok(appSrc.includes('maxLevelForClass('), 'Per-class max level helper present');
  assert.ok(appSrc.includes('data-set-l4-asi-mode') && appSrc.includes('data-l4-asi-pick'), 'Level 4 ASI controls rendered');
  assert.ok(appSrc.includes('masteryCountFor('), 'Level-scaled Weapon Mastery count helper present');
  assert.ok(appSrc.includes('tactical_shift_movement') && appSrc.includes('extra_attacks_remaining'), 'Tactical Shift and Extra Attack HUD wired');
  assert.match(appSrc, /Math\.max\(\s*Number\(state\?\.resources\?\.champion_movement\)\s*\|\|\s*0,\s*Number\(state\?\.resources\?\.tactical_shift_movement\)\s*\|\|\s*0/, 'moveProvokers respects Tactical Shift OA protection');
  assert.match(css, /\.slot-gems\.tactical-shift-move\b/, 'Tactical Shift badge styled');
  assert.match(css, /\.slot-gems\.extra-attack-left\b/, 'Extra Attack badge styled');
});

test('Step 3 Barbarian Levels 4-5 UI: class-generic Level 4 ASI and maxLevelForClass without Fighter-only lock', () => {
  const appSrc = read('static/app.js');
  assert.ok(!appSrc.includes("r.class_id === 'fighter' && r.level >= 4"), 'Level 4 ASI must be class-generic, not Fighter-only');
  assert.ok(!appSrc.includes("r.class_id === 'fighter' && Number(r.level) >= 4"), 'finalAbilitiesOf L4 ASI must be class-generic');
  assert.ok(!appSrc.includes("recipe.class_id === 'fighter' && nextLv === 4"), 'Level-up auto-tab to Abilities must be class-generic');
  assert.ok(!appSrc.includes("clsId === 'fighter' ? 5 : 3"), 'Party bar Level-Up button must use maxLevelForClass, not Fighter-only ternary');
  assert.ok(!appSrc.includes('Fighter supports Levels'), 'Level hint must use dynamic class name, not hardcoded Fighter');
  assert.ok(!appSrc.includes('Level 4 Ability Score Improvement (Fighter)'), 'Level 4 ASI heading must be class-generic');
  assert.ok(appSrc.includes('Level 4 Ability Score Improvement'), 'Level 4 ASI heading present');
});

test('Step 4A Casters Levels 4-5 UI: L3 slots preview, +625 GP Lv5 purse bonus, 300 GP Diamond badge, and L3 spell metadata', () => {
  const appSrc = read('static/app.js');
  assert.ok(appSrc.includes('higher_level_bonus_cp'), 'Level-5 higher-level gold bonus wired');
  assert.ok(appSrc.includes('requires_diamond_300gp') && appSrc.includes('300 GP Diamond'), '300 GP Diamond badge rendered');
  assert.ok(appSrc.includes('sc.slots[3]'), 'Builder preview shows Level 3 spell slots');
  assert.ok(appSrc.includes('always_prepared_l5'), 'Subclass Level-5 always-prepared spells handled');
  for (const key of ['fireball', 'lightning_bolt', 'mass_healing_word', 'revivify', 'hypnotic_pattern', 'beacon_of_hope', 'protection_from_energy', 'font_of_inspiration', 'shake_awake']) {
    assert.ok(appSrc.includes(key), `app.js includes ${key}`);
  }
  assert.ok(appSrc.includes("l.startsWith('Bardic Inspiration')"), 'poolsFor matches both 1d6 and 1d8 Bardic Inspiration pools');
});

test("Sanctuary: derived ward-end line is suppressed when engine logs it and kept as fallback on older replays", () => {
  const app = read("static/app.js");
  assert.ok(app.includes("before: Number(rec.before.log_id) || 0"), "wardEndNotes records before log_id");
  assert.ok(app.includes("`${w.name}'s Sanctuary ends`"), "displayLog checks engine-logged Sanctuary end line");
  assert.ok(app.includes("cell-entangle"), "2D board renders Entangle difficult-terrain overlay");
  const css = read("static/style.css");
  assert.ok(css.includes("#battlefield .cell-entangle"), "style.css styles 2D Entangle overlay");
  const s3d = read("frontend/scene3d.js");
  assert.ok(s3d.includes("nextState.zones"), "3D scene renders active Entangle zone overlays");
});

test('Self-only actions highlight the active hero, execute on map/token tap, and order class features first', () => {
  const app = read('static/app.js');
  const css = read('static/style.css');
  assert.ok(app.includes('const isSelfOnlyAction ='), 'isSelfOnlyAction helper present');
  assert.ok(app.includes('const isSelfOnlyGroup ='), 'isSelfOnlyGroup helper present');
  assert.ok(app.includes('function groupPriority(g)'), 'groupPriority ordering helper present');
  assert.ok(app.includes('scrollStripToStart = true'), 'turn start resets card strip scroll to start');
  assert.ok(app.includes('tap ${actorName} or the button above to use it.'), 'self-only hint names the active hero');
  assert.ok(app.includes('if (isSelfOnlyGroup(cur))'), 'activateCell handles tapping the hero for self-only groups');
  assert.ok(app.includes('selected.map(a => ({ ...a, target_id: actor.id }))'), 'syncViewer highlights hero for self-only groups');
  assert.ok(css.includes('#battlefield .tile.self-tile .tile-face'), '2D map styles self-only tile highlight');
  assert.ok(css.includes('.hotbar-popbar { position: sticky; top: 0; z-index: 4;'), 'phone popbar stays sticky in view');
});

test('Campaign songs UI: VTT parsing, MP3 loop padding trim, unlock rules, and CSP safety', async () => {
  const vm = await import('node:vm');
  const storySrc = read('static/story.js');
  const css = read('static/style.css');
  assert.doesNotMatch(storySrc, /setAttribute\s*\(\s*['"]style['"]/i, 'story.js must not set inline style attributes');
  assert.ok(storySrc.includes('if (!gestureSeen) return null;'), 'map theme AudioContext waits for user gesture');
  assert.ok(storySrc.includes('el.inert = true;') && storySrc.includes("e.key === 'Tab'") && storySrc.includes('focusMapFallback()'),
    'credits modal marks background inert, traps Tab/Shift+Tab, and restores focus on close');
  assert.ok(css.includes('.story-credits') && css.includes('.story-songs'), 'style.css styles credits and songs list');

  // Execute story.js in a minimal stub DOM to test pure helpers directly.
  const noop = () => {};
  const stubEl = () => ({ hidden: true, dataset: {}, innerHTML: '', classList: { add: noop, remove: noop, toggle: noop },
    addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], appendChild: noop, setAttribute: noop });
  const storage = new Map();
  const sandbox = {
    window: {
      location: { href: 'http://localhost/' },
      localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) },
      addEventListener: noop, setTimeout, clearTimeout, requestAnimationFrame: noop,
    },
    document: {
      documentElement: { dataset: {} },
      body: { classList: { add: noop, remove: noop } },
      getElementById: () => stubEl(),
      querySelector: () => null,
      addEventListener: noop,
      dispatchEvent: noop,
    },
    URL, CustomEvent: class CustomEvent { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    performance: { now: () => 0 }, fetch: async () => ({ ok: false }),
  };
  sandbox.window.window = sandbox.window;
  vm.runInNewContext(storySrc, sandbox);
  const { parseVTT, activeCueAt, trimLoopBounds, songEntries } = sandbox.window.FFStory._helpers;

  // 1. VTT parser + active cue lookup
  const vtt = read('story/bell/media/music/song-rattlecap-s-broom.vtt');
  const cues = parseVTT(vtt);
  assert.ok(cues.length >= 40, `expected >=40 cues, got ${cues.length}`);
  assert.equal(activeCueAt(cues, 0).index, -1);
  assert.equal(activeCueAt(cues, 0).next, cues[0].text);
  const mid = (cues[5].start + cues[5].end) / 2;
  assert.equal(activeCueAt(cues, mid).index, 5);
  assert.equal(activeCueAt(cues, mid).current, cues[5].text);

  // 2. MP3 encoder padding trim: 1105 silent samples at start + 576 silent samples at end
  const sr = 44100;
  const total = sr * 10;
  const pcm = new Float32Array(total);
  for (let i = 1105; i < total - 576; i++) pcm[i] = 0.25 * Math.sin(i * 0.05);
  const fakeBuf = { duration: total / sr, sampleRate: sr, length: total, numberOfChannels: 1, getChannelData: () => pcm };
  const bounds = trimLoopBounds(fakeBuf);
  assert.ok(bounds.loopStart >= 1100 / sr && bounds.loopStart <= 1120 / sr, `loopStart=${bounds.loopStart}`);
  assert.ok(bounds.loopEnd >= (total - 580) / sr && bounds.loopEnd <= (total - 570) / sr, `loopEnd=${bounds.loopEnd}`);

  // 3. Unlock rules on Bell manifest
  const bellManifest = json('story/bell/manifest.json');
  const mkProg = done => ({
    completed: () => done,
    isComplete: i => done.includes(i),
    current: () => { let i = 0; while (i < bellManifest.chapters.length && done.includes(i)) i++; return i; },
  });
  const atStart = songEntries(bellManifest, mkProg([]));
  assert.equal(atStart.find(s => s.kind === 'ending').unlocked, false, 'ending locked at start');
  assert.equal(atStart.find(s => s.title === "Rattlecap's Broom").unlocked, false, 'Rattlecap locked before c2');

  const afterC1 = songEntries(bellManifest, mkProg([0]));
  assert.equal(afterC1.find(s => s.title === "Rattlecap's Broom").unlocked, false, 'Rattlecap still locked after c1');

  const afterC2 = songEntries(bellManifest, mkProg([0, 1]));
  assert.equal(afterC2.find(s => s.title === "Rattlecap's Broom").unlocked, true, 'Rattlecap unlocks after c2');
  assert.equal(afterC2.find(s => s.kind === 'ending').unlocked, false, 'ending still locked after c2');

  const finished = songEntries(bellManifest, mkProg([0, 1, 2, 3, 4, 5, 6, 7]));
  assert.equal(finished.find(s => s.kind === 'ending').unlocked, true, 'ending unlocks once finished');
  assert.equal(finished.find(s => s.title === "Rattlecap's Broom").unlocked, true);
});

test('Rule 31 / Web v34: moveProvokers honors enemy melee_ft reach and setup-title uses storyRun.title', () => {
  const app = read('static/app.js');
  const fnMatch = app.match(/\n  function moveProvokers\([^)]*\) \{[\s\S]*?\n  \}/);
  assert.ok(fnMatch, 'moveProvokers present in app.js');

  const makeRunner = (state, actor) => Function(
    'state', 'activeUnit', 'moveCostFeet', 'isDisengagedThisTurn',
    `"use strict"; ${fnMatch[0]}; return moveProvokers;`
  )(state, () => actor, a => (a.path.length - 1) * 5, () => false);

  // Bugbear Warrior at (4,4) with 10-ft reach (2 squares); Goblin at (8,4) with 5-ft reach;
  // Ranged-only foe at (4,6) with melee_ft: null.
  const actor = { id: 'elion', team: 'heroes', width: 1, depth: 1 };
  const bugbear = { id: 'bugbear-1', name: 'Bugbear Warrior', team: 'monsters', x: 4, y: 4, width: 1, depth: 1, melee_ft: 10, alive: true, dead: false, conditions: [] };
  const goblin = { id: 'goblin-1', name: 'Goblin', team: 'monsters', x: 8, y: 4, width: 1, depth: 1, melee_ft: 5, alive: true, dead: false, conditions: [] };
  const rangedOnly = { id: 'ranged-1', name: 'Ranged Foe', team: 'monsters', x: 4, y: 6, width: 1, depth: 1, melee_ft: null, alive: true, dead: false, conditions: [] };
  const state = { units: [actor, bugbear, goblin, rangedOnly], resources: {} };
  const moveProvokers = makeRunner(state, actor);

  // Moving from (4,3) -> (4,2) stays within Bugbear's 10-ft reach (dist 1 -> dist 2): NO OA!
  assert.deepEqual(moveProvokers({ kind: 'move', path: [[4, 3], [4, 2]] }), []);
  // Moving from (4,2) -> (4,1) leaves Bugbear's 10-ft reach (dist 2 -> dist 3): PROVOKES!
  assert.deepEqual(moveProvokers({ kind: 'move', path: [[4, 2], [4, 1]] }), ['Bugbear Warrior']);
  // Moving away from ranged-only foe (melee_ft: null) never provokes.
  assert.deepEqual(moveProvokers({ kind: 'move', path: [[4, 7], [4, 8]] }), []);
  // Legacy replay without melee_ft defaults to 5 ft (1 square).
  const legacyFoe = { id: 'orc-1', name: 'Legacy Foe', team: 'monsters', x: 1, y: 1, alive: true, dead: false, conditions: [] };
  const legacyRun = makeRunner({ units: [actor, legacyFoe], resources: {} }, actor);
  assert.deepEqual(legacyRun({ kind: 'move', path: [[1, 2], [1, 3]] }), ['Legacy Foe']);

  // Item #21: setup-title uses storyRun.title when in a story chapter.
  assert.match(app, /inStory && storyRun\.title \? storyRun\.title/, 'setup-title uses storyRun.title in story mode');
});

test('Rule 31 / Web v34: applyPoseOverlay drops stale cells on move and story loading never flashes start menu', () => {
  const { mergePoseUnit } = appHelpers('mergePoseUnit');
  const startUnit = { id: 'ghoul-3', x: 13, y: 4, width: 1, depth: 1, cells: [[13, 4]] };
  // Pose snapshot without cells after moving to (7,3) must drop stale cells [[13,4]]
  const movedNoCells = mergePoseUnit(startUnit, { id: 'ghoul-3', x: 7, y: 3, hp: 22 });
  assert.equal(movedNoCells.x, 7);
  assert.equal(movedNoCells.y, 3);
  assert.equal(movedNoCells.cells, undefined, 'stale cells from starting square must be cleared');
  // Pose snapshot WITH cells (v34+) preserves exact cells (including squeezed Large footprints)
  const movedWithCells = mergePoseUnit(startUnit, { id: 'ghoul-3', x: 7, y: 3, cells: [[7, 3]] });
  assert.deepEqual(movedWithCells.cells, [[7, 3]]);
  // Stationary pose keeps existing cells
  const stationary = mergePoseUnit(startUnit, { id: 'ghoul-3', x: 13, y: 4, hp: 18 });
  assert.deepEqual(stationary.cells, [[13, 4]]);

  // Defense-in-depth anchor guard in both app.js and scene3d.js
  const app = read('static/app.js');
  const scene = read('frontend/scene3d.js');
  assert.ok(app.includes('if (minX === x && minY === y)'), 'app.js unitCellsOf validates anchor against cells');
  assert.ok(scene.includes('if (minX === x && minY === y)'), 'scene3d.js unitCells validates anchor against cells');

  // Story loading overlay covers start screen until launchStory finishes
  const story = read('static/story.js');
  const css = read('static/style.css');
  assert.ok(story.includes('function renderLoading('), 'story.js renders story loading state');
  assert.ok(css.includes('.story-loading'), 'style.css styles .story-loading');
  assert.match(story, /renderLoading\([^)]*\);\s*const ok = await window\.FFGame\.launchStory\(run\);\s*if \(ok\)\s*\{\s*layer\.hidden = true;/,
    'startLevel keeps story layer visible during launchStory');
});

test('Rule 32 / Web v35 UI: compact dock, collapsed settings with single Overview toggle, hero card default off, area map aiming, Scorching Ray unified panel', () => {
  const html = read('static/index.html');
  const css = read('static/style.css');
  const app = read('static/app.js');

  assert.match(html, /id="view-toggle"/);
  assert.match(html, /id="overview-toggle"/);
  assert.doesNotMatch(html, /id="orbit-left"|id="orbit-right"|id="follow-cam-toggle"|id="action-zoom-toggle"|data-cam="heroic"|data-cam="skirmish"/);
  assert.match(css, /\.camera-pod \{\s*display: none;/);
  assert.match(css, /\.view-toggle \{ display: inline-flex; \}/);

  assert.match(html, /id="active-actor-pod" hidden/);
  assert.match(html, /id="hero-card-toggle"/);
  assert.ok(app.includes("HERO_CARD_KEY = 'ff-hero-card'"), 'hero card localStorage key present');
  assert.ok(app.includes("let heroCardVisible = false;"), 'hero card defaults to off');

  assert.ok(app.includes('isMapAimedAreaGroup') && app.includes('matchAreaActionForCell'), 'area map aiming helpers present');
  assert.ok(app.includes('allocationOrder') && app.includes('data-alloc-undo=') && app.includes('al:${base.id}:'), 'ordered upfront allocation panel present');

  assert.match(css, /\.cat-tab \{ min-width: 40px; min-height: 40px;/);
  assert.match(css, /\.target-chip \{ min-width: 40px; min-height: 40px;/);
  assert.match(css, /\.alloc-step \{ min-width: 40px; min-height: 40px;/);
  assert.match(css, /\.hotbar-popbar \.button, \.info-toggle \{ min-width: 40px; min-height: 40px;/);
  assert.match(css, /\.strip-arrow \{ min-width: 40px;/);
});

test('Rule 33 sound v2 migration resets legacy mute, preserves zero volume, and syncs both controls across reload', async () => {
  const vm = await import('node:vm');
  const soundSrc = read('static/sound.js');
  const storySrc = read('static/story.js');

  function bootSession(storageData) {
    const store = new Map(Object.entries(storageData));
    const listeners = new Map();
    const docListeners = new Map();
    const els = {};
    const makeEl = (id) => {
      const el = {
        id,
        textContent: '',
        checked: true,
        value: '50',
        disabled: false,
        hidden: true,
        attrs: {},
        classes: new Set(),
        listeners: new Map(),
        dataset: { release: 'dev' },
        setAttribute(k, v) { this.attrs[k] = String(v); },
        getAttribute(k) { return this.attrs[k] ?? null; },
        addEventListener(t, fn) { (this.listeners.get(t) || this.listeners.set(t, []).get(t)).push(fn); },
        querySelector() { return null; },
        closest() { return null; },
        classList: {
          toggle(c, on) { if (on) el.classes.add(c); else el.classes.delete(c); },
          contains(c) { return el.classes.has(c); },
        },
      };
      els[id] = el;
      return el;
    };
    for (const id of ['sound-button', 'sound-pod', 'sound-on', 'sound-music', 'sound-sfx', 'sound-voice', 'start-sound-btn', 'voice-caption', 'story-layer', 'start-screen', 'story-mode-grid', 'story-picker-grid']) {
      makeEl(id);
    }
    const localStorage = {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
      removeItem: k => { store.delete(k); },
    };
    class CustomEventShim {
      constructor(type, init = {}) { this.type = type; this.detail = init.detail; }
    }
    const document = {
      hidden: false,
      documentElement: { dataset: { release: 'dev' } },
      getElementById: id => els[id] || makeEl(id),
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener(t, fn) { (docListeners.get(t) || docListeners.set(t, []).get(t)).push(fn); },
      dispatchEvent(ev) { for (const fn of (docListeners.get(ev.type) || [])) fn(ev); },
    };
    const windowObj = {
      location: { href: 'http://localhost/' },
      localStorage,
      document,
      addEventListener(t, fn) { (listeners.get(t) || listeners.set(t, []).get(t)).push(fn); },
      matchMedia: () => ({ matches: false }),
      setTimeout,
      clearTimeout,
    };
    const ctx = vm.createContext({
      window: windowObj,
      document,
      localStorage,
      URL,
      CustomEvent: CustomEventShim,
      MutationObserver: class { observe() {} },
      console,
      setTimeout,
      clearTimeout,
    });
    vm.runInContext(soundSrc, ctx);
    vm.runInContext(storySrc, ctx);
    return { windowObj, els, store };
  }

  // Case 1: Fresh storage -> both controls default ON with default volumes
  {
    const { windowObj, els, store } = bootSession({});
    assert.equal(windowObj.FFSound.isOn(), true);
    assert.equal(els['start-sound-btn'].getAttribute('aria-pressed'), 'true');
    assert.equal(store.get('ff-story-sound-v2'), 'on');
    const saved = JSON.parse(store.get('ff-sound-v2'));
    assert.equal(saved.on, true);
    assert.equal(saved.sfx, 0.8);
  }

  // Case 2: Legacy ff-sound={on:false, sfx:0} -> resets ON while preserving zero sfx volume!
  {
    const { windowObj, els, store } = bootSession({
      'ff-sound': JSON.stringify({ on: false, music: 0.25, sfx: 0, voice: 0.7 }),
    });
    assert.equal(windowObj.FFSound.isOn(), true);
    assert.equal(els['sound-sfx'].value, '0', 'Zero effects volume preserved');
    assert.equal(els['sound-music'].value, '25', 'Music volume preserved');
    const saved = JSON.parse(store.get('ff-sound-v2'));
    assert.equal(saved.on, true);
    assert.equal(saved.sfx, 0);
    assert.equal(store.get('ff-story-sound-v2'), 'on');
  }

  // Case 3: Legacy ff-story-sound='off' alone -> ignored by v2, both start ON
  {
    const { windowObj, store } = bootSession({ 'ff-story-sound': 'off' });
    assert.equal(windowObj.FFSound.isOn(), true);
    assert.equal(store.get('ff-story-sound-v2'), 'on');
  }

  // Case 4: Muting in v2 persists across reload in BOTH title/HUD and story controls
  {
    const first = bootSession({});
    first.windowObj.FFSound.setOn(false);
    assert.equal(first.store.get('ff-story-sound-v2'), 'off');
    assert.equal(JSON.parse(first.store.get('ff-sound-v2')).on, false);
    const reloaded = bootSession(Object.fromEntries(first.store.entries()));
    assert.equal(reloaded.windowObj.FFSound.isOn(), false);
    assert.equal(reloaded.els['start-sound-btn'].getAttribute('aria-pressed'), 'false');
    assert.equal(reloaded.store.get('ff-story-sound-v2'), 'off');
  }
});

test('Sandbox maps: files are checked, a drag is one undo step, Border clears chasms', async () => {
  const vm = await import('node:vm');
  const noop = () => {};
  const context = {
    window: { addEventListener: noop, localStorage: { getItem: () => null, setItem: noop }, setTimeout, clearTimeout },
    document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, readyState: 'loading' },
    localStorage: { getItem: () => null, setItem: noop }, setTimeout, clearTimeout,
  };
  vm.runInNewContext(read('static/sandbox.js'), context);
  const studio = context.window.FFSandbox, { readMap, cleanName, fillBorderWalls, doUndo, setMap, stroke } = studio._helpers;
  const rows = ['HHHHHHHH', 'H......H', 'H......H', 'C......H', 'H......H', 'HHHHHHHH'];
  const good = { name: 'Σπηλιά', theme: 'woodland', rows, heroes: [{ id: 'guy', x: 1, y: 2 }], monsters: [{ content: 'ogre', x: 4, y: 2 }], scene: { chasm: [[0, 3]] } };
  assert.equal(readMap(good).name, 'Σπηλιά');
  assert.equal(cleanName(' a‮b\n'), 'a b');
  for (const bad of [null, {}, { ...good, monsters: [null] }, { ...good, heroes: [{ id: 'guy', x: '1"><meta http-equiv="refresh">', y: 2 }] },
    { ...good, rows: Array(300).fill('.'.repeat(300)) }, { ...good, rows: [...rows.slice(1), 'short'] }, { ...good, scene: { props: 'x' } }]) {
    assert.throws(() => readMap(bad), /map file cannot be used/);
  }

  setMap(good);
  stroke({ type: 'tile', id: 'H' }, [[0, 2], [2, 4], [3, 4]]); // starts on a wall, which does not change
  assert.equal(studio.getMap().rows[4], 'H.HH...H');
  doUndo();
  assert.deepEqual([...studio.getMap().rows], rows);

  // Switching via gallery Play can leave both undo and redo entries behind.
  // A pending autosave still belongs to the old draft, even with the same name.
  setMap(good, { savedId: 'draft' });
  stroke({ type: 'tile', id: 'H' }, [[2, 4]]);
  stroke({ type: 'tile', id: 'H' }, [[3, 4]]);
  doUndo();
  setMap({ ...good, monsters: [] }, { savedId: 'played' });
  doUndo();
  studio._helpers.doRedo();
  assert.equal(studio.getMap().monsters.length, 0);
  assert.deepEqual([...studio.getMap().rows], rows);
  assert.equal(studio.getSavedMaps().find(s => s.id === 'draft').map.rows[4], 'H.H....H');
  assert.equal(studio.getSavedMaps().some(s => s.id === 'played'), false);

  setMap({ ...good, theme: 'woodland' });
  assert.equal(studio.getMap().scene.chasm.length, 1);
  fillBorderWalls();
  assert.equal(studio.getMap().rows[3][0], 'H');
  assert.equal(studio.getMap().scene.chasm.length, 0);
});

test('A chapter belongs to one battle, even if Practice uses the same level', () => {
  const app = read('static/app.js');
  const start = app.indexOf('function savedStoryRun(');
  const end = app.indexOf('function reconstructJourneyRunFromState(', start);
  const run = { story: 'bell', chapter: 0, encounter: 'town', preset: 'court', title: 'The Court', seed: 1, hero_level: null };
  const data = { encounter_id: 'first', level: { encounter: 'town', id: 'court' } };
  let saved = JSON.stringify({ id: 'first', run });
  const win = {
    sessionStorage: { getItem: () => saved },
    FFStory: { summary: () => ({ items: [{ id: 'bell', total: 8 }] }) },
  };
  const restore = new Function('window', 'availableStories', 'STORY_RUN_KEY',
    `${app.slice(start, end)}; return savedStoryRun;`)(win, ['bell'], 'test');
  assert.deepEqual(restore(data), run);
  assert.equal(restore({ ...data, encounter_id: 'practice' }), null);
  assert.equal(restore({ ...data, level: { ...data.level, id: 'other' } }), null);
  saved = JSON.stringify({ id: 'first', run: { ...run, chapter: 8 } });
  assert.equal(restore(data), null);
  saved = '{';
  assert.equal(restore(data), null);
  win.sessionStorage.getItem = () => { throw new Error('Storage disabled'); };
  assert.equal(restore(data), null);
});

test('Restart and the level picker keep the chosen monster AI', () => {
  const app = read('static/app.js');
  const restarts = app.split("request('new', {").slice(1).map(s => s.slice(0, 200));
  assert.equal(restarts.length, 2);
  for (const call of restarts) assert.match(call, /monster_ai: state\.setup\?\.monster_ai \|\| 'native'/);
});

test('Area spells with Heightened Spell get one choice per creature in the area', () => {
  const app = read('static/app.js');
  const start = app.indexOf('  function expandState('), end = app.indexOf('\n  }\n', start) + 4;
  const expand = new Function('cellName', 'niceName', 'compass', `${app.slice(start, end)}; return expandState;`)(String, String, String);
  const out = expand({
    map: { width: 8 }, units: [{ id: 'a', name: 'Wight 1' }, { id: 'b', name: 'Wight 2' }], areas: { k: [9, 18] },
    action_defs: [{ kind: 'spell', label: 'Shatter', option: 'heightened spell' }, { kind: 'spell', label: 'Scorching Ray' }],
    actions: [{ id: 'r1-0', d: 0, x: 1, y: 1, area: 'k', allocation: { targets: ['a', 'b'] } },
      { id: 'r1-1', d: 1, allocation: { min: 3, max: 3, repeat: true, targets: ['a', 'b'] } }],
  });
  assert.deepEqual(out.actions.map(a => a.id), ['al:r1-0:0', 'al:r1-0:1', 'r1-1']);
  assert.equal(out.actions[1].option, 'heightened spell (Wight 2)');
  assert.deepEqual(out.actions[0].cells, [[1, 1], [2, 2]]);
  assert.deepEqual(out.actions[2].target_ids, ['a', 'b']);
});

test('The default Ranger holds the bow its Archery style and masteries are for', () => {
  const app = read('static/app.js');
  assert.match(app, /r\.class_id === 'ranger' \? \['longbow', 'shortsword', 'scimitar'\]/);
  assert.match(app, /if \(r\.class_id === 'ranger'\) candidates\.sort/);
});

test('Monk cards that start with the same words stay apart on the action bar', () => {
  const app = read('static/app.js');
  assert.match(app, /'Patient \+ Dodge'/);
  assert.match(app, /'Step \+ Disengage'/);
  assert.match(app, /replace\('1 Focus Point', '1 Focus'\)/);
});

test('Battle screen polish: phone HUD, modal guard, square targets, steed/sword art, dice and Turn Undead reach', () => {
  const html = read('static/index.html');
  const css = read('static/style.css');
  const app = read('static/app.js');
  const scene = read('frontend/scene3d.js');

  // Steed never clones paladin; flying sword gets dedicated portrait SVG instead of goblin
  assert.equal(resolveCastKey({ id: 'otherworldly_steed-1', content: 'otherworldly_steed', team: 'heroes' }), 'blink_dog');
  assert.match(html, /id="art-flying_sword"/);
  assert.match(app, /raw\.includes\('flying_sword'\)/);
  assert.match(app, /raw\.includes\('otherworldly_steed'\)/);

  // Modal scrim + pending_decision guard + 400 recovery
  assert.match(html, /id="reaction-backdrop"/);
  assert.match(html, /id="resume-error-btn"/);
  assert.match(app, /const canAct = \(\) => !!state\?\.can_act && !state\?\.pending_decision/);
  assert.match(app, /if \(\[400, 403, 409, 410\]\.includes\(err\.status\)\)/);
  assert.match(app, /react-crit-badge/);

  // Phone slim top row, status strip, board result toast, pinned popbar footer, initiative arrows
  assert.match(html, /id="mobile-status-strip"/);
  assert.match(html, /id="board-result-toast"/);
  assert.match(html, /id="popbar-primary"/);
  assert.match(html, /id="init-scroll-right"/);
  assert.match(html, /id="drawer-party-toggle"/);
  assert.match(css, /\.combat-dock\.is-picking \.hotbar-center \{ display: none; \}/);
  assert.match(css, /\.strip-arrow \{\s*position: static;/);

  // Square-targeted spells & Turn Undead reach in scene3d + app
  assert.match(app, /isSquareTargetedGroup/);
  assert.match(app, /selfReachAura/);
  assert.match(app, /lastCombatDice/);
  assert.match(app, /hidePlaceLine/);
  assert.match(scene, /spellDestinations/);
  assert.match(scene, /pickSquareOnly/);
  assert.match(scene, /maxNameW/);
});

test('Monster SRD stat block on Easy/Medium and Hard fog-of-war gating across modes', () => {
  const html = read('static/index.html');
  const css = read('static/style.css');
  const app = read('static/app.js');
  const story = read('static/story.js');
  const journey = read('static/journey.js');
  const sandbox = read('static/sandbox.js');
  const scene = read('frontend/scene3d.js');

  // Peek card, full SRD stat block renderer, Hard note, and visibility sync
  assert.match(html, /id="monster-peek-card"/);
  assert.match(app, /On Hard you find out by fighting\./);
  assert.match(app, /function monsterStatsVisible\(/);
  assert.match(app, /function isMonsterHidden\(/);
  assert.match(app, /function monsterHealthWord\(/);
  assert.match(app, /function monsterStatBlockHtml\(/);
  assert.match(app, /function renderMonsterPeek\(/);
  assert.match(app, /function syncMonsterVisibilityUI\(/);
  assert.match(app, /if \(isMonsterHidden\(u\)\) continue;/);
  assert.match(app, /'Unhurt'/);
  assert.match(app, /'Wounded'/);
  assert.match(app, /'Bloodied'/);
  assert.match(app, /'Nearly down'/);

  // 3D nameplate hides HP numbers and invalidates cache when stats_hidden / hp_status changes
  assert.match(scene, /const hiddenStats = Boolean\(unit\.stats_hidden/);
  assert.match(scene, /unit\.hp_status/);
  assert.match(scene, /Boolean\(data\.stats_hidden\)/);

  // Difficulty menus across Practice, Setup, Campaigns, Green Road, and Sandbox explain stat visibility
  assert.match(html, /Medium \(shows monster stats\)/);
  assert.match(html, /Hard \(hides monster stats\)/);
  assert.match(html, /AI: Medium \(shows stats\)/);
  assert.match(html, /AI: Hard \(hides stats\)/);
  assert.match(story, /AI: Medium \(shows stats\)/);
  assert.match(story, /AI: Hard \(hides stats\)/);
  assert.match(journey, /Difficulty: Hard \(hides stats\)/);
  assert.match(journey, /Hard \(hides stats\)/);
  assert.match(sandbox, /Hard \(hides stats\)/);

  // Styling for SRD stat block and peek card present
  assert.match(css, /\.srd-statblock\b/);
  assert.match(css, /\.monster-peek-card\b/);
  assert.match(css, /\.sb-abilities\b/);
});

test('builder: unfinished choices read as "still to choose", real problems stay red', () => {
  const app = read('static/app.js');
  const start = app.indexOf('const BUILDER_PICK_WORDS'), end = app.indexOf('function renderBuilderPreview');
  assert.ok(start > 0 && end > start, 'builderTodo block found');
  const builderTodo = new Function('builderState', `${app.slice(start, end)}; return builderTodo;`)({ recipe: {} });
  const todo = (field, message, recipe) => builderTodo({ field, message }, recipe);
  assert.equal(todo('species_skill', 'Human Skillful requires choosing 1 skill proficiency.', { species: 'human', species_skill: null }), 'Choose a Skillful skill');
  assert.equal(todo('species_skill', 'Elf Keen Senses must choose Insight, Perception, or Survival.', { species: 'elf', species_skill: null }), 'Choose a Keen Senses skill');
  assert.equal(todo('species_skill', 'perception is already proficient; choose another skill for Skillful.', { species: 'human', species_skill: 'perception' }), null);
  assert.equal(todo('scholar_skill', 'Wizard Scholar must pick a proficient skill from Arcana, History, Investigation, Medicine, Nature, or Religion.', { scholar_skill: null }), 'Choose a Scholar skill');
  assert.equal(todo('bg_asi', 'Mode +1/+1/+1 requires +1 to all three background abilities.', { bg_asi_mode: '1_1_1', bg_asi: { str: 1 } }), 'Choose 2 more background abilities');
  assert.equal(todo('bg_asi', 'Mode +2/+1 requires +2 to one background ability and +1 to another.', { bg_asi_mode: '2_1', bg_asi: { str: 2, con: 2 } }), null);
  assert.equal(todo('l4_asi', 'Mode +1/+1 requires +1 to exactly two distinct ability scores.', { l4_asi_mode: '1_1', l4_asi: { dex: 1 } }), 'Choose 1 more ability score for Level 4');
  assert.equal(todo('l4_asi', 'Mode +1/+1 requires +1 to exactly two distinct ability scores.', { l4_asi_mode: '1_1', l4_asi: { dex: 1, con: 2 } }), null);
  assert.equal(todo('expertise', 'Level 2+ Ranger (Deft Explorer) must choose 1 proficient skill for Expertise.', { expertise: [] }), 'Choose 1 more Expertise skill');
  assert.equal(todo('metamagic', 'Level 2–3 Sorcerer must pick 2 distinct Metamagic options (Empowered Spell, Heightened Spell).', { metamagic: ['empowered_spell'] }), 'Choose 1 more Metamagic option');
  assert.equal(todo('class_skills', 'Monk must choose 2 distinct class skills.', { class_skills: ['stealth'] }), 'Choose 1 more class skill');
  assert.equal(todo('class_skills', 'Monk must choose 2 distinct class skills.', { class_skills: ['stealth', 'stealth'] }), null);
  assert.equal(todo('wizard_spellbook', 'At Level 3, at most 4 spellbook spells can be Level 2 (the first 8 spells learned at Levels 1–2 are Level 1).', { wizard_spellbook: [] }), null);
  assert.equal(todo('equipped_weapons', 'Spear (Versatile + Thrown) requires an equipped Shield or non-thrown off-hand weapon.', { equipped_weapons: ['spear'] }), null);
});
