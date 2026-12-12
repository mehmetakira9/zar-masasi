/* Simya Bulmacası — arayüz ve oyun akışı */
'use strict';
const KEY = 'simya-bulmacasi-v1';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const stars = (n, max) => '★'.repeat(n) + (max ? '☆'.repeat(Math.max(0, max - n)) : '');
const starsH = (n, max) => '★'.repeat(n) + `<span class="emp">${'★'.repeat(Math.max(0, max - n))}</span>`;
const trLower = s => String(s || '').toLocaleLowerCase('tr').trim();

/* ---------- Durum ---------- */
function fresh() {
  return { v: 1, gold: 60, xp: 0, un: Object.fromEntries(INGS.filter(i => i.bas).map(i => [i.id, 1])), uses: {}, att: 0, book: {}, shelf: {},
    orders: null, masa: [], ses: true, st: { brew: 0, boom: 0, mud: 0, sold: 0, ord: 0 }, kamp: '', hosgeldin: false, tool: 'kazan', slots: [null, null, null, null], tv: 2 };
}
/* tv 2: evrene özel gizli özellikler (simya-v4). Eski evren kayıtlarında açılmış özellik bilgisi artık tutmaz:
   özellik keşiflerini (kullanım sayıları) sıfırla, yeni başlangıç malzemelerini aç, tarif kitabını koru ama
   kayıtlı karışımları yeni değerlere göre düzelt. Klasik fantastik değişmedi, ona dokunulmaz. */
function migrateTraits(s) {
  if (EV.klasik || s.tv === 2) { s.tv = 2; return s; }
  s.uses = {}; INGS.filter(i => i.bas).forEach(i => { s.un[i.id] = 1; });
  const T = INGS.map(i => i.t), need = Object.keys(s.book).filter(pid => PROD[pid]);
  const works = (pid, c) => { const r = resolve(PROD[pid].al, c.split('+')); return r.type === 'ok' && r.p.id === pid; };
  const fix = {};
  need.forEach(pid => { const b = s.book[pid]; b.combos = (b.combos || []).filter(c => ING[c.split('+')[0]] && c.split('+').every(id => ING[id]) && works(pid, c)); if (!b.combos.includes(b.best)) fix[pid] = b; });
  if (Object.keys(fix).length) {
    const best = {};
    evEnum(T, (ids, v) => {
      for (const al of ['kazan', 'havan', 'damitici', 'kadeh']) {
        const p = evBest(al, v); if (!p || !fix[p.id]) continue;
        const c = ids.map(i => INGS[i].id), q = quality(p, v), own = c.every(id => s.un[id]) ? 1 : 0, sc = q * 10 + own * 5 - c.length;
        if (!best[p.id] || sc > best[p.id].sc) best[p.id] = { sc, key: [...c].sort().join('+') };
      }
    });
    Object.entries(fix).forEach(([pid, b]) => { b.best = b.combos[0] || (best[pid] && best[pid].key) || b.best; if (!b.combos.includes(b.best)) b.combos.unshift(b.best); });
  }
  s.slots = [null, null, null, null]; s.tv = 2; s.yeniOzellik = true;
  return s;
}
/* Her evrenin ilerlemesi ayrı saklanır; Klasik fantastik eski kaydı (KEY) kullanmaya devam eder. */
const EVKEY = 'simya-bulmacasi-evren';
const keyOf = id => id === 'klasik' ? KEY : KEY + '-' + id;
function readEv() { try { const id = localStorage.getItem(EVKEY); return EVREN[id] ? id : 'klasik'; } catch { return 'klasik'; } }
applyEvren(readEv());
function parseState(raw) { try { const o = JSON.parse(raw); if (o && o.v === 1) { const f = fresh(); return Object.assign(f, o, { st: Object.assign(f.st, o.st), tv: o.tv || 1 }); } } catch { } return null; }
function noteMigration() {
  if (!S.yeniOzellik) return; delete S.yeniOzellik; save();
  setTimeout(() => toast(`🔄 ${esc(EV.ad)}: malzemelerin gizli özellikleri bu evrene göre yenilendi. Tarif kitabın duruyor; özellikleri yeniden keşfedeceksin.`, 'good'), 600);
}
function load(id = EV.id) { let r = null; try { r = localStorage.getItem(keyOf(id)); } catch { } return fixSlots(migrateTraits(parseState(r) || fresh())); }
function fixSlots(s) {
  if (!Array.isArray(s.slots) || s.slots.length !== 4) s.slots = [null, null, null, null];
  s.slots = s.slots.map(x => x && ING[x] && s.un[x] ? x : null); if (!TOOL[s.tool]) s.tool = 'kazan'; return s;
}
let S = load();
function save() { try { localStorage.setItem(keyOf(EV.id), JSON.stringify(S)); } catch { toast('Kaydedilemedi: tarayıcı depolaması dolu olabilir', 'bad'); } }

function lvIdx() { let i = 0; LEVELS.forEach((l, k) => { if (S.xp >= l.xp) i = k; }); return i; }
const lvN = () => lvIdx() + 1;
const toolOpen = t => TOOL[t].lv <= lvN();

/* ---------- Simya kuralları ---------- */
function traitsOf(id) { return Object.entries(ING[id].t).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])); }
function knownCount(id) { const u = S.uses[id] || 0, n = u >= 6 ? 3 : u >= 3 ? 2 : u >= 1 ? 1 : 0; return Math.min(n, traitsOf(id).length); }
function knownTraits(id) { return traitsOf(id).slice(0, knownCount(id)); }
function vec(ids) { const v = { s: 0, y: 0, c: 0, g: 0, k: 0, r: 0, x: 0 }; ids.forEach(id => { const t = ING[id].t; for (const a in t) v[a] += t[a]; }); return v; }
function condOK(p, v) { for (const a in p.k) { const n = p.k[a]; if (n > 0 ? v[a] < n : v[a] > n) return false; } return true; }
function noiseBad(p, v) { return AX.filter(a => !(a in p.k) && (a === 'x' ? v.x > 2 : Math.abs(v[a]) > 2)); }
function quality(p, v) { let ex = 0, no = 0; for (const a of AX) { if (a in p.k) ex += Math.abs(v[a]) - Math.abs(p.k[a]); else no += Math.abs(v[a]); } const sc = ex - no * .5; return sc >= 3 ? 2 : sc >= 1 ? 1 : 0; }
function resolve(tool, ids) {
  const v = vec(ids);
  if (v.x >= 3) return { type: 'boom', v };
  const m = PRODS.filter(p => p.al === tool && condOK(p, v) && !noiseBad(p, v).length)
    .sort((a, b) => Object.keys(b.k).length - Object.keys(a.k).length || b.tier - a.tier);
  if (!m.length) return { type: 'mud', v, near: nearMiss(tool, v) };
  return { type: 'ok', p: m[0], v, q: quality(m[0], v) };
}
function nearMiss(tool, v) {
  const ps = PRODS.filter(p => p.al === tool);
  for (const p of ps) { if (condOK(p, v)) { const bad = noiseBad(p, v); if (bad.length) return { p, kind: 'noise', axes: bad }; } }
  for (const p of ps) {
    if (noiseBad(p, v).length) continue;
    const short = Object.entries(p.k).filter(([a, n]) => n > 0 ? v[a] < n : v[a] > n);
    if (short.length && short.every(([a, n]) => Math.abs(v[a] - n) <= 1)) return { p, kind: 'short', axes: short.map(([a, n]) => [a, n]) };
  }
  return null;
}
/* Verim: çoğunlukla 1, sık sık 2, ara sıra 3, çok nadiren 4-5. Kalite ve ustalık yüksek adedi kolaylaştırır.
   Çok nadir kusursuz arıtma: +1-2 adet ve bir kalite artışı (kalite zaten ★★★ ise +1 adet daha). */
