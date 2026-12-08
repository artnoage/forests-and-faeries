/* Forests and Faeries: Sandbox Map Studio & Custom Encounter Builder.
 * No inline style attributes anywhere: runs under strict CSP style-src 'self'. */
(() => {
  'use strict';

  const STORAGE_KEY = 'ff-sandbox-maps-v1';
  const MAX_SAVED_MAPS = 24;
  const MAX_UNDO = 40;
  const $ = id => document.getElementById(id);

  const escape = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const colLabel = x => {
    let n = x, out = '';
    do {
      out = String.fromCharCode(65 + (n % 26)) + out;
      n = Math.floor(n / 26) - 1;
    } while (n >= 0);
    return out;
  };
  const cellLabel = (x, y) => `${colLabel(x)}${y + 1}`;

  const clone = obj => JSON.parse(JSON.stringify(obj));

  const TERRAIN_TOOLS = [
    { id: '.', label: 'Bright Floor', short: 'Floor', kind: 'tile', desc: 'Open walkable square in bright light' },
    { id: 'd', label: 'Dim Light', short: 'Dim', kind: 'tile', desc: 'Walkable square in dim light' },
    { id: 'D', label: 'Darkness', short: 'Dark', kind: 'tile', desc: 'Walkable square in darkness (Darkvision helps)' },
    { id: 'H', label: 'Stone Wall', short: 'Wall', kind: 'tile', desc: 'Solid wall blocking sight and movement' },
    { id: 'T', label: 'Forest Tree', short: 'Tree', kind: 'tile', desc: 'Blocking tree trunk with 3D oak canopy' },
    { id: 'chasm', label: 'Chasm', short: 'Chasm', kind: 'chasm', desc: 'Impassable abyss (renders as open drop)' },
    { id: 'erase', label: 'Eraser', short: 'Erase', kind: 'erase', desc: 'Remove unit, prop, or clear wall to floor' },
  ];

  let catalog = null;
  let catalogLoading = false;
  let initialized = false;
  let savedMaps = [];
  let activeMapId = null;      // saved map id if loaded/saved, else null
  let dirty = false;
  let saveToast = '';
  let saveToastTimer = 0;
  let launchError = '';
  let launching = false;

  // Editor state
  let map = null;              // { name, theme, rows, scene: { wall_height, props, chasm }, heroes: [{id, x, y, recipe?}], monsters: [{content, x, y}] }
  let undoStack = [];
  let redoStack = [];
  let paletteTab = 'terrain';  // 'terrain' | 'heroes' | 'monsters'
  let monsterCat = 'All';
  let monsterQuery = '';
  let heroLevelPick = {};      // hero.key -> selected sheet_id
  let activeBrush = { type: 'tile', id: 'H' }; // {type: 'tile'|'chasm'|'erase'|'prop'|'hero'|'custom_hero'|'monster', id, ...}
  let painting = false;
  let paintButton = 0;
  let touchDraws = false;      // on a touch screen a drag scrolls the map until the player switches it
  let lastBrush = null;        // the brush to go back to when the touch Eraser is switched off
  let hoverCell = null;        // {x, y}
  let highlightCell = null;    // {x, y}
  let monsterControl = 'ai';
  let monsterAi = 'tactical';

  // --- Map files -------------------------------------------------------------
  // The server takes printable characters in a name: no control, invisible or line characters.
  const cleanName = name => [...String(name ?? '').replace(/[\p{C}\p{Z}]+/gu, ' ').trim()].slice(0, 48).join('').trim();

  // A saved or imported map, rebuilt from checked values only; throws when it is not a usable map.
  function readMap(raw) {
    const bad = what => { throw new Error(`This map file cannot be used: ${what}.`); };
    const list = (value, what, max) => {
      if (value === undefined || value === null) return [];
      if (!Array.isArray(value) || value.length > max) bad(`${what} is not a list of at most ${max}`);
      return value;
    };
    const rows = raw?.rows;
    if (!Array.isArray(rows) || rows.length < 6 || rows.length > 20) bad('it needs 6 to 20 rows');
    const w = typeof rows[0] === 'string' ? rows[0].length : 0, h = rows.length;
    if (w < 6 || w > 24 || rows.some(r => typeof r !== 'string' || r.length !== w || /[^.dDHT]/.test(r))) {
      bad('every row needs the same 6 to 24 known squares');
    }
    const inside = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < w && y < h;
    const placed = (u, key, what) => {
      if (!u || typeof u[key] !== 'string' || !inside(u.x, u.y)) bad(`a ${what} has no valid square`);
      return { [key]: u[key], x: u.x, y: u.y };
    };
    const scene = raw.scene && typeof raw.scene === 'object' ? raw.scene : {};
    const height = Number(scene.wall_height);
    return {
      name: cleanName(raw.name) || 'Custom Battlefield',
      theme: (window.FFGame?.themes?.() || []).some(t => t.id === raw.theme) ? raw.theme : 'ossuary',
      rows: [...rows],
      scene: {
        wall_height: height >= 0.5 && height <= 2.5 ? height : 1.15,
        props: list(scene.props, 'props', 48).map(p => {
          const prop = placed(p, 'kind', 'prop');
          for (const k of ['width', 'depth']) if (Number.isInteger(p[k]) && p[k] >= 1 && p[k] <= 3) prop[k] = p[k];
          if (typeof p.height === 'number') prop.height = p.height;
          if (['n', 's', 'e', 'w'].includes(p.facing)) prop.facing = p.facing;
          return prop;
        }),
        chasm: list(scene.chasm, 'chasm', 96).map(c => {
          if (!Array.isArray(c) || !inside(c[0], c[1])) bad('a chasm square is outside the map');
          return [c[0], c[1]];
        }),
      },
      heroes: list(raw.heroes, 'heroes', 6).map(u => {
        const hero = placed(u, 'id', 'hero');
        if (u.recipe && typeof u.recipe === 'object' && !Array.isArray(u.recipe)) hero.recipe = clone(u.recipe);
        return hero;
      }),
      monsters: list(raw.monsters, 'monsters', 24).map(u => placed(u, 'content', 'monster')),
    };
  }

  // --- Storage ---------------------------------------------------------------
  function loadSavedMaps() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.maps)) return [];
      return parsed.maps.flatMap(m => {
        try {
          return typeof m?.id === 'string' ? [{ ...readMap(m), id: m.id, updatedAt: Number(m.updatedAt) || 0 }] : [];
        } catch {
          return []; // one damaged map must not take the editor down
        }
      }).slice(0, MAX_SAVED_MAPS);
    } catch {
      return [];
    }
  }

  function persistSavedMaps() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 1,
        maps: savedMaps.slice(0, MAX_SAVED_MAPS),
      }));
    } catch { /* quota / private browsing */ }
    refreshHomeBadge();
  }

  function refreshHomeBadge() {
    const el = $('home-sandbox-status');
    if (!el) return;
    const mc = savedMaps.length;
    const hc = (window.FFGame?.getSavedHeroes?.() || []).length;
    const parts = [];
    if (mc) parts.push(`${mc} saved ${mc === 1 ? 'map' : 'maps'}`);
    if (hc) parts.push(`${hc} custom ${hc === 1 ? 'hero' : 'heroes'}`);
    el.textContent = parts.length ? `${parts.join(' · ')} →` : 'Open map editor →';
  }

  // --- Helpers ---------------------------------------------------------------
  function mapWidth() { return map?.rows?.[0]?.length || 0; }
  function mapHeight() { return map?.rows?.length || 0; }

  function monsterInfo(id) {
    return catalog?.monsters?.find(m => m.id === id) || null;
  }

  function heroInfoBySheet(sheetId) {
    if (!catalog?.heroes) return null;
    for (const h of catalog.heroes) {
      const lv = h.levels.find(l => l.sheet_id === sheetId);
      if (lv) return { hero: h, level: lv };
    }
    return null;
  }

  function savedHeroById(id) {
    return (window.FFGame?.getSavedHeroes?.() || []).find(h => h.id === id) || null;
  }

  function propInfo(kind) {
    return catalog?.props?.find(p => p.kind === kind) || null;
  }

  function monsterFootprint(content, x, y) {
    const sz = monsterInfo(content)?.token_size || 1;
    const cells = [];
    for (let dy = 0; dy < sz; dy++) {
      for (let dx = 0; dx < sz; dx++) cells.push([x + dx, y + dy]);
    }
    return cells;
  }

  function cellAt(x, y) {
    return map?.rows?.[y]?.[x] || 'H';
  }

  function setCellChar(x, y, ch) {
    const row = map.rows[y];
    if (!row || x < 0 || x >= row.length) return;
    map.rows[y] = row.slice(0, x) + ch + row.slice(x + 1);
  }

  function isChasm(x, y) {
    return (map?.scene?.chasm || []).some(c => c[0] === x && c[1] === y);
  }

  function propAt(x, y) {
    return (map?.scene?.props || []).find(p => {
      const pw = p.width || 1, pd = p.depth || 1;
      return x >= p.x && x < p.x + pw && y >= p.y && y < p.y + pd;
    }) || null;
  }

  function heroAt(x, y) {
    return (map?.heroes || []).find(h => h.x === x && h.y === y) || null;
  }

  function monsterCovering(x, y) {
    for (const m of map?.monsters || []) {
      const cells = monsterFootprint(m.content, m.x, m.y);
      if (cells.some(c => c[0] === x && c[1] === y)) return m;
    }
    return null;
  }

  function removeUnitsOn(x, y) {
    map.heroes = (map.heroes || []).filter(h => !(h.x === x && h.y === y));
    map.monsters = (map.monsters || []).filter(m => !monsterFootprint(m.content, m.x, m.y).some(c => c[0] === x && c[1] === y));
  }

  function removeChasmAt(x, y) {
    map.scene.chasm = (map.scene.chasm || []).filter(c => !(c[0] === x && c[1] === y));
  }

  function removePropAt(x, y) {
    map.scene.props = (map.scene.props || []).filter(p => {
      const pw = p.width || 1, pd = p.depth || 1;
      return !(x >= p.x && x < p.x + pw && y >= p.y && y < p.y + pd);
    });
  }

  // One undo step for a whole click or drag, taken just before its first change.
  let strokeSaved = false;
  function saveStroke() {
    if (strokeSaved) return;
    pushUndo();
    strokeSaved = true;
  }

  function pushUndo() {
    if (!map) return;
    undoStack.push(clone(map));
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    redoStack = [];
    dirty = true;
    launchError = '';
  }

  function doUndo() {
    if (!undoStack.length) return;
    redoStack.push(clone(map));
    map = undoStack.pop();
    dirty = true;
    renderAll();
  }

  function doRedo() {
    if (!redoStack.length) return;
    undoStack.push(clone(map));
    map = redoStack.pop();
    dirty = true;
    renderAll();
  }

  function makeBlankMap(w = 14, h = 10, theme = 'ossuary') {
    const rows = [];
    for (let y = 0; y < h; y++) {
      if (y === 0 || y === h - 1) rows.push('H'.repeat(w));
      else rows.push('H' + '.'.repeat(w - 2) + 'H');
    }
    return {
      name: 'New Battlefield',
      theme,
      rows,
      scene: { wall_height: 1.15, props: [], chasm: [] },
      heroes: [],
      monsters: [],
    };
  }

  function mapFromTemplate(tpl) {
    return {
      name: tpl.name || 'Custom Battlefield',
      theme: tpl.theme || 'ossuary',
      rows: [...tpl.rows],
      scene: {
        wall_height: tpl.scene?.wall_height ?? 1.15,
        props: clone(tpl.scene?.props || []),
        chasm: clone(tpl.scene?.chasm || []),
      },
      heroes: clone(tpl.heroes || []),
      monsters: clone(tpl.monsters || []),
    };
  }

  function resizeMap(newW, newH) {
    const lim = catalog?.limits || { min_width: 6, max_width: 24, min_height: 6, max_height: 20 };
    const w = Math.max(lim.min_width, Math.min(lim.max_width, Math.round(Number(newW) || 14)));
    const h = Math.max(lim.min_height, Math.min(lim.max_height, Math.round(Number(newH) || 10)));
    const oldW = mapWidth(), oldH = mapHeight();
    if (w === oldW && h === oldH) return;
    pushUndo();
    const nextRows = [];
    for (let y = 0; y < h; y++) {
      let row = '';
      for (let x = 0; x < w; x++) {
        if (y === 0 || y === h - 1 || x === 0 || x === w - 1) {
          row += 'H';
        } else if (y < oldH - 1 && x < oldW - 1) {
          row += map.rows[y][x];
        } else {
          row += '.';
        }
      }
      nextRows.push(row);
    }
    map.rows = nextRows;
    map.scene.chasm = (map.scene.chasm || []).filter(([cx, cy]) => cx >= 0 && cx < w && cy >= 0 && cy < h && nextRows[cy][cx] === 'H');
    map.scene.props = (map.scene.props || []).filter(p => {
      const pw = p.width || 1, pd = p.depth || 1;
      if (p.x < 0 || p.y < 0 || p.x + pw > w || p.y + pd > h) return false;
      if (p.kind === 'rug' || p.kind === 'stained_glass') return true;
      for (let yy = p.y; yy < p.y + pd; yy++) {
        for (let xx = p.x; xx < p.x + pw; xx++) {
          if (nextRows[yy][xx] !== 'H' && nextRows[yy][xx] !== 'T') return false;
        }
      }
      return true;
    });
    map.heroes = (map.heroes || []).filter(u => u.x >= 0 && u.x < w && u.y >= 0 && u.y < h && '.dD'.includes(nextRows[u.y][u.x]));
    map.monsters = (map.monsters || []).filter(m =>
      monsterFootprint(m.content, m.x, m.y).every(([cx, cy]) => cx >= 0 && cx < w && cy >= 0 && cy < h && '.dD'.includes(nextRows[cy][cx]))
    );
    renderAll();
  }

  function fillBorderWalls() {
    pushUndo();
    const w = mapWidth(), h = mapHeight();
    const borderChar = map.theme === 'woodland' ? 'T' : 'H';
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (x && y && x < w - 1 && y < h - 1) continue;
        setCellChar(x, y, borderChar);
        removeUnitsOn(x, y);
        removeChasmAt(x, y);
        if (propAt(x, y)?.kind === 'rug') removePropAt(x, y);
      }
    }
    renderAll();
  }

  function clearEntities() {
    if (!map.heroes.length && !map.monsters.length) return;
    pushUndo();
    map.heroes = [];
    map.monsters = [];
    renderAll();
  }

  // --- Client-side connectivity & rule validation ----------------------------
  function isFloorConnected(rows) {
    const h = rows.length, w = rows[0]?.length || 0;
    const floor = new Set();
    let start = null;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if ('.dD'.includes(rows[y][x])) {
          const k = `${x},${y}`;
          floor.add(k);
          if (!start) start = [x, y];
        }
      }
    }
    if (floor.size < 2 || !start) return { ok: false, count: floor.size };
    const seen = new Set([`${start[0]},${start[1]}`]);
    const q = [start];
    while (q.length) {
      const [x, y] = q.shift();
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (!dx && !dy) continue;
          const nx = x + dx, ny = y + dy;
          const nk = `${nx},${ny}`;
          if (!floor.has(nk) || seen.has(nk)) continue;
          if (dx && dy && !floor.has(`${x + dx},${y}`) && !floor.has(`${x},${y + dy}`)) continue;
          seen.add(nk);
          q.push([nx, ny]);
        }
      }
    }
    return { ok: seen.size === floor.size, count: floor.size };
  }

  function validateLocal() {
    if (!map) return { ok: false, issues: ['Loading…'] };
    const issues = [];
    const name = String(map.name || '').trim();
    if (!cleanName(name)) issues.push('Enter a map name (1–48 chars).');
    const conn = isFloorConnected(map.rows);
    if (conn.count < 2) issues.push('Paint at least 2 open floor squares.');
    else if (!conn.ok) issues.push('Floor areas are disconnected — open a path between rooms.');
    const hc = (map.heroes || []).length;
    const mc = (map.monsters || []).length;
    if (hc < 1) issues.push('Place at least 1 Hero on open floor.');
    if (hc > 6) issues.push('Maximum 6 Heroes per map.');
    if (mc < 1) issues.push('Place at least 1 Monster on open floor.');
    if (hc + mc > 24) issues.push('Maximum 24 total creatures.');
    return { ok: issues.length === 0, issues };
  }

  // --- Convert editor map to /api/sandbox/play payload -----------------------
  function buildApiMapPayload() {
    const customRecipes = [];
    const customIndexBySavedId = new Map();
    const heroesOut = [];
    for (const h of map.heroes || []) {
      if (typeof h.id === 'string' && h.id.startsWith('saved:')) {
        const sid = h.id.slice(6);
        let cidx = customIndexBySavedId.get(sid);
        if (cidx === undefined) {
          const live = savedHeroById(sid);
          const rec = live?.recipe ? clone(live.recipe) : (h.recipe ? clone(h.recipe) : null);
          if (!rec) continue;
          cidx = customRecipes.length;
          customRecipes.push(rec);
          customIndexBySavedId.set(sid, cidx);
        }
        heroesOut.push({ id: `custom:${cidx}`, x: h.x, y: h.y });
      } else {
        heroesOut.push({ id: h.id, x: h.x, y: h.y });
      }
    }
    return {
      name: cleanName(map.name) || 'Custom Battlefield',
      theme: map.theme || 'ossuary',
      rows: [...map.rows],
      scene: {
        wall_height: Number(map.scene?.wall_height ?? 1.15),
        props: clone(map.scene?.props || []),
        chasm: clone(map.scene?.chasm || []),
      },
      heroes: heroesOut,
      custom_heroes: customRecipes,
      monsters: (map.monsters || []).map(m => ({ content: m.content, x: m.x, y: m.y })),
    };
  }

  // --- Painting & Placement logic --------------------------------------------
  function canPlaceMonsterAt(content, x, y) {
    const w = mapWidth(), h = mapHeight();
    const cells = monsterFootprint(content, x, y);
    for (const [cx, cy] of cells) {
      if (cx < 0 || cy < 0 || cx >= w || cy >= h) return false;
      if (!'.dD'.includes(cellAt(cx, cy))) return false;
      if (heroAt(cx, cy) || monsterCovering(cx, cy)) return false;
    }
    return true;
  }

  function applyBrush(x, y, { isDrag = false, forceErase = false } = {}) {
    if (!map || x < 0 || y < 0 || x >= mapWidth() || y >= mapHeight()) return false;
    const brush = forceErase ? { type: 'erase' } : activeBrush;

    if (brush.type === 'erase') {
      const hHere = heroAt(x, y);
      const mHere = monsterCovering(x, y);
      if (hHere || mHere) {
        saveStroke();
        removeUnitsOn(x, y);
        return true;
      }
      if (propAt(x, y) || isChasm(x, y)) {
        saveStroke();
        removePropAt(x, y);
        removeChasmAt(x, y);
        return true;
      }
      if (cellAt(x, y) !== '.') {
        saveStroke();
        setCellChar(x, y, '.');
        return true;
      }
      return false;
    }

    if (brush.type === 'tile') {
      const ch = brush.id;
      const cur = cellAt(x, y);
      const wasChasm = isChasm(x, y);
      if (cur === ch && !wasChasm) return false;
      saveStroke();
      setCellChar(x, y, ch);
      removeChasmAt(x, y);
      if (ch === 'H' || ch === 'T') {
        removeUnitsOn(x, y);
        if (propAt(x, y)?.kind === 'rug') removePropAt(x, y);
      } else {
        // Wall-only props cannot stay on floor
        const p = propAt(x, y);
        if (p && p.kind !== 'rug' && p.kind !== 'stained_glass') removePropAt(x, y);
      }
      return true;
    }

    if (brush.type === 'chasm') {
      if (cellAt(x, y) === 'H' && isChasm(x, y)) return false;
      saveStroke();
      setCellChar(x, y, 'H');
      removeUnitsOn(x, y);
      removePropAt(x, y);
      if ((map.scene.chasm || []).length < (catalog?.limits?.max_chasm || 96)) {
        map.scene.chasm.push([x, y]);
      }
      return true;
    }

    if (brush.type === 'prop') {
      if (isDrag) return false;
      const pInfo = propInfo(brush.id);
      if (!pInfo) return false;
      const existing = propAt(x, y);
      if (existing && existing.kind === brush.id) {
        saveStroke();
        removePropAt(x, y);
        return true;
      }
      if ((map.scene.props || []).length >= (catalog?.limits?.max_props || 48)) {
        launchError = 'Maximum 48 props per map reached.';
        return false;
      }
      saveStroke();
      removePropAt(x, y);
      if (pInfo.surface === 'wall') {
        setCellChar(x, y, 'H');
        removeChasmAt(x, y);
        removeUnitsOn(x, y);
      } else {
        if (!'.dD'.includes(cellAt(x, y))) {
          setCellChar(x, y, '.');
          removeChasmAt(x, y);
        }
      }
      map.scene.props.push({ kind: brush.id, x, y });
      return true;
    }

    if (brush.type === 'hero' || brush.type === 'custom_hero') {
      if (isDrag) return false;
      if (!'.dD'.includes(cellAt(x, y))) {
        launchError = 'Heroes must be placed on an open floor square.';
        return false;
      }
      if (monsterCovering(x, y)) {
        launchError = 'That square is occupied by a monster (remove it with the Eraser).';
        return false;
      }
      const existingHero = heroAt(x, y);
      const tokenId = brush.type === 'custom_hero' ? `saved:${brush.id}` : brush.sheetId;
      // Check if same base hero or same saved hero is already placed -> move it!
      let sameIdx = -1;
      if (brush.type === 'custom_hero') {
        sameIdx = map.heroes.findIndex(h => h.id === tokenId);
      } else {
        const targetBase = brush.heroKey;
        sameIdx = map.heroes.findIndex(h => {
          if (typeof h.id !== 'string' || h.id.startsWith('saved:')) return false;
          return heroInfoBySheet(h.id)?.hero?.key === targetBase;
        });
      }
      if (existingHero && map.heroes.indexOf(existingHero) !== sameIdx) {
        launchError = 'Another hero already stands on that square.';
        return false;
      }
      if (sameIdx < 0 && map.heroes.length >= 6) {
        launchError = 'Maximum 6 heroes allowed per map.';
        return false;
      }
      if (sameIdx < 0 && map.heroes.length + map.monsters.length >= 24) {
        launchError = 'Maximum 24 total creatures reached.';
        return false;
      }
      saveStroke();
      const entry = brush.type === 'custom_hero'
        ? { id: tokenId, x, y, recipe: clone(savedHeroById(brush.id)?.recipe || null) }
        : { id: tokenId, x, y };
      if (sameIdx >= 0) map.heroes[sameIdx] = entry;
      else map.heroes.push(entry);
      return true;
    }

    if (brush.type === 'monster') {
      if (isDrag) return false;
      if (map.heroes.length + map.monsters.length >= 24) {
        launchError = 'Maximum 24 total creatures reached.';
        return false;
      }
      if (!canPlaceMonsterAt(brush.id, x, y)) {
        const sz = monsterInfo(brush.id)?.token_size || 1;
        launchError = sz > 1
          ? `${monsterInfo(brush.id)?.name || 'Large monster'} needs a clear ${sz}×${sz} floor area.`
          : 'Monsters must be placed on an empty open floor square.';
        return false;
      }
      saveStroke();
      map.monsters.push({ content: brush.id, x, y });
      return true;
    }
    return false;
  }

  // --- Save / Load / Export / Import -----------------------------------------
  function flashToast(msg) {
    saveToast = msg;
    window.clearTimeout(saveToastTimer);
    renderTopStatus();
    saveToastTimer = window.setTimeout(() => {
      saveToast = '';
      renderTopStatus();
    }, 2600);
  }

  function snapshotHeroRecipes() {
    for (const h of map.heroes || []) {
      if (typeof h.id === 'string' && h.id.startsWith('saved:')) {
        const live = savedHeroById(h.id.slice(6));
        if (live?.recipe) h.recipe = clone(live.recipe);
      }
    }
  }

  function saveCurrentMap({ asCopy = false } = {}) {
    if (!map) return;
    snapshotHeroRecipes();
    const mapName = cleanName(map.name) || 'Custom Battlefield';
    map.name = mapName;
    const now = Date.now();
    if (!asCopy && activeMapId) {
      const idx = savedMaps.findIndex(m => m.id === activeMapId);
      if (idx >= 0) {
        savedMaps[idx] = { ...clone(map), id: activeMapId, updatedAt: now };
        dirty = false;
        persistSavedMaps();
        renderLibrary();
        flashToast('Saved ✓');
        return;
      }
    }
    if (savedMaps.length >= MAX_SAVED_MAPS) {
      launchError = `You can save up to ${MAX_SAVED_MAPS} maps. Delete an older map first.`;
      renderValidation();
      return;
    }
    const id = `m_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const entryName = asCopy ? `${mapName.slice(0, 41)} (Copy)` : mapName;
    map.name = entryName;
    savedMaps.unshift({ ...clone(map), id, updatedAt: now });
    activeMapId = id;
    dirty = false;
    persistSavedMaps();
    renderAll();
    flashToast(asCopy ? 'Saved copy ✓' : 'Saved ✓');
  }

  function loadSavedMapById(id) {
    const found = savedMaps.find(m => m.id === id);
    if (!found) return;
    undoStack = [];
    redoStack = [];
    map = {
      name: found.name,
      theme: found.theme || 'ossuary',
      rows: [...found.rows],
      scene: {
        wall_height: found.scene?.wall_height ?? 1.15,
        props: clone(found.scene?.props || []),
        chasm: clone(found.scene?.chasm || []),
      },
      heroes: clone(found.heroes || []),
      monsters: clone(found.monsters || []),
    };
    activeMapId = found.id;
    dirty = false;
    launchError = '';
    window.FFGame?.previewTheme?.(map.theme);
    renderAll();
    flashToast(`Loaded "${map.name}"`);
  }

  function deleteSavedMapById(id) {
    savedMaps = savedMaps.filter(m => m.id !== id);
    if (activeMapId === id) activeMapId = null;
    persistSavedMaps();
    renderLibrary();
  }

  function exportCurrentMap() {
    if (!map) return;
    snapshotHeroRecipes();
    const payload = { version: 1, ...clone(map) };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (map.name || 'sandbox-map').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sandbox-map';
    a.href = url;
    a.download = `${slug}.ffmap.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashToast('Exported JSON ✓');
  }

  function importMapFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = readMap(JSON.parse(String(reader.result || '')));
        pushUndo();
        map = imported;
        activeMapId = null;
        dirty = true;
        launchError = '';
        window.FFGame?.previewTheme?.(map.theme);
        renderAll();
        flashToast('Imported ✓');
      } catch (err) {
        launchError = err instanceof SyntaxError ? 'That file is not a map file.' : err.message;
        renderValidation();
      }
    };
    reader.readAsText(file);
  }

  // --- Launch in 3D ----------------------------------------------------------
  async function playCurrentMap() {
    if (launching || !map) return;
    const check = validateLocal();
    if (!check.ok) {
      launchError = check.issues[0];
      renderValidation();
      return;
    }
    launching = true;
    launchError = '';
    renderPlayBar();
    try {
      const apiMap = buildApiMapPayload();
      const res = await window.FFGame.launchSandbox({
        map: apiMap,
        monster_control: monsterControl,
        monster_ai: monsterAi,
        quick_start: true,
      });
      if (!res?.ok) {
        launchError = res?.error || 'Could not start this map.';
      }
    } catch (err) {
      launchError = err?.message || 'Could not start this map.';
    } finally {
      launching = false;
      renderPlayBar();
      renderValidation();
    }
  }

  // --- Rendering -------------------------------------------------------------
  function portraitHtml(unit) {
    return window.FFGame?.portrait ? window.FFGame.portrait(unit, 'sb-mini-portrait') : '';
  }

  function heroDisplayForEntry(h) {
    if (typeof h.id === 'string' && h.id.startsWith('saved:')) {
      const live = savedHeroById(h.id.slice(6));
      const rec = live?.recipe || h.recipe;
      if (rec) {
        return {
          name: rec.name || 'Custom Hero',
          sub: `Lv ${rec.level || 1} ${String(rec.class_id || 'hero').replace(/^./, c => c.toUpperCase())}`,
          model: rec.model_key || 'guy',
          custom: true,
        };
      }
      return { name: 'Custom Hero', sub: 'Custom', model: 'guy', custom: true };
    }
    const info = heroInfoBySheet(h.id);
    if (info) {
      return {
        name: info.hero.name,
        sub: `Lv ${info.level.level} ${info.hero.class_label}`,
        model: info.hero.model_key,
        custom: false,
      };
    }
    return { name: h.id, sub: 'Hero', model: 'guy', custom: false };
  }

  function buildShell() {
    const root = $('sandbox-step');
    if (!root) return;
    const themes = window.FFGame?.themes?.() || [];
    const templates = catalog?.templates || [];
    root.innerHTML = `
      <div class="sb-toolbar">
        <div class="sb-tool-group sb-name-group">
          <label class="eyebrow" for="sb-map-name">MAP</label>
          <input type="text" id="sb-map-name" class="sb-input" maxlength="48" placeholder="Battlefield name">
          <span class="sb-toast" id="sb-toast" role="status" aria-live="polite"></span>
        </div>
        <div class="sb-tool-group">
          <label class="eyebrow" for="sb-width">SIZE</label>
          <input type="number" id="sb-width" class="sb-num" min="6" max="24" aria-label="Map width">
          <span class="sb-x">×</span>
          <input type="number" id="sb-height" class="sb-num" min="6" max="20" aria-label="Map height">
          <button type="button" class="mini-action-btn" id="sb-resize-btn" title="Resize map">Apply</button>
        </div>
        <div class="sb-tool-group">
          <label class="eyebrow" for="sb-theme">THEME</label>
          <select id="sb-theme" class="hud-select">
            ${themes.map(t => `<option value="${escape(t.id)}">${escape(t.label)}</option>`).join('')}
          </select>
        </div>
        <div class="sb-tool-group">
          <label class="eyebrow" for="sb-template">TEMPLATE</label>
          <select id="sb-template" class="hud-select">
            <option value="">Load starter…</option>
            <option value="__blank__">Blank Stone Room (14×10)</option>
            ${templates.map(t => `<option value="${escape(t.id)}">${escape(t.name)}</option>`).join('')}
          </select>
        </div>
        <div class="sb-tool-group sb-tool-actions">
          <button type="button" class="mini-action-btn" id="sb-undo-btn" title="Undo (Ctrl+Z)">↶ Undo</button>
          <button type="button" class="mini-action-btn" id="sb-redo-btn" title="Redo (Ctrl+Y)">↷ Redo</button>
          <button type="button" class="mini-action-btn" id="sb-border-btn" title="Surround edges with walls/trees">▢ Border</button>
          <button type="button" class="mini-action-btn" id="sb-clear-units-btn" title="Remove all placed heroes and monsters">✕ Clear Units</button>
          <button type="button" class="mini-action-btn" id="sb-export-btn" title="Download map as JSON">⬇ Export</button>
          <button type="button" class="mini-action-btn" id="sb-import-btn" title="Import a .ffmap.json file">⬆ Import</button>
          <input type="file" id="sb-import-file" accept=".json,application/json" hidden>
        </div>
      </div>

      <div class="sb-workspace">
        <aside class="sb-palette" aria-label="Map tools and units">
          <div class="sb-palette-tabs" role="tablist">
            <button type="button" class="sb-tab is-active" data-sb-tab="terrain" role="tab" aria-selected="true">🧱 Terrain</button>
            <button type="button" class="sb-tab" data-sb-tab="heroes" role="tab" aria-selected="false">🛡 Heroes</button>
            <button type="button" class="sb-tab" data-sb-tab="monsters" role="tab" aria-selected="false">👹 Monsters</button>
          </div>
          <div class="sb-brush-banner" id="sb-brush-banner"></div>
          <div class="sb-palette-body" id="sb-palette-body"></div>
        </aside>

        <div class="sb-canvas-col">
          <div class="sb-grid-scroll">
            <div class="sb-grid-frame" id="sb-grid-frame">
              <div class="sb-grid" id="sb-grid" role="grid" aria-label="Sandbox map grid"></div>
            </div>
          </div>
          <div class="sb-touch-bar">
            <button type="button" class="mini-action-btn" id="sb-drag-btn" aria-pressed="false"></button>
            <button type="button" class="mini-action-btn" id="sb-erase-btn" aria-pressed="false">Eraser</button>
            <button type="button" class="mini-action-btn" id="sb-undo-touch-btn">↶ Undo</button>
          </div>
          <div class="sb-legend">
            <span class="sb-legend-mouse"><strong>Left-click / drag:</strong> paint or place</span>
            <span class="sb-legend-mouse"><strong>Right-click:</strong> erase unit, prop, or wall</span>
            <span class="sb-legend-touch">Pick a tool below, then tap a square.</span>
            <span id="sb-hover-coord" class="sb-hover-coord">Hover a square</span>
          </div>
        </div>

        <aside class="sb-sidebar" aria-label="Saved maps and play controls">
          <section class="sb-side-card">
            <div class="sb-side-head">
              <span class="eyebrow">PLACED ROSTER</span>
              <span class="map-tag" id="sb-roster-count">0 H · 0 M</span>
            </div>
            <div class="sb-roster-list" id="sb-roster-list"></div>
          </section>

          <section class="sb-side-card sb-library-card">
            <div class="sb-side-head">
              <span class="eyebrow">SAVED MAPS</span>
              <div class="sb-lib-actions">
                <button type="button" class="mini-action-btn gold-accent" id="sb-save-btn">💾 Save</button>
                <button type="button" class="mini-action-btn" id="sb-save-copy-btn" title="Save as a new copy">Copy</button>
              </div>
            </div>
            <div class="sb-saved-list" id="sb-saved-list"></div>
          </section>

          <section class="sb-side-card sb-play-card">
            <div class="sb-validation" id="sb-validation" role="status" aria-live="polite"></div>
            <div class="sb-play-opts">
              <label>
                <span class="eyebrow">MONSTERS</span>
                <select id="sb-monster-control" class="hud-select">
                  <option value="ai">Engine plays</option>
                  <option value="manual">You play both</option>
                </select>
              </label>
              <label>
                <span class="eyebrow">AI DIFFICULTY</span>
                <select id="sb-monster-ai" class="hud-select">
                  <option value="native">Easy</option>
                  <option value="tactical" selected>Medium</option>
                  <option value="tactical_preview">Hard</option>
                </select>
              </label>
            </div>
            <button type="button" class="button primary sb-play-btn" id="sb-play-btn">⚔ Play Map in 3D →</button>
          </section>
        </aside>
      </div>
    `;
    bindEvents();
  }

  function renderTopStatus() {
    const toast = $('sb-toast');
    if (toast) toast.textContent = saveToast || (dirty ? 'Unsaved edits' : '');
    const undoBtn = $('sb-undo-btn');
    const redoBtn = $('sb-redo-btn');
    if (undoBtn) undoBtn.disabled = undoStack.length === 0;
    if (redoBtn) redoBtn.disabled = redoStack.length === 0;
    if ($('sb-undo-touch-btn')) $('sb-undo-touch-btn').disabled = undoStack.length === 0;
  }

  function renderToolbarValues() {
    if (!map) return;
    const nameEl = $('sb-map-name');
    if (nameEl && document.activeElement !== nameEl) nameEl.value = map.name || '';
    const wEl = $('sb-width'), hEl = $('sb-height');
    if (wEl && document.activeElement !== wEl) wEl.value = String(mapWidth());
    if (hEl && document.activeElement !== hEl) hEl.value = String(mapHeight());
    const thEl = $('sb-theme');
    if (thEl) thEl.value = map.theme || 'ossuary';
    renderTopStatus();
  }

  function describeBrush() {
    if (activeBrush.type === 'tile') {
      const t = TERRAIN_TOOLS.find(x => x.id === activeBrush.id);
      return `Brush: <strong>${escape(t?.label || activeBrush.id)}</strong> — ${escape(t?.desc || '')}`;
    }
    if (activeBrush.type === 'chasm') return 'Brush: <strong>Chasm</strong> — impassable abyss drop';
    if (activeBrush.type === 'erase') return 'Brush: <strong>Eraser</strong> — click to remove unit, prop, or wall';
    if (activeBrush.type === 'prop') {
      const p = propInfo(activeBrush.id);
      return `Prop: <strong>${escape(p?.label || activeBrush.id)}</strong> — ${p?.surface === 'floor' ? 'places on floor' : 'places on a wall square'}`;
    }
    if (activeBrush.type === 'hero') {
      const info = heroInfoBySheet(activeBrush.sheetId);
      return `Place Hero: <strong>${escape(info?.hero?.name || activeBrush.sheetId)}</strong> (Lv ${escape(info?.level?.level || 1)} ${escape(info?.hero?.class_label || '')})`;
    }
    if (activeBrush.type === 'custom_hero') {
      const sh = savedHeroById(activeBrush.id);
      return `Place Custom Hero: <strong>${escape(sh?.recipe?.name || 'Custom Hero')}</strong> (Lv ${escape(sh?.recipe?.level || 1)})`;
    }
    if (activeBrush.type === 'monster') {
      const m = monsterInfo(activeBrush.id);
      return `Place Monster: <strong>${escape(m?.name || activeBrush.id)}</strong> (HP ${escape(m?.max_hp)} · AC ${escape(m?.ac)}${m?.token_size > 1 ? ` · ${m.token_size}×${m.token_size} Large` : ''})`;
    }
    return '';
  }

  function renderTouchBar() {
    const drag = $('sb-drag-btn'), erase = $('sb-erase-btn');
    if (!drag || !erase) return;
    drag.textContent = touchDraws ? 'Dragging draws' : 'Dragging moves the map';
    drag.setAttribute('aria-pressed', String(touchDraws));
    drag.classList.toggle('gold-accent', touchDraws);
    $('sb-grid').classList.toggle('touch-draws', touchDraws);
    const erasing = activeBrush.type === 'erase';
    erase.setAttribute('aria-pressed', String(erasing));
    erase.classList.toggle('gold-accent', erasing);
  }

  function renderPalette() {
    const root = $('sandbox-step');
    if (!root) return;
    renderTouchBar();
    for (const tab of root.querySelectorAll('[data-sb-tab]')) {
      const on = tab.dataset.sbTab === paletteTab;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', String(on));
    }
    const banner = $('sb-brush-banner');
    if (banner) banner.innerHTML = describeBrush();
    const body = $('sb-palette-body');
    if (!body || !catalog) return;

    if (paletteTab === 'terrain') {
      const tilesHtml = TERRAIN_TOOLS.map(t => {
        const on = (t.kind === 'tile' && activeBrush.type === 'tile' && activeBrush.id === t.id)
          || (t.kind === 'chasm' && activeBrush.type === 'chasm')
          || (t.kind === 'erase' && activeBrush.type === 'erase');
        return `<button type="button" class="sb-tool-btn ${on ? 'is-selected' : ''}" data-sb-brush-kind="${escape(t.kind)}" data-sb-brush-id="${escape(t.id)}" title="${escape(t.desc)}">
          <span class="sb-swatch sb-sw-${escape(t.id === '.' ? 'floor' : t.id === 'd' ? 'dim' : t.id === 'D' ? 'dark' : t.id)}"></span>
          <span>${escape(t.short)}</span>
        </button>`;
      }).join('');
      const propsHtml = (catalog.props || []).map(p => {
        const on = activeBrush.type === 'prop' && activeBrush.id === p.kind;
        return `<button type="button" class="sb-tool-btn sb-prop-btn ${on ? 'is-selected' : ''}" data-sb-brush-kind="prop" data-sb-brush-id="${escape(p.kind)}" title="${escape(p.label)} (${p.surface === 'floor' ? 'floor' : 'wall'})">
          <span class="sb-prop-ico" aria-hidden="true">${escape(p.icon)}</span>
          <span>${escape(p.label)}</span>
        </button>`;
      }).join('');
      body.innerHTML = `
        <div class="sb-pal-section">
          <span class="eyebrow">TERRAIN &amp; LIGHTING</span>
          <div class="sb-tool-grid">${tilesHtml}</div>
        </div>
        <div class="sb-pal-section">
          <span class="eyebrow">3D PROPS</span>
          <div class="sb-tool-grid">${propsHtml}</div>
        </div>
      `;
      return;
    }

    if (paletteTab === 'heroes') {
      const savedHeroes = window.FFGame?.getSavedHeroes?.() || [];
      const placedHeroIds = new Set((map?.heroes || []).map(h => h.id));
      const placedBases = new Set((map?.heroes || []).map(h => heroInfoBySheet(h.id)?.hero?.key).filter(Boolean));
      const customHtml = savedHeroes.length ? savedHeroes.map(sh => {
        const on = activeBrush.type === 'custom_hero' && activeBrush.id === sh.id;
        const placed = placedHeroIds.has(`saved:${sh.id}`);
        const lv = Number(sh.recipe?.level) || 1;
        const cls = String(sh.recipe?.class_id || 'fighter');
        const clsName = cls.charAt(0).toUpperCase() + cls.slice(1);
        const model = sh.recipe?.model_key || 'guy';
        return `<div class="sb-unit-row ${on ? 'is-selected' : ''} ${placed ? 'is-placed' : ''}">
          <button type="button" class="sb-unit-pick" data-sb-custom-hero="${escape(sh.id)}">
            ${portraitHtml({ team: 'heroes', base_id: model, name: sh.recipe?.name || 'Hero' })}
            <div class="sb-unit-meta">
              <strong>${escape(sh.recipe?.name || 'Custom Hero')}${placed ? ' <em class="sb-placed-tag">on map</em>' : ''}</strong>
              <small>Lv ${escape(lv)} ${escape(clsName)} · ${escape(sh.summary?.max_hp ? `HP ${sh.summary.max_hp} · AC ${sh.summary.ac}` : 'Custom SRD')}</small>
            </div>
          </button>
          <div class="sb-unit-tools">
            ${lv < 5 ? `<button type="button" class="party-tool-btn lvup" data-sb-hero-lvup="${escape(sh.id)}" title="Level up to Lv ${lv + 1}">↑</button>` : ''}
            <button type="button" class="party-tool-btn" data-sb-hero-edit="${escape(sh.id)}" title="Edit hero">✎</button>
            <button type="button" class="party-tool-btn danger" data-sb-hero-del="${escape(sh.id)}" title="Delete custom hero">×</button>
          </div>
        </div>`;
      }).join('') : '<p class="sb-empty-hint">No custom heroes yet. Forge one with SRD 5.2.1 rules — each class uses its own fixed 3D miniature.</p>';

      const builtinHtml = (catalog.heroes || []).map(h => {
        const chosenSheet = heroLevelPick[h.key] || h.default_sheet;
        const lvObj = h.levels.find(l => l.sheet_id === chosenSheet) || h.levels[0];
        const on = activeBrush.type === 'hero' && activeBrush.heroKey === h.key;
        const placed = placedBases.has(h.key);
        const lvSelect = h.levels.length > 1
          ? `<select class="sb-lv-select" data-sb-hero-lv="${escape(h.key)}" aria-label="${escape(h.name)} level">${h.levels.map(l => `<option value="${escape(l.sheet_id)}" ${l.sheet_id === chosenSheet ? 'selected' : ''}>Lv ${l.level}</option>`).join('')}</select>`
          : `<span class="sb-lv-pill">Lv ${lvObj.level}</span>`;
        return `<div class="sb-unit-row ${on ? 'is-selected' : ''} ${placed ? 'is-placed' : ''}">
          <button type="button" class="sb-unit-pick" data-sb-hero-key="${escape(h.key)}" data-sb-hero-sheet="${escape(chosenSheet)}">
            ${portraitHtml({ team: 'heroes', base_id: h.model_key, content: chosenSheet, name: h.name })}
            <div class="sb-unit-meta">
              <strong>${escape(h.name)}${placed ? ' <em class="sb-placed-tag">on map</em>' : ''}</strong>
              <small>${escape(h.class_label)} · HP ${escape(lvObj.max_hp)} · AC ${escape(lvObj.ac)}</small>
            </div>
          </button>
          ${lvSelect}
        </div>`;
      }).join('');

      body.innerHTML = `
        <div class="sb-pal-section">
          <div class="sb-pal-head">
            <span class="eyebrow">CUSTOM HEROES</span>
            <button type="button" class="mini-action-btn gold-accent" id="sb-create-hero-btn">+ Create Hero</button>
          </div>
          <div class="sb-unit-list">${customHtml}</div>
        </div>
        <div class="sb-pal-section">
          <span class="eyebrow">BUILT-IN SRD HEROES (12 CLASSES)</span>
          <div class="sb-unit-list">${builtinHtml}</div>
        </div>
      `;
      return;
    }

    if (paletteTab === 'monsters') {
      const cats = ['All', 'Undead', 'Goblinoids', 'Fey', 'Beasts', 'Constructs', 'Monsters'];
      const q = monsterQuery.trim().toLowerCase();
      const filtered = (catalog.monsters || []).filter(m => {
        if (monsterCat !== 'All' && m.category !== monsterCat) return false;
        if (q && !m.name.toLowerCase().includes(q) && !m.id.toLowerCase().includes(q)) return false;
        return true;
      });
      const listHtml = filtered.length ? filtered.map(m => {
        const on = activeBrush.type === 'monster' && activeBrush.id === m.id;
        return `<button type="button" class="sb-unit-row sb-unit-pick sb-mon-pick ${on ? 'is-selected' : ''}" data-sb-monster="${escape(m.id)}">
          ${portraitHtml({ team: 'monsters', content: m.id, name: m.name })}
          <div class="sb-unit-meta">
            <strong>${escape(m.name)}${m.token_size > 1 ? ` <em class="sb-large-tag">${m.token_size}×${m.token_size}</em>` : ''}</strong>
            <small>HP ${escape(m.max_hp)} · AC ${escape(m.ac)} · ${escape(m.category)}${m.fly ? ' · Fly' : ''}</small>
          </div>
        </button>`;
      }).join('') : '<p class="sb-empty-hint">No monsters match that filter.</p>';

      body.innerHTML = `
        <div class="sb-mon-controls">
          <input type="search" id="sb-mon-search" class="sb-input" placeholder="Search 36 SRD monsters…" value="${escape(monsterQuery)}">
          <div class="sb-cat-row">
            ${cats.map(c => `<button type="button" class="sb-cat-pill ${monsterCat === c ? 'is-active' : ''}" data-sb-mon-cat="${escape(c)}">${escape(c)}</button>`).join('')}
          </div>
        </div>
        <div class="sb-unit-list">${listHtml}</div>
      `;
    }
  }

  function renderGrid() {
    const grid = $('sb-grid');
    if (!grid || !map) return;
    const w = mapWidth(), h = mapHeight();
    grid.style.setProperty('--sb-cols', String(w));
    grid.style.setProperty('--sb-rows', String(h));

    // Pre-index props, chasms, heroes, monsters
    const chasmSet = new Set((map.scene?.chasm || []).map(c => `${c[0]},${c[1]}`));
    const propMap = new Map();
    for (const p of map.scene?.props || []) {
      propMap.set(`${p.x},${p.y}`, p);
    }
    const heroMap = new Map();
    for (const u of map.heroes || []) {
      heroMap.set(`${u.x},${u.y}`, u);
    }
    const monOrigin = new Map();
    const monSub = new Set();
    for (const m of map.monsters || []) {
      monOrigin.set(`${m.x},${m.y}`, m);
      const sz = monsterInfo(m.content)?.token_size || 1;
      if (sz > 1) {
        for (const [cx, cy] of monsterFootprint(m.content, m.x, m.y)) {
          if (cx !== m.x || cy !== m.y) monSub.add(`${cx},${cy}`);
        }
      }
    }

    const parts = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const key = `${x},${y}`;
        const ch = cellAt(x, y);
        const isCh = chasmSet.has(key);
        const tileCls = isCh ? 'tile-chasm'
          : ch === 'H' ? 'tile-wall'
          : ch === 'T' ? 'tile-tree'
          : ch === 'd' ? 'tile-dim'
          : ch === 'D' ? 'tile-dark'
          : 'tile-floor';
        const hi = highlightCell && highlightCell.x === x && highlightCell.y === y ? ' is-highlight' : '';
        const subCls = monSub.has(key) ? ' is-large-part' : '';
        const prop = propMap.get(key);
        const hero = heroMap.get(key);
        const mon = monOrigin.get(key);

        let inner = '';
        if (prop) {
          const pi = propInfo(prop.kind);
          inner += `<span class="sb-cell-prop" title="${escape(pi?.label || prop.kind)}">${escape(pi?.icon || '◆')}</span>`;
        } else if (ch === 'T') {
          inner += '<span class="sb-cell-tree" aria-hidden="true">🌳</span>';
        }
        if (hero) {
          const hd = heroDisplayForEntry(hero);
          inner += `<span class="sb-token sb-token-hero" title="${escape(`${hd.name} (${hd.sub}) at ${cellLabel(x, y)}`)}">${portraitHtml({ team: 'heroes', base_id: hd.model, name: hd.name })}<i class="sb-tok-tag">${escape(hd.name.slice(0, 6))}</i></span>`;
        } else if (mon) {
          const mi = monsterInfo(mon.content);
          const sz = mi?.token_size || 1;
          inner += `<span class="sb-token sb-token-mon ${sz > 1 ? 'is-large' : ''}" title="${escape(`${mi?.name || mon.content} at ${cellLabel(x, y)}`)}">${portraitHtml({ team: 'monsters', content: mon.content, name: mi?.name || mon.content })}<i class="sb-tok-tag">${escape((mi?.name || mon.content).slice(0, 6))}${sz > 1 ? ' 2×2' : ''}</i></span>`;
        }
        parts.push(`<div class="sb-cell ${tileCls}${hi}${subCls}" data-x="${x}" data-y="${y}" role="gridcell" aria-label="${escape(cellLabel(x, y))}">${inner}</div>`);
      }
    }
    grid.innerHTML = parts.join('');
    updateHoverPreview();
  }

  function updateHoverPreview() {
    const grid = $('sb-grid');
    if (!grid) return;
    for (const el of grid.querySelectorAll('.is-preview-ok, .is-preview-bad')) {
      el.classList.remove('is-preview-ok', 'is-preview-bad');
    }
    const coordEl = $('sb-hover-coord');
    if (!hoverCell || !map) {
      if (coordEl) coordEl.textContent = 'Hover a square';
      return;
    }
    const { x, y } = hoverCell;
    if (coordEl) coordEl.textContent = `Square ${cellLabel(x, y)} (${x}, ${y})`;
    if (activeBrush.type === 'monster') {
      const ok = canPlaceMonsterAt(activeBrush.id, x, y);
      const cls = ok ? 'is-preview-ok' : 'is-preview-bad';
      for (const [cx, cy] of monsterFootprint(activeBrush.id, x, y)) {
        grid.querySelector(`.sb-cell[data-x="${cx}"][data-y="${cy}"]`)?.classList.add(cls);
      }
    } else if (activeBrush.type === 'hero' || activeBrush.type === 'custom_hero') {
      const ok = '.dD'.includes(cellAt(x, y)) && !monsterCovering(x, y);
      grid.querySelector(`.sb-cell[data-x="${x}"][data-y="${y}"]`)?.classList.add(ok ? 'is-preview-ok' : 'is-preview-bad');
    }
  }

  function renderRoster() {
    const list = $('sb-roster-list');
    const cnt = $('sb-roster-count');
    if (!list || !map) return;
    const hc = map.heroes.length, mc = map.monsters.length;
    if (cnt) cnt.textContent = `${hc} H · ${mc} M`;
    if (!hc && !mc) {
      list.innerHTML = '<p class="sb-empty-hint">Switch to the Heroes or Monsters tab and click any floor square to place creatures.</p>';
      return;
    }
    const heroRows = map.heroes.map((h, i) => {
      const hd = heroDisplayForEntry(h);
      return `<div class="sb-placed-row is-hero" data-sb-focus-x="${escape(h.x)}" data-sb-focus-y="${escape(h.y)}">
        <span class="sb-placed-name">${escape(hd.name)} <small>${escape(hd.sub)}</small></span>
        <span class="sb-placed-coord">${escape(cellLabel(h.x, h.y))}</span>
        <button type="button" class="party-tool-btn danger" data-sb-rm-hero="${i}" aria-label="Remove ${escape(hd.name)}">×</button>
      </div>`;
    });
    const monRows = map.monsters.map((m, i) => {
      const mi = monsterInfo(m.content);
      return `<div class="sb-placed-row is-monster" data-sb-focus-x="${escape(m.x)}" data-sb-focus-y="${escape(m.y)}">
        <span class="sb-placed-name">${escape(mi?.name || m.content)}${mi?.token_size > 1 ? ' <small>2×2</small>' : ''}</span>
        <span class="sb-placed-coord">${escape(cellLabel(m.x, m.y))}</span>
        <button type="button" class="party-tool-btn danger" data-sb-rm-mon="${i}" aria-label="Remove ${escape(mi?.name || m.content)}">×</button>
      </div>`;
    });
    list.innerHTML = [...heroRows, ...monRows].join('');
  }

  function renderLibrary() {
    const el = $('sb-saved-list');
    if (!el) return;
    if (!savedMaps.length) {
      el.innerHTML = '<p class="sb-empty-hint">No saved maps yet. Click <strong>💾 Save</strong> to store this battlefield in your browser.</p>';
      return;
    }
    el.innerHTML = savedMaps.map(m => {
      const active = m.id === activeMapId;
      const dims = `${m.rows[0]?.length || 0}×${m.rows.length}`;
      const counts = `${(m.heroes || []).length}H / ${(m.monsters || []).length}M`;
      return `<div class="sb-saved-row ${active ? 'is-active' : ''}">
        <button type="button" class="sb-saved-load" data-sb-load="${escape(m.id)}">
          <strong>${escape(m.name)}</strong>
          <small>${escape(dims)} · ${escape(counts)} · ${escape(m.theme || 'ossuary')}</small>
        </button>
        <button type="button" class="party-tool-btn danger" data-sb-del-map="${escape(m.id)}" title="Delete saved map" aria-label="Delete ${escape(m.name)}">×</button>
      </div>`;
    }).join('');
  }

  function renderValidation() {
    const el = $('sb-validation');
    if (!el) return;
    const v = validateLocal();
    if (launchError) {
      el.className = 'sb-validation is-error';
      el.textContent = `⚠ ${launchError}`;
    } else if (!v.ok) {
      el.className = 'sb-validation is-warn';
      el.textContent = `• ${v.issues[0]}`;
    } else {
      el.className = 'sb-validation is-ok';
      el.textContent = `✓ Ready (${mapWidth()}×${mapHeight()}, ${map.heroes.length} ${map.heroes.length === 1 ? 'hero' : 'heroes'} vs ${map.monsters.length} ${map.monsters.length === 1 ? 'monster' : 'monsters'})`;
    }
    renderPlayBar();
  }

  function renderPlayBar() {
    const btn = $('sb-play-btn');
    if (!btn) return;
    const v = validateLocal();
    btn.disabled = launching || !v.ok;
    btn.textContent = launching ? 'Launching 3D battlefield…' : '⚔ Play Map in 3D →';
    const mc = $('sb-monster-control');
    if (mc) mc.value = monsterControl;
    const ma = $('sb-monster-ai');
    if (ma) ma.value = monsterAi;
  }

  function renderAll() {
    renderToolbarValues();
    renderPalette();
    renderGrid();
    renderRoster();
    renderLibrary();
    renderValidation();
    refreshHomeBadge();
  }

  // --- Events ----------------------------------------------------------------
  function bindEvents() {
    const root = $('sandbox-step');
    if (!root) return;

    $('sb-map-name')?.addEventListener('input', e => {
      if (!map) return;
      map.name = e.target.value;
      dirty = true;
      launchError = '';
      renderTopStatus();
      renderValidation();
    });

    $('sb-resize-btn')?.addEventListener('click', () => {
      resizeMap($('sb-width')?.value, $('sb-height')?.value);
    });

    $('sb-theme')?.addEventListener('change', e => {
      if (!map) return;
      pushUndo();
      map.theme = e.target.value;
      window.FFGame?.previewTheme?.(map.theme);
      renderTopStatus();
    });

    $('sb-template')?.addEventListener('change', e => {
      const val = e.target.value;
      e.target.value = '';
      if (!val) return;
      pushUndo();
      activeMapId = null;
      if (val === '__blank__') {
        map = makeBlankMap(14, 10, map?.theme || 'ossuary');
      } else {
        const tpl = catalog?.templates?.find(t => t.id === val);
        if (tpl) map = mapFromTemplate(tpl);
      }
      window.FFGame?.previewTheme?.(map.theme);
      renderAll();
      flashToast(`Loaded ${map.name}`);
    });

    $('sb-undo-btn')?.addEventListener('click', () => doUndo());
    $('sb-redo-btn')?.addEventListener('click', () => doRedo());
    $('sb-border-btn')?.addEventListener('click', () => fillBorderWalls());
    $('sb-clear-units-btn')?.addEventListener('click', () => clearEntities());
    $('sb-save-btn')?.addEventListener('click', () => saveCurrentMap({ asCopy: false }));
    $('sb-save-copy-btn')?.addEventListener('click', () => saveCurrentMap({ asCopy: true }));
    $('sb-export-btn')?.addEventListener('click', () => exportCurrentMap());
    $('sb-import-btn')?.addEventListener('click', () => $('sb-import-file')?.click());
    $('sb-import-file')?.addEventListener('change', e => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (f) importMapFile(f);
    });

    $('sb-monster-control')?.addEventListener('change', e => {
      monsterControl = e.target.value === 'manual' ? 'manual' : 'ai';
    });
    $('sb-monster-ai')?.addEventListener('change', e => {
      monsterAi = e.target.value;
      window.FFGame?.setMonsterAi?.(monsterAi);
    });
    $('sb-play-btn')?.addEventListener('click', () => playCurrentMap());

    // Palette tabs
    root.querySelector('.sb-palette-tabs')?.addEventListener('click', e => {
      const tab = e.target.closest('[data-sb-tab]');
      if (!tab) return;
      paletteTab = tab.dataset.sbTab;
      renderPalette();
    });

    // Palette interactions
    $('sb-palette-body')?.addEventListener('click', e => {
      if (e.target.closest('#sb-create-hero-btn')) {
        window.FFGame?.openBuilder?.({ mode: 'create' }, savedId => {
          if (savedId) {
            paletteTab = 'heroes';
            activeBrush = { type: 'custom_hero', id: savedId };
          }
          renderAll();
        });
        return;
      }
      const editBtn = e.target.closest('[data-sb-hero-edit]');
      if (editBtn) {
        window.FFGame?.openBuilder?.({ mode: 'edit', heroId: editBtn.dataset.sbHeroEdit }, () => renderAll());
        return;
      }
      const lvupBtn = e.target.closest('[data-sb-hero-lvup]');
      if (lvupBtn) {
        window.FFGame?.openBuilder?.({ mode: 'levelup', heroId: lvupBtn.dataset.sbHeroLvup }, () => renderAll());
        return;
      }
      const delBtn = e.target.closest('[data-sb-hero-del]');
      if (delBtn) {
        const sid = delBtn.dataset.sbHeroDel;
        window.FFGame?.deleteSavedHero?.(sid);
        if (activeBrush.type === 'custom_hero' && activeBrush.id === sid) {
          activeBrush = { type: 'tile', id: 'H' };
        }
        renderAll();
        return;
      }
      const toolBtn = e.target.closest('[data-sb-brush-kind]');
      if (toolBtn) {
        const kind = toolBtn.dataset.sbBrushKind;
        const id = toolBtn.dataset.sbBrushId;
        activeBrush = kind === 'tile' ? { type: 'tile', id }
          : kind === 'chasm' ? { type: 'chasm' }
          : kind === 'erase' ? { type: 'erase' }
          : { type: 'prop', id };
        renderPalette();
        updateHoverPreview();
        return;
      }
      const chBtn = e.target.closest('[data-sb-custom-hero]');
      if (chBtn) {
        activeBrush = { type: 'custom_hero', id: chBtn.dataset.sbCustomHero };
        renderPalette();
        updateHoverPreview();
        return;
      }
      const hBtn = e.target.closest('[data-sb-hero-key]');
      if (hBtn) {
        const key = hBtn.dataset.sbHeroKey;
        const sheetId = heroLevelPick[key] || hBtn.dataset.sbHeroSheet;
        activeBrush = { type: 'hero', heroKey: key, sheetId };
        renderPalette();
        updateHoverPreview();
        return;
      }
      const mBtn = e.target.closest('[data-sb-monster]');
      if (mBtn) {
        activeBrush = { type: 'monster', id: mBtn.dataset.sbMonster };
        renderPalette();
        updateHoverPreview();
        return;
      }
      const catBtn = e.target.closest('[data-sb-mon-cat]');
      if (catBtn) {
        monsterCat = catBtn.dataset.sbMonCat;
        renderPalette();
      }
    });

    $('sb-palette-body')?.addEventListener('change', e => {
      const lvSel = e.target.closest('[data-sb-hero-lv]');
      if (lvSel) {
        const key = lvSel.dataset.sbHeroLv;
        const sheetId = lvSel.value;
        heroLevelPick[key] = sheetId;
        activeBrush = { type: 'hero', heroKey: key, sheetId };
        // Also update that hero if already placed on the map
        const idx = (map?.heroes || []).findIndex(h => heroInfoBySheet(h.id)?.hero?.key === key);
        if (idx >= 0) {
          pushUndo();
          map.heroes[idx].id = sheetId;
        }
        renderAll();
      }
    });

    $('sb-palette-body')?.addEventListener('input', e => {
      if (e.target.id === 'sb-mon-search') {
        monsterQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderPalette();
        const next = $('sb-mon-search');
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch {}
        }
      }
    });

    // Map grid painting
    const grid = $('sb-grid');
    grid?.addEventListener('contextmenu', e => e.preventDefault());
    // After the grid is redrawn the event target may be gone, so cells come from the position.
    const cellUnder = e => {
      const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#sb-grid .sb-cell');
      return cell ? { x: Number(cell.dataset.x), y: Number(cell.dataset.y) } : null;
    };
    const paintAt = (at, isDrag) => {
      if (applyBrush(at.x, at.y, { isDrag, forceErase: paintButton === 2 })) {
        renderGrid();
        renderRoster();
        if (!isDrag) renderPalette();
        renderTopStatus();
      }
      renderValidation();
    };
    let pointerType = 'mouse'; // some browsers leave it out of click events
    const scrollsMap = () => pointerType === 'touch' && !touchDraws;
    grid?.addEventListener('pointerdown', e => {
      pointerType = e.pointerType;
      const at = cellUnder(e);
      if (!at || scrollsMap()) return;
      e.preventDefault();
      grid.setPointerCapture?.(e.pointerId);
      painting = true;
      strokeSaved = false;
      paintButton = e.button;
      hoverCell = at;
      paintAt(at, false);
    });
    grid?.addEventListener('click', e => {
      // A tap while dragging scrolls the map; other clicks were handled on pointerdown.
      const at = scrollsMap() && cellUnder(e);
      if (!at) return;
      strokeSaved = false;
      paintButton = 0;
      hoverCell = at;
      paintAt(at, false);
    });
    grid?.addEventListener('pointermove', e => {
      const at = cellUnder(e);
      if (!at || (e.pointerType === 'touch' && !touchDraws) || (hoverCell && hoverCell.x === at.x && hoverCell.y === at.y)) return;
      hoverCell = at;
      if (painting) paintAt(at, true);
      updateHoverPreview();
    });
    grid?.addEventListener('pointerleave', () => {
      hoverCell = null;
      updateHoverPreview();
    });
    window.addEventListener('pointerup', () => { painting = false; });
    window.addEventListener('pointercancel', () => { painting = false; });
    $('sb-drag-btn')?.addEventListener('click', () => { touchDraws = !touchDraws; renderTouchBar(); });
    $('sb-erase-btn')?.addEventListener('click', () => {
      if (activeBrush.type === 'erase') activeBrush = lastBrush || { type: 'tile', id: 'H' };
      else { lastBrush = activeBrush; activeBrush = { type: 'erase' }; }
      renderPalette();
    });
    $('sb-undo-touch-btn')?.addEventListener('click', () => doUndo());

    // Roster list actions
    $('sb-roster-list')?.addEventListener('click', e => {
      const rmH = e.target.closest('[data-sb-rm-hero]');
      if (rmH) {
        pushUndo();
        map.heroes.splice(Number(rmH.dataset.sbRmHero), 1);
        renderAll();
        return;
      }
      const rmM = e.target.closest('[data-sb-rm-mon]');
      if (rmM) {
        pushUndo();
        map.monsters.splice(Number(rmM.dataset.sbRmMon), 1);
        renderAll();
        return;
      }
      const row = e.target.closest('[data-sb-focus-x]');
      if (row) {
        highlightCell = { x: Number(row.dataset.sbFocusX), y: Number(row.dataset.sbFocusY) };
        renderGrid();
        window.setTimeout(() => { highlightCell = null; renderGrid(); }, 1100);
      }
    });

    // Saved maps list actions
    $('sb-saved-list')?.addEventListener('click', e => {
      const del = e.target.closest('[data-sb-del-map]');
      if (del) {
        deleteSavedMapById(del.dataset.sbDelMap);
        return;
      }
      const load = e.target.closest('[data-sb-load]');
      if (load) {
        loadSavedMapById(load.dataset.sbLoad);
      }
    });

    // Undo/Redo keyboard shortcuts while Sandbox is visible
    document.addEventListener('keydown', e => {
      if ($('sandbox-step')?.hidden || $('builder-dialog')?.open) return;
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) doRedo();
        else doUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        doRedo();
      }
    });
  }

  // --- Initialization --------------------------------------------------------
  async function ensureCatalog() {
    if (catalog) return catalog;
    if (catalogLoading) return null;
    catalogLoading = true;
    try {
      const res = await fetch('./api/sandbox/catalog', {
        credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('Could not load Sandbox catalog.');
      catalog = await res.json();
      for (const h of catalog.heroes || []) {
        heroLevelPick[h.key] = h.default_sheet;
      }
      return catalog;
    } finally {
      catalogLoading = false;
    }
  }

  async function onOpen() {
    monsterAi = window.FFGame?.getMonsterAi?.() || monsterAi;
    const root = $('sandbox-step');
    if (!initialized && root) {
      root.innerHTML = '<p class="loading-label">Loading Sandbox Map Studio…</p>';
    }
    try {
      await ensureCatalog();
      await window.FFGame?.ensureSession?.();
    } catch (err) {
      if (root) root.innerHTML = `<p class="loading-label">${escape(err?.message || 'Could not load Sandbox.')}</p>`;
      return;
    }
    if (!initialized) {
      buildShell();
      initialized = true;
    }
    if (!map) {
      if (savedMaps.length) {
        loadSavedMapById(savedMaps[0].id);
        return;
      }
      const tpl = catalog?.templates?.[0];
      map = tpl ? mapFromTemplate(tpl) : makeBlankMap(14, 10, 'ossuary');
      activeMapId = null;
      dirty = false;
    }
    window.FFGame?.previewTheme?.(map.theme);
    renderAll();
  }

  savedMaps = loadSavedMaps();
  window.FFGame?.onSavedHeroesChange?.(() => {
    refreshHomeBadge();
    if (initialized && !$('sandbox-step')?.hidden) {
      renderPalette();
      renderGrid();
      renderRoster();
    }
  });
  refreshHomeBadge();

  window.FFSandbox = {
    onOpen,
    refreshHomeBadge,
    getMap: () => (map ? clone(map) : null),
    getSavedMaps: () => clone(savedMaps),
    saveCurrentMap,
    playCurrentMap,
    _helpers: {
      readMap, cleanName, fillBorderWalls, doUndo,
      setMap: raw => { map = readMap(raw); undoStack = []; },
      stroke: (brush, cells) => { activeBrush = brush; strokeSaved = false; cells.forEach(([x, y], i) => applyBrush(x, y, { isDrag: i > 0 })); },
    },
  };
})();
