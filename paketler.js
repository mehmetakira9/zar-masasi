'use strict';
/* Kart Atölyesi — kampanya paketleri.
   Her deste bir pakete (kampanyaya) ait olabilir: deck.packId. Boşsa "Paketsiz".
   state.packs: paket listesi · state.packView: 'all' | 'none' | paket kimliği.
   app.js'teki genel fonksiyonları (state, el, $, changed, ask, toast …) kullanır. */

const MAX_PACKS = 50;
let packDraft = null, packMoveDeckId = null, moveDeckId = null;

function packById(id) { return id ? state.packs.find(p => p.id === id) || null : null; }
function viewPackId() { return packById(state.packView) ? state.packView : ''; }
// Yeni deste nereye gitsin: deste ekranındaysan o destenin paketi, değilse açık olan paket.
function defaultPackId() { const d = active(); return screen === 'deck' && d && packById(d.packId) ? d.packId : viewPackId(); }
function packDecks(id) { return state.decks.filter(d => (packById(d.packId) ? d.packId : '') === id); }
function packMeta(decks) { return `${decks.length} deste · ${decks.reduce((s, d) => s + d.cards.length, 0)} kart`; }
const sameName = (a, b) => a.toLocaleLowerCase('tr') === b.toLocaleLowerCase('tr');
function findPackByName(name) { return state.packs.find(p => sameName(p.name, name)) || null; }
function fillPackSelect(select, value, extra = []) {
  select.replaceChildren();
  for (const [v, t] of [...extra, ['', '◌ Paketsiz'], ...state.packs.map(p => [p.id, p.symbol + ' ' + p.name])]) {
    const o = el('option', t); o.value = v; select.append(o);
  }
  select.value = [...select.options].some(o => o.value === value) ? value : select.options[0].value;
}
// Dosyadan gelen paketleri ekler. Aynı kimlik ya da aynı ad varsa mevcut paket kullanılır.
// Dönüş: gelen kimlik → yerel kimlik.
function mergePacks(incoming) {
  const map = new Map();
  for (const p of incoming) {
    const same = state.packs.find(x => x.id === p.id || sameName(x.name, p.name));
    if (same) map.set(p.id, same.id);
    else if (state.packs.length < MAX_PACKS) { state.packs.push(p); map.set(p.id, p.id); }
    else { map.set(p.id, ''); toast('En fazla 50 paket olabilir; bazı desteler Paketsiz eklendi.', true); }
  }
  return map;
}
function showPack(id) { if (drawing) return; state.packView = id; screen = 'home'; changed(); scrollTo({ top: 0, behavior: 'smooth' }); }
function toggleShelf(p) { if (p) p.open = !p.open; else state.looseOpen = state.looseOpen === false; changed(); }

