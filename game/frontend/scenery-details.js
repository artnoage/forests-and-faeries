// Small, repeated details beyond the edge of play. A whole bank of flowers
// or a row of hangings costs one draw per material, independent of map size.
import * as THREE from 'three';
import { rng, swayPatch } from './scenery-materials.js';

function repeat(world, geometry, material, points, heightAt) {
  const mesh = new THREE.InstancedMesh(geometry, material, points.length);
  const object = new THREE.Object3D();
  points.forEach(([x, z, size, angle], i) => {
    object.position.set(x, heightAt(x, z), z);
    object.rotation.y = angle;
    object.scale.setScalar(size);
    object.updateMatrix();
    mesh.setMatrixAt(i, object.matrix);
  });
  mesh.receiveShadow = true;
  world.add(mesh);
}

export function verge({ world, points, heightAt, snowy, ownSee, swayTime }) {
  const rand = rng(2412);
  const colors = snowy ? ['#dcb361', '#9e4831'] : ['#a28cef', '#ffd265', '#ffe8d9'];
  const foliage = snowy ? ['#948565', '#afa585', '#aec2bf'] : ['#65843a', '#9eaf43', '#507838'];
  colors.forEach((petal, variety) => {
    const pos = [], rgb = [];
    function triangle(a, b, c, base, tip = base) {
      pos.push(...a, ...b, ...c);
      const root = new THREE.Color(base);
      rgb.push(...root.toArray(), ...root.toArray(), ...new THREE.Color(tip).toArray());
    }
    for (let n = 0; n < 36; n++) {
      const t = rand() * Math.PI * 2, dx = Math.cos(t), dz = Math.sin(t);
      const scale = 0.1 + rand() * 0.25, x = scale * dx, z = scale * dz;
      const h = rand() * 0.18 + 0.12;
      const tip = [x + 0.14 * dx, h, z + 0.14 * dz];
      triangle([x - dz * 0.044, -0.02, z + dx * 0.044], [x + dz * 0.044, -0.02, z - dx * 0.044],
        tip, foliage[n % 3], snowy ? '#e5f3ff' : '#bad05c');
      if (n % 6) continue;
      const [x0, , z0] = tip, y = h + 0.12;
      triangle([x - 0.019, 0, z], [x + 0.019, 0, z], [x0, y, z0], foliage[1]);
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 0.4;
        const px = x0 + Math.sin(a) * 0.059, pz = z0 + Math.cos(a) * 0.059;
        triangle([px - Math.cos(a) * 0.046, y + 0.025, pz + Math.sin(a) * 0.046],
          [px + Math.cos(a) * 0.046, y + 0.025, pz - Math.sin(a) * 0.046], [x0, y, z0], petal, '#ffb333');
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
    geometry.computeVertexNormals();
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    swayPatch(material, 0, 0.14, swayTime);
    const group = points.filter((p, i) => i % colors.length === variety)
      .map(([x, z, a, b]) => [x, z, 0.63 + 0.76 * a, Math.PI * 2 * b]);
    repeat(world, geometry, ownSee(material), group, heightAt);
  });
}

// The gilded leaf on the title reappears in damask on the inner columns.
export function hangings({ world, columns, heightAt, cx, cz, theme, own, ownSee }) {
  const base = theme.base || theme.id;
  const cloth = { sanctum: '#432657', reliquary: '#68243a', forged_hall: '#28455a',
    crucible: '#77231a', catacombs: '#1e4d3e', ossuary: '#303744' }[base];
  if (!cloth) return;
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = cloth;
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = ctx.fillStyle = '#d7a353';
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, 236, 492);
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 19, 220, 474);
  ctx.translate(128, 214);
  ctx.beginPath();
  ctx.moveTo(0, -138); ctx.lineTo(86, 0); ctx.lineTo(0, 138); ctx.lineTo(-86, 0); ctx.closePath();
  ctx.stroke();
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 78);
    ctx.bezierCurveTo(40, 35, 54, -3, 0, -86);
    ctx.bezierCurveTo(12, -23, 4, 17, 0, 78);
    ctx.fill();
    ctx.scale(-1, 1);
  }
  for (const y of [-164, 164, 188, 212]) {
    ctx.beginPath(); ctx.arc(0, y, 6, 0, 2 * Math.PI); ctx.fill();
  }
  const map = own(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace;
  const fabric = new THREE.PlaneGeometry(1.47, 3.08, 24, 12);
  const p = fabric.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const wave = Math.sin(x * 13 + y * 0.3);
    p.setXYZ(i, x, 3.5 + y + (Math.abs(x) - 0.73) * Math.max(0, -y) * 0.74, 1.13 + wave * 0.047);
  }
  fabric.computeVertexNormals();
  const bar = new THREE.CylinderGeometry(0.048, 0.048, 1.83, 8).rotateZ(Math.PI / 2).translate(0, 5.04, 1.13);
  const spots = columns.filter((p, i) => i % 2 === 0)
    .map(([x, z]) => [x, z, 1, Math.atan2(cx - x, cz - z)]);
  repeat(world, fabric, ownSee(new THREE.MeshStandardMaterial({ map, roughness: 0.88, side: THREE.DoubleSide })), spots, heightAt);
  repeat(world, bar, ownSee(new THREE.MeshStandardMaterial({ color: '#b57c3b', metalness: 0.48, roughness: 0.46 })), spots, heightAt);
}

// Short fern fronds grow out of the cracks in the bank. The model stays
// below a miniature's knees, including on the near side of a low camera.
export function bracken({ world, points, ownSee, swayTime, snowy }) {
  if (!points.length) return;
  const rand = rng(8125);
  const pos = [], colors = [];
  const root = new THREE.Color(snowy ? '#51422b' : '#2c541c');
  const tip = new THREE.Color(snowy ? '#c1cddd' : '#a9c933');
  function leaf(a, b, c, t) {
    pos.push(...a, ...b, ...c);
    const mid = root.clone().lerp(tip, t);
    colors.push(...mid, ...mid, ...mid.lerp(tip, 0.48));
  }
  for (let i = 0; i < 9; i++) {
    const angle = 2.4 * i, sin = Math.sin(angle), cos = Math.cos(angle);
    const r = 0.14 + 0.25 * rand(), h = 0.16 + 0.19 * rand();
    function along(t, side = 0, drop = 0) {
      const bend = r * t * t;
      return [cos * bend - sin * side, h * (2 * t - 1.18 * t * t) - drop, sin * bend + cos * side];
    }
    for (let n = 0; n < 7; n++) {
      const t = n / 7, next = (n + 1) / 7;
      const a = along(t, -0.009), b = along(t, 0.009), c = along(next, -0.009), d = along(next, 0.009);
      leaf(a, b, c, t); leaf(b, d, c, t);
      if (n < 2) continue;
      const size = 0.088 * Math.sin(t * Math.PI);
      for (const sign of [-1, 1]) {
        const end = along(next + 0.07, sign * size, 0.022);
        leaf(along(t), along(next), end, t * 0.76);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  swayPatch(mat, 0.06, 0.12, swayTime);
  repeat(world, geo, ownSee(mat), points, () => 0.16);
}
