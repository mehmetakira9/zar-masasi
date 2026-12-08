// Kültivasyon Blokları — oyun kuralları (çizimden ve sesten bağımsız)
(function (root) {
  'use strict';

  const W = 10, H = 22, HID = 2;            // 2 gizli satır + 20 görünen satır
  const ELEMS = ['agac', 'ates', 'toprak', 'metal', 'su'];   // üretim döngüsü sırası
  const ELEM_AD = { agac: 'Ağaç', ates: 'Ateş', toprak: 'Toprak', metal: 'Metal', su: 'Su', kul: 'Kül' };
  const NEXT = { agac: 'ates', ates: 'toprak', toprak: 'metal', metal: 'su', su: 'agac' };
  const PILL_AD = { arinma: 'Arınma Hapı', zaman: 'Zaman Mührü', kilic: "Kılıç Qi'si" };
  const PILL_ACK = {
    arinma: 'En alt satırı yakıp arındırır',
    zaman: '10 saniye boyunca düşüşü yavaşlatır',
    kilic: 'İndiği sütunu baştan aşağı keser'
  };
  const REALMS = ['Qi Arıtma', 'Temel Kurma', 'Altın Çekirdek', 'Yeni Doğan Ruh', 'Ruh Dönüşümü',
    'Boşluk Arıtma', 'Bütünleşme', 'Büyük Yükseliş', 'Sıkıntı Aşımı', 'Ölümsüz Yükseliş'];
  // Satır başına düşme süresi (ms) — her âlemde hızlanır
  const GRAV = [800, 650, 520, 410, 320, 250, 190, 145, 110, 82, 62, 47, 36, 28, 22];
  const LOCK_DELAY = 500, MAX_RESETS = 15;
  const SLOW_MS = 10000;
  const DROP_MS = 9;      // hızlı bırakmada satır başına süre (ms)

  function realmName(r) {
    if (r <= REALMS.length) return REALMS[r - 1];
    return REALMS[REALMS.length - 1] + ' · ' + (r - REALMS.length + 1) + '. Kat';
  }
  function need(r) { return 80 + 30 * (r - 1); }
  // Zaman Yarışı → Kader Derecesi (DnD "Bloklar fırsatı" için). Eşikleri buradan ayarla.
  const GRADES = [
    { min: 18000, k: 'S', ad: 'Cenneti Kıskandıran Dahi', renk: '#ffe98f' },
    { min: 12000, k: 'A', ad: 'Göksel Yetenek', renk: '#c99dff' },
    { min: 8000, k: 'B', ad: 'Parlak Çekirdek', renk: '#6fc6ff' },
    { min: 4000, k: 'C', ad: 'Sağlam Temel', renk: '#6dffb2' },
    { min: 0, k: 'D', ad: 'Kırık Damar', renk: '#b8b8c4' }
  ];
  function grade(score) { for (const g of GRADES) if (score >= g.min) return g; return GRADES[GRADES.length - 1]; }
  function tribParams(r) {
    return {
      dur: (12 + Math.min(8, r)) * 1000,
      interval: Math.max(750, 2000 - 110 * (r - 1)),
      warn: Math.max(650, 1150 - 45 * (r - 1)),
      double: r >= 5 ? Math.min(0.5, 0.15 + 0.06 * (r - 5)) : 0
    };
  }

  // Tohumlu rastgele sayı (Günlük Meydan Okuma herkes için aynı)
  function hashStr(s) {
    let h = 1779033703 ^ s.length;
    for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // Yedi dörtlü biçim (iç adlar özgün)
  const SHAPES = {
    cubuk: { n: 4, cells: [[0, 1], [1, 1], [2, 1], [3, 1]] },
    kare: { n: 2, cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
    catal: { n: 3, cells: [[1, 0], [0, 1], [1, 1], [2, 1]] },
    dalga: { n: 3, cells: [[1, 0], [2, 0], [0, 1], [1, 1]] },
    girdap: { n: 3, cells: [[0, 0], [1, 0], [1, 1], [2, 1]] },
    kanca: { n: 3, cells: [[0, 0], [0, 1], [1, 1], [2, 1]] },
    orak: { n: 3, cells: [[2, 0], [0, 1], [1, 1], [2, 1]] }
  };
  const SHAPE_IDS = Object.keys(SHAPES);
  SHAPE_IDS.forEach(id => {
    const d = SHAPES[id]; d.rot = [d.cells];
    for (let r = 1; r < 4; r++) d.rot.push(d.rot[r - 1].map(([x, y]) => [d.n - 1 - y, x]));
  });
  // Döndürme itmeleri: yerinde → yana → yukarı → iki yana → aşağı
  const KICKS = [[0, 0], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 1]];

  class Game {
    constructor(o) {
      o = o || {};
      this.mode = o.mode || 'klasik';
      this.seed = String(o.seed != null ? o.seed : (Date.now() + ':' + Math.random()));
      const b = hashStr(this.seed);
      this.rPiece = rng(b ^ 0x9e3779b9); this.rElem = rng(b ^ 0x85ebca6b);
      this.rPill = rng(b ^ 0xc2b2ae35); this.rSky = rng(b ^ 0x27d4eb2f);
      this.board = []; for (let y = 0; y < H; y++) this.board.push(new Array(W).fill(null));
      this.bag = []; this.queue = []; this.lastElems = []; this.made = 0; this.sincePill = 0;
      this.hold = null; this.holdUsed = false; this.cur = null;
      this.realm = o.startRealm || 1; this.qi = 0; this.score = 0; this.lines = 0; this.pieces = 0;
      this.combo = -1; this.chain = 0; this.lastDom = null;
      this.time = 0; this.timeLimit = this.mode === 'zaman' ? 180000 : 0;
      this.slowT = 0; this.trib = null; this.over = false; this.reason = '';
      this.gAcc = 0; this.lockT = 0; this.resets = 0; this.lowest = 0; this.soft = false; this.spawnDelay = 0;
      this.lastStrikeCol = -1; this.dropping = null;
      this.st = { pure: 0, harmony: 0, maxChain: 0, maxCombo: 0, quads: 0, pills: { arinma: 0, zaman: 0, kilic: 0 }, tribOk: 0, tribFail: 0, hits: 0, strikes: 0 };
      this.ev = [];
      this.fillQueue();
      this.spawn();
    }

    emit(e) { this.ev.push(e); }
    need() { return need(this.realm); }

    // ---------- parça üretimi ----------
    makeSpec() {
      if (!this.bag.length) {
        this.bag = SHAPE_IDS.slice();
        for (let i = this.bag.length - 1; i > 0; i--) { const j = Math.floor(this.rPiece() * (i + 1)); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; }
      }
      const shape = this.bag.pop();
      let e;
      do { e = ELEMS[Math.floor(this.rElem() * 5)]; }
      while (this.lastElems.length >= 2 && this.lastElems[0] === e && this.lastElems[1] === e);
      this.lastElems = [e, this.lastElems[0]];
      this.made++; this.sincePill++;
      const r1 = this.rPill(), r2 = this.rPill(), r3 = this.rPill();
      let pill = null, pillIdx = 0;
      if (this.made > 10 && this.sincePill >= 9 && r1 < 0.08) {
        pill = r2 < 0.4 ? 'arinma' : r2 < 0.7 ? 'zaman' : 'kilic';
        pillIdx = Math.floor(r3 * 4); this.sincePill = 0;
      }
      return { shape, e, pill, pillIdx };
    }
    fillQueue() { while (this.queue.length < 6) this.queue.push(this.makeSpec()); }

    cellsOf(p, x, y, rot) {
      if (x == null) x = p.x; if (y == null) y = p.y; if (rot == null) rot = p.rot;
      return SHAPES[p.shape].rot[rot].map(([cx, cy]) => [cx + x, cy + y]);
    }
    fits(p, x, y, rot) {
      const cs = this.cellsOf(p, x, y, rot);
      for (const [cx, cy] of cs) {
        if (cx < 0 || cx >= W || cy < 0 || cy >= H) return false;
        if (this.board[cy][cx]) return false;
      }
      return true;
    }
    grounded() { const c = this.cur; return c && !this.fits(c, c.x, c.y + 1, c.rot); }
    dropDist() { const c = this.cur; if (!c) return 0; let d = 0; while (this.fits(c, c.x, c.y + d + 1, c.rot)) d++; return d; }

    spawnSpec(spec) {
      const d = SHAPES[spec.shape];
      const p = { shape: spec.shape, e: spec.e, pill: spec.pill || null, pillIdx: spec.pillIdx || 0, rot: 0, x: Math.floor((W - d.n) / 2), y: 0 };
      this.cur = p; this.dropping = null;
      if (!this.fits(p, p.x, p.y, 0)) { this.end('topout'); return false; }
      if (this.fits(p, p.x, p.y + 1, 0)) p.y++;
      this.gAcc = 0; this.lockT = 0; this.resets = 0; this.lowest = p.y;
      this.emit({ t: 'spawn' });
      return true;
    }
    spawn() { const s = this.queue.shift(); this.fillQueue(); return this.spawnSpec(s); }

    // ---------- oyuncu hareketleri ----------
    touched() {
      if (this.grounded() && this.resets < MAX_RESETS) { this.lockT = 0; this.resets++; }
    }
    move(dx) {
      const c = this.cur; if (!c || this.over || this.dropping) return false;
      if (!this.fits(c, c.x + dx, c.y, c.rot)) return false;
      c.x += dx; this.touched(); this.emit({ t: 'move' }); return true;
    }
    rotate(dir) {
      const c = this.cur; if (!c || this.over || this.dropping || c.shape === 'kare') { if (c && c.shape === 'kare') this.emit({ t: 'rotate' }); return false; }
      const nr = (c.rot + dir + 4) % 4;
      for (const [kx, ky] of KICKS) {
        const dx = dir < 0 ? -kx : kx;
        if (this.fits(c, c.x + dx, c.y + ky, nr)) {
          c.x += dx; c.y += ky; c.rot = nr;
          if (c.y > this.lowest) { this.lowest = c.y; this.resets = 0; }
          this.touched(); this.emit({ t: 'rotate', kick: kx !== 0 || ky !== 0 }); return true;
        }
      }
      return false;
    }
    setSoft(on) {
      // Basınca hemen 1 satır iner; basılı tutulursa kısa bir bekleyişten sonra hızla akar
      if (on && !this.soft && this.cur && !this.dropping && !this.over) { this.softStep(); this.gAcc = -110; }
      this.soft = !!on;
    }
    softStep() {
      const c = this.cur; if (!c || this.over || this.dropping) return false;
      if (!this.fits(c, c.x, c.y + 1, c.rot)) return false;
      c.y++; this.score += 1; this.gAcc = 0;
      if (c.y > this.lowest) { this.lowest = c.y; this.resets = 0; }
      return true;
    }
    // Hızlı bırakma: taş ışınlanmaz, görünür şekilde hızla kayarak iner
    hardDrop() {
      const c = this.cur; if (!c || this.over || this.dropping) return;
      this.dropping = { from: this.cellsOf(c), d: 0, acc: 0 };
      this.emit({ t: 'hardStart' });
      if (!this.fits(c, c.x, c.y + 1, c.rot)) this.finishDrop();
    }
    stepDrop(dt) {
      const c = this.cur, D = this.dropping;
      D.acc += dt;
      while (D.acc >= DROP_MS) {
        D.acc -= DROP_MS;
        if (!this.fits(c, c.x, c.y + 1, c.rot)) break;
        c.y++; D.d++; this.score += 2;
      }
      if (!this.fits(c, c.x, c.y + 1, c.rot)) this.finishDrop();
    }
    finishDrop() {
      const D = this.dropping, c = this.cur; this.dropping = null;
      this.emit({ t: 'hard', d: D.d, from: D.from, e: c.e });
      this.lock();
    }
    holdPiece() {
      const c = this.cur; if (!c || this.holdUsed || this.over || this.dropping) return false;
      const spec = { shape: c.shape, e: c.e, pill: c.pill, pillIdx: c.pillIdx };
      const h = this.hold; this.hold = spec; this.holdUsed = true;
      this.emit({ t: 'hold' });
      if (h) this.spawnSpec(h); else this.spawn();
      return true;
    }

    gravityMs() {
      let g = GRAV[Math.min(this.realm - 1, GRAV.length - 1)];
      if (this.slowT > 0) g *= 2.5;
      if (this.soft) g = Math.min(g, 32);
      return g;
    }

    // ---------- zaman akışı ----------
    update(dt) {
      if (this.over) return;
      this.time += dt;
      if (this.timeLimit && this.time >= this.timeLimit) { this.time = this.timeLimit; this.end('time'); return; }
      if (this.slowT > 0) { this.slowT = Math.max(0, this.slowT - dt); if (this.slowT === 0) this.emit({ t: 'slowEnd' }); }
      if (this.trib) this.updateTrib(dt);
      if (this.over) return;
      if (!this.cur) {
        this.spawnDelay -= dt;
        if (this.spawnDelay <= 0) this.spawn();
        return;
      }
      if (this.dropping) { this.stepDrop(dt); return; }
      const c = this.cur, g = this.gravityMs();
      if (this.fits(c, c.x, c.y + 1, c.rot)) {
        this.gAcc += dt; this.lockT = 0;
        while (this.gAcc >= g && this.fits(c, c.x, c.y + 1, c.rot)) {
          this.gAcc -= g; c.y++;
          if (this.soft) this.score += 1;
          if (c.y > this.lowest) { this.lowest = c.y; this.resets = 0; }
        }
      }
      if (!this.fits(c, c.x, c.y + 1, c.rot)) {
        this.gAcc = 0; this.lockT += dt;
        if (this.lockT >= LOCK_DELAY) this.lock();
      }
    }

    lock(opt) {
      opt = opt || {};
      const c = this.cur; if (!c) return;
      this.dropping = null;
      const cells = this.cellsOf(c);
      let pillPos = null, allHidden = true;
      cells.forEach(([x, y], i) => {
        this.board[y][x] = { e: c.e, cr: opt.crackCol === x ? 1 : 0 };
        if (y >= HID) allHidden = false;
        if (c.pill && i === c.pillIdx) pillPos = { x, y };
      });
      this.cur = null; this.pieces++; this.holdUsed = false;
      this.emit({ t: 'lock', cells, e: c.e, struck: opt.crackCol != null });
      const cl = this.clearLines();
      if (!cl && allHidden) { this.end('lockout'); return; }
      if (c.pill) this.applyPill(c.pill, pillPos);
      this.spawnDelay = cl ? 230 : (c.pill ? 180 : 0);
      if (!this.trib && this.qi >= this.need()) this.startTrib();
    }

    addQi(n) {
      if (this.trib) return 0;
      const before = this.qi;
      this.qi = Math.min(this.need(), this.qi + n);
      return this.qi - before;
    }

    clearLines() {
      const full = [];
      for (let y = 0; y < H; y++) if (this.board[y].every(Boolean)) full.push(y);
      if (!full.length) { this.combo = -1; return null; }
      const n = full.length, R = this.realm;
      this.combo++;
      const rows = [], chainSteps = [];
      let qi = 0, mult = 0;
      for (let i = full.length - 1; i >= 0; i--) {   // alttan yukarı
        const y = full[i], row = this.board[y];
        const cnt = {};
        row.forEach(c => { if (c.e !== 'kul') cnt[c.e] = (cnt[c.e] || 0) + 1; });
        let max = 0; for (const e in cnt) max = Math.max(max, cnt[e]);
        let dom = null;
        if (max >= 5) {
          const cands = Object.keys(cnt).filter(e => cnt[e] === max);
          dom = (this.lastDom && cands.indexOf(NEXT[this.lastDom]) >= 0) ? NEXT[this.lastDom]
            : (cands.indexOf(this.lastDom) >= 0 ? this.lastDom : cands[0]);
        }
        const uy = max >= 10 ? 1.5 : max >= 8 ? 0.8 : max >= 6 ? 0.4 : 0;
        if (max >= 10) this.st.pure++; else if (uy > 0) this.st.harmony++;
        let step = 0;
        if (dom) {
          if (this.lastDom && dom === NEXT[this.lastDom]) { this.chain++; step = this.chain; }
          else if (dom !== this.lastDom || !this.chain) this.chain = 1;
          if (step >= 2) chainSteps.push({ from: this.lastDom, e: dom, k: step });
          this.lastDom = dom;
          this.st.maxChain = Math.max(this.st.maxChain, this.chain);
        }
        rows.push({ y, elems: row.map(c => c.e), dom, max, uy, step });
        qi += 10 * (1 + uy); mult += uy;
      }
      const base = [0, 100, 300, 500, 800][Math.min(n, 4)] * R;
      const pts = Math.round(base * (1 + mult / n));
      let chainPts = 0, chainQi = 0;
      chainSteps.forEach(s => { chainPts += 150 * (s.k - 1) * R; chainQi += 6 * (s.k - 1); });
      const comboPts = this.combo > 0 ? 50 * this.combo * R : 0;
      if (n >= 4) { qi += 15; this.st.quads++; }
      qi += chainQi;
      const keep = this.board.filter((_, y) => full.indexOf(y) < 0);
      while (keep.length < H) keep.unshift(new Array(W).fill(null));
      this.board = keep;
      this.lines += n;
      const total = pts + chainPts + comboPts;
      this.score += total;
      this.st.maxCombo = Math.max(this.st.maxCombo, this.combo);
      const got = this.addQi(Math.round(qi));
      const res = { t: 'clear', n, rows, chainSteps, combo: this.combo, pts: total, qi: Math.round(qi), qiGot: got, sealed: !!this.trib };
      this.emit(res);
      return res;
    }

    applyPill(type, pos) {
      const R = this.realm;
      this.st.pills[type]++;
      if (type === 'arinma') {
        const row = this.board[H - 1];
        const elems = row.map(c => c ? c.e : null);
        const count = elems.filter(Boolean).length;
        this.board.splice(H - 1, 1); this.board.unshift(new Array(W).fill(null));
        this.score += 120 * R; const q = this.addQi(5);
        this.emit({ t: 'pill', type, row: H - 1, elems, count, qi: q });
      } else if (type === 'zaman') {
        this.slowT = SLOW_MS;
        this.emit({ t: 'pill', type });
      } else if (type === 'kilic') {
        const x = pos ? pos.x : 4; const cells = [];
        for (let y = 0; y < H; y++) if (this.board[y][x]) { cells.push({ y, e: this.board[y][x].e }); this.board[y][x] = null; }
        this.score += 30 * cells.length * R; const q = this.addQi(cells.length);
        this.emit({ t: 'pill', type, col: x, cells, qi: q });
      }
    }

    // ---------- Yıldırım Sınavı ----------
    startTrib() {
      const P = tribParams(this.realm);
      this.trib = { t: 0, dur: P.dur, P, hearts: 3, next: 1400, warns: [] };
      this.emit({ t: 'tribStart', dur: P.dur });
    }
    pickCol() {
      const c = this.cur; let col;
      if (c && this.rSky() < 0.4) {
        const xs = this.cellsOf(c).map(a => a[0]);
        col = xs[Math.floor(this.rSky() * xs.length)];
      } else {
        col = Math.floor(this.rSky() * W);
        if (col === this.lastStrikeCol) col = (col + 1 + Math.floor(this.rSky() * (W - 1))) % W;
      }
      this.lastStrikeCol = col;
      return col;
    }
    updateTrib(dt) {
      const T = this.trib, slow = this.slowT > 0 ? 0.55 : 1;
      T.t += dt;
      T.next -= dt * slow;
      if (T.next <= 0 && T.t < T.dur - T.P.warn) {
        const cols = [this.pickCol()];
        if (this.rSky() < T.P.double) { let c2 = Math.floor(this.rSky() * W); if (c2 === cols[0]) c2 = (c2 + 3) % W; cols.push(c2); }
        cols.forEach(col => T.warns.push({ col, left: T.P.warn, max: T.P.warn }));
        this.emit({ t: 'warn', cols });
        T.next = T.P.interval;
      }
      for (let i = T.warns.length - 1; i >= 0; i--) {
        const w = T.warns[i]; w.left -= dt * slow;
        if (w.left <= 0) { T.warns.splice(i, 1); this.strike(w.col); if (this.over || !this.trib) return; }
      }
      if (T.t >= T.dur && !T.warns.length) this.endTrib(true);
    }
    strike(col) {
      const T = this.trib; this.st.strikes++;
      const c = this.cur;
      if (c && this.cellsOf(c).some(a => a[0] === col)) {
        T.hearts--; this.st.hits++;
        const d = this.dropDist(); c.y += d;
        const cells = this.cellsOf(c);
        const ys = cells.filter(a => a[0] === col).map(a => a[1]);
        this.emit({ t: 'strike', col, y: Math.min.apply(null, ys), hit: true, hearts: T.hearts });
        this.lock({ crackCol: col });
        if (this.over) return;
        if (T.hearts <= 0 && this.trib) this.endTrib(false);
        return;
      }
      let y = 0; while (y < H && !this.board[y][col]) y++;
      let res = 'bos';
      if (y < H) {
        const cell = this.board[y][col];
        if (cell.cr) { this.board[y][col] = null; res = 'kirildi'; } else { cell.cr = 1; res = 'catladi'; }
      }
      this.emit({ t: 'strike', col, y, hit: false, res });
    }
    endTrib(ok) {
      this.trib = null;
      if (ok) {
        this.st.tribOk++;
        this.realm++; this.qi = 0;
        const bonus = 500 * this.realm; this.score += bonus;
        this.emit({ t: 'tribEnd', ok: true, bonus });
        this.emit({ t: 'realm', realm: this.realm, name: realmName(this.realm) });
      } else {
        this.st.tribFail++;
        this.qi = Math.floor(this.need() * 0.4);
        // Kül satırı alttan yükselir (bir boşluklu)
        const hole = Math.floor(this.rSky() * W);
        const top = this.board.shift();
        const row = new Array(W).fill(null).map((_, x) => x === hole ? null : { e: 'kul', cr: 0 });
        this.board.push(row);
        this.emit({ t: 'tribEnd', ok: false });
        if (top.some(Boolean)) { this.end('topout'); return; }
        const c = this.cur;
        if (c && !this.fits(c, c.x, c.y, c.rot)) {
          if (this.fits(c, c.x, c.y - 1, c.rot)) c.y--; else { this.end('topout'); return; }
        }
      }
    }

    end(reason) {
      if (this.over) return;
      this.over = true; this.reason = reason; this.trib = this.trib || null;
      this.emit({ t: 'gameover', reason });
    }

    summary() {
      return {
        mode: this.mode, score: this.score, lines: this.lines, realm: this.realm, realmName: realmName(this.realm),
        time: Math.round(this.time), pieces: this.pieces, reason: this.reason, st: this.st, seed: this.seed
      };
    }

    // ---------- deneme yardımcıları ----------
    debugQi(n) { this.addQi(n == null ? this.need() : n); if (!this.trib && this.qi >= this.need()) this.startTrib(); }
    debugPill(type) { this.queue[0].pill = type; this.queue[0].pillIdx = 0; }
  }

  const API = { W, H, HID, ELEMS, ELEM_AD, NEXT, PILL_AD, PILL_ACK, REALMS, SHAPES, SHAPE_IDS, GRAV, Game, need, realmName, tribParams, GRADES, grade, hashStr, rng };
  root.BlokCore = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
