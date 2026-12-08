import * as THREE from 'three';

/**
 * 7 Distinct Dark-Fantasy PBR Architectural Themes for Ember Crucible.
 *
 * Each theme generates genuinely different 512x512 Floor & Wall textures
 * with Albedo (map), Height Relief (bumpMap), Specular Roughness (roughnessMap),
 * and optional Emissive cracks/runes (emissiveMap), departing from flat cartoon colors
 * into weathered, grounded dark-fantasy stone, moss, marble, frost-slate & basalt.
 */

export const THEME_CATALOG = Object.freeze([
  { id: 'ossuary',     label: 'Ancient Ossuary',      preset: 'bone_patrol',    moteColor: '#d9d2be' },
  { id: 'catacombs',   label: 'Mossy Ruin Court',     preset: 'ghoul_pack',     moteColor: '#a8d48a' },
  { id: 'caverns',     label: 'Frosted Soul Caverns', preset: 'haunting',       moteColor: '#7be8f2' },
  { id: 'reliquary',   label: 'Gothic Reliquary',     preset: 'wights_retinue', moteColor: '#d8c49e' },
  { id: 'sanctum',     label: 'Obsidian Sanctum',     preset: 'two_wights',     moteColor: '#b98cff' },
  { id: 'crucible',    label: 'Infernal Crucible',    preset: 'whole_crypt',    moteColor: '#ff8538' },
  { id: 'forged_hall', label: 'Dwarven Forged Hall',  preset: 'vault',          moteColor: '#f2be6b' },
  { id: 'woodland',    label: 'Whispering Woodland',  preset: null,             moteColor: '#e2f2a0' },
  { id: 'winter',      label: 'Winter Wood',          preset: null,             moteColor: '#eef6ff' },
  { id: 'frost',       label: 'Frozen Pass',          preset: null,             moteColor: '#e2f0ff' },
  { id: 'mausoleum',       label: 'Gothic Mausoleum',  preset: null, moteColor: '#c48fff' },
  { id: 'mausoleum_crypt', label: 'Violet Ossuary',    preset: null, moteColor: '#c9a6ff' },
  { id: 'mausoleum_caves', label: 'Violet Caverns',    preset: null, moteColor: '#b98cff' },
]);

export const PRESET_DEFAULT_THEME = Object.freeze({
  bone_patrol:    'ossuary',
  ghoul_pack:     'catacombs',
  haunting:       'caverns',
  wights_retinue: 'reliquary',
  two_wights:     'sanctum',
  whole_crypt:    'crucible',
  vault:          'forged_hall',
});

// Backwards-compatible aliases for trace map families ('vault', 'caves', 'pillars', 'rooms', 'open')
const LEGACY_MAP = {
  vault: 'forged_hall',
  caves: 'caverns',
  pillars: 'reliquary',
  rooms: 'ossuary',
  open: 'crucible',
};

export const THEMES = {
  ossuary: {
    id: 'ossuary',
    bg: '#090d10', fog: '#090d10',
    slab: '#14181b', rim: '#786240', frame: '#1e2428',
    wallCap: '#565852', wallJoint: '#202321', pillarBody: '#62645c', pillarTrim: '#42453f',
    hemiSky: '#b8c4cf', hemiGround: '#343638', keyColor: '#ffd9a0', fillColor: '#5c7c99',
    torchColor: '#ff9c42', crystalColor: null, moteColor: '#ded6c1',
    floorRoughness: 0.88, floorMetalness: 0.04, bumpScale: 0.045,
  },
  catacombs: {
    id: 'catacombs',
    bg: '#080e0c', fog: '#080e0c',
    slab: '#111916', rim: '#526348', frame: '#1a2621',
    wallCap: '#455046', wallJoint: '#19221b', pillarBody: '#4d584d', pillarTrim: '#333d34',
    hemiSky: '#a8ccb8', hemiGround: '#29332b', keyColor: '#ffd296', fillColor: '#4c8577',
    torchColor: '#ff9638', crystalColor: null, moteColor: '#a8d98c',
    floorRoughness: 0.72, floorMetalness: 0.06, bumpScale: 0.055,
  },
  caverns: {
    id: 'caverns',
    bg: '#070e14', fog: '#070e14',
    slab: '#0f1a22', rim: '#486e78', frame: '#172630',
    wallCap: '#445863', wallJoint: '#18252e', pillarBody: '#495d69', pillarTrim: '#2f404a',
    hemiSky: '#a6dce8', hemiGround: '#273842', keyColor: '#cbe6ff', fillColor: '#3ec8d8',
    torchColor: '#6be4ff', crystalColor: '#56f0ff', moteColor: '#82f0ff',
    floorRoughness: 0.64, floorMetalness: 0.10, bumpScale: 0.052,
  },
  reliquary: {
    id: 'reliquary',
    bg: '#090b11', fog: '#090b11',
    slab: '#131620', rim: '#8f7244', frame: '#1d212e',
    wallCap: '#4d5261', wallJoint: '#1b1e29', pillarBody: '#555a6b', pillarTrim: '#7d653e',
    hemiSky: '#c6cee6', hemiGround: '#2f3240', keyColor: '#ffddab', fillColor: '#6682b8',
    torchColor: '#ffa247', crystalColor: null, moteColor: '#e6d2ab',
    floorRoughness: 0.44, floorMetalness: 0.16, bumpScale: 0.032,
  },
  sanctum: {
    id: 'sanctum',
    bg: '#090710', fog: '#090710',
    slab: '#13101d', rim: '#6f528f', frame: '#1d182b',
    wallCap: '#3e384f', wallJoint: '#161221', pillarBody: '#383347', pillarTrim: '#6c4f8c',
    hemiSky: '#cbb8eb', hemiGround: '#282136', keyColor: '#f5d0ff', fillColor: '#7e5ce0',
    torchColor: '#bf75ff', crystalColor: '#b366ff', moteColor: '#c48fff',
    floorRoughness: 0.48, floorMetalness: 0.20, bumpScale: 0.042,
    emissive: '#8f4dff', emissiveIntensity: 0.55,
  },
  crucible: {
    id: 'crucible',
    bg: '#0f0807', fog: '#0f0807',
    slab: '#1a1110', rim: '#99522c', frame: '#261816',
    wallCap: '#473936', wallJoint: '#1c1210', pillarBody: '#423533', pillarTrim: '#7d4427',
    hemiSky: '#e8c2ad', hemiGround: '#38231e', keyColor: '#ffbe7d', fillColor: '#bd4e2b',
    torchColor: '#ff6e24', crystalColor: '#ff5e1f', moteColor: '#ff8a3d',
    floorRoughness: 0.78, floorMetalness: 0.12, bumpScale: 0.055,
    emissive: '#ff5917', emissiveIntensity: 0.85,
  },
  forged_hall: {
    id: 'forged_hall',
    bg: '#0b0e10', fog: '#0b0e10',
    slab: '#161b1e', rim: '#8a693d', frame: '#22292d',
    wallCap: '#5c615d', wallJoint: '#222726', pillarBody: '#636964', pillarTrim: '#7d623b',
    hemiSky: '#d4cfc2', hemiGround: '#383834', keyColor: '#ffd89e', fillColor: '#5b8a96',
    torchColor: '#ff963b', crystalColor: null, moteColor: '#f0c475',
    floorRoughness: 0.80, floorMetalness: 0.08, bumpScale: 0.046,
  },
  woodland: {
    id: 'woodland',
    bg: '#08100c', fog: '#0a130e',
    slab: '#151b14', rim: '#6b573b', frame: '#232a1e',
    wallCap: '#4c5e3c', wallJoint: '#21281d', pillarBody: '#555b52', pillarTrim: '#6b5539',
    hemiSky: '#d4e6d6', hemiGround: '#343c2b', keyColor: '#ffe7ba', fillColor: '#66a89c',
    torchColor: '#ffd478', crystalColor: null, moteColor: '#e2f2a0',
    flame: Object.freeze({ ember: '#f5a638', outer: '#ffd875', core: '#fff7d1' }),
    floorRoughness: 0.90, floorMetalness: 0.02, bumpScale: 0.046,
  },
  winter: {
    id: 'winter',
    bg: '#09111d', fog: '#0d1726',
    slab: '#121b27', rim: '#6b8098', frame: '#1c2838',
    wallCap: '#c2d3e6', wallJoint: '#233042', pillarBody: '#596778', pillarTrim: '#8ea4bc',
    hemiSky: '#b4cbe4', hemiGround: '#324a68', keyColor: '#c4daf2', fillColor: '#4c729e',
    torchColor: '#ffa236', crystalColor: null, moteColor: '#eef6ff',
    snowfall: true,
    flame: Object.freeze({ ember: '#f59424', outer: '#ffcf64', core: '#fff7d6' }),
    floorRoughness: 0.90, floorMetalness: 0.01, bumpScale: 0.044,
  },
  frost: {
    id: 'frost',
    bg: '#080e18', fog: '#0c1524',
    slab: '#121922', rim: '#6d8299', frame: '#1c2633',
    wallCap: '#b8cbe0', wallJoint: '#1f2936', pillarBody: '#5b6878', pillarTrim: '#8aa0b8',
    hemiSky: '#bad2ec', hemiGround: '#293d58', keyColor: '#c8dcf2', fillColor: '#4a7ba8',
    torchColor: '#ffa236', crystalColor: null, moteColor: '#e4f1ff',
    snowfall: true,
    flame: Object.freeze({ ember: '#f28c22', outer: '#ffcc5c', core: '#fff5d1' }),
    floorRoughness: 0.68, floorMetalness: 0.08, bumpScale: 0.048,
  },
};

