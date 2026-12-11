/* NPC ve Dünya Üretici — arayüz, koleksiyon, aktarım, yedek. */
(function () {
'use strict';
const D = window.NPCDATA, G = window.NPCGEN, A = window.NPCART, TYPES = G.TYPES;
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const newSeed = () => (Math.random() * 2147483647) | 1;
const low = s => String(s || '').toLocaleLowerCase('tr');
const norm = s => low(s).replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/[^a-z0-9]/g, '');
const TYPE_KEYS = Object.keys(TYPES);
const toneName = id => { const t = D.TONES.find(x => x.id === id); return t ? t.ad : id; };
const toneIc = id => { const t = D.TONES.find(x => x.id === id); return t ? t.ic : ''; };
const gorunur = k => !TYPES[k].tone || TYPES[k].tone === S.tone; // evrene özel üreticiler sadece kendi evreninde
const PAGES = () => TYPE_KEYS.filter(gorunur).map(k => ({ id: k, ozel: !!TYPES[k].tone, ic: TYPES[k].ic, ad: k === 'han' ? 'Han' : k === 'soylenti' ? 'Söylenti' : k === 'olay' ? 'Olay' : TYPES[k].ad }))
  .concat([{ id: 'koleksiyon', ic: '📚', ad: 'Koleksiyon' }, { id: 'aktarim', ic: '🔁', ad: 'Aktarım' }]);
const TAGLINES = { klasik: 'Masana tek tıkla hayat ver.', karanlik: 'Her gölgenin bir adı var.', dogu: 'Bin müridin bin hikâyesi.', bilimkurgu: 'Her istasyonda bir yabancı.',
  murim: 'Her kılıcın bir tarikatı var.', onepiece: 'Her adada yeni bir tayfa.', dragonball: 'Güç seviyesi: ölçülemiyor!',
  jojo: 'Her yabancının bir Stand\'ı olabilir. ゴゴゴ', senaryo: 'Bir sonraki senaryo başlıyor.', cyberpunk: 'Neonun altında her yüz bir iş.' };

/* ---------------- Depolama (IndexedDB) ---------------- */
const DB = {
  db: null, ok: false,
  open() {
    return new Promise(res => {
      try {
        const q = indexedDB.open('npc-dunya-uretici', 1);
        q.onupgradeneeded = () => { const d = q.result; if (!d.objectStoreNames.contains('kayit')) d.createObjectStore('kayit', { keyPath: 'id' }); if (!d.objectStoreNames.contains('ayar')) d.createObjectStore('ayar'); };
        q.onsuccess = () => { this.db = q.result; this.ok = true; res(true); };
        q.onerror = () => res(false); q.onblocked = () => res(false);
      } catch (e) { res(false); }
    });
  },
  run(store, mode, fn) {
    if (!this.ok) return Promise.resolve(null);
    return new Promise((res, rej) => { try { const t = this.db.transaction(store, mode); const r = fn(t.objectStore(store)); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); } catch (e) { rej(e); } });
  },
  all() { return this.run('kayit', 'readonly', s => s.getAll()); },
  put(rec) { return this.run('kayit', 'readwrite', s => s.put(rec)); },
  putMany(list) { return this.run('kayit', 'readwrite', s => { list.forEach(r => s.put(r)); }); },
  del(id) { return this.run('kayit', 'readwrite', s => s.delete(id)); },
  get(k) { return this.run('ayar', 'readonly', s => s.get(k)); },
  set(k, v) { return this.run('ayar', 'readwrite', s => s.put(v, k)); }
};

/* ---------------- Durum ---------------- */
const S = {
  tone: 'klasik', dm: true, page: 'npc', opts: {}, locks: {}, cur: {}, hist: {}, zmName: '', zmSel: [], zmSecret: false, zmDup: 'koru',
  coll: { q: '', type: '', fav: false, tag: '', sort: 'yeni' }
};
TYPE_KEYS.forEach(k => { S.opts[k] = {}; S.locks[k] = []; S.hist[k] = []; });
let ITEMS = [];
let zmExisting = null; // {name, npc:[...]}
let saveT = null;
function saveState() { clearTimeout(saveT); saveT = setTimeout(() => { DB.set('durum', JSON.parse(JSON.stringify(S))).catch(() => { }); }, 300); }

function makeRec(type, prev) {
  const locks = new Set(S.locks[type]);
  const base = prev && prev.tone === S.tone ? prev.f : (prev ? prev.f : null);
  const f = G.generate(type, S.tone, S.opts[type], locks.size ? base : null, locks);
  return { id: null, type, tone: S.tone, seed: newSeed(), f, tags: prev && locks.size ? (prev.tags || []).slice() : [], fav: false, note: '', created: 0, updated: 0 };
}
function title(rec) { const d = TYPES[rec.type]; return String(rec.f[d.title] || '(adsız)'); }
function subOf(rec) { try { return TYPES[rec.type].sub(rec.f) || ''; } catch (e) { return ''; } }