/* ---------- Kenar çubuğu ---------- */
function deckLink(d) {
  const button = el('button', undefined, 'deck-link'), info = el('span'), on = screen === 'deck' && state.activeId === d.id;
  button.classList.toggle('active', on); button.setAttribute('aria-current', on ? 'true' : 'false');
  info.append(el('span', d.name, 'deck-link-name'), el('span', `${d.cards.length} kart · ${C.pool(d).length} çekilebilir`, 'deck-link-meta'));
  button.append(el('span', '◇', 'deck-symbol'), info);
  button.onclick = () => goDeck(d.id);
  return button;
}
function renderSidebar() {
  $('deckCount').textContent = state.packs.length || state.decks.length;
  $('deckCount').title = state.packs.length ? `${state.packs.length} paket · ${state.decks.length} deste` : `${state.decks.length} deste`;
  document.querySelector('.section-label .label-text').textContent = state.packs.length ? 'PAKETLERİM' : 'DESTELERİM';
  $('homeBtn').classList.toggle('active', screen === 'home' && state.packView === 'all');
  $('homeBtn').textContent = state.packs.length ? '▦ Tüm paketler' : '▦ Deste koleksiyonum';
  const list = $('deckList'); list.replaceChildren();
  list.classList.toggle('grouped', state.packs.length > 0);
  if (!state.packs.length) { for (const d of state.decks) list.append(deckLink(d)); return; }
  const groups = state.packs.map(p => ({ pack: p, decks: packDecks(p.id) }));
  const loose = packDecks('');
  if (loose.length) groups.push({ pack: null, decks: loose });
  for (const { pack: p, decks } of groups) {
    const open = p ? p.open : state.looseOpen !== false, key = p ? p.id : 'none';
    const box = el('div', undefined, 'side-shelf'), head = el('div', undefined, 'side-shelf-head');
    box.classList.toggle('closed', !open);
    if (p) box.style.setProperty('--pack', p.color);
    const caret = el('button', open ? '▾' : '▸', 'shelf-caret');
    caret.title = open ? 'Rafı kapat' : 'Rafı aç'; caret.setAttribute('aria-label', caret.title); caret.setAttribute('aria-expanded', String(open));
    caret.onclick = () => toggleShelf(p);
    const name = el('button', undefined, 'side-shelf-name'), info = el('span');
    name.classList.toggle('active', screen === 'home' && state.packView === key);
    info.append(el('span', p ? p.name : 'Paketsiz desteler', 'deck-link-name'), el('span', packMeta(decks), 'deck-link-meta'));
    name.append(el('span', p ? p.symbol : '◌', 'pack-sigil'), info);
    name.title = 'Paketi aç';
    name.onclick = () => showPack(key);
    head.append(caret, name); box.append(head);
    if (open) {
      const wrap = el('div', undefined, 'side-shelf-decks');
      for (const d of decks) wrap.append(deckLink(d));
      if (!decks.length) wrap.append(el('p', 'Henüz deste yok.', 'side-empty'));
      box.append(wrap);
    }
    list.append(box);
  }
}