// The mausoleum themes: Gothic Reliquary architecture (ossuary and cavern
// variants for the crypts and catacombs) under Obsidian Sanctum's violet light.
const VIOLET_FLAME = Object.freeze({ ember: '#8c3dff', outer: '#c782ff', core: '#f6e6ff' });
THEMES.mausoleum = {
  ...THEMES.reliquary, id: 'mausoleum', base: 'reliquary',
  bg: '#0a0710', fog: '#0a0710', slab: '#14101c', rim: '#6f528f', frame: '#1d182b',
  hemiSky: '#cbb8eb', hemiGround: '#282136', keyColor: '#f0dcff', fillColor: '#7e5ce0',
  torchColor: '#bf75ff', moteColor: '#c48fff', flame: VIOLET_FLAME,
  veinColor: 'rgba(196, 150, 255, 0.22)', inlay: '#6c5a8c',
  textures: {
    floor: { albedo: 'textures/mausoleum/floor_albedo.webp', normal: 'textures/mausoleum/floor_normal.webp', orm: 'textures/mausoleum/floor_orm.webp' },
    floorAlt: { albedo: 'textures/mausoleum/floor_slab_albedo.webp', normal: 'textures/mausoleum/floor_slab_normal.webp', orm: 'textures/mausoleum/floor_slab_orm.webp' },
    wall: { albedo: 'textures/mausoleum/wall_albedo.webp', normal: 'textures/mausoleum/wall_normal.webp', orm: 'textures/mausoleum/wall_orm.webp' },
    window: 'textures/mausoleum/window_albedo.webp',
  },
};
THEMES.mausoleum_crypt = {
  ...THEMES.ossuary, id: 'mausoleum_crypt', base: 'ossuary',
  bg: '#0a080e', fog: '#0a080e', rim: '#6a5a7e',
  hemiSky: '#c4b8dc', hemiGround: '#2c2834', fillColor: '#6e58b8',
  torchColor: '#b56dff', moteColor: '#c9a6ff', flame: VIOLET_FLAME,
};
THEMES.mausoleum_caves = {
  ...THEMES.caverns, id: 'mausoleum_caves', base: 'caverns',
  bg: '#0a0712', fog: '#0a0712', slab: '#140f1e', rim: '#5e4a7a', frame: '#1b1528',
  wallCap: '#4a4258', wallJoint: '#1a1524', pillarBody: '#4d4560', pillarTrim: '#342c44',
  hemiSky: '#c7b6e8', hemiGround: '#2a2238', keyColor: '#e4d2ff', fillColor: '#8a5ee0',
  torchColor: '#b870ff', crystalColor: '#b366ff', moteColor: '#b98cff', flame: VIOLET_FLAME,
  veinColor: 'rgba(196, 150, 255, 0.45)',
};

export function resolveTheme(map, explicitKey) {
  if (explicitKey && explicitKey !== 'auto') {
    const mapped = LEGACY_MAP[explicitKey] || explicitKey;
    if (THEMES[mapped]) return THEMES[mapped];
  }
  if (map?.theme && THEMES[map.theme]) return THEMES[map.theme];  // the encounter's own theme
  if (map?.scene?.theme && THEMES[map.scene.theme]) return THEMES[map.scene.theme];
  if (Array.isArray(map?.tiles) && map.tiles.some(r => typeof r === 'string' && r.includes('T'))) {
    return THEMES.woodland;
  }
  const hint = String(map?.family || map?.name || '').toLowerCase();
  if (hint.includes('glade') || hint.includes('hollow') || hint.includes('mire') || hint.includes('forest') || hint.includes('wood')) {
    return THEMES.woodland;
  }
  if (hint.includes('cave')) return THEMES.caverns;
  if (hint.includes('pillar') || hint.includes('hall')) return THEMES.reliquary;
  if (hint.includes('room')) return THEMES.ossuary;
  if (hint.includes('open')) return THEMES.crucible;
  return THEMES.forged_hall;
}

