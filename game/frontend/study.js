// The same terrain and figures, framed on a finite walnut table. The room
// and storyteller are only fetched when this setting is chosen.
import * as THREE from 'three';
import { loadPropModel } from './assets.js';
import { MODEL_DIR } from './scenery-materials.js';

export function createStudy({ world, scene, width, height, own, texture, high, glow, patch, requestRender }) {
  const cx = (width - 1) / 2, cz = (height - 1) / 2;
  const surface = -0.84, floor = -5.45, back = -2.85;
  const tableWidth = width + 5.8, tableDepth = height + 4.7;
  const root = new THREE.Group();
  root.name = 'candlelit-study';
  world.add(root);
  const flames = [];
  const head = new THREE.Group();

  function material(color, roughness, metalness = 0, options = {}) {
    return own(patch(new THREE.MeshStandardMaterial({ color, roughness, metalness, ...options }), { fog: false }));
  }

  function surfaceMaps(m, name, scale, repeat = null) {
    for (const [key, suffix] of [['map', ''], ['normalMap', '_normal'], ['roughnessMap', '_rough']]) {
      if (!high && suffix) continue;
      texture(name + suffix, { srgb: key === 'map', repeat: !!repeat, anisotropy: high ? 8 : 2 }, t => {
        if (repeat) t.repeat.set(...repeat);
        m[key] = t;
        m.needsUpdate = true;
      });
    }
    m.normalScale.setScalar(scale);
    return m;
  }

  // Group the repeated joinery by material, including the screen hinges,
  // panel mouldings, inlays and ruled pages on the back of the screen.
  const boxes = new Map(), transform = new THREE.Object3D();
  function box(mat, x, y, z, w, h, d, yaw = 0, roll = 0) {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(0, yaw, roll);
    transform.updateMatrix();
    if (!boxes.has(mat)) boxes.set(mat, []);
    boxes.get(mat).push(transform.matrix.clone());
  }
  function add(parent, geo, mat, x, y, z) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function lamp(color, intensity, distance, x, y, z) {
    const light = new THREE.PointLight(color, intensity, distance, 1.65);
    light.position.set(x, y, z);
    root.add(light);
  }

  const room = own(new THREE.MeshBasicMaterial({
    color: '#bdaea0', side: THREE.BackSide, depthWrite: false, fog: false,
  }));
  const dome = add(root, own(new THREE.SphereGeometry(80, 48, 24)), room, 0, 0, 0);
  dome.isSky = true;
  dome.visible = false;
  dome.frustumCulled = false;
  dome.rotation.set(-0.25, 0.52, 0);
  dome.renderOrder = -10;
  texture('study', { srgb: true, repeat: false }, t => {
    room.map = t;
    room.needsUpdate = true;
    dome.visible = true;
    if (high) {
      const reflection = own(t.clone());
      reflection.mapping = THREE.EquirectangularReflectionMapping;
      reflection.needsUpdate = true;
      scene.environment = reflection;
      scene.environmentIntensity = 1;
    }
  });

  const walnut = surfaceMaps(material('#ab8864', 1), 'calm_walnut', 0.25, [3, 2]);
  const oak = material('#4a2c1d', 0.65);
  const ink = material('#2b1911', 0.78);
  const brass = material('#bd8d49', 0.57, 0.55);
  const paper = material('#ceb184', 0.94);
  const slate = surfaceMaps(material('#655f5d', 0.8), 'calm_ashlar', 0.44, [4, 1]);
  const rug = material('#521f1a', 0.98);
  const braid = material('#b08b50', 0.88);
  const felt = material('#2c1715', 0.98);
  const velvet = material('#110e13', 1);
  // A low stack of brass and stone. The dark recess stays visible through
  // cutouts in the terrain (including pits along an outer edge).
  box(oak, cx, -0.73, cz, width + 1.04, 0.22, height + 1.04);
  box(brass, cx, -0.59, cz, width + 0.87, 0.06, height + 0.87);
  box(velvet, cx, -0.56, cz, width + 0.12, 0.04, height + 0.12);
  for (const sign of [-1, 1]) {
    const x = cx + sign * (width / 2 + 0.14), z = cz + sign * (height / 2 + 0.14);
    box(slate, cx, -0.30, z, width + 0.56, 0.51, 0.28);
    box(slate, x, -0.30, cz, 0.28, 0.51, height);
    box(brass, cx, -0.023, z, width + 0.56, 0.045, 0.28);
    box(brass, x, -0.023, cz, 0.28, 0.045, height);
    for (const side of [-1, 1]) box(brass, x, -0.30, cz + side * (height / 2 + 0.14), 0.43, 0.62, 0.43);
  }

  box(walnut, cx, surface - 0.14, cz, tableWidth, 0.28, tableDepth);
  box(brass, cx, surface - 0.24, cz, tableWidth + 0.06, 0.055, tableDepth + 0.06);
  box(oak, cx, surface - 0.36, cz, tableWidth + 0.22, 0.18, tableDepth + 0.22);
  box(ink, cx, surface - 0.65, cz, tableWidth - 0.8, 0.52, tableDepth - 0.8);
  const leg = surface - floor - 0.37;
  for (const i of [-1, 1]) for (const j of [-1, 1]) {
    const x = cx + i * (tableWidth / 2 - 0.78), z = cz + j * (tableDepth / 2 - 0.78);
    box(oak, x, floor + leg / 2, z, 0.48, leg, 0.48);
    for (const y of [0.2, 0.7, leg - 0.76]) box(brass, x, floor + y, z, 0.52, 0.13, 0.52);
    box(ink, x, floor + 0.48, z, 0.56, 0.36, 0.56);
  }
  // A floor beyond the carpet and a contact shadow below the table.
  const floorShadow = own(new THREE.MeshBasicMaterial({ color: '#180c09', transparent: true,
    map: glow, depthWrite: false }));
  const floorGeo = own(new THREE.PlaneGeometry(tableWidth * 3, tableDepth * 3).rotateX(-Math.PI / 2));
  add(root, floorGeo, floorShadow, cx, floor - 0.08, cz);
  const shade = own(new THREE.MeshBasicMaterial({ color: '#0d0505', transparent: true,
    map: glow, opacity: 0.84, depthWrite: false }));
  const contact = own(new THREE.PlaneGeometry(tableWidth * 1.8, tableDepth * 1.75).rotateX(-Math.PI / 2));
  add(root, contact, shade, cx, floor + 0.08, cz);
  for (const [m, trim, y] of [[rug, 0, 0], [braid, 0.53, 0.012], [felt, 0.68, 0.024], [rug, 1.15, 0.036]]) {
    box(m, cx, floor + y, cz - 1.6, tableWidth + 2.8 - trim, 0.06, tableDepth + 5.8 - trim);
  }

  // Three leaves, each rotated around the hinge, including the charts on
  // the reverse. Keep the screen on the far edge even on a narrow board.
  const screenZ = back + 0.68;
  const panelScale = Math.min(1, (width + 1.65) / 9);
  for (const side of [-1, 0, 1]) {
    const w = (side ? 2.55 : 4) * panelScale;
    const turn = -side * 0.42;
    const front = surfaceMaps(material('#fff8e9', 0.95, 0.07),
      'dm_screen_' + ['left', 'center', 'right'][side + 1], 0.6);
    function panel(mat, x, y, z, a, b, d) {
      const offset = side * w / 2 + x;
      box(mat, cx + side * (2 * panelScale + 0.025) + offset * Math.cos(turn) + z * Math.sin(turn),
        y + surface, screenZ - offset * Math.sin(turn) + z * Math.cos(turn), a, b, d, turn);
    }
    panel(oak, 0, 0.18, 0, w + 0.02, 0.36, 0.26);
    panel(ink, 0, 1.53, 0, w, 2.34, 0.10);
    panel(front, 0, 1.53, 0.052, w - 0.045, 2.26, 0.01);
    panel(paper, 0, 1.53, -0.06, w * 0.79, 1.72, 0.016);
    for (let i = 0; i < 9; i++) panel(ink, 0, 2.18 - i * 0.16, -0.074, w * (i % 3 === 0 ? 0.4 : 0.63), i ? 0.016 : 0.05, 0.01);
    for (const y of [0.37, 2.69]) panel(brass, 0, y, 0, w + 0.05, 0.065, 0.15);
    if (side) for (const y of [0.78, 2.25]) panel(brass, -side * w / 2, y, 0.07, 0.12, 0.26, 0.08);
  }
  box(ink, cx, surface + 0.028, back + 0.26, 1.65, 0.056, 0.65);
  for (const i of [-1, 1]) box(paper, cx + i * 0.38, surface + 0.11, back + 0.26, 0.75, 0.09, 0.58, 0, i * 0.09);

  // The books lie on the ledge between the brass rim and the candles.
  // Keep the entire stack clear even on a six-square custom table.
  const teal = material('#183c38', 0.81);
  function book(x, z, y, angle, leather, size) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const piece = (mat, u, v, t, w, h, d) => box(mat,
      x + size * (u * cos + t * sin), surface + y + v * size, z + size * (t * cos - u * sin),
      w * size, h * size, d * size, angle);
    piece(paper, 0, 0.17, 0, 1.28, 0.25, 1.69);
    for (const v of [0.026, 0.314]) piece(leather, 0, v, 0, 1.43, 0.052, 1.84);
    piece(leather, -0.678, 0.17, 0, 0.102, 0.31, 1.84);
    for (const t of [-0.74, -0.5, 0.5, 0.74]) piece(brass, -0.697, 0.17, t, 0.107, 0.34, 0.06);
    for (const sign of [-1, 1]) {
      piece(brass, 0, 0.343, sign * 0.77, 1.1, 0.012, 0.023);
      piece(brass, sign * 0.54, 0.343, 0, 0.023, 0.012, 1.56);
      for (const side of [-1, 1]) piece(brass, sign * 0.63, 0.338, side * 0.84, 0.18, 0.024, 0.17);
    }
    for (let i = 0; i < 2; i++) box(i ? leather : brass, x, surface + y + size * (0.345 + i * 0.008),
      z, size * (0.53 - i * 0.13), 0.01, size * (0.53 - i * 0.13), angle + Math.PI / 4);
    piece(brass, 0, 0.361, 0, 0.065, 0.011, 0.31);
    piece(rug, 0.26, 0.159, 0.99, 0.15, 0.014, 0.47);
  }
  const ledge = width / 2 + 1.68;
  book(cx - ledge, cz - 0.57, 0, 0.17, rug, 1.12);
  book(cx - ledge + 0.05, cz - 0.44, 0.381, -0.15, teal, 0.96);
  book(cx + ledge, cz + 0.69, 0, 0.09, teal, 1);
  // Fine brass stringing just inside the edge of the tabletop.
  for (const sign of [-1, 1]) {
    box(brass, cx + sign * (tableWidth / 2 - 0.23), surface + 0.003, cz, 0.028, 0.008, tableDepth - 0.46);
    box(brass, cx, surface + 0.003, cz + sign * (tableDepth / 2 - 0.23), tableWidth - 0.46, 0.008, 0.028);
  }

  // The brass collar and curved vane catch the warm light from the back candle.
  const potX = cx + ledge + 0.21, potZ = cz - Math.min(1.34, height * 0.23);
  const well = [[0.08, 0.01], [0.26, 0.02], [0.32, 0.11], [0.3, 0.28], [0.17, 0.37], [0.16, 0.47], [0.12, 0.47], [0.11, 0.35]];
  add(root, own(new THREE.LatheGeometry(well.map(p => new THREE.Vector2(...p)), 12)), ink, potX, surface, potZ);
  for (const [radius, y] of [[0.29, 0.085], [0.17, 0.45]]) {
    add(root, own(new THREE.TorusGeometry(radius, 0.029, 6, 20).rotateX(Math.PI / 2)), brass, potX, surface + y, potZ);
  }
  const feather = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.37, 0),
    new THREE.Vector3(0.13, 1.36, 0.03), new THREE.Vector3(0.92, 1.91, -0.46));
  add(root, own(new THREE.TubeGeometry(feather, 14, 0.017, 5)), paper, potX, surface, potZ);
  const barbs = [], colors = [], ivory = new THREE.Color('#ffe3b4'), tan = new THREE.Color('#b99361');
  const edge = (t, side, scale) => {
    const radius = Math.pow(Math.max(0, Math.sin(Math.PI * (t - 0.27) / 0.73)), 0.67);
    const v = feather.getPoint(t), d = feather.getTangent(t);
    return v.addScaledVector(new THREE.Vector3(d.y, -d.x, 0.22 * side), radius * scale * side)
      .addScaledVector(d, 0.22 * radius);
  };
  for (const side of [-1, 1]) for (let i = 0; i < 24; i++) {
    const t = 0.27 + i * 0.73 / 24, next = t + 0.73 / 24;
    const a = feather.getPoint(t), b = feather.getPoint(next);
    const c = edge(t, side, i % 7 === 0 ? 0.106 : 0.161), d = edge(next, side, 0.158);
    barbs.push(...a, ...c, ...d, ...a, ...d, ...b);
    const tip = side === 1 ? tan : ivory;
    colors.push(...ivory, ...tip, ...tip, ...ivory, ...tip, ...ivory);
  }
  const vane = new THREE.BufferGeometry();
  vane.setAttribute('position', new THREE.Float32BufferAttribute(barbs, 3));
  vane.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  vane.computeVertexNormals();
  add(root, own(vane), material('#ffffff', 0.96, 0, { vertexColors: true, side: THREE.DoubleSide }), potX, surface, potZ);

  // The spare dice rest outside the board. Only the dice tray shows game rolls.
  const die = own(new THREE.IcosahedronGeometry(1));
  const atlas = document.createElement('canvas');
  atlas.width = 640; atlas.height = 512;
  const ctx = atlas.getContext('2d');
  ctx.fillStyle = '#0b322e'; ctx.fillRect(0, 0, 640, 512);
  ctx.strokeStyle = ctx.fillStyle = '#ffe4a8';
  ctx.textAlign = 'center'; ctx.font = 'bold 42px Georgia, serif'; ctx.lineWidth = 3;
  const { uv, normal } = die.attributes;
  // Pair opposite faces to sum to 21, independent of geometry ordering.
  const normals = Array.from({ length: 20 }, (_, i) => new THREE.Vector3().fromBufferAttribute(normal, i * 3));
  const values = [];
  let next = 1;
  for (let face = 0; face < 20; face++) {
    if (!values[face]) {
      const opposite = normals.findIndex(n => n.dot(normals[face]) < -0.999);
      values[face] = next;
      values[opposite] = 21 - next++;
    }
    const x = face % 5 * 128, y = Math.floor(face / 5) * 128;
    [[3, 119], [125, 119], [64, 10]].forEach(([u, v], i) => uv.setXY(3 * face + i, (x + u) / 640, 1 - (y + v) / 512));
    ctx.beginPath();
    ctx.moveTo(x + 64, y + 18); ctx.lineTo(x + 10, y + 115); ctx.lineTo(x + 118, y + 115);
    ctx.closePath(); ctx.stroke();
    ctx.fillText(String(values[face]), x + 64, y + 98);
  }
  const map = own(new THREE.CanvasTexture(atlas));
  map.colorSpace = THREE.SRGBColorSpace;
  const jade = material('#ffffff', 0.43, 0.19, { map });
  for (const [dx, dz, r, face] of [[-0.18, 1.46, 0.43, 20], [0.47, 2.01, 0.32, 7], [0.09, 2.45, 0.23, 12]]) {
    const up = new THREE.Vector3(0, 1, 0);
    const mesh = add(root, die, jade, cx - ledge + dx, surface + r * 0.795, cz + dz);
    mesh.quaternion.setFromUnitVectors(normals[values.indexOf(face)], up);
    mesh.scale.setScalar(r);
    mesh.castShadow = true;
  }

  const cube = own(new THREE.BoxGeometry());
  for (const [mat, matrices] of boxes) {
    const group = new THREE.InstancedMesh(cube, mat, matrices.length);
    matrices.forEach((m, i) => group.setMatrixAt(i, m));
    group.receiveShadow = true;
    group.castShadow = mat === oak || mat === ink || mat === teal || mat === rug;
    root.add(group);
  }

  const wax = material('#ffeed1', 0.66, 0, { emissive: '#ff8535', emissiveIntensity: 0.28 });
  const dish = own(new THREE.CylinderGeometry(0.45, 0.38, 0.08, 24));
  const wick = own(new THREE.CylinderGeometry(0.075, 0.09, 1, 12));
  const flame = own(new THREE.SphereGeometry(0.055, 9, 8));
  const fire = own(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe58e').multiplyScalar(5) }));
  const halo = own(new THREE.SpriteMaterial({ map: glow, color: '#ff9947', transparent: true, depthWrite: false,
    opacity: 0.65, blending: THREE.AdditiveBlending }));
  for (const i of [-1, 1]) for (const j of [-1, 1]) {
    const x = cx + i * (width / 2 + 1.92), z = cz + j * (height / 2 + 1.16);
    add(root, dish, brass, x, surface + 0.04, z);
    for (const [dx, dz, h] of [[0, -0.12, 0.84], [0.17, 0.08, 0.53], [-0.13, 0.13, 0.32]]) {
      const y = surface + 0.08;
      add(root, wick, wax, x + dx, y + h / 2, z + dz).scale.y = h;
      const tip = add(root, flame, fire, x + dx, y + h + 0.085, z + dz);
      flames.push(tip);
      const sprite = new THREE.Sprite(halo);
      sprite.userData.sharedGeometry = true;
      sprite.position.copy(tip.position);
      sprite.scale.setScalar(1.05);
      root.add(sprite);
    }
    if (high) lamp('#ffa04a', 8, 8, x, surface + 1.2, z);
  }
  lamp('#ffbd84', 9, 9, cx - 1.4, 3.9, screenZ - 0.22);
  lamp('#95bfff', 5, 12, cx + 2.35, 3.65, back - 2);

  // The head and the seated body share a scale reference. Attach them in a
  // single frame, whichever loads first. Only the collar pivot moves.
  const models = ['keeper', 'keeper_head'].map(name => loadPropModel(MODEL_DIR + name + '.glb'));
  Promise.all(models).then(([body, bust]) => {
    if (!root.parent || !body || !bust) return;
    function fit(template, axis, length, parent) {
      const model = template.clone(true);
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const scale = length / size[axis];
      model.scale.setScalar(scale);
      model.position.set(-bounds.min.x - size.x / 2, -bounds.min.y, -bounds.min.z - size.z / 2).multiplyScalar(scale);
      model.traverse(o => {
        if (!o.isMesh) return;
        o.userData.sharedGeometry = true;
        o.material = own(patch(o.material.clone(), { fog: false }));
        o.material.roughness = 0.88;
        o.material.metalness = 0.01;
        o.material.envMapIntensity = 0.6;
        o.material.color.set('#fff2df');
        o.material.emissiveMap = o.material.map;
        o.material.emissive.set('#ffe3c3');
        o.material.emissiveIntensity = parent === head ? 0.68 : 0.32;
      });
      parent.add(model);
      return scale;
    }
    const chair = new THREE.Group();
    chair.position.set(cx, floor, back - 1.92);
    const scale = fit(body, 'y', 9.05, chair);
    head.position.set(0, 0.65 * scale, -0.095 * scale);
    fit(bust, 'x', 0.375 * scale, head);
    chair.add(head);
    root.add(chair);
    requestRender();
  });

  return {
    tick(t, camera) {
      dome.position.copy(camera.position);
      head.rotation.set(0.018 * Math.sin(t * 0.65), 0.055 * Math.sin(t * 0.48), 0);
      flames.forEach((f, i) => {
        f.scale.y = 1.86 + 0.18 * Math.sin(t * 3.5 + i * 1.7);
        f.rotation.z = 0.09 * Math.sin(t * 2.2 + i * 2.7);
      });
    },
  };
}
