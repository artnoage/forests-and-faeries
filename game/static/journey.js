/* The Green Road — Overworld Campaign Mode for Forests and Faeries.
 * Loaded lazily only when the player opens The Green Road.
 * All hero names, HP, AC and level-up texts come from GET ./api/journey/road.
 * Zero inline styles (strict CSP), all relative URLs (./...) for subpath safety. */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'ff_green_road_v1';
  const VALID_AI = new Set(['native', 'tactical', 'tactical_preview']);
  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  // Presentational per-land atmosphere grading & mist palettes (keyed by region index 0..4)
  const REGION_VISUALS = [
    {
      grade: { filter: 'saturate(1.06) brightness(1.03) contrast(1.05)', top: 'rgba(255, 232, 168, 0.16)', bot: 'rgba(42, 46, 18, 0.12)', shadow: 'rgba(20, 26, 10, 0.50)' },
      mistRGB: [228, 236, 224], mistDeep: [176, 198, 182]
    },
    {
      grade: { filter: 'saturate(0.94) brightness(0.97) contrast(1.06)', top: 'rgba(136, 214, 198, 0.18)', bot: 'rgba(14, 38, 36, 0.22)', shadow: 'rgba(6, 20, 20, 0.56)' },
      mistRGB: [188, 220, 214], mistDeep: [96, 146, 144]
    },
    {
      grade: { filter: 'saturate(1.07) brightness(1.00) contrast(1.07)', top: 'rgba(255, 168, 92, 0.20)', bot: 'rgba(54, 18, 10, 0.18)', shadow: 'rgba(24, 9, 6, 0.58)' },
      mistRGB: [226, 184, 152], mistDeep: [132, 74, 56]
    },
    {
      grade: { filter: 'saturate(0.82) brightness(0.96) contrast(1.09)', top: 'rgba(170, 206, 255, 0.20)', bot: 'rgba(16, 24, 48, 0.24)', shadow: 'rgba(8, 13, 28, 0.60)' },
      mistRGB: [186, 204, 230], mistDeep: [88, 108, 144]
    },
    {
      grade: { filter: 'saturate(0.92) brightness(0.95) contrast(1.10)', top: 'rgba(202, 152, 255, 0.19)', bot: 'rgba(24, 10, 42, 0.24)', shadow: 'rgba(14, 6, 24, 0.62)' },
      mistRGB: [198, 178, 224], mistDeep: [96, 72, 132]
    }
  ];
  const GRADE_GLADE = {
    filter: 'saturate(1.05) brightness(1.03) contrast(1.05)',
    top: 'rgba(255, 240, 178, 0.17)',
    bot: 'rgba(34, 46, 16, 0.11)',
    shadow: 'rgba(14, 22, 9, 0.48)'
  };

  // Optional secondary escort figure shown beside major encounter figures on the painted map
  const PLACE_VISUALS = {
    n1_1: { standFig: 'wolf', standFig2: 'boar' },
    n1_2a: { standFig: 'black_bear' },
    n1_2b: { standFig: 'panther' },
    n1_3: { standFig: 'ape' },
    n1_4: { standFig: 'goblin_boss', standFig2: 'goblin' },
    n2_1: { standFig: 'blink_dog', standFig2: 'violet_fungus' },
    n2_2a: { standFig: 'harpy' },
    n2_2b: { standFig: 'dryad' },
    n2_3s: { standFig: 'will_o_wisp', gateHint: 'Briar Gate sealed — clear The Laughing Glade first.' },
    n2_4: { standFig: 'sea_hag', standFig2: 'harpy' },
    n3_1: { standFig: 'bugbear_warrior' },
    n3_2a: { standFig: 'animated_armor' },
    n3_2b: { standFig: 'owlbear' },
    n3_3: { standFig: 'steam_mephit', standFig2: 'owlbear' },
    n3_4: { standFig: 'ogre', standFig2: 'animated_armor' },
    n4_1: { standFig: 'ghast' },
    n4_2a: { standFig: 'specter' },
    n4_2b: { standFig: 'wight' },
    n4_3s: { standFig: 'mummy', gateHint: 'Barrow Gate sealed — clear Charnel Steps first.' },
    n4_4: { standFig: 'wight', standFig2: 'mummy' },
    n5_1: { standFig: 'owlbear' },
    n5_2a: { standFig: 'green_hag' },
    n5_2b: { standFig: 'ogre' },
    n5_3: { standFig: 'mummy' },
    n5_4: { standFig: 'flesh_golem', standFig2: 'green_hag' }
  };

  /* ==================== HARDENED STORAGE VALIDATION (pure, unit-tested) ==================== */
  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function safeOwnKeys(obj) {
    if (!isPlainObject(obj)) return [];
    return Object.keys(obj).filter(k => !FORBIDDEN_KEYS.has(k) && Object.prototype.hasOwnProperty.call(obj, k));
  }

  // The road endpoint labels shrines by land, but uses region for places.
  // Read both encodings when resuming an existing walk.
  const shrineRegion = shrine => shrine.land ?? shrine.region ?? -1;

  function validateSavedProgress(raw, road) {
    if (!isPlainObject(raw) || !isPlainObject(road)) return null;
    const heroes = Array.isArray(road.heroes) ? road.heroes : [];
    const regions = Array.isArray(road.regions) ? road.regions : [];
    const places = Array.isArray(road.places) ? road.places : [];
    const shrines = Array.isArray(road.shrines) ? road.shrines : [];
    if (!heroes.length || !regions.length || !places.length) return null;

    const heroIds = new Set(heroes.map(h => h.id));
    if (!Array.isArray(raw.party) || raw.party.length !== 4) return null;
    const party = [];
    const seenHeroes = new Set();
    for (const hid of raw.party) {
      if (typeof hid !== 'string' || !heroIds.has(hid) || seenHeroes.has(hid)) return null;
      seenHeroes.add(hid);
      party.push(hid);
    }

    const placeById = Object.create(null);
    const gateKeystones = Object.create(null);
    for (const p of places) {
      placeById[p.id] = p;
      if (p.opens_gate) gateKeystones[p.opens_gate] = p.id;
    }
    const shrineById = Object.create(null);
    for (const s of shrines) shrineById[s.id] = s;

    const cleared = Object.create(null);
    if (isPlainObject(raw.cleared)) {
      for (const pid of safeOwnKeys(raw.cleared)) {
        if (placeById[pid] && raw.cleared[pid] === true) cleared[pid] = true;
      }
    }

    const choices = Object.create(null);
    if (isPlainObject(raw.choices)) {
      for (const sid of safeOwnKeys(raw.choices)) {
        const sh = shrineById[sid];
        const val = raw.choices[sid];
        if (sh && typeof val === 'string' && Array.isArray(sh.choices) && sh.choices.some(c => c.id === val)) {
          choices[sid] = val;
        }
      }
    }

    // Reconcile unlocked gates strictly from cleared keystone fights
    const gatesOpen = Object.create(null);
    for (const gid of Object.keys(gateKeystones)) {
      if (cleared[gateKeystones[gid]]) gatesOpen[gid] = true;
    }

    const regionStart = r => {
      if (r.start_node) return r.start_node;
      const p = places.find(pl => pl.region === r.id);
      return p ? p.id : '';
    };
    const regionBoss = r => {
      if (r.boss_node) return r.boss_node;
      const p = places.find(pl => pl.region === r.id && pl.kind === 'boss');
      return p ? p.id : regionStart(r);
    };

    // Reconcile unlockedRegion from consecutive boss victories so corrupt jumps cannot soft-lock or cheat
    let derivedUnlocked = 0;
    for (let r = 0; r < regions.length - 1; r++) {
      if (cleared[regionBoss(regions[r])]) derivedUnlocked = r + 1;
      else break;
    }
    const unlockedRegion = Math.max(0, Math.min(regions.length - 1, derivedUnlocked));
    const level = Math.max(1, Math.min(5, unlockedRegion + 1));

    const lastBoss = regions.length ? regionBoss(regions[regions.length - 1]) : '';
    const finished = Boolean(unlockedRegion === regions.length - 1 && lastBoss && cleared[lastBoss]);

    // Validate activeLand and currentNode inside unlocked regions
    const rawLand = Number.isInteger(raw.activeLand) ? raw.activeLand : unlockedRegion;
    let activeLand = Math.max(0, Math.min(unlockedRegion, rawLand));

    const nodeRegion = id => {
      if (typeof id !== 'string') return -1;
      if (placeById[id]) return placeById[id].region;
      if (shrineById[id]) return shrineRegion(shrineById[id]);
      return -1;
    };
    const isGatedClosed = id => {
      const p = placeById[id];
      return Boolean(p && p.gated_by && !gatesOpen[p.gated_by]);
    };

    let currentNode = typeof raw.currentNode === 'string' ? raw.currentNode : '';
    const curReg = nodeRegion(currentNode);
    if (curReg < 0 || curReg > unlockedRegion || isGatedClosed(currentNode)) {
      currentNode = regionStart(regions[activeLand]);
    } else {
      activeLand = curReg;
    }

    let lastCampNode = typeof raw.lastCampNode === 'string' ? raw.lastCampNode : '';
    const campReg = nodeRegion(lastCampNode);
    if (campReg < 0 || campReg > unlockedRegion || isGatedClosed(lastCampNode)) {
      lastCampNode = currentNode;
    }

    const clampInt = v => (Number.isInteger(v) && v >= 0 && v <= 99999 ? v : 0);
    const victories = Math.max(Object.keys(cleared).length, clampInt(raw.victories));
    const retreats = clampInt(raw.retreats);
    const monsterAi = typeof raw.monsterAi === 'string' && VALID_AI.has(raw.monsterAi) ? raw.monsterAi : null;
    const updatedAt = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) && raw.updatedAt > 0 ? raw.updatedAt : 0;

    return {
      v: 1,
      party,
      level,
      unlockedRegion,
      activeLand,
      currentNode,
      lastCampNode,
      cleared: Object.assign({}, cleared),
      gatesOpen: Object.assign({}, gatesOpen),
      choices: Object.assign({}, choices),
      victories,
      lastVictory: typeof raw.lastVictory === 'string' && /^[\w-]{1,80}:\d{1,15}$/.test(raw.lastVictory)
        ? raw.lastVictory : null,
      retreats,
      finished,
      ...(monsterAi ? { monsterAi } : {}),
      updatedAt
    };
  }

  // Allow Node unit tests (game/frontend/*.test.js) to require validateSavedProgress directly.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { STORAGE_KEY, validateSavedProgress };
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
  }

  /* ==================== BROWSER RUNTIME ==================== */
  const reducedMotion = () => Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const assetVer = () => document.documentElement?.dataset?.release || 'ff1';
  const withVer = url => `${url}${url.includes('?') ? '&' : '?'}v=${encodeURIComponent(assetVer())}`;

  const mountEl = document.getElementById('journey-step');
  if (!mountEl) return;

  // Dynamic data loaded from GET ./api/journey/road
  const roadData = {
    raw: null,
    heroes: [],
    heroById: Object.create(null),
    regions: [],
    nodes: [],
    nodeById: Object.create(null),
    fightNodes: []
  };

  const assets = {
    bustImg: null,
    figImg: null,
    figIndex: null,
    stageImg: null,
    layout: null,
    lands: Object.create(null),
    ready: false,
    loadingPromise: null
  };

  const state = {
    open: false,
    view: 'select',
    launching: false,
    draftParty: [],
    party: [],
    level: 1,
    unlockedRegion: 0,
    activeLand: 0,
    currentNode: 'n1_1',
    lastCampNode: 'n1_1',
    cleared: Object.create(null),
    gatesOpen: Object.create(null),
    choices: Object.create(null),
    victories: 0,
    retreats: 0,
    finished: false,
    monsterAi: 'tactical'
  };

  const lineup = {
    hoveredIdx: -1,
    focusedIdx: 0,
    touchedIdx: -1,
    stepAnim: [],
    dust: [],
    rafId: null,
    lastTs: 0
  };

  const world = {
    camU: 0.35, camV: 0.56, targetU: 0.35, targetV: 0.56,
    partyU: 0.22, partyV: 0.62, partyS: 1.0,
    facing: 1,
    walkPts: null,
    walkDist: 0,
    walkTotal: 0,
    walkDest: null,
    walkSpeed: 0,
    dust: [],
    shakeT: 0,
    hoveredNode: null,
    heldDir: null,
    ceremony: null,
    pendingCeremony: null,
    overlay: null,
    rafId: null,
    lastTs: 0,
    ambientLastDraw: 0
  };

  let bannerTimer = null;
  let toastTimer = null;
  let domBuilt = false;
  let lastVerifiedSignal = null;
  const els = Object.create(null);

  function getLandDims() {
    return {
      w: (assets.layout && assets.layout.width) || 1536,
      h: (assets.layout && assets.layout.height) || 1024
    };
  }

  function currentAi() {
    const g = window.FFGame?.getMonsterAi?.();
    if (g && VALID_AI.has(g)) return g;
    return VALID_AI.has(state.monsterAi) ? state.monsterAi : 'tactical';
  }

  function syncAiSelects(val) {
    const clean = VALID_AI.has(val) ? val : 'tactical';
    state.monsterAi = clean;
    if (els['jr-select-ai']) els['jr-select-ai'].value = clean;
    if (els['jr-world-ai']) els['jr-world-ai'].value = clean;
    window.FFGame?.setMonsterAi?.(clean);
  }

  /* ==================== MOUNT MARKUP (strict CSP, zero inline styles) ==================== */
  function buildDom() {
    if (domBuilt) return;
    domBuilt = true;
    mountEl.innerHTML = `
      <!-- VIEW 1: HERO SELECTION STAGE -->
      <section class="jr-view" id="jr-select-view" aria-label="Choose your party for The Green Road">
        <canvas class="jr-canvas" id="jr-lineup-canvas" tabindex="0" aria-label="Thirteen heroes standing in a sunlit forest clearing. Click or press Enter to step four companions forward."></canvas>

        <header class="jr-select-hud">
          <div class="jr-select-left">
            <button type="button" class="back-btn" id="jr-select-back-btn">
              <svg class="ico ico-sm" aria-hidden="true"><use href="#ico-arrow-left"></use></svg>
              <span>Title screen</span>
            </button>
            <div class="jr-title-lockup">
              <svg class="wm-mini" viewBox="0 0 1040 120" aria-hidden="true" focusable="false">
                <use class="wm-glyph wm-glyph-mini" href="#word-forests" x="4" y="14" width="417" height="92"/>
                <use class="wm-glyph wm-glyph-mini-and" href="#word-and" x="442" y="36" width="157" height="69"/>
                <use class="wm-glyph wm-glyph-mini" href="#word-faeries" x="614" y="6" width="424" height="100"/>
              </svg>
              <div class="jr-title-row">
                <h2 class="jr-road-title">The Green Road</h2>
                <p class="jr-road-subtitle">Pick four Level 1 companions and walk five lands to the Thornspire.</p>
              </div>
            </div>
          </div>

          <div class="jr-select-right">
            <select class="jr-ai-select" id="jr-select-ai" aria-label="Battle difficulty">
              <option value="native">Difficulty: Easy (shows stats)</option>
              <option value="tactical">Difficulty: Medium (shows stats)</option>
              <option value="tactical_preview">Difficulty: Hard (hides stats)</option>
            </select>
            <div class="jr-continue-banner" id="jr-continue-banner" hidden>
              <div class="jr-continue-info">
                <span class="jr-continue-kicker">Saved Walk</span>
                <span class="jr-continue-summary" id="jr-continue-summary"></span>
              </div>
              <button type="button" class="button primary" id="jr-btn-continue">
                <span>Continue</span>
                <svg class="ico ico-sm" aria-hidden="true"><use href="#ico-arrow-right"></use></svg>
              </button>
            </div>
          </div>
        </header>

        <div class="jr-hero-spotlight" id="jr-hero-spotlight" aria-live="polite">
          <span class="jr-spot-name" id="jr-spot-name">Loading the clearing…</span>
          <span class="jr-spot-meta" id="jr-spot-meta"></span>
        </div>

        <footer class="jr-select-dock" aria-label="Selected party">
          <ol class="jr-party-slots" id="jr-party-slots"></ol>
          <div class="jr-dock-actions">
            <button type="button" class="button quiet" id="jr-btn-random" title="Choose 4 random heroes" disabled>
              <svg class="ico ico-sm" aria-hidden="true"><use href="#ico-dice"></use></svg>
              <span>Random</span>
            </button>
            <button type="button" class="button quiet" id="jr-btn-clear" disabled>Clear</button>
            <button type="button" class="button primary" id="jr-btn-begin" disabled>
              <span>Begin the Road</span>
              <svg class="ico ico-sm" aria-hidden="true"><use href="#ico-arrow-right"></use></svg>
            </button>
          </div>
        </footer>
      </section>

      <!-- VIEW 2: PAINTED OVERWORLD -->
      <section class="jr-view" id="jr-world-view" aria-label="The Green Road overworld" hidden>
        <canvas class="jr-canvas" id="jr-world-canvas" tabindex="0" aria-label="The Green Road painted overworld map. Click places or use Arrow keys and WASD to walk."></canvas>

        <header class="jr-world-hud" id="jr-world-hud">
          <div class="jr-hud-left">
            <button type="button" class="back-btn" id="jr-world-back-btn" title="Back to title screen">
              <svg class="ico ico-sm" aria-hidden="true"><use href="#ico-arrow-left"></use></svg>
              <span>Title</span>
            </button>
            <button type="button" class="jr-hud-party-btn" id="jr-btn-party-open" title="Inspect your party">
              <div class="jr-hud-party-busts" id="jr-hud-party-busts"></div>
              <div class="jr-hud-party-meta">
                <span class="jr-hud-level" id="jr-hud-level-pill">Level 1</span>
                <span class="jr-hud-region" id="jr-hud-region-name">Sunlit Shires</span>
              </div>
            </button>
          </div>

          <nav class="jr-region-strip" id="jr-region-strip" aria-label="The five lands">
            <button type="button" class="jr-region-pill" data-region="0">I</button>
            <button type="button" class="jr-region-pill" data-region="1">II</button>
            <button type="button" class="jr-region-pill" data-region="2">III</button>
            <button type="button" class="jr-region-pill" data-region="3">IV</button>
            <button type="button" class="jr-region-pill" data-region="4">V</button>
          </nav>

          <div class="jr-hud-right">
            <select class="jr-ai-select" id="jr-world-ai" aria-label="Battle difficulty">
              <option value="native">Easy (shows stats)</option>
              <option value="tactical">Medium (shows stats)</option>
              <option value="tactical_preview">Hard (hides stats)</option>
            </select>
            <span class="jr-hud-progress" id="jr-hud-progress">0 / 25</span>
            <button type="button" class="jr-icon-btn" id="jr-btn-new-walk" title="Start a new walk" aria-label="Start a new walk">
              <svg class="ico ico-sm" aria-hidden="true"><use href="#ico-refresh"></use></svg>
            </button>
          </div>

          <div class="jr-land-banner" id="jr-land-banner" aria-live="polite" hidden>
            <span class="jr-land-kicker" id="jr-land-banner-kicker">Part I · Level 1</span>
            <strong class="jr-land-title" id="jr-land-banner-title">Sunlit Shires</strong>
          </div>
          <div class="jr-toast" id="jr-world-toast" role="status" aria-live="polite" hidden></div>
        </header>

        <div class="jr-ceremony-bar" id="jr-ceremony-bar" hidden>
          <span class="jr-ceremony-caption" id="jr-ceremony-caption">Waystone Awakens…</span>
          <button type="button" class="button quiet" id="jr-btn-ceremony-skip">Skip</button>
        </div>

        <aside class="jr-node-sheet" id="jr-node-sheet" aria-label="Current place">
          <div class="jr-sheet-top">
            <div class="jr-sheet-title-row">
              <h2 class="jr-node-title" id="jr-node-title">Orchard Patrol</h2>
              <span class="jr-kind-pill" id="jr-node-kind-pill" hidden></span>
            </div>
            <button type="button" class="jr-sheet-collapse" id="jr-btn-sheet-toggle" aria-expanded="true" aria-label="Toggle place details">
              <svg class="ico ico-sm" aria-hidden="true"><use href="#ico-more"></use></svg>
            </button>
          </div>

          <div class="jr-sheet-body" id="jr-sheet-body">
            <p class="jr-node-hook" id="jr-node-hook"></p>

            <div id="jr-fight-details">
              <div class="jr-foe-strip" id="jr-foe-strip"></div>
              <div class="jr-fight-actions">
                <button type="button" class="button primary jr-btn-full" id="jr-btn-enter-fight">
                  <svg class="ico ico-sm" aria-hidden="true"><use href="#ico-swords"></use></svg>
                  <span id="jr-btn-enter-fight-label">March to Battle</span>
                </button>
              </div>
            </div>

            <div id="jr-shrine-details" hidden>
              <div class="jr-shrine-choices" id="jr-shrine-choices"></div>
              <p class="jr-shrine-resolved" id="jr-shrine-resolved" hidden></p>
            </div>
          </div>
        </aside>

        <div class="jr-map-hint" id="jr-map-hint" aria-hidden="true">Click a place or hold Arrow / WASD to walk · Enter to fight</div>

        <!-- IN-WORLD LEVEL-UP SHOWCASE -->
        <section class="jr-world-overlay" id="jr-levelup-overlay" role="dialog" aria-modal="true" aria-labelledby="jr-levelup-title" hidden>
          <header class="jr-overlay-head">
            <div class="jr-crest" aria-hidden="true"><svg class="ico" viewBox="0 0 16 16"><use href="#ico-spark"></use></svg></div>
            <span class="jr-land-kicker" id="jr-levelup-kicker">Waystone Awakened</span>
            <h2 class="jr-overlay-title" id="jr-levelup-title">Level 1 → Level 2</h2>
            <p class="jr-overlay-sub" id="jr-levelup-subtitle">The mist rolls back. Your four companions rise in strength.</p>
          </header>
          <footer class="jr-overlay-footer">
            <div class="jr-lvl-strip" id="jr-levelup-heroes"></div>
            <button type="button" class="button primary" id="jr-btn-levelup-continue">
              <span id="jr-btn-levelup-label">Step into The Mistfens</span>
              <svg class="ico ico-sm" aria-hidden="true"><use href="#ico-arrow-right"></use></svg>
            </button>
          </footer>
        </section>

        <!-- IN-WORLD RESTORED DAWN ENDING -->
        <section class="jr-world-overlay" id="jr-ending-overlay" role="dialog" aria-modal="true" aria-labelledby="jr-ending-title" hidden>
          <header class="jr-overlay-head">
            <div class="jr-crest" aria-hidden="true"><svg class="ico" viewBox="0 0 18 18"><use href="#ico-star"></use></svg></div>
            <span class="jr-land-kicker">The Thornspire Restored</span>
            <h2 class="jr-overlay-title" id="jr-ending-title">The Green Road Stands Open</h2>
            <p class="jr-overlay-sub">Dawn breaks over the shattered summit. Fresh green climbs the ancient roots from orchard to spire.</p>
          </header>
          <footer class="jr-overlay-footer">
            <div class="jr-ending-stats" id="jr-ending-stats"></div>
            <p class="jr-ending-choices" id="jr-ending-choices"></p>
            <div class="jr-overlay-actions">
              <button type="button" class="button quiet" id="jr-btn-ending-explore">Explore the Road</button>
              <button type="button" class="button primary" id="jr-btn-ending-new">Walk Again with New Heroes</button>
            </div>
          </footer>
        </section>

        <!-- PARTY INSPECTOR DIALOG -->
        <div class="jr-modal-backdrop" id="jr-party-modal" role="dialog" aria-modal="true" aria-labelledby="jr-party-modal-title" hidden>
          <div class="jr-modal-card">
            <div class="jr-modal-head">
              <div>
                <span class="jr-land-kicker">Your Company</span>
                <h2 class="jr-modal-title" id="jr-party-modal-title">Travellers on the Road</h2>
              </div>
              <button type="button" class="jr-icon-btn" id="jr-btn-party-close" aria-label="Close">
                <svg class="ico ico-sm" aria-hidden="true"><use href="#ico-close"></use></svg>
              </button>
            </div>
            <div class="jr-party-grid" id="jr-party-modal-grid"></div>
          </div>
        </div>

        <!-- NEW WALK CONFIRM -->
        <div class="jr-modal-backdrop" id="jr-reset-modal" role="dialog" aria-modal="true" aria-labelledby="jr-reset-title" hidden>
          <div class="jr-modal-card jr-modal-compact">
            <span class="jr-land-kicker">New Walk</span>
            <h2 class="jr-modal-title" id="jr-reset-title">Choose a new company?</h2>
            <p class="jr-modal-copy">You will return to the clearing to pick four Level 1 heroes. Your current walk stays saved until you begin a new one.</p>
            <div class="jr-overlay-actions">
              <button type="button" class="button quiet" id="jr-btn-reset-cancel">Stay on the Road</button>
              <button type="button" class="button primary" id="jr-btn-reset-confirm">Return to Clearing</button>
            </div>
          </div>
        </div>
      </section>
    `;

    for (const id of [
      'jr-select-view', 'jr-world-view', 'jr-lineup-canvas', 'jr-select-back-btn',
      'jr-select-ai', 'jr-continue-banner', 'jr-continue-summary', 'jr-btn-continue',
      'jr-hero-spotlight', 'jr-spot-name', 'jr-spot-meta', 'jr-party-slots',
      'jr-btn-random', 'jr-btn-clear', 'jr-btn-begin',
      'jr-world-canvas', 'jr-world-hud', 'jr-world-back-btn', 'jr-btn-party-open',
      'jr-hud-party-busts', 'jr-hud-level-pill', 'jr-hud-region-name',
      'jr-world-ai', 'jr-hud-progress', 'jr-btn-new-walk',
      'jr-land-banner', 'jr-land-banner-kicker', 'jr-land-banner-title',
      'jr-ceremony-bar', 'jr-ceremony-caption', 'jr-btn-ceremony-skip',
      'jr-node-sheet', 'jr-btn-sheet-toggle', 'jr-sheet-body', 'jr-node-title',
      'jr-node-kind-pill', 'jr-node-hook', 'jr-fight-details', 'jr-foe-strip',
      'jr-btn-enter-fight', 'jr-btn-enter-fight-label', 'jr-shrine-details',
      'jr-shrine-choices', 'jr-shrine-resolved', 'jr-map-hint', 'jr-world-toast',
      'jr-levelup-overlay', 'jr-levelup-kicker', 'jr-levelup-title', 'jr-levelup-subtitle',
      'jr-levelup-heroes', 'jr-btn-levelup-continue', 'jr-btn-levelup-label',
      'jr-ending-overlay', 'jr-ending-stats', 'jr-ending-choices',
      'jr-btn-ending-explore', 'jr-btn-ending-new',
      'jr-party-modal', 'jr-party-modal-grid', 'jr-btn-party-close',
      'jr-reset-modal', 'jr-btn-reset-cancel', 'jr-btn-reset-confirm'
    ]) {
      els[id] = document.getElementById(id);
    }
    els.regionPills = Array.from(mountEl.querySelectorAll('.jr-region-pill'));
    wireEvents();
  }

  /* ==================== DATA & ASSET LOADING ==================== */
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load ' + src));
      img.src = withVer(src);
    });
  }

  async function loadLandImages(landNum) {
    if (assets.lands[landNum]) return assets.lands[landNum];
    const reqs = [
      loadImage(`./journey/land${landNum}-ground.webp`),
      loadImage(`./journey/land${landNum}-fg.webp`)
    ];
    if (landNum === 5) {
      reqs.push(loadImage('./journey/land5-restored.webp'));
      reqs.push(loadImage('./journey/land5-restored-fg.webp'));
    }
    const [ground, fg, restored, restoredFg] = await Promise.all(reqs);
    assets.lands[landNum] = { ground, fg, restored: restored || null, restoredFg: restoredFg || null };
    return assets.lands[landNum];
  }

  function ingestRoad(data) {
    roadData.raw = data;
    roadData.heroes = Array.isArray(data.heroes) ? data.heroes : [];
    roadData.heroById = Object.create(null);
    for (const h of roadData.heroes) roadData.heroById[h.id] = h;
    lineup.stepAnim = roadData.heroes.map(() => 0);

    const rawPlaces = Array.isArray(data.places) ? data.places : [];
    roadData.regions = (data.regions || []).map((r, i) => {
      const rPlaces = rawPlaces.filter(p => p.region === r.id);
      const startNode = r.start_node || (rPlaces[0] && rPlaces[0].id) || `n${i + 1}_1`;
      const bossObj = rPlaces.find(p => p.kind === 'boss');
      const bossNode = r.boss_node || (bossObj && bossObj.id) || startNode;
      return {
        id: r.id,
        landNum: r.id + 1,
        roman: r.roman,
        name: r.name,
        level: r.level,
        startNode,
        bossNode,
        ...(REGION_VISUALS[i] || REGION_VISUALS[0])
      };
    });

    roadData.nodes = [];
    roadData.nodeById = Object.create(null);
    for (const p of data.places || []) {
      const vis = PLACE_VISUALS[p.id] || {};
      const defaultFig = p.boss_figure || (p.roster && p.roster[0]?.figure) || 'wolf';
      const node = {
        id: p.id,
        region: p.region,
        level: p.level,
        kind: p.kind,
        title: p.title,
        hook: p.hook,
        roster: p.roster || [],
        standFig: vis.standFig || defaultFig,
        standFig2: vis.standFig2 || null,
        opensGate: p.opens_gate || null,
        gatedBy: p.gated_by || null,
        gateHint: vis.gateHint || 'That way is sealed by a gate.',
        shrineId: p.shrine_id || null,
        variants: p.variants || null
      };
      roadData.nodes.push(node);
      roadData.nodeById[node.id] = node;
    }
    for (const s of data.shrines || []) {
      const region = shrineRegion(s);
      if (!roadData.regions[region]) continue;
      const node = {
        id: s.id,
        region,
        level: roadData.regions[region].level,
        kind: 'shrine',
        title: s.title,
        hook: s.hook,
        choices: s.choices || []
      };
      roadData.nodes.push(node);
      roadData.nodeById[node.id] = node;
    }
    roadData.fightNodes = roadData.nodes.filter(n => n.kind !== 'shrine');
  }

  function ensureCoreLoaded() {
    if (assets.ready) return Promise.resolve();
    if (assets.loadingPromise) return assets.loadingPromise;
    assets.loadingPromise = (async () => {
      const [roadRes, figIdxRes, layoutRes, bustImg, figImg, stageImg] = await Promise.all([
        fetch('./api/journey/road', { credentials: 'same-origin' }),
        fetch(withVer('./journey/figures-index.json'), { credentials: 'same-origin' }),
        fetch(withVer('./journey/layout.json'), { credentials: 'same-origin' }),
        loadImage('./ui/busts.webp'),
        loadImage('./journey/figures.webp'),
        loadImage('./journey/stage-clearing.webp')
      ]);
      if (!roadRes.ok) throw new Error('Could not load The Green Road data.');
      if (!figIdxRes.ok || !layoutRes.ok) throw new Error('Could not load Green Road map assets.');
      ingestRoad(await roadRes.json());
      assets.figIndex = await figIdxRes.json();
      assets.layout = await layoutRes.json();
      assets.bustImg = bustImg;
      assets.figImg = figImg;
      assets.stageImg = stageImg;
      assets.ready = true;
      await loadLandImages(1);
    })().catch(err => {
      assets.loadingPromise = null;
      throw err;
    });
    return assets.loadingPromise;
  }

  /* ==================== PERSISTENCE ==================== */
  function loadSaved() {
    if (!roadData.raw) return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw || raw.length > 32768) return null;
      const parsed = JSON.parse(raw);
      return validateSavedProgress(parsed, roadData.raw);
    } catch {
      return null;
    }
  }

  function saveProgress() {
    if (state.party.length !== 4 || !roadData.raw) return;
    const payload = {
      v: 1,
      party: state.party.slice(),
      level: state.level,
      unlockedRegion: state.unlockedRegion,
      activeLand: state.activeLand,
      currentNode: state.currentNode,
      lastCampNode: state.lastCampNode,
      cleared: Object.assign({}, state.cleared),
      gatesOpen: Object.assign({}, state.gatesOpen),
      choices: Object.assign({}, state.choices),
      victories: state.victories,
      lastVictory: lastVerifiedSignal,
      retreats: state.retreats,
      finished: Boolean(state.finished),
      monsterAi: currentAi(),
      updatedAt: Date.now()
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch { /* storage blocked or full */ }
    document.dispatchEvent(new CustomEvent('ff:journey-progress', { detail: summarizeSaved(payload) }));
  }

  function summarizeSaved(saved) {
    if (!saved || !roadData.regions.length) return null;
    const reg = roadData.regions[saved.activeLand] || roadData.regions[0];
    const cleared = Object.keys(saved.cleared || {}).length;
    return {
      level: saved.level,
      regionName: reg.name,
      cleared,
      total: roadData.fightNodes.length || 25,
      finished: Boolean(saved.finished),
      updatedAt: saved.updatedAt || 0
    };
  }

  /* ==================== FIGURE & PAINTED ATMOSPHERE RENDERING ==================== */
  function drawBust(ctx, figureKey, dx, dy, dw, dh) {
    if (!assets.ready || !assets.figIndex) return false;
    const idx = assets.figIndex.order.indexOf(figureKey);
    if (idx < 0) return false;
    const cols = assets.figIndex.columns;
    const cw = assets.bustImg.naturalWidth / cols;
    const ch = assets.bustImg.naturalHeight / assets.figIndex.rows;
    ctx.drawImage(assets.bustImg, (idx % cols) * cw, Math.floor(idx / cols) * ch, cw, ch, dx, dy, dw, dh);
    return true;
  }

  const figTintCanvas = document.createElement('canvas');
  figTintCanvas.width = 256;
  figTintCanvas.height = 256;
  const figTintCtx = figTintCanvas.getContext('2d');

  // Integrated painted miniature: per-land lighting & colour grade + soft radial contact shadow, NO glow outline!
  function drawPaintedFigure(ctx, figureKey, cx, footY, size, flipX, grade = GRADE_GLADE) {
    if (!assets.ready || !assets.figIndex) return false;
    const idx = assets.figIndex.order.indexOf(figureKey);
    if (idx < 0) return false;

    ctx.save();
    const rx = size * 0.24, ry = size * 0.082;
    const sh = ctx.createRadialGradient(cx, footY + size * 0.015, rx * 0.12, cx, footY + size * 0.015, rx);
    sh.addColorStop(0, grade.shadow || 'rgba(12, 18, 10, 0.54)');
    sh.addColorStop(0.62, 'rgba(10, 14, 10, 0.24)');
    sh.addColorStop(1, 'rgba(10, 14, 10, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(cx, footY + size * 0.015, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const cols = assets.figIndex.columns;
    const cw = assets.figImg.naturalWidth / cols;
    const ch = assets.figImg.naturalHeight / assets.figIndex.rows;
    const sx = (idx % cols) * cw;
    const sy = Math.floor(idx / cols) * ch;

    const S = 256;
    figTintCtx.save();
    figTintCtx.globalCompositeOperation = 'source-over';
    figTintCtx.clearRect(0, 0, S, S);
    if ('filter' in figTintCtx && grade.filter) figTintCtx.filter = grade.filter;
    figTintCtx.drawImage(assets.figImg, sx, sy, cw, ch, 0, 0, S, S);
    figTintCtx.filter = 'none';

    figTintCtx.globalCompositeOperation = 'source-atop';
    const wash = figTintCtx.createLinearGradient(0, S * 0.08, 0, S * 0.92);
    wash.addColorStop(0, grade.top);
    wash.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
    wash.addColorStop(1, grade.bot);
    figTintCtx.fillStyle = wash;
    figTintCtx.fillRect(0, 0, S, S);
    figTintCtx.restore();

    const dx = cx - size * 0.5;
    const dy = footY - size * 0.86;
    ctx.save();
    if (flipX) {
      ctx.translate(cx, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(figTintCanvas, 0, 0, S, S, -size * 0.5, 0, size, size);
    } else {
      ctx.drawImage(figTintCanvas, 0, 0, S, S, dx, dy, size, size);
    }
    ctx.restore();
    return true;
  }

  function makeBustCanvas(figureKey, className, sizePx) {
    const c = document.createElement('canvas');
    c.width = sizePx * 2;
    c.height = sizePx * 2;
    c.className = className;
    c.setAttribute('aria-hidden', 'true');
    drawBust(c.getContext('2d'), figureKey, 0, 0, c.width, c.height);
    return c;
  }

  /* ==================== LAND GRAPH & UNLOCK HELPERS ==================== */
  function landLayout(regionIdx) {
    return assets.layout && assets.layout.lands[String(regionIdx + 1)];
  }

  function regionNodes(regionIdx) {
    return roadData.nodes.filter(n => n.region === regionIdx);
  }

  function regionEdges(regionIdx) {
    const ll = landLayout(regionIdx);
    return ll ? ll.edges : [];
  }

  function isEdgeOpen(e) {
    return !e.gateId || Boolean(state.gatesOpen[e.gateId]);
  }

  function isNodeUnlocked(nodeId) {
    const node = roadData.nodeById[nodeId];
    if (!node || node.region > state.unlockedRegion) return false;
    if (node.gatedBy && !state.gatesOpen[node.gatedBy]) return false;
    if (nodeId === roadData.regions[node.region].startNode) return true;
    if (state.cleared[nodeId] || state.choices[nodeId]) return true;
    for (const e of regionEdges(node.region)) {
      if (!isEdgeOpen(e)) continue;
      const other = e.a === nodeId ? e.b : (e.b === nodeId ? e.a : null);
      if (other && (state.cleared[other] || state.choices[other])) return true;
    }
    return false;
  }

  function unlockedNeighbors(nodeId) {
    const node = roadData.nodeById[nodeId];
    if (!node) return [];
    const out = [];
    for (const e of regionEdges(node.region)) {
      if (!isEdgeOpen(e)) continue;
      const nxt = e.a === nodeId ? e.b : (e.b === nodeId ? e.a : null);
      if (nxt && isNodeUnlocked(nxt)) out.push(nxt);
    }
    return out;
  }

  function allNeighbors(nodeId) {
    const node = roadData.nodeById[nodeId];
    if (!node) return [];
    const out = [];
    for (const e of regionEdges(node.region)) {
      const nxt = e.a === nodeId ? e.b : (e.b === nodeId ? e.a : null);
      if (nxt) out.push({ id: nxt, edge: e });
    }
    return out;
  }

  function findPathInLand(fromId, toId) {
    if (fromId === toId) return [fromId];
    if (!isNodeUnlocked(toId)) return null;
    const fromNode = roadData.nodeById[fromId];
    const toNode = roadData.nodeById[toId];
    if (!fromNode || !toNode || fromNode.region !== toNode.region) return null;
    const q = [[fromId]];
    const seen = new Set([fromId]);
    while (q.length) {
      const path = q.shift();
      const cur = path[path.length - 1];
      for (const nxt of unlockedNeighbors(cur)) {
        if (seen.has(nxt)) continue;
        const np = path.concat(nxt);
        if (nxt === toId) return np;
        seen.add(nxt);
        q.push(np);
      }
    }
    return null;
  }

  function clearedFightCount() {
    return roadData.fightNodes.reduce((acc, n) => acc + (state.cleared[n.id] ? 1 : 0), 0);
  }

  /* ==================== VIEW 1: 13-HERO WOODLAND STAGE LINE-UP ==================== */
  function getLineupPositions(w, h) {
    const widePhone = w >= 560 && h < 640 && w > h;
    const mobile = w < 720 && !widePhone;
    const positions = [];
    if (mobile) {
      const figBase = Math.min(138, h * 0.173, Math.max(114, w * 0.34, h * 0.165));
      const lastRow = Math.min(h * 0.705, h - 216);
      const rows = [
        { count: 4, y: h * 0.445, scale: 0.84, spread: w * 0.78 },
        { count: 5, y: (h * 0.445 + lastRow) / 2, scale: 0.90, spread: w * 0.84 },
        { count: 4, y: lastRow, scale: 0.96, spread: w * 0.78 }
      ];
      let idx = 0;
      for (const row of rows) {
        for (let i = 0; i < row.count && idx < roadData.heroes.length; i++) {
          const t = row.count === 1 ? 0.5 : i / (row.count - 1);
          const x = w * 0.5 + (t - 0.5) * row.spread;
          const arcY = Math.sin(t * Math.PI) * -5;
          positions.push({ idx, x, baseY: row.y + arcY, scale: row.scale, stepDy: 16, figBase });
          idx++;
        }
      }
    } else {
      const backCount = Math.min(7, roadData.heroes.length);
      const frontCount = Math.max(0, roadData.heroes.length - backCount);
      // Two staggered rows must clear both the names and the draft tray.
      // Keep hit testing and rendering on this same projection after rotation.
      const figBase = widePhone ? Math.min(h * 0.26, w * 0.15) : Math.min(172, Math.max(122, h * 0.228));
      for (let i = 0; i < backCount; i++) {
        const t = backCount > 1 ? i / (backCount - 1) : 0.5;
        const x = w * 0.11 + t * (w * 0.78);
        const y = widePhone ? h * 0.47 - 18 - 8 * Math.sin(t * Math.PI) : h * 0.545 - 18 * Math.sin(t * Math.PI);
        positions.push({ idx: i, x, baseY: y, scale: 0.85, stepDy: widePhone ? 9 : 32, figBase });
      }
      for (let i = 0; i < frontCount; i++) {
        const t = backCount > 1 ? (i + 0.5) / (backCount - 1) : 0.5;
        const x = w * 0.11 + t * (w * 0.78);
        const y = widePhone ? Math.min(h - 146, h * 0.69) - 6 * Math.sin(t * Math.PI) : h * 0.715 - 14 * Math.sin(t * Math.PI);
        positions.push({ idx: backCount + i, x, baseY: y, scale: 0.96, stepDy: widePhone ? 10 : 42, figBase });
      }
    }
    return positions;
  }

  function resizeLineupCanvas() {
    const c = els['jr-lineup-canvas'];
    if (!c || !state.open || state.view !== 'select') return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = c.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    c.width = Math.max(1, Math.round(rect.width * dpr));
    c.height = Math.max(1, Math.round(rect.height * dpr));
    renderLineup();
  }

  function renderLineup() {
    const c = els['jr-lineup-canvas'];
    if (!c || !state.open || state.view !== 'select' || !assets.ready) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = c.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    if (w < 2 || h < 2) return;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (assets.stageImg) {
      const iw = assets.stageImg.naturalWidth, ih = assets.stageImg.naturalHeight;
      const sc = Math.max(w / iw, h / ih);
      const dw = iw * sc, dh = ih * sc;
      ctx.drawImage(assets.stageImg, (w - dw) * 0.5, (h - dh) * 0.45, dw, dh);
    }

    const botGrad = ctx.createLinearGradient(0, h * 0.76, 0, h);
    botGrad.addColorStop(0, 'rgba(7, 14, 10, 0)');
    botGrad.addColorStop(1, 'rgba(7, 14, 10, 0.56)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h * 0.76, w, h * 0.24);

    const posList = getLineupPositions(w, h);
    const items = posList.map(p => {
      const hero = roadData.heroes[p.idx];
      const step = lineup.stepAnim[p.idx] || 0;
      const selPos = state.draftParty.indexOf(hero.id);
      const isSelected = selPos >= 0;
      const isActive = lineup.hoveredIdx === p.idx || lineup.touchedIdx === p.idx || lineup.focusedIdx === p.idx;
      const y = p.baseY + step * p.stepDy;
      const sc = p.scale * (1 + step * 0.16) * (isActive && !isSelected ? 1.05 : 1);
      return { ...p, hero, y, sc, step, selPos, isSelected, isActive };
    });
    items.sort((a, b) => a.y - b.y);

    const nameplates = [];
    for (const it of items) {
      const figSize = it.figBase * it.sc;
      const alpha = (state.draftParty.length === 4 && !it.isSelected && !it.isActive) ? 0.94 : 1.0;

      ctx.save();
      ctx.globalAlpha = alpha;

      if (it.isSelected || it.isActive) {
        const gRad = figSize * 0.36;
        const ring = ctx.createRadialGradient(it.x, it.y, 4, it.x, it.y, gRad * 1.5);
        ring.addColorStop(0, it.isSelected ? 'rgba(255, 232, 158, 0.72)' : 'rgba(243, 208, 120, 0.40)');
        ring.addColorStop(0.6, it.isSelected ? 'rgba(217, 170, 82, 0.28)' : 'rgba(217, 170, 82, 0.12)');
        ring.addColorStop(1, 'rgba(217, 170, 82, 0)');
        ctx.fillStyle = ring;
        ctx.beginPath();
        ctx.ellipse(it.x, it.y + 4, gRad * 1.5, gRad * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();

        if (it.isSelected) {
          ctx.strokeStyle = '#fff4cc';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(it.x, it.y + 4, gRad * 0.84, gRad * 0.30, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      const flip = it.x > w * 0.54;
      drawPaintedFigure(ctx, it.hero.figure, it.x, it.y + 2, figSize, flip, GRADE_GLADE);

      if (it.isSelected || it.isActive) {
        nameplates.push(it);
      }
      ctx.restore();
    }

    // Draw selected/focused hero nameplates above all figures so front rows never cover them
    for (const it of nameplates) {
      ctx.save();
      const isPrimaryFocus = lineup.hoveredIdx === it.idx || lineup.touchedIdx === it.idx;
      const label = isPrimaryFocus && w < 720
        ? `${it.hero.name.split(' ')[0]} · ${it.hero.class_label}`
        : it.hero.name.split(' ')[0];
      ctx.font = '700 12px "Iowan Old Style", Georgia, serif';
      const tw = ctx.measureText(label).width;
      const ly = it.y + 16;
      const bx = Math.max(6, Math.min(w - tw - 22, it.x - tw * 0.5 - 8));
      ctx.fillStyle = it.isSelected ? 'rgba(21, 42, 29, 0.95)' : 'rgba(10, 20, 15, 0.90)';
      ctx.strokeStyle = it.isSelected ? '#f3d078' : 'rgba(243, 208, 120, 0.58)';
      ctx.lineWidth = 1.2;
      roundRect(ctx, bx, ly - 9, tw + 16, 18, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff2c6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + tw * 0.5 + 8, ly);
      ctx.restore();
    }

    for (const d of lineup.dust) {
      const a = Math.max(0, 1 - d.t / d.dur);
      ctx.fillStyle = `rgba(235, 220, 182, ${a * 0.42})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y - d.t * 14, 4 + d.t * 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tickLineupAnim(ts) {
    if (!state.open || state.view !== 'select' || document.hidden) {
      lineup.rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (ts - lineup.lastTs) / 1000));
    lineup.lastTs = ts;
    let active = false;
    const rm = reducedMotion();

    for (let i = 0; i < roadData.heroes.length; i++) {
      const target = state.draftParty.includes(roadData.heroes[i].id) ? 1 : 0;
      const diff = target - (lineup.stepAnim[i] || 0);
      if (rm || Math.abs(diff) < 0.01) {
        lineup.stepAnim[i] = target;
      } else {
        lineup.stepAnim[i] = (lineup.stepAnim[i] || 0) + diff * (1 - Math.exp(-12 * dt));
        active = true;
      }
    }
    for (let i = lineup.dust.length - 1; i >= 0; i--) {
      lineup.dust[i].t += dt;
      if (lineup.dust[i].t >= lineup.dust[i].dur) lineup.dust.splice(i, 1);
      else active = true;
    }

    renderLineup();
    lineup.rafId = active ? requestAnimationFrame(tickLineupAnim) : null;
  }

  function kickLineupAnim() {
    if (!state.open || state.view !== 'select') return;
    if (lineup.rafId !== null) return;
    lineup.lastTs = performance.now();
    lineup.rafId = requestAnimationFrame(tickLineupAnim);
  }

  function hitTestLineup(mx, my) {
    const c = els['jr-lineup-canvas'];
    const rect = c.getBoundingClientRect();
    const posList = getLineupPositions(rect.width, rect.height);
    const sorted = posList.map(p => {
      const step = lineup.stepAnim[p.idx] || 0;
      const y = p.baseY + step * p.stepDy;
      const figSize = p.figBase * p.scale * (1 + step * 0.14);
      return { ...p, y, figSize };
    }).sort((a, b) => b.y - a.y);

    for (const p of sorted) {
      const halfW = p.figSize * 0.30;
      const topY = p.y - p.figSize * 0.82;
      const botY = p.y + 18;
      if (mx >= p.x - halfW && mx <= p.x + halfW && my >= topY && my <= botY) return p.idx;
    }
    return -1;
  }

  function updateSpotlight(idx) {
    if (idx < 0 || !roadData.heroes[idx]) {
      const left = 4 - state.draftParty.length;
      els['jr-spot-name'].textContent = left === 0
        ? 'Your company of four is ready'
        : `Pick ${left} more companion${left === 1 ? '' : 's'} to step forward`;
      els['jr-spot-meta'].textContent = 'Every company of four can walk the whole road to Level 5.';
      return;
    }
    const h = roadData.heroes[idx];
    const l1 = h.levels[0];
    const picked = state.draftParty.includes(h.id);
    els['jr-spot-name'].textContent = `${h.name} · ${h.class_label}`;
    els['jr-spot-meta'].textContent = `HP ${l1.max_hp} · AC ${l1.ac} · ${h.summary}${picked ? ' · In party' : ''}`;
  }

  function toggleDraftHero(heroIdx) {
    const hero = roadData.heroes[heroIdx];
    if (!hero) return;
    const pos = state.draftParty.indexOf(hero.id);
    if (pos >= 0) {
      state.draftParty.splice(pos, 1);
    } else if (state.draftParty.length < 4) {
      state.draftParty.push(hero.id);
      if (!reducedMotion()) {
        const rect = els['jr-lineup-canvas'].getBoundingClientRect();
        const p = getLineupPositions(rect.width, rect.height)[heroIdx];
        if (p) {
          for (let k = 0; k < 3; k++) {
            lineup.dust.push({ x: p.x + (k - 1) * 14, y: p.baseY + p.stepDy, t: 0, dur: 0.45 });
          }
        }
      }
    }
    updateSelectionUI();
    updateSpotlight(heroIdx);
    kickLineupAnim();
  }

  function updateSelectionUI() {
    const saved = loadSaved();
    if (saved) {
      els['jr-continue-banner'].hidden = false;
      const reg = roadData.regions[saved.activeLand] || roadData.regions[0];
      const clr = Object.keys(saved.cleared || {}).length;
      els['jr-continue-summary'].textContent = `Lv ${saved.level} · ${reg.name} · ${clr}/${roadData.fightNodes.length}`;
    } else {
      els['jr-continue-banner'].hidden = true;
    }

    els['jr-btn-clear'].disabled = state.draftParty.length === 0;
    els['jr-btn-begin'].disabled = state.draftParty.length !== 4;

    els['jr-party-slots'].textContent = '';
    for (let i = 0; i < 4; i++) {
      const li = document.createElement('li');
      li.className = 'jr-party-slot';
      const hid = state.draftParty[i];
      if (hid && roadData.heroById[hid]) {
        const h = roadData.heroById[hid];
        li.classList.add('is-filled');
        li.appendChild(makeBustCanvas(h.figure, 'jr-slot-bust', 34));
        const txt = document.createElement('div');
        txt.className = 'jr-slot-text';
        const nm = document.createElement('span'); nm.className = 'jr-slot-name'; nm.textContent = h.name.split(' ')[0];
        const rl = document.createElement('span'); rl.className = 'jr-slot-role'; rl.textContent = h.class_label;
        txt.append(nm, rl);
        const rm = document.createElement('button');
        rm.type = 'button'; rm.className = 'jr-slot-remove';
        rm.setAttribute('aria-label', `Step ${h.name} back`);
        rm.innerHTML = '<svg class="ico ico-sm" aria-hidden="true"><use href="#ico-close"></use></svg>';
        rm.addEventListener('click', () => toggleDraftHero(roadData.heroes.findIndex(x => x.id === hid)));
        li.append(txt, rm);
      } else {
        const txt = document.createElement('div');
        txt.className = 'jr-slot-text';
        const nm = document.createElement('span'); nm.className = 'jr-slot-name'; nm.textContent = `Slot ${i + 1}`;
        const rl = document.createElement('span'); rl.className = 'jr-slot-role'; rl.textContent = 'Open';
        txt.append(nm, rl);
        li.appendChild(txt);
      }
      els['jr-party-slots'].appendChild(li);
    }
    const spotIdx = lineup.hoveredIdx >= 0 ? lineup.hoveredIdx : lineup.touchedIdx;
    updateSpotlight(spotIdx >= 0 ? spotIdx : -1);
  }

  /* ==================== VIEW 2: PAINTED OVERWORLD RENDERER ==================== */
  function getDioramaTransform(rect) {
    const w = rect.width, h = rect.height;
    const { w: landW, h: landH } = getLandDims();
    const isMobile = w < 900;
    const coverScale = Math.max(w / landW, h / landH);
    const zoom = isMobile ? Math.max(coverScale, (h * 0.78) / landH) * 1.08 : coverScale * 1.02;
    const drawW = landW * zoom;
    const drawH = landH * zoom;

    const maxPanX = Math.max(0, (drawW - w) * 0.5);
    const maxPanY = Math.max(0, (drawH - h) * 0.5);
    const rawOffX = (0.5 - world.camU) * drawW;
    const rawOffY = (0.5 - world.camV) * drawH + (isMobile ? -h * 0.12 : 0);
    const ox = Math.max(-maxPanX, Math.min(maxPanX, rawOffX)) + (w - drawW) * 0.5;
    const oy = Math.max(-maxPanY, Math.min(maxPanY, rawOffY)) + (h - drawH) * 0.5;

    return {
      drawW, drawH, ox, oy, zoom, landW, landH,
      toScreen(u, v) { return { x: ox + u * drawW, y: oy + v * drawH }; },
      toNorm(sx, sy) { return { u: (sx - ox) / drawW, v: (sy - oy) / drawH }; }
    };
  }

  function resizeWorldCanvas() {
    const c = els['jr-world-canvas'];
    if (!c || !state.open || state.view !== 'world') return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = c.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    c.width = Math.max(1, Math.round(rect.width * dpr));
    c.height = Math.max(1, Math.round(rect.height * dpr));
    renderWorld(performance.now());
  }

  function renderWorld(ts = performance.now()) {
    const c = els['jr-world-canvas'];
    if (!c || !state.open || state.view !== 'world' || !assets.ready) return;
    const landNum = state.activeLand + 1;
    const imgs = assets.lands[landNum];
    const ll = landLayout(state.activeLand);
    if (!imgs || !ll) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = c.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const xf = getDioramaTransform(rect);
    const baseUnit = xf.drawW / xf.landW;
    const rm = reducedMotion();

    // IN-WORLD LEVEL-UP & ENDING SHOWCASE (heroes stand large in the live painted land)
    if (world.overlay === 'levelup' || world.overlay === 'ending') {
      const isEnd = world.overlay === 'ending';
      const bgImg = (isEnd && imgs.restored) ? imgs.restored : imgs.ground;
      const fgOv = isEnd ? (imgs.restoredFg || null) : imgs.fg;
      const scCover = Math.max(rect.width / bgImg.naturalWidth, rect.height / bgImg.naturalHeight);
      const dw = bgImg.naturalWidth * scCover, dh = bgImg.naturalHeight * scCover;
      const ox = (rect.width - dw) * 0.5, oy = (rect.height - dh) * 0.45;
      ctx.drawImage(bgImg, ox, oy, dw, dh);
      if (fgOv) ctx.drawImage(fgOv, ox, oy, dw, dh);

      ctx.save();
      const skyGlow = ctx.createRadialGradient(rect.width * 0.5, rect.height * 0.36, 18, rect.width * 0.5, rect.height * 0.42, rect.width * 0.58);
      skyGlow.addColorStop(0, isEnd ? 'rgba(255, 245, 190, 0.44)' : 'rgba(255, 232, 152, 0.38)');
      skyGlow.addColorStop(0.5, isEnd ? 'rgba(138, 224, 156, 0.16)' : 'rgba(243, 208, 120, 0.12)');
      skyGlow.addColorStop(1, 'rgba(243, 208, 120, 0)');
      ctx.fillStyle = skyGlow;
      ctx.fillRect(0, 0, rect.width, rect.height);

      const isMob = rect.width < 720;
      const figSize = isMob
        ? Math.min(148, Math.max(106, rect.width * 0.34))
        : Math.min(256, Math.max(190, rect.height * 0.34));
      const spacing = isMob
        ? Math.min(86, (rect.width - 36) / 4)
        : Math.min(182, (rect.width - 200) / 4);
      const startX = rect.width * 0.5 - 1.5 * spacing;
      const footBaseY = isMob
        ? (isEnd ? rect.height * 0.61 : rect.height * 0.56)
        : (isEnd ? rect.height * 0.69 : rect.height * 0.64);

      for (let i = 0; i < state.party.length; i++) {
        const cx = startX + i * spacing;
        const cy = footBaseY - figSize * 0.42;
        const aura = ctx.createRadialGradient(cx, cy, figSize * 0.06, cx, cy, figSize * 0.65);
        aura.addColorStop(0, 'rgba(255, 246, 198, 0.32)');
        aura.addColorStop(0.55, 'rgba(255, 236, 165, 0.11)');
        aura.addColorStop(1, 'rgba(255, 236, 165, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.ellipse(cx, cy, figSize * 0.46, figSize * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const ovGrade = isEnd ? GRADE_GLADE : roadData.regions[state.activeLand].grade;
      for (let i = 0; i < state.party.length; i++) {
        const hero = roadData.heroById[state.party[i]];
        if (!hero) continue;
        const cx = startX + i * spacing;
        const cy = footBaseY + (i === 1 || i === 2 ? -10 : 6);
        const haloR = figSize * 0.34;
        const halo = ctx.createRadialGradient(cx, cy + 4, 4, cx, cy + 4, haloR * 1.35);
        halo.addColorStop(0, 'rgba(255, 242, 188, 0.44)');
        halo.addColorStop(0.6, 'rgba(243, 208, 120, 0.14)');
        halo.addColorStop(1, 'rgba(243, 208, 120, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 4, haloR * 1.35, haloR * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();

        drawPaintedFigure(ctx, hero.figure, cx, cy + 2, figSize, i >= 2, ovGrade);
      }
      ctx.restore();
      return;
    }

    // 1. PAINTED GROUND LAYER
    const isRestored = landNum === 5 && state.finished && Boolean(imgs.restored);
    const groundImg = isRestored ? imgs.restored : imgs.ground;
    const fgImg = isRestored ? (imgs.restoredFg || imgs.fg) : imgs.fg;
    const activeGrade = isRestored ? GRADE_GLADE : roadData.regions[state.activeLand].grade;
    ctx.drawImage(groundImg, xf.ox, xf.oy, xf.drawW, xf.drawH);

    // 1b. Ground-level ambient life (water glints, fen mist)
    if (!rm) drawLandGroundAmbience(ctx, xf, landNum, isRestored, ts, baseUnit);

    // 2. Subtle warm highlight along open roads touching current node (strictly BEFORE foreground layer!)
    const curNbrs = new Set(unlockedNeighbors(state.currentNode));
    for (const e of ll.edges) {
      const open = isEdgeOpen(e) && isNodeUnlocked(e.a) && isNodeUnlocked(e.b);
      if (!open) continue;
      const touchingCurrent = (e.a === state.currentNode && curNbrs.has(e.b)) || (e.b === state.currentNode && curNbrs.has(e.a));
      if (!touchingCurrent && !e.gateId) continue;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < e.pts.length; i++) {
        const sp = xf.toScreen(e.pts[i].u, e.pts[i].v);
        if (i === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      }
      ctx.strokeStyle = e.gateId ? 'rgba(207, 184, 247, 0.30)' : 'rgba(255, 232, 162, 0.20)';
      ctx.lineWidth = (e.gateId ? 5 : 6) * baseUnit;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // 3. WAYSTONE RADIANCE
    const wsCleared = state.activeLand < state.unlockedRegion || (state.activeLand === 4 && state.finished);
    const wsCeremony = world.ceremony && (world.ceremony.kind === 'boss' || world.ceremony.kind === 'ending');
    if (ll.waystone && (wsCleared || wsCeremony)) {
      const wp = xf.toScreen(ll.waystone.u, ll.waystone.v);
      const pulse = wsCeremony ? Math.min(1, world.ceremony.t / 1.4) : 0.72;
      const glow = ctx.createRadialGradient(wp.x, wp.y - 30 * baseUnit, 6, wp.x, wp.y - 30 * baseUnit, (75 + pulse * 65) * baseUnit);
      glow.addColorStop(0, `rgba(255, 242, 198, ${0.75 * pulse})`);
      glow.addColorStop(0.45, `rgba(243, 208, 120, ${0.32 * pulse})`);
      glow.addColorStop(1, 'rgba(243, 208, 120, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y - 30 * baseUnit, (75 + pulse * 65) * baseUnit, 0, Math.PI * 2);
      ctx.fill();
      if (wsCeremony && world.ceremony.t < 1.8) {
        const ringP = world.ceremony.t / 1.8;
        ctx.strokeStyle = `rgba(255, 242, 198, ${(1 - ringP) * 0.9})`;
        ctx.lineWidth = 4 * (1 - ringP) + 1;
        ctx.beginPath();
        ctx.arc(wp.x, wp.y - 26 * baseUnit, (20 + ringP * 190) * baseUnit, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 4. DEPTH-SORTED WORLD ENTITIES
    const drawables = [];
    const flicker = rm ? 0.5 : (0.5 + 0.5 * Math.sin(ts * 0.011));

    if (ll.gate) {
      const gp = xf.toScreen(ll.gate.u, ll.gate.v);
      const unlocking = world.ceremony && world.ceremony.kind === 'gate' && world.ceremony.gateId === ll.gate.id;
      if (!state.gatesOpen[ll.gate.id] || unlocking) {
        drawables.push({
          y: gp.y,
          draw() {
            const fade = unlocking ? Math.max(0, 1 - world.ceremony.t / world.ceremony.dur) : 1;
            const sc = ll.gate.s * baseUnit;
            ctx.save();
            ctx.globalAlpha = fade;
            ctx.strokeStyle = '#2d1c3d'; ctx.lineWidth = 8 * sc; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(gp.x, gp.y - 6 * sc, 24 * sc, Math.PI, 0); ctx.stroke();
            ctx.strokeStyle = '#c59cf5'; ctx.lineWidth = 3 * sc;
            ctx.beginPath(); ctx.arc(gp.x, gp.y - 6 * sc, 24 * sc, Math.PI, 0); ctx.stroke();
            ctx.fillStyle = '#1d132b'; ctx.strokeStyle = '#f3d078'; ctx.lineWidth = 2 * sc;
            ctx.beginPath(); ctx.arc(gp.x, gp.y - 20 * sc, 11 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeRect(gp.x - 4.5 * sc, gp.y - 20 * sc, 9 * sc, 7 * sc);
            ctx.beginPath(); ctx.arc(gp.x, gp.y - 20 * sc, 3.2 * sc, Math.PI, 0); ctx.stroke();
            if (unlocking) {
              const p = world.ceremony.t / world.ceremony.dur;
              ctx.strokeStyle = '#fff2c6'; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.arc(gp.x, gp.y - 16 * sc, (16 + p * 54) * sc, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.restore();
          }
        });
      }
    }

    for (const n of regionNodes(state.activeLand)) {
      const pt = ll.nodes[n.id];
      if (!pt) continue;
      const sp = xf.toScreen(pt.u, pt.v);
      const sc = pt.s * baseUnit;
      const cleared = Boolean(state.cleared[n.id] || state.choices[n.id]);
      const unlocked = isNodeUnlocked(n.id);
      const isCurrent = state.currentNode === n.id;
      const isHovered = world.hoveredNode === n.id;

      if (isCurrent || isHovered || (n.kind === 'boss' && !cleared)) {
        const rad = (n.kind === 'boss' ? 42 : 30) * sc;
        ctx.save();
        ctx.strokeStyle = isCurrent ? 'rgba(255, 242, 198, 0.90)' : (isHovered ? 'rgba(243, 208, 120, 0.72)' : 'rgba(255, 134, 98, 0.55)');
        ctx.lineWidth = (isCurrent ? 3 : 2) * baseUnit;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y + 3 * sc, rad, rad * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (n.kind === 'shrine') {
        drawables.push({
          y: sp.y - 4,
          draw() {
            const bob = rm ? 0 : Math.sin(ts * 0.004) * 3 * sc;
            const sy = sp.y - 48 * sc + bob;
            ctx.save();
            const g = ctx.createRadialGradient(sp.x, sy, 2, sp.x, sy, 22 * sc);
            g.addColorStop(0, cleared ? 'rgba(135, 203, 164, 0.7)' : 'rgba(255, 232, 148, 0.85)');
            g.addColorStop(1, 'rgba(255, 232, 148, 0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(sp.x, sy, 22 * sc, 0, Math.PI * 2); ctx.fill();
            if (!cleared) {
              ctx.fillStyle = '#fff2c6';
              ctx.beginPath();
              ctx.moveTo(sp.x, sy - 8 * sc); ctx.lineTo(sp.x + 6 * sc, sy);
              ctx.lineTo(sp.x, sy + 8 * sc); ctx.lineTo(sp.x - 6 * sc, sy);
              ctx.closePath(); ctx.fill();
            }
            ctx.restore();
          }
        });
      } else if (cleared) {
        const cxOff = isCurrent ? 28 * sc : 0;
        drawables.push({
          y: sp.y - 2,
          draw() {
            ctx.save();
            const baseX = sp.x + cxOff;
            const fr = (26 + flicker * 8) * sc;
            const fg = ctx.createRadialGradient(baseX + 16 * sc, sp.y, 2, baseX + 16 * sc, sp.y, fr);
            fg.addColorStop(0, 'rgba(255, 212, 114, 0.68)');
            fg.addColorStop(0.5, 'rgba(245, 132, 52, 0.30)');
            fg.addColorStop(1, 'rgba(245, 132, 52, 0)');
            ctx.fillStyle = fg;
            ctx.beginPath(); ctx.arc(baseX + 16 * sc, sp.y, fr, 0, Math.PI * 2); ctx.fill();

            ctx.strokeStyle = '#3b2414'; ctx.lineWidth = 3.2 * sc; ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(baseX + 10 * sc, sp.y + 3 * sc); ctx.lineTo(baseX + 22 * sc, sp.y - 2 * sc);
            ctx.moveTo(baseX + 10 * sc, sp.y - 2 * sc); ctx.lineTo(baseX + 22 * sc, sp.y + 3 * sc);
            ctx.stroke();
            ctx.fillStyle = '#ff9838';
            ctx.beginPath();
            ctx.moveTo(baseX + 16 * sc, sp.y - (13 + flicker * 3) * sc);
            ctx.quadraticCurveTo(baseX + 21 * sc, sp.y - 2 * sc, baseX + 16 * sc, sp.y + 1 * sc);
            ctx.quadraticCurveTo(baseX + 11 * sc, sp.y - 2 * sc, baseX + 16 * sc, sp.y - (13 + flicker * 3) * sc);
            ctx.fill();
            ctx.fillStyle = '#fff5c8';
            ctx.beginPath(); ctx.arc(baseX + 16 * sc, sp.y - 3 * sc, 2.8 * sc, 0, Math.PI * 2); ctx.fill();

            const bx = baseX - 10 * sc;
            ctx.strokeStyle = '#d9aa52'; ctx.lineWidth = 2.8 * sc;
            ctx.beginPath(); ctx.moveTo(bx, sp.y + 2 * sc); ctx.lineTo(bx, sp.y - 38 * sc); ctx.stroke();
            ctx.fillStyle = '#2d6b47';
            ctx.strokeStyle = '#f3d078'; ctx.lineWidth = 1.5 * sc;
            ctx.beginPath();
            ctx.moveTo(bx, sp.y - 37 * sc);
            ctx.lineTo(bx + 22 * sc, sp.y - 30 * sc);
            ctx.lineTo(bx, sp.y - 22 * sc);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
          }
        });
      } else {
        const isBoss = n.kind === 'boss';
        const figSize = (isBoss ? 162 : 122) * sc;
        const edgeShift = (isCurrent && sp.x < 120) ? (120 - sp.x) : 0;
        const offsetX = isCurrent ? (58 * sc + edgeShift) : 0;
        drawables.push({
          y: sp.y + 1,
          draw() {
            ctx.save();
            if (!unlocked) ctx.globalAlpha = 0.84;
            if (n.standFig2) {
              const s2 = figSize * 0.72;
              drawPaintedFigure(ctx, n.standFig2, sp.x + offsetX + 34 * sc, sp.y - 10 * sc, s2, true, activeGrade);
            }
            drawPaintedFigure(ctx, n.standFig || 'wolf', sp.x + offsetX, sp.y + 2 * sc, figSize, true, activeGrade);

            if (isBoss) {
              const cy = sp.y - figSize * 0.87;
              ctx.fillStyle = '#f3d078';
              ctx.strokeStyle = '#181108'; ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.moveTo(sp.x + offsetX - 12 * sc, cy);
              ctx.lineTo(sp.x + offsetX - 14 * sc, cy - 12 * sc);
              ctx.lineTo(sp.x + offsetX - 5 * sc, cy - 6 * sc);
              ctx.lineTo(sp.x + offsetX, cy - 16 * sc);
              ctx.lineTo(sp.x + offsetX + 5 * sc, cy - 6 * sc);
              ctx.lineTo(sp.x + offsetX + 14 * sc, cy - 12 * sc);
              ctx.lineTo(sp.x + offsetX + 12 * sc, cy);
              ctx.closePath(); ctx.fill(); ctx.stroke();
            } else if (n.opensGate && !state.gatesOpen[n.opensGate]) {
              const ky = sp.y - figSize * 0.84;
              ctx.fillStyle = '#d6bfff';
              ctx.strokeStyle = '#1b1128'; ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(sp.x + offsetX, ky - 8 * sc); ctx.lineTo(sp.x + offsetX + 7 * sc, ky);
              ctx.lineTo(sp.x + offsetX, ky + 8 * sc); ctx.lineTo(sp.x + offsetX - 7 * sc, ky);
              ctx.closePath(); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
          }
        });
      }
    }

    const curNodeObj = roadData.nodeById[state.currentNode];
    if (curNodeObj && curNodeObj.region === state.activeLand && state.party.length === 4) {
      const walking = Boolean(world.walkPts);
      const shakeX = world.shakeT > 0 ? Math.sin(world.shakeT * 58) * 6 * baseUnit : 0;

      if (walking) {
        for (let i = 0; i < 4; i++) {
          const d = Math.max(0, world.walkDist - i * 0.032);
          const p = pointAlongWalk(d);
          const sp = xf.toScreen(p.u, p.v);
          const sc = p.s * baseUnit;
          const hop = rm ? 0 : Math.abs(Math.sin((world.walkDist - i * 0.022) * 105)) * 8 * sc;
          const hero = roadData.heroById[state.party[i]];
          if (!hero) continue;
          const fSize = 116 * sc;
          drawables.push({
            y: sp.y + 2,
            draw() {
              drawPaintedFigure(ctx, hero.figure, sp.x, sp.y + 2 * sc - hop, fSize, world.facing < 0, activeGrade);
            }
          });
        }
      } else {
        const sp = xf.toScreen(world.partyU, world.partyV);
        const sc = world.partyS * baseUnit;
        const unclearedFight = curNodeObj.kind !== 'shrine' && !state.cleared[curNodeObj.id];
        const edgeShift = (unclearedFight && sp.x < 120) ? (120 - sp.x) : 0;
        const offsets = unclearedFight
          ? [[-72, -5], [-62, 14], [-38, -8], [-28, 11]]
          : [[-46, 6], [-24, -10], [-4, 10], [-10, -14]];
        for (let i = 0; i < 4; i++) {
          const hero = roadData.heroById[state.party[i]];
          if (!hero) continue;
          const hx = sp.x + edgeShift + offsets[i][0] * sc + shakeX;
          const hy = sp.y + offsets[i][1] * sc;
          const fSize = 114 * sc;
          const flip = !unclearedFight && i === 2;
          drawables.push({
            y: hy + 2,
            draw() {
              drawPaintedFigure(ctx, hero.figure, hx, hy + 2 * sc, fSize, flip, activeGrade);
            }
          });
        }
      }
    }

    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.draw();

    for (const d of world.dust) {
      const sp = xf.toScreen(d.u, d.v);
      const a = Math.max(0, 1 - d.t / d.dur);
      ctx.fillStyle = `rgba(232, 212, 168, ${a * 0.45})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y - d.t * 14 * baseUnit, (3.5 + d.t * 11) * baseUnit, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. PAINTED FOREGROUND OCCLUSION LAYER
    if (fgImg) ctx.drawImage(fgImg, xf.ox, xf.oy, xf.drawW, xf.drawH);

    // 5a. Air ambient life (kiln smoke, embers, fireflies, spire pulse)
    if (!rm) drawLandAirAmbience(ctx, xf, landNum, isRestored, ts, baseUnit);

    // 5b. Locked Gate sigil stays clear above canopies
    if (ll.gate) {
      const gp = xf.toScreen(ll.gate.u, ll.gate.v);
      const unlocking = world.ceremony && world.ceremony.kind === 'gate' && world.ceremony.gateId === ll.gate.id;
      if (!state.gatesOpen[ll.gate.id] || unlocking) {
        const fade = unlocking ? Math.max(0, 1 - world.ceremony.t / world.ceremony.dur) : 1;
        const sc = ll.gate.s * baseUnit;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.strokeStyle = '#2d1c3d'; ctx.lineWidth = 9 * sc; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(gp.x, gp.y - 6 * sc, 26 * sc, Math.PI, 0); ctx.stroke();
        ctx.strokeStyle = '#d3b2ff'; ctx.lineWidth = 3.2 * sc;
        ctx.beginPath(); ctx.arc(gp.x, gp.y - 6 * sc, 26 * sc, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = '#1b1128'; ctx.strokeStyle = '#f3d078'; ctx.lineWidth = 2.2 * sc;
        ctx.beginPath(); ctx.arc(gp.x, gp.y - 22 * sc, 13 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeRect(gp.x - 5 * sc, gp.y - 22 * sc, 10 * sc, 7.5 * sc);
        ctx.beginPath(); ctx.arc(gp.x, gp.y - 22 * sc, 3.6 * sc, Math.PI, 0); ctx.stroke();
        ctx.restore();
      }
    }

    // 6. REAL BILLOWING MIST OVER LOCKED NEXT LAND
    const reg = roadData.regions[state.activeLand];
    if (state.activeLand < 4) {
      let mistAlpha = state.unlockedRegion <= state.activeLand ? 1 : 0;
      let mistShift = 0;
      if (world.ceremony && world.ceremony.kind === 'boss') {
        const rollT = Math.max(0, (world.ceremony.t - 1.5) / 1.5);
        mistAlpha = Math.max(0, 1 - rollT);
        mistShift = rollT * rect.width * 0.24;
      }
      if (mistAlpha > 0.01) {
        drawEasternMist(ctx, xf, reg, mistAlpha, mistShift, ts, baseUnit, rm);
      }
    }

    // 7. NAMEPLATE ONLY FOR CURRENT OR HOVERED PLACE
    const labelNodeId = world.hoveredNode || (curNodeObj && curNodeObj.region === state.activeLand ? state.currentNode : null);
    if (labelNodeId && !world.ceremony) {
      const ln = roadData.nodeById[labelNodeId];
      const lpt = ll.nodes[labelNodeId];
      if (ln && lpt) {
        const sp = xf.toScreen(lpt.u, lpt.v);
        const sc = lpt.s * baseUnit;
        const cleared = Boolean(state.cleared[ln.id] || state.choices[ln.id]);
        const text = ln.title;
        ctx.save();
        ctx.font = ln.kind === 'boss'
          ? '700 13.5px "Iowan Old Style", Georgia, serif'
          : '700 12.5px system-ui, sans-serif';
        const tw = ctx.measureText(text).width;
        const ly = sp.y + 24 * sc;
        ctx.fillStyle = 'rgba(9, 19, 14, 0.88)';
        ctx.strokeStyle = cleared ? 'rgba(135, 203, 164, 0.72)' : 'rgba(243, 208, 120, 0.78)';
        ctx.lineWidth = 1.3;
        roundRect(ctx, sp.x - tw * 0.5 - 10, ly - 11, tw + 20, 22, 7);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = ln.kind === 'boss' ? '#fff2c6' : '#f7efe0';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(text, sp.x, ly);
        ctx.restore();
      }
    }
  }

  /* ==================== AMBIENT LIFE & BILLOWING EASTERN MIST ==================== */
  function drawLandGroundAmbience(ctx, xf, landNum, isRestored, ts, baseUnit) {
    const t = ts * 0.001;
    ctx.save();
    if (landNum === 1) {
      for (let i = 0; i < 9; i++) {
        const p = (t * 0.14 + i / 9) % 1;
        const u = 0.655 + p * 0.175 + Math.sin(p * 6 + i) * 0.008;
        const v = 0.28 + p * 0.68;
        const sp = xf.toScreen(u, v);
        const a = Math.sin(p * Math.PI) * (0.28 + 0.18 * Math.sin(t * 2.4 + i * 1.9));
        ctx.fillStyle = `rgba(255, 250, 224, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, (10 + (i % 3) * 4) * baseUnit, 2.2 * baseUnit, 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (landNum === 2) {
      for (let i = 0; i < 6; i++) {
        const drift = Math.sin(t * 0.22 + i * 1.4) * 0.035;
        const sp = xf.toScreen(0.30 + i * 0.075 + drift, 0.54 + Math.cos(i * 2.1) * 0.08);
        const r = (68 + (i % 3) * 26) * baseUnit;
        const mg = ctx.createRadialGradient(sp.x, sp.y, 4, sp.x, sp.y, r);
        mg.addColorStop(0, 'rgba(182, 224, 214, 0.14)');
        mg.addColorStop(1, 'rgba(182, 224, 214, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, r * 1.5, r * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (landNum === 4) {
      for (let i = 0; i < 5; i++) {
        const drift = Math.sin(t * 0.18 + i * 1.7) * 0.03;
        const sp = xf.toScreen(0.24 + i * 0.12 + drift, 0.48 + (i % 2) * 0.14);
        const r = (74 + (i % 2) * 24) * baseUnit;
        const mg = ctx.createRadialGradient(sp.x, sp.y, 4, sp.x, sp.y, r);
        mg.addColorStop(0, 'rgba(182, 206, 238, 0.12)');
        mg.addColorStop(1, 'rgba(182, 206, 238, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, r * 1.55, r * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const bp = xf.toScreen(0.522, 0.495);
      const br = (22 + Math.sin(t * 5.2) * 4) * baseUnit;
      const bg = ctx.createRadialGradient(bp.x, bp.y, 2, bp.x, bp.y, br);
      bg.addColorStop(0, 'rgba(188, 236, 255, 0.36)');
      bg.addColorStop(1, 'rgba(110, 190, 255, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bp.x, bp.y, br, 0, Math.PI * 2); ctx.fill();
    } else if (landNum === 5 && isRestored) {
      for (let i = 0; i < 8; i++) {
        const p = (t * 0.15 + i / 8) % 1;
        const u = 0.275 - p * 0.165;
        const v = 0.28 + p * 0.68;
        const sp = xf.toScreen(u, v);
        const a = Math.sin(p * Math.PI) * (0.28 + 0.18 * Math.sin(t * 2.6 + i * 1.7));
        ctx.fillStyle = `rgba(255, 252, 230, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, (9 + (i % 3) * 3) * baseUnit, 2.2 * baseUnit, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawLandAirAmbience(ctx, xf, landNum, isRestored, ts, baseUnit) {
    const t = ts * 0.001;
    ctx.save();
    if (landNum === 1 || (landNum === 5 && isRestored)) {
      for (let i = 0; i < 8; i++) {
        const u = 0.14 + (i * 0.11) + Math.sin(t * 0.45 + i * 2.3) * 0.028;
        const v = 0.32 + ((i * 19) % 42) * 0.01 + Math.cos(t * 0.65 + i * 1.7) * 0.022;
        const sp = xf.toScreen(u, v);
        const pulse = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.1 + i * 2.7));
        const r = (4.5 + (i % 2) * 2.2) * baseUnit;
        const g = ctx.createRadialGradient(sp.x, sp.y, 0.5, sp.x, sp.y, r);
        g.addColorStop(0, `rgba(255, 248, 196, ${pulse.toFixed(3)})`);
        g.addColorStop(1, 'rgba(255, 232, 132, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (landNum === 2) {
      for (let i = 0; i < 10; i++) {
        const u = 0.12 + (i * 0.082) + Math.sin(t * 0.55 + i * 2.1) * 0.025;
        const v = 0.44 + ((i * 23) % 38) * 0.01 + Math.cos(t * 0.72 + i * 1.9) * 0.024;
        const sp = xf.toScreen(u, v);
        const pulse = 0.22 + 0.58 * (0.5 + 0.5 * Math.sin(t * 2.6 + i * 3.1));
        const r = (5.5 + (i % 2) * 2.5) * baseUnit;
        const g = ctx.createRadialGradient(sp.x, sp.y, 0.5, sp.x, sp.y, r);
        g.addColorStop(0, `rgba(186, 255, 232, ${pulse.toFixed(3)})`);
        g.addColorStop(1, 'rgba(92, 224, 192, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (landNum === 3) {
      for (const [ku, kv] of [[0.566, 0.282], [0.554, 0.474]]) {
        for (let i = 0; i < 5; i++) {
          const p = (t * 0.24 + i / 5) % 1;
          const sp = xf.toScreen(ku + Math.sin(p * 4 + i) * 0.012 + p * 0.022, kv - p * 0.13);
          const r = (12 + p * 26) * baseUnit;
          const a = Math.sin(p * Math.PI) * 0.24;
          const sg = ctx.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, r);
          sg.addColorStop(0, `rgba(218, 198, 184, ${a.toFixed(3)})`);
          sg.addColorStop(1, 'rgba(180, 148, 130, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2); ctx.fill();
        }
      }
      for (let i = 0; i < 14; i++) {
        const p = (t * 0.28 + i / 14) % 1;
        const u = 0.63 + ((i * 17) % 18) * 0.008 + Math.sin(p * 6 + i) * 0.014;
        const v = 0.88 - p * 0.54;
        const sp = xf.toScreen(u, v);
        const a = Math.sin(p * Math.PI) * 0.82;
        ctx.fillStyle = i % 2 === 0 ? `rgba(255, 196, 86, ${a.toFixed(3)})` : `rgba(255, 120, 42, ${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, (1.8 + (i % 3) * 0.6) * baseUnit, 0, Math.PI * 2); ctx.fill();
      }
    } else if (landNum === 4) {
      for (let i = 0; i < 7; i++) {
        const u = 0.18 + i * 0.11 + Math.sin(t * 0.35 + i * 2.1) * 0.024;
        const v = 0.38 + ((i * 21) % 34) * 0.01 + Math.cos(t * 0.45 + i * 1.5) * 0.02;
        const sp = xf.toScreen(u, v);
        const pulse = 0.18 + 0.40 * (0.5 + 0.5 * Math.sin(t * 1.8 + i * 2.5));
        const r = 4.8 * baseUnit;
        const g = ctx.createRadialGradient(sp.x, sp.y, 0.5, sp.x, sp.y, r);
        g.addColorStop(0, `rgba(202, 228, 255, ${pulse.toFixed(3)})`);
        g.addColorStop(1, 'rgba(130, 178, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (landNum === 5) {
      for (let i = 0; i < 12; i++) {
        const p = (t * 0.25 + i / 12) % 1;
        const fromChasm = i < 7;
        const u = fromChasm ? (0.14 + (i * 0.018) + Math.sin(p * 5 + i) * 0.012) : (0.71 + (i - 7) * 0.036);
        const v = (fromChasm ? 0.88 : 0.44) - p * (fromChasm ? 0.52 : 0.18);
        const sp = xf.toScreen(u, v);
        const a = Math.sin(p * Math.PI) * 0.78;
        ctx.fillStyle = `rgba(224, 168, 255, ${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, (1.8 + (i % 2) * 0.8) * baseUnit, 0, Math.PI * 2); ctx.fill();
      }
      const lp = Math.pow(Math.max(0, Math.sin(t * 1.15) * Math.sin(t * 3.7 + 0.9)), 4);
      if (lp > 0.05) {
        const sp = xf.toScreen(0.812, 0.055);
        const r = (46 + lp * 28) * baseUnit;
        const lg = ctx.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, r);
        lg.addColorStop(0, `rgba(238, 204, 255, ${(lp * 0.55).toFixed(3)})`);
        lg.addColorStop(1, 'rgba(180, 108, 255, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawEasternMist(ctx, xf, reg, mistAlpha, mistShift, ts, baseUnit, rm) {
    const t = rm ? 0 : ts * 0.00035;
    const [r, g, b] = reg.mistRGB || [220, 228, 220];
    const [dr, dg, db] = reg.mistDeep || [140, 160, 150];
    const puffs = [
      { u: 0.99, v: 0.14, rx: 145, ry: 92, sp: 0.9, a: 0.52 },
      { u: 0.95, v: 0.28, rx: 120, ry: 78, sp: 1.2, a: 0.44 },
      { u: 1.01, v: 0.42, rx: 165, ry: 105, sp: 0.7, a: 0.58 },
      { u: 0.93, v: 0.49, rx: 112, ry: 68, sp: 1.35, a: 0.40 },
      { u: 1.00, v: 0.62, rx: 158, ry: 98, sp: 0.85, a: 0.56 },
      { u: 0.94, v: 0.74, rx: 128, ry: 76, sp: 1.15, a: 0.46 },
      { u: 1.01, v: 0.86, rx: 160, ry: 96, sp: 0.78, a: 0.54 },
      { u: 0.97, v: 0.36, rx: 95, ry: 62, sp: 1.5, a: 0.36 },
      { u: 0.96, v: 0.57, rx: 102, ry: 64, sp: 1.4, a: 0.38 }
    ];
    ctx.save();
    ctx.globalAlpha = mistAlpha;
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      const swayX = Math.sin(t * p.sp + i * 1.9) * 14 * baseUnit;
      const swayY = Math.cos(t * p.sp * 0.7 + i * 2.3) * 8 * baseUnit;
      const sp = xf.toScreen(p.u, p.v);
      const cx = sp.x + mistShift + swayX;
      const cy = sp.y + swayY;
      const rx = p.rx * baseUnit, ry = p.ry * baseUnit;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const mg = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      mg.addColorStop(0.0, `rgba(${r}, ${g}, ${b}, ${p.a})`);
      mg.addColorStop(0.5, `rgba(${dr}, ${dg}, ${db}, ${(p.a * 0.52).toFixed(3)})`);
      mg.addColorStop(1.0, `rgba(${dr}, ${dg}, ${db}, 0)`);
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ==================== WALKING SPLINE & THROTTLED WORLD LOOP ==================== */
  function pointAlongWalk(dist) {
    const pts = world.walkPts;
    if (!pts || pts.length < 2) return { u: world.partyU, v: world.partyV, s: world.partyS };
    const cl = Math.max(0, Math.min(world.walkTotal, dist));
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const seg = Math.hypot(pts[i].u - pts[i - 1].u, pts[i].v - pts[i - 1].v);
      if (acc + seg >= cl || i === pts.length - 1) {
        const f = seg > 0 ? (cl - acc) / seg : 0;
        return {
          u: pts[i - 1].u + (pts[i].u - pts[i - 1].u) * f,
          v: pts[i - 1].v + (pts[i].v - pts[i - 1].v) * f,
          s: pts[i - 1].s + (pts[i].s - pts[i - 1].s) * f
        };
      }
      acc += seg;
    }
    return pts[pts.length - 1];
  }

  function stopLoops() {
    if (world.rafId !== null) { cancelAnimationFrame(world.rafId); world.rafId = null; }
    if (lineup.rafId !== null) { cancelAnimationFrame(lineup.rafId); lineup.rafId = null; }
  }

  function startWorldLoop() {
    if (!state.open || state.view !== 'world' || document.hidden) return;
    if (world.rafId !== null) return;
    world.lastTs = performance.now();
    world.rafId = requestAnimationFrame(tickWorld);
  }

  function tickWorld(ts) {
    if (!state.open || state.view !== 'world' || document.hidden) {
      world.rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (ts - world.lastTs) / 1000));
    world.lastTs = ts;
    const rm = reducedMotion();
    let highRate = false;

    if (world.walkPts) {
      const rem = world.walkTotal - world.walkDist;
      const targetSpd = rm ? 99 : (rem < 0.06 ? Math.max(0.11, rem * 4.2) : 0.25);
      world.walkSpeed += (targetSpd - world.walkSpeed) * Math.min(1, dt * 10);
      const prev = pointAlongWalk(world.walkDist);
      world.walkDist += world.walkSpeed * dt;

      if (world.walkDist >= world.walkTotal) {
        const destId = world.walkDest;
        const pt = landLayout(state.activeLand).nodes[destId];
        world.partyU = pt.u; world.partyV = pt.v; world.partyS = pt.s;
        world.targetU = pt.u; world.targetV = pt.v;
        state.currentNode = destId;
        world.walkPts = null;
        world.walkDest = null;
        world.walkSpeed = 0;
        saveProgress();
        updateWorldHUD();
        renderNodeSheet();
        if (world.heldDir && !world.ceremony) {
          stepByDirection(world.heldDir.dx, world.heldDir.dy, true);
          if (world.walkPts) highRate = true;
        }
      } else {
        const cur = pointAlongWalk(world.walkDist);
        if (Math.abs(cur.u - prev.u) > 0.0004) world.facing = cur.u >= prev.u ? 1 : -1;
        world.partyU = cur.u; world.partyV = cur.v; world.partyS = cur.s;
        world.targetU = cur.u; world.targetV = cur.v;
        if (!rm && Math.random() < dt * 11) {
          world.dust.push({ u: cur.u + (Math.random() - 0.5) * 0.008, v: cur.v + 0.005, t: 0, dur: 0.42 });
        }
        highRate = true;
      }
    }

    const du = world.targetU - world.camU;
    const dv = world.targetV - world.camV;
    if (rm || (Math.abs(du) < 0.001 && Math.abs(dv) < 0.001)) {
      world.camU = world.targetU; world.camV = world.targetV;
    } else {
      const k = 1 - Math.exp(-6.5 * dt);
      world.camU += du * k; world.camV += dv * k;
      highRate = true;
    }

    for (let i = world.dust.length - 1; i >= 0; i--) {
      world.dust[i].t += dt;
      if (world.dust[i].t >= world.dust[i].dur) world.dust.splice(i, 1);
      else highRate = true;
    }
    if (world.shakeT > 0) {
      world.shakeT = Math.max(0, world.shakeT - dt);
      highRate = true;
    }

    if (world.ceremony) {
      world.ceremony.t += rm ? world.ceremony.dur : dt;
      if (world.ceremony.kind === 'boss') {
        if (world.ceremony.t < 1.5) {
          els['jr-ceremony-caption'].textContent = `Waystone ${roadData.regions[state.activeLand].roman} Awakens…`;
        } else {
          els['jr-ceremony-caption'].textContent = `The mist rolls back from ${roadData.regions[world.ceremony.nextRegion].name}…`;
        }
      } else if (world.ceremony.kind === 'ending') {
        els['jr-ceremony-caption'].textContent = 'The Blight lifts from the Thornspire…';
      }
      if (world.ceremony.t >= world.ceremony.dur) finishCeremony();
      else highRate = true;
    }

    const ambientNeeded = !rm && !document.hidden && !world.overlay && state.open && state.view === 'world';
    if (highRate) {
      renderWorld(ts);
      world.ambientLastDraw = ts;
      world.rafId = requestAnimationFrame(tickWorld);
    } else if (ambientNeeded) {
      if (ts - world.ambientLastDraw >= 56) { // <= 18 fps ambient cap
        renderWorld(ts);
        world.ambientLastDraw = ts;
      }
      world.rafId = requestAnimationFrame(tickWorld);
    } else {
      renderWorld(ts);
      world.rafId = null;
    }
  }

  function isBlockingCeremony() {
    return Boolean(world.ceremony && world.ceremony.kind !== 'gate');
  }

  function walkToNode(targetId) {
    if (world.walkPts || isBlockingCeremony() || state.launching) return;
    if (targetId === state.currentNode) {
      els['jr-node-sheet'].classList.remove('is-collapsed');
      els['jr-btn-sheet-toggle'].setAttribute('aria-expanded', 'true');
      return;
    }
    const target = roadData.nodeById[targetId];
    if (!target || target.region !== state.activeLand) return;
    const path = findPathInLand(state.currentNode, targetId);
    if (!path) {
      triggerBlockedFeedback(target);
      return;
    }

    const ll = landLayout(state.activeLand);
    const pts = [];
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i], b = path[i + 1];
      const edge = ll.edges.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
      let seg = edge ? edge.pts.slice() : [ll.nodes[a], ll.nodes[b]];
      if (edge && edge.a === b) seg.reverse();
      if (i > 0) seg.shift();
      pts.push(...seg);
    }
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += Math.hypot(pts[i].u - pts[i - 1].u, pts[i].v - pts[i - 1].v);
    }
    world.walkPts = pts;
    world.walkDist = 0;
    world.walkTotal = total;
    world.walkDest = targetId;
    world.walkSpeed = 0.08;
    startWorldLoop();
  }

  function triggerBlockedFeedback(targetNode) {
    world.shakeT = reducedMotion() ? 0 : 0.30;
    const cur = roadData.nodeById[state.currentNode];
    let msg = 'No open road that way.';
    if (targetNode && targetNode.gatedBy && !state.gatesOpen[targetNode.gatedBy]) {
      msg = targetNode.gateHint || 'That way is sealed by a gate.';
    } else if (cur && cur.kind !== 'shrine' && !state.cleared[cur.id]) {
      msg = `Win ${cur.title} first to open the road ahead.`;
    } else if (cur && cur.kind === 'shrine' && !state.choices[cur.id]) {
      msg = `Make your choice at ${cur.title} to continue.`;
    }
    showToast(msg);
    startWorldLoop();
  }

  function stepByDirection(dx, dy, isRepeat = false) {
    if (world.walkPts || isBlockingCeremony() || state.launching) return;
    const curNode = roadData.nodeById[state.currentNode];
    if (!curNode || curNode.region !== state.activeLand) return;
    const ll = landLayout(state.activeLand);
    const curPt = ll.nodes[state.currentNode];

    let bestOpen = null;
    let bestOpenScore = 0.37;
    for (const nid of unlockedNeighbors(state.currentNode)) {
      const p = ll.nodes[nid];
      const vx = p.u - curPt.u, vy = p.v - curPt.v;
      const len = Math.hypot(vx, vy) || 1;
      const dot = (vx * dx + vy * dy) / len;
      const bonus = (!state.cleared[nid] && !state.choices[nid])
        ? (roadData.nodeById[nid]?.kind === 'boss' ? 0.04 : 0.09)
        : 0;
      if (dot > 0.37 && (dot + bonus) > bestOpenScore) {
        bestOpenScore = dot + bonus;
        bestOpen = nid;
      }
    }
    if (bestOpen) { walkToNode(bestOpen); return; }
    if (isRepeat) return;

    let bestLocked = null;
    let bestLockedDot = 0.30;
    for (const { id } of allNeighbors(state.currentNode)) {
      const p = ll.nodes[id];
      const vx = p.u - curPt.u, vy = p.v - curPt.v;
      const len = Math.hypot(vx, vy) || 1;
      const dot = (vx * dx + vy * dy) / len;
      if (dot > bestLockedDot) {
        bestLockedDot = dot;
        bestLocked = roadData.nodeById[id];
      }
    }
    if (!bestLocked && dx > 0.5 && curNode.kind === 'boss' && state.unlockedRegion > state.activeLand) {
      switchToLand(state.activeLand + 1, true);
      return;
    }
    if (!bestLocked && dx < -0.5 && curNode.id === roadData.regions[state.activeLand].startNode && state.activeLand > 0) {
      switchToLand(state.activeLand - 1, true, roadData.regions[state.activeLand - 1].bossNode);
      return;
    }
    triggerBlockedFeedback(bestLocked);
  }

  /* ==================== LAND SWITCHING, HUD & COMPACT CARD ==================== */
  async function switchToLand(regionIdx, movePartyToLand = false, landNodeId = null) {
    if (regionIdx < 0 || regionIdx > state.unlockedRegion) return;
    try {
      await loadLandImages(regionIdx + 1);
    } catch {
      const rname = roadData.regions[regionIdx]?.name || `Part ${regionIdx + 1}`;
      showToast(`Could not load ${rname} — check your connection and try again.`);
      return;
    }
    state.activeLand = regionIdx;
    const ll = landLayout(regionIdx);

    if (movePartyToLand) {
      const targetId = landNodeId || roadData.regions[regionIdx].startNode;
      state.currentNode = targetId;
      state.lastCampNode = targetId;
      const pt = ll.nodes[targetId];
      world.partyU = pt.u; world.partyV = pt.v; world.partyS = pt.s;
      world.camU = pt.u; world.camV = pt.v;
      world.targetU = pt.u; world.targetV = pt.v;
    } else {
      const focusNode = roadData.nodeById[state.currentNode]?.region === regionIdx
        ? state.currentNode
        : roadData.regions[regionIdx].startNode;
      const pt = ll.nodes[focusNode];
      world.camU = pt.u; world.camV = pt.v;
      world.targetU = pt.u; world.targetV = pt.v;
      if (roadData.nodeById[state.currentNode]?.region !== regionIdx) {
        state.currentNode = focusNode;
        world.partyU = pt.u; world.partyV = pt.v; world.partyS = pt.s;
      }
    }

    saveProgress();
    updateWorldHUD();
    renderNodeSheet();
    showLandBanner(roadData.regions[regionIdx]);
    resizeWorldCanvas();
    startWorldLoop();
  }

  function showLandBanner(reg) {
    els['jr-land-banner-kicker'].textContent = `Part ${reg.roman} · Level ${reg.level}`;
    els['jr-land-banner-title'].textContent = reg.name;
    els['jr-land-banner'].classList.remove('is-fading');
    els['jr-land-banner'].hidden = false;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      els['jr-land-banner'].classList.add('is-fading');
      bannerTimer = setTimeout(() => { els['jr-land-banner'].hidden = true; }, 680);
    }, 2300);
  }

  function updateWorldHUD() {
    const reg = roadData.regions[state.activeLand];
    if (!reg) return;
    els['jr-hud-level-pill'].textContent = `Level ${state.level}`;
    els['jr-hud-region-name'].textContent = reg.name;
    els['jr-hud-progress'].textContent = `${clearedFightCount()} / ${roadData.fightNodes.length}`;
    if (els['jr-world-ai']) els['jr-world-ai'].value = currentAi();

    els['jr-hud-party-busts'].textContent = '';
    for (const hid of state.party) {
      const h = roadData.heroById[hid];
      if (h) els['jr-hud-party-busts'].appendChild(makeBustCanvas(h.figure, 'jr-hud-mini-bust', 28));
    }

    for (const pill of els.regionPills) {
      const idx = Number(pill.dataset.region);
      const r = roadData.regions[idx];
      if (!r) continue;
      const unlocked = idx <= state.unlockedRegion;
      const bossCleared = Boolean(state.cleared[r.bossNode]);
      pill.disabled = !unlocked;
      pill.classList.toggle('is-locked', !unlocked);
      pill.classList.toggle('is-active', idx === state.activeLand);
      pill.classList.toggle('is-cleared', bossCleared);
      pill.title = unlocked ? `Part ${r.roman}: ${r.name}` : `Part ${r.roman} (Locked)`;
    }
  }

  function effectiveRosterFor(node) {
    if (node.shrineId && node.variants && state.choices[node.shrineId]) {
      const v = node.variants[state.choices[node.shrineId]];
      if (v && Array.isArray(v.roster)) return v.roster;
    }
    return node.roster || [];
  }

  function renderNodeSheet() {
    const node = roadData.nodeById[state.currentNode];
    if (!node) return;
    const cleared = Boolean(state.cleared[node.id] || state.choices[node.id]);

    els['jr-node-title'].textContent = node.title;
    els['jr-node-hook'].textContent = node.hook;

    const pill = els['jr-node-kind-pill'];
    if (cleared) {
      pill.hidden = false; pill.textContent = node.kind === 'shrine' ? 'Chosen' : 'Cleared';
      pill.className = 'jr-kind-pill is-cleared';
    } else if (node.kind === 'boss') {
      pill.hidden = false; pill.textContent = 'Boss';
      pill.className = 'jr-kind-pill is-boss';
    } else if (node.kind === 'secret') {
      pill.hidden = false; pill.textContent = 'Secret';
      pill.className = 'jr-kind-pill is-secret';
    } else if (node.kind === 'shrine') {
      pill.hidden = false; pill.textContent = 'Shrine';
      pill.className = 'jr-kind-pill';
    } else {
      pill.hidden = true;
    }

    els['jr-fight-details'].hidden = node.kind === 'shrine';
    els['jr-shrine-details'].hidden = node.kind !== 'shrine';

    if (node.kind === 'shrine') {
      renderShrineSheet(node);
    } else {
      els['jr-btn-enter-fight'].disabled = state.launching;
      els['jr-btn-enter-fight-label'].textContent = state.launching
        ? 'Opening battle…'
        : cleared
          ? 'Fight again'
          : (node.kind === 'boss' ? 'Challenge Boss' : 'March to Battle');

      const roster = effectiveRosterFor(node);
      els['jr-foe-strip'].textContent = '';
      for (const m of roster) {
        const chip = document.createElement('span');
        chip.className = 'jr-foe-chip';
        chip.appendChild(makeBustCanvas(m.figure || m.content, 'jr-foe-bust', 24));
        const txt = document.createElement('span');
        txt.textContent = m.count > 1 ? `${m.count}× ${m.name}` : m.name;
        chip.appendChild(txt);
        els['jr-foe-strip'].appendChild(chip);
      }
    }
  }

  function renderShrineSheet(node) {
    const chosenId = state.choices[node.id];
    els['jr-shrine-choices'].textContent = '';
    if (chosenId) {
      const picked = (node.choices || []).find(c => c.id === chosenId);
      els['jr-shrine-resolved'].hidden = false;
      els['jr-shrine-resolved'].textContent = picked ? picked.chronicle : '';
      return;
    }
    els['jr-shrine-resolved'].hidden = true;
    for (const ch of node.choices || []) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'jr-shrine-btn';
      const t = document.createElement('span'); t.className = 'jr-shrine-title'; t.textContent = ch.title;
      const d = document.createElement('span'); d.className = 'jr-shrine-desc'; d.textContent = ch.desc;
      btn.append(t, d);
      btn.addEventListener('click', () => {
        state.choices[node.id] = ch.id;
        state.lastCampNode = node.id;
        saveProgress();
        showToast(`${node.title}: ${ch.title}`);
        updateWorldHUD();
        renderNodeSheet();
        startWorldLoop();
      });
      els['jr-shrine-choices'].appendChild(btn);
    }
  }

  /* ==================== REAL BATTLE LAUNCH & VERIFIED RESOLUTION ==================== */
  async function launchCurrentFight() {
    const node = roadData.nodeById[state.currentNode];
    if (!node || node.kind === 'shrine' || state.launching || world.ceremony || world.walkPts) return;
    if (!window.FFGame?.launchJourney) {
      showToast('Battle engine is not ready yet.');
      return;
    }
    state.launching = true;
    renderNodeSheet();
    try {
      const res = await window.FFGame.launchJourney({
        place: node.id,
        heroes: state.party.slice(),
        level: node.level,
        shrines: Object.assign({}, state.choices),
        monster_ai: currentAi(),
        monster_control: 'ai',
        quick_start: true,
        title: node.title,
        kind: node.kind
      });
      if (!res || !res.ok) {
        showToast(res?.error || 'Could not start that battle.');
      }
    } catch (err) {
      showToast(err?.message || 'Could not start that battle.');
    } finally {
      state.launching = false;
      renderNodeSheet();
    }
  }

  // Called by app.js when server verifies phase === 'finished' && winner === 'heroes'
  function recordVerifiedVictory(placeId, signal) {
    if (!roadData.raw) return null;
    if (signal && lastVerifiedSignal === signal) return world.pendingCeremony;
    const node = roadData.nodeById[placeId];
    if (!node || node.kind === 'shrine') return null;

    // Reload freshest saved progress from localStorage first (safe across multiple tabs!)
    const freshSaved = loadSaved();
    if (freshSaved) {
      // The counter and its receipt share a single storage write. A reload
      // or a second tab may have missed the in-memory completion signal.
      if (signal && freshSaved.lastVictory === signal) return null;
      applySavedToState(freshSaved);
    } else if (state.party.length !== 4) {
      return null;
    }
    if (signal) lastVerifiedSignal = signal;

    const firstTime = !state.cleared[node.id];
    state.cleared[node.id] = true;
    state.currentNode = node.id;
    state.lastCampNode = node.id;
    state.activeLand = node.region;
    state.victories += 1;

    let pending = { kind: 'victory', placeId: node.id, title: node.title };

    if (node.opensGate && !state.gatesOpen[node.opensGate]) {
      state.gatesOpen[node.opensGate] = true;
      pending = { kind: 'gate', gateId: node.opensGate, placeId: node.id, title: node.title };
    } else if (node.kind === 'boss' && firstTime) {
      if (node.region < 4 && state.unlockedRegion <= node.region) {
        const oldLvl = state.level;
        state.level = Math.min(5, node.region + 2);
        state.unlockedRegion = node.region + 1;
        pending = { kind: 'boss', oldLvl, newLvl: state.level, nextRegion: state.unlockedRegion, placeId: node.id };
      } else if (node.region === 4 && !state.finished) {
        state.finished = true;
        pending = { kind: 'ending', placeId: node.id };
      }
    }

    world.pendingCeremony = pending;
    saveProgress();
    return pending;
  }

  function playPendingCeremony() {
    const p = world.pendingCeremony;
    world.pendingCeremony = null;
    if (!p) return;
    const ll = landLayout(state.activeLand);

    if (p.kind === 'gate') {
      world.ceremony = { kind: 'gate', gateId: p.gateId, t: 0, dur: 1.35 };
      showToast('Gate unsealed! A secret path opens.');
      startWorldLoop();
      return;
    }
    if (p.kind === 'boss') {
      loadLandImages(p.nextRegion + 1).catch(() => {});
      els['jr-node-sheet'].hidden = true;
      els['jr-ceremony-bar'].hidden = false;
      if (ll?.waystone) {
        world.targetU = Math.min(0.86, ll.waystone.u);
        world.targetV = ll.waystone.v;
      }
      world.ceremony = { kind: 'boss', t: 0, dur: 3.1, oldLvl: p.oldLvl, newLvl: p.newLvl, nextRegion: p.nextRegion };
      startWorldLoop();
      return;
    }
    if (p.kind === 'ending') {
      els['jr-node-sheet'].hidden = true;
      els['jr-ceremony-bar'].hidden = false;
      if (ll?.waystone) {
        world.targetU = ll.waystone.u;
        world.targetV = ll.waystone.v;
      }
      world.ceremony = { kind: 'ending', t: 0, dur: 2.2 };
      startWorldLoop();
      return;
    }
    showToast(`Victory at ${p.title}! Camp lit and roads open.`);
    startWorldLoop();
  }

  function applyCampRegroup() {
    state.retreats += 1;
    const camp = state.lastCampNode;
    saveProgress();
    if (camp && camp !== state.currentNode && roadData.nodeById[camp]?.region === state.activeLand && isNodeUnlocked(camp)) {
      showToast(`Regrouped at ${roadData.nodeById[camp].title}. Try again or take another fork.`);
      walkToNode(camp);
    } else {
      showToast('Regrouped at camp. Reposition your company or adjust difficulty and try again.');
    }
  }

  /* ==================== CEREMONIES, LEVEL-UP & ENDING OVERLAYS ==================== */
  function setWorldOverlay(kind) {
    world.overlay = kind;
    const active = Boolean(kind);
    els['jr-levelup-overlay'].hidden = kind !== 'levelup';
    els['jr-ending-overlay'].hidden = kind !== 'ending';
    els['jr-world-hud'].hidden = active;
    els['jr-map-hint'].hidden = active;
    els['jr-node-sheet'].hidden = active;
    if (active) {
      clearTimeout(bannerTimer);
      clearTimeout(toastTimer);
      els['jr-land-banner'].hidden = true;
      els['jr-world-toast'].hidden = true;
    }
    renderWorld(performance.now());
  }

  function finishCeremony() {
    const cer = world.ceremony;
    world.ceremony = null;
    els['jr-ceremony-bar'].hidden = true;
    if (!cer) {
      els['jr-node-sheet'].hidden = false;
      return;
    }
    if (cer.kind === 'boss') {
      openLevelUpOverlay(cer.oldLvl, cer.newLvl, roadData.regions[cer.nextRegion]);
    } else if (cer.kind === 'ending') {
      openEndingOverlay();
    } else {
      els['jr-node-sheet'].hidden = false;
      renderWorld(performance.now());
    }
  }

  function openLevelUpOverlay(oldLvl, newLvl, nextRegion) {
    const prevReg = roadData.regions[nextRegion.id - 1] || roadData.regions[0];
    els['jr-levelup-kicker'].textContent = `Waystone ${prevReg.roman} Awakened`;
    els['jr-levelup-title'].textContent = `Level ${oldLvl} → Level ${newLvl}`;
    els['jr-levelup-subtitle'].textContent = `The mist parts ahead. Your four companions grow stronger for ${nextRegion.name}.`;
    els['jr-btn-levelup-label'].textContent = `Step into ${nextRegion.name}`;

    els['jr-levelup-heroes'].textContent = '';
    for (const hid of state.party) {
      const hero = roadData.heroById[hid];
      if (!hero) continue;
      const prevSheet = hero.levels[oldLvl - 1] || hero.levels[0];
      const nextSheet = hero.levels[newLvl - 1] || hero.levels[hero.levels.length - 1];
      const card = document.createElement('div'); card.className = 'jr-lvl-card';
      const nm = document.createElement('div'); nm.className = 'jr-lvl-name'; nm.textContent = `${hero.name} · ${hero.class_label} ${newLvl}`;
      const hp = document.createElement('div'); hp.className = 'jr-lvl-hp';
      hp.textContent = `HP ${prevSheet.max_hp} → ${nextSheet.max_hp} · AC ${nextSheet.ac}`;
      const pk = document.createElement('div'); pk.className = 'jr-lvl-perk'; pk.textContent = nextSheet.gain || '';
      card.append(nm, hp, pk);
      els['jr-levelup-heroes'].appendChild(card);
    }
    setWorldOverlay('levelup');
    els['jr-btn-levelup-continue'].focus();
  }

  function openEndingOverlay() {
    const secrets = ['n2_3s', 'n4_3s'].filter(id => state.cleared[id]).length;
    els['jr-ending-stats'].textContent = '';
    for (const txt of [
      `Battles Won: ${clearedFightCount()} / ${roadData.fightNodes.length}`,
      `Secrets Found: ${secrets} / 2`,
      'Party Level: 5',
      `Camp Regroups: ${state.retreats}`
    ]) {
      const s = document.createElement('span'); s.className = 'jr-ending-stat'; s.textContent = txt;
      els['jr-ending-stats'].appendChild(s);
    }
    const notes = [];
    for (const sid of ['s1', 's2', 's3']) {
      const sh = roadData.nodeById[sid];
      const ch = sh && (sh.choices || []).find(c => c.id === state.choices[sid]);
      if (ch) notes.push(ch.chronicle);
    }
    els['jr-ending-choices'].textContent = notes.length
      ? `Chronicle: ${notes.join(' ')}`
      : 'Your company walked from sunlit orchard lanes to the shattered crown of the Thornspire.';
    setWorldOverlay('ending');
    els['jr-btn-ending-explore'].focus();
  }

  function openPartyModal() {
    els['jr-party-modal-grid'].textContent = '';
    for (const hid of state.party) {
      const hero = roadData.heroById[hid];
      if (!hero) continue;
      const curSheet = hero.levels[state.level - 1] || hero.levels[0];
      const card = document.createElement('div'); card.className = 'jr-party-card';
      card.appendChild(makeBustCanvas(hero.figure, 'jr-party-bust', 46));
      const info = document.createElement('div');
      const nm = document.createElement('div'); nm.className = 'jr-lvl-name'; nm.textContent = `${hero.name} · ${hero.class_label} ${state.level}`;
      const st = document.createElement('div'); st.className = 'jr-lvl-hp'; st.textContent = `HP ${curSheet.max_hp} · AC ${curSheet.ac} · Speed ${curSheet.speed} ft`;
      const pk = document.createElement('div'); pk.className = 'jr-lvl-perk';
      pk.textContent = state.level === 1 ? hero.summary : (curSheet.gain || hero.summary);
      info.append(nm, st, pk);
      card.appendChild(info);
      els['jr-party-modal-grid'].appendChild(card);
    }
    els['jr-party-modal'].hidden = false;
    els['jr-btn-party-close'].focus();
  }

  function showToast(msg) {
    if (!els['jr-world-toast']) return;
    if (els['jr-land-banner']) {
      clearTimeout(bannerTimer);
      els['jr-land-banner'].hidden = true;
    }
    els['jr-world-toast'].textContent = msg;
    els['jr-world-toast'].hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els['jr-world-toast'].hidden = true; }, 3400);
  }

  /* ==================== TRANSITIONS & LIFECYCLE ==================== */
  function applySavedToState(saved) {
    state.party = saved.party.slice();
    state.draftParty = saved.party.slice();
    state.level = saved.level;
    state.unlockedRegion = saved.unlockedRegion;
    state.activeLand = saved.activeLand;
    state.currentNode = saved.currentNode;
    state.lastCampNode = saved.lastCampNode;
    state.cleared = Object.assign(Object.create(null), saved.cleared);
    state.gatesOpen = Object.assign(Object.create(null), saved.gatesOpen);
    state.choices = Object.assign(Object.create(null), saved.choices);
    state.victories = saved.victories;
    lastVerifiedSignal = saved.lastVictory;
    state.retreats = saved.retreats;
    state.finished = saved.finished;
    if (saved.monsterAi && VALID_AI.has(saved.monsterAi)) syncAiSelects(saved.monsterAi);
  }

  async function enterWorld(fromSaved, opts = {}) {
    if (fromSaved) {
      const saved = loadSaved();
      if (!saved) {
        returnToSelection();
        return;
      }
      applySavedToState(saved);
    } else {
      state.party = state.draftParty.slice();
      state.level = 1;
      state.unlockedRegion = 0;
      state.activeLand = 0;
      state.currentNode = roadData.regions[0].startNode;
      state.lastCampNode = state.currentNode;
      state.cleared = Object.create(null);
      state.gatesOpen = Object.create(null);
      state.choices = Object.create(null);
      state.victories = 0;
      lastVerifiedSignal = null;
      state.retreats = 0;
      state.finished = false;
      world.pendingCeremony = null;
      saveProgress();
    }

    state.view = 'world';
    try {
      await loadLandImages(state.activeLand + 1);
    } catch {
      returnToSelection();
      els['jr-spot-name'].textContent = 'Could not load the road map';
      els['jr-spot-meta'].textContent = 'You appear to be offline. Reconnect and press Continue to resume.';
      return;
    }
    setWorldOverlay(null);
    els['jr-select-view'].hidden = true;
    els['jr-world-view'].hidden = false;
    els['jr-node-sheet'].hidden = false;
    els['jr-ceremony-bar'].hidden = true;
    els['jr-party-modal'].hidden = true;
    els['jr-reset-modal'].hidden = true;

    const ll = landLayout(state.activeLand);
    const pt = ll.nodes[state.currentNode] || ll.nodes[roadData.regions[state.activeLand].startNode];
    world.partyU = pt.u; world.partyV = pt.v; world.partyS = pt.s;
    world.camU = pt.u; world.camV = pt.v;
    world.targetU = pt.u; world.targetV = pt.v;

    updateWorldHUD();
    renderNodeSheet();
    resizeWorldCanvas();

    if (opts.expired) {
      showToast('That battle expired. Your progress on the road is safe — march in again whenever you are ready.');
      startWorldLoop();
    } else if (opts.regroup) {
      applyCampRegroup();
    } else if (world.pendingCeremony) {
      playPendingCeremony();
    } else {
      if (!opts.quiet) showLandBanner(roadData.regions[state.activeLand]);
      startWorldLoop();
    }
    els['jr-world-canvas'].focus();
  }

  function returnToSelection() {
    stopLoops();
    setWorldOverlay(null);
    els['jr-world-view'].hidden = true;
    els['jr-select-view'].hidden = false;
    els['jr-reset-modal'].hidden = true;
    state.view = 'select';
    state.draftParty = state.party.slice();
    els['jr-btn-random'].disabled = false;
    for (let i = 0; i < roadData.heroes.length; i++) {
      lineup.stepAnim[i] = state.draftParty.includes(roadData.heroes[i].id) ? 1 : 0;
    }
    syncAiSelects(currentAi());
    updateSelectionUI();
    resizeLineupCanvas();
  }

  async function onOpen(opts = {}) {
    buildDom();
    state.open = true;
    try {
      await ensureCoreLoaded();
    } catch (err) {
      els['jr-spot-name'].textContent = 'Could not open The Green Road';
      els['jr-spot-meta'].textContent = err?.message || 'Check your connection and try again.';
      return;
    }

    syncAiSelects(currentAi());
    const saved = loadSaved();
    if (opts.resume && saved) {
      await enterWorld(true, opts);
    } else if (opts.fromBattle && saved) {
      await enterWorld(true, opts);
    } else if (saved && !opts.select) {
      await enterWorld(true, opts);
    } else {
      returnToSelection();
    }
  }

  function onClose() {
    state.open = false;
    world.heldDir = null;
    stopLoops();
    clearTimeout(bannerTimer);
    clearTimeout(toastTimer);
  }

  function handleEscape() {
    if (!state.open) return false;
    if (state.view === 'world') {
      if (world.ceremony) { finishCeremony(); return true; }
      if (!els['jr-party-modal'].hidden) { els['jr-party-modal'].hidden = true; return true; }
      if (!els['jr-reset-modal'].hidden) { els['jr-reset-modal'].hidden = true; return true; }
      if (world.overlay === 'ending') { setWorldOverlay(null); return true; }
      if (world.overlay === 'levelup') return true;
    }
    window.FFGame?.openStartScreen?.('mode');
    return true;
  }

  /* ==================== INPUT HANDLERS ==================== */
  function hitTestWorldNode(sx, sy) {
    const rect = els['jr-world-canvas'].getBoundingClientRect();
    const xf = getDioramaTransform(rect);
    const ll = landLayout(state.activeLand);
    if (!ll) return null;
    let best = null, bestD = 48;
    for (const n of regionNodes(state.activeLand)) {
      const pt = ll.nodes[n.id];
      if (!pt) continue;
      const sp = xf.toScreen(pt.u, pt.v);
      const d = Math.hypot(sx - sp.x, sy - (sp.y - 24));
      if (d < bestD) { bestD = d; best = n.id; }
    }
    return best;
  }

  function wireEvents() {
    els['jr-select-back-btn'].addEventListener('click', () => window.FFGame?.openStartScreen?.('mode'));
    els['jr-world-back-btn'].addEventListener('click', () => window.FFGame?.openStartScreen?.('mode'));

    const onAiChange = e => {
      syncAiSelects(e.target.value);
      if (state.party.length === 4) saveProgress();
    };
    els['jr-select-ai'].addEventListener('change', onAiChange);
    els['jr-world-ai'].addEventListener('change', onAiChange);

    const lc = els['jr-lineup-canvas'];
    lc.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !assets.ready) return;
      const rect = lc.getBoundingClientRect();
      const hit = hitTestLineup(e.clientX - rect.left, e.clientY - rect.top);
      if (hit !== lineup.hoveredIdx) {
        lineup.hoveredIdx = hit;
        lc.classList.toggle('is-pointer', hit >= 0);
        updateSpotlight(hit);
        renderLineup();
      }
    });
    lc.addEventListener('pointerleave', () => {
      if (lineup.hoveredIdx >= 0) {
        lineup.hoveredIdx = -1;
        lc.classList.remove('is-pointer');
        updateSpotlight(-1);
        renderLineup();
      }
    });
    lc.addEventListener('pointerup', e => {
      if (!assets.ready) return;
      const rect = lc.getBoundingClientRect();
      const hit = hitTestLineup(e.clientX - rect.left, e.clientY - rect.top);
      if (hit >= 0) {
        lineup.focusedIdx = hit;
        lineup.touchedIdx = hit;
        toggleDraftHero(hit);
      }
    });

    els['jr-btn-continue'].addEventListener('click', () => enterWorld(true));
    els['jr-btn-random'].addEventListener('click', () => {
      const pool = roadData.heroes.map(h => h.id);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      state.draftParty = pool.slice(0, 4);
      updateSelectionUI();
      kickLineupAnim();
    });
    els['jr-btn-clear'].addEventListener('click', () => {
      state.draftParty = [];
      updateSelectionUI();
      kickLineupAnim();
    });
    els['jr-btn-begin'].addEventListener('click', () => {
      if (state.draftParty.length === 4) enterWorld(false);
    });

    els['jr-btn-party-open'].addEventListener('click', openPartyModal);
    els['jr-btn-party-close'].addEventListener('click', () => { els['jr-party-modal'].hidden = true; });
    els['jr-btn-new-walk'].addEventListener('click', () => { els['jr-reset-modal'].hidden = false; els['jr-btn-reset-cancel'].focus(); });
    els['jr-btn-reset-cancel'].addEventListener('click', () => { els['jr-reset-modal'].hidden = true; });
    els['jr-btn-reset-confirm'].addEventListener('click', returnToSelection);

    for (const pill of els.regionPills) {
      pill.addEventListener('click', () => {
        const idx = Number(pill.dataset.region);
        if (idx <= state.unlockedRegion && !world.ceremony) switchToLand(idx, false);
      });
    }

    els['jr-btn-sheet-toggle'].addEventListener('click', () => {
      const col = els['jr-node-sheet'].classList.toggle('is-collapsed');
      els['jr-btn-sheet-toggle'].setAttribute('aria-expanded', col ? 'false' : 'true');
    });

    els['jr-btn-enter-fight'].addEventListener('click', launchCurrentFight);
    els['jr-btn-ceremony-skip'].addEventListener('click', finishCeremony);

    els['jr-btn-levelup-continue'].addEventListener('click', () => {
      setWorldOverlay(null);
      switchToLand(state.unlockedRegion, true);
    });
    els['jr-btn-ending-explore'].addEventListener('click', () => { setWorldOverlay(null); });
    els['jr-btn-ending-new'].addEventListener('click', returnToSelection);

    const wc = els['jr-world-canvas'];
    let drag = { active: false, moved: false, sx: 0, sy: 0, startU: 0, startV: 0 };
    wc.addEventListener('pointerdown', e => {
      if (isBlockingCeremony() || !assets.ready) return;
      wc.setPointerCapture(e.pointerId);
      drag = { active: true, moved: false, sx: e.clientX, sy: e.clientY, startU: world.camU, startV: world.camV };
    });
    wc.addEventListener('pointermove', e => {
      if (!assets.ready) return;
      const rect = wc.getBoundingClientRect();
      if (drag.active) {
        const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
        if (Math.hypot(dx, dy) > 8) drag.moved = true;
        if (drag.moved) {
          const xf = getDioramaTransform(rect);
          world.camU = Math.max(0.1, Math.min(0.9, drag.startU - dx / xf.drawW));
          world.camV = Math.max(0.2, Math.min(0.85, drag.startV - dy / xf.drawH));
          world.targetU = world.camU; world.targetV = world.camV;
          renderWorld(performance.now());
        }
        return;
      }
      if (e.pointerType === 'mouse' && !isBlockingCeremony()) {
        const hit = hitTestWorldNode(e.clientX - rect.left, e.clientY - rect.top);
        if (hit !== world.hoveredNode) {
          world.hoveredNode = hit;
          wc.classList.toggle('is-pointer', Boolean(hit));
          renderWorld(performance.now());
        }
      }
    });
    const endTap = e => {
      if (!drag.active) return;
      drag.active = false;
      if (!drag.moved && !isBlockingCeremony() && assets.ready) {
        const rect = wc.getBoundingClientRect();
        const hit = hitTestWorldNode(e.clientX - rect.left, e.clientY - rect.top);
        if (hit) walkToNode(hit);
      }
    };
    wc.addEventListener('pointerup', endTap);
    wc.addEventListener('pointercancel', endTap);

    const keyDir = k => {
      if (k === 'arrowright' || k === 'd') return { dx: 1, dy: 0 };
      if (k === 'arrowleft' || k === 'a') return { dx: -1, dy: 0 };
      if (k === 'arrowup' || k === 'w') return { dx: 0, dy: -1 };
      if (k === 'arrowdown' || k === 's') return { dx: 0, dy: 1 };
      return null;
    };

    window.addEventListener('keydown', e => {
      if (!state.open || !assets.ready) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();

      if (state.view === 'select') {
        if (document.activeElement === els['jr-lineup-canvas']) {
          if (k === 'arrowright' || k === 'd') { e.preventDefault(); lineup.focusedIdx = (lineup.focusedIdx + 1) % roadData.heroes.length; updateSpotlight(lineup.focusedIdx); renderLineup(); }
          else if (k === 'arrowleft' || k === 'a') { e.preventDefault(); lineup.focusedIdx = (lineup.focusedIdx + roadData.heroes.length - 1) % roadData.heroes.length; updateSpotlight(lineup.focusedIdx); renderLineup(); }
          else if (k === 'enter' || k === ' ') { e.preventDefault(); toggleDraftHero(lineup.focusedIdx); }
        }
        return;
      }

      if (world.ceremony && (k === ' ' || k === 'enter')) {
        e.preventDefault();
        finishCeremony();
        return;
      }
      if (world.overlay || !els['jr-party-modal'].hidden || !els['jr-reset-modal'].hidden) return;

      const dir = keyDir(k);
      if (dir) {
        e.preventDefault();
        world.heldDir = dir;
        if (!e.repeat) stepByDirection(dir.dx, dir.dy, false);
        return;
      }
      if ((k === 'enter' || k === ' ') && document.activeElement === els['jr-world-canvas']) {
        e.preventDefault();
        const node = roadData.nodeById[state.currentNode];
        if (node && node.kind !== 'shrine') launchCurrentFight();
      } else if (['1', '2', '3', '4', '5'].includes(k)) {
        const idx = Number(k) - 1;
        if (idx <= state.unlockedRegion) switchToLand(idx, false);
      }
    });

    window.addEventListener('keyup', e => {
      const dir = keyDir(e.key.toLowerCase());
      if (dir && world.heldDir && world.heldDir.dx === dir.dx && world.heldDir.dy === dir.dy) {
        world.heldDir = null;
      }
    });

    window.addEventListener('resize', () => {
      if (!state.open) return;
      if (state.view === 'select') resizeLineupCanvas();
      else resizeWorldCanvas();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopLoops();
      } else if (state.open && state.view === 'world' && !reducedMotion()) {
        startWorldLoop();
      }
    });

    // Two-tab synchronization: pull validated updates written by another tab so progress is never clobbered
    window.addEventListener('storage', e => {
      if (e.key !== STORAGE_KEY || !roadData.raw) return;
      const latest = loadSaved();
      if (!latest) {
        if (state.open && state.view === 'select') updateSelectionUI();
        return;
      }
      applySavedToState(latest);
      if (state.open && state.view === 'world') {
        loadLandImages(state.activeLand + 1).then(() => {
          const ll = landLayout(state.activeLand);
          const pt = ll && (ll.nodes[state.currentNode] || ll.nodes[roadData.regions[state.activeLand].startNode]);
          if (pt && !world.walkPts) {
            world.partyU = pt.u; world.partyV = pt.v; world.partyS = pt.s;
            world.camU = pt.u; world.camV = pt.v;
            world.targetU = pt.u; world.targetV = pt.v;
          }
          updateWorldHUD();
          renderNodeSheet();
          renderWorld(performance.now());
        }).catch(() => {});
      } else if (state.open && state.view === 'select') {
        updateSelectionUI();
      }
    });
  }

  /* ==================== PUBLIC BRIDGE & TEST HOOK ==================== */
  window.FFJourney = {
    STORAGE_KEY,
    onOpen,
    onClose,
    isOpen: () => state.open,
    handleEscape,
    validateSaved: validateSavedProgress,
    recordVictory: recordVerifiedVictory,
    ensureLoaded: ensureCoreLoaded,
    summary: () => summarizeSaved(loadSaved()),
    getState: () => ({
      open: state.open,
      view: state.view,
      party: state.party.slice(),
      level: state.level,
      unlockedRegion: state.unlockedRegion,
      activeLand: state.activeLand,
      currentNode: state.currentNode,
      cleared: Object.assign({}, state.cleared),
      gatesOpen: Object.assign({}, state.gatesOpen),
      choices: Object.assign({}, state.choices),
      finished: state.finished,
      monsterAi: currentAi()
    })
  };

  window.__GREEN_ROAD_TEST__ = {
    getRoad: () => roadData.raw,
    getState: () => window.FFJourney.getState(),
    async jumpTo(opts = {}) {
      buildDom();
      await ensureCoreLoaded();
      setWorldOverlay(null);
      els['jr-party-modal'].hidden = true;
      els['jr-reset-modal'].hidden = true;
      els['jr-ceremony-bar'].hidden = true;
      els['jr-world-toast'].hidden = true;
      world.ceremony = null;
      world.pendingCeremony = null;
      world.walkPts = null;

      if (opts.party) {
        state.party = opts.party.slice();
        state.draftParty = opts.party.slice();
      } else if (state.party.length !== 4) {
        state.party = ['guy', 'elion', 'druid', 'rogue'];
        state.draftParty = state.party.slice();
      }
      if (opts.view === 'select') {
        state.view = 'select';
        els['jr-world-view'].hidden = true;
        els['jr-select-view'].hidden = false;
        for (let i = 0; i < roadData.heroes.length; i++) {
          lineup.stepAnim[i] = state.draftParty.includes(roadData.heroes[i].id) ? 1 : 0;
        }
        lineup.hoveredIdx = opts.hoverIdx ?? -1;
        updateSelectionUI();
        resizeLineupCanvas();
        return;
      }

      const land = opts.land ?? 0;
      state.view = 'world';
      state.activeLand = land;
      state.unlockedRegion = Math.max(land, opts.unlockedRegion ?? land);
      state.level = opts.level ?? (land + 1);
      state.cleared = Object.assign(Object.create(null), opts.cleared || {});
      state.gatesOpen = Object.assign(Object.create(null), opts.gatesOpen || {});
      state.choices = Object.assign(Object.create(null), opts.choices || {});
      state.finished = Boolean(opts.finished);
      state.currentNode = opts.node || roadData.regions[land].startNode;
      state.lastCampNode = state.currentNode;

      await loadLandImages(land + 1);
      els['jr-select-view'].hidden = true;
      els['jr-world-view'].hidden = false;
      els['jr-node-sheet'].hidden = Boolean(opts.hideSheet);
      els['jr-node-sheet'].classList.remove('is-collapsed');

      const pt = landLayout(land).nodes[state.currentNode];
      world.partyU = pt.u; world.partyV = pt.v; world.partyS = pt.s;
      world.camU = pt.u; world.camV = pt.v;
      world.targetU = pt.u; world.targetV = pt.v;

      updateWorldHUD();
      renderNodeSheet();
      if (opts.showBanner) {
        showLandBanner(roadData.regions[land]);
      } else {
        clearTimeout(bannerTimer);
        els['jr-land-banner'].hidden = true;
      }
      resizeWorldCanvas();
      renderWorld(performance.now());

      const ov = opts.overlay || opts.modal;
      if (ov === 'levelup') {
        openLevelUpOverlay(opts.oldLvl || 1, opts.newLvl || 2, roadData.regions[opts.nextRegion ?? 1]);
      } else if (ov === 'ending') {
        openEndingOverlay();
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
