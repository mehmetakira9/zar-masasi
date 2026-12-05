// Build Planlayıcı — arayüz
'use strict';

const S = {
  templates: [], builds: [], cur: null, draft: null, lastKey: '', preview: null,
  ui: { game: '', q: '', sort: 'updated', hideDone: false, cmpA: '', cmpB: '', cmpMode: 'target', claudeTpl: '', lastTpl: '' }
};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const view = () => $('#view');

/* ---------------- yardımcılar ---------------- */
function loadUi() { try { Object.assign(S.ui, JSON.parse(localStorage.getItem('bp-ui') || '{}')); } catch (e) { /* yok */ } }
function saveUi() { try { localStorage.setItem('bp-ui', JSON.stringify(S.ui)); } catch (e) { /* yok */ } }
let toastT;
function toast(msg, bad) {
  const t = $('#toast'); t.textContent = msg; t.className = 'on' + (bad ? ' bad' : '');
  clearTimeout(toastT); toastT = setTimeout(() => { t.className = ''; }, 2600);
}
function openDlg(html, init) {
  return new Promise(res => {
    const d = $('#dlg'), f = $('#dlgForm');
    f.innerHTML = html; d.returnValue = '';
    const onClose = () => { d.removeEventListener('close', onClose); res({ v: d.returnValue, f }); };
    d.addEventListener('close', onClose);
    d.showModal();
    if (init) init(f);
  });
}
async function confirmDlg(title, msg, ok = 'Tamam', danger = false) {
  const r = await openDlg(`<h2>${esc(title)}</h2><p class="muted" style="margin:0">${msg}</p>
    <div class="foot"><button class="btn ghost" value="" formnovalidate>Vazgeç</button><button class="btn ${danger ? 'danger' : 'gold'}" value="ok">${esc(ok)}</button></div>`);
  return r.v === 'ok';
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } ta.remove(); return ok;
  }
}
function download(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function fmtDate(ts) { try { return new Date(ts).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
function compressImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const make = (maxW, q) => {
        const k = Math.min(1, maxW / img.naturalWidth); const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
        const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
        g.fillStyle = '#0e1018'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h); return c.toDataURL('image/jpeg', q);
      };
      let out = make(1000, 0.82); if (out.length > 420000) out = make(760, 0.72);
      URL.revokeObjectURL(url); res(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Görsel açılamadı')); };
    img.src = url;
  });
}
function pickFile(id) {
  return new Promise(res => {
    const inp = $(id); inp.value = '';
    inp.onchange = () => res(inp.files && inp.files[0] ? inp.files[0] : null);
    inp.click();
  });
}
function readFileText(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsText(file); }); }

/* ---------------- veri ---------------- */
const tplOrder = id => { const i = DEFAULT_TEMPLATES.findIndex(t => t.id === id); return i < 0 ? 999 : i; };
function sortTemplates() { S.templates.sort((a, b) => (tplOrder(a.id) - tplOrder(b.id)) || a.name.localeCompare(b.name, 'tr')); }
function tplById(id) {
  return S.templates.find(t => t.id === id) || S.templates.find(t => t.id === 'tpl-genel') || normalizeTemplate(DEFAULT_TEMPLATES[DEFAULT_TEMPLATES.length - 1]);
}
const saveTimers = {};
function saveBuild(b, now) {
  b.updatedAt = Date.now();
  clearTimeout(saveTimers[b.id]);
  if (now) { delete saveTimers[b.id]; return DB.put('builds', b).catch(e => toast('Kaydedilemedi: ' + e.message, true)); }
  saveTimers[b.id] = setTimeout(() => { delete saveTimers[b.id]; DB.put('builds', b).catch(e => toast('Kaydedilemedi: ' + e.message, true)); }, 350);
}
function flushSaves() { for (const id of Object.keys(saveTimers)) { const b = S.builds.find(x => x.id === id); if (b) saveBuild(b, true); } }
function saveTpl(t) { t.updatedAt = Date.now(); return DB.put('templates', t); }
function buildsOf(tplId) { return S.builds.filter(b => b.templateId === tplId); }
function modeText(t) {
  if (!t.attrs.length) return 'Nitelik yok';
  if (t.mode === 'souls') return `Seviye = toplam − ${t.offset}`;
  if (t.mode === 'budget') return `${t.start} puan + seviye başı ${t.perLevel}`;
  return 'Serbest (şu an / hedef)';
}
function initials(s) { return (String(s || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('') || '?').toLocaleUpperCase('tr'); }

/* ---------------- yönlendirme ---------------- */
function route() {
  flushSaves();
  const parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  const key = parts[0] + '/' + (parts[1] || '');
  if (!(parts[0] === 'profiller' && parts[1])) S.draft = null;
  const navMap = { '': 'home', b: 'home', karsilastir: 'compare', claude: 'claude', profiller: 'profiles', yedek: 'backup' };
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === (navMap[parts[0]] || 'home')));
  if (parts[0] === 'b' && parts[1]) renderBuild(parts[1], parts[2] || 'yol');
  else if (parts[0] === 'karsilastir') renderCompare();
  else if (parts[0] === 'claude') renderClaude();
  else if (parts[0] === 'profiller' && parts[1]) renderProfileEdit(parts[1]);
  else if (parts[0] === 'profiller') renderProfiles();
  else if (parts[0] === 'yedek') renderBackup();
  else renderHome();
  if (key !== S.lastKey) window.scrollTo(0, 0);
  S.lastKey = key;
}
function rerender() { const y = window.scrollY; route(); window.scrollTo(0, y); }
function go(hash) { if (location.hash === hash) rerender(); else location.hash = hash; }

/* =================================================================
   ANA SAYFA
   ================================================================= */
