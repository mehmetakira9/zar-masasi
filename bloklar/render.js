// Kültivasyon Blokları — çizim: blok dokuları, tahta, efektler, arka plan
(function (root) {
  'use strict';
  const C = root.BlokCore;
  const PAL = {
    agac: { base: '#2fa055', hi: '#8ef0a0', lo: '#0d4a22', glyph: '#eaffee' },
    ates: { base: '#e2502f', hi: '#ffc069', lo: '#6e140b', glyph: '#fff4d8' },
    toprak: { base: '#b8823a', hi: '#f3d48c', lo: '#553510', glyph: '#fff3d8' },
    metal: { base: '#a3afc0', hi: '#ffffff', lo: '#465163', glyph: '#ffffff' },
    su: { base: '#2f84e0', hi: '#9ad8ff', lo: '#0d3570', glyph: '#eaf8ff' },
    kul: { base: '#4d4d57', hi: '#8a8a96', lo: '#202027', glyph: '#a9a9b5' }
  };
  const PILL_COL = { arinma: '#7dffcf', zaman: '#c7a2ff', kilic: '#9ff3ff' };

  // Âlem temaları: arka plan, vurgu rengi, dağlar
  const THEMES = [
    { a: '#07141b', b: '#103a40', acc: '#5fe0c8', mote: '#a5fff0', mtn: '#0b2b30', orb: '#c8fff4' },
    { a: '#0d0b1f', b: '#2a2153', acc: '#a89bff', mote: '#d6ceff', mtn: '#191438', orb: '#e6e0ff' },
    { a: '#160f04', b: '#45300b', acc: '#ffc94d', mote: '#ffe6a0', mtn: '#2a1c06', orb: '#fff0b8' },
    { a: '#1a0b19', b: '#4a1f3d', acc: '#ff8fc4', mote: '#ffd0e6', mtn: '#2b1026', orb: '#ffe0ef' },
    { a: '#05122a', b: '#0f3a74', acc: '#6fc6ff', mote: '#c8ecff', mtn: '#0a2248', orb: '#e0f4ff' },
    { a: '#05040b', b: '#1d1236', acc: '#c99dff', mote: '#e2ccff', mtn: '#100a20', orb: '#f0e6ff' },
    { a: '#03130c', b: '#0d4029', acc: '#6dffb2', mote: '#c4ffe0', mtn: '#082a1a', orb: '#e2fff0' },
    { a: '#1a0505', b: '#521212', acc: '#ff805c', mote: '#ffc8b4', mtn: '#2e0808', orb: '#ffe0d4' },
    { a: '#0a0d14', b: '#29334b', acc: '#dfe9ff', mote: '#ffffff', mtn: '#151b29', orb: '#ffffff' },
    { a: '#16112b', b: '#463b75', acc: '#ffe98f', mote: '#fff6c8', mtn: '#241d45', orb: '#fffbe0' }
  ];
  function theme(r) { return THEMES[(r - 1) % THEMES.length]; }

  function rr(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  // ---------- element simgeleri (birim: -1..1) ----------
  function glyphPath(g, e) {
    g.beginPath();
    if (e === 'ates') {
      g.moveTo(0, -1); g.bezierCurveTo(0.5, -0.5, 0.8, 0, 0.62, 0.45);
      g.quadraticCurveTo(0.45, 0.95, 0, 0.95); g.quadraticCurveTo(-0.45, 0.95, -0.62, 0.45);
      g.bezierCurveTo(-0.75, 0.05, -0.45, -0.1, -0.3, -0.45); g.quadraticCurveTo(-0.1, -0.15, 0, -1); g.closePath();
    } else if (e === 'su') {
      g.moveTo(0, -1); g.bezierCurveTo(0.25, -0.55, 0.72, -0.15, 0.72, 0.28);
      g.arc(0, 0.28, 0.72, 0, Math.PI, false); g.bezierCurveTo(-0.72, -0.15, -0.25, -0.55, 0, -1); g.closePath();
    } else if (e === 'agac') {
      g.moveTo(0, -1); g.quadraticCurveTo(0.95, -0.25, 0.05, 0.78); g.lineTo(0.05, 1); g.lineTo(-0.05, 1); g.lineTo(-0.05, 0.78);
      g.quadraticCurveTo(-0.95, -0.25, 0, -1); g.closePath();
    } else if (e === 'metal') {
      g.arc(0, 0, 0.88, 0, Math.PI * 2); g.moveTo(0.3, -0.3); g.lineTo(-0.3, -0.3); g.lineTo(-0.3, 0.3); g.lineTo(0.3, 0.3); g.closePath();
    } else if (e === 'toprak') {
      g.moveTo(-0.98, 0.72); g.lineTo(-0.35, -0.62); g.lineTo(0.02, 0.08); g.lineTo(0.38, -0.3); g.lineTo(0.98, 0.72); g.closePath();
    } else {
      g.moveTo(-0.6, -0.6); g.lineTo(0.6, 0.6); g.moveTo(0.6, -0.6); g.lineTo(-0.6, 0.6);
    }
  }
  function glyphDetail(g, e, col) {
    g.strokeStyle = col; g.lineCap = 'round';
    if (e === 'agac') { g.lineWidth = 0.08; g.beginPath(); g.moveTo(0, -0.7); g.lineTo(0, 0.75); g.moveTo(0, -0.1); g.lineTo(0.3, -0.35); g.moveTo(0, 0.25); g.lineTo(-0.3, 0); g.stroke(); }
    if (e === 'ates') { g.fillStyle = col; g.beginPath(); g.moveTo(0, -0.1); g.quadraticCurveTo(0.38, 0.3, 0.22, 0.6); g.quadraticCurveTo(0, 0.85, -0.22, 0.6); g.quadraticCurveTo(-0.3, 0.3, 0, -0.1); g.fill(); }
    if (e === 'su') { g.lineWidth = 0.1; g.beginPath(); g.arc(-0.2, 0.3, 0.38, Math.PI * 0.95, Math.PI * 1.45); g.stroke(); }
    if (e === 'toprak') { g.lineWidth = 0.08; g.beginPath(); g.moveTo(-0.35, -0.62); g.lineTo(-0.2, -0.32); g.lineTo(-0.5, -0.32); g.closePath(); g.stroke(); }
  }
  function drawGlyph(g, e, cx, cy, s, fill, detail) {
    g.save(); g.translate(cx, cy); g.scale(s, s);
    glyphPath(g, e);
    if (e === 'kul') { g.strokeStyle = fill; g.lineWidth = 0.18; g.lineCap = 'round'; g.stroke(); }
    else { g.fillStyle = fill; g.fill('evenodd'); if (detail) glyphDetail(g, e, detail); }
    g.restore();
  }

  // ---------- blok dokusu (önceden çizilip saklanır) ----------
  const texCache = new Map();
  function tex(e, px) {
    px = Math.max(8, Math.round(px));
    const key = e + px; let cv = texCache.get(key); if (cv) return cv;
    cv = document.createElement('canvas'); cv.width = cv.height = px;
    const g = cv.getContext('2d'), p = PAL[e], m = px * 0.035, r = px * 0.17, w = px - 2 * m;
    const lg = g.createLinearGradient(0, 0, px, px);
    lg.addColorStop(0, p.hi); lg.addColorStop(0.42, p.base); lg.addColorStop(1, p.lo);
    rr(g, m, m, w, w, r); g.fillStyle = lg; g.fill();
    g.save(); rr(g, m, m, w, w, r); g.clip();
    // element dokusu
    const R = C.rng(C.hashStr(e));
    g.globalAlpha = 1;
    if (e === 'ates') { for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(255,225,140,0.28)'; g.beginPath(); g.arc(R() * px, R() * px, px * (0.02 + R() * 0.03), 0, 7); g.fill(); } }
    if (e === 'su') { g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = px * 0.04; for (let k = 0; k < 3; k++) { const y0 = px * (0.25 + k * 0.28); g.beginPath(); for (let x = 0; x <= px; x += px / 10) g.lineTo(x, y0 + Math.sin(x / px * 6.28 * 1.5 + k) * px * 0.04); g.stroke(); } }
    if (e === 'agac') { g.strokeStyle = 'rgba(0,40,10,0.22)'; g.lineWidth = px * 0.03; for (let k = 0; k < 4; k++) { const x0 = px * (0.15 + k * 0.24); g.beginPath(); g.moveTo(x0, 0); g.bezierCurveTo(x0 + px * 0.08, px * 0.35, x0 - px * 0.08, px * 0.65, x0, px); g.stroke(); } }
    if (e === 'metal') { g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = px * 0.02; for (let k = -px; k < px; k += px * 0.12) { g.beginPath(); g.moveTo(k, px); g.lineTo(k + px, 0); g.stroke(); } }
    if (e === 'toprak') { for (let i = 0; i < 16; i++) { g.fillStyle = R() < 0.5 ? 'rgba(70,35,0,0.3)' : 'rgba(255,240,200,0.18)'; g.fillRect(R() * px, R() * px, px * 0.035, px * 0.035); } }
    if (e === 'kul') { g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = px * 0.03; g.beginPath(); g.moveTo(px * 0.2, px * 0.1); g.lineTo(px * 0.45, px * 0.45); g.lineTo(px * 0.35, px * 0.8); g.moveTo(px * 0.45, px * 0.45); g.lineTo(px * 0.85, px * 0.55); g.stroke(); }
    // iç pano ve parlama
    const ip = px * 0.15;
    const rg = g.createRadialGradient(px * 0.4, px * 0.38, px * 0.05, px * 0.5, px * 0.5, px * 0.55);
    rg.addColorStop(0, 'rgba(255,255,255,0.18)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, px, px);
    rr(g, ip, ip, px - 2 * ip, px - 2 * ip, r * 0.6); g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = Math.max(1, px * 0.025); g.stroke();
    const sh = g.createLinearGradient(0, 0, 0, px * 0.45);
    sh.addColorStop(0, 'rgba(255,255,255,0.38)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sh; g.beginPath(); g.moveTo(m, m + r); g.quadraticCurveTo(px * 0.5, px * 0.28, px - m, m + r); g.lineTo(px - m, m); g.lineTo(m, m); g.closePath(); g.fill();
    g.restore();
    // simge
    g.save(); g.shadowColor = p.hi; g.shadowBlur = px * 0.18;
    drawGlyph(g, e, px / 2, px / 2 + px * 0.02, px * 0.25, hexA(p.glyph, 0.82), hexA(p.lo, 0.55));
    g.restore();
    // kenar
    rr(g, m + 0.5, m + 0.5, w - 1, w - 1, r); g.strokeStyle = hexA(p.lo, 0.9); g.lineWidth = Math.max(1, px * 0.03); g.stroke();
    rr(g, m + px * 0.04, m + px * 0.04, w - px * 0.08, w - px * 0.08, r * 0.8); g.strokeStyle = hexA(p.hi, 0.35); g.lineWidth = Math.max(1, px * 0.02); g.stroke();
    texCache.set(key, cv); return cv;
  }
  function crackTex(px) {
    px = Math.max(8, Math.round(px));
    const key = 'crack' + px; let cv = texCache.get(key); if (cv) return cv;
    cv = document.createElement('canvas'); cv.width = cv.height = px; const g = cv.getContext('2d');
    g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); g.moveTo(px * 0.55, px * 0.05); g.lineTo(px * 0.45, px * 0.32); g.lineTo(px * 0.62, px * 0.5); g.lineTo(px * 0.38, px * 0.72); g.lineTo(px * 0.5, px * 0.96); g.moveTo(px * 0.62, px * 0.5); g.lineTo(px * 0.92, px * 0.62); g.moveTo(px * 0.45, px * 0.32); g.lineTo(px * 0.12, px * 0.25); };
    path(); g.strokeStyle = 'rgba(10,10,20,0.75)'; g.lineWidth = px * 0.08; g.stroke();
    path(); g.strokeStyle = 'rgba(220,240,255,0.85)'; g.lineWidth = px * 0.03; g.stroke();
    texCache.set(key, cv); return cv;
  }

  function drawPill(g, type, cx, cy, s, now) {
    const col = PILL_COL[type], pulse = 0.75 + 0.25 * Math.sin(now / 180);
    g.save();
    const halo = g.createRadialGradient(cx, cy, s * 0.2, cx, cy, s * 1.25);
    halo.addColorStop(0, hexA(col, 0.65 * pulse)); halo.addColorStop(1, hexA(col, 0));
    g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, s * 1.25, 0, 7); g.fill();
    const bg = g.createRadialGradient(cx - s * 0.3, cy - s * 0.3, s * 0.1, cx, cy, s);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.35, col); bg.addColorStop(1, hexA('#10131c', 0.95));
    g.fillStyle = bg; g.beginPath(); g.arc(cx, cy, s * 0.78, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = Math.max(1, s * 0.09); g.stroke();
    g.translate(cx, cy); g.scale(s, s);
    g.fillStyle = '#0d1018'; g.strokeStyle = '#0d1018'; g.lineWidth = 0.13; g.lineCap = 'round';
    if (type === 'arinma') { // üç yapraklı lotus
      for (let i = 0; i < 3; i++) { g.save(); g.rotate(-0.7 + i * 0.7); g.beginPath(); g.ellipse(0, -0.2, 0.13, 0.32, 0, 0, 7); g.fill(); g.restore(); }
      g.beginPath(); g.moveTo(-0.38, 0.25); g.quadraticCurveTo(0, 0.45, 0.38, 0.25); g.stroke();
    } else if (type === 'zaman') { // kum saati mührü
      g.beginPath(); g.moveTo(-0.3, -0.38); g.lineTo(0.3, -0.38); g.lineTo(0, 0); g.lineTo(0.3, 0.38); g.lineTo(-0.3, 0.38); g.lineTo(0, 0); g.closePath(); g.fill();
    } else { // kılıç
      g.beginPath(); g.moveTo(0, -0.5); g.lineTo(0.09, -0.35); g.lineTo(0.09, 0.2); g.lineTo(-0.09, 0.2); g.lineTo(-0.09, -0.35); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-0.26, 0.22); g.lineTo(0.26, 0.22); g.stroke(); g.beginPath(); g.moveTo(0, 0.24); g.lineTo(0, 0.48); g.stroke();
    }
    g.restore();
  }

  function drawCell(g, e, x, y, cs, o) {
    o = o || {};
    if (o.alpha != null) g.globalAlpha = o.alpha;
    g.drawImage(tex(e, cs * (o.dpr || 1)), x, y, cs, cs);
    if (o.cr) g.drawImage(crackTex(cs * (o.dpr || 1)), x, y, cs, cs);
    g.globalAlpha = 1;
  }

  // ---------- parça önizleme (tut / sıradaki) ----------
  function drawSpec(g, spec, cx, cy, cs, dpr, now, dim) {
    const d = C.SHAPES[spec.shape], cells = d.rot[0];
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    cells.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const ox = cx - (x1 - x0 + 1) * cs / 2 - x0 * cs, oy = cy - (y1 - y0 + 1) * cs / 2 - y0 * cs;
    cells.forEach(([x, y], i) => {
      drawCell(g, spec.e, ox + x * cs, oy + y * cs, cs, { dpr, alpha: dim ? 0.35 : 1 });
      if (spec.pill && i === spec.pillIdx && !dim) drawPill(g, spec.pill, ox + x * cs + cs / 2, oy + y * cs + cs / 2, cs * 0.42, now);
    });
  }

  // ---------- üretim döngüsü çarkı ----------
  function drawCycle(g, size, lastDom, chain, now, big) {
    const cx = size / 2, cy = size / 2 + (big ? 0 : size * 0.02), R = size * 0.36, nr = size * (big ? 0.13 : 0.125);
    const pos = C.ELEMS.map((e, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
    const next = lastDom ? C.NEXT[lastDom] : null;
    // oklar
    g.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const [x1, y1] = pos[i], [x2, y2] = pos[(i + 1) % 5];
      const a = Math.atan2(y2 - y1, x2 - x1), sx = x1 + Math.cos(a) * nr * 1.25, sy = y1 + Math.sin(a) * nr * 1.25, ex = x2 - Math.cos(a) * nr * 1.3, ey = y2 - Math.sin(a) * nr * 1.3;
      const active = lastDom && C.ELEMS[i] === lastDom;
      g.strokeStyle = active ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.22)'; g.lineWidth = Math.max(1, size * (active ? 0.02 : 0.012));
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
      const h = size * 0.045; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - Math.cos(a - 0.5) * h, ey - Math.sin(a - 0.5) * h); g.moveTo(ex, ey); g.lineTo(ex - Math.cos(a + 0.5) * h, ey - Math.sin(a + 0.5) * h); g.stroke();
    }
    C.ELEMS.forEach((e, i) => {
      const [x, y] = pos[i], p = PAL[e];
      if (e === lastDom) { const hg = g.createRadialGradient(x, y, nr * 0.5, x, y, nr * 2); hg.addColorStop(0, hexA(p.hi, 0.6)); hg.addColorStop(1, hexA(p.hi, 0)); g.fillStyle = hg; g.beginPath(); g.arc(x, y, nr * 2, 0, 7); g.fill(); }
      const bg = g.createRadialGradient(x - nr * 0.3, y - nr * 0.3, nr * 0.1, x, y, nr);
      bg.addColorStop(0, p.hi); bg.addColorStop(0.5, p.base); bg.addColorStop(1, p.lo);
      g.fillStyle = bg; g.beginPath(); g.arc(x, y, nr, 0, 7); g.fill();
      g.strokeStyle = e === lastDom ? '#fff' : hexA(p.lo, 1); g.lineWidth = Math.max(1, size * 0.012); g.stroke();
      drawGlyph(g, e, x, y, nr * 0.55, hexA(p.glyph, 0.9));
      if (e === next) {
        const k = 0.5 + 0.5 * Math.sin(now / 200);
        g.setLineDash([size * 0.025, size * 0.02]); g.lineDashOffset = -now / 60;
        g.strokeStyle = hexA(p.hi, 0.5 + 0.5 * k); g.lineWidth = Math.max(1.2, size * 0.018);
        g.beginPath(); g.arc(x, y, nr * 1.4, 0, 7); g.stroke(); g.setLineDash([]);
      }
    });
    if (chain >= 2 || big) {
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 ' + Math.round(size * (big ? 0.15 : 0.17)) + 'px Georgia, serif';
      g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 4;
      g.fillText(big ? '五' : '×' + chain, cx, cy + (big ? 0 : size * 0.01));
      g.shadowBlur = 0;
    }
  }

  // ---------- efektler ----------
  const FX = {
    parts: [], flashes: [], bolts: [], sweeps: [], trails: [], shake: 0, flash: 0, flashCol: '#fff',
    reset() { this.parts.length = 0; this.flashes.length = 0; this.bolts.length = 0; this.sweeps.length = 0; this.trails.length = 0; this.shake = 0; this.flash = 0; },
    burst(x, y, col, n, sp, life, size) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = (0.3 + Math.random()) * (sp || 6);
        this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (sp || 6) * 0.3, life: 0, max: (life || 600) * (0.6 + Math.random() * 0.6), col, size: (size || 0.12) * (0.5 + Math.random()) });
      }
      if (this.parts.length > 700) this.parts.splice(0, this.parts.length - 700);
    },
    clearRows(rows) {
      rows.forEach(r => {
        const vy = r.y - C.HID;
        this.flashes.push({ y: vy, t: 0, max: 420, uy: r.uy, col: r.dom ? PAL[r.dom].hi : '#ffffff' });
        r.elems.forEach((e, x) => this.burst(x + 0.5, vy + 0.5, PAL[e].hi, r.uy > 0 ? 7 : 4, r.uy > 0 ? 9 : 6, 700));
      });
    },
    bolt(col, vy, big) {
      const pts = [[col + 0.5, -1]]; let x = col + 0.5;
      const end = Math.max(0, vy + 0.5), steps = 9;
      for (let i = 1; i <= steps; i++) { x = col + 0.5 + (Math.random() - 0.5) * (i === steps ? 0.1 : 0.9); pts.push([x, -1 + (end + 1) * i / steps]); }
      const branch = []; const bi = 3 + Math.floor(Math.random() * 4);
      if (pts[bi]) { let [bx, by] = pts[bi]; branch.push([bx, by]); for (let k = 0; k < 3; k++) { bx += (Math.random() - 0.5) * 1.4; by += 0.8; branch.push([bx, by]); } }
      this.bolts.push({ pts, branch, t: 0, max: 360 });
      this.burst(col + 0.5, end, '#dff3ff', big ? 26 : 16, 10, 600, 0.14);
      this.shake = Math.max(this.shake, big ? 10 : 6); this.flash = big ? 0.55 : 0.35; this.flashCol = '#e8f4ff';
    },
    sweepRow(vy, col) { this.sweeps.push({ kind: 'row', y: vy, t: 0, max: 600, col }); },
    sweepCol(x, col) { this.sweeps.push({ kind: 'col', x, t: 0, max: 600, col }); },
    trail(cells, e) { this.trails.push({ cells, col: PAL[e].hi, t: 0, max: 220 }); },
    update(dt) {
      const s = dt / 16.67;
      for (let i = this.parts.length - 1; i >= 0; i--) {
        const p = this.parts[i]; p.life += dt; if (p.life >= p.max) { this.parts.splice(i, 1); continue; }
        p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; p.vy += 9 * dt / 1000; p.vx *= Math.pow(0.97, s);
      }
      [this.flashes, this.bolts, this.sweeps, this.trails].forEach(a => { for (let i = a.length - 1; i >= 0; i--) { a[i].t += dt; if (a[i].t >= a[i].max) a.splice(i, 1); } });
      this.shake = Math.max(0, this.shake - dt * 0.03); this.flash = Math.max(0, this.flash - dt * 0.0025);
    }
  };

  // ---------- tahta ----------
  function drawBoard(g, game, v) {
    const cs = v.cs, W = C.W, VH = C.H - C.HID, bw = W * cs, bh = VH * cs, now = v.now, dpr = v.dpr;
    g.clearRect(-20, -20, bw + 40, bh + 40);
    // pano
    rr(g, 0, 0, bw, bh, cs * 0.18);
    const pg = g.createLinearGradient(0, 0, 0, bh); pg.addColorStop(0, 'rgba(6,9,16,0.86)'); pg.addColorStop(1, 'rgba(10,14,24,0.9)');
    g.fillStyle = pg; g.fill();
    g.save(); rr(g, 0, 0, bw, bh, cs * 0.18); g.clip();
    g.strokeStyle = 'rgba(255,255,255,0.045)'; g.lineWidth = 1;
    g.beginPath(); for (let x = 1; x < W; x++) { g.moveTo(x * cs + 0.5, 0); g.lineTo(x * cs + 0.5, bh); } for (let y = 1; y < VH; y++) { g.moveTo(0, y * cs + 0.5); g.lineTo(bw, y * cs + 0.5); } g.stroke();
    // zaman mührü etkisi
    if (game.slowT > 0) {
      const k = Math.min(1, game.slowT / 1000);
      g.fillStyle = 'rgba(150,110,255,' + (0.08 * k) + ')'; g.fillRect(0, 0, bw, bh);
      g.strokeStyle = 'rgba(199,162,255,' + (0.25 * k) + ')'; g.lineWidth = cs * 0.08;
      g.beginPath(); g.arc(bw / 2, bh / 2, bw * 0.38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * game.slowT / 10000); g.stroke();
    }
    // yıldırım uyarıları
    if (game.trib) {
      g.fillStyle = 'rgba(120,160,255,0.05)'; g.fillRect(0, 0, bw, bh);
      game.trib.warns.forEach(w => {
        const k = 1 - w.left / w.max, fl = 0.5 + 0.5 * Math.sin(now / (60 - 40 * k));
        const lg = g.createLinearGradient(0, 0, 0, bh);
        lg.addColorStop(0, 'rgba(255,240,170,' + (0.25 + 0.35 * k * fl) + ')'); lg.addColorStop(1, 'rgba(255,90,90,' + (0.04 + 0.12 * k) + ')');
        g.fillStyle = lg; g.fillRect(w.col * cs, 0, cs, bh);
        g.strokeStyle = 'rgba(255,230,150,' + (0.4 + 0.5 * fl) + ')'; g.lineWidth = 2; g.strokeRect(w.col * cs + 1, 1, cs - 2, bh - 2);
        // şimşek işareti
        g.save(); g.translate(w.col * cs + cs / 2, cs * 0.6); g.scale(cs * 0.4, cs * 0.4);
        g.fillStyle = 'rgba(255,245,190,' + (0.6 + 0.4 * fl) + ')';
        g.beginPath(); g.moveTo(0.2, -1); g.lineTo(-0.5, 0.15); g.lineTo(0, 0.15); g.lineTo(-0.2, 1); g.lineTo(0.5, -0.15); g.lineTo(0, -0.15); g.closePath(); g.fill(); g.restore();
      });
    }
    // yerleşik bloklar
    for (let y = C.HID; y < C.H; y++) for (let x = 0; x < W; x++) {
      const c = game.board[y][x]; if (c) drawCell(g, c.e, x * cs, (y - C.HID) * cs, cs, { dpr, cr: c.cr });
    }
    // satır parlamaları
    FX.flashes.forEach(f => {
      const k = f.t / f.max, a = (1 - k);
      g.fillStyle = hexA(f.col, 0.75 * a); g.fillRect(0, f.y * cs + cs * 0.5 * k * 0.6, bw, cs * (1 - k * 0.6));
      g.fillStyle = 'rgba(255,255,255,' + (0.9 * a * a) + ')'; g.fillRect(bw * k * 0.5 - 2, f.y * cs, bw * (1 - k), cs);
    });
    // süpürmeler (haplar)
    FX.sweeps.forEach(s => {
      const k = s.t / s.max, a = 1 - k;
      if (s.kind === 'row') { const lg = g.createLinearGradient(0, 0, bw, 0); lg.addColorStop(Math.max(0, k - 0.3), hexA(s.col, 0)); lg.addColorStop(k, hexA(s.col, 0.9 * a + 0.1)); lg.addColorStop(Math.min(1, k + 0.05), hexA(s.col, 0)); g.fillStyle = lg; g.fillRect(0, s.y * cs - cs * 0.3, bw, cs * 1.6); }
      else { const w = cs * (0.4 + 0.8 * a); g.fillStyle = hexA(s.col, 0.85 * a); g.fillRect(s.x * cs + cs / 2 - w / 2, 0, w, bh); g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.fillRect(s.x * cs + cs / 2 - 1.5, 0, 3, bh); }
    });
    // iz (sert bırakma)
    FX.trails.forEach(tr => {
      const a = 1 - tr.t / tr.max;
      tr.cells.forEach(([x, y0, y1]) => { const lg = g.createLinearGradient(0, (y0 - C.HID) * cs, 0, (y1 - C.HID + 1) * cs); lg.addColorStop(0, hexA(tr.col, 0)); lg.addColorStop(1, hexA(tr.col, 0.35 * a)); g.fillStyle = lg; g.fillRect(x * cs + cs * 0.1, (y0 - C.HID) * cs, cs * 0.8, (y1 - y0 + 1) * cs); });
    });
    // hayalet ve aktif parça
    const c = game.cur;
    if (c && !game.over) {
      const cells = game.cellsOf(c);
      if (v.ghost) {
        const d = game.dropDist();
        if (d > 0) cells.forEach(([x, y]) => {
          const gy = y + d - C.HID; if (gy < 0) return;
          g.globalAlpha = 0.16; g.drawImage(tex(c.e, cs * dpr), x * cs, gy * cs, cs, cs); g.globalAlpha = 1;
          rr(g, x * cs + 2, gy * cs + 2, cs - 4, cs - 4, cs * 0.16); g.strokeStyle = hexA(PAL[c.e].hi, 0.55); g.lineWidth = 1.5; g.stroke();
        });
      }
      // hızla bırakılırken arkasında ışık izi
      if (game.dropping && game.dropping.d > 0) {
        const tops = {};
        game.dropping.from.forEach(([x, y]) => { tops[x] = tops[x] == null ? y : Math.min(tops[x], y); });
        cells.forEach(([x, y]) => {
          const y0 = Math.max(C.HID, tops[x] != null ? tops[x] : y), y1 = y;
          if (y1 <= y0) return;
          const lg = g.createLinearGradient(0, (y0 - C.HID) * cs, 0, (y1 - C.HID) * cs);
          lg.addColorStop(0, hexA(PAL[c.e].hi, 0)); lg.addColorStop(1, hexA(PAL[c.e].hi, 0.4));
          g.fillStyle = lg; g.fillRect(x * cs + cs * 0.12, (y0 - C.HID) * cs, cs * 0.76, (y1 - y0) * cs);
        });
      }
      g.save(); g.shadowColor = hexA(PAL[c.e].hi, 0.7); g.shadowBlur = cs * 0.35;
      cells.forEach(([x, y]) => { if (y >= C.HID) g.drawImage(tex(c.e, cs * dpr), x * cs, (y - C.HID) * cs, cs, cs); });
      g.restore();
      // kilitlenme yaklaşırken parlaklık
      if (game.grounded() && game.lockT > 0) { const k = game.lockT / 500; g.globalAlpha = 0.25 * k; g.fillStyle = '#fff'; cells.forEach(([x, y]) => { if (y >= C.HID) g.fillRect(x * cs + 2, (y - C.HID) * cs + 2, cs - 4, cs - 4); }); g.globalAlpha = 1; }
      if (c.pill) { const [px, py] = cells[c.pillIdx]; if (py >= C.HID) drawPill(g, c.pill, px * cs + cs / 2, (py - C.HID) * cs + cs / 2, cs * 0.42, now); }
    }
    g.restore();
    // yıldırımlar
    FX.bolts.forEach(b => {
      const a = 1 - b.t / b.max;
      const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * cs, y * cs) : g.moveTo(x * cs, y * cs)); g.stroke(); };
      g.lineJoin = 'round'; g.lineCap = 'round';
      g.save(); g.shadowColor = '#9fd2ff'; g.shadowBlur = cs * 0.8;
      line(b.pts, cs * 0.32 * a, 'rgba(140,190,255,' + 0.5 * a + ')'); line(b.pts, cs * 0.1, 'rgba(255,255,255,' + a + ')');
      if (b.branch.length) line(b.branch, cs * 0.05, 'rgba(220,240,255,' + a * 0.8 + ')');
      g.restore();
    });
    // parçacıklar
    g.save(); g.globalCompositeOperation = 'lighter';
    FX.parts.forEach(p => {
      const a = 1 - p.life / p.max; g.fillStyle = hexA(p.col, a);
      g.beginPath(); g.arc(p.x * cs, p.y * cs, Math.max(0.6, p.size * cs * (0.4 + a * 0.6)), 0, 7); g.fill();
    });
    g.restore();
    // çerçeve
    rr(g, 0.5, 0.5, bw - 1, bh - 1, cs * 0.18); g.strokeStyle = v.acc ? hexA(v.acc, 0.45) : 'rgba(255,255,255,0.2)'; g.lineWidth = 1.5; g.stroke();
    if (FX.flash > 0) { g.fillStyle = hexA(FX.flashCol, FX.flash * 0.5); g.fillRect(0, 0, bw, bh); }
  }

  // ---------- arka plan ----------
  const BG = {
    cv: null, g: null, w: 0, h: 0, realm: 1, motes: [], layer: null, dpr: 1, trib: false, glowT: 0,
    init(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.resize(); },
    resize() {
      this.dpr = Math.min(1.5, root.devicePixelRatio || 1);
      this.w = root.innerWidth; this.h = root.innerHeight;
      this.cv.width = Math.round(this.w * this.dpr); this.cv.height = Math.round(this.h * this.dpr);
      this.build();
      const n = Math.round(Math.min(70, this.w * this.h / 18000));
      this.motes = []; for (let i = 0; i < n; i++) this.motes.push(this.mote(true));
    },
    mote(any) { return { x: Math.random() * this.w, y: any ? Math.random() * this.h : this.h + 10, v: 8 + Math.random() * 22, r: 0.6 + Math.random() * 2.2, ph: Math.random() * 6.28, sw: 10 + Math.random() * 30 }; },
    setRealm(r) { this.realm = r; this.build(); },
    build() {
      if (!this.cv) return;
      const T = theme(this.realm), w = this.cv.width, h = this.cv.height;
      const L = this.layer || (this.layer = document.createElement('canvas')); L.width = w; L.height = h;
      const g = L.getContext('2d');
      const lg = g.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, T.a); lg.addColorStop(1, T.b);
      g.fillStyle = lg; g.fillRect(0, 0, w, h);
      // ay / çekirdek
      const ox = w * 0.78, oy = h * 0.2, orr = Math.min(w, h) * 0.09;
      const og = g.createRadialGradient(ox, oy, orr * 0.2, ox, oy, orr * 4);
      og.addColorStop(0, hexA(T.orb, 0.35)); og.addColorStop(0.3, hexA(T.acc, 0.1)); og.addColorStop(1, hexA(T.acc, 0));
      g.fillStyle = og; g.fillRect(0, 0, w, h);
      g.fillStyle = hexA(T.orb, 0.5); g.beginPath(); g.arc(ox, oy, orr, 0, 7); g.fill();
      // bulut şeritleri
      const R = C.rng(1000 + this.realm);
      for (let i = 0; i < 5; i++) { g.fillStyle = hexA(T.mote, 0.025 + R() * 0.03); const y = h * (0.15 + R() * 0.5); g.beginPath(); g.ellipse(R() * w, y, w * (0.25 + R() * 0.3), h * 0.018, 0, 0, 7); g.fill(); }
      // dağ katmanları
      for (let l = 0; l < 3; l++) {
        const base = h * (0.62 + l * 0.12), amp = h * (0.16 - l * 0.035);
        g.fillStyle = hexA(T.mtn, 0.55 + l * 0.2);
        g.beginPath(); g.moveTo(0, h);
        const f1 = 1.5 + R() * 2, f2 = 4 + R() * 4, p1 = R() * 6, p2 = R() * 6;
        for (let x = 0; x <= w; x += w / 80) {
          const t = x / w; const y = base - amp * (0.55 * Math.abs(Math.sin(t * f1 * Math.PI + p1)) + 0.3 * Math.abs(Math.sin(t * f2 * Math.PI + p2)) + 0.15 * Math.sin(t * 23 + l));
          g.lineTo(x, y);
        }
        g.lineTo(w, h); g.closePath(); g.fill();
        // sis
        const fg = g.createLinearGradient(0, base - amp * 0.3, 0, base + h * 0.1); fg.addColorStop(0, hexA(T.mote, 0)); fg.addColorStop(1, hexA(T.mote, 0.05)); g.fillStyle = fg; g.fillRect(0, base - amp * 0.3, w, h * 0.3);
      }
    },
    draw(now, dt) {
      if (!this.g) return;
      const g = this.g, T = theme(this.realm), d = this.dpr;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(this.layer, 0, 0);
      g.setTransform(d, 0, 0, d, 0, 0);
      g.globalCompositeOperation = 'lighter';
      const sp = this.trib ? 2.2 : 1;
      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        m.y -= m.v * sp * dt / 1000; if (m.y < -10) this.motes[i] = this.mote(false);
        const x = m.x + Math.sin(now / 1500 + m.ph) * m.sw, a = 0.35 + 0.35 * Math.sin(now / 700 + m.ph);
        g.fillStyle = hexA(this.trib ? '#cfe4ff' : T.mote, a * 0.6); g.beginPath(); g.arc(x, m.y, m.r, 0, 7); g.fill();
      }
      if (this.glowT > 0) {
        this.glowT = Math.max(0, this.glowT - dt);
        const k = this.glowT / 2500;
        const rg = g.createRadialGradient(this.w / 2, this.h / 2, 10, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.7);
        rg.addColorStop(0, hexA(T.orb, 0.45 * k)); rg.addColorStop(1, hexA(T.acc, 0));
        g.fillStyle = rg; g.fillRect(0, 0, this.w, this.h);
      }
      g.globalCompositeOperation = 'source-over';
      if (this.trib) { g.fillStyle = 'rgba(10,14,30,0.25)'; g.fillRect(0, 0, this.w, this.h); }
    }
  };

  root.BR = { PAL, PILL_COL, THEMES, theme, tex, drawCell, drawSpec, drawCycle, drawPill, drawGlyph, drawBoard, FX, BG, hexA, rr };
})(window);