function rollYield(q) {
  const lv = lvIdx(), bon = q * .06 + lv * .025, r = Math.random();
  let n = r < .02 + bon * .3 ? (Math.random() < .75 ? 4 : 5) : r < .10 + bon * .9 ? 3 : r < .35 + bon * 1.9 ? 2 : 1;
  const ks = Math.random() < .01 + lv * .004 + q * .005;
  if (ks) { n += Math.random() < .5 ? 2 : 1; if (q < 2) q++; else n++; }
  return { n, q, ks };
}
const yieldRule = () => `başarıda 1 adet; DC'yi 5+ geçersen 2, 10+ geçersen 3 adet; doğal 20 = ${EV.ks} (+1 adet, +1 kalite)`;
function yieldTxt(b) {
  const top = b.top ?? b.n, ad = b.ad || 1;
  return `en iyi üretimde ×${ad} adet · toplam ${top} adet` + (b.ks ? ` · ${b.ks} kez ${EV.ks}` : '');
}
const fx = (e, q) => e.replace(/\{([^}]*)\}/g, (_, s) => { const p = s.split('|'); return p[Math.min(q, p.length - 1)]; });
const condTxt = (a, n) => `en az ${Math.abs(n)} ${traitName(a, n)}`;
const prodLabel = p => S.book[p.id] ? p.ad : `bilinmeyen bir ${trLower(p.tur)}`;

function liqColor(v, empty) {
  if (empty) return '#2b5a86';
  let w = 0, r = 0, g = 0, b = 0;
  for (const a of AX) { const val = v[a]; if (!val) continue; const c = ART.hex(traitColor(a, val)), ww = Math.abs(val); w += ww; r += c[0] * ww; g += c[1] * ww; b += c[2] * ww; }
  if (!w) return '#7d8a96';
  return ART.rgb([r / w, g / w, b / w]);
}
function comboTxt(ids) {
  const cnt = {}; ids.forEach(id => cnt[id] = (cnt[id] || 0) + 1);
  return Object.entries(cnt).map(([id, n]) => (n > 1 ? n + '× ' : '') + ING[id].ad).join(' + ');
}

/* ---------- İpuçları ---------- */
const hintTh = p => [2 + p.tier * 2, 5 + p.tier * 4, 9 + p.tier * 6];
function hintLevel(p) { return hintTh(p).filter(x => S.att >= x).length; }
function hintIng(p) {
  const [a, n] = Object.entries(p.k)[0];
  const score = i => (i.t[a] || 0) * Math.sign(n);
  const c = INGS.filter(i => score(i) > 0).sort((x, y) => score(y) - score(x) || (S.un[y.id] ? 1 : 0) - (S.un[x.id] ? 1 : 0));
  const own = c.find(i => S.un[i.id]); return own ? { i: own, own: true } : c[0] ? { i: c[0], own: false } : null;
}
function hintsHTML(p) {
  const h = hintLevel(p), th = hintTh(p), out = [];
  const [a0, n0] = Object.entries(p.k)[0];
  if (h >= 1) out.push(`<li>🔎 Ana özellik: <b style="color:${traitColor(a0, n0)}">${traitName(a0, n0)}</b>${Math.abs(n0) >= 4 ? ' (çok güçlü)' : Math.abs(n0) >= 3 ? ' (güçlü)' : ''}.</li>`);
  if (h >= 2) out.push(`<li>📐 Gereken: ${Object.entries(p.k).map(([a, n]) => `<b style="color:${traitColor(a, n)}">${condTxt(a, n)}</b>`).join(', ')}. Diğer özellikler 2'yi geçmesin.</li>`);
  if (h >= 3) { const s = hintIng(p); if (s) out.push(`<li>🌿 ${s.own ? '' : 'Pazar\'daki '}<b>${esc(s.i.ad)}</b> işe yarayabilir.</li>`); }
  const nx = th.find(x => x > S.att);
  if (nx != null) out.push(`<li class="muted">Sonraki ipucu ${nx - S.att} deneme sonra açılır.</li>`);
  return `<ul class="hints">${out.join('')}</ul>`;
}

/* ---------- Siparişler ---------- */
function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ensureOrders() {
  const d = today(); if (S.orders && S.orders.day === d) return;
  const L = lvN(), R = rng(hash('simya|' + (EV.klasik ? '' : EV.id + '|') + d));
  const pool = PRODS.filter(p => TOOL[p.al].lv <= L && p.tier <= L + 1);
  const n = L >= 3 ? 4 : 3, list = [], used = new Set(), cust = new Set();
  for (let i = 0; i < n && used.size < pool.length; i++) {
    const cand = pool.filter(p => !used.has(p.id)), ws = cand.map(p => S.book[p.id] ? 1 : 2.2);
    let r = R() * ws.reduce((x, y) => x + y, 0), k = 0; while (k < ws.length - 1 && r > ws[k]) { r -= ws[k]; k++; }
    const p = cand[k]; used.add(p.id);
    let c, guard = 0; do { c = MUSTERI[Math.floor(R() * MUSTERI.length)]; } while (cust.has(c) && ++guard < 50); cust.add(c);
    const minQ = L >= 3 && R() < .35 ? 1 : 0;
    list.push({ pid: p.id, cust: c, minQ, gold: 20 + p.tier * 20 + minQ * 20, xp: 10 + p.tier * 8 + minQ * 6, ing: null, done: false });
  }
  const locked = INGS.filter(i => !S.un[i.id]).sort((a, b) => (a.lv || 0) - (b.lv || 0) || a.fiyat - b.fiyat);
  if (locked.length && list.length) {
    let gi = 0; list.forEach((o, i) => { if (PROD[o.pid].tier > PROD[list[gi].pid].tier) gi = i; });
    list[gi].ing = locked[Math.floor(R() * Math.min(3, locked.length))].id;
  }
  S.orders = { day: d, list }; save();
}
function shelfCount(pid, minQ = 0) { const a = S.shelf[pid] || [0, 0, 0]; return a.slice(minQ).reduce((x, y) => x + y, 0); }
function untilMidnight() { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const s = Math.max(0, (m - n) / 1000 | 0); return `${s / 3600 | 0} sa ${(s % 3600) / 60 | 0} dk`; }

