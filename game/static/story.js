/* Forests and Faeries story mode: the shared shell (docs/STORY_MODE.md).
 *
 * A story lives in story/<id>/ and is described by story/<id>/manifest.json: three to
 * twelve chapters (each an ordinary catalogue level), a world map with a node per chapter,
 * and the scenes shown before and after each chapter. This file draws the map and
 * plays the scenes (the default renderer), or hands a full-viewport container to the
 * story's own ES module (manifest "module"). Fights start through the ordinary
 * server path (window.FFGame, app.js). Progress is kept in this browser only.
 *
 * Sound never starts before the player has clicked into a story, and every scene can
 * be read with sound off and skipped. */
(() => {
  'use strict';

  // The stories on the start screen. A label is the card's eyebrow (the kind of tale), never
  // who made it. A story directory that is not listed here (a retired one) is never offered,
  // and an old fight or saved progress that names it falls back to the mode picker.
  const STORIES = [
    { id: 'claude', label: 'Story' },
    { id: 'bell', label: 'Bell tale' },
    { id: 'claude-faery', label: 'Faery tale' },
    { id: 'claude-tall-country', label: 'Giant tale' },
    { id: 'colours', label: 'Hearth tale' },
    { id: 'twentyfive', label: 'Love story' },
    { id: 'fourteenth', label: 'Winter mystery' },
  ];
  const DEFAULT_CHAPTERS = { claude: 8, bell: 8, 'claude-faery': 8, 'claude-tall-country': 5, colours: 7, twentyfive: 10, fourteenth: 12 };
  const listed = id => STORIES.some(s => s.id === id);
  // A story has MIN_CHAPTERS..MAX_CHAPTERS chapters (its manifest says how many).
  const MIN_CHAPTERS = 3, MAX_CHAPTERS = 12;
  const chapterCounts = new Map();   // id -> number of chapters in the loaded manifest
  const chaptersOf = id => chapterCounts.get(id) ?? DEFAULT_CHAPTERS[id] ?? 8;
  const svgIco = (id, cls = 'ico ico-hud') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"></use></svg>`;
  const soundBtnHtml = (on, text) => `${svgIco(on ? 'ico-sound-on' : 'ico-sound-off')}<span>${text}</span>`;
  const NUMBER_WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  const SOUND_KEY = 'ff-story-sound-v2';
  const base = new URL('./', window.location.href);
  // The release stamps <html data-release>; a changed file then gets a new address, so a
  // browser (or a CDN's browser cache lifetime) cannot keep showing the old one.
  const release = document.documentElement.dataset.release;
  const versioned = url => (release && release !== 'dev' ? `${url}?v=${release}` : url);
  const storyURL = (id, rel = '') => versioned(new URL(`story/${id}/${rel}`, base).href);
  const $ = id => document.getElementById(id);
  const escape = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
  const sleep = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const layer = $('story-layer');

  // --- Browser storage (wrapped: private windows and blocked storage still play) -------------
  const memory = new Map();
  function readStore(key) {
    try { const raw = window.localStorage.getItem(key); if (raw !== null) return raw; } catch { /* blocked */ }
    return memory.has(key) ? memory.get(key) : null;
  }
  function writeStore(key, value) {
    memory.set(key, value);
    try { if (value === null) window.localStorage.removeItem(key); else window.localStorage.setItem(key, value); } catch { /* blocked */ }
  }

  function progressOf(id) {
    let saved = null;
    try { saved = JSON.parse(readStore(`ff-story-${id}`) || 'null'); } catch { saved = null; }
    const completed = Array.isArray(saved?.completed)
      ? [...new Set(saved.completed.filter(i => Number.isInteger(i) && i >= 0 && i < chaptersOf(id)))].sort((a, b) => a - b) : [];
    const data = saved?.data && typeof saved.data === 'object' && !Array.isArray(saved.data) ? saved.data : {};
    return { v: 1, completed, data };
  }
  const saveProgress = (id, p) => {
    writeStore(`ff-story-${id}`, JSON.stringify(p));
    writeStore('ff-story-last', id);
    document.dispatchEvent(new CustomEvent('ff:story-progress', { detail: { id, progress: p } }));
  };

  function storySummary() {
    const lastId = readStore('ff-story-last');
    const items = STORIES.map(s => {
      const p = progressOf(s.id);
      const total = chaptersOf(s.id);
      const done = p.completed.length;
      const m = manifests.get(s.id);
      const titleEl = document.querySelector(`#mode-grid [data-story="${s.id}"] [data-story-title]`);
      return {
        id: s.id,
        label: s.label,
        title: m?.title || titleEl?.textContent || s.label,
        done,
        total,
        current: Math.min(total, done + 1),
        finished: done >= total,
        started: done > 0,
      };
    });
    const inProgress = items.filter(x => x.started && !x.finished);
    const current = (lastId && inProgress.find(x => x.id === lastId))
      || inProgress[0]
      || (lastId && items.find(x => x.id === lastId && x.started))
      || items.find(x => x.started)
      || null;
    return { items, current, startedCount: items.filter(x => x.started).length };
  }

  function progressAPI(id) {
    return {
      get: () => progressOf(id),
      completed: () => progressOf(id).completed,
      isComplete: i => progressOf(id).completed.includes(i),
      // A chapter is open when it is the first or its predecessor is won.
      isUnlocked: i => i === 0 || progressOf(id).completed.includes(i - 1),
      // The first chapter not yet won (the chapter count when the story is finished).
      current: () => { const done = progressOf(id).completed, n = chaptersOf(id); let i = 0; while (i < n && done.includes(i)) i++; return i; },
      complete: i => { const p = progressOf(id); if (!p.completed.includes(i)) p.completed.push(i); p.completed.sort((a, b) => a - b); saveProgress(id, p); },
      getData: key => progressOf(id).data[key],
      setData: (key, value) => { const p = progressOf(id); p.data[key] = value; saveProgress(id, p); },
      reset: () => writeStore(`ff-story-${id}`, null),
    };
  }

  // One switch for all sound: the story's button and the HUD's (sound.js) stay in step.
  // v2 key resets legacy ff-story-sound='off' to ON once while syncing any v2 mute across both controls.
  const storedStorySound = readStore(SOUND_KEY);
  let soundOn = storedStorySound === 'off' ? false : (window.FFSound?.isOn?.() ?? true);
  if (storedStorySound === 'off' && window.FFSound && window.FFSound.isOn()) {
    window.FFSound.setOn(false);
  } else if (storedStorySound === null) {
    writeStore(SOUND_KEY, soundOn ? 'on' : 'off');
  }
  function announceSound() { document.dispatchEvent(new CustomEvent('ff:story-sound', { detail: { on: soundOn } })); }
  const sound = {
    enabled: () => soundOn,
    set: on => {
      soundOn = Boolean(on);
      writeStore(SOUND_KEY, soundOn ? 'on' : 'off');
      if (window.FFSound && window.FFSound.isOn() !== soundOn) window.FFSound.setOn(soundOn);
      announceSound();
    },
  };
  document.addEventListener('ff:sound', e => {
    const on = Boolean(e.detail?.on);
    if (on !== soundOn) {
      soundOn = on;
      writeStore(SOUND_KEY, soundOn ? 'on' : 'off');
    }
    announceSound();
  });

  // --- Campaign songs: VTT captions, unlock rules, gapless WebAudio map loop, credits -----------
  const lyricsCache = new Map();       // url -> Promise<Array<{start, end, text}>>
  const mapBuffers = new Map();        // url -> Promise<AudioBuffer | null>
  let gestureSeen = false;
  let mapAudioCtx = null;
  let mapMusic = null;                 // {url, file, spec, gain, src, bounds, duration, playing}
  let mapMusicReq = 0;
  let mapSongPlayer = null;            // active song session on map
  let creditsPlayer = null;            // active full-screen credits session

  function parseVTTTimestamp(raw) {
    const parts = String(raw || '').trim().split(':');
    if (parts.length < 2 || parts.length > 3) return NaN;
    const nums = parts.map(Number);
    if (nums.some(n => !Number.isFinite(n) || n < 0)) return NaN;
    return parts.length === 3 ? nums[0] * 3600 + nums[1] * 60 + nums[2] : nums[0] * 60 + nums[1];
  }

  function parseVTT(text) {
    const cues = [];
    const blocks = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split(/\n{2,}/);
    for (const block of blocks) {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      if (!lines.length || lines[0].startsWith('WEBVTT') || lines[0].startsWith('NOTE')) continue;
      const arrowIdx = lines.findIndex(l => l.includes('-->'));
      if (arrowIdx < 0) continue;
      const [rawStart, rawRest] = lines[arrowIdx].split('-->');
      const start = parseVTTTimestamp(rawStart);
      const end = parseVTTTimestamp(String(rawRest || '').trim().split(/\s+/)[0]);
      const cueText = lines.slice(arrowIdx + 1).join(' ').trim();
      if (Number.isFinite(start) && Number.isFinite(end) && end > start && cueText) {
        cues.push({ start, end, text: cueText });
      }
    }
    cues.sort((a, b) => a.start - b.start);
    return cues;
  }

  function activeCueAt(cues, t) {
    if (!Array.isArray(cues) || !cues.length) return { index: -1, prev: '', current: '', next: '' };
    let idx = -1;
    for (let i = 0; i < cues.length; i++) {
      if (t >= cues[i].start && t < cues[i].end) { idx = i; break; }
    }
    if (idx >= 0) {
      return {
        index: idx,
        prev: idx > 0 ? cues[idx - 1].text : '',
        current: cues[idx].text,
        next: idx + 1 < cues.length ? cues[idx + 1].text : '',
      };
    }
    if (t < cues[0].start) return { index: -1, prev: '', current: '', next: cues[0].text };
    let last = -1;
    for (let i = 0; i < cues.length; i++) if (t >= cues[i].end) last = i;
    return {
      index: -1,
      prev: last >= 0 ? cues[last].text : '',
      current: '',
      next: last + 1 < cues.length ? cues[last + 1].text : '',
    };
  }

  function trimLoopBounds(buffer, spec = {}) {
    const dur = Number(buffer?.duration) || 0;
    const sr = Number(buffer?.sampleRate) || 44100;
    const len = Number(buffer?.length) || 0;
    if (dur <= 0 || len <= 0) return { loopStart: 0, loopEnd: dur, trimmedStartMs: 0, trimmedEndMs: 0 };
    if (Number.isFinite(spec.loop_start) && Number.isFinite(spec.loop_end) && spec.loop_end > spec.loop_start) {
      const ls = Math.max(0, Math.min(dur, spec.loop_start));
      const le = Math.max(ls + 0.5, Math.min(dur, spec.loop_end));
      return { loopStart: ls, loopEnd: le, trimmedStartMs: Math.round(ls * 1000), trimmedEndMs: Math.round((dur - le) * 1000) };
    }
    const threshold = 0.0008;
    const maxEdge = Math.min(Math.floor(len * 0.25), Math.floor(sr * 0.15));
    const channels = [];
    for (let c = 0; c < (buffer.numberOfChannels || 0); c++) channels.push(buffer.getChannelData(c));
    let startSample = 0;
    for (let i = 0; i < maxEdge; i++) {
      let peak = 0;
      for (const ch of channels) { const a = Math.abs(ch[i]); if (a > peak) peak = a; }
      if (peak >= threshold) { startSample = i; break; }
    }
    let endSample = len;
    const minEnd = Math.max(startSample + Math.min(len, sr), len - maxEdge);
    for (let i = len - 1; i >= minEnd; i--) {
      let peak = 0;
      for (const ch of channels) { const a = Math.abs(ch[i]); if (a > peak) peak = a; }
      if (peak >= threshold) { endSample = i + 1; break; }
    }
    const loopStart = startSample / sr;
    const loopEnd = Math.max(loopStart + 0.5, endSample / sr);
    return {
      loopStart,
      loopEnd: Math.min(dur, loopEnd),
      trimmedStartMs: Math.round(loopStart * 1000),
      trimmedEndMs: Math.round(Math.max(0, dur - Math.min(dur, loopEnd)) * 1000),
    };
  }

  function songEntries(manifest, progress) {
    const songs = manifest?.songs;
    if (!songs || typeof songs !== 'object') return [];
    const chapters = Array.isArray(manifest.chapters) ? manifest.chapters : [];
    const finished = progress.current() >= chapters.length && chapters.length > 0;
    const list = [];
    if (songs.ending && songs.ending.file) {
      list.push({
        id: songs.ending.id || 'ending',
        kind: 'ending',
        title: songs.ending.title || 'Ending song',
        lockedTitle: 'Ending song',
        file: songs.ending.file,
        lyrics: songs.ending.lyrics || null,
        note: songs.ending.note || '',
        unlockAfter: null,
        unlocked: finished,
        lockLabel: 'Finish the story to unlock',
      });
    }
    if (Array.isArray(songs.extra)) {
      songs.extra.forEach((item, idx) => {
        if (!item?.file) return;
        const ua = typeof item.unlock_after === 'string' ? item.unlock_after : null;
        const chIdx = ua ? chapters.findIndex(c => c.id === ua) : -1;
        const unlocked = ua ? (chIdx >= 0 && progress.isComplete(chIdx)) : true;
        list.push({
          id: item.id || `extra-${idx}`,
          kind: 'extra',
          title: item.title || 'Bonus song',
          lockedTitle: 'Bonus song',
          file: item.file,
          lyrics: item.lyrics || null,
          note: item.note || '',
          unlockAfter: ua,
          unlocked,
          lockLabel: ua ? (chIdx >= 0 ? `Win Chapter ${chIdx + 1} to unlock` : 'Locked') : '',
        });
      });
    }
    return list;
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const total = Math.floor(sec);
    const m = Math.floor(total / 60), s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function musicPref() {
    const p = window.FFSound?.prefs?.();
    return Number.isFinite(p?.music) ? Math.min(1, Math.max(0, p.music)) : 0.45;
  }

  function mapThemeGain(spec) {
    if (!soundOn) return 0;
    const v = musicPref();
    const baseGain = Number.isFinite(spec?.volume) && spec.volume > 0 ? Math.min(1, spec.volume) : 0.55;
    return v * v * baseGain;
  }

  function songAudioVolume() {
    if (!soundOn) return 0;
    const v = musicPref();
    return Math.min(1, Math.max(0, v * 1.45));
  }

  function loadLyrics(storyId, rel) {
    if (!rel) return Promise.resolve([]);
    const url = storyURL(storyId, rel);
    if (!lyricsCache.has(url)) {
      lyricsCache.set(url, fetch(url, { credentials: 'same-origin' })
        .then(r => (r.ok ? r.text() : ''))
        .then(text => parseVTT(text))
        .catch(() => []));
    }
    return lyricsCache.get(url);
  }

  function ensureMapAudioCtx() {
    if (!gestureSeen) return null;
    if (mapAudioCtx) {
      if (mapAudioCtx.state === 'suspended' && !document.hidden) mapAudioCtx.resume().catch(() => {});
      return mapAudioCtx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { mapAudioCtx = new AC(); } catch { mapAudioCtx = null; }
    return mapAudioCtx;
  }

  function loadMapBuffer(url) {
    if (!mapAudioCtx) return Promise.resolve(null);
    if (!mapBuffers.has(url)) {
      const ctxRef = mapAudioCtx;
      mapBuffers.set(url, fetch(url, { credentials: 'same-origin' })
        .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then(data => new Promise((resolve, reject) => ctxRef.decodeAudioData(data, resolve, reject)))
        .catch(() => { mapBuffers.delete(url); return null; }));
    }
    return mapBuffers.get(url);
  }

  function stopMapMusic(fade = 0.45) {
    mapMusicReq += 1;
    if (!mapMusic) return;
    const old = mapMusic;
    mapMusic = null;
    if (!mapAudioCtx) return;
    const t = mapAudioCtx.currentTime;
    try {
      old.gain.gain.cancelScheduledValues(t);
      old.gain.gain.setValueAtTime(old.gain.gain.value, t);
      old.gain.gain.linearRampToValueAtTime(0, t + fade);
    } catch { /* closed */ }
    window.setTimeout(() => {
      try { old.src.stop(); } catch { /* ended */ }
      try { old.src.disconnect(); old.gain.disconnect(); } catch { /* detached */ }
    }, Math.round(fade * 1000) + 60);
  }

  function wantsMapMusic() {
    if (!active || active.mod || layer.hidden || scenePlayer || creditsPlayer || mapSongPlayer) return null;
    const spec = active.manifest?.songs?.map;
    if (!spec?.file || !soundOn || musicPref() <= 0) return null;
    return { id: active.id, spec, url: storyURL(active.id, spec.file) };
  }

  async function syncMapMusic() {
    const want = wantsMapMusic();
    if (!want) { stopMapMusic(0.45); return; }
    if (!gestureSeen) return;
    const ctxRef = ensureMapAudioCtx();
    if (!ctxRef) return;
    if (mapMusic && mapMusic.url === want.url) {
      const t = ctxRef.currentTime;
      const g = mapThemeGain(want.spec);
      mapMusic.gain.gain.cancelScheduledValues(t);
      mapMusic.gain.gain.setTargetAtTime(g, t, 0.12);
      return;
    }
    stopMapMusic(0.4);
    const req = ++mapMusicReq;
    const buf = await loadMapBuffer(want.url);
    if (req !== mapMusicReq || !buf || !wantsMapMusic() || wantsMapMusic().url !== want.url) return;
    const bounds = trimLoopBounds(buf, want.spec);
    const gain = ctxRef.createGain();
    gain.gain.value = 0;
    gain.connect(ctxRef.destination);
    const src = ctxRef.createBufferSource();
    src.buffer = buf;
    src.loop = want.spec.loop !== false;
    src.loopStart = bounds.loopStart;
    src.loopEnd = bounds.loopEnd;
    src.connect(gain);
    const startAt = ctxRef.currentTime + 0.03;
    src.start(startAt, bounds.loopStart);
    const target = mapThemeGain(want.spec);
    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(target, startAt + 1.2);
    mapMusic = {
      url: want.url,
      file: want.spec.file,
      title: want.spec.title || '',
      spec: want.spec,
      gain,
      src,
      bounds,
      duration: buf.duration,
      startedAt: startAt,
      playing: true,
    };
  }

  function noteGesture() {
    const was = gestureSeen;
    gestureSeen = true;
    if (mapAudioCtx && mapAudioCtx.state === 'suspended' && !document.hidden) mapAudioCtx.resume().catch(() => {});
    if (!was || (wantsMapMusic() && !mapMusic)) syncMapMusic();
  }
  for (const type of ['pointerdown', 'keydown', 'touchend']) {
    window.addEventListener(type, noteGesture, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (!mapAudioCtx) return;
    if (document.hidden) mapAudioCtx.suspend().catch(() => {});
    else mapAudioCtx.resume().catch(() => {});
  });
  document.addEventListener('ff:story-sound', () => {
    const headBtn = layer.querySelector('.story-head [data-act="sound"]');
    if (headBtn) {
      headBtn.innerHTML = soundBtnHtml(soundOn, soundOn ? 'Sound on' : 'Sound off');
      headBtn.setAttribute('aria-pressed', String(soundOn));
    }
    syncMapMusic();
    mapSongPlayer?.syncSound?.();
    creditsPlayer?.syncSound?.();
  });

  // Shared song + line-by-line caption playback session (used by both credits screen and map songs list).
  function createSongSession(storyId, song, { onUpdate, onEnded }) {
    const url = storyURL(storyId, song.file);
    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.volume = songAudioVolume();
    let cues = [];
    let playing = true;
    let stopped = false;
    let virtualTime = 0;
    let lastTick = performance.now();
    let audioPlaying = false;
    let timer = 0;

    const estDuration = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) return audio.duration;
      if (cues.length) return cues[cues.length - 1].end + 3;
      return 180;
    };

    const currentTime = () => (soundOn && audioPlaying && Number.isFinite(audio.currentTime) ? audio.currentTime : virtualTime);

    const emit = () => {
      const t = currentTime();
      const dur = estDuration();
      const cue = activeCueAt(cues, t);
      onUpdate({
        t,
        duration: dur,
        progress: dur > 0 ? Math.min(1, Math.max(0, t / dur)) : 0,
        playing,
        cue,
        cuesLoaded: cues.length > 0,
      });
    };

    const tryStartAudio = () => {
      if (stopped || !playing || !soundOn || songAudioVolume() <= 0) return;
      audio.volume = songAudioVolume();
      if (Number.isFinite(virtualTime) && Math.abs((audio.currentTime || 0) - virtualTime) > 0.6) {
        try { audio.currentTime = virtualTime; } catch { /* metadata pending */ }
      }
      audio.play().then(() => {
        if (stopped || !playing || !soundOn) { audio.pause(); return; }
        audioPlaying = true;
      }).catch(() => { audioPlaying = false; });
    };

    audio.addEventListener('ended', () => {
      audioPlaying = false;
      playing = false;
      virtualTime = estDuration();
      emit();
      onEnded?.();
    });

    const tick = () => {
      if (stopped) return;
      const now = performance.now();
      const dt = Math.min(0.5, Math.max(0, (now - lastTick) / 1000));
      lastTick = now;
      if (playing) {
        if (soundOn && audioPlaying && !audio.paused) {
          virtualTime = audio.currentTime;
        } else {
          virtualTime += dt;
          if (virtualTime >= estDuration()) {
            virtualTime = estDuration();
            playing = false;
            emit();
            onEnded?.();
            return;
          }
        }
      }
      emit();
      timer = window.setTimeout(tick, 100);
    };

    loadLyrics(storyId, song.lyrics).then(loaded => {
      if (stopped) return;
      cues = loaded;
      emit();
    });

    tryStartAudio();
    emit();
    timer = window.setTimeout(tick, 100);

    return {
      song,
      getState: () => {
        const t = currentTime();
        const cue = activeCueAt(cues, t);
        return { id: song.id || 'ending', title: song.title, playing, currentTime: t, duration: estDuration(), cueIndex: cue.index, cueText: cue.current || cue.next };
      },
      togglePlay: () => {
        if (stopped) return;
        playing = !playing;
        lastTick = performance.now();
        if (playing) tryStartAudio();
        else { audio.pause(); audioPlaying = false; }
        emit();
      },
      seek: frac => {
        if (stopped) return;
        const target = Math.max(0, Math.min(estDuration(), frac * estDuration()));
        virtualTime = target;
        try { audio.currentTime = target; } catch { /* not seekable yet */ }
        lastTick = performance.now();
        emit();
      },
      syncSound: () => {
        if (stopped) return;
        const vol = songAudioVolume();
        audio.volume = vol;
        if (!soundOn || vol <= 0) {
          if (!audio.paused) { virtualTime = audio.currentTime || virtualTime; audio.pause(); }
          audioPlaying = false;
        } else if (playing) {
          tryStartAudio();
        }
        emit();
      },
      stop: () => {
        if (stopped) return;
        stopped = true;
        playing = false;
        audioPlaying = false;
        window.clearTimeout(timer);
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      },
    };
  }

  function stopMapSong({ resumeMap = true } = {}) {
    if (!mapSongPlayer) return;
    const old = mapSongPlayer;
    mapSongPlayer = null;
    old.stop();
    updateSongsUI();
    if (resumeMap) syncMapMusic();
  }

  function stopCredits() {
    if (creditsPlayer) creditsPlayer.close('exit');
  }

  // --- Manifests -----------------------------------------------------------------------------
  const manifests = new Map();   // id -> Promise<manifest | null>
  function loadManifest(id, { force = false } = {}) {
    const avail = window.FFGame?.availableStories?.();
    if (!force) {
      if (Array.isArray(avail) && !avail.includes(id)) return Promise.resolve(null);
      if (avail === null && id === 'fourteenth') return Promise.resolve(null);
    }
    if (!manifests.has(id)) {
      manifests.set(id, (async () => {
        try {
          const res = await fetch(storyURL(id, 'manifest.json'), { cache: 'no-cache', credentials: 'same-origin', redirect: 'error' });
          if (!res.ok) return null;
          const m = await res.json();
          const ok = m && m.version === 1 && Array.isArray(m.chapters) && m.chapters.length >= MIN_CHAPTERS && m.chapters.length <= MAX_CHAPTERS;
          if (ok) chapterCounts.set(id, m.chapters.length);
          return ok ? m : null;
        } catch { return null; }
      })());
    }
    return manifests.get(id);
  }

  function cleanStoryTagline(tagline) {
    return String(tagline || '').replace(/\s+(?:[A-Z][a-z-]+|\d+)\s+chapters?\.?\s*$/i, '').trim();
  }

  function ensureCardCover(card) {
    const cover = card?.dataset?.cover;
    const img = card?.querySelector('.book-art');
    if (!cover || !img || img.dataset.coverTried) return;
    img.dataset.coverTried = '1';
    img.addEventListener('load', () => {
      img.hidden = false;
      card.classList.remove('is-cover-missing');
    }, { once: true });
    img.addEventListener('error', () => {
      img.hidden = true;
      card.classList.add('is-cover-missing');
    }, { once: true });
    img.loading = 'eager';   // a hidden lazy image never loads
    img.src = versioned(new URL(cover, base).href);
  }

  async function decorateModeCards() {
    const lastId = readStore('ff-story-last');
    let currentId = null;
    for (const story of STORIES) {
      const card = document.querySelector(`#mode-grid [data-story="${story.id}"]`);
      if (!card) continue;
      const m = await loadManifest(story.id);
      const status = card.querySelector('[data-story-status]');
      const cue = card.querySelector('[data-story-cue]');
      const pips = card.querySelector('[data-story-pips]');
      const n = chaptersOf(story.id);
      card.classList.toggle('is-soon', !m);
      card.classList.toggle('is-unavailable', !m);
      if (!m) {
        if (pips) pips.innerHTML = Array.from({ length: n }, () => '<span class="chapter-pip"></span>').join('');
        if (status) status.textContent = `${n} chapters`;
        if (cue) cue.textContent = 'Coming soon';
        continue;
      }
      if (card.dataset.cover) ensureCardCover(card);
      const titleEl = card.querySelector('[data-story-title]');
      if (titleEl) titleEl.textContent = m.title || story.label;
      const descEl = card.querySelector('[data-story-desc]');
      const cleaned = cleanStoryTagline(m.tagline);
      if (descEl && cleaned) descEl.textContent = cleaned;
      const done = progressOf(story.id).completed.length;
      const finished = done >= n;
      if (done > 0 && !finished && (!currentId || story.id === lastId)) currentId = story.id;
      if (status) {
        status.textContent = finished
          ? `Finished · ${n} of ${n}`
          : done ? `Chapter ${done + 1} of ${n}` : `${n} chapters`;
      }
      if (cue) {
        cue.textContent = finished ? 'Revisit' : done > 0 ? 'Continue' : 'Open';
      }
      const pct = Math.round((Math.min(done, n) / Math.max(1, n)) * 100);
      if (pips) {
        pips.innerHTML = Array.from({ length: n }, (_, idx) => {
          const cls = idx < done ? 'is-done' : (idx === done && done > 0 && !finished ? 'is-current' : '');
          return `<span class="chapter-pip ${cls}"></span>`;
        }).join('');
      }
      card.dataset.progressPct = String(pct);
      card.classList.toggle('is-finished', finished);
      card.classList.toggle('state-complete', finished);
      card.classList.toggle('is-started', done > 0);
      card.classList.toggle('state-active', done > 0 && !finished);
    }
    for (const story of STORIES) {
      const card = document.querySelector(`#mode-grid [data-story="${story.id}"]`);
      if (!card) continue;
      const isCur = story.id === currentId;
      const done = progressOf(story.id).completed.length, n = chaptersOf(story.id);
      const finished = done >= n && !card.classList.contains('is-soon');
      card.classList.toggle('is-current', isCur);
      card.classList.toggle('state-current', isCur);
      const rib = card.querySelector('[data-story-ribbon]');
      if (rib) {
        if (isCur) {
          rib.hidden = false;
          rib.className = 'book-ribbon is-current';
          rib.textContent = `Chapter ${done + 1} of ${n}`;
        } else if (finished) {
          rib.hidden = false;
          rib.className = 'book-ribbon is-done';
          rib.textContent = 'Completed';
        } else if (done > 0 && !card.classList.contains('is-soon')) {
          rib.hidden = false;
          rib.className = 'book-ribbon is-active';
          rib.textContent = `Chapter ${done + 1} of ${n}`;
        } else {
          rib.hidden = true;
        }
      }
    }
    document.dispatchEvent(new CustomEvent('ff:story-progress', { detail: { summary: storySummary() } }));
  }

  // --- Layer state -----------------------------------------------------------------------------
  let active = null;   // {id, manifest, progress, module, mod, styleEl}
  let scenePlayer = null;

  function openLayer(id) {
    layer.hidden = false;
    layer.dataset.story = id;
    document.body.classList.add('story-open');
    window.FFGame?.setBoardCovered?.(true);
  }
  function closeLayer() {
    layer.hidden = true;
    layer.innerHTML = '';
    delete layer.dataset.story;
    document.body.classList.remove('story-open');
    window.FFGame?.setBoardCovered?.(false);
  }
  function renderLoading(title = 'Loading…') {
    layer.innerHTML = `<div class="story-loading" role="status" aria-live="polite"><div class="story-loading-card"><p class="story-loading-eyebrow">Preparing chapter</p><h2>${escape(title)}</h2><p class="story-loading-sub">Setting the board and rolling initiative…</p></div></div>`;
  }

  function ensureStyle(id, manifest) {
    if (!manifest.style) return;
    const href = storyURL(id, manifest.style);
    if (document.querySelector(`link[data-story-style="${id}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.storyStyle = id;
    document.head.appendChild(link);
  }

  async function enterStory(id) {
    const story = STORIES.find(s => s.id === id);
    if (!story) { window.FFGame?.openStartScreen('mode'); return; }   // retired or unknown: stay on the picker
    writeStore('ff-story-last', id);
    stopScene();
    stopCredits();
    stopMapSong({ resumeMap: false });
    stopMapMusic(0.3);
    await unmountModule();
    openLayer(id);
    renderLoading(story.title || 'Loading story…');
    const manifest = await loadManifest(id);
    if (!manifest) { renderSoon(story); return; }
    ensureStyle(id, manifest);
    active = { id, manifest, progress: progressAPI(id), mod: null };
    if (manifest.module) {
      try {
        active.mod = await import(storyURL(id, manifest.module));
      } catch (err) {
        renderError(`This story's module could not be loaded (${err?.message || err}).`);
        return;
      }
      mountModule();
      return;
    }
    const seenPrologue = active.progress.getData('prologue_seen');
    if (manifest.prologue && !seenPrologue && !active.progress.completed().length) {
      await playScene(manifest.prologue, { label: 'Prologue' });
      if (!active || active.id !== id) return;
      active.progress.setData('prologue_seen', true);
    }
    renderMap();
  }

  function exitStory() {
    stopScene();
    stopCredits();
    stopMapSong({ resumeMap: false });
    stopMapMusic(0.4);
    const leaving = active;
    active = null;
    Promise.resolve(leaving?.mod ? safeUnmount(leaving) : null).finally(() => {
      closeLayer();
      window.FFGame?.openStartScreen('mode');
      decorateModeCards();
    });
  }

  // --- Story modules ----------------------------------------------------------------------------
  function bridgeFor(story) {
    return {
      id: story.id,
      manifest: story.manifest,
      url: rel => storyURL(story.id, rel),
      progress: story.progress,
      sound,
      startLevel: opts => startLevel(opts),
      battle: () => window.FFGame?.battle() || null,
      returnToBattle: () => returnToBattle(),
      exitStory: () => exitStory(),
      playScene: (scene, options) => playScene(scene, options),
      level: (encounter, preset) => window.FFGame?.level(encounter, preset) || null,
    };
  }
  function mountModule() {
    layer.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'story-module';
    layer.appendChild(container);
    try {
      active.mod.mount(container, bridgeFor(active));
    } catch (err) {
      renderError(`This story could not start (${err?.message || err}).`);
    }
  }
  async function safeUnmount(story) {
    try { await story.mod?.unmount?.(); } catch { /* a story's own cleanup must not trap the player */ }
  }
  async function unmountModule() {
    if (active?.mod) await safeUnmount(active);
  }

  // --- Fights -------------------------------------------------------------------------------------
  async function startLevel(opts = {}) {
    if (!active || !window.FFGame?.ready()) return false;
    const chapter = Number.isInteger(opts.chapter) ? opts.chapter : null;
    const level = window.FFGame.level(opts.encounter, opts.preset);
    if (!level) { renderError(`Unknown level ${opts.encounter}/${opts.preset}.`); return false; }
    const run = {
      story: active.id, chapter, encounter: opts.encounter, preset: opts.preset,
      hero_level: Number.isInteger(opts.hero_level) ? opts.hero_level : null,
      seed: Number.isInteger(opts.seed) ? opts.seed : null,
      title: typeof opts.title === 'string' ? opts.title.slice(0, 80) : null,
    };
    stopScene();
    stopCredits();
    stopMapSong({ resumeMap: false });
    stopMapMusic(0.35);
    if (active.mod) await safeUnmount(active);
    const story = active;
    openLayer(story.id);
    renderLoading(run.title || story.manifest?.title || 'Loading chapter…');
    const ok = await window.FFGame.launchStory(run);
    if (ok) {
      layer.hidden = true;
      document.body.classList.remove('story-open');
      window.FFGame?.setBoardCovered?.(false);
    } else if (active === story) {
      // The error banner explains; the player gets the story back.
      openLayer(story.id);
      if (story.mod) mountModule(); else renderMap();
    }
    return ok;
  }

  function returnToBattle() {
    if (!window.FFGame?.battle()) return false;
    stopScene();
    stopCredits();
    stopMapSong({ resumeMap: false });
    stopMapMusic(0.35);
    const story = active;
    Promise.resolve(story?.mod ? safeUnmount(story) : null).finally(() => {
      window.FFGame.closeStartScreen();
      layer.hidden = true;
      document.body.classList.remove('story-open');
      window.FFGame?.setBoardCovered?.(false);
    });
    return true;
  }

  // From the HUD's "Story map" button mid-battle, or after a fight.
  async function showMap(id, result = null) {
    const storyId = id || active?.id || window.FFGame?.storyRun()?.story;
    if (!storyId) return;
    if (listed(storyId)) {
      openLayer(storyId);
      if (!active || active.id !== storyId) {
        const meta = STORIES.find(s => s.id === storyId);
        renderLoading(meta?.title || 'Loading story…');
      }
    }
    window.FFGame?.openStartScreen('mode');
    if (!listed(storyId)) { closeLayer(); return; }   // a retired or unknown story: back to the mode picker
    if (!active || active.id !== storyId) {
      const manifest = await loadManifest(storyId);
      if (!manifest) { closeLayer(); return; }
      ensureStyle(storyId, manifest);
      active = { id: storyId, manifest, progress: progressAPI(storyId), mod: null };
      if (manifest.module) {
        try { active.mod = await import(storyURL(storyId, manifest.module)); } catch { active.mod = null; }
      }
    }
    openLayer(storyId);
    if (active.mod) {
      mountModule();
      if (result) { try { active.mod.onBattleEnd?.(result); } catch { /* the module redraws itself */ } }
      return;
    }
    if (result?.outcome === 'win' && Number.isInteger(result.chapter)) await afterWin(result.chapter);
    else renderMap();
  }

  // A won story fight counts at once (a reload before "Continue" keeps it).
  document.addEventListener('ff:finished', e => {
    const run = e.detail?.story;
    if (run && listed(run.story) && e.detail.outcome === 'win' && Number.isInteger(run.chapter)) progressAPI(run.story).complete(run.chapter);
  });
  $('story-continue-button').addEventListener('click', () => {
    const b = window.FFGame?.battle();
    if (b) showMap(b.story, { outcome: b.outcome, chapter: b.chapter, encounter: b.encounter, preset: b.preset });
  });
  $('story-map-button').addEventListener('click', () => {
    const b = window.FFGame?.battle();
    if (b) showMap(b.story, { outcome: b.outcome, chapter: b.chapter, encounter: b.encounter, preset: b.preset });
  });
  $('story-retry-button').addEventListener('click', () => window.FFGame?.retryStory());

  // --- The default renderer: cards, map, chapter panel ------------------------------------------
  function header(m, extra = '') {
    const ai = window.FFGame?.getMonsterAi?.() || 'tactical';
    return `<header class="story-head">
      <div class="story-head-title"><span class="eyebrow">${escape(STORIES.find(s => s.id === active?.id)?.label || 'STORY')}</span>
        <h1>${escape(m.title)}</h1>${m.subtitle ? `<p>${escape(m.subtitle)}</p>` : ''}</div>
      <div class="story-head-actions">${extra}
        <select class="hud-select" data-act="monster-ai" aria-label="Monster AI difficulty">
          <option value="native"${ai === 'native' ? ' selected' : ''}>AI: Easy (shows stats)</option>
          <option value="tactical"${ai === 'tactical' ? ' selected' : ''}>AI: Medium (shows stats)</option>
          <option value="tactical_preview"${ai === 'tactical_preview' ? ' selected' : ''}>AI: Hard (hides stats)</option>
        </select>
        <button type="button" class="button quiet" data-act="sound" aria-pressed="${soundOn}">${soundBtnHtml(soundOn, soundOn ? 'Sound on' : 'Sound off')}</button>
        <button type="button" class="button quiet" data-act="exit">${svgIco('ico-arrow-left', 'ico ico-xs')}<span>Home</span></button>
      </div></header>`;
  }

  function renderSoon(story) {
    active = null;
    layer.innerHTML = `<div class="story-card story-soon">
      <span class="eyebrow">${escape(story.label.toUpperCase())}</span>
      <h1>Coming soon</h1>
      <p>This story is still being written. Practice is open, and the other stories may be ready.</p>
      <button type="button" class="button primary" data-act="exit">← Back to the modes</button></div>`;
    layer.querySelector('[data-act="exit"]').focus();
  }
  function renderError(message) {
    layer.innerHTML = `<div class="story-card story-soon"><span class="eyebrow">STORY</span><h1>Something went wrong</h1>
      <p>${escape(message)}</p><button type="button" class="button primary" data-act="exit">← Back to the modes</button></div>`;
  }

  const partyNames = level => (level?.party || []).map(h => h.name || h.content).filter(Boolean);
  const clamp01 = v => Math.min(1, Math.max(0, Number(v) || 0));

  function renderMap({ selected = null, moveFrom = null } = {}) {
    if (!active) return;
    const m = active.manifest, prog = active.progress;
    const current = prog.current(), CHAPTERS = m.chapters.length;
    const done = current >= CHAPTERS;
    const pick = selected ?? Math.min(current, CHAPTERS - 1);
    const map = m.map || {};
    const nodes = m.chapters.map(c => (Array.isArray(c.node) ? c.node.map(clamp01) : [0.5, 0.5]));
    const route = Array.isArray(map.route) && map.route.length > 1 ? map.route.map(p => p.map(clamp01)) : nodes;
    const battle = window.FFGame?.battle();
    layer.innerHTML = `${header(m, battle && battle.phase !== 'finished' && battle.story === active.id ? `<button type="button" class="button primary" data-act="battle">${svgIco('ico-swords')}<span>Back to the battle</span></button>` : '')}
      <div class="story-body">
        <div class="story-map-wrap"><div class="story-map" id="story-map">
          ${map.image ? `<img class="story-map-img" src="${escape(storyURL(active.id, map.image))}" alt="${escape(map.alt || 'The world map')}" draggable="false">` : ''}
          <svg class="story-route" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
            <polyline class="route-all" points="${route.map(p => `${p[0] * 1000},${p[1] * 1000}`).join(' ')}"/>
          </svg>
          ${m.chapters.map((c, i) => {
            const state = prog.isComplete(i) ? 'done' : prog.isUnlocked(i) ? 'open' : 'locked';
            return `<button type="button" class="story-node is-${state}${i === pick ? ' is-selected' : ''}" data-chapter="${i}" ${state === 'locked' ? 'aria-disabled="true"' : ''}
              aria-label="Chapter ${i + 1}: ${escape(c.title)}${state === 'locked' ? ' (locked)' : state === 'done' ? ' (won)' : ''}"><span>${state === 'done' ? '✓' : i + 1}</span>
              <em class="story-node-label">${escape(c.place || c.title)}</em></button>`;
          }).join('')}
          <span class="story-marker" id="story-marker" aria-hidden="true"></span>
        </div></div>
        <aside class="story-panel" id="story-panel"></aside>
      </div>`;
    const mapEl = $('story-map');
    if (map.width > 0 && map.height > 0) {
      mapEl.style.setProperty('--map-ratio', `${map.width} / ${map.height}`);
      mapEl.style.setProperty('--map-r', String(map.width / map.height));
    }
    for (const btn of mapEl.querySelectorAll('.story-node')) {
      const [x, y] = nodes[Number(btn.dataset.chapter)];
      btn.style.setProperty('--x', String(x));
      btn.style.setProperty('--y', String(y));
    }
    const marker = $('story-marker');
    const at = Math.min(done ? CHAPTERS - 1 : current, CHAPTERS - 1);
    const placeMarker = i => { marker.style.setProperty('--x', String(nodes[i][0])); marker.style.setProperty('--y', String(nodes[i][1])); };
    if (moveFrom !== null && moveFrom !== at && !reducedMotion()) {
      placeMarker(moveFrom);
      marker.classList.add('is-moving');
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => placeMarker(at)));
    } else {
      placeMarker(at);
    }
    renderPanel(pick);
    syncMapMusic();
  }

  function songsSectionHTML(m, prog) {
    const entries = songEntries(m, prog);
    const mapSong = m.songs?.map;
    if (!entries.length && !mapSong) return '';
    const activeId = mapSongPlayer?.song?.id || null;
    const rows = entries.map(entry => {
      if (!entry.unlocked) {
        return `<li class="story-song-row is-locked" data-song-id="${escape(entry.id)}" data-song-locked="true">
          <div class="story-song-meta">
            <span class="story-song-name">${svgIco('ico-lock', 'ico ico-xs')} <span>${escape(entry.lockedTitle)}</span></span>
            <small class="story-song-hint">${escape(entry.lockLabel)}</small>
          </div>
          <button type="button" class="button quiet story-song-btn" disabled aria-disabled="true">Locked</button>
        </li>`;
      }
      const isPlaying = activeId === entry.id;
      return `<li class="story-song-row${isPlaying ? ' is-playing' : ''}" data-song-id="${escape(entry.id)}" data-song-locked="false">
        <div class="story-song-meta">
          <span class="story-song-name">${svgIco('ico-music', 'ico ico-xs')} <span>${escape(entry.title)}</span></span>
          <small class="story-song-hint">${entry.kind === 'ending' ? 'Ending song' : 'Bonus song'}</small>
        </div>
        <div class="story-song-actions">
          <button type="button" class="button quiet story-song-btn" data-act="song-toggle" data-song-id="${escape(entry.id)}" aria-pressed="${isPlaying}">${svgIco(isPlaying ? 'ico-stop' : 'ico-play', 'ico ico-xs')}<span>${isPlaying ? 'Stop' : 'Play'}</span></button>
          ${entry.kind === 'ending' ? `<button type="button" class="button quiet story-song-btn" data-act="song-credits" data-song-id="${escape(entry.id)}">${svgIco('ico-play', 'ico ico-xs')}<span>Credits</span></button>` : ''}
        </div>
      </li>`;
    }).join('');
    return `<section class="story-songs" id="story-songs" aria-label="Campaign songs">
      <div class="story-songs-head">
        <span class="eyebrow">SONGS</span>
        ${mapSong?.title ? `<span class="story-map-theme-tag">${svgIco('ico-music', 'ico ico-xs')} Map theme: ${escape(mapSong.title)}</span>` : ''}
      </div>
      ${rows ? `<ul class="story-song-list">${rows}</ul>` : ''}
      <div class="story-song-player" id="story-song-player" ${activeId ? '' : 'hidden'}>
        <div class="story-song-player-head">
          <strong class="story-song-now" id="story-song-now">${escape(mapSongPlayer?.song?.title || '')}</strong>
          <span class="story-song-time" id="story-song-time">0:00 / 0:00</span>
        </div>
        <div class="story-song-caption" id="story-song-caption" aria-live="polite">
          <p class="song-caption-cur" id="song-caption-cur"></p>
          <p class="song-caption-next" id="song-caption-next"></p>
        </div>
        <div class="story-song-bar" id="story-song-bar" role="presentation"><span class="story-song-fill" id="story-song-fill"></span></div>
      </div>
    </section>`;
  }

  function updateSongsUI(snap = null) {
    if (!active) return;
    const activeId = mapSongPlayer?.song?.id || null;
    for (const row of layer.querySelectorAll('.story-song-row[data-song-id]')) {
      const playing = row.dataset.songId === activeId;
      row.classList.toggle('is-playing', playing);
      const btn = row.querySelector('[data-act="song-toggle"]');
      if (btn) {
        btn.innerHTML = `${svgIco(playing ? 'ico-stop' : 'ico-play', 'ico ico-xs')}<span>${playing ? 'Stop' : 'Play'}</span>`;
        btn.setAttribute('aria-pressed', String(playing));
      }
    }
    const box = $('story-song-player');
    if (!box) return;
    box.hidden = !activeId;
    if (!activeId) return;
    const nowEl = $('story-song-now');
    if (nowEl) nowEl.textContent = `♪ ${mapSongPlayer.song.title}`;
    if (snap) {
      const timeEl = $('story-song-time');
      if (timeEl) timeEl.textContent = `${formatTime(snap.t)} / ${formatTime(snap.duration)}`;
      const curEl = $('song-caption-cur');
      const nextEl = $('song-caption-next');
      if (curEl) curEl.textContent = snap.cue.current || (snap.cue.prev ? '…' : (snap.cuesLoaded ? '♪' : ''));
      if (nextEl) nextEl.textContent = snap.cue.next || '';
      const fill = $('story-song-fill');
      if (fill) fill.style.setProperty('--song-p', `${(snap.progress * 100).toFixed(2)}%`);
    }
  }

  function toggleMapSong(songId) {
    if (!active) return;
    if (mapSongPlayer && mapSongPlayer.song.id === songId) {
      stopMapSong({ resumeMap: true });
      return;
    }
    const entry = songEntries(active.manifest, active.progress).find(e => e.id === songId);
    if (!entry || !entry.unlocked) return;
    stopMapSong({ resumeMap: false });
    stopMapMusic(0.35);
    mapSongPlayer = createSongSession(active.id, entry, {
      onUpdate: snap => updateSongsUI(snap),
      onEnded: () => stopMapSong({ resumeMap: true }),
    });
    updateSongsUI();
  }

  function renderPanel(i) {
    const m = active.manifest, prog = active.progress, c = m.chapters[i], CHAPTERS = m.chapters.length;
    const panel = $('story-panel');
    if (!panel || !c) return;
    for (const n of layer.querySelectorAll('.story-node')) n.classList.toggle('is-selected', Number(n.dataset.chapter) === i);
    const unlocked = prog.isUnlocked(i), won = prog.isComplete(i);
    const level = window.FFGame?.level(c.encounter, c.preset);
    const party = partyNames(level);
    const finished = prog.current() >= CHAPTERS;
    panel.innerHTML = `<span class="eyebrow">CHAPTER ${i + 1} OF ${CHAPTERS}${won ? ' · WON' : ''}</span>
      <h2>${escape(c.title)}</h2>
      ${c.place ? `<p class="story-place">${escape(c.place)}</p>` : ''}
      ${unlocked ? `<p class="story-blurb">${escape(c.blurb || '')}</p>
        ${party.length ? `<p class="story-party"><b>Party:</b> ${escape(party.join(', '))}${c.hero_level ? ` · level ${escape(c.hero_level)}` : level?.hero_level ? ` · level ${escape(level.hero_level)}` : ''}</p>` : ''}
        <div class="story-panel-actions">
          <button type="button" class="button primary" data-act="play" data-chapter="${i}">${svgIco('ico-swords')}<span>${won ? 'Play this chapter again' : 'Begin the chapter'}</span></button>
          ${c.before ? `<button type="button" class="button quiet" data-act="scene" data-scene="${escape(c.before)}">${svgIco('ico-play', 'ico ico-xs')}<span>Opening scene</span></button>` : ''}
          ${won && c.after ? `<button type="button" class="button quiet" data-act="scene" data-scene="${escape(c.after)}">${svgIco('ico-play', 'ico ico-xs')}<span>Closing scene</span></button>` : ''}
        </div>`
      : '<p class="story-blurb story-locked">Win the chapter before this one to open it.</p>'}
      <div class="story-panel-foot">
        ${m.prologue ? `<button type="button" class="button quiet" data-act="scene" data-scene="${escape(m.prologue)}">${svgIco('ico-play', 'ico ico-xs')}<span>Prologue</span></button>` : ''}
        ${finished && m.epilogue ? `<button type="button" class="button quiet" data-act="scene" data-scene="${escape(m.epilogue)}">${svgIco('ico-play', 'ico ico-xs')}<span>The ending</span></button>` : ''}
        <button type="button" class="button quiet danger" data-act="reset">Reset progress</button>
      </div>
      ${finished ? `<p class="story-the-end">${escape(m.ending_note || 'The story is complete. Every chapter stays open.')}</p>` : ''}
      ${songsSectionHTML(m, prog)}`;
    if (mapSongPlayer) updateSongsUI();
  }

  async function beginChapter(i) {
    const c = active?.manifest.chapters[i];
    if (!c || !active.progress.isUnlocked(i)) return;
    const story = active;
    if (c.before) {
      const finishedScene = await playScene(c.before, { label: `Chapter ${i + 1}` });
      if (active !== story || finishedScene === 'exit') return;
    }
    await startLevel({ encounter: c.encounter, preset: c.preset, hero_level: c.hero_level, seed: c.seed, title: c.title, chapter: i });
  }

  async function afterWin(i) {
    const m = active.manifest, c = m.chapters[i], CHAPTERS = m.chapters.length;
    const story = active;
    let playedCredits = false;
    if (c?.after) await playScene(c.after, { label: `Chapter ${i + 1}` });
    if (active !== story) return;
    if (i === CHAPTERS - 1) {
      if (m.epilogue) {
        await playScene(m.epilogue, { label: 'Epilogue' });
        if (active !== story) return;
      }
      if (m.songs?.ending?.file) {
        playedCredits = true;
        await playCredits(m.songs.ending);
        if (active !== story) return;
      }
    }
    renderMap({ moveFrom: i, selected: Math.min(i + 1, CHAPTERS - 1) });
    if (playedCredits) focusMapFallback();
  }

  function focusMapFallback() {
    for (const sel of ['[data-act="song-credits"]:not([disabled])', '.story-node.is-selected', '.story-panel button:not([disabled])', '.story-head button:not([disabled])']) {
      const target = layer.querySelector(sel);
      if (target) { target.focus?.({ preventScroll: true }); return; }
    }
  }

  function playCredits(song, { trigger = null } = {}) {
    stopScene();
    stopCredits();
    stopMapSong({ resumeMap: false });
    stopMapMusic(0.4);
    if (!active || !song?.file) return Promise.resolve('exit');
    const story = active;
    const m = story.manifest;
    const opener = (trigger instanceof HTMLElement ? trigger : document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const host = document.createElement('div');
    host.className = 'story-credits';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.setAttribute('aria-label', `${m.title}: ${song.title}`);
    host.innerHTML = `${m.map?.image ? `<img class="credits-backdrop" src="${escape(storyURL(story.id, m.map.image))}" alt="" aria-hidden="true">` : ''}
      <div class="credits-controls">
        <button type="button" class="button quiet" data-credits-act="sound" aria-pressed="${soundOn}">${svgIco(soundOn ? 'ico-sound-on' : 'ico-sound-off')}<span class="sr-only"> Sound</span></button>
        <button type="button" class="button quiet" data-credits-act="close"><span>Skip / Close</span>${svgIco('ico-close')}</button>
      </div>
      <div class="credits-inner">
        <header class="credits-header">
          <span class="eyebrow">${escape(STORIES.find(s => s.id === story.id)?.label || 'STORY')} · CREDITS</span>
          <h1>${escape(m.title)}</h1>
          <p class="credits-song-title">${escape(song.title)}</p>
          ${m.ending_note ? `<p class="credits-note">${escape(m.ending_note)}</p>` : ''}
        </header>
        <div class="credits-captions" aria-live="polite">
          <p class="credits-line credits-line-prev" id="credits-line-prev"></p>
          <p class="credits-line credits-line-cur" id="credits-line-cur"></p>
          <p class="credits-line credits-line-next" id="credits-line-next"></p>
        </div>
        <div class="credits-footer">
          <div class="credits-bar" id="credits-bar" role="presentation"><span class="credits-fill" id="credits-fill"></span></div>
          <div class="credits-transport">
            <button type="button" class="button quiet" data-credits-act="toggle" aria-pressed="true">${svgIco('ico-pause', 'ico ico-xs')}<span>Pause</span></button>
            <span class="credits-time" id="credits-time">0:00 / 0:00</span>
            <button type="button" class="button primary" data-credits-act="close">Return to map</button>
          </div>
          <p class="credits-attribution">Forests and Faeries · Original campaign song &amp; lyrics</p>
        </div>
      </div>`;
    layer.appendChild(host);

    // Make everything outside the credits dialog inert (walking up to <body> so ancestors of host stay interactive).
    const inerted = [];
    const setInert = el => {
      if (!el || el === host || el.contains(host) || !('inert' in el)) return;
      inerted.push([el, Boolean(el.inert)]);
      el.inert = true;
    };
    for (let cur = host; cur && cur !== document.body; cur = cur.parentElement) {
      const parent = cur.parentElement;
      if (!parent) break;
      for (const sibling of Array.from(parent.children || [])) {
        if (sibling !== cur) setInert(sibling);
      }
    }

    let closed = false;
    let endTimer = 0;
    let resolveCredits;
    const done = new Promise(resolve => { resolveCredits = resolve; });

    const prevEl = host.querySelector('#credits-line-prev');
    const curEl = host.querySelector('#credits-line-cur');
    const nextEl = host.querySelector('#credits-line-next');
    const fillEl = host.querySelector('#credits-fill');
    const timeEl = host.querySelector('#credits-time');
    const toggleBtn = host.querySelector('[data-credits-act="toggle"]');
    const soundBtn = host.querySelector('[data-credits-act="sound"]');

    const session = createSongSession(story.id, { ...song, id: song.id || 'ending' }, {
      onUpdate: snap => {
        if (closed) return;
        prevEl.textContent = snap.cue.prev || '';
        curEl.textContent = snap.cue.current || (snap.cue.prev ? '…' : '♪');
        nextEl.textContent = snap.cue.next || '';
        fillEl.style.setProperty('--song-p', `${(snap.progress * 100).toFixed(2)}%`);
        timeEl.textContent = `${formatTime(snap.t)} / ${formatTime(snap.duration)}`;
        toggleBtn.innerHTML = `${svgIco(snap.playing ? 'ico-pause' : 'ico-play', 'ico ico-xs')}<span>${snap.playing ? 'Pause' : 'Play'}</span>`;
        toggleBtn.setAttribute('aria-pressed', String(snap.playing));
      },
      onEnded: () => {
        if (closed) return;
        endTimer = window.setTimeout(() => close('done'), 1800);
      },
    });

    function focusables() {
      return Array.from(host.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(el => !el.hidden && el.offsetParent !== null);
    }

    function close(reason = 'close') {
      if (closed) return;
      closed = true;
      window.clearTimeout(endTimer);
      document.removeEventListener('keydown', onKey, true);
      session.stop();
      host.remove();
      for (const [el, prev] of inerted) { try { el.inert = prev; } catch { /* detached */ } }
      if (creditsPlayer === handle) creditsPlayer = null;
      syncMapMusic();
      if (reason !== 'exit' && active && !layer.hidden) {
        if (opener && opener.isConnected && layer.contains(opener) && !opener.disabled && !opener.closest('[hidden]')) {
          opener.focus({ preventScroll: true });
        } else {
          focusMapFallback();
        }
      }
      resolveCredits(reason);
    }

    function onKey(e) {
      if (closed) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close('skip'); }
      else if (e.key === 'Tab') {
        const list = focusables();
        if (!list.length) { e.preventDefault(); return; }
        const first = list[0], last = list[list.length - 1];
        const cur = document.activeElement;
        if (!host.contains(cur)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus({ preventScroll: true });
        } else if (e.shiftKey && cur === first) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && cur === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
      else if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); e.stopPropagation(); session.togglePlay(); }
    }

    host.addEventListener('click', e => {
      const bar = e.target.closest('#credits-bar');
      if (bar) {
        const rect = bar.getBoundingClientRect();
        if (rect.width > 0) session.seek((e.clientX - rect.left) / rect.width);
        return;
      }
      const btn = e.target.closest('[data-credits-act]');
      if (!btn) return;
      const act = btn.dataset.creditsAct;
      if (act === 'close') close('skip');
      else if (act === 'toggle') session.togglePlay();
      else if (act === 'sound') sound.set(!soundOn);
    });

    document.addEventListener('keydown', onKey, true);
    const handle = {
      close,
      syncSound: () => {
        const useEl = soundBtn?.querySelector('use');
        if (useEl) useEl.setAttribute('href', soundOn ? '#ico-sound-on' : '#ico-sound-off');
        soundBtn?.setAttribute('aria-pressed', String(soundOn));
        session.syncSound();
      },
      getState: () => ({ open: !closed, ...session.getState() }),
      seek: frac => session.seek(frac),
    };
    creditsPlayer = handle;
    host.querySelector('[data-credits-act="close"]')?.focus({ preventScroll: true });
    return done;
  }

  layer.addEventListener('click', e => {
    const songBar = e.target.closest('#story-song-bar');
    if (songBar && mapSongPlayer) {
      const rect = songBar.getBoundingClientRect();
      if (rect.width > 0) mapSongPlayer.seek((e.clientX - rect.left) / rect.width);
      return;
    }
    const btn = e.target.closest('[data-act], .story-node');
    if (!btn || !layer.contains(btn) || btn.closest('.story-scene') || btn.closest('.story-credits')) return;
    if (btn.classList.contains('story-node')) {
      if (active) renderPanel(Number(btn.dataset.chapter));
      return;
    }
    const act = btn.dataset.act;
    if (act === 'exit') exitStory();
    else if (act === 'sound') { sound.set(!soundOn); btn.innerHTML = soundBtnHtml(soundOn, soundOn ? 'Sound on' : 'Sound off'); btn.setAttribute('aria-pressed', String(soundOn)); }
    else if (act === 'battle') returnToBattle();
    else if (act === 'play') beginChapter(Number(btn.dataset.chapter));
    else if (act === 'scene') playScene(btn.dataset.scene).then(() => { if (active && !active.mod) renderMap({ selected: currentSelection() }); });
    else if (act === 'song-toggle') toggleMapSong(btn.dataset.songId);
    else if (act === 'song-credits') {
      const ending = active?.manifest?.songs?.ending;
      if (ending && active.progress.current() >= active.manifest.chapters.length) playCredits(ending, { trigger: btn });
    }
    else if (act === 'reset') {
      if (window.confirm('Forget this story\'s progress in this browser? Every chapter after the first locks again.')) {
        stopMapSong({ resumeMap: false });
        active.progress.reset();
        renderMap({ selected: 0 });
      }
    }
  });
  const currentSelection = () => { const n = layer.querySelector('.story-node.is-selected'); return n ? Number(n.dataset.chapter) : null; };

  // --- The scene player ---------------------------------------------------------------------------
  // A scene: {music?, shots: [{image?|video?, poster?, title?, speaker?, text?, audio?, duration?, motion?}]}
  function stopScene() {
    if (scenePlayer) scenePlayer.stop('exit');
  }

  function fadeAudio(audio, to, ms) {
    if (!audio) return Promise.resolve();
    const from = audio.volume, start = performance.now();
    return new Promise(resolve => {
      const tick = now => {
        const t = Math.min(1, (now - start) / ms);
        try { audio.volume = Math.max(0, Math.min(1, from + (to - from) * t)); } catch { /* detached */ }
        if (t < 1) window.requestAnimationFrame(tick); else resolve();
      };
      window.requestAnimationFrame(tick);
    });
  }

  function readingMs(shot) {
    const words = `${shot.title || ''} ${shot.text || ''}`.trim().split(/\s+/).filter(Boolean).length;
    return Math.min(16000, Math.max(4500, words * 330 + 1800));
  }

  function playScene(sceneOrId, { label = '' } = {}) {
    stopScene();
    stopMapSong({ resumeMap: false });
    stopMapMusic(0.35);
    if (!active) return Promise.resolve('exit');
    const scene = typeof sceneOrId === 'string' ? active.manifest.scenes?.[sceneOrId] : sceneOrId;
    const shots = Array.isArray(scene?.shots) ? scene.shots : [];
    if (!shots.length) return Promise.resolve('done');
    const id = active.id;
    const host = document.createElement('div');
    host.className = 'story-scene';
    host.setAttribute('role', 'region');
    host.setAttribute('aria-label', label ? `${label}: scene` : 'Scene');
    host.innerHTML = `<div class="scene-stage" id="scene-stage"></div>
      <div class="scene-caption" aria-live="polite"><span class="scene-label">${escape(label)}</span><h2 class="scene-title" hidden></h2><p class="scene-speaker" hidden></p><p class="scene-text"></p></div>
      <div class="scene-controls">
        <span class="scene-dots" aria-hidden="true">${shots.map(() => '<i></i>').join('')}</span>
        <button type="button" class="button quiet sound-switch ${soundOn ? 'is-on' : ''}" data-scene-act="sound" aria-pressed="${soundOn}"><span class="sound-switch-ico" aria-hidden="true">${svgIco(soundOn ? 'ico-sound-on' : 'ico-sound-off')}</span><span class="sound-switch-label">${soundOn ? 'Sound: on' : 'Sound: off'}</span><span class="sound-switch-track" aria-hidden="true"><i></i></span></button>
        <button type="button" class="button quiet" data-scene-act="next"><span>Next</span>${svgIco('ico-arrow-right', 'ico ico-xs')}</button>
        <button type="button" class="button quiet" data-scene-act="skip"><span>Skip scene</span>${svgIco('ico-skip')}</button>
      </div>`;
    layer.appendChild(host);
    const stage = host.querySelector('.scene-stage');
    let index = -1, timer = 0, voice = null, music = null, video = null, finished = false, resolveScene;
    const done = new Promise(resolve => { resolveScene = resolve; });

    if (scene.music) {
      music = new Audio(storyURL(id, scene.music));
      music.loop = true;
      music.preload = 'auto';
      music.volume = 0;
      if (soundOn) music.play().then(() => fadeAudio(music, Number(scene.music_volume) || 0.28, 1600)).catch(() => {});
    }

    function clearShot() {
      window.clearTimeout(timer);
      if (voice) { voice.pause(); voice.src = ''; voice = null; }
      if (video) { video.pause(); }
    }
    function stop(reason = 'done') {
      if (finished) return;
      finished = true;
      clearShot();
      if (video) { video.removeAttribute('src'); video.load(); video = null; }
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('ff:story-sound', onSound);
      const m = music;
      music = null;
      if (m) fadeAudio(m, 0, 500).then(() => { m.pause(); m.src = ''; });
      host.remove();
      if (scenePlayer === player) scenePlayer = null;
      syncMapMusic();
      resolveScene(reason);
    }
    const advanceLater = ms => { window.clearTimeout(timer); timer = window.setTimeout(next, ms); };

    function show(i) {
      clearShot();
      index = i;
      const shot = shots[i];
      for (const [k, dot] of host.querySelectorAll('.scene-dots i').entries()) dot.classList.toggle('is-on', k <= i);
      const titleEl = host.querySelector('.scene-title'), speakerEl = host.querySelector('.scene-speaker');
      titleEl.hidden = !shot.title; titleEl.textContent = shot.title || '';
      speakerEl.hidden = !shot.speaker; speakerEl.textContent = shot.speaker || '';
      host.querySelector('.scene-text').textContent = shot.text || '';
      host.classList.toggle('is-title-card', Boolean(shot.title) && !shot.text);
      const ms = Number(shot.duration) > 0 ? Number(shot.duration) * 1000 : readingMs(shot);
      // The shot moves on when its video and its narration have both ended (or failed).
      const waits = new Set();
      const release = (what, gap) => {
        if (finished || index !== i || !waits.has(what)) return;
        waits.delete(what);
        if (!waits.size) advanceLater(gap);
      };
      const frame = document.createElement('div');
      frame.className = 'scene-shot';
      if (shot.video) {
        video = document.createElement('video');
        video.className = 'scene-media';
        video.playsInline = true;
        video.muted = !soundOn;
        video.preload = 'auto';
        if (shot.poster) video.poster = storyURL(id, shot.poster);
        video.src = storyURL(id, shot.video);
        waits.add('video');
        video.addEventListener('ended', () => release('video', shot.text ? 1500 : 400));
        video.addEventListener('error', () => release('video', ms));
        frame.appendChild(video);
        video.play().catch(() => release('video', ms));
      } else if (shot.image) {
        const img = document.createElement('img');
        img.className = `scene-media motion-${reducedMotion() ? 'none' : (shot.motion || 'zoom-in')}`;
        img.alt = shot.alt || '';
        img.src = storyURL(id, shot.image);
        img.style.setProperty('--shot-ms', `${Math.round(ms + 4000)}ms`);
        frame.appendChild(img);
      } else {
        frame.classList.add('is-blank');
      }
      const old = [...stage.children];
      stage.appendChild(frame);
      window.requestAnimationFrame(() => frame.classList.add('is-in'));
      window.setTimeout(() => old.forEach(n => n.remove()), 900);
      const nextShot = shots[i + 1];
      if (nextShot?.image) { const pre = new Image(); pre.src = storyURL(id, nextShot.image); }
      if (shot.audio && soundOn) {
        waits.add('voice');
        voice = new Audio(storyURL(id, shot.audio));
        voice.volume = 1;
        voice.addEventListener('ended', () => release('voice', 1100));
        voice.addEventListener('error', () => release('voice', ms));
        voice.play().catch(() => release('voice', ms));
      }
      if (!waits.size) advanceLater(ms);
      // A stalled video or voice never traps the scene.
      else timer = window.setTimeout(next, Math.max(ms, 60000));
    }
    function next() {
      if (finished) return;
      if (index + 1 >= shots.length) stop('done');
      else show(index + 1);
    }
    function onKey(e) {
      if (finished) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop('skip'); }
      else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
        if (e.target.closest?.('button') && e.key !== 'ArrowRight') return;
        e.preventDefault(); e.stopPropagation(); next();
      }
    }
    function onSound() {
      const sbtn = host.querySelector('[data-scene-act="sound"]');
      if (sbtn) {
        sbtn.classList.toggle('is-on', soundOn);
        sbtn.setAttribute('aria-pressed', String(soundOn));
        const ico = sbtn.querySelector('.sound-switch-ico');
        const lbl = sbtn.querySelector('.sound-switch-label');
        if (ico) ico.innerHTML = svgIco(soundOn ? 'ico-sound-on' : 'ico-sound-off');
        if (lbl) lbl.textContent = soundOn ? 'Sound: on' : 'Sound: off';
      }
      if (video) video.muted = !soundOn;
      if (!soundOn) {
        if (voice) { voice.pause(); voice = null; advanceLater(readingMs(shots[index])); }
        if (music) music.pause();
      } else if (music) {
        music.play().then(() => fadeAudio(music, Number(scene.music_volume) || 0.28, 800)).catch(() => {});
      }
    }
    host.addEventListener('click', e => {
      const btn = e.target.closest('[data-scene-act]');
      if (!btn) { next(); return; }
      const act = btn.dataset.sceneAct;
      if (act === 'skip') stop('skip');
      else if (act === 'next') next();
      else if (act === 'sound') sound.set(!soundOn);
    });
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('ff:story-sound', onSound);
    const player = { stop };
    scenePlayer = player;
    show(0);
    host.querySelector('[data-scene-act="next"]').focus({ preventScroll: true });
    return done;
  }

  // --- Entry points -------------------------------------------------------------------------------
  $('mode-grid')?.addEventListener('click', e => {
    const card = e.target.closest('[data-story]');
    if (card) enterStory(card.dataset.story);
  });
  layer.addEventListener('change', e => {
    const sel = e.target.closest('[data-act="monster-ai"]');
    if (sel) window.FFGame?.setMonsterAi?.(sel.value);
  });
  layer.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !scenePlayer && !creditsPlayer) { e.preventDefault(); exitStory(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !layer.hidden && !scenePlayer && !creditsPlayer && !active?.mod) {
      e.preventDefault();
      exitStory();
    }
  });

  window.FFStory = {
    stories: () => STORIES.map(s => ({ ...s })),
    isOpen: () => !layer.hidden,
    enter: enterStory,
    summary: storySummary,
    refreshCards: decorateModeCards,
    // result: {outcome, chapter} as after a fight (tests use it to stand in for a won fight).
    showMap: (id, result) => showMap(id, result || null),
    exit: exitStory,
    expired: run => showMap(run.story),
    progress: id => progressAPI(id),
    // Tests and tools: the active story's view.
    state: () => (active ? {
      id: active.id,
      title: active.manifest.title,
      completed: active.progress.completed(),
      scene: Boolean(scenePlayer),
      music: mapMusic ? {
        file: mapMusic.file,
        title: mapMusic.title,
        playing: Boolean(mapMusic.playing),
        loop: Boolean(mapMusic.src?.loop),
        loopStart: mapMusic.bounds.loopStart,
        loopEnd: mapMusic.bounds.loopEnd,
        duration: mapMusic.duration,
        trimmedStartMs: mapMusic.bounds.trimmedStartMs,
        trimmedEndMs: mapMusic.bounds.trimmedEndMs,
        ctxState: mapAudioCtx?.state || 'none',
        ctxTime: mapAudioCtx?.currentTime || 0,
      } : {
        file: active.manifest?.songs?.map?.file || null,
        playing: false,
        ctxState: mapAudioCtx?.state || 'none',
        gestureSeen,
      },
      songs: songEntries(active.manifest, active.progress).map(s => ({
        id: s.id, kind: s.kind, title: s.title, unlocked: s.unlocked, unlockAfter: s.unlockAfter,
      })),
      song: mapSongPlayer ? mapSongPlayer.getState() : null,
      credits: creditsPlayer ? creditsPlayer.getState() : null,
    } : null),
    _helpers: { parseVTT, activeCueAt, trimLoopBounds, songEntries, formatTime },
  };

  decorateModeCards();
})();