/* ---------- Ana sayfa ---------- */
function deckTile(d) {
  const tile = el('article', undefined, 'deck-tile'), cover = el('div', undefined, 'deck-tile-cover'), info = el('div', undefined, 'deck-tile-info'),
    bottom = el('div', undefined, 'tile-bottom'), button = el('button', 'Desteyi aç →', 'outline'), move = el('button', '⇄', 'icon-btn'), p = packById(d.packId);
  if (d.cover) cover.style.backgroundImage = `linear-gradient(#10172255,#10172255),url("${d.cover}")`;
  cover.append(el('span', p ? p.symbol : '✧', 'deck-tile-sigil'));
  if (p) cover.style.setProperty('--pack', p.color);
  info.append(el('h3', d.name), el('p', d.description || 'Kendi hikâyelerinle dolduracağın bir deste.'));
  move.title = 'Başka pakete taşı'; move.setAttribute('aria-label', move.title); move.onclick = () => openMove(d.id);
  const right = el('span', undefined, 'tile-buttons'); right.append(move, button);
  bottom.append(el('span', `${d.cards.length} kart`), right); info.append(bottom);
  tile.append(cover, info); button.onclick = () => goDeck(d.id);
  return tile;
}
function deckGrid(decks) { const g = el('div', undefined, 'deck-grid'); for (const d of decks) g.append(deckTile(d)); return g; }
function shelf(p, decks, single) {
  const open = single || (p ? p.open : state.looseOpen !== false);
  const s = el('section', undefined, 'shelf'), head = el('header', undefined, 'shelf-head'), title = el(single ? 'div' : 'button', undefined, 'shelf-title'), actions = el('div', undefined, 'shelf-actions');
  s.classList.toggle('single', single); s.classList.toggle('closed', !open); s.classList.toggle('loose', !p);
  if (p) s.style.setProperty('--pack', p.color);
  if (single && p?.cover) head.style.backgroundImage = `linear-gradient(90deg,var(--panel) 25%,color-mix(in srgb,var(--panel) 55%,transparent)),url("${p.cover}")`;
  const text = el('span', undefined, 'shelf-text');
  text.append(el(single ? 'h2' : 'h3', p ? p.name : 'Paketsiz desteler'), el('small', packMeta(decks)));
  title.append(el('span', p ? p.symbol : '◌', 'pack-sigil big'), text);
  if (!single) { title.append(el('span', open ? '▾' : '▸', 'shelf-caret')); title.setAttribute('aria-expanded', String(open)); title.title = open ? 'Rafı kapat' : 'Rafı aç'; title.onclick = () => toggleShelf(p); }
  const key = p ? p.id : 'none';
  if (single) {
    const add = el('button', '+ Bu pakete deste', 'primary'); add.onclick = () => openDeck(); actions.append(add);
    if (p) {
      const edit = el('button', '✎ Paketi düzenle', 'outline'), exp = el('button', '↓ Paket dosyası', 'outline');
      edit.onclick = () => openPack(p.id); exp.onclick = () => exportPack(p); actions.append(edit, exp);
    }
  } else {
    const go = el('button', 'Paketi aç →', 'outline'); go.onclick = () => showPack(key); actions.append(go);
    if (p) { const edit = el('button', '✎', 'icon-btn'); edit.title = 'Paketi düzenle'; edit.setAttribute('aria-label', edit.title); edit.onclick = () => openPack(p.id); actions.append(edit); }
  }
  head.append(title, actions); s.append(head);
  if (p?.description && open) s.append(el('p', p.description, 'shelf-desc'));
  if (open) {
    if (decks.length) s.append(deckGrid(decks));
    else { const e = el('div', undefined, 'shelf-empty'), b = el('button', '+ Deste ekle', 'outline'); b.onclick = () => { openDeck(); fillPackSelect($('deckPackInput'), p ? p.id : ''); }; e.append(el('span', 'Bu pakette henüz deste yok.'), b); s.append(e); }
  }
  return s;
}
function renderPackTabs() {
  const bar = $('packTabs'); bar.replaceChildren();
  bar.classList.toggle('hidden', !state.packs.length);
  if (!state.packs.length) return;
  const tab = (key, label, count, color) => {
    const b = el('button', undefined, 'pack-tab'); b.classList.toggle('active', state.packView === key);
    b.setAttribute('aria-pressed', String(state.packView === key));
    if (color) b.style.setProperty('--pack', color);
    b.append(el('span', label), el('b', String(count))); b.onclick = () => showPack(key); bar.append(b);
  };
  tab('all', '▦ Tüm paketler', state.decks.length);
  for (const p of state.packs) tab(p.id, p.symbol + ' ' + p.name, packDecks(p.id).length, p.color);
  const loose = packDecks('').length;
  if (loose || state.packView === 'none') tab('none', '◌ Paketsiz', loose);
}
function renderHome() {
  if (state.packView !== 'all' && state.packView !== 'none' && !packById(state.packView)) state.packView = 'all';
  $('homeDeckCount').textContent = state.packs.length ? `${state.packs.length} paket · ${state.decks.length} deste` : `${state.decks.length} deste`;
  renderPackTabs();
  const box = $('deckGrid'); box.replaceChildren();
  if (!state.decks.length && !state.packs.length) {
    const e = el('div', undefined, 'empty'); e.append(el('div', '✧'), el('h2', 'İlk desteni oluştur.'), el('p', 'Kendi kartlarınla başla, hazır bir şablon seç ya da bir kampanya paketi aç.')); box.append(e); return;
  }
  if (state.packView === 'all') {
    if (!state.packs.length) { box.append(deckGrid(state.decks)); return; }
    for (const p of state.packs) box.append(shelf(p, packDecks(p.id), false));
    const loose = packDecks('');
    if (loose.length) box.append(shelf(null, loose, false));
  } else {
    const p = packById(state.packView);
    box.append(shelf(p, packDecks(p ? p.id : ''), true));
  }
}
// Üst yol, deste ekranındaki paket etiketi
function renderPackBits(d) {
  const p = d ? packById(d.packId) : null;
  if (screen === 'home' || !d) {
    const v = packById(state.packView);
    $('breadcrumbName').textContent = v ? v.name : state.packView === 'none' ? 'Paketsiz desteler' : state.packs.length ? 'Tüm paketler' : 'Koleksiyon';
    return;
  }
  $('breadcrumbName').textContent = (p ? p.name + '  /  ' : '') + d.name;
  const link = $('deckPackLink');
  link.textContent = p ? p.symbol + ' ' + p.name : 'SENİN DESTEN · SENİN KURALLARIN';
  link.classList.toggle('on', !!p); link.disabled = !p;
  if (p) link.style.setProperty('--pack', p.color); else link.style.removeProperty('--pack');
  link.title = p ? 'Paketi aç' : '';
}