// Deterministic pseudo-random hash in [0, 1)
function h2(x, y, seed = 1) {
  let n = Math.imul(x * 374761393 + y * 668265263 + seed * 1442695041, 1274126177);
  n = (n ^ (n >>> 13)) >>> 0;
  return (n % 10000) / 10000;
}

function makeTex(renderer, textures, size, isSRGB, drawFn) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  drawFn(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  if (isSRGB) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  textures.add(t);
  return t;
}

function addFineStoneGrain(ctx, s, darkAlpha = 0.14, lightAlpha = 0.08, count = 1800) {
  for (let i = 0; i < count; i++) {
    const x = Math.floor(h2(i, 1, 7) * s);
    const y = Math.floor(h2(i, 2, 13) * s);
    const w = 1 + (i % 3), h = 1 + ((i >> 1) % 3);
    ctx.fillStyle = i % 2 === 0 ? `rgba(0,0,0,${darkAlpha})` : `rgba(255,255,255,${lightAlpha})`;
    ctx.fillRect(x, y, w, h);
  }
}

function drawCracks(ctx, s, count, strokeStyle, width = 1.6) {
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  for (let c = 0; c < count; c++) {
    let x = h2(c, 10, 31) * s * 0.8 + s * 0.1;
    let y = h2(c, 20, 37) * s * 0.8 + s * 0.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let seg = 0; seg < 5; seg++) {
      x += (h2(c * 7 + seg, 3, 41) - 0.5) * (s * 0.18);
      y += (h2(c * 7 + seg, 9, 43) - 0.5) * (s * 0.18);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

export function buildThemeFloorMaterial(theme, renderer, textures, cache) {
  const key = `pbr-floor:${theme.id}`;
  const look = theme.base || theme.id;
  if (cache.has(key)) return cache.get(key);
  const S = 512;
  let emissiveMap = null;

  const map = makeTex(renderer, textures, S, true, ctx => {
    // Deep recessed mortar base
    ctx.fillStyle = '#1b1e20';
    ctx.fillRect(0, 0, S, S);

    if (look === 'ossuary') {
      // Octagonal weathered travertine flagstones + dark slate diamond insets
      ctx.fillStyle = '#5c5a52';
      ctx.fillRect(8, 8, S - 16, S - 16);
      // Chamfered corner diamonds
      const cut = 88;
      ctx.fillStyle = '#252624';
      for (const [cx, cy] of [[0, 0], [S, 0], [0, S], [S, S], [S / 2, S / 2]]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - cut); ctx.lineTo(cx + cut, cy);
        ctx.lineTo(cx, cy + cut); ctx.lineTo(cx - cut, cy);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#191a18'; ctx.lineWidth = 6; ctx.stroke();
      }
      // Subtle warm-grey stone mottling + AO vignette
      const grad = ctx.createRadialGradient(S / 2, S / 2, 40, S / 2, S / 2, S * 0.68);
      grad.addColorStop(0, 'rgba(138,132,118,0.22)');
      grad.addColorStop(1, 'rgba(20,22,20,0.42)');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, S, S);
      addFineStoneGrain(ctx, S, 0.16, 0.09, 2400);
      drawCracks(ctx, S, 5, 'rgba(22,22,20,0.65)', 2.2);
      ctx.strokeStyle = '#1c1d1b'; ctx.lineWidth = 10; ctx.strokeRect(4, 4, S - 8, S - 8);
    } else if (look === 'catacombs') {
      // Irregular ruin cobblestones + mossy seams
      ctx.fillStyle = '#263324'; // Deep moss bed in joints!
      ctx.fillRect(0, 0, S, S);
      const grid = 3;
      const cell = S / grid;
      for (let gy = 0; gy < grid; gy++) {
        for (let gx = 0; gx < grid; gx++) {
          const cx = (gx + 0.5) * cell + (h2(gx, gy, 3) - 0.5) * 22;
          const cy = (gy + 0.5) * cell + (h2(gx, gy, 5) - 0.5) * 22;
          const rx = cell * (0.39 + h2(gx, gy, 7) * 0.08);
          const ry = cell * (0.38 + h2(gx, gy, 11) * 0.08);
          const shade = 62 + Math.floor(h2(gx, gy, 17) * 24);
          ctx.fillStyle = `rgb(${shade},${shade + 5},${shade - 2})`;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2;
            const rad = 0.88 + h2(gx * 8 + k, gy, 19) * 0.2;
            const px = cx + Math.cos(a) * rx * rad;
            const py = cy + Math.sin(a) * ry * rad;
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(20,28,18,0.85)';
          ctx.lineWidth = 5;
          ctx.stroke();
        }
      }
      // Creeping olive moss blotches along edges
      for (let m = 0; m < 48; m++) {
        const mx = h2(m, 4, 29) * S, my = h2(m, 8, 31) * S, mr = 8 + h2(m, 2, 37) * 24;
        const mg = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
        mg.addColorStop(0, 'rgba(62, 92, 46, 0.55)');
        mg.addColorStop(1, 'rgba(42, 66, 34, 0)');
        ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      }
      addFineStoneGrain(ctx, S, 0.18, 0.07, 2200);
    } else if (look === 'caverns') {
      // Cleaved dark slate bedrock + diagonal geological strata & silver-cyan frost veins
      ctx.fillStyle = '#33434d';
      ctx.fillRect(0, 0, S, S);
      for (let b = -S; b < S * 2; b += 28) {
        ctx.fillStyle = b % 56 === 0 ? 'rgba(20,30,38,0.36)' : 'rgba(130,175,196,0.10)';
        ctx.beginPath();
        ctx.moveTo(b, 0); ctx.lineTo(b + 18, 0); ctx.lineTo(b - S * 0.55 + 18, S); ctx.lineTo(b - S * 0.55, S);
        ctx.closePath(); ctx.fill();
      }
      addFineStoneGrain(ctx, S, 0.16, 0.08, 2000);
      drawCracks(ctx, S, 7, theme.veinColor || 'rgba(165, 232, 248, 0.48)', 2.0);
      drawCracks(ctx, S, 5, 'rgba(12, 20, 26, 0.72)', 3.0);
      ctx.strokeStyle = 'rgba(18, 28, 36, 0.85)'; ctx.lineWidth = 8; ctx.strokeRect(3, 3, S - 6, S - 6);
    } else if (look === 'reliquary') {
      // Polished dark veined Nero-Marquina marble + inlaid antique-bronze border!
      ctx.fillStyle = '#252833';
      ctx.fillRect(0, 0, S, S);
      //Subtle diagonal white/gold calcite marble veins
      drawCracks(ctx, S, 9, 'rgba(195, 202, 222, 0.22)', 2.4);
      drawCracks(ctx, S, 6, theme.veinColor || 'rgba(214, 174, 108, 0.20)', 1.5);
      // Tarnished bronze double inlay border
      ctx.strokeStyle = theme.inlay || '#8c6e42';
      ctx.lineWidth = 5;
      ctx.strokeRect(18, 18, S - 36, S - 36);
      ctx.strokeStyle = '#59462b';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, S - 56, S - 56);
      addFineStoneGrain(ctx, S, 0.10, 0.05, 1200);
      ctx.strokeStyle = '#12141c'; ctx.lineWidth = 9; ctx.strokeRect(4, 4, S - 8, S - 8);
    } else if (look === 'sanctum') {
      // Interlocking hexagonal black-basalt columns + carved violet rune seams
      ctx.fillStyle = '#1e1929';
      ctx.fillRect(0, 0, S, S);
      const R = 96;
      const centers = [
        [S * 0.25, S * 0.25], [S * 0.75, S * 0.25],
        [S * 0.50, S * 0.50],
        [S * 0.25, S * 0.75], [S * 0.75, S * 0.75],
      ];
      for (const [cx, cy] of centers) {
        ctx.fillStyle = '#2a2438';
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
          const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#6f4ca8'; ctx.lineWidth = 3.5; ctx.stroke();
      }
      addFineStoneGrain(ctx, S, 0.15, 0.06, 1600);
      ctx.strokeStyle = '#120e1a'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, S - 8, S - 8);
    } else if (look === 'crucible') {
      // Scorched volcanic basalt slabs + glowing molten fissures
      ctx.fillStyle = '#2b2220';
      ctx.fillRect(0, 0, S, S);
      const g = ctx.createRadialGradient(S / 2, S / 2, 30, S / 2, S / 2, S * 0.65);
      g.addColorStop(0, 'rgba(68,52,48,0.35)');
      g.addColorStop(1, 'rgba(18,12,10,0.65)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
      addFineStoneGrain(ctx, S, 0.22, 0.06, 2600);
      drawCracks(ctx, S, 6, 'rgba(255, 102, 28, 0.78)', 3.2);
      drawCracks(ctx, S, 6, 'rgba(255, 206, 112, 0.55)', 1.3);
      ctx.strokeStyle = '#170f0d'; ctx.lineWidth = 10; ctx.strokeRect(4, 4, S - 8, S - 8);
    } else if (look === 'woodland') {
      // Rich dark-fantasy forest floor: warm packed loam, layered woodland moss & grass turf,
      // fine gnarled roots, scattered dry leaves & subtle recessed tactical square edge.
      ctx.fillStyle = '#483d2e';
      ctx.fillRect(0, 0, S, S);
      // Warm mottled earth variation
      for (let e = 0; e < 26; e++) {
        const ex = h2(e, 3, 101) * S, ey = h2(e, 7, 103) * S, er = 38 + h2(e, 11, 107) * 86;
        const eg = ctx.createRadialGradient(ex, ey, 4, ex, ey, er);
        eg.addColorStop(0, e % 2 === 0 ? 'rgba(92, 76, 52, 0.34)' : 'rgba(38, 31, 22, 0.36)');
        eg.addColorStop(1, 'rgba(60, 50, 36, 0)');
        ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
      }
      // Layered velvety moss & grass turf pads (kept earthy/muted so green fey & teal highlights pop!)
      for (let m = 0; m < 44; m++) {
        const mx = h2(m, 4, 109) * S, my = h2(m, 9, 113) * S, mr = 26 + h2(m, 2, 127) * 68;
        const mg = ctx.createRadialGradient(mx, my, 4, mx, my, mr);
        const mossPalette = m % 3 === 0
          ? ['rgba(62, 88, 44, 0.62)', 'rgba(50, 74, 36, 0)']
          : m % 3 === 1
            ? ['rgba(78, 98, 50, 0.50)', 'rgba(62, 82, 42, 0)']
            : ['rgba(46, 68, 38, 0.56)', 'rgba(38, 58, 32, 0)'];
        mg.addColorStop(0, mossPalette[0]);
        mg.addColorStop(1, mossPalette[1]);
        ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      }
      // Fine winding woodland surface roots
      ctx.lineCap = 'round';
      for (let r = 0; r < 9; r++) {
        let rx = h2(r, 1, 131) * S, ry = h2(r, 2, 137) * S;
        const thick = 2.0 + h2(r, 5, 139) * 3.0;
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(38, 28, 19, 0.72)' : 'rgba(66, 50, 34, 0.55)';
        ctx.lineWidth = thick;
        ctx.beginPath(); ctx.moveTo(rx, ry);
        for (let seg = 0; seg < 4; seg++) {
          rx += (h2(r * 5 + seg, 6, 149) - 0.5) * 110;
          ry += (h2(r * 5 + seg, 8, 151) - 0.5) * 110;
          ctx.lineTo(rx, ry);
        }
        ctx.stroke();
      }
      // Tiny hand-painted grass tufts & scattered autumn/russet leaves + pebbles
      for (let g = 0; g < 180; g++) {
        const gx = h2(g, 3, 157) * S, gy = h2(g, 7, 163) * S;
        const len = 5 + h2(g, 11, 167) * 9;
        const ang = (h2(g, 13, 173) - 0.5) * 1.4 - Math.PI / 2;
        ctx.strokeStyle = g % 3 === 0 ? 'rgba(104, 128, 66, 0.45)' : 'rgba(54, 78, 40, 0.50)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(ang) * len, gy + Math.sin(ang) * len); ctx.stroke();
      }
      for (let lf = 0; lf < 42; lf++) {
        const lx = h2(lf, 2, 179) * S, ly = h2(lf, 5, 181) * S;
        const lr = 2.5 + h2(lf, 9, 191) * 3.5;
        ctx.fillStyle = lf % 3 === 0 ? 'rgba(130, 96, 54, 0.55)' : lf % 3 === 1 ? 'rgba(106, 84, 48, 0.52)' : 'rgba(110, 108, 96, 0.42)';
        ctx.beginPath(); ctx.ellipse(lx, ly, lr * 1.35, lr * 0.72, h2(lf, 12, 193) * Math.PI, 0, Math.PI * 2); ctx.fill();
      }
      addFineStoneGrain(ctx, S, 0.14, 0.06, 2000);
      // Soft organic tactical grid border so square boundaries stay legible without dungeon masonry
      ctx.strokeStyle = 'rgba(20, 25, 17, 0.56)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, S - 6, S - 6);
    } else if (look === 'winter') {
      // Deep soft winter snow with cool blue shadows and wind-sculpted snow pillows
      // Value kept around mid-high (#9cb2c8..#d2e0ee) so moonlight, warm lanterns, grid & labels stay crisp.
      ctx.fillStyle = '#aebfd2';
      ctx.fillRect(0, 0, S, S);
      // Soft blue shadow hollows across snowdrifts
      for (let d = 0; d < 26; d++) {
        const dx = h2(d, 3, 307) * S, dy = h2(d, 7, 311) * S, dr = 44 + h2(d, 11, 313) * 96;
        const dg = ctx.createRadialGradient(dx, dy, 6, dx, dy, dr);
        if (d % 2 === 0) {
          dg.addColorStop(0, 'rgba(104, 132, 166, 0.44)');
          dg.addColorStop(1, 'rgba(104, 132, 166, 0)');
        } else {
          dg.addColorStop(0, 'rgba(222, 236, 248, 0.52)');
          dg.addColorStop(1, 'rgba(222, 236, 248, 0)');
        }
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
      }
      // Curved wind-swept snow ripples
      ctx.lineCap = 'round';
      for (let w = 0; w < 14; w++) {
        const wy = h2(w, 2, 317) * S;
        const wx0 = h2(w, 5, 331) * S * 0.4;
        const wlen = 90 + h2(w, 8, 337) * 180;
        ctx.strokeStyle = w % 2 === 0 ? 'rgba(232, 242, 252, 0.34)' : 'rgba(92, 118, 152, 0.28)';
        ctx.lineWidth = 6 + (w % 4) * 3;
        ctx.beginPath();
        ctx.moveTo(wx0, wy);
        ctx.quadraticCurveTo(wx0 + wlen * 0.5, wy + (h2(w, 9, 347) - 0.5) * 34, wx0 + wlen, wy + (h2(w, 11, 349) - 0.5) * 20);
        ctx.stroke();
      }
      // Subtle frosted twigs / wind-blown pine needles peeking out
      for (let tw = 0; tw < 26; tw++) {
        const tx = h2(tw, 3, 353) * S, ty = h2(tw, 7, 359) * S;
        const len = 6 + h2(tw, 9, 367) * 10, ang = h2(tw, 13, 373) * Math.PI;
        ctx.strokeStyle = 'rgba(66, 76, 92, 0.36)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + Math.cos(ang) * len, ty + Math.sin(ang) * len); ctx.stroke();
      }
      addFineStoneGrain(ctx, S, 0.06, 0.12, 2000);
      // Soft cool-blue tactical square edge so deep snow flows naturally while staying easy to count
      ctx.strokeStyle = 'rgba(72, 100, 134, 0.28)';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(2, 2, S - 4, S - 4);
    } else if (look === 'frost') {
      // Cold weathered mountain flagstones drifted with snow and glazed frost
      ctx.fillStyle = '#25303d';
      ctx.fillRect(0, 0, S, S);
      const slabs = [
        [8, 8, 242, 242], [262, 8, 242, 152], [262, 172, 242, 166],
        [8, 262, 164, 242], [184, 262, 164, 242], [360, 350, 144, 154], [262, 350, 86, 154],
      ];
      slabs.forEach(([sx, sy, sw, sh], idx) => {
        const shade = 86 + Math.floor(h2(idx, 3, 401) * 24);
        ctx.fillStyle = `rgb(${shade - 4},${shade + 4},${shade + 16})`;
        ctx.fillRect(sx, sy, sw, sh);
        // Subtle bevel highlight & frost rime along flagstone edge
        ctx.strokeStyle = 'rgba(196, 220, 242, 0.24)';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx + 2, sy + 2, sw - 4, sh - 4);
      });
      // Soft snow drifts gathered into stone corners and seams
      for (let d = 0; d < 24; d++) {
        const dx = h2(d, 5, 409) * S, dy = h2(d, 9, 419) * S, dr = 28 + h2(d, 13, 421) * 68;
        const dg = ctx.createRadialGradient(dx, dy, 3, dx, dy, dr);
        dg.addColorStop(0, 'rgba(206, 222, 238, 0.62)');
        dg.addColorStop(0.55, 'rgba(176, 200, 224, 0.28)');
        dg.addColorStop(1, 'rgba(176, 200, 224, 0)');
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
      }
      addFineStoneGrain(ctx, S, 0.14, 0.10, 2200);
      drawCracks(ctx, S, 6, 'rgba(186, 222, 246, 0.42)', 1.8);
      drawCracks(ctx, S, 4, 'rgba(18, 26, 36, 0.68)', 2.4);
      ctx.strokeStyle = 'rgba(24, 34, 48, 0.82)';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, S - 8, S - 8);
    } else {
      // forged_hall: Dressed granite herringbone / coursed blocks + iron corner bosses
      ctx.fillStyle = '#4e5452';
      ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = '#232726';
      ctx.lineWidth = 7;
      ctx.strokeRect(5, 5, S - 10, S - 10);
      ctx.beginPath();
      ctx.moveTo(0, S / 2); ctx.lineTo(S, S / 2);
      ctx.moveTo(S / 2, 0); ctx.lineTo(S / 2, S / 2);
      ctx.moveTo(S * 0.25, S / 2); ctx.lineTo(S * 0.25, S);
      ctx.moveTo(S * 0.75, S / 2); ctx.lineTo(S * 0.75, S);
      ctx.stroke();
      // Iron/brass corner rivets
      ctx.fillStyle = '#7c633e';
      for (const [rx, ry] of [[24, 24], [S - 24, 24], [24, S - 24], [S - 24, S - 24]]) {
        ctx.beginPath(); ctx.arc(rx, ry, 7, 0, Math.PI * 2); ctx.fill();
      }
      addFineStoneGrain(ctx, S, 0.16, 0.08, 2200);
      drawCracks(ctx, S, 3, 'rgba(24,28,27,0.55)', 1.8);
    }
  });

  // Height/Bump map (white = raised stone face, black = recessed mortar/cracks)
  const bumpMap = makeTex(renderer, textures, S, false, ctx => {
    ctx.fillStyle = '#d8d8d8';
    ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 14;
    ctx.strokeRect(5, 5, S - 10, S - 10);
    if (look === 'catacombs') {
      const cell = S / 3;
      ctx.lineWidth = 10;
      for (let i = 1; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, S); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(S, i * cell); ctx.stroke();
      }
    } else if (look === 'forged_hall') {
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(0, S / 2); ctx.lineTo(S, S / 2);
      ctx.moveTo(S / 2, 0); ctx.lineTo(S / 2, S / 2);
      ctx.stroke();
    } else if (look === 'woodland') {
      ctx.fillStyle = '#a8a8a8';
      ctx.fillRect(0, 0, S, S);
      // Soft turf & soil height undulations
      for (let m = 0; m < 36; m++) {
        const mx = h2(m, 4, 109) * S, my = h2(m, 9, 113) * S, mr = 24 + h2(m, 2, 127) * 58;
        const mg = ctx.createRadialGradient(mx, my, 4, mx, my, mr);
        mg.addColorStop(0, m % 2 === 0 ? 'rgba(235,235,235,0.42)' : 'rgba(65,65,65,0.34)');
        mg.addColorStop(1, 'rgba(168,168,168,0)');
        ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#383838';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, S - 8, S - 8);
    } else if (look === 'winter') {
      ctx.fillStyle = '#b4b4b4';
      ctx.fillRect(0, 0, S, S);
      // Gentle snowdrift pillows (soft height relief)
      for (let d = 0; d < 24; d++) {
        const dx = h2(d, 3, 307) * S, dy = h2(d, 7, 311) * S, dr = 38 + h2(d, 11, 313) * 84;
        const dg = ctx.createRadialGradient(dx, dy, 4, dx, dy, dr);
        dg.addColorStop(0, d % 2 === 0 ? 'rgba(85,85,85,0.34)' : 'rgba(242,242,242,0.44)');
        dg.addColorStop(1, 'rgba(180,180,180,0)');
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#585858';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, S - 6, S - 6);
    } else if (look === 'frost') {
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(0, 256); ctx.lineTo(S, 256);
      ctx.moveTo(256, 0); ctx.lineTo(256, S);
      ctx.stroke();
    }
    addFineStoneGrain(ctx, S, look === 'winter' ? 0.10 : 0.22, 0.18, 2200);
    if (look !== 'woodland' && look !== 'winter') drawCracks(ctx, S, 6, '#141414', 3.0);
  });

  // Roughness map (dark = wet/polished specular glint, bright = matte rough dust/moss)
  const roughnessMap = makeTex(renderer, textures, S, false, ctx => {
    const baseGray = Math.round(theme.floorRoughness * 255);
    ctx.fillStyle = `rgb(${baseGray},${baseGray},${baseGray})`;
    ctx.fillRect(0, 0, S, S);
    for (let p = 0; p < 24; p++) {
      const px = h2(p, 5, 61) * S, py = h2(p, 9, 67) * S, pr = 24 + h2(p, 3, 71) * 56;
      const g = ctx.createRadialGradient(px, py, 4, px, py, pr);
      const shiny = look === 'catacombs' || look === 'caverns' || look === 'reliquary' || look === 'frost';
      g.addColorStop(0, shiny ? 'rgba(55,55,55,0.62)' : 'rgba(240,240,240,0.35)');
      g.addColorStop(1, 'rgba(128,128,128,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }
  });

  if (theme.emissive) {
    emissiveMap = makeTex(renderer, textures, S, true, ctx => {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, S, S);
      if (look === 'crucible') {
        drawCracks(ctx, S, 6, '#ff6a1a', 3.4);
        drawCracks(ctx, S, 6, '#ffd27d', 1.2);
      } else if (look === 'sanctum') {
        ctx.strokeStyle = '#9d5cff';
        ctx.lineWidth = 2.6;
        ctx.strokeRect(22, 22, S - 44, S - 44);
        drawCracks(ctx, S, 4, '#8b47ff', 2.0);
      }
    });
  }

  const mat = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: theme.bumpScale,
    roughnessMap,
    roughness: 1.0,
    metalness: theme.floorMetalness,
    ...(emissiveMap ? { emissive: new THREE.Color('#ffffff'), emissiveMap, emissiveIntensity: theme.emissiveIntensity } : {}),
  });
  cache.set(key, mat);
  return mat;
}

