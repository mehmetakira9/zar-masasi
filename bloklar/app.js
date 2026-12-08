// Kültivasyon Blokları — arayüz, kontroller, kayıtlar
(function () {
  'use strict';
  const C = window.BlokCore, R = window.BR, AU = window.AU, FX = R.FX, BG = R.BG;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = n => Math.round(n).toLocaleString('tr-TR');
  const fmtTime = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const MODE_AD = { klasik: 'Klasik', zaman: 'Zaman Yarışı', gunluk: 'Günlük Meydan Okuma' };

  // ---------- kayıt ----------
  const KEY = 'kultivasyon-bloklari-v1';
  const DEF_SET = { music: true, sfx: true, vol: 80, ghost: true, vib: true, pad: 'auto', shake: true };
  const newStats = () => ({ games: 0, time: 0, lines: 0, pieces: 0, score: 0, maxRealm: 1, tribOk: 0, tribFail: 0, hits: 0, pure: 0, harmony: 0, maxChain: 0, maxCombo: 0, quads: 0, pills: { arinma: 0, zaman: 0, kilic: 0 } });
  let DATA = { scores: { klasik: [], zaman: [], gunluk: [] }, stats: newStats(), set: Object.assign({}, DEF_SET) };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      DATA.scores = Object.assign(DATA.scores, d.scores || {});
      DATA.stats = Object.assign(newStats(), d.stats || {});
      DATA.stats.pills = Object.assign({ arinma: 0, zaman: 0, kilic: 0 }, (d.stats && d.stats.pills) || {});
      DATA.set = Object.assign({}, DEF_SET, d.set || {});
    }
  } catch (e) { }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DATA)); } catch (e) { } }
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function trDate(day) { const [y, m, d] = day.split('-'); return d + '.' + m + '.' + y; }

  AU.musicOn = DATA.set.music; AU.sfxOn = DATA.set.sfx; AU.vol = DATA.set.vol / 100 * 0.9;

  // ---------- ekranlar ----------
  let scr = 'menu';
  function show(name) {
    scr = name;
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === 'scr-' + name));
    if (name === 'menu') refreshMenu();
    if (name === 'scores') renderScores();
    if (name === 'stats') renderStats();
    if (name === 'help') renderHelp();
    if (name === 'settings') renderSettings();
    if (name === 'game') requestAnimationFrame(layout);
  }
  $$('[data-go]').forEach(b => b.addEventListener('click', () => { AU.init(); AU.sfx('ui'); show(b.dataset.go); }));
  $$('.back').forEach(b => b.addEventListener('click', () => { AU.sfx('ui'); show('menu'); }));
  $$('.mode').forEach(b => b.addEventListener('click', () => startGame(b.dataset.mode)));

  function applyTheme(r) {
    const T = R.theme(r);
    document.documentElement.style.setProperty('--acc', T.acc);
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', T.a);
  }

  function bestOf(mode, day) {
    const l = DATA.scores[mode] || []; const f = day ? l.filter(s => s.day === day) : l;
    return f.length ? Math.max.apply(null, f.map(s => s.score)) : 0;
  }
  function refreshMenu() {
    applyTheme(1); BG.setRealm(1); BG.trib = false;
    const bk = bestOf('klasik'), bz = bestOf('zaman'), bg = bestOf('gunluk', today());
    $('#best-klasik').textContent = bk ? 'En iyi\n' + fmt(bk) : '';
    $('#best-zaman').textContent = bz ? 'En iyi\n' + fmt(bz) : '';
    $('#best-gunluk').textContent = bg ? 'Bugün\n' + fmt(bg) : '';
    $$('.mode em').forEach(e => e.style.whiteSpace = 'pre-line');
    $('#daily-info').textContent = 'Tohum: ' + trDate(today()) + ' · herkes aynı taşları alır';
  }

  // ---------- oyun oturumu ----------
  let game = null, running = false, paused = false, mode = 'klasik', last = performance.now(), cs = 30, dpr = 1;
  let overTimer = null, lastTick = -1;
  const held = { left: false, right: false, soft: false };
  const das = { dir: 0, t: 0, on: false };

  function startGame(m) {
    AU.init();
    mode = m;
    const seed = m === 'gunluk' ? 'gunluk-' + today() : undefined;
    game = new C.Game({ mode: m, seed });
    FX.reset(); $('#fx-layer').innerHTML = '';
    applyTheme(1); BG.setRealm(1); BG.trib = false; AU.setRealm(1); AU.setTrib(false);
    hud.cache = {};
    $('#m-pause').hidden = true; $('#m-over').hidden = true;
    clearTimeout(overTimer);
    paused = false; running = true; lastTick = -1;
    Object.keys(held).forEach(k => held[k] = false); das.dir = 0;
    show('game');
    if (DATA.set.music) AU.startMusic();
    AU.sfx('start');
    setTimeout(() => banner(C.realmName(1), m === 'zaman' ? '3 dakikan var — başla!' : m === 'gunluk' ? 'Günlük Meydan Okuma · ' + trDate(today()) : 'Kültivasyon yolu başlıyor', R.theme(1).acc), 60);
  }

  function pause(on) {
    if (!game || !running) return;
    paused = on == null ? !paused : on;
    $('#m-pause').hidden = !paused;
    if (paused) { releaseAll(); syncToggles(); }
  }
  function releaseAll() { held.left = held.right = held.soft = false; das.dir = 0; if (game) game.setSoft(false); $$('.pb.down').forEach(b => b.classList.remove('down')); }
  function toMenu() { running = false; paused = false; game = null; AU.stopMusic(); AU.setTrib(false); clearTimeout(overTimer); show('menu'); }

  $('#btn-pause').addEventListener('click', () => pause(true));
  $('#p-resume').addEventListener('click', () => pause(false));
  $('#p-restart').addEventListener('click', () => startGame(mode));
  $('#p-menu').addEventListener('click', toMenu);
  $('#p-music').addEventListener('click', () => toggleMusic());
  $('#p-sfx').addEventListener('click', () => { DATA.set.sfx = !DATA.set.sfx; AU.setSfx(DATA.set.sfx); save(); syncToggles(); });
  $('#o-again').addEventListener('click', () => startGame(mode));
  $('#o-copy').addEventListener('click', () => {
    const txt = $('#o-code').textContent, done = () => { $('#o-copy').textContent = '✓ Kopyalandı — sohbete yapıştır'; toast('Kod kopyalandı'); };
    const fallback = () => { const r = document.createRange(); r.selectNodeContents($('#o-code')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); try { document.execCommand('copy'); done(); } catch (e) { toast('Kodu seçip elle kopyala'); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
  });
  $('#o-menu').addEventListener('click', toMenu);
  function syncToggles() { $('#p-music').classList.toggle('off', !DATA.set.music); $('#p-sfx').classList.toggle('off', !DATA.set.sfx); }
  function toggleMusic() {
    DATA.set.music = !DATA.set.music; save(); AU.init(); AU.setMusic(DATA.set.music);
    if (DATA.set.music && scr === 'game') AU.startMusic(); else if (!DATA.set.music) AU.stopMusic();
    syncToggles(); toast(DATA.set.music ? '♪ Müzik açık' : '♪ Müzik kapalı');
  }

  function finish() {
    running = false; releaseAll();
    AU.setTrib(false); BG.trib = false;
    AU.sfx('gameover');
    const s = game.summary();
    // istatistikler
    const S = DATA.stats;
    S.games++; S.time += s.time; S.lines += s.lines; S.pieces += s.pieces; S.score += s.score;
    S.maxRealm = Math.max(S.maxRealm, s.realm); S.tribOk += s.st.tribOk; S.tribFail += s.st.tribFail; S.hits += s.st.hits;
    S.pure += s.st.pure; S.harmony += s.st.harmony; S.maxChain = Math.max(S.maxChain, s.st.maxChain); S.maxCombo = Math.max(S.maxCombo, s.st.maxCombo);
    S.quads += s.st.quads; for (const k in s.st.pills) S.pills[k] = (S.pills[k] || 0) + s.st.pills[k];
    // skor tablosu
    const entry = { score: s.score, lines: s.lines, realm: s.realm, time: s.time, day: today(), at: Date.now() };
    const list = DATA.scores[mode] || (DATA.scores[mode] = []);
    const prevBest = mode === 'gunluk' ? bestOf('gunluk', today()) : bestOf(mode);
    if (s.score > 0) list.push(entry);
    list.sort((a, b) => b.score - a.score);
    if (list.length > (mode === 'gunluk' ? 60 : 10)) list.length = mode === 'gunluk' ? 60 : 10;
    save();
    const record = s.score > 0 && s.score > prevBest;
    overTimer = setTimeout(() => {
      $('#o-title').textContent = s.reason === 'time' ? 'Süre Doldu' : 'Kültivasyon Sona Erdi';
      $('#o-sub').textContent = MODE_AD[mode] + (mode === 'gunluk' ? ' · ' + trDate(today()) : '');
      $('#o-score').textContent = fmt(s.score);
      $('#o-record').hidden = !record;
      $('#o-record').textContent = mode === 'gunluk' ? 'Günün yeni rekoru!' : 'Yeni rekor!';
      const rows = [['Âlem', s.realmName], ['Satır', s.lines], ['Süre', fmtTime(s.time)], ['Taş', s.pieces],
        ['En uzun döngü', s.st.maxChain >= 2 ? '×' + s.st.maxChain : '—'], ['En uzun seri', s.st.maxCombo > 0 ? '×' + s.st.maxCombo : '—'],
        ['Saf satır', s.st.pure], ['Sınav', s.st.tribOk + ' / ' + (s.st.tribOk + s.st.tribFail)]];
      $('#o-grid').innerHTML = rows.map(([a, b]) => '<div><span>' + a + '</span><b>' + b + '</b></div>').join('');
      // Zaman Yarışı → Kader Derecesi ve DnD kodu
      const dnd = $('#o-dnd');
      if (mode === 'zaman') {
        const G = C.grade(s.score);
        const gEl = $('#o-grade'); gEl.textContent = G.k; gEl.style.color = G.renk;
        $('#o-grade-name').textContent = G.ad; $('#o-grade-name').style.color = G.renk;
        const chk = C.hashStr(s.score + '|' + G.k + '|' + s.lines + '|' + today()).toString(36).slice(-4).toUpperCase();
        $('#o-code').textContent = '[BLOKLAR] Zaman Yarışı · Skor ' + fmt(s.score) + ' · Kader Derecesi ' + G.k + ' (' + G.ad + ') · ' + s.lines + ' satır · ' + s.realmName + ' · ' + trDate(today()) + ' · #' + chk;
        $('#o-copy').textContent = '📋 DnD için kodu kopyala';
        dnd.hidden = false;
      } else dnd.hidden = true;
      $('#m-over').hidden = false;
    }, 1100);
  }

  // ---------- yerleşim ----------
  const board = $('#cv-board'), bctx = board.getContext('2d');
  const cvHold = $('#cv-hold'), cvNext = $('#cv-next'), cvCycle = $('#cv-cycle');
  const pad = $('#pad'), hudEl = $('#hud');
  let nextCount = 5, mini = 14, sideInner = 100;
  function padVisible() {
    const p = DATA.set.pad; if (p === 'on') return true; if (p === 'off') return false;
    return window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && innerWidth < 900);
  }
  function sizeCanvas(cv, w, h) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  function layout() {
    BG.resize();
    if (scr !== 'game') return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    pad.classList.toggle('show', padVisible());
    const vw = innerWidth, vh = innerHeight, narrow = vw < 640;
    const hudH = hudEl.offsetHeight, padH = pad.classList.contains('show') ? pad.offsetHeight : 0;
    const sideW = narrow ? Math.round(clamp(vw * 0.135, 46, 72)) : Math.round(clamp(vw * 0.14, 120, 176));
    const availW = vw - 16 - 2 * sideW - (narrow ? 10 : 24);
    const availH = vh - hudH - padH - 18;
    cs = clamp(Math.floor(Math.min(availW / 10, availH / 20)), 12, 46);
    sizeCanvas(board, cs * 10, cs * 20);
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    $('#board-wrap').style.width = cs * 10 + 'px'; $('#board-wrap').style.height = cs * 20 + 'px';
    ['#side-l', '#side-r'].forEach(s => $(s).style.width = sideW + 'px');
    sideInner = sideW - (narrow ? 8 : 14);
    mini = Math.floor(Math.min(sideInner / 4.4, cs * 0.75));
    sizeCanvas(cvHold, sideInner, Math.round(mini * 2.8));
    sizeCanvas(cvCycle, sideInner, sideInner);
    const slot = Math.round(mini * 2.7);
    nextCount = narrow ? clamp(Math.floor((cs * 20 - 30) / slot), 3, 5) : 5;
    sizeCanvas(cvNext, sideInner, slot * nextCount);
  }
  window.addEventListener('resize', () => requestAnimationFrame(layout));

  // ---------- HUD ----------
  const hud = { cache: {} };
  function setText(id, v) { if (hud.cache[id] !== v) { hud.cache[id] = v; document.getElementById(id).textContent = v; } }
  function updateHud() {
    const g = game; if (!g) return;
    setText('realm-name', C.realmName(g.realm));
    setText('realm-num', g.realm + '. Âlem');
    const need = g.need(), pct = g.trib ? 100 : Math.min(100, g.qi / need * 100);
    if (hud.cache.qi !== pct) { hud.cache.qi = pct; $('#qi-fill').style.width = pct + '%'; }
    setText('qi-text', g.trib ? 'Qi mühürlü — sınavdan sağ çık!' : Math.floor(g.qi) + ' / ' + need + ' Qi');
    $('#qi-bar').classList.toggle('sealed', !!g.trib);
    setText('score', fmt(g.score));
    setText('sub-stat', mode === 'zaman' ? '⏱ ' + fmtTime(g.timeLimit - g.time) : 'Satır ' + g.lines);
    // sınav çubuğu
    const tb = $('#trib-bar');
    if (g.trib) {
      tb.hidden = false;
      const h = g.trib.hearts; const hs = '<span>' + '❖'.repeat(Math.max(0, h)) + '</span><span class="lost">' + '❖'.repeat(3 - Math.max(0, h)) + '</span>';
      if (hud.cache.hearts !== hs) { hud.cache.hearts = hs; $('#trib-hearts').innerHTML = hs; }
      $('#trib-fill').style.width = Math.min(100, g.trib.t / g.trib.dur * 100) + '%';
    } else if (!tb.hidden) tb.hidden = true;
    const sl = $('#slow-tag');
    if (g.slowT > 0) { sl.hidden = false; setText('slow-sec', Math.ceil(g.slowT / 1000)); } else if (!sl.hidden) sl.hidden = true;
    // masaüstü küçük istatistik
    const ms = '<div>Satır <b>' + g.lines + '</b></div><div>Taş <b>' + g.pieces + '</b></div><div>Seri <b>' + (g.combo > 0 ? '×' + g.combo : '—') + '</b></div><div>Döngü <b>' + (g.chain >= 2 ? '×' + g.chain : '—') + '</b></div><div>Süre <b>' + fmtTime(mode === 'zaman' ? g.timeLimit - g.time : g.time) + '</b></div>';
    if (hud.cache.ms !== ms) { hud.cache.ms = ms; $('#mini-stats').innerHTML = ms; }
    // zaman yarışı son 10 sn
    if (mode === 'zaman' && running && !paused) { const left = Math.ceil((g.timeLimit - g.time) / 1000); if (left <= 10 && left !== lastTick && left > 0) { lastTick = left; AU.sfx('time'); } }
  }

  // ---------- yüzen yazılar ----------
  function pop(text, color, y, cls, delay) {
    const d = document.createElement('div'); d.className = 'pop' + (cls ? ' ' + cls : '');
    d.textContent = text; d.style.color = color || '#fff'; d.style.top = Math.max(4, y) + 'px';
    if (delay) { d.style.animationDelay = delay + 'ms'; d.style.opacity = 0; }
    d.addEventListener('animationend', () => d.remove());
    $('#fx-layer').appendChild(d);
  }
  function banner(t1, t2, color) {
    $$('#fx-layer .banner').forEach(b => b.remove());
    const d = document.createElement('div'); d.className = 'banner';
    d.innerHTML = '<div class="b1"></div><div class="b2"></div>';
    d.firstChild.textContent = t1; d.lastChild.textContent = t2 || ''; d.firstChild.style.color = color || '#fff';
    d.addEventListener('animationend', () => d.remove());
    $('#fx-layer').appendChild(d);
  }
  let toastT = null;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 1600); }
  function vib(p) { if (DATA.set.vib && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } }

  // ---------- olaylar ----------
  function processEvents() {
    const evs = game.ev.splice(0);
    for (const ev of evs) onEvent(ev);
  }
  function onEvent(ev) {
    const H = C.HID, PAL = R.PAL;
    switch (ev.t) {
      case 'move': AU.sfx('move'); break;
      case 'rotate': AU.sfx('rotate'); break;
      case 'hold': AU.sfx('hold'); break;
      case 'hardStart': AU.sfx('whoosh'); break;
      case 'lock':
        AU.sfx('lock');
        ev.cells.forEach(([x, y]) => FX.burst(x + 0.5, y - H + 1, PAL[ev.e].hi, 2, 2.5, 300, 0.07));
        break;
      case 'hard': {
        AU.sfx('hard'); vib(8);
        FX.trail(ev.from.map(([x, y]) => [x, y, y + ev.d]), ev.e);
        FX.shake = Math.max(FX.shake, 3);
        break;
      }
      case 'clear': {
        FX.clearRows(ev.rows); AU.sfx('clear', { n: ev.n });
        const topY = (Math.min.apply(null, ev.rows.map(r => r.y)) - H) * cs;
        const L = [];
        const names = { 2: 'Çift Satır', 3: 'Üçlü Satır', 4: 'Dörtlü Akış!' };
        if (names[ev.n]) L.push([names[ev.n], ev.n >= 4 ? '#ffe98f' : '#ffffff', ev.n >= 4 ? 'big' : '']);
        let harmony = false;
        ev.rows.forEach(r => {
          if (r.max >= 10) { L.push(['Saf ' + C.ELEM_AD[r.dom] + '!', PAL[r.dom].hi, 'big']); harmony = true; }
          else if (r.uy > 0) { L.push([C.ELEM_AD[r.dom] + ' Uyumu ×' + (1 + r.uy).toFixed(1).replace('.', ','), PAL[r.dom].hi, '']); harmony = true; }
        });
        if (harmony) AU.sfx('harmony');
        ev.chainSteps.forEach(s => { L.push(['Döngü ×' + s.k + ' · ' + C.ELEM_AD[s.from] + ' → ' + C.ELEM_AD[s.e], '#ffe98f', '']); AU.sfx('chain', { k: s.k }); });
        if (ev.combo >= 1) { L.push(['Seri ×' + ev.combo, '#9fe8ff', 'sm']); AU.sfx('combo', { c: ev.combo }); }
        L.push(['+' + fmt(ev.pts) + (ev.sealed ? '  ·  Qi mühürlü' : '  ·  +' + ev.qiGot + ' Qi'), 'rgba(255,255,255,.9)', 'sm']);
        const lh = Math.max(22, Math.round(cs * 0.85));
        const y0 = clamp(topY - L.length * lh, 46, cs * 20 - L.length * lh - 30);
        L.forEach(([t, col, cls], i) => pop(t, col, y0 + i * lh, cls, i * 130));
        if (ev.n >= 4) { FX.shake = Math.max(FX.shake, 6); vib(30); }
        break;
      }
      case 'pill': {
        const col = R.PILL_COL[ev.type];
        AU.sfx('pill', { type: ev.type });
        pop(C.PILL_AD[ev.type], col, cs * 6, 'big');
        if (ev.type === 'arinma') {
          const vy = C.H - 1 - H; FX.sweepRow(vy, col);
          ev.elems.forEach((e, x) => { if (e) FX.burst(x + 0.5, vy + 0.5, PAL[e].hi, 5, 7, 700); });
          pop(ev.count ? 'En alt satır arındı' : 'Arınacak blok yoktu', '#ffffff', cs * 6 + 30, 'sm', 150);
        } else if (ev.type === 'zaman') {
          FX.burst(5, 10, col, 40, 9, 900, 0.14);
          pop('Zaman yavaşladı', '#ffffff', cs * 6 + 30, 'sm', 150);
        } else {
          FX.sweepCol(ev.col, col);
          ev.cells.forEach(c => FX.burst(ev.col + 0.5, c.y - H + 0.5, PAL[c.e].hi, 5, 8, 700));
          pop(ev.cells.length + ' blok kesildi', '#ffffff', cs * 6 + 30, 'sm', 150);
          FX.shake = Math.max(FX.shake, 4);
        }
        break;
      }
      case 'tribStart':
        AU.sfx('tribStart'); AU.setTrib(true); BG.trib = true; vib([30, 40, 30]);
        banner('YILDIRIM SINAVI', 'Parlayan sütunlardan kaç!', '#cfe6ff');
        break;
      case 'warn': AU.sfx('warn'); break;
      case 'strike':
        FX.bolt(ev.col, ev.y - H, ev.hit); AU.sfx('strike', { hit: ev.hit });
        if (ev.hit) { pop('Yıldırım çarptı! −1 Ruh', '#ffb0a0', cs * 4, '', 0); vib([50, 30, 80]); FX.shake = Math.max(FX.shake, 10); }
        else vib(15);
        break;
      case 'tribEnd':
        AU.setTrib(false); BG.trib = false;
        if (!ev.ok) { AU.sfx('fail'); banner('Atılım Başarısız', 'Ruh yarası… alttan kül satırı yükseldi', '#ff9f8a'); FX.shake = 8; }
        break;
      case 'realm': {
        const T = R.theme(ev.realm);
        applyTheme(ev.realm); BG.setRealm(ev.realm); BG.glowT = 2500; AU.setRealm(ev.realm); AU.sfx('realm');
        banner('ATILIM BAŞARILI', ev.name + ' âlemine yükseldin', T.acc);
        for (let i = 0; i < 6; i++) FX.burst(1 + Math.random() * 8, 4 + Math.random() * 12, i % 2 ? T.acc : T.orb, 22, 12, 1400, 0.16);
        vib([20, 40, 20, 40, 60]);
        hud.cache = {};
        break;
      }
      case 'slowEnd': AU.sfx('slowEnd'); break;
      case 'gameover': finish(); break;
    }
  }

  // ---------- çizim ----------
  function render(now) {
    const g = game;
    R.drawBoard(bctx, g, { cs, now, dpr, ghost: DATA.set.ghost, acc: R.theme(g.realm).acc });
    const sh = DATA.set.shake ? FX.shake : 0;
    $('#board-wrap').style.transform = sh > 0.3 ? 'translate(' + ((Math.random() - 0.5) * sh).toFixed(1) + 'px,' + ((Math.random() - 0.5) * sh).toFixed(1) + 'px)' : '';
    // tut
    let c = cvHold.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, sideInner, 999);
    if (g.hold) R.drawSpec(c, g.hold, sideInner / 2, mini * 1.4, mini, dpr, now, g.holdUsed);
    // sıradaki
    c = cvNext.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, sideInner, 9999);
    const slot = Math.round(mini * 2.7);
    for (let i = 0; i < nextCount && i < g.queue.length; i++) {
      const m = i === 0 ? mini : Math.round(mini * 0.86);
      R.drawSpec(c, g.queue[i], sideInner / 2, slot * i + slot / 2, m, dpr, now);
    }
    // döngü çarkı
    c = cvCycle.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, sideInner, sideInner);
    R.drawCycle(c, sideInner, g.lastDom, g.chain, now);
  }
  const logo = $('#logo'), lctx = logo.getContext('2d');
  function drawLogo(now) {
    lctx.clearRect(0, 0, 220, 220);
    const e = C.ELEMS[Math.floor(now / 900) % 5];
    R.drawCycle(lctx, 220, e, 0, now, true);
  }

  // ---------- döngü ----------
  function step(now, dt) {
    BG.draw(now, dt);
    if (scr === 'menu') drawLogo(now);
    if (game && scr === 'game') {
      if (running && !paused) { doDas(dt); game.update(dt); }
      processEvents();
      if (!paused) FX.update(dt);
      render(now);
      updateHud();
    }
  }
  function frame(now) {
    const dt = Math.min(50, now - last); last = now;
    step(now, dt);
    requestAnimationFrame(frame);
  }
  // deneme: oyunu elle ilerlet (arka plandaki sekmede animasyon durursa)
  function tick(ms) { let now = performance.now(); for (let t = 0; t < ms; t += 16) { now += 16; step(now, 16); } }
  function doDas(dt) {
    if (!das.dir) return;
    das.t += dt;
    if (!das.on && das.t >= 150) { das.on = true; das.t -= 150; game.move(das.dir); }
    if (das.on) while (das.t >= 42) { das.t -= 42; if (!game.move(das.dir)) { das.t = 0; break; } }
  }

  // ---------- kontroller ----------
  const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'soft', KeyS: 'soft', ArrowUp: 'cw', KeyW: 'cw', KeyX: 'cw', KeyZ: 'ccw', KeyQ: 'ccw', Space: 'hard', KeyC: 'hold', ShiftLeft: 'hold', ShiftRight: 'hold', KeyP: 'pause', Escape: 'pause', KeyM: 'music' };
  function press(a) {
    if (a === 'pause') { if (running) pause(); return; }
    if (a === 'music') { toggleMusic(); return; }
    if (!game || !running || paused) return;
    AU.init();
    switch (a) {
      case 'left': held.left = true; game.move(-1); das.dir = -1; das.t = 0; das.on = false; break;
      case 'right': held.right = true; game.move(1); das.dir = 1; das.t = 0; das.on = false; break;
      case 'soft': held.soft = true; game.setSoft(true); break;
      case 'cw': game.rotate(1); break;
      case 'ccw': game.rotate(-1); break;
      case 'hard': game.hardDrop(); break;
      case 'hold': game.holdPiece(); break;
    }
  }
  function release(a) {
    if (a === 'left') { held.left = false; if (das.dir === -1) { das.dir = held.right ? 1 : 0; das.t = 0; das.on = false; } }
    if (a === 'right') { held.right = false; if (das.dir === 1) { das.dir = held.left ? -1 : 0; das.t = 0; das.on = false; } }
    if (a === 'soft') { held.soft = false; if (game) game.setSoft(false); }
  }
  document.addEventListener('keydown', e => {
    if (scr !== 'game') { if (e.code === 'Escape' && scr !== 'menu') show('menu'); return; }
    const a = KEYS[e.code]; if (!a) return;
    e.preventDefault();
    if (e.repeat) return;
    if (a === 'pause' && !$('#m-over').hidden) return;
    press(a);
  });
  document.addEventListener('keyup', e => { const a = KEYS[e.code]; if (a) release(a); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && running && !paused) pause(true); });
  window.addEventListener('blur', () => { if (running && !paused) pause(true); });

  // ekran düğmeleri
  $$('.pb').forEach(b => {
    const a = b.dataset.act;
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } b.classList.add('down'); press(a); });
    const up = () => { b.classList.remove('down'); release(a); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', e => e.preventDefault());
  });

  // tahta hareketleri (dokunmatik)
  const wrap = $('#board-wrap'); let gest = null;
  wrap.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || !running || paused) return;
    e.preventDefault(); try { wrap.setPointerCapture(e.pointerId); } catch (x) { }
    AU.init();
    gest = { id: e.pointerId, x0: e.clientX, y0: e.clientY, ax: e.clientX, ay: e.clientY, t0: performance.now(), moved: false, soft: 0 };
  });
  wrap.addEventListener('pointermove', e => {
    if (!gest || e.pointerId !== gest.id || !game) return;
    const step = cs * 0.9;
    let dx = e.clientX - gest.ax;
    while (dx >= step) { game.move(1); gest.ax += step; dx -= step; gest.moved = true; }
    while (dx <= -step) { game.move(-1); gest.ax -= step; dx += step; gest.moved = true; }
    const dy = e.clientY - gest.ay;
    if (dy >= cs && Math.abs(e.clientX - gest.x0) < Math.abs(e.clientY - gest.y0) + cs) {
      const n = Math.floor(dy / cs); for (let i = 0; i < n; i++) game.softStep(); gest.ay += n * cs; gest.moved = true; gest.soft += n;
    }
  });
  const gestEnd = e => {
    if (!gest || e.pointerId !== gest.id) return;
    const dt = performance.now() - gest.t0, dx = e.clientX - gest.x0, dy = e.clientY - gest.y0;
    if (game && running && !paused) {
      if (dt < 280 && dy > cs * 2.2 && Math.abs(dx) < cs * 1.6) game.hardDrop();
      else if (dt < 300 && dy < -cs * 2 && Math.abs(dx) < cs * 1.6) game.holdPiece();
      else if (!gest.moved && Math.abs(dx) < 12 && Math.abs(dy) < 12 && dt < 350) game.rotate(1);
    }
    gest = null;
  };
  wrap.addEventListener('pointerup', gestEnd); wrap.addEventListener('pointercancel', () => gest = null);

  // ---------- skorlar ----------
  let scoreTab = 'klasik';
  $$('#score-tabs button').forEach(b => b.addEventListener('click', () => { scoreTab = b.dataset.m; renderScores(); }));
  function renderScores() {
    $$('#score-tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === scoreTab));
    const list = (DATA.scores[scoreTab] || []).slice(0, scoreTab === 'gunluk' ? 15 : 10);
    let html = '';
    if (scoreTab === 'gunluk') {
      const b = bestOf('gunluk', today());
      html += '<div class="daily-best">Bugün (' + trDate(today()) + '): <b>' + (b ? fmt(b) : 'henüz oynanmadı') + '</b></div>';
    }
    if (!list.length) html += '<div class="empty">Henüz skor yok. İlk kültivasyonunu yap!</div>';
    else {
      const zg = scoreTab === 'zaman';
      html += '<table class="sc"><tr><th>#</th><th class="r">Skor</th>' + (zg ? '<th>Derece</th>' : '') + '<th>Âlem</th><th class="r">Satır</th><th class="r">Tarih</th></tr>';
      list.forEach((s, i) => {
        const G = C.grade(s.score);
        html += '<tr' + (s.day === today() && scoreTab === 'gunluk' ? ' class="me"' : '') + '><td>' + (i + 1) + '</td><td class="r"><b>' + fmt(s.score) + '</b></td>' + (zg ? '<td><b style="color:' + G.renk + '">' + G.k + '</b></td>' : '') + '<td>' + C.realmName(s.realm) + '</td><td class="r">' + s.lines + '</td><td class="r">' + trDate(s.day) + '</td></tr>';
      });
      if (zg) html += '<p class="muted small">Kader Derecesi: ' + C.GRADES.slice().reverse().map(g => '<b style="color:' + g.renk + '">' + g.k + '</b> ' + (g.min ? fmt(g.min) + '+' : '0+')).join(' · ') + '</p>';
      html += '</table>';
    }
    $('#score-list').innerHTML = html;
  }
  function renderStats() {
    const S = DATA.stats, h = Math.floor(S.time / 3600000), m = Math.floor(S.time / 60000) % 60;
    const items = [
      ['Oynanan oyun', fmt(S.games)], ['Toplam süre', h ? h + ' sa ' + m + ' dk' : m + ' dk'], ['En yüksek âlem', C.realmName(S.maxRealm)],
      ['Silinen satır', fmt(S.lines)], ['Yerleşen taş', fmt(S.pieces)], ['Toplam skor', fmt(S.score)],
      ['Başarılı sınav', fmt(S.tribOk)], ['Başarısız sınav', fmt(S.tribFail)], ['Yıldırım çarpması', fmt(S.hits)],
      ['Saf satır', fmt(S.pure)], ['Uyumlu satır', fmt(S.harmony)], ['Dörtlü Akış', fmt(S.quads)],
      ['En uzun döngü', S.maxChain >= 2 ? '×' + S.maxChain : '—'], ['En uzun seri', S.maxCombo > 0 ? '×' + S.maxCombo : '—'],
      ['Arınma Hapı', fmt(S.pills.arinma)], ['Zaman Mührü', fmt(S.pills.zaman)], ["Kılıç Qi'si", fmt(S.pills.kilic)],
      ['Klasik en iyi', fmt(bestOf('klasik'))], ['Zaman Yarışı en iyi', fmt(bestOf('zaman'))], ['Günlük en iyi', fmt(bestOf('gunluk'))]
    ];
    $('#stats-list').innerHTML = items.map(([a, b]) => '<div class="stat"><span>' + a + '</span><b>' + b + '</b></div>').join('');
  }
  let helpDone = false;
  function renderHelp() {
    if (helpDone) return; helpDone = true;
    const els = $('#help-els');
    C.ELEMS.forEach(e => {
      const d = document.createElement('div'); d.className = 'el-chip';
      const cv = document.createElement('canvas'); cv.width = cv.height = 52; cv.getContext('2d').drawImage(R.tex(e, 52), 0, 0);
      d.appendChild(cv); d.appendChild(document.createTextNode(C.ELEM_AD[e])); els.appendChild(d);
    });
    const ul = $('#help-pills');
    ['arinma', 'zaman', 'kilic'].forEach(p => {
      const li = document.createElement('li'); const cv = document.createElement('canvas'); cv.width = cv.height = 52;
      R.drawPill(cv.getContext('2d'), p, 26, 26, 20, 0);
      li.appendChild(cv); const sp = document.createElement('span'); sp.innerHTML = '<b>' + C.PILL_AD[p] + '</b> — ' + C.PILL_ACK[p]; li.appendChild(sp); ul.appendChild(li);
    });
  }
  function renderSettings() {
    const S = DATA.set;
    $('#s-music').checked = S.music; $('#s-sfx').checked = S.sfx; $('#s-vol').value = S.vol; $('#s-ghost').checked = S.ghost;
    $('#s-vib').checked = S.vib; $('#s-pad').value = S.pad; $('#s-shake').checked = S.shake;
  }
  $('#s-music').addEventListener('change', e => { DATA.set.music = e.target.checked; AU.init(); AU.setMusic(DATA.set.music); if (!DATA.set.music) AU.stopMusic(); save(); });
  $('#s-sfx').addEventListener('change', e => { DATA.set.sfx = e.target.checked; AU.init(); AU.setSfx(DATA.set.sfx); AU.sfx('ui'); save(); });
  $('#s-vol').addEventListener('input', e => { DATA.set.vol = +e.target.value; AU.init(); AU.setVol(DATA.set.vol / 100 * 0.9); save(); });
  $('#s-vol').addEventListener('change', () => AU.sfx('clear', { n: 1 }));
  $('#s-ghost').addEventListener('change', e => { DATA.set.ghost = e.target.checked; save(); });
  $('#s-vib').addEventListener('change', e => { DATA.set.vib = e.target.checked; save(); vib(30); });
  $('#s-pad').addEventListener('change', e => { DATA.set.pad = e.target.value; save(); });
  $('#s-shake').addEventListener('change', e => { DATA.set.shake = e.target.checked; save(); });
  $('#s-reset').addEventListener('click', () => {
    if (!confirm('Tüm skorlar ve istatistikler silinsin mi? Bu geri alınamaz.')) return;
    DATA.scores = { klasik: [], zaman: [], gunluk: [] }; DATA.stats = newStats(); save(); toast('Kayıtlar sıfırlandı');
  });

  // ---------- başlat ----------
  BG.init($('#bg'));
  refreshMenu();
  requestAnimationFrame(t => { last = t; frame(t); });
  if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  }
  // deneme için erişim
  window.BL = { get game() { return game; }, start: startGame, data: () => DATA, layout, tick, press, release, pause };
})();
