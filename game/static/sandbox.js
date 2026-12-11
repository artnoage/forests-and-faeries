/* Forests and Faeries — Sandbox Craftsman's Table
 * Integrated with the live game engine, EmberScene 3D viewer, Character Builder,
 * and /api/sandbox/* endpoints. Strict CSP: zero inline styles, zero eval. */

(function () {
  "use strict";

  const RELEASE_VER = document.documentElement?.dataset?.release || "dev";
  function uiUrl(path) {
    const clean = path.startsWith("./") ? path : "./" + path.replace(/^\/+/, "");
    return RELEASE_VER && RELEASE_VER !== "dev"
      ? clean + "?v=" + encodeURIComponent(RELEASE_VER)
      : clean;
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  // =========================================================================
  // CONSTANTS & THEME PALETTES
  // =========================================================================
  const STORAGE_KEY = "ff-sandbox-maps-v1";
  const MAX_SAVED = 24;
  const MAX_UNDO = 48;
  const LIMITS = {
    min_width: 6, max_width: 24,
    min_height: 6, max_height: 20,
    max_heroes: 6, max_creatures: 24,
    max_props: 48, max_chasm: 96
  };

  const THEMES = {
    woodland:    { label: "Woodland",    fullLabel: "Woodland Glade",    floorA: [96, 122, 66], floorB: [64, 88, 44], floorC: [118, 134, 74], wallTop: "#6d6552", wallSide: "#3f3a2e", wallHi: "#8e846c", chasmBg: "#0a130c", chasmRim: "#354428", chasmGlow: null, edge: "roots",  fireRgb: "246, 198, 88",  cardBg: "#08150e" },
    ossuary:     { label: "Ossuary",     fullLabel: "Ancient Ossuary",   floorA: [114, 104, 86], floorB: [88, 80, 66], floorC: [128, 118, 98], wallTop: "#837864", wallSide: "#494235", wallHi: "#a69a82", chasmBg: "#090c0f", chasmRim: "#3d372c", chasmGlow: null, edge: "rubble", fireRgb: "245, 184, 76",  cardBg: "#0c1013" },
    catacombs:   { label: "Catacombs",   fullLabel: "Drowned Catacombs", floorA: [88, 98, 74],  floorB: [64, 74, 56], floorC: [96, 112, 84],  wallTop: "#626b52", wallSide: "#373e2e", wallHi: "#7e886b", chasmBg: "#0b1a19", chasmRim: "#334235", chasmGlow: "rgba(72,148,140,0.24)", edge: "moss",   fireRgb: "242, 184, 80",  cardBg: "#0c110f" },
    crucible:    { label: "Crucible",    fullLabel: "Cinder Crucible",   floorA: [78, 56, 46],  floorB: [50, 34, 28], floorC: [94, 62, 46],   wallTop: "#5c4237", wallSide: "#31201a", wallHi: "#7f5a4a", chasmBg: "#1b0b07", chasmRim: "#4d281b", chasmGlow: "rgba(238,102,34,0.44)", edge: "embers", fireRgb: "255, 155, 66",  cardBg: "#150a09" },
    sanctum:     { label: "Sanctum",     fullLabel: "Twilight Sanctum",  floorA: [74, 72, 108], floorB: [54, 52, 84], floorC: [92, 84, 128],  wallTop: "#504770", wallSide: "#292340", wallHi: "#706598", chasmBg: "#090714", chasmRim: "#342c52", chasmGlow: "rgba(154,114,224,0.24)", edge: "rubble", fireRgb: "216, 168, 255", cardBg: "#0a0915" },
    caverns:     { label: "Caverns",     fullLabel: "Deep Caverns",      floorA: [74, 100, 118], floorB: [52, 74, 90], floorC: [88, 116, 134], wallTop: "#506a7d", wallSide: "#293c4a", wallHi: "#6f8da3", chasmBg: "#071018", chasmRim: "#294050", chasmGlow: "rgba(92,186,214,0.22)", edge: "scree",  fireRgb: "157, 232, 248", cardBg: "#08121a" },
    reliquary:   { label: "Reliquary",   fullLabel: "Dusk Reliquary",    floorA: [74, 82, 94],  floorB: [54, 60, 70], floorC: [88, 96, 108],  wallTop: "#615b50", wallSide: "#36322c", wallHi: "#82796a", chasmBg: "#07090d", chasmRim: "#323740", chasmGlow: null, edge: "rubble", fireRgb: "245, 196, 98",  cardBg: "#0c0d16" },
    forged_hall: { label: "Forged Hall", fullLabel: "Forged Hall",       floorA: [112, 104, 88], floorB: [88, 82, 68], floorC: [126, 118, 98], wallTop: "#7d725f", wallSide: "#474034", wallHi: "#9e917a", chasmBg: "#0a0e12", chasmRim: "#3d3930", chasmGlow: null, edge: "rubble", fireRgb: "245, 173, 78",  cardBg: "#0d1114" },
    winter:      { label: "Winter Wood", fullLabel: "Winter Wood",       floorA: [176, 194, 214], floorB: [122, 146, 174], floorC: [208, 222, 236], wallTop: "#b8cce0", wallSide: "#586d85", wallHi: "#dce8f4", chasmBg: "#050b14", chasmRim: "#3e5773", chasmGlow: "rgba(116,174,224,0.22)", edge: "snow", fireRgb: "255, 180, 76", cardBg: "#0b131f" },
    frost:       { label: "Frozen Pass", fullLabel: "Frozen Pass",       floorA: [104, 118, 134], floorB: [74, 88, 106], floorC: [164, 184, 204], wallTop: "#9ab0c6", wallSide: "#414e5e", wallHi: "#d0e0f0", chasmBg: "#050a14", chasmRim: "#354962", chasmGlow: "rgba(110,168,218,0.24)", edge: "frost", fireRgb: "255, 180, 76", cardBg: "#0d141e" }
  };

  const DEFAULT_PROP_LIGHT = {
    brazier: { bright_ft: 20, dim_ft: 20 },
    kiln: { bright_ft: 20, dim_ft: 20 },
    lantern_post: { bright_ft: 30, dim_ft: 30 }
  };
  const LIGHT_PROPS = new Set(["brazier", "lantern_post", "kiln"]);
  const ROTATABLE_PROPS = new Set(["lantern_post", "sarcophagus", "table", "crate", "shelf", "bench", "bell", "kiln", "ore_vein", "water_lock", "rug"]);
  const FACING_ORDER = ["s", "w", "n", "e"];
  const FACING_TO_TURN = { s: 0, e: 1, n: 2, w: 3 };
  const FACING_LABEL = { s: "south", w: "west", n: "north", e: "east" };

  const PAINT_TILES = [
    { id: ".", name: "Bright floor", sub: "Walkable ground", sw: "sw-floor", kind: "tile" },
    { id: "d", name: "Dim light", sub: "Soft twilight", sw: "sw-dim", kind: "tile" },
    { id: "D", name: "Darkness", sub: "Deep shadow", sw: "sw-dark", kind: "tile" },
    { id: "H", name: "Stone wall", sub: "Merged masonry", sw: "sw-wall", kind: "tile" },
    { id: "T", name: "Forest tree", sub: "Oak canopy", sw: "sw-tree", kind: "tile" },
    { id: "chasm", name: "Chasm", sub: "You can shoot across, but not walk", sw: "sw-chasm", kind: "chasm" }
  ];

  const PROP_META = {
    pillar:       { label: "Pillar",       note: "Carved column" },
    brazier:      { label: "Brazier",      note: "Firelight", lights: true },
    lantern_post: { label: "Lantern post", note: "Warm post light", lights: true },
    altar:        { label: "Altar",        note: "Stone shrine" },
    sarcophagus:  { label: "Sarcophagus",  note: "Crypt tomb" },
    table:        { label: "Table",        note: "Timber desk" },
    crate:        { label: "Crate",        note: "Supply box" },
    barrel:       { label: "Barrel",       note: "Oak cask" },
    shelf:        { label: "Bookcase",     note: "Tall shelf" },
    bench:        { label: "Bench",        note: "Timber pew" },
    bell:         { label: "Bell",         note: "Bronze chime" },
    kiln:         { label: "Kiln",         note: "Glowing furnace", lights: true },
    ore_vein:     { label: "Ore vein",     note: "Crystal seam" },
    water_lock:   { label: "Water lock",   note: "Canal gate" },
    rug:          { label: "Floor rug",    note: "Walkable weave", floor: true }
  };

  const CLASS_MODEL = {
    fighter: "guy", barbarian: "chruna", cleric: "elion", wizard: "ilyra",
    sorcerer: "curogana", bard: "vesper", rogue: "naniya", druid: "iak",
    paladin: "sera", monk: "kahiko", warlock: "cassian", ranger: "rowan"
  };
  const MONSTER_ALIAS = { goblin_warrior: "goblin", goblin_minion: "goblin" };
  const CAT_STAGE = {
    Undead: "stage-undead", Beasts: "stage-beasts", Goblinoids: "stage-goblinoids",
    Fey: "stage-fey", Constructs: "stage-constructs", Monsters: "stage-monsters"
  };

  // =========================================================================
  // LIVE GAME HOST
  // =========================================================================
  const host = {
    async loadCatalog() {
      const [catRes, bundleRes, bustImg, propImg] = await Promise.all([
        fetch("./api/sandbox/catalog", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } }),
        fetch(uiUrl("ui/maps.json"), { credentials: "same-origin", headers: { Accept: "application/json" } }),
        loadImage(uiUrl("ui/busts.webp")),
        loadImage(uiUrl("ui/props.webp"))
      ]);
      if (!catRes.ok) throw new Error("Could not load Sandbox catalog.");
      const cat = await catRes.json();
      const bundle = bundleRes && bundleRes.ok ? await bundleRes.json() : null;

      const mapsList = (bundle && Array.isArray(bundle.maps) ? bundle.maps : []).map((entry) => ({
        id: entry.id,
        story: entry.story || "",
        previewSrc: uiUrl(entry.preview || ("ui/" + entry.id + ".webp")),
        map: entry.map
      }));

      return {
        catalog: cat,
        readyMaps: mapsList,
        bustAtlas: bundle?.busts && bustImg ? { meta: bundle.busts, img: bustImg } : null,
        propAtlas: bundle?.props && propImg ? { meta: bundle.props, img: propImg } : null
      };
    },

    async play(mapPayload) {
      if (launching) return false;
      launching = true;
      setPlayButtonsBusy(true);
      try {
        await window.FFGame?.ensureSession?.();
        const apiMap = buildApiMapPayload(mapPayload);
        const res = await window.FFGame.launchSandbox({
          map: apiMap,
          monster_control: monsterControl,
          monster_ai: monsterAi,
          quick_start: true
        });
        if (!res?.ok) {
          showSandboxError(res?.error || "Could not start this map.");
          return false;
        }
        return true;
      } catch (err) {
        showSandboxError(err?.message || "Could not start this map.");
        return false;
      } finally {
        launching = false;
        setPlayButtonsBusy(false);
      }
    },

    preview3d(mapPayload, container) {
      container.replaceChildren();
      const EmberScene = window.EmberScene;
      if (!EmberScene || typeof EmberScene.createViewer !== "function") {
        const c = el("canvas", { className: "shared-canvas", "aria-label": mapPayload.name + " board preview" });
        container.appendChild(c);
        requestAnimationFrame(() => renderBoardPreview(c, mapPayload));
        return {
          note: "3D WebGL is unavailable in this browser — showing painted 2D board.",
          update(nextMap) { renderBoardPreview(c, nextMap); },
          cleanup() {}
        };
      }

      let disposed = false;
      let viewer = null;
      let throttleTimer = 0;
      let lastPushMs = 0;
      let queuedMap = null;
      let resizeObserver = null;

      function pushState(targetMap) {
        if (disposed || !viewer) return;
        const previewState = buildViewerState(targetMap);
        if (typeof EmberScene.prepareAssets === "function") {
          const resolve = EmberScene.resolveCastKey;
          const keys = typeof resolve === "function"
            ? Array.from(new Set(previewState.units.map((u) => resolve(u)).filter(Boolean)))
            : [];
          if (keys.length) EmberScene.prepareAssets({ keys }).catch(() => {});
        }
        viewer.update(previewState, { biome: targetMap.theme, snap: true, busy: false, ordered: true });
        viewer.resize?.();
      }

      viewer = EmberScene.createViewer({
        container,
        idleAnimation: false,
        setting: document.getElementById("setting-select")?.value,
        onCell() {},
        onHover() {},
        onCameraChange() {},
        onReady() {},
        onUnavailable() {
          if (disposed) return;
          container.replaceChildren();
          const c = el("canvas", { className: "shared-canvas", "aria-label": mapPayload.name + " board preview" });
          container.appendChild(c);
          requestAnimationFrame(() => renderBoardPreview(c, queuedMap || mapPayload));
        }
      });

      pushState(mapPayload);
      lastPushMs = performance.now();

      if (typeof ResizeObserver === "function") {
        resizeObserver = new ResizeObserver(() => {
          if (!disposed && viewer) viewer.resize?.();
        });
        resizeObserver.observe(container);
      }

      return {
        note: "Drag to orbit · Scroll or pinch to zoom · Live 3D tabletop",
        update(nextMap) {
          if (disposed || !viewer) return;
          queuedMap = nextMap;
          const elapsed = performance.now() - lastPushMs;
          if (elapsed >= 250) {
            clearTimeout(throttleTimer);
            throttleTimer = 0;
            lastPushMs = performance.now();
            pushState(queuedMap);
            queuedMap = null;
          } else if (!throttleTimer) {
            throttleTimer = setTimeout(() => {
              throttleTimer = 0;
              if (disposed || !queuedMap) return;
              lastPushMs = performance.now();
              pushState(queuedMap);
              queuedMap = null;
            }, 250 - elapsed);
          }
        },
        cleanup() {
          disposed = true;
          clearTimeout(throttleTimer);
          throttleTimer = 0;
          queuedMap = null;
          resizeObserver?.disconnect();
          resizeObserver = null;
          try { viewer?.dispose?.(); } catch (_e) {}
          viewer = null;
          container.replaceChildren();
        }
      };
    },

    customHeroes() {
      const saved = window.FFGame?.getSavedHeroes?.() || [];
      return saved.map((entry) => {
        const rec = entry.recipe || {};
        const clsRaw = String(rec.class_id || "fighter");
        const clsLabel = clsRaw.charAt(0).toUpperCase() + clsRaw.slice(1);
        const mk = CLASS_MODEL[clsRaw.toLowerCase()] || rec.model_key || "guy";
        const lv = Number(rec.level || 1);
        return {
          key: "saved:" + entry.id,
          savedId: entry.id,
          isCustom: true,
          name: rec.name || "Custom Hero",
          class_label: clsLabel,
          model_key: mk,
          default_sheet: "saved:" + entry.id,
          levels: [{ level: lv, sheet_id: "saved:" + entry.id }],
          recipe: rec
        };
      });
    },

    openHeroBuilder(opts) {
      window.FFGame?.openBuilder?.(opts || { mode: "create" }, () => {
        if (initialized && activeMode === "editor") {
          renderDrawer();
          renderBoard();
        }
        refreshHomeBadge();
      });
    }
  };

  // =========================================================================
  // STATE & DOM REFERENCES
  // =========================================================================
  let initialized = false;
  let loadPromise = null;
  let catalog = null;
  let readyMaps = [];
  const readyMapsById = new Map();
  let bustAtlas = null;
  let propAtlas = null;
  let savedMaps = [];

  let activeMode = "gallery"; // "gallery" | "editor" | "shared"
  let map = null;
  let activeSavedId = null;
  let sourceReadyId = null;
  let editedSinceOpen = false;
  let sharedMapCandidate = null;
  let firstActionDone = false;
  let launching = false;
  let monsterControl = "ai";
  let monsterAi = "tactical";

  let undoStack = [];
  let redoStack = [];
  let activeTool = "paint";
  let activeBrush = { type: "tile", id: "H" };
  let brushSize = 1;
  let propFacing = "s";
  let monsterCategory = "All";
  let monsterSearch = "";
  const heroLevelSelection = {};
  let recentPicks = [];

  let selectedPiece = null;
  let pendingMovePiece = null;
  let grabDrag = null;
  let kbCursor = null;

  let cellPx = 42;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let displayRotated = false;
  let userRotationOverride = null;
  let sheetOffsetY = 0;
  let sheetTargetY = 0;

  let hoverCell = null;
  let isPainting = false;
  let paintErase = false;
  let lastPaintCell = null;
  let rectDrag = null;
  let isPanning = false;
  let spaceHeld = false;
  let panStart = null;
  let resizeDrag = null;
  let drawerDragBrush = null;
  const activeTouches = new Map();
  let pinchState = null;

  let staticCache = null;
  let lightMaskCanvas = null;
  let blurLightCanvas = null;
  let dustEffects = [];
  let fireflies = [];
  let animRafId = 0;
  let lastAnimTime = 0;
  const reducedMotion = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  let is3DActive = false;
  let active3DController = null;
  let autosaveTimer = 0;
  let toastTimer = 0;
  let activeSheet = null;
  let sheetReturnFocus = null;

  const $ = (id) => document.getElementById(id);
  let rootEl, galleryView, editorView, sharedView, dioramaGrid, yourMapsGrid, yourMapsCount;
  let sharedErrorBanner, sharedErrorText;
  let toolDrawer, recentStrip, recentPills, mapNameInput, autosavePill, readinessPill;
  let btnToggle3D, btnCopyLink, btnPlayMap, btnBarMore, barMoreMenu, btnUndo, btnRedo, btnRotateView;
  let drawerEyebrow, drawerTitle, drawerBody;
  let boardCanvas, boardCtx, boardSrStatus, boardCoords, boardHintLine, craftToast;
  let selectionBubble, selectionName, btnSelMove, btnSelRotate, btnSelCopy, btnSelRemove;
  let preview3D, preview3DHost, preview3DNote;
  let sharedTitle, sharedThemeLabel, sharedCanvas, sharedMeta, shortcutsSheet, importFileInput;

  // =========================================================================
  // DOM & MATH HELPERS
  // =========================================================================
  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === "className") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v === true) node.setAttribute(k, "");
        else node.setAttribute(k, String(v));
      }
    }
    for (const c of kids) {
      if (c != null && c !== false) node.append(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return node;
  }

  function svgUse(id, cls) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", cls || "ico");
    s.setAttribute("aria-hidden", "true");
    const u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    u.setAttribute("href", "#" + id);
    s.appendChild(u);
    return s;
  }

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const mapWidth = (m) => (m && m.rows && m.rows.length ? m.rows[0].length : 0);
  const mapHeight = (m) => (m && m.rows ? m.rows.length : 0);
  const sanitizeName = (raw, fb) => {
    const clean = [...String(raw == null ? "" : raw).replace(/[\p{C}\p{Z}]+/gu, " ").trim()].slice(0, 48).join("").trim();
    return clean || (fb !== undefined ? fb : "Untitled World");
  };

  function hash2D(x, y, salt) {
    let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ Math.imul(salt || 1, 3266489917);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function smoothNoise(x, y, salt) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2D(ix, iy, salt), b = hash2D(ix + 1, iy, salt);
    const c = hash2D(ix, iy + 1, salt), d = hash2D(ix + 1, iy + 1, salt);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function colLabel(x) {
    let n = x, out = "";
    do { out = String.fromCharCode(65 + (n % 26)) + out; n = Math.floor(n / 26) - 1; } while (n >= 0);
    return out;
  }

  function cellAt(x, y, m) {
    const t = m || map;
    if (!t || y < 0 || y >= t.rows.length || x < 0 || x >= t.rows[0].length) return "H";
    return t.rows[y][x];
  }

  function setCellChar(x, y, ch) {
    const row = map.rows[y];
    if (!row || x < 0 || x >= row.length) return;
    map.rows[y] = row.slice(0, x) + ch + row.slice(x + 1);
  }

  function allHeroes() {
    const custom = host.customHeroes() || [];
    const base = (catalog && catalog.heroes) || [];
    return custom.concat(base);
  }

  const monsterById = (id) => (catalog && catalog.monsters || []).find((m) => m.id === id) || null;

  function heroBySheet(sheetId, targetMap) {
    for (const h of allHeroes()) {
      const lv = (h.levels || []).find((l) => l.sheet_id === sheetId);
      if (lv) return { hero: h, level: lv };
    }
    if (typeof sheetId === "string" && sheetId.startsWith("saved:")) {
      const m = targetMap || map;
      const placed = (m?.heroes || []).find((hr) => hr.id === sheetId && hr.recipe);
      if (placed && placed.recipe) {
        const clsRaw = String(placed.recipe.class_id || "fighter");
        return {
          hero: {
            key: sheetId,
            isCustom: true,
            name: placed.recipe.name || "Custom Hero",
            class_label: clsRaw.charAt(0).toUpperCase() + clsRaw.slice(1),
            model_key: CLASS_MODEL[clsRaw.toLowerCase()] || placed.recipe.model_key || "guy"
          },
          level: { level: Number(placed.recipe.level || 1), sheet_id: sheetId }
        };
      }
    }
    return null;
  }

  function monsterFootprint(content, x, y) {
    const info = monsterById(content);
    const sz = info ? info.token_size || 1 : 1;
    const out = [];
    for (let dy = 0; dy < sz; dy++) for (let dx = 0; dx < sz; dx++) out.push([x + dx, y + dy]);
    return out;
  }

  function propLightFeet(kind) {
    const entry = Array.isArray(catalog?.props) ? catalog.props.find((p) => p && p.kind === kind) : null;
    const bright = Number(entry?.bright_ft);
    const dim = Number(entry?.dim_ft);
    if (Number.isFinite(bright) || Number.isFinite(dim)) {
      return { bright_ft: Math.max(0, Number.isFinite(bright) ? bright : 0), dim_ft: Math.max(0, Number.isFinite(dim) ? dim : 0) };
    }
    return DEFAULT_PROP_LIGHT[kind] || { bright_ft: 0, dim_ft: 0 };
  }

  function lampHasLos(rows, ox, oy, tx, ty) {
    const h = rows.length, w = h ? rows[0].length : 0;
    const isWall = (x, y) => x < 0 || y < 0 || x >= w || y >= h || rows[y][x] === "H" || rows[y][x] === "T";
    const dx = Math.abs(tx - ox), dy = Math.abs(ty - oy);
    if (Math.max(dx, dy) <= 1) {
      return !(dx === 1 && dy === 1 && isWall(ox, ty) && isWall(tx, oy));
    }
    const scale = 4 * (dx + dy + 1) + 4;
    const corners = [[1, 1], [scale - 1, 1], [1, scale - 1], [scale - 1, scale - 1]];
    for (const [cox, coy] of corners) {
      const sx0 = ox * scale + cox, sy0 = oy * scale + coy;
      for (const [ctx, cty] of corners) {
        const ex = tx * scale + ctx, ey = ty * scale + cty;
        const rdx = ex - sx0, rdy = ey - sy0;
        const stepX = rdx > 0 ? 1 : (rdx < 0 ? -1 : 0);
        const stepY = rdy > 0 ? 1 : (rdy < 0 ? -1 : 0);
        const adx = Math.abs(rdx), ady = Math.abs(rdy);
        let nx = stepX > 0 ? (scale - (sx0 % scale)) : (sx0 % scale);
        let ny = stepY > 0 ? (scale - (sy0 % scale)) : (sy0 % scale);
        let px = ox, py = oy, blocked = false;
        while (px !== tx || py !== ty) {
          const cross = nx * ady - ny * adx;
          if (cross === 0 && isWall(px + stepX, py) && isWall(px, py + stepY)) { blocked = true; break; }
          if (cross <= 0) { px += stepX; nx += scale; }
          if (cross >= 0) { py += stepY; ny += scale; }
          if ((px !== tx || py !== ty) && isWall(px, py)) { blocked = true; break; }
        }
        if (!blocked) return true;
      }
    }
    return false;
  }

  function applyLampLight(rows, props) {
    if (!Array.isArray(rows) || !rows.length || !Array.isArray(props) || !props.length) return (rows || []).slice();
    const h = rows.length, w = rows[0].length;
    const grid = rows.map((r) => r.split(""));
    const charToLight = { D: 0, d: 1, ".": 2 };
    const lightToChar = ["D", "d", "."];
    for (const prop of props) {
      const { bright_ft, dim_ft } = propLightFeet(prop?.kind);
      if (bright_ft <= 0 && dim_ft <= 0) continue;
      const brightSq = Math.floor(bright_ft / 5);
      const totalSq = Math.floor((bright_ft + dim_ft) / 5);
      const px = Number(prop.x), py = Number(prop.y);
      const pw = Math.max(1, Number(prop.width) || 1), pd = Math.max(1, Number(prop.depth) || 1);
      for (let ly = py; ly < py + pd; ly++) {
        for (let lx = px; lx < px + pw; lx++) {
          if (lx < 0 || lx >= w || ly < 0 || ly >= h) continue;
          const y0 = Math.max(0, ly - totalSq), y1 = Math.min(h - 1, ly + totalSq);
          const x0 = Math.max(0, lx - totalSq), x1 = Math.min(w - 1, lx + totalSq);
          for (let ty = y0; ty <= y1; ty++) {
            for (let tx = x0; tx <= x1; tx++) {
              const cur = charToLight[grid[ty][tx]];
              if (cur === undefined || cur >= 2) continue;
              const dist = Math.max(Math.abs(tx - lx), Math.abs(ty - ly));
              const shed = dist <= brightSq ? 2 : 1;
              if (shed > cur && lampHasLos(rows, lx, ly, tx, ty)) {
                grid[ty][tx] = lightToChar[shed];
              }
            }
          }
        }
      }
    }
    return grid.map((r) => r.join(""));
  }

  function syncChasmData(targetMap) {
    if (!targetMap || !Array.isArray(targetMap.rows)) return { rows: [], chasm: [] };
    const h = targetMap.rows.length, w = h ? targetMap.rows[0].length : 0;
    const grid = targetMap.rows.map((r) => r.split(""));
    const seen = new Set();
    const chasm = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (grid[y][x] === "C") {
          const k = x + "," + y;
          if (!seen.has(k)) { seen.add(k); chasm.push([x, y]); }
        }
      }
    }
    for (const c of targetMap.scene?.chasm || []) {
      if (!Array.isArray(c) || c.length !== 2) continue;
      const [cx, cy] = c;
      if (!Number.isInteger(cx) || !Number.isInteger(cy) || cx < 0 || cx >= w || cy < 0 || cy >= h) continue;
      const k = cx + "," + cy;
      if (!seen.has(k)) { seen.add(k); chasm.push([cx, cy]); }
      grid[cy][cx] = "C";
    }
    return { rows: grid.map((r) => r.join("")), chasm };
  }

  const isChasm = (x, y, m) => {
    const tgt = m || map;
    if (cellAt(x, y, tgt) === "C") return true;
    return !!((tgt.scene?.chasm || []).some((c) => c[0] === x && c[1] === y));
  };
  const propAt = (x, y, m) => ((m || map).scene?.props || []).find((p) => p.x === x && p.y === y) || null;
  const heroAt = (x, y, m) => ((m || map).heroes || []).find((h) => h.x === x && h.y === y) || null;
  const monsterCovering = (x, y, m) => ((m || map).monsters || []).find((mon) => monsterFootprint(mon.content, mon.x, mon.y).some(([cx, cy]) => cx === x && cy === y)) || null;

  function removeUnitsOn(x, y) {
    map.heroes = (map.heroes || []).filter((h) => !(h.x === x && h.y === y));
    map.monsters = (map.monsters || []).filter((mon) => !monsterFootprint(mon.content, mon.x, mon.y).some(([cx, cy]) => cx === x && cy === y));
  }
  const removeChasmAt = (x, y) => { if (map.scene?.chasm) map.scene.chasm = map.scene.chasm.filter((c) => !(c[0] === x && c[1] === y)); };
  const removePropAt = (x, y) => { if (map.scene?.props) map.scene.props = map.scene.props.filter((p) => !(p.x === x && p.y === y)); };

  function announceSr(msg) {
    if (boardSrStatus) boardSrStatus.textContent = msg;
  }

  function flashToast(text) {
    if (!craftToast) return;
    clearTimeout(toastTimer);
    craftToast.textContent = text;
    craftToast.hidden = false;
    toastTimer = setTimeout(() => { craftToast.hidden = true; }, 2600);
  }

  function showSandboxError(msg) {
    if (activeMode === "editor") {
      flashToast(msg);
    } else if (sharedErrorBanner && sharedErrorText) {
      sharedErrorText.textContent = msg;
      sharedErrorBanner.hidden = false;
    }
  }

  function setPlayButtonsBusy(busy) {
    if (btnPlayMap) btnPlayMap.disabled = busy;
    const sp = $("sb-btn-shared-play");
    if (sp) sp.disabled = busy;
  }

  function markFirstAction() {
    if (firstActionDone) return;
    firstActionDone = true;
    if (boardHintLine) boardHintLine.hidden = true;
  }

  function spawnLandingEffect(x, y, size) {
    if (reducedMotion.matches) return;
    dustEffects.push({ x, y, size: size || 1, start: performance.now(), duration: 360 });
    ensureAnimLoop();
  }

  function isSandboxVisible() {
    const ss = $("start-screen");
    return !!(rootEl && !rootEl.hidden && ss && !ss.hidden);
  }

  // =========================================================================
  // ATLAS HELPERS (REAL 3D BUSTS + REAL 3D PROPS & TREES)
  // =========================================================================
  function getBustTile(modelKey) {
    if (!bustAtlas || !modelKey) return null;
    const key = MONSTER_ALIAS[modelKey] || modelKey;
    const pos = bustAtlas.map.get(key);
    if (!pos) return null;
    const t = bustAtlas.tile;
    return { sx: pos.col * t, sy: pos.row * t, sw: t, sh: t };
  }

  function getPropTile(kind, turnIndex) {
    if (!propAtlas || !kind) return null;
    const idx = propAtlas.map.get(kind);
    if (idx == null) return null;
    const turn = ((turnIndex || 0) % propAtlas.turns + propAtlas.turns) % propAtlas.turns;
    const lin = idx * propAtlas.turns + turn;
    const t = propAtlas.tile;
    return {
      sx: (lin % propAtlas.cols) * t,
      sy: Math.floor(lin / propAtlas.cols) * t,
      sw: t,
      sh: t,
      span: propAtlas.span[kind] || 1.8
    };
  }

  function getHeroModelKey(heroEntry, targetMap) {
    if (heroEntry.recipe) {
      const c = String(heroEntry.recipe.class_id || "").toLowerCase();
      if (CLASS_MODEL[c]) return CLASS_MODEL[c];
      if (heroEntry.recipe.model_key) return heroEntry.recipe.model_key;
    }
    const found = heroBySheet(heroEntry.id, targetMap);
    if (found) {
      if (found.hero.model_key) return found.hero.model_key;
      const cl = String(found.hero.class_label || "").toLowerCase();
      if (CLASS_MODEL[cl]) return CLASS_MODEL[cl];
    }
    const raw = String(heroEntry.id || "").toLowerCase();
    for (const [cls, mk] of Object.entries(CLASS_MODEL)) {
      if (raw.includes(cls)) return mk;
    }
    return "guy";
  }

  function drawBustCanvas(canvas, modelKey) {
    const tile = getBustTile(modelKey);
    if (!tile || !bustAtlas) return false;
    const sz = 160;
    canvas.width = sz;
    canvas.height = sz;
    const g = canvas.getContext("2d");
    g.clearRect(0, 0, sz, sz);
    g.drawImage(bustAtlas.img, tile.sx, tile.sy, tile.sw, tile.sh, 0, 2, sz, sz);
    return true;
  }

  function drawPropPreviewCanvas(canvas, kind, turnIndex) {
    const tile = getPropTile(kind, turnIndex || 0);
    if (!tile || !propAtlas) return false;
    const sz = 160;
    canvas.width = sz;
    canvas.height = sz;
    const g = canvas.getContext("2d");
    g.clearRect(0, 0, sz, sz);
    g.drawImage(propAtlas.img, tile.sx, tile.sy, tile.sw, tile.sh, 0, 0, sz, sz);
    return true;
  }

  // =========================================================================
  // PAYLOAD CONVERSIONS (API PLAY & 3D VIEWER)
  // =========================================================================
  function snapshotHeroRecipes(targetMap) {
    const saved = window.FFGame?.getSavedHeroes?.() || [];
    for (const h of targetMap.heroes || []) {
      if (typeof h.id === "string" && h.id.startsWith("saved:")) {
        const sid = h.id.slice(6);
        const live = saved.find((s) => s.id === sid);
        if (live?.recipe) h.recipe = clone(live.recipe);
      }
    }
  }

  function buildApiMapPayload(targetMap) {
    const saved = window.FFGame?.getSavedHeroes?.() || [];
    const customRecipes = [];
    const customIndexBySavedId = new Map();
    const heroesOut = [];
    for (const h of targetMap.heroes || []) {
      if (typeof h.id === "string" && h.id.startsWith("saved:")) {
        const sid = h.id.slice(6);
        let cidx = customIndexBySavedId.get(sid);
        if (cidx === undefined) {
          const live = saved.find((s) => s.id === sid);
          const rec = live?.recipe ? clone(live.recipe) : (h.recipe ? clone(h.recipe) : null);
          if (!rec) continue;
          cidx = customRecipes.length;
          customRecipes.push(rec);
          customIndexBySavedId.set(sid, cidx);
        }
        heroesOut.push({ id: "custom:" + cidx, x: h.x, y: h.y });
      } else {
        heroesOut.push({ id: h.id, x: h.x, y: h.y });
      }
    }
    const synced = syncChasmData(targetMap);
    return {
      name: sanitizeName(targetMap.name, "Custom Battlefield"),
      theme: THEMES[targetMap.theme] ? targetMap.theme : "ossuary",
      rows: synced.rows,
      scene: {
        wall_height: Number(targetMap.scene?.wall_height ?? 1.15),
        props: (targetMap.scene?.props || []).map((p) => {
          const entry = { kind: p.kind, x: p.x, y: p.y };
          if (p.facing && FACING_TO_TURN[p.facing] != null) entry.facing = p.facing;
          if (Number.isInteger(p.width) && p.width >= 1 && p.width <= 3) entry.width = p.width;
          if (Number.isInteger(p.depth) && p.depth >= 1 && p.depth <= 3) entry.depth = p.depth;
          return entry;
        }),
        chasm: synced.chasm
      },
      heroes: heroesOut,
      custom_heroes: customRecipes,
      monsters: (targetMap.monsters || []).map((mon) => ({ content: mon.content, x: mon.x, y: mon.y }))
    };
  }

  function buildViewerState(targetMap) {
    const w = mapWidth(targetMap), h = mapHeight(targetMap);
    const units = [];
    (targetMap.heroes || []).forEach((hr, i) => {
      const found = heroBySheet(hr.id, targetMap);
      const mk = getHeroModelKey(hr, targetMap);
      units.push({
        id: "preview_h_" + i,
        name: found ? found.hero.name : "Hero",
        team: "heroes",
        kind: "hero",
        base_id: mk,
        content: mk,
        x: hr.x,
        y: hr.y,
        token_size: 1,
        hp: 20,
        max_hp: 20,
        alive: true
      });
    });
    (targetMap.monsters || []).forEach((mon, i) => {
      const info = monsterById(mon.content);
      units.push({
        id: "preview_m_" + i,
        name: mon.name || (info ? info.name : mon.content),
        team: "monsters",
        kind: "monster",
        base_id: mon.content,
        content: mon.content,
        x: mon.x,
        y: mon.y,
        token_size: info ? info.token_size || 1 : 1,
        hp: info ? info.max_hp || 15 : 15,
        max_hp: info ? info.max_hp || 15 : 15,
        alive: true
      });
    });
    const synced = syncChasmData(targetMap);
    const litTiles = applyLampLight(synced.rows, targetMap.scene?.props || []);
    return {
      theme: targetMap.theme || "ossuary",
      map: {
        width: w,
        height: h,
        // The studio stores H and C. The battle API encodes both as
        // blocked squares, with the pit footprint in scene.chasm.
        tiles: litTiles.map(row => row.replace(/[HC]/g, "#")),
        scene: {
          theme: targetMap.theme || "ossuary",
          wall_height: Number(targetMap.scene?.wall_height ?? 1.15),
          props: clone(targetMap.scene?.props || []),
          chasm: synced.chasm
        }
      },
      units,
      objects: []
    };
  }

  // =========================================================================
  // READINESS, DIFFICULTY, VALIDATION & URL HASH SHARING
  // =========================================================================
  function toughnessTier(monster) {
    const score = Number(monster.max_hp || 10) + Number(monster.ac || 10) * 1.4;
    if (score <= 30) return { pips: 1, label: "Light" };
    if (score <= 52) return { pips: 2, label: "Tough" };
    if (score <= 78) return { pips: 3, label: "Fierce" };
    return { pips: 4, label: "Boss" };
  }

  function checkFloorConnected(rows) {
    const h = rows.length, w = h ? rows[0].length : 0;
    let total = 0, start = null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (rows[y][x] === "." || rows[y][x] === "d" || rows[y][x] === "D") {
        total++;
        if (!start) start = [x, y];
      }
    }
    if (!start) return false;
    const seen = new Set([start[0] + "," + start[1]]), q = [start];
    while (q.length) {
      const [cx, cy] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy, k = nx + "," + ny;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen.has(k)) continue;
        const ch = rows[ny][nx];
        if (ch === "." || ch === "d" || ch === "D") { seen.add(k); q.push([nx, ny]); }
      }
    }
    return seen.size === total;
  }

  function estimateDifficulty(target) {
    const heroes = target.heroes || [], monsters = target.monsters || [];
    if (!heroes.length || !monsters.length) return { label: "", cls: "" };
    let heroPow = 0;
    for (const h of heroes) {
      const f = heroBySheet(h.id, target);
      heroPow += (f ? f.level.level : 3) * 14 + 12;
    }
    let foePow = 0;
    for (const m of monsters) {
      const info = monsterById(m.content);
      foePow += Number(info ? info.max_hp : 14) * 0.62 + Number(info ? info.ac : 12) * 0.85;
    }
    const r = foePow / Math.max(20, heroPow);
    if (r < 0.48) return { label: "Gentle", cls: "diff-gentle" };
    if (r < 0.96) return { label: "Fair", cls: "diff-fair" };
    if (r < 1.42) return { label: "Hard", cls: "diff-hard" };
    return { label: "Deadly", cls: "diff-deadly" };
  }

  function getReadiness(m) {
    const h = (m.heroes || []).length, f = (m.monsters || []).length;
    if (h < 1 && f < 1) return { ready: false, text: "Place a hero and a monster to play", diff: { label: "", cls: "" } };
    if (h < 1) return { ready: false, text: "Add at least 1 hero to play", diff: { label: "", cls: "" } };
    if (f < 1) return { ready: false, text: "Add at least 1 monster to play", diff: { label: "", cls: "" } };
    if (h + f > LIMITS.max_creatures) return { ready: false, text: "Keep total figures to 24 or fewer", diff: { label: "", cls: "" } };
    if (!checkFloorConnected(m.rows || [])) return { ready: false, text: "Connect split floor rooms to play", diff: { label: "", cls: "" } };
    const diff = estimateDifficulty(m);
    return { ready: true, text: "Ready · " + h + " vs " + f + (diff.label ? " · " + diff.label : ""), diff };
  }

  function buildExportPayload(m, { forShareLink = false } = {}) {
    if (!forShareLink) snapshotHeroRecipes(m);
    const heroes = (m.heroes || [])
      .filter((h) => !forShareLink || !(typeof h.id === "string" && h.id.startsWith("saved:")))
      .map((h) => {
        const entry = { id: h.id, x: h.x, y: h.y };
        if (!forShareLink && h.recipe) entry.recipe = clone(h.recipe);
        return entry;
      });
    const synced = syncChasmData(m);
    const out = {
      version: 1,
      name: sanitizeName(m.name, "Untitled World"),
      theme: THEMES[m.theme] ? m.theme : "ossuary",
      rows: synced.rows,
      heroes,
      monsters: (m.monsters || []).map((mon) => {
        const entry = { content: mon.content, x: mon.x, y: mon.y };
        if (mon.name) entry.name = sanitizeName(mon.name, "");
        return entry;
      })
    };
    const chasms = synced.chasm;
    const props = (m.scene?.props || []).map((p) => {
      const entry = { kind: p.kind, x: p.x, y: p.y };
      if (p.facing && FACING_TO_TURN[p.facing] != null) entry.facing = p.facing;
      return entry;
    });
    if (chasms.length || props.length) {
      out.scene = {};
      if (chasms.length) out.scene.chasm = chasms;
      if (props.length) out.scene.props = props;
    }
    return out;
  }

  function validateExternalMap(spec, { allowSavedHeroes = false, allowUnloadedCatalog = false } = {}) {
    if (!spec || typeof spec !== "object" || Array.isArray(spec)) return { ok: false, error: "This shared link does not hold a valid map." };
    if (spec.version !== undefined && spec.version !== 1) return { ok: false, error: "Unsupported map version." };
    const name = sanitizeName(spec.name, "");
    if (!name) return { ok: false, error: "The map is missing a valid name." };
    if (typeof spec.theme !== "string" || !Object.prototype.hasOwnProperty.call(THEMES, spec.theme)) {
      return { ok: false, error: "Unknown map theme in link." };
    }
    if (!Array.isArray(spec.rows) || spec.rows.length < LIMITS.min_height || spec.rows.length > LIMITS.max_height) {
      return { ok: false, error: "Map height is out of bounds." };
    }

    const h = spec.rows.length, w = typeof spec.rows[0] === "string" ? spec.rows[0].length : 0;
    if (w < LIMITS.min_width || w > LIMITS.max_width) return { ok: false, error: "Map width is out of bounds." };
    const rows = [];
    for (let y = 0; y < h; y++) {
      const r = spec.rows[y];
      if (typeof r !== "string" || r.length !== w || !/^[.dDHTC]+$/.test(r)) {
        return { ok: false, error: "Map terrain contains invalid squares." };
      }
      rows.push(r);
    }

    const chasmSet = new Set(), chasm = [], props = [], propSeen = new Set();
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (rows[y][x] === "C") {
          const k = x + "," + y;
          chasmSet.add(k);
          chasm.push([x, y]);
        }
      }
    }
    if (chasm.length > LIMITS.max_chasm) return { ok: false, error: "Invalid chasm data." };
    if (spec.scene !== undefined && spec.scene !== null) {
      if (typeof spec.scene !== "object" || Array.isArray(spec.scene)) return { ok: false, error: "Invalid scene data." };
      if (spec.scene.chasm !== undefined) {
        if (!Array.isArray(spec.scene.chasm) || spec.scene.chasm.length > LIMITS.max_chasm) return { ok: false, error: "Invalid chasm data." };
        for (const c of spec.scene.chasm) {
          if (!Array.isArray(c) || c.length !== 2 || !Number.isInteger(c[0]) || !Number.isInteger(c[1])) return { ok: false, error: "Malformed chasm square." };
          const [cx, cy] = c;
          if (cx < 0 || cx >= w || cy < 0 || cy >= h || (rows[cy][cx] !== "H" && rows[cy][cx] !== "C")) return { ok: false, error: "Chasm square out of bounds." };
          const k = cx + "," + cy;
          if (!chasmSet.has(k)) {
            if (chasm.length >= LIMITS.max_chasm) return { ok: false, error: "Invalid chasm data." };
            chasmSet.add(k); chasm.push([cx, cy]);
          }
          if (rows[cy][cx] === "H") rows[cy] = rows[cy].slice(0, cx) + "C" + rows[cy].slice(cx + 1);
        }
      }
      if (spec.scene.props !== undefined) {
        if (!Array.isArray(spec.scene.props) || spec.scene.props.length > LIMITS.max_props) return { ok: false, error: "Too many props in map." };
        for (const p of spec.scene.props) {
          if (!p || typeof p !== "object" || Array.isArray(p) || !Object.prototype.hasOwnProperty.call(PROP_META, p.kind) || !Number.isInteger(p.x) || !Number.isInteger(p.y)) {
            return { ok: false, error: "Unknown prop in map." };
          }
          if (p.x < 0 || p.x >= w || p.y < 0 || p.y >= h) return { ok: false, error: "Prop outside map bounds." };
          const k = p.x + "," + p.y;
          if (propSeen.has(k) || chasmSet.has(k)) return { ok: false, error: "Overlapping props in map." };
          const isFloor = !!PROP_META[p.kind].floor;
          const ch = rows[p.y][p.x];
          if (isFloor ? (ch === "H" || ch === "T" || ch === "C") : ch !== "H") return { ok: false, error: "Prop placed on incompatible terrain." };
          const entry = { kind: p.kind, x: p.x, y: p.y };
          if (p.facing !== undefined) {
            if (!Object.prototype.hasOwnProperty.call(FACING_TO_TURN, p.facing)) return { ok: false, error: "Invalid prop facing." };
            entry.facing = p.facing;
          }
          propSeen.add(k);
          props.push(entry);
        }
      }
    }

    const occ = new Set(), heroes = [], heroKeys = new Set();
    if (!Array.isArray(spec.heroes) || spec.heroes.length > LIMITS.max_heroes) return { ok: false, error: "Invalid hero list." };
    for (const hr of spec.heroes) {
      if (!hr || typeof hr !== "object" || Array.isArray(hr) || typeof hr.id !== "string" || !Number.isInteger(hr.x) || !Number.isInteger(hr.y)) {
        return { ok: false, error: "Malformed hero in map." };
      }
      if (hr.x < 0 || hr.x >= w || hr.y < 0 || hr.y >= h) return { ok: false, error: "Hero out of bounds." };
      const ch = rows[hr.y][hr.x], k = hr.x + "," + hr.y;
      if (ch === "H" || ch === "T" || ch === "C" || occ.has(k)) return { ok: false, error: "Hero stands on blocked square." };

      if (allowSavedHeroes && hr.id.startsWith("saved:") && hr.recipe && typeof hr.recipe === "object" && !Array.isArray(hr.recipe)) {
        if (heroKeys.has(hr.id)) return { ok: false, error: "Duplicate hero in map." };
        heroKeys.add(hr.id); occ.add(k);
        heroes.push({ id: hr.id, x: hr.x, y: hr.y, recipe: clone(hr.recipe) });
      } else if (allowUnloadedCatalog && !catalog) {
        if (!/^[a-z0-9_:-]{1,48}$/i.test(hr.id) || heroKeys.has(hr.id)) return { ok: false, error: "Unknown or duplicate hero in map." };
        heroKeys.add(hr.id); occ.add(k);
        heroes.push({ id: hr.id, x: hr.x, y: hr.y });
      } else {
        const found = heroBySheet(hr.id);
        if (!found || found.hero.isCustom || heroKeys.has(found.hero.key)) return { ok: false, error: "Unknown or duplicate hero in map." };
        heroKeys.add(found.hero.key); occ.add(k);
        heroes.push({ id: hr.id, x: hr.x, y: hr.y });
      }
    }

    const monsters = [];
    if (!Array.isArray(spec.monsters) || spec.monsters.length > LIMITS.max_creatures) return { ok: false, error: "Invalid monster list." };
    if (heroes.length + spec.monsters.length > LIMITS.max_creatures) return { ok: false, error: "Too many figures on one board." };
    for (const mon of spec.monsters) {
      if (!mon || typeof mon !== "object" || Array.isArray(mon) || typeof mon.content !== "string" || !Number.isInteger(mon.x) || !Number.isInteger(mon.y)) {
        return { ok: false, error: "Malformed monster in map." };
      }
      const info = monsterById(mon.content);
      if (!info && !(allowUnloadedCatalog && !catalog && /^[a-z0-9_-]{1,48}$/i.test(mon.content))) {
        return { ok: false, error: "Unknown monster in map." };
      }
      const sz = info ? (info.token_size || 1) : 1;
      for (let dy = 0; dy < sz; dy++) for (let dx = 0; dx < sz; dx++) {
        const cx = mon.x + dx, cy = mon.y + dy, k = cx + "," + cy;
        if (cx < 0 || cx >= w || cy < 0 || cy >= h) return { ok: false, error: "Monster out of bounds." };
        const ch = rows[cy][cx];
        if (ch === "H" || ch === "T" || ch === "C" || occ.has(k)) return { ok: false, error: "Monster overlaps obstacle or figure." };
        occ.add(k);
      }
      const entry = { content: mon.content, x: mon.x, y: mon.y };
      if (typeof mon.name === "string" && sanitizeName(mon.name, "")) entry.name = sanitizeName(mon.name, "");
      monsters.push(entry);
    }

    const clean = { version: 1, name, theme: spec.theme, rows, heroes, monsters, scene: { props, chasm } };
    return { ok: true, map: clean };
  }

  function bytesToB64Url(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function b64UrlToBytes(str) {
    if (!/^[A-Za-z0-9_-]+$/.test(str)) throw new Error("bad base64url");
    let b = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b.length % 4) b += "=";
    const bin = atob(b), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function encodeMapToHash(payload) {
    const raw = new TextEncoder().encode(JSON.stringify(payload));
    if (typeof CompressionStream === "function") {
      const cs = new CompressionStream("deflate-raw");
      const w = cs.writable.getWriter();
      w.write(raw); w.close();
      return "z1." + bytesToB64Url(new Uint8Array(await new Response(cs.readable).arrayBuffer()));
    }
    return "p1." + bytesToB64Url(raw);
  }

  async function readStreamCapped(readable, maxBytes) {
    const reader = readable.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel();
          throw new Error("limit");
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    const out = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) { out.set(c, offset); offset += c.byteLength; }
    return out;
  }

  async function decodeHashToMap(encoded) {
    if (!encoded || typeof encoded !== "string" || encoded.length > 16000) {
      return { ok: false, error: "This shared link is too large or empty." };
    }
    try {
      let jsonStr = "";
      if (encoded.startsWith("z1.")) {
        if (typeof DecompressionStream !== "function") return { ok: false, error: "Browser cannot unpack compressed shared maps." };
        const ds = new DecompressionStream("deflate-raw");
        const w = ds.writable.getWriter();
        const rawBytes = b64UrlToBytes(encoded.slice(3));
        w.write(rawBytes).catch(() => {});
        w.close().catch(() => {});
        const bytes = await readStreamCapped(ds.readable, 65536);
        jsonStr = new TextDecoder().decode(bytes);
      } else if (encoded.startsWith("p1.")) {
        const bytes = b64UrlToBytes(encoded.slice(3));
        if (bytes.length > 65536) return { ok: false, error: "Shared map exceeds safety limit." };
        jsonStr = new TextDecoder().decode(bytes);
      } else {
        return { ok: false, error: "Unrecognised shared map link format." };
      }
      return validateExternalMap(JSON.parse(jsonStr), { allowSavedHeroes: false });
    } catch (_e) {
      return { ok: false, error: "Could not read shared map link — it may be incomplete or altered." };
    }
  }

  // =========================================================================
  // STORAGE (100% COMPATIBLE WITH OLD 'ff-sandbox-maps-v1' KEY & FLAT RECORDS)
  // =========================================================================
  function normalizeStoredRecord(raw) {
    if (!raw || typeof raw !== "object") return null;
    const id = typeof raw.id === "string" && raw.id ? raw.id : null;
    const src = raw.map && Array.isArray(raw.map.rows) ? raw.map : (Array.isArray(raw.rows) ? raw : null);
    if (!id || !src || src.rows.length < LIMITS.min_height || src.rows.length > LIMITS.max_height) return null;
    const w = typeof src.rows[0] === "string" ? src.rows[0].length : 0;
    if (w < LIMITS.min_width || w > LIMITS.max_width || src.rows.some((r) => typeof r !== "string" || r.length !== w || /[^.dDHT]/.test(r))) return null;
    return {
      id,
      updatedAt: Number(raw.updatedAt) || 0,
      map: {
        version: 1,
        name: sanitizeName(src.name, "Custom Battlefield"),
        theme: THEMES[src.theme] ? src.theme : "ossuary",
        rows: src.rows.slice(),
        scene: {
          wall_height: Number(src.scene?.wall_height ?? 1.15),
          props: Array.isArray(src.scene?.props) ? clone(src.scene.props) : [],
          chasm: Array.isArray(src.scene?.chasm) ? clone(src.scene.chasm) : []
        },
        heroes: Array.isArray(src.heroes) ? clone(src.heroes) : [],
        monsters: Array.isArray(src.monsters) ? clone(src.monsters) : []
      }
    };
  }

  function loadSavedMaps() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.maps) ? parsed.maps : []);
      return list.map(normalizeStoredRecord).filter(Boolean).slice(0, MAX_SAVED);
    } catch (_e) {
      return [];
    }
  }

  function persistSavedMaps() {
    try {
      const flat = savedMaps.slice(0, MAX_SAVED).map((s) => ({
        id: s.id,
        updatedAt: s.updatedAt,
        version: 1,
        name: s.map.name,
        theme: s.map.theme,
        rows: s.map.rows,
        scene: s.map.scene,
        heroes: s.map.heroes,
        monsters: s.map.monsters
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, maps: flat }));
    } catch (_e) {}
    refreshHomeBadge();
  }

  function refreshHomeBadge() {
    const badge = $("home-sandbox-status");
    if (!badge) return;
    const mc = savedMaps.length;
    const hc = (window.FFGame?.getSavedHeroes?.() || []).length;
    const parts = [];
    if (mc) parts.push(mc + " saved " + (mc === 1 ? "map" : "maps"));
    if (hc) parts.push(hc + " custom " + (hc === 1 ? "hero" : "heroes"));
    badge.textContent = parts.length ? parts.join(" · ") : "Build your own";
  }

  function invalidateStaticCache() { staticCache = null; }

  function notify3DOfEdit() {
    if (is3DActive && active3DController && typeof active3DController.update === "function" && map) {
      active3DController.update(clone(map));
    }
  }

  function scheduleAutosave() {
    editedSinceOpen = true;
    invalidateStaticCache();
    notify3DOfEdit();
    if (autosavePill) {
      autosavePill.textContent = "Saving…";
      autosavePill.classList.add("is-saving");
    }
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(commitAutosave, 380);
  }

  function commitAutosave() {
    clearTimeout(autosaveTimer);
    autosaveTimer = 0;
    if (!map) return;
    const payload = buildExportPayload(map, { forShareLink: false });
    const now = Date.now();
    if (!activeSavedId) activeSavedId = "m_" + now.toString(36) + "_" + Math.random().toString(36).slice(2, 6);
    const idx = savedMaps.findIndex((x) => x.id === activeSavedId);
    const rec = { id: activeSavedId, updatedAt: now, map: payload };
    if (idx >= 0) savedMaps.splice(idx, 1);
    savedMaps.unshift(rec);
    persistSavedMaps();
    if (autosavePill) {
      autosavePill.textContent = "Saved";
      autosavePill.classList.remove("is-saving");
    }
  }

  function pushUndo() {
    if (!map) return;
    undoStack.push(clone(map));
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    redoStack.length = 0;
    updateHistoryButtons();
    scheduleAutosave();
  }

  function doUndo() {
    if (!undoStack.length) return;
    redoStack.push(clone(map));
    map = undoStack.pop();
    clearSelection();
    syncEditorChrome();
    invalidateStaticCache();
    renderBoard();
    renderDrawer();
    scheduleAutosave();
  }

  function doRedo() {
    if (!redoStack.length) return;
    undoStack.push(clone(map));
    map = redoStack.pop();
    clearSelection();
    syncEditorChrome();
    invalidateStaticCache();
    renderBoard();
    renderDrawer();
    scheduleAutosave();
  }

  function updateHistoryButtons() {
    if (btnUndo) btnUndo.disabled = undoStack.length === 0;
    if (btnRedo) btnRedo.disabled = redoStack.length === 0;
  }

  function computeShouldRotate() {
    if (!map) return false;
    if (userRotationOverride !== null) return userRotationOverride;
    const rect = boardCanvas.getBoundingClientRect();
    return (rect.width || window.innerWidth) <= 720 &&
      (rect.height || window.innerHeight) > (rect.width || window.innerWidth) &&
      mapWidth(map) > mapHeight(map) + 1;
  }

  const displayDims = (m, rot) => (rot ? { dw: mapHeight(m), dh: mapWidth(m) } : { dw: mapWidth(m), dh: mapHeight(m) });
  const logicalToDisplay = (x, y, m, rot) => (rot ? [mapHeight(m) - 1 - y, x] : [x, y]);
  const displayToLogical = (dx, dy, m, rot) => (rot ? [dy, mapHeight(m) - 1 - dx] : [dx, dy]);

  // =========================================================================
  // ONE PAINTED PLACE: 2-LAYER LARGE NOISE FLOOR, MERGED WALLS/CHASMS,
  // REAL 3D PROPS & TREES, SOFT BLENDED ROOM LIGHTING
  // =========================================================================
  // The paint tray and the edit surface use the same material as the 3D
  // preview. A small pattern per shared source keeps the paint loop cheap.
  // The procedural underpainting is also the offline/loading fallback.
  const surfaces = new Map();
  function paintSurface(themeId) {
    const src = window.EmberScene?.flatTerrain?.({ theme: themeId })?.src;
    if (!src) return null;
    if (!surfaces.has(src)) {
      const surface = { image: null };
      surfaces.set(src, surface);
      loadImage(src).then(img => {
        if (!img) return;
        const tile = document.createElement("canvas");
        tile.width = tile.height = 384;
        const ctx = tile.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, tile.width, tile.height);
        surface.image = tile;
        if (activeMode === "editor" && map && paintSurface(map.theme) === tile) {
          invalidateStaticCache();
          renderBoard();
        }
        for (const swatch of rootEl?.querySelectorAll(".theme-swatch-canvas") || []) {
          const id = swatch.dataset.theme;
          if (paintSurface(id) === tile) drawThemeSwatchCanvas(swatch, id);
        }
      });
    }
    return surfaces.get(src).image;
  }

  function paintSeamlessNoiseFloor(g, boardW, boardH, dw, dh, s, th, themeId) {
    const bw = Math.max(48, Math.round(dw * 6));
    const bh = Math.max(48, Math.round(dh * 6));
    const buf = document.createElement("canvas");
    buf.width = bw; buf.height = bh;
    const bg = buf.getContext("2d");
    const imgData = bg.createImageData(bw, bh);
    const data = imgData.data;
    const [ar, ag, ab] = th.floorA;
    const [br, bgc, bb] = th.floorB;
    const [cr, cg, cb] = th.floorC;
    const seed = themeId.split("").reduce((a, c) => a + c.charCodeAt(0) * 17, 13);

    for (let py = 0; py < bh; py++) {
      const wy = (py / bh) * dh;
      for (let px = 0; px < bw; px++) {
        const wx = (px / bw) * dw;
        const nLarge = smoothNoise(wx / 5.7 + 3.1, wy / 5.7 + 1.7, seed);
        const nMed = smoothNoise(wx / 2.3 + 9.4, wy / 2.3 + 5.2, seed + 71);
        const mix = nLarge * 0.62 + nMed * 0.38;
        const warm = Math.max(0, (nLarge - 0.52) * 1.9);
        const r0 = br + (ar - br) * mix;
        const g0 = bgc + (ag - bgc) * mix;
        const b0 = bb + (ab - bb) * mix;
        const idx = (py * bw + px) * 4;
        data[idx]     = Math.max(0, Math.min(255, Math.round(r0 + (cr - r0) * warm * 0.45)));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round(g0 + (cg - g0) * warm * 0.45)));
        data[idx + 2] = Math.max(0, Math.min(255, Math.round(b0 + (cb - b0) * warm * 0.45)));
        data[idx + 3] = 255;
      }
    }
    bg.putImageData(imgData, 0, 0);
    g.save();
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(buf, 0, 0, boardW, boardH);
    const surface = paintSurface(themeId);
    if (surface) {
      const scale = (themeId === "crucible" ? 6.4 : 4) * s / surface.width;
      g.scale(scale, scale);
      g.fillStyle = g.createPattern(surface, "repeat");
      g.globalAlpha = themeId === "crucible" ? 0.22 : 0.46;
      g.fillRect(0, 0, boardW / scale, boardH / scale);
      g.globalCompositeOperation = "overlay";
      g.globalAlpha = themeId === "crucible" ? 0.14 : 0.32;
      g.fillRect(0, 0, boardW / scale, boardH / scale);
    }
    g.restore();

    const count = Math.min(460, Math.round(dw * dh * 2.1));
    for (let i = 0; i < count; i++) {
      const gx = hash2D(i, 11, seed + 3) * boardW;
      const gy = hash2D(i, 23, seed + 5) * boardH;
      const r = hash2D(i, 37, seed + 9);
      if (themeId === "woodland") {
        if (r > 0.94) {
          g.fillStyle = r > 0.97 ? "rgba(246, 224, 146, 0.48)" : "rgba(232, 236, 212, 0.38)";
          g.beginPath(); g.arc(gx, gy, Math.max(1.1, s * 0.032), 0, Math.PI * 2); g.fill();
        } else {
          g.strokeStyle = r > 0.5 ? "rgba(148, 178, 92, 0.24)" : "rgba(32, 54, 24, 0.24)";
          g.lineWidth = 1;
          const bl = Math.max(2.5, s * 0.09);
          g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + (r - 0.5) * bl, gy - bl); g.stroke();
        }
      } else if (themeId === "crucible") {
        g.fillStyle = r > 0.86 ? "rgba(242, 118, 42, 0.28)" : "rgba(18, 10, 8, 0.22)";
        g.beginPath(); g.arc(gx, gy, Math.max(1.2, s * (0.03 + r * 0.045)), 0, Math.PI * 2); g.fill();
      } else if (themeId === "winter" || themeId === "frost") {
        if (r > 0.72) {
          g.fillStyle = themeId === "winter" ? "rgba(232, 242, 252, 0.34)" : "rgba(218, 232, 246, 0.24)";
          g.beginPath(); g.ellipse(gx, gy, Math.max(1.8, s * (0.07 + r * 0.08)), Math.max(1.0, s * 0.032), -0.25, 0, Math.PI * 2); g.fill();
        } else {
          g.fillStyle = themeId === "winter" ? "rgba(74, 102, 134, 0.16)" : "rgba(26, 38, 52, 0.20)";
          g.beginPath(); g.arc(gx, gy, Math.max(1.0, s * (0.025 + r * 0.035)), 0, Math.PI * 2); g.fill();
        }
      } else {
        g.fillStyle = r > 0.5 ? "rgba(255, 248, 228, 0.065)" : "rgba(8, 10, 14, 0.12)";
        g.beginPath(); g.arc(gx, gy, Math.max(1.0, s * (0.025 + r * 0.035)), 0, Math.PI * 2); g.fill();
      }
    }
  }

  function drawThemeSwatchCanvas(canvas, themeId) {
    const th = THEMES[themeId] || THEMES.ossuary;
    canvas.dataset.theme = themeId;
    canvas.width = 96; canvas.height = 72;
    const g = canvas.getContext("2d");
    paintSeamlessNoiseFloor(g, 96, 72, 4, 3, 24, th, themeId);
    g.fillStyle = th.wallSide; g.fillRect(0, 0, 30, 22);
    g.fillStyle = th.wallTop; g.fillRect(0, 0, 30, 17);
    g.fillStyle = th.wallHi; g.fillRect(0, 0, 30, 2);
    const lg = g.createRadialGradient(64, 42, 2, 64, 42, 34);
    lg.addColorStop(0, "rgba(" + th.fireRgb + ", 0.46)");
    lg.addColorStop(1, "rgba(" + th.fireRgb + ", 0)");
    g.fillStyle = lg; g.fillRect(0, 0, 96, 72);
  }

  function drawPropSprite(g, kind, cx, cy, s, facing, rotated) {
    const baseTurn = FACING_TO_TURN[facing || "s"] || 0;
    const turn = rotated ? (baseTurn + 3) % 4 : baseTurn;
    const tile = getPropTile(kind, turn);
    if (!tile || !propAtlas) return;
    const span = (kind === "kiln" || kind === "water_lock") ? 1.95 : tile.span;
    const drawSz = s * span;
    if (kind !== "rug") {
      g.save();
      const shRx = kind === "kiln" || kind === "water_lock" ? s * 0.56 : s * 0.42;
      const shRy = kind === "kiln" || kind === "water_lock" ? s * 0.42 : s * 0.30;
      const sh = g.createRadialGradient(cx + s * 0.04, cy + s * 0.14, shRy * 0.15, cx + s * 0.04, cy + s * 0.14, shRx);
      sh.addColorStop(0, "rgba(4, 8, 6, 0.44)");
      sh.addColorStop(1, "rgba(4, 8, 6, 0)");
      g.fillStyle = sh;
      g.beginPath(); g.ellipse(cx + s * 0.04, cy + s * 0.14, shRx, shRy, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    g.drawImage(propAtlas.img, tile.sx, tile.sy, tile.sw, tile.sh, cx - drawSz * 0.5, cy - drawSz * 0.52, drawSz, drawSz);
  }

  function drawTreeSprite(g, lx, ly, dx, dy, dw, dh, s, rotated, snowy = false) {
    const variant = snowy ? "pine" : "tree" + Math.floor(hash2D(lx, ly, 62) * 4);
    const turn = (Math.floor(hash2D(lx, ly, 63) * 4) + (rotated ? 3 : 0)) % 4;
    const tile = getPropTile(variant, turn);
    if (!tile || !propAtlas) return;
    let outX = 0, outY = 0;
    if (dx === 0) outX -= s * 0.16;
    if (dx === dw - 1) outX += s * 0.16;
    if (dy === 0) outY -= s * 0.16;
    if (dy === dh - 1) outY += s * 0.16;
    const cx = (dx + 0.5) * s + outX + (hash2D(lx, ly, 64) - 0.5) * s * 0.12;
    const cy = (dy + 0.5) * s + outY + (hash2D(lx, ly, 65) - 0.5) * s * 0.10;
    const scale = 0.90 + hash2D(lx, ly, 66) * 0.35;
    const drawSz = s * tile.span * scale;

    g.save();
    const sh = g.createRadialGradient(cx + s * 0.12, cy + s * 0.24, s * 0.12, cx + s * 0.12, cy + s * 0.24, s * 0.64 * scale);
    sh.addColorStop(0, snowy ? "rgba(24, 44, 72, 0.40)" : "rgba(6, 14, 6, 0.42)");
    sh.addColorStop(1, snowy ? "rgba(24, 44, 72, 0)" : "rgba(6, 14, 6, 0)");
    g.fillStyle = sh;
    g.beginPath(); g.ellipse(cx + s * 0.12, cy + s * 0.24, s * 0.64 * scale, s * 0.46 * scale, 0, 0, Math.PI * 2); g.fill();
    if ("filter" in g) {
      if (snowy) {
        const bright = (1.02 + hash2D(lx, ly, 68) * 0.16).toFixed(2);
        g.filter = "saturate(0.86) brightness(" + bright + ")";
      } else {
        const hue = Math.round((hash2D(lx, ly, 67) - 0.5) * 20);
        const bright = (0.88 + hash2D(lx, ly, 68) * 0.24).toFixed(2);
        g.filter = "hue-rotate(" + hue + "deg) brightness(" + bright + ")";
      }
    }
    g.drawImage(propAtlas.img, tile.sx, tile.sy, tile.sw, tile.sh, cx - drawSz * 0.5, cy - drawSz * 0.56, drawSz, drawSz);
    g.restore();
  }

  function renderStaticBoard(targetMap, s, rotated) {
    const { dw, dh } = displayDims(targetMap, rotated);
    const boardW = Math.max(1, Math.round(dw * s)), boardH = Math.max(1, Math.round(dh * s));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(boardW * dpr); canvas.height = Math.round(boardH * dpr);
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    const th = THEMES[targetMap.theme] || THEMES.ossuary;
    const syncedChasm = syncChasmData(targetMap);
    const chasmSet = new Set(syncedChasm.chasm.map((c) => c[0] + "," + c[1]));
    const propByCell = new Map();
    for (const p of targetMap.scene?.props || []) propByCell.set(p.x + "," + p.y, p);
    const litRows = applyLampLight(syncedChasm.rows, targetMap.scene?.props || []);

    const cellCh = (dx, dy) => (dx < 0 || dy < 0 || dx >= dw || dy >= dh ? "H" : cellAt(...displayToLogical(dx, dy, targetMap, rotated), targetMap));
    const litCellCh = (dx, dy) => {
      if (dx < 0 || dy < 0 || dx >= dw || dy >= dh) return "H";
      const [lx, ly] = displayToLogical(dx, dy, targetMap, rotated);
      return (litRows[ly] && litRows[ly][lx]) || ".";
    };
    const isChasmD = (dx, dy) => dx >= 0 && dy >= 0 && dx < dw && dy < dh && (cellCh(dx, dy) === "C" || chasmSet.has(displayToLogical(dx, dy, targetMap, rotated).join(",")));
    const propD = (dx, dy) => (dx < 0 || dy < 0 || dx >= dw || dy >= dh ? null : propByCell.get(displayToLogical(dx, dy, targetMap, rotated).join(",")) || null);
    const isSolidWallD = (dx, dy) => dx >= 0 && dy >= 0 && dx < dw && dy < dh && cellCh(dx, dy) === "H" && !isChasmD(dx, dy) && !propD(dx, dy);
    const isTreeD = (dx, dy) => dx >= 0 && dy >= 0 && dx < dw && dy < dh && cellCh(dx, dy) === "T";

    paintSeamlessNoiseFloor(g, boardW, boardH, dw, dh, s, th, targetMap.theme);

    for (let dy = 0; dy < dh; dy++) {
      for (let dx = 0; dx < dw; dx++) {
        if (isSolidWallD(dx, dy) || isTreeD(dx, dy) || isChasmD(dx, dy)) continue;
        if (!isSolidWallD(dx - 1, dy) && !isSolidWallD(dx + 1, dy) && !isSolidWallD(dx, dy - 1) && !isSolidWallD(dx, dy + 1) &&
            !isTreeD(dx - 1, dy) && !isTreeD(dx + 1, dy) && !isTreeD(dx, dy - 1) && !isTreeD(dx, dy + 1)) continue;
        const [lx, ly] = displayToLogical(dx, dy, targetMap, rotated);
        const count = 3 + Math.floor(hash2D(lx, ly, 7) * 3);
        for (let i = 0; i < count; i++) {
          const rx = (dx + hash2D(lx * 7 + i, ly, 11)) * s;
          const ry = (dy + hash2D(lx, ly * 7 + i, 13)) * s;
          const r = s * (0.04 + hash2D(lx + i, ly + i, 17) * 0.055);
          if (th.edge === "roots") {
            g.fillStyle = i % 2 === 0 ? "rgba(44, 72, 28, 0.42)" : "rgba(76, 56, 32, 0.34)";
            g.beginPath(); g.ellipse(rx, ry, r * 1.8, r * 0.85, hash2D(lx, ly, i + 20) * Math.PI, 0, Math.PI * 2); g.fill();
          } else if (th.edge === "moss") {
            g.fillStyle = "rgba(56, 86, 44, 0.42)";
            g.beginPath(); g.arc(rx, ry, r * 1.4, 0, Math.PI * 2); g.fill();
          } else if (th.edge === "embers") {
            g.fillStyle = i === 0 ? "rgba(255, 132, 42, 0.46)" : "rgba(22, 12, 10, 0.44)";
            g.beginPath(); g.arc(rx, ry, r * 0.95, 0, Math.PI * 2); g.fill();
          } else if (th.edge === "scree") {
            g.fillStyle = "rgba(130, 162, 184, 0.28)";
            g.beginPath(); g.arc(rx, ry, r * 1.1, 0, Math.PI * 2); g.fill();
          } else {
            g.fillStyle = i % 2 === 0 ? "rgba(182, 168, 142, 0.20)" : "rgba(18, 16, 13, 0.30)";
            g.fillRect(rx, ry, r * 1.3, r * 1.0);
          }
        }
      }
    }

    if (chasmSet.size > 0) {
      g.save();
      g.beginPath();
      for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) if (isChasmD(dx, dy)) g.rect(dx * s - 0.5, dy * s - 0.5, s + 1, s + 1);
      g.clip();
      g.fillStyle = th.chasmBg; g.fillRect(0, 0, boardW, boardH);
      if (th.chasmGlow) {
        for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
          if (!isChasmD(dx, dy)) continue;
          const [lx, ly] = displayToLogical(dx, dy, targetMap, rotated);
          const jx = (dx + 0.3 + hash2D(lx, ly, 23) * 0.4) * s, jy = (dy + 0.3 + hash2D(lx, ly, 24) * 0.4) * s;
          const rad = s * (1.05 + hash2D(lx, ly, 25) * 0.65);
          const cg = g.createRadialGradient(jx, jy, s * 0.08, jx, jy, rad);
          cg.addColorStop(0, th.chasmGlow); cg.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = cg; g.beginPath(); g.arc(jx, jy, rad, 0, Math.PI * 2); g.fill();
        }
      }
      const lip = Math.max(4, s * 0.19);
      for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
        if (!isChasmD(dx, dy)) continue;
        const [lx, ly] = displayToLogical(dx, dy, targetMap, rotated);
        const px = dx * s, py = dy * s;
        if (!isChasmD(dx, dy - 1)) {
          const sgN = g.createLinearGradient(px, py, px, py + s * 0.48);
          sgN.addColorStop(0, "rgba(0,0,0,0.62)"); sgN.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = sgN; g.fillRect(px, py, s, s * 0.48);
          g.fillStyle = th.chasmRim;
          g.beginPath();
          g.moveTo(px - 0.5, py - 0.5); g.lineTo(px + s + 0.5, py - 0.5);
          g.lineTo(px + s + 0.5, py + lip * (0.65 + hash2D(lx + 1, ly, 31) * 0.55));
          g.lineTo(px + s * 0.68, py + lip * (0.45 + hash2D(lx, ly, 32) * 0.7));
          g.lineTo(px + s * 0.34, py + lip * (0.7 + hash2D(lx, ly, 33) * 0.55));
          g.lineTo(px - 0.5, py + lip * (0.6 + hash2D(lx, ly, 34) * 0.5));
          g.closePath(); g.fill();
        }
        if (!isChasmD(dx - 1, dy)) {
          g.fillStyle = th.chasmRim;
          g.beginPath();
          g.moveTo(px - 0.5, py - 0.5); g.lineTo(px + lip * 0.8, py - 0.5);
          g.lineTo(px + lip * (0.45 + hash2D(lx, ly, 35) * 0.55), py + s * 0.5);
          g.lineTo(px + lip * 0.8, py + s + 0.5); g.lineTo(px - 0.5, py + s + 0.5);
          g.closePath(); g.fill();
        }
        if (!isChasmD(dx + 1, dy)) { g.fillStyle = "rgba(0,0,0,0.42)"; g.fillRect(px + s - lip * 0.45, py, lip * 0.45, s); }
        if (!isChasmD(dx, dy + 1)) { g.fillStyle = "rgba(0,0,0,0.50)"; g.fillRect(px, py + s - lip * 0.42, s, lip * 0.42); }
      }
      g.restore();
    }

    for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
      const p = propD(dx, dy);
      if (p && p.kind === "rug") drawPropSprite(g, "rug", (dx + 0.5) * s, (dy + 0.5) * s, s, p.facing, rotated);
    }

    const shCanvas = document.createElement("canvas");
    shCanvas.width = boardW; shCanvas.height = boardH;
    const sg = shCanvas.getContext("2d");
    const shDx = Math.max(5, s * 0.24), shDy = Math.max(6, s * 0.28);
    sg.fillStyle = "#04070a";
    let hasWall = false;
    for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
      if (isSolidWallD(dx, dy)) { hasWall = true; sg.fillRect(dx * s + shDx, dy * s + shDy, s + 0.5, s + 0.5); }
    }
    if (hasWall) {
      g.save();
      g.globalAlpha = 0.34;
      if ("filter" in g) g.filter = "blur(" + Math.max(2, s * 0.08).toFixed(1) + "px)";
      g.drawImage(shCanvas, 0, 0);
      g.restore();
    }

    const lift = Math.max(4, s * 0.17);
    if (hasWall) {
      for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
        if (isSolidWallD(dx, dy) && !isSolidWallD(dx, dy + 1)) {
          g.fillStyle = th.wallSide; g.fillRect(dx * s - 0.5, (dy + 1) * s - lift, s + 1, lift + 0.5);
          g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(dx * s, (dy + 1) * s - 1.5, s, 1.5);
        }
      }
      g.save();
      g.beginPath();
      for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
        if (isSolidWallD(dx, dy)) g.rect(dx * s - 0.5, dy * s - 0.5, s + 1, s + (isSolidWallD(dx, dy + 1) ? 0.6 : -lift) + 0.5);
      }
      g.clip();
      g.fillStyle = th.wallTop; g.fillRect(0, 0, boardW, boardH);
      const washes = Math.min(34, Math.max(10, Math.round((dw + dh) * 1.1)));
      for (let i = 0; i < washes; i++) {
        const wx = hash2D(i * 4, 41, 141) * boardW, wy = hash2D(i * 6, 43, 143) * boardH, wr = s * (0.9 + hash2D(i, 47, 147) * 1.5);
        const wg = g.createRadialGradient(wx, wy, 0, wx, wy, wr);
        wg.addColorStop(0, hash2D(i, 51, 151) > 0.5 ? "rgba(255,248,228,0.08)" : "rgba(0,0,0,0.11)");
        wg.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = wg; g.beginPath(); g.arc(wx, wy, wr, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = "rgba(0,0,0,0.16)"; g.lineWidth = 1;
      for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
        if (!isSolidWallD(dx, dy)) continue;
        const [lx, ly] = displayToLogical(dx, dy, targetMap, rotated);
        if (hash2D(lx, ly, 41) > 0.64) {
          const sx0 = (dx + 0.14 + hash2D(lx, ly, 42) * 0.35) * s, sy0 = (dy + 0.18 + hash2D(lx, ly, 43) * 0.32) * s;
          const mx = sx0 + (0.14 + hash2D(lx, ly, 44) * 0.22) * s, my = sy0 + (hash2D(lx, ly, 45) - 0.5) * 0.22 * s;
          g.beginPath(); g.moveTo(sx0, sy0); g.lineTo(mx, my); g.lineTo(mx + 0.16 * s, my + (hash2D(lx, ly, 47) - 0.5) * 0.2 * s); g.stroke();
        }
      }
      g.restore();

      const edgeW = Math.max(1.8, s * 0.065);
      for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
        if (!isSolidWallD(dx, dy)) continue;
        const [lx, ly] = displayToLogical(dx, dy, targetMap, rotated);
        const px = dx * s, py = dy * s, hTrim = isSolidWallD(dx, dy + 1) ? s : s - lift;
        if (!isSolidWallD(dx, dy - 1)) {
          g.fillStyle = th.wallHi; g.fillRect(px, py, s, edgeW);
          if (hash2D(lx, ly, 52) > 0.45) { g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(px + s * (0.25 + hash2D(lx, ly, 53) * 0.5), py, 1.5, edgeW * 2.2); }
        }
        if (!isSolidWallD(dx - 1, dy)) { g.fillStyle = "rgba(255,248,224,0.22)"; g.fillRect(px, py, edgeW * 0.75, hTrim); }
        if (!isSolidWallD(dx + 1, dy)) { g.fillStyle = "rgba(0,0,0,0.26)"; g.fillRect(px + s - edgeW * 0.75, py, edgeW * 0.75, hTrim); }
      }
    }

    const isSnowTheme = targetMap.theme === "winter" || targetMap.theme === "frost";
    for (let dy = 0; dy < dh; dy++) {
      for (let dx = 0; dx < dw; dx++) {
        if (isTreeD(dx, dy)) {
          const [lx, ly] = displayToLogical(dx, dy, targetMap, rotated);
          drawTreeSprite(g, lx, ly, dx, dy, dw, dh, s, rotated, isSnowTheme);
        } else {
          const p = propD(dx, dy);
          if (p && p.kind !== "rug") drawPropSprite(g, p.kind, (dx + 0.5) * s, (dy + 0.5) * s, s, p.facing, rotated);
        }
      }
    }

    let hasDarkOrDim = false;
    for (let dy = 0; dy < dh && !hasDarkOrDim; dy++) for (let dx = 0; dx < dw; dx++) {
      const ch = litCellCh(dx, dy);
      if (ch === "d" || ch === "D") { hasDarkOrDim = true; break; }
    }
    if (hasDarkOrDim) {
      if (!lightMaskCanvas) lightMaskCanvas = document.createElement("canvas");
      if (!blurLightCanvas) blurLightCanvas = document.createElement("canvas");
      lightMaskCanvas.width = dw + 2; lightMaskCanvas.height = dh + 2;
      const mg = lightMaskCanvas.getContext("2d");
      mg.clearRect(0, 0, dw + 2, dh + 2);
      for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
        const ch = litCellCh(dx, dy);
        if (ch === "D") { mg.fillStyle = "rgba(5, 8, 14, 0.76)"; mg.fillRect(dx + 1, dy + 1, 1, 1); }
        else if (ch === "d") { mg.fillStyle = "rgba(8, 12, 18, 0.30)"; mg.fillRect(dx + 1, dy + 1, 1, 1); }
      }
      mg.globalCompositeOperation = "destination-out";
      for (const hr of targetMap.heroes || []) {
        const [dx, dy] = logicalToDisplay(hr.x, hr.y, targetMap, rotated);
        const rg = mg.createRadialGradient(dx + 1.5, dy + 1.5, 0.25, dx + 1.5, dy + 1.5, 2.2);
        rg.addColorStop(0, "rgba(0,0,0,0.68)"); rg.addColorStop(0.55, "rgba(0,0,0,0.32)"); rg.addColorStop(1, "rgba(0,0,0,0)");
        mg.fillStyle = rg; mg.beginPath(); mg.arc(dx + 1.5, dy + 1.5, 2.2, 0, Math.PI * 2); mg.fill();
      }
      blurLightCanvas.width = boardW; blurLightCanvas.height = boardH;
      const bg = blurLightCanvas.getContext("2d");
      bg.clearRect(0, 0, boardW, boardH);
      bg.save();
      if ("filter" in bg) bg.filter = "blur(" + Math.max(5, s * 0.26).toFixed(1) + "px)";
      bg.imageSmoothingEnabled = true;
      bg.drawImage(lightMaskCanvas, 1, 1, dw, dh, 0, 0, boardW, boardH);
      bg.restore();
      g.drawImage(blurLightCanvas, 0, 0);
    }
    return canvas;
  }

  // =========================================================================
  // REAL MINIATURE BUST TOKENS & SMART NAMEPLATES
  // =========================================================================
  function drawBoardToken(g, u) {
    const { cx, cy, rad, isHero, modelKey, fallbackText, isSelected, bounceOffset } = u;
    const by = cy - (bounceOffset || 0);
    g.save();
    g.fillStyle = "rgba(0, 0, 0, 0.46)";
    g.beginPath(); g.ellipse(cx + 1.5, cy + rad * 0.62, rad * 0.96, rad * 0.56, 0, 0, Math.PI * 2); g.fill();
    if (isSelected) {
      g.strokeStyle = "#fff1c2"; g.lineWidth = 2.6;
      g.beginPath(); g.arc(cx, by, rad + 4.5, 0, Math.PI * 2); g.stroke();
    }
    const baseGrad = g.createRadialGradient(cx - rad * 0.25, by - rad * 0.25, rad * 0.1, cx, by, rad);
    baseGrad.addColorStop(0, isHero ? "#24594f" : "#59281d");
    baseGrad.addColorStop(1, isHero ? "#0d2420" : "#210e0a");
    g.fillStyle = baseGrad;
    g.beginPath(); g.arc(cx, by, rad, 0, Math.PI * 2); g.fill();
    g.strokeStyle = isHero ? "#62ccb6" : "#e87a52";
    g.lineWidth = Math.max(2, rad * 0.13);
    g.stroke();

    const tile = getBustTile(modelKey);
    if (tile && bustAtlas) {
      g.save();
      g.beginPath();
      g.arc(cx, by, rad * 0.94, 0, Math.PI, false);
      g.lineTo(cx - rad * 1.32, by - rad * 1.75);
      g.lineTo(cx + rad * 1.32, by - rad * 1.75);
      g.closePath();
      g.clip();
      const drawW = rad * 2.42;
      g.drawImage(bustAtlas.img, tile.sx, tile.sy, tile.sw, tile.sh, cx - drawW * 0.5, by - drawW * 0.66, drawW, drawW);
      g.restore();
      g.strokeStyle = isHero ? "rgba(156, 245, 224, 0.78)" : "rgba(255, 178, 138, 0.78)";
      g.lineWidth = Math.max(1.5, rad * 0.085);
      g.beginPath(); g.arc(cx, by, rad, Math.PI * 0.14, Math.PI * 0.86); g.stroke();
    } else {
      g.fillStyle = "#fff3e6";
      g.font = "700 " + Math.max(9, Math.round(rad * 0.72)) + "px system-ui, sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(fallbackText || "?", cx, by + 0.5);
    }
    g.restore();
  }

  function drawTokenNameplate(g, u, placeAbove) {
    if (!u.name) return;
    const by = u.cy - (u.bounceOffset || 0);
    g.save();
    g.font = "600 10.5px system-ui, sans-serif";
    const pw = g.measureText(u.name).width + 12, ph = 17;
    const ny = placeAbove ? by - u.rad * 1.32 - 9 : by + u.rad + 10;
    g.fillStyle = u.isHero ? "rgba(10, 30, 26, 0.94)" : "rgba(38, 15, 13, 0.94)";
    g.strokeStyle = u.isHero ? "rgba(98, 204, 182, 0.62)" : "rgba(232, 122, 82, 0.62)";
    g.lineWidth = 1;
    g.beginPath(); g.roundRect(u.cx - pw * 0.5, ny - ph * 0.5, pw, ph, 5); g.fill(); g.stroke();
    g.fillStyle = u.isHero ? "#d9fff6" : "#ffe0d4";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(u.name, u.cx, ny + 0.5);
    g.restore();
  }

  // =========================================================================
  // CAMERA METRICS, PHONE CENTERING & LIVE BOARD RENDER
  // =========================================================================
  function isPhoneViewport() {
    return (boardCanvas.getBoundingClientRect().width || window.innerWidth) <= 720;
  }

  function computePhoneSheetTargetY() {
    if (!isPhoneViewport() || !map) return 0;
    const ch = boardCanvas.getBoundingClientRect().height || 640;
    const { dh } = displayDims(map, displayRotated);
    const bh = dh * cellPx * zoom;
    const sheetOpen = toolDrawer.classList.contains("is-open");
    const compact = toolDrawer.classList.contains("is-compact");
    const hudReserve = compact ? 130 : (firstActionDone ? 62 : 92);
    const centerOy = Math.max(12, (ch - hudReserve - bh) * 0.5);
    return sheetOpen ? (10 - centerOy) : 0;
  }

  function syncPhoneBoardSlide() {
    sheetTargetY = computePhoneSheetTargetY();
    if (reducedMotion.matches) {
      sheetOffsetY = sheetTargetY;
      renderBoard();
    } else {
      ensureAnimLoop();
    }
  }

  function getBoardMetrics() {
    const rect = boardCanvas.getBoundingClientRect();
    const cw = rect.width || 800, ch = rect.height || 520;
    const { dw, dh } = displayDims(map, displayRotated);
    const s = cellPx * zoom, bw = dw * s, bh = dh * s;
    const phone = cw <= 720;
    let baseOy;
    if (phone) {
      const compact = toolDrawer.classList.contains("is-compact");
      const hudReserve = compact ? 130 : (firstActionDone ? 62 : 92);
      baseOy = Math.max(12, (ch - hudReserve - bh) * 0.5) + sheetOffsetY;
    } else {
      baseOy = (ch - bh) * 0.5;
    }
    return { cw, ch, dw, dh, s, bw, bh, ox: (cw - bw) * 0.5 + panX, oy: baseOy + panY };
  }

  function fitBoardToStage() {
    if (!map || !boardCanvas) return;
    const playLbl = btnPlayMap?.querySelector(".play-label");
    if (playLbl) playLbl.textContent = isPhoneViewport() ? "Play" : "Play this map";
    displayRotated = computeShouldRotate();
    btnRotateView.classList.toggle("is-rotated", displayRotated);
    const rect = boardCanvas.getBoundingClientRect();
    const cw = Math.max(240, rect.width || 800), ch = Math.max(200, rect.height || 520);
    const { dw, dh } = displayDims(map, displayRotated);
    if (cw <= 720) {
      const usableW = cw - 24;
      const usableH = ch - (toolDrawer.classList.contains("is-compact") ? 142 : 104);
      cellPx = Math.max(16, Math.min(48, Math.floor(Math.min(usableW / dw, usableH / dh))));
    } else {
      cellPx = Math.max(18, Math.min(54, Math.floor(Math.min((cw - 78) / dw, (ch - 86) / dh))));
    }
    zoom = 1; panX = 0; panY = 0;
    sheetTargetY = computePhoneSheetTargetY();
    sheetOffsetY = sheetTargetY;
    invalidateStaticCache();
    initFireflies();
    renderBoard();
    ensureAnimLoop();
  }

  function clientToCell(clientX, clientY) {
    const rect = boardCanvas.getBoundingClientRect();
    const px = clientX - rect.left, py = clientY - rect.top;
    const m = getBoardMetrics();
    const dx = Math.floor((px - m.ox) / m.s), dy = Math.floor((py - m.oy) / m.s);
    const [x, y] = displayToLogical(dx, dy, map, displayRotated);
    return { x, y, dx, dy, px, py, metrics: m };
  }

  function hitTestResizeEdge(px, py, m) {
    if (displayRotated) return null;
    const rx = m.ox + m.bw, by = m.oy + m.bh;
    const nearR = Math.abs(px - (rx + 6)) <= 16 && py >= m.oy - 8 && py <= by + 18;
    const nearB = Math.abs(py - (by + 6)) <= 16 && px >= m.ox - 8 && px <= rx + 18;
    return nearR && nearB ? "se" : nearR ? "e" : nearB ? "s" : null;
  }

  function renderBoard(nowMs) {
    if (!map || activeMode !== "editor" || !boardCanvas) return;
    const now = nowMs || performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = boardCanvas.getBoundingClientRect();
    const cw = Math.max(100, Math.round(rect.width)), ch = Math.max(100, Math.round(rect.height));
    if (boardCanvas.width !== Math.round(cw * dpr) || boardCanvas.height !== Math.round(ch * dpr)) {
      boardCanvas.width = Math.round(cw * dpr); boardCanvas.height = Math.round(ch * dpr);
    }
    boardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const m = getBoardMetrics();
    const th = THEMES[map.theme] || THEMES.ossuary;
    const cacheKey = m.dw + "x" + m.dh + "@" + Math.round(m.s * 10) + ":" + (displayRotated ? "R" : "N") + ":" + map.theme + ":" + (propAtlas ? "P1" : "P0");
    if (!staticCache || staticCache.key !== cacheKey) {
      staticCache = { key: cacheKey, canvas: renderStaticBoard(map, m.s, displayRotated) };
    }

    boardCtx.clearRect(0, 0, cw, ch);

    boardCtx.save();
    boardCtx.fillStyle = "rgba(0,0,0,0.56)";
    boardCtx.beginPath(); boardCtx.roundRect(m.ox - 7, m.oy - 4, m.bw + 16, m.bh + 16, 8); boardCtx.fill();
    boardCtx.fillStyle = "#16201a";
    boardCtx.strokeStyle = "rgba(221, 177, 92, 0.34)";
    boardCtx.lineWidth = 1.5;
    boardCtx.beginPath(); boardCtx.roundRect(m.ox - 5, m.oy - 5, m.bw + 10, m.bh + 10, 6); boardCtx.fill(); boardCtx.stroke();
    boardCtx.restore();

    boardCtx.drawImage(staticCache.canvas, m.ox, m.oy, m.bw, m.bh);

    const gridAlpha = (isPainting || rectDrag || drawerDragBrush || grabDrag) ? 0.14 : (hoverCell && (activeTool === "paint" || activeTool === "erase") ? 0.065 : 0);
    if (gridAlpha > 0) {
      boardCtx.save();
      boardCtx.strokeStyle = "rgba(255, 248, 224, " + gridAlpha + ")";
      boardCtx.lineWidth = 0.75;
      boardCtx.beginPath();
      for (let x = 1; x < m.dw; x++) { const px = m.ox + x * m.s; boardCtx.moveTo(px, m.oy); boardCtx.lineTo(px, m.oy + m.bh); }
      for (let y = 1; y < m.dh; y++) { const py = m.oy + y * m.s; boardCtx.moveTo(m.ox, py); boardCtx.lineTo(m.ox + m.bw, py); }
      boardCtx.stroke();
      boardCtx.restore();
    }

    const t = now * 0.001, animate = !reducedMotion.matches;
    boardCtx.save();
    boardCtx.beginPath(); boardCtx.rect(m.ox, m.oy, m.bw, m.bh); boardCtx.clip();
    boardCtx.globalCompositeOperation = "screen";
    for (const p of map.scene?.props || []) {
      const { bright_ft, dim_ft } = propLightFeet(p.kind);
      if (bright_ft <= 0 && dim_ft <= 0) continue;
      const [dx, dy] = logicalToDisplay(p.x, p.y, map, displayRotated);
      const lx = m.ox + (dx + 0.5) * m.s, ly = m.oy + (dy + 0.44) * m.s;
      const phase = hash2D(p.x, p.y, 91) * 6.28;
      const flick = animate ? 0.92 + 0.08 * Math.sin(t * 5.2 + phase) + 0.04 * Math.sin(t * 11.7 + phase * 1.7) : 1;
      const brightSq = Math.max(2, bright_ft / 5);
      const rad = m.s * Math.min(6.2, brightSq * 0.92) * flick;
      const lg = boardCtx.createRadialGradient(lx, ly, m.s * 0.06, lx, ly, rad);
      lg.addColorStop(0, "rgba(" + th.fireRgb + ", " + (0.24 * flick).toFixed(3) + ")");
      lg.addColorStop(0.4, "rgba(" + th.fireRgb + ", " + (0.09 * flick).toFixed(3) + ")");
      lg.addColorStop(1, "rgba(" + th.fireRgb + ", 0)");
      boardCtx.fillStyle = lg;
      boardCtx.beginPath(); boardCtx.arc(lx, ly, rad, 0, Math.PI * 2); boardCtx.fill();
    }
    boardCtx.restore();

    if (selectedPiece && selectedPiece.kind === "prop") {
      const p = map.scene?.props?.[selectedPiece.index];
      if (p) {
        const [dx, dy] = logicalToDisplay(p.x, p.y, map, displayRotated);
        boardCtx.save();
        boardCtx.strokeStyle = "#f3d078"; boardCtx.lineWidth = 2.2;
        boardCtx.beginPath(); boardCtx.roundRect(m.ox + dx * m.s + 2, m.oy + dy * m.s + 2, m.s - 4, m.s - 4, 5); boardCtx.stroke();
        boardCtx.restore();
      }
    }

    dustEffects = dustEffects.filter((d) => now - d.start < d.duration);
    for (const d of dustEffects) {
      const p = (now - d.start) / d.duration;
      const [dx, dy] = logicalToDisplay(d.x, d.y, map, displayRotated);
      const cx = m.ox + (dx + d.size * 0.5) * m.s, cy = m.oy + (dy + d.size * 0.5) * m.s;
      boardCtx.save();
      boardCtx.strokeStyle = "rgba(247, 239, 224, " + ((1 - p) * 0.45).toFixed(3) + ")";
      boardCtx.lineWidth = 2 * (1 - p) + 0.5;
      boardCtx.beginPath(); boardCtx.arc(cx, cy, m.s * (0.28 + p * 0.42 * d.size), 0, Math.PI * 2); boardCtx.stroke();
      boardCtx.restore();
    }

    const zoomedIn = m.s >= 56, drawUnits = [];
    const bounceFor = (x, y) => {
      for (const d of dustEffects) if (d.x === x && d.y === y) { const p = (now - d.start) / d.duration; return Math.sin(p * Math.PI) * m.s * 0.24 * (1 - p * 0.4); }
      return 0;
    };

    (map.monsters || []).forEach((mon, idx) => {
      if (grabDrag?.moved && grabDrag.kind === "monster" && grabDrag.index === idx) return;
      const info = monsterById(mon.content), sz = info ? info.token_size || 1 : 1;
      const cells = monsterFootprint(mon.content, mon.x, mon.y);
      let sx = 0, sy = 0;
      for (const [cx0, cy0] of cells) { const [dx, dy] = logicalToDisplay(cx0, cy0, map, displayRotated); sx += dx + 0.5; sy += dy + 0.5; }
      const dcx = sx / cells.length, dcy = sy / cells.length;
      const hovered = !!(hoverCell && cells.some(([cx0, cy0]) => cx0 === hoverCell.x && cy0 === hoverCell.y));
      const isSelected = !!(selectedPiece && selectedPiece.kind === "monster" && selectedPiece.index === idx);
      drawUnits.push({
        sortY: dcy, cx: m.ox + dcx * m.s, cy: m.oy + dcy * m.s, rad: Math.max(7, m.s * sz * 0.39),
        isHero: false, modelKey: mon.content, fallbackText: (info ? info.name : mon.content).slice(0, 2).toUpperCase(),
        isSelected, showName: hovered || isSelected || zoomedIn, name: mon.name || (info ? info.name : mon.content), bounceOffset: bounceFor(mon.x, mon.y)
      });
    });

    (map.heroes || []).forEach((hero, idx) => {
      if (grabDrag?.moved && grabDrag.kind === "hero" && grabDrag.index === idx) return;
      const found = heroBySheet(hero.id, map);
      const [dx, dy] = logicalToDisplay(hero.x, hero.y, map, displayRotated);
      const hovered = !!(hoverCell && hoverCell.x === hero.x && hoverCell.y === hero.y);
      const isSelected = !!(selectedPiece && selectedPiece.kind === "hero" && selectedPiece.index === idx);
      drawUnits.push({
        sortY: dy + 0.5, cx: m.ox + (dx + 0.5) * m.s, cy: m.oy + (dy + 0.5) * m.s, rad: Math.max(7, m.s * 0.41),
        isHero: true, modelKey: getHeroModelKey(hero, map), fallbackText: (found ? found.hero.name : hero.id).slice(0, 2).toUpperCase(),
        isSelected, showName: hovered || isSelected || zoomedIn, name: found ? found.hero.name : hero.id, bounceOffset: bounceFor(hero.x, hero.y)
      });
    });

    drawUnits.sort((a, b) => a.sortY - b.sortY);
    for (const u of drawUnits) drawBoardToken(boardCtx, u);
    for (const u of drawUnits) {
      if (!u.showName) continue;
      const blockedBelow = drawUnits.some((o) => o !== u && Math.abs(o.cx - u.cx) < (u.rad + o.rad) * 1.15 && o.cy > u.cy && o.cy - u.cy < u.rad * 3.1);
      drawTokenNameplate(boardCtx, u, blockedBelow);
    }

    if (map.theme === "woodland" && animate && fireflies.length) {
      boardCtx.save();
      for (const f of fireflies) {
        const fx = m.ox + ((f.x + Math.sin(t * f.sx + f.p) * 0.08 + 1) % 1) * m.bw;
        const fy = m.oy + ((f.y + Math.cos(t * f.sy + f.p) * 0.07 + 1) % 1) * m.bh;
        const pulse = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * f.sp + f.p), 2);
        const fg = boardCtx.createRadialGradient(fx, fy, 0, fx, fy, 7.5);
        fg.addColorStop(0, "rgba(255, 250, 195, " + (pulse * 0.85).toFixed(3) + ")");
        fg.addColorStop(0.45, "rgba(218, 240, 118, " + (pulse * 0.35).toFixed(3) + ")");
        fg.addColorStop(1, "rgba(218, 240, 118, 0)");
        boardCtx.fillStyle = fg; boardCtx.beginPath(); boardCtx.arc(fx, fy, 7.5, 0, Math.PI * 2); boardCtx.fill();
      }
      boardCtx.restore();
    }

    if (!displayRotated && m.s >= 22) {
      boardCtx.save();
      boardCtx.font = "600 10px system-ui, sans-serif";
      boardCtx.fillStyle = "rgba(247, 239, 224, 0.36)";
      boardCtx.textAlign = "center"; boardCtx.textBaseline = "middle";
      for (let x = 0; x < m.dw; x++) boardCtx.fillText(colLabel(x), m.ox + (x + 0.5) * m.s, m.oy - 14);
      boardCtx.textAlign = "right";
      for (let y = 0; y < m.dh; y++) boardCtx.fillText(String(y + 1), m.ox - 12, m.oy + (y + 0.5) * m.s);
      boardCtx.restore();
    }

    if (kbCursor && document.activeElement === boardCanvas) {
      const [dx, dy] = logicalToDisplay(kbCursor.x, kbCursor.y, map, displayRotated);
      boardCtx.save();
      boardCtx.strokeStyle = "#fff1c2"; boardCtx.lineWidth = 2.4; boardCtx.setLineDash([5, 3]);
      boardCtx.strokeRect(m.ox + dx * m.s + 1.5, m.oy + dy * m.s + 1.5, m.s - 3, m.s - 3);
      boardCtx.restore();
    }

    if (rectDrag) {
      const x0 = Math.min(rectDrag.startX, rectDrag.curX), x1 = Math.max(rectDrag.startX, rectDrag.curX);
      const y0 = Math.min(rectDrag.startY, rectDrag.curY), y1 = Math.max(rectDrag.startY, rectDrag.curY);
      boardCtx.save();
      boardCtx.fillStyle = rectDrag.erase ? "rgba(228,116,98,0.22)" : "rgba(243,208,120,0.24)";
      boardCtx.strokeStyle = rectDrag.erase ? "#e47462" : "#f3d078"; boardCtx.lineWidth = 2;
      for (let ry = y0; ry <= y1; ry++) for (let rx = x0; rx <= x1; rx++) {
        const [dx, dy] = logicalToDisplay(rx, ry, map, displayRotated);
        boardCtx.fillRect(m.ox + dx * m.s, m.oy + dy * m.s, m.s, m.s);
      }
      const [d0x, d0y] = logicalToDisplay(x0, y0, map, displayRotated);
      const [d1x, d1y] = logicalToDisplay(x1, y1, map, displayRotated);
      const bx0 = Math.min(d0x, d1x), by0 = Math.min(d0y, d1y);
      boardCtx.strokeRect(m.ox + bx0 * m.s + 1, m.oy + by0 * m.s + 1, (Math.abs(d1x - d0x) + 1) * m.s - 2, (Math.abs(d1y - d0y) + 1) * m.s - 2);
      drawFloatingPill(boardCtx, m.ox + (bx0 + (Math.abs(d1x - d0x) + 1) * 0.5) * m.s, m.oy + by0 * m.s - 18, (x1 - x0 + 1) + " × " + (y1 - y0 + 1), false);
      boardCtx.restore();
    }

    if (!displayRotated) {
      boardCtx.save();
      const rx = m.ox + m.bw + 5, by = m.oy + m.bh + 5;
      boardCtx.fillStyle = "rgba(243, 208, 120, 0.78)";
      boardCtx.beginPath(); boardCtx.roundRect(rx - 2, m.oy + m.bh * 0.5 - 18, 4, 36, 2); boardCtx.fill();
      boardCtx.beginPath(); boardCtx.roundRect(m.ox + m.bw * 0.5 - 18, by - 2, 36, 4, 2); boardCtx.fill();
      boardCtx.beginPath(); boardCtx.arc(rx, by, 4.5, 0, Math.PI * 2); boardCtx.fill();
      boardCtx.restore();
    }

    if (resizeDrag) {
      boardCtx.save();
      boardCtx.strokeStyle = "#f3d078"; boardCtx.lineWidth = 2; boardCtx.setLineDash([6, 4]);
      boardCtx.strokeRect(m.ox, m.oy, resizeDrag.previewW * m.s, resizeDrag.previewH * m.s);
      boardCtx.setLineDash([]);
      drawFloatingPill(boardCtx, m.ox + resizeDrag.previewW * m.s * 0.5, m.oy + resizeDrag.previewH * m.s + 22, resizeDrag.previewW + " × " + resizeDrag.previewH, false);
      boardCtx.restore();
    }

    const ghostPos = hoverCell || (document.activeElement === boardCanvas ? kbCursor : null);
    if (!isPanning && !resizeDrag && !rectDrag && ghostPos) {
      let check = null, label = "";
      if (grabDrag?.moved) {
        check = evaluateMovePiece(grabDrag.kind, grabDrag.index, ghostPos.x, ghostPos.y);
        label = check.ok ? "Drop to move" : check.reason;
      } else if (pendingMovePiece) {
        check = evaluateMovePiece(pendingMovePiece.kind, pendingMovePiece.index, ghostPos.x, ghostPos.y);
        label = check.ok ? "Click to move here" : check.reason;
      } else {
        const gb = drawerDragBrush || activeBrush;
        if (gb && !isPainting) {
          check = evaluatePlacement(gb, ghostPos.x, ghostPos.y);
          label = check.ok ? "" : check.reason;
        }
      }
      if (check?.cells?.length) {
        boardCtx.save();
        boardCtx.fillStyle = check.ok ? "rgba(243,208,120,0.22)" : "rgba(228,116,98,0.28)";
        boardCtx.strokeStyle = check.ok ? "rgba(243,208,120,0.92)" : "rgba(228,116,98,0.96)";
        boardCtx.lineWidth = 2;
        let sx = 0, minY = Infinity;
        for (const [cx0, cy0] of check.cells) {
          const [dx, dy] = logicalToDisplay(cx0, cy0, map, displayRotated);
          boardCtx.fillRect(m.ox + dx * m.s + 1, m.oy + dy * m.s + 1, m.s - 2, m.s - 2);
          boardCtx.strokeRect(m.ox + dx * m.s + 1, m.oy + dy * m.s + 1, m.s - 2, m.s - 2);
          sx += m.ox + (dx + 0.5) * m.s;
          minY = Math.min(minY, m.oy + dy * m.s);
        }
        if (label) drawFloatingPill(boardCtx, sx / check.cells.length, Math.max(22, minY - 16), label, !check.ok);
        boardCtx.restore();
      }
    }
  }

  function drawFloatingPill(g, cx, cy, text, isErr) {
    g.save();
    g.font = "600 11.5px system-ui, sans-serif";
    const pw = g.measureText(text).width + 18, ph = 24;
    g.fillStyle = isErr ? "rgba(44, 15, 13, 0.94)" : "rgba(12, 23, 17, 0.94)";
    g.strokeStyle = isErr ? "#e47462" : "#f3d078"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(cx - pw * 0.5, cy - ph * 0.5, pw, ph, 12); g.fill(); g.stroke();
    g.fillStyle = isErr ? "#ffd6cf" : "#fff1c2";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, cx, cy + 0.5);
    g.restore();
  }

  function initFireflies() {
    fireflies = [];
    for (let i = 0; i < 8; i++) fireflies.push({ x: hash2D(i, 1, 77), y: hash2D(i, 2, 77), sx: 0.22 + hash2D(i, 3, 77) * 0.35, sy: 0.18 + hash2D(i, 4, 77) * 0.32, sp: 0.9 + hash2D(i, 5, 77) * 1.4, p: hash2D(i, 6, 77) * 6.28 });
  }

  function needsLiveAnim() {
    if (!isSandboxVisible() || activeMode !== "editor" || is3DActive || !map) return false;
    if (Math.abs(sheetOffsetY - sheetTargetY) > 0.5) return true;
    if (reducedMotion.matches) return false;
    if (dustEffects.length > 0 || map.theme === "woodland") return true;
    return !!(map.scene?.props || []).some((p) => LIGHT_PROPS.has(p.kind));
  }

  function ensureAnimLoop() {
    if (animRafId || !needsLiveAnim()) return;
    function tick(now) {
      if (!needsLiveAnim()) { animRafId = 0; return; }
      const sliding = Math.abs(sheetOffsetY - sheetTargetY) > 0.5;
      const interval = (dustEffects.length > 0 || sliding) ? 16 : 66;
      if (now - lastAnimTime >= interval) {
        if (sliding) {
          sheetOffsetY += (sheetTargetY - sheetOffsetY) * 0.28;
          if (Math.abs(sheetOffsetY - sheetTargetY) < 0.6) sheetOffsetY = sheetTargetY;
        }
        lastAnimTime = now;
        renderBoard(now);
      }
      animRafId = requestAnimationFrame(tick);
    }
    animRafId = requestAnimationFrame(tick);
  }

  function renderBoardPreview(canvas, targetMap) {
    if (!canvas || !targetMap) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || 320)), h = Math.max(150, Math.round(rect.height || 200));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = (THEMES[targetMap.theme] || THEMES.ossuary).cardBg;
    g.fillRect(0, 0, w, h);

    const mw = mapWidth(targetMap), mh = mapHeight(targetMap);
    const s = Math.max(8, Math.floor(Math.min((w - 20) / mw, (h - 20) / mh)));
    const bw = mw * s, bh = mh * s, ox = (w - bw) * 0.5, oy = (h - bh) * 0.5;
    g.drawImage(renderStaticBoard(targetMap, s, false), ox, oy, bw, bh);

    for (const mon of targetMap.monsters || []) {
      const info = monsterById(mon.content), sz = info ? info.token_size || 1 : 1;
      drawBoardToken(g, { cx: ox + (mon.x + sz * 0.5) * s, cy: oy + (mon.y + sz * 0.5) * s, rad: Math.max(4, s * sz * 0.38), isHero: false, modelKey: mon.content, fallbackText: (info ? info.name : mon.content).slice(0, 2) });
    }
    for (const hr of targetMap.heroes || []) {
      const found = heroBySheet(hr.id, targetMap);
      drawBoardToken(g, { cx: ox + (hr.x + 0.5) * s, cy: oy + (hr.y + 0.5) * s, rad: Math.max(4, s * 0.40), isHero: true, modelKey: getHeroModelKey(hr, targetMap), fallbackText: (found ? found.hero.name : hr.id).slice(0, 2) });
    }
  }

  // =========================================================================
  // BRUSHES, LINE PAINTING, PLACEMENT, MOVE & RESIZE
  // =========================================================================
  function getBrushCells(x, y, sz) {
    const out = [], w = mapWidth(map), h = mapHeight(map), half = Math.floor((sz - 1) / 2);
    for (let dy = 0; dy < sz; dy++) for (let dx = 0; dx < sz; dx++) {
      const cx = x - half + dx, cy = y - half + dy;
      if (cx >= 0 && cx < w && cy >= 0 && cy < h) out.push([cx, cy]);
    }
    return out;
  }

  function bresenhamLine(x0, y0, x1, y1) {
    const pts = [];
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy, x = x0, y = y0;
    while (true) {
      pts.push([x, y]);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
    return pts;
  }

  function evaluatePlacement(brush, x, y) {
    const w = mapWidth(map), h = mapHeight(map);
    if (x < 0 || y < 0 || x >= w || y >= h) return { ok: false, reason: "Outside board", cells: [] };
    if (brush.type === "tile" || brush.type === "chasm" || brush.type === "erase") {
      const cells = getBrushCells(x, y, brush.type === "erase" ? 1 : brushSize);
      if (brush.type === "chasm" && !isChasm(x, y) && (map.scene?.chasm?.length || 0) >= LIMITS.max_chasm) return { ok: false, reason: "Max 96 chasm squares", cells };
      return { ok: true, cells };
    }
    if (brush.type === "prop") {
      if (propAt(x, y)?.kind !== brush.kind && (map.scene?.props?.length || 0) >= LIMITS.max_props) return { ok: false, reason: "Max 48 props", cells: [[x, y]] };
      if (isChasm(x, y)) return { ok: false, reason: "Can't place over chasm", cells: [[x, y]] };
      return { ok: true, cells: [[x, y]] };
    }
    if (brush.type === "hero") {
      const ch = cellAt(x, y);
      if (ch === "C" || isChasm(x, y)) return { ok: false, reason: "Can't stand in a chasm", cells: [[x, y]] };
      if (ch === "H") return { ok: false, reason: "Blocked by wall or prop", cells: [[x, y]] };
      if (ch === "T") return { ok: false, reason: "Blocked by tree", cells: [[x, y]] };
      const existing = map.heroes.find((hr) => (hr.id === brush.sheetId) || (!brush.isCustom && heroBySheet(hr.id, map)?.hero.key === brush.heroKey));
      if (!existing && map.heroes.length >= LIMITS.max_heroes) return { ok: false, reason: "Max 6 heroes", cells: [[x, y]] };
      if (!existing && map.heroes.length + map.monsters.length >= LIMITS.max_creatures) return { ok: false, reason: "Max 24 figures", cells: [[x, y]] };
      if (monsterCovering(x, y)) return { ok: false, reason: "Monster stands here", cells: [[x, y]] };
      const other = heroAt(x, y);
      if (other && other !== existing) return { ok: false, reason: "Another hero stands here", cells: [[x, y]] };
      return { ok: true, cells: [[x, y]] };
    }
    if (brush.type === "monster") {
      const cells = monsterFootprint(brush.id, x, y);
      if (map.heroes.length + (map.monsters?.length || 0) >= LIMITS.max_creatures) return { ok: false, reason: "Max 24 figures", cells };
      for (const [cx, cy] of cells) {
        if (cx < 0 || cy < 0 || cx >= w || cy >= h) return { ok: false, reason: "Extends past board edge", cells };
        const ch = cellAt(cx, cy);
        if (ch === "C" || isChasm(cx, cy)) return { ok: false, reason: "Can't stand in a chasm", cells };
        if (ch === "H") return { ok: false, reason: "Needs open floor", cells };
        if (ch === "T") return { ok: false, reason: "Blocked by tree", cells };
        if (heroAt(cx, cy) || monsterCovering(cx, cy)) return { ok: false, reason: "Space occupied", cells };
      }
      return { ok: true, cells };
    }
    return { ok: true, cells: [[x, y]] };
  }

  function evaluateMovePiece(kind, index, x, y) {
    const w = mapWidth(map), h = mapHeight(map);
    if (x < 0 || y < 0 || x >= w || y >= h) return { ok: false, reason: "Outside board", cells: [] };
    if (kind === "hero") {
      const hr = map.heroes[index];
      if (!hr) return { ok: false, reason: "", cells: [] };
      const ch = cellAt(x, y);
      if (ch === "H" || ch === "T" || ch === "C" || isChasm(x, y)) return { ok: false, reason: "Needs open floor", cells: [[x, y]] };
      const oh = heroAt(x, y);
      if (oh && oh !== hr) return { ok: false, reason: "Another hero stands here", cells: [[x, y]] };
      if (monsterCovering(x, y)) return { ok: false, reason: "Monster stands here", cells: [[x, y]] };
      return { ok: true, cells: [[x, y]] };
    }
    if (kind === "monster") {
      const mon = map.monsters[index];
      if (!mon) return { ok: false, reason: "", cells: [] };
      const cells = monsterFootprint(mon.content, x, y);
      for (const [cx, cy] of cells) {
        if (cx < 0 || cy < 0 || cx >= w || cy >= h) return { ok: false, reason: "Extends past edge", cells };
        const ch = cellAt(cx, cy);
        if (ch === "H" || ch === "T" || ch === "C" || isChasm(cx, cy)) return { ok: false, reason: "Needs open floor", cells };
        if (heroAt(cx, cy)) return { ok: false, reason: "Hero stands here", cells };
        const om = monsterCovering(cx, cy);
        if (om && om !== mon) return { ok: false, reason: "Space occupied", cells };
      }
      return { ok: true, cells };
    }
    if (kind === "prop") {
      const pr = map.scene?.props?.[index];
      if (!pr) return { ok: false, reason: "", cells: [] };
      if (isChasm(x, y)) return { ok: false, reason: "Can't place over chasm", cells: [[x, y]] };
      const op = propAt(x, y);
      if (op && op !== pr) return { ok: false, reason: "Another prop here", cells: [[x, y]] };
      return { ok: true, cells: [[x, y]] };
    }
    return { ok: false, reason: "", cells: [] };
  }

  function commitMovePiece(kind, index, x, y) {
    const check = evaluateMovePiece(kind, index, x, y);
    if (!check.ok) { flashToast(check.reason); return false; }
    markFirstAction();
    if (kind === "hero") {
      const hr = map.heroes[index];
      if (hr.x === x && hr.y === y) return false;
      pushUndo(); hr.x = x; hr.y = y; spawnLandingEffect(x, y, 1);
    } else if (kind === "monster") {
      const mon = map.monsters[index];
      if (mon.x === x && mon.y === y) return false;
      pushUndo(); mon.x = x; mon.y = y; spawnLandingEffect(x, y, monsterById(mon.content)?.token_size || 1);
    } else if (kind === "prop") {
      const pr = map.scene?.props?.[index];
      if (!pr || (pr.x === x && pr.y === y)) return false;
      pushUndo();
      if (!PROP_META[pr.kind]?.floor) setCellChar(pr.x, pr.y, ".");
      pr.x = x; pr.y = y;
      if (PROP_META[pr.kind]?.floor) { if (cellAt(x, y) === "H" || cellAt(x, y) === "T") setCellChar(x, y, "."); }
      else { removeUnitsOn(x, y); setCellChar(x, y, "H"); }
    }
    syncEditorChrome(); invalidateStaticCache(); renderBoard(); renderDrawer(); updateSelectionBubble();
    return true;
  }

  function paintSingleCell(x, y, brush) {
    if (brush.type === "erase") {
      let chg = false;
      const hb = map.heroes.length, mb = map.monsters.length;
      removeUnitsOn(x, y);
      if (map.heroes.length !== hb || map.monsters.length !== mb) chg = true;
      if (propAt(x, y)) { removePropAt(x, y); chg = true; }
      if (isChasm(x, y)) { removeChasmAt(x, y); chg = true; }
      if (cellAt(x, y) !== ".") { setCellChar(x, y, "."); chg = true; }
      return chg;
    }
    if (brush.type === "tile") {
      let chg = false;
      if (brush.id === "H" || brush.id === "T") { removeUnitsOn(x, y); removePropAt(x, y); removeChasmAt(x, y); }
      else { removeChasmAt(x, y); const p = propAt(x, y); if (p && !PROP_META[p.kind]?.floor) removePropAt(x, y); }
      if (cellAt(x, y) !== brush.id) { setCellChar(x, y, brush.id); chg = true; }
      return chg;
    }
    if (brush.type === "chasm") {
      if (isChasm(x, y)) return false;
      if ((map.scene?.chasm?.length || 0) >= LIMITS.max_chasm) return false;
      removeUnitsOn(x, y); removePropAt(x, y); setCellChar(x, y, "C");
      if (!map.scene) map.scene = {};
      if (!map.scene.chasm) map.scene.chasm = [];
      map.scene.chasm.push([x, y]);
      return true;
    }
    return false;
  }

  function applyBrushAt(x, y, opts) {
    const { isDrag = false, forceErase = false, explicitBrush = null, skipUndo = false } = opts || {};
    const brush = forceErase ? { type: "erase" } : (explicitBrush || activeBrush);
    if (!brush) return false;

    if (brush.type === "tile" || brush.type === "chasm" || brush.type === "erase") {
      const cells = getBrushCells(x, y, brush.type === "erase" ? 1 : brushSize);
      let any = false;
      for (const [cx, cy] of cells) {
        if (brush.type === "erase") { if (heroAt(cx, cy) || monsterCovering(cx, cy) || propAt(cx, cy) || isChasm(cx, cy) || cellAt(cx, cy) !== ".") { any = true; break; } }
        else if (brush.type === "tile") { if (cellAt(cx, cy) !== brush.id || isChasm(cx, cy)) { any = true; break; } }
        else if (brush.type === "chasm" && !isChasm(cx, cy)) { any = true; break; }
      }
      if (!any) return false;
      markFirstAction();
      if (!skipUndo) pushUndo();
      let changed = false;
      for (const [cx, cy] of cells) if (paintSingleCell(cx, cy, brush)) changed = true;
      if (changed) { syncEditorChrome(); invalidateStaticCache(); renderBoard(); }
      return changed;
    }

    const check = evaluatePlacement(brush, x, y);
    if (!check.ok) { if (!isDrag && check.reason) flashToast(check.reason); return false; }
    markFirstAction();
    if (!skipUndo) pushUndo();

    if (brush.type === "prop") {
      if (!map.scene) map.scene = {};
      if (!map.scene.props) map.scene.props = [];
      removeChasmAt(x, y); removePropAt(x, y);
      if (PROP_META[brush.kind]?.floor) { if (cellAt(x, y) === "H" || cellAt(x, y) === "T") setCellChar(x, y, "."); }
      else { removeUnitsOn(x, y); setCellChar(x, y, "H"); }
      const entry = { kind: brush.kind, x, y };
      if (ROTATABLE_PROPS.has(brush.kind)) entry.facing = propFacing;
      map.scene.props.push(entry);
      selectPiece("prop", map.scene.props.length - 1);
      announceSr("Placed " + (PROP_META[brush.kind]?.label || brush.kind) + " at " + colLabel(x) + (y + 1));
    } else if (brush.type === "hero") {
      const idx = map.heroes.findIndex((hr) => (hr.id === brush.sheetId) || (!brush.isCustom && heroBySheet(hr.id, map)?.hero.key === brush.heroKey));
      const newEntry = { id: brush.sheetId, x, y };
      if (brush.isCustom) {
        const custom = host.customHeroes().find((c) => c.key === brush.heroKey);
        if (custom?.recipe) newEntry.recipe = clone(custom.recipe);
      }
      if (idx >= 0) { map.heroes[idx] = newEntry; selectPiece("hero", idx); }
      else { map.heroes.push(newEntry); selectPiece("hero", map.heroes.length - 1); }
      spawnLandingEffect(x, y, 1);
      announceSr("Placed hero at " + colLabel(x) + (y + 1));
    } else if (brush.type === "monster") {
      map.monsters.push({ content: brush.id, x, y });
      selectPiece("monster", map.monsters.length - 1);
      spawnLandingEffect(x, y, monsterById(brush.id)?.token_size || 1);
      announceSr("Placed " + (monsterById(brush.id)?.name || brush.id) + " at " + colLabel(x) + (y + 1));
    }
    syncEditorChrome(); invalidateStaticCache(); renderBoard(); renderDrawer();
    return true;
  }

  // =========================================================================
  // SELECTION BUBBLE, PROP ROTATION & RESIZE
  // =========================================================================
  function selectPiece(kind, index) {
    selectedPiece = { kind, index };
    pendingMovePiece = null;
    updateSelectionBubble();
    renderBoard();
  }

  function clearSelection() {
    selectedPiece = null;
    pendingMovePiece = null;
    if (selectionBubble) selectionBubble.hidden = true;
  }

  function updateSelectionBubble() {
    if (!selectedPiece || !map) { if (selectionBubble) selectionBubble.hidden = true; return; }
    const { kind, index } = selectedPiece;
    if (kind === "hero") {
      const hr = map.heroes[index];
      if (!hr) { clearSelection(); return; }
      selectionName.textContent = heroBySheet(hr.id, map)?.hero.name || hr.id;
      btnSelRotate.hidden = true;
      btnSelCopy.hidden = true;
    } else if (kind === "monster") {
      const mon = map.monsters[index];
      if (!mon) { clearSelection(); return; }
      selectionName.textContent = mon.name || monsterById(mon.content)?.name || mon.content;
      btnSelRotate.hidden = true;
      btnSelCopy.hidden = false;
    } else if (kind === "prop") {
      const pr = map.scene?.props?.[index];
      if (!pr) { clearSelection(); return; }
      selectionName.textContent = PROP_META[pr.kind]?.label || pr.kind;
      btnSelRotate.hidden = !ROTATABLE_PROPS.has(pr.kind);
      btnSelCopy.hidden = false;
    }
    selectionBubble.hidden = false;
  }

  function rotateProp(prop) {
    if (!prop || !ROTATABLE_PROPS.has(prop.kind)) return;
    markFirstAction();
    pushUndo();
    const cur = prop.facing || "s";
    prop.facing = FACING_ORDER[(FACING_ORDER.indexOf(cur) + 1) % 4];
    propFacing = prop.facing;
    invalidateStaticCache();
    renderBoard();
    flashToast("Turned " + FACING_LABEL[prop.facing]);
    announceSr("Turned " + (PROP_META[prop.kind]?.label || prop.kind) + " " + FACING_LABEL[prop.facing]);
  }

  function hitPieceAt(x, y) {
    const hi = (map.heroes || []).findIndex((h) => h.x === x && h.y === y);
    if (hi >= 0) return { kind: "hero", index: hi };
    const mi = (map.monsters || []).findIndex((m) => monsterFootprint(m.content, m.x, m.y).some(([cx, cy]) => cx === x && cy === y));
    if (mi >= 0) return { kind: "monster", index: mi };
    const pi = (map.scene?.props || []).findIndex((p) => p.x === x && p.y === y);
    if (pi >= 0) return { kind: "prop", index: pi };
    return null;
  }

  function resizeBoard(newW, newH) {
    const w = Math.max(LIMITS.min_width, Math.min(LIMITS.max_width, newW));
    const h = Math.max(LIMITS.min_height, Math.min(LIMITS.max_height, newH));
    const oldW = mapWidth(map), oldH = mapHeight(map);
    if (w === oldW && h === oldH) return;
    markFirstAction();
    pushUndo();
    const rows = [];
    for (let y = 0; y < h; y++) {
      let row = "";
      for (let x = 0; x < w; x++) row += (x < oldW && y < oldH) ? map.rows[y][x] : ".";
      rows.push(row);
    }
    map.rows = rows;
    map.heroes = (map.heroes || []).filter((hr) => hr.x < w && hr.y < h);
    map.monsters = (map.monsters || []).filter((mon) => monsterFootprint(mon.content, mon.x, mon.y).every(([cx, cy]) => cx < w && cy < h));
    if (map.scene?.chasm) map.scene.chasm = map.scene.chasm.filter((c) => c[0] < w && c[1] < h);
    if (map.scene?.props) map.scene.props = map.scene.props.filter((p) => p.x < w && p.y < h);
    clearSelection();
    syncEditorChrome();
    fitBoardToStage();
    renderDrawer();
    flashToast("Board resized to " + w + " × " + h);
  }

  // =========================================================================
  // JSON IMPORT & EXPORT
  // =========================================================================
  function exportCurrentMapJson() {
    if (!map) return;
    closeMoreMenu();
    const payload = buildExportPayload(map, { forShareLink: false });
    const slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "sandbox-map";
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = slug + ".ffmap.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    flashToast("Downloaded " + slug + ".ffmap.json");
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const check = validateExternalMap(parsed, { allowSavedHeroes: true });
        if (!check.ok) {
          showSandboxError(check.error);
          return;
        }
        openEditorWithMap(check.map, { sourceReady: null, savedId: null, markEdited: true });
        flashToast("Imported " + check.map.name);
      } catch (_e) {
        showSandboxError("That file is not a valid Forests and Faeries map JSON.");
      }
    };
    reader.readAsText(file);
  }

  // =========================================================================
  // RECENT PICKS STRIP & DRAWERS
  // =========================================================================
  function recordRecentPick(label, tool, brush) {
    recentPicks = recentPicks.filter((r) => r.label !== label);
    recentPicks.unshift({ label, tool, brush: clone(brush) });
    if (recentPicks.length > 6) recentPicks.length = 6;
    renderRecentStrip();
  }

  function renderRecentStrip() {
    recentPills.replaceChildren();
    for (const item of recentPicks) {
      const same = activeTool === item.tool && JSON.stringify(activeBrush) === JSON.stringify(item.brush);
      recentPills.appendChild(el("button", {
        type: "button",
        className: "recent-pill" + (same ? " is-active" : ""),
        text: item.label,
        onClick: () => { activeTool = item.tool; activeBrush = clone(item.brush); syncToolRail(); renderRecentStrip(); renderBoard(); }
      }));
    }
  }

  function shrinkSheetOnPhone(label, tool, brush) {
    recordRecentPick(label, tool, brush);
    if (window.innerWidth <= 720) {
      toolDrawer.classList.remove("is-open");
      toolDrawer.classList.add("is-compact");
      recentStrip.hidden = false;
      syncPhoneBoardSlide();
    }
  }

  function syncToolRail() {
    rootEl.querySelectorAll(".rail-btn[data-tool]").forEach((btn) => {
      const on = btn.dataset.tool === activeTool;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  function syncEditorChrome() {
    if (!map || !mapNameInput) return;
    if (document.activeElement !== mapNameInput) mapNameInput.value = map.name;
    const st = getReadiness(map);
    if (readinessPill) {
      readinessPill.textContent = st.text;
      readinessPill.className = "readiness-pill" + (st.ready ? (st.diff.cls ? " " + st.diff.cls : "") : " is-needs");
    }
    if (boardCoords) boardCoords.textContent = mapWidth(map) + " × " + mapHeight(map);
    updateHistoryButtons();
  }

  function setTool(toolName, { toggleIfSame = false } = {}) {
    const phone = window.innerWidth <= 720;
    if (toggleIfSame && activeTool === toolName) {
      if (phone) {
        const opening = !toolDrawer.classList.contains("is-open");
        toolDrawer.classList.toggle("is-open", opening);
        toolDrawer.classList.remove("is-compact");
        recentStrip.hidden = true;
        syncPhoneBoardSlide();
      } else {
        toolDrawer.classList.toggle("is-collapsed");
        setTimeout(() => fitBoardToStage(), 180);
      }
      return;
    }
    activeTool = toolName;
    clearSelection();
    if (toolName === "paint" && activeBrush.type !== "tile" && activeBrush.type !== "chasm") activeBrush = { type: "tile", id: "H" };
    if (toolName === "erase") activeBrush = { type: "erase" };
    if (toolName === "props" && activeBrush.type !== "prop") activeBrush = { type: "prop", kind: "brazier" };
    if (toolName === "heroes" && activeBrush.type !== "hero") {
      const f = allHeroes()[0];
      if (f) activeBrush = { type: "hero", heroKey: f.key, sheetId: heroLevelSelection[f.key] || f.default_sheet, isCustom: !!f.isCustom };
    }
    if (toolName === "monsters" && activeBrush.type !== "monster") {
      const m = catalog?.monsters?.[0];
      if (m) activeBrush = { type: "monster", id: m.id };
    }
    syncToolRail();
    renderDrawer();
    if (phone) {
      if (toolName === "erase") {
        toolDrawer.classList.remove("is-open", "is-compact");
        recentStrip.hidden = true;
      } else {
        toolDrawer.classList.add("is-open");
        toolDrawer.classList.remove("is-compact");
        recentStrip.hidden = true;
      }
      syncPhoneBoardSlide();
    } else if (toolDrawer.classList.contains("is-collapsed")) {
      toolDrawer.classList.remove("is-collapsed");
      setTimeout(() => fitBoardToStage(), 180);
    }
    renderBoard();
  }

  function attachDraggablePick(node, brush, label, tool) {
    let down = null, dragging = false;
    const clear = () => { down = null; window.removeEventListener("pointermove", onCheck); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp); };
    const onCheck = (ev) => {
      if (!down || Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 10) return;
      dragging = true;
      clear();
      drawerDragBrush = brush;
      activeBrush = brush;
      if (window.innerWidth <= 720) { toolDrawer.classList.remove("is-open"); syncPhoneBoardSlide(); }
      const move = (e) => { const h = clientToCell(e.clientX, e.clientY); hoverCell = h.x >= 0 && h.y >= 0 && h.x < mapWidth(map) && h.y < mapHeight(map) ? { x: h.x, y: h.y } : null; renderBoard(); };
      const drop = (e) => {
        window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", drop); window.removeEventListener("pointercancel", drop);
        const h = clientToCell(e.clientX, e.clientY);
        if (h.x >= 0 && h.y >= 0 && h.x < mapWidth(map) && h.y < mapHeight(map)) applyBrushAt(h.x, h.y, { explicitBrush: brush });
        drawerDragBrush = null; hoverCell = null; recordRecentPick(label, tool, brush); renderBoard();
      };
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", drop); window.addEventListener("pointercancel", drop);
    };
    const onUp = () => clear();
    node.addEventListener("pointerdown", (ev) => {
      if (ev.button !== 0 || ev.target.closest("select, option, button")) return;
      dragging = false; down = { x: ev.clientX, y: ev.clientY };
      window.addEventListener("pointermove", onCheck); window.addEventListener("pointerup", onUp); window.addEventListener("pointercancel", onUp);
    });
    node.addEventListener("click", (ev) => {
      if (dragging || ev.target.closest("select, option, button")) return;
      activeBrush = brush;
      renderDrawer();
      shrinkSheetOnPhone(label, tool, brush);
    });
  }

  function renderDrawer() {
    if (!map || !catalog || !drawerBody) return;
    drawerBody.replaceChildren();

    if (activeTool === "paint") {
      drawerEyebrow.textContent = "Terrain, Theme & Light";
      drawerTitle.textContent = "Paint";

      drawerBody.appendChild(el("span", { className: "drawer-sublabel", text: "World theme" }));
      const swGrid = el("div", { className: "theme-swatch-grid", role: "radiogroup", "aria-label": "World theme" });
      for (const [id, th] of Object.entries(THEMES)) {
        const c = el("canvas", { className: "theme-swatch-canvas", "aria-hidden": "true" });
        drawThemeSwatchCanvas(c, id);
        swGrid.appendChild(el("button", {
          type: "button",
          className: "theme-swatch-btn" + (map.theme === id ? " is-selected" : ""),
          role: "radio",
          "aria-checked": String(map.theme === id),
          title: th.fullLabel,
          onClick: () => {
            if (map.theme !== id) {
              markFirstAction(); pushUndo(); map.theme = id;
              invalidateStaticCache(); initFireflies(); renderBoard(); renderDrawer(); ensureAnimLoop();
            }
          }
        }, c, el("span", { text: th.label })));
      }
      drawerBody.appendChild(swGrid);

      const pills = el("div", { className: "brush-size-pills", role: "group", "aria-label": "Brush size" });
      for (const sz of [1, 2, 3]) {
        pills.appendChild(el("button", {
          type: "button",
          className: "brush-size-btn" + (brushSize === sz ? " is-active" : ""),
          "aria-pressed": String(brushSize === sz),
          text: sz + "×" + sz,
          onClick: () => { brushSize = sz; renderDrawer(); renderBoard(); }
        }));
      }
      drawerBody.appendChild(el("div", { className: "brush-size-row" }, el("span", { className: "drawer-sublabel", text: "Brush size" }), pills));

      const grid = el("div", { className: "tile-grid" });
      for (const item of PAINT_TILES) {
        const brush = item.kind === "chasm" ? { type: "chasm" } : { type: "tile", id: item.id };
        const sel = (item.kind === "chasm" && activeBrush.type === "chasm") || (item.kind === "tile" && activeBrush.type === "tile" && activeBrush.id === item.id);
        const btn = el("button", { type: "button", className: "craft-tile" + (sel ? " is-selected" : ""), "aria-pressed": String(sel) },
          el("div", { className: "tile-top-row" }, el("span", { className: "tile-swatch " + item.sw, "aria-hidden": "true" })),
          el("span", { className: "craft-tile-name", text: item.name }),
          el("span", { className: "craft-tile-sub", text: item.sub })
        );
        btn.addEventListener("click", () => { activeBrush = brush; renderDrawer(); shrinkSheetOnPhone(item.name, "paint", brush); });
        grid.appendChild(btn);
      }
      drawerBody.appendChild(grid);

      drawerBody.appendChild(el("span", { className: "drawer-sublabel", text: "Board size" }));
      const mw = mapWidth(map), mh = mapHeight(map);
      const makeStepper = (label, val, min, max, onStep) => el("div", { className: "stepper-box" },
        el("span", { className: "stepper-label", text: label }),
        el("div", { className: "stepper-controls" },
          el("button", { type: "button", className: "stepper-btn", "aria-label": "Decrease " + label, disabled: val <= min, text: "−", onClick: () => onStep(-1) }),
          el("span", { className: "stepper-val", text: String(val) }),
          el("button", { type: "button", className: "stepper-btn", "aria-label": "Increase " + label, disabled: val >= max, text: "+", onClick: () => onStep(1) })
        )
      );
      drawerBody.appendChild(el("div", { className: "size-stepper-row" },
        makeStepper("Width", mw, LIMITS.min_width, LIMITS.max_width, (d) => resizeBoard(mw + d, mh)),
        makeStepper("Height", mh, LIMITS.min_height, LIMITS.max_height, (d) => resizeBoard(mw, mh + d))
      ));

      drawerBody.appendChild(el("div", { className: "drawer-actions-row" },
        el("button", {
          type: "button", className: "drawer-mini-btn", text: "Wall border",
          onClick: fillBorderWalls
        }),
        el("button", {
          type: "button", className: "drawer-mini-btn", text: "Dim all floor",
          onClick: () => {
            markFirstAction(); pushUndo();
            for (let y = 0; y < mapHeight(map); y++) for (let x = 0; x < mapWidth(map); x++) if (cellAt(x, y) === ".") setCellChar(x, y, "d");
            invalidateStaticCache(); renderBoard();
          }
        })
      ));

      // Battle AI & Monster control options (synced with app.js)
      drawerBody.appendChild(el("span", { className: "drawer-sublabel", text: "Battle settings" }));
      const aiSel = el("select", { className: "battle-opt-select", "aria-label": "Monster AI difficulty" },
        el("option", { value: "native", selected: monsterAi === "native", text: "Easy (shows stats)" }),
        el("option", { value: "tactical", selected: monsterAi === "tactical", text: "Medium (shows stats)" }),
        el("option", { value: "tactical_preview", selected: monsterAi === "tactical_preview", text: "Hard (hides stats)" })
      );
      aiSel.addEventListener("change", () => {
        monsterAi = aiSel.value;
        window.FFGame?.setMonsterAi?.(monsterAi);
      });
      const ctrlSel = el("select", { className: "battle-opt-select", "aria-label": "Monster control" },
        el("option", { value: "ai", selected: monsterControl === "ai", text: "Engine AI" }),
        el("option", { value: "manual", selected: monsterControl === "manual", text: "Played by you" })
      );
      ctrlSel.addEventListener("change", () => { monsterControl = ctrlSel.value; });

      drawerBody.appendChild(el("div", { className: "battle-opts-grid" },
        el("label", { className: "battle-opt-field" }, el("span", { className: "battle-opt-label", text: "Monster AI" }), aiSel),
        el("label", { className: "battle-opt-field" }, el("span", { className: "battle-opt-label", text: "Monsters" }), ctrlSel)
      ));
      return;
    }

    if (activeTool === "props") {
      drawerEyebrow.textContent = "3D Furnishings & Light";
      drawerTitle.textContent = "Props";
      drawerBody.appendChild(el("p", { className: "drawer-hint", text: "Drag onto the board or tap then tap. Press R to turn." }));
      const grid = el("div", { className: "portrait-grid" });
      for (const p of catalog.props || []) {
        const meta = PROP_META[p.kind] || { label: p.label || p.kind, note: "" };
        const sel = activeBrush.type === "prop" && activeBrush.kind === p.kind;
        const c = el("canvas", { className: "prop-sprite-canvas", "aria-hidden": "true" });
        drawPropPreviewCanvas(c, p.kind, 0);
        const stage = el("div", { className: "bust-stage " + (meta.lights ? "stage-prop-lit" : "stage-prop") }, c);
        if (meta.lights) stage.appendChild(el("span", { className: "bust-badge-tr", title: "Casts flickering light" }, el("span", { className: "light-dot" })));

        const card = el("div", {
          className: "portrait-card" + (sel ? " is-selected" : ""),
          role: "button", tabindex: "0", "aria-pressed": String(sel),
          onKeydown: (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); activeBrush = { type: "prop", kind: p.kind }; renderDrawer(); } }
        }, stage, el("div", { className: "portrait-foot" },
          el("span", { className: "portrait-name", text: meta.label }),
          el("div", { className: "portrait-meta-row" }, el("span", { text: meta.note }))
        ));
        attachDraggablePick(card, { type: "prop", kind: p.kind }, meta.label, "props");
        grid.appendChild(card);
      }
      drawerBody.appendChild(grid);
      return;
    }

    if (activeTool === "heroes") {
      drawerEyebrow.textContent = "Party (" + map.heroes.length + " of " + LIMITS.max_heroes + ")";
      drawerTitle.textContent = "Heroes";

      drawerBody.appendChild(el("button", {
        type: "button", className: "drawer-forge-btn",
        onClick: () => host.openHeroBuilder({ mode: "create" })
      }, svgUse("ico-plus", "ico ico-xs"), el("span", { text: "Create a custom hero" })));

      const grid = el("div", { className: "portrait-grid" });
      for (const h of allHeroes()) {
        const chosen = h.isCustom ? h.default_sheet : (heroLevelSelection[h.key] || h.default_sheet);
        const placed = map.heroes.find((item) => h.isCustom ? item.id === h.default_sheet : heroBySheet(item.id, map)?.hero.key === h.key);
        const sel = activeBrush.type === "hero" && activeBrush.heroKey === h.key;

        const bCan = el("canvas", { className: "bust-canvas", "aria-hidden": "true" });
        const modelKey = h.model_key || CLASS_MODEL[String(h.class_label || "").toLowerCase()] || "guy";
        const stage = el("div", { className: "bust-stage stage-hero" },
          drawBustCanvas(bCan, modelKey) ? bCan : svgUse("crest-fallback", "ico bust-fallback"),
          placed ? el("span", { className: "bust-badge-tl is-placed", text: colLabel(placed.x) + (placed.y + 1) })
            : (h.isCustom ? el("span", { className: "bust-badge-tl", text: "Custom" }) : null)
        );

        let metaRight;
        if (h.isCustom) {
          metaRight = el("span", { text: "Lv " + (h.levels[0]?.level || 1) });
        } else {
          const lvSel = el("select", { className: "hero-level-select", "aria-label": h.name + " level" },
            ...(h.levels || []).map((lv) => el("option", { value: lv.sheet_id, selected: lv.sheet_id === chosen, text: "Lv " + lv.level }))
          );
          lvSel.addEventListener("change", () => {
            heroLevelSelection[h.key] = lvSel.value;
            activeBrush = { type: "hero", heroKey: h.key, sheetId: lvSel.value, isCustom: false };
            if (placed) { pushUndo(); placed.id = lvSel.value; syncEditorChrome(); renderBoard(); }
            renderDrawer();
          });
          metaRight = lvSel;
        }

        const footKids = [
          el("span", { className: "portrait-name", text: h.name }),
          el("div", { className: "portrait-meta-row" }, el("span", { text: h.class_label }), metaRight)
        ];
        if (h.isCustom) {
          const row = el("div", { className: "custom-hero-actions" },
            el("button", { type: "button", className: "custom-hero-mini", text: "Edit", onClick: () => host.openHeroBuilder({ mode: "edit", heroId: h.savedId }) }),
            (h.levels[0]?.level || 1) < 3
              ? el("button", { type: "button", className: "custom-hero-mini", text: "Lv+", onClick: () => host.openHeroBuilder({ mode: "levelup", heroId: h.savedId }) })
              : null
          );
          footKids.push(row);
        }

        const brush = { type: "hero", heroKey: h.key, sheetId: chosen, isCustom: !!h.isCustom };
        const card = el("div", {
          className: "portrait-card" + (sel ? " is-selected" : "") + (placed ? " is-placed" : ""),
          role: "button", tabindex: "0", "aria-pressed": String(sel),
          onKeydown: (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); activeBrush = brush; renderDrawer(); } }
        }, stage, el("div", { className: "portrait-foot" }, ...footKids));
        attachDraggablePick(card, brush, h.name.split(" ")[0], "heroes");
        grid.appendChild(card);
      }
      drawerBody.appendChild(grid);
      return;
    }

    if (activeTool === "monsters") {
      drawerEyebrow.textContent = "Foes (" + map.monsters.length + " placed)";
      drawerTitle.textContent = "Monsters";

      const gridWrap = el("div");
      const searchIn = el("input", { type: "search", className: "search-input", placeholder: "Search monsters…", value: monsterSearch, "aria-label": "Search monsters" });
      searchIn.addEventListener("input", () => { monsterSearch = searchIn.value; renderMonsterGrid(gridWrap); });
      drawerBody.appendChild(el("div", { className: "search-box" }, svgUse("ico-search", "ico"), searchIn));

      const cats = ["All", ...Array.from(new Set((catalog.monsters || []).map((m) => m.category)))];
      const pills = el("div", { className: "cat-pills", role: "tablist", "aria-label": "Monster groups" });
      for (const c of cats) {
        pills.appendChild(el("button", {
          type: "button", className: "cat-pill" + (monsterCategory === c ? " is-active" : ""), role: "tab", "aria-selected": String(monsterCategory === c), text: c,
          onClick: () => { monsterCategory = c; renderDrawer(); }
        }));
      }
      drawerBody.appendChild(pills);
      renderMonsterGrid(gridWrap);
      drawerBody.appendChild(gridWrap);
      return;
    }

    drawerEyebrow.textContent = "Clear square or figure";
    drawerTitle.textContent = "Erase";
    drawerBody.appendChild(el("p", { className: "drawer-hint", text: "Tap or drag across any wall, tree, chasm, prop, hero, or monster to clear it back to bright floor. Right-click or Delete also erases." }));
  }

  function renderMonsterGrid(container) {
    container.replaceChildren();
    const q = monsterSearch.trim().toLowerCase();
    const list = (catalog.monsters || []).filter((m) => (monsterCategory === "All" || m.category === monsterCategory) && (!q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)));
    if (!list.length) { container.appendChild(el("p", { className: "drawer-hint", text: "No monsters match that filter." })); return; }

    const grid = el("div", { className: "portrait-grid" });
    for (const m of list) {
      const tier = toughnessTier(m);
      const sel = activeBrush.type === "monster" && activeBrush.id === m.id;
      const bCan = el("canvas", { className: "bust-canvas", "aria-hidden": "true" });
      const stage = el("div", { className: "bust-stage " + (CAT_STAGE[m.category] || "stage-monsters") },
        drawBustCanvas(bCan, m.id) ? bCan : svgUse("crest-fallback", "ico bust-fallback")
      );
      if (m.token_size >= 2) stage.appendChild(el("span", { className: "bust-badge-tl is-large", text: "Large 2×2" }));
      else if (m.size === "small" || m.size === "tiny") stage.appendChild(el("span", { className: "bust-badge-tl", text: m.size === "tiny" ? "Tiny" : "Small" }));

      const pips = el("span", { className: "tough-mark tier-" + tier.pips, title: tier.label + " foe" },
        ...[1, 2, 3, 4].map((i) => el("span", { className: "tough-pip" + (i <= tier.pips ? " is-on" : "") }))
      );
      stage.appendChild(el("span", { className: "bust-badge-tr" }, pips));

      const meta = el("div", { className: "portrait-meta-row" }, el("span", { text: tier.label }));
      if (m.fly) meta.appendChild(el("span", { className: "fly-tag" }, svgUse("ico-wing", "ico ico-xs"), "Flies"));

      const brush = { type: "monster", id: m.id };
      const card = el("div", {
        className: "portrait-card" + (sel ? " is-selected" : ""),
        role: "button", tabindex: "0", "aria-pressed": String(sel),
        onKeydown: (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); activeBrush = brush; renderDrawer(); } }
      }, stage, el("div", { className: "portrait-foot" },
        el("span", { className: "portrait-name", text: m.name }),
        meta
      ));
      attachDraggablePick(card, brush, m.name, "monsters");
      grid.appendChild(card);
    }
    container.appendChild(grid);
  }

  // =========================================================================
  // 3D PREVIEW (LIVE EmberScene.createViewer, THROTTLED & CLEANLY DISPOSED)
  // =========================================================================
  function set3DMode(on) {
    is3DActive = on;
    if (btnToggle3D) btnToggle3D.setAttribute("aria-pressed", String(on));
    if (preview3D) preview3D.hidden = !on;
    if (active3DController) {
      active3DController.cleanup?.();
      active3DController = null;
    }
    if (on && map) {
      const ctrl = host.preview3d(clone(map), preview3DHost);
      preview3DNote.textContent = (ctrl && ctrl.note) || "";
      active3DController = ctrl || null;
    } else if (preview3DHost) {
      preview3DHost.replaceChildren();
      ensureAnimLoop();
    }
  }

  // =========================================================================
  // GALLERY & MODE SWITCHING (ALL CLASSES ALIGNED WITH sandbox.css!)
  // =========================================================================
  function renderGallery() {
    if (!dioramaGrid) return;
    dioramaGrid.replaceChildren();
    for (const entry of readyMaps) {
      const data = entry.map, th = THEMES[data.theme] || THEMES.ossuary;
      const playBtn = el("button", {
        type: "button",
        className: "diorama-play-btn",
        onClick: () => {
          map = clone(data);
          sourceReadyId = entry.id;
          activeSavedId = null;
          host.play(map);
        }
      }, svgUse("ico-play", "ico ico-xs"), el("span", { text: "Play" }));

      dioramaGrid.appendChild(el("article", { className: "diorama-card", "data-theme": data.theme, role: "listitem" },
        el("div", { className: "diorama-stage" },
          el("div", { className: "diorama-badges" },
            el("span", { className: "diorama-theme-tag", text: th.fullLabel }),
            el("span", { className: "diorama-size-tag", text: mapWidth(data) + "×" + mapHeight(data) })
          ),
          el("img", { className: "diorama-img", src: entry.previewSrc, alt: data.name + " 3D diorama", loading: "lazy", decoding: "async" }),
          el("div", { className: "diorama-stage-fade", "aria-hidden": "true" })
        ),
        el("div", { className: "diorama-body" },
          el("h3", { className: "diorama-title", text: data.name }),
          el("p", { className: "diorama-story", text: entry.story }),
          el("div", { className: "diorama-actions" },
            playBtn,
            el("button", {
              type: "button",
              className: "ghost-btn diorama-remix-btn",
              text: "Make it yours",
              onClick: () => openEditorWithMap(clone(data), { sourceReady: entry.id, savedId: null, markEdited: false })
            })
          )
        )
      ));
    }

    // Blueprint "Start from nothing" card
    dioramaGrid.appendChild(el("article", { className: "diorama-card blueprint-card", role: "listitem" },
      el("div", { className: "diorama-stage blueprint-stage" },
        el("div", { className: "diorama-badges" },
          el("span", { className: "diorama-theme-tag", text: "Blank Blueprint" }),
          el("span", { className: "diorama-size-tag", text: "14×10" })
        ),
        el("div", { className: "blueprint-emblem", "aria-hidden": "true" }, svgUse("ico-compass", "ico"))
      ),
      el("div", { className: "diorama-body blueprint-body" },
        el("h3", { className: "diorama-title", text: "Start from nothing" }),
        el("p", { className: "diorama-story", text: "A clean drafting table — sculpt walls, grow oak groves, light halls, and place your own cast." }),
        el("button", {
          type: "button",
          className: "ghost-btn blueprint-btn",
          onClick: () => openEditorWithMap(makeBlankMap(), { sourceReady: null, savedId: null, markEdited: true })
        }, svgUse("ico-plus", "ico ico-xs"), el("span", { text: "Open blank table" }))
      )
    ));
    renderYourMaps();
  }

  function renderYourMaps() {
    if (!yourMapsGrid) return;
    yourMapsGrid.replaceChildren();
    if (!savedMaps.length) {
      yourMapsCount.textContent = "Saved automatically in this browser";
      yourMapsGrid.appendChild(el("div", { className: "your-maps-empty", text: "Worlds you craft or remix appear here automatically — no account needed." }));
      return;
    }
    yourMapsCount.textContent = savedMaps.length + (savedMaps.length === 1 ? " saved world" : " saved worlds");
    for (const saved of savedMaps) {
      const data = saved.map, th = THEMES[data.theme] || THEMES.ossuary, st = getReadiness(data);
      const thumb = el("canvas", { className: "diorama-thumb-canvas", "aria-hidden": "true" });
      requestAnimationFrame(() => renderBoardPreview(thumb, data));
      const playBtn = el("button", {
        type: "button",
        className: "diorama-play-btn",
        onClick: () => {
          if (!st.ready) {
            openEditorWithMap(clone(data), { savedId: saved.id, markEdited: true });
            flashToast(st.text);
            return;
          }
          map = clone(data);
          activeSavedId = saved.id;
          host.play(map);
        }
      }, svgUse("ico-play", "ico ico-xs"), el("span", { text: "Play" }));

      yourMapsGrid.appendChild(el("article", { className: "diorama-card saved-map-card", "data-theme": data.theme, role: "listitem" },
        el("div", { className: "diorama-stage" },
          thumb,
          el("div", { className: "diorama-badges" },
            el("span", { className: "diorama-theme-tag", text: th.fullLabel }),
            el("span", { className: "diorama-size-tag", text: mapWidth(data) + "×" + mapHeight(data) })
          ),
          el("div", { className: "diorama-stage-fade", "aria-hidden": "true" })
        ),
        el("div", { className: "diorama-body" },
          el("h3", { className: "diorama-title", text: data.name }),
          el("div", { className: "saved-map-meta", text: st.ready ? st.text : "Draft · " + st.text }),
          el("div", { className: "saved-map-actions" },
            playBtn,
            el("button", { type: "button", className: "ghost-btn diorama-remix-btn", text: "Edit", onClick: () => openEditorWithMap(clone(data), { savedId: saved.id, markEdited: true }) }),
            el("button", {
              type: "button", className: "sb-icon-btn", "aria-label": "Delete " + data.name,
              onClick: () => { savedMaps = savedMaps.filter((x) => x.id !== saved.id); if (activeSavedId === saved.id) activeSavedId = null; persistSavedMaps(); renderYourMaps(); }
            }, svgUse("ico-trash", "ico ico-sm"))
          )
        )
      ));
    }
  }

  function setMode(next) {
    activeMode = next;
    if (rootEl) rootEl.dataset.mode = next;
    if (galleryView) galleryView.hidden = next !== "gallery";
    if (editorView) editorView.hidden = next !== "editor";
    if (sharedView) sharedView.hidden = next !== "shared";
    if (next !== "editor") {
      if (is3DActive) set3DMode(false);
      closeMoreMenu();
      if (animRafId) { cancelAnimationFrame(animRafId); animRafId = 0; }
    }
  }

  function makeBlankMap() {
    const w = 14, h = 10, rows = [];
    for (let y = 0; y < h; y++) rows.push(y === 0 || y === h - 1 ? "H".repeat(w) : "H" + ".".repeat(w - 2) + "H");
    return { version: 1, name: "New Glade", theme: "woodland", rows, heroes: [], monsters: [], scene: { props: [], chasm: [] } };
  }

  function openEditorWithMap(mapData, opts) {
    const { sourceReady = null, savedId = null, markEdited = false } = opts || {};
    map = clone(mapData);
    if (!map.scene) map.scene = {};
    if (!map.scene.props) map.scene.props = [];
    if (!map.scene.chasm) map.scene.chasm = [];
    const synced = syncChasmData(map);
    map.rows = synced.rows;
    map.scene.chasm = synced.chasm;
    if (!map.heroes) map.heroes = [];
    if (!map.monsters) map.monsters = [];

    sourceReadyId = sourceReady;
    activeSavedId = savedId;
    editedSinceOpen = markEdited;
    undoStack = []; redoStack = [];
    clearSelection();
    userRotationOverride = null;
    kbCursor = { x: Math.floor(mapWidth(map) / 2), y: Math.floor(mapHeight(map) / 2) };
    set3DMode(false);
    setMode("editor");

    activeTool = "paint";
    activeBrush = { type: "tile", id: "H" };
    toolDrawer.classList.remove("is-open", "is-compact", "is-collapsed");
    recentStrip.hidden = true;
    boardHintLine.hidden = firstActionDone;

    syncToolRail();
    syncEditorChrome();
    renderDrawer();
    requestAnimationFrame(() => fitBoardToStage());
  }

  function openSharedMapView(sharedMap) {
    sharedMapCandidate = sharedMap;
    const th = THEMES[sharedMap.theme] || THEMES.ossuary;
    const diff = estimateDifficulty(sharedMap);
    sharedThemeLabel.textContent = th.fullLabel + " · Shared World";
    sharedTitle.textContent = sharedMap.name;
    sharedMeta.textContent = sharedMap.heroes.length + " heroes against " + sharedMap.monsters.length + " monsters" + (diff.label ? " (" + diff.label + ")" : "") + " on a " + mapWidth(sharedMap) + "×" + mapHeight(sharedMap) + " " + th.fullLabel + " board.";
    setMode("shared");
    requestAnimationFrame(() => renderBoardPreview(sharedCanvas, sharedMap));
  }

  // =========================================================================
  // DIALOGS & OVERFLOW MENU
  // =========================================================================
  function openSheet(sheetEl, triggerEl) {
    sheetReturnFocus = triggerEl || document.activeElement;
    activeSheet = sheetEl;
    sheetEl.hidden = false;
    sheetEl.querySelector("[data-close-sheet]")?.focus();
  }

  function closeSheet() {
    if (!activeSheet) return;
    activeSheet.hidden = true;
    const ret = sheetReturnFocus;
    activeSheet = null; sheetReturnFocus = null;
    if (ret && typeof ret.focus === "function") ret.focus();
  }

  function closeMoreMenu() {
    if (!barMoreMenu) return;
    barMoreMenu.hidden = true;
    if (btnBarMore) btnBarMore.setAttribute("aria-expanded", "false");
  }

  // =========================================================================
  // BOARD POINTER, TOUCH & KEYBOARD INTERACTION
  // =========================================================================
  function bindBoardEvents() {
    boardCanvas.addEventListener("contextmenu", (ev) => ev.preventDefault());

    boardCanvas.addEventListener("pointerdown", (ev) => {
      if (!map || activeMode !== "editor" || is3DActive) return;
      closeMoreMenu();
      boardCanvas.setPointerCapture(ev.pointerId);
      if (ev.pointerType === "touch") {
        activeTouches.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        if (activeTouches.size === 2) {
          isPainting = false; rectDrag = null; grabDrag = null;
          const [a, b] = Array.from(activeTouches.values());
          pinchState = { dist: Math.hypot(b.x - a.x, b.y - a.y) || 1, midX: (a.x + b.x) * 0.5, midY: (a.y + b.y) * 0.5, zoom, panX, panY };
          return;
        }
      }

      const hit = clientToCell(ev.clientX, ev.clientY);
      const inB = hit.x >= 0 && hit.y >= 0 && hit.x < mapWidth(map) && hit.y < mapHeight(map);

      if (ev.button === 1 || spaceHeld) {
        isPanning = true;
        panStart = { x: ev.clientX, y: ev.clientY, panX, panY };
        boardCanvas.classList.add("cursor-panning");
        return;
      }

      const edge = hitTestResizeEdge(hit.px, hit.py, hit.metrics);
      if (edge && ev.button === 0) {
        resizeDrag = { edge, startX: ev.clientX, startY: ev.clientY, origW: mapWidth(map), origH: mapHeight(map), previewW: mapWidth(map), previewH: mapHeight(map) };
        return;
      }
      if (!inB) { clearSelection(); renderBoard(); return; }

      kbCursor = { x: hit.x, y: hit.y };

      if (pendingMovePiece && ev.button === 0) {
        const { kind, index } = pendingMovePiece;
        if (commitMovePiece(kind, index, hit.x, hit.y)) pendingMovePiece = null;
        return;
      }

      const paintTool = activeBrush.type === "tile" || activeBrush.type === "chasm" || activeBrush.type === "erase";
      if (ev.shiftKey && paintTool && ev.button === 0) {
        rectDrag = { startX: hit.x, startY: hit.y, curX: hit.x, curY: hit.y, erase: activeBrush.type === "erase" };
        renderBoard();
        return;
      }

      if (ev.button === 0 && activeBrush.type !== "erase") {
        const piece = hitPieceAt(hit.x, hit.y);
        if (piece && !(activeBrush.type === "prop" && piece.kind === "prop" && map.scene.props[piece.index]?.kind === activeBrush.kind)) {
          grabDrag = { kind: piece.kind, index: piece.index, startPx: ev.clientX, startPy: ev.clientY, curX: hit.x, curY: hit.y, moved: false };
          selectPiece(piece.kind, piece.index);
          return;
        }
      }

      clearSelection();
      paintErase = ev.button === 2 || activeBrush.type === "erase";
      isPainting = paintErase || activeBrush.type === "tile" || activeBrush.type === "chasm";
      lastPaintCell = { x: hit.x, y: hit.y };
      if (applyBrushAt(hit.x, hit.y, { isDrag: false, forceErase: paintErase })) renderDrawer();
    });

    boardCanvas.addEventListener("pointermove", (ev) => {
      if (!map || activeMode !== "editor" || is3DActive) return;
      if (ev.pointerType === "touch" && activeTouches.has(ev.pointerId)) {
        activeTouches.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        if (activeTouches.size === 2 && pinchState) {
          const [a, b] = Array.from(activeTouches.values());
          const dist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          zoom = Math.max(0.55, Math.min(2.6, pinchState.zoom * (dist / pinchState.dist)));
          panX = pinchState.panX + ((a.x + b.x) * 0.5 - pinchState.midX);
          panY = pinchState.panY + ((a.y + b.y) * 0.5 - pinchState.midY);
          renderBoard();
          return;
        }
      }

      const hit = clientToCell(ev.clientX, ev.clientY);
      const inB = hit.x >= 0 && hit.y >= 0 && hit.x < mapWidth(map) && hit.y < mapHeight(map);

      if (resizeDrag) {
        const dx = Math.round((ev.clientX - resizeDrag.startX) / hit.metrics.s);
        const dy = Math.round((ev.clientY - resizeDrag.startY) / hit.metrics.s);
        resizeDrag.previewW = (resizeDrag.edge === "e" || resizeDrag.edge === "se") ? Math.max(LIMITS.min_width, Math.min(LIMITS.max_width, resizeDrag.origW + dx)) : resizeDrag.origW;
        resizeDrag.previewH = (resizeDrag.edge === "s" || resizeDrag.edge === "se") ? Math.max(LIMITS.min_height, Math.min(LIMITS.max_height, resizeDrag.origH + dy)) : resizeDrag.origH;
        renderBoard(); return;
      }
      if (isPanning && panStart) {
        panX = panStart.panX + (ev.clientX - panStart.x); panY = panStart.panY + (ev.clientY - panStart.y);
        renderBoard(); return;
      }
      if (rectDrag && inB) { rectDrag.curX = hit.x; rectDrag.curY = hit.y; renderBoard(); return; }
      if (grabDrag) {
        if (!grabDrag.moved && Math.hypot(ev.clientX - grabDrag.startPx, ev.clientY - grabDrag.startPy) > 7) grabDrag.moved = true;
        hoverCell = inB ? { x: hit.x, y: hit.y } : null;
        if (inB) { grabDrag.curX = hit.x; grabDrag.curY = hit.y; }
        renderBoard(); return;
      }

      const prev = hoverCell;
      hoverCell = inB ? { x: hit.x, y: hit.y } : null;
      boardCoords.textContent = inB ? colLabel(hit.x) + (hit.y + 1) + " · " + mapWidth(map) + " × " + mapHeight(map) : mapWidth(map) + " × " + mapHeight(map);

      const edge = hitTestResizeEdge(hit.px, hit.py, hit.metrics);
      const piece = activeBrush.type !== "erase" && inB ? hitPieceAt(hit.x, hit.y) : null;
      boardCanvas.classList.toggle("cursor-ew", edge === "e");
      boardCanvas.classList.toggle("cursor-ns", edge === "s");
      boardCanvas.classList.toggle("cursor-nwse", edge === "se");
      boardCanvas.classList.toggle("cursor-move", !edge && !!piece && !isPainting);

      if (isPainting && inB && lastPaintCell && (hit.x !== lastPaintCell.x || hit.y !== lastPaintCell.y)) {
        for (const [px, py] of bresenhamLine(lastPaintCell.x, lastPaintCell.y, hit.x, hit.y)) {
          applyBrushAt(px, py, { isDrag: true, forceErase: paintErase, skipUndo: true });
        }
        lastPaintCell = { x: hit.x, y: hit.y };
        return;
      }
      if ((prev?.x !== hoverCell?.x) || (prev?.y !== hoverCell?.y)) renderBoard();
    });

    const endPtr = (ev) => {
      activeTouches.delete(ev.pointerId);
      if (activeTouches.size < 2) pinchState = null;
      if (resizeDrag) { const { previewW, previewH } = resizeDrag; resizeDrag = null; resizeBoard(previewW, previewH); }
      if (rectDrag) {
        const x0 = Math.min(rectDrag.startX, rectDrag.curX), x1 = Math.max(rectDrag.startX, rectDrag.curX);
        const y0 = Math.min(rectDrag.startY, rectDrag.curY), y1 = Math.max(rectDrag.startY, rectDrag.curY);
        const br = rectDrag.erase ? { type: "erase" } : activeBrush;
        rectDrag = null;
        markFirstAction(); pushUndo();
        for (let ry = y0; ry <= y1; ry++) for (let rx = x0; rx <= x1; rx++) paintSingleCell(rx, ry, br);
        syncEditorChrome(); invalidateStaticCache(); renderBoard();
      }
      if (grabDrag) { const g = grabDrag; grabDrag = null; if (g.moved && hoverCell) commitMovePiece(g.kind, g.index, hoverCell.x, hoverCell.y); renderBoard(); }
      isPainting = false; paintErase = false; lastPaintCell = null; isPanning = false; panStart = null;
      boardCanvas.classList.remove("cursor-panning");
    };
    boardCanvas.addEventListener("pointerup", endPtr);
    boardCanvas.addEventListener("pointercancel", endPtr);
    boardCanvas.addEventListener("pointerleave", () => { if (!isPainting && !grabDrag) { hoverCell = null; boardCoords.textContent = mapWidth(map) + " × " + mapHeight(map); renderBoard(); } });
    boardCanvas.addEventListener("wheel", (ev) => {
      if (!map || activeMode !== "editor" || is3DActive) return;
      ev.preventDefault();
      zoom = Math.max(0.55, Math.min(2.6, zoom * (ev.deltaY < 0 ? 1.12 : 0.89)));
      renderBoard();
    }, { passive: false });

    boardCanvas.addEventListener("focus", () => {
      if (!map) return;
      if (!kbCursor) kbCursor = { x: Math.floor(mapWidth(map) / 2), y: Math.floor(mapHeight(map) / 2) };
      renderBoard();
      announceSquare(kbCursor.x, kbCursor.y);
    });
    boardCanvas.addEventListener("blur", () => renderBoard());
    boardCanvas.addEventListener("keydown", (ev) => {
      if (!map || activeMode !== "editor" || is3DActive) return;
      if (!kbCursor) kbCursor = { x: 0, y: 0 };
      const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
      if (dirs[ev.key]) {
        ev.preventDefault();
        const [ddx, ddy] = dirs[ev.key];
        const [cdx, cdy] = logicalToDisplay(kbCursor.x, kbCursor.y, map, displayRotated);
        const { dw, dh } = displayDims(map, displayRotated);
        const ndx = Math.max(0, Math.min(dw - 1, cdx + ddx)), ndy = Math.max(0, Math.min(dh - 1, cdy + ddy));
        const [nx, ny] = displayToLogical(ndx, ndy, map, displayRotated);
        kbCursor = { x: nx, y: ny };
        boardCoords.textContent = colLabel(nx) + (ny + 1) + " · " + mapWidth(map) + " × " + mapHeight(map);
        renderBoard();
        announceSquare(nx, ny);
        return;
      }
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        if (pendingMovePiece) {
          if (commitMovePiece(pendingMovePiece.kind, pendingMovePiece.index, kbCursor.x, kbCursor.y)) pendingMovePiece = null;
          return;
        }
        applyBrushAt(kbCursor.x, kbCursor.y, { isDrag: false });
        return;
      }
      if (ev.key === "Delete" || ev.key === "Backspace") {
        ev.preventDefault();
        applyBrushAt(kbCursor.x, kbCursor.y, { forceErase: true });
        announceSr("Cleared " + colLabel(kbCursor.x) + (kbCursor.y + 1));
      }
    });
  }

  function announceSquare(x, y) {
    const parts = [colLabel(x) + (y + 1)];
    const hr = heroAt(x, y); if (hr) parts.push(heroBySheet(hr.id, map)?.hero.name || hr.id);
    const mon = monsterCovering(x, y); if (mon) parts.push(mon.name || monsterById(mon.content)?.name || mon.content);
    const pr = propAt(x, y); if (pr) parts.push(PROP_META[pr.kind]?.label || pr.kind);
    if (!hr && !mon && !pr) {
      if (isChasm(x, y)) parts.push("chasm");
      else parts.push({ ".": "bright floor", d: "dim floor", D: "dark floor", H: "stone wall", T: "oak tree" }[cellAt(x, y)] || "square");
    }
    announceSr(parts.join(", "));
  }

  // =========================================================================
  // SHARE LINK, UI EVENTS & SHELL MOUNTING
  // =========================================================================
  async function handleCopyShareLink() {
    if (!map) return;
    closeMoreMenu();
    const hasCustom = (map.heroes || []).some((h) => typeof h.id === "string" && h.id.startsWith("saved:"));
    const hashData = await encodeMapToHash(buildExportPayload(map, { forShareLink: true }));
    const url = window.location.href.split("#")[0].split("?")[0] + "#map=" + hashData;
    window.history.replaceState(null, "", "#map=" + hashData);
    try {
      await navigator.clipboard.writeText(url);
      flashToast(hasCustom ? "Link copied (custom heroes stay local)" : "Share link copied to clipboard");
    } catch (_e) {
      flashToast("Share link put in the address bar");
    }
  }

  function buildShell() {
    rootEl = $("sandbox-step");
    if (!rootEl) return;
    rootEl.dataset.mode = "gallery";
    rootEl.replaceChildren();

    const backdrop = el("div", { className: "table-backdrop", "aria-hidden": "true" },
      el("img", { className: "table-backdrop-art", src: uiUrl("ui/glade-full.webp"), alt: "", width: "1536", height: "1024", decoding: "async" }),
      el("div", { className: "table-backdrop-veil" })
    );

    // Mini Almendra wordmark SVG
    const wmSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    wmSvg.setAttribute("class", "wm-mini");
    wmSvg.setAttribute("viewBox", "0 0 1040 120");
    wmSvg.setAttribute("aria-hidden", "true");
    wmSvg.setAttribute("focusable", "false");
    for (const [href, x, y, w, h] of [
      ["#word-forests", 4, 14, 417, 92],
      ["#word-and", 442, 36, 157, 69],
      ["#word-faeries", 614, 6, 424, 100]
    ]) {
      const u = document.createElementNS("http://www.w3.org/2000/svg", "use");
      u.setAttribute("class", "wm-glyph-mini");
      u.setAttribute("href", href);
      u.setAttribute("x", String(x));
      u.setAttribute("y", String(y));
      u.setAttribute("width", String(w));
      u.setAttribute("height", String(h));
      wmSvg.appendChild(u);
    }

    importFileInput = el("input", { type: "file", id: "sb-import-file", accept: ".json,application/json", hidden: true });
    importFileInput.addEventListener("change", () => {
      const file = importFileInput.files?.[0];
      importFileInput.value = "";
      if (file) handleImportFile(file);
    });

    // VIEW 1: GALLERY
    sharedErrorText = el("span", { id: "sb-shared-error-text" });
    sharedErrorBanner = el("div", { className: "shared-error-banner", id: "sb-shared-error-banner", role: "alert", hidden: true },
      sharedErrorText,
      el("button", { type: "button", className: "sb-icon-btn", id: "sb-shared-error-close", "aria-label": "Dismiss notice", onClick: () => { sharedErrorBanner.hidden = true; } }, svgUse("ico-close", "ico ico-sm"))
    );
    dioramaGrid = el("div", { className: "diorama-grid", id: "sb-diorama-grid", role: "list" });
    yourMapsCount = el("span", { className: "gallery-section-note", id: "sb-your-maps-count", text: "Saved automatically in this browser" });
    yourMapsGrid = el("div", { className: "your-maps-grid", id: "sb-your-maps-grid", role: "list" });

    galleryView = el("div", { className: "gallery-view", id: "sb-gallery-view", "aria-labelledby": "sb-gallery-heading" },
      el("div", { className: "gallery-inner" },
        el("header", { className: "gallery-head" },
          el("div", { className: "gallery-head-left" },
            el("button", { type: "button", className: "back-btn", id: "sb-back-home-btn", onClick: () => window.FFGame?.openStartScreen?.("mode") },
              svgUse("ico-arrow-left", "ico ico-sm"), el("span", { text: "Title screen" })
            ),
            el("div", { className: "brand-heading-group" },
              wmSvg,
              el("h2", { className: "section-heading", id: "sb-gallery-heading", text: "Sandbox" })
            )
          ),
          el("div", { className: "gallery-head-right" },
            el("p", { className: "gallery-head-tagline", text: "A craftsman’s table for little 3D worlds." }),
            el("button", { type: "button", className: "bar-btn", id: "sb-gallery-import-btn", onClick: () => importFileInput.click() },
              svgUse("ico-upload", "ico ico-sm"), el("span", { text: "Import .json" })
            )
          )
        ),
        sharedErrorBanner,
        el("section", { className: "gallery-section", "aria-labelledby": "sb-ready-heading" },
          el("div", { className: "gallery-section-head" },
            el("h3", { className: "gallery-section-title", id: "sb-ready-heading", text: "Ready-made worlds" }),
            el("span", { className: "gallery-section-note", text: "Eight handcrafted dioramas, or start from bare ground" })
          ),
          dioramaGrid
        ),
        el("section", { className: "gallery-section", "aria-labelledby": "sb-your-maps-heading" },
          el("div", { className: "gallery-section-head" },
            el("h3", { className: "gallery-section-title", id: "sb-your-maps-heading", text: "Your maps" }),
            yourMapsCount
          ),
          yourMapsGrid
        )
      )
    );

    // VIEW 2: EDITOR
    mapNameInput = el("input", {
      type: "text", className: "map-name-input", id: "sb-map-name-input",
      maxlength: "48", placeholder: "Name your world…", autocomplete: "off", spellcheck: "false"
    });
    autosavePill = el("span", { className: "autosave-pill", id: "sb-autosave-pill", "aria-live": "polite", text: "Saved" });
    readinessPill = el("span", { className: "readiness-pill", id: "sb-readiness-pill", "aria-live": "polite" });
    btnToggle3D = el("button", { type: "button", className: "bar-btn bar-desktop-only", id: "sb-btn-toggle-3d", "aria-pressed": "false", title: "See it in 3D (V)" },
      svgUse("ico-cube3d", "ico ico-sm"), el("span", { className: "bar-btn-label", text: "See it in 3D" })
    );
    btnCopyLink = el("button", { type: "button", className: "bar-btn bar-desktop-only", id: "sb-btn-copy-link", title: "Copy shareable link" },
      svgUse("ico-link", "ico ico-sm"), el("span", { className: "bar-btn-label", text: "Copy link" })
    );
    const btnShortcuts = el("button", { type: "button", className: "bar-btn bar-btn-icon bar-desktop-only", id: "sb-btn-shortcuts", title: "Keyboard shortcuts (?)", "aria-label": "Keyboard shortcuts" },
      svgUse("ico-help", "ico ico-sm")
    );
    btnBarMore = el("button", {
      type: "button", className: "bar-btn bar-btn-icon", id: "sb-btn-bar-more",
      "aria-label": "More map actions", "aria-haspopup": "menu", "aria-expanded": "false", "aria-controls": "sb-bar-more-menu"
    }, svgUse("ico-more", "ico ico-sm"));

    barMoreMenu = el("div", { className: "bar-more-menu", id: "sb-bar-more-menu", role: "menu", hidden: true },
      el("button", { type: "button", className: "more-menu-item more-menu-mobile-only", id: "sb-btn-more-3d", role: "menuitem" }, svgUse("ico-cube3d", "ico ico-sm"), el("span", { text: "See it in 3D" })),
      el("button", { type: "button", className: "more-menu-item more-menu-mobile-only", id: "sb-btn-more-link", role: "menuitem" }, svgUse("ico-link", "ico ico-sm"), el("span", { text: "Copy link" })),
      el("button", { type: "button", className: "more-menu-item", id: "sb-btn-export-json", role: "menuitem", onClick: exportCurrentMapJson }, svgUse("ico-download", "ico ico-sm"), el("span", { text: "Export .json" })),
      el("button", { type: "button", className: "more-menu-item", id: "sb-btn-import-json", role: "menuitem", onClick: () => { closeMoreMenu(); importFileInput.click(); } }, svgUse("ico-upload", "ico ico-sm"), el("span", { text: "Import .json" })),
      el("div", { className: "more-menu-divider", role: "separator" }),
      el("button", { type: "button", className: "more-menu-item", id: "sb-btn-more-shortcuts", role: "menuitem" }, svgUse("ico-help", "ico ico-sm"), el("span", { text: "Shortcuts & gestures" }))
    );

    btnPlayMap = el("button", { type: "button", className: "gold-btn gold-btn-play", id: "sb-btn-play-map" },
      svgUse("ico-play", "ico ico-sm"),
      el("span", { className: "play-label", text: "Play this map" })
    );

    btnUndo = el("button", { type: "button", className: "rail-btn rail-btn-history", id: "sb-btn-undo", "aria-label": "Undo last edit", title: "Undo (Ctrl+Z)", disabled: true },
      svgUse("ico-undo", "ico"), el("span", { text: "Undo" })
    );
    btnRedo = el("button", { type: "button", className: "rail-btn rail-btn-history", id: "sb-btn-redo", "aria-label": "Redo last edit", title: "Redo (Ctrl+Shift+Z)", disabled: true },
      svgUse("ico-redo", "ico"), el("span", { text: "Redo" })
    );

    const railTools = [
      ["paint", "ico-paint", "Paint", "Paint terrain, theme and light", "Paint terrain & light (1)"],
      ["props", "ico-props", "Props", "Place 3D props", "Place props (2)"],
      ["heroes", "ico-heroes", "Heroes", "Place heroes", "Place heroes (3)"],
      ["monsters", "ico-monsters", "Monsters", "Place monsters", "Place monsters (4)"],
      ["erase", "ico-erase", "Erase", "Erase tiles, props or figures", "Erase (5)"]
    ];
    const toolRail = el("nav", { className: "tool-rail", id: "sb-tool-rail", "aria-label": "Drafting tools" },
      ...railTools.map(([id, ico, text, label, title], idx) => el("button", {
        type: "button",
        className: "rail-btn" + (idx === 0 ? " is-active" : ""),
        "data-tool": id, "aria-label": label, "aria-pressed": String(idx === 0), title
      }, svgUse(ico, "ico"), el("span", { text }))),
      el("span", { className: "rail-divider", "aria-hidden": "true" }),
      btnUndo, btnRedo
    );

    drawerEyebrow = el("span", { className: "drawer-eyebrow", id: "sb-drawer-eyebrow", text: "Terrain & Light" });
    drawerTitle = el("h2", { className: "drawer-title", id: "sb-drawer-title", text: "Paint" });
    recentPills = el("div", { className: "recent-pills", id: "sb-recent-pills" });
    recentStrip = el("div", { className: "recent-strip", id: "sb-recent-strip", hidden: true },
      recentPills,
      el("button", { type: "button", className: "recent-expand-btn", id: "sb-btn-expand-sheet", "aria-label": "Show all options", text: "All" })
    );
    drawerBody = el("div", { className: "drawer-body", id: "sb-drawer-body" });
    toolDrawer = el("aside", { className: "tool-drawer", id: "sb-tool-drawer", "aria-label": "Tool options" },
      el("div", { className: "drawer-sheet-handle", "aria-hidden": "true" }, el("span")),
      el("div", { className: "drawer-head" },
        el("div", null, drawerEyebrow, drawerTitle),
        el("button", { type: "button", className: "sb-icon-btn", id: "sb-btn-close-drawer", "aria-label": "Collapse drawer" }, svgUse("ico-close", "ico ico-sm"))
      ),
      recentStrip,
      drawerBody
    );

    boardCanvas = el("canvas", {
      className: "board-canvas", id: "sb-board-canvas", tabindex: "0", role: "application",
      "aria-label": "Battlefield map board. Use arrow keys to move square, Enter to apply active tool, R to rotate prop, Delete to erase."
    });
    boardCtx = boardCanvas.getContext("2d");
    boardSrStatus = el("div", { className: "sr-only", id: "sb-board-sr-status", "aria-live": "polite", "aria-atomic": "true" });

    selectionName = el("span", { className: "selection-name", id: "sb-selection-name" });
    btnSelMove = el("button", { type: "button", className: "sel-btn", id: "sb-btn-sel-move" }, svgUse("ico-move", "ico ico-xs"), el("span", { text: "Move" }));
    btnSelRotate = el("button", { type: "button", className: "sel-btn", id: "sb-btn-sel-rotate", hidden: true }, svgUse("ico-rotate", "ico ico-xs"), el("span", { text: "Rotate" }));
    btnSelCopy = el("button", { type: "button", className: "sel-btn", id: "sb-btn-sel-copy" }, svgUse("ico-copy", "ico ico-xs"), el("span", { text: "Copy" }));
    btnSelRemove = el("button", { type: "button", className: "sel-btn sel-btn-danger", id: "sb-btn-sel-remove" }, svgUse("ico-trash", "ico ico-xs"), el("span", { text: "Remove" }));
    selectionBubble = el("div", { className: "selection-bubble", id: "sb-selection-bubble", role: "toolbar", "aria-label": "Selected piece actions", hidden: true },
      selectionName, btnSelMove, btnSelRotate, btnSelCopy, btnSelRemove,
      el("button", { type: "button", className: "sel-close", id: "sb-btn-sel-close", "aria-label": "Deselect" }, svgUse("ico-close", "ico ico-xs"))
    );

    preview3DHost = el("div", { className: "preview-3d-host", id: "sb-preview-3d-host" });
    preview3DNote = el("span", { className: "preview-3d-note", id: "sb-preview-3d-note" });
    preview3D = el("div", { className: "preview-3d", id: "sb-preview-3d", hidden: true },
      el("div", { className: "preview-3d-frame" },
        preview3DHost,
        el("div", { className: "preview-3d-caption" },
          el("div", { className: "preview-3d-meta" }, el("span", { className: "preview-3d-badge", text: "3D Tabletop Preview" }), preview3DNote),
          el("div", { className: "preview-3d-actions" }, el("button", { type: "button", className: "bar-btn", id: "sb-btn-exit-3d", text: "Back to table" }))
        )
      )
    );

    boardCoords = el("div", { className: "board-coords", id: "sb-board-coords", "aria-live": "polite", text: "14 × 10" });
    boardHintLine = el("p", { className: "board-hint-line", id: "sb-board-hint-line", hidden: true },
      el("span", { className: "hint-desktop", text: "Drag to paint · Shift for boxes · Grab figures to move · Arrows & Enter for keyboard" }),
      el("span", { className: "hint-mobile", text: "1 finger paints · 2 fingers pan & zoom" })
    );
    btnRotateView = el("button", { type: "button", className: "zoom-btn zoom-btn-rotate", id: "sb-btn-rotate-view", "aria-label": "Turn board 90 degrees", title: "Turn board 90 degrees" }, svgUse("ico-rotate", "ico ico-sm"));
    craftToast = el("div", { className: "craft-toast", id: "sb-craft-toast", role: "status", "aria-live": "polite", hidden: true });

    editorView = el("section", { className: "editor-view", id: "sb-editor-view", "aria-label": "Map editor", hidden: true },
      el("header", { className: "editor-bar" },
        el("div", { className: "editor-bar-left" },
          el("button", { type: "button", className: "bar-btn", id: "sb-btn-back-gallery", "aria-label": "Back to gallery", title: "Back to gallery" },
            svgUse("ico-arrow-left", "ico ico-sm"), el("span", { className: "bar-btn-label", text: "Gallery" })
          ),
          el("div", { className: "title-field-wrap" }, el("label", { className: "sr-only", for: "sb-map-name-input", text: "Map name" }), mapNameInput)
        ),
        el("div", { className: "editor-bar-center" }, autosavePill, readinessPill),
        el("div", { className: "editor-bar-right" },
          btnToggle3D, btnCopyLink, btnShortcuts,
          el("div", { className: "bar-more-wrap" }, btnBarMore, barMoreMenu),
          btnPlayMap
        )
      ),
      el("div", { className: "editor-workspace" },
        toolRail,
        toolDrawer,
        el("div", { className: "board-stage", id: "sb-board-stage" },
          boardCanvas, boardSrStatus, selectionBubble, preview3D,
          el("div", { className: "board-hud-bottom" },
            boardCoords, boardHintLine,
            el("div", { className: "board-zoom-group", role: "group", "aria-label": "Board zoom" },
              btnRotateView,
              el("button", { type: "button", className: "zoom-btn", id: "sb-btn-zoom-out", "aria-label": "Zoom out", title: "Zoom out" }, svgUse("ico-minus", "ico ico-sm")),
              el("button", { type: "button", className: "zoom-btn", id: "sb-btn-zoom-fit", "aria-label": "Fit board", title: "Fit board (0)" }, svgUse("ico-fit", "ico ico-sm")),
              el("button", { type: "button", className: "zoom-btn", id: "sb-btn-zoom-in", "aria-label": "Zoom in", title: "Zoom in" }, svgUse("ico-plus", "ico ico-sm"))
            )
          ),
          craftToast
        )
      )
    );

    // VIEW 3: SHARED LINK ARRIVAL
    sharedThemeLabel = el("span", { className: "section-eyebrow", id: "sb-shared-theme-label", text: "Shared World" });
    sharedTitle = el("h2", { className: "section-heading", id: "sb-shared-title" });
    sharedCanvas = el("canvas", { className: "shared-canvas", id: "sb-shared-canvas", "aria-label": "Shared map preview" });
    sharedMeta = el("p", { className: "shared-meta", id: "sb-shared-meta" });
    sharedView = el("section", { className: "shared-view", id: "sb-shared-view", "aria-labelledby": "sb-shared-title", hidden: true },
      el("div", { className: "shared-card" },
        el("header", { className: "shared-head" },
          el("div", null, sharedThemeLabel, sharedTitle),
          el("button", { type: "button", className: "bar-btn", id: "sb-btn-shared-gallery" }, svgUse("ico-arrow-left", "ico ico-sm"), el("span", { text: "All worlds" }))
        ),
        el("div", { className: "shared-preview-wrap" }, sharedCanvas),
        sharedMeta,
        el("div", { className: "shared-actions" },
          el("button", { type: "button", className: "gold-btn", id: "sb-btn-shared-play" }, svgUse("ico-play", "ico ico-sm"), el("span", { text: "Play" })),
          el("button", { type: "button", className: "ghost-btn", id: "sb-btn-shared-remix", text: "Make it yours" })
        )
      )
    );

    // SHORTCUTS SHEET
    const shortcutRows = [
      [["1", "5"], "Paint, Props, Heroes, Monsters, Erase"],
      [["Arrows", "Enter"], "Move board cursor & place or paint"],
      [["Shift"], "Drag to draw a filled rectangle"],
      [["Grab piece"], "Drag any figure or prop to move it"],
      [["R"], "Turn a selected, hovered, or focused prop"],
      [["Right-click", "Del"], "Quick erase any square or figure"],
      [["Ctrl+Z"], "Undo (Shift to redo)"],
      [["Space+Drag"], "Pan table · Wheel / 0 zoom & fit"],
      [["V"], "Toggle live 3D tabletop preview"],
      [["Touch"], "1 finger paints, 2 fingers pan & pinch-zoom"]
    ];
    shortcutsSheet = el("div", { className: "sheet-backdrop", id: "sb-shortcuts-sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "sb-shortcuts-title", hidden: true },
      el("div", { className: "sheet-panel" },
        el("div", { className: "sheet-header" },
          el("div", null, el("span", { className: "section-eyebrow", text: "Drafting Table" }), el("h3", { className: "sheet-title", id: "sb-shortcuts-title", text: "Shortcuts & Gestures" })),
          el("button", { type: "button", className: "sheet-close", "data-close-sheet": true, "aria-label": "Close shortcuts" }, svgUse("ico-close", "ico"))
        ),
        el("div", { className: "shortcuts-grid" },
          ...shortcutRows.map(([keys, desc]) => el("div", { className: "shortcut-row" },
            el("span", null, ...keys.flatMap((k, i) => (i ? [" / ", el("kbd", { text: k })] : [el("kbd", { text: k })]))),
            el("span", { text: desc })
          ))
        )
      )
    );

    rootEl.append(backdrop, importFileInput, galleryView, editorView, sharedView, shortcutsSheet);
    bindBoardEvents();
    bindUiEvents();
  }

  function bindUiEvents() {
    $("sb-btn-back-gallery").addEventListener("click", () => { commitAutosave(); renderYourMaps(); setMode("gallery"); });
    $("sb-btn-shared-gallery").addEventListener("click", () => { window.history.replaceState(null, "", window.location.pathname + window.location.search); setMode("gallery"); });
    $("sb-btn-shared-play").addEventListener("click", () => {
      if (!sharedMapCandidate) return;
      map = clone(sharedMapCandidate);
      activeSavedId = null;
      host.play(map);
    });
    $("sb-btn-shared-remix").addEventListener("click", () => {
      if (!sharedMapCandidate) return;
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      openEditorWithMap(sharedMapCandidate, { sourceReady: null, savedId: null, markEdited: true });
    });

    mapNameInput.addEventListener("input", () => { if (map) { map.name = sanitizeName(mapNameInput.value, "Untitled World"); scheduleAutosave(); } });
    btnToggle3D.addEventListener("click", () => set3DMode(!is3DActive));
    $("sb-btn-exit-3d").addEventListener("click", () => set3DMode(false));
    btnCopyLink.addEventListener("click", handleCopyShareLink);
    $("sb-btn-shortcuts").addEventListener("click", () => openSheet(shortcutsSheet, $("sb-btn-shortcuts")));

    btnBarMore.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const open = barMoreMenu.hidden;
      barMoreMenu.hidden = !open;
      btnBarMore.setAttribute("aria-expanded", String(open));
      if (open) barMoreMenu.querySelector(".more-menu-item:not([hidden])")?.focus();
    });
    $("sb-btn-more-3d").addEventListener("click", () => { closeMoreMenu(); set3DMode(!is3DActive); });
    $("sb-btn-more-link").addEventListener("click", handleCopyShareLink);
    $("sb-btn-more-shortcuts").addEventListener("click", () => { closeMoreMenu(); openSheet(shortcutsSheet, btnBarMore); });
    document.addEventListener("click", (ev) => { if (barMoreMenu && !barMoreMenu.hidden && !barMoreMenu.contains(ev.target) && ev.target !== btnBarMore) closeMoreMenu(); });

    btnPlayMap.addEventListener("click", () => {
      if (!map) return;
      const st = getReadiness(map);
      if (!st.ready) { flashToast(st.text); return; }
      commitAutosave();
      host.play(map);
    });

    rootEl.querySelectorAll(".rail-btn[data-tool]").forEach((btn) => btn.addEventListener("click", () => setTool(btn.dataset.tool, { toggleIfSame: true })));
    btnUndo.addEventListener("click", doUndo);
    btnRedo.addEventListener("click", doRedo);
    $("sb-btn-close-drawer").addEventListener("click", () => {
      if (window.innerWidth <= 720) { toolDrawer.classList.remove("is-open", "is-compact"); recentStrip.hidden = true; syncPhoneBoardSlide(); }
      else { toolDrawer.classList.add("is-collapsed"); setTimeout(() => fitBoardToStage(), 180); }
    });
    $("sb-btn-expand-sheet").addEventListener("click", () => { toolDrawer.classList.remove("is-compact"); toolDrawer.classList.add("is-open"); recentStrip.hidden = true; syncPhoneBoardSlide(); });

    btnSelMove.addEventListener("click", () => { if (selectedPiece) { pendingMovePiece = { ...selectedPiece }; flashToast("Tap or press Enter on a square to place"); } });
    btnSelRotate.addEventListener("click", () => { if (selectedPiece?.kind === "prop") rotateProp(map.scene?.props?.[selectedPiece.index]); });
    btnSelCopy.addEventListener("click", () => {
      if (!selectedPiece) return;
      if (selectedPiece.kind === "monster") { const mon = map.monsters[selectedPiece.index]; if (mon) { activeTool = "monsters"; activeBrush = { type: "monster", id: mon.content }; syncToolRail(); renderDrawer(); flashToast("Ready to place another " + (monsterById(mon.content)?.name || mon.content)); } }
      else if (selectedPiece.kind === "prop") { const pr = map.scene?.props?.[selectedPiece.index]; if (pr) { activeTool = "props"; activeBrush = { type: "prop", kind: pr.kind }; propFacing = pr.facing || "s"; syncToolRail(); renderDrawer(); flashToast("Ready to place another " + (PROP_META[pr.kind]?.label || pr.kind)); } }
    });
    btnSelRemove.addEventListener("click", () => {
      if (!selectedPiece) return;
      markFirstAction(); pushUndo();
      const { kind, index } = selectedPiece;
      if (kind === "hero") map.heroes.splice(index, 1);
      else if (kind === "monster") map.monsters.splice(index, 1);
      else if (kind === "prop") { const pr = map.scene.props[index]; map.scene.props.splice(index, 1); if (pr && !PROP_META[pr.kind]?.floor) setCellChar(pr.x, pr.y, "."); }
      clearSelection(); syncEditorChrome(); invalidateStaticCache(); renderBoard(); renderDrawer();
    });
    $("sb-btn-sel-close").addEventListener("click", () => { clearSelection(); renderBoard(); });

    btnRotateView.addEventListener("click", () => { userRotationOverride = !displayRotated; fitBoardToStage(); });
    $("sb-btn-zoom-in").addEventListener("click", () => { zoom = Math.min(2.6, zoom * 1.2); renderBoard(); });
    $("sb-btn-zoom-out").addEventListener("click", () => { zoom = Math.max(0.55, zoom / 1.2); renderBoard(); });
    $("sb-btn-zoom-fit").addEventListener("click", () => fitBoardToStage());

    rootEl.querySelectorAll("[data-close-sheet]").forEach((b) => b.addEventListener("click", closeSheet));
    rootEl.querySelectorAll(".sheet-backdrop").forEach((bd) => bd.addEventListener("click", (ev) => { if (ev.target === bd) closeSheet(); }));

    window.addEventListener("keydown", (ev) => {
      if (!isSandboxVisible() || $("builder-dialog")?.open) return;
      if (activeMode !== "editor" || activeSheet) return;
      const typing = ev.target && (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA" || ev.target.tagName === "SELECT");
      if (typing) return;

      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); ev.shiftKey ? doRedo() : doUndo(); return; }
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "y") { ev.preventDefault(); doRedo(); return; }
      if (ev.code === "Space" && document.activeElement !== boardCanvas && !spaceHeld) { spaceHeld = true; boardCanvas.classList.add("cursor-pan"); return; }

      const k = ev.key.toLowerCase();
      if (k === "1") setTool("paint");
      else if (k === "2") setTool("props");
      else if (k === "3") setTool("heroes");
      else if (k === "4") setTool("monsters");
      else if (k === "5") setTool("erase");
      else if (k === "v") set3DMode(!is3DActive);
      else if (k === "0") fitBoardToStage();
      else if (k === "r") {
        if (selectedPiece?.kind === "prop") rotateProp(map.scene?.props?.[selectedPiece.index]);
        else if (hoverCell && propAt(hoverCell.x, hoverCell.y)) rotateProp(propAt(hoverCell.x, hoverCell.y));
        else if (kbCursor && propAt(kbCursor.x, kbCursor.y)) rotateProp(propAt(kbCursor.x, kbCursor.y));
        else { propFacing = FACING_ORDER[(FACING_ORDER.indexOf(propFacing) + 1) % 4]; flashToast("Next prop faces " + FACING_LABEL[propFacing]); }
      } else if (ev.key === "?" || (ev.shiftKey && ev.key === "/")) {
        openSheet(shortcutsSheet, $("sb-btn-shortcuts"));
      }
    });

    window.addEventListener("keyup", (ev) => {
      if (ev.code === "Space" && boardCanvas) { spaceHeld = false; boardCanvas.classList.remove("cursor-pan"); }
    });
    window.addEventListener("resize", () => {
      if (isSandboxVisible() && activeMode === "editor" && map) fitBoardToStage();
    });
  }

  // =========================================================================
  // LIFECYCLE (OPEN / CLOSE / INIT)
  // =========================================================================
  async function ensureLoaded() {
    if (catalog) return;
    if (!loadPromise) {
      loadPromise = (async () => {
        const loaded = await host.loadCatalog();
        catalog = loaded.catalog;
        readyMaps = loaded.readyMaps || [];
        readyMapsById.clear();
        for (const r of readyMaps) readyMapsById.set(r.id, r);
        for (const h of allHeroes()) heroLevelSelection[h.key] = h.default_sheet;

        if (loaded.bustAtlas) {
          const m = loaded.bustAtlas.meta, mapOrder = new Map();
          (m.order || []).forEach((name, i) => mapOrder.set(name, { col: i % m.columns, row: Math.floor(i / m.columns) }));
          bustAtlas = { img: loaded.bustAtlas.img, cols: m.columns, tile: m.tile || 160, map: mapOrder };
        }
        if (loaded.propAtlas) {
          const m = loaded.propAtlas.meta, mapOrder = new Map();
          (m.order || []).forEach((kind, i) => mapOrder.set(kind, i));
          propAtlas = { img: loaded.propAtlas.img, cols: m.columns, tile: m.tile || 160, turns: m.turns || 4, span: m.span_squares || {}, map: mapOrder };
        }
      })().catch((err) => {
        loadPromise = null;
        throw err;
      });
    }
    await loadPromise;
  }

  async function onOpen(viewMode) {
    monsterAi = window.FFGame?.getMonsterAi?.() || monsterAi;
    if (!initialized) {
      buildShell();
      initialized = true;
    }
    savedMaps = loadSavedMaps();
    try {
      await ensureLoaded();
      await window.FFGame?.ensureSession?.();
    } catch (err) {
      showSandboxError(err?.message || "Could not load Sandbox catalog.");
      setMode("gallery");
      return;
    }
    renderGallery();

    if (viewMode === "shared" || (window.location.hash && window.location.hash.startsWith("#map="))) {
      const hashPayload = window.location.hash.startsWith("#map=") ? window.location.hash.slice(5) : "";
      const res = await decodeHashToMap(hashPayload);
      if (res.ok) {
        openSharedMapView(res.map);
        return;
      }
      setMode("gallery");
      showSandboxError(res.error);
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      return;
    }

    if (viewMode === "editor") {
      const editId = new URLSearchParams(window.location.search).get("edit");
      if (editId && readyMapsById.has(editId) && !map) {
        openEditorWithMap(clone(readyMapsById.get(editId).map), { sourceReady: editId, savedId: null, markEdited: false });
        return;
      }
      const played = window.FFGame?.sandboxRun?.()?.map || null;
      if (played && (!map || map.name !== played.name)) {
        openEditorWithMap(clone(played), { sourceReady: null, savedId: null, markEdited: false });
        return;
      }
      if (map) {
        setMode("editor");
        syncEditorChrome();
        renderDrawer();
        requestAnimationFrame(() => fitBoardToStage());
        return;
      }
    }

    setMode("gallery");
  }

  function handleEscape() {
    if (!initialized || !isSandboxVisible()) return false;
    if (barMoreMenu && !barMoreMenu.hidden) { closeMoreMenu(); btnBarMore?.focus(); return true; }
    if (activeSheet) { closeSheet(); return true; }
    if (is3DActive) { set3DMode(false); btnToggle3D?.focus(); return true; }
    if (selectedPiece || pendingMovePiece) { clearSelection(); renderBoard(); return true; }
    if (toolDrawer && toolDrawer.classList.contains("is-open") && isPhoneViewport()) {
      toolDrawer.classList.remove("is-open", "is-compact");
      return true;
    }
    if (activeMode === "shared") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setMode("gallery");
      return true;
    }
    if (activeMode === "editor") {
      if (autosaveTimer || editedSinceOpen) commitAutosave();
      renderYourMaps();
      setMode("gallery");
      return true;
    }
    return false;
  }

  function onClose() {
    if (!initialized) return;
    if (autosaveTimer || (activeMode === "editor" && editedSinceOpen)) commitAutosave();
    if (is3DActive) set3DMode(false);
    closeMoreMenu();
    closeSheet();
    if (animRafId) { cancelAnimationFrame(animRafId); animRafId = 0; }
  }

  savedMaps = loadSavedMaps();
  window.FFGame?.onSavedHeroesChange?.(() => {
    refreshHomeBadge();
    if (initialized && isSandboxVisible() && activeMode === "editor") {
      renderDrawer();
      renderBoard();
    }
  });
  refreshHomeBadge();

  function fillBorderWalls() {
    if (!map) return;
    markFirstAction();
    pushUndo();
    const w = mapWidth(map), h = mapHeight(map);
    for (let x = 0; x < w; x++) { paintSingleCell(x, 0, { type: "tile", id: "H" }); paintSingleCell(x, h - 1, { type: "tile", id: "H" }); }
    for (let y = 0; y < h; y++) { paintSingleCell(0, y, { type: "tile", id: "H" }); paintSingleCell(w - 1, y, { type: "tile", id: "H" }); }
    syncEditorChrome();
    invalidateStaticCache();
    renderBoard();
  }

  function readMap(spec) {
    const res = validateExternalMap(spec, { allowSavedHeroes: true, allowUnloadedCatalog: true });
    if (!res.ok) throw new Error("This map file cannot be used: " + res.error);
    return res.map;
  }

  function setMap(nextMap) {
    map = clone(nextMap);
    if (!map.scene) map.scene = {};
    if (!map.scene.props) map.scene.props = [];
    if (!map.scene.chasm) map.scene.chasm = [];
    if (!map.heroes) map.heroes = [];
    if (!map.monsters) map.monsters = [];
    undoStack = [];
    redoStack = [];
    clearSelection();
    syncEditorChrome();
    invalidateStaticCache();
    renderBoard();
  }

  function stroke(brush, cells) {
    if (!map || !Array.isArray(cells) || !cells.length) return false;
    let pushed = false, anyChanged = false;
    for (const [x, y] of cells) {
      const before = clone(map);
      if (paintSingleCell(x, y, brush)) {
        if (!pushed) {
          undoStack.push(before);
          if (undoStack.length > MAX_UNDO) undoStack.shift();
          redoStack.length = 0;
          pushed = true;
        }
        anyChanged = true;
      }
    }
    if (anyChanged) {
      updateHistoryButtons();
      syncEditorChrome();
      invalidateStaticCache();
      renderBoard();
      scheduleAutosave();
    }
    return anyChanged;
  }

  window.FFSandbox = {
    onOpen,
    onClose,
    handleEscape,
    refreshHomeBadge,
    getMap: () => (map ? clone(map) : null),
    getSavedMaps: () => clone(savedMaps),
    validateExternalMap,
    decodeHashToMap,
    applyLampLight,
    _helpers: { readMap, cleanName: sanitizeName, fillBorderWalls, doUndo, setMap, stroke }
  };
})();