export function buildThemeWallMaterial(theme, renderer, textures, cache) {
  const key = `pbr-wall:${theme.id}`;
  const look = theme.base || theme.id;
  if (cache.has(key)) return cache.get(key);
  const S = 512;

  const drawWallPattern = (ctx, isBump) => {
    if (look === 'woodland') {
      // Natural weathered dark-granite woodland boulder rock (no brick courses)
      ctx.fillStyle = isBump ? '#a0a0a0' : '#40453e';
      ctx.fillRect(0, 0, S, S);
      // Irregular chiseled granite mineral facets & dark fractures
      for (let f = 0; f < 26; f++) {
        const fx = h2(f, 3, 211) * S, fy = h2(f, 7, 223) * S, fr = 28 + h2(f, 11, 227) * 68;
        const fg = ctx.createRadialGradient(fx, fy, 4, fx, fy, fr);
        const hi = f % 2 === 0;
        fg.addColorStop(0, isBump
          ? (hi ? 'rgba(235,235,235,0.40)' : 'rgba(42,42,42,0.42)')
          : (hi ? 'rgba(104,108,98,0.28)' : 'rgba(24,28,24,0.46)'));
        fg.addColorStop(1, 'rgba(64,68,62,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
      }
      drawCracks(ctx, S, 10, isBump ? '#1a1a1a' : 'rgba(18, 22, 18, 0.78)', isBump ? 5 : 3.4);
      if (!isBump) {
        // Deep velvety woodland moss along top & base crevices (rich dark moss, never pale mint)
        const topMoss = ctx.createLinearGradient(0, 0, 0, S * 0.36);
        topMoss.addColorStop(0, 'rgba(42, 68, 30, 0.72)');
        topMoss.addColorStop(1, 'rgba(42, 68, 30, 0)');
        ctx.fillStyle = topMoss; ctx.fillRect(0, 0, S, S * 0.36);
        const baseMoss = ctx.createLinearGradient(0, S, 0, S * 0.62);
        baseMoss.addColorStop(0, 'rgba(30, 50, 22, 0.82)');
        baseMoss.addColorStop(1, 'rgba(30, 50, 22, 0)');
        ctx.fillStyle = baseMoss; ctx.fillRect(0, S * 0.62, S, S * 0.38);
      }
    } else if (look === 'winter') {
      // Cold weathered dark-slate winter crag rock with snow-packed top ledges & frost crevices
      ctx.fillStyle = isBump ? '#a2a2a2' : '#3d4958';
      ctx.fillRect(0, 0, S, S);
      for (let f = 0; f < 26; f++) {
        const fx = h2(f, 3, 211) * S, fy = h2(f, 7, 223) * S, fr = 28 + h2(f, 11, 227) * 68;
        const fg = ctx.createRadialGradient(fx, fy, 4, fx, fy, fr);
        const hi = f % 2 === 0;
        fg.addColorStop(0, isBump
          ? (hi ? 'rgba(235,235,235,0.40)' : 'rgba(42,42,42,0.42)')
          : (hi ? 'rgba(116,134,156,0.34)' : 'rgba(22,30,42,0.50)'));
        fg.addColorStop(1, 'rgba(60,72,88,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
      }
      drawCracks(ctx, S, 10, isBump ? '#1a1a1a' : 'rgba(18, 26, 38, 0.78)', isBump ? 5 : 3.2);
      if (!isBump) {
        const topSnow = ctx.createLinearGradient(0, 0, 0, S * 0.42);
        topSnow.addColorStop(0, 'rgba(216, 232, 246, 0.88)');
        topSnow.addColorStop(0.55, 'rgba(184, 206, 228, 0.44)');
        topSnow.addColorStop(1, 'rgba(184, 206, 228, 0)');
        ctx.fillStyle = topSnow; ctx.fillRect(0, 0, S, S * 0.42);
        const baseDrift = ctx.createLinearGradient(0, S, 0, S * 0.68);
        baseDrift.addColorStop(0, 'rgba(188, 208, 228, 0.64)');
        baseDrift.addColorStop(1, 'rgba(188, 208, 228, 0)');
        ctx.fillStyle = baseDrift; ctx.fillRect(0, S * 0.68, S, S * 0.32);
      }
    } else if (look === 'caverns') {
      // Jagged stratified cavern rock wall (no brick courses!)
      ctx.fillStyle = isBump ? '#9e9e9e' : '#32414a';
      ctx.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 34) {
        ctx.strokeStyle = isBump ? '#202020' : '#18232b';
        ctx.lineWidth = isBump ? 7 : 5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= S; x += 48) {
          ctx.lineTo(x, y + (h2(x, y, 83) - 0.5) * 20);
        }
        ctx.stroke();
      }
    } else if (look === 'reliquary') {
      // Fluted Gothic vertical pilaster stone panels + tarnished bronze band
      ctx.fillStyle = isBump ? '#c8c8c8' : '#3a3f4d';
      ctx.fillRect(0, 0, S, S);
      for (let x = 32; x < S; x += 64) {
        ctx.fillStyle = isBump ? '#505050' : '#282c38';
        ctx.fillRect(x - 10, 36, 20, S - 72);
      }
      if (!isBump) {
        ctx.fillStyle = '#755c38';
        ctx.fillRect(0, 24, S, 10);
        ctx.fillRect(0, S - 34, S, 10);
      }
    } else {
      // Weathered stone masonry courses tailored to theme
      const bodyMap = {
        ossuary: '#4d4c45', catacombs: '#3b453b', sanctum: '#282336',
        crucible: '#332624', forged_hall: '#454a48', frost: '#4d5866',
      };
      ctx.fillStyle = isBump ? '#cccccc' : (bodyMap[look] || '#454a48');
      ctx.fillRect(0, 0, S, S);
      const courses = look === 'sanctum' ? 3 : 5;
      const ch = S / courses;
      for (let r = 0; r < courses; r++) {
        const y = r * ch;
        const off = (r % 2) * (S / 4);
        if (!isBump) {
          for (let b = 0; b < 4; b++) {
            const bx = (off + b * (S / 2)) % S;
            const v = (h2(b, r, 97) - 0.5) * 18;
            ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v / 255})` : `rgba(0,0,0,${-v / 255})`;
            ctx.fillRect(bx, y + 3, S / 2 - 4, ch - 6);
          }
        }
        ctx.strokeStyle = isBump ? '#1a1a1a' : (look === 'crucible' ? '#5e2414' : '#1b1e1d');
        ctx.lineWidth = isBump ? 9 : 6;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
        for (const vx of [off + S * 0.25, off + S * 0.75]) {
          const x = vx % S;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + ch); ctx.stroke();
        }
      }
      if (!isBump && look === 'catacombs') {
        // Basal dampness & creeping moss/vines at bottom of walls!
        const g = ctx.createLinearGradient(0, S, 0, S * 0.45);
        g.addColorStop(0, 'rgba(38, 66, 32, 0.72)');
        g.addColorStop(1, 'rgba(38, 66, 32, 0)');
        ctx.fillStyle = g; ctx.fillRect(0, S * 0.45, S, S * 0.55);
      } else if (!isBump && look === 'frost') {
        // Snow caps drifted along the stone parapet top + frost rime along mortar & base
        const topSnow = ctx.createLinearGradient(0, 0, 0, S * 0.36);
        topSnow.addColorStop(0, 'rgba(214, 230, 245, 0.86)');
        topSnow.addColorStop(0.55, 'rgba(182, 206, 228, 0.36)');
        topSnow.addColorStop(1, 'rgba(182, 206, 228, 0)');
        ctx.fillStyle = topSnow; ctx.fillRect(0, 0, S, S * 0.36);
        const baseFrost = ctx.createLinearGradient(0, S, 0, S * 0.66);
        baseFrost.addColorStop(0, 'rgba(186, 210, 232, 0.55)');
        baseFrost.addColorStop(1, 'rgba(186, 210, 232, 0)');
        ctx.fillStyle = baseFrost; ctx.fillRect(0, S * 0.66, S, S * 0.34);
        drawCracks(ctx, S, 5, 'rgba(188, 224, 248, 0.32)', 1.8);
      }
    }
    addFineStoneGrain(ctx, S, 0.18, 0.08, 2000);
    if (!isBump) {
      // Top & bottom ambient occlusion shadow band
      const ao = ctx.createLinearGradient(0, S, 0, S * 0.78);
      ao.addColorStop(0, 'rgba(0,0,0,0.48)');
      ao.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ao; ctx.fillRect(0, S * 0.78, S, S * 0.22);
    }
  };

  const map = makeTex(renderer, textures, S, true, ctx => drawWallPattern(ctx, false));
  const bumpMap = makeTex(renderer, textures, S, false, ctx => drawWallPattern(ctx, true));
  const mat = new THREE.MeshStandardMaterial({
    map, bumpMap, bumpScale: 0.05, roughness: 0.84, metalness: 0.06,
  });
  cache.set(key, mat);
  return mat;
}

// Trodden snow footpath variant for Winter Wood: packed icy-grey & frozen-loam tracks through snow.
export function buildWinterTroddenFloorMaterial(theme, renderer, textures, cache) {
  const key = `pbr-floor-trodden:${theme.id}`;
  if (cache.has(key)) return cache.get(key);
  const S = 512;
  const map = makeTex(renderer, textures, S, true, ctx => {
    ctx.fillStyle = '#90a4b8';
    ctx.fillRect(0, 0, S, S);
    // Packed frozen-loam & compressed grey-taupe footpath through snowdrifts
    const belt = ctx.createRadialGradient(S * 0.5, S * 0.5, 22, S * 0.5, S * 0.5, S * 0.54);
    belt.addColorStop(0, 'rgba(92, 88, 84, 0.78)');
    belt.addColorStop(0.54, 'rgba(112, 118, 128, 0.52)');
    belt.addColorStop(1, 'rgba(144, 164, 184, 0)');
    ctx.fillStyle = belt;
    ctx.fillRect(0, 0, S, S);
    // Boot scuffs, compressed snow depressions & frozen grit along the track
    for (let i = 0; i < 42; i++) {
      const px = S * 0.12 + h2(i, 3, 503) * S * 0.76;
      const py = S * 0.12 + h2(i, 7, 509) * S * 0.76;
      const rx = 10 + h2(i, 11, 521) * 18, ry = 7 + h2(i, 13, 523) * 12;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(66, 62, 58, 0.38)' : 'rgba(84, 104, 130, 0.30)';
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, h2(i, 17, 541) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Soft snow banks framing the corners
    for (const [cx, cy] of [[0, 0], [S, 0], [0, S], [S, S]]) {
      const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, S * 0.36);
      cg.addColorStop(0, 'rgba(210, 224, 238, 0.60)');
      cg.addColorStop(1, 'rgba(210, 224, 238, 0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy, S * 0.36, 0, Math.PI * 2); ctx.fill();
    }
    addFineStoneGrain(ctx, S, 0.10, 0.10, 2000);
    ctx.strokeStyle = 'rgba(66, 90, 120, 0.30)';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(2, 2, S - 4, S - 4);
  });
  const bumpMap = makeTex(renderer, textures, S, false, ctx => {
    ctx.fillStyle = '#9a9a9a';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 32; i++) {
      const px = S * 0.14 + h2(i, 3, 503) * S * 0.72;
      const py = S * 0.14 + h2(i, 7, 509) * S * 0.72;
      ctx.fillStyle = 'rgba(52,52,52,0.45)';
      ctx.beginPath(); ctx.arc(px, py, 12 + (i % 5) * 4, 0, Math.PI * 2); ctx.fill();
    }
    addFineStoneGrain(ctx, S, 0.14, 0.14, 1800);
    ctx.strokeStyle = '#484848'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, S - 6, S - 6);
  });
  const mat = new THREE.MeshStandardMaterial({
    map, bumpMap, bumpScale: 0.044, roughness: 0.86, metalness: 0.03,
  });
  cache.set(key, mat);
  return mat;
}

// Cracked blue-grey lake ice slabs over dark water for the Frozen Mere.
export function buildFrozenIceFloorMaterial(theme, renderer, textures, cache) {
  const key = `pbr-floor-ice:${theme.id}`;
  if (cache.has(key)) return cache.get(key);
  const S = 512;
  const map = makeTex(renderer, textures, S, true, ctx => {
    // Deep cold lake water visible between fractured ice plates
    ctx.fillStyle = '#182b3f';
    ctx.fillRect(0, 0, S, S);
    // Translucent fractured blue-grey ice plates (echoing c8c.webp & map.webp!)
    const plates = [
      [[10, 10], [268, 16], [244, 248], [16, 224]],
      [[282, 14], [502, 10], [498, 256], [260, 240]],
      [[14, 238], [248, 260], [270, 500], [10, 502]],
      [[264, 254], [500, 270], [502, 502], [284, 496]],
    ];
    plates.forEach((pts, idx) => {
      const grad = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
      grad.addColorStop(0, idx % 2 === 0 ? '#9ab7cf' : '#89a7c2');
      grad.addColorStop(0.55, idx % 2 === 0 ? '#7494b0' : '#6888a6');
      grad.addColorStop(1, '#557594');
      ctx.fillStyle = grad;
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      ctx.fill();
      // Frosted pale bevel rim along each ice plate
      ctx.strokeStyle = 'rgba(218, 238, 252, 0.52)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    });
    // Wind-blown thin snow patches clinging to the ice surface
    for (let d = 0; d < 18; d++) {
      const dx = h2(d, 4, 601) * S, dy = h2(d, 8, 607) * S, dr = 22 + h2(d, 11, 613) * 54;
      const dg = ctx.createRadialGradient(dx, dy, 2, dx, dy, dr);
      dg.addColorStop(0, 'rgba(216, 234, 248, 0.44)');
      dg.addColorStop(1, 'rgba(216, 234, 248, 0)');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
    }
    // Crisp internal ice pressure fractures (bright pale frost + deep dark sub-cracks)
    drawCracks(ctx, S, 8, 'rgba(226, 244, 255, 0.56)', 1.7);
    drawCracks(ctx, S, 6, 'rgba(14, 28, 46, 0.66)', 2.2);
    addFineStoneGrain(ctx, S, 0.08, 0.12, 1600);
    // Clear tactical tile rim
    ctx.strokeStyle = 'rgba(22, 40, 62, 0.72)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, S - 6, S - 6);
  });
  const bumpMap = makeTex(renderer, textures, S, false, ctx => {
    ctx.fillStyle = '#d4d4d4';
    ctx.fillRect(0, 0, S, S);
    drawCracks(ctx, S, 9, '#2a2a2a', 3.4);
    ctx.strokeStyle = '#1c1c1c'; ctx.lineWidth = 10; ctx.strokeRect(4, 4, S - 8, S - 8);
    addFineStoneGrain(ctx, S, 0.12, 0.12, 1400);
  });
  const roughnessMap = makeTex(renderer, textures, S, false, ctx => {
    // Low roughness (~0.28) for glossy ice sheen, higher patches for frosted snow dustings
    ctx.fillStyle = 'rgb(74, 74, 74)';
    ctx.fillRect(0, 0, S, S);
    for (let d = 0; d < 18; d++) {
      const dx = h2(d, 4, 601) * S, dy = h2(d, 8, 607) * S, dr = 22 + h2(d, 11, 613) * 54;
      const dg = ctx.createRadialGradient(dx, dy, 2, dx, dy, dr);
      dg.addColorStop(0, 'rgba(210, 210, 210, 0.72)');
      dg.addColorStop(1, 'rgba(74, 74, 74, 0)');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
    }
  });
  const mat = new THREE.MeshStandardMaterial({
    map, bumpMap, bumpScale: 0.036, roughnessMap, roughness: 1.0, metalness: 0.14,
  });
  cache.set(key, mat);
  return mat;
}

export function buildDarkTimberTextures(renderer, textures) {
  const S = 256;
  const map = makeTex(renderer, textures, S, true, ctx => {
    ctx.fillStyle = '#5c402b';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 110; i++) {
      const y = (i * 29) % S;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(22,13,8,0.45)' : 'rgba(130,94,62,0.25)';
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath(); ctx.moveTo(0, y);
      ctx.bezierCurveTo(S * 0.3, y + 6, S * 0.7, y - 7, S, y + 1);
      ctx.stroke();
    }
    // Plank seams & iron nail heads
    ctx.strokeStyle = 'rgba(14,8,5,0.68)';
    ctx.lineWidth = 3;
    for (const py of [64, 128, 192]) { ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(S, py); ctx.stroke(); }
  });
  const bump = makeTex(renderer, textures, S, false, ctx => {
    ctx.fillStyle = '#c4c4c4';
    ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 4;
    for (const py of [64, 128, 192]) { ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(S, py); ctx.stroke(); }
    for (let i = 0; i < 90; i++) {
      const y = (i * 31) % S;
      ctx.strokeStyle = '#777777'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y + 2); ctx.stroke();
    }
  });
  return { map, bump };
}