/* ---------------- Yardımcılar ---------------- */
let toastT = null;
function toast(msg, kind) { const t = $('toast'); t.textContent = msg; t.className = 'toast show ' + (kind || ''); clearTimeout(toastT); toastT = setTimeout(() => t.className = 'toast', 2600); }
function copy(text, msg) {
  const ok = () => toast(msg || '📋 Kopyalandı');
  const fb = () => { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Kopyalanamadı; metni elle seç', 'bad'); } ta.remove(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fb); else fb();
}
async function pasteInto(id) { try { const t = await navigator.clipboard.readText(); if (t) { $(id).value = t; $(id).dispatchEvent(new Event('input', { bubbles: true })); toast('📋 Yapıştırıldı'); } } catch (e) { toast('Panoya erişilemedi; kutuya basılı tutup Yapıştır de'); $(id).focus(); } }
function parseLoose(t) {
  t = String(t || '').trim(); const a = t.search(/[\[{]/); if (a < 0) throw new Error('json yok');
  const open = t[a], close = open === '[' ? ']' : '}'; const b = t.lastIndexOf(close); if (b <= a) throw new Error('json yok');
  return JSON.parse(t.slice(a, b + 1));
}
function download(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

/* ---------------- Metin / JSON dışa aktarım ---------------- */
// Sırlar gizliyken sırlar kopyaya hiç girmez; sırrı DM (Claude) uydurur
function dmNote(rec) {
  const g = S.dm ? [] : TYPES[rec.type].fields.filter(fd => fd.dm);
  return g.length ? '🔒 DM için: ' + g.map(fd => fd.l).join(', ') + ' oyuncudan gizli. Bunu sen belirle ve oyuncuya söyleme; oyunda keşfedilsin.' : '';
}
function recText(rec) {
  const d = TYPES[rec.type], f = rec.f; const out = [`### ${d.ic} ${d.ad}: ${title(rec)}`, `Evren: ${toneName(rec.tone)}`];
  for (const fd of d.fields) {
    if (fd.k === d.title || fd.pair || (fd.dm && !S.dm)) continue;
    const v = f[fd.k]; if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
    const lab = fd.l + (fd.dm ? " (DM'e özel)" : '');
    if (Array.isArray(v)) {
      out.push(lab + ':');
      const pair = d.fields.find(x => x.pair === fd.k);
      v.forEach((x, i) => out.push((fd.table ? (i + 1) + '. ' : '- ') + x + (pair && S.dm && f[pair.k] && f[pair.k][i] ? ' [' + f[pair.k][i] + ']' : '')));
    } else out.push(lab + ': ' + v);
  }
  if (rec.tags && rec.tags.length) out.push('Etiketler: ' + rec.tags.join(', '));
  if (rec.note) out.push('Not: ' + rec.note);
  const dn = dmNote(rec); if (dn) out.push(dn);
  return out.join('\n');
}
function recJson(rec) {
  const o = { tur: rec.type, evren: rec.tone }; const cak = TYPES[rec.type].tone;
  TYPES[rec.type].fields.forEach(fd => { if (fd.dm && !S.dm) return; if (rec.f[fd.k] != null) o[cak && o[fd.k] != null ? fd.k + '2' : fd.k] = rec.f[fd.k]; });
  if (rec.tags && rec.tags.length) o.etiketler = rec.tags;
  if (rec.note) o.not = rec.note;
  if (rec.fav) o.favori = true;
  const dn = dmNote(rec); if (dn) o.dmNotu = dn;
  return o;
}
const jsonPack = recs => JSON.stringify({ app: 'npc-dunya', v: 1, kayitlar: recs.map(recJson) }, null, 1);
const textPack = recs => (recs.length > 1 ? 'Masam için hazırladığım kayıtlar (' + recs.length + '):\n\n' : '') + recs.map(recText).join('\n\n');

/* ---------------- Claude'dan içe aktarım ---------------- */
const TYPE_ALIAS = { npc: 'npc', karakter: 'npc', kisi: 'npc', yer: 'yer', yerlesim: 'yer', kasaba: 'yer', koy: 'yer', sehir: 'yer', han: 'han', meyhane: 'han', taverna: 'han', dukkan: 'dukkan', magaza: 'dukkan', soylenti: 'soylenti', ganimet: 'ganimet', hazine: 'ganimet', olay: 'olay', karsilasma: 'olay' };
const FIELD_ALIAS = {
  npc: { isim: 'ad', name: 'ad', race: 'irk', rol: 'meslek', job: 'meslek', occupation: 'meslek', age: 'yas', gender: 'cinsiyet', gorunum: 'gorunus', appearance: 'gorunus', personality: 'kisilik', karakter: 'kisilik', ses: 'konusma', voice: 'konusma', il: 'tavir', iliski: 'tavir', attitude: 'tavir', amac: 'istek', desire: 'istek', fear: 'korku', secret: 'sir', hook: 'kanca', guc: 'guc', yetenek: 'guc', power: 'guc', ability: 'guc', stand: 'guc' },
  yer: { isim: 'ad', name: 'ad', buyukluk: 'tur', yonetici: 'yonetim', problem: 'sorun', mekanlar: 'yerler', kisiler: 'kisiler', npcler: 'kisiler' },
  han: { isim: 'ad', name: 'ad', sahip: 'sahibi', yemekler: 'menu', icecekler: 'icecek', odalar: 'oda', mudavimler: 'mudavim' },
  dukkan: { isim: 'ad', name: 'ad', sahip: 'sahibi', esyalar: 'mallar', urunler: 'mallar', tuhaflik: 'tuhaf' },
  soylenti: { soylentiler: 'liste', gercekler: 'gercek' },
  ganimet: { esya: 'esyalar', tas: 'taslar' },
  olay: { aciklama: 'olay', karsilasma: 'olay' }
};
function importObj(o) {
  if (!o || typeof o !== 'object') return null;
  const nk = {}; Object.keys(o).forEach(k => nk[norm(k)] = o[k]);
  const ozelTur = TYPE_KEYS.find(k => TYPES[k].tone && norm(k) === norm(nk.tur || nk.type || nk.tip || ''));
  const type = ozelTur || TYPE_ALIAS[norm(nk.tur || nk.type || nk.tip || '')] || 'npc';
  const d = TYPES[type]; const al = FIELD_ALIAS[type] || {};
  const f = {};
  Object.keys(nk).forEach(k => { if (ozelTur && k === 'tur') return; const k2 = ozelTur ? k.replace(/2$/, '') : k; const tk = d.fields.some(x => x.k === k) ? k : ozelTur && d.fields.some(x => x.k === k2) ? k2 : al[k]; if (tk && f[tk] == null) f[tk] = nk[k]; });
  d.fields.forEach(fd => {
    let v = f[fd.k]; if (v == null) return;
    if (fd.list) { if (!Array.isArray(v)) v = String(v).split(/\n|;/).map(x => x.replace(/^\s*[-•*\d.]+\s*/, '').trim()).filter(Boolean); else v = v.map(x => typeof x === 'object' ? Object.values(x).join(' — ') : String(x)); }
    else if (Array.isArray(v)) v = v.join(', '); else if (typeof v === 'object') v = Object.values(v).join(', '); else v = String(v);
    f[fd.k] = v;
  });
  if (!f[d.title]) return null;
  let tags = nk.etiketler || nk.tags || nk.etiket || [];
  if (!Array.isArray(tags)) tags = String(tags).split(',');
  tags = tags.map(x => String(x).trim()).filter(Boolean);
  if (!tags.includes('claude')) tags.push('claude');
  const tone = TYPES[type].tone ? TYPES[type].tone : D.TONES.some(t => t.id === nk.evren) ? nk.evren : D.TONES.some(t => t.id === nk.ton) ? nk.ton : S.tone;
  const note = nk.not ? String(nk.not) : nk.note ? String(nk.note) : '';
  const now = Date.now();
  return { id: uid(), type, tone, seed: newSeed(), f, tags, fav: !!nk.favori, note, created: now, updated: now };
}
function importText(t) {
  const o = parseLoose(t);
  let list;
  if (Array.isArray(o)) list = o;
  else if (o.app === 'zar-masasi' && o.kampanya) list = ((o.kampanya.notes || {}).npc || []);
  else list = o.kayitlar || o.npcler || o.npc || o.items || o.liste || (o.ad || o.isim || o.name ? [o] : []);
  if (!Array.isArray(list)) list = [list];
  return list.map(importObj).filter(Boolean);
}
const CLAUDE_PROMPT = `Bana DnD masam için 5 NPC üret (istersen sayıyı/konuyu değiştir).
Cevabının sonunda SADECE şu biçimde tek bir JSON kod bloğu ver, alan adlarını değiştirme:
\`\`\`json
{"app":"npc-dunya","v":1,"kayitlar":[
 {"tur":"npc","evren":"klasik","ad":"","cinsiyet":"Kadın","irk":"","meslek":"","guc":"","yas":"Yetişkin (34)","gorunus":"","kisilik":"","konusma":"","tavir":"","istek":"","korku":"","sir":"","kanca":"","etiketler":["kasaba"]}
]}
\`\`\`
- "evren" şunlardan biri: ${D.TONES.map(t => t.id + ' (' + t.ad + ')').join(', ')}.
- "guc" o evrene uygun güç/yetenek (şeytan meyvesi, Stand, ki tekniği, implant, dövüş tekniği, büyü...). Kanon karakter kullanma; özgün kişiler üret.
- "sir" yalnızca DM'in bilmesi gereken gizli bilgidir.
- İstersen başka türler de ekleyebilirsin: "tur":"yer" (ad, tur, yonetim, ozellik, sorun, atmosfer, yerler[], kisiler[], soylenti, sir), "tur":"han" (ad, sahibi, atmosfer, menu[], icecek[], oda[], mudavim[], olay, sir), "tur":"dukkan" (ad, tur, sahibi, tuhaf, pazarlik, mallar[], sir).`;

/* ---------------- Zar Masası aktarımı ---------------- */
function toZm(rec, secret) {
  const f = rec.f;
  const parts = [['Güç', f.guc], ['Yaş', f.yas], ['Görünüş', f.gorunus], ['Kişilik', f.kisilik], ['Konuşma', f.konusma], ['İstek', f.istek], ['Korku', f.korku], ['Kanca', f.kanca]];
  if (secret) parts.push(['SIR (DM)', f.sir]);
  if (rec.note) parts.push(['Not', rec.note]);
  return { ad: String(f.ad || ''), rol: [f.irk, f.meslek].filter(Boolean).join(' '), il: String(f.tavir || ''), not: parts.filter(x => x[1]).map(x => x[0] + ': ' + String(x[1]).replace(/\.$/, '')).join(' · ') };
}
function buildZm() {
  const name = ($('zmName').value || '').trim();
  const recs = ITEMS.filter(r => r.type === 'npc' && S.zmSel.includes(r.id));
  const list = zmExisting ? zmExisting.npc.map(x => ({ ad: String(x.ad || ''), rol: String(x.rol || ''), il: String(x.il || ''), not: String(x.not || '') })) : [];
  let added = 0, updated = 0, skipped = 0;
  recs.forEach(r => {
    const o = toZm(r, S.zmSecret); const i = list.findIndex(x => norm(x.ad) === norm(o.ad));
    if (i < 0) { list.push(o); added++; }
    else if (S.zmDup === 'guncelle') { list[i] = o; updated++; } else skipped++;
  });
  return { code: { app: 'zar-masasi', tur: 'kampanya', v: 1, kampanya: { name, notes: { npc: list } } }, added, updated, skipped, kept: zmExisting ? zmExisting.npc.length : 0, total: list.length };
}

/* ---------------- Görünüm: ortak parçalar ---------------- */
function ce(attrs) { return `contenteditable="plaintext-only" spellcheck="false" ${attrs}`; }
function fieldHTML(rec, fd, mode) {
  const v = rec.f[fd.k]; const locked = mode === 'gen' && S.locks[rec.type].includes(fd.k);
  const lockB = mode === 'gen' ? `<button type="button" class="ic lock ${locked ? 'on' : ''}" data-act="lock" data-k="${fd.k}" title="${locked ? 'Kilidi aç' : 'Kilitle: yeniden üretimde değişmesin'}" aria-pressed="${locked}">${locked ? '🔒' : '🔓'}</button>` : '';
  const extra = fd.table ? `<button type="button" class="ic" data-act="reroll" data-k="gercek" title="Sadece gerçekleri yeniden üret">🎭</button>` : '';
  let body;
  if (fd.table) {
    const pair = TYPES[rec.type].fields.find(x => x.pair === fd.k); const tv = pair ? (rec.f[pair.k] || []) : [];
    body = `<ol class="rtable">${(v || []).map((x, i) => `<li data-row="${i}"><span class="dnum">${i + 1}</span><span class="rtxt" ${ce(`data-k="${fd.k}" data-i="${i}"`)}>${esc(x)}</span>${pair ? `<span class="truth dmi ${/yalan|tuzak/i.test(tv[i] || '') ? 'f' : /yarı|abart/i.test(tv[i] || '') ? 'h' : 't'}" ${ce(`data-k="${pair.k}" data-i="${i}"`)}>${esc(tv[i] || '')}</span>` : ''}</li>`).join('')}</ol>`;
  } else if (fd.list) body = `<ul class="val list">${(v || []).map((x, i) => `<li ${ce(`data-k="${fd.k}" data-i="${i}"`)}>${esc(x)}</li>`).join('')}</ul>`;
  else body = `<div class="val" ${ce(`data-k="${fd.k}"`)}>${esc(v)}</div>`;
  return `<section class="fld ${fd.dm ? 'dm' : ''} ${fd.list || /kanca|olay/.test(fd.k) ? 'wide' : ''} ${locked ? 'locked' : ''}">
<header><span class="lab">${esc(fd.l)}${fd.dm ? ' <em>DM</em>' : ''}</span><span class="fx">${extra}${lockB}<button type="button" class="ic" data-act="reroll" data-k="${fd.k}" title="Bu alanı yeniden üret">🎲</button></span></header>
${body}<div class="dm-cover">🔒 DM'e özel — <b>👁</b> ile göster</div></section>`;
}
function tagsHTML(rec) {
  return `<div class="tagedit">${(rec.tags || []).map((t, i) => `<span class="tag">#${esc(t)}<button type="button" data-act="untag" data-i="${i}" aria-label="Etiketi kaldır">×</button></span>`).join('')}<input class="taginput" data-role="tag" placeholder="+ etiket (Enter)" maxlength="30"></div>`;
}
function recHTML(rec, mode) {
  const d = TYPES[rec.type]; const tf = d.fields.find(x => x.k === d.title);
  const locked = mode === 'gen' && S.locks[rec.type].includes(d.title);
  const saved = !!rec.id; const dirty = rec._dirty;
  const actions = mode === 'gen'
    ? `<button type="button" class="btn ${saved && !dirty ? 'ok' : 'primary'}" data-act="save">${saved ? (dirty ? '💾 Güncelle' : '✓ Kaydedildi') : '💾 Kaydet'}</button>`
    : `<button type="button" class="btn ${rec.fav ? 'gold' : ''}" data-act="favd" aria-pressed="${!!rec.fav}">${rec.fav ? '★ Favori' : '☆ Favori'}</button>`;
  const tools = `<button type="button" class="btn ghost" data-act="ctext" title="Claude için düz metin kopyala">📋 Metin</button><button type="button" class="btn ghost" data-act="cjson" title="Claude için JSON kopyala">{ } JSON</button>`
    + (rec.type === 'soylenti' ? `<button type="button" class="btn ghost" data-act="rollrumor">🎲 Zar at</button>` : '')
    + (mode === 'detail' ? `<button type="button" class="btn ghost" data-act="togen" title="Üreticiye taşı: kilitleyip bazı alanları yeniden üretebilirsin">🎛 Üreticide aç</button><button type="button" class="btn ghost danger" data-act="del">🗑 Sil</button>` : '');
  return `<article class="rec" data-mode="${mode}">
<div class="rec-head">
  <button type="button" class="art" data-act="newart" title="${rec.type === 'npc' ? 'Yeni portre' : 'Yeni arma'} çiz">${A.art(rec)}<span class="art-hint">🖌</span></button>
  <div class="rec-title">
    <div class="kicker">${d.ic} ${esc(d.ad)} · ${toneIc(rec.tone)} ${esc(toneName(rec.tone))}</div>
    <div class="ttl-row"><h2 class="ttl" ${ce(`data-k="${d.title}"`)}>${esc(rec.f[d.title] || '')}</h2>
      <span class="fx">${mode === 'gen' ? `<button type="button" class="ic lock ${locked ? 'on' : ''}" data-act="lock" data-k="${d.title}" title="Kilitle" aria-pressed="${locked}">${locked ? '🔒' : '🔓'}</button>` : ''}<button type="button" class="ic" data-act="reroll" data-k="${d.title}" title="Yeniden üret">🎲</button></span></div>
    <p class="sub">${esc(subOf(rec))}</p>
    <div class="rec-actions">${actions}${tools}</div>
    ${tagsHTML(rec)}
  </div>
</div>
<div class="fields">${d.fields.filter(x => x !== tf && !x.pair).map(fd => fieldHTML(rec, fd, mode)).join('')}</div>
${mode === 'detail' ? `<label class="note"><span class="lab">📝 Notların</span><textarea data-role="note" rows="3" placeholder="Oyunda olanlar, bağlantılar…">${esc(rec.note || '')}</textarea></label>` : ''}
</article>`;
}

/* ---------------- Sayfalar ---------------- */
function renderTabs() {
  $('tabs').innerHTML = PAGES().map(p => `<button type="button" ${p.ozel ? 'class="ozel"' : ''} data-act="page" data-page="${p.id}" ${S.page === p.id ? 'aria-current="page"' : ''}>${p.ic} <span>${esc(p.ad)}</span>${p.id === 'koleksiyon' ? `<b class="count">${ITEMS.length}</b>` : ''}</button>`).join('');
  const tb = $('tabs'), cur = tb.querySelector('[aria-current]');
  if (cur) { const l = cur.offsetLeft - tb.offsetLeft, r = l + cur.offsetWidth; if (l < tb.scrollLeft) tb.scrollLeft = l - 8; else if (r > tb.scrollLeft + tb.clientWidth) tb.scrollLeft = r - tb.clientWidth + 8; }
}
function render() {
  document.body.dataset.tone = S.tone;
  document.body.classList.toggle('dm-off', !S.dm);
  $('dmBtn').setAttribute('aria-pressed', S.dm); $('dmBtn').innerHTML = (S.dm ? '👁' : '🙈') + ` <span class="lbl">${S.dm ? 'Sırlar açık' : 'Sırlar gizli'}</span>`;
  $('tagline').textContent = TAGLINES[S.tone] || '';
  renderTabs();
  if (TYPES[S.page]) renderGen(S.page); else if (S.page === 'koleksiyon') renderColl(); else renderAktarim();
}
function renderGen(type) {
  const d = TYPES[type];
  if (!S.cur[type]) { S.cur[type] = makeRec(type); pushHist(type); }
  const rec = S.cur[type];
  const opts = d.opts.map(o => { const ch = o.ch(S.tone); const val = S.opts[type][o.k] || ''; return `<label class="opt"><span>${esc(o.l)}</span><select data-role="opt" data-k="${o.k}">${o.def ? '' : '<option value="">🎲 Rastgele</option>'}${ch.map(c => `<option ${c === val ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`; }).join('');
  const nl = S.locks[type].length;
  const hist = S.hist[type].filter(h => h !== rec);
  $('view').innerHTML = `<section class="gen">
<div class="genbar">
  <div class="opts">${opts}<label class="opt"><span>Evren</span><select data-role="tone2">${D.TONES.map(t => `<option value="${t.id}" ${t.id === S.tone ? 'selected' : ''}>${t.ic} ${esc(t.ad)}</option>`).join('')}</select></label></div>
  <div class="genbtns">${nl ? `<button type="button" class="btn ghost" data-act="unlock">🔓 Kilitleri aç (${nl})</button>` : ''}<button type="button" class="btn primary big" data-act="gen">🎲 Yeni ${esc(type === 'han' ? 'han' : type === 'soylenti' ? 'tablo' : type === 'olay' ? 'olay' : type === 'npc' ? 'NPC' : d.tone ? d.ad : d.ad.toLocaleLowerCase('tr'))}</button></div>
</div>
${nl ? `<p class="hint">🔒 Kilitli alanlar (${S.locks[type].map(k => esc(d.fields.find(x => x.k === k).l)).join(', ')}) yeni üretimde aynı kalır.</p>` : `<p class="hint">İpucu: bir alanın 🔓 simgesine basarak kilitle, sonra <b>Yeni</b>'ye bas; kilitli alanlar sabit kalır. Metinlere tıklayıp düzenleyebilirsin.</p>`}
<div id="recBox">${recHTML(rec, 'gen')}</div>
${hist.length ? `<div class="history"><span class="lab">Son üretilenler</span><div class="hchips">${hist.map(h => `<button type="button" class="hchip" data-act="hist" data-i="${S.hist[type].indexOf(h)}"><span class="mini">${A.art(h)}</span>${esc(title(h))}</button>`).join('')}</div></div>` : ''}
</section>`;
}
function pushHist(type) { const h = S.hist[type]; const rec = S.cur[type]; const i = h.indexOf(rec); if (i >= 0) h.splice(i, 1); h.unshift(rec); if (h.length > 10) h.length = 10; }
function refreshRec(type) { const box = $('recBox'); if (box) box.innerHTML = recHTML(S.cur[type], 'gen'); }

function filtered() {
  const c = S.coll; const q = norm(c.q);
  let list = ITEMS.filter(r => (!c.type || r.type === c.type) && (!c.fav || r.fav) && (!c.tag || (r.tags || []).includes(c.tag)) &&
    (!q || norm(title(r) + ' ' + Object.values(r.f).flat().join(' ') + ' ' + (r.tags || []).join(' ') + ' ' + (r.note || '')).includes(q)));
  if (c.sort === 'eski') list.sort((a, b) => a.created - b.created);
  else if (c.sort === 'az') list.sort((a, b) => title(a).localeCompare(title(b), 'tr'));
  else list.sort((a, b) => (b.updated || b.created) - (a.updated || a.created));
  return list;
}
function cardHTML(r) {
  return `<div class="card" role="button" tabindex="0" data-act="open" data-id="${r.id}">
<div class="card-art">${A.art(r)}</div>
<div class="card-body"><div class="kicker">${TYPES[r.type].ic} ${esc(TYPES[r.type].ad)} · ${toneIc(r.tone)}</div><h3>${esc(title(r))}</h3><p>${esc(subOf(r))}</p>
${(r.tags || []).length ? `<div class="ctags">${r.tags.slice(0, 4).map(t => '#' + esc(t)).join(' ')}</div>` : ''}</div>
<button type="button" class="fav ${r.fav ? 'on' : ''}" data-act="fav" data-id="${r.id}" aria-label="Favori" aria-pressed="${!!r.fav}">${r.fav ? '★' : '☆'}</button></div>`;
}
function renderColl() {
  const c = S.coll; const tags = [...new Set(ITEMS.flatMap(r => r.tags || []))].sort((a, b) => a.localeCompare(b, 'tr'));
  $('view').innerHTML = `<section class="coll">
<div class="collbar">
  <input type="search" id="collQ" placeholder="🔎 Ara: isim, etiket, kelime…" value="${esc(c.q)}">
  <select data-role="ctype"><option value="">Tüm türler</option>${TYPE_KEYS.filter(k => !TYPES[k].tone || ITEMS.some(r => r.type === k)).map(k => `<option value="${k}" ${c.type === k ? 'selected' : ''}>${TYPES[k].ic} ${esc(TYPES[k].ad)}</option>`).join('')}</select>
  <select data-role="csort"><option value="yeni" ${c.sort === 'yeni' ? 'selected' : ''}>En yeni</option><option value="eski" ${c.sort === 'eski' ? 'selected' : ''}>En eski</option><option value="az" ${c.sort === 'az' ? 'selected' : ''}>A → Z</option></select>
  <button type="button" class="btn ${c.fav ? 'gold' : ''}" data-act="cfav" aria-pressed="${c.fav}">${c.fav ? '★' : '☆'} Favoriler</button>
</div>
${tags.length ? `<div class="tagbar">${['', ...tags].map(t => `<button type="button" class="chip ${c.tag === t ? 'on' : ''}" data-act="ctag" data-tag="${esc(t)}">${t ? '#' + esc(t) : 'Tüm etiketler'}</button>`).join('')}</div>` : ''}
<div class="collinfo"><span id="collCount"></span><span class="sp"></span><button type="button" class="btn ghost" data-act="copyvis" data-f="text">📋 Görünenleri kopyala</button><button type="button" class="btn ghost" data-act="copyvis" data-f="json">{ } JSON</button></div>
<div class="grid" id="grid"></div>
</section>`;
  renderGrid();
}
function renderGrid() {
  const list = filtered(); const g = $('grid'); if (!g) return;
  $('collCount').textContent = list.length + ' kayıt' + (list.length !== ITEMS.length ? ' (toplam ' + ITEMS.length + ')' : '');
  g.innerHTML = list.length ? list.map(cardHTML).join('') : `<div class="empty">${ITEMS.length ? 'Bu filtreye uyan kayıt yok.' : '📚 Koleksiyonun boş.<br>Bir üreticide <b>💾 Kaydet</b>\'e bas ya da Aktarım\'dan Claude\'un verdiği kodu yapıştır.'}</div>`;
}
function renderAktarim() {
  const npcs = ITEMS.filter(r => r.type === 'npc').sort((a, b) => title(a).localeCompare(title(b), 'tr'));
  S.zmSel = S.zmSel.filter(id => npcs.some(r => r.id === id));
  $('view').innerHTML = `<section class="aktarim">
<div class="panel">
  <h2>🤖 Claude için kopyala</h2>
  <p class="muted">Kayıtlarını Claude'a yapıştırıp "bu NPC'leri hikâyeye kat" diyebilirsin. Tek bir kaydı kopyalamak için kaydın üstündeki <b>📋 Metin</b> / <b>{ } JSON</b> düğmelerini kullan.</p>
  <div class="row wrap"><select id="cpWhich"><option value="all">Tüm koleksiyon (${ITEMS.length})</option><option value="fav">Sadece favoriler (${ITEMS.filter(r => r.fav).length})</option><option value="npc">Sadece NPC'ler (${npcs.length})</option></select>
  <button type="button" class="btn" data-act="cpall" data-f="text">📋 Düz metin</button><button type="button" class="btn" data-act="cpall" data-f="json">{ } JSON</button></div>
  <div class="row wrap"><button type="button" class="btn ghost" data-act="cpprompt">✨ Claude'dan NPC isteme şablonunu kopyala</button></div>
</div>
<div class="panel">
  <h2>📥 Claude'dan ekle</h2>
  <p class="muted">Claude'un verdiği JSON kodunu (\`\`\`json bloğunun tamamını) buraya yapıştır. Koleksiyonuna <b>#claude</b> etiketiyle eklenir; mevcut kayıtlarına dokunulmaz.</p>
  <textarea id="clIn" rows="5" spellcheck="false" placeholder='{"app":"npc-dunya","kayitlar":[{"tur":"npc","ad":"…"}]}'></textarea>
  <div class="row wrap"><button type="button" class="btn" data-act="paste" data-to="clIn">📋 Panodan yapıştır</button><button type="button" class="btn primary" data-act="climport">✨ Koleksiyona ekle</button><span class="sp"></span><span class="muted small" id="clInfo"></span></div>
</div>
<div class="panel zm">
  <h2>🎲 Zar Masası'na gönder</h2>
  <div class="warn">⚠️ <b>Dikkat:</b> Zar Masası NPC listesini <b>bütün olarak değiştirir</b>. Gönderdiğin kod, o kampanyadaki NPC listesinin yerine geçer; orada elle eklediklerin silinir.<br>
  Bunu önlemek için önce Zar Masası'nda <b>📚 Kampanya</b> sekmesi → <b>📤 Claude için kod kopyala</b> ile kampanya kodunu al ve aşağıdaki 1. kutuya yapıştır. İkisini birleştirip tam listeyi üretirim.</div>
  <details class="step" ${zmExisting ? 'open' : ''} open><summary><b>1.</b> Mevcut listeni koru (önerilir)</summary>
    <textarea id="zmIn" rows="3" spellcheck="false" placeholder="Zar Masası'ndan kopyaladığın kampanya kodunu buraya yapıştır (İçe aktar: … {&quot;app&quot;:&quot;zar-masasi&quot;…})"></textarea>
    <div class="row wrap"><button type="button" class="btn" data-act="paste" data-to="zmIn">📋 Panodan yapıştır</button><button type="button" class="btn ghost" data-act="zmclear">Temizle</button><span class="muted small" id="zmInfo">${zmExisting ? '✓ "' + esc(zmExisting.name) + '" okundu: ' + zmExisting.npc.length + ' NPC korunacak' : 'Boş bırakırsan sadece seçtiğin NPC\'ler gönderilir.'}</span></div>
  </details>
  <div class="step"><b>2.</b> Kampanya adı <span class="muted small">(Zar Masası'ndakiyle birebir aynı olmalı; değilse orada yeni kampanya açılır)</span>
    <input id="zmName" value="${esc(S.zmName || (zmExisting ? zmExisting.name : ''))}" placeholder="Örn. Kızıl Taç'ın Gölgesi"></div>
  <div class="step"><b>3.</b> Gönderilecek NPC'ler <span class="muted small" id="zmCount"></span>
    <div class="row wrap"><input type="search" id="zmQ" placeholder="🔎 NPC ara" class="grow"><button type="button" class="btn ghost" data-act="zmsel" data-w="all">Tümü</button><button type="button" class="btn ghost" data-act="zmsel" data-w="fav">★ Favoriler</button><button type="button" class="btn ghost" data-act="zmsel" data-w="none">Hiçbiri</button></div>
    <div class="zmlist" id="zmList">${npcs.length ? npcs.map(r => `<label class="zmrow" data-s="${esc(norm(title(r) + subOf(r) + (r.tags || []).join('')))}"><input type="checkbox" data-role="zmpick" value="${r.id}" ${S.zmSel.includes(r.id) ? 'checked' : ''}><span class="mini">${A.art(r)}</span><span class="zmt"><b>${esc(title(r))}</b><small>${esc(subOf(r))}</small></span>${r.fav ? '<span class="star">★</span>' : ''}</label>`).join('') : '<div class="empty small">Koleksiyonunda NPC yok. Önce NPC üretip <b>💾 Kaydet</b>\'e bas.</div>'}</div>
    <div class="row wrap"><label class="chk"><input type="checkbox" data-role="zmsecret" ${S.zmSecret ? 'checked' : ''}> Sırları da ekle (DM'e özel)</label>
    <label class="chk">Aynı adlı NPC varsa: <select data-role="zmdup"><option value="koru" ${S.zmDup === 'koru' ? 'selected' : ''}>Zar Masası'ndakini koru</option><option value="guncelle" ${S.zmDup === 'guncelle' ? 'selected' : ''}>Buradakiyle güncelle</option></select></label></div>
  </div>
  <div class="row wrap"><button type="button" class="btn primary big" data-act="zmbuild">🎲 Zar Masası kodunu üret ve kopyala</button></div>
  <div id="zmOut"></div>
  <ol class="howto"><li>Zar Masası'nı aç → üstteki <b>Yedek</b> düğmesi.</li><li><b>🤖 Claude'dan aktar</b> kutusuna kodu yapıştır → <b>✨ Kampanyaya aktar</b>.</li><li>"kampanyası zaten var" sorusunda <b>Tamam</b>'a bas (günceller).</li></ol>
</div>
<div class="panel">
  <h2>💾 Yedek</h2>
  <p class="muted">Bütün koleksiyonu tek bir dosyaya al; telefona/bilgisayara taşı. Yüklerken mevcut kayıtların silinmez, aynı kayıtlar güncellenir.</p>
  <div class="row wrap"><button type="button" class="btn" data-act="bkexport">⬇ Yedek al</button><button type="button" class="btn" data-act="bkimport">⬆ Yedek yükle</button></div>
  <p class="muted small">${DB.ok ? 'Kayıtların bu cihazda otomatik saklanıyor.' : '⚠️ Bu tarayıcı kalıcı kayda izin vermiyor; sayfayı kapatmadan önce yedek al.'}</p>
</div>
</section>`;
  updZmCount();
}
function updZmCount() { const e = $('zmCount'); if (e) e.textContent = '(' + S.zmSel.length + ' seçili)'; }

/* ---------------- Detay penceresi ---------------- */
let detailId = null;
function openDetail(id) {
  const rec = ITEMS.find(r => r.id === id); if (!rec) return; detailId = id;
  $('detailIn').innerHTML = `<button type="button" class="x" data-act="closedlg" aria-label="Kapat">✕</button>` + recHTML(rec, 'detail');
  const dl = $('detail'); if (dl.showModal) { if (!dl.open) dl.showModal(); } else dl.setAttribute('open', '');
}
function refreshDetail() { if (!detailId) return; const rec = ITEMS.find(r => r.id === detailId); if (!rec) return; const sc = $('detailIn').scrollTop; $('detailIn').innerHTML = `<button type="button" class="x" data-act="closedlg" aria-label="Kapat">✕</button>` + recHTML(rec, 'detail'); $('detailIn').scrollTop = sc; }
$('detail').addEventListener('close', () => { detailId = null; if (S.page === 'koleksiyon') renderGrid(); renderTabs(); });
$('detail').addEventListener('click', e => { if (e.target === $('detail')) $('detail').close(); });

/* Hangi kayıt üzerinde çalışılıyor? */
function ctxRec(el) {
  if (el.closest('#detail')) return { rec: ITEMS.find(r => r.id === detailId), mode: 'detail' };
  if (TYPES[S.page]) return { rec: S.cur[S.page], mode: 'gen' };
  return { rec: null };
}
let persistT = {};
function persist(rec) { rec.updated = Date.now(); clearTimeout(persistT[rec.id]); persistT[rec.id] = setTimeout(() => DB.put(strip(rec)).catch(() => toast('Kaydedilemedi', 'bad')), 350); }
const strip = rec => { const o = Object.assign({}, rec); delete o._dirty; return JSON.parse(JSON.stringify(o)); };
function afterEdit(rec, mode) {
  if (mode === 'detail') persist(rec);
  else if (rec.id && !rec._dirty) { rec._dirty = true; const b = document.querySelector('#recBox [data-act="save"]'); if (b) { b.textContent = '💾 Güncelle'; b.className = 'btn primary'; } }
  saveState();
}
function syncSaved(rec) { // üreticideki taslak kayıtlıysa koleksiyondaki kopyayı güncelle
  const i = ITEMS.findIndex(r => r.id === rec.id); if (i >= 0) ITEMS[i] = rec;
}

/* ---------------- Olaylar ---------------- */
const ACT = {
  page: b => { S.page = b.dataset.page; saveState(); render(); window.scrollTo({ top: 0 }); },
  gen: () => { const t = S.page; S.cur[t] = makeRec(t, S.cur[t]); pushHist(t); saveState(); renderGen(t); },
  unlock: () => { S.locks[S.page] = []; saveState(); renderGen(S.page); },
  lock: b => { const t = S.page, k = b.dataset.k, L = S.locks[t]; const i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else L.push(k); saveState(); renderGen(t); },
  reroll: b => {
    const { rec, mode } = ctxRec(b); if (!rec) return;
    rec.f = G.regenField(rec.type, rec.tone, mode === 'gen' ? S.opts[rec.type] : {}, rec.f, b.dataset.k);
    afterEdit(rec, mode); if (mode === 'detail') refreshDetail(); else refreshRec(rec.type);
  },
  newart: b => { const { rec, mode } = ctxRec(b); if (!rec) return; rec.seed = newSeed(); afterEdit(rec, mode); if (mode === 'detail') refreshDetail(); else refreshRec(rec.type); },
  save: () => {
    const rec = S.cur[S.page]; const now = Date.now();
    if (!rec.id) { rec.id = uid(); rec.created = now; ITEMS.push(rec); toast('💾 Koleksiyona kaydedildi: ' + title(rec)); }
    else { if (!ITEMS.includes(rec)) { const i = ITEMS.findIndex(r => r.id === rec.id); if (i >= 0) ITEMS[i] = rec; else ITEMS.push(rec); } toast('💾 Güncellendi'); }
    rec._dirty = false; rec.updated = now; DB.put(strip(rec)).catch(() => toast('Kaydedilemedi', 'bad')); saveState(); refreshRec(rec.type); renderTabs();
  },
  ctext: b => { const { rec } = ctxRec(b); if (rec) copy(recText(rec), '📋 Metin kopyalandı — Claude\'a yapıştır'); },
  cjson: b => { const { rec } = ctxRec(b); if (rec) copy(jsonPack([rec]), '{ } JSON kopyalandı'); },
  rollrumor: b => {
    const box = b.closest('.rec'); const rows = box.querySelectorAll('.rtable li'); if (!rows.length) return;
    rows.forEach(r => r.classList.remove('hit')); const i = Math.floor(Math.random() * rows.length);
    rows[i].classList.add('hit'); rows[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); toast('🎲 d' + rows.length + ' → ' + (i + 1));
  },
  hist: b => { const t = S.page; const h = S.hist[t][+b.dataset.i]; if (!h) return; S.cur[t] = h; pushHist(t); saveState(); renderGen(t); },
  untag: b => { const { rec, mode } = ctxRec(b); if (!rec) return; rec.tags.splice(+b.dataset.i, 1); afterEdit(rec, mode); if (mode === 'detail') refreshDetail(); else refreshRec(rec.type); },
  open: b => openDetail(b.dataset.id),
  closedlg: () => $('detail').close(),
  fav: (b, e) => { e.stopPropagation(); const r = ITEMS.find(x => x.id === b.dataset.id); if (!r) return; r.fav = !r.fav; persist(r); renderGrid(); },
  favd: b => { const r = ITEMS.find(x => x.id === detailId); if (!r) return; r.fav = !r.fav; persist(r); refreshDetail(); },
  del: () => { const r = ITEMS.find(x => x.id === detailId); if (!r) return; if (!confirm('"' + title(r) + '" silinsin mi? Bu geri alınamaz.')) return;
    ITEMS = ITEMS.filter(x => x !== r); DB.del(r.id); Object.keys(S.cur).forEach(k => { if (S.cur[k] && S.cur[k].id === r.id) S.cur[k].id = null; }); saveState(); $('detail').close(); toast('🗑 Silindi'); },
  togen: () => { const r = ITEMS.find(x => x.id === detailId); if (!r) return; S.cur[r.type] = r; S.tone = r.tone; pushHist(r.type); S.page = r.type; $('detail').close(); saveState(); render(); toast('🎛 Üreticide açıldı. Kilitle + Yeni ile değiştirip Güncelle\'ye bas.'); },
  cfav: () => { S.coll.fav = !S.coll.fav; saveState(); renderColl(); },
  ctag: b => { S.coll.tag = b.dataset.tag; saveState(); renderColl(); },
  copyvis: b => { const l = filtered(); if (!l.length) return toast('Kopyalanacak kayıt yok'); copy(b.dataset.f === 'json' ? jsonPack(l) : textPack(l), '📋 ' + l.length + ' kayıt kopyalandı'); },
  cpall: b => { const w = $('cpWhich').value; const l = ITEMS.filter(r => w === 'all' || (w === 'fav' ? r.fav : r.type === 'npc')); if (!l.length) return toast('Kopyalanacak kayıt yok'); copy(b.dataset.f === 'json' ? jsonPack(l) : textPack(l), '📋 ' + l.length + ' kayıt kopyalandı'); },
  cpprompt: () => copy(CLAUDE_PROMPT, '✨ Şablon kopyalandı — Claude\'a yapıştır'),
  paste: b => pasteInto(b.dataset.to),
  climport: () => {
    const t = $('clIn').value; if (!t.trim()) { toast("Önce Claude'un verdiği kodu yapıştır"); return $('clIn').focus(); }
    let list; try { list = importText(t); } catch (e) { return toast('Kod okunamadı. ```json bloğunun tamamını kopyaladığından emin ol', 'bad'); }
    if (!list.length) return toast('Kodda eklenecek kayıt bulunamadı', 'bad');
    ITEMS.push(...list); DB.putMany(list.map(strip)).catch(() => { }); $('clIn').value = '';
    $('clInfo').innerHTML = '✓ ' + list.length + ' kayıt eklendi: ' + list.slice(0, 4).map(r => esc(title(r))).join(', ') + (list.length > 4 ? '…' : '');
    toast('✨ ' + list.length + ' kayıt koleksiyona eklendi', 'good'); renderTabs();
  },
  zmclear: () => { zmExisting = null; $('zmIn').value = ''; $('zmInfo').textContent = 'Boş bırakırsan sadece seçtiğin NPC\'ler gönderilir.'; },
  zmsel: b => { const w = b.dataset.w; const npcs = ITEMS.filter(r => r.type === 'npc');
    S.zmSel = w === 'none' ? [] : npcs.filter(r => w === 'all' || r.fav).map(r => r.id);
    document.querySelectorAll('[data-role="zmpick"]').forEach(c => c.checked = S.zmSel.includes(c.value)); updZmCount(); saveState(); },
  zmbuild: () => {
    const name = ($('zmName').value || '').trim(); if (!name) { toast('Kampanya adını yaz (Zar Masası\'ndakiyle aynı)'); return $('zmName').focus(); }
    if (!S.zmSel.length && !zmExisting) return toast('En az bir NPC seç');
    if (!zmExisting && !confirm('Mevcut listeyi yapıştırmadın.\n\nZar Masası\'nda "' + name + '" kampanyasındaki NPC listesi tamamen bu ' + S.zmSel.length + ' NPC ile DEĞİŞECEK (oradakiler silinir).\n\nYine de devam edilsin mi?')) return;
    if (zmExisting && norm(zmExisting.name) !== norm(name) && !confirm('Yapıştırdığın kod "' + zmExisting.name + '" kampanyasına ait, ama ad olarak "' + name + '" yazdın. Devam edilsin mi?')) return;
    S.zmName = name; saveState();
    const res = buildZm(); const code = JSON.stringify(res.code);
    $('zmOut').innerHTML = `<div class="okbox">✓ Toplam <b>${res.total}</b> NPC${zmExisting ? ` (${res.kept} mevcut + ${res.added} yeni${res.updated ? ', ' + res.updated + ' güncellendi' : ''}${res.skipped ? ', ' + res.skipped + ' aynı adlı atlandı' : ''})` : ''}. Kod panoya kopyalandı.</div><textarea readonly rows="4" spellcheck="false" id="zmCode">${esc(code)}</textarea><div class="row"><button type="button" class="btn" data-act="zmcopy">📋 Tekrar kopyala</button></div>`;
    copy(code, '🎲 Zar Masası kodu kopyalandı');
  },
  zmcopy: () => copy($('zmCode').value, '📋 Kopyalandı'),
  bkexport: async () => {
    const json = JSON.stringify({ app: 'npc-dunya', tur: 'yedek', v: 1, at: new Date().toISOString(), kayitlar: ITEMS.map(strip) }, null, 1);
    const name = 'npc-dunya-yedek-' + new Date().toISOString().slice(0, 10) + '.json';
    try { const file = new File([json], name, { type: 'application/json' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'NPC ve Dünya Üretici yedeği' }); toast('⬇ Yedek paylaşıldı'); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    download(name, json); toast('⬇ ' + name + ' indirildi');
  },
  bkimport: () => $('fileIn').click()
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const f = ACT[b.dataset.act]; if (f) { if (b.tagName === 'A') e.preventDefault(); f(b, e); }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card[data-act="open"]')) { e.preventDefault(); openDetail(e.target.dataset.id); }
  if (e.key === 'Enter' && e.target.matches('[contenteditable]') && !e.target.closest('.list,.rtable') ) { e.preventDefault(); e.target.blur(); }
  if (e.key === 'Enter' && e.target.matches('[data-role="tag"]')) { e.preventDefault(); addTag(e.target); }
});
function addTag(inp) {
  const v = inp.value.replace(/^#/, '').replace(/,/g, ' ').trim(); if (!v) return;
  const { rec, mode } = ctxRec(inp); if (!rec) return; rec.tags = rec.tags || [];
  if (!rec.tags.includes(v)) rec.tags.push(v);
  afterEdit(rec, mode); if (mode === 'detail') refreshDetail(); else refreshRec(rec.type);
  const ni = (mode === 'detail' ? $('detailIn') : $('recBox')).querySelector('[data-role="tag"]'); if (ni) ni.focus();
}
document.addEventListener('input', e => {
  const el = e.target;
  if (el.matches('[contenteditable][data-k]')) {
    const { rec, mode } = ctxRec(el); if (!rec) return;
    const k = el.dataset.k, txt = el.innerText.replace(/\n+$/, '');
    if (el.dataset.i != null) { if (!Array.isArray(rec.f[k])) rec.f[k] = []; rec.f[k][+el.dataset.i] = txt; } else rec.f[k] = txt;
    afterEdit(rec, mode); return;
  }
  if (el.matches('[data-role="note"]')) { const { rec, mode } = ctxRec(el); if (rec) { rec.note = el.value; afterEdit(rec, mode); } return; }
  if (el.id === 'collQ') { S.coll.q = el.value; saveState(); renderGrid(); return; }
  if (el.id === 'zmQ') { const q = norm(el.value); document.querySelectorAll('.zmrow').forEach(r => r.hidden = !!q && !r.dataset.s.includes(q)); return; }
  if (el.id === 'zmName') { S.zmName = el.value; saveState(); return; }
  if (el.id === 'zmIn') {
    const t = el.value.trim(); if (!t) { zmExisting = null; $('zmInfo').textContent = 'Boş bırakırsan sadece seçtiğin NPC\'ler gönderilir.'; return; }
    try { const o = parseLoose(t); if (!o || o.app !== 'zar-masasi' || !o.kampanya) throw new Error('x');
      const npc = Array.isArray((o.kampanya.notes || {}).npc) ? o.kampanya.notes.npc.filter(x => x && typeof x === 'object') : [];
      zmExisting = { name: String(o.kampanya.name || ''), npc };
      $('zmInfo').innerHTML = '✓ "' + esc(zmExisting.name) + '" okundu: <b>' + npc.length + ' NPC korunacak</b>';
      if (zmExisting.name) { $('zmName').value = zmExisting.name; S.zmName = zmExisting.name; saveState(); }
    } catch (err) { zmExisting = null; $('zmInfo').textContent = '⚠️ Bu bir Zar Masası kampanya kodu gibi görünmüyor.'; }
  }
});
document.addEventListener('change', e => {
  const el = e.target, role = el.dataset.role;
  if (role === 'opt') { S.opts[S.page][el.dataset.k] = el.value; saveState(); return; }
  if (role === 'tone2') { setTone(el.value); return; }
  if (role === 'ctype') { S.coll.type = el.value; saveState(); renderGrid(); return; }
  if (role === 'csort') { S.coll.sort = el.value; saveState(); renderGrid(); return; }
  if (role === 'zmpick') { const i = S.zmSel.indexOf(el.value); if (el.checked && i < 0) S.zmSel.push(el.value); if (!el.checked && i >= 0) S.zmSel.splice(i, 1); updZmCount(); saveState(); return; }
  if (role === 'zmsecret') { S.zmSecret = el.checked; saveState(); return; }
  if (role === 'zmdup') { S.zmDup = el.value; saveState(); return; }
});
document.addEventListener('focusout', e => {
  const el = e.target;
  if (el.matches('[data-role="tag"]') && el.value.trim()) addTag(el);
  else if (el.matches('[contenteditable][data-k]')) { const { rec } = ctxRec(el); if (rec) { const sub = el.closest('.rec') && el.closest('.rec').querySelector('.sub'); if (sub) sub.textContent = subOf(rec); } }
});
document.addEventListener('paste', e => { // düz metin yapıştır (plaintext-only desteklemeyen tarayıcılar için)
  const el = e.target.closest && e.target.closest('[contenteditable]'); if (!el) return;
  e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t);
});
function setTone(id) {
  S.tone = id; $('tone').value = id;
  if (TYPES[S.page] && !gorunur(S.page)) S.page = 'npc';
  TYPE_KEYS.forEach(k => { const d = TYPES[k]; d.opts.forEach(o => { if (S.opts[k][o.k] && !o.ch(id).includes(S.opts[k][o.k])) S.opts[k][o.k] = ''; }); });
  saveState(); render(); toast(toneIc(id) + ' ' + toneName(id) + ' — yeni üretimler bu evrenden gelecek');
}
$('tone').addEventListener('change', e => setTone(e.target.value));
$('dmBtn').addEventListener('click', () => { S.dm = !S.dm; saveState(); render(); if (detailId) refreshDetail(); toast(S.dm ? '👁 Sırlar görünüyor' : '🙈 Sırlar gizlendi — kopyalarken de sır gitmez, sırrı DM belirler'); });
$('fileIn').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let txt = ''; try { txt = await f.text(); } catch (err) { }
  let o; try { o = JSON.parse(txt); } catch (err) { try { const l = importText(txt); if (l.length) { ITEMS.push(...l); DB.putMany(l.map(strip)); toast('✨ ' + l.length + ' kayıt eklendi'); render(); return; } } catch (e2) { } return toast('Bu dosya okunamadı', 'bad'); }
  if (!o || o.app !== 'npc-dunya' || !Array.isArray(o.kayitlar)) { try { const l = importText(txt); if (l.length) { ITEMS.push(...l); DB.putMany(l.map(strip)); toast('✨ ' + l.length + ' kayıt eklendi'); render(); return; } } catch (e3) { } return toast('Bu bir NPC ve Dünya Üretici yedeği değil', 'bad'); }
  const list = o.tur === 'yedek' ? o.kayitlar.filter(r => r && r.id && TYPES[r.type] && r.f) : importText(txt);
  if (!confirm('Yedekte ' + list.length + ' kayıt var' + (o.at ? ' (' + new Date(o.at).toLocaleString('tr-TR') + ')' : '') + '.\nMevcut kayıtların silinmez; aynı kayıtlar güncellenir. Yüklensin mi?')) return;
  let add = 0, upd = 0;
  list.forEach(r => { r.tags = Array.isArray(r.tags) ? r.tags : []; r.seed = r.seed || newSeed(); r.tone = D.TONES.some(t => t.id === r.tone) ? r.tone : 'klasik';
    const i = ITEMS.findIndex(x => x.id === r.id); if (i >= 0) { ITEMS[i] = r; upd++; } else { ITEMS.push(r); add++; } });
  await DB.putMany(list.map(strip)).catch(() => { });
  toast('⬆ Yedek yüklendi: ' + add + ' yeni, ' + upd + ' güncellendi', 'good'); render();
});

/* ---------------- Başlat ---------------- */
// Yeni evrenlerin renkleri (data3.js'deki "renk": [orta, koyu, vurgu, vurgu2])
(function renkler() {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: D.TONES.filter(t => t.renk).map(t => { const [m, k, a, b] = t.renk; const x = (p) => `color-mix(in srgb,${m} ${p}%,${k})`;
    return `body[data-tone=${t.id}]{--bg:${k};--bg2:${x(10)};--panel:${x(18)};--panel2:${x(32)};--field:${x(8)};--border:${x(60)};--line:${x(80)};--text:#f6f7fb;--muted:#a9adbd;--accent:${a};--accent2:${b};--on-accent:#0c0a10;--good:#a6e8b0;--bad:#ff8a8a;--dm:#c59bff;--glow:${a}33}`; }).join('\n') }));
  Object.assign(TAGLINES, { mha: 'Her özgünlüğün bir bedeli var.', lookism: 'Sokakta herkesin bir lakabı var.', opm: 'Sıradan bir gün, sıradan bir canavar.', tog: 'Kapının ardında ne istiyorsun?', jjk: 'Perde iniyor.', overgeared: 'Gizli görev açıldı!', magicemperor: 'Gülümseyen kâhyaya güvenme.', solo: 'Bir geçit daha açıldı.', blackclover: 'Grimoire seni seçti.', naruto: 'Her parşömen bir sır saklar.', martialpeak: 'Zirveye giden yol yalnızdır.', tdg: 'Ruhunda hangi canavar uyuyor?', apotheosis: 'Beden, en keskin silahtır.', pickmeup: 'Çağırma ışığı yanıyor.', hxh: 'Şartı bilen kazanır.' });
})();
(async function start() {
  $('brandmark').innerHTML = A.brand();
  $('tone').innerHTML = D.TONES.map(t => `<option value="${t.id}">${t.ic} ${esc(t.ad)}</option>`).join('');
  await DB.open();
  try { ITEMS = (await DB.all()) || []; } catch (e) { ITEMS = []; }
  try {
    const st = await DB.get('durum');
    if (st && typeof st === 'object') {
      ['tone', 'dm', 'page', 'zmName', 'zmSecret', 'zmDup'].forEach(k => { if (st[k] != null) S[k] = st[k]; });
      if (Array.isArray(st.zmSel)) S.zmSel = st.zmSel;
      if (st.coll) Object.assign(S.coll, st.coll);
      TYPE_KEYS.forEach(k => {
        if (st.opts && st.opts[k]) S.opts[k] = st.opts[k];
        if (st.locks && Array.isArray(st.locks[k])) S.locks[k] = st.locks[k].filter(x => TYPES[k].fields.some(f => f.k === x));
        if (st.hist && Array.isArray(st.hist[k])) S.hist[k] = st.hist[k].filter(r => r && r.f);
        if (st.cur && st.cur[k] && st.cur[k].f) { const c = st.cur[k]; const saved = c.id && ITEMS.find(r => r.id === c.id); S.cur[k] = saved && !c._dirty ? saved : c; }
        if (S.cur[k]) S.hist[k] = S.hist[k].map(h => h.seed === S.cur[k].seed ? S.cur[k] : h);
      });
    }
  } catch (e) { }
  if (!D.TONES.some(t => t.id === S.tone)) S.tone = 'klasik';
  if (!PAGES().some(p => p.id === S.page)) S.page = 'npc';
  $('tone').value = S.tone;
  render();
  if (!DB.ok) toast('⚠️ Kalıcı kayıt kullanılamıyor; yedek almayı unutma', 'bad');
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
})();
