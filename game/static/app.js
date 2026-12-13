/* Forests and Faeries: a 3D tactical tabletop over the ember-rs engine (checked against Natural20).
 * Every legal move, target, saving throw, hit point change and die roll comes from
 * the server (game/server.py); this page only shows them and sends the player's choices. */
(() => {
  'use strict';

  const mountBase = new URL('./', window.location.href);
  const apiURL = endpoint => new URL(`api/${endpoint}`, mountBase).href;
  const $ = id => document.getElementById(id);
  const escape = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const column = x => (x < 26 ? '' : String.fromCharCode(64 + Math.floor(x / 26))) + String.fromCharCode(65 + (x % 26));
  const cellName = (x, y) => `${column(x)}${y + 1}`;
  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;

  const NICE_NAMES = {
    stench: 'Stench aura',
    firebolt: 'Fire Bolt', fire_bolt: 'Fire Bolt', magic_missile: 'Magic Missile',
    chromatic_orb: 'Chromatic Orb', ray_of_frost: 'Ray of Frost', acid_splash: 'Acid Splash',
    scorching_ray: 'Scorching Ray', burning_hands: 'Burning Hands', thunderwave: 'Thunderwave',
    mage_armor: 'Mage Armor', mirror_image: 'Mirror Image', shield: 'Shield', sleep: 'Sleep',
    shatter: 'Shatter', sorcerous_burst: 'Sorcerous Burst', dragons_breath: "Dragon's Breath",
    fireball: 'Fireball', lightning_bolt: 'Lightning Bolt', mass_healing_word: 'Mass Healing Word',
    revivify: 'Revivify', hypnotic_pattern: 'Hypnotic Pattern', beacon_of_hope: 'Beacon of Hope',
    protection_from_energy: 'Protection from Energy', font_of_inspiration: 'Font of Inspiration',
    shake_awake: 'Shake Awake', sear_undead: 'Sear Undead',
    cure_wounds: 'Cure Wounds', healing_word: 'Healing Word', bless: 'Bless', aid: 'Aid',
    guiding_bolt: 'Guiding Bolt', sacred_flame: 'Sacred Flame', sanctuary: 'Sanctuary',
    shield_of_faith: 'Shield of Faith', spiritual_weapon: 'Spiritual Weapon', command: 'Command',
    lesser_restoration: 'Lesser Restoration', protection_from_evil_and_good: 'Prot. Evil & Good',
    faerie_fire: 'Faerie Fire', see_invisibility: 'See Invisibility', vicious_mockery: 'Vicious Mockery',
    starry_wisp: 'Starry Wisp', poison_spray: 'Poison Spray', ray_of_sickness: 'Ray of Sickness',
    shillelagh: 'Shillelagh', produce_flame: 'Produce Flame', ice_knife: 'Ice Knife', longstrider: 'Longstrider',
    barkskin: 'Barkskin', hold_person: 'Hold Person', protection_from_poison: 'Prot. from Poison', call_lightning: 'Call Lightning',
    misty_step: 'Misty Step', shocking_grasp: 'Shocking Grasp', fog_cloud: 'Fog Cloud', entangle: 'Entangle',
    wild_shape: 'Wild Shape', lands_aid: "Land's Aid", wild_resurgence: 'Wild Resurgence', giant_badger: 'Giant Badger', black_bear: 'Black Bear',
    spare_the_dying: 'Spare the Dying', blur: 'Blur', fear: 'Fear', fly: 'Fly',
    druidcraft: 'Druidcraft', web: 'Web', sleet_storm: 'Sleet Storm', stinking_cloud: 'Stinking Cloud',
    invisibility: 'Invisibility', detect_magic: 'Detect Magic', disguise_self: 'Disguise Self',
    animal_friendship: 'Animal Friendship', alter_self: 'Alter Self',
    guidance: 'Guidance', resistance: 'Resistance', thaumaturgy: 'Thaumaturgy', mending: 'Mending',
    mage_hand: 'Mage Hand', minor_illusion: 'Minor Illusion', elementalism: 'Elementalism',
    prestidigitation: 'Prestidigitation',
    bardic_inspiration: 'Bardic Inspiration', cutting_words: 'Cutting Words',
    empowered_spell: 'Empowered', heightened_spell: 'Heightened',
    will_o_wisp: "Will-o'-Wisp",
    martial_arts: 'Martial Arts', unarmored_defense_monk: 'Unarmored Defense',
    monks_focus: "Monk's Focus", flurry_of_blows: 'Flurry of Blows',
    pact_magic: 'Pact Magic', eldritch_invocations: 'Eldritch Invocations',
    agonizing_blast: 'Agonizing Blast', repelling_blast: 'Repelling Blast',
    eldritch_mind: 'Eldritch Mind', devils_sight: "Devil's Sight",
    fiendish_vigor: 'Fiendish Vigor', armor_of_shadows: 'Armor of Shadows',
    one_with_shadows: 'One with Shadows', dark_ones_blessing: "Dark One's Blessing",
    fiend_spells: 'Fiend Spells', magical_cunning: 'Magical Cunning',
    patient_defense: 'Patient Defense', step_of_the_wind: 'Step of the Wind',
    unarmored_movement: 'Unarmored Movement', uncanny_metabolism: 'Uncanny Metabolism',
    deflect_attacks: 'Deflect Attacks', warrior_of_the_open_hand: 'Warrior of the Open Hand',
    open_hand_technique: 'Open Hand Technique', slow_fall: 'Slow Fall',
    stunning_strike: 'Stunning Strike',
  };
  const niceName = k => NICE_NAMES[k] || String(k || '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  // The strongest creature names a level card's portrait.
  const LEAD_ORDER = ['owlbear', 'green_hag', 'sea_hag', 'will_o_wisp', 'ogre', 'mummy', 'wight', 'ghast', 'specter',
    'bugbear_warrior', 'dryad', 'harpy', 'animated_armor', 'ghoul', 'shadow', 'goblin_boss',
    'satyr', 'steam_mephit', 'giant_wasp', 'blink_dog', 'violet_fungus', 'sprite',
    'zombie', 'skeleton', 'goblin_warrior', 'kobold_warrior', 'goblin_minion'];

  const HERO_MODEL_PORTRAIT = {
    guy: 'fighter', mara: 'fighter', chruna: 'barbarian', naniya: 'rogue',
    elion: 'cleric', ilyra: 'mage', curogana: 'sorcerer', vesper: 'bard', iak: 'dryad', sera: 'fighter', kahiko: 'barbarian', cassian: 'mage', rowan: 'rogue',
  };

  function portraitSymbol(unit) {
    const baseKey = String(unit?.base_id || '').toLowerCase();
    if (HERO_MODEL_PORTRAIT[baseKey]) return HERO_MODEL_PORTRAIT[baseKey];
    const raw = [unit?.base_id, unit?.content, unit?.kind, unit?.class, unit?.id, unit?.name].filter(Boolean).join(' ').toLowerCase();
    if (raw.includes('owlbear')) return 'owlbear';
    if (raw.includes('ogre')) return 'ogre';
    if (raw.includes('violet_fungus') || raw.includes('violet fungus')) return 'violet_fungus';
    if (raw.includes('giant_wasp') || raw.includes('giant wasp')) return 'giant_wasp';
    if (raw.includes('satyr')) return 'satyr';
    if (raw.includes('steam_mephit') || raw.includes('steam mephit')) return 'steam_mephit';
    if (raw.includes('blink_dog') || raw.includes('blink dog')) return 'blink_dog';
    if (raw.includes('sprite')) return 'sprite';
    if (raw.includes('dryad')) return 'dryad';
    if (raw.includes('bugbear')) return 'bugbear_warrior';
    if (raw.includes('harpy')) return 'harpy';
    if (raw.includes('sea_hag') || raw.includes('sea hag')) return 'sea_hag';
    if (raw.includes('green_hag') || raw.includes('green hag')) return 'green_hag';
    if (raw.includes('will_o_wisp') || raw.includes("will-o'-wisp") || raw.includes('will o wisp')) return 'will_o_wisp';
    if (raw.includes('flying_sword') || raw.includes('flying sword')) return 'flying_sword';
    if (raw.includes('animated_armor') || raw.includes('armor')) return 'armor';
    if (raw.includes('flesh_golem') || raw.includes('flesh golem')) return 'armor';
    if (raw.includes('homunculus')) return 'sprite';
    if (raw.includes('otherworldly_steed') || raw.includes('otherworldly steed') || raw.includes('steed')) return 'blink_dog';
    if (raw.includes('orc_') || raw.includes('orc ')) return 'barbarian';
    if (raw.includes('kobold')) return 'kobold';
    if (raw.includes('mummy')) return 'mummy';
    if (raw.includes('wight')) return 'wight';
    if (raw.includes('specter') || raw.includes('shadow')) return 'specter';
    if (raw.includes('ghoul') || raw.includes('ghast')) return 'ghoul';
    if (raw.includes('zombie')) return 'zombie';
    if (raw.includes('skeleton')) return 'skeleton';
    if (raw.includes('goblin')) return 'goblin';
    if (raw.includes('barbarian') || raw.includes('chruna')) return 'barbarian';
    if (raw.includes('rogue') || raw.includes('naniya')) return 'rogue';
    if (raw.includes('druid') || raw.includes('iak')) return 'dryad';
    if (raw.includes('wolf') || raw.includes('panther') || raw.includes('boar') || raw.includes('giant_badger')) return 'blink_dog';
    if (raw.includes('black_bear') || raw.includes('ape')) return 'owlbear';
    if (raw.includes('bard') || raw.includes('vesper')) return 'bard';
    if (raw.includes('cleric') || raw.includes('elion')) return 'cleric';
    if (raw.includes('sorcerer') || raw.includes('curogana')) return 'sorcerer';
    if (raw.includes('wizard') || raw.includes('ilyra')) return 'mage';
    return unit?.team === 'monsters' ? 'goblin' : 'fighter';
  }

  function portrait(unit, extra = '') {
    const cell = window.EmberScene?.portraitCell?.(unit);
    const art = cell
      ? `<g clip-path="url(#portrait-crop)"><svg x="-2" y="3" width="80" height="80" viewBox="${cell[0] * 160} ${cell[1] * 160} 160 160" overflow="hidden"><use href="#miniature-atlas"/></svg></g>`
      : `<use href="#art-${portraitSymbol(unit)}" x="3" y="5" width="70" height="80"/>`;
    return `<svg class="portrait ${unit?.team === 'monsters' ? 'monster' : ''} ${extra}" viewBox="0 0 76 86" aria-hidden="true" focusable="false"><path class="portrait-frame" d="M3 1h70v73L38 85 3 74Z"/>${art}<path class="portrait-inner" d="M6 4h64v68L38 82 6 72Z"/></svg>`;
  }

  const HARD_STATS_NOTE = 'On Hard you find out by fighting.';

  function monsterStatsVisible(st = state) {
    if (!st) return true;
    if (typeof st.monster_stats_visible === 'boolean') return st.monster_stats_visible;
    if (st.setup?.monster_control === 'manual') return true;
    return (st.setup?.monster_ai || 'native') !== 'tactical_preview';
  }
  function isMonsterHidden(unit, st = state) {
    return Boolean(unit && unit.team === 'monsters' && (unit.stats_hidden || !monsterStatsVisible(st)));
  }
  function monsterHealthWord(unit) {
    if (!unit) return 'Unhurt';
    if (unit.hp_status) return String(unit.hp_status);
    if (unit.alive === false || (Number.isFinite(Number(unit.hp)) && Number(unit.hp) <= 0)) return 'Down';
    const ratio = Number.isFinite(Number(unit.hp_ratio))
      ? Number(unit.hp_ratio)
      : (Number.isFinite(Number(unit.hp)) && Number.isFinite(Number(unit.max_hp)) && Number(unit.max_hp) > 0
          ? Number(unit.hp) / Number(unit.max_hp) : 1);
    if (ratio >= 1) return 'Unhurt';
    if (ratio > 0.5) return 'Wounded';
    if (ratio > 0.25) return 'Bloodied';
    return 'Nearly down';
  }
  function monsterHealthClass(word) {
    if (word === 'Unhurt') return 'is-unhurt';
    if (word === 'Wounded') return 'is-wounded';
    if (word === 'Bloodied') return 'is-bloodied';
    if (word === 'Nearly down') return 'is-near-down';
    return 'is-down';
  }
  function unitHpRatio(unit) {
    if (!unit) return 0;
    if (isMonsterHidden(unit)) {
      if (Number.isFinite(Number(unit.hp_ratio))) return Math.max(0, Math.min(1, Number(unit.hp_ratio)));
      return unit.alive === false ? 0 : 1;
    }
    return Math.max(0, Math.min(1, (Number(unit.hp) || 0) / Math.max(1, Number(unit.max_hp) || 1)));
  }

  function hpBar(unit, cls = 'hp-track') {
    if (isMonsterHidden(unit)) {
      const pct = Math.round(unitHpRatio(unit) * 100);
      const word = monsterHealthWord(unit);
      return `<progress class="${cls}" value="${pct}" max="100" aria-label="${escape(unit.name)} — ${escape(word)}"></progress>`;
    }
    return `<progress class="${cls}" value="${Math.max(0, Number(unit.hp) || 0)}" max="${Math.max(1, Number(unit.max_hp) || 1)}" aria-label="${escape(unit.name)} HP ${escape(unit.hp)}/${escape(unit.max_hp)}"></progress>`;
  }

  function icon(kind, label) {
    const normalized = String(label || '').toLowerCase().replace(/[_-]/g, ' ');
    const key = kind === 'bardic_inspiration' || normalized.includes('bardic inspiration') ? 'bardic_inspiration'
      : normalized.includes('faerie fire') ? 'faerie_fire'
      : normalized.includes('see invisibility') ? 'see_invisibility'
      : normalized.includes('vicious mockery') ? 'vicious_mockery'
      : normalized.includes('fire') || normalized.includes('burning') || normalized.includes('scorching') || normalized.includes('sacred') ? 'fire'
      : normalized.includes('missile') || normalized.includes('orb') || normalized.includes('guiding') || normalized.includes('burst') || normalized.includes('starry wisp') ? 'missile'
      : normalized.includes('cure') || normalized.includes('heal') || normalized.includes('preserve') || normalized.includes('wind') || normalized.includes('first aid') ? 'second_wind'
      : normalized.includes('escape grapple') || normalized.includes('break free') ? 'dodge'
      : kind === 'action_surge' ? 'dash'
      : kind === 'stand' ? 'move'
      : kind === 'feature' ? 'spell'
      : kind === 'attack' && normalized.includes('bow') ? 'bow' : kind;
    const known = ['move', 'attack', 'bow', 'fire', 'missile', 'spell', 'dodge', 'dash', 'second_wind',
      'bardic_inspiration', 'faerie_fire', 'see_invisibility', 'vicious_mockery'];
    const artwork = known.includes(key) ? key : 'spell';
    return `<svg class="action-icon" data-action-icon="${artwork}" viewBox="0 0 512 512" aria-hidden="true" focusable="false"><use href="#action-art-${artwork}"></use></svg>`;
  }

  // ===========================================================================
  // DICE TRAY: the engine's own draws, drawn as tumbling polyhedra on a 2D canvas
  // ===========================================================================
  const POLYHEDRA = (() => {
    const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const d4v = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map(norm);
    const d4f = [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]];
    const s = 1 / Math.sqrt(3);
    const d6v = [[-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s], [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]];
    const d6f = [[4, 5, 6, 7], [1, 0, 3, 2], [5, 1, 2, 6], [0, 4, 7, 3], [7, 6, 2, 3], [0, 1, 5, 4]];
    const d8v = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const d8f = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]];
    const d10v = [[0, 1.05, 0], [0, -1.05, 0]];
    for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5; d10v.push([Math.cos(a) * 0.92, 0, Math.sin(a) * 0.92]); }
    const d10f = [];
    for (let i = 0; i < 5; i++) { const n = 2 + i, m = 2 + ((i + 1) % 5); d10f.push([0, m, n], [1, n, m]); }
    const phi = (1 + Math.sqrt(5)) / 2;
    const d20v = [[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]].map(norm);
    const d20f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const d12v = d20f.map(f => norm([0, 1, 2].map(k => (d20v[f[0]][k] + d20v[f[1]][k] + d20v[f[2]][k]) / 3)));
    const d12f = d20v.map((v, vi) => {
      const inc = [];
      d20f.forEach((f, fi) => { if (f.includes(vi)) inc.push(fi); });
      const ref = d12v[inc[0]], dot = ref[0] * v[0] + ref[1] * v[1] + ref[2] * v[2];
      const u = norm([ref[0] - v[0] * dot, ref[1] - v[1] * dot, ref[2] - v[2] * dot]);
      const w = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]];
      const angle = p => Math.atan2(p[0] * w[0] + p[1] * w[1] + p[2] * w[2], p[0] * u[0] + p[1] * u[1] + p[2] * u[2]);
      return inc.sort((a, b) => angle(d12v[a]) - angle(d12v[b]));
    });
    return { 4: { v: d4v, f: d4f }, 6: { v: d6v, f: d6f }, 8: { v: d8v, f: d8f }, 10: { v: d10v, f: d10f }, 12: { v: d12v, f: d12f }, 20: { v: d20v, f: d20f } };
  })();

  const keptValue = d => {
    const vals = Array.isArray(d.v) ? d.v : [d.v];
    return d.mode === 'a' ? Math.max(...vals) : d.mode === 'd' ? Math.min(...vals) : vals[0];
  };
  const isCheckDraw = d => !/^savage_attacker$/i.test(d.tag || '') && /attack|sav|initiative|check/i.test(d.tag || '');

  const diceArena = (() => {
    const canvas = $('dice-canvas');
    const ctx = canvas.getContext('2d');
    let dice = [], animStart = 0, animFrame = 0, lastSig = '';
    const DURATION = 860;

    function rot3(p, rx, ry, rz) {
      let [x, y, z] = p;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      [y, z] = [y * cx - z * sx, y * sx + z * cx];
      const cy = Math.cos(ry), sy = Math.sin(ry);
      [x, z] = [x * cy + z * sy, -x * sy + z * cy];
      const cz = Math.cos(rz), sz = Math.sin(rz);
      [x, y] = [x * cz - y * sz, x * sz + y * cz];
      return [x, y, z];
    }
    function paletteFor(d) {
      if (d.crit) return { base: [215, 162, 52], edge: '#fff0ad', txt: '#fffbe6' };
      if (d.fumble) return { base: [168, 52, 46], edge: '#ffb3a6', txt: '#ffe4de' };
      if (d.sides === 20) return { base: [34, 96, 108], edge: '#7ef2dc', txt: '#f2fffd' };
      if (d.sides >= 10) return { base: [86, 58, 128], edge: '#d3b8ff', txt: '#f7f0ff' };
      return { base: [122, 84, 44], edge: '#f2ca82', txt: '#fff6e3' };
    }
    function drawFrame(now) {
      animFrame = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 300, h = canvas.clientHeight || 104;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!dice.length) {
        ctx.fillStyle = 'rgba(182, 201, 204, 0.55)';
        ctx.font = 'italic 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No dice rolled yet', w / 2, h / 2 + 4);
        return;
      }
      const t = Math.min(1, Math.max(0, now - animStart) / DURATION);
      const spinLeft = Math.pow(1 - t, 2.6);
      const shown = dice.slice(0, 4);
      const slotW = w / shown.length;
      const radius = Math.min(31, slotW * 0.36, h * 0.34);
      shown.forEach((d, i) => {
        const shape = POLYHEDRA[d.sides] || POLYHEDRA[20];
        const cx = slotW * (i + 0.5);
        const bounce = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * 16;
        const cy = h * 0.50 - bounce;
        const rx = d.seedX + spinLeft * (8.5 + i * 1.4), ry = d.seedY + spinLeft * (11.2 - i * 1.9), rz = d.seedZ + spinLeft * 5.4;
        const pal = paletteFor(d);
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.ellipse(cx, h * 0.46 + radius * 0.88, radius * (0.78 - bounce * 0.01), radius * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
        const rv = shape.v.map(v => rot3(v, rx, ry, rz));
        const faces = shape.f.map(f => {
          const pts = f.map(idx => rv[idx]);
          const czAvg = pts.reduce((sum, p) => sum + p[2], 0) / pts.length;
          const [a, b, c] = pts;
          const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          const nl = Math.hypot(nx, ny, nz) || 1;
          nx /= nl; ny /= nl; nz /= nl;
          return { pts, nx, ny, nz, czAvg };
        }).sort((fa, fb) => fa.czAvg - fb.czAvg);
        for (const face of faces) {
          if (face.nz < -0.15) continue;
          const light = Math.max(0.22, Math.min(1.22, 0.48 + face.nx * -0.35 + face.ny * -0.45 + face.nz * 0.68));
          ctx.beginPath();
          face.pts.forEach((p, idx) => {
            const persp = 3.2 / (3.2 - p[2] * 0.55);
            const sx = cx + p[0] * radius * persp, sy = cy + p[1] * radius * persp;
            if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          });
          ctx.closePath();
          ctx.fillStyle = `rgb(${pal.base.map(c => Math.min(255, Math.round(c * light))).join(',')})`;
          ctx.fill();
          ctx.strokeStyle = pal.edge; ctx.lineWidth = 1.15; ctx.stroke();
        }
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.92)'; ctx.shadowBlur = 6;
        ctx.fillStyle = pal.txt;
        ctx.font = `900 ${radius > 25 ? 16 : 14}px system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(d.kept), cx, cy + 1);
        ctx.restore();
        ctx.fillStyle = d.crit ? '#ffe694' : d.fumble ? '#ff9c8a' : '#b8cdd0';
        ctx.font = '700 9.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`d${d.sides}${d.mode === 'a' ? ' adv' : d.mode === 'd' ? ' dis' : ''}${d.crit ? ' ★' : d.fumble ? ' ✕' : ''}`, cx, h - 8);
      });
      if (t < 1) animFrame = requestAnimationFrame(drawFrame);
    }
    function start(force) {
      animStart = reducedMotion() ? performance.now() - DURATION : (force ? performance.now() : animStart);
      if (!animFrame) animFrame = requestAnimationFrame(drawFrame);
    }
    function setDraws(draws, forceTumble = false) {
      dice = draws.map((d, idx) => {
        const kept = keptValue(d);
        const rawSides = Number(d.sides) || 20;
        const sides = [4, 6, 8, 10, 12, 20].includes(rawSides) ? rawSides : 20;
        const check = sides === 20 && isCheckDraw(d);
        return { ...d, kept, sides, crit: check && kept === 20, fumble: check && kept === 1,
          seedX: 0.35 + (kept * 0.41 + idx * 0.7) % 1.2, seedY: 0.42 + (kept * 0.63 + idx * 0.9) % 1.4, seedZ: 0.12 + (idx * 0.25) % 0.6 };
      });
      const sig = JSON.stringify(dice.map(m => [m.sides, m.kept, m.tag, m.who]));
      const changed = sig !== lastSig;
      lastSig = sig;
      start(forceTumble || changed);
    }
    return { setDraws, tumble: () => start(true), redraw: () => drawFrame(performance.now()) };
  })();

  // ===========================================================================
  // THEMES (the encounter picks one; the player may override it)
  // ===========================================================================
  const THEME_SWATCHES = [
    { id: 'ossuary', label: 'Ancient Ossuary', desc: 'Travertine and slate' },
    { id: 'catacombs', label: 'Mossy Ruin Court', desc: 'Wet cobbles and moss' },
    { id: 'caverns', label: 'Frosted Soul Caverns', desc: 'Slate and cyan frost' },
    { id: 'reliquary', label: 'Gothic Reliquary', desc: 'Dark marble and bronze' },
    { id: 'sanctum', label: 'Obsidian Sanctum', desc: 'Hex basalt and runes' },
    { id: 'crucible', label: 'Infernal Crucible', desc: 'Volcanic rock and magma' },
    { id: 'forged_hall', label: 'Dwarven Forged Hall', desc: 'Granite and iron' },
    { id: 'woodland', label: 'Whispering Woodland', desc: 'Mossy earth, roots and oaks' },
    { id: 'winter', label: 'Winter Wood', desc: 'Deep snow, frosted oaks and moonlight' },
    { id: 'frost', label: 'Frozen Pass', desc: 'Cold mountain stone, snow drifts and ice' },
    { id: 'mausoleum', label: 'Gothic Mausoleum', desc: 'Carved stone, violet light' },
    { id: 'mausoleum_crypt', label: 'Violet Ossuary', desc: 'Old stone, violet light' },
    { id: 'mausoleum_caves', label: 'Violet Caverns', desc: 'Rock and violet crystal' },
  ];
  const themeInfo = id => THEME_SWATCHES.find(t => t.id === id) || THEME_SWATCHES[0];

  // ===========================================================================
  // APPLICATION STATE
  // ===========================================================================
  const RECOVERY_LIMIT = 3, RECOVERY_WINDOW_MS = 60000, RECOVERY_DELAY_MS = 1500;
  const NEEDS_CONFIRM = new Set(['channel_divinity_turn_undead', 'preserve_life', 'innate_sorcery', 'action_surge', 'rage', 'create_spell_slot', 'convert_spell_slot', 'font_of_inspiration']);
  const SHORTCUT_KEY = 'ff-shortcuts';
  const IDLE_KEY = 'ff-idle-animation';
  const CUSTOM_HEROES_KEY = 'ff-custom-heroes-v1';
  const MAX_SAVED_HEROES = 24;

  let catalogue = [];            // [{id, name, blurb, private, presets: [level view]}]
  let practiceHeroes = [];       // [{base_id, name, class_label, default_content}]
  let savedHeroes = [];          // [{id, recipe, summary}] stored in localStorage (Practice only)
  let customParty = null;        // null = preset party; string[] of base_ids or 'saved:<id>' in Practice
  let activeCustomParty = null;  // active game's custom party (preserved on Restart; null in Story)
  let activeCustomHeroes = null; // active game's custom_heroes recipe payload (preserved on Restart; null in Story)
  let builderOptions = null;     // cached GET /api/builder/options catalog
  let state = null;
  let busy = false, paused = false, watching = false, timer = null, playing = false;
  let selectedGroup = null, activeCatFilter = 'all', setupFigure = null, inspectedId = null, monsterPeekId = null, scrollStripToStart = false;
  let lastMonsterStatsVis = null;
  let choices = [], focusCell = { x: 1, y: 1 }, lastLogIds = [], logFilter = 'all', seenRevision = null, lastAutoRevision = null;
  let hadError = false, lastActionId = 0;
  let lastCombatDice = null;     // { encounterId, draws, context, record }
  let boardResultTimer = null;
  let lastInitFocusId = null;
  let partyDrawerOpen = false;
  const retiredEncounters = [];
  let selectedLevel = null, selectedOption = null, allocation = new Map(), allocationOrder = [], landsAidSel = null, preview = null, armed = null;
  let selectedVariant = null, variantMemory = new Map(), poolsSeen = new Map(), infoKey = null, infoOpen = false, sheetUnitId = null;
  let previewSet = new Set();

  const DIFFICULTIES = [
    { id: 'Easy', label: 'Easy', tagline: 'Skirmishes and openings', desc: 'Shorter fights to learn the board, positioning and spells.' },
    { id: 'Medium', label: 'Medium', tagline: 'Balanced tactics', desc: 'Mixed threats with spellcasters, hazards and tougher foes.' },
    { id: 'Hard', label: 'Hard', tagline: 'Deadly encounters', desc: 'Multi-threat battles built for a full party and sharp play.' },
    { id: 'Unbeatable', label: 'Unbeatable', tagline: 'Unconquered by our agents', desc: 'No language-model player won these levels, and both game AIs won fewer than half of their 500 games.' },
  ];
  const LEGACY_PRESETS = new Set(['crypt/bone_patrol', 'crypt/ghoul_pack', 'crypt/haunting', 'crypt/wights_retinue', 'crypt/two_wights', 'crypt/whole_crypt', 'crypt/mummies_tomb', 'vault/goblin_raiders', 'vault/boss_guard', 'vault/warband', 'vault/three_bosses']);

  let startScreenOpen = true;
  let startStep = 'mode';        // 'mode' | 'campaigns' | 'difficulty' | 'levels' | 'sandbox' | 'journey'
  let selectedDifficulty = 'Easy';
  let selectedHeroLevelFilter = 'all';  // 'all' | '1' | '2' | '3' | 'mixed'
  let launched = false;          // the start screen can be closed once a level was chosen
  let selectedStart = null;      // {encounter, preset}
  let selectedTheme = 'auto';
  let themeManualOverride = false;
  // A fight started from a story (story.js): {story, chapter, encounter, preset, hero_level, seed, title}.
  // Practice/Sandbox/Journey launches clear it; the result overlay and the Levels button follow it.
  let storyRun = null;
  const STORY_RUN_KEY = 'ff_story_battle_v1';
  // A fight started from the Sandbox map editor (sandbox.js): {map, monster_control, monster_ai}.
  let sandboxRun = null;
  // A fight started from The Green Road (journey.js): {place, heroes, level, shrines, monster_ai, monster_control, title}.
  let journeyRun = null;
  let journeyLoadPromise = null;
  let journeyWinPromise = null;
  const JOURNEY_STORAGE_KEY = 'ff_green_road_v1';
  const JOURNEY_LAST_SIG_KEY = 'ff_journey_last_sig';
  const LAST_ADVENTURE_KEY = 'ff_last_adventure';
  const JOURNEY_REGION_NAMES = ['Sunlit Shires', 'The Mistfens', 'Ember Crags', 'The Sunken Barrows', 'The Thornspire'];
  const JOURNEY_HERO_IDS = new Set(['guy', 'elion', 'curogana', 'chruna', 'mara', 'ilyra', 'vesper', 'sera', 'kahiko', 'cassian', 'rowan', 'rogue', 'druid']);
  let savedHeroListeners = [];
  let builderSaveCallback = null;
  let finishedSignal = null;

  let activeCamPreset = 'tactical', followCamEnabled = false;   // the camera stays where the player puts it; Follow is opt-in (ff-cam-follow)
  var actionZoom = true;   // var: the viewer may be built before the settings code below runs
  let leftDrawerOpen = window.innerWidth > 900 && window.innerHeight > 520, rightDrawerOpen = false, minimapVisible = false;
  let shortcutsEnabled = true;
  try { shortcutsEnabled = localStorage.getItem(SHORTCUT_KEY) !== 'off'; } catch { /* private window */ }
  let idleAnimationOn = false;
  try { idleAnimationOn = localStorage.getItem(IDLE_KEY) === 'on'; } catch { /* private window */ }

  function syncSettingButtons() {
    for (const button of document.querySelectorAll('[data-setting]')) {
      button.setAttribute('aria-pressed', String(button.dataset.setting === $('setting-select').value));
    }
  }
  for (const button of document.querySelectorAll('[data-setting]')) {
    button.addEventListener('click', () => {
      const field = $('setting-select');
      field.value = button.dataset.setting;
      field.dispatchEvent(new Event('change'));
    });
  }
  const viewPreferences = {
    'setting-select': 'ff-battle-setting', 'label-select': 'ff-labels', 'lighting-select': 'ff-lighting',
  };
  for (const [id, key] of Object.entries(viewPreferences)) {
    const field = $(id);
    try {
      const value = localStorage.getItem(key);
      if ([...field.options].some(o => o.value === value)) field.value = value;
    } catch { /* private window */ }
    field.addEventListener('change', () => {
      try { localStorage.setItem(key, field.value); } catch { /* private window */ }
      if (id === 'setting-select') {
        syncSettingButtons();
        viewer?.setSetting?.(field.value);
        if (sceneUnavailable && state?.map) paintFlatBorder(state.map, $('battlefield').dataset.theme);
      } else if (id === 'lighting-select') viewer?.setLighting?.(field.value);
      else viewer?.setLabelMode?.(field.value);
    });
  }

  syncSettingButtons();

  let viewer = null, viewerAttempted = false, sceneUnavailable = false, resizeObserver = null;
  let assetsReady = false, startupClosed = false;
  let recoveries = [], recoveryTimer = 0;

  const catOf = action => action.category || action.kind;
  // One card per ability. The damage-type versions of a spell, a weapon's thrown use, Preserve
  // Life's ways to share its healing and Font of Magic's exchanges are variants of one card,
  // picked as a second step (UI only: every variant keeps its own action id).
  const VARIANT_DAMAGE = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
  function variantOf(action) {
    const label = String(action?.label || '');
    let m = label.match(/^(.+) \(([a-z]+)\)$/);
    if (m && VARIANT_DAMAGE.includes(m[2])) return { base: m[1], noun: 'Damage type', value: m[2] };
    if (m && m[2] === 'thrown') return { base: m[1], noun: 'Use', value: 'thrown' };
    m = label.match(/^Preserve Life \((.+)\)$/);
    if (m) return { base: 'Preserve Life', noun: 'Healing', value: m[1] };
    m = label.match(/^Lay on Hands \((.+)\)$/);
    if (m) return { base: 'Lay on Hands', noun: 'Healing', value: m[1] };
    if (action?.kind === 'sacred_weapon_attack') {
      return { base: label, noun: 'Cost', value: isSacredWeaponCD(action) ? 'Channel Divinity' : '' };
    }
    if (action?.spell === 'find_steed') {
      return { base: 'Find Steed', noun: 'Creature type', value: label.replace(/^Find Steed · /, '') };
    }
    if (action?.spell === 'magic_weapon') {
      return { base: 'Magic Weapon', noun: 'Weapon', value: label.replace(/^Magic Weapon · /, '') };
    }
    if (action?.spell === 'hex') {
      m = label.match(/^Hex \(([A-Z]{3})\)$/);
      if (m) return { base: 'Hex', noun: 'Ability', value: m[1] };
    }
    m = label.match(/^Font of Magic: (.+)$/);
    if (m) return { base: 'Font of Magic', noun: 'Exchange', value: m[1] };
    if (action?.kind === 'ready') return { base: 'Ready', noun: 'Trigger', value: label.replace(/^Ready:\s*/i, '') || label };
    if (action?.kind === 'shove') {
      m = label.match(/^Shove:\s*(.+?)(?:\s*\(.+\))?$/);
      if (m) return { base: 'Shove', noun: 'Effect', value: m[1] };
    }
    if (action?.kind === 'grapple') return { base: 'Grapple', noun: '', value: '' };
    if (action?.kind === 'help') {
      m = label.match(/^Help:\s*(.+?)\s*\(.+\)$/);
      return { base: 'Help', noun: m ? 'Skill' : '', value: m ? m[1] : '' };
    }
    return { base: label, noun: '', value: '' };
  }
  const groupKey = action => JSON.stringify([catOf(action), variantOf(action).base]);
  function variantsOf(list) {
    const seen = [];
    for (const a of list) if (!seen.includes(variantOf(a).value)) seen.push(variantOf(a).value);
    return seen.includes('') ? ['', ...seen.filter(v => v !== '')] : seen;
  }
  function variantNoun(list) {
    for (const a of list) if (variantOf(a).noun) return variantOf(a).noun;
    return '';
  }
  function pickVariant(variants, wanted, remembered) {
    if (variants.includes(wanted)) return wanted;
    return variants.includes(remembered) ? remembered : variants[0];
  }
  function variantText(noun, value) {
    if (value === '') return noun === 'Use' ? 'Melee' : noun === 'Cost' ? 'Normal attack' : 'Standard';
    if (noun === 'Cost') return value;
    if (noun === 'Exchange') {
      return value.replace(/^create level (\d+) spell slot \((\d+) sorcery points\)$/i, 'Create a level $1 slot ($2 points)')
        .replace(/^convert level (\d+) spell slot to sorcery points$/i, 'Level $1 slot → points');
    }
    return noun === 'Healing' ? value : value.charAt(0).toUpperCase() + value.slice(1);
  }
  const activeUnit = () => state?.units.find(u => u.id === state.turn_id) || state?.units.find(u => u.active) || null;
  const canAct = () => !!state?.can_act && !state?.pending_decision && !busy && !watching;
  const objects = () => Array.isArray(state?.objects) ? state.objects : [];
  const targets = () => [...(state?.units || []), ...objects().filter(o => !o.destroyed)];
  const unitSize = obj => Math.max(1, Number(obj?.token_size) || 1);
  const unitCellsOf = (obj, x = obj?.x, y = obj?.y) => {
    if (obj && x === obj.x && y === obj.y && Array.isArray(obj.cells) && obj.cells.length) {
      let minX = Infinity, minY = Infinity;
      for (const [cx, cy] of obj.cells) { if (cx < minX) minX = cx; if (cy < minY) minY = cy; }
      if (minX === x && minY === y) return obj.cells.map(([cx, cy]) => [cx, cy]);
    }
    const sz = unitSize(obj);
    const out = [];
    for (let ox = 0; ox < sz; ox++) for (let oy = 0; oy < sz; oy++) out.push([x + ox, y + oy]);
    return out;
  };
  const atCell = (obj, x, y) => {
    if (!obj) return false;
    if (Array.isArray(obj.cells) && obj.cells.length) {
      return obj.cells.some(([cx, cy]) => cx === x && cy === y);
    }
    return x >= obj.x && y >= obj.y && x < obj.x + (obj.width || unitSize(obj)) && y < obj.y + (obj.depth || unitSize(obj));
  };
  function placementFits(figureId, x, y) {
    if (!state?.map) return false;
    const roster = state.setup?.roster || [];
    const fig = roster.find(u => u.id === figureId);
    const sz = unitSize(fig);
    const occupied = new Set();
    for (const p of state.setup?.placements || []) {
      if (p.id === figureId) continue;
      const other = roster.find(u => u.id === p.id);
      for (const [cx, cy] of unitCellsOf(other, p.x, p.y)) occupied.add(`${cx},${cy}`);
    }
    for (let ox = 0; ox < sz; ox++) {
      for (let oy = 0; oy < sz; oy++) {
        const cx = x + ox, cy = y + oy;
        if (cx < 0 || cy < 0 || cx >= state.map.width || cy >= state.map.height) return false;
        const ch = state.map.tiles[cy]?.[cx];
        if (ch === '#' || ch === 'T' || occupied.has(`${cx},${cy}`)) return false;
      }
    }
    return true;
  }
  const isSacredWeaponCD = a => a?.kind === 'sacred_weapon_attack' && /channel divinity/i.test(String(a.cost || ''));
  const isEnemyHealAction = (a, actor) => {
    if (!a || !actor) return false;
    const allyHeal = a.kind === 'lay_on_hands' || a.kind === 'steed_heal'
      || a.spell === 'cure_wounds' || a.spell === 'healing_word'
      || (a.kind === 'divine_spark' && (a.option === 'heal' || a.mode === 'heal'));
    if (!allyHeal) return false;
    const ids = Array.isArray(a.target_ids) && a.target_ids.length ? a.target_ids : (a.target_id != null ? [a.target_id] : []);
    return ids.length > 0 && ids.some(id => {
      const u = (state?.units || []).find(unit => unit.id === id);
      return u && u.team !== actor.team;
    });
  };
  const actions = () => {
    if (!Array.isArray(state?.actions)) return [];
    const actor = activeUnit();
    const list = state.actions.filter(a => !isEnemyHealAction(a, actor));
    if (!list.some(a => a.kind === 'sacred_weapon_attack')) return list;
    // When Sacred Weapon is already active, keep the normal attack ahead of the Channel Divinity re-imbue.
    return [...list].sort((a, b) => {
      if (a.kind === 'sacred_weapon_attack' && b.kind === 'sacred_weapon_attack') {
        return Number(isSacredWeaponCD(a)) - Number(isSacredWeaponCD(b));
      }
      return 0;
    });
  };
  const displayRound = () => (Number(state?.round) || 0) + 1;

  const GENERIC_DEFENSE = new Set(['dash', 'disengage', 'dodge', 'hide', 'ready', 'help', 'first_aid', 'shake_awake']);
  const CLASS_FEATURE_FIRST = new Set([
    'rage', 'extend_rage', 'reckless_attack',
    'action_surge', 'second_wind',
    'channel_divinity_turn_undead', 'divine_spark', 'preserve_life',
    'bardic_inspiration', 'font_of_inspiration',
    'innate_sorcery', 'adrenaline_rush', 'steady_aim',
    'lands_aid', 'wild_resurgence', 'revert_wild_shape',
    'spiritual_weapon_attack', 'spiritual_weapon_move', 'dragons_breath_exhale',
    'produce_flame_throw', 'call_lightning_bolt', 'cleave',
    'dash_bonus', 'disengage_bonus', 'hide_bonus', 'first_aid_bonus',
    'cunning_strike_attack', 'cunning_strike_withdraw',
    'create_spell_slot', 'convert_spell_slot',
  ]);
  function groupPriority(g) {
    const actKind = g.actions[0]?.kind || g.kind;
    if (actKind === 'stand' || actKind === 'break_free' || actKind === 'escape_grapple') return 0;
    if (CLASS_FEATURE_FIRST.has(actKind)) return 1;
    if (g.kind === 'attack' && !/^unarmed attack$/i.test(g.label)) return 2;
    if (g.kind === 'spell') return 3;
    if (GENERIC_DEFENSE.has(actKind) || GENERIC_DEFENSE.has(g.kind)) return 6;
    if (actKind === 'wild_shape' || g.kind === 'feature') return 4;
    if (g.kind === 'attack') return 5;
    if (g.kind === 'move') return 7;
    return 4;
  }
  const groupedActions = () => {
    const groups = new Map();
    for (const action of actions()) {
      const key = groupKey(action);
      if (!groups.has(key)) groups.set(key, { key, kind: catOf(action), label: variantOf(action).base, actions: [] });
      groups.get(key).actions.push(action);
    }
    return [...groups.values()].sort((a, b) => groupPriority(a) - groupPriority(b));
  };
  // The selected card's actions of the chosen variant (the last one picked for that card this fight).
  const variantActions = () => {
    const all = canAct() ? actions().filter(a => groupKey(a) === selectedGroup) : [];
    const v = pickVariant(variantsOf(all), selectedVariant, variantMemory.get(selectedGroup));
    return all.filter(a => variantOf(a).value === v);
  };
  const groupActions = variantActions;
  const paymentKey = a => a.at_level == null ? null : (a.free_cast ? 'free' : String(a.at_level));
  const levelsOf = list => [...new Set(list.map(paymentKey).filter(l => l !== null))].sort((a, b) => a === 'free' ? -1 : b === 'free' ? 1 : Number(a) - Number(b));
  const optionsOf = list => [...new Set(list.map(a => a.option || ''))].sort((a, b) => (a === '' ? -1 : b === '' ? 1 : a.localeCompare(b)));
  const currentActions = () => {
    const list = groupActions();
    const levels = levelsOf(list);
    const level = levels.includes(selectedLevel) ? selectedLevel : levels[0];
    const opts = optionsOf(list.filter(a => paymentKey(a) === (level ?? null)));
    const opt = opts.includes(selectedOption) ? selectedOption : opts[0];
    return list.filter(a => paymentKey(a) === (level ?? null) && (a.option || '') === opt);
  };

  const DAMAGE_DEFENSES = {
    animated_armor: { resistances: [], immunities: ['poison', 'psychic'], vulnerabilities: [] },
    animated_flying_sword: { resistances: [], immunities: ['poison', 'psychic'], vulnerabilities: [] },
    flesh_golem: { resistances: [], immunities: ['lightning', 'poison'], vulnerabilities: [] },
    homunculus: { resistances: [], immunities: ['poison'], vulnerabilities: [] },
    giant_badger: { resistances: ['poison'], immunities: [], vulnerabilities: [] },
    ghast: { resistances: ['necrotic'], immunities: ['poison'], vulnerabilities: [] },
    ghoul: { resistances: [], immunities: ['poison'], vulnerabilities: [] },
    mummy: { resistances: [], immunities: ['necrotic', 'poison'], vulnerabilities: ['fire'] },
    shadow: { resistances: ['acid', 'cold', 'fire', 'lightning', 'thunder'], immunities: ['necrotic', 'poison'], vulnerabilities: ['radiant'] },
    skeleton: { resistances: [], immunities: ['poison'], vulnerabilities: ['bludgeoning'] },
    specter: { resistances: ['acid', 'bludgeoning', 'cold', 'fire', 'lightning', 'piercing', 'slashing', 'thunder'], immunities: ['necrotic', 'poison'], vulnerabilities: [] },
    steam_mephit: { resistances: [], immunities: ['fire', 'poison'], vulnerabilities: [] },
    wight: { resistances: ['necrotic'], immunities: ['poison'], vulnerabilities: [] },
    will_o_wisp: { resistances: ['acid', 'bludgeoning', 'cold', 'fire', 'necrotic', 'piercing', 'slashing'], immunities: ['lightning', 'poison'], vulnerabilities: [] },
    vesper: { resistances: ['poison'], immunities: [], vulnerabilities: [] },
    vesper_l1: { resistances: ['poison'], immunities: [], vulnerabilities: [] },
    vesper_l2: { resistances: ['poison'], immunities: [], vulnerabilities: [] },
    vesper_l4: { resistances: ['poison'], immunities: [], vulnerabilities: [] },
    vesper_l5: { resistances: ['poison'], immunities: [], vulnerabilities: [] },
    zombie: { resistances: [], immunities: ['poison'], vulnerabilities: [] },
  };
  const DAMAGE_TYPES = new Set(['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder']);
  const SPELL_DAMAGE = {
    acid_splash: 'acid', firebolt: 'fire', fire_bolt: 'fire', burning_hands: 'fire', scorching_ray: 'fire', fireball: 'fire', lightning_bolt: 'lightning',
    shatter: 'thunder', thunderwave: 'thunder', sacred_flame: 'radiant', guiding_bolt: 'radiant', starry_wisp: 'radiant',
    magic_missile: 'force', spiritual_weapon: 'force', spiritual_weapon_attack: 'force',
    ray_of_frost: 'cold', shocking_grasp: 'lightning', toll_the_dead: 'necrotic', chill_touch: 'necrotic',
    vicious_mockery: 'psychic', poison_spray: 'poison', ray_of_sickness: 'poison',
  };
  const WEAPON_DAMAGE = {
    warhammer: 'bludgeoning', mace: 'bludgeoning', club: 'bludgeoning', quarterstaff: 'bludgeoning', slam: 'bludgeoning',
    greatsword: 'slashing', longsword: 'slashing', halberd: 'slashing', handaxe: 'slashing', scimitar: 'slashing', claw: 'slashing',
    longbow: 'piercing', shortbow: 'piercing', shortsword: 'piercing', dagger: 'piercing', javelin: 'piercing', spear: 'piercing',
  };
  function actionDamageType(a) {
    if (!a || a.spell === 'dragons_breath') return null;
    const paren = String(a.label || '').match(/\(([^)]+)\)/);
    if (paren) {
      const t = paren[1].trim().toLowerCase();
      if (DAMAGE_TYPES.has(t)) return t;
    }
    for (const key of [a.option, a.mode]) {
      const t = String(key || '').trim().toLowerCase();
      if (DAMAGE_TYPES.has(t)) return t;
    }
    if (a.spell && SPELL_DAMAGE[a.spell]) return SPELL_DAMAGE[a.spell];
    if (SPELL_DAMAGE[a.kind]) return SPELL_DAMAGE[a.kind];
    if (a.kind === 'attack' || a.kind === 'cleave' || a.category === 'attack') {
      const base = String(a.label || '').replace(/\s*\(.*$/, '').replace(/\s+at unseen.*$/i, '').trim().toLowerCase();
      if (WEAPON_DAMAGE[base]) return WEAPON_DAMAGE[base];
    }
    return null;
  }
  function defenseTags(a, focusId = null) {
    const dtype = actionDamageType(a);
    const actor = activeUnit();
    if (!dtype || !actor) return [];
    const rawIds = a.cells ? (a.hits || []) : (a.target_ids?.length ? a.target_ids : (hasTarget(a) ? [a.target_id] : []));
    const ids = focusId && rawIds.includes(focusId) ? [focusId] : [...new Set(rawIds)];
    const solo = ids.length === 1 && (focusId || !a.cells);
    const out = [];
    for (const id of ids) {
      const u = (state?.units || []).find(unit => unit.id === id);
      if (!u || u.team === actor.team) continue;
      if (isMonsterHidden(u)) continue;
      const d = DAMAGE_DEFENSES[u.base_id || ''] || DAMAGE_DEFENSES[u.content || u.kind || ''];
      if (!d) continue;
      if (d.vulnerabilities.includes(dtype)) out.push({ kind: 'vuln', text: `${solo ? 'takes double' : `${u.name} takes double`} ${dtype}` });
      else if (d.immunities.includes(dtype)) out.push({ kind: 'immune', text: `${solo ? 'immune to' : `${u.name} immune to`} ${dtype}` });
      else if (d.resistances.includes(dtype)) out.push({ kind: 'resist', text: `${solo ? 'resists' : `${u.name} resists`} ${dtype}` });
    }
    return out;
  }
  const defenseText = (a, focusId = null) => defenseTags(a, focusId).map(t => t.text).join('; ');
  const isSplit = list => list.some(a => a.allocation);
  const isRayContinuation = () => actions().some(a => a.ray_number > 1);
  const HEAL_SPELLS = new Set(['healing_word', 'cure_wounds']);
  const HEAL_KINDS = new Set(['second_wind', 'preserve_life', 'lay_on_hands', 'steed_heal']);
  const isHealAction = a => Boolean(a) && (
    HEAL_SPELLS.has(a.spell)
    || HEAL_KINDS.has(a.kind)
    || (a.kind === 'divine_spark' && (a.option === 'heal' || a.mode === 'heal'))
  );
  function cursedTargets(a) {
    if (!isHealAction(a)) return [];
    const ids = [];
    if (Array.isArray(a.target_ids) && a.target_ids.length) ids.push(...a.target_ids);
    else if (hasTarget(a)) ids.push(a.target_id);
    else if (a.kind === 'second_wind' && activeUnit()) ids.push(activeUnit().id);
    else if (a.kind === 'preserve_life') {
      const lbl = String(a.label || '');
      for (const u of state?.units || []) {
        if (u.team === 'heroes' && u.name && lbl.includes(u.name)) ids.push(u.id);
      }
    }
    const seen = new Set(), out = [];
    for (const id of ids) {
      if (seen.has(id)) continue;
      seen.add(id);
      const u = (state?.units || []).find(unit => unit.id === id);
      if (u && (u.marks || []).includes('cursed')) out.push(u.name || id);
    }
    return out;
  }
  const cursedWarning = a => {
    const list = cursedTargets(a);
    return list.length ? `⚠ Cursed (cannot regain HP): ${list.join(', ')}.` : '';
  };
  const aidWarning = a => a?.aid_no_hp_targets?.length
    ? '⚠ Already aided — no HP gain for ' + a.aid_no_hp_targets.map(nameOf).join(', ') + '.' : '';
  function coverText(a, focusId = null) {
    if (!a?.cover) return '';
    const entries = Object.entries(a.cover);
    if (!entries.length) return '';
    if (focusId && a.cover[focusId]) return `cover +${a.cover[focusId]}`;
    if (entries.length === 1 && hasTarget(a) && entries[0][0] === a.target_id) return `cover +${entries[0][1]}`;
    return 'cover ' + entries.map(([id, bonus]) => `${nameOf(id)} +${bonus}`).join(', ');
  }
  function isDisengagedThisTurn() {
    const actor = activeUnit();
    if (!actor) return false;
    const flags = [...(actor.conditions || []), ...(actor.marks || [])].map(v => String(v || '').toLowerCase());
    if (flags.some(f => f.includes('disengag'))) return true;
    const logs = Array.isArray(state?.log) ? state.log : [];
    const curRound = Number(state?.round) || 0;
    const turnStart = `${actor.name} — turn begins.`;
    const prefix = `${actor.name} uses Disengage`;
    for (let i = logs.length - 1; i >= 0; i--) {
      const entry = logs[i];
      if ((Number(entry.round) || 0) < curRound) break;
      const txt = String(entry.text || '');
      if (txt.startsWith(prefix)) return true;
      if (txt === turnStart) break;
    }
    return false;
  }
  const moveCostFeet = a => {
    const m = String(a?.cost || '').match(/(\d+)\s*ft/i);
    return m ? Number(m[1]) : 0;
  };
  function moveProvokers(a) {
    if (!a || a.kind !== 'move' || !Array.isArray(a.path) || a.path.length < 2) return [];
    const actor = activeUnit();
    if (!actor || state?.champion_interrupt) return [];
    const protectedFt = Math.max(
      Number(state?.resources?.champion_movement) || 0,
      Number(state?.resources?.tactical_shift_movement) || 0,
    );
    const costFt = moveCostFeet(a);
    if (protectedFt > 0 && costFt > 0 && costFt <= protectedFt) return [];
    if (isDisengagedThisTurn()) return [];
    const blocked = new Set(['incapacitated', 'unconscious', 'paralyzed', 'stunned', 'petrified']);
    const out = [];
    for (const u of state?.units || []) {
      if (u.team === actor.team || u.dead || u.alive === false) continue;
      const conds = (u.conditions || []).map(c => String(c || '').toLowerCase());
      if (conds.some(c => blocked.has(c))) continue;
      if (u.melee_ft === null) continue;
      const reach = Math.max(1, Math.floor((Number(u.melee_ft) || 5) / 5));
      const w = u.width || 1, d = u.depth || 1;
      const aw = actor.width || 1, ad = actor.depth || 1;
      const near = p => p[0] + aw - 1 >= u.x - reach && p[0] <= u.x + w - 1 + reach
        && p[1] + ad - 1 >= u.y - reach && p[1] <= u.y + d - 1 + reach;
      for (let i = 0; i + 1 < a.path.length; i++) {
        if (near(a.path[i]) && !near(a.path[i + 1])) { out.push(u.name || u.id); break; }
      }
    }
    return out;
  }
  const oaWarning = a => {
    const list = moveProvokers(a);
    return list.length ? `⚠ Provokes opportunity attack from ${list.join(', ')}` : '';
  };
  const actionWarnings = a => [oaWarning(a), aidWarning(a), cursedWarning(a)].filter(Boolean);
  const hasWarning = a => Boolean(a?.allies?.length || oaWarning(a) || aidWarning(a) || cursedWarning(a));
  const needsConfirmAction = a => Boolean(a) && (Boolean(a.cells) || hasWarning(a));
  const cellsOf = a => a?.cells || [];
  const previewCells = () => cellsOf(preview || armed);
  const hasPosition = a => Number.isInteger(a.x) && Number.isInteger(a.y);
  const hasTarget = a => a.target_id !== null && a.target_id !== undefined;
  const isSelfOnlyAction = a => Boolean(a) && !hasTarget(a) && !(a.target_ids?.length) && !hasPosition(a) && !(a.cells?.length);
  const isSelfOnlyGroup = list => Array.isArray(list) && list.length > 0 && list.every(isSelfOnlyAction);
  const isSquareTargetedGroup = list => Boolean(
    Array.isArray(list) && list.length > 0
    && list.every(a => hasPosition(a) && !hasTarget(a) && !(a.target_ids?.length) && !(a.cells?.length) && !a.square_attack && a.kind !== 'move')
  );
  function selfReachAura(list, actor) {
    if (!actor || !state?.map || !Array.isArray(list) || !list.length) return null;
    const kind = list[0]?.kind;
    if (kind !== 'channel_divinity_turn_undead' && kind !== 'preserve_life') return null;
    const radiusSq = 6; // 30 ft in 5-ft squares (SRD 5.2.1)
    const cells = [];
    const { width, height, tiles } = state.map;
    const chasmSet = new Set((state.map.scene?.chasm || []).map(([cx, cy]) => `${cx},${cy}`));
    const ax = actor.x, ay = actor.y;
    for (let y = Math.max(0, ay - radiusSq); y <= Math.min(height - 1, ay + radiusSq); y++) {
      for (let x = Math.max(0, ax - radiusSq); x <= Math.min(width - 1, ax + radiusSq); x++) {
        if (Math.max(Math.abs(x - ax), Math.abs(y - ay)) > radiusSq) continue;
        const ch = tiles?.[y]?.[x] || '.';
        if (ch === '#' || ch === 'T' || ch === 'H' || ch === 'C' || chasmSet.has(`${x},${y}`)) continue;
        cells.push([x, y]);
      }
    }
    const targetIds = [];
    if (kind === 'channel_divinity_turn_undead') {
      const undeadSet = new Set(['skeleton', 'zombie', 'ghoul', 'ghast', 'shadow', 'specter', 'wight', 'mummy', 'vault_skeleton']);
      for (const u of state.units || []) {
        if (u.alive === false || u.team === actor.team) continue;
        const k = String(u.content || u.kind || '').toLowerCase();
        const isUndead = undeadSet.has(k) || /skeleton|zombie|ghoul|ghast|shadow|specter|wight|mummy|undead/i.test(`${u.name || ''} ${u.description || ''} ${k}`);
        if (!isUndead) continue;
        const inRange = unitCellsOf(u).some(([ux, uy]) => Math.max(Math.abs(ux - ax), Math.abs(uy - ay)) <= radiusSq);
        if (inRange) targetIds.push(u.id);
      }
    }
    return {
      cells,
      targetIds,
      color: kind === 'preserve_life' ? '#3ecfa8' : '#f2b830',
      rim: kind === 'preserve_life' ? '#a5ffea' : '#ffeb99',
      opacity: kind === 'preserve_life' ? 0.34 : 0.36,
    };
  }
  const targetsUnit = (a, u) => (hasTarget(a) && a.target_id === u.id) || (Array.isArray(a.target_ids) && a.target_ids.includes(u.id));
  const targetsCell = (a, x, y) => hasPosition(a) && a.x === x && a.y === y;
  const isTargeted = (a, x, y) => targetsCell(a, x, y) || targets().some(u => atCell(u, x, y) && targetsUnit(a, u));
  const pathCost = a => Array.isArray(a.path) ? a.path.length : 99;
  // The cheapest native move to a square (a one-square diagonal step beats the 10-ft cardinal path).
  const cheapestMove = list => [...list].sort((a, b) => pathCost(a) - pathCost(b) || String(a.id).localeCompare(String(b.id)))[0] || null;
  const movesTo = (x, y) => currentActions().filter(a => a.kind === 'move' && targetsCell(a, x, y));

  function levelByKey(encounter, preset) {
    // A story's own chapter levels (story_presets) are found here but stay out of the Practice lists.
    for (const group of catalogue) for (const p of [...group.presets, ...(group.story_presets || [])]) if (group.id === encounter && p.id === preset) return { group, preset: p };
    return null;
  }
  const currentLevel = () => state?.level ? levelByKey(state.level.encounter, state.level.id) : null;

  function heroLevelBadge(unit, cls = 'roster-lv-pill') {
    const lv = Number(unit?.level);
    if (unit?.team !== 'heroes' || !lv) return '';
    return `<b class="${cls}" aria-label="Level ${escape(lv)}">Lv ${escape(lv)}</b>`;
  }
  function nativeClass(unit, includeLevel = true) {
    const sub = unit.subclass ? String(unit.subclass).replace(/_/g, ' ') : '';
    const cls = unit.class || niceName(unit.content || unit.kind || (unit.team === 'heroes' ? 'adventurer' : 'creature'));
    return `${includeLevel && unit.level ? 'Lv ' + unit.level + ' · ' : ''}${sub ? sub.charAt(0).toUpperCase() + sub.slice(1) + ' ' : ''}${cls}`;
  }
  const isInvisibleHeard = u => Boolean(u && u.alive !== false && u.invisible_to_heroes);
  const isInvisibleAny = u => {
    if (!u || u.alive === false) return false;
    if (u.team === 'monsters') return Boolean(u.invisible_to_heroes);
    const marks = u.marks || [];
    return Boolean(u.invisible_to_heroes || ((u.conditions || []).includes('invisible') && !marks.includes('faerie_fire') && !marks.includes('starry_wisp')));
  };
  const invisibleTag = u => isInvisibleHeard(u) ? 'Invisible — heard here' : '';
  function conditionLabels(unit) {
    const conditions = (unit.conditions || []).filter(c => !['dead', 'unconscious'].includes(c));
    const prettyMark = m => NICE_NAMES[m] || String(m || '').replace(/_/g, ' ');
    const extra = [];
    if (unit.wild_shape_form) extra.push(`Wild Shape: ${niceName(unit.wild_shape_form)}`);
    if (Number(unit.temp_hp) > 0) extra.push(`+${unit.temp_hp} Temp HP`);
    const rawMarks = (unit.marks || []).filter(m => !(m === 'wild_shape' && unit.wild_shape_form)).map(prettyMark);
    const list = [...new Set([...extra, ...conditions, ...rawMarks].filter(Boolean))];
    if (isInvisibleHeard(unit)) {
      return ['Invisible — heard here', ...list.filter(c => c !== 'invisible')];
    }
    return list;
  }

  function lifeText(unit) {
    if (unit.alive !== false) return null;
    const v = vitalOf(unit);
    if (v?.state === 'dying') return `Dying · death saves ${v.saves} of 3, failures ${v.fails} of 3`;
    if (v?.state === 'stable') return 'Stable (unconscious at 0 HP)';
    return unit.dead || (unit.conditions || []).includes('dead') ? 'Dead' : 'Unconscious';
  }

  // --- Dying, Stable, Dead (SRD 5.2.1 Death Saving Throws) ---------------------------------
  // A hero at 0 HP is Unconscious and Dying: at the start of each of its turns it makes a Death
  // Saving Throw (10 or higher succeeds, a 1 counts as two failures, a 20 restores 1 HP). Three
  // successes make it Stable, three failures kill it, and damage taken at 0 HP is a failure
  // (two on a Critical Hit). The engine sends `alive`, `dead` and the `stable` condition, and
  // logs every death save and every failure a hit causes; the running tally is read from those
  // lines. `resets` are [log id, name] pairs where a hero became Stable (Spare the Dying).
  function deathSaveTally(log, names, resets = []) {
    const order = [...new Set(names.map(String))].sort((a, b) => b.length - a.length);
    const tally = {}, notes = {};
    const resetAt = new Map();
    for (const [id, name] of resets) resetAt.set(id, [...(resetAt.get(id) || []), name]);
    const zero = n => { tally[n] = { saves: 0, fails: 0 }; };
    order.forEach(zero);
    for (const e of log || []) {
      const text = String(e?.text || '');
      const name = order.find(n => text.startsWith(`${n}:`) || text.startsWith(`${n} `));
      if (name) {
        const t = tally[name];
        let kind = null;
        if (text.startsWith(`${name} falls unconscious`) || text.startsWith(`${name} regains `) || text.startsWith(`${name} falls dead`)) zero(name);
        else if (text.startsWith(`${name}: death save `)) { t.saves += 1; kind = /d20\(20\)/.test(text) ? 'twenty' : 'save'; }
        else if (text.startsWith(`${name}: death fail `)) { t.fails += /\(2 failures\)/.test(text) ? 2 : 1; kind = 'fail'; }
        else if (text.startsWith(`${name} takes damage while unconscious`)) { t.fails += 1; kind = 'hit'; }
        else if (text.startsWith(`${name} takes a critical hit: 2 death-save failures`)) { t.fails += 2; kind = 'hit'; }
        if (kind) {
          notes[e.id] = { name, kind, saves: Math.min(3, t.saves), fails: Math.min(3, t.fails) };
          if (kind === 'twenty' || t.saves >= 3 || t.fails >= 3) zero(name);
        }
      }
      for (const n of resetAt.get(e?.id) || []) zero(n);
    }
    return { tally, notes };
  }

  function deathSaveNote(note) {
    if (!note) return '';
    if (note.kind === 'twenty') return 'A natural 20: back on their feet with 1 HP.';
    if (note.fails >= 3) return 'Three failures: dead.';
    if (note.saves >= 3) return 'Three successes: Stable.';
    return `Death saves: ${note.saves} ${note.saves === 1 ? 'success' : 'successes'}, ${note.fails} ${note.fails === 1 ? 'failure' : 'failures'} (of 3).`;
  }

  // Sanctuary (SRD 5.2.1) ends when the warded creature makes an attack roll, casts a spell or
  // deals damage. The engine does not log the ending, but every action record carries the
  // before and after marks, so the end is read from them (and the reason from the action).
  function wardEndNotes(timeline, nameOfId) {
    const out = [];
    for (const rec of timeline || []) {
      if (!rec?.before?.units || !rec?.after?.units) continue;
      const before = new Map(rec.before.units.map(u => [u.id, u]));
      for (const u of rec.after.units) {
        const b = before.get(u.id);
        if (!b || !(b.marks || []).includes('sanctuary') || (u.marks || []).includes('sanctuary') || u.dead) continue;
        const name = nameOfId(u.id);
        const kind = String(rec.kind || '');
        const why = rec.source_id !== u.id ? ''
          : kind === 'spell' ? `${name} cast a spell`
            : /attack|cleave/.test(kind) ? `${name} made an attack roll`
              : `${name} dealt damage`;
        out.push({ id: `ward-end-${rec.id}-${u.id}`, before: Number(rec.before.log_id) || 0, after: Number(rec.after.log_id) || 0, unit: u.id, name, why: why ? why.slice(name.length + 1) : '',
          text: why ? `Sanctuary on ${name} ends: ${why}.` : `Sanctuary on ${name} ends.` });
      }
    }
    return out;
  }

  // The engine's Sanctuary save line: "<attacker> makes|fails the Wisdom save against
  // Sanctuary on <warded> (<total> vs DC <dc>). The attack proceeds|is lost."
  const WARD_SAVE = /^(.+) (makes|fails) the Wisdom save against Sanctuary on (.+) \((-?\d+) vs DC (\d+)\)\./;

  // Board cues for one action record: who resisted the ward or was turned away, whose ward
  // ended, and which hit cost a dying hero a death save. Shown like the OPPORTUNITY tag.
  function recordCues(rec, log, units) {
    const lo = Number(rec?.before?.log_id) || 0, hi = Number(rec?.after?.log_id) || 0;
    const byName = new Map((units || []).map(u => [String(u.name), u]));
    const at = id => (rec.after?.units || []).find(u => u.id === id) || (units || []).find(u => u.id === id);
    const cue = (unit, text, subline, tone, n) => {
      const p = at(unit.id);
      if (!p) return null;
      return { id: 950000 + (Number(rec.id) || 0) * 20 + n, type: 'attack', style: 'touch', variant: 'cue', outcome: 'miss', amount: 0,
        text, subline, tone, source_id: unit.id, target_id: unit.id, source: { x: p.x, y: p.y }, target: { x: p.x, y: p.y } };
    };
    const out = [];
    const { notes } = deathSaveTally((log || []).filter(e => e.id <= hi), (units || []).filter(u => u.team === 'heroes').map(u => u.name));
    for (const e of log || []) {
      if (e.id <= lo || e.id > hi) continue;
      const m = WARD_SAVE.exec(String(e.text || ''));
      if (m && byName.has(m[1])) {
        out.push(cue(byName.get(m[1]), m[2] === 'makes' ? 'RESISTS WARD' : 'WARD HOLDS', `WIS ${m[4]} vs DC ${m[5]}`, m[2] === 'makes' ? '#ffb46a' : '#e6dcff', out.length));
      }
      const note = notes[e.id];
      if (note?.kind === 'hit' && byName.has(note.name)) {
        out.push(cue(byName.get(note.name), note.fails >= 3 ? 'DEAD' : 'DEATH SAVE FAILED', note.fails >= 3 ? 'THREE FAILURES' : `${note.fails} OF 3 FAILURES`, '#ff6a58', out.length));
      }
    }
    for (const w of wardEndNotes([rec], id => (units || []).find(u => u.id === id)?.name || id)) {
      const u = (units || []).find(x => x.id === w.unit);
      if (u) out.push(cue(u, 'SANCTUARY ENDS', w.why ? w.why.toUpperCase() : '', '#e6dcff', out.length));
    }
    return out.filter(Boolean);
  }

  // Per-encounter memory of what the timeline told us (it keeps only its last 64 records).
  // var, like directedTurn below: render() may run before these lines during start-up.
  var derived = { encounter: null, wardEnds: new Map(), stable: new Map() };
  function noteTimeline(data) {
    if (!data) return;
    if (derived.encounter !== data.encounter_id) {
      derived.encounter = data.encounter_id; derived.wardEnds.clear(); derived.stable.clear();
    }
    const nameOfId = id => (data.units || []).find(u => u.id === id)?.name || id;
    for (const w of wardEndNotes(data.timeline, nameOfId)) derived.wardEnds.set(w.id, w);
    for (const rec of data.timeline || []) {
      const before = new Map((rec.before?.units || []).map(u => [u.id, u]));
      for (const u of rec.after?.units || []) {
        const b = before.get(u.id);
        if (b && !(b.conditions || []).includes('stable') && (u.conditions || []).includes('stable')) {
          derived.stable.set(`${rec.id}:${u.id}`, [Number(rec.after.log_id) || 0, nameOfId(u.id)]);
        }
      }
    }
  }

  var vitalsCache = { state: null, value: null };
  function vitals() {
    if (vitalsCache.state === state) return vitalsCache.value;
    const heroes = (state?.units || []).filter(u => u.team === 'heroes');
    const value = deathSaveTally(state?.log, heroes.map(u => u.name), [...derived.stable.values()]);
    vitalsCache = { state, value };
    return value;
  }
  function vitalOf(unit) {
    if (!unit || unit.team !== 'heroes' || unit.alive !== false) return null;
    const conds = unit.conditions || [];
    if (unit.dead || conds.includes('dead')) return { state: 'dead' };
    if (conds.includes('stable')) return { state: 'stable' };
    const t = vitals().tally[unit.name] || { saves: 0, fails: 0 };
    return { state: 'dying', saves: Math.min(2, t.saves), fails: Math.min(2, t.fails) };
  }
  function vitalHtml(unit) {
    const v = vitalOf(unit);
    if (!v) return '';
    if (v.state !== 'dying') return `<span class="vital vital-${v.state}">${v.state === 'stable' ? 'Stable' : 'Dead'}</span>`;
    const pips = (n, cls) => [0, 1, 2].map(i => `<i class="pip ${cls}${i < n ? ' on' : ''}"></i>`).join('');
    return `<span class="vital vital-dying">Dying <span class="pips" title="Death saves: ${v.saves} successes">${pips(v.saves, 'save')}</span><span class="pips" title="Death saves: ${v.fails} failures">${pips(v.fails, 'fail')}</span></span>`;
  }

  // --- 3D hover and the floating tooltip -----------------------------------------
  function handleSceneHover(info) {
    const tip = $('cursor-tooltip');
    if (!info || !state || playing) {
      tip.hidden = true;
      viewer?.clearHoverPreview?.();
      return;
    }
    const { x, y, unitId, clientX, clientY } = info;
    const cellUnits = (state.units || []).filter(u => atCell(u, x, y) && (u.alive !== false || u.team === 'heroes'));
    const hoveredUnit = (unitId ? targets().find(u => u.id === unitId) : null)
      || cellUnits.find(u => u.alive !== false)
      || cellUnits[0]
      || targets().find(u => atCell(u, x, y) && u.alive !== false);
    const coLocated = cellUnits.filter(u => u.id !== hoveredUnit?.id);
    const actor = activeUnit();
    const cur = currentActions();
    const moves = movesTo(x, y);
    const selfHover = Boolean(actor && isSelfOnlyGroup(cur))
      && (hoveredUnit?.id === actor.id || coLocated.some(u => u.id === actor.id) || atCell(actor, x, y));
    const selfAct = selfHover ? ((armed && cur.find(a => a.id === armed.id)) || (cur.length === 1 ? cur[0] : null)) : null;
    const areaHoverAct = isMapAimedAreaGroup(cur) ? matchAreaActionForCell(cur, x, y, actor) : null;
    const matchingAct = moves.length ? cheapestMove(moves)
      : selfAct
      || areaHoverAct
      || cur.find(a => targetsCell(a, x, y) || (hoveredUnit && targetsUnit(a, hoveredUnit)))
      || cur.find(a => coLocated.some(u => targetsUnit(a, u)));
    let pathCells = null, pathColor = '#6af7df', pathDotColor = '#a8fff0', arcFrom = null, arcTo = null, arcColor = '#ffd478', hoverColor = '#ffe194', areaCells = null, areaColor = '#ff7a3d';
    if (matchingAct && actor) {
      if (matchingAct.kind === 'move') {
        const provokes = moveProvokers(matchingAct).length > 0;
        hoverColor = provokes ? '#ff744d' : '#5be2ca';
        pathColor = provokes ? '#ff744d' : '#6af7df';
        pathDotColor = provokes ? '#ffc2ae' : '#a8fff0';
        pathCells = Array.isArray(matchingAct.path) ? matchingAct.path : null;
      } else if (matchingAct.kind === 'spiritual_weapon_move') {
        hoverColor = '#7cc4ff';
        arcColor = '#7cc4ff';
        const force = (state.forces || []).find(f => f.owner_id === actor.id) || (state.forces || [])[0] || actor;
        arcFrom = { x: force.x, y: force.y };
        arcTo = { x, y };
      } else if (isSelfOnlyAction(matchingAct)) {
        hoverColor = hasWarning(matchingAct) ? '#ff6454' : '#ffd478';
      } else {
        hoverColor = hasWarning(matchingAct) ? '#ff6454' : (matchingAct.kind === 'spell' ? '#c29eff' : '#ff8c6e');
        arcColor = hoverColor;
        arcFrom = { x: actor.x, y: actor.y };
        arcTo = { x: hoveredUnit?.x ?? x, y: hoveredUnit?.y ?? y };
        if (matchingAct.cells?.length) {
          areaCells = matchingAct.cells;
          areaColor = matchingAct.allies?.length ? '#ff4a38' : '#ff7a3d';
        }
      }
    } else if (state.phase === 'setup' && setupFigure && !['#', 'T'].includes(state.map.tiles[y]?.[x])) {
      hoverColor = '#eec373';
    }
    viewer?.setTacticalPreview?.({ hoverCell: { x, y, color: hoverColor }, pathCells, pathColor, pathDotColor, arcFrom, arcTo, arcColor, areaCells, areaColor });
    if (!hoveredUnit && !matchingAct) { tip.hidden = true; return; }
    const parts = [];
    if (hoveredUnit) {
      const conds = [lifeText(hoveredUnit), ...conditionLabels(hoveredUnit)].filter(Boolean).join(', ');
      parts.push(`<div class="tt-head"><span>${escape(hoveredUnit.name)}</span><span class="tt-coord">${escape(cellName(x, y))}</span></div>`);
      if (isMonsterHidden(hoveredUnit)) {
        const w = monsterHealthWord(hoveredUnit);
        parts.push(`<div class="tt-sub"><b class="health-word ${monsterHealthClass(w)}">${escape(w)}</b>${conds ? ` · ${escape(conds)}` : ''}</div>`);
      } else {
        parts.push(`<div class="tt-sub">HP <b>${escape(hoveredUnit.hp)}/${escape(hoveredUnit.max_hp)}</b>${hoveredUnit.ac ? ` · AC <b>${escape(hoveredUnit.ac)}</b>` : ''}${conds ? ` · ${escape(conds)}` : ''}</div>`);
      }
      for (const other of coLocated) {
        const oLife = lifeText(other) || 'Standing';
        if (isMonsterHidden(other)) {
          const ow = monsterHealthWord(other);
          parts.push(`<div class="tt-sub">+ ${escape(other.name)} · <b class="health-word ${monsterHealthClass(ow)}">${escape(ow)}</b></div>`);
        } else {
          parts.push(`<div class="tt-sub">+ ${escape(other.name)} · HP <b>${escape(other.hp)}/${escape(other.max_hp)}</b> · ${escape(oLife)}</div>`);
        }
      }
    } else {
      parts.push(`<div class="tt-head"><span>Floor</span><span class="tt-coord">${escape(cellName(x, y))}</span></div>`);
    }
    if (matchingAct) {
      const rayTag = matchingAct.ray_count ? ` [Ray ${matchingAct.ray_number}/${matchingAct.ray_count}]` : '';
      const text = matchingAct.kind === 'move'
        ? `Move here · ${matchingAct.cost || ''}`
        : matchingAct.kind === 'spiritual_weapon_move'
          ? `Move Spiritual Weapon → ${cellName(x, y)}${matchingAct.cost ? ' · ' + matchingAct.cost : ''}`
          : matchingAct.square_attack
            ? `${matchingAct.label}${hoveredUnit?.invisible_to_heroes ? ` → ${hoveredUnit.name}` : ` → square ${cellName(x, y)}`} · Disadvantage (unseen target)${matchingAct.cost ? ' · ' + matchingAct.cost : ''}`
            : `${matchingAct.label}${rayTag}${matchingAct.cost ? ' · ' + matchingAct.cost : ''}`;
      const warns = actionWarnings(matchingAct);
      const actCls = warns.length ? 'warn' : (matchingAct.kind !== 'move' && matchingAct.kind !== 'spiritual_weapon_move' ? 'attack' : '');
      parts.push(`<div class="tt-action ${actCls}">${escape(text)}</div>`);
      const cov = coverText(matchingAct, hoveredUnit?.id);
      if (cov) parts.push(`<div class="tt-cover">${escape(cov)}</div>`);
      const defs = defenseTags(matchingAct, hoveredUnit?.id);
      if (defs.length) {
        const cls = defs.some(d => d.kind === 'immune') ? 'is-immune' : defs.some(d => d.kind === 'vuln') ? 'is-vuln' : '';
        parts.push(`<div class="tt-defense ${cls}">${escape(defs.map(d => d.text).join(' · '))}</div>`);
      }
      const hits = hitsLabel(matchingAct);
      if (hits) parts.push(`<div class="tt-hits${matchingAct.allies?.length ? ' friendly-fire' : ''}">${escape(hits)}</div>`);
      for (const w of warns) parts.push(`<div class="tt-hits friendly-fire">${escape(w)}</div>`);
    }
    tip.innerHTML = parts.join('');
    tip.style.left = `${Math.max(4, Math.min(window.innerWidth - 290, clientX))}px`;
    tip.style.top = `${Math.max(4, Math.min(window.innerHeight - 110, clientY))}px`;
    tip.hidden = false;
  }

  // --- 3D viewer lifecycle, with recovery after a lost WebGL context ---------------
  function setSceneMode(ready, reason = '') {
    $('lighting-select').hidden = !ready;
    $('board-scroll').classList.toggle('is-fallback', !ready);
    $('scene-viewport').setAttribute('aria-hidden', String(!ready));
    if ($('reset-view-button')) $('reset-view-button').disabled = !ready;
    $('render-status').textContent = ready ? '3D tabletop' : `2D map · ${reason || 'WebGL unavailable'}`;
    renderBoardVisibility();
  }
  function renderBoardVisibility() {
    const layer = $('board-scroll');
    layer.classList.toggle('minimap-on', minimapVisible && !sceneUnavailable);
    $('minimap-toggle').classList.toggle('is-on', minimapVisible || sceneUnavailable);
    $('minimap-toggle').setAttribute('aria-pressed', String(minimapVisible || sceneUnavailable));
  }
  function disposeViewer() {
    const prev = viewer;
    viewer = null;
    resizeObserver?.disconnect();
    try { prev?.dispose?.(); } catch { /* the 2D map must survive a lost context */ }
  }
  const recovering = () => recoveries.some(t => Date.now() - t < RECOVERY_WINDOW_MS);
  // A failure after 3D has worked (a lost context, a renderer error) rebuilds a fresh
  // viewer from the current state after a short pause, at most RECOVERY_LIMIT times a
  // minute; the playable 2D map covers the gap. No WebGL 2 at all falls back for good.
  function sceneFailed(reason, { recoverable = true } = {}) {
    sceneUnavailable = true;
    const now = Date.now();
    recoveries = recoveries.filter(t => now - t < RECOVERY_WINDOW_MS);
    const retry = recoverable && !startupClosed && (recoveryTimer || recoveries.length < RECOVERY_LIMIT);
    setSceneMode(false, retry ? `${reason} · restoring 3D` : reason);
    disposeViewer();
    render();
    if (!retry || recoveryTimer) return;
    recoveries.push(now);
    recoveryTimer = window.setTimeout(() => {
      recoveryTimer = 0;
      if (startupClosed) return;
      sceneUnavailable = false; viewerAttempted = false;
      syncViewer(true);
      render();
    }, RECOVERY_DELAY_MS);
  }

  function applyCameraPreset(preset, focusUnitId = null) {
    activeCamPreset = preset;
    for (const b of document.querySelectorAll('[data-cam]')) {
      b.classList.toggle('is-on', b.dataset.cam === preset);
      b.setAttribute('aria-pressed', String(b.dataset.cam === preset));
    }
    if (viewer && !sceneUnavailable) viewer.setCameraPreset(preset, focusUnitId);
  }

  let storyLayerCovered = false;
  let availableStories = null;
  function isBattleBoardCovered() {
    return startScreenOpen || storyLayerCovered || !($('story-layer')?.hidden ?? true);
  }
  function syncBoardSuspended() {
    const covered = isBattleBoardCovered();
    if (viewer) {
      viewer.setSuspended?.(covered);
      if (!covered && state) {
        syncViewer(true);
        viewer?.setBiome?.(themeFor());
      }
    } else if (!covered && state) {
      syncViewer(true);
      viewer?.setBiome?.(themeFor());
    }
  }

  function ensureViewer() {
    if (!assetsReady || startupClosed || sceneUnavailable || isBattleBoardCovered()) return viewer;
    if (!viewerAttempted) {
      viewerAttempted = true;
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) {
        sceneFailed('WebGL 2 is unavailable', { recoverable: false });
        return null;
      }
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      if (typeof window.EmberScene?.createViewer !== 'function') {
        sceneFailed('3D bundle unavailable', { recoverable: false });
        return null;
      }
      try {
        viewer = window.EmberScene.createViewer({
          container: $('scene-viewport'),
          idleAnimation: $('idle-toggle').checked,
          setting: $('setting-select').value,
          onCell: (x, y, unitId) => {
            if (!state || !Number.isInteger(x) || !Number.isInteger(y)) return;
            if (x < 0 || y < 0 || x >= state.map.width || y >= state.map.height) return;
            focusCell = { x, y };
            activateCell(x, y, unitId);
          },
          onHover: handleSceneHover,
          onCameraChange: () => {},
          onReady: () => { if (!sceneUnavailable && $('scene-viewport').dataset.renderer === 'webgl') setSceneMode(true); },
          onUnavailable: (_message, info) => sceneFailed(info?.lost ? 'WebGL context lost' : 'WebGL unavailable',
            { recoverable: Boolean(info?.lost) || recovering() }),
        });
        if (!viewer || typeof viewer.update !== 'function') throw new Error('Renderer unavailable');
        viewer.setLabelMode?.($('label-select').value);
        viewer.setLighting?.($('lighting-select').value);
        viewer.setAutoCamera?.(followCamEnabled);
        viewer.setActionZoom?.(actionZoom);
        if (sceneUnavailable) { disposeViewer(); return null; }
        resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
          if (isBattleBoardCovered()) return;
          try { viewer?.setSafeArea?.(sceneSafeArea()); viewer?.resize?.(); } catch { sceneFailed('3D rendering interrupted'); }
        }) : null;
        resizeObserver?.observe($('scene-viewport'));
      } catch {
        if (sceneUnavailable) disposeViewer();
        else sceneFailed('3D viewer failed to start', { recoverable: recovering() });
      }
    }
    return viewer;
  }

  function syncViewer(snap = true) {
    if (isBattleBoardCovered()) {
      viewer?.setSuspended?.(true);
      return;
    }
    const v = ensureViewer();
    if (!v || sceneUnavailable || !state) return;
    v.setSuspended?.(false);
    try {
      const shown = { ...state, units: (state.units || []).map(u => { const vital = vitalOf(u); return vital ? { ...u, vital } : u; }) };
      const selected = currentActions();
      const actor = activeUnit();
      const selfSelected = Boolean(actor && isSelfOnlyGroup(selected));
      const aura = selfSelected ? selfReachAura(selected, actor) : null;
      let sceneActions = selfSelected ? selected.map(a => ({ ...a, target_id: actor.id })) : selected;
      if (aura?.targetIds?.length) sceneActions = sceneActions.map(a => ({ ...a, target_ids: aura.targetIds }));
      const basePreview = previewCells();
      const squareOnly = Boolean(
        state.phase === 'setup'
        || (selected.length && (
          isSquareTargetedGroup(selected)
          || isMapAimedAreaGroup(selected)
        ))
      );
      v.update(shown, {
        selectedActions: sceneActions,
        previewCells: basePreview.length ? basePreview : (aura ? aura.cells : (selfSelected ? unitCellsOf(actor) : basePreview)),
        previewColor: basePreview.length ? null : (aura?.color || null),
        previewRim: basePreview.length ? null : (aura?.rim || null),
        previewOpacity: basePreview.length ? null : (aura?.opacity ?? null),
        previewFriendlyFire: Boolean((preview || armed)?.allies?.length),
        squareOnly,
        inspectedId: state.phase === 'setup' ? setupFigure : inspectedId,
        setupFigure: state.phase === 'setup' ? setupFigure : null,
        biome: themeFor(),
        busy, ordered: true, snap,
      });
      if (!sceneUnavailable && $('scene-viewport').dataset.renderer === 'webgl') setSceneMode(true);
    } catch {
      sceneFailed('3D rendering interrupted');
    }
  }
  function themeFor() {
    if (themeManualOverride && selectedTheme !== 'auto') return selectedTheme;
    // On the start screen the board behind the glass previews the selected level's theme.
    if (startScreenOpen && selectedStart) {
      const lv = levelByKey(selectedStart.encounter, selectedStart.preset);
      if (lv?.preset.theme) return lv.preset.theme;
    }
    const sceneTheme = state?.map?.scene?.theme || null;
    const encTheme = state?.theme || state?.level?.theme || null;
    if (sceneTheme && (!encTheme || encTheme === 'caverns')) return sceneTheme;
    return encTheme || sceneTheme || null;
  }

  // --- Dice tray: only the server's draws ------------------------------------------------
  const unitName = id => state?.units.find(u => u.id === id)?.name || state?.setup?.roster?.find(u => u.id === id)?.name || id || '';
  const HEALING_SPELLS = new Set(['cure_wounds', 'healing_word', 'mass_healing_word']);
  function tagText(tag, record) {
    const t = String(tag || 'roll');
    const spell = record?.kind === 'spell' ? String(record.descriptor || '').split(':')[1] : null;
    if (t === 'spells.cure_wounds' && HEALING_SPELLS.has(spell)) return `${niceName(spell)} healing`;
    if (record?.kind === 'lands_aid' && t === 'lands_aid_heal') return "Land's Aid healing";
    if (t === 'death_saving_throw') return 'Death save';
    if (t === 'savage_attacker') return 'Savage Attacker';
    if (t.startsWith('spells.')) return `${niceName(t.slice(7))} damage`;
    if (/saving_throw/.test(t)) return `${t.split('_')[0].toUpperCase().slice(0, 3)} save`;
    if (t.startsWith('fn:')) return 'roll';
    return t.replace(/^dice roll for /i, '').replace(/_/g, ' ').replace(/^Melee Spell Attack: |^Ranged Spell Attack: /, 'attack · ');
  }
  function filterDisplayDraws(draws, record) {
    if (!Array.isArray(draws) || !draws.length) return [];
    // If a single attack record missed completely, hide unapplied pre-rolled damage dice.
    if (record && Array.isArray(record.effects) && record.effects.length > 0 && record.effects.every(e => e.outcome === 'miss')) {
      const noDmg = draws.filter(d => !/damage/i.test(String(d.tag || '')));
      if (noDmg.length) return noDmg;
    }
    return draws;
  }
  function renderDiceDraws(draws = [], contextText = '', forceSpin = false, record = null) {
    const shownDraws = filterDisplayDraws(draws, record);
    $('dice-context').textContent = contextText || 'Dice';
    diceArena.setDraws(shownDraws, forceSpin);
    const strip = $('dice-strip');
    if (!shownDraws.length) { strip.innerHTML = '<span class="map-tag">No dice in this step.</span>'; return; }
    strip.innerHTML = shownDraws.slice(0, 10).map(d => {
      const vals = Array.isArray(d.v) ? d.v : [d.v];
      const kept = keptValue(d);
      const sides = Number(d.sides) || 20;
      const check = sides === 20 && isCheckDraw(d);
      const modeTxt = d.mode === 'a' ? `d${sides} adv (${vals.join(', ')})` : d.mode === 'd' ? `d${sides} dis (${vals.join(', ')})` : `d${sides}`;
      const who = unitName(d.who);
      return `<span class="die-chip-mini ${check && kept === 20 ? 'crit' : check && kept === 1 ? 'fumble' : ''}"><b>${escape(kept)}</b><span>${escape(modeTxt)} · ${escape(who ? who + ' · ' : '')}${escape(tagText(d.tag, record))}</span></span>`;
    }).join('');
  }
  function recordLabel(rec) {
    const who = unitName(rec.source_id);
    const desc = String(rec.descriptor || '');
    const parts = desc.split(':');
    if (rec.kind === 'move') return `${who} moves`;
    if (parts[0] === 'attack') return `${who}: ${niceName(parts[1])}${rec.opportunity ? ' (opportunity attack)' : ''}`;
    if (parts[0] === 'spell') return `${who} casts ${niceName(parts[1])}`;
    if (state.replay_version >= 32 && parts[1] && ['npc_area_ability', 'npc_teleport'].includes(parts[0])) {
      return `${who}: ${niceName(parts[1])}`;
    }
    return `${who}: ${niceName(rec.kind)}`;
  }
  function showLatestDice() {
    if (!state) return;
    if (state.phase === 'setup') { lastCombatDice = null; renderDiceDraws([], 'Initiative is rolled at Start'); return; }
    const records = (state.timeline || []).filter(r => (r.draws || []).length);
    const last = records[records.length - 1];
    if (last) {
      const rnd = (Number(last.before?.round ?? state.round) || 0) + 1;
      const ctx = `Round ${rnd} · ${recordLabel(last)}`;
      const rec = state.replay_version >= 32 ? last : null;
      lastCombatDice = { encounterId: state.encounter_id, draws: last.draws, context: ctx, record: rec };
      renderDiceDraws(last.draws, ctx, false, rec);
      return;
    }
    if (lastCombatDice && lastCombatDice.encounterId === state.encounter_id && lastCombatDice.draws?.length) {
      renderDiceDraws(lastCombatDice.draws, lastCombatDice.context, false, lastCombatDice.record);
      return;
    }
    renderDiceDraws(state.initiative_draws || [], 'Initiative');
  }
  function summarizeCombatResult(rec, data) {
    if (!rec || rec.kind === 'move') return null;
    const units = data?.units || state?.units || [];
    const byId = new Map(units.map(u => [u.id, u]));
    const who = byId.get(rec.source_id)?.name || unitName(rec.source_id);
    const effects = Array.isArray(rec.effects) ? rec.effects : [];
    const hitEffects = effects.filter(e => e.outcome === 'hit' && Number(e.amount) > 0 && e.target_id && e.target_id !== rec.source_id);
    const healEffects = effects.filter(e => e.outcome === 'heal' && Number(e.amount) > 0);
    const missEffects = effects.filter(e => e.outcome === 'miss' && e.target_id && e.target_id !== rec.source_id);
    const tone = byId.get(rec.source_id)?.team === 'monsters' ? 'enemy' : 'hero';
    if (hitEffects.length) {
      const byTarget = new Map();
      let anyCrit = false;
      for (const e of hitEffects) {
        if (e.critical) anyCrit = true;
        byTarget.set(e.target_id, (byTarget.get(e.target_id) || 0) + (Number(e.amount) || 0));
      }
      const bits = [...byTarget.entries()].slice(0, 3).map(([tid, amt]) => `${byId.get(tid)?.name || unitName(tid)}, ${amt} damage`);
      const extra = byTarget.size > 3 ? ` (+${byTarget.size - 3} more)` : '';
      const verb = rec.kind === 'spell' ? `casts ${niceName(String(rec.descriptor || '').split(':')[1] || 'spell')} →` : (anyCrit ? 'crits' : 'hits');
      return { text: `${who} ${verb} ${bits.join(' · ')}${extra}`, tone: anyCrit ? 'crit' : tone };
    }
    if (healEffects.length) {
      const byTarget = new Map();
      for (const e of healEffects) byTarget.set(e.target_id || rec.source_id, (byTarget.get(e.target_id || rec.source_id) || 0) + (Number(e.amount) || 0));
      const bits = [...byTarget.entries()].slice(0, 3).map(([tid, amt]) => `${byId.get(tid)?.name || unitName(tid)} +${amt} HP`);
      return { text: `${who} heals ${bits.join(' · ')}`, tone: 'heal' };
    }
    if (missEffects.length) {
      const tName = byId.get(missEffects[0].target_id)?.name || unitName(missEffects[0].target_id);
      return { text: `${who} misses ${tName}`, tone: 'miss' };
    }
    // Check fresh log lines for non-damage spells/saves (e.g. Turn Undead, Hex, Bless, Find Steed)
    const lo = Number(rec.before?.log_id) || 0, hi = Number(rec.after?.log_id) || 0;
    const lines = (data?.log || []).filter(e => e.id > lo && e.id <= hi && e.tone !== 'turn');
    if (lines.length) {
      const best = lines.find(l => /\bhits\b|\bmisses\b|\bdamage\b|\bheals?\b|\bregains\b|\bturned\b|\bfails\b|\bsummon/i.test(l.text)) || lines[0];
      const clean = String(best.text || '').replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      if (clean) return { text: clean.length > 96 ? `${clean.slice(0, 95)}…` : clean, tone };
    }
    return null;
  }
  function showBoardResultToast(summary) {
    const el = $('board-result-toast');
    if (!el) return;
    if (boardResultTimer) { window.clearTimeout(boardResultTimer); boardResultTimer = null; }
    if (!summary || !summary.text) { el.hidden = true; el.textContent = ''; return; }
    el.textContent = summary.text;
    el.dataset.tone = summary.tone || 'hero';
    el.hidden = false;
    boardResultTimer = window.setTimeout(() => { el.hidden = true; boardResultTimer = null; }, 5600);
  }

  // --- The 2D map (the playable fallback, or an inset next to the 3D view) ----------------
  let flatAction = null;

  function flatActionMarkup(record) {
    if (!record) return '';
    const effects = record.effects || [];
    const area = effects.find(e => e.area?.cells)?.area.cells || [];
    const tiles = area.map(([x, y]) => `<rect class="flat-effect-area" x="${x}" y="${y}" width="1" height="1"/>`);
    const path = (record.moves || []).filter(m => m.path.length > 1).map(m => {
      const points = m.path.map(([x, y]) => `${x + 0.5},${y + 0.5}`).join(' ');
      return `<polyline class="flat-effect-path" points="${points}"/>`;
    });
    const rings = effects.filter(e => Number.isFinite(e.target?.x) && Number.isFinite(e.target?.y)).slice(0, 12).map(e => {
      const x = e.target.x + 0.5, y = e.target.y + 0.5;
      const amount = Number(e.amount) || 0;
      const label = String(e.text || '').trim() || (e.outcome === 'heal' ? `+${amount}` : e.outcome === 'miss' ? 'Miss' : amount ? `−${amount}` : '');
      const tone = e.outcome === 'heal' ? ' heal' : e.outcome === 'miss' ? ' miss' : '';
      return `<g class="flat-effect-ring${tone}"><circle cx="${x}" cy="${y}" r=".44"/>${label ? `<text x="${x}" y="${y - .47}">${escape(label)}</text>` : ''}</g>`;
    });
    return `<g class="flat-action" pointer-events="none" aria-hidden="true">${tiles.join('')}${path.join('')}${rings.join('')}</g>`;
  }

  // The keyboard map doubles as a compact minimap and as the playable board
  // on a device with no WebGL. Use the same materials, facing and cast atlas.
  let flatFrame = 0;
  function fitFlatBoard() {
    if (!sceneUnavailable || flatFrame) return;
    flatFrame = requestAnimationFrame(() => {
      flatFrame = 0;
      if (!state?.map || !sceneUnavailable || isBattleBoardCovered()) return;
      const layer = $('board-scroll');
      const area = sceneSafeArea();
      const bounds = layer.getBoundingClientRect();
      const mobile = isMobileViewport();
      const left = area.left;
      const right = mobile || !rightDrawerOpen ? area.right : bounds.width - $('right-drawer').offsetWidth - 12;
      const bottom = area.bottom;
      const gutter = mobile ? 7 : 16;
      const size = Math.max(1, Math.min(
        (right - left - 2 * gutter) / state.map.width,
        (bottom - area.top - 2 * gutter) / state.map.height,
      ));
      const w = size * state.map.width, h = size * state.map.height;
      layer.style.setProperty('--map-x', (left + (right - left - w) / 2) + 'px');
      layer.style.setProperty('--map-y', (area.top + (bottom - area.top - h) / 2) + 'px');
      layer.style.setProperty('--map-w', w + 'px');
      layer.style.setProperty('--map-h', h + 'px');
    });
  }

  // Paint only outside the board. The surround has its own layer so a hover
  // or a new turn does not rebuild the gallery, trees or candles.
  function flatBorderArt(width, height, theme, study, propCell) {
    const pieces = [];
    let seed = 997 * width + 109 * height;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const at = (id, x, y, scale = 1, angle = 0) => {
      pieces.push(`<use href="#rim-${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`);
    };
    function prop(kind, x, y, size, angle) {
      const cell = propCell?.(kind, 's');
      if (!cell) return;
      pieces.push(`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
        <ellipse rx=".42" ry=".34" cy=".09" fill="url(#rim-shade)"/>
        <svg x="-.5" y="-.5" width="1" height="1" viewBox="${cell[0] * 160} ${cell[1] * 160} 160 160" overflow="hidden"><use href="#flat-prop-sheet"/></svg></g>`);
    }
    const snowy = theme === 'winter' || theme === 'frost';
    const wild = snowy || theme === 'woodland' || theme === 'caverns';
    if (study) {
      for (const x of [-1.23, width + 1.23]) {
        for (const y of [-0.24, height + 0.24]) at('candle', x, y, 0.96 + random() * 0.17);
      }
    } else if (wild) {
      const cave = theme === 'caverns';
      for (let ring = 0; ring < 3; ring++) {
        const d = 5.45 - ring * 2.06;
        // A belt of trees or mineral outcrops with a gap at the inner edge.
        function scatter(x, y) {
          const size = (cave ? 1.5 : 2.65) + random() * (ring === 2 ? 0.76 : 2.8);
          if (cave && random() > .73) at('pool', x, y, .88);
          const kind = cave ? 'ore_vein' : snowy ? 'pine' : 'tree' + Math.floor(random() * 4);
          prop(kind, x, y, size, Math.round(random() * 360));
        }
        for (let y = -d; y <= height + d; y += 1.65 + random() * 1.22) {
          scatter(-d - random() * .85, y);
          scatter(width + d + random() * .85, y + random());
        }
        for (let x = -d + 1; x <= width + d - 1; x += 1.66 + random() * 1.1) {
          scatter(x, -d - random() * .85);
          scatter(x + random(), height + d + random() * .85);
        }
      }
    } else {
      const glass = theme === 'sanctum' || theme === 'reliquary';
      const forge = theme === 'crucible' || theme === 'forged_hall';
      const bays = Math.max(1, Math.round(height / 4));
      const span = height / bays;
      for (const x of [-2.4, width + 2.4]) {
        for (let i = 0; i < bays; i++) {
          const y = span * (i + .5);
          at('pool', x, y, 1.05);
          if (glass) at('rose', x, y, Math.min(.86, span * .19));
          else prop(forge ? 'kiln' : 'brazier', x, y, 2.3, 0);
        }
        for (let i = 0; i <= bays; i++) prop('pillar', x, span * i - .22, 2.45, 0);
      }
      for (const y of [-2.15, height + 1.85]) {
        for (let i = 0; i < 4; i++) {
          const x = width * (i + .5) / 4;
          at('pool', x, y, .74);
          prop('brazier', x, y, 1.84, 0);
        }
      }
    }
    return pieces.join('');
  }

  function paintFlatBorder(map, theme) {
    const frame = $('map-surround');
    const study = $('setting-select').value === 'study';
    const key = [map.width, map.height, theme, study].join('/');
    if (frame.dataset.scene === key) return;
    frame.dataset.scene = key;
    $('board-scroll').dataset.rim = study ? 'study' : theme;
    frame.setAttribute('viewBox', `0 0 ${map.width} ${map.height}`);
    frame.querySelector('.rim-art').innerHTML = flatBorderArt(map.width, map.height, theme, study, window.EmberScene?.propCell);
  }

  function flatScenery(map, terrain) {
    const version = encodeURIComponent(document.documentElement.dataset.release || 'dev');
    const art = [], rugs = [];
    function sprite(kind, x, y, w = 1, h = 1, facing = 's') {
      const cell = window.EmberScene?.propCell?.(kind, facing);
      if (!cell) return;
      const k = kind === 'rug' ? 1.65 : kind.startsWith('tree') || kind === 'pine' ? 1.8 : 1.45;
      (kind === 'rug' ? rugs : art).push(`<svg x="${x + w * (1 - k) / 2}" y="${y + h * (1 - k) / 2}" width="${w * k}" height="${h * k}"
        viewBox="${cell[0] * 160} ${cell[1] * 160} 160 160" overflow="hidden" preserveAspectRatio="none"><use href="#flat-prop-sheet"/></svg>`);
    }
    const snowy = ['winter', 'frost'].includes(terrain?.theme);
    for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
      if (map.tiles[y]?.[x] === 'T') sprite(snowy ? 'pine' : 'tree' + (x * 7 + y * 5) % 4, x, y);
    }
    for (const p of map.scene?.props || []) {
      if (window.EmberScene?.objectForProp?.(p, state.objects)?.destroyed) continue;
      sprite(p.kind, p.x, p.y, p.width || 1, p.depth || 1, p.facing);
    }
    return `<defs>
      <image id="flat-prop-sheet" href="./ui/props.webp?v=${version}" width="1280" height="1600"/>
      <pattern id="flat-ground" patternUnits="userSpaceOnUse" width="4" height="4">
        <rect width="4" height="4" fill="#534d3f"/>
        ${terrain?.src ? `<image href="${escape(terrain.src)}" width="4" height="4"/>` : ''}
      </pattern>
    </defs>${rugs.join('')}${art.join('')}`;
  }

  function mapPortrait(unit, cx, cy, size) {
    const cell = window.EmberScene?.portraitCell?.(unit);
    if (!cell) return '';
    return `<g transform="translate(${cx} ${cy}) scale(${size})" clip-path="url(#token-crop)" pointer-events="none">
      <svg x="-.385" y="-.385" width=".77" height=".77" viewBox="${cell[0] * 160} ${cell[1] * 160} 160 160">
        <use href="#miniature-atlas"/>
      </svg></g>`;
  }

  function renderBoard(skipScene = false) {
    if (!state?.map) return;
    const sensed = state.divine_sense;
    const readout = $('divine-sense-readout');
    readout.hidden = !sensed;
    if (sensed) {
      const creatures = sensed.creatures.map(c => `${niceName(c.type)} at ${cellName(c.x, c.y)}`);
      const sites = sensed.sites.map(s => `A ${s} place or object is within range`);
      readout.textContent = ['Divine Sense', ...creatures, ...sites].join(' · ');
      if (!creatures.length && !sites.length) readout.textContent += ' · Nothing sensed';
    } else {
      readout.textContent = '';
    }
    const map = state.map, legal = currentActions();
    const board = $('battlefield');
    const illustrated = sceneUnavailable || minimapVisible;
    const terrain = illustrated ? window.EmberScene?.flatTerrain?.(map, themeFor()) : null;
    const chasm = new Set((map.scene?.chasm || []).map(([x, y]) => `${x},${y}`));
    const cells = [], base = [];
    if (illustrated) {
      board.dataset.theme = terrain?.theme || 'stone';
      if (sceneUnavailable) paintFlatBorder(map, board.dataset.theme);
      base.push(`<rect width="${map.width}" height="${map.height}" fill="url(#flat-ground)"/>`);
    }
    previewSet = new Set(previewCells().map(c => c.join(',')));
    const entangleSet = new Set(), fogSet = new Set();
    for (const z of state.zones || []) {
      const set = z?.kind === 'entangle' ? entangleSet : z?.kind === 'fog_cloud' ? fogSet : null;
      if (set) for (const [x, y] of z.cells || []) set.add(`${x},${y}`);
    }
    const setup = state.phase === 'setup';
    const actor = activeUnit();
    const selfSelected = !setup && Boolean(actor && isSelfOnlyGroup(legal));
    const aura = selfSelected ? selfReachAura(legal, actor) : null;
    if (!previewSet.size && aura?.cells?.length) previewSet = new Set(aura.cells.map(c => c.join(',')));
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const ch = map.tiles[y]?.[x] || '.';
        const wall = ch === '#' || ch === 'T';
        const cls = chasm.has(`${x},${y}`) ? 'cell-wall cell-pit' : ch === 'T' ? 'cell-wall cell-tree' : wall ? 'cell-wall'
          : ch === 'D' ? 'cell-floor cell-dark' : ch === 'd' ? 'cell-floor cell-dim' : 'cell-floor';
        base.push(`<rect class="${cls}" x="${x}" y="${y}" width="1" height="1"/>`);
        if (wall) continue;
        if (fogSet.has(`${x},${y}`)) base.push(`<rect class="cell-fog" x="${x}" y="${y}" width="1" height="1"/>`);
        if (entangleSet.has(`${x},${y}`)) base.push(`<rect class="cell-entangle" x="${x}" y="${y}" width="1" height="1"/>`);
        const isSelfTile = selfSelected && atCell(actor, x, y);
        let isLeg = legal.some(a => isTargeted(a, x, y)) || isSelfTile;
        if (setup && setupFigure && placementFits(setupFigure, x, y)) isLeg = true;
        const isAtk = !setup && isLeg && legal[0]?.kind !== 'move';
        const tab = focusCell.x === x && focusCell.y === y ? 0 : -1;
        const unit = targets().find(u => atCell(u, x, y) && u.alive !== false);
        const move = !setup && isLeg && !isAtk ? cheapestMove(movesTo(x, y)) : null;
        const oaTag = move && moveProvokers(move).length ? ', provokes opportunity attack' : '';
        const entTag = entangleSet.has(`${x},${y}`) ? ', difficult terrain (Entangle)' : '';
        const fogTag = fogSet.has(`${x},${y}`) ? ', Fog Cloud' : '';
        const label = `${cellName(x, y)}${unit ? ', ' + unit.name : ''}${entTag}${fogTag}${move ? `, move here (${move.cost || ''}${oaTag})` : isSelfTile ? `, use ${legal[0]?.label || 'action'}` : isLeg ? (setup ? ', place here' : ', target') : ''}`;
        cells.push(`<g class="tile${isLeg ? ' is-legal' : ''}${isAtk ? ' target-tile' : ''}${isSelfTile ? ' self-tile' : ''}${previewSet.has(x + ',' + y) ? ' is-preview' : ''}" data-x="${x}" data-y="${y}" role="button" tabindex="${tab}" aria-label="${escape(label)}"><rect class="tile-face" x="${x}" y="${y}" width="1" height="1"/><rect class="focus-ring" x="${x + 0.05}" y="${y + 0.05}" width=".9" height=".9"/></g>`);
      }
    }
    const livingCells = new Set();
    for (const u of state.units || []) {
      if (u.alive !== false) for (const [cx, cy] of unitCellsOf(u)) livingCells.add(`${cx},${cy}`);
    }
    const sortedUnits = [...(state.units || [])]
      .filter(u => u.alive !== false || u.team === 'heroes' || !unitCellsOf(u).some(([cx, cy]) => livingCells.has(`${cx},${cy}`)))
      .sort((a, b) => (a.alive === false ? 0 : 1) - (b.alive === false ? 0 : 1));
    const unitTokens = sortedUnits.map(u => {
      const cells = unitCellsOf(u);
      const xs = cells.map(([x]) => x), ys = cells.map(([, y]) => y);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const sz = Math.max(1, maxX - minX + 1, maxY - minY + 1);
      const cx = (minX + maxX + 1) * 0.5, cy = (minY + maxY + 1) * 0.5, life = lifeText(u), inv = invisibleTag(u);
      const words = String(u.name || u.id).split(/[\s_-]+/).filter(Boolean);
      const initial = escape(words.length > 1
        ? words.map(w => (/^\d+$/.test(w) ? w : w[0].toUpperCase())).join('').slice(0, 3)
        : words.join('').slice(0, 2));
      const marks = state.replay_version >= 32 ? conditionLabels(u) : [];
      const mark = marks.length ? `<circle class="flat-status" cx="${cx + .33 * sz}" cy="${cy - .29 * sz}" r=".13"><title>${escape(marks.join(' · '))}</title></circle>` : '';
      const hpAria = isMonsterHidden(u) ? monsterHealthWord(u) : `${u.hp}/${u.max_hp} HP`;
      const bust = sceneUnavailable && !isInvisibleAny(u) ? mapPortrait(u, cx, cy, sz) : '';
      return `<g class="token ${u.team === 'heroes' ? 'hero' : 'monster'}${u.alive ? '' : ' down'}${isInvisibleAny(u) ? ' invisible-heard' : ''}${u.id === state.turn_id ? ' active' : ''}" data-unit="${escape(u.id)}" role="button" aria-label="${escape(`${u.name}, ${hpAria}${inv ? ', ' + inv : ''}${life ? ', ' + life : ''}${marks.length ? ', ' + marks.join(', ') : ''}`)}">${marks.length ? `<title>${escape(marks.join(' · '))}</title>` : ''}<circle cx="${cx}" cy="${cy}" r="${((bust ? 0.41 : 0.34) * sz).toFixed(2)}"/>${bust}<text class="${bust ? 'map-initial' : ''}" x="${cx}" y="${cy + (bust ? 0.42 * sz : 0.1)}">${initial}</text>${mark}</g>`;
    }).join('');
    const forces = state.replay_version >= 32 ? (state.forces || []).filter(f => f.kind === 'spiritual_weapon').map(f => {
      const x = f.x + .5, y = f.y + .5;
      return `<g class="flat-force" pointer-events="none" role="img" aria-label="Spiritual Weapon"><title>Spiritual Weapon</title><path d="M${x} ${y - .29} L${x + .22} ${y} L${x} ${y + .29} L${x - .22} ${y} Z"/></g>`;
    }).join('') : '';
    board.setAttribute('viewBox', `0 0 ${map.width} ${map.height}`);
    const art = illustrated ? flatScenery(map, terrain) : '';
    fitFlatBoard();
    board.innerHTML = `<g pointer-events="none">${base.join('')}${art}</g>${cells.join('')}${unitTokens}${forces}${state.replay_version >= 32 ? flatActionMarkup(flatAction) : ''}`;
    if (!skipScene) syncViewer(true);
  }

  // --- Monster AI difficulty preference (Easy=native, Medium=tactical, Hard=tactical_preview)
  const VALID_MONSTER_AI = new Set(['native', 'tactical', 'tactical_preview']);
  let monsterAiPref = (() => {
    try {
      const saved = localStorage.getItem('ff-monster-ai');
      if (VALID_MONSTER_AI.has(saved)) return saved;
    } catch {}
    return 'tactical';
  })();
  function setMonsterAiPref(value) {
    if (!VALID_MONSTER_AI.has(value)) return monsterAiPref;
    monsterAiPref = value;
    try { localStorage.setItem('ff-monster-ai', value); } catch {}
    const startSel = $('start-monster-ai');
    if (startSel) startSel.value = value;
    return monsterAiPref;
  }

  // --- Setup, initiative, rosters and the command deck --------------------------------------
  function configure(placements, monster_control = state.setup.monster_control, monster_ai = (state.setup.monster_ai || 'native')) {
    if (state.phase !== 'setup' || busy) return;
    request('setup', { placements, monster_control, monster_ai });
  }
  const suggestedPlacements = () => state?.setup?.suggested_placements || [];

  function renderSetup() {
    const setup = state?.phase === 'setup';
    $('setup-panel').hidden = !setup;
    $('combat-dock').hidden = setup || state?.phase === 'finished';
    if (!setup) return;
    const roster = state.setup?.roster || [], placements = state.setup?.placements || [];
    $('setup-roster').innerHTML = roster.map(unit => {
      const placed = placements.find(p => p.id === unit.id);
      return `<div class="setup-figure"><button class="setup-select ${setupFigure === unit.id ? 'selected' : ''}" data-figure="${escape(unit.id)}" aria-pressed="${setupFigure === unit.id}" ${busy ? 'disabled' : ''}>${portrait(unit)}<span><span class="roster-title"><span class="roster-title-name">${escape(unit.name)}</span>${heroLevelBadge(unit, 'setup-lv-pill')}</span><small>${escape(nativeClass(unit, unit.team !== 'heroes'))} · ${placed ? escape(cellName(placed.x, placed.y)) : 'not placed'}</small></span></button><button class="setup-remove" data-remove="${escape(unit.id)}" aria-label="Remove ${escape(unit.name)}" ${busy || !placed ? 'disabled' : ''}>×</button></div>`;
    }).join('');
    const level = currentLevel();
    const presets = [...(level?.group.presets || [])];
    if (level && !presets.includes(level.preset)) presets.push(level.preset);
    const select = $('setup-preset');
    const sig = `${level?.group.id}:${presets.map(p => p.id).join()}`;
    if (select.dataset.signature !== sig) {
      select.innerHTML = presets.map(p => `<option value="${escape(p.id)}">${escape(p.name)} · ${escape(isLegacyPreset(level?.group, p) ? 'Classic · ungraded' : p.difficulty)}</option>`).join('');
      select.dataset.signature = sig;
    }
    select.value = state.level?.id || '';
    select.disabled = busy || presets.length < 2;
    $('setup-preset-blurb').textContent = state.level?.blurb || '';
    const inStory = !!storyRun && state.level?.encounter === storyRun.encounter && state.level?.id === storyRun.preset;
    const levelName = state.level?.name || '';
    $('setup-title').textContent = !state.level ? 'Place the figures'
      : inStory && storyRun.title ? storyRun.title
      : levelName.startsWith(state.level.encounter_name) ? levelName : `${state.level.encounter_name}: ${levelName}`;
    $('setup-monster-control').value = state.setup.monster_control;
    $('setup-monster-control').disabled = busy;
    const setupAi = $('setup-monster-ai');
    if (setupAi) {
      setupAi.value = state.setup.monster_ai || 'native';
      setupAi.disabled = busy || state.setup.monster_control === 'manual';
      setupAi.hidden = state.setup.monster_control === 'manual';
    }
    $('setup-suggested').disabled = busy || !suggestedPlacements().length;
    $('start-button').disabled = busy || !state.setup.can_start;
    const sel = roster.find(u => u.id === setupFigure);
    $('setup-status').textContent = sel
      ? `${sel.name} selected: click a highlighted square to place it.`
      : state.setup.can_start
        ? 'Ready. Start rolls initiative.'
        : 'Use the suggested layout, or select a figure above and click a square to place it.';
  }

  function updateInitiativeCues() {
    const list = $('initiative-list');
    const leftBtn = $('init-scroll-left');
    const rightBtn = $('init-scroll-right');
    if (!list || !leftBtn || !rightBtn) return;
    const room = list.scrollWidth - list.clientWidth;
    const left = room > 2 && list.scrollLeft > 2;
    const right = room > 2 && list.scrollLeft < room - 2;
    leftBtn.hidden = !left;
    rightBtn.hidden = !right;
    if (right) {
      const edge = list.getBoundingClientRect().right;
      const hidden = [...list.querySelectorAll('.init-medallion')].filter(el => el.getBoundingClientRect().left >= edge - 18).length;
      const moreEl = $('init-scroll-more');
      if (moreEl) moreEl.textContent = hidden ? `+${hidden}` : '';
    }
  }
  function renderInitiative() {
    if (!state) return;
    $('round-value').textContent = state.phase === 'setup' ? '—' : displayRound();
    const listEl = $('initiative-list');
    if (state.phase === 'setup') {
      listEl.innerHTML = '<span class="loading-label">Deployment</span>';
      updateInitiativeCues();
      return;
    }
    const activeId = activeUnit()?.id || null;
    listEl.innerHTML = state.units.map(u => {
      const act = u.id === activeId, life = lifeText(u), inv = invisibleTag(u);
      const rawBadge = u.initiative_roll ?? u.initiative;
      const badgeVal = rawBadge !== null && rawBadge !== undefined && Number.isFinite(Number(rawBadge))
        ? Math.floor(Number(rawBadge))
        : (u.team === 'heroes' ? '★' : '·');
      const hpAria = isMonsterHidden(u) ? monsterHealthWord(u) : `${u.hp}/${u.max_hp} HP`;
      return `<button class="init-medallion ${u.team === 'monsters' ? 'monster' : ''} ${act ? 'active' : ''} ${!u.alive ? 'fallen' : ''} ${isInvisibleAny(u) ? 'is-invisible' : ''} ${vitalOf(u) ? 'vital-' + vitalOf(u).state : ''}" data-inspect="${escape(u.id)}" data-cam-focus="${escape(u.id)}" ${act ? 'aria-current="true"' : ''} aria-label="${escape(`${u.name}, ${hpAria}${inv ? ', ' + inv : ''}${life ? ', ' + life : ''}${act ? ', acting now' : ''}`)}" title="${escape(u.name)} (${escape(hpAria)}${inv ? ' · ' + escape(inv) : ''})">${portrait(u)}${hpBar(u, 'init-hp-mini')}<span class="init-badge">${escape(badgeVal)}</span></button>`;
    }).join('');
    const activeCard = listEl.querySelector('.init-medallion.active');
    if (activeCard && activeId !== lastInitFocusId) {
      lastInitFocusId = activeId;
      const targetLeft = activeCard.offsetLeft - (listEl.clientWidth - activeCard.offsetWidth) / 2;
      listEl.scrollLeft = Math.max(0, Math.round(targetLeft));
    }
    updateInitiativeCues();
  }

  function normalizeSheetItem(item) {
    const name = item?.name || '';
    let text = item?.text || '';
    // Texts some sheets leave empty (the wizard's), in the other sheets' words and SRD 5.2.1's.
    const blank = {
      'Fire Bolt': 'Cantrip. Ranged attack, 1d10 fire.',
      'Ray of Frost': 'Cantrip. Ranged attack, 1d8 cold, and the target’s Speed drops by 10 ft until the start of your next turn.',
      'Acid Splash': 'Cantrip. 5-ft sphere within 60 ft; DEX save or 1d6 acid.',
      'Mage Armor': 'Level 1. Touch a willing creature not wearing armor: its base AC becomes 13 + its DEX modifier for 8 hours.',
      'Burning Hands': 'Level 1. 15-ft cone, DEX save, 3d6 fire (half on a success).',
      'Thunderwave': 'Level 1. 15-ft cube from you, CON save, 2d8 thunder and a 10-ft push (half damage and no push on a success).',
      'Chromatic Orb': 'Level 1. Ranged attack, 3d8 damage of a type you pick.',
      'Magic Missile': 'Level 1. Three darts of 1d4+1 force that never miss; split them as you like.',
      'Shatter': 'Level 2. 10-ft sphere within 60 ft, CON save, 3d8 thunder (half on a success).',
      'Shield': 'Level 1 reaction (automatic): +5 AC against the triggering hit.',
      'Magic Initiate Wizard': 'Two wizard cantrips and one level 1 wizard spell, which can be cast once without a spell slot per Long Rest.',
      'Spellcasting': 'Wizard spells from the spellbook, cast with Intelligence.',
      'Ritual Adept': 'Cast a Ritual spell from the spellbook as a Ritual without preparing it (not used in a fight).',
      'Arcane Recovery': 'Recover some expended spell slots after a Short Rest, once per Long Rest (not used in a fight).',
      'Scholar': 'Expertise in one of Arcana, History, Investigation, Medicine, Nature or Religion.',
      'Wizard Subclass': 'Evoker.',
      'Vicious Mockery': 'Cantrip. 60 ft, creature you can see or hear (works on invisible foes who aren’t hidden): WIS save or 1d6 psychic and Disadvantage on its next attack roll before the end of its next turn.',
      'Starry Wisp': 'Cantrip. 60 ft ranged spell attack, 1d8 radiant; target sheds 10-ft Dim Light and can’t benefit from Invisible until the end of your next turn.',
      'Poison Spray': 'Cantrip (Abyssal Legacy). 30 ft ranged spell attack, 1d12 poison.',
      'Faerie Fire': 'Level 1, concentration. 20-ft cube within 60 ft: DEX save or outlined in dim light, can’t benefit from Invisible, and attacks against it have Advantage.',
      'Invisibility': 'Level 2, concentration. Touch: willing creature becomes Invisible for 1 hour; ends if it makes an attack roll, deals damage, or casts a spell.',
      'See Invisibility': 'Level 2 (1 hour, no concentration). You see Invisible creatures and objects as if they were visible.',
      'Ray of Sickness': 'Level 1 (Abyssal Legacy, one free cast). 60 ft ranged spell attack, 2d8 poison and Poisoned until the end of your next turn.',
      'Healing Word': 'Level 1, bonus action. Heal 2d4 + CHA at range.',
      'Cure Wounds': 'Level 1. Touch: heal 2d8 + spellcasting modifier.',
      'Bless': 'Level 1, concentration. Up to three creatures add 1d4 to attacks and saving throws.',
      'Aid': 'Level 2. Up to three allies raise their maximum and current HP by 5.',
      'Spare the Dying': 'Cantrip. Stabilise a dying creature.',
      'Bardic Inspiration': 'Bonus Action (60 ft, 1 hour): grant an ally a 1d6 die. Auto-triggers when the ally misses an attack or fails a saving throw by 1–6.',
      'Cutting Words': 'College of Lore Reaction (spends 1 Bardic Inspiration die): subtract 1d6 from an enemy within 60 ft. Auto-triggers when a non-critical enemy hit beats AC by 0–5 (turning it into a miss on a high enough roll) or when enemy damage would drop a standing ally and subtracting up to 6 can keep them standing (applied once to an area spell\'s shared roll before saves halve it).',
    };
    if (!text.trim() && blank[name]) text = blank[name];
    if (name === 'Command' && !/Halt/i.test(text)) {
      text = 'Level 1. WIS save or obey a one-word command. This build picks Grovel (falls Prone and ends its turn) or Halt (stays put and takes no action or Bonus Action) automatically from the SRD’s five words.';
    } else if (name === 'Dreadful Glare' && !/24 hours/i.test(text)) {
      text = "One creature the Mummy can see within 60 ft makes a WIS save (DC 11) or is Frightened until the end of the Mummy's next turn. On a success it is immune to this Mummy's Dreadful Glare for 24 hours.";
    } else if (name === 'Savage Attacker' && !/automatically/i.test(text)) {
      text = "Once per turn on a weapon hit, roll the weapon's damage dice twice and use either roll (this build selects the higher total automatically).";
    } else if (name === 'Action Surge' && !/Magic action/i.test(text)) {
      text = 'Take one extra action on your turn, except the Magic action. One use.';
    } else if (name === 'Chromatic Orb' && !/leap/i.test(text)) {
      text = 'Level 1. Ranged attack, 3d8 damage of a type you pick. If two or more damage dice show the same number, the orb leaps to another target within 30 ft (up to the spell slot’s level of leaps; automatic in this build).';
    } else if (name === 'Shield' && !/next turn/i.test(text)) {
      text = 'Level 1 reaction: +5 AC (including against the triggering attack) until the start of your next turn, and you take no damage from Magic Missile. This build spends the reaction automatically on eligible attacks.';
    } else if (name === 'Scorching Ray' && /split them as you like/i.test(text)) {
      text = (state?.replay_version && state.replay_version <= 34)
        ? 'Level 2. Three fire rays (2d6 fire each), aimed one ray at a time after seeing the previous ray resolve.'
        : 'Level 2. Three fire rays (2d6 fire each); pick each ray\u2019s target in order up front. If a ray\u2019s target falls before it lands, that ray retargets the nearest visible living enemy within 120 ft.';
    }
    return { name, text };
  }

  function sheetHtml(unit, open = false) {
    const sheet = unit?.sheet;
    if (!sheet) return '';
    const list = items => items?.length ? `<ul class="sheet-list">${items.map(raw => {
      const i = normalizeSheetItem(raw);
      return `<li><b>${escape(i.name)}</b> ${escape(i.text)}</li>`;
    }).join('')}</ul>` : '';
    return `<div class="sheet"><p class="sheet-stats">${escape(sheet.stats)}</p><details ${open ? 'open' : ''}><summary>Traits and attacks</summary>${list(sheet.features)}</details>${sheet.spells?.length ? `<details><summary>Spells</summary>${list(sheet.spells)}</details>` : ''}</div>`;
  }

  // --- What an ability does: the sheet's text, its cost and what the text and data say ---------
  // Basic actions every creature has (SRD 5.2.1 wording), by action kind.
  const BASIC_INFO = {
    move: 'Move up to your Speed; you can split your move before and after your action. Leaving the reach of an enemy that can see you provokes an Opportunity Attack unless you Disengage.',
    dash: 'For the rest of the turn, you gain extra movement equal to your Speed.',
    dodge: 'Until the start of your next turn, any attack roll made against you has Disadvantage if you can see the attacker, and you make Dexterity saving throws with Advantage. You lose this benefit if you have the Incapacitated condition or your Speed is 0.',
    disengage: 'Your movement doesn’t provoke Opportunity Attacks for the rest of the turn.',
    disengage_bonus: 'As a Bonus Action: your movement doesn’t provoke Opportunity Attacks for the rest of the turn.',
    hide: 'Make a DC 15 Dexterity (Stealth) check while Heavily Obscured or behind Three-Quarters or Total Cover, out of every enemy’s line of sight. On a success you have the Invisible condition until an enemy finds you, you make a sound louder than a whisper, make an attack roll or cast a spell with a Verbal component.',
    hide_bonus: 'As a Bonus Action: make a DC 15 Dexterity (Stealth) check while Heavily Obscured or behind Three-Quarters or Total Cover, out of every enemy’s line of sight. On a success you have the Invisible condition until an enemy finds you, you make a sound louder than a whisper, make an attack roll or cast a spell with a Verbal component.',
    stand: 'Standing up from Prone costs movement equal to half your Speed.',
    extend_rage: 'Bonus Action: keep your Rage going until the end of your next turn.',
    dragons_breath_exhale: 'Action: exhale a 15-ft cone; each creature in it makes a DEX save, taking 3d6 damage of the chosen type, half on a success.',
    create_spell_slot: 'Bonus Action: turn sorcery points into one spell slot (2 points for a level 1 slot, 3 for a level 2 slot, 5 for a level 3 slot).',
    convert_spell_slot: 'No action: expend a spell slot to gain sorcery points equal to its level.',
    font_of_inspiration: 'No action: expend a spell slot to regain one expended use of Bardic Inspiration.',
    shake_awake: 'Action: shake an adjacent ally out of Hypnotic Pattern.',
    grapple: 'Unarmed Strike option (5 ft, free hand; replaces one attack in Extra Attack): target makes a STR or DEX save (its choice, DC 8 + STR + PB) or has the Grappled condition.',
    shove: 'Unarmed Strike option (5 ft; replaces one attack in Extra Attack): target makes a STR or DEX save (its choice, DC 8 + STR + PB) or falls Prone.',
    push: 'Unarmed Strike option (5 ft; replaces one attack in Extra Attack): target makes a STR or DEX save (its choice, DC 8 + STR + PB) or is pushed 5 ft away.',
    help: 'Action: distract an enemy within 5 ft (next ally attack has Advantage before your next turn) or assist an adjacent ally’s ability check.',
    ready: 'Action: hold an attack, move, or spell (requires Concentration for a Readied spell) to release as a Reaction when your chosen trigger occurs before your next turn.',
    first_aid: 'Action: make a DC 10 Wisdom (Medicine) check on an adjacent Unconscious ally at 0 HP. On a success, the ally becomes Stable and no longer makes Death Saving Throws.',
    escape_grapple: 'Action: make a Strength (Athletics) or Dexterity (Acrobatics) check (using your higher modifier) against the grappler’s escape DC to end the Grappled condition.',
    break_free: 'Action: make a Strength (Athletics) check against the restraint’s escape DC to end the Restrained condition on yourself, or on an ally within 5 ft caught by Ensnaring Strike.',
    hex_transfer: 'Bonus Action: your Hex target dropped to 0 HP, so curse a new creature you can see within 90 ft. No spell slot needed.',
    move_hunters_mark: 'Bonus Action: your quarry dropped to 0 HP, so mark a new creature you can see within 90 ft. No spell slot needed.',
    horde_breaker_attack: 'Once per turn, no action: one more attack with the same weapon against a different creature within 5 ft of the first target that you haven’t attacked this turn.',
    bardic_inspiration: 'Bonus Action (60 ft, 1 hour): grant an ally a 1d6 Bardic Inspiration die. Auto-triggers when the ally misses an attack or fails a saving throw by 1–6.',
    channel_divinity_turn_undead: 'Channel Divinity (30 ft): each undead within 30 ft makes a WIS save or is Frightened and Incapacitated, and flees. Damage ends it.',
    preserve_life: 'Channel Divinity (30 ft): divide HP among Bloodied allies within 30 ft, up to half their maximum.',
  };
  const UNARMED_INFO = 'Unarmed Strike: a melee attack roll with Strength plus your Proficiency Bonus; on a hit, Bludgeoning damage equal to 1 + your Strength modifier.';
  // Spell ranges (SRD 5.2.1), by spell key.
  const SPELL_RANGE = {
    acid_splash: '60 ft', aid: '30 ft', bless: '30 ft', blur: 'Self', burning_hands: 'Self', chromatic_orb: '90 ft',
    command: '60 ft', cure_wounds: 'Touch', dragons_breath: 'Touch', faerie_fire: '60 ft', fire_bolt: '120 ft', guiding_bolt: '120 ft',
    healing_word: '60 ft', invisibility: 'Touch', lesser_restoration: 'Touch', mage_armor: 'Touch', magic_missile: '120 ft', poison_spray: '30 ft',
    protection_from_evil_and_good: 'Touch', ray_of_frost: '60 ft', ray_of_sickness: '60 ft', sacred_flame: '60 ft', sanctuary: '30 ft',
    scorching_ray: '120 ft', see_invisibility: 'Self', shatter: '60 ft', shield: 'Self', shield_of_faith: '60 ft', sorcerous_burst: '120 ft',
    spare_the_dying: '15 ft', spiritual_weapon: '60 ft', starry_wisp: '60 ft', thunderwave: 'Self', vicious_mockery: '60 ft',
    fireball: '150 ft', lightning_bolt: 'Self (100-ft line)', mass_healing_word: '60 ft', revivify: 'Touch',
    hypnotic_pattern: '120 ft', beacon_of_hope: '30 ft', protection_from_energy: 'Touch',
  };
  const THROWN_RANGE = { Dagger: '20/60 ft', Handaxe: '20/60 ft', Javelin: '30/120 ft', Spear: '20/60 ft', 'Light Hammer': '20/60 ft' };

  const nameKey = s => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  // The names a sheet line answers to: "Rotting Fist (x2)" is Rotting Fist; "Necrotic Sword / Bow"
  // is Necrotic Sword and Necrotic Bow; "Shortsword / Shortbow" is either.
  function sheetNames(name) {
    const clean = String(name || '').replace(/\s*\([^)]*\)\s*$/, '');
    const parts = clean.split(/\s*\/\s*/);
    const head = parts[0].split(' ');
    const out = [name, clean, ...parts];
    for (const p of parts.slice(1)) if (!p.includes(' ') && head.length > 1) out.push([...head.slice(0, -1), p].join(' '));
    return [...new Set(out.map(nameKey))];
  }
  function findSheetItem(sheet, label, spell) {
    const items = [...(sheet?.features || []), ...(sheet?.spells || [])];
    const text = String(label || '');
    const wanted = [text, text.replace(/\s*\([^)]*\)$/, ''), text.replace(/:.*$/, ''), String(spell || '').replace(/_/g, ' ')].map(nameKey).filter(Boolean);
    for (const w of wanted) {
      const hit = items.find(i => sheetNames(i.name).includes(w));
      if (hit) return normalizeSheetItem(hit);
    }
    return null;
  }
  // The pools an action draws on, from the acting creature's pools.
  function poolsFor(a, pools) {
    const list = Array.isArray(pools) ? pools : [];
    const find = test => list.find(p => test(String(p.label)) && typeof p.value === 'number');
    const out = [];
    if (a.free_cast) {
      const spKey = nameKey(String(a.spell || '').replace(/_/g, ' '));
      out.push(find(l => nameKey(l) === nameKey(`Magic Initiate ${spKey}`) || nameKey(l) === nameKey(`Abyssal Legacy ${spKey}`)));
    }
    else if (Number(a.at_level) > 0) out.push(find(l => l === `Level ${a.at_level} slots`));
    const byKind = { second_wind: 'Second Wind', action_surge: 'Action Surge', divine_spark: 'Channel Divinity', channel_divinity_turn_undead: 'Channel Divinity', preserve_life: 'Channel Divinity', rage: 'Rage', innate_sorcery: 'Innate Sorcery', create_spell_slot: 'Sorcery points' };
    if (byKind[a.kind]) out.push(find(l => l === byKind[a.kind]));
    if (a.kind === 'bardic_inspiration') out.push(find(l => l.startsWith('Bardic Inspiration')));
    if (a.metamagic) out.push(find(l => l === 'Sorcery points'));
    return out.filter(Boolean);
  }
  const poolLeft = p => `${p.label}: ${p.value}${p.max != null ? ' of ' + p.max : ''} left`;

  // label: the card's name; list: the actions of the variant shown; sheet: the actor's sheet.
  function abilityInfo(label, list, sheet, pools) {
    const a = list[0] || {};
    const v = variantOf(a);
    const item = findSheetItem(sheet, label, a.spell);
    const basic = BASIC_INFO[a.kind] || (/^Unarmed (Attack|Strike)$/.test(label) ? UNARMED_INFO : '');
    let text = item?.text || basic;
    if (item?.text && BASIC_INFO[a.kind] && ['dragons_breath_exhale', 'create_spell_slot', 'convert_spell_slot'].includes(a.kind)) text = BASIC_INFO[a.kind];
    if (!text && catOf(a) === 'attack') text = 'A weapon attack.';
    const stats = String(sheet?.stats || '');
    const facts = [];
    const cost = a.kind === 'move' ? 'Movement' : String(a.cost || 'action');
    const left = poolsFor(a, pools).map(poolLeft);
    facts.push(['Cost', [cost.charAt(0).toUpperCase() + cost.slice(1), ...left].join(' · ')]);
    const reach = text.match(/reach (\d+) ft/i)?.[1];
    const bow = /bow\b/i.test(label), bowRange = bow ? text.match(/(\d+\/\d+) ft/)?.[1] : null;
    const within = text.match(/within (\d+) ft/i)?.[1];
    const melee = catOf(a) === 'attack' && !bow && /^\+\d/.test(text);
    const range = v.value === 'thrown' ? (THROWN_RANGE[v.base] ? `Thrown ${THROWN_RANGE[v.base]}` : 'Thrown')
      : SPELL_RANGE[a.spell] || (reach ? `Reach ${reach} ft` : bowRange ? bowRange + ' ft' : melee ? 'Reach 5 ft' : within ? `${within} ft` : '');
    if (range) facts.push(['Range', range]);
    const area = text.match(/(\d+)-ft (cone|cube|sphere|line|emanation|radius)/i);
    if (area) facts.push(['Area', `${area[1]}-ft ${area[2].toLowerCase()}`]);
    else if (Array.isArray(a.cells) && a.cells.length) facts.push(['Area', `${a.cells.length} squares`]);
    if (['move', 'spiritual_weapon_move'].includes(a.kind)) return { name: label, variant: '', text, facts };
    const save = text.match(/\b(STR|DEX|CON|INT|WIS|CHA) save(?: \(DC (\d+)\))?/);
    const dc = save?.[2] || stats.match(/save DC (\d+)/)?.[1];
    const spellAtk = stats.match(/attack \+(\d+)/)?.[1];
    const weaponAtk = text.match(/^\+(\d+)/)?.[1];
    if (save) facts.push(['Roll', `${save[1]} save${dc ? ', DC ' + dc : ''}${/half/i.test(text) ? ' (half on a success)' : ''}`]);
    else if (/never miss/i.test(text)) facts.push(['Roll', 'None: it always hits']);
    else if (weaponAtk) facts.push(['Roll', `Attack roll +${weaponAtk}`]);
    else if (/\b(ranged|melee) attack|\bstrikes\b/i.test(text) && (a.spell || /^Spiritual Weapon/.test(label))) facts.push(['Roll', `Spell attack${spellAtk ? ' +' + spellAtk : ''}`]);
    const types = VARIANT_DAMAGE.join('|');
    const dice = [...text.matchAll(new RegExp(`(\\d+d\\d+(?:\\s*[+-]\\s*(?:\\d+|WIS))?)(?:\\s+(${types}))?`, 'g'))]
      .map(m => `${m[1].replace(/\s+/g, ' ')}${m[2] ? ' ' + m[2] : v.noun === 'Damage type' && /damage/i.test(text) ? ' ' + v.value : ''}`);
    if (dice.length) {
      const healing = /\b(heal|regain)/i.test(text), harm = /damage|\b(acid|cold|fire|force|lightning|necrotic|poison|psychic|radiant|thunder|bludgeoning|piercing|slashing)\b/i.test(text);
      facts.push([healing && harm ? 'Dice' : healing ? 'Healing' : 'Damage', [...new Set(dice)].join(' · ')]);
    }
    if (Number(a.at_level) > Number(a.spell_level) && Number(a.spell_level) > 0) facts.push(['Upcast', `Cast with a level ${a.at_level} slot`]);
    return { name: label, variant: v.value ? variantText(v.noun, v.value) : '', text, facts };
  }
  function abilityInfoHtml(info) {
    if (!info) return '';
    return `<div class="ai-head"><b>${escape(info.name)}</b>${info.variant ? `<span class="ai-variant">${escape(info.variant)}</span>` : ''}</div>${info.text ? `<p class="ai-text">${escape(info.text)}</p>` : ''}<dl class="ai-facts">${info.facts.map(([k, v]) => `<dt>${escape(k)}</dt><dd>${escape(v)}</dd>`).join('')}</dl>`;
  }

  // The info for a card: the selected card shows its chosen variant, slot and option; another
  // card shows the variant last picked for it (or its first).
  function infoForGroup(key) {
    const group = groupedActions().find(g => g.key === key);
    if (!group) return null;
    const v = pickVariant(variantsOf(group.actions), key === selectedGroup ? selectedVariant : null, variantMemory.get(key));
    let list = group.actions.filter(a => variantOf(a).value === v);
    if (key === selectedGroup) { const cur = currentActions(); if (cur.length) list = cur; }
    return abilityInfo(group.label, list, activeUnit()?.sheet, state?.resources?.pools);
  }

  // --- The character sheet: one panel for every figure -----------------------------------
  function poolRows(pools) {
    return pools.map(p => {
      const n = Number(p.value), max = p.max == null ? null : Number(p.max);
      const val = p.value === 'active' ? 'active' : max != null ? `${n} of ${max} left` : `${p.value} left`;
      const pips = max != null && max > 0 && max <= 8 ? `<span class="pips">${Array.from({ length: max }, (_, i) => `<i class="pip use${i < n ? ' on' : ''}"></i>`).join('')}</span>` : '';
      return `<li><b>${escape(p.label)}</b>${pips}<span>${escape(val)}</span></li>`;
    }).join('');
  }
  function sheetUnits() {
    if (!state) return [];
    const units = state.phase === 'setup' ? (state.setup?.roster || []) : state.units;
    const heroes = units.filter(u => u.team === 'heroes');
    const monsters = units.filter(u => u.team !== 'heroes' && !isMonsterHidden(u));
    return [...heroes, ...monsters];
  }
  // SRD stat block wording: the run-in labels are italic, as in the rulebook.
  const srdText = text => escape(text).replace(/\b((?:Melee|Ranged|Melee or Ranged) Attack Roll|(?:Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) Saving Throw|Hit or Miss|Failure or Success|(?:First |Second )?Failure|Success|Hit|Miss|Trigger|Response|At Will|\d\/Day(?: Each)?):/g, '<i>$1:</i>');
  function monsterStatBlockHtml(unit) {
    const sb = unit.stat_block;
    if (!sb) return '';
    const acting = unit.id === state.turn_id && !['setup', 'finished'].includes(state.phase);
    const conds = conditionLabels(unit).map(niceName);
    const hp = unit.hp ?? sb.hp ?? sb.max_hp;
    const maxHp = unit.max_hp ?? sb.max_hp;
    const srdSub = sb.srd_name && !String(unit.name || '').toLowerCase().startsWith(String(sb.srd_name).toLowerCase())
      ? ` · ${sb.srd_name}` : '';
    const propRow = (label, value, cls = '') => value
      ? `<div class="sb-prop ${cls}"><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>` : '';
    const secBlock = (title, items) => {
      if (!Array.isArray(items) || !items.length) return '';
      return `<section class="sb-section"><h3>${escape(title)}</h3><ul class="sb-entries">${items.map(it =>
        `<li><b>${escape(it.name)}.</b> ${srdText(it.text)}</li>`
      ).join('')}</ul></section>`;
    };
    const abCells = (sb.abilities || []).map(a =>
      `<div class="sb-ab"><span class="sb-ab-lbl">${escape(a.label)}</span><strong class="sb-ab-score">${escape(a.score)}</strong><span class="sb-ab-mod">${escape(a.mod)}</span><span class="sb-ab-save${a.save_proficient ? ' is-prof' : ''}">Save ${escape(a.save)}</span></div>`
    ).join('');
    const propsHtml = [
      propRow('Skills', (sb.skills || []).join(', ')),
      propRow('Damage Vulnerabilities', (sb.vulnerabilities || []).join(', '), 'is-vuln'),
      propRow('Damage Resistances', (sb.resistances || []).join(', '), 'is-resist'),
      propRow('Damage Immunities', (sb.immunities || []).join(', '), 'is-immune'),
      propRow('Condition Immunities', (sb.condition_immunities || []).join(', ')),
      propRow('Gear', sb.gear),
      propRow('Senses', (sb.senses || []).join(', ')),
      propRow('Languages', sb.languages),
      propRow('Challenge Rating', sb.cr),
    ].filter(Boolean).join('');
    return `<article class="srd-statblock monster">
      <div class="sheet-head">${portrait(unit)}<div>
        <h2 id="sheet-title">${escape(unit.name)}</h2>
        <p class="sheet-class">${escape(sb.kind || sb.size_type)}${escape(srdSub)}${acting ? ' · <b class="acting">acting now</b>' : ''}</p>
        ${sb.srd_page ? `<span class="sb-srd-tag">SRD 5.2.1 · ${escape(sb.srd_page)}</span>` : ''}
      </div></div>
      <div class="sb-rule"></div>
      <div class="sheet-stat-row sb-core">
        <span><small>Armor Class</small><b>${escape(sb.ac ?? unit.ac ?? '—')}</b></span>
        <span><small>Hit Points</small><b>${escape(hp)}/${escape(maxHp)}</b></span>
        <span><small>Speed</small><b>${escape(sb.speed || '—')}</b></span>
        ${sb.initiative ? `<span><small>Initiative</small><b>${escape(sb.initiative)}</b></span>` : ''}
        ${unit.str_loss ? `<span><small>STR Loss</small><b>−${escape(unit.str_loss)}</b></span>` : ''}
      </div>
      <div class="sb-hp-wrap">${hpBar({ ...unit, hp, max_hp: maxHp })}</div>
      ${conds.length || unit.alive === false ? `<div class="sb-conds"><span class="sb-cond-label">${unit.alive === false ? 'Down' : 'Conditions'}:</span>${conds.length ? `<ul class="sheet-tags">${conds.map(c => `<li>${escape(c)}</li>`).join('')}</ul>` : '<span class="sheet-note">Defeated.</span>'}</div>` : ''}
      <div class="sb-rule"></div>
      <div class="sb-abilities" role="group" aria-label="Ability scores and saving throws">${abCells}</div>
      ${propsHtml ? `<div class="sb-rule"></div><dl class="sb-props">${propsHtml}</dl>` : ''}
      <div class="sb-rule"></div>
      ${secBlock('Traits', sb.traits)}
      ${secBlock('Actions', sb.actions)}
      ${secBlock('Bonus Actions', sb.bonus_actions)}
      ${secBlock('Reactions', sb.reactions)}
      ${unit.description ? `<p class="sheet-note sb-desc">${escape(unit.description)}</p>` : ''}
    </article>`;
  }
  function sheetPanelHtml(unit) {
    if (isMonsterHidden(unit)) {
      const word = monsterHealthWord(unit);
      const conds = conditionLabels(unit).map(niceName);
      return `<div class="sheet-head">${portrait(unit)}<div><h2 id="sheet-title">${escape(unit.name)}</h2>${unit.description ? `<p class="sheet-class">${escape(unit.description)}</p>` : ''}</div></div>
        <div class="sb-hp-wrap"><b class="health-word ${monsterHealthClass(word)}">${escape(word)}</b>${hpBar(unit)}</div>
        <h3>Conditions and effects</h3>${conds.length ? `<ul class="sheet-tags">${conds.map(c => `<li>${escape(c)}</li>`).join('')}</ul>` : '<p class="sheet-note">None.</p>'}
        <p class="hard-stats-note">${escape(HARD_STATS_NOTE)}</p>`;
    }
    if (unit.team === 'monsters' && unit.stat_block) {
      return monsterStatBlockHtml(unit);
    }
    const acting = unit.id === state.turn_id && !['setup', 'finished'].includes(state.phase);
    const res = state.resources || {};
    const sheet = unit.sheet || {};
    const speed = String(sheet.stats || '').match(/Speed (\d+) ft/)?.[1];
    const conds = conditionLabels(unit).map(niceName);
    const status = vitalHtml(unit) || `<span class="vital vital-up">${unit.alive === false ? 'Down' : 'Standing'}</span>`;
    const parts = [];
    parts.push(`<div class="sheet-head">${portrait(unit)}<div><h2 id="sheet-title">${escape(unit.name)}${heroLevelBadge(unit, 'actor-lv-pill')}</h2><p class="sheet-class">${escape(nativeClass(unit, true))}${acting ? ' · <b class="acting">acting now</b>' : ''}</p></div></div>`);
    parts.push(`<div class="sheet-stat-row"><span><small>AC</small><b>${escape(unit.ac ?? '—')}</b></span><span><small>HP</small><b>${escape(unit.hp ?? unit.max_hp)}/${escape(unit.max_hp)}</b></span>${speed ? `<span><small>Speed</small><b>${escape(speed)} ft</b></span>` : ''}${unit.str_loss ? `<span><small>STR</small><b>−${escape(unit.str_loss)}</b></span>` : ''}</div>`);
    parts.push(`<div class="sheet-status">${status}${lifeText(unit) ? `<span class="sheet-note">${escape(lifeText(unit))}</span>` : ''}</div>`);
    parts.push(`<h3>Conditions and effects</h3>${conds.length ? `<ul class="sheet-tags">${conds.map(c => `<li>${escape(c)}</li>`).join('')}</ul><p class="sheet-note">The game does not send how long each one has left.</p>` : '<p class="sheet-note">None.</p>'}`);
    if (acting) {
      const orb = (lbl, ready) => `<li class="${ready ? 'ready' : 'spent'}"><b>${lbl}</b><span>${ready ? 'available' : 'spent'}</span></li>`;
      parts.push(`<h3>This turn</h3><ul class="sheet-pools">${orb('Action', res.action)}${orb('Bonus action', res.bonus_action)}${orb('Reaction', res.reaction)}<li><b>Movement</b><span>${escape(res.movement ?? 0)} ft left</span></li>${Number(res.extra_attacks_remaining) > 0 ? `<li><b>Extra Attack</b><span>${escape(res.extra_attacks_remaining)} attack remaining</span></li>` : ''}${Number(res.champion_movement) > 0 ? `<li><b>Free move</b><span>${escape(res.champion_movement)} ft without opportunity attacks</span></li>` : ''}${Number(res.tactical_shift_movement) >= 5 ? `<li><b>Tactical Shift</b><span>${escape(res.tactical_shift_movement)} ft without opportunity attacks</span></li>` : ''}</ul>`);
    }
    const seen = poolsSeen.get(unit.id);
    const pools = acting ? (res.pools || []) : seen?.pools || [];
    if (unit.team === 'heroes' || pools.length) {
      const note = acting ? ''
        : seen ? `<p class="sheet-note">As last shown on ${escape(unit.name)}’s turn in round ${escape(seen.round + 1)}. The game sends spell slots and uses only for the creature acting now, so a reaction (such as Shield) since then is not counted.</p>`
          : `<p class="sheet-note">Shown from ${escape(unit.name)}’s first turn: the game sends spell slots and uses only for the creature acting now.</p>`;
      parts.push(`<h3>Spell slots and uses</h3>${pools.length ? `<ul class="sheet-pools">${poolRows(pools)}</ul>` : (seen || acting ? '<p class="sheet-note">None.</p>' : '')}${note}`);
    }
    const list = items => `<ul class="sheet-list">${items.map(raw => {
      const i = normalizeSheetItem(raw);
      return `<li><b>${escape(i.name)}</b> ${escape(i.text)}</li>`;
    }).join('')}</ul>`;
    if (sheet.stats) parts.push(`<p class="sheet-stats">${escape(sheet.stats)}</p>`);
    if (sheet.features?.length) parts.push(`<h3>Features and attacks</h3>${list(sheet.features)}`);
    if (sheet.spells?.length) parts.push(`<h3>Spells</h3>${list(sheet.spells)}`);
    if (unit.description) parts.push(`<p class="sheet-note">${escape(unit.description)}</p>`);
    return parts.join('');
  }
  function closeSheetDialog() {
    const dialog = $('sheet-dialog');
    if (dialog?.open) typeof dialog.close === 'function' ? dialog.close() : dialog.removeAttribute('open');
  }
  function syncMonsterVisibilityUI(st = state) {
    const vis = monsterStatsVisible(st);
    if (!vis) {
      for (const u of [...(st?.units || []), ...(st?.setup?.roster || [])]) {
        if (u?.team === 'monsters' && u.id) poolsSeen.delete(u.id);
      }
      const dialog = $('sheet-dialog');
      if (dialog?.open) {
        const cur = [...(st?.units || []), ...(st?.setup?.roster || [])].find(u => u.id === sheetUnitId);
        if (!cur || isMonsterHidden(cur, st)) {
          sheetUnitId = null;
          closeSheetDialog();
        }
      }
    }
    if (lastMonsterStatsVis !== null && lastMonsterStatsVis !== vis) {
      $('cursor-tooltip').hidden = true;
    }
    lastMonsterStatsVis = vis;
  }
  function renderSheet() {
    const dialog = $('sheet-dialog');
    const units = sheetUnits();
    const unit = units.find(u => u.id === sheetUnitId) || units[0];
    if (!unit) { $('sheet-body').innerHTML = '<p>No figures yet.</p>'; $('sheet-units').replaceChildren(); return; }
    sheetUnitId = unit.id;
    $('sheet-units').innerHTML = units.map(u => `<button class="sheet-unit ${u.team === 'heroes' ? 'hero' : 'monster'} ${u.id === unit.id ? 'selected' : ''}" data-sheet-unit="${escape(u.id)}" aria-pressed="${u.id === unit.id}">${escape(u.name)}</button>`).join('');
    const scroll = dialog.scrollTop;
    $('sheet-body').innerHTML = sheetPanelHtml(unit);
    dialog.scrollTop = scroll;
  }
  function openSheet(id) {
    const allUnits = state?.phase === 'setup' ? (state.setup?.roster || []) : (state?.units || []);
    const target = allUnits.find(u => u.id === id);
    if (target && isMonsterHidden(target)) return;
    sheetUnitId = id;
    renderSheet();
    const dialog = $('sheet-dialog');
    if (!dialog.open) typeof dialog.showModal === 'function' ? dialog.showModal() : dialog.setAttribute('open', '');
  }
  const sheetButton = u => {
    if (isMonsterHidden(u)) return `<span class="hard-stats-inline">${escape(HARD_STATS_NOTE)}</span>`;
    if (u.team === 'monsters') return `<button class="sheet-btn monster-stats-btn" data-sheet="${escape(u.id)}" aria-label="Monster stats: ${escape(u.name)}" title="Full SRD stat block">Stats</button>`;
    return `<button class="sheet-btn" data-sheet="${escape(u.id)}" aria-label="Character sheet: ${escape(u.name)}" title="Character sheet">Sheet</button>`;
  };
  function renderMonsterPeek() {
    const box = $('monster-peek-card');
    if (!box) return;
    if (!state || startScreenOpen || !monsterPeekId) { box.hidden = true; box.innerHTML = ''; return; }
    const pool = state.phase === 'setup' ? (state.setup?.roster || []) : (state.units || []);
    const u = pool.find(item => item.id === monsterPeekId && item.team === 'monsters');
    if (!u) { monsterPeekId = null; box.hidden = true; box.innerHTML = ''; return; }
    const hidden = isMonsterHidden(u);
    const conds = [lifeText(u), ...conditionLabels(u)].filter(Boolean).join(' · ');
    const subLine = hidden
      ? (u.description || '')
      : (u.stat_block?.size_type || u.description || '');
    const hpPart = hidden
      ? `<b class="health-word ${monsterHealthClass(monsterHealthWord(u))}">${escape(monsterHealthWord(u))}</b>`
      : `<span class="peek-nums">HP <b>${escape(u.hp ?? u.max_hp)}/${escape(u.max_hp)}</b>${u.ac ? ` · AC <b>${escape(u.ac)}</b>` : ''}</span>`;
    const actionPart = hidden
      ? `<span class="hard-stats-note peek-hard-note">${escape(HARD_STATS_NOTE)}</span>`
      : `<button type="button" class="button primary peek-stats-btn" data-sheet="${escape(u.id)}">Stats</button>`;
    box.innerHTML = `<div class="peek-main monster">${portrait(u)}<div class="peek-info"><div class="peek-head"><strong>${escape(u.name)}</strong>${hpPart}</div>${subLine ? `<p class="peek-sub">${escape(subLine)}</p>` : ''}${hpBar(u, 'hp-track peek-hp')}${conds ? `<span class="peek-conds">${escape(conds)}</span>` : ''}</div></div><div class="peek-foot">${actionPart}<button type="button" class="mini-action-btn peek-close" data-close-peek="1" aria-label="Close monster card"><svg class="ico ico-hud" aria-hidden="true"><use href="#ico-close"></use></svg></button></div>`;
    box.hidden = false;
  }

  function rosterButton(u, extra = '') {
    const hidden = isMonsterHidden(u);
    const hp = u.hp ?? u.max_hp ?? 1, maxHp = u.max_hp ?? 1;
    const conds = conditionLabels(u).filter(c => c !== 'Stench aura'); // always on: keep the creature type in the list
    const placed = state.units.some(p => p.id === u.id);
    const clsText = hidden ? (u.description || 'Monster') : (u.stat_block?.size_type || nativeClass(u, u.team !== 'heroes'));
    const meta = !placed && state.phase === 'setup' ? `${clsText} · not placed`
      : lifeText(u) || (conds.length ? conds.join(' · ') : clsText);
    const rightNums = hidden
      ? `<span class="health-word ${monsterHealthClass(monsterHealthWord(u))}">${escape(monsterHealthWord(u))}</span>`
      : `<span>${u.ac ? `<b class="roster-ac-pill">AC ${escape(u.ac)}</b> ` : ''}${escape(hp)}/${escape(maxHp)}</span>`;
    return `<button class="roster-unit ${extra} ${u.alive === false ? 'fallen' : ''} ${vitalOf(u) ? 'vital-' + vitalOf(u).state : ''} ${u.id === activeUnit()?.id ? 'active' : ''} ${u.id === inspectedId ? 'inspected' : ''}" data-inspect="${escape(u.id)}" data-cam-focus="${placed ? escape(u.id) : ''}">${portrait(u)}<span class="roster-info"><span class="roster-name"><span class="roster-title"><span class="roster-title-name">${escape(u.name)}</span>${heroLevelBadge(u)}</span>${rightNums}</span><span class="roster-meta">${vitalHtml(u) || escape(meta)}</span>${hpBar(hidden ? u : { ...u, hp, max_hp: maxHp })}</span></button>`;
  }

  // Bring the active hero into a short roster once per turn. Leave the
  // reader in control of scrolling while choosing actions or targets.
  function revealActiveHero(party, turnId) {
    const turn = String(turnId || '');
    if (party.dataset.turn === turn) return;
    party.dataset.turn = turn;
    const slot = party.querySelector('.roster-unit.active')?.parentElement;
    if (!slot || party.scrollHeight <= party.clientHeight) return;
    const bounds = party.getBoundingClientRect(), card = slot.getBoundingClientRect();
    if (card.top < bounds.top) party.scrollTop += card.top - bounds.top;
    else if (card.bottom > bounds.bottom) party.scrollTop += card.bottom - bounds.bottom;
  }

  function renderRoster() {
    if (!state) return;
    const placedHeroes = state.units.filter(u => u.team === 'heroes');
    const setupHeroes = state.phase === 'setup' ? (state.setup?.roster || []).filter(u => u.team === 'heroes') : [];
    const heroList = placedHeroes.length ? placedHeroes : setupHeroes;
    $('hero-count').textContent = `${heroList.filter(u => u.alive !== false).length}/${heroList.length} standing`;
    const reactPrefs = state.reaction_prefs || {};
    const prefCtrl = u => {
      if (state.phase === 'setup' || u.team !== 'heroes') return '';
      const cur = reactPrefs[u.id] || 'ask';
      return `<label class="react-pref-wrap" title="Reaction prompts for ${escape(u.name)}"><span class="sr-only">Reactions for ${escape(u.name)}</span><select class="react-pref-select" data-reaction-pref-unit="${escape(u.id)}" aria-label="Reactions for ${escape(u.name)}"><option value="ask"${cur === 'ask' ? ' selected' : ''}>Ask</option><option value="always"${cur === 'always' ? ' selected' : ''}>Always</option><option value="never"${cur === 'never' ? ' selected' : ''}>Never</option></select></label>`;
    };
    const slot = (u, extra = '') => {
      const actionsHtml = isMonsterHidden(u) ? '' : `<div class="roster-slot-actions">${prefCtrl(u)}${sheetButton(u)}</div>`;
      return `<div class="roster-slot">${rosterButton(u, extra)}${actionsHtml}</div>`;
    };
    $('hero-roster').innerHTML = heroList.map(u => slot(u)).join('');
    $('expedition-dock')?.classList.toggle('is-compact-party', heroList.length >= 4);
    const leftDr = $('left-drawer');
    if (leftDr) {
      leftDr.classList.toggle('party-size-5', heroList.length === 5);
      leftDr.classList.toggle('party-size-many', heroList.length >= 6);
    }
    revealActiveHero($('hero-roster'), state.turn_id);
    const enemies = state.units.filter(u => u.team === 'monsters');
    $('enemy-count').textContent = `${enemies.filter(u => u.alive).length}/${enemies.length}`;
    $('enemy-roster').innerHTML = enemies.map(u => slot(u, 'monster')).join('');

    const unit = activeUnit();
    $('active-actor').classList.toggle('monster', unit?.team === 'monsters');
    const unitHidden = isMonsterHidden(unit);
    const activeHpHtml = !unit ? ''
      : unitHidden
        ? `<b class="health-word ${monsterHealthClass(monsterHealthWord(unit))}">${escape(monsterHealthWord(unit))}</b>`
        : `<strong>${escape(unit.hp)}</strong>/${escape(unit.max_hp)} HP${unit.ac ? ` · AC ${escape(unit.ac)}` : ''}`;
    $('active-actor').innerHTML = unit
      ? `<div class="actor-identity">${portrait(unit)}<div><span class="actor-class">${escape(unitHidden ? (unit.description || 'Enemy') : (unit.stat_block?.size_type || nativeClass(unit, unit.team !== 'heroes')))}</span><h2>${escape(unit.name)}${heroLevelBadge(unit, 'actor-lv-pill')}</h2><div class="actor-hp">${activeHpHtml}</div></div>${unitHidden ? '' : sheetButton(unit)}</div>${hpBar(unit)}`
      : '<p class="map-tag">The fight is over.</p>';

    const res = state.resources || {};
    const orb = (cls, lbl, ready, name) => `<span class="res-orb ${cls} ${ready ? 'ready' : 'spent'}" title="${escape(name)}: ${ready ? 'available' : 'spent'}"><i></i>${lbl}</span>`;
    const pools = Array.isArray(res.pools)
      ? res.pools.map(p => `<span class="slot-gems">${escape(p.label)}: ${escape(p.value)}${p.max != null ? '/' + escape(p.max) : ''}</span>`).join('') : '';
    const extraAtk = Number(res.extra_attacks_remaining) > 0
      ? `<span class="slot-gems extra-attack-left" title="Extra Attack: ${escape(res.extra_attacks_remaining)} weapon or unarmed attack remaining this Attack action">Extra Attack: ${escape(res.extra_attacks_remaining)} left</span>` : '';
    const freeMove = Number(res.champion_movement) > 0
      ? `<span class="slot-gems champion-free-move" title="Remarkable Athlete: next ${escape(res.champion_movement)} ft provoke no opportunity attacks">Free move: ${escape(res.champion_movement)} ft (no OA)</span>` : '';
    const tacticalShift = Number(res.tactical_shift_movement) >= 5
      ? `<span class="slot-gems tactical-shift-move" title="Tactical Shift: move up to ${escape(res.tactical_shift_movement)} ft without opportunity attacks">Tactical Shift: ${escape(res.tactical_shift_movement)} ft (no OA)</span>` : '';
    $('resources').innerHTML = ['finished', 'setup'].includes(state.phase) || !unit ? ''
      : orb('act', 'ACT', res.action, 'Action') + orb('bon', 'BON', res.bonus_action, 'Bonus action') + orb('rct', 'RCT', res.reaction, 'Reaction')
        + `<span class="res-orb move-left" title="Movement left">${escape(res.movement ?? '0')} ft</span>` + extraAtk + freeMove + tacticalShift + pools;

    // Compact always-visible status line for phone viewports: whose turn, HP, ACT/BON/move and spell slots.
    const mobStrip = $('mobile-status-strip');
    if (mobStrip) {
      if (!unit || ['finished', 'setup'].includes(state.phase)) {
        mobStrip.innerHTML = state.phase === 'finished' ? '<span class="mob-turn-name">The fight is over</span>' : '';
      } else {
        const isEnemy = unit.team === 'monsters';
        const shortPool = p => {
          const lbl = String(p.label || '')
            .replace(/^Level (\d+) slots?$/i, 'L$1')
            .replace(/^Channel Divinity$/i, 'CD')
            .replace(/^Focus Points?$/i, 'FP')
            .replace(/^Sorcery points?$/i, 'SP')
            .replace(/^Bardic Inspiration.*$/i, 'BI')
            .replace(/^Lay on Hands.*$/i, 'LoH')
            .replace(/^Second Wind$/i, '2W')
            .replace(/^Action Surge$/i, 'AS')
            .replace(/^Wild Shape$/i, 'WS')
            .replace(/^Rage$/i, 'Rage');
          const val = p.max != null ? `${p.value}/${p.max}` : `${p.value}`;
          return `<span class="mob-slot">${escape(lbl)} ${escape(val)}</span>`;
        };
        const slotHtml = !isEnemy && Array.isArray(res.pools)
          ? res.pools.filter(p => /slot|channel|focus|sorcery|bardic|wild shape|rage/i.test(String(p.label || ''))).slice(0, 3).map(shortPool).join('')
          : '';
        // Three pools leave room for the first name only.
        const crowded = !isEnemy && (slotHtml.match(/mob-slot/g) || []).length > 2;
        const mobName = crowded ? String(unit.name).split(' ')[0] : unit.name;
        const hpRatio = unitHpRatio(unit);
        const hpCls = unit.alive === false ? 'is-down' : hpRatio <= 0.35 ? 'is-low' : '';
        const mobHpText = isMonsterHidden(unit)
          ? `<span class="mob-hp health-word ${monsterHealthClass(monsterHealthWord(unit))}">${escape(monsterHealthWord(unit))}</span>`
          : `<span class="mob-hp ${hpCls}">${escape(unit.hp)}/${escape(unit.max_hp)}${crowded ? '' : ' HP'}</span>`;
        mobStrip.innerHTML = `<button type="button" class="mob-status-who ${isEnemy ? 'enemy' : ''}" data-mobile-party="1" aria-label="Open party status"><i></i><span class="mob-turn-name">${escape(mobName)}</span>${mobHpText}</button>`
          + (isEnemy
            ? '<span class="mob-enemy-tag">Enemy turn</span>'
            : `<span class="mob-res-line">${orb('act', 'ACT', res.action, 'Action')}${orb('bon', 'BON', res.bonus_action, 'Bonus')}<span class="res-orb move-left">${escape(res.movement ?? '0')}ft</span>${slotHtml}</span>`);
      }
    }

    const inspected = targets().find(u => u.id === inspectedId) || unit;
    $('zoom-inspected-btn').disabled = !inspected || sceneUnavailable;
    if (inspected) {
      const condText = [lifeText(inspected), ...conditionLabels(inspected)].filter(Boolean).join(' · ') || 'No conditions';
      if (isMonsterHidden(inspected)) {
        const word = monsterHealthWord(inspected);
        $('inspect-content').innerHTML = `<h3>${escape(inspected.name)}</h3>${inspected.description ? `<p class="inspect-description">${escape(inspected.description)}</p>` : ''}<div class="inspect-hp-bar monster">${hpBar(inspected)}</div><div class="inspection-stats"><span class="health-word ${monsterHealthClass(word)}">${escape(word)}</span><span>${escape(cellName(inspected.x || 0, inspected.y || 0))}</span>${inspected.id === state.turn_id ? '<span class="acting">acting now</span>' : ''}</div><span class="inspection-conditions">${escape(condText)}</span><p class="hard-stats-note">${escape(HARD_STATS_NOTE)}</p>`;
      } else {
        const subCls = inspected.stat_block?.size_type || nativeClass(inspected, inspected.team !== 'heroes');
        const canOpenStats = Boolean(inspected.stat_block || inspected.sheet);
        $('inspect-content').innerHTML = `<h3>${escape(inspected.name)}${heroLevelBadge(inspected, 'actor-lv-pill')}</h3><p>${escape(subCls)}</p>${inspected.description ? `<p class="inspect-description">${escape(inspected.description)}</p>` : ''}<div class="inspection-stats"><span>HP ${escape(inspected.hp)}/${escape(inspected.max_hp)}</span>${inspected.ac ? `<span>AC ${escape(inspected.ac)}</span>` : ''}${inspected.stat_block?.speed ? `<span>${escape(inspected.stat_block.speed)}</span>` : ''}<span>${escape(cellName(inspected.x || 0, inspected.y || 0))}</span>${inspected.str_loss ? `<span>STR −${escape(inspected.str_loss)}</span>` : ''}${inspected.id === state.turn_id ? '<span class="acting">acting now</span>' : ''}${canOpenStats ? sheetButton(inspected) : ''}</div><span class="inspection-conditions">${escape(condText)}</span>${inspected.team === 'monsters' && inspected.stat_block ? `<div class="inspect-sb-wrap">${monsterStatBlockHtml(inspected)}</div>` : sheetHtml(inspected, true)}`;
      }
    } else {
      $('inspect-content').innerHTML = '<h3>Inspector</h3><p>Click a figure or portrait to see its traits, attacks and spells.</p>';
    }
    renderMonsterPeek();
  }

  // --- The command deck --------------------------------------------------------------
  const compass = (dx, dy) => ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
  const nameOf = id => targets().find(u => u.id === id)?.name || id;
  const farApart = (ft, ids) => Boolean(ft) && ids.some(a => ids.some(b => {
    const u = targets().find(t => t.id === a), v = targets().find(t => t.id === b);
    if (!u || !v) return false;
    const gap = (p, size, q, other) => Math.max(0, q - (p + size - 1), p - (q + other - 1));
    return Math.max(gap(u.x, unitSize(u), v.x, unitSize(v)), gap(u.y, unitSize(u), v.y, unitSize(v))) * 5 > ft;
  }));
  // The action with the player's picks, in tap order; null until they are within its limits.
  function allocationMatch(list) {
    const base = list.find(a => a.allocation), ids = allocationOrder;
    if (!base || ids.length < base.allocation.min || ids.length > base.allocation.max) return null;
    const { targets: pool, apart_ft: ft } = base.allocation;
    if (farApart(ft, ids)) return null;
    return {
      ...base,
      id: `al:${base.id}:${ids.map(id => pool.indexOf(id)).join(',')}`,
      target_ids: ids, target_id: ids[0],
      cover: base.cover && Object.fromEntries(Object.entries(base.cover).filter(([id]) => ids.includes(id))),
      aid_no_hp_targets: (base.aid_no_hp_targets || []).filter(id => ids.includes(id)),
    };
  }
  const allocationRoom = (list, id) => {
    const a = list.find(x => x.allocation)?.allocation;
    return Boolean(a) && a.targets.includes(id) && allocationOrder.length < a.max && (a.repeat || !allocation.get(id));
  };
  const SPLIT_NOUNS = { magic_missile: 'darts', scorching_ray: 'rays', eldritch_blast: 'beams', bless: 'targets', aid: 'targets', command: 'targets' };
  const DIRECTIONAL_AREA_SPELLS = new Set(['burning_hands', 'thunderwave', 'lightning_bolt']);
  const isDirectionalAreaAction = a => Boolean(a && a.cells?.length && (DIRECTIONAL_AREA_SPELLS.has(a.spell) || a.kind === 'dragons_breath_exhale'));
  const isPointAreaAction = a => Boolean(a && a.cells?.length && hasPosition(a) && !hasTarget(a) && !isDirectionalAreaAction(a));
  const isMapAimedAreaGroup = list => Boolean(list.length && list.every(a => isPointAreaAction(a) || isDirectionalAreaAction(a)));
  const isSingleRayGroup = list => Boolean(list.length && list.every(a => Number(a.ray_count) > 0) && !isSplit(list));
  function matchAreaActionForCell(list, x, y, actor) {
    if (!list.length) return null;
    if (list.every(isPointAreaAction)) {
      return list.find(a => a.x === x && a.y === y) || null;
    }
    if (list.every(isDirectionalAreaAction)) {
      const exact = list.find(a => a.x === x && a.y === y);
      if (exact) return exact;
      if (!actor) return null;
      const dx = x - actor.x, dy = y - actor.y;
      if (dx === 0 && dy === 0) return null;
      const len = Math.hypot(dx, dy);
      let best = null, bestDot = -Infinity;
      for (const a of list) {
        const adx = a.x - actor.x, ady = a.y - actor.y;
        const alen = Math.hypot(adx, ady) || 1;
        const dot = (dx * adx + dy * ady) / (len * alen);
        if (dot > bestDot) { bestDot = dot; best = a; }
      }
      return bestDot > 0.35 ? best : null;
    }
    return null;
  }

  function aimLabel(action) {
    const actor = activeUnit();
    if (['burning_hands', 'thunderwave', 'lightning_bolt'].includes(action.spell) || action.kind === 'dragons_breath_exhale') {
      return `aim ${actor ? compass(action.x - actor.x, action.y - actor.y) : cellName(action.x, action.y)}`;
    }
    return `centre ${cellName(action.x, action.y)}`;
  }
  function hitsLabel(action) {
    const parts = [];
    if (action.hits?.length) parts.push(`hits ${action.hits.map(nameOf).join(', ')}`);
    if (action.allies?.length) {
      const selfId = activeUnit()?.id;
      const selfHit = Boolean(selfId && action.allies.includes(selfId));
      const others = action.allies.filter(id => id !== selfId).map(nameOf);
      if (selfHit && others.length) parts.push(`⚠ self & ally ${others.join(', ')}`);
      else if (selfHit) parts.push(`⚠ self (${nameOf(selfId)})`);
      else parts.push(`⚠ ally ${others.join(', ')}`);
    }
    return parts.join(' · ');
  }

  function renderActions() {
    if (state?.phase === 'setup') { $('hotbar-popbar').hidden = true; return; }
    // While a monster acts (a reaction prompt can wait in its turn) its actions are not the player's.
    const groups = activeUnit()?.team === 'monsters' && !state?.can_act ? [] : groupedActions();
    const cats = [['all', 'All'], ['move', 'Move'], ['attack', 'Weapons'], ['spell', 'Spells'], ['feature', 'Features'], ['defense', 'Defense']];
    $('cat-tabs').innerHTML = cats.map(([id, lbl]) => `<button class="cat-tab ${activeCatFilter === id ? 'is-on' : ''}" data-cat-filter="${id}" aria-pressed="${activeCatFilter === id}">${lbl}</button>`).join('');
    const matchesFilter = g => {
      if (activeCatFilter === 'all') return true;
      const actKind = g.actions[0]?.kind;
      if (activeCatFilter === 'defense') {
        return ['dodge', 'dash', 'stand', 'disengage', 'disengage_bonus', 'hide', 'hide_bonus', 'escape_grapple', 'break_free', 'ready'].includes(g.kind)
          || ['disengage', 'disengage_bonus', 'hide', 'hide_bonus', 'escape_grapple', 'break_free', 'ready'].includes(actKind);
      }
      if (activeCatFilter === 'attack') {
        return g.kind === 'attack' || ['grapple', 'shove', 'push'].includes(g.kind) || ['grapple', 'shove', 'push'].includes(actKind);
      }
      if (activeCatFilter === 'feature') return ['feature', 'second_wind', 'action_surge', 'help', 'ready'].includes(g.kind);
      return g.kind === activeCatFilter;
    };
    let visibleGroups = groups.filter(matchesFilter);
    if (activeCatFilter !== 'all' && canAct() && groups.length > 0 && visibleGroups.length === 0) {
      activeCatFilter = 'all';
      visibleGroups = groups;
      $('cat-tabs').innerHTML = cats.map(([id, lbl]) => `<button class="cat-tab ${activeCatFilter === id ? 'is-on' : ''}" data-cat-filter="${id}" aria-pressed="${activeCatFilter === id}">${lbl}</button>`).join('');
    }
    if (!visibleGroups.length) {
      const emptyMsg = state?.phase === 'finished' ? 'The fight is over.'
        : state?.pending_decision ? 'Answer the prompt above.'
        : canAct() ? 'Nothing in this tab.'
        : 'Waiting for your turn…';
      $('action-bar').innerHTML = `<span class="map-tag empty-bar">${emptyMsg}</span>`;
    } else {
      $('action-bar').innerHTML = visibleGroups.map((g, idx) => {
        const selected = g.key === selectedGroup;
        const firstAct = g.actions[0];
        const rawCost = g.kind === 'move' ? 'Move' : (firstAct?.cost?.replace(/ \+ sorcery points$/, '') || 'Action');
        const baseShortCost = rawCost
          .replace(/(Magic Initiate|Abyssal Legacy|Favored Enemy|Elven Lineage) free cast/, 'Free cast')
          .replace('bonus action · Bardic Inspiration', 'Bonus · BI')
          .replace('level ', 'Lv')
          .replace('bonus action', 'Bonus')
          .replace('action', 'Action')
          .replace(/^free$/i, 'Free');
        const shortCost = firstAct?.ray_count
          ? (firstAct.ray_number > 1 ? `Ray ${firstAct.ray_number}/${firstAct.ray_count} · same cast` : `Ray 1/${firstAct.ray_count}`)
          : (firstAct?.uses_left != null && firstAct?.uses_max != null
            ? `${baseShortCost} · ${firstAct.uses_left}/${firstAct.uses_max}`
            : baseShortCost.replace('1 Focus Point', '1 Focus'));
        const cardName = g.label
          .replace(/^Font of Magic: create level (\d+) spell slot \((\d+) sorcery points\)$/i, 'Create Lv$1 Slot ($2 SP)')
          .replace(/^Font of Magic: convert level (\d+) spell slot to sorcery points$/i, 'Lv$1 Slot → SP')
          // Cards hold two short lines; the title keeps the full name.
          .replace(/^Patient Defense: Disengage \+ Dodge$/, 'Patient + Dodge')
          .replace(/^Step of the Wind: Disengage \+ Dash$/, 'Step + Disengage')
          .replace(/^(Patient Defense: Disengage|Step of the Wind: Dash)$/, name => name.split(':')[0]);
        return `<button class="ability-card kind-${escape(g.kind)} ${selected ? 'selected' : ''}" data-group="${escape(g.key)}" aria-pressed="${selected}" title="${escape(g.label)} (${escape(rawCost)})" ${!canAct() ? 'disabled' : ''}>${idx < 9 ? `<span class="ability-hotkey">${idx + 1}</span>` : ''}${icon(g.kind, g.label)}<span class="ability-name">${escape(cardName)}</span><span class="ability-cost">${escape(shortCost)}</span></button>`;
      }).join('');
    }
    renderHotbarPopbar(groups);
    renderAbilityInfo();
    if (scrollStripToStart && visibleGroups.length && canAct()) {
      $('action-bar').scrollLeft = 0;
      scrollStripToStart = false;
    } else if (!scrollStripToStart) {
      keepSelectedCardInView();
    }
    updateStripCues();
  }

  // Hover or keyboard focus on a card shows what it does beside the deck (desktop); on touch
  // screens the selected card's text sits behind its About button in the chooser.
  let hoverKey = null, focusKey = null;
  function renderAbilityInfo() {
    const box = $('ability-info');
    const key = hoverKey || focusKey;
    const info = key && canAct() ? infoForGroup(key) : null;
    box.hidden = !info;
    box.innerHTML = info ? abilityInfoHtml(info) : '';
    // It sits in the free corner on the right, just above the action bar.
    const deck = info && $('command-area')?.getBoundingClientRect();
    if (deck && deck.height) {
      const bottom = Math.max(10, Math.round(window.innerHeight - deck.top + 8));
      box.style.bottom = `${bottom}px`;
      box.style.maxHeight = `${Math.max(140, Math.min(460, window.innerHeight - bottom - 190))}px`;
    }
  }

  // The card strip scrolls sideways when a hero has more actions than fit. Some browsers
  // hide overlay scrollbars until the strip is scrolled, so the edges show arrows (with the
  // number of cards still hidden on the right) whenever there is more to see.
  function updateStripCues() {
    const bar = $('action-bar');
    const room = bar.scrollWidth - bar.clientWidth;
    const left = room > 2 && bar.scrollLeft > 2;
    const right = room > 2 && bar.scrollLeft < room - 2;
    $('action-strip-left').hidden = !left;
    $('action-strip-right').hidden = !right;
    $('action-strip').classList.toggle('more-left', left);
    $('action-strip').classList.toggle('more-right', right);
    if (right) {
      const edge = bar.getBoundingClientRect().right;
      const hidden = [...bar.querySelectorAll('.ability-card')].filter(c => c.getBoundingClientRect().left >= edge - 24).length;
      $('action-strip-more').textContent = hidden ? String(hidden) : '';
    }
  }
  function keepSelectedCardInView() {
    const bar = $('action-bar');
    // Move is selected for the player at the start of a turn and sits last: following it would
    // hide the weapons and spells.
    const card = bar.querySelector('.ability-card.selected:not(.kind-move)');
    if (!card) return;
    const b = bar.getBoundingClientRect(), c = card.getBoundingClientRect();
    if (c.left < b.left + 28) bar.scrollLeft -= (b.left + 28) - c.left;
    else if (c.right > b.right - 28) bar.scrollLeft += c.right - (b.right - 28);
  }
  function scrollStrip(direction) {
    const bar = $('action-bar');
    bar.scrollBy({ left: direction * Math.max(120, bar.clientWidth * 0.8), behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  function chipTargetText(a) {
    const t = targets().find(u => u.id === a.target_id);
    const counts = new Map();
    for (const id of a.target_ids || []) counts.set(id, (counts.get(id) || 0) + 1);
    const allocLbl = [...counts].map(([id, c]) => `${nameOf(id)}${c > 1 ? ' ×' + c : ''}`).join(' + ');
    return a.cells ? aimLabel(a) : (allocLbl || t?.name || (hasPosition(a) ? cellName(a.x, a.y) : ''));
  }

  function renderHotbarPopbar(groups) {
    const group = groups.find(g => g.key === selectedGroup);
    const list = group ? groupActions() : [];
    const pop = $('hotbar-popbar'), optBox = $('action-options'), tgtBox = $('target-options'), priBox = $('popbar-primary');
    const rayLocked = isRayContinuation();
    $('chooser-back').hidden = rayLocked;
    if (!group || !canAct() || !list.length) {
      pop.hidden = true;
      $('combat-dock')?.classList.remove('is-picking');
      optBox.replaceChildren(); tgtBox.replaceChildren(); priBox?.replaceChildren();
      $('action-hint').textContent = state.phase === 'finished' ? 'The fight is over.'
        : state.pending_decision ? 'Answer the prompt above.'
        : watching ? 'Watching: the engine plays both sides.'
        : busy ? 'Resolving…'
        : !state.can_act ? 'The monsters are acting.'
        : 'Pick an action card, or click a highlighted square to move.';
      return;
    }
    const optParts = [];
    let primaryBtnHtml = '';
    const levels = levelsOf(list);
    const lv = levels.includes(selectedLevel) ? selectedLevel : levels[0];
    const opts = optionsOf(list.filter(a => paymentKey(a) === (lv ?? null)));
    const op = opts.includes(selectedOption) ? selectedOption : opts[0];
    const pill = (attr, val, txt, on, cls = '') => `<button class="option-pill ${cls} ${on ? 'selected' : ''}" data-${attr}="${escape(val)}" aria-pressed="${on}">${escape(txt)}</button>`;
    const variants = variantsOf(group.actions), noun = variantNoun(group.actions);
    if (variants.length > 1) {
      const vr = variantOf(list[0]).value;
      optParts.push(`<span class="option-row variant-row"><span class="option-name">${escape(noun)}</span>${variants.map(v => pill('variant', v, variantText(noun, v), v === vr, noun === 'Damage type' ? `dmg-chip dmg-${v}` : '')).join('')}</span>`);
    }
    if (levels.length > 1) optParts.push(`<span class="option-row"><span class="option-name">Slot</span>${levels.map(l => pill('level', l, l === 'free' ? 'Free use' : l === '0' ? 'Cantrip' : `Level ${l}`, l === lv)).join('')}</span>`);
    if (opts.length > 1) optParts.push(`<span class="option-row"><span class="option-name">${group.kind === 'spell' ? 'Metamagic' : 'Mode'}</span>${opts.map(o => pill('option', o, o === '' ? 'Standard' : niceName(o), o === op)).join('')}</span>`);

    const cur = currentActions();
    const isLandsAidGroup = cur.length > 0 && cur.every(a => a.kind === 'lands_aid');
    if (isLandsAidGroup) {
      const activeLa = (armed && cur.find(a => a.id === armed.id)) || cur[0];
      if (!landsAidSel || landsAidSel.centerId !== activeLa.id) {
        landsAidSel = {
          centerId: activeLa.id,
          x: activeLa.x,
          y: activeLa.y,
          dmg: new Set(activeLa.damage_target_ids || []),
          heal: activeLa.heal_target_id || '',
        };
      }
      const su = Array.isArray(activeLa.sphere_units) ? activeLa.sphere_units : [];
      const dmgRow = su.map(u => {
        const on = landsAidSel.dmg.has(u.id);
        return `<button class="option-chip${on ? ' selected' : ''}" data-la-dmg="${escape(u.id)}" aria-pressed="${on}">${escape(u.name)}</button>`;
      }).join('');
      const actorTeam = activeUnit()?.team;
      const healUnits = su.filter(u => !actorTeam || u.team === actorTeam);
      const healRow = `<button class="option-chip${landsAidSel.heal === '' ? ' selected' : ''}" data-la-heal="" aria-pressed="${landsAidSel.heal === ''}">None</button>` + healUnits.map(u => {
        const on = landsAidSel.heal === u.id;
        return `<button class="option-chip${on ? ' selected' : ''}" data-la-heal="${escape(u.id)}" aria-pressed="${on}">${escape(u.name)} (${u.hp}/${u.max_hp})</button>`;
      }).join('');
      optParts.push(`<span class="option-row" data-la-picker="1"><span class="option-name">Sphere ${escape(cellName(activeLa.x, activeLa.y))} · Damage (2d6 Necrotic):</span>${dmgRow}</span>`);
      optParts.push(`<span class="option-row"><span class="option-name">Heal (2d6 HP, 1 creature):</span>${healRow}</span>`);
      primaryBtnHtml = `<button class="button primary" data-la-confirm="1">Invoke Land's Aid · ${escape(activeLa.cost || 'action · 1 Wild Shape')}</button>`;
    }
    if (isSplit(cur)) {
      const limits = cur.find(a => a.allocation).allocation;
      const total = limits.max, ids = [...limits.targets].sort();
      const used = allocationOrder.length;
      const isRaySplit = cur[0].spell === 'scorching_ray' || cur[0].spell === 'eldritch_blast';
      const noun = SPLIT_NOUNS[cur[0].spell] || 'targets';
      const counterText = isRaySplit ? `${noun} left: ${Math.max(0, total - used)}` : `${noun} ${used}/${total}`;
      const match = allocationMatch(cur);
      const splitWarns = match ? actionWarnings(match) : [];
      if (limits.heightened) optParts.push(`<span class="option-row">Heightened Spell: ${allocationOrder.length ? `${escape(nameOf(allocationOrder[0]))} has` : 'your first pick has'} Disadvantage on the save.</span>`);
      if (limits.apart_ft) optParts.push(`<span class="option-row${farApart(limits.apart_ft, allocationOrder) ? ' option-warn' : ''}">Targets must be within ${limits.apart_ft} ft of each other.</span>`);
      for (const w of splitWarns) optParts.push(`<span class="option-row option-warn">${escape(w)}</span>`);
      const orderNote = isRaySplit && allocationOrder.length
        ? `<span class="alloc-order">${allocationOrder.map((id, i) => `${i + 1}: ${escape(nameOf(id))}`).join(' → ')}</span><button class="option-pill" data-alloc-undo="1" aria-label="Undo last pick">↩ Undo</button>`
        : '';
      optParts.push(`<span class="allocation${isRaySplit ? ' ray-allocation' : ''}"><span class="option-name">${counterText}</span>${ids.map(id => {
        const c = allocation.get(id) || 0;
        return `<span class="alloc-row"><span>${escape(nameOf(id))}</span><button class="alloc-step" data-alloc-dec="${escape(id)}" aria-label="One fewer on ${escape(nameOf(id))}" ${!c ? 'disabled' : ''}>−</button><b>${c}</b><button class="alloc-step" data-alloc-inc="${escape(id)}" aria-label="One more on ${escape(nameOf(id))}" ${allocationRoom(cur, id) ? '' : 'disabled'}>+</button></span>`;
      }).join('')}${orderNote}</span>`);
      primaryBtnHtml = `<button class="button primary${splitWarns.length ? ' friendly-fire' : ''}" data-alloc-confirm="1" ${!match ? 'disabled' : ''}>Cast ${escape(group.label)}${match?.cost ? ' · ' + escape(match.cost) : ''}</button>`;
    } else if (isSingleRayGroup(cur)) {
      const rayNum = Number(cur[0].ray_number) || 1;
      const rayTotal = Number(cur[0].ray_count) || 3;
      const raysLeft = Math.max(1, rayTotal - rayNum + 1);
      optParts.push(`<span class="allocation ray-allocation"><span class="option-name">rays left: ${raysLeft} (${rayNum}/${rayTotal})</span>${cur.map(a => {
        const tName = chipTargetText(a) || a.label;
        const cov = coverText(a);
        const warnCls = hasWarning(a) ? ' friendly-fire' : '';
        return `<span class="alloc-row${warnCls}"><span>${escape(tName)}${cov ? ' · ' + escape(cov) : ''}</span><button class="alloc-step ray-fire-btn" data-ray-fire="${escape(a.id)}" aria-label="Fire ray at ${escape(tName)}" title="Fire ray ${rayNum} at ${escape(tName)}">⚡</button></span>`;
      }).join('')}</span>`);
    }
    optBox.innerHTML = optParts.join('');

    const chips = [];
    const _popActor = activeUnit();
    const _popFoes = (state.units || []).filter(u => u.alive !== false && _popActor && u.team !== _popActor.team);
    const nearestFoe = a => {
      let best = null, dist = 999;
      for (const f of _popFoes) {
        const d = Math.max(Math.abs(a.x - f.x), Math.abs(a.y - f.y)) * 5;
        if (d < dist) { dist = d; best = f; }
      }
      return { foe: best, dist };
    };
    if (group.kind === 'move') {
      if (armed && cur.some(a => a.id === armed.id)) {
        const oa = oaWarning(armed);
        chips.push(`<button class="target-chip confirm friendly-fire" data-action="${escape(armed.id)}">Confirm move → ${escape(cellName(armed.x, armed.y))}${armed.cost ? ' · ' + escape(armed.cost) : ''}${oa ? ' · ' + escape(oa) : ''}</button>`);
      }
      // Destination chips: the 2D fallback and keyboard players need them; one per square, cheapest path.
      if (sceneUnavailable || $('move-chips-toggle').checked) {
        const bySquare = new Map();
        for (const a of cur) {
          const key = `${a.x},${a.y}`;
          if (!bySquare.has(key) || pathCost(a) < pathCost(bySquare.get(key))) bySquare.set(key, a);
        }
        const actor = activeUnit();
        const ordered = [...bySquare.values()].sort((a, b) => pathCost(a) - pathCost(b) || (a.y - b.y) || (a.x - b.x));
        for (const a of ordered) {
          if (armed && armed.id === a.id) continue;
          const dir = actor ? compass(a.x - actor.x, a.y - actor.y) : '';
          const oa = oaWarning(a);
          chips.push(`<button class="target-chip move-chip${oa ? ' friendly-fire' : ''}" data-action="${escape(a.id)}">→ ${escape(cellName(a.x, a.y))} · ${escape(a.cost || '')}${dir ? ' · ' + escape(dir) : ''}${oa ? ' · ' + escape(oa) : ''}</button>`);
        }
      }
    } else if (cur.length && cur.every(a => a.kind === 'spiritual_weapon_move')) {
      const ordered = [...cur].sort((a, b) => nearestFoe(a).dist - nearestFoe(b).dist || (a.y - b.y) || (a.x - b.x));
      for (const a of ordered) {
        const near = nearestFoe(a);
        const suffix = near.foe ? ` · ${near.dist} ft to ${near.foe.name}` : '';
        chips.push(`<button class="target-chip move-chip" data-action="${escape(a.id)}">→ ${escape(cellName(a.x, a.y))}${escape(suffix)}</button>`);
      }
    } else if (!isSplit(cur)) {
      const seen = new Set();
      const mapAimed = isMapAimedAreaGroup(cur);
      const squareTargeted = isSquareTargetedGroup(cur) && !sceneUnavailable && !$('move-chips-toggle')?.checked;
      const singleRay = isSingleRayGroup(cur);
      if (armed && cur.some(a => a.id === armed.id)) {
        const tgt = armed.cells ? aimLabel(armed) : chipTargetText(armed);
        const cov = coverText(armed);
        const defTxt = defenseText(armed);
        const warns = actionWarnings(armed);
        const bits = [
          tgt ? `Cast ${armed.label} → ${tgt}` : `Confirm ${armed.label}`,
          hitsLabel(armed),
          defTxt,
          cov,
          ...warns,
          armed.cost,
        ].filter(Boolean);
        if (armed.kind !== 'lands_aid') {
          primaryBtnHtml = `<button class="button primary${hasWarning(armed) ? ' friendly-fire' : ''}" data-action="${escape(armed.id)}">${escape(bits.join(' · '))}</button>`;
        }
      }
      const mine = choices.filter(c => list.some(a => a.id === c.id));
      const heardInvisibleAt = a => (state.units || []).find(u => isInvisibleHeard(u) && hasPosition(a) && atCell(u, a.x, a.y)) || null;
      const rawTargetActs = (mapAimed || singleRay || squareTargeted)
        ? []
        : (mine.length ? mine : cur.filter(a => {
            if (a.square_attack) return Boolean(heardInvisibleAt(a)) || sceneUnavailable;
            if (a.cells && !a.hits?.length && !a.allies?.length) return false;
            return hasTarget(a) || a.target_ids?.length || !hasPosition(a) || a.cells || hasPosition(a);
          }));
      const targetActs = rawTargetActs.length > 16 && rawTargetActs.every(a => hasPosition(a) && !hasTarget(a) && !a.cells)
        ? [...rawTargetActs].sort((a, b) => nearestFoe(a).dist - nearestFoe(b).dist || (a.y - b.y) || (a.x - b.x)).slice(0, 12)
        : rawTargetActs;
      for (const a of targetActs) {
        if (seen.has(a.id) || (armed && armed.id === a.id)) continue;
        seen.add(a.id);
        const heardUnit = a.square_attack ? heardInvisibleAt(a) : null;
        const tgt = heardUnit ? `${heardUnit.name} (Invisible — heard here)` : chipTargetText(a);
        const hits = hitsLabel(a), cov = coverText(a), defTxt = defenseText(a), warns = actionWarnings(a);
        const disTag = a.disadvantage ? 'Disadvantage' : '';
        const rayTag = a.ray_count ? ` [Ray ${a.ray_number}/${a.ray_count}]` : '';
        const head = tgt ? `${a.label}${rayTag} → ${tgt}` : `${a.label}${rayTag}`;
        const bits = [head, disTag, defTxt, cov, ...warns, a.cost, hits].filter(Boolean);
        chips.push(`<button class="target-chip ${hasWarning(a) ? 'friendly-fire' : ''}" data-action="${escape(a.id)}" title="${escape(a.description || head)}">${escape(bits.join(' · '))}</button>`);
      }
    }
    tgtBox.innerHTML = chips.join('');
    if (priBox) priBox.innerHTML = primaryBtnHtml;
    const inline = $('ability-info-inline'), toggle = $('ability-info-toggle');
    inline.innerHTML = abilityInfoHtml(infoForGroup(group.key));
    inline.hidden = !infoOpen;
    toggle.setAttribute('aria-expanded', String(infoOpen));
    toggle.classList.toggle('selected', infoOpen);
    const hasSquarePrompt = isSquareTargetedGroup(cur) && !sceneUnavailable;
    const popVisible = Boolean(optParts.length || chips.length || primaryBtnHtml || infoOpen || hasSquarePrompt || isMapAimedAreaGroup(cur));
    pop.hidden = !popVisible;
    $('combat-dock')?.classList.toggle('is-picking', popVisible && group.kind !== 'move');
    const selfOnly = isSelfOnlyGroup(cur);
    const actor = activeUnit();
    const actorName = actor?.name || 'the active hero';
    const hasBoardHighlight = Boolean(
      (selfOnly && actor)
      || cur.some(a => hasPosition(a) || hasTarget(a) || a.target_ids?.length)
    );
    const _isDirArea = isMapAimedAreaGroup(cur) && cur.every(isDirectionalAreaAction);
    const _isPtArea = isMapAimedAreaGroup(cur) && cur.every(isPointAreaAction);
    const _isSqTarget = isSquareTargetedGroup(cur);
    $('action-hint').textContent = cur[0]?.ray_count
      ? `Tap a target to fire Scorching Ray ${cur[0].ray_number} of ${cur[0].ray_count} (rays left: ${Math.max(1, cur[0].ray_count - cur[0].ray_number + 1)})${cur[0].cost ? ` · ${cur[0].cost}` : ''}.`
      : isSplit(cur)
        ? `${group.label}: tap creatures on the map or use + / − above (${allocationOrder.length} of ${cur.find(a => a.allocation).allocation.max}), then press Cast.`
      : _isDirArea
        ? (armed && cur.some(a => a.id === armed.id)
            ? `${group.label} (${aimLabel(armed)}): tap again or press Cast to fire.`
            : `${group.label}: tap a square on the map in the direction to aim.`)
        : _isPtArea
          ? (armed && cur.some(a => a.id === armed.id)
              ? (armed.kind === 'lands_aid'
                  ? `Land's Aid (${aimLabel(armed)}): adjust damage/heal above, then press Invoke Land's Aid.`
                  : `${group.label} (${aimLabel(armed)}): tap the same square again or press Cast to confirm.`)
              : `${group.label}: tap a centre square on the map to aim (occupied squares allowed).`)
      : _isSqTarget
        ? `${group.label}: click a highlighted square on the map${cur[0]?.spell === 'find_steed' ? ' to summon' : ''}.`
      : armed && armed.kind === 'move' && oaWarning(armed)
        ? `${oaWarning(armed)}. Press Confirm above (or click ${cellName(armed.x, armed.y)} again) to move anyway.`
        : armed && !armed.cells && actionWarnings(armed).length
          ? `${actionWarnings(armed).join(' ')} Press Confirm above${selfOnly && actor ? ` (or tap ${actorName})` : ''} to proceed anyway.`
          : group.kind === 'move'
            ? `${group.label}: click a highlighted square${sceneUnavailable ? ' on the map or a square below' : ''}.`
            : cur[0]?.kind === 'spiritual_weapon_move'
              ? `${group.label}: click a highlighted square on the map or a square above.`
              : selfOnly
                ? (cur.length === 1 || (armed && cur.some(a => a.id === armed.id)))
                  ? `${group.label}: tap ${actorName} or the button above to use it.`
                  : `${group.label}: pick a choice above to use it.`
                : cur.some(a => a.square_attack)
                  ? `${group.label}: click a highlighted creature, or click any square in range to attack blindly (Disadvantage).`
                  : hasBoardHighlight
                    ? `${group.label}: click a highlighted creature or a choice above.`
                    : `${group.label}: pick a choice above.`;
    const popTitle = $('popbar-title'), popHint = $('popbar-hint');
    if (popTitle) popTitle.textContent = group.label;
    if (popHint) {
      const fullHint = $('action-hint').textContent || '';
      const pref = `${group.label}: `;
      popHint.textContent = fullHint.startsWith(pref) ? fullHint.slice(pref.length) : fullHint;
    }
  }

  // The engine's log, with what the page reads from it set apart: Sanctuary saves and its end,
  // and the running death-save tally after each death save or failure from a hit.
  function displayLog() {
    const logs = Array.isArray(state?.log) ? state.log : [];
    if (!logs.length) return logs;
    const first = logs[0].id, last = logs[logs.length - 1].id;
    const { notes } = vitals();
    const ends = [...derived.wardEnds.values()].filter(w => {
      if (w.after < first || w.after > last) return false;
      const needle = w.name ? `${w.name}'s Sanctuary ends` : 'Sanctuary ends';
      const lo = Number.isFinite(w.before) ? w.before : (w.after - 1);
      return !logs.some(e => e.id > lo && e.id <= w.after && String(e.text || '').includes(needle));
    });
    const hidePlaceLine = state?.phase !== 'setup' && Boolean(storyRun || journeyRun || sandboxRun);
    const out = [];
    for (const entry of logs) {
      const text = String(entry.text || '');
      if (hidePlaceLine && /^Place figures, then Start combat\./i.test(text)) continue;
      const note = notes[entry.id];
      const ward = WARD_SAVE.test(text);
      out.push(note ? { ...entry, extra: deathSaveNote(note), mark: 'death' } : ward ? { ...entry, mark: 'ward' } : entry);
      for (const w of ends) if (w.after === entry.id) out.push({ id: w.id, round: entry.round, text: w.text, tone: 'status', mark: 'ward' });
    }
    return out;
  }

  const LOG_COND_RE = /\b(Paralyzed|Poisoned|Frightened|Prone|Turned|Charmed|Restrained|Stunned|Blinded|Invisible|Hidden|Incapacitated|Unconscious|Stable|Concentrating|Concentration|Opportunity Attack|Disadvantage|Advantage|Resistance|Resisted|Vulnerability|Vulnerable|Immune|Half on save|Critical hit)\b/g;
  const LOG_ROLL_RE = /(\([^()]*\b(?:vs\s+(?:AC|DC)|d\d+\s*\(\d+\)|Stealth\s+\d+|DC\s+\d+)[^()]*\)|\bd\d+\(\d+\)(?:\s*[+-]\s*\d+)?(?:\s*=\s*\d+)?)/gi;
  const LOG_DMG_RE = /(\b\d+\s+(?:acid|bludgeoning|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder|additional\s+\w+)\s+damage\b)/gi;
  const LOG_HEAL_RE = /(\b(?:regains?|heals?(?:\s+for)?|restores?)\s+\d+\s*(?:HP|hit points)?\b|\+\d+\s*(?:HP|temp HP)\b)/gi;
  const LOG_MOVE_RE = /moves from \[(\d+),\s*(\d+)\] to \[(\d+),\s*(\d+)\]/i;

  function logEntryCategory(entry) {
    const tone = entry.tone || 'info';
    const text = String(entry.text || '');
    if (tone === 'turn' || tone === 'end') return 'always';
    if (tone === 'spell' || /\bcasts\b|\bspell\b|\bcantrip\b|\bmetamagic\b|\bconcentration\b/i.test(text)) return 'spell';
    if (tone === 'hit' || tone === 'miss' || tone === 'damage' || /\bhits\b|\bmisses\b|\bdamage\b|\bheals?\b|\bregains\b|\bdeath\b/i.test(text)) return 'combat';
    if (tone === 'status' || entry.mark === 'ward' || entry.mark === 'death' || LOG_COND_RE.test(text)) return 'status';
    return 'info';
  }

  function logEntryMatchesFilter(entry, filter) {
    if (filter === 'all') return true;
    const cat = logEntryCategory(entry);
    if (cat === 'always') return true;
    if (filter === 'combat') return cat === 'combat';
    if (filter === 'spell') return cat === 'spell';
    if (filter === 'status') return cat === 'status' || entry.mark === 'death' || entry.mark === 'ward';
    return true;
  }

  function logEntryIconAndFlags(entry) {
    const tone = entry.tone || 'info';
    const text = String(entry.text || '');
    const isCrit = /\bcritically hits\b|\bcritical hit\b/i.test(text);
    const isHeal = /\bheals?\b|\bregains?\s+\d+\s*HP\b|\bSecond Wind\b|\bLay on Hands\b|\bPreserve Life\b/i.test(text);
    const isDeath = entry.mark === 'death' || /\bdeath save\b|\bdeath fail\b|\bfalls unconscious\b|\bdrops to 0 HP\b|\bdies\b/i.test(text);
    const isMove = LOG_MOVE_RE.test(text);
    let icon = 'ico-dice';
    if (tone === 'end') icon = 'ico-star';
    else if (tone === 'turn') icon = 'ico-play';
    else if (isDeath) icon = 'ico-close';
    else if (isCrit) icon = 'ico-spark';
    else if (isHeal) icon = 'ico-plus';
    else if (tone === 'spell') icon = 'ico-spark';
    else if (entry.mark === 'ward' || /\bShield\b|\bSanctuary\b|\bDodge\b|\bwards off\b/i.test(text)) icon = 'ico-shield';
    else if (tone === 'hit' || tone === 'damage') icon = 'ico-swords';
    else if (tone === 'miss') icon = 'ico-wing';
    else if (isMove) icon = 'ico-move';
    else if (tone === 'status') icon = 'ico-spark';
    else icon = 'ico-dice';
    return { icon, isCrit, isHeal, isDeath, isMove };
  }

  function logDescriptiveSubline(entry, unitsByName) {
    const text = String(entry.text || '');
    const mv = text.match(LOG_MOVE_RE);
    if (mv) {
      const dx = Math.abs(Number(mv[3]) - Number(mv[1]));
      const dy = Math.abs(Number(mv[4]) - Number(mv[2]));
      const sq = Math.max(dx, dy);
      if (sq > 0) return `Moved ${sq * 5} ft (${sq} ${sq === 1 ? 'square' : 'squares'}).`;
    }
    if (/— turn begins\.$/.test(text)) {
      const actorName = text.replace(/\s*—\s*turn begins\.$/, '').trim();
      const u = unitsByName.get(actorName);
      if (u && !u.hidden) {
        const side = u.team === 'heroes' ? 'Hero' : 'Enemy';
        const conds = Array.isArray(u.conditions) && u.conditions.length ? u.conditions.slice(0, 3).join(', ') : '';
        if (isMonsterHidden(u)) {
          return [side, monsterHealthWord(u), conds].filter(Boolean).join(' · ');
        }
        const hp = Number.isFinite(u.hp) && Number.isFinite(u.max_hp) ? `HP ${u.hp}/${u.max_hp}` : '';
        const ac = Number.isFinite(u.ac) ? `AC ${u.ac}` : '';
        return [side, hp, ac, conds].filter(Boolean).join(' · ');
      }
      return '';
    }
    if (/\buses Dash\b/i.test(text)) return 'Action: doubles movement speed for this turn.';
    if (/\buses Dodge\b/i.test(text)) return 'Action: incoming attacks have Disadvantage; DEX saves have Advantage until next turn.';
    if (/\buses Disengage\b/i.test(text)) return 'Action: movement will not provoke Opportunity Attacks this turn.';
    if (/\bstands up\b/i.test(text)) return 'Spends half movement speed to end the Prone condition.';
    if (/\bcritically hits\b/i.test(text)) return 'Critical hit: damage dice are rolled twice.';
    if (/\bloses concentration\b/i.test(text)) return 'Concentration spell ends immediately.';
    if (/\bfalls unconscious\b|\bdrops to 0 HP\b/i.test(text)) return 'Incapacitated & Prone; death saving throws begin on next turn.';
    return '';
  }

  function buildRichLogFragment(text, unitsByName) {
    const frag = document.createDocumentFragment();
    const names = [...unitsByName.keys()].sort((a, b) => b.length - a.length);
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const namePart = names.length ? `(?<name>${names.map(esc).join('|')})` : '';
    const parts = [
      `(?<roll>${LOG_ROLL_RE.source})`,
      `(?<dmg>${LOG_DMG_RE.source})`,
      `(?<heal>${LOG_HEAL_RE.source})`,
      `(?<cond>${LOG_COND_RE.source})`,
      namePart,
    ].filter(Boolean);
    const master = new RegExp(parts.join('|'), 'gi');
    let last = 0, afterRoll = false;
    // A roll often fills its line, so the text after it must not start with "; " or be a lone full stop.
    const plain = part => frag.append(document.createTextNode(afterRoll ? part.replace(/^[;,]\s*/, ' ').replace(/^\.$/, '') : part));
    for (const m of text.matchAll(master)) {
      const idx = m.index ?? 0;
      if (idx > last) plain(text.slice(last, idx));
      const raw = m[0];
      const g = m.groups || {};
      const span = document.createElement('span');
      if (g.roll) {
        span.className = 'log-roll-tag';
        span.textContent = raw;
      } else if (g.dmg) {
        span.className = 'log-dmg';
        span.textContent = raw;
      } else if (g.heal) {
        span.className = 'log-heal-amt';
        span.textContent = raw;
      } else if (g.cond) {
        span.className = 'log-cond-tag';
        span.textContent = raw;
      } else if (g.name) {
        const u = unitsByName.get(raw) || [...unitsByName.entries()].find(([k]) => k.toLowerCase() === raw.toLowerCase())?.[1];
        span.className = u?.team === 'heroes' ? 'log-name-hero' : 'log-name-enemy';
        span.textContent = raw;
      } else {
        span.textContent = raw;
      }
      frag.append(span);
      afterRoll = Boolean(g.roll);
      last = idx + raw.length;
    }
    if (last < text.length) plain(text.slice(last));
    return frag;
  }

  function renderLog() {
    const el = $('combat-log');
    const allLogs = displayLog();
    const logs = allLogs.filter(e => logEntryMatchesFilter(e, logFilter));
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    const key = e => `${logFilter}|${e.id}|${e.extra || ''}`;
    const prefix = lastLogIds.length <= logs.length && lastLogIds.every((id, idx) => id === key(logs[idx] || {}));
    if (!prefix || !lastLogIds.length) { el.replaceChildren(); lastLogIds = []; }
    const fresh = logs.slice(lastLogIds.length);
    const unitsByName = new Map();
    if (Array.isArray(state?.units)) {
      for (const u of state.units) {
        if (u?.name) unitsByName.set(u.name, u);
      }
    }
    for (const entry of fresh) {
      const row = document.createElement('div');
      const tone = ['info', 'hit', 'miss', 'spell', 'turn', 'status', 'end'].includes(entry.tone)
        ? entry.tone
        : (entry.tone === 'damage' ? 'hit' : 'info');
      const { icon, isCrit, isHeal, isDeath } = logEntryIconAndFlags(entry);
      let cls = `log-entry ${tone}`;
      if (entry.mark) cls += ` log-${entry.mark}`;
      if (isCrit) cls += ' log-crit';
      if (isHeal) cls += ' log-heal';
      if (isDeath && !entry.mark) cls += ' log-death';
      if (tone === 'turn') {
        const actorName = String(entry.text || '').replace(/\s*—\s*turn begins\.$/, '').trim();
        const u = unitsByName.get(actorName);
        if (u && u.team !== 'heroes') cls += ' is-enemy-turn';
      }
      row.className = cls;
      const r = document.createElement('span');
      r.className = 'log-round';
      r.textContent = `R${(Number(entry.round) || 0) + 1}`;
      const ic = document.createElement('span');
      ic.className = 'log-icon';
      ic.setAttribute('aria-hidden', 'true');
      ic.innerHTML = `<svg class="ico ico-xs" aria-hidden="true"><use href="#${icon}"></use></svg>`;
      const body = document.createElement('div');
      body.className = 'log-body';
      const main = document.createElement('span');
      main.className = 'log-main';
      main.append(buildRichLogFragment(String(entry.text || ''), unitsByName));
      body.append(main);
      const sub = logDescriptiveSubline(entry, unitsByName);
      if (sub) {
        const sEl = document.createElement('span');
        sEl.className = 'log-sub';
        sEl.textContent = sub;
        body.append(sEl);
      }
      if (entry.extra) {
        const x = document.createElement('span');
        x.className = 'log-extra';
        x.textContent = entry.extra;
        body.append(x);
      }
      row.append(r, ic, body);
      el.append(row);
    }
    lastLogIds = logs.map(key);
    if (!logs.length) {
      el.innerHTML = allLogs.length
        ? '<p class="log-empty">No events match this filter.</p>'
        : '<p class="log-empty">No events yet.</p>';
    }
    if (nearBottom || !prefix) { el.scrollTop = el.scrollHeight; $('latest-button').hidden = true; }
    else if (fresh.length) $('latest-button').hidden = false;
  }

  function renderControls() {
    const finished = state?.phase === 'finished', setup = state?.phase === 'setup';
    const computerTurn = state?.phase === 'enemy' && !state?.can_act;
    const watchBtn = $('watch-button');
    watchBtn.disabled = !state || busy || finished || setup;
    watchBtn.classList.toggle('is-watching', watching);
    watchBtn.querySelector('.btn-ico-use')?.setAttribute('href', watching ? '#ico-stop' : '#ico-play');
    const watchLbl = watchBtn.querySelector('.btn-label');
    if (watchLbl) watchLbl.textContent = watching ? 'Stop watching' : 'Watch';
    watchBtn.setAttribute('aria-pressed', String(watching));
    const pauseBtn = $('pause-button');
    pauseBtn.disabled = !state || finished || setup || (!watching && state.phase === 'enemy' && state.can_act);
    pauseBtn.querySelector('.btn-ico-use')?.setAttribute('href', paused ? '#ico-play' : '#ico-pause');
    pauseBtn.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
    $('step-button').disabled = !state || busy || finished || (!computerTurn && !watching);
    $('end-button').disabled = !canAct() || actions().some(a => a.ray_number > 1) || !!state?.command_must_act;
    $('end-button').querySelector('span').textContent = state?.champion_interrupt ? 'STAY HERE' : 'END TURN';
    $('end-button').querySelector('small').textContent = state?.champion_interrupt ? 'Decline the free move' : 'Next creature →';
    $('new-button').disabled = busy || !state;
    $('again-button').disabled = busy;
    if (!state) return;
    const inStory = !!storyRun && state.level?.encounter === storyRun.encounter && state.level?.id === storyRun.preset;
    const inSandbox = !!sandboxRun && state.level?.encounter === 'sandbox';
    const inJourney = !!journeyRun && state.level?.encounter === `journey_${journeyRun.place}`;
    const openLevelsLbl = $('open-levels-btn')?.querySelector('.btn-label');
    if (openLevelsLbl) openLevelsLbl.textContent = inStory ? 'Story map' : inSandbox ? 'Sandbox' : inJourney ? 'Green Road' : 'Levels';
    $('map-name').textContent = inStory && storyRun.title ? `${storyRun.title} · ${state.map.name}`
      : inSandbox ? `Sandbox · ${state.map.name}`
      : inJourney && journeyRun.title ? `${journeyRun.title} · ${state.map.name}`
      : state.level && state.level.encounter_name !== state.map.name
        ? `${state.level.encounter_name} · ${state.map.name}` : state.map.name;
    const unit = activeUnit();
    const ind = $('turn-indicator');
    ind.classList.toggle('enemy', state.phase === 'enemy');
    ind.querySelector('span').textContent = setup ? 'Deployment'
      : finished ? 'Finished'
      : playing ? `${unit?.name || 'A creature'} acting`
      : busy ? 'Resolving…'
      : paused ? 'Paused'
      : `${unit?.name || 'A creature'}’s turn`;
    $('result-overlay').hidden = !finished;
    if (finished) {
      const outcome = state.winner === 'heroes' ? 'win' : state.winner === 'monsters' ? 'loss' : 'draw';
      $('result-overlay').dataset.outcome = outcome;
      $('result-title').textContent = { win: 'The heroes prevail', loss: 'The party has fallen', draw: 'No one is left standing' }[outcome];
      $('result-detail').textContent = inStory ? {
        win: 'Every roll is in the log. The story goes on.',
        loss: 'Try another plan: the log shows every roll. Retry the battle, or go back to the map.',
        draw: 'The fight ended without a winner. Retry the battle, or go back to the map.',
      }[outcome] : inSandbox ? {
        win: 'Victory on your custom battlefield! Replay it or head back to the Sandbox to tweak the map.',
        loss: 'The party fell on your custom map. Tweak the layout or roster in the Sandbox, or try again.',
        draw: 'The fight ended without a winner. Replay or edit your map in the Sandbox.',
      }[outcome] : inJourney ? {
        win: 'The road ahead opens. Return to the Green Road to claim your camp.',
        loss: 'The party fell on the road. Try again, or regroup at camp to pick another fork.',
        draw: 'The fight ended without a winner. Try again, or regroup at camp.',
      }[outcome] : {
        win: 'Every roll is in the log. Play the level again, or choose another.',
        loss: 'Try another plan: the log shows every roll.',
        draw: 'The fight ended without a winner.',
      }[outcome];
      $('practice-result-actions').hidden = inStory || inSandbox || inJourney;
      $('story-result-actions').hidden = !inStory;
      if ($('sandbox-result-actions')) $('sandbox-result-actions').hidden = !inSandbox;
      if ($('journey-result-actions')) $('journey-result-actions').hidden = !inJourney;
      $('story-continue-button').hidden = outcome !== 'win';
      $('story-retry-button').hidden = outcome === 'win';
      if ($('journey-continue-button')) $('journey-continue-button').hidden = outcome !== 'win';
      if ($('journey-retry-button')) $('journey-retry-button').hidden = outcome === 'win';
      if ($('journey-camp-button')) $('journey-camp-button').hidden = outcome === 'win';
      const signal = `${state.encounter_id}:${state.revision}`;
      if (finishedSignal !== signal) {
        finishedSignal = signal;
        window.FFSound?.finish(outcome);
        if (inJourney && outcome === 'win') {
          let prevSig = null;
          try { prevSig = window.sessionStorage.getItem(JOURNEY_LAST_SIG_KEY); } catch {}
          if (prevSig !== signal) {
            const placeId = journeyRun.place;
            journeyWinPromise = loadJourneyModule()
              .then(async journey => {
                await journey.ensureLoaded();
                if (journey.recordVictory(placeId, signal)) {
                  try { window.sessionStorage.setItem(JOURNEY_LAST_SIG_KEY, signal); } catch {}
                }
              })
              .catch(() => {});
          }
        }
        document.dispatchEvent(new CustomEvent('ff:finished', { detail: {
          outcome, encounter: state.level?.encounter, preset: state.level?.id,
          story: inStory ? { ...storyRun } : null,
          journey: inJourney ? { ...journeyRun } : null,
        } }));
      }
    }
  }

  function render() {
    try { return renderAll(); } finally { cameraCues(); }
  }
  function isPendingPromptCritical(dec) {
    if (!dec) return false;
    if (dec.is_critical || dec.critical) return true;
    if (/critical hit/i.test(String(dec.prompt || ''))) return true;
    // Check recent log lines since the last turn-begin entry for the triggering natural 20 / critical hit
    const logs = Array.isArray(state?.log) ? state.log : [];
    const actor = state?.units?.find(u => u.id === dec.actor_id);
    const actorName = actor?.name || '';
    for (let i = logs.length - 1; i >= Math.max(0, logs.length - 8); i--) {
      const t = String(logs[i]?.text || '');
      if (logs[i]?.tone === 'turn') break;
      if (/\bcritical hit\b|\bd20\(20\)/i.test(t) && (!actorName || t.includes(actorName))) return true;
    }
    const recs = Array.isArray(state?.timeline) ? state.timeline : [];
    const lastRec = recs[recs.length - 1];
    if (lastRec && lastRec.source_id === dec.actor_id) {
      if ((lastRec.effects || []).some(e => e.critical)) return true;
      if ((lastRec.draws || []).some(d => Number(d.sides) === 20 && isCheckDraw(d) && keptValue(d) === 20 && d.who === dec.actor_id)) return true;
    }
    return false;
  }
  function renderReactionPrompt() {
    const box = $('reaction-prompt');
    const backdrop = $('reaction-backdrop');
    if (!box) return;
    const dec = state?.pending_decision;
    if (!dec || state?.phase === 'setup' || state?.phase === 'finished') {
      box.hidden = true;
      box.innerHTML = '';
      if (backdrop) backdrop.hidden = true;
      return;
    }
    const actor = state.units?.find(u => u.id === dec.actor_id);
    const actorName = actor ? actor.name : (dec.actor_id || 'Hero');
    const opts = Array.isArray(dec.options) ? dec.options : [];
    const kindBadge = dec.decision_class === 'zero_cost_defender_choice'
      ? 'Defender Choice (No Reaction)'
      : dec.decision_class === 'post_hit_bonus_action'
        ? 'Post-Hit Bonus Action'
        : dec.decision_class === 'post_hit_feature'
          ? 'Class Feature'
          : 'Reaction';
    const isSmite = dec.decision_class === 'post_hit_bonus_action' || /smite/i.test(String(dec.prompt || '')) || opts.some(o => /smite/i.test(String(o.label || '')));
    const isCrit = isSmite && isPendingPromptCritical(dec);
    const critPill = isCrit ? '<span class="react-crit-badge">CRITICAL HIT · double smite dice!</span>' : '';
    const buttons = opts.map((o, idx) => {
      const isDecline = o.id === 'decline';
      const hotkey = isDecline ? 'Esc' : String(idx + 1);
      const hint = o.blocks_attack === true
        ? ' <span class="react-hint blocks">(blocks attack)</span>'
        : o.blocks_attack === false
          ? ' <span class="react-hint guards">(+5 AC until next turn)</span>'
          : (o.detail ? ` <span class="react-hint">${escape(o.detail)}</span>` : '');
      return `<button type="button" class="button ${isDecline ? 'quiet' : 'primary'} react-opt-btn" data-react-window="${escape(dec.window_id)}" data-react-choice="${escape(o.id)}" ${busy ? 'disabled' : ''}><span class="ability-hotkey">${hotkey}</span><span>${escape(o.label)}${hint}</span></button>`;
    }).join('');
    box.innerHTML = `<div class="react-head"><span class="react-badge">${escape(kindBadge)}</span>${critPill}<strong>${escape(actorName)}</strong><span class="react-prompt-text">${escape(dec.prompt || '')}</span></div><div class="react-actions">${buttons}</div>`;
    box.hidden = false;
    if (backdrop) backdrop.hidden = false;
  }

  $('reaction-prompt')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-react-choice]');
    if (!btn || busy) return;
    const wid = Number(btn.dataset.reactWindow);
    const cid = btn.dataset.reactChoice;
    if (Number.isInteger(wid) && cid) request('react', { window_id: wid, choice_id: cid });
  });

  $('hero-roster')?.addEventListener('change', e => {
    const sel = e.target.closest('[data-reaction-pref-unit]');
    if (!sel || busy) return;
    request('reaction-pref', { unit_id: sel.dataset.reactionPrefUnit, pref: sel.value });
  });

  function renderAll() {
    syncMonsterVisibilityUI();
    renderStartScreen();
    renderControls();
    if (!state) return;
    renderSetup();
    renderInitiative();
    renderBoard();
    renderRoster();
    if ($('sheet-dialog').open) renderSheet();
    renderActions();
    renderReactionPrompt();
    renderLog();
    if (!playing) showLatestDice();
  }

  // --- Networking ----------------------------------------------------------------------
  function clearTimer() { if (timer !== null) { window.clearTimeout(timer); timer = null; } }

  function schedule() {
    clearTimer();
    if (startScreenOpen || !state || busy || paused || hadError || (!watching && state.pending_decision) || ['finished', 'setup'].includes(state.phase) || (!watching && (state.phase !== 'enemy' || state.can_act))) return;
    const rev = state.revision;
    if (lastAutoRevision === rev) {
      paused = true;
      showNotice('Automatic play paused: the game did not move on. Press Resume to try again.');
      render();
      return;
    }
    timer = window.setTimeout(() => {
      timer = null;
      if (!startScreenOpen && !busy && !paused && state?.revision === rev && (watching || (state.phase === 'enemy' && !state.can_act && !state.pending_decision))) {
        lastAutoRevision = rev;
        request('advance', { autoplay: watching });
      }
    }, watching ? (state.pending_decision ? 250 : 1000) : 900);
  }

  function showError(msg, showResume = false) {
    $('error-message').textContent = msg;
    $('error-banner').dataset.kind = 'error';
    if ($('resume-error-btn')) $('resume-error-btn').hidden = !showResume;
    $('error-banner').hidden = false;
  }
  function showNotice(msg, showResume = false) {
    $('error-message').textContent = msg;
    $('error-banner').dataset.kind = 'notice';
    if ($('resume-error-btn')) $('resume-error-btn').hidden = !showResume;
    $('error-banner').hidden = false;
  }

  function expandState(data) {
    if (data?.units?.some(u => u.hidden_from_heroes)) {
      data.units = data.units.filter(u => !u.hidden_from_heroes);
    }
    if (!Array.isArray(data?.action_defs) || !Array.isArray(data.actions)) return data;
    const names = new Map([...(data.units || []), ...(data.objects || [])].map(i => [i.id, i.name]));
    const actor = (data.units || []).find(u => u.id === data.turn_id);
    // Area squares arrive as cell numbers (y * width + x).
    const width = data.map?.width || 1;
    const areas = Object.fromEntries(Object.entries(data.areas || {}).map(([key, cells]) => [key, cells.map(n => [n % width, Math.floor(n / width)])]));
    // An area spell with Heightened Spell comes once per aim: offer each creature it can be put on.
    const rows = data.actions.flatMap(row => row.area && row.allocation
      ? row.allocation.targets.map((id, i) => ({ ...row, id: `al:${row.id}:${i}`, allocation: undefined, heightened: names.get(id) || id }))
      : [row]);
    data.actions = rows.map(row => {
      const action = { ...(data.action_defs[row.d] || {}), id: row.id };
      if (row.heightened) action.option = `${action.option} (${row.heightened})`;
      for (const k of ['target_ids', 'x', 'y', 'hits', 'allies', 'path', 'cost', 'cover', 'aid_no_hp_targets', 'sphere_units', 'damage_target_ids', 'heal_target_id', 'allocation']) if (row[k] !== undefined) action[k] = row[k];
      // A spell that splits darts, rays or targets comes as one action: mark every legal target.
      if (action.allocation) action.target_ids = action.allocation.targets;
      if (action.target_ids?.length) action.target_id = action.target_ids[0];
      if (row.area && areas[row.area]) action.cells = areas[row.area];
      const counts = new Map();
      for (const nm of (action.allocation ? [] : action.target_ids || []).map(id => names.get(id) || id)) counts.set(nm, (counts.get(nm) || 0) + 1);
      const tgt = [...counts].map(([nm, c]) => c > 1 ? `${nm} ×${c}` : nm).join(', ');
      if (action.kind === 'move') action.description = `Move to ${cellName(action.x, action.y)} (${action.cost || ''})`;
      else {
        let txt = action.label + (action.option ? ` (${niceName(action.option)})` : '');
        if (tgt) txt += ` → ${tgt}`;
        else if (action.square_attack && Number.isInteger(action.x) && Number.isInteger(action.y)) {
          txt += ` → ${cellName(action.x, action.y)} (Disadvantage — unseen target)`;
        } else if (Number.isInteger(action.x) && actor && action.cells) {
          txt += ['burning_hands', 'thunderwave', 'lightning_bolt'].includes(action.spell) || action.kind === 'dragons_breath_exhale'
            ? ` → ${compass(action.x - actor.x, action.y - actor.y)}` : ` → ${cellName(action.x, action.y)}`;
        }
        if (action.cover) {
          const covered = Object.entries(action.cover).map(([id, bonus]) => {
            const unit = data.units.find(u => u.id === id);
            return (unit?.name || id) + ' +' + bonus;
          });
          txt += ' · cover ' + covered.join(', ');
        }
        action.description = `${txt}${action.cost ? ' · ' + action.cost : ''}`;
      }
      return action;
    });
    delete data.action_defs;
    return data;
  }

  class ApiError extends Error {
    constructor(message, status, code) { super(message); this.status = status; this.code = code; }
  }

  async function api(endpoint, body) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25000);
    try {
      let res;
      try {
        res = await fetch(apiURL(endpoint), {
          redirect: 'error', method: body === undefined ? 'GET' : 'POST', credentials: 'same-origin', cache: 'no-store',
          headers: body === undefined ? { Accept: 'application/json' }
            : { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-Token': state?.csrf_token || '' },
          ...(body === undefined ? {} : { body: JSON.stringify(body) }),
          signal: controller.signal,
        });
      } catch (err) {
        throw new ApiError(err?.name === 'AbortError' ? 'The server took too long to answer.' : 'The server cannot be reached.', 0);
      }
      let data = null;
      try { data = await res.json(); } catch { data = null; }
      if (!res.ok || !data) {
        throw new ApiError(data?.error || `The server is unavailable (HTTP ${res.status}).`, res.status, data?.code);
      }
      return endpoint === 'encounters' ? data : expandState(data);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function acceptState(data, reset = false) {
    const prevTurn = state?.turn_id;
    state = data;
    choices = [];
    if (reset) {
      framedViewer = null; directedTurn = '';
      watching = false; paused = false; selectedGroup = null; activeCatFilter = 'all';
      setupFigure = null; inspectedId = null; monsterPeekId = null; lastLogIds = []; lastAutoRevision = null;
      focusCell = { x: 1, y: 1 };
    }
    if (reset || data.phase === 'setup') { variantMemory = new Map(); poolsSeen = new Map(); }
    syncMonsterVisibilityUI(data);
    // The game sends spell slots and uses only for the creature acting now; the sheet keeps the
    // last ones it saw for everyone else (never caching hidden monsters on Hard).
    const turnUnit = (data.units || []).find(u => u.id === data.turn_id);
    if (data.turn_id && Array.isArray(data.resources?.pools) && !isMonsterHidden(turnUnit, data)) {
      poolsSeen.set(data.turn_id, { pools: data.resources.pools, round: Number(data.round) || 0 });
    }
    armed = null; preview = null; allocation = new Map(); allocationOrder = []; landsAidSel = null;
    if (prevTurn !== data.turn_id || reset || seenRevision === null) {
      selectedLevel = null; selectedOption = null; selectedVariant = null;
      selectedGroup = groupedActions().find(g => g.kind === 'move')?.key || null;
      scrollStripToStart = true;
      const u = activeUnit();
      if (u) {
        focusCell = { x: u.x, y: u.y };
      }
    } else if (actions().some(a => a.ray_number > 1)) {
      selectedGroup = groupKey(actions()[0]);
      activeCatFilter = 'all';
    } else if (!groupedActions().some(g => g.key === selectedGroup)) {
      selectedGroup = null;
    }
    if (['finished', 'setup'].includes(data.phase)) { watching = false; clearTimer(); }
    seenRevision = data.revision;
    if (!themeManualOverride) selectedTheme = data.theme || 'auto';
  }

  function mergePoseUnit(u, p) {
    if (!p) return u;
    const merged = { ...u, ...p };
    if (Array.isArray(p.cells) && p.cells.length) {
      merged.cells = p.cells;
    } else if (p.x !== u.x || p.y !== u.y) {
      delete merged.cells;
    }
    return merged;
  }

  function applyPoseOverlay(data, pose) {
    const uMap = new Map(pose.units.map(u => [u.id, u]));
    const oMap = new Map((pose.objects || []).map(o => [o.id, o]));
    state = {
      ...state, ...pose,
      objects: objects().map(o => ({ ...o, ...oMap.get(o.id) })),
      units: state.units.map(u => mergePoseUnit(u, uMap.get(u.id))),
      actions: [],
      log: data.log.filter(e => e.id <= pose.log_id),
    };
    render();
  }

  // The camera director (scene3d.js), once per turn: centre on the creature whose turn it is,
  // then show the whole terrain. Also for the first turn after deployment, and for the turn
  // that is running when the start screen closes (the establishing shot).
  var directedTurn = '', framedViewer = null;   // var: render() may run before this line during start-up
  function cameraCues() {
    if (!state || startScreenOpen || !viewer || sceneUnavailable || state.phase === 'finished') return;
    const placing = state.phase === 'setup';
    const dock = $(placing ? 'setup-panel' : 'combat-dock');
    const dockShown = !!dock && !dock.hidden && dock.offsetParent !== null;
    // The setup deck and command cards only have their final bounds after
    // renderActions. Fit once here, including when a new game reuses the scene.
    if (framedViewer !== viewer && dockShown) {
      framedViewer = viewer;
      viewer.setSafeArea?.(sceneSafeArea());
      if (activeCamPreset === 'tactical') viewer.resetCamera?.(false);
    }
    if (playing || placing) return;
    const u = activeUnit();
    const key = `${state.encounter_id}:${state.turn_id}:${state.round}`;
    if (!u || key === directedTurn) return;
    if (!followCamEnabled) { directedTurn = key; return; }
    if (dockShown) viewer.setSafeArea?.(sceneSafeArea());
    if (viewer.directTurn?.(u.id, { player: u.team === 'heroes' }) !== false) directedTurn = key;
  }

  // The map and the 3D camera share the space the HUD leaves open. A
  // landscape phone puts the deck beside the board to preserve its height.
  function sceneSafeArea() {
    const vp = $('scene-viewport').getBoundingClientRect();
    const hud = document.querySelector('.hud-top')?.getBoundingClientRect();
    const deck = $('command-area').getBoundingClientRect();
    const side = window.matchMedia('(min-width: 560px) and (max-height: 520px) and (orientation: landscape)').matches;
    const drawer = $('left-drawer')?.getBoundingClientRect();
    const left = isMobileViewport() ? vp.left : Math.max(
      leftDrawerOpen && drawer ? drawer.right + 8 : vp.left,
      $('expedition-dock').getBoundingClientRect().right,
    );
    return {
      top: (hud ? hud.bottom + 6 : vp.top) - vp.top,
      bottom: side || !deck.height ? vp.height : deck.top - 6 - vp.top,
      left: left - vp.left,
      right: side && deck.width ? deck.left - 6 - vp.left : vp.width,
    };
  }

  const rosterById = data => new Map([...(state?.units || []), ...(data?.units || [])].map(u => [u.id, u]));

  // Sound (sound.js): the music follows the screen; a hero's turn gets a chime and, now and
  // then, a line.
  var soundTurnKey = '';   // var: render() may run before this line during start-up
  function soundCues() {
    const fx = window.FFSound;
    if (!fx) return;
    const phase = state?.phase;
    fx.scene(startScreenOpen || !state ? 'menu' : phase === 'setup' ? 'setup' : phase === 'finished' ? 'finished' : 'battle');
    if (!state || startScreenOpen || ['setup', 'finished'].includes(phase)) return;
    const unit = activeUnit();
    const key = `${state.encounter_id}:${state.round}:${unit?.id || ''}`;
    if (key === soundTurnKey) return;
    soundTurnKey = key;
    if (unit?.team === 'heroes' && unit.alive !== false) fx.heroTurn(unit);
  }

  async function presentState(data, reset = false, baseline = false) {
    const same = state?.encounter_id === data.encounter_id;
    if (!same && retiredEncounters.includes(data.encounter_id)) return;
    if (same && data.revision < state.revision) return;
    const records = Array.isArray(data.timeline) ? data.timeline : [];
    const newest = Math.max(Number(data.last_action_id) || 0, records.reduce((m, r) => Math.max(m, r.id), 0));
    const fresh = records.filter(r => r.id > lastActionId);
    const lastEffect = state?.effects?.at(-1)?.id || 0;
    const replayedEffects = new Set(fresh.flatMap(record => (record.effects || []).map(e => e.id)));
    const unplayedRolls = data.replay_version >= 32 && same && !reset && !baseline
      ? (data.effects || []).filter(e => e.variant === 'death_save_roll' && e.id > lastEffect && !replayedEffects.has(e.id)) : [];
    const contiguous = fresh.length && fresh[0].id === lastActionId + 1 && fresh.every((r, i) => r.id === lastActionId + i + 1);
    const shouldReplay = same && !reset && !baseline && data.revision > state.revision
      && contiguous && fresh.length <= 32 && viewer?.playAction && !sceneUnavailable && !document.hidden;
    if (!same && state?.encounter_id) {
      retiredEncounters.push(state.encounter_id);
      if (retiredEncounters.length > 8) retiredEncounters.shift();
    }
    lastActionId = newest;
    noteTimeline(data);
    if (data.initiative_draws?.length && state?.phase === 'setup' && data.phase !== 'setup') {
      renderDiceDraws(data.initiative_draws, 'Initiative', true);
    }
    if (reset || !same) {
      lastCombatDice = null;
      lastInitFocusId = null;
      showBoardResultToast(null);
    }
    const latestNonMove = [...fresh].reverse().find(r => r.kind !== 'move');
    if (same && !reset && !baseline && latestNonMove) {
      const summary = summarizeCombatResult(latestNonMove, data);
      if (summary) showBoardResultToast(summary);
    }
    if (data.replay_version >= 32) flatAction = same && !reset && !baseline ? fresh.at(-1) || null : null;
    if (!data.pending_decision && state?.pending_decision) {
      const rp = $('reaction-prompt'), rb = $('reaction-backdrop');
      if (rp) { rp.hidden = true; rp.innerHTML = ''; }
      if (rb) rb.hidden = true;
    }
    if (shouldReplay) {
      playing = true;
      viewer?.clearHoverPreview?.();
      $('cursor-tooltip').hidden = true;
      try {
        for (const rec of fresh) {
          if (data.replay_version >= 32) flatAction = null;
          applyPoseOverlay(data, rec.before);
          if ((rec.draws || []).length) {
            const rCtx = `Round ${(Number(rec.before?.round) || 0) + 1} · ${recordLabel(rec)}`;
            const rObj = data.replay_version >= 32 ? rec : null;
            lastCombatDice = { encounterId: data.encounter_id, draws: rec.draws, context: rCtx, record: rObj };
            renderDiceDraws(rec.draws, rCtx, true, rObj);
          }
          if (rec.kind !== 'move') {
            const sum = summarizeCombatResult(rec, data);
            if (sum) showBoardResultToast(sum);
          }
          // Overview and Action framing are handled by the scene's director during playback.
          if (followCamEnabled && activeCamPreset === 'heroic' && rec.source_id && viewer && !sceneUnavailable) viewer.focusUnit(rec.source_id, true);
          window.FFSound?.recordStart(rec);
          let sounded = false;
          const soundImpact = () => { if (!sounded) { sounded = true; window.FFSound?.recordImpact(rec, rosterById(data)); } };
          const cues = recordCues(rec, data.log, data.units);
          const ok = await viewer.playAction(cues.length ? { ...rec, effects: [...(rec.effects || []), ...cues] } : rec, {
            impact: () => {
              if (data.replay_version >= 32) flatAction = rec;
              applyPoseOverlay(data, rec.after); soundImpact();
            },
            step: (id, x, y) => {
              state = {
                ...state,
                units: state.units.map(u => {
                  if (u.id !== id) return u;
                  const next = { ...u, x, y };
                  delete next.cells;
                  return next;
                }),
              };
              renderBoard(true);
            },
          });
          if (!ok || document.hidden || sceneUnavailable) break;
          soundImpact();
          applyPoseOverlay(data, rec.after);
        }
      } finally {
        playing = false;
      }
    } else if (reset || baseline || !same) {
      viewer?.cancelPlayback?.();
    } else if (flatAction && data.replay_version >= 32 && !document.hidden) {
      window.FFSound?.recordStart(flatAction);
      window.FFSound?.recordImpact(flatAction, rosterById(data));
    }
    acceptState(data, reset);
    if (!same && !baseline) {
      // New battle, including a restart from the battle controls.
      if (storyRun && (data.level?.encounter !== storyRun.encounter || data.level?.id !== storyRun.preset)) storyRun = null;
      try {
        if (storyRun) window.sessionStorage.setItem(STORY_RUN_KEY, JSON.stringify({ id: data.encounter_id, run: storyRun }));
        else window.sessionStorage.removeItem(STORY_RUN_KEY);
      } catch { /* Storage may be disabled. The live fight still works. */ }
    } else if (!same && baseline && !reset) {
      // Restore before request() renders. A finished fight signals its result only once.
      storyRun = savedStoryRun(data);
      sandboxRun = null;
      journeyRun = null;
      reconstructJourneyRunFromState();
      launched = data.phase !== 'setup' || !!storyRun;
    }
    if (unplayedRolls.length) {
      flatAction = { effects: unplayedRolls };
      if (!sceneUnavailable && !document.hidden) viewer?.playEffects?.(unplayedRolls);
    }
  }

  // One request at a time. A stale revision (409) or an expired game (410) shows a
  // notice and the server's current state; nothing is retried silently.
  async function request(endpoint, body, reset = false) {
    if (busy) return;
    clearTimer();
    busy = true;
    hadError = false;
    $('error-banner').hidden = true;
    render();
    const payload = body === undefined ? undefined : { ...body, ...(endpoint === 'new' ? {} : { revision: state?.revision }) };
    try {
      const data = await api(endpoint, payload);
      await presentState(data, reset, endpoint === 'state');
    } catch (err) {
      await recover(err);
    } finally {
      busy = false;
      render();
      schedule();
    }
  }

  async function recover(err) {
    paused = true; watching = false;
    if ([400, 403, 409, 410].includes(err.status)) {
      const message = err.status === 410
        ? 'This game expired (an hour without play, or the server restarted). A new game was started.'
        : err.status === 409 ? 'The game had moved on; this is its current state.'
        : err.status === 400 ? (err.message || 'That action is not available right now. Choose another action or answer the open prompt.')
        : 'The session check failed; reloaded the game state.';
      try {
        const fresh = await api('state');
        await presentState(fresh, err.status === 410, true);
        if (err.status === 410) {
          startScreenOpen = true;
          const run = storyRun;
          storyRun = null;
          if (run) window.FFStory?.expired?.(run);
          const jrun = journeyRun;
          journeyRun = null;
          if (jrun) {
            $('error-banner').hidden = true;
            showJourneyStep({ fromBattle: true, expired: true });
            paused = false;
            return;
          }
        }
        showNotice(message, false);
        paused = false;
        hadError = false;
        return;
      } catch (err2) {
        err = err2;
      }
    }
    hadError = true;
    showError(`${err.message || 'Something went wrong.'} Press Resume to continue or Reconnect to reload.`, true);
  }

  function chooseGroup(key) {
    if (!canAct()) return;
    watching = false; clearTimer(); choices = []; scrollStripToStart = false;
    const group = groupedActions().find(g => g.key === key);
    if (!group) return;
    if (selectedGroup === key) {
      // Clicking the selected Move card (or a Scorching Ray continuation) keeps it open; other cards toggle off.
      if (group.kind !== 'move' && !isRayContinuation()) { selectedGroup = null; armed = null; preview = null; }
      render();
      return;
    }
    selectedGroup = key; selectedLevel = null; selectedOption = null; selectedVariant = null;
    allocation = new Map(); allocationOrder = []; landsAidSel = null; armed = null; preview = null;
    const immediate = group.actions.filter(a => !hasTarget(a) && !hasPosition(a));
    const confirmFirst = immediate.some(a => NEEDS_CONFIRM.has(a.kind) || hasWarning(a));
    if (immediate.length === 1 && group.actions.length === 1 && !confirmFirst) {
      request('action', { action_id: immediate[0].id });
    } else {
      if (immediate.length) choices = immediate;
      render();
    }
  }

  function executeAction(id) {
    const isCustomLa = typeof id === 'string' && id.startsWith('la:') && actions().some(a => a.kind === 'lands_aid');
    const isAllocated = typeof id === 'string' && id.startsWith('al:') && actions().some(a => a.allocation && id.startsWith(`al:${a.id}:`));
    if (!canAct() || (!isCustomLa && !isAllocated && !actions().some(a => a.id === id))) return;
    armed = null; preview = null; allocation = new Map(); allocationOrder = []; landsAidSel = null; monsterPeekId = null;
    viewer?.clearHoverPreview?.();
    request('action', { action_id: id });
  }

  function activateCell(x, y, unitId = null) {
    if (!state || busy || state.pending_decision) return;
    if (state.phase === 'setup') {
      if (setupFigure) {
        if (!placementFits(setupFigure, x, y)) return;
        configure([...state.setup.placements.filter(p => p.id !== setupFigure), { id: setupFigure, x, y }]);
      } else {
        const u = unitId ? state.units.find(i => i.id === unitId) : state.units.find(i => atCell(i, x, y));
        if (u) { setupFigure = u.id; render(); }
      }
      return;
    }
    const cellUnits = (state.units || []).filter(u => atCell(u, x, y) && (u.alive !== false || u.team === 'heroes'));
    const unit = (unitId ? targets().find(u => u.id === unitId) : null)
      || cellUnits.find(u => u.alive !== false)
      || cellUnits[0]
      || targets().find(u => atCell(u, x, y) && u.alive !== false);
    const coLocated = cellUnits.filter(u => u.id !== unit?.id);
    if (unit) inspectedId = unit.id;
    else monsterPeekId = null;
    const cur = currentActions();
    if (isSplit(cur)) {
      const splitTarget = [unit, ...coLocated].find(u => u && allocationRoom(cur, u.id));
      if (splitTarget) {
        allocation.set(splitTarget.id, (allocation.get(splitTarget.id) || 0) + 1);
        allocationOrder.push(splitTarget.id);
      }
      render();
      return;
    }
    const moves = cur.filter(a => a.kind === 'move' && targetsCell(a, x, y));
    if (moves.length) {
      const move = cheapestMove(moves);
      if (moveProvokers(move).length && armed?.id !== move.id) {
        armed = move; preview = null; render();
        $('target-options').scrollTop = 0;
        viewer?.setTacticalPreview?.({ hoverCell: { x: move.x, y: move.y, color: '#ff744d' }, pathCells: move.path || null, pathColor: '#ff744d', pathDotColor: '#ffc2ae' });
        return;
      }
      executeAction(move.id);
      return;
    }
    if (isSelfOnlyGroup(cur)) {
      const actor = activeUnit();
      const tappedActor = Boolean(actor && (unit?.id === actor.id || coLocated.some(u => u.id === actor.id) || atCell(actor, x, y)));
      if (tappedActor) {
        const armedMatch = armed && cur.find(a => a.id === armed.id);
        if (armedMatch) { executeAction(armedMatch.id); return; }
        if (cur.length === 1) {
          const act = cur[0];
          if (needsConfirmAction(act)) { armed = act; preview = null; render(); $('target-options').scrollTop = 0; return; }
          executeAction(act.id);
          return;
        }
        choices = cur;
        render();
        return;
      }
      render();
      return;
    }
    if (isMapAimedAreaGroup(cur)) {
      const areaAct = matchAreaActionForCell(cur, x, y, activeUnit());
      if (!areaAct) { render(); return; }
      if (areaAct.kind === 'lands_aid') {
        armed = areaAct;
        landsAidSel = null;
        preview = areaAct;
        previewChipTarget(areaAct);
        render();
        return;
      }
      if (armed && armed.id === areaAct.id) {
        executeAction(areaAct.id);
        return;
      }
      armed = areaAct;
      preview = areaAct;
      previewChipTarget(areaAct);
      render();
      $('target-options').scrollTop = 0;
      return;
    }
    let matches = cur.filter(a => targetsCell(a, x, y) || (unit && targetsUnit(a, unit)));
    if (!matches.length && coLocated.length) {
      matches = cur.filter(a => coLocated.some(u => targetsUnit(a, u)));
    }
    if (matches.length === 1 && matches[0].cells) {
      if (armed && armed.id === matches[0].id) { executeAction(matches[0].id); return; }
      armed = matches[0]; preview = matches[0]; previewChipTarget(matches[0]); render(); $('target-options').scrollTop = 0; return;
    }
    if (matches.length === 1) {
      const act = matches[0];
      if (needsConfirmAction(act) && armed?.id !== act.id) { armed = act; preview = null; render(); $('target-options').scrollTop = 0; return; }
      executeAction(act.id);
    } else {
      if (!matches.length && unit?.team === 'monsters') monsterPeekId = unit.id;
      else if (unit?.team === 'heroes') monsterPeekId = null;
      choices = matches.length > 1 ? matches : [];
      render();
    }
  }

  // ===========================================================================
  // START SCREEN: opening difficulty choice and filtered encounter catalogue
  // ===========================================================================
  function leadOf(level) {
    const kinds = (level.roster || []).map(r => r.content);
    return LEAD_ORDER.find(k => kinds.includes(k)) || kinds[0] || 'skeleton';
  }
  function isLegacyPreset(group, preset) {
    return Boolean(group?.private) || LEGACY_PRESETS.has(`${group?.id}/${preset?.id}`);  // private & original 11 fights stay ungraded
  }
  function normalizeDifficulty(value) {
    const low = String(value || '').toLowerCase();
    if (low === 'classic') return 'Classic';
    const match = DIFFICULTIES.find(d => d.id.toLowerCase() === low);
    return match ? match.id : 'Medium';
  }
  function bucketFor(group, preset) {
    return isLegacyPreset(group, preset) ? 'Classic' : normalizeDifficulty(preset?.difficulty);
  }
  function levelsForDifficulty(diff) {
    const target = normalizeDifficulty(diff);
    const out = [];
    for (const group of catalogue) {
      for (const preset of group.presets || []) {
        if (bucketFor(group, preset) === target) out.push({ group, preset });
      }
    }
    return out;
  }
  function heroLevelsOf(preset, override = null) {
    if (override) return [Number(override)];
    const explicit = Number(preset?.hero_level);
    if (explicit) return [explicit];
    const seen = [...new Set((preset?.party || []).map(h => Number(h.level)).filter(Boolean))].sort((a, b) => a - b);
    return seen;
  }
  function heroTierKeyOf(preset) {
    const levels = heroLevelsOf(preset);
    if (levels.length === 1) return String(levels[0]);
    return levels.length > 1 ? 'mixed' : '1';
  }
  function heroBadgeFor(preset, override = null) {
    const levels = heroLevelsOf(preset, override);
    if (!levels.length) return { label: 'Lv ?', cls: 'lv-mixed', isOverride: false };
    const isOverride = Boolean(override);
    if (levels.length === 1) {
      const lv = levels[0];
      return { label: `Lv ${lv}`, cls: `lv-${lv}`, isOverride };
    }
    return { label: `Lv ${levels[0]}–${levels[levels.length - 1]}`, cls: 'lv-mixed', isOverride };
  }
  function heroTierGroupsFor(list) {
    const order = [
      { key: '1', label: 'Level 1 Heroes', short: 'Lv 1', sub: 'Starting spellcasters & skirmishers' },
      { key: '2', label: 'Level 2 Heroes', short: 'Lv 2', sub: 'Action Surge, Channel Divinity & Metamagic' },
      { key: '3', label: 'Level 3 Heroes', short: 'Lv 3', sub: 'Subclasses, 2nd-level spells & heavier battles' },
      { key: 'mixed', label: 'Mixed-Level Parties', short: 'Mixed', sub: 'Combined hero levels' },
    ];
    const buckets = new Map(order.map(o => [o.key, { ...o, items: [] }]));
    for (const item of list) {
      const key = heroTierKeyOf(item.preset);
      const bucket = buckets.get(key) || buckets.get('mixed');
      bucket.items.push(item);
    }
    return order.map(o => buckets.get(o.key)).filter(b => b.items.length > 0);
  }
  function partyLabelHtml(party, { showPerHeroLevel = false } = {}) {
    const override = Number($('start-hero-level')?.value) || null;
    return (party || []).map(h => {
      const lv = override || Number(h.level) || null;
      return `${escape(h.name)}${showPerHeroLevel && lv ? ` <span class="party-lv-tag">Lv ${escape(lv)}</span>` : ''}`;
    }).join(', ');
  }
  function foesSummary(roster) {
    return (roster || []).map(r => {
      if (r.count <= 1) return `${r.count} ${r.name}`;
      const plural = /[^aeiou]y$/i.test(r.name) ? `${r.name.slice(0, -1)}ies`
        : /(s|x|z|ch|sh)$/i.test(r.name) ? `${r.name}es` : `${r.name}s`;
      return `${r.count} ${plural}`;
    }).join(' · ');
  }

  function buildStartScreenCatalog() {
    const version = encodeURIComponent(document.documentElement.dataset.release || 'dev');
    $('difficulty-grid').innerHTML = DIFFICULTIES.map(d => {
      const list = levelsForDifficulty(d.id);
      const count = list.length;
      const tiers = heroTierGroupsFor(list);
      const tierPills = tiers.map(t => `<span class="difficulty-lv-pill lv-${escape(t.key)}">${escape(t.short)} · ${escape(t.items.length)}</span>`).join('');
      const previewNames = list.slice(0, 3).map(item => item.preset.name).join(' · ');
      const more = count > 3 ? ` · +${count - 3} more` : '';
      const tier = d.id.toLowerCase();
      return `<button type="button" class="difficulty-card tier-${escape(tier)}" data-difficulty="${escape(d.id)}" ${count ? '' : 'disabled'}>
        <div class="difficulty-scene">
          <img src="./ui/practice-${escape(tier)}.webp?v=${version}" alt="" width="820" height="480" loading="lazy" decoding="async">
          <span class="difficulty-count">${escape(count)} ${count === 1 ? 'level' : 'levels'}</span>
        </div>
        <div class="difficulty-card-body">
          <h2 class="difficulty-card-title">${escape(d.label)}</h2>
          <p class="difficulty-card-tagline">${escape(d.tagline)}</p>
        </div>
        <p class="difficulty-card-desc">${escape(d.desc)}</p>
        ${tierPills ? `<div class="difficulty-level-pills">${tierPills}</div>` : ''}
        <p class="difficulty-card-preview">${escape(count ? previewNames + more : 'No levels available')}</p>
        <div class="difficulty-card-cta"><span>${count ? 'Browse levels' : 'Unavailable'}</span><span>→</span></div>
      </button>`;
    }).join('');

    const classicList = levelsForDifficulty('Classic');
    const banner = $('classic-banner');
    if (banner) {
      banner.hidden = !classicList.length;
      banner.innerHTML = classicList.length
        ? `<button type="button" class="classic-banner-btn" data-difficulty="Classic"><span class="classic-banner-left"><span class="level-tier classic">Classic · ungraded</span><span>${escape(classicList.length)} earlier fights, outside the ${gradedCount()} graded ones</span></span><span class="classic-banner-cta">Browse classic fights →</span></button>`
        : '';
    }

    const tabSpecs = [
      ...DIFFICULTIES,
      ...(classicList.length ? [{ id: 'Classic', label: 'Classic' }] : []),
    ];
    $('difficulty-tabs').innerHTML = tabSpecs.map(d => {
      const count = levelsForDifficulty(d.id).length;
      const tier = d.id.toLowerCase();
      return `<button type="button" class="difficulty-tab tier-${escape(tier)}" data-difficulty-tab="${escape(d.id)}" role="tab" aria-selected="false" ${count ? '' : 'disabled'}><span>${escape(d.label)}</span><span class="difficulty-tab-count">${escape(count)}</span></button>`;
    }).join('');

    const allItems = [];
    for (const group of catalogue) {
      for (const preset of group.presets || []) allItems.push({ group, preset });
    }
    const tierSections = heroTierGroupsFor(allItems);
    $('level-grid').innerHTML = tierSections.map(sec => `<section class="level-group" data-hero-tier="${escape(sec.key)}" aria-labelledby="tier-${escape(sec.key)}">
        <header class="level-group-head">
          <div class="level-group-title-wrap">
            <span class="level-hero-badge lv-${escape(sec.key)}">${escape(sec.short)}</span>
            <h2 id="tier-${escape(sec.key)}">${escape(sec.label)}</h2>
            <span class="level-group-count" data-tier-count="${escape(sec.key)}"></span>
          </div>
          <p>${escape(sec.sub)}</p>
        </header>
        <div class="level-row" role="listbox" aria-label="${escape(sec.label)}">
        ${sec.items.map(({ group, preset: lv }) => {
          const th = themeInfo(lv.theme);
          const on = selectedStart?.encounter === group.id && selectedStart?.preset === lv.id;
          const badge = heroBadgeFor(lv);
          const mapLabel = lv.map?.name ? `${lv.map.name} · ${lv.map.width}×${lv.map.height}` : `${lv.map.width}×${lv.map.height}`;
          const mixedParty = heroLevelsOf(lv).length > 1;
          const bucket = bucketFor(group, lv);
          const tierLabel = isLegacyPreset(group, lv) ? 'Classic' : lv.difficulty;
          return `<button type="button" class="level-card ${on ? 'is-selected' : ''}" data-encounter="${escape(group.id)}" data-preset="${escape(lv.id)}" data-difficulty="${escape(bucket)}" data-hero-tier="${escape(sec.key)}" role="option" aria-selected="${on}">
            <div class="level-card-top">
              <div class="level-card-pills">
                <span class="level-tier ${escape(bucket.toLowerCase())}">${escape(tierLabel)}</span>
                <span class="level-hero-badge ${escape(badge.cls)}">${escape(badge.label)}</span>
                ${group.private ? '<span class="private-tag">private</span>' : ''}
              </div>
              <span class="level-map" title="${escape(mapLabel)}">${escape(mapLabel)}</span>
            </div>
            <div class="level-card-body">${portrait({ team: 'monsters', content: leadOf(lv) })}<div><h3 class="level-card-title">${escape(lv.name)}</h3><div class="level-card-foes">${escape(foesSummary(lv.roster))}</div></div></div>
            <p class="level-card-blurb">${escape(lv.blurb)}</p>
            <p class="level-card-party">Party: ${partyLabelHtml(lv.party, { showPerHeroLevel: mixedParty })}</p>
            <div class="level-theme-badge"><span class="level-theme-dot th-${escape(th.id)}"></span><span>${escape(th.label)}</span></div>
          </button>`;
        }).join('')}
        </div></section>`).join('');
    $('start-theme-swatches').innerHTML = [{ id: 'auto', label: 'Level default', desc: 'The theme the level comes with' }, ...THEME_SWATCHES]
      .map(th => `<button type="button" class="theme-swatch" data-theme-id="${escape(th.id)}" role="radio" aria-checked="false" title="${escape(th.label)} (${escape(th.desc)})"><span class="swatch-chip th-${escape(th.id)}"></span><span>${escape(th.label)}</span></button>`).join('');
    $('biome-select').innerHTML = `<option value="auto">Theme: level default</option>${THEME_SWATCHES.map(th => `<option value="${escape(th.id)}">Theme: ${escape(th.label)}</option>`).join('')}`;
    renderHelpEncounters();
  }

  function renderHeroLevelTabs() {
    const container = $('hero-level-tabs');
    if (!container) return;
    const list = levelsForDifficulty(selectedDifficulty);
    const tiers = heroTierGroupsFor(list);
    if (selectedHeroLevelFilter !== 'all' && !tiers.some(t => t.key === selectedHeroLevelFilter)) {
      selectedHeroLevelFilter = 'all';
    }
    if (tiers.length <= 1) {
      container.hidden = true;
      container.innerHTML = '';
      return;
    }
    container.hidden = false;
    const pills = [
      { key: 'all', label: 'All levels', count: list.length },
      ...tiers.map(t => ({ key: t.key, label: t.short, count: t.items.length })),
    ];
    container.innerHTML = pills.map(p => {
      const on = selectedHeroLevelFilter === p.key;
      return `<button type="button" class="hero-level-tab lv-${escape(p.key)} ${on ? 'is-active' : ''}" data-hero-filter="${escape(p.key)}" aria-pressed="${on}"><span>${escape(p.label)}</span><span class="difficulty-tab-count">${escape(p.count)}</span></button>`;
    }).join('');
  }

  const gradedCount = () => DIFFICULTIES.filter(d => d.id !== 'Classic').reduce((n, d) => n + levelsForDifficulty(d.id).length, 0);
  const isMetaskepsisPath = () => window.location.pathname.startsWith('/forests-and-faeries/');

  const JOURNEY_BOSS_IDS = ['n1_4', 'n2_4', 'n3_4', 'n4_4', 'n5_4'];
  const JOURNEY_PLACE_RE = /^n[1-5]_(?:1|2a|2b|3|3s|4)$/;

  // Lightweight hardened reader of Green Road save so Title Screen Continue knows a running walk without loading journey.js.
  function readJourneyHomeSummary() {
    if (window.FFJourney?.summary) return window.FFJourney.summary();
    try {
      const raw = window.localStorage.getItem(JOURNEY_STORAGE_KEY);
      if (!raw || raw.length > 32768) return null;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
      if (!Array.isArray(d.party) || d.party.length !== 4) return null;
      const seen = new Set();
      for (const h of d.party) {
        if (typeof h !== 'string' || !JOURNEY_HERO_IDS.has(h) || seen.has(h)) return null;
        seen.add(h);
      }
      const clearedMap = (d.cleared && typeof d.cleared === 'object' && !Array.isArray(d.cleared)) ? d.cleared : {};
      const clearedKeys = Object.keys(clearedMap).filter(k => JOURNEY_PLACE_RE.test(k) && clearedMap[k] === true);
      let unlocked = 0;
      for (let r = 0; r < 4; r++) {
        if (clearedMap[JOURNEY_BOSS_IDS[r]] === true) unlocked = r + 1;
        else break;
      }
      const rawLand = Number.isInteger(d.activeLand) ? d.activeLand : unlocked;
      const land = Math.max(0, Math.min(unlocked, rawLand));
      const lvl = Math.max(1, Math.min(5, unlocked + 1));
      const finished = unlocked === 4 && clearedMap.n5_4 === true;
      return {
        level: lvl,
        regionName: JOURNEY_REGION_NAMES[land],
        cleared: Math.min(25, clearedKeys.length),
        total: 25,
        finished,
        party: d.party.slice(),
        choices: (d.choices && typeof d.choices === 'object' && !Array.isArray(d.choices)) ? d.choices : {},
      };
    } catch {
      return null;
    }
  }

  function lastAdventureMode() {
    try { return window.localStorage.getItem(LAST_ADVENTURE_KEY) || ''; } catch { return ''; }
  }
  function setLastAdventureMode(mode) {
    try { window.localStorage.setItem(LAST_ADVENTURE_KEY, mode); } catch {}
  }

  function syncHomePrimaryCta() {
    const titleEl = $('home-cta-title');
    const detailEl = $('home-cta-detail');
    const campMeta = $('home-campaigns-status');
    const journeyMeta = $('home-journey-status');
    const heroMeta = $('home-heroes-status');
    if (!titleEl || !detailEl) return;

    const storySum = window.FFStory?.summary?.() || null;
    const journeySum = readJourneyHomeSummary();
    if (campMeta) {
      campMeta.textContent = storySum && storySum.startedCount
        ? `${storySum.startedCount} of ${storySum.items.length} started`
        : 'Illustrated tales';
    }
    if (journeyMeta) {
      journeyMeta.textContent = journeySum
        ? (journeySum.finished
            ? `Completed · ${journeySum.cleared}/${journeySum.total}`
            : `Lv ${journeySum.level} · ${journeySum.regionName} · ${journeySum.cleared}/${journeySum.total}`)
        : 'Five lands, Level 1 to 5';
    }
    if (heroMeta) {
      const hc = savedHeroes.length;
      heroMeta.textContent = hc ? `${hc} custom ${hc === 1 ? 'hero' : 'heroes'}` : 'Create a hero';
    }

    const activeBattle = Boolean(state && launched && state.phase && state.phase !== 'finished');
    if (activeBattle) {
      titleEl.textContent = 'Continue';
      const activeName = storyRun?.title || state.level?.name || currentLevel()?.preset?.name || 'Resume battle';
      detailEl.textContent = `${activeName} · Round ${state.round || 1}`;
      detailEl.hidden = false;
      $('home-primary-cta')?.classList.add('is-returning');
      return;
    }
    const preferJourney = Boolean(journeySum) && (!storySum?.current || lastAdventureMode() === 'journey');
    if (preferJourney) {
      titleEl.textContent = 'Continue';
      detailEl.textContent = journeySum.finished
        ? `The Green Road · Completed`
        : `The Green Road · Lv ${journeySum.level} · ${journeySum.regionName}`;
      detailEl.hidden = false;
      $('home-primary-cta')?.classList.add('is-returning');
      return;
    }
    if (storySum?.current) {
      const c = storySum.current;
      titleEl.textContent = 'Continue';
      detailEl.textContent = c.finished ? `${c.title} · Completed` : `${c.title} · Chapter ${c.current} of ${c.total}`;
      detailEl.hidden = false;
      $('home-primary-cta')?.classList.add('is-returning');
      return;
    }
    titleEl.textContent = 'Begin an adventure';
    detailEl.textContent = '';
    detailEl.hidden = true;
    $('home-primary-cta')?.classList.remove('is-returning');
  }

  function renderStartScreen() {
    const fights = catalogue.reduce((n, group) => n + group.presets.length, 0);
    if (fights && $('home-fight-count')) $('home-fight-count').textContent = `${fights} fights`;
    soundCues();
    const screen = $('start-screen');
    screen.hidden = !startScreenOpen;
    screen.dataset.step = startStep;
    document.body.classList.toggle('is-home-open', startScreenOpen);
    $('start-modal')?.classList.toggle('is-sandbox', startStep === 'sandbox');
    $('start-modal')?.classList.toggle('is-journey', startStep === 'journey');

    const onTitle = startScreenOpen && startStep === 'mode';
    const showMeta = onTitle && isMetaskepsisPath();
    for (const el of document.querySelectorAll('[data-metaskepsis-only]')) el.hidden = !showMeta;

    $('mode-step').hidden = startStep !== 'mode';
    if ($('campaigns-step')) $('campaigns-step').hidden = startStep !== 'campaigns';
    if ($('credits-step')) $('credits-step').hidden = startStep !== 'credits';
    if ($('sandbox-step')) $('sandbox-step').hidden = startStep !== 'sandbox';
    if ($('journey-step')) $('journey-step').hidden = startStep !== 'journey';
    const isPractice = startStep === 'difficulty' || startStep === 'levels';
    if ($('practice-shell')) $('practice-shell').hidden = !isPractice;
    $('back-mode-btn').hidden = startStep !== 'difficulty';
    $('difficulty-step').hidden = startStep !== 'difficulty';
    $('levels-step').hidden = startStep !== 'levels';
    $('back-difficulty-btn').hidden = startStep !== 'levels';
    $('close-start-btn').hidden = !state || !launched;

    syncHomePrimaryCta();
    syncGladeMotes();
    syncBoardSuspended();

    const diffList = levelsForDifficulty(selectedDifficulty);
    $('start-screen-title').textContent = startStep === 'difficulty'
      ? 'Practice'
      : selectedDifficulty === 'Classic'
        ? 'Classic fights (ungraded)'
        : `${selectedDifficulty} levels`;
    $('start-screen-subtitle').textContent = startStep === 'difficulty'
      ? `Pick a difficulty across ${gradedCount()} graded fights.`
      : selectedDifficulty === 'Unbeatable'
        ? `${diffList.length} ${diffList.length === 1 ? 'fight' : 'fights'} where no language-model player won and both game AIs won fewer than half of their 500 games.`
        : selectedDifficulty === 'Classic'
          ? `${diffList.length} earlier fights, outside the ${gradedCount()} graded ones.`
          : `${diffList.length} ${selectedDifficulty.toLowerCase()} ${diffList.length === 1 ? 'fight' : 'fights'} across hero levels.`;

    for (const card of $('difficulty-grid').querySelectorAll('[data-difficulty]')) {
      card.classList.toggle('is-active', card.dataset.difficulty === selectedDifficulty);
    }
    for (const tab of $('difficulty-tabs').querySelectorAll('[data-difficulty-tab]')) {
      const on = tab.dataset.difficultyTab === selectedDifficulty;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', String(on));
    }
    renderHeroLevelTabs();

    const override = Number($('start-hero-level')?.value) || null;
    let firstVisible = null;
    let selectedIsVisible = false;
    for (const section of $('level-grid').querySelectorAll('.level-group')) {
      const tierMatch = selectedHeroLevelFilter === 'all' || section.dataset.heroTier === selectedHeroLevelFilter;
      let visibleCount = 0;
      for (const card of section.querySelectorAll('[data-preset]')) {
        const show = tierMatch && card.dataset.difficulty === selectedDifficulty;
        card.hidden = !show;
        if (show) {
          visibleCount++;
          if (!firstVisible) firstVisible = card;
        }
        const on = show && card.dataset.encounter === selectedStart?.encounter && card.dataset.preset === selectedStart?.preset;
        if (on) selectedIsVisible = true;
        card.classList.toggle('is-selected', on);
        card.setAttribute('aria-selected', String(on));
        const lv = levelByKey(card.dataset.encounter, card.dataset.preset);
        if (lv) {
          const badge = heroBadgeFor(lv.preset, override);
          const badgeEl = card.querySelector('.level-card-top .level-hero-badge');
          if (badgeEl) {
            badgeEl.textContent = badge.label;
            badgeEl.className = `level-hero-badge ${badge.cls}${badge.isOverride ? ' is-override' : ''}`;
          }
          const partyEl = card.querySelector('.level-card-party');
          if (partyEl) {
            const mixed = !override && heroLevelsOf(lv.preset).length > 1;
            partyEl.innerHTML = `Party: ${partyLabelHtml(lv.preset.party, { showPerHeroLevel: mixed })}`;
          }
        }
      }
      section.hidden = visibleCount === 0;
      const countEl = section.querySelector('[data-tier-count]');
      if (countEl) countEl.textContent = `${visibleCount} ${visibleCount === 1 ? 'level' : 'levels'}`;
    }
    if (!selectedIsVisible && firstVisible && startStep === 'levels') {
      selectedStart = { encounter: firstVisible.dataset.encounter, preset: firstVisible.dataset.preset };
      firstVisible.classList.add('is-selected');
      firstVisible.setAttribute('aria-selected', 'true');
      if (!isBattleBoardCovered()) syncViewer(true);
    }
    const shownTheme = themeManualOverride ? selectedTheme : 'auto';
    for (const sw of $('start-theme-swatches').querySelectorAll('[data-theme-id]')) {
      const on = sw.dataset.themeId === shownTheme;
      sw.classList.toggle('is-active', on);
      sw.setAttribute('aria-checked', String(on));
    }
    if ($('biome-select').value !== shownTheme) $('biome-select').value = shownTheme;
    const lv = selectedStart ? levelByKey(selectedStart.encounter, selectedStart.preset) : null;
    renderPartyPicker(lv);
    $('start-theme-note').textContent = themeManualOverride
      ? `Your choice: ${themeInfo(selectedTheme).label}.`
      : lv ? `${lv.preset.name} comes with ${themeInfo(lv.preset.theme).label}.` : 'Each level comes with a theme.';
    $('start-quick-play').disabled = busy || !lv;
    $('start-custom-place').disabled = busy || !lv;
  }

  function loadSavedHeroes() {
    try {
      const raw = window.localStorage.getItem(CUSTOM_HEROES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.heroes)) return [];
      return parsed.heroes
        .filter(h => h && typeof h.id === 'string' && h.recipe && typeof h.recipe === 'object')
        .slice(0, MAX_SAVED_HEROES);
    } catch {
      return [];
    }
  }
  function persistSavedHeroes() {
    try {
      window.localStorage.setItem(CUSTOM_HEROES_KEY, JSON.stringify({ version: 1, heroes: savedHeroes.slice(0, MAX_SAVED_HEROES) }));
    } catch { /* private browsing or storage quota */ }
  }
  function savedHeroById(id) {
    return savedHeroes.find(h => h.id === id) || null;
  }
  function savedHeroFromToken(token) {
    return typeof token === 'string' && token.startsWith('saved:') ? savedHeroById(token.slice(6)) : null;
  }
  function partyTokenName(token) {
    const sh = savedHeroFromToken(token);
    if (sh) return `${sh.recipe.name || 'Custom Hero'} (Lv ${sh.recipe.level || 1})`;
    const level = practiceHeroes.flatMap(h => h.level_options || []).find(h => h.pick_id === token);
    if (level) return `${level.name} (Lv ${level.level})`;
    return practiceHeroes.find(h => h.base_id === token)?.name || niceName(token);
  }
  function resolvePracticeLaunchParty(tokens) {
    if (!Array.isArray(tokens) || !tokens.length) return { party: null, custom_heroes: null };
    const party = [];
    const custom_heroes = [];
    for (const tok of tokens) {
      if (typeof tok === 'string' && tok.startsWith('saved:')) {
        const sh = savedHeroById(tok.slice(6));
        if (!sh) continue;
        party.push(`custom:${custom_heroes.length}`);
        custom_heroes.push(sh.recipe);
      } else if (typeof tok === 'string' && tok) {
        party.push(tok);
      }
    }
    if (!party.length) return { party: null, custom_heroes: null };
    return { party, custom_heroes: custom_heroes.length ? custom_heroes : null };
  }

  function presetPartyBases(lv) {
    return (lv?.preset?.party || []).map(h => h.base_id || String(h.content || '').replace(/_l[1-3]$/, '')).filter(Boolean);
  }
  function effectivePartyBases(lv) {
    if (customParty && customParty.length) {
      const cleaned = customParty.filter(tok => !tok.startsWith('saved:') || Boolean(savedHeroFromToken(tok)));
      if (cleaned.length) return cleaned;
    }
    return presetPartyBases(lv);
  }
  function renderPartyPicker(lv) {
    const row = $('start-party-chips');
    const note = $('start-party-note');
    const resetBtn = $('start-party-reset');
    if (!row || !practiceHeroes.length) return;
    const baseList = presetPartyBases(lv);
    const chosen = effectivePartyBases(lv);
    const isCustom = Boolean(customParty && customParty.length);
    const builtinHtml = practiceHeroes.map(h => {
      if (h.level_options?.length) {
        const selected = chosen.find(tok => tok === h.base_id || h.level_options.some(option => option.pick_id === tok));
        const options = h.level_options.map(option => `<option value="${escape(option.pick_id)}" ${selected === option.pick_id ? 'selected' : ''}>Lv ${option.level}</option>`).join('');
        const control = selected ? `<select class="party-level-select" data-practice-hero-level="${escape(h.base_id)}" aria-label="${escape(h.name)} level"><option value="${escape(h.base_id)}">Lv auto</option>${options}</select>` : '';
        return `<div class="party-custom-group built-in ${selected ? 'is-active' : ''}"><button type="button" class="party-chip ${selected ? 'is-active' : ''}" data-party-hero="${escape(selected || h.base_id)}" aria-pressed="${Boolean(selected)}">${portrait({ team: 'heroes', base_id: h.base_id, name: h.name })}<span>${escape(h.name.split(' ')[0])}</span><small>${escape(h.class_label)}</small></button>${control}</div>`;
      }
      const on = chosen.includes(h.base_id);
      return `<button type="button" class="party-chip ${on ? 'is-active' : ''}" data-party-hero="${escape(h.base_id)}" aria-pressed="${on}">${portrait({ team: 'heroes', base_id: h.base_id, content: h.default_content, name: h.name })}<span>${escape(h.name)}</span><small>${escape(h.class_label)}</small></button>`;
    }).join('');
    const customHtml = savedHeroes.map(h => {
      const tok = `saved:${h.id}`;
      const on = chosen.includes(tok);
      const lvNum = Number(h.recipe?.level) || 1;
      const clsId = h.recipe?.class_id || 'fighter';
      const clsName = niceName(clsId);
      const model = h.recipe?.model_key || 'guy';
      const maxLv = maxLevelForClass(clsId);
      const canLvUp = lvNum < maxLv;
      return `<div class="party-custom-group ${on ? 'is-active' : ''}" data-saved-hero="${escape(h.id)}">
        <button type="button" class="party-chip ${on ? 'is-active' : ''}" data-party-hero="${escape(tok)}" aria-pressed="${on}">${portrait({ team: 'heroes', base_id: model, name: h.recipe?.name || 'Hero' })}<span>${escape(h.recipe?.name || 'Custom Hero')}</span><small>Lv ${escape(lvNum)} · ${escape(clsName)}</small></button>
        <div class="party-chip-tools">
          ${canLvUp ? `<button type="button" class="party-tool-btn lvup" data-builder-levelup="${escape(h.id)}" title="Level up ${escape(h.recipe?.name || 'hero')} to Level ${lvNum + 1}">Lv ${lvNum + 1} ↑</button>` : ''}
          <button type="button" class="party-tool-btn" data-builder-edit="${escape(h.id)}" title="Edit ${escape(h.recipe?.name || 'hero')}">Edit</button>
          <button type="button" class="party-tool-btn danger" data-builder-delete="${escape(h.id)}" aria-label="Delete ${escape(h.recipe?.name || 'hero')}" title="Delete">×</button>
        </div>
      </div>`;
    }).join('');
    row.innerHTML = builtinHtml + customHtml;
    if (resetBtn) resetBtn.hidden = !isCustom;
    if (note) {
      const names = chosen.map(partyTokenName).join(', ');
      note.textContent = isCustom
        ? `Custom Practice party (${chosen.length}): ${names}.`
        : lv ? `Preset party (${baseList.length}): ${names}. Click any hero to swap, or + Create Hero.` : 'Click any hero to customize your Practice party.';
    }
  }
  function togglePartyHero(baseId) {
    const lv = selectedStart ? levelByKey(selectedStart.encounter, selectedStart.preset) : null;
    if (!lv) return;
    const baseList = presetPartyBases(lv);
    const current = [...effectivePartyBases(lv)];
    const idx = current.indexOf(baseId);
    if (idx >= 0) {
      if (current.length <= 1) return;
      current.splice(idx, 1);
    } else {
      if (current.length >= 6) {
        $('start-party-note').textContent = 'The party is full (6 heroes). Remove one first.';
        return;
      }
      current.push(baseId);
    }
    const sameAsPreset = current.length === baseList.length && current.every((v, i) => v === baseList[i]);
    customParty = sameAsPreset ? null : current;
    renderStartScreen();
  }

  function applyTheme(themeId, isManual = false) {
    themeManualOverride = Boolean(isManual) && themeId !== 'auto';
    selectedTheme = themeManualOverride ? themeId : (state?.theme || 'auto');
    if (sceneUnavailable || minimapVisible) renderBoard(true);
    if (!isBattleBoardCovered()) syncViewer(true);
    renderStartScreen();
  }

  function selectHeroLevelFilter(tierKey) {
    selectedHeroLevelFilter = tierKey || 'all';
    const current = selectedStart ? levelByKey(selectedStart.encounter, selectedStart.preset) : null;
    if (selectedHeroLevelFilter !== 'all' && (!current || heroTierKeyOf(current.preset) !== selectedHeroLevelFilter)) {
      const match = levelsForDifficulty(selectedDifficulty).find(item => heroTierKeyOf(item.preset) === selectedHeroLevelFilter);
      if (match) selectedStart = { encounter: match.group.id, preset: match.preset.id };
    }
    if (!isBattleBoardCovered()) syncViewer(true);
    renderStartScreen();
  }

  function selectDifficulty(diff, { openLevels = true } = {}) {
    const norm = normalizeDifficulty(diff);
    const list = levelsForDifficulty(norm);
    if (!list.length) return;
    selectedDifficulty = norm;
    const current = selectedStart ? levelByKey(selectedStart.encounter, selectedStart.preset) : null;
    const matchesTier = item => selectedHeroLevelFilter === 'all' || heroTierKeyOf(item.preset) === selectedHeroLevelFilter;
    if (!current || bucketFor(current.group, current.preset) !== norm || !matchesTier(current)) {
      const pick = list.find(matchesTier) || list[0];
      selectedStart = { encounter: pick.group.id, preset: pick.preset.id };
    }
    if (openLevels) startStep = 'levels';
    if (!isBattleBoardCovered()) syncViewer(true);
    renderStartScreen();
    if (openLevels) ($('level-grid').querySelector('[data-preset].is-selected:not([hidden])') || $('level-grid').querySelector('[data-preset]:not([hidden])'))?.focus();
  }

  // Subtle golden pollen motes drifting over the faery glade title screen:
  // single canvas, DPR 1, capped at 30 fps, pre-rendered sprite, dirty-rect redraw only where motes moved.
  let moteRaf = 0;
  let moteSprite = null;
  const gladeMotes = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 0.173) % 1, y: (i * 0.291) % 1,
    vx: 0.004 + (i % 5) * 0.0016, vy: -0.0055 - (i % 4) * 0.002,
    r: 1.3 + (i % 4) * 0.65, ph: i * 1.15, sp: 0.65 + (i % 5) * 0.2,
    prevX: 0, prevY: 0, prevS: 0, hasPrev: false,
  }));
  function getMoteSprite() {
    if (moteSprite) return moteSprite;
    const sp = document.createElement('canvas');
    sp.width = 24; sp.height = 24;
    const sctx = sp.getContext('2d');
    if (sctx) {
      const g = sctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      g.addColorStop(0, 'rgba(255, 244, 198, 1)');
      g.addColorStop(0.45, 'rgba(243, 208, 120, 0.36)');
      g.addColorStop(1, 'rgba(243, 208, 120, 0)');
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 24, 24);
    }
    moteSprite = sp;
    return moteSprite;
  }
  function syncGladeMotes() {
    const active = startScreenOpen && startStep === 'mode' && !document.hidden && !reducedMotion();
    const can = $('mote-canvas');
    if (!active) {
      if (moteRaf) { window.cancelAnimationFrame(moteRaf); moteRaf = 0; }
      if (can) {
        const ctx = can.getContext('2d');
        if (ctx && can.width && can.height) ctx.clearRect(0, 0, can.width, can.height);
        for (const m of gladeMotes) m.hasPrev = false;
      }
      return;
    }
    if (moteRaf || !can) return;
    const ctx = can.getContext('2d');
    if (!ctx) return;
    const sprite = getMoteSprite();
    let lastDraw = 0;
    let lastSim = performance.now();
    const FRAME_MS = 34; // <= 30 fps cap
    function tick(now) {
      if (!startScreenOpen || startStep !== 'mode' || document.hidden || reducedMotion()) { moteRaf = 0; return; }
      if (lastDraw && now - lastDraw < FRAME_MS) {
        moteRaf = window.requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.1, Math.max(0, (now - lastSim) * 0.001));
      lastSim = now;
      lastDraw = now;
      const w = Math.max(1, Math.round(can.clientWidth || window.innerWidth));
      const h = Math.max(1, Math.round(can.clientHeight || window.innerHeight));
      if (can.width !== w || can.height !== h) {
        can.width = w; can.height = h;
        for (const m of gladeMotes) m.hasPrev = false;
      } else {
        for (const m of gladeMotes) {
          if (m.hasPrev) ctx.clearRect(m.prevX, m.prevY, m.prevS, m.prevS);
        }
      }
      const t = now * 0.001;
      for (const m of gladeMotes) {
        m.x = (m.x + m.vx * dt + 1) % 1;
        m.y = (m.y + m.vy * dt + 1) % 1;
        const size = Math.ceil(m.r * 6.8);
        const dx = Math.round(m.x * w - size * 0.5);
        const dy = Math.round(m.y * h - size * 0.5);
        const a = (0.16 + 0.54 * Math.pow(0.5 + 0.5 * Math.sin(t * m.sp + m.ph), 2));
        ctx.globalAlpha = a;
        ctx.drawImage(sprite, dx, dy, size, size);
        m.prevX = dx - 1; m.prevY = dy - 1; m.prevS = size + 2; m.hasPrev = true;
      }
      ctx.globalAlpha = 1;
      moteRaf = window.requestAnimationFrame(tick);
    }
    moteRaf = window.requestAnimationFrame(tick);
  }

  function loadJourneyModule() {
    if (window.FFJourney) return Promise.resolve(window.FFJourney);
    if (journeyLoadPromise) return journeyLoadPromise;
    const ver = encodeURIComponent(document.documentElement?.dataset?.release || 'ff1');
    journeyLoadPromise = new Promise((resolve, reject) => {
      if (!document.querySelector('link[data-journey-css]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = `./journey.css?v=${ver}`;
        link.dataset.journeyCss = '1';
        link.onerror = () => link.remove();
        document.head.appendChild(link);
      }
      const script = document.createElement('script');
      script.src = `./journey.js?v=${ver}`;
      script.defer = true;
      script.onload = () => (window.FFJourney ? resolve(window.FFJourney) : reject(new Error('Green Road script failed to initialize.')));
      script.onerror = () => {
        script.remove();
        reject(new Error('Could not load The Green Road. Check your connection and try again.'));
      };
      document.head.appendChild(script);
    }).catch(err => {
      journeyLoadPromise = null;
      throw err;
    });
    return journeyLoadPromise;
  }

  function showModeStep(opts = {}) {
    window.FFSandbox?.onClose?.();
    window.FFJourney?.onClose?.();
    if ($('error-banner') && !opts.keepError) $('error-banner').hidden = true;
    startStep = 'mode';
    startScreenOpen = true;
    renderStartScreen();
    window.FFSandbox?.refreshHomeBadge?.();
    if (!opts.fromPopstate && window.history?.state?.ffView === 'journey') {
      try { window.history.replaceState(null, ''); } catch {}
    }
    $('home-primary-cta')?.focus();
  }

  function showCampaignsStep() {
    window.FFSandbox?.onClose?.();
    window.FFJourney?.onClose?.();
    startStep = 'campaigns';
    startScreenOpen = true;
    window.FFStory?.refreshCards?.();
    renderStartScreen();
    $('mode-grid')?.querySelector('[data-story]')?.focus();
  }

  function showCreditsStep() {
    window.FFSandbox?.onClose?.();
    window.FFJourney?.onClose?.();
    startStep = 'credits';
    startScreenOpen = true;
    renderStartScreen();
    $('credits-back-btn')?.focus();
  }

  function showSandboxStep(viewMode) {
    window.FFJourney?.onClose?.();
    startStep = 'sandbox';
    startScreenOpen = true;
    renderStartScreen();
    window.FFSandbox?.onOpen?.(viewMode);
  }

  async function showJourneyStep(opts = {}) {
    window.FFSandbox?.onClose?.();
    if (window.FFStory?.isOpen?.()) window.FFStory.exit();
    if ($('error-banner')) $('error-banner').hidden = true;
    clearTimer(); watching = false;
    startStep = 'journey';
    startScreenOpen = true;
    if (!opts.fromPopstate && window.history?.state?.ffView !== 'journey') {
      try { window.history.pushState({ ffView: 'journey' }, ''); } catch {}
    }
    renderStartScreen();
    try {
      const mod = await loadJourneyModule();
      if (startStep === 'journey' && startScreenOpen) {
        await mod.onOpen(opts);
      }
    } catch (err) {
      showModeStep({ keepError: true });
      showError(err?.message || 'Could not load The Green Road. Check your connection and try again.');
    }
  }

  function showDifficultyStep() {
    window.FFSandbox?.onClose?.();
    window.FFJourney?.onClose?.();
    startStep = 'difficulty';
    startScreenOpen = true;
    renderStartScreen();
    $('difficulty-grid').querySelector('.is-active, [data-difficulty]')?.focus();
  }

  function selectStartLevel(encounter, preset) {
    const lv = levelByKey(encounter, preset);
    if (!lv) return;
    if (selectedStart?.encounter !== encounter || selectedStart?.preset !== preset) customParty = null;
    selectedStart = { encounter, preset };
    selectedDifficulty = bucketFor(lv.group, lv.preset);
    startStep = 'levels';
    if (!isBattleBoardCovered()) syncViewer(true);
    renderStartScreen();
  }

  function openStartScreen(step = 'difficulty') {
    clearTimer(); watching = false;
    const active = currentLevel();
    if (active) {
      selectedDifficulty = bucketFor(active.group, active.preset);
      selectedStart = { encounter: active.group.id, preset: active.preset.id };
    }
    startStep = step;
    startScreenOpen = true;
    renderStartScreen();
    if (startStep === 'difficulty') $('difficulty-grid').querySelector('.is-active, [data-difficulty]')?.focus();
    else $('level-grid').querySelector('[data-preset].is-selected:not([hidden]), [data-preset]:not([hidden])')?.focus();
  }
  function closeStartScreen() {
    if (!startScreenOpen || !state) return;
    window.FFSandbox?.onClose?.();
    window.FFJourney?.onClose?.();
    startScreenOpen = false;
    renderStartScreen();
    cameraCues();
    schedule();
  }

  function castKeysFor(level, partyOverride = null) {
    const resolve = window.EmberScene?.resolveCastKey;
    if (typeof resolve !== 'function' || !level) return [];
    const heroes = partyOverride?.length
      ? partyOverride.map(tok => {
          const sh = savedHeroFromToken(tok);
          const base = sh ? (sh.recipe?.model_key || 'guy') : tok;
          return { content: base, base_id: base, team: 'heroes' };
        })
      : level.party.map(h => ({ content: h.content, base_id: h.base_id, team: 'heroes' }));
    const units = [...heroes, ...level.roster.map(r => ({ content: r.content, team: 'monsters' }))];
    const keys = new Set(units.map(u => resolve(u)).filter(Boolean));
    if (keys.has('sera')) keys.add('blink_dog');
    return [...keys];
  }

  // Practice launches read the start screen's options; a story passes its own (opts.story).
  async function launchSelectedLevel(quickFight = true, opts = {}) {
    const wanted = opts.story ? { encounter: opts.story.encounter, preset: opts.story.preset } : selectedStart;
    if (busy || !wanted) return false;
    const lv = levelByKey(wanted.encounter, wanted.preset);
    if (!lv) return false;
    const monsterControl = opts.story ? 'ai' : ($('start-monster-control').value || 'ai');
    const rawPartyOverride = opts.story ? null : (customParty && customParty.length ? [...customParty] : null);
    const resolved = opts.story ? { party: null, custom_heroes: null } : resolvePracticeLaunchParty(rawPartyOverride);
    let launchedOk = false;
    clearTimer(); watching = false; paused = false;
    viewer?.cancelPlayback?.(); viewer?.clearHoverPreview?.();
    $('cursor-tooltip').hidden = true;
    $('error-banner').hidden = true;
    lastLogIds = [];
    busy = true;
    renderStartScreen(); renderControls();
    // Only this encounter's figures are fetched (the rest stream in if ever needed).
    window.EmberScene?.prepareAssets?.({ keys: castKeysFor(lv.preset, rawPartyOverride) })?.catch?.(() => {});
    try {
      if (!state) state = await api('state');
      const heroLevel = opts.story ? Number(opts.story.hero_level) || 0 : Number($('start-hero-level').value);
      const seed = opts.story && Number.isInteger(opts.story.seed) ? opts.story.seed : null;
      const monsterAi = opts.story ? monsterAiPref : ($('start-monster-ai')?.value || monsterAiPref);
      setMonsterAiPref(monsterAi);
      let fresh = await api('new', {
        encounter: lv.group.id, preset: lv.preset.id,
        monster_ai: monsterAi,
        ...(heroLevel && { hero_level: heroLevel }),
        ...(resolved.party && { party: resolved.party }),
        ...(resolved.custom_heroes && { custom_heroes: resolved.custom_heroes }),
        ...(seed !== null && { seed }),
      });
      lastActionId = 0;
      if (quickFight) {
        fresh = await apiWith(fresh, 'setup', { placements: fresh.setup?.suggested_placements || [], monster_control: monsterControl, monster_ai: monsterAi });
        if (fresh.setup?.can_start) fresh = await apiWith(fresh, 'start', {});
      } else if (monsterControl !== fresh.setup?.monster_control) {
        fresh = await apiWith(fresh, 'setup', { placements: fresh.setup?.placements || [], monster_control: monsterControl, monster_ai: monsterAi });
      }
      startScreenOpen = false;
      launched = true;
      storyRun = opts.story ? { ...opts.story } : null;
      sandboxRun = null;
      journeyRun = null;
      activeCustomParty = opts.story ? null : (resolved.party ? [...resolved.party] : null);
      activeCustomHeroes = opts.story ? null : (resolved.custom_heroes ? resolved.custom_heroes.map(r => JSON.parse(JSON.stringify(r))) : null);
      await presentState(fresh, true, false);
      viewer?.setBiome?.(themeFor());
      applyCameraPreset('tactical');
      launchedOk = true;
    } catch (err) {
      await recover(err);
    } finally {
      busy = false;
      render();
      schedule();
    }
    return launchedOk;
  }

  async function launchSandboxLevel(payload) {
    if (busy || !payload || !payload.map) return { ok: false, error: 'Invalid sandbox map.' };
    clearTimer(); watching = false; paused = false;
    viewer?.cancelPlayback?.(); viewer?.clearHoverPreview?.();
    $('cursor-tooltip').hidden = true;
    $('error-banner').hidden = true;
    lastLogIds = [];
    busy = true;
    renderStartScreen(); renderControls();
    try {
      if (!state) state = await api('state');
      const resolve = window.EmberScene?.resolveCastKey;
      if (typeof resolve === 'function') {
        const keys = new Set();
        for (const h of payload.map.heroes || []) {
          if (typeof h.id === 'string' && h.id.startsWith('custom:')) {
            const c = payload.map.custom_heroes?.[Number(h.id.slice(7))];
            const k = resolve({ base_id: c?.model_key || 'guy', content: c?.model_key || 'guy', team: 'heroes' });
            if (k) keys.add(k);
          } else {
            const k = resolve({ content: h.id, base_id: String(h.id || '').replace(/_l[1-5]$/, ''), team: 'heroes' });
            if (k) keys.add(k);
          }
        }
        for (const m of payload.map.monsters || []) {
          const k = resolve({ content: m.content, team: 'monsters' });
          if (k) keys.add(k);
        }
        if (keys.size) window.EmberScene?.prepareAssets?.({ keys: [...keys] })?.catch?.(() => {});
      }
      const monsterControl = payload.monster_control === 'manual' ? 'manual' : 'ai';
      const monsterAi = payload.monster_ai || monsterAiPref || 'tactical';
      setMonsterAiPref(monsterAi);
      const fresh = await api('sandbox/play', {
        map: payload.map,
        monster_control: monsterControl,
        monster_ai: monsterAi,
        quick_start: payload.quick_start !== false,
        ...(Number.isInteger(payload.seed) ? { seed: payload.seed } : {}),
      });
      lastActionId = 0;
      window.FFSandbox?.onClose?.();
      startScreenOpen = false;
      launched = true;
      storyRun = null;
      journeyRun = null;
      sandboxRun = JSON.parse(JSON.stringify({ map: payload.map, monster_control: monsterControl, monster_ai: monsterAi, quick_start: payload.quick_start !== false }));
      activeCustomParty = null;
      activeCustomHeroes = null;
      themeManualOverride = false;
      selectedTheme = payload.map.theme || 'ossuary';
      await presentState(fresh, true, false);
      viewer?.setBiome?.(payload.map.theme || themeFor());
      applyCameraPreset('tactical');
      return { ok: true, state: fresh };
    } catch (err) {
      return { ok: false, error: err?.message || 'Could not launch Sandbox map.' };
    } finally {
      busy = false;
      render();
      schedule();
    }
  }
  async function launchJourneyLevel(payload) {
    if (busy || !payload || !payload.place) return { ok: false, error: 'Invalid Green Road encounter.' };
    clearTimer(); watching = false; paused = false;
    viewer?.cancelPlayback?.(); viewer?.clearHoverPreview?.();
    $('cursor-tooltip').hidden = true;
    $('error-banner').hidden = true;
    lastLogIds = [];
    busy = true;
    renderStartScreen(); renderControls();
    try {
      if (!state) state = await api('state');
      const monsterControl = payload.monster_control === 'manual' ? 'manual' : 'ai';
      const monsterAi = payload.monster_ai || monsterAiPref || 'tactical';
      setMonsterAiPref(monsterAi);
      const reqBody = {
        place: payload.place,
        heroes: payload.heroes,
        level: payload.level,
        shrines: payload.shrines || {},
        monster_control: monsterControl,
        monster_ai: monsterAi,
        quick_start: payload.quick_start !== false,
        ...(Number.isInteger(payload.seed) ? { seed: payload.seed } : {}),
      };
      let fresh;
      try {
        fresh = await api('journey/play', reqBody);
      } catch (err) {
        if (err && err.status === 410) {
          state = await api('state');
          fresh = await api('journey/play', reqBody);
        } else {
          throw err;
        }
      }
      const resolve = window.EmberScene?.resolveCastKey;
      if (typeof resolve === 'function' && Array.isArray(fresh?.units)) {
        const keys = [...new Set(fresh.units.map(u => resolve(u)).filter(Boolean))];
        if (keys.length) window.EmberScene?.prepareAssets?.({ keys })?.catch?.(() => {});
      }
      lastActionId = 0;
      window.FFJourney?.onClose?.();
      startScreenOpen = false;
      launched = true;
      storyRun = null;
      sandboxRun = null;
      journeyRun = {
        place: payload.place,
        heroes: payload.heroes.slice(),
        level: payload.level,
        shrines: Object.assign({}, payload.shrines || {}),
        monster_control: monsterControl,
        monster_ai: monsterAi,
        quick_start: payload.quick_start !== false,
        title: payload.title || fresh.level?.name || payload.place,
      };
      activeCustomParty = null;
      activeCustomHeroes = null;
      themeManualOverride = false;
      selectedTheme = fresh.level?.theme || 'auto';
      if (window.history?.state?.ffView !== 'journey-battle') {
        try { window.history.pushState({ ffView: 'journey-battle' }, ''); } catch {}
      }
      await presentState(fresh, true, false);
      viewer?.setBiome?.(fresh.level?.theme || themeFor());
      applyCameraPreset('tactical');
      return { ok: true, state: fresh };
    } catch (err) {
      return { ok: false, error: err?.message || 'Could not launch Green Road battle.' };
    } finally {
      busy = false;
      render();
      schedule();
    }
  }

  // Practice can use the same preset as a chapter. Only the server's unique
  // encounter ID ties this tab's story metadata to the battle being resumed.
  function savedStoryRun(data) {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(STORY_RUN_KEY));
      const run = saved?.run;
      if (!data.encounter_id || saved?.id !== data.encounter_id || !run
          || data.level?.encounter !== run.encounter || data.level?.id !== run.preset
          || !availableStories?.includes(run.story)) return null;
      const book = window.FFStory?.summary().items.find(item => item.id === run.story);
      if (!book || !Number.isInteger(run.chapter) || run.chapter < 0 || run.chapter >= book.total) return null;
      return {
        story: run.story, chapter: run.chapter, encounter: run.encounter, preset: run.preset,
        hero_level: Number.isInteger(run.hero_level) ? run.hero_level : null,
        seed: Number.isInteger(run.seed) ? run.seed : null,
        title: typeof run.title === 'string' ? run.title.slice(0, 80) : null,
      };
    } catch { return null; }
  }

  function reconstructJourneyRunFromState() {
    const enc = state?.level?.encounter;
    if (typeof enc !== 'string' || !enc.startsWith('journey_')) return;
    const place = enc.slice('journey_'.length);
    const saved = readJourneyHomeSummary();
    if (!saved || !Array.isArray(saved.party) || saved.party.length !== 4) return;
    journeyRun = {
      place,
      heroes: saved.party.slice(),
      level: state.level?.hero_level || saved.level || 1,
      shrines: Object.assign({}, saved.choices || {}),
      monster_control: state.setup?.monster_control || 'ai',
      monster_ai: state.setup?.monster_ai || monsterAiPref || 'tactical',
      quick_start: true,
      title: state.level?.name || place,
    };
  }

  // A follow-up call in one launch sequence, with the CSRF token and revision of the state just returned.
  async function apiWith(previous, endpoint, body) {
    const saved = state;
    state = previous;
    try { return await api(endpoint, { ...body, revision: previous.revision }); }
    finally { state = saved; }
  }

  // ===========================================================================
  // PRACTICE CHARACTER BUILDER & LEVEL-UP (SRD 5.2.1, Levels 1-5)
  // ===========================================================================
  const BUILDER_TABS = [
    { id: 'identity', label: '1. Identity' },
    { id: 'origin', label: '2. Origin' },
    { id: 'abilities', label: '3. Abilities' },
    { id: 'class', label: '4. Class & Skills' },
    { id: 'equipment', label: '5. Equipment' },
    { id: 'spells', label: '6. Spells' },
  ];
  const FIELD_TO_TAB = {
    name: 'identity', level: 'identity', class_id: 'identity', model_key: 'identity',
    species: 'origin', lineage: 'origin', size: 'origin', background: 'origin',
    bg_asi_mode: 'origin', bg_asi: 'origin', versatile_feat: 'origin',
    high_elf_cantrip: 'origin', mi_cleric_cantrips: 'origin', mi_cleric_spell: 'origin',
    mi_wizard_cantrips: 'origin', mi_wizard_spell: 'origin',
    ability_method: 'abilities', base_abilities: 'abilities', l4_asi_mode: 'abilities', l4_asi: 'abilities',
    class_skills: 'class', species_skill: 'class', skilled_skills: 'class',
    primal_knowledge_skill: 'class', expertise: 'class', lore_skills: 'class',
    scholar_skill: 'class', fighting_style: 'class', hunters_prey: 'class', eldritch_invocations: 'class',
    divine_order: 'class', primal_order: 'class', land_terrain: 'class', wild_shape_forms: 'class',
    metamagic: 'class', weapon_masteries: 'class',
    class_equip_choice: 'equipment', bg_equip_choice: 'equipment', purchases: 'equipment',
    equipped_armor: 'equipment', equipped_shield: 'equipment', equipped_weapons: 'equipment',
    class_cantrips: 'spells', class_prepared: 'spells', wizard_spellbook: 'spells', prior_spellbook: 'spells', evocation_savant: 'spells',
  };
  const CASTER_SET = new Set(['cleric', 'wizard', 'sorcerer', 'bard', 'druid', 'paladin', 'warlock', 'ranger']);
  const ABIL_IDS = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
  const PB_COSTS = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

  let builderTurntable = null;
  let builderState = {
    open: false, mode: 'create', editId: null, fromLevel: 1, tab: 'identity',
    recipe: null, preview: null, errors: [], warnings: [], loading: false, timer: 0, seq: 0,
    prevPreview: null,
  };

  function fmtMod(n) { return n >= 0 ? `+${n}` : String(n); }
  function abilMod(score) { return Math.floor((Number(score) - 10) / 2); }
  function fmtCp(cp) {
    const c = Math.max(0, Math.round(Number(cp) || 0));
    const gp = Math.floor(c / 100), rem = c % 100, sp = Math.floor(rem / 10), remCp = rem % 10;
    const out = [];
    if (gp) out.push(`${gp} GP`);
    if (sp) out.push(`${sp} SP`);
    if (remCp || !out.length) out.push(`${remCp} CP`);
    return out.join(', ');
  }

  async function builderApi(endpoint, body, retried = false) {
    if (body !== undefined && !state?.csrf_token) {
      state = await api('state');
    }
    const res = await fetch(apiURL(endpoint), {
      redirect: 'error', method: body === undefined ? 'GET' : 'POST', credentials: 'same-origin', cache: 'no-store',
      headers: body === undefined ? { Accept: 'application/json' }
        : { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-Token': state?.csrf_token || '' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    let data = null;
    try { data = await res.json(); } catch { data = null; }
    if (!retried && body !== undefined && (res.status === 410 || res.status === 403)) {
      // The session ended (a long break or a server restart): start a new one and keep the hero.
      state = await api('state');
      return builderApi(endpoint, body, true);
    }
    return { ok: res.ok, status: res.status, data };
  }

  async function ensureBuilderOptions() {
    if (builderOptions) return builderOptions;
    const res = await builderApi('builder/options');
    if (!res.ok || !res.data) throw new Error(res.data?.error || 'Could not load builder options.');
    builderOptions = res.data;
    return builderOptions;
  }

  function spellsFor(classId, level) {
    if (!builderOptions) return [];
    return Object.values(builderOptions.spells)
      .filter(s => s.level === level && s.lists.includes(classId))
      .sort((a, b) => Number(b.combat) - Number(a.combat) || a.name.localeCompare(b.name));
  }

  function defaultRecipeForClass(classId, level = 1) {
    const cls = builderOptions?.classes?.[classId];
    const isCaster = CASTER_SET.has(classId);
    const base = {
      name: cls ? `New ${cls.name}` : 'New Hero',
      model_key: cls?.default_model || 'guy',
      level,
      class_id: classId,
      species: 'human',
      lineage: null,
      size: 'medium',
      background: classId === 'wizard' ? 'sage' : (isCaster ? 'acolyte' : 'soldier'),
      bg_asi_mode: '2_1',
      bg_asi: {},
      l4_asi_mode: null,
      l4_asi: null,
      ability_method: 'standard_array',
      base_abilities: { ...(cls?.recommended_array || { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 }) },
      class_skills: [],
      species_skill: null,
      versatile_feat: 'alert',
      skilled_skills: [],
      primal_knowledge_skill: null,
      lore_skills: [],
      expertise: [],
      scholar_skill: null,
      fighting_style: classId === 'fighter' ? 'defense' : null,
      divine_order: classId === 'cleric' ? 'protector' : null,
      primal_order: classId === 'druid' ? 'magician' : null,
      land_terrain: classId === 'druid' && level >= 3 ? 'temperate' : null,
      wild_shape_forms: [],
      metamagic: [],
      weapon_masteries: [],
      class_equip_choice: 'A',
      bg_equip_choice: 'A',
      purchases: [],
      equipped_armor: null,
      equipped_shield: false,
      equipped_weapons: [],
      class_cantrips: [],
      class_prepared: [],
      wizard_spellbook: [],
      prior_spellbook: [],
      evocation_savant: [],
      high_elf_cantrip: null,
      mi_cleric_cantrips: [],
      mi_cleric_spell: null,
      mi_wizard_cantrips: [],
      mi_wizard_spell: null,
    };
    const bg = builderOptions?.backgrounds?.[base.background];
    if (bg) {
      const castAb = cls?.casting_ability;
      const first = (castAb && bg.abilities.includes(castAb)) ? castAb : bg.abilities[0];
      const second = bg.abilities.find(a => a !== first) || bg.abilities[1];
      base.bg_asi = { [first]: 2, [second]: 1 };
    }
    return reconcileRecipe(base, { resetEquip: true });
  }

  function computeOwnedAndPurse(r) {
    const cls = builderOptions?.classes?.[r.class_id];
    const bg = builderOptions?.backgrounds?.[r.background];
    const cPkg = cls?.starting_equipment?.[r.class_equip_choice] || { items: [], cp: 0 };
    const bPkg = bg?.equipment?.[r.bg_equip_choice] || { items: [], cp: 0 };
    const owned = {};
    for (const [id, q] of [...(cPkg.items || []), ...(bPkg.items || [])]) owned[id] = (owned[id] || 0) + q;
    const priceById = new Map((builderOptions?.shop || []).map(i => [i.id, i.cost_cp]));
    let spent = 0;
    for (const p of (r.purchases || [])) {
      const pr = priceById.get(p.id);
      if (pr != null && p.qty > 0) {
        spent += pr * p.qty;
        owned[p.id] = (owned[p.id] || 0) + p.qty;
      }
    }
    const bonusMap = builderOptions?.higher_level_bonus_cp || { '5': 62500 };
    const lvBonus = Number(bonusMap[String(r.level)] || 0);
    const starting = (cPkg.cp || 0) + (bPkg.cp || 0) + lvBonus;
    return { owned, starting, spent, remaining: starting - spent, lvBonus };
  }

  function maxLevelForClass(classId) {
    const cls = builderOptions?.classes?.[classId];
    if (cls?.max_level != null) return Number(cls.max_level);
    return 5;
  }
  function masteryCountFor(clsObj, level) {
    return Number(clsObj?.weapon_mastery_counts?.[String(level)] ?? clsObj?.weapon_mastery_count ?? 0);
  }
  function preL4AbilitiesOf(r) {
    const out = {};
    for (const a of ABIL_IDS) out[a] = (Number(r.base_abilities?.[a]) || 10) + (Number(r.bg_asi?.[a]) || 0);
    return out;
  }
  function finalAbilitiesOf(r) {
    const out = preL4AbilitiesOf(r);
    if (Number(r.level) >= 4) {
      for (const a of ABIL_IDS) out[a] += (Number(r.l4_asi?.[a]) || 0);
    }
    return out;
  }

  function invocationLegal(r, inv) {
    return Boolean(inv) && Number(r.level) >= inv.min_level
      && (!inv.needs_cantrip || (r.class_cantrips || []).includes(inv.needs_cantrip));
  }

  function reconcileRecipe(raw, { resetEquip = false } = {}) {
    if (!builderOptions) return raw;
    const r = JSON.parse(JSON.stringify(raw));
    const cls = builderOptions.classes[r.class_id] || builderOptions.classes.fighter;
    r.class_id = cls.id;
    const isCaster = CASTER_SET.has(r.class_id);
    const maxLv = maxLevelForClass(r.class_id);
    const lvNum = Number(r.level);
    r.level = (Number.isInteger(lvNum) && lvNum >= 1 && lvNum <= maxLv) ? lvNum : Math.min(maxLv, Math.max(1, Number.isInteger(lvNum) ? lvNum : 1));

    // Enforce Step 1 caster-only restrictions on species / background / versatile feat
    let sp = builderOptions.species[r.species] || builderOptions.species.human;
    if (sp.caster_only && !isCaster) sp = builderOptions.species.human;
    r.species = sp.id;
    const lineageKeys = Object.keys(sp.lineages || {});
    r.lineage = lineageKeys.length ? (lineageKeys.includes(r.lineage) ? r.lineage : lineageKeys[0]) : null;
    if (!sp.sizes.includes(r.size)) r.size = sp.sizes[0];

    let bg = builderOptions.backgrounds[r.background] || builderOptions.backgrounds[isCaster ? 'acolyte' : 'soldier'];
    if (bg.caster_only && !isCaster) bg = builderOptions.backgrounds.soldier;
    r.background = bg.id;

    // Background ASI
    const allowedBgAb = bg.abilities;
    const curAsiKeys = Object.keys(r.bg_asi || {}).filter(k => allowedBgAb.includes(k));
    if (r.bg_asi_mode === '1_1_1') {
      r.bg_asi = Object.fromEntries(allowedBgAb.map(a => [a, 1]));
    } else {
      r.bg_asi_mode = '2_1';
      const k2 = curAsiKeys.find(k => r.bg_asi[k] === 2) || (cls.casting_ability && allowedBgAb.includes(cls.casting_ability) ? cls.casting_ability : allowedBgAb[0]);
      const k1 = curAsiKeys.find(k => k !== k2 && r.bg_asi[k] === 1) || allowedBgAb.find(a => a !== k2);
      r.bg_asi = { [k2]: 2, [k1]: 1 };
    }

    // Level 4 Ability Score Improvement (class-generic for Level 4+ builds; cap 20)
    if (r.level >= 4) {
      const preL4 = preL4AbilitiesOf(r);
      const mode = r.l4_asi_mode === '1_1' ? '1_1' : '2';
      r.l4_asi_mode = mode;
      const cur = r.l4_asi && typeof r.l4_asi === 'object' ? r.l4_asi : {};
      const primaryAb = cls.casting_ability || 'str';
      if (mode === '2') {
        const eligible = ABIL_IDS.filter(a => preL4[a] + 2 <= 20);
        const curPick = Object.keys(cur).find(a => cur[a] === 2 && eligible.includes(a));
        const pick = curPick || (eligible.includes(primaryAb) ? primaryAb : eligible[0]);
        r.l4_asi = pick ? { [pick]: 2 } : {};
      } else {
        const eligible = ABIL_IDS.filter(a => preL4[a] + 1 <= 20);
        const curPicks = Object.keys(cur).filter(a => cur[a] === 1 && eligible.includes(a));
        const p1 = curPicks[0] || (eligible.includes(primaryAb) ? primaryAb : eligible[0]);
        const p2 = curPicks.find(a => a !== p1) || (eligible.includes('con') && 'con' !== p1 ? 'con' : eligible.find(a => a !== p1));
        r.l4_asi = (p1 && p2) ? { [p1]: 1, [p2]: 1 } : {};
      }
    } else {
      r.l4_asi_mode = null;
      r.l4_asi = null;
    }

    // Versatile feat (Human)
    const feats = [bg.feat];
    if (r.species === 'human') {
      const validFeats = Object.values(builderOptions.origin_feats)
        .filter(f => (!f.caster_only || isCaster) && f.id !== bg.feat)
        .map(f => f.id);
      if (!validFeats.includes(r.versatile_feat)) r.versatile_feat = validFeats[0];
      feats.push(r.versatile_feat);
    } else {
      r.versatile_feat = null;
    }

    // Class options & fixed class-bound 3D model
    r.model_key = cls.default_model || 'guy';
    const styles = r.class_id === 'paladin' && r.level >= 2 ? builderOptions.paladin_fighting_styles
      : r.class_id === 'ranger' && r.level >= 2 ? builderOptions.ranger_fighting_styles
      : r.class_id === 'fighter' ? builderOptions.fighting_styles : null;
    const defaultStyle = r.class_id === 'ranger' ? 'archery' : 'defense';
    r.fighting_style = styles ? (styles[r.fighting_style] ? r.fighting_style : defaultStyle) : null;
    if (r.class_id !== 'warlock') r.eldritch_invocations = [];
    r.hunters_prey = (r.class_id === 'ranger' && r.level >= 3)
      ? (builderOptions.hunters_prey_options?.[r.hunters_prey] ? r.hunters_prey : 'colossus_slayer')
      : null;
    if (r.class_id === 'cleric') {
      r.divine_order = builderOptions.divine_orders[r.divine_order] ? r.divine_order : 'protector';
    } else {
      r.divine_order = null;
    }
    if (r.class_id === 'druid') {
      r.primal_order = builderOptions.primal_orders?.[r.primal_order] ? r.primal_order : 'magician';
      if (r.level >= 3) {
        r.land_terrain = builderOptions.land_terrains?.[r.land_terrain] ? r.land_terrain : 'temperate';
      } else {
        r.land_terrain = null;
      }
      if (r.level >= 2) {
        const maxCr = r.level >= 4 ? 0.5 : 0.25;
        const maxF = r.level >= 4 ? 6 : 4;
        const allowed = Object.values(builderOptions.wild_shape_beasts || {}).filter(b => b.cr <= maxCr).map(b => b.id);
        const cur = (r.wild_shape_forms || []).filter(id => allowed.includes(id));
        r.wild_shape_forms = cur.length ? cur.slice(0, maxF) : allowed.slice(0, maxF);
      } else {
        r.wild_shape_forms = [];
      }
    } else {
      r.primal_order = null;
      r.land_terrain = null;
      r.wild_shape_forms = [];
    }
    r.metamagic = (r.class_id === 'sorcerer' && r.level >= 2) ? ['empowered_spell', 'heightened_spell'] : [];
    if (masteryCountFor(cls, r.level) > 0) {
      const needM = masteryCountFor(cls, r.level);
      const wepById = new Map(builderOptions.shop.filter(i => i.group === 'weapon').map(i => [i.id, i]));
      const validM = builderOptions.mastery_weapons.filter(w => {
        if (r.class_id !== 'rogue') return true;
        const wd = wepById.get(w);
        return wd && (wd.category === 'simple' || (wd.properties || []).includes('finesse') || (wd.properties || []).includes('light'));
      });
      const keptM = (r.weapon_masteries || []).filter(w => validM.includes(w));
      const prefM = r.class_id === 'rogue'
        ? ['shortsword', 'dagger', 'shortbow', 'scimitar']
        : r.class_id === 'ranger' ? ['longbow', 'shortsword', 'scimitar']
        : (r.class_id === 'barbarian' ? ['greataxe', 'halberd', 'greatsword'] : ['greatsword', 'longsword', 'halberd', 'greataxe', 'spear', 'mace']);
      for (const m of [...prefM.filter(w => validM.includes(w)), ...validM]) {
        if (keptM.length >= needM) break;
        if (!keptM.includes(m)) keptM.push(m);
      }
      r.weapon_masteries = keptM.slice(0, needM);
    } else {
      r.weapon_masteries = [];
    }

    // Skills (source-specific, no duplicates, preserve Barbarian L3 reservation)
    const taken = new Set(bg.skills);
    const allSk = builderOptions.skills.map(s => s.id);
    const barbSet = new Set(builderOptions.classes.barbarian.skills);
    const pickSkills = (current, pool, count, reserveBarb = false) => {
      const out = [];
      for (const s of (current || [])) {
        if (pool.includes(s) && !taken.has(s) && !out.includes(s)) {
          if (reserveBarb && barbSet.has(s)) {
            const remAfter = [...barbSet].filter(b => !taken.has(b) && !out.includes(b) && b !== s);
            if (!remAfter.length) continue;
          }
          out.push(s);
          if (out.length >= count) break;
        }
      }
      for (const s of pool) {
        if (out.length >= count) break;
        if (taken.has(s) || out.includes(s)) continue;
        if (reserveBarb && barbSet.has(s)) {
          const remAfter = [...barbSet].filter(b => !taken.has(b) && !out.includes(b) && b !== s);
          if (!remAfter.length) continue;
        }
        out.push(s);
      }
      out.forEach(s => taken.add(s));
      return out;
    };
    const needBarbReserve = r.class_id === 'barbarian' && r.level < 3;
    r.class_skills = pickSkills(r.class_skills, cls.skills, cls.skill_count, false);
    if (r.species === 'human') {
      r.species_skill = pickSkills(r.species_skill ? [r.species_skill] : [], allSk, 1, needBarbReserve)[0] || null;
    } else if (r.species === 'elf') {
      r.species_skill = pickSkills(r.species_skill ? [r.species_skill] : [], sp.keen_senses_skills, 1, false)[0] || null;
    } else {
      r.species_skill = null;
    }
    r.skilled_skills = feats.includes('skilled') ? pickSkills(r.skilled_skills, allSk, 3, needBarbReserve) : [];
    if (r.class_id === 'barbarian' && r.level >= 3) {
      r.primal_knowledge_skill = pickSkills(r.primal_knowledge_skill ? [r.primal_knowledge_skill] : [], cls.skills, 1, false)[0] || null;
    } else {
      r.primal_knowledge_skill = null;
    }
    if ((r.class_id === 'bard' && r.level >= 2) || r.class_id === 'rogue') {
      const profList = [...taken];
      const kept = (r.expertise || []).filter(s => profList.includes(s));
      for (const s of profList) { if (kept.length >= 2) break; if (!kept.includes(s)) kept.push(s); }
      r.expertise = kept.slice(0, 2);
    } else {
      r.expertise = [];
    }
    if (r.class_id === 'bard' && r.level >= 3) {
      r.lore_skills = pickSkills(r.lore_skills, allSk, 3, false);
    } else {
      r.lore_skills = [];
    }
    if (r.class_id === 'wizard' && r.level >= 2) {
      const elig = cls.scholar_skills.filter(s => taken.has(s));
      r.scholar_skill = elig.includes(r.scholar_skill) ? r.scholar_skill : (elig[0] || null);
    } else {
      r.scholar_skill = null;
    }

    // Equipment packages & legal default loadout
    if (!cls.starting_equipment[r.class_equip_choice]) r.class_equip_choice = 'A';
    if (!bg.equipment[r.bg_equip_choice]) r.bg_equip_choice = 'A';
    while ((r.purchases || []).length && computeOwnedAndPurse(r).remaining < 0) r.purchases = r.purchases.slice(0, -1);
    const { owned } = computeOwnedAndPurse(r);
    const fin = finalAbilitiesOf(r);
    const armorProfs = new Set(cls.armor_training);
    const wepProfs = new Set(cls.weapon_proficiencies);
    if (r.class_id === 'cleric' && r.divine_order === 'protector') { armorProfs.add('heavy'); wepProfs.add('martial'); }
    if (r.class_id === 'druid' && r.primal_order === 'warden') { armorProfs.add('medium'); wepProfs.add('martial'); }
    const armorsById = new Map(builderOptions.shop.filter(i => i.group === 'armor').map(i => [i.id, i]));
    const wepsById = new Map(builderOptions.shop.filter(i => i.group === 'weapon').map(i => [i.id, i]));
    const canArmor = id => {
      const a = armorsById.get(id);
      return Boolean(a && owned[id] >= 1 && armorProfs.has(a.category) && (!a.min_str || fin.str >= a.min_str));
    };
    const canWep = id => {
      const w = wepsById.get(id);
      if (!w || !(owned[id] >= 1)) return false;
      const prof = wepProfs.has(w.category) || (wepProfs.has('martial_finesse_or_light') && w.category === 'martial' && (w.properties.includes('finesse') || w.properties.includes('light')));
      if (!prof) return false;
      const heavyAb = w.ranged ? fin.dex : fin.str;
      return !w.properties.includes('heavy') || heavyAb >= 13;
    };
    if (resetEquip || (r.equipped_armor && !canArmor(r.equipped_armor))) {
      const bestArmor = [...armorsById.values()].filter(a => canArmor(a.id)).sort((a, b) => b.ac - a.ac)[0];
      r.equipped_armor = (r.class_id === 'barbarian' && resetEquip) ? null : (bestArmor?.id || null);
    }
    if (resetEquip || (r.equipped_shield && !(owned.shield >= 1 && armorProfs.has('shield')))) {
      r.equipped_shield = Boolean(resetEquip && owned.shield >= 1 && armorProfs.has('shield'));
    }
    const usable = (r.equipped_weapons || []).filter(canWep).slice(0, 2);
    if (resetEquip || (!usable.length && (r.equipped_weapons || []).length)) {
      let slots = r.equipped_shield ? 1.0 : 0.0;
      let lights = 0;
      const picked = [];
      const isVersThrown = w => w.properties.includes('versatile') && w.properties.includes('thrown');
      const candidates = Object.keys(owned).filter(canWep).sort((a, b) => Number(isVersThrown(wepsById.get(a))) - Number(isVersThrown(wepsById.get(b))));
      // The default Ranger has the Archery style, so it starts with the bow in hand.
      if (r.class_id === 'ranger') candidates.sort((a, b) => Number(Boolean(wepsById.get(b).ranged)) - Number(Boolean(wepsById.get(a).ranged)));
      for (const id of candidates) {
        const w = wepsById.get(id);
        // Rule 28: dual Light weapons (Two-Weapon Fighting / Nick) are allowed
        if (slots + w.hand_slots > 2.0 + 1e-9) continue;
        if (isVersThrown(w)) {
          const hasNonThrownOffhand = r.equipped_shield || picked.some(pid => !wepsById.get(pid).properties.includes('thrown'));
          if (!hasNonThrownOffhand) continue;
        }
        picked.push(id);
        slots += w.hand_slots;
        if (w.properties.includes('light')) lights++;
        if (picked.length >= 2 || slots >= 2.0) break;
      }
      r.equipped_weapons = picked;
    } else {
      r.equipped_weapons = usable;
    }

    // Spells
    if (!isCaster) {
      r.class_cantrips = []; r.class_prepared = []; r.wizard_spellbook = []; r.evocation_savant = [];
      r.high_elf_cantrip = null; r.mi_cleric_cantrips = []; r.mi_cleric_spell = null;
      r.mi_wizard_cantrips = []; r.mi_wizard_spell = null;
      return r;
    }
    const originUsed = new Set();
    const pickFrom = (cur, list, count, avoidSet) => {
      const ids = list.map(s => s.id);
      const out = [];
      for (const s of (cur || [])) {
        if (ids.includes(s) && !avoidSet.has(s) && !out.includes(s)) {
          out.push(s);
          if (out.length >= count) break;
        }
      }
      for (const s of ids) {
        if (out.length >= count) break;
        if (!avoidSet.has(s) && !out.includes(s)) out.push(s);
      }
      return out;
    };
    const landInfoRec = (r.class_id === 'druid' && r.level >= 3) ? builderOptions.land_terrains?.[r.land_terrain || 'temperate'] : null;
    const alwaysPrep = new Set([
      ...(cls.always_prepared_l1 || []),
      ...(r.level >= 2 ? (cls.always_prepared_l2 || []) : []),
      ...(r.level >= 3 ? (cls.always_prepared_l3 || []) : []),
      ...(r.level >= 5 ? (cls.always_prepared_l5 || []) : []),
      ...(landInfoRec ? (landInfoRec.l3 || []) : []),
      ...(landInfoRec && r.level >= 5 ? (landInfoRec.l5 || []) : []),
    ]);
    const withPrep = () => new Set([...originUsed, ...alwaysPrep]);
    if (r.species === 'elf' && r.lineage === 'high_elf') {
      const w0 = spellsFor('wizard', 0);
      r.high_elf_cantrip = pickFrom(r.high_elf_cantrip ? [r.high_elf_cantrip] : ['prestidigitation'], w0, 1, withPrep())[0] || null;
      if (r.high_elf_cantrip) originUsed.add(r.high_elf_cantrip);
      if (r.level >= 3) originUsed.add('detect_magic');
    } else {
      r.high_elf_cantrip = null;
    }
    if (r.species === 'tiefling' && r.lineage === 'abyssal') {
      originUsed.add('poison_spray'); originUsed.add('thaumaturgy');
      if (r.level >= 3) originUsed.add('ray_of_sickness');
    }
    if (feats.includes('magic_initiate_cleric')) {
      const c0 = spellsFor('cleric', 0), c1 = spellsFor('cleric', 1);
      r.mi_cleric_cantrips = pickFrom(r.mi_cleric_cantrips, c0.filter(s => !s.combat).concat(c0.filter(s => s.combat)), 2, withPrep());
      r.mi_cleric_cantrips.forEach(s => originUsed.add(s));
      const avoidL1 = new Set([...originUsed, ...alwaysPrep]);
      r.mi_cleric_spell = pickFrom(r.mi_cleric_spell ? [r.mi_cleric_spell] : ['bless'], c1, 1, avoidL1)[0] || null;
      if (r.mi_cleric_spell) originUsed.add(r.mi_cleric_spell);
    } else {
      r.mi_cleric_cantrips = []; r.mi_cleric_spell = null;
    }
    if (feats.includes('magic_initiate_wizard')) {
      const w0Raw = spellsFor('wizard', 0);
      const w0Ordered = w0Raw.filter(s => !s.combat && s.id !== 'mending')
        .concat(w0Raw.filter(s => s.combat))
        .concat(w0Raw.filter(s => s.id === 'mending'));
      const w1 = spellsFor('wizard', 1).filter(s => !s.mi_excluded);
      r.mi_wizard_cantrips = pickFrom(r.mi_wizard_cantrips, w0Ordered, 2, withPrep());
      r.mi_wizard_cantrips.forEach(s => originUsed.add(s));
      const avoidL1 = new Set([...originUsed, ...alwaysPrep]);
      r.mi_wizard_spell = pickFrom(r.mi_wizard_spell ? [r.mi_wizard_spell] : ['magic_missile'], w1, 1, avoidL1)[0] || null;
      if (r.mi_wizard_spell) originUsed.add(r.mi_wizard_spell);
    } else {
      r.mi_wizard_cantrips = []; r.mi_wizard_spell = null;
    }

    const blessed = r.class_id === 'paladin' && r.fighting_style === 'blessed_warrior';
    const druidic = r.class_id === 'ranger' && r.fighting_style === 'druidic_warrior';
    const needC0 = (blessed || druidic) ? 2 : cls.cantrip_counts[String(r.level)] + (r.class_id === 'cleric' && r.divine_order === 'thaumaturge' ? 1 : 0) + (r.class_id === 'druid' && r.primal_order === 'magician' ? 1 : 0);
    if (r.class_id === 'warlock' && !(r.class_cantrips || []).length) r.class_cantrips = ['eldritch_blast'];
    r.class_cantrips = pickFrom(r.class_cantrips, spellsFor(blessed ? 'cleric' : (druidic ? 'druid' : r.class_id), 0), needC0, originUsed);

    if (r.class_id === 'warlock') {
      const needInv = Number(cls.invocation_counts?.[String(r.level)] || 0);
      const legalInv = (builderOptions.default_invocations || []).filter(id => invocationLegal(r, builderOptions.eldritch_invocations[id]));
      const picked = [...new Set(r.eldritch_invocations || [])].filter(id => legalInv.includes(id));
      for (const id of legalInv) if (!picked.includes(id)) picked.push(id);
      r.eldritch_invocations = picked.slice(0, needInv);
    }

    const maxSpLv = cls.spell_slots ? cls.spell_slots[String(r.level)].length - 1 : (r.level >= 5 ? 3 : (r.level >= 3 ? 2 : 1));
    const clsL1 = spellsFor(r.class_id, 1);
    const clsL2 = maxSpLv >= 2 ? spellsFor(r.class_id, 2) : [];
    const clsL3 = maxSpLv >= 3 ? spellsFor(r.class_id, 3) : [];
    const clsLeveled = [...clsL1, ...clsL2, ...clsL3];
    const prepAvoid = new Set([...originUsed, ...alwaysPrep]);

    if (r.class_id === 'wizard') {
      const needSb = cls.spellbook_counts[String(r.level)];
      const l1Ids = new Set(clsL1.map(x => x.id));
      const prior = (r.level === 3 && Array.isArray(r.prior_spellbook) && r.prior_spellbook.length === 8)
        ? r.prior_spellbook.filter(s => l1Ids.has(s)) : [];
      r.prior_spellbook = prior.length === 8 ? prior : [];
      const priorSet = new Set(r.prior_spellbook);
      if (r.level >= 3) {
        const needEv = r.level >= 5 ? 3 : 2;
        const evL12 = [...clsL2.filter(s => s.school === 'evocation'), ...clsL1.filter(s => s.school === 'evocation')]
          .filter(s => !priorSet.has(s.id));
        const evL3 = clsL3.filter(s => s.school === 'evocation');
        const allEv = [...evL3, ...evL12];
        const curEv = (r.evocation_savant || []).filter(id => allEv.some(s => s.id === id) && !priorSet.has(id));
        const evPicked = [];
        let evL3Count = 0;
        for (const id of curEv) {
          const lv = builderOptions.spells[id]?.level || 1;
          if (lv === 3 && (r.level < 5 || evL3Count >= 1)) continue;
          if (!evPicked.includes(id)) {
            evPicked.push(id);
            if (lv === 3) evL3Count++;
          }
          if (evPicked.length >= needEv) break;
        }
        if (r.level >= 5 && evL3Count < 1) {
          for (const spObj of evL3) {
            if (evPicked.length >= needEv) break;
            if (!evPicked.includes(spObj.id)) { evPicked.push(spObj.id); evL3Count++; break; }
          }
        }
        for (const spObj of evL12) {
          if (evPicked.length >= needEv) break;
          if (!evPicked.includes(spObj.id)) evPicked.push(spObj.id);
        }
        r.evocation_savant = evPicked.slice(0, needEv);
        const evSet = new Set(r.evocation_savant);
        const normalCap = needSb - r.evocation_savant.length;
        const maxL2Norm = r.level === 3 ? 2 : (r.level === 4 ? 4 : 6);
        const maxL3Norm = r.level >= 5 ? 2 : 0;
        const normal = [...r.prior_spellbook];
        let l2Normal = 0;
        let l3Normal = 0;
        const sbKeep = (r.wizard_spellbook || []).filter(s => clsLeveled.some(x => x.id === s) && !evSet.has(s) && !priorSet.has(s));
        for (const s of sbKeep) {
          if (normal.length >= normalCap || normal.includes(s)) continue;
          const lv = builderOptions.spells[s]?.level || 1;
          if (lv === 2 && l2Normal >= maxL2Norm) continue;
          if (lv === 3 && l3Normal >= maxL3Norm) continue;
          if (r.level >= 5 && lv >= 2 && (l2Normal + l3Normal + r.evocation_savant.filter(e => (builderOptions.spells[e]?.level || 1) >= 2).length) >= 9) continue;
          normal.push(s);
          if (lv === 2) l2Normal++;
          if (lv === 3) l3Normal++;
        }
        for (const spObj of clsL3) {
          if (normal.length >= normalCap || l3Normal >= maxL3Norm) break;
          if (!normal.includes(spObj.id) && !evSet.has(spObj.id)) { normal.push(spObj.id); l3Normal++; }
        }
        for (const spObj of clsL2) {
          if (normal.length >= normalCap || l2Normal >= maxL2Norm) break;
          if (r.level >= 5 && (l2Normal + l3Normal + r.evocation_savant.filter(e => (builderOptions.spells[e]?.level || 1) >= 2).length) >= 9) break;
          if (!normal.includes(spObj.id) && !evSet.has(spObj.id)) { normal.push(spObj.id); l2Normal++; }
        }
        for (const spObj of clsL1) {
          if (normal.length >= normalCap) break;
          if (!normal.includes(spObj.id) && !evSet.has(spObj.id)) normal.push(spObj.id);
        }
        r.wizard_spellbook = [...normal.slice(0, normalCap), ...r.evocation_savant].slice(0, needSb);
      } else {
        const sb = [];
        for (const s of (r.wizard_spellbook || [])) {
          if (l1Ids.has(s) && !sb.includes(s)) sb.push(s);
        }
        for (const spObj of clsL1) {
          if (sb.length >= needSb) break;
          if (!sb.includes(spObj.id)) sb.push(spObj.id);
        }
        r.wizard_spellbook = sb.slice(0, needSb);
        r.evocation_savant = [];
      }
      const sbObjs = r.wizard_spellbook.map(id => builderOptions.spells[id]).filter(Boolean);
      r.class_prepared = pickFrom(r.class_prepared, sbObjs, cls.prepared_counts[String(r.level)], prepAvoid);
    } else {
      r.wizard_spellbook = []; r.prior_spellbook = []; r.evocation_savant = [];
      r.class_prepared = pickFrom(r.class_prepared, clsLeveled, cls.prepared_counts[String(r.level)], prepAvoid);
    }
    return r;
  }

  function cleanRecipePayload(r) {
    const out = {};
    for (const [k, v] of Object.entries(r)) {
      if (v === null || v === undefined || v === '') {
        if (k === 'equipped_armor') out[k] = null;
        continue;
      }
      if (Array.isArray(v) && !v.length && !['purchases', 'equipped_weapons', 'class_skills', 'class_cantrips', 'class_prepared'].includes(k)) {
        continue;
      }
      out[k] = v;
    }
    return out;
  }

  async function runBuilderPreviewNow() {
    if (!builderState.open || !builderState.recipe) return null;
    const seq = ++builderState.seq;
    builderState.loading = true;
    renderBuilderPreview();
    try {
      const res = await builderApi('builder/preview', { recipe: cleanRecipePayload(builderState.recipe) });
      if (seq !== builderState.seq) return null;
      builderState.loading = false;
      if (res.ok && res.data?.summary) {
        builderState.preview = res.data.summary;
        builderState.errors = [];
        builderState.warnings = res.data.warnings || res.data.summary.warnings || [];
      } else {
        builderState.errors = Array.isArray(res.data?.errors) ? res.data.errors : [{ field: 'recipe', message: res.data?.error || 'Validation failed.' }];
        builderState.warnings = [];
      }
      renderBuilderChrome();
      renderBuilderPreview();
      return res;
    } catch (err) {
      if (seq !== builderState.seq) return null;
      builderState.loading = false;
      builderState.errors = [{ field: 'recipe', message: err.message || 'Could not contact preview server.' }];
      renderBuilderChrome();
      renderBuilderPreview();
      return null;
    }
  }

  function scheduleBuilderPreview(immediate = false) {
    window.clearTimeout(builderState.timer);
    if (immediate) { runBuilderPreviewNow(); return; }
    builderState.timer = window.setTimeout(() => runBuilderPreviewNow(), 150);
  }

  async function openBuilder({ mode = 'create', heroId = null } = {}) {
    try {
      await ensureBuilderOptions();
    } catch (err) {
      showError(err.message);
      return;
    }
    let recipe;
    let fromLevel = 1;
    let prevPreview = null;
    let startTab = 'identity';
    if (mode === 'edit' || mode === 'levelup') {
      const existing = savedHeroById(heroId);
      if (!existing) return;
      recipe = JSON.parse(JSON.stringify(existing.recipe));
      fromLevel = Number(recipe.level) || 1;
      prevPreview = existing.summary || null;
      if (mode === 'levelup') {
        const maxLv = maxLevelForClass(recipe.class_id);
        const nextLv = Math.min(maxLv, fromLevel + 1);
        if (recipe.class_id === 'wizard' && fromLevel === 2 && nextLv === 3 && Array.isArray(existing.recipe.wizard_spellbook) && existing.recipe.wizard_spellbook.length === 8) {
          recipe.prior_spellbook = [...existing.recipe.wizard_spellbook];
        }
        recipe.level = nextLv;
        recipe = reconcileRecipe(recipe, { resetEquip: false });
        startTab = (nextLv === 4) ? 'abilities'
          : (CASTER_SET.has(recipe.class_id) ? 'spells' : 'class');
      } else {
        recipe = reconcileRecipe(recipe, { resetEquip: false });
      }
    } else {
      recipe = defaultRecipeForClass('fighter', 1);
    }
    builderState = {
      open: true, mode, editId: heroId, fromLevel, tab: startTab,
      recipe, preview: null, errors: [], warnings: [], loading: false, timer: 0, seq: 0,
      prevPreview,
    };
    const dlg = $('builder-dialog');
    if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); }
    else dlg.setAttribute('open', '');
    try {
      builderTurntable ??= window.EmberScene?.createTurntable?.($('builder-turntable'));
    } catch { /* The portrait is always available. */ }
    renderBuilder();
    scheduleBuilderPreview(true);
  }

  function closeBuilder() {
    window.clearTimeout(builderState.timer);
    builderState.open = false;
    builderTurntable?.dispose();
    builderTurntable = null;
    builderSaveCallback = null;
    const dlg = $('builder-dialog');
    if (typeof dlg.close === 'function') { if (dlg.open) dlg.close(); }
    else dlg.removeAttribute('open');
  }

  function renderBuilderChrome() {
    const r = builderState.recipe;
    if (!r) return;
    const isLvUp = builderState.mode === 'levelup';
    const isEdit = builderState.mode === 'edit';
    $('builder-eyebrow').textContent = isLvUp
      ? `LEVEL UP · LEVEL ${builderState.fromLevel} → LEVEL ${r.level} (SRD 5.2.1)`
      : 'CHARACTER BUILDER · SRD 5.2.1 (ALL 12 CLASSES · LEVELS 1–5)';
    $('builder-title').textContent = isLvUp
      ? `Level Up ${r.name || 'Hero'} → Level ${r.level}`
      : isEdit ? `Edit ${r.name || 'Hero'}` : 'Create a Hero';

    const banner = $('builder-levelup-banner');
    if (isLvUp && builderState.prevPreview?.next_level_preview) {
      const nlp = builderState.prevPreview.next_level_preview;
      banner.hidden = false;
      banner.innerHTML = `<strong>Advancing ${escape(r.name)} from Level ${builderState.fromLevel} to Level ${r.level}:</strong>
        <ul>${(nlp.gains || []).map(g => `<li>${escape(g)}</li>`).join('')}</ul>`;
    } else if (isLvUp) {
      banner.hidden = false;
      banner.innerHTML = `<strong>Advancing ${escape(r.name)} to Level ${r.level}:</strong> Review your newly unlocked features, skills, and spells below (if you have Magic Initiate, you may also swap 1 feat spell in the Origin tab).`;
    } else {
      banner.hidden = true;
      banner.innerHTML = '';
    }

    const errByTab = new Map(), realByTab = new Map();
    for (const e of builderState.errors) {
      const t = FIELD_TO_TAB[e.field] || 'identity';
      errByTab.set(t, (errByTab.get(t) || 0) + 1);
      if (!builderTodo(e, r)) realByTab.set(t, (realByTab.get(t) || 0) + 1);
    }
    const isCaster = CASTER_SET.has(r.class_id);
    const tabs = BUILDER_TABS.filter(t => isCaster || t.id !== 'spells');
    if (!tabs.some(t => t.id === builderState.tab)) builderState.tab = tabs[0].id;
    $('builder-tabs').innerHTML = tabs.map(t => {
      const on = t.id === builderState.tab;
      const cnt = errByTab.get(t.id) || 0;
      const mark = cnt ? (realByTab.get(t.id) ? 'has-error' : 'has-todo') : '';
      return `<button type="button" class="builder-tab ${on ? 'is-active' : ''} ${mark}" data-builder-tab="${t.id}" role="tab" aria-selected="${on}">${escape(t.label)}${cnt ? `<span class="builder-tab-badge">${cnt}</span>` : ''}</button>`;
    }).join('');

    const idx = tabs.findIndex(t => t.id === builderState.tab);
    $('builder-prev-tab').disabled = idx <= 0;
    $('builder-next-tab').disabled = idx >= tabs.length - 1;
    $('builder-reset-btn').hidden = isLvUp;
    const saveBtn = $('builder-save-btn');
    saveBtn.textContent = isLvUp ? `Confirm Level Up → Lv ${r.level}` : isEdit ? 'Save Changes' : 'Save Hero & Add to Party';
    saveBtn.disabled = builderState.loading || builderState.errors.length > 0;
    $('builder-status-msg').textContent = builderState.loading
      ? 'Checking SRD 5.2.1 rules…'
      : builderState.errors.length
        ? (builderState.errors.map(e => builderTodo(e)).find(Boolean) || `${builderState.errors.length} rule ${builderState.errors.length === 1 ? 'issue' : 'issues'} to resolve before saving`) + '.'
        : 'Valid SRD 5.2.1 hero.';
  }

  function spellBadgesHtml(sp) {
    const out = [];
    if (!sp.combat) out.push('<span class="builder-badge inert">No effect in combat</span>');
    if (sp.reaction) out.push('<span class="builder-badge">Reaction</span>');
    if (sp.concentration) out.push('<span class="builder-badge conc">Conc.</span>');
    if (sp.requires_diamond_50gp) out.push('<span class="builder-badge warn">50 GP Diamond</span>');
    if (sp.requires_diamond_300gp) out.push('<span class="builder-badge warn">300 GP Diamond</span>');
    if (sp.requires_holy_water) out.push('<span class="builder-badge warn">Holy Water</span>');
    return out.join('');
  }

  function renderBuilderForm() {
    const pane = $('builder-form-pane');
    const r = builderState.recipe;
    if (!pane || !r || !builderOptions) return;
    const cls = builderOptions.classes[r.class_id];
    const sp = builderOptions.species[r.species];
    const bg = builderOptions.backgrounds[r.background];
    const isCaster = CASTER_SET.has(r.class_id);
    const isLvUp = builderState.mode === 'levelup';
    const feats = [bg.feat, ...(r.species === 'human' && r.versatile_feat ? [r.versatile_feat] : [])];

    if (builderState.tab === 'identity') {
      const maxLv = maxLevelForClass(r.class_id);
      const levelList = Array.from({ length: maxLv }, (_, idx) => idx + 1);
      pane.innerHTML = `<div class="builder-section">
        <div class="builder-field">
          <div class="builder-field-head"><label class="builder-label" for="builder-name">Hero Name</label><span class="builder-hint">Up to 32 letters, any alphabet</span></div>
          <input type="text" id="builder-name" class="builder-input" maxlength="32" value="${escape(r.name)}" placeholder="e.g. Lyra Songweaver">
        </div>
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Level</span><span class="builder-hint">${isLvUp ? 'Advancing one level' : (maxLv > 3 ? `${escape(cls.name)} supports Levels 1–${maxLv}` : 'Levels 1–5 (SRD 5.2.1)')}</span></div>
          <div class="builder-pill-row">${levelList.map(lv => `<button type="button" class="builder-pill ${r.level === lv ? 'is-selected' : ''}" data-set-level="${lv}" ${isLvUp && lv !== r.level ? 'disabled' : ''}>Level ${lv}</button>`).join('')}</div>
        </div>
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Class (SRD 5.2.1)</span><span class="builder-hint">${isLvUp ? 'Class is fixed during level-up' : 'Subclass unlocks automatically at Level 3'}</span></div>
          <div class="builder-grid classes">${Object.values(builderOptions.classes).map(c => `<button type="button" class="builder-card ${r.class_id === c.id ? 'is-selected' : ''}" data-set-class="${c.id}" aria-pressed="${r.class_id === c.id}" ${isLvUp && c.id !== r.class_id ? 'disabled' : ''}>
            ${portrait({ team: 'heroes', base_id: c.default_model })}
            <strong>${escape(c.name)}</strong>
            <small>d${c.hit_die} · Saves: ${c.saves.map(s => s.toUpperCase()).join('/')}</small>
            <small>Lv 3: ${escape(c.subclass_name)}</small>
          </button>`).join('')}</div>
        </div>
        <div class="builder-model-locked" data-locked-model="${escape(cls.default_model)}">
          <span class="builder-label">Miniature</span>
          <span>${escape(niceName(cls.default_model))} · Each class has a fixed miniature and portrait.</span>
        </div>
      </div>`;
      return;
    }

    if (builderState.tab === 'origin') {
      const bgAb = bg.abilities;
      const asi2 = Object.keys(r.bg_asi || {}).find(k => r.bg_asi[k] === 2) || bgAb[0];
      const asi1 = Object.keys(r.bg_asi || {}).find(k => r.bg_asi[k] === 1 && k !== asi2) || bgAb.find(a => a !== asi2);
      const miBlocks = [];
      if (isCaster && r.species === 'elf' && r.lineage === 'high_elf') {
        miBlocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">High Elf Cantrip</span><span class="builder-hint">1 Wizard cantrip (aligned to ${cls.casting_ability.toUpperCase()})</span></div>
          <div class="builder-pill-row">${spellsFor('wizard', 0).map(s => `<button type="button" class="builder-pill ${r.high_elf_cantrip === s.id ? 'is-selected' : ''}" data-set-he-cantrip="${s.id}">${escape(s.name)}${spellBadgesHtml(s)}</button>`).join('')}</div>
        </div>`);
      }
      if (isCaster && feats.includes('magic_initiate_cleric')) {
        miBlocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Magic Initiate (Cleric) · 2 Cantrips</span><span class="builder-hint">${(r.mi_cleric_cantrips || []).length}/2 picked${isLvUp ? ' · Spell Change allowed on level-up' : ''}</span></div>
          <div class="builder-pill-row">${spellsFor('cleric', 0).map(s => `<button type="button" class="builder-pill ${(r.mi_cleric_cantrips || []).includes(s.id) ? 'is-selected' : ''}" data-toggle-list="mi_cleric_cantrips" data-val="${s.id}" data-max="2">${escape(s.name)}${spellBadgesHtml(s)}</button>`).join('')}</div>
        </div>
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Magic Initiate (Cleric) · Level 1 Spell</span><span class="builder-hint">1 free cast/Long Rest + castable with slots</span></div>
          <div class="builder-pill-row">${spellsFor('cleric', 1).map(s => `<button type="button" class="builder-pill ${r.mi_cleric_spell === s.id ? 'is-selected' : ''}" data-set-field="mi_cleric_spell" data-val="${s.id}">${escape(s.name)}${spellBadgesHtml(s)}</button>`).join('')}</div>
        </div>`);
      }
      if (isCaster && feats.includes('magic_initiate_wizard')) {
        miBlocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Magic Initiate (Wizard) · 2 Cantrips</span><span class="builder-hint">${(r.mi_wizard_cantrips || []).length}/2 picked${isLvUp ? ' · Spell Change allowed on level-up' : ''}</span></div>
          <div class="builder-pill-row">${spellsFor('wizard', 0).map(s => `<button type="button" class="builder-pill ${(r.mi_wizard_cantrips || []).includes(s.id) ? 'is-selected' : ''}" data-toggle-list="mi_wizard_cantrips" data-val="${s.id}" data-max="2">${escape(s.name)}${spellBadgesHtml(s)}</button>`).join('')}</div>
        </div>
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Magic Initiate (Wizard) · Level 1 Spell</span><span class="builder-hint">1 free cast/Long Rest + castable with slots (Shield excluded from Magic Initiate in Step 1)</span></div>
          <div class="builder-pill-row">${spellsFor('wizard', 1).filter(s => !s.mi_excluded).map(s => `<button type="button" class="builder-pill ${r.mi_wizard_spell === s.id ? 'is-selected' : ''}" data-set-field="mi_wizard_spell" data-val="${s.id}">${escape(s.name)}${spellBadgesHtml(s)}</button>`).join('')}</div>
        </div>`);
      }

      pane.innerHTML = `<div class="builder-section">
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Species</span><span class="builder-hint">${isCaster ? 'All species available' : 'Spellcasting lineages require a spellcasting class in Step 1'}</span></div>
          <div class="builder-grid">${Object.values(builderOptions.species).map(s => {
            const dis = (s.caster_only && !isCaster) || (isLvUp && s.id !== r.species);
            const lin = Object.values(s.lineages || {})[0];
            return `<button type="button" class="builder-card ${r.species === s.id ? 'is-selected' : ''}" data-set-species="${s.id}" ${dis ? 'disabled' : ''}>
              <strong>${escape(s.name)}${lin ? ` (${escape(lin.name)})` : ''}</strong>
              <small>Speed ${s.speed} ft${s.darkvision ? ` · Darkvision ${s.darkvision} ft` : ''}</small>
              <small>${escape(lin ? lin.summary : 'Resourceful, Skillful (+1 skill), Versatile (+1 Origin feat)')}</small>
            </button>`;
          }).join('')}</div>
        </div>
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Size</span></div>
          <div class="builder-pill-row">${sp.sizes.map(sz => `<button type="button" class="builder-pill ${r.size === sz ? 'is-selected' : ''}" data-set-field="size" data-val="${sz}">${escape(niceName(sz))}</button>`).join('')}</div>
        </div>
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Background</span><span class="builder-hint">Grants 2 skills, tool, Origin feat, and ability bonuses</span></div>
          <div class="builder-grid two-col">${Object.values(builderOptions.backgrounds).map(b => {
            const dis = (b.caster_only && !isCaster) || (isLvUp && b.id !== r.background);
            return `<button type="button" class="builder-card ${r.background === b.id ? 'is-selected' : ''}" data-set-background="${b.id}" ${dis ? 'disabled' : ''}>
              <strong>${escape(b.name)}</strong>
              <small>Abilities: ${b.abilities.map(a => a.toUpperCase()).join(', ')} · Feat: ${escape(builderOptions.origin_feats[b.feat]?.name || b.feat)}</small>
              <small>Skills: ${b.skills.map(niceName).join(', ')}</small>
            </button>`;
          }).join('')}</div>
        </div>
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Background Ability Bonuses (${bg.name})</span><span class="builder-hint">SRD 5.2.1: +2/+1 or +1/+1/+1 across ${bgAb.map(a => a.toUpperCase()).join(', ')}</span></div>
          <div class="builder-pill-row">
            <button type="button" class="builder-pill ${r.bg_asi_mode === '2_1' ? 'is-selected' : ''}" data-set-asi-mode="2_1">+2 / +1</button>
            <button type="button" class="builder-pill ${r.bg_asi_mode === '1_1_1' ? 'is-selected' : ''}" data-set-asi-mode="1_1_1">+1 / +1 / +1</button>
          </div>
          ${r.bg_asi_mode === '2_1' ? `<div class="builder-pill-row">
            <label class="builder-hint">+2 to: <select class="builder-select" data-asi-pick="2">${bgAb.map(a => `<option value="${a}" ${asi2 === a ? 'selected' : ''}>${a.toUpperCase()}</option>`).join('')}</select></label>
            <label class="builder-hint">+1 to: <select class="builder-select" data-asi-pick="1">${bgAb.filter(a => a !== asi2).map(a => `<option value="${a}" ${asi1 === a ? 'selected' : ''}>${a.toUpperCase()}</option>`).join('')}</select></label>
          </div>` : `<span class="builder-hint">+1 to ${bgAb.map(a => a.toUpperCase()).join(', ')}.</span>`}
        </div>
        ${r.species === 'human' ? `<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Human Versatile · Origin Feat</span><span class="builder-hint">Cannot duplicate ${escape(builderOptions.origin_feats[bg.feat]?.name || bg.feat)}</span></div>
          <div class="builder-grid two-col">${Object.values(builderOptions.origin_feats).map(f => {
            const dis = (f.caster_only && !isCaster) || f.id === bg.feat || (isLvUp && f.id !== r.versatile_feat);
            return `<button type="button" class="builder-card ${r.versatile_feat === f.id ? 'is-selected' : ''}" data-set-versatile="${f.id}" ${dis ? 'disabled' : ''}>
              <strong>${escape(f.name)}</strong>
              <small>${escape(f.summary)}</small>
            </button>`;
          }).join('')}</div>
        </div>` : ''}
        ${miBlocks.join('')}
      </div>`;
      return;
    }

    if (builderState.tab === 'abilities') {
      const preL4 = preL4AbilitiesOf(r);
      const fin = finalAbilitiesOf(r);
      const isPb = r.ability_method === 'point_buy';
      const spent = isPb ? ABIL_IDS.reduce((s, a) => s + (PB_COSTS[r.base_abilities[a]] ?? 0), 0) : 0;
      const rem = 27 - spent;
      let l4AsiHtml = '';
      if (r.level >= 4) {
        const l4Mode = r.l4_asi_mode === '1_1' ? '1_1' : '2';
        const l4Obj = r.l4_asi || {};
        const pick2 = Object.keys(l4Obj).find(k => l4Obj[k] === 2) || ABIL_IDS.find(a => preL4[a] + 2 <= 20) || 'str';
        const picks1 = Object.keys(l4Obj).filter(k => l4Obj[k] === 1);
        const pick1a = picks1[0] || ABIL_IDS.find(a => preL4[a] + 1 <= 20) || 'str';
        const pick1b = picks1[1] || ABIL_IDS.find(a => a !== pick1a && preL4[a] + 1 <= 20) || 'con';
        l4AsiHtml = `<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Level 4 Ability Score Improvement</span><span class="builder-hint">SRD 5.2.1: +2 to one ability or +1 to two (cap 20; CON raises HP retroactively; DEX/CON updates Unarmored Defense AC)</span></div>
          <div class="builder-pill-row">
            <button type="button" class="builder-pill ${l4Mode === '2' ? 'is-selected' : ''}" data-set-l4-asi-mode="2">+2 to One</button>
            <button type="button" class="builder-pill ${l4Mode === '1_1' ? 'is-selected' : ''}" data-set-l4-asi-mode="1_1">+1 / +1 to Two</button>
          </div>
          ${l4Mode === '2'
            ? `<div class="builder-pill-row"><label class="builder-hint">+2 to: <select class="builder-select" data-l4-asi-pick="2">${ABIL_IDS.map(a => `<option value="${a}" ${pick2 === a ? 'selected' : ''} ${preL4[a] + 2 > 20 ? 'disabled' : ''}>${a.toUpperCase()} (${preL4[a]} → ${Math.min(20, preL4[a] + 2)})</option>`).join('')}</select></label></div>`
            : `<div class="builder-pill-row">
                <label class="builder-hint">First +1: <select class="builder-select" data-l4-asi-pick="1a">${ABIL_IDS.map(a => `<option value="${a}" ${pick1a === a ? 'selected' : ''} ${preL4[a] + 1 > 20 ? 'disabled' : ''}>${a.toUpperCase()} (${preL4[a]} → ${Math.min(20, preL4[a] + 1)})</option>`).join('')}</select></label>
                <label class="builder-hint">Second +1: <select class="builder-select" data-l4-asi-pick="1b">${ABIL_IDS.filter(a => a !== pick1a).map(a => `<option value="${a}" ${pick1b === a ? 'selected' : ''} ${preL4[a] + 1 > 20 ? 'disabled' : ''}>${a.toUpperCase()} (${preL4[a]} → ${Math.min(20, preL4[a] + 1)})</option>`).join('')}</select></label>
              </div>`}
        </div>`;
      }
      pane.innerHTML = `<div class="builder-section">
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Ability Score Method</span><span class="builder-hint">SRD 5.2.1: Standard Array or 27-Point Buy</span></div>
          <div class="builder-pill-row">
            <button type="button" class="builder-pill ${!isPb ? 'is-selected' : ''}" data-set-ab-method="standard_array">Standard Array (15, 14, 13, 12, 10, 8)</button>
            <button type="button" class="builder-pill ${isPb ? 'is-selected' : ''}" data-set-ab-method="point_buy">Point Buy (27 pts)</button>
          </div>
        </div>
        ${isPb ? `<div class="builder-point-bar ${rem < 0 ? 'is-over' : ''}"><span>Points spent: <b>${spent} / 27</b></span><span>${rem >= 0 ? `${rem} remaining` : `${-rem} over budget!`}</span></div>` : ''}
        ${l4AsiHtml}
        <div class="builder-ability-grid">${ABIL_IDS.map(a => {
          const base = Number(r.base_abilities[a]) || 10;
          const bonus = Number(r.bg_asi?.[a]) || 0;
          const l4Bonus = (r.level >= 4) ? (Number(r.l4_asi?.[a]) || 0) : 0;
          const total = fin[a];
          const mod = abilMod(total);
          const ctrl = isPb
            ? `<div class="builder-ability-ctrl">
                <button type="button" class="builder-step-btn" data-pb-step="${a}" data-dir="-1" ${base <= 8 ? 'disabled' : ''}>−</button>
                <span>Base <b>${base}</b> <small>(${PB_COSTS[base] ?? '?'}pt)</small></span>
                <button type="button" class="builder-step-btn" data-pb-step="${a}" data-dir="1" ${base >= 15 || (PB_COSTS[base + 1] ?? 99) - (PB_COSTS[base] ?? 0) > rem ? 'disabled' : ''}>+</button>
              </div>`
            : `<select class="builder-select" data-sa-pick="${a}">${builderOptions.standard_array.map(v => `<option value="${v}" ${base === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
          return `<div class="builder-ability-box">
            <div class="builder-ability-top">
              <span class="builder-label">${a.toUpperCase()} · ${escape(builderOptions.abilities.find(x => x.id === a)?.label || a)}</span>
              <span class="builder-ability-final">${total} (${fmtMod(mod)})</span>
            </div>
            ${ctrl}
            <span class="builder-hint">${bonus ? `Background +${bonus}` : 'No background bonus'}${l4Bonus ? ` · Lv 4 ASI +${l4Bonus}` : ''}${cls.saves.includes(a) ? ' · Save prof.' : ''}</span>
          </div>`;
        }).join('')}</div>
      </div>`;
      return;
    }

    if (builderState.tab === 'class') {
      const blocks = [];
      const styles = r.class_id === 'paladin' && r.level >= 2 ? builderOptions.paladin_fighting_styles
        : r.class_id === 'ranger' && r.level >= 2 ? builderOptions.ranger_fighting_styles
        : r.class_id === 'fighter' ? builderOptions.fighting_styles : null;
      if (styles) {
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Fighting Style</span></div>
          <div class="builder-grid two-col">${Object.values(styles).map(fs => `<button type="button" class="builder-card ${r.fighting_style === fs.id ? 'is-selected' : ''}" data-set-field="fighting_style" data-val="${fs.id}"><strong>${escape(fs.name)}</strong><small>${escape(fs.summary)}</small></button>`).join('')}</div>
        </div>`);
      }
      if (r.class_id === 'ranger' && r.level >= 3 && builderOptions.hunters_prey_options) {
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Hunter's Prey (Level 3)</span></div>
          <div class="builder-grid two-col">${Object.values(builderOptions.hunters_prey_options).map(hp => `<button type="button" class="builder-card ${r.hunters_prey === hp.id ? 'is-selected' : ''}" data-set-field="hunters_prey" data-val="${hp.id}"><strong>${escape(hp.name)}</strong><small>${escape(hp.summary)}</small></button>`).join('')}</div>
        </div>`);
      }
      if (r.class_id === 'warlock' && builderOptions.eldritch_invocations) {
        const needInv = Number(cls.invocation_counts?.[String(r.level)] || 0);
        const picks = r.eldritch_invocations || [];
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Eldritch Invocations (${picks.length}/${needInv})</span><span class="builder-hint">Choose ${needInv}; click a chosen one to swap it</span></div>
          <div class="builder-grid two-col">${Object.values(builderOptions.eldritch_invocations).map(inv => {
            const on = picks.includes(inv.id), legal = invocationLegal(r, inv);
            const why = Number(r.level) < inv.min_level ? `Requires level ${inv.min_level}. ` : (legal ? '' : `Requires the ${builderOptions.spells[inv.needs_cantrip]?.name || 'matching'} cantrip. `);
            return `<button type="button" class="builder-card ${on ? 'is-selected' : ''}" aria-pressed="${on}" data-toggle-list="eldritch_invocations" data-val="${inv.id}" data-max="${needInv}" ${legal || on ? '' : 'disabled'}><strong>${escape(inv.name)}</strong><small>${escape(why + inv.summary)}</small></button>`;
          }).join('')}</div>
        </div>`);
      }
      if (r.class_id === 'cleric') {
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Divine Order</span></div>
          <div class="builder-grid two-col">${Object.values(builderOptions.divine_orders).map(d => {
            return `<button type="button" class="builder-card ${r.divine_order === d.id ? 'is-selected' : ''}" data-set-divine="${d.id}"><strong>${escape(d.name)}</strong><small>${escape(d.summary)}</small></button>`;
          }).join('')}</div>
        </div>`);
      }
      if (r.class_id === 'druid') {
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Primal Order</span><span class="builder-hint">Level 1 Druid specialization</span></div>
          <div class="builder-grid two-col">${Object.values(builderOptions.primal_orders || {}).map(p => `<button type="button" class="builder-card ${r.primal_order === p.id ? 'is-selected' : ''}" data-set-primal="${p.id}"><strong>${escape(p.name)}</strong><small>${escape(p.summary)}</small></button>`).join('')}</div>
        </div>`);
        if (r.level >= 3) {
          blocks.push(`<div class="builder-field">
            <div class="builder-field-head"><span class="builder-label">Circle of the Land Terrain</span><span class="builder-hint">Always-prepared Circle spells</span></div>
            <div class="builder-grid two-col">${Object.values(builderOptions.land_terrains || {}).map(t => `<button type="button" class="builder-card ${r.land_terrain === t.id ? 'is-selected' : ''}" data-set-terrain="${t.id}"><strong>${escape(t.name)}</strong><small>${escape(t.summary)}</small></button>`).join('')}</div>
          </div>`);
        }
        if (r.level >= 2) {
          const maxCr = r.level >= 4 ? 0.5 : 0.25;
          const maxF = r.level >= 4 ? 6 : 4;
          const beasts = Object.values(builderOptions.wild_shape_beasts || {}).filter(b => b.cr <= maxCr);
          blocks.push(`<div class="builder-field">
            <div class="builder-field-head"><span class="builder-label">Wild Shape Known Forms (${(r.wild_shape_forms || []).length}/${maxF})</span><span class="builder-hint">SRD 5.2.1 Beasts (CR &le; ${maxCr === 0.5 ? '1/2' : '1/4'})</span></div>
            <div class="builder-pill-row">${beasts.map(b => {
              const on = (r.wild_shape_forms || []).includes(b.id);
              return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''}" data-toggle-list="wild_shape_forms" data-val="${b.id}" data-max="${maxF}">${escape(b.name)}<span class="builder-badge">${b.cr === 0.5 ? 'CR 1/2' : 'CR 1/4'}</span></button>`;
            }).join('')}</div>
          </div>`);
        }
      }
      if (masteryCountFor(cls, r.level) > 0) {
        const needM = masteryCountFor(cls, r.level);
        const shopById = new Map(builderOptions.shop.map(i => [i.id, i]));
        const allowedM = builderOptions.mastery_weapons.filter(wid => {
          if (r.class_id !== 'rogue') return true;
          const w = shopById.get(wid);
          return w && (w.category === 'simple' || (w.properties || []).includes('finesse') || (w.properties || []).includes('light'));
        });
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Weapon Masteries (${(r.weapon_masteries || []).length}/${needM})</span><span class="builder-hint">Implemented Practice masteries: Graze, Sap, Cleave, Vex, Slow, Nick</span></div>
          <div class="builder-pill-row">${allowedM.map(wid => {
            const w = shopById.get(wid);
            const on = (r.weapon_masteries || []).includes(wid);
            return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''}" data-toggle-list="weapon_masteries" data-val="${wid}" data-max="${needM}">${escape(w?.name || niceName(wid))}<span class="builder-badge">${escape(niceName(w?.mastery || ''))}</span></button>`;
          }).join('')}</div>
        </div>`);
      }
      if (r.class_id === 'sorcerer' && r.level >= 2) {
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Metamagic (Level 2+)</span><span class="builder-hint">Both Step 1 options active</span></div>
          <div class="builder-pill-row">${Object.values(builderOptions.metamagic).map(m => `<span class="builder-pill is-locked">${escape(m.name)}</span>`).join('')}</div>
        </div>`);
      }

      // Source-specific skill blocks
      const bgSet = new Set(bg.skills);
      const clsSet = new Set(r.class_skills || []);
      const spSk = r.species_skill;
      const skdSet = new Set(r.skilled_skills || []);
      const allProfs = new Set([...bgSet, ...clsSet, ...(spSk ? [spSk] : []), ...skdSet, ...(r.primal_knowledge_skill ? [r.primal_knowledge_skill] : [])]);

      blocks.push(`<div class="builder-field">
        <div class="builder-field-head"><span class="builder-label">Background Skills (${bg.name})</span><span class="builder-hint">Granted automatically</span></div>
        <div class="builder-pill-row">${bg.skills.map(s => `<span class="builder-pill is-locked">${escape(niceName(s))}</span>`).join('')}</div>
      </div>`);

      blocks.push(`<div class="builder-field">
        <div class="builder-field-head"><span class="builder-label">${escape(cls.name)} Class Skills (${clsSet.size}/${cls.skill_count})</span><span class="builder-hint">Choose ${cls.skill_count} from the ${escape(cls.name)} list</span></div>
        <div class="builder-pill-row">${cls.skills.map(s => {
          const on = clsSet.has(s);
          const locked = bgSet.has(s);
          return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''} ${locked ? 'is-locked' : ''}" data-toggle-list="class_skills" data-val="${s}" data-max="${cls.skill_count}" ${locked ? 'disabled' : ''}>${escape(niceName(s))}${locked ? '<span class="builder-badge">BG</span>' : ''}</button>`;
        }).join('')}</div>
      </div>`);

      if (r.species === 'human' || r.species === 'elf') {
        const pool = r.species === 'human' ? builderOptions.skills.map(s => s.id) : sp.keen_senses_skills;
        const usedBefore = new Set([...bgSet, ...clsSet]);
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">${r.species === 'human' ? 'Human Skillful (1 Skill)' : 'Elf Keen Senses (1 Skill)'}</span>${r.class_id === 'barbarian' && r.level < 3 ? '<span class="builder-hint">Keep at least 1 Barbarian skill open for Level 3 Primal Knowledge</span>' : ''}</div>
          <div class="builder-pill-row">${pool.map(s => {
            const on = spSk === s;
            const dis = usedBefore.has(s);
            return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''}" data-set-field="species_skill" data-val="${s}" ${dis ? 'disabled' : ''}>${escape(niceName(s))}</button>`;
          }).join('')}</div>
        </div>`);
      }

      if (feats.includes('skilled')) {
        const usedBefore = new Set([...bgSet, ...clsSet, ...(spSk ? [spSk] : [])]);
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Skilled Feat (${skdSet.size}/3 Skills)</span><span class="builder-hint">Supported 3-skill subset of SRD's 3 skills or tools</span></div>
          <div class="builder-pill-row">${builderOptions.skills.map(sk => {
            const on = skdSet.has(sk.id);
            const dis = usedBefore.has(sk.id);
            return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''}" data-toggle-list="skilled_skills" data-val="${sk.id}" data-max="3" ${dis ? 'disabled' : ''}>${escape(sk.label)}</button>`;
          }).join('')}</div>
        </div>`);
      }

      if (r.class_id === 'barbarian' && r.level >= 3) {
        const usedBefore = new Set([...bgSet, ...clsSet, ...(spSk ? [spSk] : []), ...skdSet]);
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Level 3 Primal Knowledge (1 Barbarian Skill)</span><span class="builder-hint">STR-for-5-skills while raging is sheet-only in Practice</span></div>
          <div class="builder-pill-row">${cls.skills.map(s => {
            const on = r.primal_knowledge_skill === s;
            const dis = usedBefore.has(s);
            return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''}" data-set-field="primal_knowledge_skill" data-val="${s}" ${dis ? 'disabled' : ''}>${escape(niceName(s))}</button>`;
          }).join('')}</div>
        </div>`);
      }

      if ((r.class_id === 'bard' && r.level >= 2) || r.class_id === 'rogue') {
        const profs = [...allProfs];
        const expTitle = r.class_id === 'rogue' ? 'Rogue Expertise' : 'Level 2 Expertise';
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">${expTitle} (${(r.expertise || []).length}/2 Proficient Skills)</span><span class="builder-hint">Doubles Proficiency Bonus</span></div>
          <div class="builder-pill-row">${profs.map(s => `<button type="button" class="builder-pill ${(r.expertise || []).includes(s) ? 'is-selected' : ''}" data-toggle-list="expertise" data-val="${s}" data-max="2">${escape(niceName(s))}</button>`).join('')}</div>
        </div>`);
      }

      if (r.class_id === 'bard' && r.level >= 3) {
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Level 3 College of Lore · Bonus Proficiencies (${(r.lore_skills || []).length}/3)</span></div>
          <div class="builder-pill-row">${builderOptions.skills.map(sk => {
            const on = (r.lore_skills || []).includes(sk.id);
            const dis = allProfs.has(sk.id);
            return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''}" data-toggle-list="lore_skills" data-val="${sk.id}" data-max="3" ${dis ? 'disabled' : ''}>${escape(sk.label)}</button>`;
          }).join('')}</div>
        </div>`);
      }

      if (r.class_id === 'wizard' && r.level >= 2) {
        const elig = cls.scholar_skills.filter(s => allProfs.has(s));
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Level 2 Scholar (Expertise)</span><span class="builder-hint">Pick 1 proficient academic skill</span></div>
          <div class="builder-pill-row">${elig.length ? elig.map(s => `<button type="button" class="builder-pill ${r.scholar_skill === s ? 'is-selected' : ''}" data-set-field="scholar_skill" data-val="${s}">${escape(niceName(s))}</button>`).join('') : '<span class="builder-hint">No academic skill proficient yet.</span>'}</div>
        </div>`);
      }

      pane.innerHTML = `<div class="builder-section">${blocks.join('')}</div>`;
      return;
    }

    if (builderState.tab === 'equipment') {
      const { owned, starting, spent, remaining, lvBonus } = computeOwnedAndPurse(r);
      const fin = finalAbilitiesOf(r);
      const armorProfs = new Set(cls.armor_training);
      const wepProfs = new Set(cls.weapon_proficiencies);
      if (r.class_id === 'cleric' && r.divine_order === 'protector') { armorProfs.add('heavy'); wepProfs.add('martial'); }
      if (r.class_id === 'druid' && r.primal_order === 'warden') { armorProfs.add('medium'); wepProfs.add('martial'); }
    if (r.class_id === 'druid' && r.primal_order === 'warden') { armorProfs.add('medium'); wepProfs.add('martial'); }
      const purchaseMap = new Map((r.purchases || []).map(p => [p.id, p.qty]));
      const shopArmors = builderOptions.shop.filter(i => i.group === 'armor');
      const shopWeps = builderOptions.shop.filter(i => i.group === 'weapon');
      const shopExtras = builderOptions.shop.filter(i => i.group !== 'armor' && i.group !== 'weapon');

      const ownedArmors = shopArmors.filter(a => owned[a.id] >= 1);
      const ownedWeps = shopWeps.filter(w => owned[w.id] >= 1);
      const eqWepSet = new Set(r.equipped_weapons || []);
      const usedHands = (r.equipped_shield ? 1.0 : 0.0) + (r.equipped_weapons || []).reduce((acc, id) => acc + (shopWeps.find(w => w.id === id)?.hand_slots || 0), 0);

      const shopRow = item => {
        const qty = purchaseMap.get(item.id) || 0;
        const meta = item.group === 'weapon'
          ? `${item.damage}${item.damage_2 ? '/' + item.damage_2 : ''} ${item.damage_type} · ${item.category}${item.properties.length ? ' · ' + item.properties.join(', ') : ''}`
          : item.group === 'armor'
            ? `AC ${item.ac} · ${item.category}${item.min_str ? ` · STR ${item.min_str}` : ''}`
            : (item.note || item.group);
        return `<div class="builder-shop-row">
          <div class="builder-shop-info"><strong>${escape(item.name)}</strong><small>${escape(meta)}</small></div>
          <div class="builder-shop-qty">
            <span class="builder-shop-cost">${escape(item.cost_label)}</span>
            <button type="button" class="builder-step-btn" data-shop-step="${item.id}" data-dir="-1" ${qty <= 0 ? 'disabled' : ''}>−</button>
            <span>${qty}</span>
            <button type="button" class="builder-step-btn" data-shop-step="${item.id}" data-dir="1" ${remaining < item.cost_cp ? 'disabled' : ''}>+</button>
          </div>
        </div>`;
      };

      pane.innerHTML = `<div class="builder-section">
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Class Starting Equipment (${escape(cls.name)})</span></div>
          <div class="builder-grid two-col">${Object.entries(cls.starting_equipment).map(([k, pkg]) => `<button type="button" class="builder-card ${r.class_equip_choice === k ? 'is-selected' : ''}" data-set-equip-cls="${k}"><strong>Option ${k}</strong><small>${escape(pkg.label)}</small></button>`).join('')}</div>
        </div>
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Background Starting Equipment (${escape(bg.name)})</span></div>
          <div class="builder-grid two-col">${Object.entries(bg.equipment).map(([k, pkg]) => `<button type="button" class="builder-card ${r.bg_equip_choice === k ? 'is-selected' : ''}" data-set-equip-bg="${k}"><strong>Option ${k}</strong><small>${escape(pkg.label)}</small></button>`).join('')}</div>
        </div>
        <div class="builder-point-bar ${remaining < 0 ? 'is-over' : ''}">
          <span>Purse: <b>${escape(fmtCp(starting))}</b>${lvBonus > 0 ? ` <small>(incl. +${escape(fmtCp(lvBonus))} Lv ${r.level} bonus)</small>` : ''} · Spent: <b>${escape(fmtCp(spent))}</b></span>
          <span>Remaining: <b>${remaining >= 0 ? escape(fmtCp(remaining)) : 'Over budget!'}</b></span>
        </div>
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Practice Equipped Loadout</span><span class="builder-hint">Hands used: ${usedHands.toFixed(1).replace(/\.0$/, '')} / 2 · Max 1 Light weapon · Extra thrown copies become spares automatically</span></div>
          <div class="builder-pill-row">
            <label class="builder-hint">Armor: <select class="builder-select" data-eq-armor>
              <option value="" ${!r.equipped_armor ? 'selected' : ''}>Unarmored</option>
              ${ownedArmors.map(a => {
                const profOk = armorProfs.has(a.category);
                const strOk = !a.min_str || fin.str >= a.min_str;
                const reason = !profOk ? ' (no training)' : !strOk ? ` (needs STR ${a.min_str})` : '';
                return `<option value="${a.id}" ${r.equipped_armor === a.id ? 'selected' : ''} ${(!profOk || !strOk) ? 'disabled' : ''}>${escape(a.name)} (AC ${a.ac})${reason}</option>`;
              }).join('')}
            </select></label>
            <button type="button" class="builder-pill ${r.equipped_shield ? 'is-selected' : ''}" data-toggle-shield ${!(owned.shield >= 1 && armorProfs.has('shield')) ? 'disabled' : ''}>Shield (+2 AC)${!(owned.shield >= 1) ? ' · buy/own first' : !armorProfs.has('shield') ? ' · no training' : ''}</button>
          </div>
          <div class="builder-pill-row">${ownedWeps.length ? ownedWeps.map(w => {
            const on = eqWepSet.has(w.id);
            const profOk = wepProfs.has(w.category);
            const strOk = !w.properties.includes('heavy') || fin.str >= 13;
            const versThrown = w.properties.includes('versatile') && w.properties.includes('thrown');
            const hasOffhand = r.equipped_shield || (r.equipped_weapons || []).some(other => other !== w.id && !shopWeps.find(sw => sw.id === other)?.properties?.includes('thrown'));
            const dis = !on && (!profOk || !strOk);
            const spareNote = w.properties.includes('thrown') && owned[w.id] > 1 ? ` (+${owned[w.id] - 1} spares)` : '';
            const lockNote = !profOk ? ' · not prof.' : !strOk ? ' · needs STR 13' : (versThrown && !hasOffhand ? ' · needs Shield/off-hand' : '');
            return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''}" data-toggle-wep="${w.id}" ${dis ? 'disabled' : ''}>${escape(w.name)}${spareNote}${lockNote}</button>`;
          }).join('') : '<span class="builder-hint">No equippable melee weapons owned (buy one below or fight unarmed).</span>'}</div>
        </div>
        <div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">SRD 5.2.1 Starting Shop</span><span class="builder-hint">Buy weapons, armor, shield, Holy Water (25 GP), or 50 GP Diamond</span></div>
          <div class="builder-shop-list">${[...shopExtras, ...shopArmors, ...shopWeps].map(shopRow).join('')}</div>
        </div>
      </div>`;
      return;
    }

    if (builderState.tab === 'spells' && isCaster) {
      const blessed = r.class_id === 'paladin' && r.fighting_style === 'blessed_warrior';
      const druidic = r.class_id === 'ranger' && r.fighting_style === 'druidic_warrior';
      const c0List = spellsFor(blessed ? 'cleric' : (druidic ? 'druid' : r.class_id), 0);
      const maxSpLv = cls.spell_slots ? cls.spell_slots[String(r.level)].length - 1 : (r.level >= 5 ? 3 : (r.level >= 3 ? 2 : 1));
      const originIds = new Set([
        ...(r.high_elf_cantrip ? [r.high_elf_cantrip] : []),
        ...(r.species === 'elf' && r.level >= 3 ? ['detect_magic'] : []),
        ...(r.species === 'tiefling' ? ['poison_spray', 'thaumaturgy', ...(r.level >= 3 ? ['ray_of_sickness'] : [])] : []),
        ...(r.mi_cleric_cantrips || []), ...(r.mi_cleric_spell ? [r.mi_cleric_spell] : []),
        ...(r.mi_wizard_cantrips || []), ...(r.mi_wizard_spell ? [r.mi_wizard_spell] : []),
      ]);
      const landInfoUi = (r.class_id === 'druid' && r.level >= 3) ? builderOptions.land_terrains?.[r.land_terrain || 'temperate'] : null;
      const alwaysPrep = [
        ...(cls.always_prepared_l1 || []),
        ...(r.level >= 2 ? (cls.always_prepared_l2 || []) : []),
        ...(r.level >= 3 ? (cls.always_prepared_l3 || []) : []),
        ...(r.level >= 5 ? (cls.always_prepared_l5 || []) : []),
        ...(landInfoUi ? (landInfoUi.l3 || []) : []),
        ...(landInfoUi && r.level >= 5 ? (landInfoUi.l5 || []) : []),
      ];
      const alwaysSet = new Set(alwaysPrep);
      const blocks = [];
      // Never ask for more picks than the game has left (game/builder.py counts the same way).
      const leveled = [1, 2, 3].filter(lv => lv <= maxSpLv).flatMap(lv => spellsFor(r.class_id, lv));
      const needC0 = Math.min(c0List.filter(s => !originIds.has(s.id)).length,
        (blessed || druidic) ? 2 : cls.cantrip_counts[String(r.level)] + (r.class_id === 'cleric' && r.divine_order === 'thaumaturge' ? 1 : 0) + (r.class_id === 'druid' && r.primal_order === 'magician' ? 1 : 0));
      const needPrep = Math.min(cls.prepared_counts[String(r.level)],
        r.class_id === 'wizard' ? Infinity : leveled.filter(s => !originIds.has(s.id) && !alwaysSet.has(s.id)).length);

      if (needC0) blocks.push(`<div class="builder-field">
        <div class="builder-field-head"><span class="builder-label">${escape(blessed ? 'Blessed Warrior' : (druidic ? 'Druidic Warrior' : cls.name))} Cantrips (${(r.class_cantrips || []).length}/${needC0})</span><span class="builder-hint">Cast with ${cls.casting_ability.toUpperCase()}</span></div>
        <div class="builder-pill-row">${c0List.map(s => {
          const on = (r.class_cantrips || []).includes(s.id);
          const takenOrigin = originIds.has(s.id);
          return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''} ${takenOrigin ? 'is-locked' : ''}" data-toggle-list="class_cantrips" data-val="${s.id}" data-max="${needC0}" ${takenOrigin ? 'disabled' : ''}>${escape(s.name)}${takenOrigin ? '<span class="builder-badge free">Origin</span>' : ''}${spellBadgesHtml(s)}</button>`;
        }).join('')}</div>
      </div>`);

      if (alwaysPrep.length) {
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Always Prepared</span><span class="builder-hint">Free bonus prepared spells</span></div>
          <div class="builder-pill-row">${alwaysPrep.map(id => {
            const s = builderOptions.spells[id];
            return `<span class="builder-pill is-locked">${escape(s?.name || niceName(id))}${s ? spellBadgesHtml(s) : ''}</span>`;
          }).join('')}</div>
        </div>`);
      }

      if (r.class_id === 'wizard') {
        const needSb = cls.spellbook_counts[String(r.level)];
        const priorSet = new Set(r.level >= 3 && Array.isArray(r.prior_spellbook) ? r.prior_spellbook : []);
        const pool = [...spellsFor('wizard', 1), ...(maxSpLv >= 2 ? spellsFor('wizard', 2) : []), ...(maxSpLv >= 3 ? spellsFor('wizard', 3) : [])];
        const sbHint = r.level >= 5
          ? 'At most 3 Level 3 spells (2 regular + 1 L5 Evocation Savant) and at least 8 Level 1 spells'
          : r.level === 4 ? 'At most 4 Level 2 spells outside Evocation Savant'
          : r.level === 3 ? 'At most 2 Level 2 spells outside Evocation Savant (+ up to 2 Level 2 Evocation Savant picks)'
          : 'Level 1 Wizard spells';
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Wizard Spellbook (${(r.wizard_spellbook || []).length}/${needSb})</span><span class="builder-hint">${sbHint}</span></div>
          <div class="builder-pill-row">${pool.map(s => {
            const on = (r.wizard_spellbook || []).includes(s.id);
            const lockedPrior = priorSet.has(s.id);
            return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''} ${lockedPrior ? 'is-locked' : ''}" data-toggle-sb="${s.id}" ${lockedPrior ? 'disabled' : ''}>Lv${s.level} ${escape(s.name)}${lockedPrior ? '<span class="builder-badge">Lv1–2</span>' : ''}${spellBadgesHtml(s)}</button>`;
          }).join('')}</div>
        </div>`);
        if (r.level >= 3) {
          const needEv = r.level >= 5 ? 3 : 2;
          const evPool = (r.wizard_spellbook || []).map(id => builderOptions.spells[id]).filter(s => s && s.school === 'evocation' && !priorSet.has(s.id));
          blocks.push(`<div class="builder-field">
            <div class="builder-field-head"><span class="builder-label">Evocation Savant (${(r.evocation_savant || []).length}/${needEv} Evocation Spells)</span><span class="builder-hint">${r.level >= 5 ? '2 Level 1–2 + 1 Level 1–3 Wizard Evocation spells' : '2 newly added Level 1–2 Wizard Evocations (not already known at Lv 2)'}</span></div>
            <div class="builder-pill-row">${evPool.map(s => `<button type="button" class="builder-pill ${(r.evocation_savant || []).includes(s.id) ? 'is-selected' : ''}" data-toggle-list="evocation_savant" data-val="${s.id}" data-max="${needEv}">Lv${s.level} ${escape(s.name)}</button>`).join('')}</div>
          </div>`);
        }
        const sbObjs = (r.wizard_spellbook || []).map(id => builderOptions.spells[id]).filter(Boolean);
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Prepared Spells (${(r.class_prepared || []).length}/${needPrep})</span><span class="builder-hint">Prepared from your spellbook</span></div>
          <div class="builder-pill-row">${sbObjs.map(s => {
            const on = (r.class_prepared || []).includes(s.id);
            const takenOrigin = originIds.has(s.id);
            return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''} ${takenOrigin ? 'is-locked' : ''}" data-toggle-list="class_prepared" data-val="${s.id}" data-max="${needPrep}" ${takenOrigin ? 'disabled' : ''}>Lv${s.level} ${escape(s.name)}${takenOrigin ? '<span class="builder-badge free">Origin</span>' : ''}${spellBadgesHtml(s)}</button>`;
          }).join('')}</div>
        </div>`);
      } else {
        const pool = [...spellsFor(r.class_id, 1), ...(maxSpLv >= 2 ? spellsFor(r.class_id, 2) : []), ...(maxSpLv >= 3 ? spellsFor(r.class_id, 3) : [])];
        blocks.push(`<div class="builder-field">
          <div class="builder-field-head"><span class="builder-label">Prepared Spells (${(r.class_prepared || []).length}/${needPrep})</span><span class="builder-hint">Level 1${maxSpLv >= 2 ? '–' + maxSpLv : ''} ${escape(cls.name)} spells</span></div>
          <div class="builder-pill-row">${pool.map(s => {
            const on = (r.class_prepared || []).includes(s.id);
            const locked = originIds.has(s.id) || alwaysSet.has(s.id);
            const tag = alwaysSet.has(s.id) ? '<span class="builder-badge free">Subclass</span>' : originIds.has(s.id) ? '<span class="builder-badge free">Origin</span>' : '';
            return `<button type="button" class="builder-pill ${on ? 'is-selected' : ''} ${locked ? 'is-locked' : ''}" data-toggle-list="class_prepared" data-val="${s.id}" data-max="${needPrep}" ${locked ? 'disabled' : ''}>Lv${s.level} ${escape(s.name)}${tag}${spellBadgesHtml(s)}</button>`;
          }).join('')}</div>
        </div>`);
      }

      pane.innerHTML = `<div class="builder-section">${blocks.join('')}</div>`;
    }
  }

  // "Choose 1 more class skill" for a choice that is only unfinished; null for a real rule problem.
  const BUILDER_PICK_WORDS = {
    class_skills: 'class skill', skilled_skills: 'Skilled skill', lore_skills: 'College of Lore skill', expertise: 'Expertise skill',
    class_cantrips: 'cantrip', class_prepared: 'prepared spell', mi_cleric_cantrips: 'Magic Initiate (Cleric) cantrip',
    mi_wizard_cantrips: 'Magic Initiate (Wizard) cantrip', wizard_spellbook: 'spellbook spell', evocation_savant: 'Evocation Savant spell',
    weapon_masteries: 'Weapon Mastery', eldritch_invocations: 'Eldritch Invocation', metamagic: 'Metamagic option',
  };
  // Single choices count as unfinished while nothing is picked.
  const BUILDER_SINGLE_PICKS = {
    species_skill: r => (r?.species === 'elf' ? 'Choose a Keen Senses skill' : 'Choose a Skillful skill'),
    lineage: 'Choose a lineage', versatile_feat: 'Choose a Versatile Origin feat', fighting_style: 'Choose a Fighting Style',
    hunters_prey: "Choose Hunter's Prey", divine_order: 'Choose a Divine Order', primal_order: 'Choose a Primal Order',
    land_terrain: 'Choose a Circle of the Land terrain', primal_knowledge_skill: 'Choose a Primal Knowledge skill',
    scholar_skill: 'Choose a Scholar skill', mi_cleric_spell: 'Choose a Magic Initiate (Cleric) spell',
    mi_wizard_spell: 'Choose a Magic Initiate (Wizard) spell',
  };
  const BUILDER_BONUS_PICKS = { '2_1': 2, '1_1_1': 3, '2': 1, '1_1': 2 };
  function builderTodo(e, r = builderState.recipe) {
    const val = r?.[e.field], msg = e.message || '';
    const plural = (n, w) => (n === 1 ? w : w.replace(/y$/, 'ie') + 's');
    const single = BUILDER_SINGLE_PICKS[e.field];
    if (single) return val == null || val === '' ? (typeof single === 'function' ? single(r) : single) : null;
    if (e.field === 'bg_asi' || e.field === 'l4_asi') {
      if (!/^Mode /.test(msg)) return null;
      const mode = e.field === 'bg_asi' ? r?.bg_asi_mode : r?.l4_asi_mode;
      const left = (BUILDER_BONUS_PICKS[mode] || 0) - Object.keys(val && typeof val === 'object' ? val : {}).length;
      if (left <= 0) return null;
      return e.field === 'bg_asi' ? `Choose ${left} more background ${plural(left, 'ability')}` : `Choose ${left} more ${plural(left, 'ability score')} for Level 4`;
    }
    const word = BUILDER_PICK_WORDS[e.field];
    const need = Number((/(?:choose|pick|prepare|requires|contain) (\d+)/.exec(msg) || /(\d+) distinct/.exec(msg))?.[1]);
    const left = need - (Array.isArray(val) ? val.length : 0);
    return word && left > 0 ? `Choose ${left} more ${plural(left, word)}` : null;
  }

  function renderBuilderPreview() {
    const pane = $('builder-preview-pane');
    const r = builderState.recipe;
    if (!pane || !r || !builderState.open) return;
    const sum = builderState.preview;
    const subject = { team: 'heroes', base_id: r.model_key, name: r.name };
    const subtitle = sum && sum.model_key === r.model_key
      ? `Lv ${escape(sum.level)} ${escape(sum.species_label)} · ${escape(sum.background_label)} ${escape(sum.class_name)}${sum.subclass_name ? ` (${escape(sum.subclass_name)})` : ''}`
      : `Level ${escape(r.level)} ${escape(niceName(r.class_id))}`;
    $('builder-nameplate').innerHTML = `${portrait(subject)}<div>
      <h3>${escape(r.name || 'Unnamed Hero')}</h3>
      <p class="builder-preview-sub">${subtitle}</p>
    </div>`;
    builderTurntable?.show(subject).catch(() => { $('builder-turntable').hidden = true; });
    const errs = builderState.errors;
    const warns = builderState.warnings;
    const todo = errs.map(e => builderTodo(e)).filter(Boolean), real = errs.filter(e => !builderTodo(e));
    const errHtml = (todo.length ? `<div class="builder-warnings builder-todo"><strong>Still to choose:</strong><ul>${todo.map(t => `<li>${escape(t)}</li>`).join('')}</ul></div>` : '')
      + (real.length ? `<div class="builder-errors"><strong>Resolve before saving:</strong><ul>${real.map(e => `<li><b>${escape(niceName(e.field))}:</b> ${escape(e.message)}</li>`).join('')}</ul></div>` : '');
    const warnHtml = warns.length ? `<div class="builder-warnings"><strong>Notes:</strong><ul>${warns.map(w => `<li>${escape(w)}</li>`).join('')}</ul></div>` : '';
    if (!sum) {
      pane.innerHTML = `${errHtml}${warnHtml}<p class="builder-hint">${builderState.loading ? 'Validating with server…' : 'Fix the items above to see live combat stats.'}</p>`;
      return;
    }
    const sc = sum.spellcasting;
    const nextBox = sum.next_level_preview
      ? `<div class="builder-next-box"><strong>Next Level (Lv ${sum.next_level_preview.next_level}):</strong> ${escape((sum.next_level_preview.gains || []).join(' · '))}</div>`
      : '';
    pane.innerHTML = `${errHtml}${warnHtml}
    <div class="builder-stat-pills">
      <div class="builder-stat-pill"><small>MAX HP</small><b>${escape(sum.max_hp)}</b></div>
      <div class="builder-stat-pill"><small>AC</small><b>${escape(sum.ac)}</b></div>
      <div class="builder-stat-pill"><small>INIT</small><b>${escape(fmtMod(sum.initiative))}${sum.initiative_adv ? ' adv' : ''}</b></div>
      <div class="builder-stat-pill"><small>SPEED</small><b>${escape(sum.speed)} ft</b></div>
      <div class="builder-stat-pill"><small>PASSIVE PERC</small><b>${escape(sum.passive_perception)}</b></div>
      <div class="builder-stat-pill"><small>COINS</small><b>${escape(sum.coins_label)}</b></div>
    </div>
    <div class="builder-mini-scores">${ABIL_IDS.map(a => `<div class="builder-mini-score"><span>${a.toUpperCase()}</span><b>${escape(sum.abilities[a])}</b><span>${escape(fmtMod(sum.modifiers[a]))}</span></div>`).join('')}</div>
    <div class="builder-preview-sec">
      <h4>Attacks</h4>
      <ul class="builder-preview-list">${(sum.attacks || []).map(a => `<li><b>${escape(a.name)}${a.thrown ? ' (Thrown)' : ''}</b> ${escape(fmtMod(a.to_hit))} to hit, ${escape(a.damage)} ${escape(a.damage_type)} (${escape(a.range)})${a.masteries?.length ? ` · ${escape(a.masteries.map(niceName).join(', '))}` : ''}</li>`).join('')}</ul>
    </div>
    ${sc ? `<div class="builder-preview-sec">
      <h4>Spellcasting (${escape(sc.ability.toUpperCase())} · Atk ${escape(fmtMod(sc.attack))} · DC ${escape(sc.dc)})</h4>
      <p class="builder-hint">Slots: L1 ×${sc.slots[1] || 0}${sc.slots[2] ? ` · L2 ×${sc.slots[2]}` : ''}${sc.slots[3] ? ` · L3 ×${sc.slots[3]}` : ''}${sc.free_casts?.length ? ` · Free: ${escape(sc.free_casts.join(', '))}` : ''}</p>
      <p class="builder-hint"><b>Combat:</b> ${escape(sc.active_spells.join(', ') || 'None')}</p>
      ${sc.inert_spells?.length ? `<ul class="builder-preview-list">${sc.inert_spells.map(sp => `<li><b>${escape(sp.name)}:</b> ${escape(sp.reason)}</li>`).join('')}</ul>` : ''}
    </div>` : ''}
    <div class="builder-preview-sec">
      <h4>Skills & Equipment</h4>
      <p class="builder-hint"><b>Proficient:</b> ${escape((sum.proficient_skills || []).map(niceName).join(', '))}${sum.expertise?.length ? ` · <b>Expertise:</b> ${escape(sum.expertise.map(niceName).join(', '))}` : ''}</p>
      <p class="builder-hint"><b>Owned:</b> ${escape((sum.owned_equipment || []).join(', '))}</p>
    </div>
    ${nextBox}`;
  }

  function renderBuilder() {
    if (builderState.renderedTab !== builderState.tab) {
      // The form scrolls on desktop. On phones both panes share a scroller.
      $('builder-form-pane').scrollTop = 0;
      $('builder-form-pane').parentElement.scrollTop = 0;
      builderState.renderedTab = builderState.tab;
    }
    renderBuilderChrome();
    renderBuilderForm();
    renderBuilderPreview();
  }

  function updateBuilderRecipe(mutator, { reconcile = false, resetEquip = false } = {}) {
    if (!builderState.recipe) return;
    mutator(builderState.recipe);
    if (reconcile) builderState.recipe = reconcileRecipe(builderState.recipe, { resetEquip });
    renderBuilder();
    scheduleBuilderPreview(false);
  }

  // Two hands: put away the oldest weapon, then the shield, until the new one fits.
  function freeHands(r, keep = null) {
    const size = new Map(builderOptions.shop.filter(i => i.group === 'weapon').map(i => [i.id, i.hand_slots]));
    const used = () => (r.equipped_shield ? 1 : 0) + r.equipped_weapons.reduce((n, id) => n + (size.get(id) || 0), 0);
    r.equipped_weapons = [...(r.equipped_weapons || [])];
    while (used() > 2 + 1e-9) {
      const old = r.equipped_weapons.find(id => id !== keep);
      if (old !== undefined) r.equipped_weapons = r.equipped_weapons.filter(id => id !== old);
      else if (keep && r.equipped_shield) r.equipped_shield = false;
      else break;
    }
  }

  async function saveBuilderHero() {
    const res = await runBuilderPreviewNow();
    if (!res?.ok || !res.data?.summary) return;
    const clean = cleanRecipePayload(builderState.recipe);
    const summary = res.data.summary;
    let savedId = builderState.editId;
    if (builderState.editId) {
      const idx = savedHeroes.findIndex(h => h.id === builderState.editId);
      if (idx >= 0) savedHeroes[idx] = { id: builderState.editId, recipe: clean, summary };
    } else {
      if (savedHeroes.length >= MAX_SAVED_HEROES) {
        builderState.errors = [{ field: 'recipe', message: `You can store up to ${MAX_SAVED_HEROES} custom heroes; delete one first.` }];
        renderBuilderChrome(); renderBuilderPreview();
        return;
      }
      const id = `h_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      savedId = id;
      savedHeroes.push({ id, recipe: clean, summary });
      // Auto-include newly created hero in the Practice party if there is room (< 6)
      const lv = selectedStart ? levelByKey(selectedStart.encounter, selectedStart.preset) : null;
      if (lv && startStep !== 'sandbox') {
        const cur = [...effectivePartyBases(lv)];
        if (cur.length < 6) {
          cur.push(`saved:${id}`);
          customParty = cur;
        }
      }
    }
    persistSavedHeroes();
    const cb = builderSaveCallback;
    builderSaveCallback = null;
    closeBuilder();
    renderStartScreen();
    savedHeroListeners.forEach(fn => { try { fn(savedHeroes, savedId); } catch {} });
    if (typeof cb === 'function') { try { cb(savedId); } catch {} }
  }

  function deleteSavedHero(id) {
    savedHeroes = savedHeroes.filter(h => h.id !== id);
    persistSavedHeroes();
    if (customParty) {
      const next = customParty.filter(tok => tok !== `saved:${id}`);
      customParty = next.length ? next : null;
    }
    renderStartScreen();
    savedHeroListeners.forEach(fn => { try { fn(savedHeroes, null); } catch {} });
  }

  // --- How to play: the encounters part comes from the catalogue -----------------------
  function renderHelpEncounters() {
    $('help-encounters').innerHTML = catalogue.filter(group => group.presets?.length).map(group => {
      const tag = p => isLegacyPreset(group, p) ? 'classic, ungraded' : p.difficulty.toLowerCase();
      return `<li><b>${escape(group.name)}.</b> ${escape(group.blurb)} Levels: ${group.presets.map(p => `${escape(p.name)} (${escape(tag(p))})`).join(', ')}.</li>`;
    }).join('');
  }

  // ===========================================================================
  // EVENTS
  // ===========================================================================
  $('difficulty-grid').addEventListener('click', e => {
    const card = e.target.closest('[data-difficulty]');
    if (card && !card.disabled) selectDifficulty(card.dataset.difficulty, { openLevels: true });
  });
  $('classic-banner')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-difficulty]');
    if (btn) selectDifficulty(btn.dataset.difficulty, { openLevels: true });
  });
  $('difficulty-grid').addEventListener('keydown', e => {
    const card = e.target.closest('[data-difficulty]');
    if (!card) return;
    const cards = [...$('difficulty-grid').querySelectorAll('[data-difficulty]:not(:disabled)')];
    const i = cards.indexOf(card);
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step && cards.length) { e.preventDefault(); cards[(i + step + cards.length) % cards.length].focus(); }
  });
  $('difficulty-tabs').addEventListener('click', e => {
    const tab = e.target.closest('[data-difficulty-tab]');
    if (tab && !tab.disabled) selectDifficulty(tab.dataset.difficultyTab, { openLevels: true });
  });
  $('hero-level-tabs').addEventListener('click', e => {
    const tab = e.target.closest('[data-hero-filter]');
    if (tab) selectHeroLevelFilter(tab.dataset.heroFilter);
  });
  $('back-difficulty-btn').addEventListener('click', () => showDifficultyStep());
  $('back-mode-btn').addEventListener('click', () => showModeStep());
  $('campaigns-back-btn')?.addEventListener('click', () => showModeStep());
  $('credits-back-btn')?.addEventListener('click', () => showModeStep());
  $('home-primary-cta')?.addEventListener('click', () => {
    const activeBattle = Boolean(state && launched && state.phase && state.phase !== 'finished');
    if (activeBattle) { closeStartScreen(); return; }
    const storyCur = window.FFStory?.summary?.()?.current;
    const journeySum = readJourneyHomeSummary();
    if (journeySum && (!storyCur || lastAdventureMode() === 'journey')) {
      showJourneyStep({ resume: true });
      return;
    }
    if (storyCur && window.FFStory?.enter) { window.FFStory.enter(storyCur.id); return; }
    showCampaignsStep();
  });
  $('home-pillars')?.addEventListener('click', e => {
    const card = e.target.closest('[data-mode]');
    if (!card) return;
    if (card.dataset.mode === 'campaigns') showCampaignsStep();
    else if (card.dataset.mode === 'journey') showJourneyStep();
    else if (card.dataset.mode === 'practice') showDifficultyStep();
    else if (card.dataset.mode === 'sandbox') showSandboxStep('gallery');
    else if (card.dataset.mode === 'heroes') openBuilder({ mode: 'create' });
    else if (card.dataset.mode === 'credits') showCreditsStep();
  });
  document.addEventListener('ff:story-progress', () => {
    if (window.FFStory?.summary?.()?.current) setLastAdventureMode('story');
    if (startScreenOpen) syncHomePrimaryCta();
  });
  document.addEventListener('ff:journey-progress', () => {
    setLastAdventureMode('journey');
    if (startScreenOpen) syncHomePrimaryCta();
  });
  window.addEventListener('storage', e => {
    if (e.key === JOURNEY_STORAGE_KEY && startScreenOpen) syncHomePrimaryCta();
  });
  window.addEventListener('popstate', e => {
    const view = e.state?.ffView;
    if (!startScreenOpen && journeyRun && state?.level?.encounter === `journey_${journeyRun.place}`) {
      if (view !== 'journey-battle') {
        showJourneyStep({ fromBattle: true, quiet: true, fromPopstate: true });
      }
      return;
    }
    if (startScreenOpen && startStep === 'journey' && view !== 'journey') {
      showModeStep({ fromPopstate: true });
    }
  });
  $('mode-grid').addEventListener('click', e => {
    if (e.target.closest('[data-mode="practice"]')) showDifficultyStep();
  });
  $('start-hero-level').addEventListener('change', () => renderStartScreen());
  $('level-grid').addEventListener('click', e => {
    const card = e.target.closest('[data-preset]');
    if (card) selectStartLevel(card.dataset.encounter, card.dataset.preset);
  });
  $('level-grid').addEventListener('dblclick', e => {
    const card = e.target.closest('[data-preset]');
    if (card) { selectStartLevel(card.dataset.encounter, card.dataset.preset); launchSelectedLevel(true); }
  });
  $('level-grid').addEventListener('keydown', e => {
    const card = e.target.closest('[data-preset]');
    if (!card) return;
    const cards = [...$('level-grid').querySelectorAll('[data-preset]:not([hidden])')];
    const i = cards.indexOf(card);
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step && cards.length) {
      e.preventDefault();
      const next = cards[(i + step + cards.length) % cards.length];
      next.focus();
      next.scrollIntoView({ block: 'nearest' });
      selectStartLevel(next.dataset.encounter, next.dataset.preset);
    } else if (e.key === 'Enter') { e.preventDefault(); selectStartLevel(card.dataset.encounter, card.dataset.preset); launchSelectedLevel(true); }
  });
  $('start-party-chips')?.addEventListener('click', e => {
    const lvBtn = e.target.closest('[data-builder-levelup]');
    if (lvBtn) { openBuilder({ mode: 'levelup', heroId: lvBtn.dataset.builderLevelup }); return; }
    const edBtn = e.target.closest('[data-builder-edit]');
    if (edBtn) { openBuilder({ mode: 'edit', heroId: edBtn.dataset.builderEdit }); return; }
    const delBtn = e.target.closest('[data-builder-delete]');
    if (delBtn) { deleteSavedHero(delBtn.dataset.builderDelete); return; }
    const chip = e.target.closest('[data-party-hero]');
    if (chip) togglePartyHero(chip.dataset.partyHero);
  });
  $('start-party-chips')?.addEventListener('change', e => {
    const select = e.target.closest('[data-practice-hero-level]');
    if (!select) return;
    const hero = practiceHeroes.find(item => item.base_id === select.dataset.practiceHeroLevel);
    const level = selectedStart && levelByKey(selectedStart.encounter, selectedStart.preset);
    if (!hero || !level) return;
    const ids = new Set([hero.base_id, ...hero.level_options.map(option => option.pick_id)]);
    if (!ids.has(select.value)) return;
    customParty = effectivePartyBases(level).map(id => ids.has(id) ? select.value : id);
    renderStartScreen();
  });
  $('open-builder-btn')?.addEventListener('click', () => openBuilder({ mode: 'create' }));
  $('close-builder')?.addEventListener('click', () => closeBuilder());
  $('builder-dialog')?.addEventListener('cancel', e => { e.preventDefault(); closeBuilder(); });
  $('builder-reset-btn')?.addEventListener('click', () => {
    if (!builderState.recipe) return;
    builderState.recipe = defaultRecipeForClass(builderState.recipe.class_id, builderState.recipe.level);
    renderBuilder();
    scheduleBuilderPreview(true);
  });
  $('builder-prev-tab')?.addEventListener('click', () => {
    const isCaster = CASTER_SET.has(builderState.recipe?.class_id);
    const tabs = BUILDER_TABS.filter(t => isCaster || t.id !== 'spells');
    const i = tabs.findIndex(t => t.id === builderState.tab);
    if (i > 0) { builderState.tab = tabs[i - 1].id; renderBuilder(); }
  });
  $('builder-next-tab')?.addEventListener('click', () => {
    const isCaster = CASTER_SET.has(builderState.recipe?.class_id);
    const tabs = BUILDER_TABS.filter(t => isCaster || t.id !== 'spells');
    const i = tabs.findIndex(t => t.id === builderState.tab);
    if (i >= 0 && i < tabs.length - 1) { builderState.tab = tabs[i + 1].id; renderBuilder(); }
  });
  $('builder-save-btn')?.addEventListener('click', () => saveBuilderHero());
  $('builder-tabs')?.addEventListener('click', e => {
    const tab = e.target.closest('[data-builder-tab]');
    if (tab) { builderState.tab = tab.dataset.builderTab; renderBuilder(); }
  });
  $('builder-form-pane')?.addEventListener('input', e => {
    if (e.target.id === 'builder-name' && builderState.recipe) {
      builderState.recipe.name = e.target.value;
      scheduleBuilderPreview(false);
    }
  });
  $('builder-form-pane')?.addEventListener('change', e => {
    const sel = e.target;
    if (sel.dataset.asiPick) {
      const slot = sel.dataset.asiPick;
      const val = sel.value;
      updateBuilderRecipe(r => {
        const bgAb = builderOptions.backgrounds[r.background].abilities;
        const cur2 = Object.keys(r.bg_asi || {}).find(k => r.bg_asi[k] === 2) || bgAb[0];
        const cur1 = Object.keys(r.bg_asi || {}).find(k => r.bg_asi[k] === 1 && k !== cur2) || bgAb.find(a => a !== cur2);
        if (slot === '2') {
          const next1 = cur1 === val ? bgAb.find(a => a !== val) : cur1;
          r.bg_asi = { [val]: 2, [next1]: 1 };
        } else {
          r.bg_asi = { [cur2]: 2, [val]: 1 };
        }
      }, { reconcile: true });
    } else if (sel.dataset.l4AsiPick) {
      const slot = sel.dataset.l4AsiPick;
      const val = sel.value;
      updateBuilderRecipe(r => {
        if (slot === '2') {
          r.l4_asi_mode = '2';
          r.l4_asi = { [val]: 2 };
        } else {
          r.l4_asi_mode = '1_1';
          const pre = preL4AbilitiesOf(r);
          const keys = Object.keys(r.l4_asi || {}).filter(k => r.l4_asi[k] === 1);
          const curA = keys[0] || 'str';
          const curB = keys[1] || 'con';
          if (slot === '1a') {
            const nextB = curB === val ? ABIL_IDS.find(a => a !== val && pre[a] + 1 <= 20) : curB;
            r.l4_asi = nextB ? { [val]: 1, [nextB]: 1 } : { [val]: 1 };
          } else {
            r.l4_asi = { [curA]: 1, [val]: 1 };
          }
        }
      }, { reconcile: true });
    } else if (sel.dataset.saPick) {
      const ab = sel.dataset.saPick;
      const val = Number(sel.value);
      updateBuilderRecipe(r => {
        const old = r.base_abilities[ab];
        const other = ABIL_IDS.find(a => a !== ab && r.base_abilities[a] === val);
        r.base_abilities[ab] = val;
        if (other) r.base_abilities[other] = old;
      }, { reconcile: true });
    } else if (sel.hasAttribute('data-eq-armor')) {
      updateBuilderRecipe(r => { r.equipped_armor = sel.value || null; });
    }
  });
  $('builder-form-pane')?.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.setLevel) {
      const lv = Number(b.dataset.setLevel);
      updateBuilderRecipe(r => { r.level = lv; }, { reconcile: true });
    } else if (b.dataset.setClass) {
      const cid = b.dataset.setClass;
      const keepName = builderState.recipe?.name;
      const lv = builderState.recipe?.level || 1;
      const next = defaultRecipeForClass(cid, lv);
      if (keepName && !keepName.startsWith('New ')) next.name = keepName;
      builderState.recipe = next;
      renderBuilder();
      scheduleBuilderPreview(true);
    } else if (b.dataset.setSpecies) {
      updateBuilderRecipe(r => { r.species = b.dataset.setSpecies; }, { reconcile: true });
    } else if (b.dataset.setBackground) {
      updateBuilderRecipe(r => { r.background = b.dataset.setBackground; r.bg_asi = {}; }, { reconcile: true, resetEquip: true });
    } else if (b.dataset.setAsiMode) {
      updateBuilderRecipe(r => { r.bg_asi_mode = b.dataset.setAsiMode; }, { reconcile: true });
    } else if (b.dataset.setL4AsiMode) {
      updateBuilderRecipe(r => { r.l4_asi_mode = b.dataset.setL4AsiMode; r.l4_asi = {}; }, { reconcile: true });
    } else if (b.dataset.setVersatile) {
      updateBuilderRecipe(r => { r.versatile_feat = b.dataset.setVersatile; }, { reconcile: true });
    } else if (b.dataset.setHeCantrip) {
      updateBuilderRecipe(r => { r.high_elf_cantrip = b.dataset.setHeCantrip; }, { reconcile: true });
    } else if (b.dataset.setDivine) {
      updateBuilderRecipe(r => { r.divine_order = b.dataset.setDivine; }, { reconcile: true });
    } else if (b.dataset.setPrimal) {
      updateBuilderRecipe(r => { r.primal_order = b.dataset.setPrimal; }, { reconcile: true });
    } else if (b.dataset.setTerrain) {
      updateBuilderRecipe(r => { r.land_terrain = b.dataset.setTerrain; }, { reconcile: true });
    } else if (b.dataset.setAbMethod) {
      const m = b.dataset.setAbMethod;
      updateBuilderRecipe(r => {
        r.ability_method = m;
        if (m === 'standard_array') {
          r.base_abilities = { ...(builderOptions.classes[r.class_id]?.recommended_array || { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 }) };
        }
      }, { reconcile: true });
    } else if (b.dataset.pbStep) {
      const ab = b.dataset.pbStep, dir = Number(b.dataset.dir);
      updateBuilderRecipe(r => {
        const next = Math.max(8, Math.min(15, (Number(r.base_abilities[ab]) || 8) + dir));
        r.base_abilities[ab] = next;
      }, { reconcile: true });
    } else if (b.dataset.setField) {
      const fld = b.dataset.setField, val = b.dataset.val;
      const needsRec = ['mi_cleric_spell', 'mi_wizard_spell', 'species_skill', 'fighting_style'].includes(fld);
      updateBuilderRecipe(r => { r[fld] = val; }, { reconcile: needsRec });
    } else if (b.dataset.toggleList) {
      const fld = b.dataset.toggleList, val = b.dataset.val, max = Number(b.dataset.max) || 1;
      const now = Array.isArray(builderState.recipe?.[fld]) ? builderState.recipe[fld] : [];
      const adding = !now.includes(val);
      const locked = new Set([...$('builder-form-pane').querySelectorAll(`button.is-selected[disabled][data-toggle-list="${fld}"]`)].map(x => x.dataset.val));
      const oldest = adding && now.length >= max && builderState.mode !== 'levelup' ? now.find(v => !locked.has(v)) : undefined;
      updateBuilderRecipe(r => {
        const arr = now.filter(v => v !== oldest);
        if (oldest !== undefined && (fld === 'class_skills' || fld === 'skilled_skills')) {
          r.expertise = (r.expertise || []).filter(s => s !== oldest);
          if (r.scholar_skill === oldest) r.scholar_skill = null;
        }
        const i = arr.indexOf(val);
        if (i >= 0) {
          arr.splice(i, 1);
          // Clean up downstream references when unselecting a prerequisite skill
          if (fld === 'class_skills' || fld === 'skilled_skills') {
            r.expertise = (r.expertise || []).filter(s => s !== val);
            if (r.scholar_skill === val) r.scholar_skill = null;
          }
        } else if (arr.length < max) {
          arr.push(val);
          // Avoid overlapping downstream picks if user picked a skill/cantrip already used elsewhere
          if (fld === 'class_skills') {
            if (r.species_skill === val) r.species_skill = null;
            r.skilled_skills = (r.skilled_skills || []).filter(s => s !== val);
            r.lore_skills = (r.lore_skills || []).filter(s => s !== val);
            if (r.primal_knowledge_skill === val) r.primal_knowledge_skill = null;
          } else if (fld === 'skilled_skills') {
            r.lore_skills = (r.lore_skills || []).filter(s => s !== val);
            if (r.primal_knowledge_skill === val) r.primal_knowledge_skill = null;
          } else if (fld === 'mi_cleric_cantrips' || fld === 'mi_wizard_cantrips') {
            r.class_cantrips = (r.class_cantrips || []).filter(s => s !== val);
          }
        }
        r[fld] = arr;
      }, { reconcile: adding && now.length - (oldest !== undefined) + 1 >= max });
    } else if (b.dataset.toggleSb) {
      const val = b.dataset.toggleSb;
      let bookFull = false;
      updateBuilderRecipe(r => {
        if (r.level >= 3 && Array.isArray(r.prior_spellbook) && r.prior_spellbook.includes(val)) return;
        const max = builderOptions.classes.wizard.spellbook_counts[String(r.level)];
        const arr = Array.isArray(r.wizard_spellbook) ? [...r.wizard_spellbook] : [];
        const i = arr.indexOf(val);
        if (i < 0 && arr.length >= max && builderState.mode !== 'levelup') {
          const lv = id => builderOptions.spells[id]?.level;
          const free = arr.filter(id => !(r.prior_spellbook || []).includes(id) && !(r.evocation_savant || []).includes(id));
          const oldest = free.find(id => lv(id) === lv(val)) || free[0];
          if (oldest) {
            arr.splice(arr.indexOf(oldest), 1);
            r.class_prepared = (r.class_prepared || []).filter(s => s !== oldest);
          }
        }
        if (i >= 0) {
          arr.splice(i, 1);
          r.class_prepared = (r.class_prepared || []).filter(s => s !== val);
          r.evocation_savant = (r.evocation_savant || []).filter(s => s !== val);
        } else if (arr.length < max) {
          arr.push(val);
          bookFull = arr.length >= max;
        }
        r.wizard_spellbook = arr;
        if (bookFull) Object.assign(r, reconcileRecipe(r));
      });
    } else if (b.dataset.setEquipCls) {
      updateBuilderRecipe(r => { r.class_equip_choice = b.dataset.setEquipCls; }, { reconcile: true, resetEquip: true });
    } else if (b.dataset.setEquipBg) {
      updateBuilderRecipe(r => { r.bg_equip_choice = b.dataset.setEquipBg; }, { reconcile: true, resetEquip: true });
    } else if (b.dataset.shopStep) {
      const id = b.dataset.shopStep, dir = Number(b.dataset.dir);
      updateBuilderRecipe(r => {
        const list = Array.isArray(r.purchases) ? [...r.purchases] : [];
        const idx = list.findIndex(p => p.id === id);
        if (idx >= 0) {
          const nq = list[idx].qty + dir;
          if (nq <= 0) list.splice(idx, 1);
          else list[idx] = { id, qty: Math.min(20, nq) };
        } else if (dir > 0) {
          list.push({ id, qty: 1 });
        }
        r.purchases = list;
      }, { reconcile: true });
    } else if (b.hasAttribute('data-toggle-shield')) {
      updateBuilderRecipe(r => { r.equipped_shield = !r.equipped_shield; if (r.equipped_shield) freeHands(r); });
    } else if (b.dataset.toggleWep) {
      const wid = b.dataset.toggleWep;
      updateBuilderRecipe(r => {
        const arr = Array.isArray(r.equipped_weapons) ? [...r.equipped_weapons] : [];
        const i = arr.indexOf(wid);
        if (i >= 0) arr.splice(i, 1);
        else arr.push(wid);
        r.equipped_weapons = arr.slice(-2);
        if (i < 0) freeHands(r, wid);
      });
    }
  });
  $('start-party-reset')?.addEventListener('click', () => {
    customParty = null;
    renderStartScreen();
  });
  $('start-theme-swatches').addEventListener('click', e => {
    const sw = e.target.closest('[data-theme-id]');
    if (sw) applyTheme(sw.dataset.themeId, true);
  });
  $('start-quick-play').addEventListener('click', () => launchSelectedLevel(true));
  $('start-custom-place').addEventListener('click', () => launchSelectedLevel(false));
  $('open-levels-btn').addEventListener('click', () => {
    if (storyRun && window.FFStory?.showMap) window.FFStory.showMap(storyRun.story);
    else if (sandboxRun && state?.level?.encounter === 'sandbox') showSandboxStep();
    else if (journeyRun && state?.level?.encounter === `journey_${journeyRun.place}`) showJourneyStep({ fromBattle: true, quiet: true });
    else openStartScreen('mode');
  });
  $('close-start-btn').addEventListener('click', () => closeStartScreen());
  $('result-levels-button').addEventListener('click', () => openStartScreen('difficulty'));
  $('sandbox-edit-button')?.addEventListener('click', () => showSandboxStep('editor'));
  $('sandbox-home-button')?.addEventListener('click', () => showSandboxStep('gallery'));
  $('sandbox-again-button')?.addEventListener('click', () => { if (sandboxRun) launchSandboxLevel(sandboxRun); });
  $('journey-continue-button')?.addEventListener('click', async () => {
    if (journeyWinPromise) { try { await journeyWinPromise; } catch {} journeyWinPromise = null; }
    journeyRun = null;
    showJourneyStep({ fromBattle: true });
  });
  $('journey-retry-button')?.addEventListener('click', () => {
    if (journeyRun) launchJourneyLevel({ ...journeyRun, monster_ai: monsterAiPref });
  });
  $('journey-camp-button')?.addEventListener('click', () => {
    journeyRun = null;
    showJourneyStep({ fromBattle: true, regroup: true });
  });

  const overviewBtn = $('overview-toggle');
  if (overviewBtn) {
    overviewBtn.addEventListener('click', () => {
      const next = activeCamPreset === 'tactical' ? 'heroic' : 'tactical';
      applyCameraPreset(next, next === 'heroic' ? (activeUnit()?.id || null) : null);
    });
  }
  // Bottom-left hero card toggle (default off, remembered in localStorage)
  const HERO_CARD_KEY = 'ff-hero-card';
  let heroCardVisible = false;
  try { heroCardVisible = window.localStorage.getItem(HERO_CARD_KEY) === 'on'; } catch { /* storage blocked */ }
  function syncHeroCard(remember = false) {
    const pod = $('active-actor-pod');
    const main = $('hotbar-main');
    const btn = $('hero-card-toggle');
    if (pod) pod.hidden = !heroCardVisible;
    if (main) main.classList.toggle('hero-card-hidden', !heroCardVisible);
    if (btn) {
      btn.classList.toggle('is-on', heroCardVisible);
      btn.setAttribute('aria-pressed', String(heroCardVisible));
      btn.setAttribute('aria-expanded', String(heroCardVisible));
    }
    if (remember) {
      try { window.localStorage.setItem(HERO_CARD_KEY, heroCardVisible ? 'on' : 'off'); } catch { /* storage blocked */ }
    }
  }
  $('hero-card-toggle')?.addEventListener('click', () => {
    heroCardVisible = !heroCardVisible;
    syncHeroCard(true);
    updateStripCues?.();
  });
  syncHeroCard(false);
  $('zoom-inspected-btn').addEventListener('click', () => {
    const id = inspectedId || activeUnit()?.id;
    if (id) applyCameraPreset('heroic', id);
  });
  $('view-toggle').addEventListener('click', e => {
    const open = !$('camera-pod').classList.contains('is-open');
    $('camera-pod').classList.toggle('is-open', open);
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('pointerdown', e => {
    if (!$('camera-pod').contains(e.target) && !$('view-toggle').contains(e.target)) closeViewMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('camera-pod').classList.contains('is-open')) {
      e.stopPropagation();
      closeViewMenu();
      $('view-toggle').focus();
    }
  }, true);

  $('biome-select').addEventListener('change', e => applyTheme(e.target.value, true));
  // Idle animation (figures breathe, torches flicker): off by default because it redraws
  // continuously; the visible button and the Settings checkbox share one remembered state.
  function setIdleAnimation(on, remember = true) {
    idleAnimationOn = on;
    $('idle-toggle').checked = on;
    $('anim-toggle').classList.toggle('is-on', on);
    $('anim-toggle').setAttribute('aria-pressed', String(on));
    viewer?.setIdleLoop?.(on);
    if (remember) {
      try { localStorage.setItem(IDLE_KEY, on ? 'on' : 'off'); } catch { /* private window */ }
    }
  }
  setIdleAnimation(idleAnimationOn, false);
  if (reducedMotion()) {
    $('anim-toggle').disabled = true;
    $('anim-toggle').title = 'Animation is off: your system asks for reduced motion';
  }
  $('idle-toggle').addEventListener('change', e => setIdleAnimation(e.target.checked));
  $('anim-toggle').addEventListener('click', () => setIdleAnimation(!idleAnimationOn));
  $('move-chips-toggle').addEventListener('change', () => render());
  $('shortcut-toggle').checked = shortcutsEnabled;
  $('shortcut-toggle').addEventListener('change', e => {
    shortcutsEnabled = e.target.checked;
    try { localStorage.setItem(SHORTCUT_KEY, shortcutsEnabled ? 'on' : 'off'); } catch { /* private window */ }
  });
  function isMobileViewport() {
    return window.innerWidth <= 900 || window.innerHeight <= 520;
  }
  function closeViewMenu() {
    $('camera-pod')?.classList.remove('is-open');
    $('view-toggle')?.setAttribute('aria-expanded', 'false');
  }
  function setDrawer(side, open) {
    if (side === 'party') {
      partyDrawerOpen = open;
      const pBtn = $('drawer-party-toggle');
      if (pBtn) {
        pBtn.classList.toggle('is-on', open);
        pBtn.setAttribute('aria-pressed', String(open));
      }
      $('expedition-dock')?.classList.toggle('is-mobile-open', open);
      if (open && isMobileViewport()) {
        closeViewMenu();
        setDrawer('left', false);
        setDrawer('right', false);
      }
      return;
    }
    if (side === 'left') leftDrawerOpen = open; else rightDrawerOpen = open;
    const btn = $(`drawer-${side}-toggle`);
    btn.classList.toggle('is-on', open);
    btn.setAttribute('aria-pressed', String(open));
    $(`${side}-drawer`).classList.toggle('is-collapsed', !open);
    fitFlatBoard();
    // On a phone only one sheet is open at a time, and opening it closes the View menu.
    if (open && isMobileViewport()) {
      closeViewMenu();
      setDrawer(side === 'left' ? 'right' : 'left', false);
      if (partyDrawerOpen) setDrawer('party', false);
    }
  }
  $('drawer-left-toggle').addEventListener('click', () => setDrawer('left', !leftDrawerOpen));
  $('drawer-right-toggle').addEventListener('click', () => setDrawer('right', !rightDrawerOpen));
  $('drawer-party-toggle')?.addEventListener('click', () => setDrawer('party', !partyDrawerOpen));
  $('mobile-restart-btn')?.addEventListener('click', () => { closeViewMenu(); $('new-button')?.click(); });
  $('mobile-sound-btn')?.addEventListener('click', () => { closeViewMenu(); $('sound-button')?.click(); });
  $('mobile-help-btn')?.addEventListener('click', () => { closeViewMenu(); $('help-button')?.click(); });
  $('mobile-status-strip')?.addEventListener('click', e => {
    if (e.target.closest('[data-mobile-party]')) setDrawer('party', !partyDrawerOpen);
  });
  for (const btn of document.querySelectorAll('[data-close-drawer]')) btn.addEventListener('click', () => setDrawer(btn.dataset.closeDrawer, false));
  $('initiative-list')?.addEventListener('scroll', () => updateInitiativeCues(), { passive: true });
  $('init-scroll-left')?.addEventListener('click', () => {
    const list = $('initiative-list');
    list?.scrollBy({ left: -Math.max(120, list.clientWidth * 0.75), behavior: reducedMotion() ? 'auto' : 'smooth' });
  });
  $('init-scroll-right')?.addEventListener('click', () => {
    const list = $('initiative-list');
    list?.scrollBy({ left: Math.max(120, list.clientWidth * 0.75), behavior: reducedMotion() ? 'auto' : 'smooth' });
  });
  $('reaction-backdrop')?.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
  window.addEventListener('resize', () => { updateInitiativeCues(); updateStripCues(); }, { passive: true });
  $('minimap-toggle').addEventListener('click', () => {
    if (sceneUnavailable) return;
    minimapVisible = !minimapVisible;
    renderBoardVisibility();
    renderBoard(true);
  });

  $('spin-dice-btn').addEventListener('click', () => diceArena.tumble());
  $('dice-canvas-wrap').addEventListener('click', () => diceArena.tumble());

  document.addEventListener('click', e => {
    const closePeek = e.target.closest('[data-close-peek]');
    if (closePeek) { monsterPeekId = null; renderMonsterPeek(); return; }
    const b = e.target.closest('[data-inspect]');
    if (!b) return;
    inspectedId = b.dataset.inspect;
    const pool = state?.phase === 'setup' ? (state.setup?.roster || []) : (state?.units || []);
    const picked = pool.find(u => u.id === inspectedId);
    monsterPeekId = picked?.team === 'monsters' ? picked.id : null;
    renderRoster(); renderBoard();
    if (b.dataset.camFocus && viewer && !sceneUnavailable) viewer.focusUnit(b.dataset.camFocus, activeCamPreset === 'heroic');
  });
  document.addEventListener('dblclick', e => {
    const b = e.target.closest('[data-cam-focus]');
    if (b && b.dataset.camFocus && viewer && !sceneUnavailable) applyCameraPreset('heroic', b.dataset.camFocus);
  });

  $('setup-roster').addEventListener('click', e => {
    const rm = e.target.closest('[data-remove]'), fig = e.target.closest('[data-figure]');
    if (rm && !rm.disabled) configure(state.setup.placements.filter(p => p.id !== rm.dataset.remove));
    else if (fig && !fig.disabled) { setupFigure = fig.dataset.figure; render(); }
  });
  $('setup-preset').addEventListener('change', e => {
    if (state?.phase === 'setup' && !busy && state.level) {
      setupFigure = null;
      selectedStart = { encounter: state.level.encounter, preset: e.target.value };
      request('new', { encounter: state.level.encounter, preset: e.target.value, monster_ai: state.setup?.monster_ai || 'native' }, true);
    }
  });
  $('setup-suggested').addEventListener('click', () => {
    if (state?.phase === 'setup') { setupFigure = null; configure(suggestedPlacements()); }
  });
  $('setup-monster-control').addEventListener('change', e => configure(state.setup.placements, e.target.value));
  $('setup-monster-ai')?.addEventListener('change', e => {
    const val = setMonsterAiPref(e.target.value);
    configure(state.setup.placements, state.setup.monster_control, val);
  });
  $('start-monster-ai')?.addEventListener('change', e => setMonsterAiPref(e.target.value));
  $('start-monster-control')?.addEventListener('change', e => {
    const sel = $('start-monster-ai');
    if (sel) sel.disabled = e.target.value === 'manual';
  });
  $('start-button').addEventListener('click', () => {
    if (state?.phase === 'setup' && state.setup.can_start && !busy) { setupFigure = null; request('start', {}); }
  });

  $('cat-tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-cat-filter]');
    if (b) { activeCatFilter = b.dataset.catFilter; $('action-bar').scrollLeft = 0; renderActions(); }
  });
  $('action-bar').addEventListener('click', e => {
    const b = e.target.closest('[data-group]');
    if (b && !b.disabled) chooseGroup(b.dataset.group);
  });
  $('action-bar').addEventListener('scroll', () => updateStripCues(), { passive: true });
  $('action-bar').addEventListener('wheel', e => {
    // A mouse wheel scrolls the card strip sideways when it overflows.
    const bar = $('action-bar');
    if (bar.scrollWidth <= bar.clientWidth + 2 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    bar.scrollLeft += e.deltaY;
  }, { passive: false });
  $('action-strip-left').addEventListener('click', () => scrollStrip(-1));
  $('action-strip-right').addEventListener('click', () => scrollStrip(1));
  $('action-bar').addEventListener('pointerover', e => {
    const card = e.pointerType === 'mouse' && e.target.closest('.ability-card');
    if (card && card.dataset.group !== hoverKey) { hoverKey = card.dataset.group; renderAbilityInfo(); }
  });
  $('action-bar').addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse' && hoverKey) { hoverKey = null; renderAbilityInfo(); }
  });
  $('action-bar').addEventListener('focusin', e => {
    const card = e.target.closest('.ability-card');
    if (card && card.matches(':focus-visible')) { focusKey = card.dataset.group; renderAbilityInfo(); }
  });
  $('action-bar').addEventListener('focusout', e => {
    if (focusKey && !$('action-bar').contains(e.relatedTarget)) { focusKey = null; renderAbilityInfo(); }
  });
  $('ability-info-toggle').addEventListener('click', () => { infoOpen = !infoOpen; render(); });
  document.addEventListener('click', e => {
    const open = e.target.closest('[data-sheet]'), pick = e.target.closest('[data-sheet-unit]');
    if (open) openSheet(open.dataset.sheet);
    else if (pick) { sheetUnitId = pick.dataset.sheetUnit; renderSheet(); }
  });
  $('close-sheet').addEventListener('click', () => typeof $('sheet-dialog').close === 'function' ? $('sheet-dialog').close() : $('sheet-dialog').removeAttribute('open'));
  $('sheet-dialog').addEventListener('click', e => {
    const d = $('sheet-dialog');
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
  $('chooser-back').addEventListener('click', () => {
    if (!isRayContinuation()) selectedGroup = null;
    choices = []; armed = null; preview = null;
    viewer?.clearHoverPreview?.();
    render();
  });
  $('action-options').addEventListener('click', e => {
    const lv = e.target.closest('[data-level]'), op = e.target.closest('[data-option]'), vr = e.target.closest('[data-variant]');
    const inc = e.target.closest('[data-alloc-inc]'), dec = e.target.closest('[data-alloc-dec]'), undo = e.target.closest('[data-alloc-undo]'), cf = e.target.closest('[data-alloc-confirm]');
    if (vr) {
      selectedVariant = vr.dataset.variant;
      if (selectedVariant !== 'Channel Divinity') variantMemory.set(selectedGroup, selectedVariant);
      allocation = new Map(); allocationOrder = []; landsAidSel = null; armed = null; preview = null; viewer?.clearHoverPreview?.(); render();
    } else if (lv) { selectedLevel = lv.dataset.level; allocation = new Map(); allocationOrder = []; armed = null; render(); }
    else if (op) { selectedOption = op.dataset.option; allocation = new Map(); allocationOrder = []; armed = null; render(); }
    else if (inc && !inc.disabled) {
      const id = inc.dataset.allocInc;
      allocation.set(id, (allocation.get(id) || 0) + 1);
      allocationOrder.push(id);
      render();
    } else if (dec && !dec.disabled) {
      const id = dec.dataset.allocDec, n = (allocation.get(id) || 0) - 1;
      if (n > 0) allocation.set(id, n); else allocation.delete(id);
      const lastIdx = allocationOrder.lastIndexOf(id);
      if (lastIdx >= 0) allocationOrder.splice(lastIdx, 1);
      render();
    } else if (undo && !undo.disabled) {
      const id = allocationOrder.pop();
      if (id) {
        const n = (allocation.get(id) || 0) - 1;
        if (n > 0) allocation.set(id, n); else allocation.delete(id);
      }
      render();
    } else if (cf && !cf.disabled) {
      const m = allocationMatch(currentActions());
      if (m) executeAction(m.id);
    } else {
      const rayBtn = e.target.closest('[data-ray-fire]');
      if (rayBtn) {
        const act = actions().find(a => a.id === rayBtn.dataset.rayFire);
        if (act) {
          if (hasWarning(act) && armed?.id !== act.id) {
            armed = act; preview = null; render();
            $('target-options').scrollTop = 0;
          } else {
            executeAction(act.id);
          }
        }
        return;
      }
      const laDmg = e.target.closest('[data-la-dmg]');
      const laHeal = e.target.closest('[data-la-heal]');
      const laCf = e.target.closest('[data-la-confirm]');
      if (laDmg && landsAidSel) {
        const id = laDmg.dataset.laDmg;
        if (landsAidSel.dmg.has(id)) landsAidSel.dmg.delete(id);
        else landsAidSel.dmg.add(id);
        render();
      } else if (laHeal && landsAidSel) {
        landsAidSel.heal = laHeal.dataset.laHeal || '';
        render();
      } else if (laCf && landsAidSel) {
        const cur = currentActions();
        const activeLa = cur.find(a => a.id === landsAidSel.centerId) || cur[0];
        if (activeLa && Array.isArray(activeLa.sphere_units)) {
          const byId = new Map(activeLa.sphere_units.map(u => [u.id, u.idx]));
          const dmgIdxs = [...landsAidSel.dmg].map(id => byId.get(id)).filter(v => Number.isInteger(v));
          const healIdx = landsAidSel.heal && byId.has(landsAidSel.heal) ? String(byId.get(landsAidSel.heal)) : '';
          const customId = `la:${activeLa.x},${activeLa.y}:${dmgIdxs.join(',')}:${healIdx}`;
          landsAidSel = null;
          executeAction(customId);
        }
      }
    }
  });

  const chipAction = e => {
    const chip = e.target.closest?.('[data-action]');
    return chip ? actions().find(a => a.id === chip.dataset.action) : null;
  };
  function previewChipTarget(act) {
    preview = act?.cells ? act : null;
    const actor = activeUnit();
    if (act && actor && viewer && !sceneUnavailable) {
      if (act.kind === 'move') {
        const provokes = moveProvokers(act).length > 0;
        viewer.setTacticalPreview({
          hoverCell: { x: act.x, y: act.y, color: provokes ? '#ff744d' : '#5be2ca' },
          pathCells: act.path || null,
          pathColor: provokes ? '#ff744d' : '#6af7df',
          pathDotColor: provokes ? '#ffc2ae' : '#a8fff0',
        });
      } else {
        if (isSelfOnlyAction(act)) {
          viewer.setTacticalPreview({
            hoverCell: { x: actor.x, y: actor.y, color: hasWarning(act) ? '#ff6454' : '#ffd478' },
          });
        } else {
        const t = targets().find(u => u.id === act.target_id);
        const tx = t?.x ?? act.x, ty = t?.y ?? act.y;
        if (Number.isInteger(tx) && Number.isInteger(ty)) {
          const warn = hasWarning(act);
          const color = warn ? '#ff6454' : (act.kind === 'spell' ? '#c29eff' : '#ff8c6e');
          viewer.setTacticalPreview({
            hoverCell: { x: tx, y: ty, color: warn ? '#ff6454' : '#ffd478' },
            arcFrom: { x: actor.x, y: actor.y },
            arcTo: { x: tx, y: ty },
            arcColor: color,
            areaCells: act.cells?.length ? act.cells : null,
            areaColor: act.allies?.length ? '#ff4a38' : '#ff7a3d',
          });
        }
        }
      }
    } else {
      viewer?.clearHoverPreview?.();
    }
    renderBoard();
  }
  $('target-options').addEventListener('mouseover', e => previewChipTarget(chipAction(e)));
  $('target-options').addEventListener('focusin', e => previewChipTarget(chipAction(e)));
  $('target-options').addEventListener('mouseleave', () => previewChipTarget(null));
  $('target-options').addEventListener('focusout', () => previewChipTarget(null));
  $('popbar-primary')?.addEventListener('click', e => {
    const cf = e.target.closest('[data-alloc-confirm]');
    if (cf && !cf.disabled) {
      const m = allocationMatch(currentActions());
      if (m) executeAction(m.id);
      return;
    }
    const laCf = e.target.closest('[data-la-confirm]');
    if (laCf && !laCf.disabled && landsAidSel) {
      const cur = currentActions();
      const activeLa = cur.find(a => a.id === landsAidSel.centerId) || cur[0];
      if (activeLa && Array.isArray(activeLa.sphere_units)) {
        const byId = new Map(activeLa.sphere_units.map(u => [u.id, u.idx]));
        const dmgIdxs = [...landsAidSel.dmg].map(id => byId.get(id)).filter(v => Number.isInteger(v));
        const healIdx = landsAidSel.heal && byId.has(landsAidSel.heal) ? String(byId.get(landsAidSel.heal)) : '';
        const customId = `la:${activeLa.x},${activeLa.y}:${dmgIdxs.join(',')}:${healIdx}`;
        landsAidSel = null;
        executeAction(customId);
      }
      return;
    }
    const actBtn = e.target.closest('[data-action]');
    if (actBtn && !actBtn.disabled) executeAction(actBtn.dataset.action);
  });
  $('target-options').addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b || b.disabled) return;
    const laAct = actions().find(a => a.id === b.dataset.action);
    if (laAct && laAct.kind === 'lands_aid') {
      armed = laAct;
      landsAidSel = null;
      previewChipTarget(laAct);
      render();
      return;
    }
    const act = actions().find(a => a.id === b.dataset.action);
    if (!act) return;
    if (!b.classList.contains('confirm') && hasWarning(act) && armed?.id !== act.id) {
      armed = act; preview = null; render();
      $('target-options').scrollTop = 0;
      if (act.kind === 'move') {
        viewer?.setTacticalPreview?.({ hoverCell: { x: act.x, y: act.y, color: '#ff744d' }, pathCells: act.path || null, pathColor: '#ff744d', pathDotColor: '#ffc2ae' });
      }
      return;
    }
    executeAction(act.id);
  });

  $('battlefield').addEventListener('click', e => {
    if (!state) return;
    const tok = e.target.closest('[data-unit]');
    if (tok) {
      const u = state.units.find(i => i.id === tok.dataset.unit);
      if (u) activateCell(u.x, u.y, u.id);
      return;
    }
    const tile = e.target.closest('[data-x]');
    if (tile) {
      focusCell = { x: Number(tile.dataset.x), y: Number(tile.dataset.y) };
      activateCell(focusCell.x, focusCell.y);
    }
  });
  $('battlefield').addEventListener('keydown', e => {
    if (!state) return;
    const tile = e.target.closest('[data-x]');
    if (!tile) return;
    const x = Number(tile.dataset.x), y = Number(tile.dataset.y);
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activateCell(x, y); return; }
    const offs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!offs[e.key]) return;
    e.preventDefault();
    const [dx, dy] = offs[e.key];
    let nx = x + dx, ny = y + dy;
    while (nx >= 0 && ny >= 0 && nx < state.map.width && ny < state.map.height) {
      if (state.map.tiles[ny]?.[nx] !== '#') {
        tile.setAttribute('tabindex', '-1'); focusCell = { x: nx, y: ny };
        const next = $('battlefield').querySelector(`[data-x="${nx}"][data-y="${ny}"]`);
        next?.setAttribute('tabindex', '0'); next?.focus(); return;
      }
      nx += dx; ny += dy;
    }
  });

  $('end-button').addEventListener('click', () => { if (canAct()) request('end-turn', {}); });
  const newEncounter = () => {
    if (busy || !state?.level) return;
    if (sandboxRun && state.level.encounter === 'sandbox') {
      launchSandboxLevel(sandboxRun);
      return;
    }
    if (journeyRun && state.level.encounter === `journey_${journeyRun.place}`) {
      launchJourneyLevel({ ...journeyRun, monster_ai: monsterAiPref });
      return;
    }
    watching = false; paused = true; clearTimer(); selectedGroup = null; choices = []; inspectedId = null;
    request('new', {
      encounter: state.level.encounter, preset: state.level.id,
      monster_ai: state.setup?.monster_ai || 'native',
      ...(state.level.hero_level && { hero_level: state.level.hero_level }),
      ...(!storyRun && activeCustomParty && { party: activeCustomParty }),
      ...(!storyRun && activeCustomHeroes && { custom_heroes: activeCustomHeroes }),
    }, true);
  };
  $('new-button').addEventListener('click', newEncounter);
  $('again-button').addEventListener('click', newEncounter);
  $('watch-button').addEventListener('click', () => {
    if (!state || busy || ['finished', 'setup'].includes(state.phase)) return;
    watching = !watching;
    if (watching) { paused = false; hadError = false; lastAutoRevision = null; selectedGroup = null; choices = []; $('error-banner').hidden = true; }
    else paused = true;
    render(); schedule();
  });
  $('pause-button').addEventListener('click', () => {
    paused = !paused;
    if (!paused) { hadError = false; lastAutoRevision = null; $('error-banner').hidden = true; }
    render(); schedule();
  });
  $('step-button').addEventListener('click', () => {
    if (!state || busy || state.phase === 'setup') return;
    paused = true; clearTimer(); lastAutoRevision = null;
    request('advance', { autoplay: watching });
  });
  $('resume-error-btn')?.addEventListener('click', () => {
    paused = false; hadError = false; lastAutoRevision = null;
    $('error-banner').hidden = true;
    render(); schedule();
  });
  $('retry-button').addEventListener('click', () => { paused = false; hadError = false; $('error-banner').hidden = true; request('state'); });
  $('dismiss-error').addEventListener('click', () => { $('error-banner').hidden = true; });
  $('latest-button').addEventListener('click', () => { $('combat-log').scrollTop = $('combat-log').scrollHeight; $('latest-button').hidden = true; });

  // --- Battle Log Filters & Draggable Resizing ------------------------------------------
  (function initBattleLogControls() {
    const panel = $('journal-panel');
    if (!panel) return;
    const STORAGE_KEY = 'ff.logSize.v1';
    let preferredSize = null;
    const DEF_W = 288, DEF_H = 252, EXP_W = 480, EXP_H = 440;
    const clampSize = (w, h) => {
      const maxW = Math.max(280, Math.min(680, window.innerWidth - 28));
      const maxH = Math.max(180, window.innerHeight - 280);
      return [
        Math.round(Math.max(240, Math.min(maxW, w))),
        Math.round(Math.max(128, Math.min(maxH, h))),
      ];
    };
    const applySize = (w, h, save = false) => {
      const [cw, ch] = clampSize(w, h);
      panel.style.setProperty('--log-w', `${cw}px`);
      panel.style.setProperty('--log-h', `${ch}px`);
      const btn = $('log-size-toggle');
      if (btn) {
        const expanded = cw >= 420 || ch >= 360;
        btn.classList.toggle('is-expanded', expanded);
        btn.setAttribute('aria-pressed', String(expanded));
        btn.title = expanded ? 'Restore default battle log size' : 'Expand battle log (or drag edges/corner)';
      }
      if (save) {
        preferredSize = { w: cw, h: ch };
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferredSize)); } catch {}
      }
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && Number.isFinite(saved.w) && Number.isFinite(saved.h)) {
        preferredSize = saved;
        applySize(saved.w, saved.h);
      }
    } catch {}

    $('log-size-toggle')?.addEventListener('click', () => {
      const rect = panel.getBoundingClientRect();
      const expanded = rect.width >= 420 || rect.height >= 360;
      if (expanded) applySize(DEF_W, DEF_H, true);
      else applySize(EXP_W, EXP_H, true);
    });

    panel.querySelectorAll('.log-resize-handle').forEach(handle => {
      const mode = handle.dataset.resize || 'se';
      handle.addEventListener('dblclick', () => applySize(DEF_W, DEF_H, true));
      handle.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        ev.stopPropagation();
        const startX = ev.clientX, startY = ev.clientY;
        const rect = panel.getBoundingClientRect();
        const startW = rect.width, startH = rect.height;
        panel.classList.add('is-resizing');
        try { handle.setPointerCapture(ev.pointerId); } catch {}
        const onMove = me => {
          const nw = (mode === 'e' || mode === 'se') ? startW + (me.clientX - startX) : startW;
          const nh = (mode === 's' || mode === 'se') ? startH + (me.clientY - startY) : startH;
          applySize(nw, nh, false);
        };
        const onUp = me => {
          panel.classList.remove('is-resizing');
          try { handle.releasePointerCapture(me.pointerId); } catch {}
          handle.removeEventListener('pointermove', onMove);
          handle.removeEventListener('pointerup', onUp);
          handle.removeEventListener('pointercancel', onUp);
          const r2 = panel.getBoundingClientRect();
          applySize(r2.width, r2.height, true);
        };
        handle.addEventListener('pointermove', onMove);
        handle.addEventListener('pointerup', onUp);
        handle.addEventListener('pointercancel', onUp);
      });
    });

    window.addEventListener('resize', () => {
      // A phone drawer fills the screen. Its bounds are never a desktop preference.
      if (preferredSize && !isMobileViewport()) applySize(preferredSize.w, preferredSize.h);
    });

    $('log-filters')?.addEventListener('click', ev => {
      const btn = ev.target.closest('.log-filter-btn');
      if (!btn) return;
      const next = btn.dataset.logFilter || 'all';
      if (next === logFilter) return;
      logFilter = next;
      $('log-filters').querySelectorAll('.log-filter-btn').forEach(b => {
        const active = b.dataset.logFilter === logFilter;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      lastLogIds = [];
      renderLog();
    });
  })();

  const help = $('help-dialog');
  $('help-button').addEventListener('click', () => typeof help.showModal === 'function' ? help.showModal() : help.setAttribute('open', ''));
  $('close-help').addEventListener('click', () => typeof help.close === 'function' ? help.close() : help.removeAttribute('open'));
  help.addEventListener('click', e => {
    if (e.target !== help) return;
    const r = help.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) help.close();
  });

  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || help.open || $('sheet-dialog').open || $('builder-dialog')?.open) return;
    const inTextField = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    if (inTextField) {
      if (e.key === 'Escape' && startScreenOpen && startStep === 'sandbox') {
        e.target.blur?.();
        if (window.FFSandbox?.handleEscape?.()) e.preventDefault();
      }
      return;
    }
    if (window.FFStory?.isOpen?.()) return;  // the story layer handles its own keys
    if (startScreenOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (startStep === 'sandbox') {
          if (window.FFSandbox?.handleEscape?.()) return;
          showModeStep();
        } else if (startStep === 'journey') {
          if (window.FFJourney?.handleEscape?.()) return;
          showModeStep();
        } else if (startStep === 'levels') {
          showDifficultyStep();
        } else if (['difficulty', 'campaigns', 'credits'].includes(startStep)) {
          showModeStep();
        } else if (state && launched) {
          closeStartScreen();
        }
      }
      return;  // no game shortcuts behind the start screen
    }
    if (state?.pending_decision) {
      const dec = state.pending_decision;
      const opts = Array.isArray(dec.options) ? dec.options : [];
      if (e.key === 'Escape' || e.key === '0') {
        const decline = opts.find(o => o.id === 'decline');
        if (decline && !busy) { e.preventDefault(); request('react', { window_id: dec.window_id, choice_id: decline.id }); }
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        const chosen = opts[Number(e.key) - 1];
        if (chosen && !busy) { e.preventDefault(); request('react', { window_id: dec.window_id, choice_id: chosen.id }); }
        return;
      }
    }
    if (e.key === 'Escape') {
      if (monsterPeekId) { monsterPeekId = null; renderMonsterPeek(); return; }
      if (!isRayContinuation()) selectedGroup = null;
      setupFigure = null; choices = []; armed = null; preview = null;
      viewer?.clearHoverPreview?.();
      render();
      return;
    }
    if (!shortcutsEnabled) return;
    if (/^[1-9]$/.test(e.key)) {
      const card = $('action-bar').querySelectorAll('.ability-card')[Number(e.key) - 1];
      if (card?.dataset.group && !card.disabled) { e.preventDefault(); chooseGroup(card.dataset.group); }
      return;
    }
    const key = e.key.toLowerCase();
    const bindings = {
      q: () => viewer?.orbitBy?.(-Math.PI / 2, 380), e: () => viewer?.orbitBy?.(Math.PI / 2, 380),
      v: () => $('overview-toggle')?.click(),
      r: () => { applyCameraPreset('tactical'); viewer?.resetCamera?.(true); },
      m: () => $('minimap-toggle')?.click(),
    };
    if (bindings[key]) { e.preventDefault(); bindings[key](); }
  });

  if (typeof ResizeObserver === 'function') {
    const flatLayout = new ResizeObserver(fitFlatBoard);
    flatLayout.observe($('command-area'));
    flatLayout.observe(document.querySelector('.hud-top'));
    const rosterLayout = new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
      $('left-drawer').style.setProperty('--party-height', Math.ceil(height) + 'px');
    });
    rosterLayout.observe($('expedition-dock'), { box: 'border-box' });
  }
  let compactHud = isMobileViewport();
  window.addEventListener('resize', () => {
    // Desktop panels become full-screen sheets on a phone. Never carry an
    // open panel across that boundary or leave a sheet over a start screen.
    if (compactHud !== isMobileViewport()) {
      compactHud = !compactHud;
      closeViewMenu();
      setDrawer('party', false);
      setDrawer('right', false);
      setDrawer('left', !compactHud);
    }
    fitFlatBoard();
    if (!isBattleBoardCovered()) {
      try { viewer?.setSafeArea?.(sceneSafeArea()); viewer?.resize?.(); } catch { sceneFailed('3D rendering interrupted'); }
    }
    diceArena.redraw(); updateStripCues();
  });
  window.addEventListener('pagehide', e => {
    paused = true; clearTimer(); viewer?.cancelPlayback?.();
    if (!e.persisted) { startupClosed = true; window.clearTimeout(recoveryTimer); disposeViewer(); window.EmberScene?.disposeAssets?.(); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { paused = true; clearTimer(); viewer?.cancelPlayback?.(); }
    syncGladeMotes();
  });

  // A test hook (Playwright): read-only views of the page state.
  window.__ff = {
    getState: () => state,
    getViewer: () => viewer,
    getActions: () => actions(),
    activateCell: (x, y) => activateCell(x, y),
    isSceneUnavailable: () => sceneUnavailable,
    isStartScreenOpen: () => startScreenOpen,
    getStartStep: () => startStep,
    getDifficulty: () => selectedDifficulty,
    getCatalogue: () => catalogue,
    selectDifficulty,
    showDifficultyStep,
    showCampaignsStep,
    showSandboxStep,
    showJourneyStep,
    showModeStep,
    selectStartLevel,
    setCustomParty: bases => { customParty = Array.isArray(bases) && bases.length ? [...bases] : null; renderStartScreen(); },
    getSavedHeroes: () => savedHeroes.map(h => JSON.parse(JSON.stringify(h))),
    openBuilder,
    closeBuilder,
    launchSelectedLevel,
    launchSandboxLevel,
    launchJourneyLevel,
    getStoryRun: () => storyRun,
    getSandboxRun: () => sandboxRun,
    getJourneyRun: () => journeyRun,
  };

  // The story, sandbox & journey shells' view of the game.
  window.FFGame = {
    ready: () => catalogue.length > 0,
    level: (encounter, preset) => levelByKey(encounter, preset)?.preset || null,
    launchStory: run => launchSelectedLevel(true, { story: run }),
    launchSandbox: payload => launchSandboxLevel(payload),
    launchJourney: payload => launchJourneyLevel(payload),
    retryStory: () => {
      if (!storyRun || busy) return false;
      return launchSelectedLevel(true, { story: storyRun });
    },
    storyRun: () => (storyRun ? { ...storyRun } : null),
    sandboxRun: () => (sandboxRun ? JSON.parse(JSON.stringify(sandboxRun)) : null),
    battle: () => (state && launched && storyRun ? { ...storyRun, phase: state.phase,
      outcome: state.phase === 'finished' ? (state.winner === 'heroes' ? 'win' : state.winner === 'monsters' ? 'loss' : 'draw') : null } : null),
    isBusy: () => busy,
    getMonsterAi: () => monsterAiPref,
    setMonsterAi: v => setMonsterAiPref(v),
    getSavedHeroes: () => savedHeroes.map(h => JSON.parse(JSON.stringify(h))),
    deleteSavedHero: id => deleteSavedHero(id),
    onSavedHeroesChange: fn => { if (typeof fn === 'function') savedHeroListeners.push(fn); },
    openBuilder: (opts, onSave) => { builderSaveCallback = typeof onSave === 'function' ? onSave : null; return openBuilder(opts); },
    portrait: (unit, extra) => portrait(unit, extra),
    themes: () => THEME_SWATCHES.filter(t => !t.id.startsWith('mausoleum')),
    previewTheme: id => { if (id && !isBattleBoardCovered()) viewer?.setBiome?.(id); },
    setBoardCovered: covered => { storyLayerCovered = Boolean(covered); syncBoardSuspended(); },
    availableStories: () => (Array.isArray(availableStories) ? [...availableStories] : null),
    csrfToken: () => state?.csrf_token || '',
    ensureSession: async () => { if (!state) state = await api('state'); return state; },
    openStartScreen: (step = 'mode') => {
      if (step === 'mode') { clearTimer(); watching = false; showModeStep(); }
      else if (step === 'campaigns') { clearTimer(); watching = false; showCampaignsStep(); }
      else if (step === 'credits') { clearTimer(); watching = false; showCreditsStep(); }
      else if (step === 'sandbox') { clearTimer(); watching = false; showSandboxStep('gallery'); }
      else if (step === 'journey') { clearTimer(); watching = false; showJourneyStep(); }
      else openStartScreen(step);
    },
    closeStartScreen: () => closeStartScreen(),
  };
  savedHeroListeners.push(() => { if (startScreenOpen) syncHomePrimaryCta(); });

  setMonsterAiPref(monsterAiPref);

  savedHeroes = loadSavedHeroes();
  setDrawer('left', leftDrawerOpen);
  renderStartScreen();

  // The deferred story script installs the completion listener after this
  // script. Even a cached battle response must wait for that listener.
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const data = await api('encounters');
      catalogue = Array.isArray(data.encounters) ? data.encounters : [];
      if (Array.isArray(data.stories)) {
        availableStories = [...data.stories];
        window.FFStory?.refreshCards?.();
      }
      practiceHeroes = Array.isArray(data.heroes) && data.heroes.length ? data.heroes : [
        { base_id: 'guy', name: 'Guy', class_label: 'Fighter', default_content: 'guy' },
        { base_id: 'elion', name: 'Elion', class_label: 'Cleric', default_content: 'elion' },
        { base_id: 'curogana', name: 'Curogana', class_label: 'Sorcerer', default_content: 'curogana' },
        { base_id: 'chruna', name: 'Chruna', class_label: 'Barbarian', default_content: 'chruna' },
        { base_id: 'mara', name: 'Mara', class_label: 'Fighter', default_content: 'mara' },
        { base_id: 'ilyra', name: 'Ilyra', class_label: 'Wizard', default_content: 'ilyra' },
        { base_id: 'vesper', name: 'Vesper', class_label: 'Bard', default_content: 'vesper' },
      ];
    } catch (err) {
      showError(`The level list could not be loaded: ${err.message}`);
    }
    const params = new URLSearchParams(window.location.search);
    const wanted = params.get('level')?.split('/') || [];
    const wantedLevel = levelByKey(wanted[0], wanted[1]);
    const wantedDiff = params.get('difficulty');
    if (wantedLevel) {
      selectedStart = { encounter: wantedLevel.group.id, preset: wantedLevel.preset.id };
      selectedDifficulty = bucketFor(wantedLevel.group, wantedLevel.preset);
      startStep = 'levels';
    } else if (wantedDiff && levelsForDifficulty(wantedDiff).length) {
      selectedDifficulty = normalizeDifficulty(wantedDiff);
      const firstInDiff = levelsForDifficulty(selectedDifficulty)[0];
      selectedStart = { encounter: firstInDiff.group.id, preset: firstInDiff.preset.id };
      startStep = 'levels';
    } else {
      const firstDiff = DIFFICULTIES.find(d => levelsForDifficulty(d.id).length)?.id || 'Easy';
      selectedDifficulty = firstDiff;
      const firstInDiff = levelsForDifficulty(firstDiff)[0];
      const fallback = catalogue[0]?.presets[0];
      selectedStart = firstInDiff ? { encounter: firstInDiff.group.id, preset: firstInDiff.preset.id }
        : fallback ? { encounter: catalogue[0].id, preset: fallback.id } : null;
      if (startStep !== 'difficulty' && startStep !== 'levels') startStep = 'mode';
    }
    buildStartScreenCatalog();
    renderStartScreen();
    assetsReady = true;
    diceArena.redraw();
    if (!startupClosed) await request('state');
    render();
    if (window.location.hash && window.location.hash.startsWith('#map=')) {
      showSandboxStep('shared');
    } else if (new URLSearchParams(window.location.search).has('edit')) {
      showSandboxStep('editor');
    }
  });
})();
