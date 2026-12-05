// Ekran Galerisi — arayüz
(function () {
  'use strict';
  const C = window.Core;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, cls) => `<svg class="ic ${cls || ''}"><use href="#i-${n}"/></svg>`;
  const isPhone = () => window.matchMedia('(max-width: 680px)').matches;

  const DEFAULT_TAGS = ['Manzara', 'Boss', 'Karakter', 'Komik an', 'Build', 'Fotoğraf modu', 'Savaş', 'Hikâye', 'Başarım', 'Hata'];
  const LIMITS = [[512, '500 MB'], [1024, '1 GB'], [2048, '2 GB'], [5120, '5 GB'], [10240, '10 GB'], [0, 'Sınırsız']];

  const S = {
    shots: [], games: [], gmap: new Map(),
    settings: { limitMB: 2048, quality: 'std', tags: DEFAULT_TAGS.slice(), slideSec: 5 },
    filter: { q: '', game: '', tags: [], from: '', to: '', fav: false, sort: 'new' },
    showFilters: false, selecting: false, sel: new Set(), route: 'grid', arg: '', current: [], showEmptyAlbums: false
  };
  const view = $('#view');

  // ---------- Yardımcılar ----------
  let toastT;
  function toast(msg, err) {
    const t = $('#toast'); t.textContent = msg; t.className = 'show' + (err ? ' err' : '');
    clearTimeout(toastT); toastT = setTimeout(() => { t.className = ''; }, err ? 4200 : 2600);
  }
  function gameName(s) { const g = s && s.gameId && S.gmap.get(s.gameId); return g ? g.name : ''; }
  function indexGames() { S.gmap = new Map(S.games.map(g => [g.id, g])); }
  function saveSettings() { return DB.put('meta', S.settings, 'settings'); }
  function saveShot(s) { return DB.put('shots', s); }
  function allTags() {
    const set = new Set(S.settings.tags);
    for (const s of S.shots) for (const t of s.tags || []) set.add(t);
    return Array.from(set);
  }
  function usedBytes() {
    let b = 0; for (const s of S.shots) b += (s.size || 0) + (s.tsize || 0);
    for (const g of S.games) if (g.cover && g.cover.size) b += g.cover.size;
    return b;
  }
  function limitBytes() { return S.settings.limitMB ? S.settings.limitMB * 1048576 : Infinity; }
  function sortGames(list) { return list.slice().sort((a, b) => a.name.localeCompare(b.name, 'tr')); }
  function gamesWithShots() { const ids = new Set(S.shots.map(s => s.gameId).filter(Boolean)); return sortGames(S.games.filter(g => ids.has(g.id))); }
  function saveBlob(blob, name) {
    const a = document.createElement('a'); const u = URL.createObjectURL(blob);
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 20000);
  }
  function extOf(type) { return type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg'; }
  function fileNameFor(s, blob) { return C.slug(gameName(s) || 'ekran-goruntusu') + '_' + C.stamp(s.date) + '.' + extOf(blob.type); }
  async function downloadShot(s) {
    const b = await DB.get('full', s.id);
    if (!b) return toast('Görsel bulunamadı', true);
    saveBlob(b, fileNameFor(s, b));
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // ---------- Küçük resim URL önbelleği ----------
  const thumbURLs = new Map(), coverURLs = new Map();
  async function thumbURL(id) {
    if (thumbURLs.has(id)) return thumbURLs.get(id);
    const b = await DB.get('thumbs', id); if (!b) return '';
    const u = URL.createObjectURL(b); thumbURLs.set(id, u); return u;
  }
  function coverURL(g) {
    if (!g || !g.cover) return '';
    const c = coverURLs.get(g.id);
    if (c && c.blob === g.cover) return c.url;
    if (c) URL.revokeObjectURL(c.url);
    const url = g.cover instanceof Blob ? URL.createObjectURL(g.cover) : String(g.cover);
    coverURLs.set(g.id, { blob: g.cover, url }); return url;
  }
  function dropThumb(id) { const u = thumbURLs.get(id); if (u) { URL.revokeObjectURL(u); thumbURLs.delete(id); } }

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(ents => {
    for (const e of ents) if (e.isIntersecting) { io.unobserve(e.target); loadImg(e.target); }
  }, { rootMargin: '700px 0px' }) : null;
  async function loadImg(img) {
    const u = await thumbURL(img.dataset.id);
    if (!u) return;
    img.onload = () => img.classList.add('ld');
    img.src = u;
  }
  function observeImgs(root) {
    $$('img[data-id]:not([src])', root).forEach(i => io ? io.observe(i) : loadImg(i));
    $$('img[data-cover]', root).forEach(i => { const g = S.gmap.get(i.dataset.cover); const u = coverURL(g); if (u) i.src = u; });
  }

  // ---------- Pencere (modal) ----------
  let modalClose = null;
  function modal({ title, body, foot, wide, onClose }) {
    const root = $('#modalRoot');
    root.innerHTML = `<div class="modal-bg"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-h"><h2>${esc(title)}</h2><button class="btn ghost icon" type="button" data-close aria-label="Kapat">${ic('x')}</button></div>
      <div class="modal-b">${body || ''}</div>${foot ? `<div class="modal-f">${foot}</div>` : ''}</div></div>`;
    const el = $('.modal', root); const bg = $('.modal-bg', root);
    let closed = false;
    const close = (v) => { if (closed) return; closed = true; root.innerHTML = ''; modalClose = null; if (onClose) onClose(v); };
    bg.addEventListener('mousedown', e => { if (e.target === bg) bg._down = true; });
    bg.addEventListener('click', e => { if (e.target === bg && bg._down && !el.dataset.lock) close(); bg._down = false; });
    $$('[data-close]', el).forEach(b => b.addEventListener('click', () => { if (!el.dataset.lock) close(); }));
    modalClose = () => { if (!el.dataset.lock) close(); };
    const f = $('input:not([type=checkbox]):not([type=radio]), textarea', el); if (f && !isPhone()) setTimeout(() => f.focus(), 30);
    return { el, close };
  }
  function confirmBox(title, text, ok = 'Tamam', danger = false) {
    return new Promise(res => {
      const m = modal({ title, body: `<p>${text}</p>`, foot: `<button class="btn ghost" data-close type="button">Vazgeç</button><button class="btn ${danger ? 'danger' : 'primary'}" id="mOk" type="button">${esc(ok)}</button>`, onClose: v => res(!!v) });
      $('#mOk', m.el).onclick = () => m.close(true);
    });
  }
  function promptBox(title, label, value = '', ok = 'Kaydet') {
    return new Promise(res => {
      const m = modal({ title, body: `<label class="lbl">${esc(label)}</label><input class="field" id="mIn" value="${esc(value)}" maxlength="120">`, foot: `<button class="btn ghost" data-close type="button">Vazgeç</button><button class="btn primary" id="mOk" type="button">${esc(ok)}</button>`, onClose: v => res(v == null ? null : v) });
      const inp = $('#mIn', m.el); const go = () => { const v = inp.value.trim(); if (v) m.close(v); };
      $('#mOk', m.el).onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    });
  }
  function gameOptions(selected, { none = true, add = true } = {}) {
    return (none ? `<option value="">— Oyunsuz —</option>` : '') + sortGames(S.games).map(g => `<option value="${g.id}" ${g.id === selected ? 'selected' : ''}>${esc(g.name)}</option>`).join('') + (add ? `<option value="__new">+ Yeni oyun…</option>` : '');
  }
  async function ensureGame(name, steamId) {
    name = String(name || '').trim(); if (!name) return null;
    const n = C.norm(name);
    let g = S.games.find(x => C.norm(x.name) === n);
    if (!g) {
      g = { id: C.uid(), name, steamId: steamId || null, cover: null, created: Date.now() };
      S.games.push(g); indexGames(); await DB.put('games', g);
    } else if (steamId && !g.steamId) { g.steamId = steamId; await DB.put('games', g); }
    return g;
  }

  // ---------- Filtre ----------
  function activeFilterCount(f = S.filter) { return (f.game ? 1 : 0) + f.tags.length + (f.from ? 1 : 0) + (f.to ? 1 : 0) + (f.fav ? 1 : 0); }
  function filtered(list = S.shots, f = S.filter) {
    const q = C.normWords(f.q); const terms = q ? q.split(' ') : [];
    const from = f.from ? new Date(f.from + 'T00:00:00').getTime() : null;
    const to = f.to ? new Date(f.to + 'T23:59:59').getTime() : null;
    const r = list.filter(s => {
      if (f.fav && !s.fav) return false;
      if (f.game === '__none' ? !!s.gameId : (f.game && s.gameId !== f.game)) return false;
      if (f.tags.length && !f.tags.every(t => (s.tags || []).includes(t))) return false;
      if (from && s.date < from) return false;
      if (to && s.date > to) return false;
      if (terms.length) {
        const hay = C.normWords([gameName(s), s.desc, (s.tags || []).join(' '), s.name, C.fmtDate(s.date)].join(' '));
        if (!terms.every(t => hay.includes(t))) return false;
      }
      return true;
    });
    return sortShots(r, f.sort);
  }
  function sortShots(r, sort) {
    return r.sort((a, b) => sort === 'old' ? a.date - b.date : sort === 'added' ? b.added - a.added : b.date - a.date);
  }

  // ---------- Yönlendirme ----------
  function parseRoute() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    const [p, arg] = h.split('/');
    const map = { '': 'grid', zaman: 'time', albumler: 'albums', album: 'album', duvar: 'wall', ayarlar: 'settings' };
    return { route: map[p] || 'grid', arg: arg || '' };
  }
  function render(keepScroll) {
    const y = window.scrollY;
    const r = parseRoute();
    if (r.route !== S.route || r.arg !== S.arg) { exitSelect(true); keepScroll = false; }
    S.route = r.route; S.arg = r.arg;
    $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === (S.route === 'album' ? 'albums' : S.route)));
    if (S.route === 'albums') renderAlbums();
    else if (S.route === 'album') renderAlbum(S.arg);
    else if (S.route === 'wall') renderWall();
    else if (S.route === 'settings') renderSettings();
    else renderBrowse();
    window.scrollTo(0, keepScroll ? y : 0);
  }

  // ---------- Galeri + zaman çizelgesi ----------
  function miniMeter() {
    const used = usedBytes(), lim = limitBytes(); const p = lim === Infinity ? 0 : Math.min(100, used / lim * 100);
    return `<a class="mini-meter" href="#/ayarlar" title="Depolama"><span>${C.fmtBytes(used)}${lim === Infinity ? '' : ' / ' + C.fmtBytes(lim)}</span>${lim === Infinity ? '' : `<span class="meter ${p > 95 ? 'full' : p > 80 ? 'warn' : ''}"><i style="width:${p}%"></i></span>`}</a>`;
  }
  function toolbarHTML(opts = {}) {
    const n = activeFilterCount();
    return `<div class="toolbar">
      <div class="search">${ic('search')}<input id="q" type="search" placeholder="Ara: oyun, etiket, açıklama…" value="${esc(S.filter.q)}" autocomplete="off"></div>
      ${opts.noFilter ? '' : `<button class="btn ${S.showFilters ? 'on' : ''}" data-act="filters" type="button">${ic('filter')}<span>Filtre${n ? ' (' + n + ')' : ''}</span></button>`}
      <select class="field" id="sort" style="width:auto" aria-label="Sıralama">
        <option value="new" ${S.filter.sort === 'new' ? 'selected' : ''}>En yeni</option>
        <option value="old" ${S.filter.sort === 'old' ? 'selected' : ''}>En eski</option>
        <option value="added" ${S.filter.sort === 'added' ? 'selected' : ''}>Son eklenen</option>
      </select>
      <button class="btn" data-act="select" type="button">${ic('select')}<span>Seç</span></button>
      <button class="btn" data-act="slideshow" type="button">${ic('play')}<span>Slayt</span></button>
      <span class="count" id="count"></span>
    </div><div id="filterPanel"></div><div id="activeFilters"></div>`;
  }
  function filterPanelHTML() {
    if (!S.showFilters) return '';
    const f = S.filter;
    return `<div class="filters">
      <label>Oyun<select class="field" id="fGame"><option value="">Tümü</option><option value="__none" ${f.game === '__none' ? 'selected' : ''}>Oyunsuz</option>
        ${gamesWithShots().map(g => `<option value="${g.id}" ${f.game === g.id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label>
      <label>Başlangıç<input class="field" type="date" id="fFrom" value="${esc(f.from)}"></label>
      <label>Bitiş<input class="field" type="date" id="fTo" value="${esc(f.to)}"></label>
      <label>Göster<button type="button" class="chip ${f.fav ? 'on' : ''}" id="fFav" style="min-height:40px;justify-content:center">${ic('star', f.fav ? 'fill' : '')} Sadece favoriler</button></label>
      <label class="tagrow">Etiketler (hepsi olmalı)<div class="chips">${allTags().map(t => `<button type="button" class="chip ${f.tags.includes(t) ? 'on' : ''}" data-ftag="${esc(t)}">${esc(t)}</button>`).join('')}</div></label>
      <div class="row" style="grid-column:1/-1"><button class="btn sm ghost" data-act="clearFilters" type="button">Filtreleri temizle</button></div>
    </div>`;
  }
  function activeFiltersHTML() {
    if (S.showFilters) return '';
    const f = S.filter; const out = [];
    if (f.game) out.push(`<button class="chip on" data-rm="game">${esc(f.game === '__none' ? 'Oyunsuz' : (S.gmap.get(f.game) || {}).name || '?')} <span class="x">✕</span></button>`);
    if (f.fav) out.push(`<button class="chip on" data-rm="fav">★ Favoriler <span class="x">✕</span></button>`);
    for (const t of f.tags) out.push(`<button class="chip on" data-rm="tag" data-v="${esc(t)}"># ${esc(t)} <span class="x">✕</span></button>`);
    if (f.from || f.to) out.push(`<button class="chip on" data-rm="date">${esc(f.from ? C.fmtDate(new Date(f.from + 'T00:00').getTime()) : '…')} – ${esc(f.to ? C.fmtDate(new Date(f.to + 'T00:00').getTime()) : '…')} <span class="x">✕</span></button>`);
    return out.length ? `<div class="active-filters">${out.join('')}</div>` : '';
  }
  function emptyHTML() {
    return `<div class="empty-state"><div>
      <div class="big">${ic('image')}</div>
      <h2>Ekran görüntülerini buraya sürükle</h2>
      <p>Ya da aşağıdan seç. Görseller bu cihazda saklanır; büyük olanlar otomatik küçültülüp sıkıştırılır.</p>
      <div class="row" style="justify-content:center"><button class="btn primary" data-act="pickFiles" type="button">${ic('image')}<span>Dosya seç</span></button>
      <button class="btn hide-xs" data-act="pickDir" type="button">${ic('folder')}<span>Klasör seç</span></button></div>
      <div class="tips"><b>İpuçları</b><ul>
        <li>Steam: <i>Görünüm › Ekran görüntüleri</i> ya da <code>Steam\\userdata\\…\\760\\remote</code> klasörü. Klasör seçersen oyun kimliğinden albüm tahmin edilir.</li>
        <li>Win+Shift+S ile aldığın görüntüyü <b>Ctrl+V</b> ile yapıştırabilirsin.</li>
        <li>Dosya adında oyun adı varsa (ör. <i>EldenRing_2026-01-03…</i>) albüm önerilir, sen onaylarsın.</li>
      </ul></div></div></div>`;
  }
  function renderBrowse() {
    const isTime = S.route === 'time';
    const title = isTime ? 'Zaman çizelgesi' : 'Galeri';
    const gcount = gamesWithShots().length;
    view.innerHTML = `<div class="page-head"><div><h1>${title}</h1><p>${S.shots.length} ekran görüntüsü · ${gcount} oyun</p></div>${miniMeter()}</div>
      ${S.shots.length ? toolbarHTML() : ''}<div id="content"></div>`;
    if (!S.shots.length) { $('#content').innerHTML = emptyHTML(); return; }
    $('#filterPanel').innerHTML = filterPanelHTML();
    refreshList();
  }
  function refreshList() {
    const content = $('#content'); if (!content) return;
    let list;
    if (S.route === 'album') {
      const base = S.shots.filter(s => S.arg === '_none' ? !s.gameId : s.gameId === S.arg);
      list = filtered(base, Object.assign({}, S.filter, { game: '', tags: [], from: '', to: '', fav: false }));
    } else list = filtered();
    S.current = list;
    const cnt = $('#count'); if (cnt) cnt.textContent = list.length === S.shots.length || S.route === 'album' ? list.length + ' görüntü' : list.length + ' / ' + S.shots.length + ' görüntü';
    const af = $('#activeFilters'); if (af) af.innerHTML = S.route === 'album' ? '' : activeFiltersHTML();
    if (!list.length) { content.innerHTML = `<div class="empty-state"><div><h2>Eşleşen görüntü yok</h2><p>Aramayı ya da filtreleri değiştir.</p><button class="btn" data-act="clearFilters" type="button">Filtreleri temizle</button></div></div>`; return; }
    if (S.route === 'time') renderTimeline(content, list);
    else { content.innerHTML = '<div class="masonry" id="mz"></div>'; layoutMasonry($('#mz'), list); }
    content.classList.toggle('selecting', S.selecting);
    paintSelection();
  }

  function colCount(w) { return w < 520 ? 2 : w < 900 ? 3 : w < 1300 ? 4 : w < 1700 ? 5 : 6; }
  function tileHTML(s, H) {
    const ar = (s.w || 16) / (s.h || 9);
    const badges = (s.fav ? `<span class="badge fav">${ic('star')}</span>` : '') + (s.wall ? `<span class="badge wall">${ic('wall')}</span>` : '');
    const inner = `<img alt="" data-id="${s.id}"><span class="sel">${ic('check')}</span><span class="badges">${badges}</span><span class="cap">${s.fav ? ic('star', 'fill') : ''}<span>${esc(gameName(s) || C.fmtDate(s.date))}</span></span>`;
    const label = esc((gameName(s) || 'Oyunsuz') + ', ' + C.fmtDate(s.date, true));
    if (H) return `<div class="tile" tabindex="0" role="button" aria-label="${label}" data-sid="${s.id}" style="width:${(ar * H).toFixed(1)}px;flex-grow:${(ar * H).toFixed(1)}"><i style="padding-bottom:${(100 / ar).toFixed(3)}%"></i>${inner}</div>`;
    return `<div class="tile" tabindex="0" role="button" aria-label="${label}" data-sid="${s.id}"><i class="ph" style="padding-bottom:${(100 / ar).toFixed(3)}%"></i>${inner}</div>`;
  }
  function layoutMasonry(el, list) {
    if (!el) return;
    const n = colCount(el.clientWidth || window.innerWidth);
    const cols = Array.from({ length: n }, () => []); const hs = new Array(n).fill(0);
    for (const s of list) {
      let k = 0; for (let i = 1; i < n; i++) if (hs[i] < hs[k] - 0.001) k = i;
      cols[k].push(tileHTML(s)); hs[k] += (s.h || 9) / (s.w || 16) + 0.03;
    }
    el.innerHTML = cols.map(c => `<div class="mcol">${c.join('')}</div>`).join('');
    el._n = n; el._list = list;
    observeImgs(el);
  }
  function renderTimeline(content, list) {
    const H = isPhone() ? 110 : 190;
    const out = []; let month = '', day = '', buf = [];
    const flushDay = () => {
      if (!buf.length) return;
      const games = Array.from(new Set(buf.map(s => gameName(s)).filter(Boolean)));
      out.push(`<section class="tl-day"><div class="tl-day-h"><b>${C.fmtDay(buf[0].date)}</b><span>${buf.length} görüntü${games.length ? ' · ' + esc(games.slice(0, 4).join(', ')) + (games.length > 4 ? '…' : '') : ''}</span></div><div class="jrow">${buf.map(s => tileHTML(s, H)).join('')}</div></section>`);
      buf = [];
    };
    const monthCounts = new Map(); for (const s of list) { const k = C.monthKey(s.date); monthCounts.set(k, (monthCounts.get(k) || 0) + 1); }
    for (const s of list) {
      const mk = C.monthKey(s.date), dk = C.dayKey(s.date);
      if (mk !== month) { flushDay(); month = mk; day = ''; out.push(`<h2 class="tl-month">${C.fmtMonth(s.date)}<small>${monthCounts.get(mk)} görüntü</small></h2>`); }
      if (dk !== day) { flushDay(); day = dk; }
      buf.push(s);
    }
    flushDay();
    content.innerHTML = out.join('');
    observeImgs(content);
  }

  // ---------- Seçim modu ----------
  function enterSelect(firstId) {
    S.selecting = true; S.sel.clear(); if (firstId) S.sel.add(firstId);
    const c = $('#content'); if (c) c.classList.add('selecting');
    paintSelection();
  }
  function exitSelect(silent) {
    S.selecting = false; S.sel.clear();
    const c = $('#content'); if (c) c.classList.remove('selecting');
    $('#selbar').hidden = true;
    if (!silent) paintSelection();
  }
  function paintSelection() {
    $$('.tile[data-sid]', view).forEach(t => t.classList.toggle('picked', S.sel.has(t.dataset.sid)));
    const bar = $('#selbar');
    if (!S.selecting) { bar.hidden = true; return; }
    bar.hidden = false;
    const n = S.sel.size;
    bar.innerHTML = `<button class="btn sm ghost icon" data-sel="close" type="button" title="Seçimi bitir">${ic('x')}</button><span class="n">${n} seçili</span>
      <button class="btn sm ghost" data-sel="all" type="button" title="Tümünü seç">${ic('select')}<span>Tümü</span></button>
      <button class="btn sm" data-sel="game" type="button" ${n ? '' : 'disabled'} title="Oyun ata">${ic('album')}<span>Oyun</span></button>
      <button class="btn sm" data-sel="tag" type="button" ${n ? '' : 'disabled'} title="Etiket">${ic('tag')}<span>Etiket</span></button>
      <button class="btn sm" data-sel="fav" type="button" ${n ? '' : 'disabled'} title="Favori">${ic('star')}<span>Favori</span></button>
      <button class="btn sm" data-sel="wall" type="button" ${n ? '' : 'disabled'} title="Duvar kağıdı koleksiyonuna ekle">${ic('wall')}<span>Duvar</span></button>
      <button class="btn sm" data-sel="dl" type="button" ${n ? '' : 'disabled'} title="Tek tek indir">${ic('down')}<span>İndir</span></button>
      <button class="btn sm danger" data-sel="del" type="button" ${n ? '' : 'disabled'} title="Sil">${ic('trash')}<span>Sil</span></button>`;
  }
  function selectedShots() { return S.shots.filter(s => S.sel.has(s.id)); }
  async function bulk(action) {
    const list = selectedShots();
    if (action === 'close') return exitSelect();
    if (action === 'all') { const all = S.current.every(s => S.sel.has(s.id)); S.sel.clear(); if (!all) S.current.forEach(s => S.sel.add(s.id)); return paintSelection(); }
    if (!list.length) return;
    if (action === 'fav') {
      const v = !list.every(s => s.fav);
      for (const s of list) { s.fav = v; if (!v) s.wall = false; }
      await DB.putMany('shots', list); toast(v ? `${list.length} görüntü favorilere eklendi` : 'Favorilerden çıkarıldı');
      return refreshAfterBulk();
    }
    if (action === 'wall') {
      const v = !list.every(s => s.wall);
      for (const s of list) { s.wall = v; if (v) s.fav = true; }
      await DB.putMany('shots', list); toast(v ? `${list.length} görüntü duvar kağıdı koleksiyonunda` : 'Koleksiyondan çıkarıldı');
      return refreshAfterBulk();
    }
    if (action === 'dl') {
      toast(`${list.length} dosya indiriliyor…`);
      for (const s of list) { await downloadShot(s); await wait(350); }
      return;
    }
    if (action === 'del') {
      if (!await confirmBox('Silinsin mi?', `${list.length} ekran görüntüsü bu cihazdan kalıcı olarak silinecek. Geri alınamaz.`, 'Sil', true)) return;
      await deleteShots(list.map(s => s.id)); exitSelect(); toast('Silindi'); return render(true);
    }
    if (action === 'game') {
      const m = modal({
        title: `${list.length} görüntü için oyun`, body: `<label class="lbl">Oyun</label><select class="field" id="bg">${gameOptions(list[0].gameId)}</select>
          <div id="bgNew" hidden><label class="lbl">Yeni oyunun adı</label><input class="field" id="bgName" maxlength="100"></div>`,
        foot: `<button class="btn ghost" data-close type="button">Vazgeç</button><button class="btn primary" id="bgOk" type="button">Uygula</button>`
      });
      const sel = $('#bg', m.el); sel.onchange = () => { $('#bgNew', m.el).hidden = sel.value !== '__new'; if (sel.value === '__new') $('#bgName', m.el).focus(); };
      $('#bgOk', m.el).onclick = async () => {
        let gid = sel.value || null;
        if (gid === '__new') { const g = await ensureGame($('#bgName', m.el).value); if (!g) return; gid = g.id; }
        for (const s of list) s.gameId = gid;
        await DB.putMany('shots', list); m.close(); toast('Oyun atandı'); refreshAfterBulk();
      };
      return;
    }
    if (action === 'tag') {
      const tags = allTags(); const add = new Set(), rm = new Set();
      const m = modal({
        title: `${list.length} görüntü için etiket`, body: `<p>Bir kez dokun: <b>ekle</b> · iki kez: <b>kaldır</b> · üç kez: dokunma.</p><div class="chips" id="bt">${tags.map(t => `<button type="button" class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
          <label class="lbl">Yeni etiket</label><div class="row"><input class="field" id="btNew" style="flex:1" maxlength="40" placeholder="ör. Gün batımı"><button class="btn" id="btAdd" type="button">${ic('plus')}</button></div>`,
        foot: `<button class="btn ghost" data-close type="button">Vazgeç</button><button class="btn primary" id="btOk" type="button">Uygula</button>`
      });
      const box = $('#bt', m.el);
      const paint = b => { const t = b.dataset.t; b.classList.toggle('on', add.has(t)); b.style.textDecoration = rm.has(t) ? 'line-through' : ''; b.style.color = rm.has(t) ? 'var(--danger)' : ''; };
      box.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t; if (add.has(t)) { add.delete(t); rm.add(t); } else if (rm.has(t)) rm.delete(t); else add.add(t); paint(b); };
      const addNew = async () => { const v = $('#btNew', m.el).value.trim(); if (!v) return; if (!S.settings.tags.includes(v)) { S.settings.tags.push(v); await saveSettings(); } add.add(v); if (!box.querySelector(`[data-t="${CSS.escape(v)}"]`)) box.insertAdjacentHTML('beforeend', `<button type="button" class="chip on" data-t="${esc(v)}">${esc(v)}</button>`); $('#btNew', m.el).value = ''; };
      $('#btAdd', m.el).onclick = addNew; $('#btNew', m.el).onkeydown = e => { if (e.key === 'Enter') addNew(); };
      $('#btOk', m.el).onclick = async () => {
        for (const s of list) { const set = new Set(s.tags || []); add.forEach(t => set.add(t)); rm.forEach(t => set.delete(t)); s.tags = Array.from(set); }
        await DB.putMany('shots', list); m.close(); toast('Etiketler güncellendi'); refreshAfterBulk();
      };
    }
  }
  function refreshAfterBulk() {
    const keep = new Set(S.sel); const y = window.scrollY;
    if (S.route === 'wall' || S.route === 'albums') { render(true); return; }
    if (S.route === 'album') { renderAlbum(S.arg); } else refreshList();
    S.selecting = true; S.sel = keep; const c = $('#content'); if (c) c.classList.add('selecting'); paintSelection(); window.scrollTo(0, y);
  }
  async function deleteShots(ids) {
    await DB.deleteShots(ids);
    const set = new Set(ids); S.shots = S.shots.filter(s => !set.has(s.id)); ids.forEach(dropThumb);
  }

  // ---------- Albümler ----------
  function albumStats() {
    const st = new Map();
    for (const s of S.shots) {
      const k = s.gameId || '_none'; let o = st.get(k);
      if (!o) { o = { n: 0, last: 0, first: Infinity, shots: [] }; st.set(k, o); }
      o.n++; o.last = Math.max(o.last, s.date); o.first = Math.min(o.first, s.date); o.shots.push(s);
    }
    for (const o of st.values()) o.shots.sort((a, b) => (b.fav - a.fav) || (b.date - a.date));
    return st;
  }
  function albumCard(g, o, id) {
    let cv;
    if (g && g.cover) cv = `<img data-cover="${g.id}" alt="">`;
    else if (o && o.shots.length >= 3) cv = `<div class="stack">${o.shots.slice(0, 3).map(s => `<img data-id="${s.id}" alt="">`).join('')}</div>`;
    else if (o && o.shots.length) cv = `<img data-id="${o.shots[0].id}" alt="">`;
    else cv = `<div class="none">${esc((g ? g.name : '?').slice(0, 2).toUpperCase())}</div>`;
    const span = o ? `${o.n} görüntü · ${C.fmtDate(o.last)}` : 'Henüz görüntü yok';
    return `<a class="acard ${o ? '' : 'empty'}" href="#/album/${encodeURIComponent(id)}"><div class="cv">${cv}</div><div class="meta"><b>${esc(g ? g.name : 'Oyunu belirtilmemiş')}</b><span>${span}</span></div></a>`;
  }
  function renderAlbums() {
    const st = albumStats();
    const withShots = S.games.filter(g => st.has(g.id)).sort((a, b) => st.get(b.id).last - st.get(a.id).last);
    const empty = sortGames(S.games.filter(g => !st.has(g.id)));
    view.innerHTML = `<div class="page-head"><div><h1>Albümler</h1><p>Her oyun bir albüm. Kapak eklemek için albümü aç › Düzenle.</p></div>
      <div class="row"><button class="btn" data-act="bno" type="button">${ic('upload')}<span>Bugün Ne Oynasam'dan al</span></button><button class="btn primary" data-act="newAlbum" type="button">${ic('plus')}<span>Yeni albüm</span></button></div></div>
      ${!withShots.length && !st.has('_none') ? `<div class="empty-state"><div><h2>Henüz albüm yok</h2><p>Görüntü içe aktarınca oyunlara göre albümler burada oluşur. İstersen oyun listeni “Bugün Ne Oynasam” yedeğinden alabilirsin.</p></div></div>` : ''}
      <div class="albums">${withShots.map(g => albumCard(g, st.get(g.id), g.id)).join('')}${st.has('_none') ? albumCard(null, st.get('_none'), '_none') : ''}</div>
      ${empty.length ? `<div class="section-t"><button class="btn sm ghost" data-act="toggleEmpty" type="button">${S.showEmptyAlbums ? 'Gizle' : 'Göster'}</button> Görüntüsü olmayan oyunlar (${empty.length})</div>
        ${S.showEmptyAlbums ? `<div class="albums">${empty.map(g => albumCard(g, null, g.id)).join('')}</div>` : ''}` : ''}`;
    observeImgs(view);
  }
  function renderAlbum(id) {
    const g = id === '_none' ? null : S.gmap.get(id);
    if (id !== '_none' && !g) { view.innerHTML = `<div class="empty-state"><div><h2>Albüm bulunamadı</h2><a class="btn" href="#/albumler">Albümlere dön</a></div></div>`; return; }
    const shots = S.shots.filter(s => id === '_none' ? !s.gameId : s.gameId === id);
    const favs = shots.filter(s => s.fav).length;
    let first = Infinity, last = 0; shots.forEach(s => { first = Math.min(first, s.date); last = Math.max(last, s.date); });
    const bgShot = shots.slice().sort((a, b) => (b.fav - a.fav) || (b.date - a.date))[0];
    view.innerHTML = `<div class="hero"><div class="bg" id="heroBg"></div><div class="in">
        ${g && g.cover ? `<div class="cover"><img data-cover="${g.id}" alt=""></div>` : ''}
        <div class="grow"><a href="#/albumler" class="small" style="color:#cfcfda">‹ Albümler</a><h1>${esc(g ? g.name : 'Oyunu belirtilmemiş')}</h1>
        <p>${shots.length} görüntü${favs ? ' · ' + favs + ' favori' : ''}${shots.length ? ' · ' + C.fmtDate(first) + (C.dayKey(first) !== C.dayKey(last) ? ' – ' + C.fmtDate(last) : '') : ''}${g && g.steamId ? ' · Steam ' + esc(g.steamId) : ''}</p></div>
        ${g ? `<div class="row"><button class="btn" data-act="editAlbum" type="button">${ic('edit')}<span>Düzenle</span></button></div>` : ''}
      </div></div>
      ${shots.length ? toolbarHTML({ noFilter: true }) : `<div class="empty-state"><div><h2>Bu albümde görüntü yok</h2><p>İçe aktarırken bu oyunu seçebilir ya da galeride seçip “Oyun” ile atayabilirsin.</p></div></div>`}
      <div id="content"></div>`;
    observeImgs(view);
    if (bgShot) thumbURL(bgShot.id).then(u => { const b = $('#heroBg'); if (b && u) b.style.backgroundImage = `url("${u}")`; });
    else if (g && g.cover) { const b = $('#heroBg'); b.style.backgroundImage = `url("${coverURL(g)}")`; }
    if (shots.length) refreshList();
  }
  async function newAlbum() {
    const name = await promptBox('Yeni albüm', 'Oyunun adı', '', 'Oluştur');
    if (!name) return;
    const g = await ensureGame(name); toast('Albüm hazır'); location.hash = '#/album/' + encodeURIComponent(g.id);
  }
  function editAlbum(g) {
    const shots = S.shots.filter(s => s.gameId === g.id);
    const m = modal({
      title: 'Albümü düzenle', body: `<label class="lbl">Oyunun adı</label><input class="field" id="aName" value="${esc(g.name)}" maxlength="100">
        <label class="lbl">Steam uygulama kimliği (isteğe bağlı)</label><input class="field" id="aSteam" value="${esc(g.steamId || '')}" inputmode="numeric" placeholder="ör. 1245620">
        <p class="small">Steam klasöründen içe aktarırken bu kimlikle gelen görüntüler doğrudan bu albüme önerilir.</p>
        <label class="lbl">Kapak</label>
        <div class="row">${g.cover ? `<img data-cover="${g.id}" alt="" style="width:70px;height:94px;object-fit:cover;border-radius:8px">` : ''}
          <button class="btn sm" id="aCovFile" type="button">${ic('image')}<span>Dosyadan</span></button>
          ${shots.length ? `<button class="btn sm" id="aCovShot" type="button">${ic('album')}<span>Görüntülerden</span></button>` : ''}
          ${g.cover ? `<button class="btn sm ghost" id="aCovRm" type="button">Kapağı kaldır</button>` : ''}</div>
        <label class="lbl">Tehlikeli</label>
        <div class="row"><button class="btn sm danger" id="aDel" type="button">${ic('trash')}<span>Albümü sil</span></button></div>`,
      foot: `<button class="btn ghost" data-close type="button">Vazgeç</button><button class="btn primary" id="aOk" type="button">Kaydet</button>`
    });
    observeImgs(m.el);
    $('#aCovFile', m.el).onclick = () => { m.close(); pickCover(g); };
    if ($('#aCovShot', m.el)) $('#aCovShot', m.el).onclick = () => { m.close(); pickShotCover(g, shots); };
    if ($('#aCovRm', m.el)) $('#aCovRm', m.el).onclick = async () => { g.cover = null; await DB.put('games', g); m.close(); toast('Kapak kaldırıldı'); render(true); };
    $('#aDel', m.el).onclick = () => { m.close(); deleteAlbum(g); };
    $('#aOk', m.el).onclick = async () => {
      const name = $('#aName', m.el).value.trim(); const steam = $('#aSteam', m.el).value.replace(/\D/g, '');
      if (!name) return;
      const other = S.games.find(x => x.id !== g.id && C.norm(x.name) === C.norm(name));
      if (other) {
        m.close();
        if (!await confirmBox('Albümler birleştirilsin mi?', `“${esc(other.name)}” adında bir albüm zaten var. Bu albümdeki ${shots.length} görüntü oraya taşınsın ve bu albüm silinsin mi?`, 'Birleştir')) return;
        for (const s of shots) s.gameId = other.id;
        await DB.putMany('shots', shots);
        if (!other.cover && g.cover) other.cover = g.cover; if (!other.steamId && steam) other.steamId = steam;
        await DB.put('games', other); await DB.del('games', g.id);
        S.games = S.games.filter(x => x.id !== g.id); indexGames(); toast('Birleştirildi');
        location.hash = '#/album/' + encodeURIComponent(other.id); return;
      }
      g.name = name; g.steamId = steam || null; await DB.put('games', g); m.close(); toast('Kaydedildi'); render(true);
    };
  }
  async function deleteAlbum(g) {
    const shots = S.shots.filter(s => s.gameId === g.id);
    const m = modal({
      title: 'Albümü sil', body: `<p>“${esc(g.name)}” albümü silinecek.${shots.length ? ` İçinde ${shots.length} görüntü var.` : ''}</p>`,
      foot: `<button class="btn ghost" data-close type="button">Vazgeç</button>${shots.length ? `<button class="btn" id="dKeep" type="button">Sadece albümü sil (görüntüler kalsın)</button><button class="btn danger" id="dAll" type="button">Albümü ve ${shots.length} görüntüyü sil</button>` : `<button class="btn danger" id="dKeep" type="button">Sil</button>`}`
    });
    $('#dKeep', m.el).onclick = async () => {
      for (const s of shots) s.gameId = null; await DB.putMany('shots', shots);
      await DB.del('games', g.id); S.games = S.games.filter(x => x.id !== g.id); indexGames(); m.close(); toast('Albüm silindi'); location.hash = '#/albumler';
    };
    if ($('#dAll', m.el)) $('#dAll', m.el).onclick = async () => {
      await deleteShots(shots.map(s => s.id)); await DB.del('games', g.id); S.games = S.games.filter(x => x.id !== g.id); indexGames(); m.close(); toast('Silindi'); location.hash = '#/albumler';
    };
  }
  function pickCover(g) {
    const inp = $('#fileCover'); inp.value = '';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      try { g.cover = await DB.processCover(f); await DB.put('games', g); toast('Kapak eklendi'); render(true); }
      catch (e) { toast('Kapak okunamadı', true); }
    };
    inp.click();
  }
  function pickShotCover(g, shots) {
    const m = modal({ title: 'Kapak için görüntü seç', wide: true, body: `<div class="pickgrid">${shots.slice(0, 300).map(s => `<div class="tile" data-pick="${s.id}"><img data-id="${s.id}" alt=""></div>`).join('')}</div>` });
    observeImgs(m.el);
    m.el.addEventListener('click', async e => {
      const t = e.target.closest('[data-pick]'); if (!t) return;
      await setCoverFromShot(g, S.shots.find(s => s.id === t.dataset.pick)); m.close(); render(true);
    });
  }
  async function setCoverFromShot(g, s) {
    if (!g || !s) return;
    const b = await DB.get('full', s.id); if (!b) return;
    g.cover = await DB.processCover(b); await DB.put('games', g); toast('Albüm kapağı ayarlandı');
  }

  // ---------- Duvar kağıtları ----------
  function renderWall() {
    const list = sortShots(S.shots.filter(s => s.wall), 'new'); S.current = list;
    const favsLeft = S.shots.filter(s => s.fav && !s.wall).length;
    view.innerHTML = `<div class="page-head"><div><h1>Duvar kağıtları</h1><p>Favorilerinden seçtiğin koleksiyon. “İndir” saklanan en yüksek çözünürlükteki dosyayı verir.</p></div>
      <div class="row">${list.length ? `<button class="btn" data-act="wallShow" type="button">${ic('play')}<span>Slayt</span></button><button class="btn" data-act="wallAll" type="button">${ic('down')}<span>Hepsini indir</span></button>` : ''}
      <button class="btn primary" data-act="wallAdd" type="button" ${favsLeft ? '' : 'disabled'}>${ic('star')}<span>Favorilerden ekle${favsLeft ? ' (' + favsLeft + ')' : ''}</span></button></div></div>
      ${list.length ? `<div class="walls">${list.map(s => {
      const res = `${s.w}×${s.h}`;
      return `<div class="wcard"><div class="pv" data-open="${s.id}"><img data-id="${s.id}" alt="" class="ld"><span class="res ${s.resized ? 'warn' : ''}" title="${s.resized ? 'Orijinali ' + s.origW + '×' + s.origH + ' idi; içe aktarırken küçültüldü' : ''}">${res}${s.resized ? ' · küçültüldü' : ''}</span></div>
          <div class="bar"><div class="nm"><b>${esc(gameName(s) || 'Oyunsuz')}</b><span>${C.fmtDate(s.date)} · ${C.fmtBytes(s.size)}</span></div>
          <button class="btn sm ghost icon" data-wrm="${s.id}" type="button" title="Koleksiyondan çıkar">${ic('x')}</button>
          <button class="btn sm primary" data-wdl="${s.id}" type="button">${ic('down')}<span>İndir</span></button></div></div>`;
    }).join('')}</div>` : `<div class="empty-state"><div><div class="big">${ic('wall')}</div><h2>Koleksiyon boş</h2>
        <p>Görüntüleyicide ★ ile favorile, sonra duvar kağıdı simgesine dokun. Ya da yukarıdaki “Favorilerden ekle” ile seç.</p></div></div>`}
      ${S.shots.some(s => s.wall && s.resized) ? `<p class="small muted" style="margin-top:16px">“küçültüldü” yazanlar içe aktarırken 2560 px'e indirildi. Tam boy saklamak için Ayarlar › Kalite › <b>Orijinal</b> seçip yeniden içe aktarabilirsin.</p>` : ''}`;
    observeImgs(view);
  }
  function wallAdd() {
    const favs = sortShots(S.shots.filter(s => s.fav && !s.wall), 'new'); const pick = new Set();
    const m = modal({
      title: 'Favorilerden seç', wide: true, body: `<p>Duvar kağıdı koleksiyonuna eklenecekleri seç.</p><div class="pickgrid">${favs.map(s => `<div class="tile" data-pick="${s.id}"><img data-id="${s.id}" alt=""></div>`).join('')}</div>`,
      foot: `<button class="btn ghost" data-close type="button">Vazgeç</button><button class="btn primary" id="wOk" type="button" disabled>Ekle</button>`
    });
    observeImgs(m.el);
    const ok = $('#wOk', m.el);
    m.el.addEventListener('click', e => {
      const t = e.target.closest('[data-pick]'); if (!t) return;
      const id = t.dataset.pick; pick.has(id) ? pick.delete(id) : pick.add(id); t.classList.toggle('picked', pick.has(id));
      ok.disabled = !pick.size; ok.textContent = pick.size ? `Ekle (${pick.size})` : 'Ekle';
    });
    ok.onclick = async () => {
      const list = favs.filter(s => pick.has(s.id)); list.forEach(s => { s.wall = true; });
      await DB.putMany('shots', list); m.close(); toast(`${list.length} duvar kağıdı eklendi`); render(true);
    };
  }

  // ---------- Ayarlar ----------
  async function renderSettings() {
    const used = usedBytes(), lim = limitBytes(); const p = lim === Infinity ? 0 : Math.min(100, used / lim * 100);
    view.innerHTML = `<div class="page-head"><div><h1>Ayarlar ve yedek</h1><p>Her şey bu cihazın tarayıcısında saklanır. Diğer cihaza geçirmek için yedek kullan.</p></div></div>
    <div class="cards">
      <section class="card"><h2>${ic('folder')}Depolama</h2><p>Galerinin kullandığı yer ve senin koyduğun sınır.</p>
        <div class="meter ${p > 95 ? 'full' : p > 80 ? 'warn' : ''}"><i style="width:${lim === Infinity ? 0 : p}%"></i></div>
        <div class="meter-l"><span><b style="color:var(--text)">${C.fmtBytes(used)}</b> kullanılıyor${lim === Infinity ? '' : ' / ' + C.fmtBytes(lim)}</span><span>${S.shots.length} görüntü · ${S.games.length} oyun</span></div>
        <div class="meter-l" id="quota" style="margin-top:4px"></div>
        <label class="lbl" style="display:block;margin:14px 0 6px;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.5px">Boyut sınırı</label>
        <select class="field" id="sLimit">${LIMITS.map(([v, l]) => `<option value="${v}" ${S.settings.limitMB === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <p class="small muted" style="margin:8px 0 0">Sınıra gelince yeni içe aktarma durur; eski görüntüler silinmez.</p>
      </section>
      <section class="card"><h2>${ic('image')}İçe aktarma kalitesi</h2><p>Yeni eklenen görüntüler için geçerli. Küçük resimler her zaman ayrıca saklanır.</p>
        ${Object.entries(DB.QUALITY).map(([k, q]) => `<label class="radio"><input type="radio" name="q" value="${k}" ${S.settings.quality === k ? 'checked' : ''}><span>${esc(q.label)}<small>${k === 'std' ? 'Önerilen. 4K bir PNG ~10 MB yerine ~0,5–1,5 MB tutar.' : k === 'high' ? 'Duvar kağıdı için 4K ekranlarda daha keskin; yaklaşık 2 kat yer.' : 'Hiç küçültme yok; PNG’ler çok yer kaplar.'}</small></span></label>`).join('')}
      </section>
      <section class="card"><h2>${ic('tag')}Etiketler</h2><p>Etikete dokunup yeniden adlandır, ✕ ile sil.</p>
        <div class="taglist" id="tagList">${S.settings.tags.map(t => `<span class="chip"><span data-tren="${esc(t)}" style="cursor:pointer">${esc(t)}</span><span class="x" data-tdel="${esc(t)}" style="cursor:pointer" title="Sil">✕</span></span>`).join('')}</div>
        <div class="row" style="margin-top:12px"><input class="field" id="tNew" placeholder="Yeni etiket" maxlength="40" style="flex:1"><button class="btn" id="tAdd" type="button">${ic('plus')}<span>Ekle</span></button></div>
      </section>
      <section class="card"><h2>${ic('album')}Bugün Ne Oynasam</h2><p>O uygulamanın yedek dosyasından (.json) oyun listeni ve kapaklarını albüm olarak al. Var olan albümlere dokunulmaz, sadece eksik kapaklar eklenir.</p>
        <button class="btn" data-act="bno" type="button">${ic('upload')}<span>Yedek dosyası seç</span></button>
      </section>
      <section class="card"><h2>${ic('down')}Yedek</h2><p>Telefon ↔ bilgisayar arasında taşımak ya da saklamak için. Görseller dahil yedek büyük olabilir (şu an yaklaşık <b>${C.fmtBytes(used * 1.37)}</b>).</p>
        <div class="row"><button class="btn primary" data-act="backupFull" type="button">${ic('down')}<span>Görseller dahil indir</span></button><button class="btn" data-act="backupMeta" type="button">Sadece bilgiler</button></div>
        <div class="row"><button class="btn" data-act="restore" type="button">${ic('upload')}<span>Yedek yükle</span></button></div>
        <p class="small muted" style="margin:10px 0 0">Yükleme birleştirir: aynı görüntü iki kez eklenmez. “Sadece bilgiler” yedeği var olan görüntülerin etiket/açıklama/favori bilgilerini günceller.</p>
        <div id="bkProg" hidden style="margin-top:12px"><div class="progress"><i></i></div><p class="small muted" style="margin:6px 0 0"></p></div>
      </section>
      <section class="card"><h2>${ic('trash')}Her şeyi sil</h2><p>Tüm görüntüler, albümler ve ayarlar bu cihazdan silinir. Önce yedek almanı öneririm.</p>
        <button class="btn danger" data-act="wipe" type="button">${ic('trash')}<span>Galeriyi sıfırla</span></button>
      </section>
    </div>`;
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate(); const q = $('#quota');
        if (q && est.quota) q.innerHTML = `<span>Tarayıcının bu uygulamaya ayırdığı alan: ~${C.fmtBytes(est.quota)}</span><span>Bu sitede toplam kullanılan: ${C.fmtBytes(est.usage || 0)}</span>`;
      } catch (e) { /* yok say */ }
    }
  }

  // ---------- İçe aktarma ----------
  const IMG_RE = /\.(png|jpe?g|webp)$/i;
  function isImg(f) { return /^image\/(png|jpeg|webp)$/.test(f.type) || IMG_RE.test(f.name); }
  function importMenu() {
    const dirOk = 'webkitdirectory' in document.createElement('input') && !isPhone();
    const m = modal({
      title: 'İçe aktar', body: `<p>PNG, JPG ya da WebP ekran görüntülerini seç. Birden çok dosya seçebilirsin.</p>
        <div class="row"><button class="btn primary" id="iFiles" type="button">${ic('image')}<span>Dosya seç</span></button>
        ${dirOk ? `<button class="btn" id="iDir" type="button">${ic('folder')}<span>Klasör seç</span></button>` : ''}</div>
        <div class="tips" style="margin-top:16px"><b>Daha hızlı yollar</b><ul>
          <li>Dosyaları ya da klasörü pencereye <b>sürükleyip bırak</b>.</li>
          <li>Panodaki görüntüyü <b>Ctrl+V</b> ile yapıştır.</li>
          <li>Steam ekran görüntüleri: <code>Steam\\userdata\\(numara)\\760\\remote</code> klasörünü seçersen her oyun kendi albümüne önerilir.</li></ul></div>`
    });
    $('#iFiles', m.el).onclick = () => { m.close(); pickFiles(); };
    if ($('#iDir', m.el)) $('#iDir', m.el).onclick = () => { m.close(); pickDir(); };
  }
  function pickFiles() { const i = $('#fileImg'); i.value = ''; i.click(); }
  function pickDir() { const i = $('#fileDir'); i.value = ''; i.click(); }

  async function startImport(fileList) {
    const files = Array.from(fileList || []).filter(isImg);
    if (!files.length) return toast('PNG, JPG ya da WebP görsel bulunamadı', true);
    const known = new Set(S.shots.map(s => s.src));
    const items = files.map(f => {
      const path = f._path || f.webkitRelativePath || '';
      const key = f.name + '|' + f.size + '|' + f.lastModified;
      const guess = C.guessGame(f.name, path, S.games);
      const fromName = C.dateFromName(f.name);
      const date = fromName || f.lastModified || Date.now();
      return { file: f, key, dup: known.has(key), guess, date };
    });
    // aynı seçimde iki kez gelenleri de ele
    const seen = new Set(); for (const it of items) { if (seen.has(it.key)) it.dup = true; seen.add(it.key); }
    const fresh = items.filter(i => !i.dup);
    const dupN = items.length - fresh.length;
    if (!fresh.length) return toast(`Bu ${items.length} görüntü zaten galeride`, true);
    const groups = new Map();
    for (const it of fresh) {
      const g = it.guess; const k = g.gameId ? 'g:' + g.gameId : g.name ? 'n:' + C.norm(g.name) : 'none';
      let grp = groups.get(k);
      if (!grp) { grp = { k, gameId: g.gameId, name: g.name, source: g.source, steamId: g.steamId, items: [] }; groups.set(k, grp); }
      if (!grp.steamId && g.steamId) grp.steamId = g.steamId;
      grp.items.push(it);
    }
    const glist = Array.from(groups.values()).sort((a, b) => (a.k === 'none') - (b.k === 'none') || b.items.length - a.items.length);
    const total = fresh.reduce((a, i) => a + i.file.size, 0);
    const previews = [];
    const pv = f => { const u = URL.createObjectURL(f); previews.push(u); return u; };
    const used = usedBytes(), lim = limitBytes();
    const tags = S.settings.tags;
    const chosenTags = new Set();
    const m = modal({
      title: `${fresh.length} ekran görüntüsü`, wide: true,
      onClose: () => previews.forEach(u => URL.revokeObjectURL(u)),
      body: `<p>Toplam ${C.fmtBytes(total)}${dupN ? ` · <b>${dupN}</b> tanesi zaten galeride, atlanacak` : ''}. Her grup için oyunu onayla ya da değiştir.</p>
        <div id="iGroups">${glist.map((g, i) => `<div class="igroup" data-g="${i}">
          <div class="pv"><img src="${pv(g.items[0].file)}" alt=""><span>${g.items.length}</span></div>
          <div><div class="why">${g.name ? `Tahmin: <b>${esc(g.name)}</b> · ${esc(g.source)}` : 'Oyun tahmin edilemedi'}${g.items.length === 1 ? ' · ' + esc(g.items[0].file.name) : ''}</div>
            <div class="row"><select class="field gsel" style="flex:1">${g.gameId ? gameOptions(g.gameId) : g.name ? gameOptions(null).replace('<option value="__new">+ Yeni oyun…</option>', `<option value="__new" selected>+ Yeni oyun: ${esc(g.name)}</option>`) : gameOptions(null).replace('<option value="">', '<option value="" selected>')}</select></div>
            <input class="field gname" style="margin-top:6px" value="${esc(g.name || '')}" placeholder="Yeni oyunun adı" maxlength="100" ${!g.gameId && g.name ? '' : 'hidden'}>
          </div></div>`).join('')}</div>
        <label class="lbl">Hepsine etiket ekle (isteğe bağlı)</label>
        <div class="chips" id="iTags">${tags.map(t => `<button type="button" class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <label class="check"><input type="checkbox" id="iFav"> Hepsini favori yap</label>
        <p class="small" style="margin-top:12px">Kalite: <b>${esc(DB.QUALITY[S.settings.quality].label)}</b>${lim !== Infinity ? ` · Boş yer: ${C.fmtBytes(Math.max(0, lim - used))}` : ''} (Ayarlar'dan değiştirilebilir)</p>
        <div id="iProg" hidden><div class="progress"><i></i></div><p class="small muted" style="margin:6px 0 0" id="iProgT"></p></div>`,
      foot: `<button class="btn ghost" data-close type="button" id="iCancel">Vazgeç</button><button class="btn primary" id="iGo" type="button">${ic('upload')}<span>İçe aktar (${fresh.length})</span></button>`
    });
    $$('.igroup', m.el).forEach(row => {
      const sel = $('.gsel', row), nm = $('.gname', row);
      sel.onchange = () => { nm.hidden = sel.value !== '__new'; if (!nm.hidden) nm.focus(); };
    });
    $('#iTags', m.el).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t; chosenTags.has(t) ? chosenTags.delete(t) : chosenTags.add(t); b.classList.toggle('on'); };
    let cancel = false;
    $('#iGo', m.el).onclick = async () => {
      const go = $('#iGo', m.el); go.disabled = true; m.el.dataset.lock = '1';
      $('#iCancel', m.el).textContent = 'Durdur'; $('#iCancel', m.el).onclick = () => { cancel = true; };
      $('#iCancel', m.el).removeAttribute('data-close');
      const fav = $('#iFav', m.el).checked;
      // grupların oyunlarını belirle
      const plan = []; const created = [];
      for (const row of $$('.igroup', m.el)) {
        const g = glist[+row.dataset.g]; const v = $('.gsel', row).value;
        let gid = null;
        if (v === '__new') {
          const name = $('.gname', row).value.trim() || g.name; const had = new Set(S.games.map(x => x.id));
          const game = await ensureGame(name, g.steamId); gid = game ? game.id : null;
          if (game && !had.has(game.id)) created.push(game.id);
        }
        else if (v) { gid = v; const game = S.gmap.get(v); if (game && g.steamId && !game.steamId) { game.steamId = g.steamId; await DB.put('games', game); } }
        for (const it of g.items) plan.push({ it, gid });
      }
      plan.sort((a, b) => a.it.date - b.it.date);
      $('#iProg', m.el).hidden = false; $('#iGroups', m.el).style.opacity = '.4';
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
      const bar = $('#iProg i', m.el), txt = $('#iProgT', m.el);
      let ok = 0, fail = 0, full = false, saved = 0, orig = 0;
      for (let i = 0; i < plan.length; i++) {
        if (cancel) break;
        const { it, gid } = plan[i];
        txt.textContent = `${i + 1} / ${plan.length} işleniyor… ${it.file.name}`;
        bar.style.width = (i / plan.length * 100) + '%';
        try {
          const r = await DB.processImage(it.file, S.settings.quality);
          if (usedBytes() + r.full.size + r.thumb.size > limitBytes()) { full = true; break; }
          const s = {
            id: C.uid(), gameId: gid, desc: '', tags: Array.from(chosenTags), date: it.date, added: Date.now() + i, fav, wall: false,
            w: r.w, h: r.h, origW: r.origW, origH: r.origH, resized: r.resized, size: r.full.size, tsize: r.thumb.size,
            type: r.full.type, name: it.file.name, src: it.key
          };
          await DB.addShot(s, r.full, r.thumb);
          S.shots.push(s); ok++; saved += r.full.size; orig += it.file.size;
        } catch (e) {
          console.warn('İçe aktarılamadı', it.file.name, e); fail++;
          if (e && e.name === 'QuotaExceededError') { full = true; break; }
        }
      }
      bar.style.width = '100%';
      // yarıda kalırsa boş kalan yeni albümleri geri al
      for (const id of created) if (!S.shots.some(s => s.gameId === id)) { await DB.del('games', id); S.games = S.games.filter(x => x.id !== id); }
      indexGames();
      delete m.el.dataset.lock; m.close();
      const parts = [`${ok} görüntü eklendi`];
      if (orig > saved * 1.2) parts.push(`${C.fmtBytes(orig)} → ${C.fmtBytes(saved)}`);
      if (dupN) parts.push(`${dupN} zaten vardı`);
      if (fail) parts.push(`${fail} okunamadı`);
      if (full) parts.push('boyut sınırına ulaşıldı');
      if (cancel) parts.push('durduruldu');
      toast(parts.join(' · '), fail > 0 || full);
      if (S.route === 'settings' || S.route === 'wall' || S.route === 'albums') location.hash = '#/';
      render();
    };
  }

  // Sürükle-bırak: klasörleri de gez
  async function filesFromDrop(dt) {
    const items = dt.items ? Array.from(dt.items) : [];
    const entries = items.map(it => it.kind === 'file' && it.webkitGetAsEntry ? it.webkitGetAsEntry() : null);
    if (!entries.some(e => e && e.isDirectory)) return Array.from(dt.files || []);
    const out = [];
    const walk = async (entry, path) => {
      if (entry.isFile) {
        const f = await new Promise((res, rej) => entry.file(res, rej));
        try { Object.defineProperty(f, '_path', { value: path + f.name }); } catch (e) { /* yok */ }
        out.push(f);
      } else if (entry.isDirectory) {
        const r = entry.createReader(); let batch;
        do { batch = await new Promise((res, rej) => r.readEntries(res, rej)); for (const e of batch) await walk(e, path + entry.name + '/'); } while (batch.length);
      }
    };
    for (const e of entries) if (e) await walk(e, '');
    return out;
  }

  // ---------- Bugün Ne Oynasam ----------
  function importBNO() {
    const inp = $('#fileJson'); inp.value = '';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      let data;
      try { data = JSON.parse(await f.text()); } catch (e) { return toast('Dosya okunamadı (JSON değil)', true); }
      const games = data && Array.isArray(data.games) ? data.games : Array.isArray(data) ? data : null;
      if (!games || (data.format && data.format !== 'bugun-ne-oynasam')) return toast('Bu bir “Bugün Ne Oynasam” yedeği değil', true);
      const valid = games.filter(g => g && typeof g.name === 'string' && g.name.trim());
      const existing = new Set(S.games.map(g => C.norm(g.name)));
      const newN = valid.filter(g => !existing.has(C.norm(g.name))).length;
      if (!await confirmBox('Oyun listesi alınsın mı?', `${valid.length} oyun bulundu (${newN} yeni). Yeni olanlar albüm olarak eklenir; görüntüsü olmayan albümler “Görüntüsü olmayan oyunlar” bölümünde durur.`, 'Al')) return;
      let added = 0, covers = 0;
      for (const g of valid) {
        const had = existing.has(C.norm(g.name));
        const game = await ensureGame(g.name.trim());
        if (!had) added++;
        if (game && !game.cover && typeof g.cover === 'string' && g.cover.startsWith('data:image')) {
          try { const b = DB.dataURLToBlob(g.cover); game.cover = await DB.processCover(b); await DB.put('games', game); covers++; } catch (e) { /* kapak atla */ }
        }
      }
      toast(`${added} oyun eklendi · ${covers} kapak`);
      S.showEmptyAlbums = true;
      if (S.route === 'albums') render(true); else location.hash = '#/albumler';
    };
    inp.click();
  }

  // ---------- Yedek ----------
  async function backup(withImages) {
    const box = $('#bkProg'); const bar = box && $('i', box); const txt = box && $('p', box);
    if (box) box.hidden = false;
    try {
      const blob = await DB.exportBackup({
        withImages, settings: S.settings,
        onProgress: (i, n) => { if (bar) bar.style.width = (i / n * 100) + '%'; if (txt) txt.textContent = `${i} / ${n} hazırlanıyor…`; }
      });
      saveBlob(blob, `Ekran-Galerisi-${withImages ? 'yedek' : 'bilgiler'}-${C.stamp().slice(0, 10)}.json`);
      if (txt) txt.textContent = `Hazır: ${C.fmtBytes(blob.size)}`;
      toast('Yedek indirildi');
    } catch (e) { console.error(e); toast('Yedek oluşturulamadı: ' + (e.message || e), true); if (box) box.hidden = true; }
  }
  function restore() {
    const inp = $('#fileJson'); inp.value = '';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      const box = $('#bkProg'); const bar = box && $('i', box); const txt = box && $('p', box);
      if (box) { box.hidden = false; txt.textContent = 'Dosya okunuyor…'; bar.style.width = '0%'; }
      let data;
      try { data = JSON.parse(await f.text()); } catch (e) { if (box) box.hidden = true; return toast('Yedek okunamadı. Dosya çok büyükse tarayıcı belleği yetmemiş olabilir.', true); }
      if (!data || data.format !== 'ekran-galerisi') { if (box) box.hidden = true; return toast('Bu bir Ekran Galerisi yedeği değil', true); }
      const idMap = new Map(); let gAdd = 0, sAdd = 0, sUpd = 0, skip = 0;
      for (const g of data.games || []) {
        if (!g || !g.name) continue;
        let ex = S.gmap.get(g.id) || S.games.find(x => C.norm(x.name) === C.norm(g.name));
        if (!ex) {
          ex = { id: g.id || C.uid(), name: g.name, steamId: g.steamId || null, cover: null, created: g.created || Date.now() };
          S.games.push(ex); gAdd++;
        }
        if (!ex.cover && typeof g.cover === 'string' && g.cover.startsWith('data:')) ex.cover = DB.dataURLToBlob(g.cover);
        if (!ex.steamId && g.steamId) ex.steamId = g.steamId;
        await DB.put('games', ex); idMap.set(g.id, ex.id);
      }
      indexGames();
      const byId = new Map(S.shots.map(s => [s.id, s])); const bySrc = new Map(S.shots.map(s => [s.src, s]));
      const list = data.shots || [];
      for (let i = 0; i < list.length; i++) {
        const x = list[i]; if (!x || !x.id) continue;
        if (bar) { bar.style.width = ((i + 1) / list.length * 100) + '%'; txt.textContent = `${i + 1} / ${list.length} yükleniyor…`; }
        const gid = x.gameId ? (idMap.get(x.gameId) || (S.gmap.has(x.gameId) ? x.gameId : null)) : null;
        const ex = byId.get(x.id) || (x.src && bySrc.get(x.src));
        if (ex) {
          Object.assign(ex, { gameId: gid, desc: x.desc || '', tags: Array.isArray(x.tags) ? x.tags : [], date: x.date || ex.date, fav: !!x.fav, wall: !!x.wall });
          await saveShot(ex); sUpd++; continue;
        }
        if (!x.full) { skip++; continue; }
        try {
          const full = DB.dataURLToBlob(x.full);
          let thumb = x.thumb ? DB.dataURLToBlob(x.thumb) : null;
          let meta = { w: x.w, h: x.h };
          if (!thumb || !x.w) { const r = await DB.processImage(new File([full], x.name || 'gorsel', { type: full.type }), 'orig'); thumb = r.thumb; meta = { w: r.w, h: r.h }; }
          const s = {
            id: x.id, gameId: gid, desc: x.desc || '', tags: Array.isArray(x.tags) ? x.tags : [], date: x.date || Date.now(), added: x.added || Date.now(),
            fav: !!x.fav, wall: !!x.wall, w: meta.w, h: meta.h, origW: x.origW || meta.w, origH: x.origH || meta.h, resized: !!x.resized,
            size: full.size, tsize: thumb.size, type: full.type, name: x.name || '', src: x.src || x.id
          };
          await DB.addShot(s, full, thumb); S.shots.push(s); sAdd++;
        } catch (e) { console.warn(e); skip++; }
      }
      if (data.settings && Array.isArray(data.settings.tags)) {
        for (const t of data.settings.tags) if (!S.settings.tags.includes(t)) S.settings.tags.push(t);
        await saveSettings();
      }
      if (box) box.hidden = true;
      toast(`${sAdd} görüntü eklendi · ${sUpd} güncellendi · ${gAdd} albüm${skip ? ' · ' + skip + ' atlandı' : ''}`);
      render(true);
    };
    inp.click();
  }

  // ---------- Görüntüleyici ----------
  const V = { list: [], i: 0, open: false, z: 1, px: 0, py: 0, fit: 1, playing: false, timer: null, info: false, fullURL: null, pushed: false, dirty: false, shuffle: false, idleT: null, tick: 0, preload: null };
  const vEl = $('#viewer'), vImg = $('#vImg'), vStage = $('#vStage');
  function openViewer(list, id, play) {
    if (!list.length) return;
    V.list = list.slice(); V.i = Math.max(0, V.list.findIndex(s => s.id === id)); V.open = true; V.dirty = false;
    vEl.hidden = false; document.body.style.overflow = 'hidden';
    if (!V.pushed) { try { history.pushState({ viewer: 1 }, ''); V.pushed = true; } catch (e) { V.pushed = false; } }
    V.info = !isPhone() && V.info; vEl.classList.toggle('info-open', V.info); $('#vInfo').hidden = !V.info;
    showCurrent(true);
    if (play) startPlay(); else stopPlay();
  }
  function closeViewer(fromPop) {
    if (!V.open) return;
    V.open = false; stopPlay(); vEl.hidden = true; document.body.style.overflow = '';
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
    if (V.fullURL) { URL.revokeObjectURL(V.fullURL); V.fullURL = null; }
    vImg.removeAttribute('src');
    if (!fromPop && V.pushed) { V.pushed = false; history.back(); } else V.pushed = false;
    if (V.dirty) render(true);
  }
  // Görselin sığacağı alan: masaüstünde bilgi paneli sağda, telefonda altta yer kaplar
  function stageSize() {
    const r = vStage.getBoundingClientRect(); let availW = r.width, sh = r.height;
    if (V.info) {
      if (isPhone()) { const ih = $('#vInfo').offsetHeight || 0; sh = Math.max(140, r.height - ih + 10); }
      else availW = r.width - 360;
    }
    return { availW, sh };
  }
  function cur() { return V.list[V.i]; }
  function computeFit() {
    const s = cur(); if (!s) return;
    const { availW, sh } = stageSize();
    V.fit = Math.min(availW / s.w, sh / s.h);
  }
  function apply(anim) {
    const s = cur(); if (!s) return;
    const { availW, sh } = stageSize();
    const k = V.fit * V.z; const iw = s.w * k, ih = s.h * k;
    const maxX = Math.max(0, (iw - availW) / 2), maxY = Math.max(0, (ih - sh) / 2);
    V.px = Math.max(-maxX, Math.min(maxX, V.px)); V.py = Math.max(-maxY, Math.min(maxY, V.py));
    const x = (availW - iw) / 2 + V.px, y = (sh - ih) / 2 + V.py;
    vImg.style.transition = anim ? 'transform .22s ease, opacity .35s' : 'opacity .35s';
    vImg.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    vStage.classList.toggle('zoomed', V.z > 1.01);
  }
  let zoomT;
  function showZoom() { const z = $('#vZoom'); z.textContent = Math.round(V.fit * V.z * 100) + '%'; z.classList.add('show'); clearTimeout(zoomT); zoomT = setTimeout(() => z.classList.remove('show'), 900); }
  function zoomAt(nz, cx, cy, anim) {
    const s = cur(); if (!s) return;
    nz = Math.max(1, Math.min(10, nz));
    const { availW, sh } = stageSize();
    if (cx == null) { cx = availW / 2; cy = sh / 2; }
    const k = V.fit * V.z, k2 = V.fit * nz;
    const x = (availW - s.w * k) / 2 + V.px, y = (sh - s.h * k) / 2 + V.py;
    const ix = (cx - x) / k, iy = (cy - y) / k;
    V.px = cx - ix * k2 - (availW - s.w * k2) / 2; V.py = cy - iy * k2 - (sh - s.h * k2) / 2;
    V.z = nz; apply(anim); showZoom();
  }
  async function showCurrent(first) {
    const s = cur(); if (!s) return closeViewer();
    const idx = V.i;
    V.z = 1; V.px = 0; V.py = 0;
    vImg.style.width = s.w + 'px'; vImg.style.height = s.h + 'px';
    computeFit(); apply(false);
    const tu = await thumbURL(s.id);
    if (idx !== V.i || !V.open) return;
    if (V.fullURL) { URL.revokeObjectURL(V.fullURL); V.fullURL = null; }
    if (tu) vImg.src = tu;
    vImg.classList.remove('fade');
    paintViewerChrome();
    const full = await DB.get('full', s.id);
    if (idx !== V.i || !V.open || !full) return;
    const u = URL.createObjectURL(full);
    const im = new Image(); im.src = u;
    try { await im.decode(); } catch (e) { /* yine de dene */ }
    if (idx !== V.i || !V.open) { URL.revokeObjectURL(u); return; }
    V.fullURL = u; vImg.src = u;
    // sonrakini önceden ısıt
    const nx = V.list[(V.i + 1) % V.list.length]; if (nx) thumbURL(nx.id);
  }
  function paintViewerChrome() {
    const s = cur(); if (!s) return;
    $('#vGame').textContent = gameName(s) || 'Oyunsuz';
    $('#vMeta').textContent = `${V.i + 1} / ${V.list.length} · ${C.fmtDate(s.date, true)}${s.tags && s.tags.length ? ' · ' + s.tags.join(', ') : ''}`;
    $('[data-v="fav"]', vEl).classList.toggle('on', !!s.fav);
    $('[data-v="wall"]', vEl).classList.toggle('on', !!s.wall);
    $('[data-v="info"]', vEl).classList.toggle('on', V.info);
    $('[data-v="play"]', vEl).innerHTML = ic(V.playing ? 'pause' : 'play');
    const one = V.list.length < 2; $$('.v-nav', vEl).forEach(b => { b.style.visibility = one ? 'hidden' : ''; });
    if (V.info) renderInfo();
  }
  function go(d) {
    if (V.list.length < 2) return;
    if (V.shuffle && V.playing && d > 0) { let n; do { n = Math.floor(Math.random() * V.list.length); } while (n === V.i); V.i = n; }
    else V.i = (V.i + d + V.list.length) % V.list.length;
    showCurrent();
  }
  // Slayt gösterisi
  function startPlay() {
    V.playing = true; const sl = $('#vSlide'); sl.hidden = false;
    sl.innerHTML = `<button class="v-btn" data-v="play" title="Duraklat">${ic('pause')}</button><span class="prog"><i id="vProg"></i></span>
      <select id="vSec" aria-label="Süre">${[3, 5, 8, 12].map(n => `<option value="${n}" ${S.settings.slideSec === n ? 'selected' : ''}>${n} sn</option>`).join('')}</select>
      <button class="v-btn ${V.shuffle ? 'on' : ''}" data-v="shuffle" title="Karışık">${ic('shuffle')}</button>`;
    $('#vSec').onchange = e => { S.settings.slideSec = +e.target.value; saveSettings(); restartTimer(); };
    restartTimer(); paintViewerChrome(); bumpIdle();
  }
  function restartTimer() {
    clearInterval(V.timer); V.tick = 0;
    const total = (S.settings.slideSec || 5) * 1000, step = 100;
    V.timer = setInterval(() => {
      if (!V.playing) return;
      V.tick += step; const p = $('#vProg'); if (p) p.style.width = Math.min(100, V.tick / total * 100) + '%';
      if (V.tick >= total) { V.tick = 0; vImg.classList.add('fade'); setTimeout(() => go(1), 330); }
    }, step);
  }
  function stopPlay() {
    V.playing = false; clearInterval(V.timer); V.timer = null; $('#vSlide').hidden = true; vEl.classList.remove('idle'); clearTimeout(V.idleT);
    if (V.open) paintViewerChrome();
  }
  function bumpIdle() {
    vEl.classList.remove('idle'); clearTimeout(V.idleT);
    if (V.playing) V.idleT = setTimeout(() => { if (V.playing) vEl.classList.add('idle'); }, 2500);
  }
  function toggleInfo(force) {
    V.info = force == null ? !V.info : force; vEl.classList.toggle('info-open', V.info); $('#vInfo').hidden = !V.info;
    paintViewerChrome(); V.z = 1; V.px = 0; V.py = 0; computeFit(); apply(true);
  }
  function renderInfo() {
    const s = cur(); if (!s) return;
    const box = $('#vInfo'); const tags = allTags();
    const g = s.gameId && S.gmap.get(s.gameId);
    const canShare = !!(navigator.canShare && window.File);
    box.innerHTML = `<h3>Bilgi <button class="btn ghost icon sm" data-i="close" type="button" aria-label="Kapat">${ic('x')}</button></h3>
      <div class="grp"><label>Oyun</label><select class="field" id="iiGame">${gameOptions(s.gameId)}</select></div>
      <div class="grp"><label>Tarih</label><input class="field" type="datetime-local" id="iiDate" value="${C.toLocalInput(s.date)}"></div>
      <div class="grp"><label>Etiketler</label><div class="chips" id="iiTags">${tags.map(t => `<button type="button" class="chip ${(s.tags || []).includes(t) ? 'on' : ''}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}<button type="button" class="chip add" data-i="newtag">+ yeni</button></div></div>
      <div class="grp"><label>Açıklama</label><textarea class="field" id="iiDesc" maxlength="2000" placeholder="Bu anı not et…">${esc(s.desc || '')}</textarea></div>
      <div class="grp acts">
        <button class="btn sm ${s.fav ? 'on' : ''}" data-i="fav" type="button">${ic('star', s.fav ? 'fill' : '')}<span>${s.fav ? 'Favori' : 'Favorile'}</span></button>
        <button class="btn sm ${s.wall ? 'on' : ''}" data-i="wall" type="button">${ic('wall')}<span>${s.wall ? 'Duvar kağıdı' : 'Duvar kağıdı yap'}</span></button>
        <button class="btn sm" data-i="dl" type="button">${ic('down')}<span>İndir</span></button>
        ${canShare ? `<button class="btn sm" data-i="share" type="button">${ic('share')}<span>Paylaş</span></button>` : ''}
        ${g ? `<button class="btn sm" data-i="cover" type="button">${ic('album')}<span>Albüm kapağı yap</span></button>` : ''}
        <button class="btn sm danger" data-i="del" type="button">${ic('trash')}<span>Sil</span></button>
      </div>
      <div class="grp"><label>Dosya</label><div class="kv">
        <span>Boyut</span><b>${s.w}×${s.h} · ${C.fmtBytes(s.size)}</b>
        ${s.resized ? `<span>Orijinal</span><b>${s.origW}×${s.origH} (küçültüldü)</b>` : ''}
        <span>Ad</span><b>${esc(s.name || '—')}</b>
        <span>Eklendi</span><b>${C.fmtDate(s.added, true)}</b></div></div>`;
  }
  async function infoAction(a) {
    const s = cur(); if (!s) return;
    if (a === 'close') return toggleInfo(false);
    if (a === 'fav') return toggleFav();
    if (a === 'wall') return toggleWall();
    if (a === 'dl') return downloadShot(s);
    if (a === 'share') {
      const b = await DB.get('full', s.id); if (!b) return;
      const f = new File([b], fileNameFor(s, b), { type: b.type });
      if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: gameName(s) || 'Ekran görüntüsü' }).catch(() => { });
      else downloadShot(s);
      return;
    }
    if (a === 'cover') { await setCoverFromShot(S.gmap.get(s.gameId), s); V.dirty = true; return; }
    if (a === 'newtag') {
      const t = await promptBox('Yeni etiket', 'Etiket adı', '', 'Ekle'); if (!t) return;
      if (!S.settings.tags.includes(t)) { S.settings.tags.push(t); await saveSettings(); }
      s.tags = Array.from(new Set([...(s.tags || []), t])); await saveShot(s); V.dirty = true; paintViewerChrome(); return;
    }
    if (a === 'del') {
      if (!await confirmBox('Silinsin mi?', 'Bu ekran görüntüsü kalıcı olarak silinecek.', 'Sil', true)) return;
      await deleteShots([s.id]); V.dirty = true;
      V.list.splice(V.i, 1); if (!V.list.length) return closeViewer();
      if (V.i >= V.list.length) V.i = 0; showCurrent(); toast('Silindi');
    }
  }
  async function toggleFav() {
    const s = cur(); if (!s) return;
    s.fav = !s.fav; if (!s.fav && s.wall) s.wall = false;
    await saveShot(s); V.dirty = true; paintViewerChrome(); toast(s.fav ? '★ Favorilere eklendi' : 'Favorilerden çıkarıldı');
  }
  async function toggleWall() {
    const s = cur(); if (!s) return;
    s.wall = !s.wall; if (s.wall) s.fav = true;
    await saveShot(s); V.dirty = true; paintViewerChrome(); toast(s.wall ? 'Duvar kağıdı koleksiyonuna eklendi' : 'Koleksiyondan çıkarıldı');
  }
  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
    else if (vEl.requestFullscreen) vEl.requestFullscreen().catch(() => { });
  }

  vEl.addEventListener('click', e => {
    const b = e.target.closest('[data-v]');
    if (b) {
      const a = b.dataset.v;
      if (a === 'close') closeViewer();
      else if (a === 'prev') go(-1);
      else if (a === 'next') go(1);
      else if (a === 'fav') toggleFav();
      else if (a === 'wall') toggleWall();
      else if (a === 'info') toggleInfo();
      else if (a === 'play') V.playing ? stopPlay() : startPlay();
      else if (a === 'full') toggleFull();
      else if (a === 'zin') zoomAt(V.z * 1.5, null, null, true);
      else if (a === 'zout') zoomAt(V.z / 1.5, null, null, true);
      else if (a === 'shuffle') { V.shuffle = !V.shuffle; b.classList.toggle('on', V.shuffle); toast(V.shuffle ? 'Karışık sıra' : 'Sıralı'); }
      return;
    }
    const i = e.target.closest('[data-i]'); if (i) return infoAction(i.dataset.i);
    const t = e.target.closest('#iiTags [data-t]');
    if (t) {
      const s = cur(); const tag = t.dataset.t; const set = new Set(s.tags || []);
      set.has(tag) ? set.delete(tag) : set.add(tag); s.tags = Array.from(set);
      saveShot(s); V.dirty = true; t.classList.toggle('on', set.has(tag)); $('#vMeta').textContent = `${V.i + 1} / ${V.list.length} · ${C.fmtDate(s.date, true)}${s.tags.length ? ' · ' + s.tags.join(', ') : ''}`;
    }
  });
  vEl.addEventListener('change', async e => {
    const s = cur(); if (!s) return;
    if (e.target.id === 'iiGame') {
      let v = e.target.value || null;
      if (v === '__new') { const n = await promptBox('Yeni oyun', 'Oyunun adı', '', 'Oluştur'); if (!n) { e.target.value = s.gameId || ''; return; } v = (await ensureGame(n)).id; }
      s.gameId = v; await saveShot(s); V.dirty = true; paintViewerChrome(); toast('Oyun değişti');
    } else if (e.target.id === 'iiDate') {
      const t = new Date(e.target.value).getTime(); if (!isNaN(t)) { s.date = t; await saveShot(s); V.dirty = true; paintViewerChrome(); }
    } else if (e.target.id === 'iiDesc') { s.desc = e.target.value.trim(); await saveShot(s); V.dirty = true; }
  });
  let descT;
  vEl.addEventListener('input', e => {
    if (e.target.id !== 'iiDesc') return;
    const s = cur(); const v = e.target.value; clearTimeout(descT);
    descT = setTimeout(() => { if (s) { s.desc = v.trim(); saveShot(s); V.dirty = true; } }, 500);
  });
  vEl.addEventListener('mousemove', bumpIdle);

  // Dokunma / fare: kaydırma, sürükleme, iki parmakla yakınlaştırma
  const P = new Map(); let gest = null, lastTap = 0;
  vStage.addEventListener('pointerdown', e => {
    vStage.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const rect = vStage.getBoundingClientRect();
    if (P.size === 1) gest = { type: 'one', sx: e.clientX, sy: e.clientY, px: V.px, py: V.py, t: Date.now(), moved: false };
    else if (P.size === 2) {
      const [a, b] = Array.from(P.values());
      gest = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y), z0: V.z, cx: (a.x + b.x) / 2 - rect.left, cy: (a.y + b.y) / 2 - rect.top };
    }
    bumpIdle();
  });
  vStage.addEventListener('pointermove', e => {
    if (!P.has(e.pointerId)) return;
    P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!gest) return;
    if (gest.type === 'pinch' && P.size >= 2) {
      const [a, b] = Array.from(P.values()); const d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(gest.z0 * d / gest.d0, gest.cx, gest.cy, false);
    } else if (gest.type === 'one') {
      const dx = e.clientX - gest.sx, dy = e.clientY - gest.sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) gest.moved = true;
      if (V.z > 1.01) { V.px = gest.px + dx; V.py = gest.py + dy; apply(false); }
      else if (gest.moved) { vImg.style.transition = 'none'; const base = vImg.style.transform.replace(/ ?translate\([^)]*\)$/, ''); vImg.style.transform = base + ` translate(${dx / (V.fit * V.z)}px, ${Math.max(0, dy) / (V.fit * V.z)}px)`; }
    }
  });
  const endPointer = e => {
    if (!P.has(e.pointerId)) return;
    P.delete(e.pointerId);
    if (!gest) return;
    if (gest.type === 'pinch') { if (P.size === 0) gest = null; else { const [p] = Array.from(P.values()); gest = { type: 'one', sx: p.x, sy: p.y, px: V.px, py: V.py, t: Date.now(), moved: true }; } return; }
    const dx = e.clientX - gest.sx, dy = e.clientY - gest.sy; const g = gest; gest = null;
    if (V.z <= 1.01 && g.moved) {
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { go(dx < 0 ? 1 : -1); return; }
      if (dy > 110 && Math.abs(dy) > Math.abs(dx) * 1.3) { closeViewer(); return; }
      apply(true); return;
    }
    if (!g.moved && Date.now() - g.t < 300) {
      const now = Date.now(); const rect = vStage.getBoundingClientRect();
      if (now - lastTap < 300) { lastTap = 0; zoomAt(V.z > 1.01 ? 1 : 2.5, e.clientX - rect.left, e.clientY - rect.top, true); }
      else {
        lastTap = now;
        if (e.pointerType !== 'mouse') setTimeout(() => { if (lastTap === now) { vEl.classList.toggle('idle'); } }, 310);
      }
    }
  };
  vStage.addEventListener('pointerup', endPointer);
  vStage.addEventListener('pointercancel', endPointer);
  vStage.addEventListener('wheel', e => {
    e.preventDefault(); const rect = vStage.getBoundingClientRect();
    zoomAt(V.z * Math.exp(-e.deltaY * 0.0016), e.clientX - rect.left, e.clientY - rect.top, false);
  }, { passive: false });
  window.addEventListener('resize', () => { if (V.open) { computeFit(); apply(false); } });

  // ---------- Olaylar ----------
  window.addEventListener('hashchange', () => { if (V.open) closeViewer(true); render(); });
  window.addEventListener('popstate', () => { if (V.open) { V.pushed = false; closeViewer(true); } });

  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName);
    if (e.key === 'Escape' && modalClose) { modalClose(); return; }
    if (modalClose) return;
    if (V.open) {
      if (typing) { if (e.key === 'Escape') e.target.blur(); return; }
      const k = e.key;
      if (k === 'Escape') { if (V.info && isPhone()) toggleInfo(false); else closeViewer(); }
      else if (k === 'ArrowRight') go(1);
      else if (k === 'ArrowLeft') go(-1);
      else if (k === ' ') { e.preventDefault(); V.playing ? stopPlay() : startPlay(); }
      else if (k === 's' || k === 'S') toggleFav();
      else if (k === 'i' || k === 'I') toggleInfo();
      else if (k === 'f' || k === 'F') toggleFull();
      else if (k === '+' || k === '=') zoomAt(V.z * 1.5, null, null, true);
      else if (k === '-') zoomAt(V.z / 1.5, null, null, true);
      else if (k === '0') zoomAt(1, null, null, true);
      else return;
      bumpIdle();
      return;
    }
    if (typing) return;
    if (e.key === 'Escape' && S.selecting) exitSelect();
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('tile') && e.target.dataset.sid) { e.preventDefault(); tileClick(e.target.dataset.sid); }
  });

  function tileClick(id) {
    if (S.selecting) { S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); paintSelection(); return; }
    openViewer(S.current, id);
  }
  // uzun basınca seçim modu (telefon)
  let lpT = null, lpFired = false;
  view.addEventListener('pointerdown', e => {
    const t = e.target.closest('.tile[data-sid]'); if (!t || e.pointerType === 'mouse') return;
    lpFired = false; clearTimeout(lpT);
    lpT = setTimeout(() => { lpFired = true; if (!S.selecting) enterSelect(t.dataset.sid); else { S.sel.add(t.dataset.sid); paintSelection(); } if (navigator.vibrate) navigator.vibrate(15); }, 520);
  });
  ['pointerup', 'pointercancel', 'pointermove'].forEach(ev => view.addEventListener(ev, e => { if (ev !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 4) clearTimeout(lpT); }));
  view.addEventListener('contextmenu', e => { if (e.target.closest('.tile[data-sid]') && e.pointerType !== 'mouse' && lpFired) e.preventDefault(); });

  view.addEventListener('click', async e => {
    const tile = e.target.closest('.tile[data-sid]');
    if (tile) { if (lpFired) { lpFired = false; return; } return tileClick(tile.dataset.sid); }
    const open = e.target.closest('[data-open]'); if (open) return openViewer(S.current, open.dataset.open);
    const wdl = e.target.closest('[data-wdl]'); if (wdl) return downloadShot(S.shots.find(s => s.id === wdl.dataset.wdl));
    const wrm = e.target.closest('[data-wrm]');
    if (wrm) { const s = S.shots.find(x => x.id === wrm.dataset.wrm); if (s) { s.wall = false; await saveShot(s); toast('Koleksiyondan çıkarıldı'); render(true); } return; }
    const ft = e.target.closest('[data-ftag]');
    if (ft) { const t = ft.dataset.ftag; const i = S.filter.tags.indexOf(t); i < 0 ? S.filter.tags.push(t) : S.filter.tags.splice(i, 1); ft.classList.toggle('on', i < 0); updateFilterBtn(); return refreshList(); }
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      const k = rm.dataset.rm;
      if (k === 'game') S.filter.game = ''; else if (k === 'fav') S.filter.fav = false; else if (k === 'date') { S.filter.from = ''; S.filter.to = ''; }
      else if (k === 'tag') S.filter.tags = S.filter.tags.filter(t => t !== rm.dataset.v);
      updateFilterBtn(); return refreshList();
    }
    const tr = e.target.closest('[data-tren]');
    if (tr) {
      const old = tr.dataset.tren; const v = await promptBox('Etiketi yeniden adlandır', 'Yeni ad', old); if (!v || v === old) return;
      S.settings.tags = S.settings.tags.map(t => t === old ? v : t).filter((t, i, a) => a.indexOf(t) === i);
      const ch = S.shots.filter(s => (s.tags || []).includes(old)); ch.forEach(s => { s.tags = Array.from(new Set(s.tags.map(t => t === old ? v : t))); });
      await DB.putMany('shots', ch); await saveSettings(); toast('Etiket değişti'); return render(true);
    }
    const td = e.target.closest('[data-tdel]');
    if (td) {
      const t = td.dataset.tdel; const ch = S.shots.filter(s => (s.tags || []).includes(t));
      if (ch.length && !await confirmBox('Etiket silinsin mi?', `“${esc(t)}” ${ch.length} görüntüden kaldırılacak.`, 'Sil', true)) return;
      S.settings.tags = S.settings.tags.filter(x => x !== t); ch.forEach(s => { s.tags = s.tags.filter(x => x !== t); });
      await DB.putMany('shots', ch); await saveSettings(); return render(true);
    }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'filters') { S.showFilters = !S.showFilters; b.classList.toggle('on', S.showFilters); $('#filterPanel').innerHTML = filterPanelHTML(); refreshList(); }
    else if (a === 'clearFilters') { Object.assign(S.filter, { q: '', game: '', tags: [], from: '', to: '', fav: false }); const q = $('#q'); if (q) q.value = ''; const fp = $('#filterPanel'); if (fp) fp.innerHTML = filterPanelHTML(); updateFilterBtn(); refreshList(); }
    else if (a === 'select') S.selecting ? exitSelect() : enterSelect();
    else if (a === 'slideshow') { if (S.current.length) openViewer(S.current, S.current[0].id, true); }
    else if (a === 'pickFiles') pickFiles();
    else if (a === 'pickDir') pickDir();
    else if (a === 'newAlbum') newAlbum();
    else if (a === 'bno') importBNO();
    else if (a === 'toggleEmpty') { S.showEmptyAlbums = !S.showEmptyAlbums; render(true); }
    else if (a === 'editAlbum') { const g = S.gmap.get(S.arg); if (g) editAlbum(g); }
    else if (a === 'wallAdd') wallAdd();
    else if (a === 'wallShow') { if (S.current.length) openViewer(S.current, S.current[0].id, true); }
    else if (a === 'wallAll') { const l = S.current.slice(); toast(`${l.length} dosya indiriliyor…`); for (const s of l) { await downloadShot(s); await wait(400); } }
    else if (a === 'backupFull') backup(true);
    else if (a === 'backupMeta') backup(false);
    else if (a === 'restore') restore();
    else if (a === 'wipe') {
      if (!await confirmBox('Galeri sıfırlansın mı?', `${S.shots.length} görüntü, ${S.games.length} albüm ve ayarlar kalıcı olarak silinecek. Geri alınamaz.`, 'Her şeyi sil', true)) return;
      await DB.clearAll(); thumbURLs.forEach(u => URL.revokeObjectURL(u)); thumbURLs.clear();
      S.shots = []; S.games = []; indexGames(); S.settings = { limitMB: 2048, quality: 'std', tags: DEFAULT_TAGS.slice(), slideSec: 5 }; toast('Galeri sıfırlandı'); render();
    }
  });
  function updateFilterBtn() {
    const b = $('[data-act="filters"]'); if (b) { const n = activeFilterCount(); $('span', b).textContent = 'Filtre' + (n ? ' (' + n + ')' : ''); }
  }
  let qT;
  view.addEventListener('input', e => {
    if (e.target.id === 'q') { clearTimeout(qT); qT = setTimeout(() => { S.filter.q = e.target.value; refreshList(); }, 160); }
  });
  view.addEventListener('change', async e => {
    const id = e.target.id;
    if (id === 'sort') { S.filter.sort = e.target.value; refreshList(); }
    else if (id === 'fGame') { S.filter.game = e.target.value; updateFilterBtn(); refreshList(); }
    else if (id === 'fFrom') { S.filter.from = e.target.value; updateFilterBtn(); refreshList(); }
    else if (id === 'fTo') { S.filter.to = e.target.value; updateFilterBtn(); refreshList(); }
    else if (id === 'sLimit') { S.settings.limitMB = +e.target.value; await saveSettings(); toast('Sınır kaydedildi'); render(true); }
    else if (e.target.name === 'q') { S.settings.quality = e.target.value; await saveSettings(); toast('Kalite: ' + DB.QUALITY[S.settings.quality].label); }
  });
  view.addEventListener('click', e => {
    if (e.target.closest('#fFav')) { S.filter.fav = !S.filter.fav; const b = $('#fFav'); b.classList.toggle('on', S.filter.fav); b.innerHTML = ic('star', S.filter.fav ? 'fill' : '') + ' Sadece favoriler'; updateFilterBtn(); refreshList(); }
    if (e.target.closest('#tAdd')) addTag();
  });
  view.addEventListener('keydown', e => { if (e.target.id === 'tNew' && e.key === 'Enter') addTag(); });
  async function addTag() {
    const i = $('#tNew'); const v = i && i.value.trim(); if (!v) return;
    if (!S.settings.tags.includes(v)) { S.settings.tags.push(v); await saveSettings(); }
    render(true);
  }
  $('#selbar').addEventListener('click', e => { const b = e.target.closest('[data-sel]'); if (b) bulk(b.dataset.sel); });
  $('#btnImport').addEventListener('click', importMenu);
  $('#fileImg').addEventListener('change', e => startImport(e.target.files));
  $('#fileDir').addEventListener('change', e => startImport(e.target.files));

  // Sürükle-bırak
  let dragN = 0; const ov = $('#dropOverlay');
  const hasFiles = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
  window.addEventListener('dragenter', e => { if (!hasFiles(e)) return; e.preventDefault(); dragN++; ov.hidden = false; });
  window.addEventListener('dragover', e => { if (!hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
  window.addEventListener('dragleave', e => { if (!hasFiles(e)) return; dragN = Math.max(0, dragN - 1); if (!dragN) ov.hidden = true; });
  window.addEventListener('drop', async e => {
    if (!e.dataTransfer) return; e.preventDefault(); dragN = 0; ov.hidden = true;
    if (modalClose || V.open) return;
    const files = await filesFromDrop(e.dataTransfer); startImport(files);
  });
  // Yapıştır (Ctrl+V)
  window.addEventListener('paste', e => {
    if (modalClose || V.open) return;
    const t = e.target; if (t && /^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
    const files = Array.from((e.clipboardData && e.clipboardData.files) || []).filter(isImg);
    if (!files.length) return;
    e.preventDefault();
    const named = files.map((f, i) => new File([f], `Yapistirilan_${C.stamp()}${i ? '_' + i : ''}.${extOf(f.type)}`, { type: f.type, lastModified: Date.now() }));
    startImport(named);
  });

  let rT;
  window.addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => { const mz = $('#mz'); if (mz && mz._list && colCount(mz.clientWidth) !== mz._n) { layoutMasonry(mz, mz._list); paintSelection(); } }, 150);
  });

  // ---------- Başlat ----------
  async function init() {
    try {
      const [shots, games, st] = await Promise.all([DB.getAll('shots'), DB.getAll('games'), DB.get('meta', 'settings')]);
      S.shots = shots; S.games = games; if (st) Object.assign(S.settings, st);
      if (!Array.isArray(S.settings.tags)) S.settings.tags = DEFAULT_TAGS.slice();
      indexGames();
    } catch (e) {
      console.error(e);
      view.innerHTML = `<div class="empty-state"><div><h2>Depolama açılamadı</h2><p>Tarayıcı bu sayfada veri saklamaya izin vermiyor olabilir (gizli pencere?). Hata: ${esc(e.message || e)}</p></div></div>`;
      return;
    }
    render();
  }
  // test ve hata ayıklama için
  window.__galeri = { S, startImport, render, openViewer, closeViewer };

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  }
  init();
})();