/* ---------- XP / seviye ---------- */
function addXP(n) {
  const b = lvIdx(); S.xp += n; const a = lvIdx();
  if (a > b) setTimeout(() => levelUp(a), 900);
}
function levelUp(i) {
  SES.levelup();
  const tools = TOOLS.filter(t => t.lv === i + 1).map(t => t.ad), ings = INGS.filter(x => x.lv === i + 1).length;
  openModal(`<div class="lvup"><div class="burst">✦</div><h2>Yeni ustalık: ${esc(LEVELS[i].ad)}!</h2>
    ${tools.length ? `<p>🔓 <b>${tools.join(', ')}</b> artık kullanılabilir.</p>` : ''}
    ${ings ? `<p>🧺 Pazar'da <b>${ings}</b> yeni malzeme satışa çıktı.</p>` : ''}
    ${i + 1 === 3 ? '<p>📜 Artık her gün 4 sipariş gelecek; bazıları kaliteli (★★) iş isteyecek.</p>' : ''}
    <button class="btn gold" data-close>Harika!</button></div>`);
  renderTop();
}

/* ---------- Genel arayüz ---------- */
let tab = 'atolye', cat = 'hepsi', bookTab = 'tarif', bookTool = 'hepsi', busy = false, q = '';
const sel = new Set();
function toast(msg, kind) {
  const t = document.createElement('div'); t.className = 'toast ' + (kind || ''); t.innerHTML = msg; $('toasts').append(t);
  setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100);
}
function openModal(html, cls = '') { $('mbox').className = 'mbox ' + cls; $('mbox').innerHTML = html; $('modal').hidden = false; requestAnimationFrame(() => $('modal').classList.add('on')); }
function closeModal() { $('modal').classList.remove('on'); setTimeout(() => { $('modal').hidden = true; $('mbox').innerHTML = ''; }, 180); if (tab === 'atolye') { updateStage(); } }
$('modal').addEventListener('click', e => { if (e.target === $('modal') || e.target.closest('[data-close]')) closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) closeModal(); });

function renderTop() {
  const i = lvIdx(), cur = LEVELS[i], nx = LEVELS[i + 1];
  const pct = nx ? Math.round((S.xp - cur.xp) / (nx.xp - cur.xp) * 100) : 100;
  $('lvName').textContent = cur.ad;
  $('evIc').textContent = EV.ic; $('evAd').textContent = EV.ad; $('evBtn').title = 'Evren: ' + EV.ad + ' (değiştir)';
  $('lvBar').style.width = pct + '%';
  $('lvTxt').textContent = nx ? `${S.xp - cur.xp} / ${nx.xp - cur.xp} XP` : `${S.xp} XP · en yüksek ustalık`;
  $('gold').textContent = S.gold;
  $('sesBtn').textContent = S.ses ? '🔊' : '🔇';
  $('sesBtn').setAttribute('aria-label', S.ses ? 'Sesi kapat' : 'Sesi aç');
  const ord = S.orders ? S.orders.list.filter(o => !o.done && shelfCount(o.pid, o.minQ) > 0).length : 0;
  const b = document.querySelector('.tabs [data-t="siparis"] .badge'); if (b) { b.textContent = ord || ''; b.hidden = !ord; }
}
function go(t) {
  tab = t; document.querySelectorAll('.tabs [data-t]').forEach(b => b.setAttribute('aria-current', b.dataset.t === t ? 'page' : 'false'));
  ensureOrders(); render(); renderTop(); window.scrollTo({ top: 0 });
}
function render() { $('view').innerHTML = VIEWS[tab](); if (tab === 'atolye') updateStage(true); }

function chips(id) {
  const all = traitsOf(id), kn = knownTraits(id);
  return kn.map(([a, v]) => `<span class="tc" style="--c:${traitColor(a, v)}" title="${traitName(a, v)} ${Math.abs(v)}">${traitIcon(a, v)}${Math.abs(v)}</span>`).join('') +
    '<span class="tc qm" title="Henüz bilinmeyen özellik">?</span>'.repeat(all.length - kn.length);
}
function readingHTML(v) {
  return `<div class="reading">${AX.map(a => {
    const val = v[a], A = AXIS[a], div = 'neg' in A, w = Math.min(100, Math.abs(val) / 6 * 100), col = val ? traitColor(a, val) : '#555';
    const lab = val ? `${traitName(a, val)} ${Math.abs(val)}` : '—';
    const bar = div ? `<div class="trk div"><i style="--c:${col};width:${w / 2}%;${val < 0 ? 'right:50%' : 'left:50%'}"></i></div>` : `<div class="trk"><i style="--c:${col};width:${w}%;left:0"></i></div>`;
    return `<div class="rrow${a === 'x' && val >= 3 ? ' hot' : ''}"><span class="rl">${A.ad}</span>${bar}<span class="rv" style="color:${val ? col : ''}">${lab}</span></div>`;
  }).join('')}</div>`;
}

/* ---------- Görünümler ---------- */
const VIEWS = {};
VIEWS.atolye = () => {
  const tools = TOOLS.map(t => {
    const open = toolOpen(t.id);
    return `<button class="tool ${S.tool === t.id ? 'on' : ''}" data-act="tool" data-id="${t.id}" ${open ? '' : 'disabled'} aria-pressed="${S.tool === t.id}" title="${esc(t.d)}">${ART.toolIcon[t.id]}<span>${t.ad}</span>${open ? '' : `<small>🔒 ${LEVELS[t.lv - 1].ad}</small>`}</button>`;
  }).join('');
  const cats = [['hepsi', 'Tümü'], ...Object.entries(KAT)].map(([k, v]) => `<button class="chip ${cat === k ? 'on' : ''}" data-act="cat" data-id="${k}">${v}</button>`).join('');
  return `<section class="atolye">
    <div class="lab">
      <div class="tools">${tools}</div>
      <div class="stage" id="stage"><div class="aura"></div><div id="appWrap"></div><div class="fx" id="fx"></div><div class="tooldesc" id="toolDesc"></div></div>
      <div class="mix" id="mix">
        <div class="slots" id="slots"></div>
        <div class="pred" id="pred"></div>
        <div class="mixbtns"><button class="btn ghost" data-act="clear">Boşalt</button><button class="btn gold brew" id="brewBtn" data-act="brew"></button></div>
      </div>
    </div>
    <div class="shelfcol">
      <div class="shelfhead"><h3>Malzemeler</h3><div class="chips">${cats}</div></div>
      <div class="ings" id="ings"></div>
      <p class="muted small">Malzemeye dokun → karışıma eklenir. Renkli işaretler bildiğin özellikler, <b>?</b> henüz bilinmeyenler. Daha fazla malzeme 🧺 Pazar'da.</p>
    </div></section>`;
};
function renderIngs() {
  const list = INGS.filter(i => S.un[i.id] && (cat === 'hepsi' || i.kat === cat));
  $('ings').innerHTML = list.map(i => `<button class="ingc" data-act="add" data-id="${i.id}" title="${esc(i.d)}">${ART.ing(i.id)}<span class="nm">${esc(i.ad)}</span><span class="tcs">${chips(i.id)}</span></button>`).join('') ||
    '<p class="muted">Bu türde açık malzeme yok. Pazar\'a bak.</p>';
}
function renderSlots() {
  $('slots').innerHTML = S.slots.map((id, k) => id
    ? `<button class="slot full" data-act="rm" data-k="${k}" aria-label="${esc(ING[id].ad)} çıkar">${ART.ing(id)}<span>${esc(ING[id].ad)}</span><b class="x">✕</b></button>`
    : `<div class="slot empty"><span>${k < 2 ? 'Malzeme ' + (k + 1) : 'İsteğe bağlı'}</span></div>`).join('');
  const ids = S.slots.filter(Boolean);
  const kv = { s: 0, y: 0, c: 0, g: 0, k: 0, r: 0, x: 0 }; let unk = false;
  ids.forEach(id => { knownTraits(id).forEach(([a, v]) => kv[a] += v); if (knownCount(id) < traitsOf(id).length) unk = true; });
  const parts = AX.filter(a => kv[a]).map(a => `<span class="tc" style="--c:${traitColor(a, kv[a])}">${traitIcon(a, kv[a])}${Math.abs(kv[a])} ${traitName(a, kv[a])}</span>`).join('');
  $('pred').innerHTML = ids.length ? `<span class="muted">Bildiklerine göre:</span> ${parts || '<span class="muted">—</span>'}${unk ? ' <span class="tc qm">+ ?</span>' : ''}` : '<span class="muted">2–4 malzeme koy, sonra karıştır.</span>';
  const b = $('brewBtn'); b.textContent = '⚗️ ' + TOOL[S.tool].fiil; b.disabled = ids.length < 2 || busy;
}
function setLiq(col) { document.querySelectorAll('#stage .liq, #stage .drip').forEach(e => e.style.fill = col); const st = $('stage'); if (st) st.style.setProperty('--liq', col); }
function updateStage(full) {
  if (!$('stage')) return;
  if (full) { $('appWrap').innerHTML = ART.apparatus[S.tool]; $('stage').dataset.tool = S.tool; $('toolDesc').textContent = TOOL[S.tool].d; renderIngs(); }
  renderSlots();
  const ids = S.slots.filter(Boolean); setLiq(liqColor(vec(ids), !ids.length));
  $('stage').classList.toggle('busy', ids.length > 0);
}

VIEWS.kitap = () => {
  const disc = Object.keys(S.book).length;
  const tabs = [['tarif', `Tarifler <small>${disc}/${PRODS.length}</small>`], ['malz', 'Malzemeler'], ...(S.masa.length ? [['masa', `Masadan <small>${S.masa.length}</small>`]] : [])]
    .map(([k, v]) => `<button class="chip ${bookTab === k ? 'on' : ''}" data-act="btab" data-id="${k}">${v}</button>`).join('');
  let body = '';
  if (bookTab === 'tarif') {
    const tf = [['hepsi', 'Tümü'], ...TOOLS.map(t => [t.id, t.ad])].map(([k, v]) => `<button class="chip sm ${bookTool === k ? 'on' : ''}" data-act="btool" data-id="${k}">${v}</button>`).join('');
    body = `<div class="bookbar"><input class="in" id="bq" placeholder="Tariflerde ara…" value="${esc(q)}" aria-label="Tariflerde ara"><div class="chips">${tf}</div></div>
      <div class="bookact"><button class="btn sm" data-act="selall">☑ Bulunanların hepsini seç</button><button class="btn sm" data-act="claudeAll">📋 Claude için kopyala</button><span class="muted small">Seçtiğin tarifleri Zar Masası'na gönderebilirsin. "Claude için kopyala" seçili tarifleri (seçim yoksa hepsini) DnD sohbetine yapıştırılacak metin olarak kopyalar.</span></div>
      <div class="recipes" id="recipes">${recipeCards()}</div>`;
  } else if (bookTab === 'malz') {
    body = `<p class="muted">Bir malzemeyi kullandıkça özelliklerini öğrenirsin: 1., 3. ve 6. kullanımda birer özellik açılır. Zıt özellikler birbirini götürür.</p>
      <div class="legend">${['s', 'y', 'c', 'g'].map(a => `<span><b style="color:${AXIS[a].posC}">${AXIS[a].posI} ${AXIS[a].pos}</b> ↔ <b style="color:${AXIS[a].negC}">${AXIS[a].negI} ${AXIS[a].neg}</b></span>`).join('')}
      ${['k', 'r', 'x'].map(a => `<span><b style="color:${AXIS[a].posC}">${AXIS[a].posI} ${AXIS[a].pos}</b></span>`).join('')}</div>
      <div class="mlist">${INGS.map(i => {
        const open = S.un[i.id], kn = knownTraits(i.id), all = traitsOf(i.id);
        return `<article class="mcard ${open ? '' : 'locked'}">${ART.ing(i.id)}<div><h4>${esc(i.ad)} <small>${KAT[i.kat]}</small></h4><p class="small muted">${esc(i.d)}</p>
          <div class="tcs">${open ? kn.map(([a, v]) => `<span class="tc" style="--c:${traitColor(a, v)}">${traitIcon(a, v)} ${traitName(a, v)} ${Math.abs(v)}</span>`).join('') + '<span class="tc qm">?</span>'.repeat(all.length - kn.length) : '<span class="muted small">🔒 Pazar\'da ya da sipariş ödülü olarak açılır</span>'}</div>
          ${open ? `<p class="small muted">${S.uses[i.id] || 0} kez kullanıldı</p>` : ''}</div></article>`;
      }).join('')}</div>`;
  } else {
    body = `<p class="muted">Zar Masası'ndan aldığın tarifler (yalnızca okumak için).</p><div class="recipes">${S.masa.map((r, k) => `<article class="rcard masa"><div class="rhead"><div class="ric">📜</div><div><h4>${esc(r.ad)}</h4><p class="small muted">${esc(r.tur || '')}${r.durum ? ' · ' + esc(r.durum) : ''}</p></div><button class="btn sm ghost" data-act="masadel" data-k="${k}" aria-label="Sil">✕</button></div>
      ${r.mal ? `<p><b>Malzemeler:</b> ${esc(r.mal)}</p>` : ''}${r.sonuc ? `<p><b>Etki:</b> ${esc(r.sonuc)}</p>` : ''}${r.zar ? `<p class="small muted">🎲 ${esc(r.zar)}</p>` : ''}${r.not ? `<p class="small muted">${esc(r.not)}</p>` : ''}</article>`).join('')}</div>`;
  }
  return `<section class="kitap"><div class="ptitle"><h2>📖 Tarif Kitabı</h2><div class="chips">${tabs}</div></div>${body}</section>${sendBar()}`;
};
function recipeCards() {
  const qq = trLower(q);
  const ps = PRODS.filter(p => (bookTool === 'hepsi' || p.al === bookTool) && (!qq || (S.book[p.id] && trLower(p.ad + ' ' + p.tur + ' ' + p.e).includes(qq))));
  const out = []; let lockedN = 0;
  for (const p of ps) {
    const b = S.book[p.id];
    if (!toolOpen(p.al) && !b) { lockedN++; continue; }
    if (b) {
      out.push(`<article class="rcard ${sel.has(p.id) ? 'sel' : ''}" id="r-${p.id}">
        <div class="rhead"><label class="pick" title="Zar Masası'na göndermek için seç"><input type="checkbox" data-act="sel" data-id="${p.id}" ${sel.has(p.id) ? 'checked' : ''}><span></span></label>
          ${ART.prod(p.id, 'ric')}<div><h4>${esc(p.ad)} <span class="q">${starsH(b.q + 1, 3)}</span></h4><p class="small muted">${p.tur} · ${TOOL[p.al].ad} · ${ZORLUK[p.tier]} (DC ${DC[p.tier]})</p></div></div>
        <p class="eff">${esc(fx(p.e, b.q))}</p>
        <p class="small"><b>Malzemeler:</b> ${esc(comboTxt(b.best.split('+')))}${b.combos.length > 1 ? ` <span class="muted">(+${b.combos.length - 1} başka karışım)</span>` : ''}</p>
        <p class="small muted">${b.n} kez yapıldı · ${esc(yieldTxt(b))} · ${new Date(b.t).toLocaleDateString('tr-TR')} tarihinde keşfedildi</p>
        <div class="rbtns"><button class="btn sm" data-act="redo" data-id="${p.id}">⚗️ Tekrar yap</button><button class="btn sm" data-act="send1" data-id="${p.id}">🎲 Zar Masası'na</button><button class="btn sm" data-act="claude1" data-id="${p.id}">📋 Claude</button></div></article>`);
    } else {
      out.push(`<article class="rcard unk" id="r-${p.id}"><div class="rhead"><div class="ric qmark">?</div><div><h4>??? <span class="small muted">${p.tur}</span></h4><p class="small muted">${TOOL[p.al].ad} · ${ZORLUK[p.tier]}</p></div></div>
        <p class="small ist">“${esc(p.ist)}”</p>${hintsHTML(p)}</article>`);
    }
  }
  if (lockedN) out.push(`<article class="rcard unk lockedcard"><div class="rhead"><div class="ric qmark">🔒</div><div><h4>${lockedN} gizli tarif daha</h4><p class="small muted">Henüz açılmamış aletlerle yapılır. Ustalığın arttıkça açılır.</p></div></div></article>`);
  return out.join('') || '<p class="muted">Aramana uyan tarif yok.</p>';
}
function sendBar() {
  if (tab !== 'kitap' || !sel.size) return '';
  return `<div class="sendbar"><span><b>${sel.size}</b> tarif seçili</span><button class="btn ghost sm" data-act="selnone">Temizle</button><button class="btn sm" data-act="claudeAll" title="Claude için kopyala">📋 Claude</button><button class="btn gold" data-act="send">🎲 Zar Masası'na</button></div>`;
}