/* ---------- Paket penceresi ---------- */
function openPack(id = null, moveAfter = null) {
  const existing = packById(id);
  if (!existing && state.packs.length >= MAX_PACKS) { toast('En fazla 50 paket oluşturabilirsin.', true); return; }
  packDraft = existing ? structuredClone(existing) : C.pack({ name: '' });
  packMoveDeckId = moveAfter;
  $('packDialogTitle').textContent = existing ? 'Paketi düzenle' : 'Yeni kampanya paketi';
  $('packNameInput').value = existing ? packDraft.name : '';
  $('packDescInput').value = packDraft.description;
  $('packColorInput').value = packDraft.color;
  $('packSymbolInput').replaceChildren(...C.PACK_SYMBOLS.map(s => { const o = el('option', s); o.value = s; return o; }));
  $('packSymbolInput').value = packDraft.symbol;
  $('packCoverStatus').textContent = packDraft.cover ? 'Kapak görseli eklendi' : 'Görsel seçilmedi';
  $('packError').textContent = '';
  $('packDanger').classList.toggle('hidden', !existing);
  if (existing) $('packDangerText').textContent = `Bu pakette ${packMeta(packDecks(existing.id))} var.`;
  previewPack();
  $('packDialog').showModal(); $('packNameInput').focus();
}
function previewPack() {
  const pv = $('packPreview');
  pv.style.setProperty('--pack', $('packColorInput').value);
  pv.querySelector('.pack-sigil').textContent = $('packSymbolInput').value || '✧';
  pv.querySelector('strong').textContent = $('packNameInput').value.trim() || 'Paket adı';
  pv.style.backgroundImage = packDraft?.cover ? `linear-gradient(90deg,var(--panel2) 30%,color-mix(in srgb,var(--panel2) 50%,transparent)),url("${packDraft.cover}")` : '';
}
for (const id of ['packNameInput', 'packColorInput', 'packSymbolInput']) $(id).oninput = previewPack;
$('packCoverFile').onchange = async () => {
  const file = $('packCoverFile').files[0], draft = packDraft; if (!file) return;
  $('savePackBtn').disabled = true; $('packCoverStatus').textContent = 'Görsel hazırlanıyor…';
  try { draft.cover = await prepareImage(file); $('packCoverStatus').textContent = 'Kapak görseli eklendi'; if (packDraft === draft) previewPack(); }
  catch (e) { toast(e.message, true); $('packCoverStatus').textContent = 'Görsel eklenemedi'; }
  finally { $('savePackBtn').disabled = false; $('packCoverFile').value = ''; }
};
$('removePackCoverBtn').onclick = () => { packDraft.cover = ''; $('packCoverStatus').textContent = 'Görsel seçilmedi'; previewPack(); };
$('packForm').onsubmit = e => {
  e.preventDefault();
  try {
    const name = $('packNameInput').value.trim().slice(0, 60);
    if (!name) throw Error('Paket adı gir.');
    const other = findPackByName(name);
    if (other && other.id !== packDraft.id) throw Error('Bu adda bir paket zaten var.');
    const p = C.pack({ ...packDraft, name, description: $('packDescInput').value.slice(0, 300), color: $('packColorInput').value, symbol: $('packSymbolInput').value });
    const i = state.packs.findIndex(x => x.id === p.id);
    if (i < 0) { if (state.packs.length >= MAX_PACKS) throw Error('En fazla 50 paket oluşturabilirsin.'); state.packs.push(p); }
    else state.packs[i] = p;
    const mover = state.decks.find(d => d.id === packMoveDeckId);
    if (mover) { mover.packId = p.id; mover.updatedAt = Date.now(); toast(`“${mover.name}” → ${p.name}`); }
    else if (i < 0) { state.packView = p.id; screen = 'home'; toast('Paket oluşturuldu. Şimdi desteni ekleyebilir ya da başka desteleri buraya taşıyabilirsin.'); }
    packMoveDeckId = null; $('packDialog').close(); changed();
  } catch (err) { $('packError').textContent = err.message; }
};
$('deletePackKeepBtn').onclick = () => {
  const p = packById(packDraft?.id); if (!p) return;
  ask('Paket silinsin mi?', `“${p.name}” paketi kaldırılacak. İçindeki ${packDecks(p.id).length} deste silinmez, Paketsiz desteler arasına taşınır.`, () => {
    for (const d of state.decks) if (d.packId === p.id) d.packId = '';
    state.packs = state.packs.filter(x => x.id !== p.id);
    if (state.packView === p.id) state.packView = 'all';
    $('packDialog').close(); screen = 'home'; changed(); toast('Paket silindi, desteler Paketsiz’e taşındı.');
  });
};
$('deletePackAllBtn').onclick = () => {
  const p = packById(packDraft?.id); if (!p) return;
  const decks = packDecks(p.id);
  ask('Paket ve desteleri silinsin mi?', `“${p.name}” paketi ve içindeki ${packMeta(decks)} kalıcı olarak silinecek. Çekim geçmişi korunur. Saklamak istersen önce “↓ Paket dosyası” ile indir.`, () => {
    const gone = new Set(decks.map(d => d.id));
    state.decks = state.decks.filter(d => !gone.has(d.id));
    state.packs = state.packs.filter(x => x.id !== p.id);
    if (gone.has(state.activeId)) state.activeId = state.decks[0]?.id || null;
    if (state.packView === p.id) state.packView = 'all';
    $('packDialog').close(); screen = 'home'; changed(); toast('Paket ve desteleri silindi.');
  });
};

