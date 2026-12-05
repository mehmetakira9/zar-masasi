// Build Planlayıcı — veri katmanı: hazır profiller, IndexedDB, hesaplar, Claude biçimi
'use strict';

const APP_ID = 'build-planlayici';
const DATA_VERSION = 1;

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function slugify(s) {
  const map = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'Ç': 'c', 'Ğ': 'g', 'İ': 'i', 'Ö': 'o', 'Ş': 's', 'Ü': 'u' };
  return String(s || '').replace(/[çğıöşüÇĞİÖŞÜ]/g, c => map[c]).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'alan';
}
function norm(s) { return slugify(s).replace(/-/g, ''); }
function num(v, d = 0) { const n = Number(v); return Number.isFinite(n) ? n : d; }

/* ---------------- Hazır oyun profilleri ---------------- */
// mode: 'none' = sadece şu an/hedef · 'souls' = seviye = toplam − offset · 'budget' = başlangıç puanı + seviye başı puan
function A(names, base, min, max) {
  return names.map(n => ({ key: slugify(n), name: n, base, min, max }));
}
const DEFAULT_TEMPLATES = [
  {
    id: 'tpl-eldenring', name: 'Elden Ring', color: '#d9b45a', levelLabel: 'Seviye', maxLevel: 713,
    mode: 'souls', offset: 79, start: 0, perLevel: 1, attrLabel: 'Nitelikler',
    attrs: A(['Vigor', 'Mind', 'Endurance', 'Strength', 'Dexterity', 'Intelligence', 'Faith', 'Arcane'], 10, 1, 99),
    slots: ['Sağ el 1', 'Sağ el 2', 'Sol el 1', 'Sol el 2', 'Kask', 'Göğüs', 'Eldiven', 'Bacak', 'Tılsım 1', 'Tılsım 2', 'Tılsım 3', 'Tılsım 4', 'Spirit Ash', 'Great Rune'],
    skillLabel: 'Büyüler & Ashes of War', skillKinds: ['Büyü', 'Dua', 'Ash of War', 'Spirit Ash'],
    fields: ['Wondrous Physick', 'Silah geliştirme planı'],
    note: 'Seviye = nitelik toplamı − 79. Başlangıç değerleri sınıfa göre değişir; build oluşturunca "şu an" değerlerini sınıfına göre düzelt.'
  },
  {
    id: 'tpl-darksouls', name: 'Dark Souls (seri)', color: '#e08a4a', levelLabel: 'Soul Level', maxLevel: 802,
    mode: 'souls', offset: 89, start: 0, perLevel: 1, attrLabel: 'Nitelikler',
    attrs: A(['Vigor', 'Attunement', 'Endurance', 'Vitality', 'Strength', 'Dexterity', 'Intelligence', 'Faith', 'Luck'], 10, 1, 99),
    slots: ['Sağ el 1', 'Sağ el 2', 'Sağ el 3', 'Sol el 1', 'Sol el 2', 'Kask', 'Göğüs', 'Eldiven', 'Bacak', 'Yüzük 1', 'Yüzük 2', 'Yüzük 3', 'Yüzük 4'],
    skillLabel: 'Büyüler & mucizeler', skillKinds: ['Büyü', 'Mucize', 'Pyromancy', 'Weapon Art'],
    fields: ['Estus dağılımı', 'Yemin (Covenant)'],
    note: 'Dark Souls III için ayarlı (SL = toplam − 89). DS1 / DS2 için nitelik adlarını ve sabiti bu profilde değiştirebilirsin.'
  },
  {
    id: 'tpl-bg3', name: "Baldur's Gate 3", color: '#b27cf0', levelLabel: 'Seviye', maxLevel: 12,
    mode: 'none', offset: 0, start: 27, perLevel: 0, attrLabel: 'Yetenek puanları',
    attrs: A(['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'], 10, 8, 20),
    slots: ['Yakın ana el', 'Yakın yan el', 'Menzilli ana el', 'Menzilli yan el', 'Kask', 'Zırh', 'Pelerin', 'Eldiven', 'Çizme', 'Kolye', 'Yüzük 1', 'Yüzük 2'],
    skillLabel: 'Büyüler & yetenekler', skillKinds: ['Büyü', 'Cantrip', 'Eylem', 'Pasif'],
    fields: ['Irk / alt ırk', 'Sınıf seviyeleri (ör. Paladin 6 / Warlock 6)', 'Hareketler (Feats)', 'Geçmiş (Background)'],
    note: 'Başlangıçta 27 puanlık dağıtım vardır (8–15 arası); +2/+1 ırk/geçmiş bonusunu şu an değerine kat.'
  },
  {
    id: 'tpl-poe2', name: 'Path of Exile 2', color: '#c6463a', levelLabel: 'Seviye', maxLevel: 100,
    mode: 'none', offset: 0, start: 0, perLevel: 0, attrLabel: 'Nitelik gereksinimleri',
    attrs: A(['Strength', 'Dexterity', 'Intelligence'], 0, 0, 500),
    slots: ['Silah takımı 1', 'Yan el 1', 'Silah takımı 2', 'Yan el 2', 'Kask', 'Zırh', 'Eldiven', 'Bot', 'Kemer', 'Kolye', 'Yüzük 1', 'Yüzük 2', 'Can şişesi', 'Mana şişesi', 'Tılsım (Charm)'],
    skillLabel: 'Beceri taşları & destekler', skillKinds: ['Beceri taşı', 'Destek', 'Spirit', 'Meta'],
    fields: ['Yükselme (Ascendancy) sırası', 'Pasif ağaç notları', 'Direnç hedefleri', 'Pasif ağaç bağlantısı'],
    note: 'Pasif ağacı uygulamaya gömülü değil; önemli düğümleri yol haritasına veya "Pasif ağaç notları"na yaz.'
  },
  {
    id: 'tpl-cyberpunk', name: 'Cyberpunk 2077', color: '#f2e94e', levelLabel: 'Seviye', maxLevel: 60,
    mode: 'budget', offset: 0, start: 7, perLevel: 1, attrLabel: 'Nitelikler',
    attrs: A(['Body', 'Reflexes', 'Technical Ability', 'Intelligence', 'Cool'], 3, 3, 20),
    slots: ['Silah 1', 'Silah 2', 'Silah 3', 'İşletim sistemi', 'Frontal Cortex', 'Arms', 'Skeleton', 'Nervous System', 'Circulatory System', 'Integumentary System', 'Hands', 'Legs', 'Face', 'Eyes'],
    skillLabel: 'Perk & Quickhack', skillKinds: ['Perk', 'Quickhack', 'Relic', 'Siberyazılım'],
    fields: ['Perk notları', 'Relic ağacı'],
    note: '2.0 sürümüne göre yaklaşık: başta 7 puan, her seviyede +1. Farklıysa profilde değiştir.'
  },
  {
    id: 'tpl-dd2', name: "Dragon's Dogma 2", color: '#5fb0d8', levelLabel: 'Seviye', maxLevel: 999,
    mode: 'none', offset: 0, start: 0, perLevel: 0, attrLabel: 'Nitelikler', attrs: [],
    slots: ['Silah', 'Kask', 'Gövde', 'Bacak', 'Pelerin', 'Yüzük 1', 'Yüzük 2'],
    skillLabel: 'Beceriler & augmentler', skillKinds: ['Çekirdek beceri', 'Silah becerisi', 'Augment'],
    fields: ['Meslek (Vocation) geçişleri', 'Pawn (yardımcı) planı'],
    note: 'Nitelik dağıtımı yok; meslek geçişlerini yol haritasına yaz.'
  },
  {
    id: 'tpl-hades2', name: 'Hades II', color: '#9b7bff', levelLabel: 'Aşama', maxLevel: 99,
    mode: 'none', offset: 0, start: 0, perLevel: 0, attrLabel: 'Nitelikler', attrs: [],
    slots: ['Silah', 'Aspect', 'Familiar', 'Keepsake'],
    skillLabel: 'Boon\'lar', skillKinds: ['Saldırı', 'Özel', 'Büyü (Cast)', 'Sprint', 'Mana', 'Duo', 'Legendary', 'Hex'],
    fields: ['Arcana kartları', 'Fear (Vows) ayarı'],
    note: '"Aşama" ile koşu bölgelerini ya da ilerleme hedeflerini sırala.'
  },
  {
    id: 'tpl-bannerlord', name: 'Mount & Blade II', color: '#8fb05a', levelLabel: 'Seviye', maxLevel: 62,
    mode: 'none', offset: 0, start: 0, perLevel: 0, attrLabel: 'Nitelikler',
    attrs: A(['Vigor', 'Control', 'Endurance', 'Cunning', 'Social', 'Intelligence'], 2, 1, 10),
    slots: ['Silah 1', 'Silah 2', 'Silah 3', 'Silah 4', 'Kafa', 'Pelerin', 'Gövde', 'Eldiven', 'Bacak', 'At', 'At zırhı'],
    skillLabel: 'Beceriler & perk\'ler', skillKinds: ['Beceri (Focus)', 'Perk'],
    fields: ['Klan / krallık hedefi', 'Yoldaşlar'],
    note: 'Her 4 seviyede 1 nitelik puanı gelir; focus puanlarını yetenekler listesinde tut.'
  },
  {
    id: 'tpl-valheim', name: 'Valheim', color: '#7fc4a0', levelLabel: 'Aşama', maxLevel: 20,
    mode: 'none', offset: 0, start: 0, perLevel: 0, attrLabel: 'Nitelikler', attrs: [],
    slots: ['Silah', 'Kalkan', 'Yay', 'Kask', 'Göğüs', 'Bacak', 'Pelerin', 'Yardımcı', 'Yiyecek 1', 'Yiyecek 2', 'Yiyecek 3'],
    skillLabel: 'Beceriler', skillKinds: ['Silah becerisi', 'Hayatta kalma'],
    fields: ['Forsaken gücü', 'Üs / yapı planı', 'Mead listesi'],
    note: '"Aşama" = biyom / boss sırası (1: Çayırlar, 2: Kara Orman…).'
  },
  {
    id: 'tpl-witcher3', name: 'The Witcher 3', color: '#c9c9c9', levelLabel: 'Seviye', maxLevel: 100,
    mode: 'none', offset: 0, start: 0, perLevel: 0, attrLabel: 'Yetenek puanı (dal başına)',
    attrs: A(['Combat', 'Signs', 'Alchemy', 'General'], 0, 0, 120),
    slots: ['Çelik kılıç', 'Gümüş kılıç', 'Zırh', 'Eldiven', 'Pantolon', 'Çizme', 'Arbalet', 'Mutagen 1', 'Mutagen 2', 'Mutagen 3', 'Mutagen 4'],
    skillLabel: 'Yetenekler (aktif yuvalar)', skillKinds: ['Combat', 'Signs', 'Alchemy', 'General', 'Mutasyon'],
    fields: ['Rün & glifler', 'İksir / yağ / bomba'],
    note: 'Dallara harcadığın puanları nitelik olarak izle.'
  },
  {
    id: 'tpl-genel', name: 'Genel / Özel', color: '#6fa8ff', levelLabel: 'Seviye', maxLevel: 100,
    mode: 'none', offset: 0, start: 0, perLevel: 1, attrLabel: 'Nitelikler', attrs: [],
    slots: ['Silah', 'Zırh', 'Aksesuar'],
    skillLabel: 'Yetenekler', skillKinds: ['Yetenek', 'Büyü', 'Pasif'],
    fields: [],
    note: 'Her oyun için kullanılabilir. Profiller sekmesinden çoğaltıp kendi oyunun için düzenle.'
  }
];
function freshTemplate(t) {
  const c = JSON.parse(JSON.stringify(t));
  c.builtIn = true; c.updatedAt = Date.now();
  return c;
}
function normalizeTemplate(t) {
  const out = {
    id: t.id || 'tpl-' + uid(), name: String(t.name || 'Adsız oyun').slice(0, 80), color: /^#[0-9a-f]{6}$/i.test(t.color || '') ? t.color : '#6fa8ff',
    levelLabel: t.levelLabel || 'Seviye', maxLevel: num(t.maxLevel, 100), mode: ['none', 'souls', 'budget'].includes(t.mode) ? t.mode : 'none',
    offset: num(t.offset, 0), start: num(t.start, 0), perLevel: num(t.perLevel, 1), attrLabel: t.attrLabel || 'Nitelikler',
    attrs: [], slots: Array.isArray(t.slots) ? t.slots.map(String).filter(Boolean) : [],
    skillLabel: t.skillLabel || 'Yetenekler', skillKinds: Array.isArray(t.skillKinds) ? t.skillKinds.map(String).filter(Boolean) : [],
    fields: Array.isArray(t.fields) ? t.fields.map(String).filter(Boolean) : [], note: t.note || '', builtIn: !!t.builtIn, updatedAt: t.updatedAt || Date.now()
  };
  const seen = new Set();
  for (const a of (Array.isArray(t.attrs) ? t.attrs : [])) {
    if (!a || !a.name) continue;
    let key = a.key || slugify(a.name); while (seen.has(key)) key += '-2'; seen.add(key);
    out.attrs.push({ key, name: String(a.name), base: num(a.base, 0), min: num(a.min, 0), max: num(a.max, 99) });
  }
  return out;
}