VIEWS.siparis = () => {
  const L = S.orders.list;
  const cards = L.map((o, k) => {
    const p = PROD[o.pid], b = S.book[p.id], have = shelfCount(p.id, o.minQ);
    return `<article class="ocard ${o.done ? 'done' : ''}">
      <div class="ohead"><div class="avatar">${esc(o.cust[0])}</div><div><h4>${esc(o.cust)}</h4><p class="ist">“${esc(p.ist)}”</p></div></div>
      <div class="owant">${b ? ART.prod(p.id, 'ric') : '<div class="ric qmark">?</div>'}<div><b>${b ? esc(p.ad) : 'Bilinmeyen tarif'}</b><p class="small muted">${p.tur} · ${TOOL[p.al].ad}${toolOpen(p.al) ? '' : ' 🔒'} · ${ZORLUK[p.tier]}${o.minQ ? ' · <b class="q">en az ★★</b>' : ''}</p></div></div>
      <p class="reward">🪙 ${o.gold} · ✨ ${o.xp} XP${o.ing ? ` · 🎁 ${ART.ing(o.ing, 'mini')} <b>${esc(ING[o.ing].ad)}</b>` : ''}</p>
      ${o.done ? '<p class="okmsg">✔ Teslim edildi</p>' : `<div class="rbtns">${have ? `<button class="btn gold" data-act="deliver" data-k="${k}">Teslim et <small>(rafta ${have})</small></button>` : `<span class="muted small">Rafında yok.</span>`}
        ${b ? `<button class="btn sm" data-act="redo" data-id="${p.id}">⚗️ Yap</button>` : `<button class="btn sm" data-act="hint" data-id="${p.id}">🔎 İpuçları</button>`}</div>`}
    </article>`;
  }).join('');
  return `<section class="siparis"><div class="ptitle"><h2>📜 Günün siparişleri</h2><span class="muted small">Yeni siparişler: ${untilMidnight()} sonra</span></div>
    <p class="muted">Müşteriler kapıda. İstediklerini yap, raftan teslim et; altın, XP ve bazen yeni malzeme kazan.</p>
    <div class="orders">${cards}</div></section>`;
};

