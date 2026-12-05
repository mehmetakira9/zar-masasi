/* Kültivasyon Takipçisi — Amazing Cultivation Simulator için not/plan defteri.
   Oyuna dokunmaz; her şey bu tarayıcının IndexedDB'sinde tutulur. */
(() => {
'use strict';

// Varsayılan terimler: oyunun Türkçe dil dosyalarından (codedictionary.txt) alındı.
const DEFAULT_TERMS = {
  qi: ['Ölümlü', 'Qi Şekillendirme', 'Temel Eğitim', 'Çekirdek Şekillendirme', 'Altın Çekirdek', 'İlksel Ruh', 'Göksel Sınav', 'Ölümsüz'],
  body: ['Yeniden Dökülmemiş', 'Yeniden Döküm Evresi', 'İlik Arındırma Evresi', 'Kuluçka Evresi', 'Kaos Evresi'],
  sub: ['—', 'Erken', 'Orta', 'Geç', 'Ustalık'],
  elements: ['Metal', 'Ağaç', 'Su', 'Ateş', 'Toprak', 'Karma'],
  moods: ['—', 'Huzurlu', 'Neşeli', 'Sakin', 'Gergin', 'Öfkeli', 'Üzgün', 'Kendini Kaptırma'],
  events: ['Atılım', 'Yeni Mürit', 'Ölüm', 'Savaş', 'Keşif', 'Simya', 'Diplomasi', 'Göksel Sınav', 'Diğer']
};
const QI_COLORS = ['#9aa39a', '#7fd3ae', '#5fc0d8', '#7f9bff', '#e0bd63', '#c58bff', '#f07a5a', '#fff0b0', '#ff9fd4'];
const BODY_COLORS = ['#a39a8c', '#d8a26e', '#e5844f', '#e0604a', '#c44a7a', '#9b5cff', '#ffd36b'];
const EL_COLORS = { metal: '#dcdce8', 'ağaç': '#79d68a', su: '#68b8ff', 'ateş': '#ff7d5c', toprak: '#dba862', karma: '#c58bff', yin: '#a5b4ff', yang: '#ffd36b' };
const EVENT_COLORS = { 'atılım': '#e0bd63', 'yeni mürit': '#7fd3ae', 'ölüm': '#f07a5a', 'savaş': '#ff9a7a', 'keşif': '#68b8ff', 'simya': '#c58bff', 'diplomasi': '#9fe0ff', 'göksel sınav': '#fff0b0' };
const EXTRA = ['#e0bd63', '#7fd3ae', '#68b8ff', '#c58bff', '#ff9fd4', '#9fe0ff', '#dba862', '#f07a5a'];

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lower = s => String(s || '').toLocaleLowerCase('tr');
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const fmt = n => num(n).toLocaleString('tr-TR');
const hashColor = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return EXTRA[Math.abs(h) % EXTRA.length]; };

// ---------- Kayıt (IndexedDB) ----------
const DB_NAME = 'kultivasyon-takipcisi';
let db = null;
function openDB() {
  return new Promise((res, rej) => {
    if (!('indexedDB' in window)) return rej(new Error('IndexedDB yok'));
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains('sects')) d.createObjectStore('sects', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'key' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function tx(store, mode, fn) {
  return new Promise((res, rej) => {
    if (!db) return res(null);
    const t = db.transaction(store, mode); const s = t.objectStore(store);
    const out = fn(s);
    t.oncomplete = () => res(out && 'result' in out ? out.result : out);
    t.onerror = () => rej(t.error);
  });
}
const getAll = store => tx(store, 'readonly', s => s.getAll());
const putRec = (store, v) => tx(store, 'readwrite', s => { s.put(v); });
const delRec = (store, k) => tx(store, 'readwrite', s => { s.delete(k); });

// ---------- Durum ----------
let meta = { key: 'main', activeId: null, terms: clone(DEFAULT_TERMS), tab: 'muritler' };
let sects = [];
let S = null; // etkin tarikat
function clone(o) { return JSON.parse(JSON.stringify(o)); }
const T = () => meta.terms;

function newSect(name) {
  return {
    id: uid(), name: name || 'Tarikatım', day: 1, notes: '',
    resources: [{ id: uid(), name: 'Ruh Taşı', amount: 0 }, { id: uid(), name: 'İksir', amount: 0 }, { id: uid(), name: 'Yiyecek', amount: 0 }],
    todos: [], relations: [], disciples: [], plans: [], journal: [],
    createdAt: Date.now(), updatedAt: Date.now()
  };
}
function normalizeSect(s) {
  const n = Object.assign(newSect(s.name), s);
  for (const k of ['resources', 'todos', 'relations', 'disciples', 'plans', 'journal']) if (!Array.isArray(n[k])) n[k] = [];
  n.day = num(n.day);
  return n;
}

let saveTimer = null;
function setStatus(t, cls) { const el = $('#saveStatus'); el.textContent = t; el.className = 'status ' + (cls || ''); }
function save() {
  if (!S) return;
  S.updatedAt = Date.now();
  setStatus('Kaydediliyor…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try { await putRec('sects', S); await putRec('meta', meta); setStatus(db ? '✓ Kaydedildi' : 'Kayıt kapalı', db ? 'ok' : 'err'); }
    catch (e) { setStatus('Kaydedilemedi', 'err'); toast('Kaydedilemedi: ' + e.message); }
  }, 250);
}
const saveMeta = () => putRec('meta', meta).catch(() => {});

// ---------- Yardımcılar ----------
function realmList(type) { return type === 'beden' ? T().body : T().qi; }
function realmColor(type, realm) {
  const list = realmList(type); const i = list.indexOf(realm);
  const pal = type === 'beden' ? BODY_COLORS : QI_COLORS;
  if (i < 0) return '#8a948d';
  return pal[Math.min(i, pal.length - 1)];
}
function realmIndex(d) { const i = realmList(d.type).indexOf(d.realm); return i < 0 ? -1 : i; }
function elColor(e) { return EL_COLORS[lower(e)] || hashColor(e); }
function evColor(e) { return EVENT_COLORS[lower(e)] || hashColor(e); }
function realmLabel(d) { return d.realm + (d.sub && d.sub !== '—' ? ' · ' + d.sub : ''); }
function badge(type, realm, sub, sm) {
  const c = realmColor(type, realm);
  return `<span class="badge${sm ? ' sm' : ''}" style="--rc:${c}">${type === 'beden' ? '◆' : '◈'} ${esc(realm)}${sub && sub !== '—' ? ' · ' + esc(sub) : ''}</span>`;
}
function discById(id) { return S.disciples.find(d => d.id === id); }
function opts(list, sel) { return list.map(v => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(v)}</option>`).join(''); }
function optsKeep(list, sel) { return opts(sel && !list.includes(sel) ? [...list, sel] : list, sel); }
function addJournal(type, text, discId, day) {
  S.journal.push({ id: uid(), day: day ?? S.day, type, text, discId: discId || '', at: Date.now() });
}

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}
function ask({ title, text = '', input = null, ok = 'Tamam', danger = false }) {
  return new Promise(res => {
    const d = $('#askDialog'); $('#askTitle').textContent = title; $('#askText').textContent = text;
    const inp = $('#askInput'); inp.classList.toggle('hidden', input === null); inp.value = input ?? '';
    const okb = $('#askOk'); okb.textContent = ok; okb.className = 'btn ' + (danger ? 'danger' : 'primary');
    d.returnValue = '';
    d.onclose = () => res(d.returnValue === 'ok' ? (input === null ? true : inp.value.trim()) : null);
    d.showModal(); if (input !== null) setTimeout(() => { inp.focus(); inp.select(); }, 30);
  });
}

// ---------- Çizim ----------
function renderAll() {
  renderTop(); renderDisciples(); renderPlans(); renderSect(); renderJournal();
}
function renderTop() {
  $('#sectSelect').innerHTML = sects.slice().sort((a, b) => a.createdAt - b.createdAt)
    .map(s => `<option value="${s.id}"${s.id === S.id ? ' selected' : ''}>${esc(s.name)}</option>`).join('');
  $('#dayVal').textContent = fmt(S.day); $('#bigDay').textContent = fmt(S.day);
  $('#sectTitle').textContent = S.name;
  document.title = S.name + ' · Kültivasyon Takipçisi';
}

function renderDisciples() {
  const q = lower($('#discSearch').value.trim()), ty = $('#discType').value, st = $('#discStatus').value, so = $('#discSort').value;
  let list = S.disciples.filter(d => (!ty || d.type === ty) && (!st || (d.status || 'aktif') === st));
  if (q) list = list.filter(d => lower([d.name, d.role, d.talent, d.goals, d.moodNote, d.root, d.realm, d.element].join(' ')).includes(q));
  const sorters = {
    realm: (a, b) => (a.type === b.type ? 0 : a.type === 'qi' ? -1 : 1) || realmIndex(b) - realmIndex(a) || T().sub.indexOf(b.sub) - T().sub.indexOf(a.sub) || num(b.maxQi) - num(a.maxQi),
    name: (a, b) => a.name.localeCompare(b.name, 'tr'),
    qi: (a, b) => num(b.maxQi) - num(a.maxQi),
    new: (a, b) => (b.at || 0) - (a.at || 0)
  };
  list.sort(sorters[so] || sorters.realm);
  const alive = S.disciples.filter(d => (d.status || 'aktif') === 'aktif');
  const qiN = alive.filter(d => d.type !== 'beden').length;
  $('#discSummary').textContent = S.disciples.length
    ? `Tarikatta ${alive.length} mürit · ${qiN} Qi, ${alive.length - qiN} Beden Gelişimcisi`
    : 'Henüz mürit yok. “Mürit Al” ile ekle.';
  const g = $('#discGrid');
  if (!list.length) {
    g.innerHTML = S.disciples.length
      ? '<div class="empty" style="grid-column:1/-1"><b>Eşleşen mürit yok</b>Filtreleri değiştir.</div>'
      : '<div class="empty" style="grid-column:1/-1"><b>弟子 · Müritler</b>İlk müridini eklemek için “＋ Mürit Al”a bas.</div>';
    return;
  }
  g.innerHTML = list.map(d => {
    const c = realmColor(d.type, d.realm);
    const plan = S.plans.find(p => p.discId === d.id && p.status === 'acik');
    const gone = (d.status || 'aktif') !== 'aktif';
    const kk = d.mood === 'Kendini Kaptırma';
    const rows = [
      d.maxQi ? ['Azami Qi', `<span class="qi-val">${fmt(d.maxQi)}</span>`] : null,
      d.role ? ['Görev', esc(d.role)] : null,
      d.root ? ['Kök', esc(d.root)] : null,
      (d.mood && d.mood !== '—') || d.moodNote ? ['Ruh hâli', esc([d.mood !== '—' ? d.mood : '', d.moodNote].filter(Boolean).join(' — '))] : null,
      d.talent ? ['Yetenek', esc(d.talent)] : null,
      d.goals ? ['Hedef', esc(d.goals)] : null
    ].filter(Boolean);
    return `<article class="dcard${gone ? ' gone' : ''}" style="--rc:${c}" data-disc="${d.id}" tabindex="0" role="button" aria-label="${esc(d.name)} düzenle">
      <div class="dcard-top"><h3 class="dname">${esc(d.name)}<span class="g">${d.gender === 'k' ? '♀' : '♂'}</span></h3>${badge(d.type, d.realm, d.sub)}</div>
      <div class="chips">
        <span class="chip">${d.type === 'beden' ? 'Beden Gelişimcisi' : 'Qi Gelişimcisi'}</span>
        ${d.element ? `<span class="chip el" style="--ec:${elColor(d.element)}">${esc(d.element)}</span>` : ''}
        ${kk ? '<span class="chip warn">⚠ Kendini Kaptırma</span>' : ''}
        ${d.status === 'vefat' ? '<span class="chip warn">✝ Vefat etti</span>' : d.status === 'ayrildi' ? '<span class="chip">Ayrıldı</span>' : ''}
      </div>
      ${rows.length ? `<dl class="dmeta">${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>` : ''}
      ${plan ? `<div class="plan-pill">破 ${esc(plan.target)} <span class="mini-bar"><i style="width:${planPct(plan)}%"></i></span> %${planPct(plan)}</div>` : ''}
    </article>`;
  }).join('');
}

function planPct(p) { return p.items.length ? Math.round(p.items.filter(i => i.done).length / p.items.length * 100) : 0; }
function renderPlans() {
  const f = $('#planFilter').value;
  const list = S.plans.filter(p => !f || p.status === f).sort((a, b) => (a.status === 'acik' ? 0 : 1) - (b.status === 'acik' ? 0 : 1) || (b.at || 0) - (a.at || 0));
  const el = $('#planList');
  if (!list.length) {
    el.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>破 · Atılım</b>${S.plans.length ? `Bu filtrede plan yok. Toplam ${S.plans.length} plan var — filtreden “Hepsi”ni seç.` : S.disciples.length ? 'Bir mürit için “＋ Yeni plan” oluştur; gereken iksir ve malzemeleri işaretledikçe hazırlık yüzdesi dolar.' : 'Önce Müritler bölümünden bir mürit ekle.'}</div>`;
    return;
  }
  el.innerHTML = list.map(p => {
    const d = discById(p.discId); const type = d ? d.type : (p.type || 'qi');
    const pct = planPct(p);
    const stCls = p.status === 'basarili' ? ' done-ok' : p.status === 'basarisiz' ? ' done-bad' : '';
    const stChip = p.status === 'basarili' ? '<span class="chip ok">✓ Başarılı</span>' : p.status === 'basarisiz' ? '<span class="chip warn">✕ Başarısız</span>' : '<span class="chip">Hazırlanıyor</span>';
    return `<article class="plan${stCls}" data-plan="${p.id}">
      <div class="plan-head"><h3>${esc(d ? d.name : (p.discName || 'Silinmiş mürit'))}</h3>${stChip}</div>
      <div class="route">${badge(type, p.from || (d ? d.realm : '?'), p.fromSub, true)}<span class="arrow">➜</span>${badge(type, p.target, '', true)}</div>
      ${p.note ? `<p class="plan-note">${esc(p.note)}</p>` : ''}
      <div class="progress"><div class="bar"><i style="width:${pct}%"></i></div><span class="pct">%${pct}</span></div>
      <div class="check-list">${p.items.map(i => `<label class="ci${i.done ? ' done' : ''}"><input type="checkbox" data-act="item" data-id="${i.id}"${i.done ? ' checked' : ''}><span>${esc(i.text)}</span><button type="button" class="x" data-act="delitem" data-id="${i.id}" aria-label="Kaldır">✕</button></label>`).join('') || '<p class="hint">Henüz gereken eklenmedi.</p>'}</div>
      <form class="add-row" data-act="additem"><input maxlength="120" placeholder="İksir / malzeme ekle…" aria-label="Gereken ekle"><button class="btn small">＋</button></form>
      <details class="hist"><summary>Tarihçe (${p.history.length})</summary><ul>${p.history.slice().reverse().map(h => `<li><b>${fmt(h.day)}. gün</b>${esc(h.text)}</li>`).join('')}</ul>
        <form class="add-row" data-act="addhist"><input maxlength="200" placeholder="Not ekle (örn. Qi tükendi, tekrar denenecek)" aria-label="Tarihçeye not"><button class="btn small">＋</button></form></details>
      <div class="plan-actions">
        ${p.status === 'acik' ? `<button class="btn small jade" data-act="success">✓ Atılım başarılı</button><button class="btn small" data-act="fail">✕ Başarısız</button>` : `<button class="btn small" data-act="reopen">↺ Yeniden aç</button>`}
        <span class="spacer"></span><button class="btn small ghost danger" data-act="delplan">Sil</button>
      </div>
    </article>`;
  }).join('');
}

function stance(v) {
  if (v >= 60) return ['Müttefik', '#6fd3a6']; if (v >= 20) return ['Dost', '#9fe0c2'];
  if (v > -20) return ['Tarafsız', '#98a59c']; if (v > -60) return ['Soğuk', '#ffb08a']; return ['Düşman', '#f07a5a'];
}
function renderSect() {
  $('#resList').innerHTML = S.resources.map(r => `<div class="res" data-res="${r.id}"><input value="${esc(r.name)}" data-f="name" maxlength="40" aria-label="Kaynak adı"><input type="number" value="${esc(r.amount)}" data-f="amount" inputmode="numeric" aria-label="${esc(r.name)} miktarı"><button class="x" data-act="delres" aria-label="Sil">✕</button></div>`).join('')
    || '<p class="hint">Kaynak yok.</p>';
  const done = S.todos.filter(t => t.done).length;
  $('#todoCount').textContent = S.todos.length ? `${done}/${S.todos.length} bitti` : '';
  $('#todoList').innerHTML = S.todos.map(t => `<label class="ci${t.done ? ' done' : ''}" data-todo="${t.id}"><input type="checkbox" data-act="todo"${t.done ? ' checked' : ''}><span>${esc(t.text)}</span><button type="button" class="x" data-act="deltodo" aria-label="Sil">✕</button></label>`).join('')
    || '<p class="hint">Yapılacak yok.</p>';
  $('#relList').innerHTML = S.relations.map(r => {
    const v = Math.max(-100, Math.min(100, num(r.value))); const [st, c] = stance(v);
    return `<div class="rel" data-rel="${r.id}"><span class="rn" title="${esc(r.name)}">${esc(r.name)}</span>
      <span class="rv"><span class="stance" style="color:${c}">${st}</span><input type="number" min="-100" max="100" value="${v}" data-f="value" aria-label="${esc(r.name)} Yakınlık"></span>
      <button class="x" data-act="delrel" aria-label="Sil">✕</button>
      <div class="aff"><i style="left:${(v + 100) / 2}%"></i></div>
      <input class="rnote" value="${esc(r.note || '')}" data-f="note" maxlength="200" placeholder="Not (ticaret, düşmanlık, ittifak…)"></div>`;
  }).join('') || '<p class="hint">Henüz tarikat eklenmedi.</p>';
  if (document.activeElement !== $('#sectNotes')) $('#sectNotes').value = S.notes || '';
  const alive = S.disciples.filter(d => (d.status || 'aktif') === 'aktif');
  const top = alive.slice().sort((a, b) => realmIndex(b) - realmIndex(a))[0];
  const open = S.plans.filter(p => p.status === 'acik').length;
  const dead = S.disciples.filter(d => d.status === 'vefat').length;
  $('#sectStats').innerHTML = [
    ['Müritler', alive.length], ['Açık atılım', open], ['En yüksek evre', top ? esc(top.realm) : '—'], ['Vefat', dead]
  ].map(([k, v]) => `<div class="stat"><small>${k}</small><b>${v}</b></div>`).join('');
}

function renderJournal() {
  const ev = T().events;
  const jt = $('#jType'); const prevT = jt.value; jt.innerHTML = opts(ev, prevT || ev[0]);
  const jdSel = $('#jDisc'); const prevD = jdSel.value;
  jdSel.innerHTML = '<option value="">—</option>' + S.disciples.slice().sort((a, b) => a.name.localeCompare(b.name, 'tr')).map(d => `<option value="${d.id}"${d.id === prevD ? ' selected' : ''}>${esc(d.name)}</option>`).join('');
  if (document.activeElement !== $('#jDay')) $('#jDay').value = S.day;
  const jf = $('#jFilter'); const prevF = jf.value;
  jf.innerHTML = '<option value="">Tüm olaylar</option>' + opts(ev, prevF);
  const f = jf.value, q = lower($('#jSearch').value.trim());
  let list = S.journal.filter(j => (!f || j.type === f));
  if (q) list = list.filter(j => lower(j.text + ' ' + j.type + ' ' + (discById(j.discId)?.name || '')).includes(q));
  list.sort((a, b) => b.day - a.day || b.at - a.at);
  const el = $('#jList');
  if (!list.length) { el.innerHTML = `<div class="empty" style="margin-left:-22px"><b>志 · Günlük</b>${S.journal.length ? 'Eşleşen kayıt yok.' : 'Mürit eklediğinde, atılım sonuçlandığında ya da vefat olduğunda buraya otomatik yazılır. Elle de ekleyebilirsin.'}</div>`; return; }
  let html = '', lastDay = null;
  for (const j of list) {
    if (j.day !== lastDay) { html += `<div class="jday">${fmt(j.day)}. gün</div>`; lastDay = j.day; }
    const d = discById(j.discId);
    html += `<div class="jentry" data-j="${j.id}"><span class="etype" style="--ec:${evColor(j.type)}">${esc(j.type)}</span><div class="jt">${esc(j.text)}${d ? `<div class="jd">↳ ${esc(d.name)}</div>` : ''}</div><button class="x" data-act="delj" aria-label="Sil">✕</button></div>`;
  }
  el.innerHTML = html;
}

// ---------- Mürit penceresi ----------
let editingId = null;
function fillRealmSelects(type, realm, sub) {
  $('#dRealm').innerHTML = optsKeep(realmList(type), realm || realmList(type)[0]);
  $('#dSub').innerHTML = optsKeep(T().sub, sub || T().sub[0]);
}
function openDisc(id) {
  editingId = id || null;
  const d = id ? discById(id) : null;
  $('#discDlgLabel').textContent = d ? 'MÜRİT KAYDI' : 'MÜRİT AL';
  $('#dName').value = d?.name || '';
  $('#dGender').value = d?.gender || 'e';
  $('#dStatus').value = d?.status || 'aktif';
  $('#dType').value = d?.type || 'qi';
  $('#dElement').innerHTML = '<option value="">—</option>' + optsKeep(T().elements, d?.element || '');
  if (!d) $('#dElement').value = '';
  fillRealmSelects($('#dType').value, d?.realm, d?.sub);
  $('#dQi').value = d?.maxQi ?? '';
  $('#dRoot').value = d?.root || '';
  $('#dRole').value = d?.role || '';
  $('#dMood').innerHTML = optsKeep(T().moods, d?.mood || T().moods[0]);
  $('#dMoodNote').value = d?.moodNote || '';
  $('#dTalent').value = d?.talent || '';
  $('#dGoals').value = d?.goals || '';
  $('#dJoin').value = d ? (d.joinDay ?? '') : S.day;
  $('#dJournal').checked = true;
  $('#dJournal').nextElementSibling.textContent = d ? 'Evre/durum değişince günlüğe yaz' : 'Günlüğe “Yeni Mürit” olarak yaz';
  $('#dDelete').classList.toggle('hidden', !d);
  $('#dPlan').classList.toggle('hidden', !d);
  const dlg = $('#discDialog'); dlg.returnValue = ''; dlg.showModal();
  if (!d) setTimeout(() => $('#dName').focus(), 30);
}
function saveDiscFromForm() {
  const name = $('#dName').value.trim(); if (!name) return false;
  const vals = {
    name, gender: $('#dGender').value, status: $('#dStatus').value, type: $('#dType').value,
    element: $('#dElement').value, realm: $('#dRealm').value, sub: $('#dSub').value,
    maxQi: $('#dQi').value === '' ? '' : num($('#dQi').value), root: $('#dRoot').value.trim(), role: $('#dRole').value.trim(),
    mood: $('#dMood').value, moodNote: $('#dMoodNote').value.trim(), talent: $('#dTalent').value.trim(), goals: $('#dGoals').value.trim(),
    joinDay: $('#dJoin').value === '' ? '' : num($('#dJoin').value)
  };
  const log = $('#dJournal').checked;
  if (editingId) {
    const d = discById(editingId);
    if (log) {
      if (d.realm !== vals.realm || d.type !== vals.type) addJournal('Atılım', `${name}: ${realmLabel(d)} ➜ ${realmLabel(vals)}`, d.id);
      if (d.status !== 'vefat' && vals.status === 'vefat') addJournal('Ölüm', `${name} vefat etti (${realmLabel(vals)}).`, d.id);
      if (d.status !== 'ayrildi' && vals.status === 'ayrildi') addJournal('Diğer', `${name} tarikattan ayrıldı.`, d.id);
    }
    Object.assign(d, vals);
    toast('Mürit güncellendi');
  } else {
    const d = Object.assign({ id: uid(), at: Date.now() }, vals);
    S.disciples.push(d);
    if (log) addJournal('Yeni Mürit', `${name} tarikata katıldı (${d.type === 'beden' ? 'Beden Gelişimcisi' : 'Qi Gelişimcisi'}, ${realmLabel(d)}).`, d.id, vals.joinDay === '' ? S.day : vals.joinDay);
    toast(name + ' müritlerine katıldı');
  }
  save(); renderAll(); return true;
}

// ---------- Plan ----------
function openPlan(discId) {
  const alive = S.disciples.filter(d => (d.status || 'aktif') === 'aktif');
  if (!alive.length) { toast('Önce bir mürit ekle'); switchTab('muritler'); return; }
  $('#pDisc').innerHTML = alive.map(d => `<option value="${d.id}">${esc(d.name)} — ${esc(realmLabel(d))}</option>`).join('');
  if (discId) $('#pDisc').value = discId;
  fillPlanTarget();
  $('#pItems').value = ''; $('#pNote').value = '';
  const dlg = $('#planDialog'); dlg.returnValue = ''; dlg.showModal();
}
function fillPlanTarget() {
  const d = discById($('#pDisc').value); if (!d) return;
  const list = realmList(d.type); const i = realmIndex(d);
  $('#pTarget').innerHTML = opts(list, list[Math.min(i + 1, list.length - 1)] || list[0]);
}
function createPlan() {
  const d = discById($('#pDisc').value); if (!d) return;
  const items = $('#pItems').value.split('\n').map(s => s.trim()).filter(Boolean).map(text => ({ id: uid(), text, done: false }));
  const p = { id: uid(), discId: d.id, discName: d.name, type: d.type, from: d.realm, fromSub: d.sub, target: $('#pTarget').value, items, note: $('#pNote').value.trim(), status: 'acik', at: Date.now(), history: [{ day: S.day, text: `Plan oluşturuldu: ${realmLabel(d)} ➜ ${$('#pTarget').value}` }] };
  S.plans.push(p); save(); $('#planFilter').value = 'acik'; renderAll(); switchTab('atilim'); toast('Atılım planı oluşturuldu');
}
async function planAction(p, act, target) {
  const d = discById(p.discId);
  if (act === 'item') {
    const it = p.items.find(i => i.id === target.dataset.id); if (!it) return;
    it.done = target.checked;
    p.history.push({ day: S.day, text: (it.done ? '✓ Hazır: ' : '↺ Geri alındı: ') + it.text });
  } else if (act === 'delitem') {
    p.items = p.items.filter(i => i.id !== target.dataset.id);
  } else if (act === 'success') {
    const ok = await ask({ title: 'Atılım başarılı mı?', text: d ? `${d.name} → ${p.target}\nMüridin evresi güncellenecek ve günlüğe yazılacak.` : 'Plan başarılı olarak işaretlenecek.', ok: '✓ Başarılı' });
    if (!ok) return;
    p.status = 'basarili'; p.history.push({ day: S.day, text: `Atılım başarılı ➜ ${p.target}` });
    if (d) { const from = realmLabel(d); d.realm = p.target; d.sub = T().sub.includes('Erken') ? 'Erken' : T().sub[0]; addJournal('Atılım', `${d.name}: ${from} ➜ ${realmLabel(d)} (atılım başarılı)`, d.id); }
    toast('Tebrikler! 破');
  } else if (act === 'fail') {
    const note = await ask({ title: 'Atılım başarısız', text: 'Ne oldu? (isteğe bağlı)', input: '', ok: 'Kaydet', danger: true });
    if (note === null) return;
    p.status = 'basarisiz'; p.history.push({ day: S.day, text: 'Atılım başarısız' + (note ? ': ' + note : '') });
    addJournal('Atılım', `${d ? d.name : p.discName}: ${p.target} atılımı başarısız` + (note ? ' — ' + note : ''), p.discId);
  } else if (act === 'reopen') {
    p.status = 'acik'; p.history.push({ day: S.day, text: 'Plan yeniden açıldı' });
  } else if (act === 'delplan') {
    if (!await ask({ title: 'Plan silinsin mi?', text: 'Bu atılım planı ve tarihçesi silinecek.', ok: 'Sil', danger: true })) return;
    S.plans = S.plans.filter(x => x !== p);
  }
  save(); renderAll();
}

// ---------- Terimler ----------
const lines = v => v.split('\n').map(s => s.trim()).filter(Boolean);
function openTerms() {
  const t = T();
  $('#tQi').value = t.qi.join('\n'); $('#tBody').value = t.body.join('\n'); $('#tSub').value = t.sub.join('\n');
  $('#tEl').value = t.elements.join('\n'); $('#tMood').value = t.moods.join('\n'); $('#tEvents').value = t.events.join('\n');
  const dlg = $('#termsDialog'); dlg.returnValue = ''; dlg.showModal();
}
function saveTerms() {
  const pick = (id, def) => { const l = [...new Set(lines($(id).value))]; return l.length ? l : def.slice(); };
  meta.terms = { qi: pick('#tQi', DEFAULT_TERMS.qi), body: pick('#tBody', DEFAULT_TERMS.body), sub: pick('#tSub', DEFAULT_TERMS.sub), elements: pick('#tEl', DEFAULT_TERMS.elements), moods: pick('#tMood', DEFAULT_TERMS.moods), events: pick('#tEvents', DEFAULT_TERMS.events) };
  saveMeta(); renderAll(); toast('Terimler kaydedildi');
}

// ---------- Tarikat kayıtları ----------
async function switchSect(id) {
  const s = sects.find(x => x.id === id); if (!s) return;
  S = s; meta.activeId = id; saveMeta(); renderAll();
}
async function newSectFlow() {
  const name = await ask({ title: 'Yeni tarikat kaydı', text: 'Tarikatın adı ne?', input: 'Yeni Tarikat', ok: '＋ Oluştur' });
  if (!name) return;
  const s = newSect(name); sects.push(s); await putRec('sects', s); $('#sectDialog').close(); switchSect(s.id); toast(name + ' oluşturuldu');
}

// ---------- Yedek ----------
function backup() {
  const data = { app: 'kultivasyon-takipcisi', version: 1, exportedAt: new Date().toISOString(), terms: meta.terms, activeId: S.id, sects };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  const d = new Date(); const p = n => String(n).padStart(2, '0');
  a.download = `kultivasyon-yedek-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Yedek indirildi');
}
async function importFile(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch { toast('Dosya okunamadı (JSON değil)'); return; }
  const list = Array.isArray(data?.sects) ? data.sects : (data && data.disciples ? [data] : null);
  if (data?.app !== 'kultivasyon-takipcisi' && !list) { toast('Bu bir Kültivasyon Takipçisi yedeği değil'); return; }
  if (!list || !list.length) { toast('Yedekte kayıt yok'); return; }
  const same = list.filter(s => sects.some(x => x.id === s.id)).length;
  const ok = await ask({ title: 'Yedek yüklensin mi?', text: `${list.length} tarikat kaydı bulundu.` + (same ? `\n${same} tanesi buradaki aynı kaydın üstüne yazılacak.` : '') + '\nDiğer kayıtların silinmez.', ok: '↙ Yükle' });
  if (!ok) return;
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue;
    const s = normalizeSect(Object.assign({}, raw, { id: raw.id || uid() }));
    const i = sects.findIndex(x => x.id === s.id); if (i >= 0) sects[i] = s; else sects.push(s);
    await putRec('sects', s);
  }
  if (data.terms && Array.isArray(data.terms.qi)) meta.terms = Object.assign(clone(DEFAULT_TERMS), data.terms);
  const target = list.find(s => s.id === data.activeId) || list[0];
  await switchSect(target.id || sects[sects.length - 1].id);
  toast('Yedek yüklendi');
}

// ---------- Sekmeler ----------
function switchTab(tab) {
  $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  $$('.pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + tab));
  meta.tab = tab; saveMeta();
  window.scrollTo(0, 0);
}
function changeDay(n) { S.day = Math.max(0, num(S.day) + n); save(); renderTop(); renderJournal(); }

// ---------- Olaylar ----------
function bind() {
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) switchTab(b.dataset.tab); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-act="day"]'); if (b) changeDay(num(b.dataset.n)); });
  $('#setDayBtn').onclick = async () => { const v = await ask({ title: 'Oyun günü', text: 'Oyundaki günü yaz:', input: String(S.day), ok: 'Kaydet' }); if (v !== null && v !== '') { S.day = Math.max(0, Math.round(num(v))); save(); renderAll(); } };
  $('#sectSelect').onchange = e => switchSect(e.target.value);
  $('#sectMenuBtn').onclick = () => $('#sectDialog').showModal();
  $('#sectDialog').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  $('#newSectBtn').onclick = newSectFlow;
  $('#renameSectBtn').onclick = async () => { const n = await ask({ title: 'Kaydın adı', input: S.name, ok: 'Kaydet' }); if (n) { S.name = n; save(); renderAll(); $('#sectDialog').close(); } };
  $('#dupSectBtn').onclick = async () => { const c = normalizeSect(Object.assign(clone(S), { id: uid(), name: S.name + ' (kopya)', createdAt: Date.now() })); sects.push(c); await putRec('sects', c); $('#sectDialog').close(); switchSect(c.id); toast('Kayıt çoğaltıldı'); };
  $('#delSectBtn').onclick = async () => {
    const ok = await ask({ title: `“${S.name}” silinsin mi?`, text: `${S.disciples.length} mürit, ${S.plans.length} plan ve ${S.journal.length} günlük kaydı silinecek. Geri alınamaz — önce yedek almak isteyebilirsin.`, ok: 'Kalıcı olarak sil', danger: true });
    if (!ok) return;
    await delRec('sects', S.id); sects = sects.filter(s => s !== S);
    if (!sects.length) { const s = newSect(); sects.push(s); await putRec('sects', s); }
    $('#sectDialog').close(); switchSect(sects[0].id); toast('Kayıt silindi');
  };
  $('#backupBtn').onclick = backup;
  $('#importBtn').onclick = () => $('#importFile').click();
  $('#importFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); };
  $('#termsBtn').onclick = openTerms;
  $('#termsForm').addEventListener('submit', e => { if (e.submitter?.value === 'save') saveTerms(); });
  document.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) c.closest('dialog')?.close('cancel'); });
  $('#tReset').onclick = () => { const t = DEFAULT_TERMS; $('#tQi').value = t.qi.join('\n'); $('#tBody').value = t.body.join('\n'); $('#tSub').value = t.sub.join('\n'); $('#tEl').value = t.elements.join('\n'); $('#tMood').value = t.moods.join('\n'); $('#tEvents').value = t.events.join('\n'); };

  // Müritler
  $('#addDiscBtn').onclick = () => openDisc(null);
  ['#discSearch', '#discType', '#discStatus', '#discSort'].forEach(s => $(s).addEventListener('input', renderDisciples));
  $('#discGrid').addEventListener('click', e => { const c = e.target.closest('[data-disc]'); if (c) openDisc(c.dataset.disc); });
  $('#discGrid').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.disc) { e.preventDefault(); openDisc(e.target.dataset.disc); } });
  $('#dType').onchange = () => fillRealmSelects($('#dType').value);
  $('#discForm').addEventListener('submit', e => { if (e.submitter?.value === 'save' && !saveDiscFromForm()) { e.preventDefault(); $('#dName').focus(); } });
  $('#dDelete').onclick = async () => {
    const d = discById(editingId); if (!d) return;
    const ok = await ask({ title: `${d.name} silinsin mi?`, text: 'Kayıt tamamen silinir. Vefat ettiyse bunun yerine Durum: “Vefat etti” seçebilirsin.', ok: 'Sil', danger: true });
    if (!ok) return;
    S.disciples = S.disciples.filter(x => x !== d); $('#discDialog').close(); save(); renderAll(); toast('Mürit silindi');
  };
  $('#dPlan').onclick = () => { const id = editingId; $('#discDialog').close(); openPlan(id); };

  // Plan
  $('#addPlanBtn').onclick = () => openPlan();
  $('#pDisc').onchange = fillPlanTarget;
  $('#planForm').addEventListener('submit', e => { if (e.submitter?.value === 'save') createPlan(); });
  $('#planFilter').onchange = renderPlans;
  $('#planList').addEventListener('click', e => {
    const b = e.target.closest('button[data-act]'); if (!b) return;
    const p = S.plans.find(x => x.id === b.closest('[data-plan]').dataset.plan); if (p) { e.preventDefault(); planAction(p, b.dataset.act, b); }
  });
  $('#planList').addEventListener('change', e => {
    if (e.target.dataset.act !== 'item') return;
    const p = S.plans.find(x => x.id === e.target.closest('[data-plan]').dataset.plan); if (p) planAction(p, 'item', e.target);
  });
  $('#planList').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target; const inp = f.querySelector('input'); const v = inp.value.trim(); if (!v) return;
    const p = S.plans.find(x => x.id === f.closest('[data-plan]').dataset.plan); if (!p) return;
    if (f.dataset.act === 'additem') p.items.push({ id: uid(), text: v, done: false });
    else { p.history.push({ day: S.day, text: v }); }
    const wasOpen = f.dataset.act === 'addhist';
    save(); renderPlans(); renderDisciples();
    const card = $(`[data-plan="${p.id}"]`);
    if (wasOpen) card.querySelector('details').open = true;
    card.querySelector(`form[data-act="${f.dataset.act}"] input`)?.focus();
  });

  // Tarikat
  $('#resForm').addEventListener('submit', e => { e.preventDefault(); const n = $('#resName').value.trim(); if (!n) return; S.resources.push({ id: uid(), name: n, amount: num($('#resAmt').value) }); $('#resName').value = ''; $('#resAmt').value = ''; save(); renderSect(); $('#resName').focus(); });
  $('#resList').addEventListener('change', e => { const row = e.target.closest('[data-res]'); const r = row && S.resources.find(x => x.id === row.dataset.res); if (!r) return; if (e.target.dataset.f === 'name') r.name = e.target.value.trim() || r.name; else r.amount = num(e.target.value); save(); });
  $('#resList').addEventListener('click', e => { if (e.target.dataset.act !== 'delres') return; const id = e.target.closest('[data-res]').dataset.res; S.resources = S.resources.filter(x => x.id !== id); save(); renderSect(); });
  $('#todoForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#todoText').value.trim(); if (!v) return; S.todos.push({ id: uid(), text: v, done: false, day: S.day }); $('#todoText').value = ''; save(); renderSect(); $('#todoText').focus(); });
  $('#todoList').addEventListener('change', e => { const row = e.target.closest('[data-todo]'); const t = row && S.todos.find(x => x.id === row.dataset.todo); if (t) { t.done = e.target.checked; save(); renderSect(); } });
  $('#todoList').addEventListener('click', e => { if (e.target.dataset.act !== 'deltodo') return; e.preventDefault(); const id = e.target.closest('[data-todo]').dataset.todo; S.todos = S.todos.filter(x => x.id !== id); save(); renderSect(); });
  $('#clearDoneBtn').onclick = () => { const n = S.todos.filter(t => t.done).length; if (!n) return toast('Biten iş yok'); S.todos = S.todos.filter(t => !t.done); save(); renderSect(); toast(n + ' biten iş temizlendi'); };
  $('#relForm').addEventListener('submit', e => { e.preventDefault(); const n = $('#relName').value.trim(); if (!n) return; S.relations.push({ id: uid(), name: n, value: Math.max(-100, Math.min(100, num($('#relVal').value))), note: '' }); $('#relName').value = ''; $('#relVal').value = ''; save(); renderSect(); });
  $('#relList').addEventListener('change', e => { const row = e.target.closest('[data-rel]'); const r = row && S.relations.find(x => x.id === row.dataset.rel); if (!r) return; if (e.target.dataset.f === 'value') { r.value = Math.max(-100, Math.min(100, num(e.target.value))); save(); renderSect(); } else { r.note = e.target.value.trim(); save(); } });
  $('#relList').addEventListener('click', async e => { if (e.target.dataset.act !== 'delrel') return; const id = e.target.closest('[data-rel]').dataset.rel; const r = S.relations.find(x => x.id === id); if (await ask({ title: `${r.name} silinsin mi?`, ok: 'Sil', danger: true })) { S.relations = S.relations.filter(x => x.id !== id); save(); renderSect(); } });
  $('#sectNotes').addEventListener('input', e => { S.notes = e.target.value; save(); });

  // Günlük
  $('#jForm').addEventListener('submit', e => { e.preventDefault(); const t = $('#jText').value.trim(); if (!t) { $('#jText').focus(); return; } addJournal($('#jType').value, t, $('#jDisc').value, $('#jDay').value === '' ? S.day : Math.max(0, num($('#jDay').value))); $('#jText').value = ''; save(); renderJournal(); toast('Günlüğe yazıldı'); });
  $('#jFilter').onchange = renderJournal; $('#jSearch').addEventListener('input', renderJournal);
  $('#jList').addEventListener('click', async e => { if (e.target.dataset.act !== 'delj') return; const id = e.target.closest('[data-j]').dataset.j; if (await ask({ title: 'Kayıt silinsin mi?', ok: 'Sil', danger: true })) { S.journal = S.journal.filter(x => x.id !== id); save(); renderJournal(); } });

  // Kısayollar: Alt+→ / Alt+← gün değiştir
  document.addEventListener('keydown', e => {
    if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); changeDay(e.key === 'ArrowRight' ? 1 : -1); }
  });
}

// ---------- Başlat ----------
async function init() {
  bind();
  try { db = await openDB(); } catch (e) { db = null; }
  try {
    const m = (await getAll('meta')) || [];
    const mm = m.find(x => x.key === 'main');
    if (mm) meta = Object.assign(meta, mm, { terms: Object.assign(clone(DEFAULT_TERMS), mm.terms || {}) });
    sects = ((await getAll('sects')) || []).map(normalizeSect);
  } catch (e) { sects = []; }
  if (!sects.length) { const s = newSect('Tarikatım'); sects.push(s); await putRec('sects', s).catch(() => {}); }
  S = sects.find(s => s.id === meta.activeId) || sects[0];
  meta.activeId = S.id;
  renderAll();
  switchTab(['muritler', 'atilim', 'tarikat', 'gunluk'].includes(meta.tab) ? meta.tab : 'muritler');
  setStatus(db ? '✓ Hazır' : 'Kayıt kapalı (geçici)', db ? 'ok' : 'err');
  if (!db) toast('Tarayıcı kaydı açılamadı; çıkmadan önce yedek al.');
}
init();
})();
