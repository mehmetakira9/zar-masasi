// Manhwa ve Anime Takipçisi — tüm uygulama (internetten veri çekmez; her şey bu cihazda, IndexedDB'de)
'use strict';

/* =================== Sabitler =================== */
const APP_ID = 'manhwa-takipcisi';
const TYPES = [
  { k: 'manhwa', n: 'Manhwa', c: ['#ff5c8a', '#7a2a8c'] },
  { k: 'manga', n: 'Manga', c: ['#ef6a6a', '#3a1a2a'] },
  { k: 'manhua', n: 'Manhua', c: ['#f0b04b', '#7a2a2a'] },
  { k: 'webtoon', n: 'Webtoon', c: ['#3fd0a0', '#1a3a6a'] },
  { k: 'anime', n: 'Anime', c: ['#5aa8ff', '#3a2a8c'], watch: true },
  { k: 'novel', n: 'Light Novel', c: ['#b9a6ff', '#3a2a5a'] },
  { k: 'dizi', n: 'Dizi', c: ['#7bd36b', '#1a4a4a'], watch: true }
];
const TYPE = Object.fromEntries(TYPES.map(t => [t.k, t]));
const STATUSES = [
  { k: 'aktif', r: 'Okuyorum', w: 'İzliyorum' },
  { k: 'bekliyor', r: 'Bekliyorum', w: 'Bekliyorum' },
  { k: 'plan', r: 'Planlıyorum', w: 'Planlıyorum' },
  { k: 'bitti', r: 'Bitirdim', w: 'Bitirdim' },
  { k: 'birakti', r: 'Bıraktım', w: 'Bıraktım' }
];
const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const DAYS_S = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const SORTS = [
  { k: 'recent', n: 'Son okunan' }, { k: 'name', n: 'Ada göre (A-Z)' }, { k: 'rating', n: 'Puana göre' },
  { k: 'added', n: 'Son eklenen' }, { k: 'progress', n: 'İlerlemeye göre' }, { k: 'chapter', n: 'Bölüm sayısına göre' }
];
const SAMPLE = {
  title: 'Pick Me Up', origTitle: 'Pick Me Up, Infinite Gacha', type: 'manhwa', status: 'aktif', chapter: 0, season: null, total: null,
  day: null, where: '', rating: null, tags: ['Fantastik', 'Aksiyon', 'Zindan', 'Gacha'], fav: true,
  notes: 'Örnek kayıt. Kaçıncı bölümde olduğunu, yayın gününü ve nerede okuduğunu "Düzenle" ile gir; istersen sil.'
};

/* =================== Küçük yardımcılar =================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const collator = new Intl.Collator('tr', { sensitivity: 'base', numeric: true });
const lower = s => String(s || '').toLocaleLowerCase('tr');
const nf = n => (Math.round(Number(n || 0) * 10) / 10).toLocaleString('tr-TR');
const todayIdx = () => (new Date().getDay() + 6) % 7;
const isWatch = s => !!(TYPE[s.type] && TYPE[s.type].watch);
const statusName = s => { const st = STATUSES.find(x => x.k === s.status) || STATUSES[0]; return isWatch(s) ? st.w : st.r; };
const statusNameK = (k, watch) => { const st = STATUSES.find(x => x.k === k) || STATUSES[0]; return watch ? st.w : st.r; };
const typeName = k => (TYPE[k] || TYPE.manhwa).n;
function dayStart(ts) { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
function isToday(ts) { return !!ts && dayStart(ts) === dayStart(Date.now()); }
function ago(ts) {
  if (!ts) return 'henüz okunmadı';
  const days = Math.round((dayStart(Date.now()) - dayStart(ts)) / 864e5);
  if (days <= 0) return 'bugün'; if (days === 1) return 'dün'; if (days < 7) return days + ' gün önce';
  if (days < 30) return Math.floor(days / 7) + ' hafta önce';
  return fmtDate(ts);
}
function fmtDate(ts) { try { return new Date(ts).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
function fmtDateTime(ts) { try { return new Date(ts).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
function initials(t) { const w = String(t || '?').trim().split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toLocaleUpperCase('tr'); }
function placeholder(s, withType = true) {
  const c = (TYPE[s.type] || TYPE.manhwa).c;
  return `<div class="ph" style="background:linear-gradient(150deg,${c[0]},${c[1]} 75%)">${esc(initials(s.title))}${withType ? `<small>${esc(typeName(s.type))}</small>` : ''}</div>`;
}
function coverHtml(s, withType) { return s.cover ? `<img src="${s.cover}" alt="" loading="lazy">` : placeholder(s, withType); }
function pct(s) { return s.total ? Math.max(0, Math.min(100, s.chapter / s.total * 100)) : 0; }
function progText(s) {
  const ch = `<b>${nf(s.chapter)}</b>${s.total ? ' / ' + nf(s.total) : ''}`;
  return (s.season ? `S${nf(s.season)} · ` : '') + `Bölüm ${ch}`;
}
function download(name, text, type = 'application/json') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
}
function compressImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const make = (maxW, q) => {
        const k = Math.min(1, maxW / img.naturalWidth, (maxW * 1.6) / img.naturalHeight);
        const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
        const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
        g.fillStyle = '#15131f'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h); return c.toDataURL('image/jpeg', q);
      };
      let out = make(480, 0.82); if (out.length > 160000) out = make(380, 0.72);
      URL.revokeObjectURL(url); res(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Görsel açılamadı')); };
    img.src = url;
  });
}
function lsGet(k, d) { try { const v = localStorage.getItem(APP_ID + ':' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(APP_ID + ':' + k, JSON.stringify(v)); } catch (e) { /* yok */ } }