VIEWS.pazar = () => {
  const L = lvN();
  const shelf = PRODS.filter(p => shelfCount(p.id)).map(p => {
    const a = S.shelf[p.id];
    return `<div class="shelfitem">${ART.prod(p.id, 'ric')}<div class="si"><b>${esc(p.ad)}</b><span class="small muted">${a.map((n, qq) => n ? `${stars(qq + 1)} ×${n}` : '').filter(Boolean).join(' · ')}</span></div>
      <button class="btn sm" data-act="sell" data-id="${p.id}">Sat 🪙${price(p, a.findIndex(n => n > 0))}</button></div>`;
  }).join('');
  const locked = INGS.filter(i => !S.un[i.id]).sort((a, b) => (a.lv || 0) - (b.lv || 0) || a.fiyat - b.fiyat);
  const buy = locked.map(i => {
    const ok = (i.lv || 1) <= L;
    return `<article class="buycard ${ok ? '' : 'locked'}">${ART.ing(i.id)}<div><h4>${esc(i.ad)} <small>${KAT[i.kat]}</small></h4><p class="small muted">${esc(i.d)}</p></div>
      ${ok ? `<button class="btn ${S.gold >= i.fiyat ? 'gold' : ''}" data-act="buy" data-id="${i.id}" ${S.gold >= i.fiyat ? '' : 'disabled'}>🪙 ${i.fiyat}</button>` : `<span class="small muted">🔒 ${LEVELS[(i.lv || 1) - 1].ad}</span>`}</article>`;
  }).join('');
  return `<section class="pazar"><div class="ptitle"><h2>🧺 Pazar</h2><span class="goldbig">🪙 ${S.gold}</span></div>
    <h3>Rafın</h3><div class="shelf">${shelf || '<p class="muted">Rafın boş. Yaptığın her ürün buraya gelir; siparişlere teslim edebilir ya da satabilirsin.</p>'}</div>
    <h3>Malzeme satın al</h3><p class="muted small">Bir kez alınan malzeme kalıcı olarak açılır, istediğin kadar kullanabilirsin.</p>
    <div class="buy">${buy || '<p class="muted">Bütün malzemeler açık. Tebrikler, usta!</p>'}</div></section>`;
};
const price = (p, qq) => 4 + p.tier * 6 + Math.max(0, qq) * 4;

VIEWS.ayar = () => `<section class="ayar"><div class="ptitle"><h2>⚙ Ayarlar</h2></div>
  <div class="card"><h3>🌍 Evren</h3><p class="small">Şu an: <b>${EV.ic} ${esc(EV.ad)}</b><br><span class="muted">Bu evrende yapılanlar: ${esc(EV.turler.join(', '))}</span></p><button class="btn" data-act="evren">Evren değiştir</button></div>
  <div class="card"><h3>Nasıl oynanır?</h3><button class="btn" data-act="help">📘 Kuralları göster</button></div>
  <div class="card"><h3>Ses</h3><button class="btn" data-act="ses">${S.ses ? '🔊 Ses açık — kapat' : '🔇 Ses kapalı — aç'}</button></div>
  <div class="card"><h3>📥 Zar Masası'ndan tarif al</h3><p class="muted small">Zar Masası → ⚗️ Tarifler → <b>"Simya'ya aktar"</b> düğmesinin verdiği kodu buraya yapıştır.</p>
    <textarea id="masaIn" class="in code" rows="4" placeholder='{"app":"simya-bulmacasi","tur":"tarifler", …}'></textarea>
    <div class="rbtns"><button class="btn" data-act="pasteMasa">📋 Panodan yapıştır</button><button class="btn gold" data-act="importMasa">Al</button></div></div>
  <div class="card"><h3>Yedek</h3><p class="muted small">İlerlemeni dosyaya kaydet; telefona/bilgisayara taşı.</p>
    <div class="rbtns"><button class="btn" data-act="backup">⬇ Yedek indir</button><button class="btn" data-act="restore">⬆ Yedek yükle</button></div></div>
  <div class="card"><h3>İstatistik</h3><p class="small">Deneme: <b>${S.att}</b> · Başarılı: <b>${S.st.brew - S.st.mud - S.st.boom}</b> · Çamur: <b>${S.st.mud}</b> · Patlama: <b>${S.st.boom}</b> · ${esc(EV.ks)}: <b>${S.st.ks || 0}</b> · Teslim edilen sipariş: <b>${S.st.ord}</b> · Keşfedilen tarif: <b>${Object.keys(S.book).length}/${PRODS.length}</b></p></div>
  <div class="card danger"><h3>Sıfırla</h3><button class="btn" data-act="reset">🗑 Bu evrendeki ilerlemeyi sıfırla</button></div></section>`;

/* ---------- Karıştırma ---------- */
function spawn(kind, n) {
  const fxl = $('fx'); if (!fxl) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'); s.className = kind;
    s.style.left = (30 + Math.random() * 40) + '%'; s.style.top = (25 + Math.random() * 30) + '%';
    s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); s.style.setProperty('--dy', (-60 - Math.random() * 120) + 'px');
    s.style.animationDelay = (Math.random() * .25) + 's'; fxl.append(s); setTimeout(() => s.remove(), 1800);
  }
}
async function brew() {
  const ids = S.slots.filter(Boolean); if (ids.length < 2 || busy) return;
  busy = true; $('brewBtn').disabled = true;
  const st = $('stage'); if (matchMedia('(max-width: 760px)').matches) st.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const res = resolve(S.tool, ids), dur = S.tool === 'kadeh' ? 2800 : 2100;
  // öğrenme
  const before = Object.fromEntries(ids.map(id => [id, knownCount(id)]));
  [...new Set(ids)].forEach(id => S.uses[id] = (S.uses[id] || 0) + 1);
  const learned = []; [...new Set(ids)].forEach(id => { const k = knownCount(id); traitsOf(id).slice(before[id], k).forEach(([a, v]) => learned.push([id, a, v])); });
  S.att++; S.st.brew++;
  st.classList.remove('ok', 'mud', 'boom'); st.classList.add('brewing'); SES.brew(S.tool, dur / 1000);
  const fin = res.type === 'ok' ? res.p.renk : res.type === 'mud' ? '#5d4c38' : '#2b2622';
  setTimeout(() => setLiq(ART.mix(liqColor(res.v), '#ffffff', .25)), dur * .3);
  setTimeout(() => setLiq(fin), dur * .7);
  await sleep(dur);
  st.classList.remove('brewing');
  let isNew = false;
  if (res.type === 'ok') {
    const y = rollYield(res.q); res.q0 = res.q; res.q = y.q; res.n = y.n; res.ks = y.ks;
    const p = res.p, key = [...ids].sort().join('+'); let b = S.book[p.id];
    if (!b) { isNew = true; b = S.book[p.id] = { t: Date.now(), n: 0, q: res.q, best: key, combos: [] }; S.gold += p.tier * 10; addXP(15 + p.tier * 25); }
    b.top = (b.top ?? b.n) + res.n; b.ad = Math.max(b.ad || 1, res.n); b.son = res.n; if (res.ks) { b.ks = (b.ks || 0) + 1; S.st.ks = (S.st.ks || 0) + 1; }
    b.n++; if (res.q > b.q) { b.q = res.q; b.best = key; } if (!b.combos.includes(key)) { b.combos.push(key); if (b.combos.length > 8) b.combos.shift(); }
    (S.shelf[p.id] = S.shelf[p.id] || [0, 0, 0])[res.q] += res.n;
    addXP(3 + res.q + (res.ks ? 10 : 0));
    st.classList.add('ok'); spawn('spark', isNew || res.ks ? 26 : 14 + res.n * 2); isNew || res.ks ? SES.discover() : SES.success(res.q);
  } else if (res.type === 'mud') { S.st.mud++; addXP(1); st.classList.add('mud'); spawn('glop', 6); SES.mud(); }
  else { S.st.boom++; addXP(1); st.classList.add('boom'); spawn('smoke', 12); spawn('spark', 10); SES.boom(); document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 600); }
  save(); renderTop();
  await sleep(res.type === 'boom' ? 900 : 650);
  showResult(res, isNew, learned, ids);
  st.classList.remove('ok', 'mud', 'boom');
  busy = false; renderSlots(); renderIngs();
}
function showResult(res, isNew, learned, ids) {
  const lrn = learned.length ? `<div class="learn">🧠 Yeni öğrendin: ${learned.map(([id, a, v]) => `<b>${esc(ING[id].ad)}</b> → <span class="tc" style="--c:${traitColor(a, v)}">${traitIcon(a, v)} ${traitName(a, v)} ${Math.abs(v)}</span>`).join(' · ')}</div>` : '';
  const used = `<p class="small muted">${esc(TOOL[S.tool].ad)}: ${esc(comboTxt(ids))}</p>`;
  let h;
  if (res.type === 'ok') {
    const p = res.p;
    h = `<div class="res ok">${isNew ? '<div class="ribbon">✨ Yeni keşif! Tarif kitabına yazıldı</div>' : ''}
      ${res.ks ? `<div class="ribbon ks">🌟 ${esc(EV.ks)}! Kusursuz arıtma: ${res.q > res.q0 ? '+1 kalite, ' : ''}ekstra adet</div>` : ''}
      <div class="rbig">${ART.prod(p.id, 'big')}${res.n > 1 ? `<b class="adetb">×${res.n}</b>` : ''}</div><h2>${esc(p.ad)}</h2><p class="q big">${starsH(res.q + 1, 3)}</p>
      <p class="adet">${res.n} adet ${res.n >= 4 ? '— çok nadir bir verim!' : res.n === 3 ? '— bereketli bir arıtma!' : res.n === 2 ? '— güzel verim' : ''} <span class="muted small">(rafa eklendi)</span></p>
      <p class="small muted">${p.tur} · ${ZORLUK[p.tier]} · ${esc(EV.zar)} DC ${DC[p.tier]}</p>
      <p class="eff">${esc(fx(p.e, res.q))}</p>${used}${lrn}
      <details><summary>Okuma (karışımın özellikleri)</summary>${readingHTML(res.v)}</details>
      <div class="rbtns center"><button class="btn gold" data-close>Devam</button>${isNew ? `<button class="btn" data-act="send1" data-id="${p.id}">🎲 Zar Masası'na</button>` : ''}</div></div>`;
  } else if (res.type === 'mud') {
    let near = '';
    if (res.near) {
      const n = res.near, nm = esc(prodLabel(n.p));
      near = n.kind === 'noise' ? `<p class="near">🤏 Neredeyse <b>${nm}</b> oluyordu, ama karışımda fazla <b>${n.axes.map(a => traitName(a, res.v[a])).join(', ')}</b> vardı. İstenmeyen özellikler 2'yi geçmemeli.</p>`
        : `<p class="near">🤏 <b>${nm.charAt(0).toLocaleUpperCase('tr') + nm.slice(1)}</b> oluşmaya çok yakındı; biraz daha <b>${n.axes.map(([a, v]) => traitName(a, v)).join(', ')}</b> gerekiyordu.</p>`;
    }
    h = `<div class="res mud"><div class="rbig">${ART.prod('camur', 'big')}</div><h2>Çamur!</h2><p class="muted">Karışım hiçbir tarife uymadı ve kazanın dibinde koyu bir bulamaç kaldı.</p>${near}${used}${lrn}
      <h4>Okuma</h4>${readingHTML(res.v)}<div class="rbtns center"><button class="btn gold" data-close>Tekrar dene</button></div></div>`;
  } else {
    h = `<div class="res boom"><div class="rbig">${ART.prod('boom', 'big')}</div><h2>PATLAMA!</h2><p>Kararsızlık <b>${res.v.x}</b> oldu ve karışım suratında patladı. Kaşların biraz yandı ama yaşıyorsun.</p>
      <p class="near">⚠ Kararsız malzemeler toplamda 3'e ulaşınca karışım patlar.</p>${used}${lrn}
      <h4>Okuma</h4>${readingHTML(res.v)}<div class="rbtns center"><button class="btn gold" data-close>Toparlan</button></div></div>`;
  }
  openModal(h, 'resm');
}