/* ---------- Desteyi pakete taşı ---------- */
function openMove(id) {
  const d = state.decks.find(x => x.id === id); if (!d) return;
  moveDeckId = id;
  $('moveText').textContent = `“${d.name}” destesi (${d.cards.length} kart) hangi pakette dursun?`;
  fillPackSelect($('moveSelect'), packById(d.packId) ? d.packId : '');
  $('moveDialog').showModal();
}
$('moveForm').onsubmit = e => {
  e.preventDefault();
  const d = state.decks.find(x => x.id === moveDeckId); if (!d) { $('moveDialog').close(); return; }
  const target = packById($('moveSelect').value) ? $('moveSelect').value : '';
  d.packId = target; d.updatedAt = Date.now(); $('moveDialog').close(); changed();
  toast(`“${d.name}” → ${target ? packById(target).name : 'Paketsiz'}`);
};
$('moveNewPackBtn').onclick = () => { $('moveDialog').close(); openPack(null, moveDeckId); };
$('moveDeckBtn').onclick = () => { const d = active(); if (d) openMove(d.id); };
$('deckPackLink').onclick = () => { const d = active(), p = d && packById(d.packId); if (p) showPack(p.id); };
$('newPackBtn').onclick = () => openPack();
$('sideNewPackBtn').onclick = () => openPack();

/* ---------- Paket dosyası ---------- */
function exportPack(p) {
  const decks = packDecks(p.id), ids = new Set(decks.map(d => d.id));
  jsonDownload({ type: 'kart-atolyesi-paket', version: 1, pack: p, decks, history: state.history.filter(h => ids.has(h.deckId)) }, `${safeName(p.name)}-Paket.json`);
  toast(`“${p.name}” paketi indirildi (${packMeta(decks)}).`);
}

init();
