/* Oyun Kayıt Defteri — arayüz */
'use strict';
const C = window.DefterCore;
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const view = $('#view');
const isTouch = matchMedia('(pointer:coarse)').matches;

/* ---------- Veritabanı ---------- */
let db;
function reqP(req) { return new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); }); }
function txDone(tx) {
  return new Promise((res, rej) => {
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error || Error('Kayıt yarıda kaldı.'));
  });
}
function openDb() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open('oyun-kayit-defteri', 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      for (const s of C.STORES) if (!d.objectStoreNames.contains(s)) {
        const os = d.createObjectStore(s, {keyPath:'id'});
        if (s !== 'games') os.createIndex('gameId', 'gameId');
      }
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(Error('Uygulama başka bir pencerede açık. O pencereyi kapatıp yenile.'));
  });
}
const getAll = store => reqP(db.transaction(store).objectStore(store).getAll());
async function put(store, ...records) {
  const tx = db.transaction(store, 'readwrite'), os = tx.objectStore(store);
  for (const r of records) os.put(r);
  return txDone(tx);
}
async function remove(store, id) { const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).delete(id); return txDone(tx); }
const shotsOf = gameId => reqP(db.transaction('shots').objectStore('shots').index('gameId').getAll(gameId));
function countShots() {
  return new Promise((res, rej) => {
    const map = new Map(), r = db.transaction('shots').objectStore('shots').index('gameId').openKeyCursor();
    r.onsuccess = () => { const c = r.result; if (!c) return res(map); map.set(c.key, (map.get(c.key) || 0) + 1); c.continue(); };
    r.onerror = () => rej(r.error);
  });
}

/* ---------- Durum ---------- */
const S = {
  games:[], notes:[], builds:[], goals:[], sessions:[], shotCount:new Map(),
  shots:[], shotsFor:'', tab:'notes',
  filter:{q:'', tags:new Set(), status:'all', sort:'recent'}, showAllGoals:false,
  editNoteId:'', editSessionId:'', editGoalId:'', formCover:null, editGameId:'', editBuildId:'', lb:-1,
  noteDraft:{}, showAllTags:false
};
// Yazılmakta olan not, sayfa yeniden çizilince kaybolmasın
document.addEventListener('input', e => {
  if (e.target.id === 'noteText' && !S.editNoteId) { const g = currentGame(); if (g) S.noteDraft[g.id] = e.target.value; }
});
const game = id => S.games.find(g => g.id === id);
const byDateDesc = (a, b) => b.date.localeCompare(a.date) || (b.created || 0) - (a.created || 0);
const notesOf = gid => S.notes.filter(n => n.gameId === gid).sort(byDateDesc);
const sessionsOf = gid => S.sessions.filter(n => n.gameId === gid).sort(byDateDesc);
const buildsOf = gid => S.builds.filter(n => n.gameId === gid).sort((a, b) => (b.updated || 0) - (a.updated || 0));
const goalsOf = gid => S.goals.filter(n => n.gameId === gid).sort((a, b) => (a.done - b.done) || (a.done ? b.doneAt - a.doneAt : a.created - b.created));
const minutesOf = gid => S.sessions.reduce((s, x) => s + (x.gameId === gid ? x.minutes : 0), 0);
const lastPlayed = g => C.lastPlayedOf(g, S.notes.filter(n => n.gameId === g.id), S.sessions.filter(n => n.gameId === g.id));
function nextGoal(g) {
  const open = goalsOf(g.id).filter(x => !x.done);
  return open.find(x => x.id === g.nextGoalId) || open[0] || null;
}

async function loadAll() {
  [S.games, S.notes, S.builds, S.goals, S.sessions] = await Promise.all(['games', 'notes', 'builds', 'goals', 'sessions'].map(getAll));
  S.shotCount = await countShots();
}