/* ---------- Zar Masası bağlantısı ---------- */
const TOOL_YAP = { kazan: 'Kazanda kaynatılır', havan: 'Havanda dövülür', damitici: 'Damıtıcıda damıtılır', kadeh: 'Ay Kadehi\'nde ay ışığında bekletilir' };
const toolYap = al => EV.klasik ? TOOL_YAP[al] : `${TOOL[al].ad} (${TOOL[al].fiil})`;
function zmRecipe(pid) {
  const p = PROD[pid], b = S.book[pid], others = b.combos.filter(c => c !== b.best).slice(0, 3).map(c => comboTxt(c.split('+')));
  return { ad: p.ad, tur: p.zm || zmTur(p), mal: comboTxt(b.best.split('+')).replace(/ \+ /g, ', ') + ' — ' + toolYap(p.al),
    sonuc: p.tur + ': ' + fx(p.e, b.q), zar: `${EV.zar} DC ${DC[p.tier]} · Adet: ${yieldRule()}`, durum: b.n >= 5 ? 'Ustalaşıldı' : 'Öğrenildi', kaynak: 'Simya Bulmacası',
    not: `Zorluk: ${ZORLUK[p.tier]} · En iyi kalite ${stars(b.q + 1, 3)} · ${b.n} kez yapıldı · Verim: ${yieldTxt(b)}` + (EV.klasik ? '' : ` · Evren: ${EV.ad}`) + (others.length ? ` · Başka karışımlar: ${others.join('; ')}` : '') };
}
/* DnD sohbetine yapıştırmak için düz metin */
function claudeText(pids) {
  const L = pids.filter(id => S.book[id]).map((id, n) => {
    const p = PROD[id], b = S.book[id];
    return `${n + 1}) ${p.ad} — ${p.tur}, kalite ${stars(b.q + 1, 3)} (${b.q + 1}/3)\n   Etki: ${fx(p.e, b.q)}\n   Malzemeler: ${comboTxt(b.best.split('+'))} — ${toolYap(p.al)}\n   Verim: ${yieldTxt(b)}\n   Yapım zarı: ${EV.zar} DC ${DC[p.tier]} (${ZORLUK[p.tier]})`;
  });
  return `⚗️ Simya Bulmacası tariflerim\nEvren: ${EV.ad}\n\n${L.join('\n\n')}\n\nAdet kuralı: ${yieldRule()}.\n(Bu tarifleri karakterim biliyor. Etkiyi DnD kurallarına göre uygula; zar başarısızsa karışım bozulur.)`;
}
function copyClaude(pids) {
  pids = pids.filter(id => S.book[id]); if (!pids.length) { toast('Henüz bulunmuş tarif yok'); return; }
  const t = claudeText(pids);
  openModal(`<h2>📋 Claude için</h2><p class="muted small"><b>${pids.length}</b> tarif · ${EV.ic} ${esc(EV.ad)}. Bu metni DnD sohbetine yapıştır.</p>
    <textarea class="in code" id="claudeOut" rows="10" readonly></textarea>
    <div class="rbtns"><button class="btn gold" data-act="copyClaudeBox">📋 Kopyala</button><button class="btn ghost" data-close>Kapat</button></div>`, 'sendm');
  $('claudeOut').value = t;
  copyText(t, `📋 ${pids.length} tarif kopyalandı. DnD sohbetine yapıştır.`);
}
function zmCode(pids, kamp) {
  const o = { app: 'zar-masasi', tur: 'tarifler', v: 1 }; if (kamp) o.kampanya = kamp; o.recipes = pids.map(zmRecipe);
  return JSON.stringify(o);
}
function openSend(pids) {
  pids = pids.filter(id => S.book[id]); if (!pids.length) { toast('Önce en az bir bulunmuş tarif seç'); return; }
  openModal(`<h2>🎲 Zar Masası'na gönder</h2><p><b>${pids.length}</b> tarif: ${pids.map(id => esc(PROD[id].ad)).join(', ')}</p>
    <label class="lbl">Kampanya adı <span class="muted small">(isteğe bağlı — boş bırakırsan Zar Masası'nda açık olan kampanyaya eklenir)</span>
      <input class="in" id="kampIn" value="${esc(S.kamp)}" placeholder="Örn. Ejderha Mezarı"></label>
    <textarea class="in code" id="codeOut" rows="5" readonly></textarea>
    <div class="rbtns"><button class="btn gold" data-act="copyCode">📋 Kodu kopyala</button><button class="btn" data-act="claudeSel" data-ids="${pids.join(',')}">📋 Claude için kopyala</button><button class="btn ghost" data-close>Kapat</button></div>
    <ol class="steps"><li>Zar Masası'nı aç → <b>⚗️ Tarifler</b> sekmesi.</li><li><b>"📥 Simya'dan al"</b> düğmesine bas. (Ya da üstteki <b>Yedek</b> düğmesi → <b>Claude'dan aktar</b> kutusuna yapıştır.)</li><li>Tarifler eklenir. <b>Mevcut tariflerin silinmez</b>; aynı adlı tarif güncellenir.</li></ol>`, 'sendm');
  const upd = () => { $('codeOut').value = zmCode(pids, $('kampIn').value.trim()); };
  $('kampIn').addEventListener('input', () => { S.kamp = $('kampIn').value.trim(); save(); upd(); }); upd();
}
async function copyText(t, msg) {
  try { await navigator.clipboard.writeText(t); toast(msg || '📋 Kopyalandı'); return true; }
  catch { const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { } ta.remove(); toast(ok ? (msg || '📋 Kopyalandı') : 'Kopyalanamadı; kutudaki metni elle seçip kopyala', ok ? '' : 'bad'); return ok; }
}
function parseLoose(t) { t = String(t || '').trim(); const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b <= a) throw new Error('json yok'); return JSON.parse(t.slice(a, b + 1)); }
function importMasa(t) {
  let o; try { o = parseLoose(t); } catch { toast('Kod okunamadı. Kodun tamamını kopyaladığından emin ol.', 'bad'); return; }
  let list = Array.isArray(o.recipes) ? o.recipes : o.kampanya && Array.isArray(o.kampanya.recipes) ? o.kampanya.recipes : null;
  if (!list) { toast('Bu kodda tarif bulunamadı', 'bad'); return; }
  list = list.filter(r => r && typeof r === 'object' && String(r.ad || '').trim());
  const fromUs = list.filter(r => r.kaynak === 'Simya Bulmacası').length;
  list = list.filter(r => r.kaynak !== 'Simya Bulmacası');
  let add = 0, upd = 0;
  list.forEach(r => {
    const x = {}; ['ad', 'tur', 'mal', 'sonuc', 'zar', 'durum', 'kaynak', 'not'].forEach(k => x[k] = Array.isArray(r[k]) ? r[k].join(', ') : String(r[k] ?? ''));
    const i = S.masa.findIndex(m => trLower(m.ad) === trLower(x.ad)); if (i >= 0) { S.masa[i] = x; upd++; } else { S.masa.push(x); add++; }
  });
  save();
  if (!add && !upd) { toast(fromUs ? 'Bu tariflerin hepsi zaten Simya\'dan gelmiş; kitabında var.' : 'Eklenecek tarif yok'); return; }
  toast(`📜 ${add} tarif eklendi${upd ? ', ' + upd + ' güncellendi' : ''}. Kitap → Masadan`, 'good');
  bookTab = 'masa'; go('kitap');
}