/* =================== Veritabanı (IndexedDB) =================== */
const DB = {
  db: null, mem: null,
  open() {
    return new Promise(res => {
      let req;
      const fallback = () => { this.mem = { series: new Map(), log: new Map(), meta: new Map() }; res(); };
      try { req = indexedDB.open(APP_ID, 1); } catch (e) { return fallback(); }
      req.onupgradeneeded = () => { const d = req.result; for (const s of ['series', 'log', 'meta']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      req.onsuccess = () => { this.db = req.result; res(); };
      req.onerror = fallback; req.onblocked = fallback;
    });
  },
  all(store) {
    if (this.mem) return Promise.resolve([...this.mem[store].values()]);
    return new Promise((res, rej) => { const r = this.db.transaction(store).objectStore(store).getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => rej(r.error); });
  },
  put(store, obj) {
    if (this.mem) { this.mem[store].set(obj.id, obj); return Promise.resolve(); }
    return new Promise((res, rej) => { const t = this.db.transaction(store, 'readwrite'); t.objectStore(store).put(obj); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
  },
  putMany(store, arr) {
    if (this.mem) { arr.forEach(o => this.mem[store].set(o.id, o)); return Promise.resolve(); }
    return new Promise((res, rej) => { const t = this.db.transaction(store, 'readwrite'); const os = t.objectStore(store); arr.forEach(o => os.put(o)); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
  },
  del(store, id) {
    if (this.mem) { this.mem[store].delete(id); return Promise.resolve(); }
    return new Promise((res, rej) => { const t = this.db.transaction(store, 'readwrite'); t.objectStore(store).delete(id); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
  },
  clear(store) {
    if (this.mem) { this.mem[store].clear(); return Promise.resolve(); }
    return new Promise((res, rej) => { const t = this.db.transaction(store, 'readwrite'); t.objectStore(store).clear(); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
  }
};

const S = { series: [], log: [], meta: {} };
const byId = id => S.series.find(s => s.id === id);
function normalize(o) {
  const n = v => (v === '' || v == null || isNaN(Number(v))) ? null : Number(v);
  const dn = n(o.day);
  const s = {
    id: String(o.id || uid()), title: String(o.title || '').trim() || 'Adsız seri', origTitle: String(o.origTitle || '').trim(),
    type: TYPE[o.type] ? o.type : 'manhwa', cover: typeof o.cover === 'string' && o.cover.startsWith('data:image') ? o.cover : null,
    status: STATUSES.some(x => x.k === o.status) ? o.status : 'aktif',
    chapter: Math.max(0, n(o.chapter) || 0), season: n(o.season), total: n(o.total),
    day: Number.isInteger(dn) && dn >= 0 && dn <= 6 ? dn : null,
    where: String(o.where || '').trim(), rating: n(o.rating),
    tags: (Array.isArray(o.tags) ? o.tags : String(o.tags || '').split(',')).map(t => String(t).trim()).filter(Boolean),
    notes: String(o.notes || ''), fav: !!o.fav,
    created: Number(o.created) || Date.now(), updated: Number(o.updated) || Date.now(), lastRead: Number(o.lastRead) || null
  };
  if (s.total !== null && s.total <= 0) s.total = null;
  if (s.season !== null && s.season <= 0) s.season = null;
  if (s.rating !== null) s.rating = Math.max(0, Math.min(10, s.rating));
  return s;
}
async function saveSeries(s) {
  s.updated = Date.now();
  const i = S.series.findIndex(x => x.id === s.id); if (i >= 0) S.series[i] = s; else S.series.push(s);
  await DB.put('series', s);
}
async function addLog(sid, delta, chapter) {
  const e = { id: uid(), sid, ts: Date.now(), delta, chapter };
  S.log.push(e); await DB.put('log', e); return e;
}
async function removeLog(id) { S.log = S.log.filter(e => e.id !== id); await DB.del('log', id); }
async function setMeta(k, v) { S.meta[k] = v; await DB.put('meta', { id: k, v }); }

/* =================== Arayüz araçları =================== */
let toastTimer = null;
function toast(msg, actions = [], ms = 3200) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>` + actions.map((a, i) => `<button class="btn sm ${i === 0 ? 'acc' : ''}" data-i="${i}">${esc(a.label)}</button>`).join('');
  $$('button', t).forEach(b => b.onclick = () => { t.classList.remove('on'); actions[+b.dataset.i].fn(); });
  t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), actions.length ? Math.max(ms, 5500) : ms);
}
function openDlg(html, onOpen) {
  const d = $('#dlg'), f = $('#dlgForm'); f.innerHTML = html;
  return new Promise(res => {
    let submitter = '';
    f.onsubmit = e => { submitter = e.submitter ? e.submitter.value : ''; };
    // Enter tuşu "Vazgeç" yerine ana düğmeye bassın
    f.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const b = $('.foot .btn.acc, .foot .btn.danger', f); if (b) { e.preventDefault(); b.click(); } } };
    d.onclose = () => { const data = {}; $$('input,select,textarea', f).forEach(el => { if (el.name) data[el.name] = el.type === 'checkbox' ? el.checked : el.value; }); res({ v: submitter || d.returnValue, data }); };
    d.returnValue = ''; d.showModal(); if (onOpen) onOpen(f);
  });
}
async function confirmDlg(title, text, yes = 'Evet', danger = false) {
  const r = await openDlg(`<h2>${esc(title)}</h2><p class="muted" style="margin:0">${text}</p>
    <div class="foot"><button class="btn ghost" value="" formnovalidate>Vazgeç</button><button class="btn ${danger ? 'danger' : 'acc'}" value="yes">${esc(yes)}</button></div>`);
  return r.v === 'yes';
}
function setNav(k) { $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === k)); }
function render(html) { const v = $('#view'); v.innerHTML = html; }

/* Basit ipucu (grafik çubukları için): fare ile üzerine gelince ya da dokununca */
const tip = { el: null, show(text, x, y) { const t = this.el; t.textContent = text; t.classList.add('on'); const r = t.getBoundingClientRect(); let L = x + 12, T = y - r.height - 10; if (L + r.width > innerWidth - 8) L = x - r.width - 12; if (T < 8) T = y + 16; t.style.left = Math.max(8, L) + 'px'; t.style.top = T + 'px'; }, hide() { this.el.classList.remove('on'); } };

/* =================== +1 bölüm =================== */
async function plusOne(id, d = 1) {
  const s = byId(id); if (!s) return;
  if (d < 0 && s.chapter <= 0) return;
  const prev = { chapter: s.chapter, lastRead: s.lastRead, status: s.status };
  s.chapter = Math.max(0, Math.round((s.chapter + d) * 10) / 10);
  if (d > 0) { s.lastRead = Date.now(); if (s.status === 'plan' || s.status === 'birakti') s.status = 'aktif'; }
  await saveSeries(s);
  const e = await addLog(s.id, d, s.chapter);
  route(true);
  const undo = { label: 'Geri al', fn: async () => { Object.assign(s, prev); await saveSeries(s); await removeLog(e.id); route(true); toast('Geri alındı'); } };
  if (d > 0 && s.total && s.chapter >= s.total && s.status !== 'bitti') {
    toast(`${s.title}: son bölüme geldin!`, [{ label: 'Bitirdim yap', fn: async () => { s.status = 'bitti'; await saveSeries(s); route(true); toast('Bitirdim olarak işaretlendi'); } }, undo]);
  } else toast(`${s.title} · Bölüm ${nf(s.chapter)}`, [undo]);
}

/* =================== Kartlar =================== */
function card(s) {
  return `<article class="card">
    <a class="cv" href="#/seri/${esc(s.id)}" aria-label="${esc(s.title)}">${coverHtml(s, false)}<span class="tb">${esc(typeName(s.type))}</span>${s.fav ? '<span class="fv" title="Favori">★</span>' : ''}${isToday(s.lastRead) ? '<span class="rd">bugün ✓</span>' : ''}</a>
    <div class="cb">
      <a class="ct" href="#/seri/${esc(s.id)}">${esc(s.title)}</a>
      <div class="cm">${progText(s)}</div>
      ${s.total ? `<div class="bar" title="%${Math.round(pct(s))}"><i style="width:${pct(s)}%"></i></div>` : ''}
      <span class="st st-${s.status}">${esc(statusName(s))}${s.day !== null ? ' · ' + DAYS_S[s.day] : ''}</span>
      <div class="crow"><span class="ago">${esc(ago(s.lastRead))}</span><button class="plus" data-plus="${esc(s.id)}" aria-label="${esc(s.title)}: bir bölüm ilerle">+1</button></div>
    </div>
  </article>`;
}
function mini(s) {
  const next = nf(Math.floor(s.chapter) + 1);
  return `<a class="mini" href="#/seri/${esc(s.id)}"><div class="th">${coverHtml(s, false)}</div>
    <div><div class="mt">${esc(s.title)}</div><div class="ms">${isToday(s.lastRead) ? '<span class="ok">✓ bugün okundu</span>' : `Sıradaki: ${next}. bölüm`}</div></div></a>`;
}

/* =================== Ana sayfa (Kitaplık) =================== */
const F = Object.assign({ q: '', type: '', status: '', tag: '', fav: false, sort: 'recent' }, lsGet('filter', {}));
function filterActive() { return !!(F.q || F.type || F.status || F.tag || F.fav); }
function sortList(list, k) {
  const c = (a, b) => collator.compare(a.title, b.title);
  const by = {
    recent: (a, b) => (b.lastRead || 0) - (a.lastRead || 0) || (b.updated - a.updated),
    name: c, rating: (a, b) => (b.rating ?? -1) - (a.rating ?? -1) || c(a, b),
    added: (a, b) => b.created - a.created, progress: (a, b) => pct(b) - pct(a) || c(a, b),
    chapter: (a, b) => b.chapter - a.chapter || c(a, b)
  }[k] || ((a, b) => 0);
  return [...list].sort(by);
}
function allTags() { const m = new Map(); S.series.forEach(s => s.tags.forEach(t => { const k = lower(t); if (!m.has(k)) m.set(k, t); })); return [...m.values()].sort(collator.compare); }
function viewHome() {
  setNav('home');
  if (!S.series.length) {
    return render(`<div class="panel empty"><div class="big">Henüz seri yok</div><p>Okuduğun manhwa, manga, webtoon ya da izlediğin anime ve dizileri ekle; bölüm bölüm takip et.</p>
      <div class="btns" style="justify-content:center"><a class="btn acc" href="#/ekle">Seri ekle</a><button class="btn" data-act="sample">Örnek ekle: Pick Me Up</button></div></div>`);
  }
  const td = todayIdx();
  const todays = sortList(S.series.filter(s => s.day === td && (s.status === 'aktif' || s.status === 'bekliyor')), 'name');
  const cont = sortList(S.series.filter(s => s.status === 'aktif'), 'recent');
  const favs = sortList(S.series.filter(s => s.fav), 'recent');
  const wait = sortList(S.series.filter(s => s.status === 'bekliyor'), 'recent');
  const shelf = (title, list, extra = '', dot = false) => list.length ? `<section class="sec"><div class="sec-h"><h2>${dot ? '<span class="dot"></span>' : ''}${title}</h2><span class="cnt">${list.length}</span>${extra}</div><div class="shelf">${list.map(card).join('')}</div></section>` : '';
  const tags = allTags();
  let html = '';
  if (!filterActive()) {
    if (todays.length) html += `<section class="sec today-box"><div class="sec-h"><h2><span class="dot"></span>Bugün yeni bölüm var</h2><span class="cnt">${DAYS[td]} · ${todays.filter(s => !isToday(s.lastRead)).length} okunmadı</span><a class="more" href="#/takvim">Takvim →</a></div><div class="shelf">${todays.map(card).join('')}</div></section>`;
    html += shelf('Devam ettiklerim', cont);
    html += shelf('Favoriler', favs);
    html += shelf('Bekleyenler', wait, '<span class="cnt">yeni bölüm bekleniyor</span>');
  }
  const list = sortList(S.series.filter(s => {
    if (F.type && s.type !== F.type) return false;
    if (F.status && s.status !== F.status) return false;
    if (F.fav && !s.fav) return false;
    if (F.tag && !s.tags.some(t => lower(t) === lower(F.tag))) return false;
    if (F.q) { const q = lower(F.q); if (![s.title, s.origTitle, s.where, s.notes, ...s.tags].some(x => lower(x).includes(q))) return false; }
    return true;
  }), F.sort);
  html += `<section class="sec" id="lib"><div class="sec-h"><h2>Tüm seriler</h2><span class="cnt">${list.length}${filterActive() ? ' / ' + S.series.length : ''}</span>${filterActive() ? '<button class="btn sm ghost more" data-act="clearf">Filtreyi temizle</button>' : ''}</div>
    <div class="filters">
      <input type="search" class="q" id="fq" placeholder="Ara: ad, etiket, site, not…" value="${esc(F.q)}" aria-label="Ara">
      <select id="ftype" aria-label="Tür"><option value="">Tüm türler</option>${TYPES.map(t => `<option value="${t.k}" ${F.type === t.k ? 'selected' : ''}>${t.n}</option>`).join('')}</select>
      <select id="fstatus" aria-label="Durum"><option value="">Tüm durumlar</option>${STATUSES.map(t => `<option value="${t.k}" ${F.status === t.k ? 'selected' : ''}>${t.k === 'aktif' ? 'Okuyorum / İzliyorum' : t.r}</option>`).join('')}</select>
      <select id="fsort" aria-label="Sıralama">${SORTS.map(t => `<option value="${t.k}" ${F.sort === t.k ? 'selected' : ''}>${t.n}</option>`).join('')}</select>
      <button class="btn fav-tg ${F.fav ? 'on' : ''}" data-act="favf" aria-pressed="${F.fav}">★ Favoriler</button>
    </div>
    ${tags.length ? `<div class="chips">${tags.map(t => `<button class="pill ${lower(F.tag) === lower(t) ? 'on' : ''}" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
    ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : '<div class="panel empty"><div class="big">Eşleşen seri yok</div><p>Aramayı ya da filtreleri değiştir.</p></div>'}
  </section>`;
  render(html);
  const q = $('#fq'); let tmr;
  q.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { F.q = q.value; saveF(); viewHome(); const n = $('#fq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 220); });
  $('#ftype').onchange = e => { F.type = e.target.value; saveF(); viewHome(); };
  $('#fstatus').onchange = e => { F.status = e.target.value; saveF(); viewHome(); };
  $('#fsort').onchange = e => { F.sort = e.target.value; saveF(); viewHome(); };
}
function saveF() { lsSet('filter', { type: F.type, status: F.status, tag: F.tag, fav: F.fav, sort: F.sort }); }

/* =================== Takvim =================== */
function viewCalendar() {
  setNav('cal');
  const td = todayIdx();
  const active = S.series.filter(s => s.day !== null && s.status !== 'bitti' && s.status !== 'birakti');
  const noDay = S.series.filter(s => s.day === null && (s.status === 'aktif' || s.status === 'bekliyor'));
  const todays = sortList(active.filter(s => s.day === td && (s.status === 'aktif' || s.status === 'bekliyor')), 'name');
  // Haftanın tarihleri (Pazartesi'den başlar)
  const mon = new Date(); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - td);
  const dates = DAYS.map((_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return d; });
  render(`<div class="page-h"><h1>Haftalık takvim</h1></div>
    <section class="sec today-box"><div class="sec-h"><h2><span class="dot"></span>Bugün · ${DAYS[td]}</h2><span class="cnt">${todays.length ? todays.filter(s => !isToday(s.lastRead)).length + ' okunmadı' : ''}</span></div>
      ${todays.length ? `<div class="shelf">${todays.map(card).join('')}</div>` : '<p class="muted" style="margin:0 0 12px">Bugün yeni bölümü çıkan bir seri yok. Serinin sayfasında “Düzenle” ile yayın gününü seçebilirsin.</p>'}
    </section>
    <div class="week">${DAYS.map((d, i) => {
      const list = sortList(active.filter(s => s.day === i), 'name');
      return `<div class="day ${i === td ? 'today' : ''} ${list.length ? '' : 'empty-d'}"><div class="day-h"><b>${d}</b><span>${i === td ? 'BUGÜN' : dates[i].getDate() + ' ' + MONTHS[dates[i].getMonth()]}</span></div>
        ${list.length ? `<div class="list" style="display:grid;gap:8px">${list.map(mini).join('')}</div>` : '<div class="none">—</div>'}</div>`;
    }).join('')}</div>
    ${noDay.length ? `<p class="note" style="margin-top:16px">Yayın günü girilmemiş ${noDay.length} seri var: ${noDay.slice(0, 8).map(s => `<a href="#/duzenle/${esc(s.id)}">${esc(s.title)}</a>`).join(', ')}${noDay.length > 8 ? '…' : ''}</p>` : ''}`);
}

/* =================== Seri sayfası =================== */
function viewSeries(id) {
  setNav('home');
  const s = byId(id);
  if (!s) return render(`<div class="panel empty"><div class="big">Seri bulunamadı</div><a class="btn" href="#/">Kitaplığa dön</a></div>`);
  const logs = S.log.filter(e => e.sid === s.id).sort((a, b) => b.ts - a.ts);
  const w = isWatch(s);
  const stars = s.rating !== null ? `<span class="stars">${'★'.repeat(Math.round(s.rating / 2))}${'☆'.repeat(5 - Math.round(s.rating / 2))}</span> <b>${nf(s.rating)}</b><span class="muted">/10</span>` : '<span class="muted">Puan yok</span>';
  render(`<div class="page-h"><a class="btn ghost sm" href="#/">← Kitaplık</a></div>
  <div class="detail">
    <div class="cvbig">${coverHtml(s, true)}</div>
    <div>
      <div class="dh">
        <div class="btns" style="gap:6px"><span class="tag">${esc(typeName(s.type))}</span><span class="st st-${s.status}">${esc(statusName(s))}</span>${s.fav ? '<span style="color:#ffd36b">★ Favori</span>' : ''}</div>
        <h1>${esc(s.title)}</h1>
        ${s.origTitle ? `<div class="orig">${esc(s.origTitle)}</div>` : ''}
        <div>${stars}</div>
      </div>
      <div class="panel prog-box">
        <div class="counter">
          <div><div class="small muted">${s.season ? 'Sezon ' + nf(s.season) + ' · ' : ''}Bölüm</div><span class="big">${nf(s.chapter)}</span> ${s.total ? `<span class="of">/ ${nf(s.total)}</span>` : ''}</div>
          <span class="sp"></span>
          <button class="btn icon" data-minus="${esc(s.id)}" aria-label="Bir bölüm geri">−1</button>
          <button class="btn" data-act="setch">Bölüm gir</button>
          <button class="plus lg" data-plus="${esc(s.id)}">+1 bölüm</button>
        </div>
        ${s.total ? `<div class="bar" style="height:8px"><i style="width:${pct(s)}%"></i></div><div class="small muted">%${Math.round(pct(s))} tamamlandı · ${nf(Math.max(0, s.total - s.chapter))} bölüm kaldı</div>` : ''}
        <div class="small muted">Son ${w ? 'izleme' : 'okuma'}: <b style="color:var(--text)">${s.lastRead ? fmtDate(s.lastRead) + ' (' + ago(s.lastRead) + ')' : 'henüz yok'}</b></div>
      </div>
      <div class="facts" style="margin-top:14px">
        <div class="fact"><span>Durum</span><b>${esc(statusName(s))}</b></div>
        <div class="fact"><span>Yayın günü</span><b>${s.day !== null ? DAYS[s.day] : '—'}</b></div>
        <div class="fact"><span>Nerede ${w ? 'izliyorum' : 'okuyorum'}</span><b>${s.where ? (/^https?:\/\//i.test(s.where) ? `<a href="${esc(s.where)}" target="_blank" rel="noopener">${esc(s.where.replace(/^https?:\/\//i, '').slice(0, 40))}</a>` : esc(s.where)) : '—'}</b></div>
        <div class="fact"><span>Eklendi</span><b>${fmtDate(s.created)}</b></div>
      </div>
      ${s.tags.length ? `<div class="tags" style="margin-top:14px">${s.tags.map(t => `<a class="tag" href="#/" data-gotag="${esc(t)}">${esc(t)}</a>`).join('')}</div>` : ''}
      ${s.notes ? `<div class="panel" style="margin-top:14px"><h3 style="margin-bottom:6px">Notlar</h3><div class="notes">${esc(s.notes)}</div></div>` : ''}
      <div class="btns" style="margin-top:16px">
        <a class="btn acc" href="#/duzenle/${esc(s.id)}">Düzenle</a>
        <button class="btn" data-act="fav">${s.fav ? '★ Favoriden çıkar' : '☆ Favorilere ekle'}</button>
        <button class="btn danger" data-act="del">Sil</button>
      </div>
      <div class="panel" style="margin-top:16px"><div class="panel-h"><h3>Geçmiş</h3><span class="small dim">${logs.length} kayıt</span></div>
        ${logs.length ? `<ul class="hist">${logs.slice(0, 15).map(e => `<li><span>${fmtDateTime(e.ts)}</span><span class="num">${e.delta > 0 ? '+' : ''}${nf(e.delta)} → <b>${nf(e.chapter)}</b>. bölüm</span></li>`).join('')}</ul>` : '<p class="muted small" style="margin:0">“+1 bölüm” dediğinde burada görünür.</p>'}
      </div>
    </div>
  </div>`);
  const v = $('#view');
  $('[data-act="setch"]', v).onclick = async () => {
    const r = await openDlg(`<h2>Bölüm gir</h2>
      <div class="grid2"><label class="f"><span>Kaçıncı bölümdesin?</span><input type="number" name="ch" min="0" step="any" value="${s.chapter}" inputmode="decimal"></label>
      <label class="f"><span>Sezon <small>(isteğe bağlı)</small></span><input type="number" name="se" min="0" step="1" value="${s.season ?? ''}" inputmode="numeric"></label></div>
      <div class="foot"><button class="btn ghost" value="" formnovalidate>Vazgeç</button><button class="btn acc" value="ok">Kaydet</button></div>`, f => { const i = $('input', f); i.focus(); i.select(); });
    if (r.v !== 'ok') return;
    const ch = Math.max(0, Number(r.data.ch) || 0), d = Math.round((ch - s.chapter) * 10) / 10;
    s.season = Number(r.data.se) > 0 ? Number(r.data.se) : null;
    if (d !== 0) { s.chapter = ch; if (d > 0) { s.lastRead = Date.now(); if (s.status === 'plan') s.status = 'aktif'; } await addLog(s.id, d, ch); }
    await saveSeries(s); viewSeries(s.id); toast('Kaydedildi');
  };
  $('[data-act="fav"]', v).onclick = async () => { s.fav = !s.fav; await saveSeries(s); viewSeries(s.id); };
  $('[data-act="del"]', v).onclick = async () => {
    if (!await confirmDlg('Seriyi sil', `<b>${esc(s.title)}</b> ve geçmişi silinecek. Bu geri alınamaz.`, 'Sil', true)) return;
    S.series = S.series.filter(x => x.id !== s.id); await DB.del('series', s.id);
    for (const e of S.log.filter(e => e.sid === s.id)) await removeLog(e.id);
    location.hash = '#/'; toast('Silindi');
  };
}

/* =================== Ekle / Düzenle =================== */
function viewEdit(id) {
  setNav('home');
  const old = id ? byId(id) : null;
  if (id && !old) return render(`<div class="panel empty"><div class="big">Seri bulunamadı</div><a class="btn" href="#/">Kitaplığa dön</a></div>`);
  const s = old ? JSON.parse(JSON.stringify(old)) : normalize({ status: 'aktif', type: lsGet('lastType', 'manhwa') });
  const wheres = [...new Set(S.series.map(x => x.where).filter(Boolean))].sort(collator.compare);
  const tags = allTags();
  render(`<div class="page-h"><a class="btn ghost sm" href="${old ? '#/seri/' + esc(old.id) : '#/'}">← Geri</a><h1>${old ? 'Seriyi düzenle' : 'Yeni seri'}</h1></div>
  <form class="form" id="ef" autocomplete="off">
    <div class="cover-edit">
      <div class="cvbig" id="cvp" title="Kapak görseli seç"></div>
      <div class="stack" style="gap:8px"><button type="button" class="btn" id="cvPick">Kapak seç</button><button type="button" class="btn ghost sm" id="cvDel">Kapağı kaldır</button><span class="small dim">Görsel küçültülüp bu cihazda saklanır.</span></div>
    </div>
    <div class="stack">
      <div class="grid2">
        <label class="f"><span>Ad *</span><input name="title" required maxlength="160" value="${esc(s.title === 'Adsız seri' && !old ? '' : s.title)}" placeholder="ör. Solo Leveling"></label>
        <label class="f"><span>Orijinal ad <small>(isteğe bağlı)</small></span><input name="origTitle" maxlength="160" value="${esc(s.origTitle)}" placeholder="ör. 나 혼자만 레벨업"></label>
      </div>
      <div><span class="flabel">Tür</span><div class="pills" id="ptype">${TYPES.map(t => `<button type="button" class="pill ${s.type === t.k ? 'on' : ''}" data-v="${t.k}">${t.n}</button>`).join('')}</div></div>
      <div><span class="flabel">Durum</span><div class="pills" id="pstatus"></div></div>
      <div class="grid3">
        <label class="f"><span>Kaçıncı bölüm</span><input type="number" name="chapter" min="0" step="any" inputmode="decimal" value="${s.chapter}"></label>
        <label class="f"><span>Toplam bölüm <small>(biliniyorsa)</small></span><input type="number" name="total" min="0" step="any" inputmode="decimal" value="${s.total ?? ''}"></label>
        <label class="f"><span>Sezon <small>(isteğe bağlı)</small></span><input type="number" name="season" min="0" step="1" inputmode="numeric" value="${s.season ?? ''}"></label>
      </div>
      <div><span class="flabel">Yayın günü <small>(haftalık yeni bölüm)</small></span><div class="pills" id="pday"><button type="button" class="pill ${s.day === null ? 'on' : ''}" data-v="">Yok</button>${DAYS.map((d, i) => `<button type="button" class="pill ${s.day === i ? 'on' : ''}" data-v="${i}">${DAYS_S[i]}</button>`).join('')}</div></div>
      <label class="f"><span id="whereLab">Nerede okuyorum</span><input name="where" list="wl" maxlength="200" value="${esc(s.where)}" placeholder="ör. Webtoon uygulaması, Crunchyroll, site adresi…"><datalist id="wl">${wheres.map(w => `<option value="${esc(w)}">`).join('')}</datalist></label>
      <div><span class="flabel">Puan <small>(10 üzerinden)</small></span><div class="pills" id="prate"><button type="button" class="pill ${s.rating === null ? 'on' : ''}" data-v="">Yok</button>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button type="button" class="pill sq ${s.rating !== null && Math.round(s.rating) === n ? 'on' : ''}" data-v="${n}">${n}</button>`).join('')}</div></div>
      <label class="f"><span>Etiketler / türler <small>(virgülle ayır)</small></span><input name="tags" id="tagsIn" maxlength="400" value="${esc(s.tags.join(', '))}" placeholder="ör. Aksiyon, Fantastik, Romantik">
        ${tags.length ? `<div class="sugg">${tags.map(t => `<button type="button" data-addtag="${esc(t)}">+ ${esc(t)}</button>`).join('')}</div>` : ''}</label>
      <label class="f"><span>Notlar</span><textarea name="notes" maxlength="5000" placeholder="Nerede kaldın, sevdiğin karakterler, hatırlatmalar…">${esc(s.notes)}</textarea></label>
      <label class="check"><input type="checkbox" name="fav" ${s.fav ? 'checked' : ''}> ★ Favorilerime ekle</label>
      <div class="form-foot"><a class="btn ghost" href="${old ? '#/seri/' + esc(old.id) : '#/'}">Vazgeç</a><button class="btn acc" type="submit">${old ? 'Kaydet' : 'Ekle'}</button></div>
    </div>
  </form>`);
  const f = $('#ef');
  const pick = (box, cb) => box.addEventListener('click', e => { const b = e.target.closest('.pill'); if (!b) return; $$('.pill', box).forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.v); });
  const drawStatus = () => {
    const w = !!TYPE[s.type].watch;
    $('#pstatus').innerHTML = STATUSES.map(t => `<button type="button" class="pill ${s.status === t.k ? 'on' : ''}" data-v="${t.k}">${statusNameK(t.k, w)}</button>`).join('');
    $('#whereLab').textContent = w ? 'Nerede izliyorum' : 'Nerede okuyorum';
  };
  const drawCover = () => { $('#cvp').innerHTML = s.cover ? `<img src="${s.cover}" alt="">` : `<span class="muted small" style="padding:10px;text-align:center">Kapak görseli seç<br>(isteğe bağlı)</span>`; $('#cvDel').classList.toggle('hide', !s.cover); };
  drawStatus(); drawCover();
  pick($('#ptype'), v => { s.type = v; drawStatus(); });
  pick($('#pstatus'), v => { s.status = v; });
  pick($('#pday'), v => { s.day = v === '' ? null : Number(v); });
  pick($('#prate'), v => { s.rating = v === '' ? null : Number(v); });
  $$('[data-addtag]', f).forEach(b => b.onclick = () => {
    const inp = $('#tagsIn'); const cur = inp.value.split(',').map(x => x.trim()).filter(Boolean);
    if (!cur.some(x => lower(x) === lower(b.dataset.addtag))) cur.push(b.dataset.addtag);
    inp.value = cur.join(', ');
  });
  const fileIn = $('#fileCover');
  const choose = () => { fileIn.value = ''; fileIn.onchange = async () => { const file = fileIn.files[0]; if (!file) return; try { s.cover = await compressImage(file); drawCover(); toast('Kapak eklendi'); } catch (e) { toast('Görsel açılamadı'); } }; fileIn.click(); };
  $('#cvPick').onclick = choose; $('#cvp').onclick = choose;
  $('#cvDel').onclick = () => { s.cover = null; drawCover(); };
  f.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(f);
    const title = String(fd.get('title') || '').trim(); if (!title) { f.elements.namedItem('title').focus(); return; }
    const n = normalize(Object.assign({}, s, {
      title, origTitle: fd.get('origTitle'), chapter: fd.get('chapter'), total: fd.get('total'), season: fd.get('season'),
      where: fd.get('where'), tags: String(fd.get('tags') || ''), notes: fd.get('notes'), fav: f.elements.namedItem('fav').checked
    }));
    // Etiket yazımlarını mevcut etiketlerle birleştir (büyük/küçük harf farkı)
    const known = new Map(allTags().map(t => [lower(t), t]));
    n.tags = [...new Map(n.tags.map(t => [lower(t), known.get(lower(t)) || t])).values()];
    if (old) {
      const d = Math.round((n.chapter - old.chapter) * 10) / 10;
      if (d !== 0) { if (d > 0) n.lastRead = Date.now(); await addLog(n.id, d, n.chapter); }
    } else { n.created = Date.now(); if (n.chapter > 0) n.lastRead = Date.now(); }
    await saveSeries(n); lsSet('lastType', n.type);
    location.hash = '#/seri/' + n.id; toast(old ? 'Kaydedildi' : 'Seri eklendi');
  };
  if (!old && matchMedia('(pointer:fine)').matches) setTimeout(() => f.elements.namedItem('title').focus(), 50);
}

/* =================== İstatistikler =================== */
function hbars(rows, max, opts = {}) {
  if (!rows.length) return '<p class="muted small" style="margin:0">Henüz veri yok.</p>';
  return `<div class="hbars">${rows.map(r => `<div class="hb">${r.href ? `<a class="lab" href="${r.href}" title="${esc(r.label)}">${esc(r.label)}</a>` : `<span class="lab" title="${esc(r.label)}">${esc(r.label)}</span>`}
    <div class="trk" data-tipv="${esc(r.tip || r.label + ': ' + r.valText)}"><span class="fill" style="width:calc(${max ? (r.value / max * 100) : 0}% - ${opts.reserve || 70}px * ${max ? r.value / max : 0})"></span><span class="val">${esc(r.valText)}</span></div></div>`).join('')}</div>`;
}
function niceMax(v) { if (v <= 5) return 5; const p = Math.pow(10, Math.floor(Math.log10(v))); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }
function viewStats() {
  setNav('stats');
  const all = S.series;
  if (!all.length) return render(`<div class="page-h"><h1>İstatistikler</h1></div><div class="panel empty"><div class="big">Henüz veri yok</div><p>Seri ekleyip bölüm ilerledikçe burada sayılar ve grafikler oluşur.</p><a class="btn acc" href="#/ekle">Seri ekle</a></div>`);
  const read = all.filter(s => !isWatch(s)), watch = all.filter(s => isWatch(s));
  const sum = l => l.reduce((a, s) => a + s.chapter, 0);
  const now = new Date(); const mStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const monthSum = (from, to) => S.log.filter(e => e.ts >= from && e.ts < to).reduce((a, e) => a + e.delta, 0);
  const thisMonth = Math.max(0, monthSum(mStart, Infinity));
  const weekStart = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - todayIdx()); return d.getTime(); })();
  const thisWeek = Math.max(0, monthSum(weekStart, Infinity));
  // Son 6 ay
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const a = new Date(now.getFullYear(), now.getMonth() - i, 1), b = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    months.push({ label: MONTHS[a.getMonth()], full: a.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }), v: Math.max(0, monthSum(a.getTime(), b.getTime())), cur: i === 0 });
  }
  const mMax = Math.max(...months.map(m => m.v));
  const yMax = niceMax(Math.max(1, mMax));
  const bestIdx = mMax > 0 ? months.findIndex(m => m.v === mMax) : -1;
  // Türler
  const typeRows = TYPES.map(t => { const l = all.filter(s => s.type === t.k); return { label: t.n, value: l.length, ch: sum(l) }; }).filter(r => r.value).sort((a, b) => b.value - a.value)
    .map(r => ({ ...r, valText: `${r.value} seri · ${nf(r.ch)} bölüm`, tip: `${r.label}: ${r.value} seri, ${nf(r.ch)} bölüm` }));
  const statusRows = STATUSES.map(t => ({ label: t.k === 'aktif' ? 'Okuyorum / İzliyorum' : t.r, value: all.filter(s => s.status === t.k).length })).filter(r => r.value).map(r => ({ ...r, valText: r.value + ' seri' }));
  const top = all.filter(s => s.rating !== null).sort((a, b) => b.rating - a.rating || collator.compare(a.title, b.title)).slice(0, 10)
    .map(s => ({ label: s.title, value: s.rating, valText: nf(s.rating), href: '#/seri/' + s.id, tip: `${s.title}: ${nf(s.rating)}/10 · ${typeName(s.type)}` }));
  const most = [...all].filter(s => s.chapter > 0).sort((a, b) => b.chapter - a.chapter).slice(0, 8)
    .map(s => ({ label: s.title, value: s.chapter, valText: nf(s.chapter) + ' bölüm', href: '#/seri/' + s.id }));
  const done = all.filter(s => s.status === 'bitti').length;
  const rated = all.filter(s => s.rating !== null);
  const avg = rated.length ? rated.reduce((a, s) => a + s.rating, 0) / rated.length : null;

  render(`<div class="page-h"><h1>İstatistikler</h1></div>
  <div class="tiles">
    <div class="tile"><span>Toplam okunan bölüm</span><b>${nf(sum(read))}</b><small>${read.length} okuma serisi</small></div>
    <div class="tile"><span>Toplam izlenen bölüm</span><b>${nf(sum(watch))}</b><small>${watch.length} anime / dizi</small></div>
    <div class="tile"><span>Bu ay</span><b>${nf(thisMonth)}</b><small>bölüm · bu hafta ${nf(thisWeek)}</small></div>
    <div class="tile"><span>Seriler</span><b>${all.length}</b><small>${done} bitti · ${all.filter(s => s.fav).length} favori</small></div>
    <div class="tile"><span>Ortalama puan</span><b>${avg === null ? '—' : nf(avg)}</b><small>${rated.length} puanlı seri</small></div>
  </div>
  <div class="charts">
    <div class="panel wide"><div class="panel-h"><h2>Aylara göre bölüm</h2><span class="small dim">son 6 ay · +1 ve bölüm değişikliklerinden</span></div>
      <div class="cols">
        ${[0.5, 1].map(k => `<div class="gl" style="bottom:${k * 100 * (178 / 200)}%"><span>${nf(yMax * k)}</span></div>`).join('')}
        ${months.map((m, i) => `<div class="col ${m.cur ? 'cur' : ''}" data-tipv="${esc(m.full + ': ' + nf(m.v) + ' bölüm')}">${(m.cur || i === bestIdx) && m.v > 0 ? `<span class="cv2">${nf(m.v)}</span>` : ''}<span class="cf" style="height:${m.v / yMax * 100}%"></span></div>`).join('')}
      </div>
      <div class="col-labels">${months.map(m => `<span>${m.label}${m.cur ? ' •' : ''}</span>`).join('')}</div>
      <details class="tbl"><summary>Tablo olarak göster</summary><table><thead><tr><th>Ay</th><th>Bölüm</th></tr></thead><tbody>${months.map(m => `<tr><td>${esc(m.full)}</td><td>${nf(m.v)}</td></tr>`).join('')}</tbody></table></details>
      ${S.log.length ? '' : '<p class="note" style="margin:10px 0 0">Aylık sayım, bu uygulamada “+1 bölüm” dedikçe dolar. Eklemeden önce okuduğun bölümler toplamda sayılır.</p>'}
    </div>
    <div class="panel"><div class="panel-h"><h2>Türlere göre</h2></div>${hbars(typeRows, Math.max(...typeRows.map(r => r.value), 0), { reserve: 120 })}</div>
    <div class="panel"><div class="panel-h"><h2>Durumlara göre</h2></div>${hbars(statusRows, Math.max(...statusRows.map(r => r.value), 0))}</div>
    <div class="panel"><div class="panel-h"><h2>En yüksek puanlılar</h2><span class="small dim">10 üzerinden</span></div>${top.length ? hbars(top, 10, { reserve: 40 }) : '<p class="muted small" style="margin:0">Henüz puan verilmiş seri yok. Seriyi düzenleyip puan ver.</p>'}</div>
    <div class="panel"><div class="panel-h"><h2>En çok bölüm</h2></div>${hbars(most, Math.max(...most.map(r => r.value), 0), { reserve: 90 })}</div>
  </div>`);
}

/* =================== Yedek =================== */
function backupObj() { return { app: APP_ID, version: 1, exported: new Date().toISOString(), series: S.series, log: S.log }; }
function backupName() { const d = new Date(); return `manhwa-takipcisi-yedek-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; }
function viewBackup() {
  setNav('backup');
  const last = S.meta.lastBackup;
  let canShare = false;
  try { canShare = !!(navigator.canShare && navigator.canShare({ files: [new File(['{}'], 'x.json', { type: 'application/json' })] })); } catch (e) { canShare = false; }
  render(`<div class="page-h"><h1>Yedek</h1></div>
  <div class="panel"><div class="panel-h"><h2>Yedek al</h2></div>
    <p class="muted" style="margin-top:0">Tüm seriler, kapaklar ve okuma geçmişi tek bir JSON dosyasına kaydedilir. Telefon ↔ bilgisayar taşımak için de bunu kullan.</p>
    <p class="small">${S.series.length} seri · ${S.log.length} geçmiş kaydı · Son yedek: <b>${last ? fmtDateTime(last) : 'hiç alınmadı'}</b></p>
    <div class="btns">${canShare ? '<button class="btn acc" data-act="share">Paylaş… (Drive, WhatsApp vb.)</button>' : ''}<button class="btn ${canShare ? '' : 'acc'}" data-act="export">Yedek dosyası indir</button></div>
  </div>
  <div class="panel"><div class="panel-h"><h2>Yedek yükle</h2></div>
    <p class="muted" style="margin-top:0">Daha önce aldığın yedek dosyasını seç. Birleştirebilir ya da buradaki her şeyi yedektekiyle değiştirebilirsin.</p>
    <button class="btn" data-act="import">Dosya seç</button>
  </div>
  <div class="panel"><div class="panel-h"><h2>Diğer</h2></div>
    <div class="btns"><button class="btn" data-act="sample">Örnek ekle: Pick Me Up</button><button class="btn danger" data-act="wipe">Tüm verileri sil</button></div>
    <p class="small dim" style="margin-bottom:0">Veriler yalnızca bu cihazda, bu tarayıcıda durur; internete gönderilmez. Tarayıcı verilerini temizlersen silinir — düzenli yedek al.</p>
  </div>`);
}
async function doExport(share) {
  const text = JSON.stringify(backupObj());
  const name = backupName();
  if (share) {
    try { await navigator.share({ files: [new File([text], name, { type: 'application/json' })], title: 'Manhwa Takipçisi yedeği' }); await setMeta('lastBackup', Date.now()); viewBackup(); toast('Paylaşıldı'); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  download(name, text); await setMeta('lastBackup', Date.now()); if (location.hash.startsWith('#/yedek')) viewBackup(); toast('Yedek indirildi');
}
function doImport() {
  const fi = $('#fileJson'); fi.value = '';
  fi.onchange = async () => {
    const file = fi.files[0]; if (!file) return;
    let data;
    try { data = JSON.parse(await file.text()); } catch (e) { return toast('Dosya okunamadı (JSON değil)'); }
    const arr = Array.isArray(data) ? data : Array.isArray(data.series) ? data.series : null;
    if (!arr) return toast('Bu bir Manhwa Takipçisi yedeği değil');
    const series = arr.filter(x => x && typeof x === 'object').map(normalize);
    const log = (Array.isArray(data.log) ? data.log : []).filter(e => e && e.sid && isFinite(e.ts)).map(e => ({ id: String(e.id || uid()), sid: String(e.sid), ts: Number(e.ts), delta: Number(e.delta) || 0, chapter: Number(e.chapter) || 0 }));
    const r = await openDlg(`<h2>Yedek yükle</h2><p class="muted" style="margin:0">Dosyada <b>${series.length}</b> seri ve <b>${log.length}</b> geçmiş kaydı var.</p>
      <div class="stack"><button class="btn acc" value="merge">Birleştir <span class="small" style="opacity:.8">(aynı seride yeni olan kalır)</span></button><button class="btn danger" value="replace">Her şeyi yedektekiyle değiştir</button></div>
      <div class="foot"><button class="btn ghost" value="" formnovalidate>Vazgeç</button></div>`);
    if (r.v === 'replace') {
      if (!await confirmDlg('Emin misin?', `Buradaki <b>${S.series.length}</b> seri silinip yedekteki <b>${series.length}</b> seri yüklenecek.`, 'Değiştir', true)) return;
      await DB.clear('series'); await DB.clear('log');
      S.series = series; S.log = log; await DB.putMany('series', series); await DB.putMany('log', log);
      toast(`${series.length} seri yüklendi`);
    } else if (r.v === 'merge') {
      let add = 0, upd = 0; const keep = [];
      for (const s of series) { const cur = byId(s.id); if (!cur) { add++; keep.push(s); } else if ((s.updated || 0) > (cur.updated || 0)) { upd++; keep.push(s); } }
      keep.forEach(s => { const i = S.series.findIndex(x => x.id === s.id); if (i >= 0) S.series[i] = s; else S.series.push(s); });
      await DB.putMany('series', keep);
      const have = new Set(S.log.map(e => e.id)); const newLogs = log.filter(e => !have.has(e.id));
      S.log.push(...newLogs); await DB.putMany('log', newLogs);
      toast(`${add} yeni seri, ${upd} güncellendi`);
    } else return;
    route();
  };
  fi.click();
}
async function addSample() {
  if (S.series.some(s => lower(s.title) === lower(SAMPLE.title))) { toast('Pick Me Up zaten kitaplığında'); return; }
  const s = normalize(Object.assign({}, SAMPLE, { id: uid(), created: Date.now() }));
  await saveSeries(s); location.hash = '#/seri/' + s.id; toast('Örnek eklendi');
}

/* =================== Yönlendirme =================== */
let lastRoute = '';
function route(keepScroll) {
  const h = location.hash.replace(/^#\/?/, '');
  const [p, a] = h.split('/');
  const y = scrollY;
  document.body.dataset.page = p || 'home';
  if (!p) viewHome();
  else if (p === 'takvim') viewCalendar();
  else if (p === 'istatistik') viewStats();
  else if (p === 'yedek') viewBackup();
  else if (p === 'ekle') viewEdit(null);
  else if (p === 'duzenle') viewEdit(decodeURIComponent(a || ''));
  else if (p === 'seri') viewSeries(decodeURIComponent(a || ''));
  else viewHome();
  if (keepScroll === true && lastRoute === h) scrollTo(0, y); else if (lastRoute !== h) scrollTo(0, 0);
  lastRoute = h;
}

/* Tüm tıklamalar (olay devri) */
document.addEventListener('click', async e => {
  const t = e.target;
  const plus = t.closest('[data-plus]'); if (plus) { e.preventDefault(); return plusOne(plus.dataset.plus, 1); }
  const minus = t.closest('[data-minus]'); if (minus) { e.preventDefault(); return plusOne(minus.dataset.minus, -1); }
  const tg = t.closest('[data-tag]'); if (tg) { F.tag = lower(F.tag) === lower(tg.dataset.tag) ? '' : tg.dataset.tag; saveF(); return viewHome(); }
  const gt = t.closest('[data-gotag]'); if (gt) { e.preventDefault(); Object.assign(F, { q: '', type: '', status: '', fav: false, tag: gt.dataset.gotag }); saveF(); location.hash = '#/'; return; }
  const act = t.closest('[data-act]'); if (!act) return;
  const k = act.dataset.act;
  if (k === 'sample') addSample();
  else if (k === 'clearf') { Object.assign(F, { q: '', type: '', status: '', tag: '', fav: false }); saveF(); viewHome(); }
  else if (k === 'favf') { F.fav = !F.fav; saveF(); viewHome(); }
  else if (k === 'export') doExport(false);
  else if (k === 'share') doExport(true);
  else if (k === 'import') doImport();
  else if (k === 'wipe') {
    if (!await confirmDlg('Tüm verileri sil', `<b>${S.series.length}</b> seri ve tüm geçmiş silinecek. Bu geri alınamaz. Önce yedek almanı öneririm.`, 'Hepsini sil', true)) return;
    await DB.clear('series'); await DB.clear('log'); S.series = []; S.log = []; location.hash = '#/'; route(); toast('Tüm veriler silindi');
  }
});
/* Grafik ipuçları */
document.addEventListener('pointerover', e => { const el = e.target.closest('[data-tipv]'); if (el) tip.show(el.dataset.tipv, e.clientX, e.clientY); else tip.hide(); });
document.addEventListener('pointermove', e => { const el = e.target.closest('[data-tipv]'); if (el) tip.show(el.dataset.tipv, e.clientX, e.clientY); });
document.addEventListener('scroll', () => tip.hide(), { passive: true });

/* =================== Başlangıç =================== */
async function init() {
  tip.el = $('#tip');
  await DB.open();
  try {
    S.series = (await DB.all('series')).map(normalize);
    S.log = await DB.all('log');
    (await DB.all('meta')).forEach(m => { S.meta[m.id] = m.v; });
  } catch (e) { S.series = []; S.log = []; }
  // İlk açılışta örnek kayıt (bir kez)
  // (önce ekrana çiz, kaydetmeyi arkadan yap — yazma gecikse bile sayfa boş kalmasın)
  const seed = !S.meta.seeded;
  if (seed && !S.series.length) S.series.push(normalize(Object.assign({}, SAMPLE, { id: uid() })));
  window.addEventListener('hashchange', () => route());
  route();
  if (seed) { S.meta.seeded = true; Promise.all([...S.series.map(s => DB.put('series', s)), DB.put('meta', { id: 'seeded', v: true })]).catch(() => { /* yok */ }); }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* yok */ }
  if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* yok */ });
  // Gün değişince (uygulama açık kalırsa) "bugün" görünümünü yenile
  let lastDay = todayIdx();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && todayIdx() !== lastDay) { lastDay = todayIdx(); route(true); } });
}
init();