/* ---------- Küçük yardımcılar ---------- */
let toastTimer;
function toast(msg, err = false) {
  const t = $('#toast'); t.textContent = msg; t.classList.toggle('err', err); t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), err ? 4500 : 2600);
}
function fail(e) {
  console.error(e);
  const quota = e && (e.name === 'QuotaExceededError' || /quota/i.test(e.message || ''));
  toast(quota ? 'Depolama alanı doldu. Bazı ekran görüntülerini silip tekrar dene.' : (e && e.message) || 'Bir şeyler ters gitti.', true);
}
function initials(name) {
  return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toLocaleUpperCase('tr');
}
function coverHTML(g, cls = 'cover') {
  return g.cover ? `<img src="${g.cover}" alt="" loading="lazy" decoding="async">` : `<div class="ph">${esc(initials(g.name))}</div>`;
}
function statusBadge(st) { return `<span class="badge ${esc(st)}">${esc(C.STATUS[st] || '')}</span>`; }
function hl(text, q) {
  const t = esc(text); if (!q) return t;
  const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '|') + ')', 'gi');
  return t.replace(re, '<mark>$1</mark>');
}
function snippet(text, q, len = 140) {
  const s = String(text || '').replace(/\s+/g, ' ');
  if (!q) return s.slice(0, len) + (s.length > len ? '…' : '');
  const i = s.toLocaleLowerCase('tr').indexOf(q.split(/\s+/)[0].toLocaleLowerCase('tr'));
  const start = Math.max(0, i - 40);
  return (start ? '…' : '') + s.slice(start, start + len) + (s.length > start + len ? '…' : '');
}
function fmtClock(ms) {
  const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60;
  return (h ? h + ':' : '') + String(m).padStart(h ? 2 : 1, '0') + ':' + String(s).padStart(2, '0');
}
function confirmBox(title, text, yes = 'Sil') {
  return new Promise(resolve => {
    const d = $('#confirmDialog');
    $('#confirmTitle').textContent = title; $('#confirmText').textContent = text; $('#confirmYes').textContent = yes;
    const done = v => { d.close(); $('#confirmYes').onclick = $('#confirmNo').onclick = null; resolve(v); };
    $('#confirmYes').onclick = () => done(true); $('#confirmNo').onclick = () => done(false);
    d.onclose = () => resolve(false);
    d.showModal();
  });
}
function allTags() {
  const m = new Map();
  for (const g of S.games) for (const t of g.tags) m.set(t, (m.get(t) || 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr')).map(x => x[0]);
}

/* ---------- Görsel sıkıştırma ---------- */
async function decodeImage(src) {
  const url = src instanceof Blob ? URL.createObjectURL(src) : src;
  try {
    const img = new Image(); img.src = url;
    await img.decode();
    return img;
  } catch { throw Error('Bu görsel açılamadı. PNG, JPG veya WEBP dene.'); }
  finally { if (src instanceof Blob) setTimeout(() => URL.revokeObjectURL(url), 1000); }
}
function drawScaled(img, max, quality) {
  let w = img.naturalWidth, h = img.naturalHeight;
  const s = Math.min(1, max / Math.max(w, h)); w = Math.max(1, Math.round(w * s)); h = Math.max(1, Math.round(h * s));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
  return c.toDataURL('image/jpeg', quality);
}
function drawCover(img) { // 16:10 ortadan kırpılmış kapak
  const W = 640, H = 400, c = document.createElement('canvas'); c.width = W; c.height = H;
  const iw = img.naturalWidth, ih = img.naturalHeight, r = Math.max(W / iw, H / ih);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  x.drawImage(img, (W - iw * r) / 2, (H - ih * r) / 2, iw * r, ih * r);
  return c.toDataURL('image/jpeg', .86);
}

/* ---------- Yönlendirme ---------- */
let lastRoute = '';
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  const m = h.match(/^\/oyun\/([^/]+)(?:\/(\w+))?/);
  const key = m ? m[1] : 'home';
  if (key !== lastRoute) { window.scrollTo(0, 0); S.editNoteId = S.editSessionId = S.editGoalId = ''; if (m && !m[2]) S.tab = 'notes'; }
  lastRoute = key;
  if (m && game(m[1])) {
    if (m[2] && ['notes', 'shots', 'builds', 'goals', 'time'].includes(m[2])) S.tab = m[2];
    renderGame(m[1]);
  } else renderHome();
}
const goGame = (id, tab) => { location.hash = '#/oyun/' + encodeURIComponent(id) + (tab ? '/' + tab : ''); };

/* ---------- Ana sayfa ---------- */
function renderHome() {
  document.title = 'Oyun Kayıt Defteri';
  if (!S.games.length) {
    view.innerHTML = `<div class="empty">
      <div class="big">📖</div><h2>Defterin henüz boş</h2>
      <p class="hint">Oyunlarını "Bugün Ne Oynasam" yedeğinden kapaklarıyla getirebilir ya da tek tek ekleyebilirsin.</p>
      <div class="acts"><button class="btn accent" data-act="bno">🎮 Bugün Ne Oynasam'dan getir</button>
      <button class="btn" data-act="add-game">＋ Elle oyun ekle</button>
      <button class="btn ghost" data-act="import">📂 Yedek yükle</button></div></div>`;
    return;
  }
  view.innerHTML = `<div class="search-wrap"><span class="s-ico" aria-hidden="true">⌕</span>
    <input id="q" type="search" placeholder="Oyun, etiket, not veya hedef ara…" value="${esc(S.filter.q)}" autocomplete="off" aria-label="Ara"></div>
    <div class="chips" id="chips"></div><div id="homeBody"></div>`;
  const q = $('#q');
  q.addEventListener('input', () => { S.filter.q = q.value; updateHome(); });
  updateHome();
}

function filteredGames() {
  const f = S.filter, q = C.normName(f.q);
  return S.games.filter(g => (f.status === 'all' || g.status === f.status)
    && [...f.tags].every(t => g.tags.includes(t))
    && (!q || C.normName([g.name, g.platform, g.genre, g.about, g.tags.join(' ')].join(' ')).includes(q)));
}

function cardHTML(g, lp, opts = {}) {
  const goals = goalsOf(g.id), pr = C.goalProgress(goals), last = notesOf(g.id)[0];
  return `<a class="card" href="#/oyun/${encodeURIComponent(g.id)}">
    <div class="cover">${coverHTML(g)}
      <span class="badge ${g.status}" style="position:absolute;left:8px;top:8px">${esc(C.STATUS[g.status])}</span>
      ${g.timerStart ? `<span class="timer-dot" data-timer="${g.id}">⏱ ${fmtClock(Date.now() - g.timerStart)}</span>` : ''}</div>
    <div class="card-body"><div class="card-title">${esc(g.name)}</div>
      <div class="card-meta">${esc(g.platform || g.genre || '')}${(g.platform || g.genre) ? ' · ' : ''}${esc(C.relDay(lp))}</div>
      ${opts.snip && last ? `<div class="card-snip">${esc(snippet(last.text, '', 110))}</div>` : ''}
      ${pr.total ? `<div class="card-bar" title="Hedefler %${pr.percent}"><i style="width:${pr.percent}%"></i></div>` : ''}
    </div></a>`;
}

function updateHome() {
  const f = S.filter, q = f.q.trim();
  // Çipler
  const counts = {}; for (const g of S.games) counts[g.status] = (counts[g.status] || 0) + 1;
  const tags = allTags();
  $('#chips').innerHTML = `<button class="chip status ${f.status === 'all' ? 'on' : ''}" data-act="f-status" data-v="all">Tümü <small>${S.games.length}</small></button>`
    + Object.keys(C.STATUS).filter(s => counts[s]).map(s => `<button class="chip status ${f.status === s ? 'on' : ''}" data-act="f-status" data-v="${s}">${C.STATUS[s]} <small>${counts[s]}</small></button>`).join('')
    + (tags.length ? '<span class="chip-sep"></span>' : '')
    + (S.showAllTags ? tags : tags.slice(0, 12).concat([...f.tags].filter(t => !tags.slice(0, 12).includes(t))))
      .map(t => `<button class="chip ${f.tags.has(t) ? 'on' : ''}" data-act="f-tag" data-v="${esc(t)}"># ${esc(t)}</button>`).join('')
    + (tags.length > 12 ? `<button class="chip" data-act="more-tags">${S.showAllTags ? 'Daha az' : '+' + (tags.length - 12) + ' etiket'}</button>` : '');

  const list = filteredGames(), lpMap = new Map(list.map(g => [g.id, lastPlayed(g)]));
  const ids = new Set(list.map(g => g.id));
  let html = '';

  if (q) {
    const nq = C.normName(q);
    const noteHits = S.notes.filter(n => ids.has(n.gameId) || game(n.gameId)).filter(n => C.normName(n.text).includes(nq)).sort(byDateDesc).slice(0, 30);
    const goalHits = S.goals.filter(x => C.normName(x.text).includes(nq)).slice(0, 30);
    const buildHits = S.builds.filter(b => C.normName([b.name, b.cls, b.gear, b.skills, b.fields.map(x => x.k + ' ' + x.v).join(' ')].join(' ')).includes(nq)).slice(0, 20);
    html += `<section class="sec"><div class="sec-head"><h2>Oyunlar</h2><span class="count">${list.length}</span></div>
      ${list.length ? `<div class="grid">${sortGames(list, lpMap).map(g => cardHTML(g, lpMap.get(g.id))).join('')}</div>` : '<div class="muted-box">Bu aramaya uyan oyun yok.</div>'}</section>`;
    if (noteHits.length) html += `<section class="sec"><div class="sec-head"><h2>Notlarda geçenler</h2><span class="count">${noteHits.length}</span></div>
      <div class="hits">${noteHits.map(n => { const g = game(n.gameId); return g ? `<a class="hit" href="#/oyun/${encodeURIComponent(g.id)}/notes">
      ${g.cover ? `<img src="${g.cover}" alt="">` : '<span class="mini-ph"></span>'}<div><div class="h-title">${esc(g.name)} <span class="h-date">· ${esc(C.fmtDate(n.date))}</span></div>
      <div class="h-snip">${hl(snippet(n.text, q), q)}</div></div></a>` : ''; }).join('')}</div></section>`;
    if (goalHits.length) html += `<section class="sec"><div class="sec-head"><h2>Hedeflerde geçenler</h2><span class="count">${goalHits.length}</span></div>
      <ul class="goal-list">${goalHits.map(x => goalRowHome(x, q)).join('')}</ul></section>`;
    if (buildHits.length) html += `<section class="sec"><div class="sec-head"><h2>Build'lerde geçenler</h2><span class="count">${buildHits.length}</span></div>
      <div class="hits">${buildHits.map(b => { const g = game(b.gameId); return g ? `<a class="hit" href="#/oyun/${encodeURIComponent(g.id)}/builds">
      ${g.cover ? `<img src="${g.cover}" alt="">` : '<span class="mini-ph"></span>'}<div><div class="h-title">${esc(b.name || 'Adsız build')} <span class="h-date">· ${esc(g.name)}</span></div>
      <div class="h-snip">${hl([b.cls, b.level && 'Sv. ' + b.level].filter(Boolean).join(' · ') || snippet(b.gear || b.skills, q), q)}</div></div></a>` : ''; }).join('')}</div></section>`;
    $('#homeBody').innerHTML = html;
    return;
  }

  const recent = list.filter(g => lpMap.get(g.id) || g.timerStart).sort((a, b) => (b.timerStart ? 1 : 0) - (a.timerStart ? 1 : 0) || lpMap.get(b.id) - lpMap.get(a.id)).slice(0, 12);
  html += `<section class="sec"><div class="sec-head"><h2>Son oynananlar</h2></div>
    ${recent.length ? `<div class="rail">${recent.map(g => cardHTML(g, lpMap.get(g.id), {snip:true})).join('')}</div>`
      : '<div class="muted-box">Bir oyuna not ya da oynama süresi eklediğinde burada görünür.</div>'}</section>`;

  const openGoals = S.goals.filter(x => !x.done && ids.has(x.gameId)).sort((a, b) => {
    const ga = game(a.gameId), gb = game(b.gameId);
    const pa = nextGoal(ga) === a ? 0 : 1, pb = nextGoal(gb) === b ? 0 : 1;
    return pa - pb || lpMap.get(gb.id) - lpMap.get(ga.id) || a.created - b.created;
  });
  const shown = S.showAllGoals ? openGoals : openGoals.slice(0, 8);
  html += `<section class="sec"><div class="sec-head"><h2>Açık hedefler</h2><span class="count">${openGoals.length}</span></div>
    ${openGoals.length ? `<ul class="goal-list">${shown.map(x => goalRowHome(x)).join('')}</ul>
      ${openGoals.length > 8 ? `<button class="btn ghost small" style="margin-top:8px" data-act="more-goals">${S.showAllGoals ? 'Daha az göster' : '+' + (openGoals.length - 8) + ' hedef daha'}</button>` : ''}`
      : '<div class="muted-box">Açık hedef yok. Bir oyunun sayfasından hedef veya başarım ekleyebilirsin.</div>'}</section>`;

  html += `<section class="sec"><div class="sec-head"><h2>Oyunlarım</h2><span class="count">${list.length}</span>
    <div class="right"><select class="mini" id="sortSel" aria-label="Sıralama">
      <option value="recent">Son oynanan</option><option value="name">Ada göre</option><option value="added">Yeni eklenen</option><option value="time">En çok oynanan</option>
    </select></div></div>
    ${list.length ? `<div class="grid">${sortGames(list, lpMap).map(g => cardHTML(g, lpMap.get(g.id))).join('')}</div>` : '<div class="muted-box">Bu filtreye uyan oyun yok.</div>'}</section>`;
  $('#homeBody').innerHTML = html;
  const sel = $('#sortSel'); sel.value = f.sort;
  sel.onchange = () => { f.sort = sel.value; updateHome(); };
}

function sortGames(list, lpMap) {
  const s = S.filter.sort, arr = list.slice();
  if (s === 'name') arr.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  else if (s === 'added') arr.sort((a, b) => b.created - a.created);
  else if (s === 'time') arr.sort((a, b) => minutesOf(b.id) - minutesOf(a.id) || a.name.localeCompare(b.name, 'tr'));
  else arr.sort((a, b) => (lpMap.get(b.id) || 0) - (lpMap.get(a.id) || 0) || b.updated - a.updated);
  return arr;
}

function goalRowHome(x, q = '') {
  const g = game(x.gameId); if (!g) return '';
  const pinned = !x.done && nextGoal(g) === x;
  return `<li class="goal-row ${x.done ? 'done' : ''}"><input type="checkbox" class="check" data-act="goal-toggle" data-id="${x.id}" ${x.done ? 'checked' : ''} aria-label="Tamamlandı">
    <span class="g-text">${hl(x.text, q)}</span>${pinned ? '<span class="pin" title="Sıradaki hedef">📌</span>' : ''}
    <a class="g-game" href="#/oyun/${encodeURIComponent(g.id)}/goals">${esc(g.name)}</a></li>`;
}

/* ---------- Oyun sayfası ---------- */
function renderGame(id) {
  const g = game(id);
  document.title = g.name + ' · Oyun Kayıt Defteri';
  const notes = notesOf(id), goals = goalsOf(id), pr = C.goalProgress(goals), mins = minutesOf(id), lp = lastPlayed(g);
  const last = notes[0], ng = nextGoal(g), lastSess = sessionsOf(id)[0];
  view.innerHTML = `<a href="#/" class="back">‹ Tüm oyunlar</a>
  <section class="hero">${g.cover ? `<div class="hero-bg" style="background-image:url('${g.cover}')"></div>` : ''}<div class="hero-in">
    <div class="hero-cover">${coverHTML(g)}</div>
    <div class="hero-info">
      <div class="hero-meta">${statusBadge(g.status)}${[g.platform, g.genre].filter(Boolean).map(esc).join(' · ')}</div>
      <h1>${esc(g.name)}</h1>
      ${g.about ? `<p class="hero-about">${esc(g.about)}</p>` : ''}
      ${g.tags.length ? `<div class="hero-meta">${g.tags.map(t => `<span class="tag">#${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="stats">
        <div class="stat"><b>${C.fmtMinutes(mins)}</b><span>toplam süre</span></div>
        <div class="stat"><b>${esc(C.relDay(lp))}</b><span>son oynama</span></div>
        <div class="stat"><b>${pr.total ? '%' + pr.percent : '—'}</b><span>hedefler ${pr.total ? pr.done + '/' + pr.total : ''}</span></div>
      </div>
      <div class="hero-acts">
        <button class="btn timer ${g.timerStart ? 'running' : ''}" data-act="timer">${g.timerStart ? `⏹ Durdur <span data-timer="${g.id}">${fmtClock(Date.now() - g.timerStart)}</span>` : '▶ Oynamaya başla'}</button>
        <button class="btn ghost" data-act="edit-game">✎ Düzenle</button>
      </div>
    </div></div></section>

  <section class="resume" aria-label="Nerede kalmıştım">
    <h2>📍 Nerede kalmıştım?</h2>
    <div class="resume-grid">
      <div class="r-box"><div class="r-label">Son not ${last ? `<span class="r-date">${esc(C.fmtDate(last.date))}</span>` : ''}</div>
        ${last ? `<div class="r-note ${last.text.length > 320 || last.text.split('\n').length > 6 ? 'clamped' : ''}">${esc(last.text)}</div>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn small ghost" data-act="note-new">＋ Yeni not</button>${notes.length > 1 ? `<button class="btn small ghost" data-act="tab" data-v="notes">Tüm notlar (${notes.length})</button>` : ''}</div>`
          : `<p class="hint">Henüz not yok. Oyunu bıraktığında nerede kaldığını yaz, dönünce burada görürsün.</p><button class="btn small" data-act="note-new">✎ İlk notunu yaz</button>`}
      </div>
      <div class="r-box"><div class="r-label">Sıradaki hedef</div>
        ${ng ? `<div class="r-goal"><input type="checkbox" class="check" data-act="goal-toggle" data-id="${ng.id}" aria-label="Tamamlandı"><span class="g-text">${esc(ng.text)}</span></div>
          <p class="hint" style="margin-bottom:0">${ng.id === g.nextGoalId ? '📌 Sabitlediğin hedef' : 'Listendeki ilk açık hedef'}${pr.total - pr.done > 1 ? ' · ' + (pr.total - pr.done - 1) + ' açık hedef daha' : ''}</p>`
          : '<p class="hint">Açık hedef yok.</p>'}
        <form class="inline-add" data-form="quick-goal"><input id="quickGoal" maxlength="300" placeholder="Yeni sıradaki hedef…" autocomplete="off"><button class="btn small" type="submit">Ekle</button></form>
      </div>
    </div>
    <div class="r-foot"><span>🕹 Son oynama: <b>${esc(C.relDay(lp))}</b></span>${lastSess ? `<span>⏱ Son oturum: ${esc(C.fmtMinutes(lastSess.minutes))} (${esc(C.relDay(C.dateToTime(lastSess.date)))})</span>` : ''}
      ${S.shotCount.get(id) ? `<span>🖼 ${S.shotCount.get(id)} ekran görüntüsü</span>` : ''}</div>
  </section>

  <nav class="tabs" role="tablist" id="tabs"></nav>
  <div id="tabBody"></div>`;
  renderTabs(g);
  renderTab(g);
  if (S.shotsFor !== id) {
    S.shots = []; S.shotsFor = id;
    shotsOf(id).then(list => { if (S.shotsFor !== id) return; S.shots = list.sort((a, b) => b.created - a.created); if (S.tab === 'shots') renderTab(g); }).catch(fail);
  }
}

function renderTabs(g) {
  const id = g.id, pr = C.goalProgress(goalsOf(id));
  const tabs = [['notes', 'Notlar', S.notes.filter(n => n.gameId === id).length], ['shots', 'Görüntüler', S.shotCount.get(id) || 0],
    ['builds', "Build'ler", S.builds.filter(n => n.gameId === id).length], ['goals', 'Hedefler', pr.total ? pr.done + '/' + pr.total : 0],
    ['time', 'Süre', minutesOf(id) ? C.fmtMinutes(minutesOf(id)) : 0]];
  $('#tabs').innerHTML = tabs.map(([k, label, n]) => `<button class="tab ${S.tab === k ? 'on' : ''}" role="tab" aria-selected="${S.tab === k}" data-act="tab" data-v="${k}">${label}${n ? `<small>${n}</small>` : ''}</button>`).join('');
}

function renderTab(g) {
  const body = $('#tabBody'); if (!body) return;
  const fn = {notes:tabNotes, shots:tabShots, builds:tabBuilds, goals:tabGoals, time:tabTime}[S.tab];
  body.innerHTML = fn(g);
  if (S.tab === 'time') { const d = $('#sessDate'); if (d && !d.value) d.value = C.today(); }
}
function refreshGame(g) { // sayfayı yeniden çiz, odak/kaydırmayı koru
  const y = window.scrollY; renderGame(g.id); window.scrollTo(0, y);
}

function tabNotes(g) {
  const notes = notesOf(g.id), edit = S.notes.find(n => n.id === S.editNoteId);
  return `<div class="panel form-card" id="noteForm">
      <div class="form-row"><label class="date-l">Tarih<input type="date" id="noteDate" value="${esc(edit ? edit.date : C.today())}"></label>
        ${edit ? '<span class="hint" style="margin-bottom:10px">Notu düzenliyorsun</span>' : ''}</div>
      <label>${edit ? 'Not' : 'Bugün ne oldu? Nerede kaldın?'}<textarea id="noteText" rows="4" maxlength="20000" placeholder="Örn: 3. bölümün sonundaki boss'a geldim, iksirleri yenile. Sonra demirciye uğra…">${esc(edit ? edit.text : S.noteDraft[g.id] || '')}</textarea></label>
      <div class="form-acts">${edit ? '<button class="btn ghost" data-act="note-cancel">Vazgeç</button>' : ''}<button class="btn accent" data-act="note-save">${edit ? 'Değişikliği kaydet' : 'Notu kaydet'}</button></div>
    </div>
    <div class="notes">${notes.length ? notes.map(n => `<article class="note ${n.id === S.editNoteId ? 'editing' : ''}">
      <div class="note-head"><span class="note-date">${esc(C.fmtDate(n.date))}</span>
        <span class="acts"><button class="icon-btn" data-act="note-edit" data-id="${n.id}" title="Düzenle" aria-label="Düzenle">✎</button>
        <button class="icon-btn danger" data-act="note-del" data-id="${n.id}" title="Sil" aria-label="Sil">🗑</button></span></div>
      <div class="note-text">${esc(n.text)}</div></article>`).join('') : '<div class="muted-box">Henüz not yok.</div>'}</div>`;
}

function tabShots(g) {
  const loading = S.shotsFor === g.id && !S.shots.length && (S.shotCount.get(g.id) || 0) > 0;
  return `<div class="panel"><div class="form-row" style="align-items:center">
      <button class="btn accent" data-act="shot-add">＋ Ekran görüntüsü ekle</button>
      <span class="hint" style="flex:1;min-width:200px">${isTouch ? 'Galeriden birden fazla görüntü seçebilirsin. Görüntüler küçültülüp cihazında saklanır.'
        : 'Ctrl+V ile panodan yapıştırabilir ya da dosyaları sayfaya sürükleyebilirsin. Görüntüler küçültülüp saklanır.'}</span></div></div>
    ${loading ? '<p class="hint">Yükleniyor…</p>' : S.shots.length ? `<div class="gallery">${S.shots.map((s, i) => `<button class="shot" data-act="shot-open" data-i="${i}" aria-label="Büyüt">
      <img src="${s.thumb}" alt="${esc(s.caption)}" loading="lazy" decoding="async">${s.caption ? `<span class="cap">${esc(s.caption)}</span>` : ''}</button>`).join('')}</div>`
      : '<div class="muted-box" style="margin-top:14px">Henüz ekran görüntüsü yok.</div>'}`;
}

function tabBuilds(g) {
  const list = buildsOf(g.id);
  return `<button class="btn accent" data-act="build-new">＋ Build / karakter ekle</button>
    ${list.length ? `<div class="builds">${list.map(b => `<article class="build">
      <div class="build-head"><div><h3>${esc(b.name || 'Adsız build')}</h3>${b.cls ? `<div class="sub">${esc(b.cls)}</div>` : ''}</div>
        ${b.level ? `<span class="lv">Sv. ${esc(b.level)}</span>` : ''}</div>
      ${b.gear ? `<div class="b-sec"><b>Ekipman</b><div>${esc(b.gear)}</div></div>` : ''}
      ${b.skills ? `<div class="b-sec"><b>Yetenekler</b><div>${esc(b.skills)}</div></div>` : ''}
      ${b.fields.length ? `<dl class="kv">${b.fields.map(f => `<dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd>`).join('')}</dl>` : ''}
      <div class="build-acts"><span class="hint" style="margin:0 auto 0 0;font-size:12px">${new Date(b.updated).toLocaleDateString('tr-TR')}</span>
        <button class="icon-btn" data-act="build-edit" data-id="${b.id}">✎ Düzenle</button>
        <button class="icon-btn" data-act="build-copy" data-id="${b.id}">⧉ Kopyala</button>
        <button class="icon-btn danger" data-act="build-del" data-id="${b.id}" aria-label="Sil">🗑</button></div>
    </article>`).join('')}</div>` : '<div class="muted-box" style="margin-top:14px">Karakterlerini ve build\'lerini burada sakla: sınıf, seviye, ekipman, yetenekler ve istediğin her alan.</div>'}`;
}

function goalRow(x, g) {
  const pinned = !x.done && nextGoal(g) === x, editing = S.editGoalId === x.id;
  return `<li class="goal-row ${x.done ? 'done' : ''}"><input type="checkbox" class="check" data-act="goal-toggle" data-id="${x.id}" ${x.done ? 'checked' : ''} aria-label="Tamamlandı">
    ${editing ? `<form class="g-text" data-form="goal-edit" data-id="${x.id}" style="display:flex;gap:6px"><input class="edit" id="goalEdit" value="${esc(x.text)}" maxlength="300"><button class="btn small" type="submit">Kaydet</button></form>`
      : `<span class="g-text">${esc(x.text)}</span>`}
    ${pinned ? '<span class="pin">📌 Sıradaki</span>' : ''}
    <span class="acts">${!x.done && !pinned ? `<button class="icon-btn" data-act="goal-pin" data-id="${x.id}" title="Sıradaki hedef yap" aria-label="Sıradaki hedef yap">📌</button>` : ''}
      ${editing ? '' : `<button class="icon-btn" data-act="goal-edit" data-id="${x.id}" title="Düzenle" aria-label="Düzenle">✎</button>`}
      <button class="icon-btn danger" data-act="goal-del" data-id="${x.id}" title="Sil" aria-label="Sil">🗑</button></span></li>`;
}

function tabGoals(g) {
  const goals = goalsOf(g.id), pr = C.goalProgress(goals), open = goals.filter(x => !x.done), done = goals.filter(x => x.done);
  return `<div class="panel">
      <div class="progress"><div class="ring" style="--p:${pr.percent}"><span>%${pr.percent}</span></div>
        <div style="flex:1"><b>${pr.done} / ${pr.total} hedef tamamlandı</b><div class="bar" style="margin-top:8px"><i style="width:${pr.percent}%"></i></div></div></div>
      <form class="add-line" data-form="goal-add" style="margin:0"><input id="goalText" maxlength="300" placeholder="Yeni hedef veya başarım… (örn: Tüm yan görevleri bitir)" autocomplete="off"><button class="btn accent" type="submit">Ekle</button></form>
    </div>
    ${open.length ? `<ul class="goal-list" style="margin-top:14px">${open.map(x => goalRow(x, g)).join('')}</ul>` : goals.length ? '<div class="muted-box" style="margin-top:14px">🎉 Bütün hedefler tamam!</div>' : ''}
    ${done.length ? `<div class="sec-head" style="margin-top:20px"><h2 style="font-size:15px">Tamamlananlar</h2><span class="count">${done.length}</span></div>
      <ul class="goal-list">${done.map(x => goalRow(x, g)).join('')}</ul>` : ''}
    ${!goals.length ? '<div class="muted-box" style="margin-top:14px">Başarımları, yan görevleri ya da kendi koyduğun hedefleri ekle; işaretledikçe ilerleme yüzdesi artar.</div>' : ''}`;
}

function tabTime(g) {
  const list = sessionsOf(g.id), total = minutesOf(g.id);
  const weekAgo = C.today(new Date(Date.now() - 6 * 86400000));
  const week = list.filter(s => s.date >= weekAgo).reduce((a, s) => a + s.minutes, 0);
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000), key = C.today(d);
    days.push({label:d.toLocaleDateString('tr-TR', {weekday:'short'}), m:list.filter(s => s.date === key).reduce((a, s) => a + s.minutes, 0)});
  }
  const max = Math.max(60, ...days.map(d => d.m));
  const edit = S.sessions.find(s => s.id === S.editSessionId);
  return `<div class="time-sum">
      <div class="stat"><b>${C.fmtMinutes(total)}</b><span>toplam</span></div>
      <div class="stat"><b>${C.fmtMinutes(week)}</b><span>son 7 gün</span></div>
      <div class="stat"><b>${list.length}</b><span>oturum</span></div>
      <div class="stat"><b>${list.length ? C.fmtMinutes(total / list.length) : '—'}</b><span>ortalama oturum</span></div>
    </div>
    <div class="panel"><b style="font-size:13px;color:var(--muted)">Son 7 gün</b>
      <div class="week">${days.map(d => `<div class="col" title="${d.m ? C.fmtMinutes(d.m) : 'oynanmadı'}"><i style="height:${Math.round(d.m / max * 100)}%"></i><span>${esc(d.label)}</span></div>`).join('')}</div></div>
    <form class="panel form-card" data-form="session" style="margin-top:12px">
      <b>${edit ? 'Oturumu düzenle' : 'Elle süre ekle'}</b>
      <div class="form-row">
        <label class="date-l">Tarih<input type="date" id="sessDate" value="${esc(edit ? edit.date : C.today())}" required></label>
        <label class="narrow">Saat<input type="number" id="sessH" min="0" max="24" inputmode="numeric" value="${edit ? Math.floor(edit.minutes / 60) : ''}" placeholder="0"></label>
        <label class="narrow">Dakika<input type="number" id="sessM" min="0" max="59" inputmode="numeric" value="${edit ? edit.minutes % 60 : ''}" placeholder="45"></label>
      </div>
      <label>Not <small>(isteğe bağlı)</small><input id="sessNote" maxlength="500" value="${esc(edit ? edit.note : '')}" placeholder="Örn: Ana görev 5. bölüm" autocomplete="off"></label>
      <div class="form-acts">${edit ? '<button type="button" class="btn ghost" data-act="sess-cancel">Vazgeç</button>' : ''}<button class="btn accent" type="submit">${edit ? 'Kaydet' : 'Süreyi ekle'}</button></div>
      <p class="hint" style="margin:0">İpucu: Oyuna başlarken yukarıdaki <b>▶ Oynamaya başla</b> düğmesine bas; durdurduğunda süre kendiliğinden kaydedilir.</p>
    </form>
    <div class="sessions">${list.map(s => `<div class="sess"><span class="s-min">${C.fmtMinutes(s.minutes)}</span><span class="s-date">${esc(C.fmtDate(s.date))}</span>
      <span class="s-note">${esc(s.note)}</span><span class="acts"><button class="icon-btn" data-act="sess-edit" data-id="${s.id}" aria-label="Düzenle">✎</button>
      <button class="icon-btn danger" data-act="sess-del" data-id="${s.id}" aria-label="Sil">🗑</button></span></div>`).join('')}</div>`;
}

/* ---------- İşlemler ---------- */
function currentGame() { const m = decodeURIComponent(location.hash).match(/^#\/oyun\/([^/]+)/); return m ? game(m[1]) : null; }
async function touch(g, played = false) {
  g.updated = Date.now(); if (played) g.lastPlayed = Math.max(g.lastPlayed || 0, Date.now());
  await put('games', g);
}

async function saveNote(g) {
  const text = $('#noteText').value.trim(), date = $('#noteDate').value || C.today();
  if (!text) { toast('Önce notu yaz.'); $('#noteText').focus(); return; }
  if (!C.validDate(date)) { toast('Tarih geçersiz.', true); return; }
  const edit = S.notes.find(n => n.id === S.editNoteId);
  const note = edit ? Object.assign({}, edit, {text, date, updated:Date.now()}) : {id:C.uid(), gameId:g.id, date, text, created:Date.now(), updated:Date.now()};
  await put('notes', note);
  S.notes = S.notes.filter(n => n.id !== note.id).concat(note);
  if (!edit) delete S.noteDraft[g.id];
  if (g.status === 'new') g.status = 'playing';
  S.editNoteId = ''; await touch(g);
  toast(edit ? 'Not güncellendi' : 'Not kaydedildi ✓');
  refreshGame(g);
}

async function addGoal(g, text, pin = false) {
  text = text.trim(); if (!text) return false;
  const goal = {id:C.uid(), gameId:g.id, text:text.slice(0, 300), done:false, doneAt:0, created:Date.now()};
  await put('goals', goal); S.goals.push(goal);
  if (pin) g.nextGoalId = goal.id;
  await touch(g);
  return true;
}
async function toggleGoal(id) {
  const x = S.goals.find(y => y.id === id); if (!x) return;
  x.done = !x.done; x.doneAt = x.done ? Date.now() : 0;
  await put('goals', x);
  const g = game(x.gameId);
  if (x.done && g.nextGoalId === x.id) { g.nextGoalId = ''; await put('games', g); }
  if (x.done) toast('Hedef tamamlandı 🎉');
}

async function toggleTimer(g) {
  if (!g.timerStart) {
    g.timerStart = Date.now(); if (g.status === 'new' || g.status === 'paused') g.status = 'playing';
    await touch(g, true); toast('Süre tutuluyor. Bitirince "Durdur"a bas.'); startTicker(); return;
  }
  const minutes = Math.round((Date.now() - g.timerStart) / 60000);
  g.timerStart = 0;
  if (minutes < 1) { await touch(g); toast('1 dakikadan kısa sürdü, kaydedilmedi.'); return; }
  const s = {id:C.uid(), gameId:g.id, date:C.today(), minutes:Math.min(minutes, 1440), note:'Zamanlayıcı', created:Date.now()};
  await put('sessions', s); S.sessions.push(s);
  await touch(g, true);
  toast(C.fmtMinutes(s.minutes) + ' kaydedildi ✓');
}
let ticker;
function startTicker() {
  clearInterval(ticker);
  if (!S.games.some(g => g.timerStart)) return;
  ticker = setInterval(() => {
    for (const el of $$('[data-timer]')) { const g = game(el.dataset.timer); if (g && g.timerStart) el.textContent = (el.classList.contains('timer-dot') ? '⏱ ' : '') + fmtClock(Date.now() - g.timerStart); }
  }, 1000);
}

async function saveSession(g) {
  const date = $('#sessDate').value, h = Math.max(0, Number($('#sessH').value) || 0), m = Math.max(0, Number($('#sessM').value) || 0);
  const minutes = Math.round(h * 60 + m);
  if (!C.validDate(date)) { toast('Tarih seç.', true); return; }
  if (minutes < 1 || minutes > 1440) { toast('Süre 1 dakika ile 24 saat arasında olmalı.', true); return; }
  const edit = S.sessions.find(s => s.id === S.editSessionId);
  const s = edit ? Object.assign({}, edit, {date, minutes, note:$('#sessNote').value.trim()})
    : {id:C.uid(), gameId:g.id, date, minutes, note:$('#sessNote').value.trim(), created:Date.now()};
  await put('sessions', s);
  S.sessions = S.sessions.filter(x => x.id !== s.id).concat(s); S.editSessionId = '';
  if (g.status === 'new') g.status = 'playing';
  await touch(g);
  toast(edit ? 'Oturum güncellendi' : C.fmtMinutes(minutes) + ' eklendi ✓');
  refreshGame(g);
}

/* Ekran görüntüleri */
async function addShots(g, files) {
  files = [...files].filter(f => f && /^image\//.test(f.type));
  if (!files.length) return;
  const body = $('#tabBody'); body && body.classList.add('busy');
  let ok = 0;
  try {
    for (const [i, f] of files.entries()) {
      toast(`Görüntü hazırlanıyor ${i + 1}/${files.length}…`);
      const img = await decodeImage(f);
      const shot = {id:C.uid(), gameId:g.id, data:drawScaled(img, 1920, .82), thumb:drawScaled(img, 480, .72), caption:'', created:Date.now() + i};
      await put('shots', shot);
      if (S.shotsFor === g.id) S.shots.unshift(shot);
      S.shotCount.set(g.id, (S.shotCount.get(g.id) || 0) + 1); ok++;
    }
    await touch(g);
    toast(ok + ' görüntü eklendi ✓');
  } catch (e) { fail(e); }
  finally {
    S.tab = 'shots';
    if (currentGame() === g) { refreshGame(g); history.replaceState(null, '', '#/oyun/' + encodeURIComponent(g.id) + '/shots'); }
  }
}
function openLightbox(i) {
  if (!S.shots[i]) return;
  S.lb = i; const s = S.shots[i], d = $('#lightbox');
  $('#lbImg').src = s.data; $('#lbImg').alt = s.caption;
  $('#lbCaption').value = s.caption;
  $('#lbCount').textContent = (i + 1) + ' / ' + S.shots.length;
  $('#lbDate').textContent = new Date(s.created).toLocaleString('tr-TR', {dateStyle:'medium', timeStyle:'short'});
  $('#lbPrev').hidden = i === 0; $('#lbNext').hidden = i === S.shots.length - 1;
  if (!d.open) d.showModal();
}
async function saveCaption() {
  const s = S.shots[S.lb]; if (!s) return;
  const v = $('#lbCaption').value.trim().slice(0, 300);
  if (v === s.caption) return;
  s.caption = v; await put('shots', s);
}

/* Oyun formu */
function openGameDialog(g) {
  const f = $('#gameForm'); f.reset();
  S.editGameId = g ? g.id : ''; S.formCover = g ? g.cover : '';
  $('#gameDialogTitle').textContent = g ? 'Oyunu düzenle' : 'Oyun ekle';
  f.status.innerHTML = Object.entries(C.STATUS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  $('#tagList').innerHTML = allTags().map(t => `<option value="${esc(t)}">`).join('');
  if (g) { f.name.value = g.name; f.platform.value = g.platform; f.genre.value = g.genre; f.status.value = g.status; f.tags.value = g.tags.join(', '); f.about.value = g.about; }
  else f.status.value = 'playing';
  $('#gameDelete').hidden = !g;
  paintCoverPreview();
  $('#gameDialog').showModal();
  if (!isTouch) setTimeout(() => f.name.focus(), 30);
}
function paintCoverPreview() {
  $('#coverPreview').innerHTML = S.formCover ? `<img src="${S.formCover}" alt="Kapak">` : '<span>Kapak yok</span>';
  $('#coverRemove').hidden = !S.formCover;
}
async function saveGameForm(e) {
  e.preventDefault();
  const f = $('#gameForm'), name = f.name.value.trim();
  if (!name) { f.name.focus(); return; }
  const existing = game(S.editGameId);
  const g = existing ? Object.assign({}, existing) : C.makeGame(name);
  Object.assign(g, {name:name.slice(0, 100), platform:f.platform.value.trim().slice(0, 50), genre:f.genre.value.trim().slice(0, 50),
    status:f.status.value, tags:C.cleanTags(f.tags.value), about:f.about.value.trim().slice(0, 2000), cover:S.formCover || '', updated:Date.now()});
  try {
    await put('games', g);
    S.games = S.games.filter(x => x.id !== g.id).concat(g);
    $('#gameDialog').close();
    toast(existing ? 'Kaydedildi ✓' : 'Oyun eklendi ✓');
    if (existing) route(); else { S.tab = 'notes'; goGame(g.id); }
  } catch (err) { fail(err); }
}
async function deleteGame(g) {
  if (!await confirmBox('"' + g.name + '" silinsin mi?', 'Oyunla birlikte bütün notları, ekran görüntüleri, build\'leri, hedefleri ve süreleri de silinir. Geri alınamaz.')) return;
  const tx = db.transaction(C.STORES, 'readwrite');
  tx.objectStore('games').delete(g.id);
  for (const s of C.STORES) if (s !== 'games') {
    const r = tx.objectStore(s).index('gameId').openKeyCursor(IDBKeyRange.only(g.id));
    r.onsuccess = () => { const c = r.result; if (c) { tx.objectStore(s).delete(c.primaryKey); c.continue(); } };
  }
  await txDone(tx);
  S.games = S.games.filter(x => x.id !== g.id);
  for (const s of ['notes', 'builds', 'goals', 'sessions']) S[s] = S[s].filter(x => x.gameId !== g.id);
  S.shotCount.delete(g.id); if (S.shotsFor === g.id) { S.shots = []; S.shotsFor = ''; }
  $('#gameDialog').close();
  toast('Oyun silindi');
  location.hash = '#/';
}

/* Build formu */
function fieldRowHTML(f = {k:'', v:''}) {
  return `<div class="field-row"><input data-k maxlength="60" placeholder="Alan (örn: Güç)" value="${esc(f.k)}"><input data-v maxlength="1000" placeholder="Değer" value="${esc(f.v)}">
    <button type="button" class="icon-btn danger" data-act="field-del" aria-label="Alanı sil">✕</button></div>`;
}
function openBuildDialog(b) {
  const f = $('#buildForm'); f.reset();
  S.editBuildId = b ? b.id : '';
  $('#buildDialogTitle').textContent = b ? 'Build / karakteri düzenle' : 'Yeni build / karakter';
  if (b) { f.name.value = b.name; f.cls.value = b.cls; f.level.value = b.level; f.gear.value = b.gear; f.skills.value = b.skills; }
  $('#fieldRows').innerHTML = (b && b.fields.length ? b.fields : []).map(fieldRowHTML).join('');
  $('#buildDialog').showModal();
  if (!isTouch) setTimeout(() => f.name.focus(), 30);
}
async function saveBuildForm(e) {
  e.preventDefault();
  const g = currentGame(); if (!g) return;
  const f = $('#buildForm');
  const fields = $$('#fieldRows .field-row').map(r => ({k:$('[data-k]', r).value.trim(), v:$('[data-v]', r).value.trim()})).filter(x => x.k || x.v);
  const old = S.builds.find(b => b.id === S.editBuildId);
  const b = Object.assign(old ? Object.assign({}, old) : {id:C.uid(), gameId:g.id, created:Date.now()}, {
    name:f.name.value.trim(), cls:f.cls.value.trim(), level:f.level.value.trim(), gear:f.gear.value.trim(), skills:f.skills.value.trim(), fields, updated:Date.now()});
  if (!b.name && !b.cls && !b.gear && !b.skills && !fields.length) { toast('En az bir alanı doldur.'); return; }
  try {
    await put('builds', b);
    S.builds = S.builds.filter(x => x.id !== b.id).concat(b);
    await touch(g);
    $('#buildDialog').close(); toast('Build kaydedildi ✓'); refreshGame(g);
  } catch (err) { fail(err); }
}

/* ---------- Yedek ---------- */
async function backupFile() {
  const all = {};
  for (const s of C.STORES) all[s] = await getAll(s);
  const data = C.makeBackup(all), json = JSON.stringify(data);
  return {json, name:'Oyun-Kayit-Defteri-yedek-' + C.today() + '.json', counts:{games:all.games.length, shots:all.shots.length}};
}
function downloadBlob(blob, name) {
  const a = document.createElement('a'), url = URL.createObjectURL(blob);
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function shareableFile(json, name) {
  if (!navigator.canShare) return null;
  const tries = [new File([json], name, {type:'application/json'}), new File([json], name.replace(/\.json$/, '.txt'), {type:'text/plain'})];
  return tries.find(f => { try { return navigator.canShare({files:[f]}); } catch { return false; } }) || null;
}
async function exportBackup(share) {
  try {
    toast('Yedek hazırlanıyor…');
    const {json, name, counts} = await backupFile();
    if (share) {
      const file = shareableFile(json, name);
      if (file) {
        try { await navigator.share({files:[file], title:'Oyun Kayıt Defteri yedeği'}); toast('Yedek paylaşıldı ✓'); return; }
        catch (e) { if (e && e.name === 'AbortError') return; }
      }
    }
    downloadBlob(new Blob([json], {type:'application/json'}), name);
    toast(`Yedek indirildi ✓ (${counts.games} oyun, ${counts.shots} görüntü)`);
  } catch (e) { fail(e); }
}

let pendingRestore = null;
async function handleImportFile(file) {
  if (!file) return;
  let data;
  try { data = JSON.parse(await file.text()); }
  catch { toast('Dosya okunamadı. Doğru JSON yedeğini seçtiğinden emin ol.', true); return; }
  try {
    if (data && data.format === 'bugun-ne-oynasam') return await importBno(data);
    const clean = C.validateBackup(data);
    pendingRestore = clean;
    $('#restoreInfo').textContent = `Yedekte ${clean.games.length} oyun, ${clean.notes.length} not, ${clean.shots.length} ekran görüntüsü, ${clean.builds.length} build, ${clean.goals.length} hedef ve ${clean.sessions.length} oturum var.`
      + (data.exported ? ' Tarih: ' + new Date(data.exported).toLocaleString('tr-TR') + '.' : '');
    $('#menuDialog').close();
    $('#restoreDialog').showModal();
  } catch (e) { fail(e); }
}
async function restore(mode) {
  const data = pendingRestore; if (!data) return;
  if (mode === 'replace' && !await confirmBox('Her şey değiştirilsin mi?', 'Şu anki bütün oyunlar ve kayıtlar silinip yerine yedek gelecek.', 'Değiştir')) return;
  $('#restoreDialog').close();
  try {
    toast('Yedek yükleniyor…');
    const tx = db.transaction(C.STORES, 'readwrite');
    for (const s of C.STORES) { const os = tx.objectStore(s); if (mode === 'replace') os.clear(); for (const r of data[s]) os.put(r); }
    await txDone(tx);
    pendingRestore = null;
    await loadAll(); S.shotsFor = '';
    toast(`Yedek yüklendi ✓ ${data.games.length} oyun`);
    location.hash = '#/'; route(); startTicker();
  } catch (e) { fail(e); }
}
async function importBno(data) {
  const plan = C.planBnoImport(data, S.games);
  const tx = db.transaction(['games', 'sessions'], 'readwrite');
  for (const g of plan.added.concat(plan.updated)) tx.objectStore('games').put(g);
  const known = new Set(S.sessions.map(s => s.id)), newSess = plan.sessions.filter(s => !known.has(s.id));
  for (const s of newSess) tx.objectStore('sessions').put(s);
  await txDone(tx);
  await loadAll();
  $('#menuDialog').open && $('#menuDialog').close();
  const parts = [];
  if (plan.added.length) parts.push(plan.added.length + ' oyun eklendi');
  if (plan.updated.length) parts.push(plan.updated.length + ' oyun güncellendi');
  if (newSess.length) parts.push(newSess.length + ' oynama kaydı geldi');
  toast(parts.length ? parts.join(', ') + ' ✓' : 'Oyunların hepsi zaten defterde.');
  location.hash = '#/'; route();
}

/* ---------- Olaylar ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const act = t.dataset.act, id = t.dataset.id, g = currentGame();
  try {
    switch (act) {
      case 'add-game': openGameDialog(); break;
      case 'bno': $('#importFile').click(); break;
      case 'import': $('#importFile').click(); break;
      case 'f-status': S.filter.status = t.dataset.v; updateHome(); break;
      case 'f-tag': { const v = t.dataset.v; S.filter.tags.has(v) ? S.filter.tags.delete(v) : S.filter.tags.add(v); updateHome(); break; }
      case 'more-tags': S.showAllTags = !S.showAllTags; updateHome(); break;
      case 'more-goals':S.showAllGoals = !S.showAllGoals; updateHome(); break;
      case 'goal-toggle': {
        e.preventDefault();
        await toggleGoal(id);
        setTimeout(() => { const cg = currentGame(); cg ? refreshGame(cg) : updateHome(); }, 0);
        break;
      }
      case 'tab':
        S.tab = t.dataset.v; renderTabs(g); renderTab(g);
        history.replaceState(null, '', '#/oyun/' + encodeURIComponent(g.id) + '/' + S.tab);
        if (t.closest('.resume')) $('#tabs').scrollIntoView({behavior:'smooth', block:'start'});
        break;
      case 'timer': await toggleTimer(g); refreshGame(g); break;
      case 'edit-game': openGameDialog(g); break;
      case 'note-new':
        S.tab = 'notes'; S.editNoteId = ''; renderTabs(g); renderTab(g);
        history.replaceState(null, '', '#/oyun/' + encodeURIComponent(g.id) + '/notes');
        $('#noteText').focus({preventScroll:true}); $('#noteForm').scrollIntoView({behavior:'smooth', block:'center'});
        break;
      case 'note-save': await saveNote(g); break;
      case 'note-cancel': S.editNoteId = ''; renderTab(g); break;
      case 'note-edit': S.editNoteId = id; renderTab(g); $('#noteForm').scrollIntoView({behavior:'smooth', block:'center'}); $('#noteText').focus({preventScroll:true}); break;
      case 'note-del':
        if (await confirmBox('Not silinsin mi?', 'Bu not kalıcı olarak silinir.')) {
          await remove('notes', id); S.notes = S.notes.filter(n => n.id !== id); if (S.editNoteId === id) S.editNoteId = ''; toast('Not silindi'); refreshGame(g);
        }
        break;
      case 'shot-add': $('#shotFile').click(); break;
      case 'shot-open': openLightbox(Number(t.dataset.i)); break;
      case 'build-new': openBuildDialog(); break;
      case 'build-edit': openBuildDialog(S.builds.find(b => b.id === id)); break;
      case 'build-copy': {
        const b = S.builds.find(x => x.id === id);
        const c = Object.assign(JSON.parse(JSON.stringify(b)), {id:C.uid(), name:(b.name || 'Build') + ' (kopya)', created:Date.now(), updated:Date.now()});
        await put('builds', c); S.builds.push(c); toast('Kopyalandı'); refreshGame(g); break;
      }
      case 'build-del':
        if (await confirmBox('Build silinsin mi?', 'Bu build/karakter kaydı kalıcı olarak silinir.')) { await remove('builds', id); S.builds = S.builds.filter(b => b.id !== id); toast('Silindi'); refreshGame(g); }
        break;
      case 'field-add': break;
      case 'field-del': t.closest('.field-row').remove(); break;
      case 'goal-pin': g.nextGoalId = id; await touch(g); toast('Sıradaki hedef olarak sabitlendi 📌'); refreshGame(g); break;
      case 'goal-edit': S.editGoalId = id; renderTab(g); $('#goalEdit').focus(); $('#goalEdit').select(); break;
      case 'goal-del':
        if (await confirmBox('Hedef silinsin mi?', S.goals.find(x => x.id === id).text)) {
          await remove('goals', id); S.goals = S.goals.filter(x => x.id !== id); if (g.nextGoalId === id) { g.nextGoalId = ''; await put('games', g); } refreshGame(g);
        }
        break;
      case 'sess-edit': S.editSessionId = id; renderTab(g); $('[data-form=session]').scrollIntoView({behavior:'smooth', block:'center'}); break;
      case 'sess-cancel': S.editSessionId = ''; renderTab(g); break;
      case 'sess-del':
        if (await confirmBox('Oturum silinsin mi?', 'Bu süre kaydı silinir.')) { await remove('sessions', id); S.sessions = S.sessions.filter(s => s.id !== id); refreshGame(g); }
        break;
    }
  } catch (err) { fail(err); }
});

document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  const g = currentGame(); if (!g) return;
  try {
    switch (f.dataset.form) {
      case 'quick-goal': if (await addGoal(g, $('#quickGoal').value, true)) { toast('Sıradaki hedef eklendi 📌'); refreshGame(g); } else $('#quickGoal').focus(); break;
      case 'goal-add': if (await addGoal(g, $('#goalText').value)) { refreshGame(g); $('#goalText').focus(); } else $('#goalText').focus(); break;
      case 'goal-edit': {
        const x = S.goals.find(y => y.id === f.dataset.id), v = $('#goalEdit').value.trim();
        if (v) { x.text = v.slice(0, 300); await put('goals', x); }
        S.editGoalId = ''; refreshGame(g); break;
      }
      case 'session': await saveSession(g); break;
    }
  } catch (err) { fail(err); }
});

document.addEventListener('keydown', e => {
  if (e.target.id === 'noteText' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); const g = currentGame(); g && saveNote(g).catch(fail); }
  if (e.target.id === 'goalEdit' && e.key === 'Escape') { e.preventDefault(); S.editGoalId = ''; renderTab(currentGame()); }
  const lb = $('#lightbox');
  if (lb.open && e.target.id !== 'lbCaption') {
    if (e.key === 'ArrowLeft') openLightbox(S.lb - 1);
    if (e.key === 'ArrowRight') openLightbox(S.lb + 1);
  }
});

// Panodan yapıştırma ve sürükle-bırak ile ekran görüntüsü
document.addEventListener('paste', e => {
  const g = currentGame(); if (!g || document.querySelector('dialog[open]')) return;
  const files = [...(e.clipboardData && e.clipboardData.files || [])].filter(f => /^image\//.test(f.type));
  if (files.length) { e.preventDefault(); addShots(g, files); }
});
document.addEventListener('dragover', e => { if (currentGame() && e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
document.addEventListener('drop', e => {
  const g = currentGame(); if (!g || !e.dataTransfer) return;
  e.preventDefault(); addShots(g, e.dataTransfer.files);
});

$('#btnAdd').onclick = () => openGameDialog();
$('#btnMenu').onclick = async () => {
  $('#mShare').hidden = !(isTouch && navigator.canShare && shareableFile('{}', 'x.json'));
  $('#storageInfo').textContent = '';
  $('#menuDialog').showModal();
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      $('#storageInfo').textContent = `Bu cihazda kullanılan alan: ${(est.usage / 1048576).toFixed(1)} MB. Kayıtlar yalnızca bu cihazdadır; ara sıra yedek almayı unutma.`;
    }
  } catch {}
};
$('#mBno').onclick = () => $('#importFile').click();
$('#mImport').onclick = () => $('#importFile').click();
$('#mExport').onclick = () => { $('#menuDialog').close(); exportBackup(false); };
$('#mShare').onclick = () => { $('#menuDialog').close(); exportBackup(true); };
$('#rMerge').onclick = () => restore('merge');
$('#rReplace').onclick = () => restore('replace');
$('#importFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; handleImportFile(f); };
$('#shotFile').onchange = e => { const g = currentGame(), files = [...e.target.files]; e.target.value = ''; if (g) addShots(g, files); };
$('#coverChoose').onclick = () => $('#coverFile').click();
$('#coverRemove').onclick = () => { S.formCover = ''; paintCoverPreview(); };
$('#coverFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { S.formCover = drawCover(await decodeImage(f)); paintCoverPreview(); } catch (err) { fail(err); }
};
$('#gameForm').addEventListener('submit', saveGameForm);
$('#gameDelete').onclick = () => { const g = game(S.editGameId); g && deleteGame(g).catch(fail); };
$('#buildForm').addEventListener('submit', saveBuildForm);
$('#fieldAdd').onclick = () => { $('#fieldRows').insertAdjacentHTML('beforeend', fieldRowHTML()); $('#fieldRows .field-row:last-child [data-k]').focus(); };
for (const d of $$('dialog')) d.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) d.close();
  if (e.target === d && d.id !== 'lightbox') { const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); }
});

// Büyük görüntü
$('#lbClose').onclick = () => $('#lightbox').close();
$('#lbPrev').onclick = () => openLightbox(S.lb - 1);
$('#lbNext').onclick = () => openLightbox(S.lb + 1);
$('#lbStage').addEventListener('click', e => { if (e.target.id === 'lbStage') $('#lightbox').close(); });
$('#lbCaption').addEventListener('change', () => saveCaption().catch(fail));
$('#lbCaption').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
$('#lightbox').addEventListener('close', async () => {
  await saveCaption().catch(fail);
  const g = currentGame(); if (g && S.tab === 'shots') { renderTab(g); }
});
$('#lbSave').onclick = () => {
  const s = S.shots[S.lb], g = currentGame(); if (!s) return;
  const a = document.createElement('a'); a.href = s.data; a.download = (g ? g.name.replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').slice(0, 50) : 'goruntu') + '-' + (S.lb + 1) + '.jpg';
  document.body.append(a); a.click(); a.remove();
};
$('#lbCover').onclick = async () => {
  const s = S.shots[S.lb], g = currentGame(); if (!s || !g) return;
  try { g.cover = drawCover(await decodeImage(s.data)); await touch(g); toast('Kapak güncellendi ✓'); } catch (e) { fail(e); }
};
$('#lbDelete').onclick = async () => {
  const s = S.shots[S.lb], g = currentGame(); if (!s || !g) return;
  if (!await confirmBox('Görüntü silinsin mi?', 'Bu ekran görüntüsü kalıcı olarak silinir.')) return;
  try {
    await remove('shots', s.id);
    S.shots.splice(S.lb, 1); S.shotCount.set(g.id, Math.max(0, (S.shotCount.get(g.id) || 1) - 1));
    toast('Görüntü silindi');
    if (!S.shots.length) { $('#lightbox').close(); refreshGame(g); return; }
    openLightbox(Math.min(S.lb, S.shots.length - 1)); renderTabs(g);
  } catch (e) { fail(e); }
};
let swipeX = null;
$('#lbStage').addEventListener('pointerdown', e => { swipeX = e.clientX; });
$('#lbStage').addEventListener('pointerup', e => {
  if (swipeX == null) return; const dx = e.clientX - swipeX; swipeX = null;
  if (Math.abs(dx) > 50) openLightbox(S.lb + (dx < 0 ? 1 : -1));
});

window.addEventListener('hashchange', () => { if ($('#lightbox').open) $('#lightbox').close(); route(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) startTicker(); });

/* ---------- Başlat ---------- */
(async () => {
  try {
    db = await openDb();
    await loadAll();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    route(); startTicker();
  } catch (e) {
    view.innerHTML = `<div class="empty"><div class="big">⚠️</div><h2>Defter açılamadı</h2><p class="hint">${esc(e.message || e)}</p>
      <p class="hint">Tarayıcı gizli modda olabilir ya da depolamaya izin verilmiyor olabilir.</p></div>`;
  }
})();