/* ---------- Eylemler ---------- */
const ACT = {
  tab: el => { SES.tap(); go(el.dataset.t); },
  tool: el => { if (busy) return; S.tool = el.dataset.id; save(); SES.tap(); document.querySelectorAll('.tool').forEach(b => { b.classList.toggle('on', b.dataset.id === S.tool); b.setAttribute('aria-pressed', b.dataset.id === S.tool); }); updateStage(true); },
  cat: el => { cat = el.dataset.id; document.querySelectorAll('.shelfhead .chip').forEach(b => b.classList.toggle('on', b.dataset.id === cat)); renderIngs(); },
  add: el => {
    if (busy) return; const k = S.slots.indexOf(null);
    if (k < 0) { toast('Karışım dolu (en fazla 4). Çıkarmak için bir malzemeye dokun.'); return; }
    S.slots[k] = el.dataset.id; save(); SES.plop(); updateStage();
    const st = $('stage'); st.classList.remove('plop'); void st.offsetWidth; st.classList.add('plop');
  },
  rm: el => { if (busy) return; S.slots[+el.dataset.k] = null; S.slots = [...S.slots.filter(Boolean), null, null, null, null].slice(0, 4); save(); SES.remove(); updateStage(); },
  clear: () => { if (busy) return; S.slots = [null, null, null, null]; save(); SES.remove(); updateStage(); },
  brew: () => brew(),
  btab: el => { bookTab = el.dataset.id; render(); },
  btool: el => { bookTool = el.dataset.id; render(); },
  sel: el => { const id = el.dataset.id; el.checked ? sel.add(id) : sel.delete(id); el.closest('.rcard').classList.toggle('sel', el.checked); refreshSendBar(); },
  selall: () => { Object.keys(S.book).forEach(id => sel.add(id)); render(); },
  selnone: () => { sel.clear(); render(); },
  send: () => openSend([...sel]),
  send1: el => openSend([el.dataset.id]),
  copyCode: () => copyText($('codeOut').value, '📋 Kod kopyalandı. Zar Masası → Tarifler → "Simya\'dan al"'),
  claudeAll: () => copyClaude(sel.size ? [...sel] : Object.keys(S.book)),
  claudeSel: el => copyClaude(el.dataset.ids.split(',')),
  claude1: el => copyClaude([el.dataset.id]),
  copyClaudeBox: () => copyText($('claudeOut').value, '📋 Kopyalandı. DnD sohbetine yapıştır.'),
  evren: () => openEvren(),
  evsec: el => switchEvren(el.dataset.id),
  redo: el => {
    const p = PROD[el.dataset.id], b = S.book[p.id]; if (!b) return;
    const ids = b.best.split('+'); if (!toolOpen(p.al)) return;
    S.tool = p.al; S.slots = [...ids, null, null, null, null].slice(0, 4); save(); closeModalIfOpen(); go('atolye');
  },
  hint: el => { bookTab = 'tarif'; bookTool = 'hepsi'; q = ''; go('kitap'); const c = $('r-' + el.dataset.id); if (c) { c.scrollIntoView({ block: 'center' }); c.classList.add('flash'); } },
  deliver: el => {
    const o = S.orders.list[+el.dataset.k]; if (!o || o.done) return;
    const a = S.shelf[o.pid] || [0, 0, 0], qq = [0, 1, 2].find(x => x >= o.minQ && a[x] > 0); if (qq == null) return;
    a[qq]--; o.done = true; S.gold += o.gold; S.st.ord++; addXP(o.xp);
    let gift = '';
    if (o.ing) { if (!S.un[o.ing]) { S.un[o.ing] = 1; gift = ` · 🎁 Yeni malzeme: <b>${esc(ING[o.ing].ad)}</b>`; } else { S.gold += 30; gift = ' · 🪙 +30 (malzeme zaten vardı)'; } }
    save(); SES.coin(); if (o.ing) setTimeout(() => SES.unlock(), 250);
    toast(`✔ ${esc(o.cust)} memnun kaldı! 🪙 +${o.gold}${gift}`, 'good'); render(); renderTop();
  },
  sell: el => { const p = PROD[el.dataset.id], a = S.shelf[p.id]; const qq = a.findIndex(n => n > 0); if (qq < 0) return; a[qq]--; const pr = price(p, qq); S.gold += pr; S.st.sold++; save(); SES.coin(); toast(`🪙 +${pr} · ${esc(p.ad)} satıldı`); render(); renderTop(); },
  buy: el => { const i = ING[el.dataset.id]; if (S.gold < i.fiyat || S.un[i.id]) return; S.gold -= i.fiyat; S.un[i.id] = 1; save(); SES.unlock(); toast(`🧺 ${esc(i.ad)} artık atölyende!`, 'good'); render(); renderTop(); },
  ses: () => { S.ses = !S.ses; SES.set(S.ses); save(); renderTop(); if (tab === 'ayar') render(); },
  help: () => showHelp(),
  pasteMasa: async () => { try { const t = await navigator.clipboard.readText(); if (t) { $('masaIn').value = t; toast('📋 Yapıştırıldı'); } } catch { toast('Panoya erişilemedi; kutuya basılı tutup Yapıştır de'); $('masaIn').focus(); } },
  importMasa: () => { const t = $('masaIn').value; if (!t.trim()) { toast('Önce kodu yapıştır'); $('masaIn').focus(); return; } importMasa(t); },
  masadel: el => { S.masa.splice(+el.dataset.k, 1); save(); if (!S.masa.length) bookTab = 'tarif'; render(); },
  backup: () => {
    save(); const ev = {};
    EVRENLER.forEach(e => { if (e.id === 'klasik') return; let r = null; try { r = localStorage.getItem(keyOf(e.id)); } catch { } const s = parseState(r); if (s) ev[e.id] = s; });
    const kl = EV.klasik ? S : parseState(localStorage.getItem(KEY)) || fresh();
    const json = JSON.stringify({ app: 'simya-bulmacasi', v: 1, at: new Date().toISOString(), data: kl, evren: EV.id, evrenler: ev });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = 'simya-yedek-' + today() + '.json'; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('⬇ Yedek indirildi');
  },
  restore: () => $('fileIn').click(),
  reset: () => { if (!confirm(`"${EV.ad}" evrenindeki bütün ilerleme silinsin mi? Bu geri alınamaz. Diğer evrenler etkilenmez.\n\n(İstersen önce "Yedek indir".)`)) return; const ses = S.ses; S = fresh(); S.ses = ses; S.hosgeldin = true; save(); sel.clear(); go('atolye'); toast('Yeni bir başlangıç!'); }
};
function closeModalIfOpen() { if (!$('modal').hidden) { $('modal').classList.remove('on'); $('modal').hidden = true; $('mbox').innerHTML = ''; } }
function refreshSendBar() { const old = document.querySelector('.sendbar'); if (old) old.remove(); const h = sendBar(); if (h) $('view').insertAdjacentHTML('beforeend', h); }
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  if (el.tagName === 'INPUT') { ACT[el.dataset.act] && ACT[el.dataset.act](el, e); return; }
  e.preventDefault(); SES.unlock(); const f = ACT[el.dataset.act]; if (f) f(el, e);
});
document.addEventListener('input', e => {
  if (e.target.id === 'bq') { q = e.target.value; const r = $('recipes'); if (r) r.innerHTML = recipeCards(); }
});
$('fileIn').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const o = JSON.parse(await f.text()); if (!o || o.app !== 'simya-bulmacasi' || !o.data || o.data.v !== 1) throw 0;
    const ev = o.evrenler && typeof o.evrenler === 'object' ? Object.keys(o.evrenler).filter(id => EVREN[id] && o.evrenler[id] && o.evrenler[id].v === 1) : [];
    if (!confirm('Yedek (' + new Date(o.at).toLocaleString('tr-TR') + ') yüklensin mi? Yedekteki evrenlerin ilerlemesi bu cihazdakinin yerine geçer.' + (ev.length ? `\n\nYedekte Klasik fantastik + ${ev.length} evren daha var.` : ''))) return;
    localStorage.setItem(KEY, JSON.stringify(Object.assign(fresh(), o.data)));
    ev.forEach(id => localStorage.setItem(keyOf(id), JSON.stringify(Object.assign(fresh(), o.evrenler[id]))));
    S = load(); save(); sel.clear(); go('atolye'); toast('⬆ Yedek yüklendi', 'good');
  } catch { toast('Bu dosya geçerli bir Simya Bulmacası yedeği değil', 'bad'); }
});