/* ---------------- IndexedDB ---------------- */
const DB = {
  db: null, mem: null,
  open() {
    return new Promise(res => {
      let req;
      try { req = indexedDB.open(APP_ID, 1); } catch (e) { this.mem = { builds: new Map(), templates: new Map(), meta: new Map() }; return res(); }
      req.onupgradeneeded = () => {
        const d = req.result;
        for (const s of ['builds', 'templates', 'meta']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' });
      };
      req.onsuccess = () => { this.db = req.result; res(); };
      req.onerror = () => { this.mem = { builds: new Map(), templates: new Map(), meta: new Map() }; res(); };
    });
  },
  tx(store, mode, fn) {
    if (this.mem) return Promise.resolve(fn(null));
    return new Promise((res, rej) => {
      const t = this.db.transaction(store, mode); const s = t.objectStore(store);
      let out; const r = fn(s);
      if (r && 'onsuccess' in r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  },
  all(store) { if (this.mem) return Promise.resolve([...this.mem[store].values()]); return this.tx(store, 'readonly', s => s.getAll()).then(r => r || []); },
  get(store, id) { if (this.mem) return Promise.resolve(this.mem[store].get(id)); return this.tx(store, 'readonly', s => s.get(id)); },
  put(store, obj) { if (this.mem) { this.mem[store].set(obj.id, JSON.parse(JSON.stringify(obj))); return Promise.resolve(); } return this.tx(store, 'readwrite', s => s.put(obj)); },
  del(store, id) { if (this.mem) { this.mem[store].delete(id); return Promise.resolve(); } return this.tx(store, 'readwrite', s => s.delete(id)); },
  clear(store) { if (this.mem) { this.mem[store].clear(); return Promise.resolve(); } return this.tx(store, 'readwrite', s => s.clear()); }
};

/* ---------------- Build modeli ---------------- */
function newBuild(tpl, data = {}) {
  const b = {
    id: 'b-' + uid(), templateId: tpl.id, name: data.name || 'Yeni build', cls: data.cls || '', style: data.style || '', goal: data.goal || '',
    tags: data.tags || [], cover: data.cover || '', level: num(data.level, 1), fav: false,
    attrs: {}, steps: [], gear: tpl.slots.map(s => ({ id: uid(), slot: s, item: '', source: '', got: false })),
    skills: [], fields: {}, notes: '', createdAt: Date.now(), updatedAt: Date.now()
  };
  for (const a of tpl.attrs) b.attrs[a.key] = { cur: a.base, target: a.base };
  return b;
}
function normalizeBuild(b) {
  const out = {
    id: b.id || 'b-' + uid(), templateId: b.templateId || 'tpl-genel', name: String(b.name || 'Adsız build').slice(0, 120),
    cls: String(b.cls || ''), style: String(b.style || ''), goal: String(b.goal || ''),
    tags: Array.isArray(b.tags) ? b.tags.map(String).filter(Boolean) : [], cover: typeof b.cover === 'string' && b.cover.startsWith('data:image/') ? b.cover : '',
    level: num(b.level, 1), fav: !!b.fav, attrs: {}, steps: [], gear: [], skills: [], fields: {}, notes: String(b.notes || ''),
    createdAt: num(b.createdAt, Date.now()), updatedAt: num(b.updatedAt, Date.now())
  };
  if (b.attrs && typeof b.attrs === 'object') for (const k in b.attrs) { const v = b.attrs[k] || {}; out.attrs[k] = { cur: num(v.cur, 0), target: num(v.target, 0) }; }
  for (const s of (b.steps || [])) if (s && s.text) out.steps.push({ id: s.id || uid(), level: num(s.level, 1), text: String(s.text), done: !!s.done });
  for (const g of (b.gear || [])) if (g) out.gear.push({ id: g.id || uid(), slot: String(g.slot || ''), item: String(g.item || ''), source: String(g.source || ''), got: !!g.got });
  for (const s of (b.skills || [])) if (s) out.skills.push({ id: s.id || uid(), name: String(s.name || ''), kind: String(s.kind || ''), level: s.level === '' || s.level == null ? '' : num(s.level, ''), note: String(s.note || ''), got: !!s.got });
  if (b.fields && typeof b.fields === 'object') for (const k in b.fields) out.fields[k] = String(b.fields[k] ?? '');
  return out;
}
function sortedSteps(b) {
  return b.steps.map((s, i) => [s, i]).sort((x, y) => (x[0].level - y[0].level) || (x[1] - y[1])).map(x => x[0]);
}
function nextStep(b) { return sortedSteps(b).find(s => !s.done) || null; }
function stepState(b, s, next) {
  if (s.done) return 'done';
  if (next && s.id === next.id) return 'next';
  if (s.level <= b.level) return 'due';
  return 'future';
}
function progress(b) {
  const st = b.steps.length ? b.steps.filter(s => s.done).length / b.steps.length : null;
  const gearWanted = b.gear.filter(g => g.item.trim());
  const ge = gearWanted.length ? gearWanted.filter(g => g.got).length / gearWanted.length : null;
  return { steps: st, gear: ge, doneSteps: b.steps.filter(s => s.done).length, totalSteps: b.steps.length, gotGear: gearWanted.filter(g => g.got).length, totalGear: gearWanted.length };
}

/* Nitelik hesabı */
function calcPoints(b, tpl) {
  const attrs = tpl.attrs;
  const sumCur = attrs.reduce((t, a) => t + num((b.attrs[a.key] || {}).cur, a.base), 0);
  const sumTarget = attrs.reduce((t, a) => t + num((b.attrs[a.key] || {}).target, a.base), 0);
  const r = { mode: tpl.mode, sumCur, sumTarget, lines: [] };
  if (!attrs.length) return r;
  if (tpl.mode === 'souls') {
    r.curLevel = sumCur - tpl.offset; r.targetLevel = sumTarget - tpl.offset;
    r.lines.push({ k: 'Niteliklere göre seviye', v: r.curLevel });
    r.lines.push({ k: 'Hedef seviye', v: r.targetLevel });
    r.lines.push({ k: 'Hedefe kalan seviye', v: Math.max(0, r.targetLevel - r.curLevel), hi: true });
  } else if (tpl.mode === 'budget') {
    const lvl = Math.max(1, num(b.level, 1));
    r.total = tpl.start + Math.floor(tpl.perLevel * (lvl - 1) + 1e-9);
    r.spent = attrs.reduce((t, a) => t + (num((b.attrs[a.key] || {}).cur, a.base) - a.base), 0);
    r.remaining = r.total - r.spent;
    r.targetSpend = attrs.reduce((t, a) => t + (num((b.attrs[a.key] || {}).target, a.base) - a.base), 0);
    r.needLevel = tpl.perLevel > 0 ? Math.max(1, Math.ceil((r.targetSpend - tpl.start) / tpl.perLevel - 1e-9) + 1) : null;
    r.lines.push({ k: `${tpl.levelLabel} ${lvl} için toplam puan`, v: r.total });
    r.lines.push({ k: 'Harcanan', v: r.spent });
    r.lines.push({ k: 'Kalan puan', v: r.remaining, hi: true, bad: r.remaining < 0 });
    r.lines.push({ k: 'Hedef için gereken puan', v: r.targetSpend });
    if (r.needLevel != null) r.lines.push({ k: `Hedefe ulaşılan ${tpl.levelLabel.toLowerCase()}`, v: r.needLevel });
  } else {
    r.lines.push({ k: 'Şu anki toplam', v: sumCur });
    r.lines.push({ k: 'Hedef toplam', v: sumTarget });
    r.lines.push({ k: 'Fark', v: sumTarget - sumCur, hi: true });
  }
  return r;
}

/* ---------------- Düz metin (Claude için) ---------------- */
function buildToText(b, tpl) {
  const L = [];
  const p = progress(b);
  L.push(`BUILD: ${b.name}`);
  L.push(`Oyun: ${tpl.name}${b.cls ? ' · Sınıf/arketip: ' + b.cls : ''}`);
  if (b.style) L.push(`Oyun tarzı: ${b.style}`);
  if (b.goal) L.push(`Hedef: ${b.goal}`);
  if (b.tags.length) L.push(`Etiketler: ${b.tags.join(', ')}`);
  L.push(`Şu anki ${tpl.levelLabel.toLowerCase()}: ${b.level}`);
  if (tpl.attrs.length) {
    L.push('', `${tpl.attrLabel.toLocaleUpperCase('tr')} (şu an → hedef)`);
    for (const a of tpl.attrs) { const v = b.attrs[a.key] || { cur: a.base, target: a.base }; L.push(`- ${a.name}: ${v.cur} → ${v.target}`); }
    const c = calcPoints(b, tpl);
    if (c.lines.length) L.push('Hesap: ' + c.lines.map(x => `${x.k}: ${x.v}`).join(' · '));
  }
  if (b.steps.length) {
    L.push('', `YOL HARİTASI (${p.doneSteps}/${p.totalSteps} tamam)`);
    for (const s of sortedSteps(b)) L.push(`[${s.done ? 'x' : ' '}] ${tpl.levelLabel} ${s.level} — ${s.text}`);
  }
  const gear = b.gear.filter(g => g.item.trim() || g.source.trim());
  if (gear.length) {
    L.push('', 'EKİPMAN');
    for (const g of gear) L.push(`- ${g.slot || 'Yuva'}: ${g.item || '?'}${g.source ? ' (nereden: ' + g.source + ')' : ''}${g.got ? ' [alındı]' : ''}`);
  }
  if (b.skills.length) {
    L.push('', tpl.skillLabel.toLocaleUpperCase('tr'));
    for (const s of b.skills) L.push(`- ${s.name}${s.kind ? ' [' + s.kind + ']' : ''}${s.level !== '' && s.level != null ? ' (' + tpl.levelLabel.toLowerCase() + ' ' + s.level + ')' : ''}${s.note ? ' — ' + s.note : ''}${s.got ? ' [alındı]' : ''}`);
  }
  const f = tpl.fields.filter(k => (b.fields[k] || '').trim());
  if (f.length) { L.push(''); for (const k of f) L.push(`${k}: ${b.fields[k]}`); }
  if (b.notes.trim()) L.push('', 'NOTLAR', b.notes.trim());
  return L.join('\n');
}

/* ---------------- Claude JSON biçimi ---------------- */
function claudeExample(tpl) {
  const t = tpl || DEFAULT_TEMPLATES[0];
  const at = {};
  t.attrs.slice(0, 3).forEach((a, i) => { at[a.name] = { simdi: a.base, hedef: Math.min(a.max, a.base + [30, 15, 10][i]) }; });
  const ex = {
    oyun: t.name, ad: 'Build adı', sinif: 'Sınıf / arketip', oyunTarzi: 'Kısa tarif', hedef: 'Son hedef', etiketler: ['etiket1', 'etiket2'],
    seviye: 1,
    nitelikler: at,
    adimlar: [{ seviye: 5, metin: 'Bu seviyede yapılacak iş' }, { seviye: 20, metin: 'Sonraki adım' }],
    ekipman: [{ yuva: t.slots[0] || 'Silah', esya: 'Eşya adı', nereden: 'Nerede bulunur' }],
    yetenekler: [{ ad: 'Yetenek adı', tur: t.skillKinds[0] || 'Yetenek', seviye: 10, not: 'Kısa not' }],
    alanlar: {},
    notlar: 'Genel notlar'
  };
  if (!t.attrs.length) delete ex.nitelikler;
  t.fields.slice(0, 2).forEach(f => { ex.alanlar[f] = '...'; });
  if (!t.fields.length) delete ex.alanlar;
  return JSON.stringify(ex, null, 2);
}
function claudePrompt(tpl, wish) {
  const parts = [];
  parts.push(`${tpl.name} için bir karakter build planı hazırla.`);
  if (wish && wish.trim()) parts.push(`İsteğim: ${wish.trim()}`);
  parts.push('');
  parts.push('Cevabını SADECE aşağıdaki biçimde tek bir JSON olarak ver (başka açıklama ekleme), çünkü bunu Build Planlayıcı uygulamama yapıştıracağım.');
  if (tpl.attrs.length) parts.push(`"nitelikler" içinde şu adları kullan: ${tpl.attrs.map(a => a.name).join(', ')}.`);
  if (tpl.slots.length) parts.push(`"ekipman" yuvaları için şu adları kullan: ${tpl.slots.join(', ')}.`);
  if (tpl.fields.length) parts.push(`"alanlar" için şu başlıklar var: ${tpl.fields.join(', ')}.`);
  parts.push(`"adimlar" listesini ${tpl.levelLabel.toLowerCase()} sırasına göre yaz; her adım kısa ve yapılabilir olsun.`);
  parts.push('');
  parts.push(claudeExample(tpl));
  return parts.join('\n');
}

const KEY_ALIASES = {
  oyun: ['oyun', 'game'], ad: ['ad', 'isim', 'name', 'buildAdi', 'build'], sinif: ['sinif', 'sınıf', 'class', 'arketip', 'archetype'],
  oyunTarzi: ['oyunTarzi', 'oyuntarzi', 'tarz', 'playstyle', 'style'], hedef: ['hedef', 'goal', 'amac'], etiketler: ['etiketler', 'tags', 'etiket'],
  seviye: ['seviye', 'level', 'mevcutSeviye'], nitelikler: ['nitelikler', 'attributes', 'stats', 'statlar'],
  adimlar: ['adimlar', 'adımlar', 'steps', 'yolHaritasi', 'roadmap'], ekipman: ['ekipman', 'gear', 'equipment', 'esyalar'],
  yetenekler: ['yetenekler', 'skills', 'buyuler', 'büyüler', 'spells'], alanlar: ['alanlar', 'fields'], notlar: ['notlar', 'notes', 'not'], kapak: ['kapak', 'cover']
};
function pick(o, key) {
  if (!o || typeof o !== 'object') return undefined;
  const names = KEY_ALIASES[key] || [key];
  for (const n of names) if (o[n] !== undefined) return o[n];
  const keys = Object.keys(o); const wanted = names.map(norm);
  const k = keys.find(k => wanted.includes(norm(k)));
  return k ? o[k] : undefined;
}
function extractJson(text) {
  let t = String(text || '').trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i); if (fence) t = fence[1].trim();
  try { return JSON.parse(t); } catch (e) { /* devam */ }
  const a = t.indexOf('{'), b = t.lastIndexOf('}'), c = t.indexOf('['), d = t.lastIndexOf(']');
  const tries = [];
  if (c >= 0 && d > c && (a < 0 || c < a)) tries.push(t.slice(c, d + 1));
  if (a >= 0 && b > a) tries.push(t.slice(a, b + 1));
  for (const s of tries) { try { return JSON.parse(s); } catch (e) { /* sonraki */ } }
  // sondaki virgülleri temizleyip tekrar dene
  for (const s of tries) { try { return JSON.parse(s.replace(/,\s*([}\]])/g, '$1')); } catch (e) { /* sonraki */ } }
  throw new Error('JSON okunamadı. Claude\'un cevabını süslü parantez { ile başlayan kısımla birlikte yapıştır.');
}
function findTemplate(templates, gameName) {
  if (!gameName) return null;
  const n = norm(gameName);
  return templates.find(t => norm(t.name) === n) || templates.find(t => norm(t.name).includes(n) || n.includes(norm(t.name).replace(/seri$/, ''))) || null;
}
// Claude JSON'undan build üret. Dönüş: { build, template, templateIsNew, templateChanged, notes[] }
function buildFromClaude(obj, templates, preferredTplId) {
  const notes = [];
  if (obj && obj.app === APP_ID && obj.build) {
    const tpl = obj.template ? normalizeTemplate(obj.template) : null;
    const b = normalizeBuild(obj.build);
    return { build: b, template: tpl, templateIsNew: tpl && !templates.some(t => t.id === tpl.id), templateChanged: false, notes, share: true };
  }
  const game = String(pick(obj, 'oyun') || '').trim();
  let tpl = preferredTplId ? templates.find(t => t.id === preferredTplId) : null;
  if (!tpl) tpl = findTemplate(templates, game);
  let templateIsNew = false, templateChanged = false;
  if (!tpl) {
    const base = templates.find(t => t.id === 'tpl-genel') || DEFAULT_TEMPLATES[DEFAULT_TEMPLATES.length - 1];
    tpl = normalizeTemplate({ ...JSON.parse(JSON.stringify(base)), id: 'tpl-' + uid(), name: game || 'Yeni oyun', builtIn: false, note: 'Claude JSON\'undan oluşturuldu.' });
    templateIsNew = true; notes.push(`"${tpl.name}" için yeni oyun profili oluşturuldu.`);
  } else {
    tpl = JSON.parse(JSON.stringify(tpl));
  }
  const b = newBuild(tpl, {});
  b.name = String(pick(obj, 'ad') || (game ? game + ' build' : 'Claude build')).slice(0, 120);
  b.cls = String(pick(obj, 'sinif') || ''); b.style = String(pick(obj, 'oyunTarzi') || ''); b.goal = String(pick(obj, 'hedef') || '');
  const tags = pick(obj, 'etiketler'); b.tags = Array.isArray(tags) ? tags.map(String).filter(Boolean) : (typeof tags === 'string' ? tags.split(',').map(s => s.trim()).filter(Boolean) : []);
  b.level = Math.max(0, num(pick(obj, 'seviye'), 1));
  // nitelikler: { ad: sayı } | { ad: {simdi, hedef} } | [ {ad, simdi, hedef} ]
  let at = pick(obj, 'nitelikler');
  if (Array.isArray(at)) { const o = {}; at.forEach(x => { if (x && (x.ad || x.name)) o[x.ad || x.name] = x; }); at = o; }
  if (at && typeof at === 'object') {
    const added = [];
    for (const name of Object.keys(at)) {
      const v = at[name];
      let a = tpl.attrs.find(x => norm(x.name) === norm(name) || norm(x.key) === norm(name) || norm(x.name).startsWith(norm(name)) && norm(name).length >= 3);
      if (!a) {
        a = { key: slugify(name), name, base: 0, min: 0, max: 99 };
        while (tpl.attrs.some(x => x.key === a.key)) a.key += '-2';
        tpl.attrs.push(a); added.push(name); templateChanged = true;
      }
      let cur, target;
      if (v && typeof v === 'object') { cur = pick(v, 'simdi') ?? v.simdi ?? v['şimdi'] ?? v.cur ?? v.current ?? v.baslangic; target = v.hedef ?? v.target ?? v.goal; }
      else target = v;
      b.attrs[a.key] = { cur: num(cur, a.base), target: num(target, num(cur, a.base)) };
    }
    if (added.length) notes.push(`Profilde olmayan nitelikler profile eklendi: ${added.join(', ')}.`);
  }
  for (const a of tpl.attrs) if (!b.attrs[a.key]) b.attrs[a.key] = { cur: a.base, target: a.base };
  const steps = pick(obj, 'adimlar');
  if (Array.isArray(steps)) for (const s of steps) {
    if (typeof s === 'string') { if (s.trim()) b.steps.push({ id: uid(), level: b.steps.length ? b.steps[b.steps.length - 1].level : 1, text: s.trim(), done: false }); continue; }
    if (!s) continue;
    const text = s.metin ?? s.text ?? s.aciklama ?? s.adim ?? s.step ?? '';
    if (!String(text).trim()) continue;
    b.steps.push({ id: uid(), level: num(s.seviye ?? s.level ?? s.asama, 1), text: String(text).trim(), done: !!(s.tamam ?? s.done) });
  }
  const gear = pick(obj, 'ekipman');
  if (Array.isArray(gear) && gear.length) {
    for (const g of gear) {
      if (!g) continue;
      const slot = String(g.yuva ?? g.slot ?? '').trim(); const item = String(g.esya ?? g['eşya'] ?? g.item ?? g.ad ?? '').trim(); const source = String(g.nereden ?? g.source ?? g.konum ?? '').trim();
      if (!item && !slot) continue;
      const empty = b.gear.find(x => slot && norm(x.slot) === norm(slot) && !x.item);
      if (empty) { empty.item = item; empty.source = source; }
      else b.gear.push({ id: uid(), slot: slot || 'Ek', item, source, got: false });
    }
  }
  const skills = pick(obj, 'yetenekler');
  if (Array.isArray(skills)) for (const s of skills) {
    if (typeof s === 'string') { b.skills.push({ id: uid(), name: s, kind: '', level: '', note: '', got: false }); continue; }
    if (!s) continue;
    const name = String(s.ad ?? s.name ?? '').trim(); if (!name) continue;
    const lv = s.seviye ?? s.level;
    b.skills.push({ id: uid(), name, kind: String(s.tur ?? s['tür'] ?? s.kind ?? s.type ?? ''), level: lv === undefined || lv === '' ? '' : num(lv, ''), note: String(s.not ?? s.note ?? ''), got: false });
  }
  const fields = pick(obj, 'alanlar');
  if (fields && typeof fields === 'object') for (const k of Object.keys(fields)) {
    let f = tpl.fields.find(x => norm(x) === norm(k)) || tpl.fields.find(x => norm(x).includes(norm(k)) || norm(k).includes(norm(x)));
    if (!f) { f = k; tpl.fields.push(k); templateChanged = true; notes.push(`Yeni alan profile eklendi: ${k}.`); }
    b.fields[f] = String(fields[k] ?? '');
  }
  const nt = pick(obj, 'notlar'); b.notes = Array.isArray(nt) ? nt.join('\n') : String(nt || '');
  if (!templateIsNew && game && norm(game) !== norm(tpl.name) && !findTemplate([tpl], game)) notes.push(`Oyun adı "${game}" → "${tpl.name}" profiline yerleştirildi.`);
  const present = { attrs: at != null, steps: Array.isArray(steps), gear: Array.isArray(gear) && gear.length > 0, skills: Array.isArray(skills), fields: !!fields, notes: nt != null && nt !== '' };
  return { build: b, template: tpl, templateIsNew, templateChanged, notes, present };
}