function renderHome() {
  S.cur = null;
  const v = view();
  if (!S.builds.length) {
    v.innerHTML = `<div class="page-h"><h1>Buildlerim</h1></div>
      <div class="panel empty">
        <div class="big">Henüz build yok</div>
        <p>Bir oyun seç, karakter planını seviye seviye yaz ve oynarken işaretle.</p>
        <div class="btns" style="justify-content:center;margin-top:14px">
          <button class="btn gold" data-act="new-build">＋ İlk build'ini oluştur</button>
          <a class="btn" href="#/claude">Claude'dan JSON yapıştır</a>
        </div>
      </div>`;
    return;
  }
  const counts = {}; S.builds.forEach(b => { counts[b.templateId] = (counts[b.templateId] || 0) + 1; });
  if (S.ui.game && !counts[S.ui.game]) S.ui.game = '';
  const chips = [`<button class="chip ${!S.ui.game ? 'on' : ''}" data-act="filter-game" data-id="">Tümü<span class="n">${S.builds.length}</span></button>`]
    .concat(S.templates.filter(t => counts[t.id]).map(t => `<button class="chip ${S.ui.game === t.id ? 'on' : ''}" style="--c:${t.color}" data-act="filter-game" data-id="${t.id}">${esc(t.name)}<span class="n">${counts[t.id]}</span></button>`));
  v.innerHTML = `<div class="page-h"><h1>Buildlerim</h1><button class="btn gold" data-act="new-build">＋ Yeni build</button></div>
    <div class="filters">
      <input type="search" id="q" placeholder="Ara: ad, sınıf, etiket, eşya…" value="${esc(S.ui.q)}" data-bind="q" aria-label="Ara">
      <select data-bind="sort" aria-label="Sıralama">
        ${[['updated', 'Son güncellenen'], ['name', 'Ada göre'], ['progress', 'İlerlemeye göre'], ['fav', 'Favoriler önce']].map(([k, l]) => `<option value="${k}" ${S.ui.sort === k ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
    </div>
    <div class="chips">${chips.join('')}</div>
    <div class="cards" id="cards"></div>`;
  renderCards();
}
function buildHaystack(b) {
  const t = tplById(b.templateId);
  return [b.name, b.cls, b.style, b.goal, t.name, ...b.tags, ...b.gear.map(g => g.item), ...b.skills.map(s => s.name), ...b.steps.map(s => s.text)].join(' ').toLocaleLowerCase('tr');
}
function renderCards() {
  const box = $('#cards'); if (!box) return;
  const q = S.ui.q.trim().toLocaleLowerCase('tr');
  let list = S.builds.filter(b => (!S.ui.game || b.templateId === S.ui.game) && (!q || buildHaystack(b).includes(q)));
  const prog = b => { const p = progress(b); return p.steps ?? -1; };
  if (S.ui.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  else if (S.ui.sort === 'progress') list.sort((a, b) => prog(b) - prog(a));
  else if (S.ui.sort === 'fav') list.sort((a, b) => (b.fav - a.fav) || (b.updatedAt - a.updatedAt));
  else list.sort((a, b) => b.updatedAt - a.updatedAt);
  if (!list.length) { box.innerHTML = `<div class="panel empty" style="grid-column:1/-1">Aramaya uyan build yok.</div>`; return; }
  box.innerHTML = list.map(cardHtml).join('');
}
function cardHtml(b) {
  const t = tplById(b.templateId); const p = progress(b); const n = nextStep(b);
  const pct = p.steps == null ? 0 : Math.round(p.steps * 100);
  const nx = !b.steps.length ? `<div class="nextbox"><span class="muted">Yol haritası henüz boş</span></div>`
    : n ? `<div class="nextbox"><b>Sıradaki · ${esc(t.levelLabel)} ${n.level}:</b> ${esc(n.text.length > 110 ? n.text.slice(0, 110) + '…' : n.text)}</div>`
      : `<div class="nextbox ok"><b style="color:var(--ok)">✓ Tüm adımlar tamam</b></div>`;
  return `<a class="card" href="#/b/${b.id}" style="--c:${t.color}">
    <div class="cover ${b.cover ? '' : 'none'}" ${b.cover ? `style="background-image:url('${b.cover}')"` : ''}>${b.cover ? '' : `<span>${esc(initials(b.name))}</span>`}</div>
    <span class="game">${esc(t.name)}</span>
    <button type="button" class="fav ${b.fav ? 'on' : ''}" data-act="fav" data-id="${b.id}" aria-label="Favori" title="Favori">★</button>
    <div class="card-b">
      <h3>${esc(b.name)}</h3>
      <div class="sub">${b.cls ? esc(b.cls) + ' · ' : ''}${esc(t.levelLabel)} ${b.level}${b.style ? ' · ' + esc(b.style) : ''}</div>
      ${nx}
      <div class="prow"><span>Adım ${p.doneSteps}/${p.totalSteps}</span><div class="pbar"><i style="width:${pct}%"></i></div><span>%${pct}</span></div>
      ${b.tags.length ? `<div class="tags">${b.tags.slice(0, 6).map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
    </div>
  </a>`;
}

/* ---------------- build ekle / düzenle diyaloğu ---------------- */
async function buildDialog(b) {
  const isNew = !b;
  const defTpl = isNew ? (S.ui.game || S.ui.lastTpl || S.templates[0].id) : b.templateId;
  let cover = isNew ? '' : b.cover;
  const opts = S.templates.map(t => `<option value="${t.id}" ${t.id === defTpl ? 'selected' : ''}>${esc(t.name)}</option>`).join('');
  const r = await openDlg(`<h2>${isNew ? 'Yeni build' : 'Build bilgileri'}</h2>
    <div class="cover-pick">
      <div class="cover-prev" id="cvPrev">Kapak yok</div>
      <div class="btns"><button type="button" class="btn sm" id="cvPick">Görsel seç</button><button type="button" class="btn ghost sm" id="cvDel">Kaldır</button>
      <div class="dim small" style="width:100%">Görsel küçültülüp saklanır.</div></div>
    </div>
    <label class="f"><span>Build adı</span><input name="name" required maxlength="120" value="${esc(isNew ? '' : b.name)}" placeholder="ör. Kanamalı Samuray"></label>
    <div class="grid2">
      <label class="f"><span>Oyun profili</span><select name="tpl">${opts}</select></label>
      <label class="f"><span>Sınıf / arketip</span><input name="cls" maxlength="80" value="${esc(isNew ? '' : b.cls)}" placeholder="ör. Samurai, Paladin"></label>
    </div>
    <div class="grid2">
      <label class="f"><span>Oyun tarzı</span><input name="style" maxlength="120" value="${esc(isNew ? '' : b.style)}" placeholder="ör. Yakın dövüş, kanama"></label>
      <label class="f"><span>Şu anki seviye / aşama</span><input name="level" type="number" inputmode="numeric" min="0" value="${isNew ? 1 : b.level}"></label>
    </div>
    <label class="f"><span>Hedef</span><input name="goal" maxlength="200" value="${esc(isNew ? '' : b.goal)}" placeholder="ör. Seviye 150'de PvP'ye hazır"></label>
    <label class="f"><span>Etiketler <small>(virgülle ayır)</small></span><input name="tags" maxlength="200" value="${esc(isNew ? '' : b.tags.join(', '))}" placeholder="ör. ilk tur, kanama, hızlı"></label>
    <div class="foot"><button class="btn ghost" value="" formnovalidate>Vazgeç</button><button class="btn gold" value="ok">${isNew ? 'Oluştur' : 'Kaydet'}</button></div>`,
    f => {
      const prev = $('#cvPrev', f);
      const show = () => { prev.style.backgroundImage = cover ? `url('${cover}')` : ''; prev.textContent = cover ? '' : 'Kapak yok'; };
      show();
      $('#cvPick', f).onclick = async () => {
        const file = await pickFile('#fileCover'); if (!file) return;
        try { cover = await compressImage(file); show(); } catch (e) { toast(e.message, true); }
      };
      $('#cvDel', f).onclick = () => { cover = ''; show(); };
      if (isNew) setTimeout(() => f.elements.name.focus(), 30);
    });
  if (r.v !== 'ok') return;
  const fd = new FormData(r.f);
  const tpl = tplById(fd.get('tpl'));
  const data = {
    name: String(fd.get('name')).trim() || 'Adsız build', cls: String(fd.get('cls')).trim(), style: String(fd.get('style')).trim(), goal: String(fd.get('goal')).trim(),
    tags: String(fd.get('tags')).split(',').map(s => s.trim()).filter(Boolean), level: Math.max(0, num(fd.get('level'), 1)), cover
  };
  S.ui.lastTpl = tpl.id; saveUi();
  if (isNew) {
    const nb = newBuild(tpl, data);
    S.builds.push(nb); await saveBuild(nb, true);
    toast('Build oluşturuldu'); go('#/b/' + nb.id);
  } else {
    Object.assign(b, data);
    if (b.templateId !== tpl.id) {
      b.templateId = tpl.id;
      for (const a of tpl.attrs) if (!b.attrs[a.key]) b.attrs[a.key] = { cur: a.base, target: a.base };
      for (const s of tpl.slots) if (!b.gear.some(g => g.slot === s)) b.gear.push({ id: uid(), slot: s, item: '', source: '', got: false });
    }
    await saveBuild(b, true); toast('Kaydedildi'); rerender();
  }
}

/* =================================================================
   BUILD SAYFASI
   ================================================================= */
const TABS = [['yol', 'Yol haritası'], ['nit', 'Nitelikler'], ['ekip', 'Ekipman'], ['yet', ''], ['not', 'Notlar']];
function renderBuild(id, tab) {
  const b = S.builds.find(x => x.id === id);
  if (!b) { toast('Build bulunamadı', true); location.hash = '#/'; return; }
  S.cur = b;
  const t = tplById(b.templateId);
  if (!TABS.some(x => x[0] === tab)) tab = 'yol';
  const p = progress(b);
  const cnt = { yol: `${p.doneSteps}/${p.totalSteps}`, nit: t.attrs.length || '', ekip: p.totalGear ? `${p.gotGear}/${p.totalGear}` : '', yet: b.skills.length || '', not: '' };
  view().innerHTML = `
  <section class="hero" style="--c:${t.color}">
    <div class="cover ${b.cover ? '' : 'none'}" ${b.cover ? `style="background-image:url('${b.cover}')"` : ''}>${b.cover ? '' : `<span>${esc(initials(b.name))}</span>`}</div>
    <div class="hero-b">
      <div class="hero-top">
        <span class="badge">${esc(t.name)}</span>
        <span style="flex:1"></span>
        <button class="btn sm" data-act="edit-build">✎ Düzenle</button>
        <button class="btn sm" data-act="claude-copy">✦ Claude için kopyala</button>
        <button class="btn sm icon" data-act="build-menu" aria-label="Diğer işlemler" title="Diğer işlemler">⋯</button>
      </div>
      <h1>${esc(b.name)}</h1>
      <div class="meta">
        ${b.cls ? `<span>Sınıf: <b>${esc(b.cls)}</b></span>` : ''}
        ${b.style ? `<span>Tarz: <b>${esc(b.style)}</b></span>` : ''}
        ${b.goal ? `<span>Hedef: <b>${esc(b.goal)}</b></span>` : ''}
      </div>
      ${b.tags.length ? `<div class="tags">${b.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
      <div class="lvl">
        <span class="lab">${esc(t.levelLabel)}</span>
        <div class="lvlbox"><button type="button" data-act="lvl" data-d="-1" aria-label="Azalt">−</button><input type="number" inputmode="numeric" min="0" value="${b.level}" data-bind="lvl" aria-label="Şu anki ${esc(t.levelLabel)}"><button type="button" data-act="lvl" data-d="1" aria-label="Artır">＋</button></div>
        <div id="nextHero" style="display:contents">${nextHeroHtml(b, t)}</div>
      </div>
    </div>
  </section>
  <nav class="tabs" aria-label="Build bölümleri">${TABS.map(([k, l]) => `<a href="#/b/${b.id}/${k}" class="${k === tab ? 'on' : ''}">${esc(k === 'yet' ? t.skillLabel : l)}${cnt[k] !== '' ? `<span class="n">${cnt[k]}</span>` : ''}</a>`).join('')}</nav>
  <div id="tabBody"></div>`;
  const body = $('#tabBody');
  if (tab === 'yol') body.innerHTML = roadHtml(b, t);
  else if (tab === 'nit') body.innerHTML = attrsHtml(b, t);
  else if (tab === 'ekip') body.innerHTML = gearHtml(b, t);
  else if (tab === 'yet') body.innerHTML = skillsHtml(b, t);
  else body.innerHTML = notesHtml(b, t);
}
function nextHeroHtml(b, t) {
  if (!b.steps.length) return `<div class="next-hero"><div class="t"><div class="k">Yol haritası boş</div><div class="v muted">Adım ekle: "${esc(t.levelLabel)} 10 — Dex 20'ye çıkar"</div></div></div>`;
  const n = nextStep(b);
  if (!n) return `<div class="next-hero ok"><div class="t"><div class="k">Yol haritası</div><div class="v">✓ Tüm adımlar tamamlandı</div></div></div>`;
  const due = b.steps.filter(s => !s.done && s.level <= b.level).length;
  const when = n.level <= b.level ? `zamanı geldi${due > 1 ? ` · ${due - 1} adım daha bekliyor` : ''}` : `${n.level - b.level} ${t.levelLabel.toLowerCase()} sonra`;
  return `<div class="next-hero"><input type="checkbox" class="chk" data-bind="step-done" data-id="${n.id}" aria-label="Sıradaki adımı tamamla" title="Tamamlandı olarak işaretle">
    <div class="t"><div class="k">Sıradaki adım · ${esc(t.levelLabel)} ${n.level} · ${when}</div><div class="v">${esc(n.text)}</div></div></div>`;
}

/* ---------- Yol haritası ---------- */
function roadHtml(b, t) {
  const p = progress(b); const n = nextStep(b);
  const steps = sortedSteps(b);
  const lastLv = steps.length ? steps[steps.length - 1].level : b.level;
  let html = `<div class="road-tools">
      <div class="prow" style="min-width:200px;flex:1"><span>${p.doneSteps}/${p.totalSteps} adım</span><div class="pbar"><i style="width:${p.steps == null ? 0 : Math.round(p.steps * 100)}%"></i></div></div>
      <button class="btn sm ${S.ui.hideDone ? 'gold' : ''}" data-act="toggle-done">${S.ui.hideDone ? 'Tamamlananları göster' : 'Tamamlananları gizle'}</button>
      <button class="btn sm" data-act="bulk-steps">Toplu ekle</button>
      ${p.doneSteps ? `<button class="btn sm ghost" data-act="clear-marks">İşaretleri temizle</button>` : ''}
    </div><div class="road">`;
  if (!steps.length) html += `<div class="note">Seviye sırasına göre adımlar yaz. Örnek: <b>${esc(t.levelLabel)} 10</b> — "Dex 20'ye çıkar, Uchigatana al". Sıradaki adım üstte öne çıkar; oynarken işaretlersin.</div>`;
  let markerDone = false; let shown = 0;
  for (const s of steps) {
    if (!markerDone && s.level > b.level) {
      markerDone = true;
      if (steps.some(x => x.level <= b.level)) html += `<div class="lvl-sep">▼ Şu an: ${esc(t.levelLabel)} ${b.level}</div>`;
    }
    if (S.ui.hideDone && s.done) continue;
    shown++;
    const st = stepState(b, s, n);
    html += `<div class="step ${st}">
      <input type="checkbox" class="chk" data-bind="step-done" data-id="${s.id}" ${s.done ? 'checked' : ''} aria-label="Tamamlandı">
      <div class="lv">${esc(t.levelLabel.length > 7 ? t.levelLabel.slice(0, 6) + '.' : t.levelLabel)}<b>${s.level}</b></div>
      <div class="tx">${esc(s.text)}</div>
      <div class="ac"><button class="btn ghost sm icon" data-act="step-edit" data-id="${s.id}" aria-label="Düzenle" title="Düzenle">✎</button><button class="btn ghost sm icon" data-act="step-del" data-id="${s.id}" aria-label="Sil" title="Sil">✕</button></div>
    </div>`;
  }
  if (S.ui.hideDone && steps.length && !shown) html += `<div class="note">Görünen adım yok — hepsi tamamlanmış.</div>`;
  html += `</div>
    <div class="addstep">
      <input type="number" id="newLv" inputmode="numeric" min="0" value="${Math.max(b.level, lastLv)}" aria-label="${esc(t.levelLabel)}">
      <textarea id="newTx" rows="1" placeholder="Ne yapılacak? ör. Dex 20'ye çıkar, Uchigatana al (Enter = ekle)" maxlength="600"></textarea>
      <button class="btn gold" data-act="step-add">＋ Adım ekle</button>
    </div>`;
  return html;
}
function addStepFromForm() {
  const b = S.cur; if (!b) return;
  const tx = $('#newTx'), lv = $('#newLv');
  const text = tx.value.trim(); if (!text) { tx.focus(); return; }
  b.steps.push({ id: uid(), level: Math.max(0, num(lv.value, b.level)), text, done: false });
  saveBuild(b, true); const keepLv = lv.value; rerender();
  const nl = $('#newLv'); if (nl) nl.value = keepLv; const nt = $('#newTx'); if (nt) nt.focus();
}
async function editStep(id) {
  const b = S.cur; const s = b.steps.find(x => x.id === id); if (!s) return; const t = tplById(b.templateId);
  const r = await openDlg(`<h2>Adımı düzenle</h2>
    <label class="f"><span>${esc(t.levelLabel)}</span><input name="lv" type="number" inputmode="numeric" min="0" value="${s.level}"></label>
    <label class="f"><span>Ne yapılacak</span><textarea name="tx" required maxlength="600">${esc(s.text)}</textarea></label>
    <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" class="chk" name="done" ${s.done ? 'checked' : ''}> Tamamlandı</label>
    <div class="foot"><button class="btn ghost" value="" formnovalidate>Vazgeç</button><button class="btn gold" value="ok">Kaydet</button></div>`);
  if (r.v !== 'ok') return;
  s.level = Math.max(0, num(r.f.elements.lv.value, s.level)); s.text = r.f.elements.tx.value.trim() || s.text; s.done = r.f.elements.done.checked;
  saveBuild(b, true); rerender();
}
function parseBulk(text, startLv) {
  const out = []; let lv = startLv;
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.replace(/^\s*(?:[-*•]|\d+[.)](?=\s+\D))\s*/, '').trim(); if (!line) continue;
    const m = line.match(/^(?:seviye|level|lvl|lv|sv|aşama|asama|sl|rl)?\.?\s*(\d{1,4})\s*(?:[:.\-–—)|]|\s-\s)\s*(.+)$/i);
    if (m) { lv = Number(m[1]); out.push({ level: lv, text: m[2].trim() }); } else out.push({ level: lv, text: line });
  }
  return out;
}
async function bulkSteps() {
  const b = S.cur; const t = tplById(b.templateId);
  const r = await openDlg(`<h2>Toplu adım ekle</h2>
    <p class="muted small" style="margin:0">Her satır bir adım. Satırın başına ${esc(t.levelLabel.toLowerCase())} yazarsan o seviyeye eklenir; yazmazsan bir önceki satırın seviyesini alır.</p>
    <textarea name="tx" class="big" placeholder="10: Dex 20'ye çıkar\n15 - Uchigatana al, Bloody Slash bağla\nSeviye 30: Vigor 40\nMargit'i yen"></textarea>
    <div class="foot"><button class="btn ghost" value="" formnovalidate>Vazgeç</button><button class="btn gold" value="ok">Ekle</button></div>`);
  if (r.v !== 'ok') return;
  const list = parseBulk(r.f.elements.tx.value, b.level);
  if (!list.length) return;
  list.forEach(x => b.steps.push({ id: uid(), level: x.level, text: x.text, done: false }));
  saveBuild(b, true); toast(`${list.length} adım eklendi`); rerender();
}

/* ---------- Nitelikler ---------- */
function attrsHtml(b, t) {
  if (!t.attrs.length) return `<div class="panel"><div class="note">"${esc(t.name)}" profilinde nitelik yok. Bu oyunda puan dağıtıyorsan profile nitelik ekleyebilirsin.</div>
    <div class="btns" style="margin-top:12px"><a class="btn" href="#/profiller/${t.id}">Profili düzenle</a></div></div>`;
  const rows = t.attrs.map(a => {
    const v = b.attrs[a.key] || (b.attrs[a.key] = { cur: a.base, target: a.base });
    return `<div class="attr" data-attr="${a.key}"><div class="nm">${esc(a.name)}</div>
      <input type="number" inputmode="numeric" value="${v.cur}" min="${a.min}" max="${a.max}" data-bind="attr" data-k="${a.key}" data-f="cur" aria-label="${esc(a.name)} şu an">
      <input type="number" inputmode="numeric" class="tg" value="${v.target}" min="${a.min}" max="${a.max}" data-bind="attr" data-k="${a.key}" data-f="target" aria-label="${esc(a.name)} hedef">
      <div class="abar">${barInner(v, scaleOf(b, t))}</div></div>`;
  }).join('');
  return `<div class="panel">
    <div class="panel-h"><h2>${esc(t.attrLabel)}</h2><span class="dim small">${esc(modeText(t))}</span></div>
    <div class="calc" id="calc">${calcHtml(b, t)}</div>
    <div class="attrs"><div class="attr head"><div>Nitelik</div><div style="text-align:center">Şu an</div><div style="text-align:center">Hedef</div><div>Durum</div></div>${rows}</div>
    <div class="legend"><span><i style="background:linear-gradient(90deg,#3c6fd6,#79b2ff)"></i>Şu an</span><span><i style="background:rgba(217,180,90,.3);border-right:2px solid var(--gold)"></i>Hedef</span><span><i style="background:linear-gradient(90deg,#3f9e62,#8fe8ae)"></i>Hedefe ulaştı</span></div>
    ${t.note ? `<div class="note" style="margin-top:14px">${esc(t.note)}</div>` : ''}
    <div class="btns" style="margin-top:12px"><a class="btn sm ghost" href="#/profiller/${t.id}">Nitelikleri / hesabı düzenle</a></div>
  </div>`;
}
function scaleOf(b, t) { let m = 1; for (const a of t.attrs) { const v = b.attrs[a.key] || {}; m = Math.max(m, num(v.cur), num(v.target)); } return m; }
function barInner(v, scale) {
  const c = Math.max(0, num(v.cur)), tg = Math.max(0, num(v.target));
  const cls = tg > 0 && c > tg ? 'over' : (tg > 0 && c >= tg ? 'full' : '');
  return `<div class="t" style="width:${Math.min(100, tg / scale * 100)}%"></div><div class="c ${cls}" style="width:${Math.min(100, c / scale * 100)}%"></div>`;
}
function calcHtml(b, t) {
  const c = calcPoints(b, t);
  let h = c.lines.map(x => `<div class="stat ${x.hi ? 'hi' : ''} ${x.bad ? 'bad' : ''}"><div class="k">${esc(x.k)}</div><div class="v">${x.v}</div></div>`).join('');
  if (t.mode === 'souls' && c.curLevel !== b.level) h += `<div class="stat"><div class="k">Girdiğin ${esc(t.levelLabel.toLowerCase())}: ${b.level}</div><button class="btn sm" style="margin-top:4px" data-act="lvl-from-attrs">${c.curLevel} yap</button></div>`;
  return h;
}

/* ---------- Ekipman ---------- */
function gearHtml(b, t) {
  const p = progress(b);
  const missing = t.slots.filter(s => !b.gear.some(g => g.slot === s));
  return `<div class="panel">
    <div class="panel-h"><h2>Ekipman</h2><span class="muted small" id="gearCount">Alınan: ${p.gotGear}/${p.totalGear}</span></div>
    <div class="rows-h gear"><div>✓</div><div>Yuva</div><div>Hedef eşya</div><div>Nereden bulunur</div><div></div></div>
    <div class="rows">${b.gear.map(g => `<div class="row gear ${g.got ? 'got' : ''}">
      <input type="checkbox" class="chk" data-bind="gear" data-id="${g.id}" data-f="got" ${g.got ? 'checked' : ''} aria-label="Alındı" title="Alındı">
      <input class="slot" value="${esc(g.slot)}" data-bind="gear" data-id="${g.id}" data-f="slot" placeholder="Yuva" maxlength="60" aria-label="Yuva">
      <input class="item" value="${esc(g.item)}" data-bind="gear" data-id="${g.id}" data-f="item" placeholder="Hedef eşya" maxlength="120" aria-label="Hedef eşya">
      <input class="src" value="${esc(g.source)}" data-bind="gear" data-id="${g.id}" data-f="source" placeholder="Nereden bulunur" maxlength="200" aria-label="Nereden bulunur">
      <button class="btn ghost sm icon del" data-act="gear-del" data-id="${g.id}" aria-label="Sil" title="Satırı sil">✕</button></div>`).join('') || '<div class="note">Ekipman satırı yok.</div>'}</div>
    <div class="btns" style="margin-top:12px"><button class="btn sm" data-act="gear-add">＋ Satır ekle</button>
      ${missing.length ? `<button class="btn sm ghost" data-act="gear-slots">Profil yuvalarını ekle (${missing.length})</button>` : ''}
      ${b.gear.some(g => !g.item.trim() && !g.got) ? `<button class="btn sm ghost" data-act="gear-clean">Boş satırları sil</button>` : ''}</div>
  </div>`;
}

/* ---------- Yetenekler ---------- */
function skillsHtml(b, t) {
  const got = b.skills.filter(s => s.got).length;
  return `<div class="panel">
    <div class="panel-h"><h2>${esc(t.skillLabel)}</h2><span class="muted small" id="skillCount">Alınan: ${got}/${b.skills.length}</span></div>
    <datalist id="kinds">${t.skillKinds.map(k => `<option value="${esc(k)}">`).join('')}</datalist>
    ${b.skills.length ? `<div class="rows-h skill"><div>✓</div><div>Ad</div><div>Tür</div><div>${esc(t.levelLabel.slice(0, 4))}.</div><div>Not</div><div></div></div>` : ''}
    <div class="rows">${b.skills.map(s => `<div class="row skill ${s.got ? 'got' : ''}">
      <input type="checkbox" class="chk" data-bind="skill" data-id="${s.id}" data-f="got" ${s.got ? 'checked' : ''} aria-label="Alındı" title="Alındı / açıldı">
      <input class="nm" value="${esc(s.name)}" data-bind="skill" data-id="${s.id}" data-f="name" placeholder="Ad" maxlength="100" aria-label="Ad">
      <input class="kind" value="${esc(s.kind)}" data-bind="skill" data-id="${s.id}" data-f="kind" placeholder="Tür" list="kinds" maxlength="40" aria-label="Tür">
      <input class="slv" type="number" inputmode="numeric" value="${s.level}" data-bind="skill" data-id="${s.id}" data-f="level" placeholder="${esc(t.levelLabel.slice(0, 3))}." aria-label="${esc(t.levelLabel)}">
      <input class="nt" value="${esc(s.note)}" data-bind="skill" data-id="${s.id}" data-f="note" placeholder="Not (ör. gereken Int 25)" maxlength="200" aria-label="Not">
      <button class="btn ghost sm icon del" data-act="skill-del" data-id="${s.id}" aria-label="Sil" title="Sil">✕</button></div>`).join('') || `<div class="note">Henüz kayıt yok. Büyüleri, becerileri, perk'leri buraya ekle.</div>`}</div>
    <div class="btns" style="margin-top:12px"><button class="btn sm" data-act="skill-add">＋ Ekle</button>${b.skills.length > 1 ? `<button class="btn sm ghost" data-act="skill-sort">${esc(t.levelLabel)} sırasına diz</button>` : ''}</div>
  </div>`;
}

/* ---------- Notlar ---------- */
function notesHtml(b, t) {
  const extra = Object.keys(b.fields).filter(k => !t.fields.includes(k) && b.fields[k].trim());
  return `<div class="panel stack">
    ${t.fields.map(k => `<label class="f"><span>${esc(k)}</span><textarea rows="3" data-bind="field" data-k="${esc(k)}" style="min-height:70px">${esc(b.fields[k] || '')}</textarea></label>`).join('')}
    ${extra.map(k => `<label class="f"><span>${esc(k)} <small>(profilde artık yok)</small></span><textarea rows="2" data-bind="field" data-k="${esc(k)}" style="min-height:60px">${esc(b.fields[k])}</textarea></label>`).join('')}
    <label class="f"><span>Notlar</span><textarea data-bind="notes" style="min-height:220px" placeholder="Serbest notlar: rotasyon, boss taktikleri, alternatif eşyalar…">${esc(b.notes)}</textarea></label>
    <div class="dim small">Yazdıkların otomatik kaydedilir. Oluşturma: ${fmtDate(b.createdAt)} · Son değişiklik: ${fmtDate(b.updatedAt)}</div>
  </div>`;
}

/* ---------- build menüsü ---------- */
async function buildMenu() {
  const b = S.cur;
  const r = await openDlg(`<h2>${esc(b.name)}</h2>
    <div class="stack">
      <button class="btn" value="share">⇪ Dosya olarak paylaş / indir</button>
      <button class="btn" value="dup">⧉ Çoğalt</button>
      <button class="btn" value="cmp">⇄ Başka bir buildle karşılaştır</button>
      <button class="btn danger" value="del">✕ Build'i sil</button>
    </div>
    <div class="foot"><button class="btn ghost" value="" formnovalidate>Kapat</button></div>`);
  if (r.v === 'share') shareBuild(b);
  else if (r.v === 'dup') duplicateBuild(b);
  else if (r.v === 'cmp') { S.ui.cmpA = b.id; if (S.ui.cmpB === b.id || !S.builds.some(x => x.id === S.ui.cmpB)) S.ui.cmpB = (S.builds.find(x => x.id !== b.id) || {}).id || ''; saveUi(); go('#/karsilastir'); }
  else if (r.v === 'del') {
    if (await confirmDlg('Build silinsin mi?', `<b>${esc(b.name)}</b> kalıcı olarak silinecek. Önce yedek almak istersen Yedek sekmesini kullan.`, 'Sil', true)) {
      S.builds = S.builds.filter(x => x.id !== b.id); await DB.del('builds', b.id); toast('Silindi'); go('#/');
    }
  }
}
async function duplicateBuild(b) {
  const r = await openDlg(`<h2>Çoğalt</h2><p class="muted" style="margin:0">Kopya nasıl başlasın?</p>
    <div class="stack"><button class="btn gold" value="fresh">Boş başla (işaretler ve seviye sıfırlanır — yeni tur için)</button><button class="btn" value="same">Aynen kopyala</button></div>
    <div class="foot"><button class="btn ghost" value="" formnovalidate>Vazgeç</button></div>`);
  if (!r.v) return;
  const c = normalizeBuild(JSON.parse(JSON.stringify(b)));
  c.id = 'b-' + uid(); c.name = b.name + ' (kopya)'; c.createdAt = Date.now(); c.fav = false;
  c.steps.forEach(s => { s.id = uid(); }); c.gear.forEach(g => { g.id = uid(); }); c.skills.forEach(s => { s.id = uid(); });
  if (r.v === 'fresh') {
    const t = tplById(c.templateId);
    c.level = 1; c.steps.forEach(s => { s.done = false; }); c.gear.forEach(g => { g.got = false; }); c.skills.forEach(s => { s.got = false; });
    for (const a of t.attrs) if (c.attrs[a.key]) c.attrs[a.key].cur = a.base;
  }
  S.builds.push(c); await saveBuild(c, true); toast('Kopya oluşturuldu'); go('#/b/' + c.id);
}
function shareObj(b) { return { app: APP_ID, kind: 'build', version: DATA_VERSION, exportedAt: new Date().toISOString(), template: tplById(b.templateId), build: b }; }
async function shareBuild(b) {
  const text = JSON.stringify(shareObj(b), null, 1);
  const name = slugify(b.name) + '.build.json';
  let canShare = false, file = null;
  try { file = new File([text], name, { type: 'application/json' }); canShare = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { canShare = false; }
  const r = await openDlg(`<h2>Build'i paylaş</h2>
    <p class="muted" style="margin:0">Dosya, profil ayarlarıyla birlikte <b>${esc(name)}</b> olarak kaydedilir. Karşı taraf Yedek sekmesinden "Dosya aç" ile ekler.</p>
    <div class="stack">${canShare ? `<button class="btn gold" value="share">Paylaş… (WhatsApp, Drive vb.)</button>` : ''}<button class="btn ${canShare ? '' : 'gold'}" value="dl">Dosyayı indir</button></div>
    <div class="foot"><button class="btn ghost" value="" formnovalidate>Vazgeç</button></div>`);
  if (r.v === 'share') { try { await navigator.share({ files: [file], title: b.name }); } catch (e) { if (e.name !== 'AbortError') { download(name, text); } } }
  else if (r.v === 'dl') { download(name, text); toast('Dosya indirildi'); }
}
async function claudeCopy() {
  const b = S.cur; const t = tplById(b.templateId);
  const base = buildToText(b, t);
  const ask = `\n\n---\nBu build'i değerlendir: eksikleri, sıralama hatalarını ve iyileştirmeleri söyle. En sonda düzeltilmiş planı Build Planlayıcı uygulamama yapıştırabilmem için şu JSON biçiminde ver:\n${claudeExample(t)}`;
  const r = await openDlg(`<h2>Claude için kopyala</h2>
    <p class="muted small" style="margin:0">Bu metni Claude'a yapıştır. İstersen sonuna "düzeltilmiş hâlini JSON ver" isteği eklenir; gelen JSON'u Claude sekmesinde bu build'in üzerine uygulayabilirsin.</p>
    <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" class="chk" id="askJson"> Sonuna JSON isteğini ekle</label>
    <textarea class="big" id="ccText" readonly>${esc(base)}</textarea>
    <div class="foot"><button class="btn ghost" value="" formnovalidate>Kapat</button><button type="button" class="btn gold" id="ccCopy">Kopyala</button></div>`,
    f => {
      const ta = $('#ccText', f);
      $('#askJson', f).onchange = e => { ta.value = base + (e.target.checked ? ask : ''); };
      $('#ccCopy', f).onclick = async () => { const ok = await copyText(ta.value); toast(ok ? 'Panoya kopyalandı — Claude\'a yapıştır' : 'Kopyalanamadı; metni seçip elle kopyala', !ok); if (ok) $('#dlg').close(''); };
    });
  return r;
}

/* =================================================================
   PROFİLLER
   ================================================================= */
function renderProfiles() {
  S.cur = null;
  const missing = DEFAULT_TEMPLATES.filter(d => !S.templates.some(t => t.id === d.id));
  view().innerHTML = `<div class="page-h"><h1>Oyun profilleri</h1><button class="btn gold" data-act="tpl-new">＋ Yeni profil</button></div>
    <p class="muted" style="margin-top:-6px">Profil = bir oyunun şablonu: nitelik adları, puan hesabı, ekipman yuvaları ve ek alanlar. Oyun verisi gömülü değil; alanları sen düzenlersin.</p>
    <div class="tpl-list">${S.templates.map(t => {
      const n = buildsOf(t.id).length;
      return `<div class="tpl" style="--c:${t.color}"><h3>${esc(t.name)}</h3>
        <div class="sub">${t.attrs.length ? esc(t.attrs.map(a => a.name).join(', ')) : 'Nitelik yok'}</div>
        <div class="sub">${esc(modeText(t))} · ${t.slots.length} yuva · ${t.fields.length} ek alan</div>
        <div class="sub">${n ? `<b style="color:var(--text)">${n}</b> build kullanıyor` : 'Kullanan build yok'}</div>
        <div class="btns"><a class="btn sm" href="#/profiller/${t.id}">Düzenle</a><button class="btn sm ghost" data-act="tpl-dup" data-id="${t.id}">Çoğalt</button><button class="btn sm ghost" data-act="tpl-del" data-id="${t.id}">Sil</button></div></div>`;
    }).join('')}</div>
    ${missing.length ? `<div class="panel" style="margin-top:16px"><div class="panel-h"><h3>Silinmiş hazır profiller</h3></div><p class="muted small" style="margin-top:0">${esc(missing.map(m => m.name).join(', '))}</p><button class="btn sm" data-act="tpl-restore">Hazır profilleri geri getir</button></div>` : ''}`;
}
function renderProfileEdit(id) {
  S.cur = null;
  if (!S.draft || S.draft.id !== id) {
    if (id === 'yeni') {
      const g = DEFAULT_TEMPLATES.find(t => t.id === 'tpl-genel');
      S.draft = { id, isNew: true, t: normalizeTemplate({ ...JSON.parse(JSON.stringify(g)), id: 'tpl-' + uid(), name: '', builtIn: false, note: '' }) };
    } else {
      const t = S.templates.find(x => x.id === id);
      if (!t) { toast('Profil bulunamadı', true); location.hash = '#/profiller'; return; }
      S.draft = { id, isNew: false, t: JSON.parse(JSON.stringify(t)) };
    }
  }
  const t = S.draft.t; const def = DEFAULT_TEMPLATES.find(d => d.id === t.id);
  const mv = (list, i, n) => `<div class="mv"><button class="btn ghost sm icon" data-act="tb-mv" data-l="${list}" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Yukarı">↑</button><button class="btn ghost sm icon" data-act="tb-mv" data-l="${list}" data-i="${i}" data-d="1" ${i === n - 1 ? 'disabled' : ''} aria-label="Aşağı">↓</button><button class="btn ghost sm icon" data-act="tb-del" data-l="${list}" data-i="${i}" aria-label="Sil">✕</button></div>`;
  view().innerHTML = `<div class="page-h"><h1>${S.draft.isNew ? 'Yeni profil' : 'Profili düzenle'}</h1><a class="btn ghost" href="#/profiller" data-act="tb-cancel">Vazgeç</a><button class="btn gold" data-act="tb-save">Kaydet</button></div>
  <div class="panel stack">
    <div class="grid3">
      <label class="f"><span>Oyun adı</span><input data-tb="name" value="${esc(t.name)}" maxlength="80" placeholder="ör. Lies of P"></label>
      <label class="f"><span>Seviye etiketi <small>(Seviye, Aşama, SL…)</small></span><input data-tb="levelLabel" value="${esc(t.levelLabel)}" maxlength="20"></label>
      <label class="f"><span>Renk</span><input type="color" data-tb="color" value="${esc(t.color)}" style="padding:3px;height:40px"></label>
    </div>
  </div>
  <div class="panel stack">
    <div class="panel-h" style="margin:0"><h2>Nitelikler & puan hesabı</h2></div>
    <div class="grid2">
      <label class="f"><span>Bölüm başlığı</span><input data-tb="attrLabel" value="${esc(t.attrLabel)}" maxlength="40"></label>
      <label class="f"><span>Puan hesabı</span><select data-tb="mode">
        <option value="none" ${t.mode === 'none' ? 'selected' : ''}>Serbest — sadece şu an / hedef</option>
        <option value="souls" ${t.mode === 'souls' ? 'selected' : ''}>Souls tarzı — seviye = toplam − sabit</option>
        <option value="budget" ${t.mode === 'budget' ? 'selected' : ''}>Puan bütçesi — başlangıç + seviye başı</option></select></label>
    </div>
    ${t.mode === 'souls' ? `<label class="f" style="max-width:260px"><span>Sabit <small>(Elden Ring 79, DS3 89)</small></span><input type="number" data-tb="offset" value="${t.offset}"></label>` : ''}
    ${t.mode === 'budget' ? `<div class="grid2" style="max-width:520px"><label class="f"><span>Başlangıç puanı</span><input type="number" data-tb="start" value="${t.start}"></label><label class="f"><span>Seviye başına puan <small>(0.25 = 4 seviyede 1)</small></span><input type="number" step="0.05" data-tb="perLevel" value="${t.perLevel}"></label></div><div class="note">Harcanan puan = her niteliğin "şu an" değeri − başlangıç değeri.</div>` : ''}
    <div class="edlist">
      ${t.attrs.length ? `<div class="edrow attr4 mini-h"><div>Ad</div><div>Başlangıç</div><div>En az</div><div>En çok</div><div></div></div>` : ''}
      ${t.attrs.map((a, i) => `<div class="edrow attr4"><input data-tb="attr" data-i="${i}" data-f="name" value="${esc(a.name)}" maxlength="40" aria-label="Nitelik adı"><input type="number" data-tb="attr" data-i="${i}" data-f="base" value="${a.base}" aria-label="Başlangıç"><input type="number" data-tb="attr" data-i="${i}" data-f="min" value="${a.min}" aria-label="En az"><input type="number" data-tb="attr" data-i="${i}" data-f="max" value="${a.max}" aria-label="En çok">${mv('attrs', i, t.attrs.length)}</div>`).join('')}
    </div>
    <div><button class="btn sm" data-act="tb-add" data-l="attrs">＋ Nitelik ekle</button></div>
  </div>
  <div class="cols2">
    <div class="panel stack">
      <div class="panel-h" style="margin:0"><h2>Ekipman yuvaları</h2></div>
      <div class="edlist">${t.slots.map((s, i) => `<div class="edrow one"><input data-tb="slot" data-i="${i}" value="${esc(s)}" maxlength="60" aria-label="Yuva">${mv('slots', i, t.slots.length)}</div>`).join('')}</div>
      <div><button class="btn sm" data-act="tb-add" data-l="slots">＋ Yuva ekle</button></div>
      <div class="dim small">Yeni yuvalar, bu profili kullanan buildlere de eklenir.</div>
    </div>
    <div class="panel stack">
      <div class="panel-h" style="margin:0"><h2>Ek alanlar & yetenekler</h2></div>
      <div class="edlist">${t.fields.map((s, i) => `<div class="edrow one"><input data-tb="field" data-i="${i}" value="${esc(s)}" maxlength="60" aria-label="Alan adı">${mv('fields', i, t.fields.length)}</div>`).join('') || '<div class="dim small">Ek alan yok. (ör. "Yükselme", "Hareketler")</div>'}</div>
      <div><button class="btn sm" data-act="tb-add" data-l="fields">＋ Alan ekle</button></div>
      <label class="f"><span>Yetenek bölümü başlığı</span><input data-tb="skillLabel" value="${esc(t.skillLabel)}" maxlength="40"></label>
      <label class="f"><span>Yetenek türleri <small>(virgülle)</small></span><input data-tb="skillKinds" value="${esc(t.skillKinds.join(', '))}" maxlength="300"></label>
    </div>
  </div>
  <div class="panel stack">
    <label class="f"><span>Profil notu <small>(Nitelikler sekmesinde görünür)</small></span><textarea data-tb="note" style="min-height:70px" maxlength="600">${esc(t.note)}</textarea></label>
    <div class="btns"><button class="btn gold" data-act="tb-save">Kaydet</button>${def ? `<button class="btn ghost" data-act="tb-reset">Hazır ayarlara döndür</button>` : ''}</div>
  </div>`;
}
function tbInput(el) {
  const t = S.draft && S.draft.t; if (!t) return;
  const k = el.dataset.tb, i = num(el.dataset.i, -1);
  if (k === 'attr') { const f = el.dataset.f; t.attrs[i][f] = f === 'name' ? el.value : num(el.value, 0); }
  else if (k === 'slot') t.slots[i] = el.value;
  else if (k === 'field') t.fields[i] = el.value;
  else if (k === 'skillKinds') t.skillKinds = el.value.split(',').map(s => s.trim()).filter(Boolean);
  else if (['offset', 'start', 'perLevel'].includes(k)) t[k] = num(el.value, 0);
  else t[k] = el.value;
  if (k === 'mode') rerender();
}
async function tbSave() {
  const d = S.draft; const t = d.t;
  t.name = t.name.trim();
  if (!t.name) { toast('Oyun adını yaz', true); $('[data-tb=name]').focus(); return; }
  t.attrs = t.attrs.filter(a => a.name.trim());
  t.slots = t.slots.map(s => s.trim()).filter(Boolean); t.fields = t.fields.map(s => s.trim()).filter(Boolean);
  const seen = new Set();
  for (const a of t.attrs) { a.name = a.name.trim(); if (!a.key) a.key = slugify(a.name); while (seen.has(a.key)) a.key += '-2'; seen.add(a.key); if (a.min > a.max) [a.min, a.max] = [a.max, a.min]; }
  const clean = normalizeTemplate(t); clean.builtIn = !!DEFAULT_TEMPLATES.find(x => x.id === clean.id);
  const old = S.templates.find(x => x.id === clean.id);
  let added = 0;
  if (old) {
    const newSlots = clean.slots.filter(s => !old.slots.includes(s));
    for (const b of buildsOf(clean.id)) {
      let ch = false;
      for (const s of newSlots) if (!b.gear.some(g => g.slot === s)) { b.gear.push({ id: uid(), slot: s, item: '', source: '', got: false }); ch = true; added++; }
      for (const a of clean.attrs) if (!b.attrs[a.key]) { b.attrs[a.key] = { cur: a.base, target: a.base }; ch = true; }
      if (ch) saveBuild(b, true);
    }
    Object.assign(old, clean);
  } else S.templates.push(clean);
  sortTemplates(); await saveTpl(clean);
  S.draft = null; toast('Profil kaydedildi' + (added ? ` · buildlere ${added} yuva eklendi` : '')); go('#/profiller');
}
async function tplDelete(id) {
  const t = S.templates.find(x => x.id === id); if (!t) return;
  const n = buildsOf(id).length;
  if (n) { await openDlg(`<h2>Silinemez</h2><p class="muted" style="margin:0"><b>${esc(t.name)}</b> profilini ${n} build kullanıyor. Önce o buildleri silmen ya da başka profile taşıman (Düzenle → Oyun profili) gerekir.</p><div class="foot"><button class="btn gold" value="">Tamam</button></div>`); return; }
  if (!await confirmDlg('Profil silinsin mi?', `<b>${esc(t.name)}</b> silinecek.${t.builtIn ? ' Hazır profilleri sonra geri getirebilirsin.' : ''}`, 'Sil', true)) return;
  S.templates = S.templates.filter(x => x.id !== id); await DB.del('templates', id); toast('Profil silindi'); rerender();
}
async function tplDuplicate(id) {
  const t = S.templates.find(x => x.id === id); if (!t) return;
  const c = normalizeTemplate({ ...JSON.parse(JSON.stringify(t)), id: 'tpl-' + uid(), name: t.name + ' (kopya)', builtIn: false });
  S.templates.push(c); sortTemplates(); await saveTpl(c); toast('Profil çoğaltıldı'); go('#/profiller/' + c.id);
}

/* =================================================================
   KARŞILAŞTIRMA
   ================================================================= */
function renderCompare() {
  S.cur = null;
  const v = view();
  if (S.builds.length < 2) {
    v.innerHTML = `<div class="page-h"><h1>Karşılaştır</h1></div><div class="panel empty"><div class="big">En az iki build gerekli</div><p>İki build'i yan yana koyup niteliklerini, ekipmanını ve yeteneklerini karşılaştırabilirsin.</p><button class="btn gold" data-act="new-build">＋ Build oluştur</button></div>`;
    return;
  }
  const ids = S.builds.map(b => b.id);
  if (!ids.includes(S.ui.cmpA)) S.ui.cmpA = S.builds[0].id;
  if (!ids.includes(S.ui.cmpB) || S.ui.cmpB === S.ui.cmpA) S.ui.cmpB = S.builds.find(b => b.id !== S.ui.cmpA).id;
  const A = S.builds.find(b => b.id === S.ui.cmpA), B = S.builds.find(b => b.id === S.ui.cmpB);
  const ta = tplById(A.templateId), tb = tplById(B.templateId);
  const opt = sel => S.builds.slice().sort((x, y) => x.name.localeCompare(y.name, 'tr')).map(b => `<option value="${b.id}" ${b.id === sel ? 'selected' : ''}>${esc(b.name)} — ${esc(tplById(b.templateId).name)}</option>`).join('');
  const head = (b, t) => { const p = progress(b); const n = nextStep(b); return `<div class="cmp-h" style="--c:${t.color}">
      <div class="cover ${b.cover ? '' : 'none'}" ${b.cover ? `style="background-image:url('${b.cover}')"` : ''}>${b.cover ? '' : `<span>${esc(initials(b.name))}</span>`}</div>
      <div class="in"><span class="badge">${esc(t.name)}</span><h3 style="margin-top:6px"><a href="#/b/${b.id}" style="color:var(--text);text-decoration:none">${esc(b.name)}</a></h3>
      <div class="muted small">${esc(t.levelLabel)} ${b.level} · Adım ${p.doneSteps}/${p.totalSteps}</div>
      <div class="pbar" style="margin-top:6px"><i style="width:${p.steps == null ? 0 : Math.round(p.steps * 100)}%"></i></div>
      ${n ? `<div class="small" style="margin-top:6px"><span class="muted">Sıradaki:</span> ${esc(n.text.length > 80 ? n.text.slice(0, 80) + '…' : n.text)}</div>` : ''}</div></div>`; };
  const info = (b) => `<div class="cmp-list">${[['Sınıf', b.cls], ['Tarz', b.style], ['Hedef', b.goal], ['Etiketler', b.tags.join(', ')]].map(([k, x]) => `<div><span class="k">${k}</span>${x ? esc(x) : '<span class="dim">—</span>'}</div>`).join('')}</div>`;
  const mode = S.ui.cmpMode === 'cur' ? 'cur' : 'target';
  let attrSec = '';
  if (ta.id === tb.id && ta.attrs.length) {
    let scale = 1; ta.attrs.forEach(a => { scale = Math.max(scale, num((A.attrs[a.key] || {})[mode]), num((B.attrs[a.key] || {})[mode])); });
    attrSec = `<div class="cmp-sec panel" style="padding:12px"><div class="panel-h" style="margin-bottom:6px"><h3 style="margin:0">${esc(ta.attrLabel)}</h3>
      <select data-bind="cmpMode" style="width:auto;min-height:32px;padding:4px 8px"><option value="target" ${mode === 'target' ? 'selected' : ''}>Hedef değerler</option><option value="cur" ${mode === 'cur' ? 'selected' : ''}>Şu anki değerler</option></select></div>
      ${ta.attrs.map(a => { const x = num((A.attrs[a.key] || {})[mode]), y = num((B.attrs[a.key] || {})[mode]);
        return `<div class="cmp-attr"><div class="a"><div class="hb" style="width:${x / scale * 70}%"></div><span class="${x > y ? 'win' : ''}">${x}</span></div><div class="nm">${esc(a.name)}</div><div class="b"><span class="${y > x ? 'win' : ''}">${y}</span><div class="hb" style="width:${y / scale * 70}%"></div></div></div>`; }).join('')}
      <div class="cmp-attr" style="border:0"><div class="a"><b>${calcPoints(A, ta)[mode === 'cur' ? 'sumCur' : 'sumTarget']}</b></div><div class="nm">Toplam</div><div class="b"><b>${calcPoints(B, tb)[mode === 'cur' ? 'sumCur' : 'sumTarget']}</b></div></div></div>`;
  }
  const attrCol = (b, t) => (ta.id === tb.id || !t.attrs.length) ? '' : `<div class="cmp-sec"><h3>${esc(t.attrLabel)}</h3><div class="cmp-list">${t.attrs.map(a => { const v = b.attrs[a.key] || {}; return `<div><span class="k">${esc(a.name)}</span>${num(v.cur)} → <b>${num(v.target)}</b></div>`; }).join('')}</div></div>`;
  const itemsA = new Set(A.gear.map(g => norm(g.item)).filter(Boolean)), itemsB = new Set(B.gear.map(g => norm(g.item)).filter(Boolean));
  const skA = new Set(A.skills.map(s => norm(s.name)).filter(Boolean)), skB = new Set(B.skills.map(s => norm(s.name)).filter(Boolean));
  const gearCol = (b, other) => { const list = b.gear.filter(g => g.item.trim()); return `<div class="cmp-sec"><h3>Ekipman</h3><div class="cmp-list">${list.map(g => `<div class="${other.has(norm(g.item)) ? 'same' : ''}"><span class="k">${esc(g.slot)}${g.got ? ' · ✓' : ''}</span>${esc(g.item)}</div>`).join('') || '<div class="dim">—</div>'}</div></div>`; };
  const skCol = (b, t, other) => `<div class="cmp-sec"><h3>${esc(t.skillLabel)}</h3><div class="cmp-list">${b.skills.filter(s => s.name.trim()).map(s => `<div class="${other.has(norm(s.name)) ? 'same' : ''}">${esc(s.name)}${s.kind ? ` <span class="dim small">· ${esc(s.kind)}</span>` : ''}</div>`).join('') || '<div class="dim">—</div>'}</div></div>`;
  v.innerHTML = `<div class="page-h"><h1>Karşılaştır</h1></div>
    <div class="cmp-pick"><label class="f"><span>Sol</span><select data-bind="cmpA">${opt(A.id)}</select></label><div class="vs"><button class="btn sm icon" data-act="cmp-swap" title="Yer değiştir" aria-label="Yer değiştir">⇄</button></div><label class="f"><span>Sağ</span><select data-bind="cmpB">${opt(B.id)}</select></label></div>
    <div class="cmp"><div class="cmp-col">${head(A, ta)}</div><div class="cmp-col">${head(B, tb)}</div></div>
    ${attrSec}
    <div class="cmp">
      <div class="cmp-col"><div class="cmp-sec">${info(A)}</div>${attrCol(A, ta)}${gearCol(A, itemsB)}${skCol(A, ta, skB)}</div>
      <div class="cmp-col"><div class="cmp-sec">${info(B)}</div>${attrCol(B, tb)}${gearCol(B, itemsA)}${skCol(B, tb, skA)}</div>
    </div>
    <p class="dim small" style="margin-top:14px">Altın çerçeveli satırlar iki buildde de olan eşya / yeteneklerdir.</p>`;
}

/* =================================================================
   CLAUDE
   ================================================================= */
function renderClaude() {
  S.cur = null;
  if (!S.templates.some(t => t.id === S.ui.claudeTpl)) S.ui.claudeTpl = S.ui.lastTpl && S.templates.some(t => t.id === S.ui.lastTpl) ? S.ui.lastTpl : S.templates[0].id;
  const t = tplById(S.ui.claudeTpl);
  const targets = S.builds.slice().sort((a, b) => b.updatedAt - a.updatedAt).map(b => `<option value="${b.id}">Üzerine uygula: ${esc(b.name)} (${esc(tplById(b.templateId).name)})</option>`).join('');
  view().innerHTML = `<div class="page-h"><h1>Claude ile build</h1></div>
  <div class="cols2">
    <div class="panel stack">
      <div class="panel-h" style="margin:0"><h2>1 · Claude'dan iste</h2></div>
      <label class="f"><span>Oyun profili</span><select data-bind="claudeTpl">${S.templates.map(x => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      <label class="f"><span>Nasıl bir build istiyorsun?</span><textarea id="wish" style="min-height:90px" placeholder="ör. Katana + kanama, ilk tur, seviye 150'ye kadar adım adım; erken oyunda bulunabilen eşyalar"></textarea></label>
      <button class="btn gold" data-act="claude-prompt">İsteği kopyala</button>
      <div class="note">Kopyalanan metni Claude'a yapıştır. Claude cevabı istenen JSON biçiminde verir; o cevabı sağdaki kutuya yapıştır.</div>
    </div>
    <div class="panel stack">
      <div class="panel-h" style="margin:0"><h2>2 · Cevabı yapıştır</h2></div>
      <textarea id="cjson" class="big" style="min-height:200px;font:12.5px/1.45 ui-monospace,Consolas,monospace" placeholder='{ "oyun": "Elden Ring", "ad": "…", "adimlar": [ … ] }'></textarea>
      <div class="grid2">
        <label class="f"><span>Profil</span><select id="ctpl"><option value="">Otomatik (oyun adına göre)</option>${S.templates.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>
        <label class="f"><span>Nereye</span><select id="ctarget"><option value="">Yeni build olarak ekle</option>${targets}</select></label>
      </div>
      <button class="btn gold" data-act="claude-parse">Önizle</button>
      <div id="cres"></div>
    </div>
  </div>
  <div class="panel" style="margin-top:16px">
    <div class="panel-h"><h2>JSON biçimi</h2><span class="muted small">${esc(t.name)} için örnek</span><button class="btn sm" data-act="copy-format">Biçimi kopyala</button></div>
    <pre class="code" id="fmt">${esc(claudeExample(t))}</pre>
    <div class="grid2" style="margin-top:12px;font-size:.88rem">
      <div class="muted"><b style="color:var(--text)">oyun</b>: profil adıyla eşleşir (yoksa yeni profil açılır)<br><b style="color:var(--text)">nitelikler</b>: <code>{"Vigor": 40}</code> (sadece hedef) ya da <code>{"Vigor": {"simdi": 10, "hedef": 40}}</code><br><b style="color:var(--text)">adimlar</b>: <code>seviye</code> + <code>metin</code>; seviyeye göre sıralanır</div>
      <div class="muted"><b style="color:var(--text)">ekipman</b>: <code>yuva</code>, <code>esya</code>, <code>nereden</code><br><b style="color:var(--text)">yetenekler</b>: <code>ad</code>, <code>tur</code>, <code>seviye</code>, <code>not</code><br><b style="color:var(--text)">alanlar</b>: profilin ek alanları (ör. Yükselme)<br>Var olan build'e uygularken işaretlerin ve şu anki değerlerin korunur.</div>
    </div>
  </div>`;
}
function claudeParse() {
  const res = $('#cres');
  const text = $('#cjson').value;
  if (!text.trim()) { res.innerHTML = `<div class="errline">Önce Claude'un cevabını yapıştır.</div>`; return; }
  let obj;
  try { obj = extractJson(text); } catch (e) { res.innerHTML = `<div class="errline">${esc(e.message)}</div>`; return; }
  const list = Array.isArray(obj) ? obj : (obj && Array.isArray(obj.builds) && obj.kind !== 'backup' ? obj.builds : [obj]);
  if (obj && obj.kind === 'backup') { res.innerHTML = `<div class="errline">Bu bir tam yedek dosyası. Yedek sekmesinden yükle.</div>`; return; }
  const target = $('#ctarget').value; const forceTpl = $('#ctpl').value || (target ? (S.builds.find(b => b.id === target) || {}).templateId : '');
  const items = [];
  for (const o of list) {
    if (!o || typeof o !== 'object') continue;
    try { items.push(buildFromClaude(o, S.templates, forceTpl)); } catch (e) { res.innerHTML = `<div class="errline">Okunamadı: ${esc(e.message)}</div>`; return; }
  }
  if (!items.length) { res.innerHTML = `<div class="errline">JSON içinde build bulunamadı.</div>`; return; }
  if (target && items.length > 1) items.length = 1;
  S.preview = { items, target };
  res.innerHTML = `<div class="result">${items.map(it => { const b = it.build, t = it.template || tplById(b.templateId);
    return `<div class="panel" style="padding:12px;--c:${t.color}"><span class="badge">${esc(t.name)}${it.templateIsNew ? ' · yeni profil' : ''}</span>
      <h3 style="margin:6px 0 4px">${esc(b.name)}</h3>
      <div class="muted small">${b.steps.length} adım · ${Object.keys(b.attrs).length} nitelik · ${b.gear.filter(g => g.item).length} eşya · ${b.skills.length} yetenek</div>
      ${it.notes.map(n => `<div class="small" style="color:var(--warn)">• ${esc(n)}</div>`).join('')}</div>`; }).join('')}
    <button class="btn gold" data-act="claude-apply">${target ? 'Build\'in üzerine uygula' : (items.length > 1 ? `${items.length} build oluştur` : 'Build oluştur')}</button></div>`;
}
async function claudeApply() {
  const pv = S.preview; if (!pv) return;
  let lastId = null;
  for (const it of pv.items) {
    let tpl = it.template;
    if (tpl) {
      const ex = S.templates.find(t => t.id === tpl.id);
      if (!ex) { tpl = normalizeTemplate(tpl); S.templates.push(tpl); await saveTpl(tpl); }
      else if (it.templateChanged) { Object.assign(ex, normalizeTemplate(tpl)); ex.builtIn = !!DEFAULT_TEMPLATES.find(d => d.id === ex.id); await saveTpl(ex); }
    }
    const nb = it.build;
    if (pv.target) {
      const old = S.builds.find(b => b.id === pv.target);
      if (!old) continue;
      const doneTexts = new Set(old.steps.filter(s => s.done).map(s => norm(s.text)));
      nb.steps.forEach(s => { if (doneTexts.has(norm(s.text))) s.done = true; });
      const gotItems = new Set(old.gear.filter(g => g.got).map(g => norm(g.item)));
      nb.gear.forEach(g => { if (g.item && gotItems.has(norm(g.item))) g.got = true; });
      const gotSk = new Set(old.skills.filter(s => s.got).map(s => norm(s.name)));
      nb.skills.forEach(s => { if (gotSk.has(norm(s.name))) s.got = true; });
      for (const k of Object.keys(nb.attrs)) if (old.attrs[k]) nb.attrs[k].cur = old.attrs[k].cur;
      const has = it.present || { attrs: true, steps: true, gear: true, skills: true, fields: true, notes: true };
      Object.assign(old, { name: nb.name, templateId: nb.templateId, cls: nb.cls || old.cls, style: nb.style || old.style, goal: nb.goal || old.goal, tags: nb.tags.length ? nb.tags : old.tags,
        attrs: has.attrs ? { ...old.attrs, ...nb.attrs } : old.attrs, steps: has.steps ? nb.steps : old.steps, gear: has.gear ? nb.gear : old.gear,
        skills: has.skills ? nb.skills : old.skills, fields: { ...old.fields, ...nb.fields }, notes: has.notes ? nb.notes : old.notes });      await saveBuild(old, true); lastId = old.id;
    } else {
      if (S.builds.some(b => b.id === nb.id)) { nb.id = 'b-' + uid(); nb.name += ' (içe aktarılan)'; }
      S.builds.push(nb); await saveBuild(nb, true); lastId = nb.id;
    }
  }
  sortTemplates();
  const n = pv.items.length; S.preview = null;
  toast(pv.target ? 'Build güncellendi' : `${n} build oluşturuldu`);
  if (lastId) go(n === 1 || pv.target ? '#/b/' + lastId : '#/');
}

/* =================================================================
   YEDEK
   ================================================================= */
function renderBackup() {
  S.cur = null;
  const size = new Blob([JSON.stringify({ t: S.templates, b: S.builds })]).size;
  view().innerHTML = `<div class="page-h"><h1>Yedek</h1></div>
  <div class="cols2">
    <div class="panel stack">
      <h2>Yedek al</h2>
      <p class="muted" style="margin:0">${S.builds.length} build, ${S.templates.length} profil · yaklaşık ${(size / 1024).toFixed(0)} KB (kapak görselleri dahil).</p>
      <button class="btn gold" data-act="backup-dl">Yedek dosyası indir (.json)</button>
      <div class="note">Telefon ↔ bilgisayar aktarımı: bir cihazda yedek indir, dosyayı diğerine gönder (WhatsApp, Drive, kablo), orada "Dosya aç" ile yükle.</div>
    </div>
    <div class="panel stack">
      <h2>Dosya aç</h2>
      <p class="muted" style="margin:0">Tam yedek, paylaşılan tek build dosyası (.build.json) ya da Claude JSON'u olabilir.</p>
      <button class="btn" data-act="backup-open">Dosya seç…</button>
      <div id="bres"></div>
    </div>
  </div>
  <div class="panel" style="margin-top:16px">
    <div class="panel-h"><h3>Tehlikeli bölge</h3></div>
    <button class="btn danger sm" data-act="wipe">Her şeyi sil</button>
  </div>`;
}
function backupDl() {
  flushSaves();
  const obj = { app: APP_ID, kind: 'backup', version: DATA_VERSION, exportedAt: new Date().toISOString(), templates: S.templates, builds: S.builds };
  download(`build-planlayici-yedek-${today()}.json`, JSON.stringify(obj));
  toast('Yedek indirildi');
}
async function backupOpen() {
  const file = await pickFile('#fileJson'); if (!file) return;
  let obj;
  try { obj = extractJson(await readFileText(file)); } catch (e) { toast('Dosya okunamadı: ' + e.message, true); return; }
  if (obj && obj.kind === 'backup' && Array.isArray(obj.builds)) {
    const r = await openDlg(`<h2>Yedeği yükle</h2><p class="muted" style="margin:0">Dosyada <b>${obj.builds.length}</b> build ve <b>${(obj.templates || []).length}</b> profil var.</p>
      <div class="stack"><button class="btn gold" value="merge">Birleştir — mevcutlar kalır, aynı olanlar dosyadakiyle güncellenir</button><button class="btn danger" value="replace">Tümünü değiştir — şu anki her şey silinir</button></div>
      <div class="foot"><button class="btn ghost" value="" formnovalidate>Vazgeç</button></div>`);
    if (!r.v) return;
    if (r.v === 'replace') {
      if (!await confirmDlg('Emin misin?', 'Şu anki tüm buildler ve profiller silinip yedektekiler yüklenecek.', 'Değiştir', true)) return;
      await DB.clear('builds'); await DB.clear('templates'); S.builds = []; S.templates = [];
    }
    for (const t of (obj.templates || [])) { const c = normalizeTemplate(t); const i = S.templates.findIndex(x => x.id === c.id); if (i >= 0) S.templates[i] = c; else S.templates.push(c); await DB.put('templates', c); }
    for (const b of obj.builds) { const c = normalizeBuild(b); const i = S.builds.findIndex(x => x.id === c.id); if (i >= 0) S.builds[i] = c; else S.builds.push(c); await DB.put('builds', c); }
    if (!S.templates.length) for (const d of DEFAULT_TEMPLATES) { const c = freshTemplate(d); S.templates.push(c); await DB.put('templates', c); }
    for (const b of S.builds) if (!S.templates.some(t => t.id === b.templateId)) b.templateId = 'tpl-genel';
    sortTemplates(); toast(`Yedek yüklendi: ${obj.builds.length} build`); go('#/');
    return;
  }
  // tek build ya da Claude JSON
  const list = Array.isArray(obj) ? obj : [obj];
  S.preview = { items: list.filter(o => o && typeof o === 'object').map(o => buildFromClaude(o, S.templates, '')), target: '' };
  if (!S.preview.items.length) { toast('Dosyada build bulunamadı', true); return; }
  const names = S.preview.items.map(i => i.build.name).join(', ');
  if (await confirmDlg('Build eklensin mi?', `<b>${esc(names)}</b> eklenecek.${S.preview.items.some(i => i.templateIsNew) ? ' Yeni oyun profili de eklenecek.' : ''}`, 'Ekle')) claudeApply();
}

/* =================================================================
   OLAYLAR
   ================================================================= */
const ACT = {
  'new-build': () => buildDialog(null),
  'edit-build': () => buildDialog(S.cur),
  'build-menu': () => buildMenu(),
  'claude-copy': () => claudeCopy(),
  fav: el => { const b = S.builds.find(x => x.id === el.dataset.id); if (!b) return; b.fav = !b.fav; DB.put('builds', b); el.classList.toggle('on', b.fav); },
  'filter-game': el => { S.ui.game = el.dataset.id; saveUi(); renderHome(); },
  lvl: el => { const b = S.cur; b.level = Math.max(0, b.level + num(el.dataset.d)); saveBuild(b); rerender(); },
  'lvl-from-attrs': () => { const b = S.cur; const c = calcPoints(b, tplById(b.templateId)); b.level = Math.max(0, c.curLevel); saveBuild(b, true); rerender(); },
  'step-add': () => addStepFromForm(),
  'step-edit': el => editStep(el.dataset.id),
  'step-del': async el => { const b = S.cur; const s = b.steps.find(x => x.id === el.dataset.id); if (!s) return; if (!await confirmDlg('Adım silinsin mi?', esc(s.text), 'Sil', true)) return; b.steps = b.steps.filter(x => x !== s); saveBuild(b, true); rerender(); },
  'toggle-done': () => { S.ui.hideDone = !S.ui.hideDone; saveUi(); rerender(); },
  'bulk-steps': () => bulkSteps(),
  'clear-marks': async () => { if (!await confirmDlg('İşaretler temizlensin mi?', 'Tüm adımlar "yapılmadı" olarak işaretlenir.', 'Temizle')) return; S.cur.steps.forEach(s => { s.done = false; }); saveBuild(S.cur, true); rerender(); },
  'gear-add': () => { S.cur.gear.push({ id: uid(), slot: '', item: '', source: '', got: false }); saveBuild(S.cur, true); rerender(); const ins = $$('.row.gear .slot'); if (ins.length) ins[ins.length - 1].focus(); },
  'gear-del': el => { S.cur.gear = S.cur.gear.filter(g => g.id !== el.dataset.id); saveBuild(S.cur, true); rerender(); },
  'gear-slots': () => { const t = tplById(S.cur.templateId); for (const s of t.slots) if (!S.cur.gear.some(g => g.slot === s)) S.cur.gear.push({ id: uid(), slot: s, item: '', source: '', got: false }); saveBuild(S.cur, true); rerender(); },
  'gear-clean': () => { S.cur.gear = S.cur.gear.filter(g => g.item.trim() || g.got || g.source.trim()); saveBuild(S.cur, true); rerender(); },
  'skill-add': () => { S.cur.skills.push({ id: uid(), name: '', kind: '', level: '', note: '', got: false }); saveBuild(S.cur, true); rerender(); const ins = $$('.row.skill .nm'); if (ins.length) ins[ins.length - 1].focus(); },
  'skill-del': el => { S.cur.skills = S.cur.skills.filter(s => s.id !== el.dataset.id); saveBuild(S.cur, true); rerender(); },
  'skill-sort': () => { S.cur.skills.sort((a, b) => (a.level === '' ? 1e9 : a.level) - (b.level === '' ? 1e9 : b.level)); saveBuild(S.cur, true); rerender(); },
  'tpl-new': () => { S.draft = null; go('#/profiller/yeni'); },
  'tpl-dup': el => tplDuplicate(el.dataset.id),
  'tpl-del': el => tplDelete(el.dataset.id),
  'tpl-restore': async () => { for (const d of DEFAULT_TEMPLATES) if (!S.templates.some(t => t.id === d.id)) { const c = freshTemplate(d); S.templates.push(c); await saveTpl(c); } sortTemplates(); toast('Hazır profiller geri geldi'); rerender(); },
  'tb-add': el => { const t = S.draft.t; const l = el.dataset.l; if (l === 'attrs') t.attrs.push({ key: '', name: '', base: 0, min: 0, max: 99 }); else t[l].push(''); rerender(); const ins = $$(`[data-tb=${l === 'attrs' ? 'attr' : l.slice(0, -1)}]`); const last = l === 'attrs' ? ins[ins.length - 4] : ins[ins.length - 1]; if (last) last.focus(); },
  'tb-del': el => { S.draft.t[el.dataset.l].splice(num(el.dataset.i), 1); rerender(); },
  'tb-mv': el => { const arr = S.draft.t[el.dataset.l]; const i = num(el.dataset.i), j = i + num(el.dataset.d); if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; rerender(); },
  'tb-save': () => tbSave(),
  'tb-cancel': () => { S.draft = null; },
  'tb-reset': async () => { const d = DEFAULT_TEMPLATES.find(x => x.id === S.draft.t.id); if (!d) return; if (!await confirmDlg('Hazır ayarlara dönülsün mü?', 'Bu profilde yaptığın değişiklikler kaybolur (kaydetmeden önce görebilirsin).', 'Döndür')) return; S.draft.t = freshTemplate(d); rerender(); toast('Hazır ayarlar yüklendi — Kaydet\'e bas'); },
  'cmp-swap': () => { [S.ui.cmpA, S.ui.cmpB] = [S.ui.cmpB, S.ui.cmpA]; saveUi(); rerender(); },
  'claude-prompt': async () => { const t = tplById(S.ui.claudeTpl); const ok = await copyText(claudePrompt(t, $('#wish').value)); toast(ok ? 'İstek kopyalandı — Claude\'a yapıştır' : 'Kopyalanamadı', !ok); },
  'copy-format': async () => { const ok = await copyText($('#fmt').textContent); toast(ok ? 'Biçim kopyalandı' : 'Kopyalanamadı', !ok); },
  'claude-parse': () => claudeParse(),
  'claude-apply': () => claudeApply(),
  'backup-dl': () => backupDl(),
  'backup-open': () => backupOpen(),
  wipe: async () => {
    if (!await confirmDlg('Her şey silinsin mi?', 'Tüm buildler ve profiller kalıcı olarak silinir. Hazır profiller yeniden yüklenir.', 'Hepsini sil', true)) return;
    await DB.clear('builds'); await DB.clear('templates'); S.builds = []; S.templates = [];
    for (const d of DEFAULT_TEMPLATES) { const c = freshTemplate(d); S.templates.push(c); await saveTpl(c); }
    toast('Her şey silindi'); go('#/');
  }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  if (el.closest('dialog') && el.tagName === 'BUTTON' && el.value && !el.dataset.act) return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  if (el.tagName === 'BUTTON' || el.closest('a.card')) e.preventDefault();
  fn(el, e);
});

function bind(el, ev) {
  const k = el.dataset.bind; const b = S.cur;
  switch (k) {
    case 'q': S.ui.q = el.value; saveUi(); renderCards(); break;
    case 'sort': S.ui.sort = el.value; saveUi(); renderCards(); break;
    case 'cmpA': case 'cmpB': if (ev !== 'change') return; S.ui[k] = el.value; if (S.ui.cmpA === S.ui.cmpB) { const o = S.builds.find(x => x.id !== el.value); S.ui[k === 'cmpA' ? 'cmpB' : 'cmpA'] = o.id; } saveUi(); rerender(); break;
    case 'cmpMode': S.ui.cmpMode = el.value; saveUi(); rerender(); break;
    case 'claudeTpl': S.ui.claudeTpl = el.value; saveUi(); { const t = tplById(el.value); $('#fmt').textContent = claudeExample(t); const s = $('#fmt').parentElement.querySelector('.panel-h .muted'); if (s) s.textContent = t.name + ' için örnek'; } break;
    case 'lvl': if (ev !== 'change') return; b.level = Math.max(0, num(el.value, b.level)); saveBuild(b); rerender(); break;
    case 'step-done': { if (ev !== 'change') return; const s = b.steps.find(x => x.id === el.dataset.id); if (!s) return; s.done = el.checked; saveBuild(b, true); if (s.done) toast('✓ Adım tamamlandı'); rerender(); break; }
    case 'attr': {
      const t = tplById(b.templateId); const v = b.attrs[el.dataset.k] || (b.attrs[el.dataset.k] = { cur: 0, target: 0 });
      if (el.value === '' && ev === 'input') return;
      v[el.dataset.f] = num(el.value, 0); saveBuild(b);
      const sc = scaleOf(b, t);
      $$('.attr[data-attr]').forEach(row => { const a = b.attrs[row.dataset.attr]; if (a) row.querySelector('.abar').innerHTML = barInner(a, sc); });
      const c = $('#calc'); if (c) c.innerHTML = calcHtml(b, t);
      break;
    }
    case 'gear': {
      const g = b.gear.find(x => x.id === el.dataset.id); if (!g) return;
      if (el.dataset.f === 'got') { if (ev !== 'change') return; g.got = el.checked; el.closest('.row').classList.toggle('got', g.got); saveBuild(b, true); const p = progress(b); const gc = $('#gearCount'); if (gc) gc.textContent = `Alınan: ${p.gotGear}/${p.totalGear}`; }
      else { g[el.dataset.f] = el.value; saveBuild(b); }
      break;
    }
    case 'skill': {
      const s = b.skills.find(x => x.id === el.dataset.id); if (!s) return;
      if (el.dataset.f === 'got') { if (ev !== 'change') return; s.got = el.checked; el.closest('.row').classList.toggle('got', s.got); saveBuild(b, true); const sc = $('#skillCount'); if (sc) sc.textContent = `Alınan: ${b.skills.filter(x => x.got).length}/${b.skills.length}`; }
      else if (el.dataset.f === 'level') { s.level = el.value === '' ? '' : num(el.value, ''); saveBuild(b); }
      else { s[el.dataset.f] = el.value; saveBuild(b); }
      break;
    }
    case 'field': b.fields[el.dataset.k] = el.value; saveBuild(b); break;
    case 'notes': b.notes = el.value; saveBuild(b); break;
  }
}
document.addEventListener('input', e => {
  const tb = e.target.closest('[data-tb]'); if (tb) { if (tb.tagName !== 'SELECT') tbInput(tb); return; }
  const el = e.target.closest('[data-bind]'); if (el && el.type !== 'checkbox' && el.tagName !== 'SELECT') bind(el, 'input');
});
document.addEventListener('change', e => {
  const tb = e.target.closest('[data-tb]'); if (tb) { if (tb.tagName === 'SELECT') tbInput(tb); return; }
  const el = e.target.closest('[data-bind]'); if (el && (el.type === 'checkbox' || el.tagName === 'SELECT' || ['lvl', 'cmpA', 'cmpB'].includes(el.dataset.bind))) bind(el, 'change');
});
document.addEventListener('keydown', e => {
  if (e.target.id === 'newTx' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); addStepFromForm(); }
  if (e.target.dataset && e.target.dataset.bind === 'lvl' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
});
window.addEventListener('pagehide', flushSaves);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushSaves(); });

/* ---------------- başlangıç ---------------- */
async function init() {
  loadUi();
  await DB.open();
  try {
    S.templates = (await DB.all('templates')).map(normalizeTemplate);
    const seed = await DB.get('meta', 'seed');
    if (!seed) {
      for (const d of DEFAULT_TEMPLATES) if (!S.templates.some(t => t.id === d.id)) { const c = freshTemplate(d); S.templates.push(c); await DB.put('templates', c); }
      await DB.put('meta', { id: 'seed', v: 1, at: Date.now() });
    }
    if (!S.templates.length) for (const d of DEFAULT_TEMPLATES) { const c = freshTemplate(d); S.templates.push(c); await DB.put('templates', c); }
    S.builds = (await DB.all('builds')).map(normalizeBuild);
  } catch (e) { toast('Veri yüklenemedi: ' + e.message, true); }
  sortTemplates();
  window.addEventListener('hashchange', route);
  route();
  if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* yok */ });
}
init();