function showHelp() {
  openModal(`<h2>📘 Nasıl oynanır?</h2><ol class="help">
    <li><b>Alet seç</b> (${esc(TOOLS[0].ad)}, ${esc(TOOLS[1].ad)}…), <b>2–4 malzeme</b> koy, karıştır.</li>
    <li>Her malzemenin <b>gizli özellikleri</b> var: Isıtıcı, Soğutucu, Şifalı, Zehirli, Uyarıcı, Yatıştırıcı, Işıltılı, Gölgeli, Sertleştirici, ${esc(AXIS.r.pos)}, Kararsız. Kullandıkça öğrenirsin.</li>
    <li><b>Zıtlar birbirini götürür:</b> Isıtıcı ↔ Soğutucu, Şifalı ↔ Zehirli, Uyarıcı ↔ Yatıştırıcı, Işıltılı ↔ Gölgeli.</li>
    <li>Her tarif belli özellikleri belli miktarda ister. <b>İstenmeyen özellikler 2'yi geçerse</b> karışım çamur olur.</li>
    <li><b>Kararsızlık 3'e ulaşırsa patlar!</b></li>
    <li>Başarılı bir karışımdan çoğu zaman <b>1 adet</b>, bazen 2–3, çok nadiren 4–5 adet çıkar. Kalite ve ustalık arttıkça bereket artar. Çok nadir <b>${esc(EV.ks)}</b> ise ekstra adet ve bir kalite artışı verir.</li>
    <li>Kazanın <b>rengi</b> baskın özelliği gösterir. Karıştırdıktan sonraki <b>Okuma</b> tam değerleri verir.</li>
    <li>Fazlası olan ve saf karışımlar daha <b>kaliteli</b> olur (★★★) — DnD etkisi de güçlenir.</li>
    <li>Denedikçe 📖 Kitap'ta <b>ipuçları</b> açılır. 📜 Siparişleri teslim ederek altın, XP ve yeni malzeme kazan.</li>
    <li>Bulduğun tarifleri <b>🎲 Zar Masası'na</b> gönderip kampanyanda kullanabilirsin. <b>📋 Claude için kopyala</b> ise DnD sohbetine yapıştırılacak metni verir.</li>
    <li>Üstteki <b>${EV.ic} evren</b> düğmesiyle ${EVRENLER.length} evren arasında geçiş yapabilirsin. Her evrenin malzemeleri, başlangıç malzemeleri, gizli özellikleri, tarifleri ve ilerlemesi ayrıdır.</li></ol>
    <div class="rbtns center"><button class="btn gold" data-close>Başlayalım</button></div>`);
}

/* ---------- Evren seçimi ---------- */
function evProgress(id) {
  if (id === EV.id) return { n: Object.keys(S.book).length, lv: lvIdx() };
  let r = null; try { r = localStorage.getItem(keyOf(id)); } catch { } const s = parseState(r);
  if (!s) return null; let lv = 0; LEVELS.forEach((l, k) => { if (s.xp >= l.xp) lv = k; }); return { n: Object.keys(s.book || {}).length, lv };
}
function openEvren() {
  if (busy) return;
  const cards = EVRENLER.map(e => {
    const pr = evProgress(e.id), turs = [...new Set(e.tr.split('|').map(x => x.split('/')[0]))];
    return `<button class="evcard ${e.id === EV.id ? 'on' : ''}" data-act="evsec" data-id="${e.id}"><span class="evic">${e.ic}</span><span class="evtx"><b>${esc(e.ad)}</b>
      <small>${esc(turs.slice(0, 4).join(' · '))}</small><small class="evpr">${pr ? `📖 ${pr.n}/${PRODS.length} tarif` : 'Yeni başlangıç'}</small></span></button>`;
  }).join('');
  openModal(`<h2>🌍 Evren seç</h2><p class="muted small">Kurallar aynı; malzemeler, tarifler, aletler ve müşteriler evrene göre değişir. <b>Her evrenin ilerlemesi ayrı saklanır</b>, geçiş yapınca hiçbir şey silinmez.</p>
    <div class="evgrid">${cards}</div><div class="rbtns center"><button class="btn ghost" data-close>Kapat</button></div>`, 'evm');
}
function switchEvren(id) {
  if (!EVREN[id] || busy) return;
  if (id === EV.id) { closeModal(); return; }
  save(); const ses = S.ses;
  applyEvren(id); try { localStorage.setItem(EVKEY, id); } catch { }
  S = load(); S.ses = ses; S.hosgeldin = true; save();
  sel.clear(); cat = 'hepsi'; bookTab = 'tarif'; bookTool = 'hepsi'; q = '';
  closeModalIfOpen(); ensureOrders(); go('atolye'); SES.unlock();
  toast(`${EV.ic} ${esc(EV.ad)} evrenine geçtin`, 'good'); noteMigration();
}

/* ---------- Başlat ---------- */
document.body.insertAdjacentHTML('afterbegin', ART.sprite());
SES.set(S.ses);
ensureOrders(); go('atolye');
if (!S.hosgeldin) { S.hosgeldin = true; save(); showHelp(); }
noteMigration();
setInterval(() => { if (S.orders && S.orders.day !== today()) { ensureOrders(); renderTop(); if (tab === 'siparis') render(); toast('📜 Yeni günün siparişleri geldi!'); } }, 60000);
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
window.SIMYA = { get S() { return S; }, get EV() { return EV; }, resolve, vec, PRODS, INGS, claudeText, zmRecipe };
