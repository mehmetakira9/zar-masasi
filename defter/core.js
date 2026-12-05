/* Oyun Kayıt Defteri — veri kuralları (doğrulama, içe aktarma, hesaplar). Arayüzden bağımsız. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.DefterCore = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const FORMAT = 'oyun-kayit-defteri', VERSION = 1;
  const STORES = ['games', 'notes', 'shots', 'builds', 'goals', 'sessions'];
  const STATUS = {playing:'Oynuyorum', paused:'Ara verdim', new:'Başlamadım', finished:'Bitirdim', dropped:'Bıraktım'};
  const MAX_TIME = 8640000000000000;

  const uid = () => (globalThis.crypto && globalThis.crypto.randomUUID) ? globalThis.crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const str = (v, max) => String(v == null ? '' : v).slice(0, max);
  const num = (v, def = 0) => Number.isFinite(Number(v)) ? Number(v) : def;
  const time = (v, def) => Number.isFinite(v) && v >= 0 && v < MAX_TIME ? v : def;
  const pad = n => String(n).padStart(2, '0');

  function today(d = new Date()) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function validDate(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)); }
  function dateToTime(d) { const [y, m, day] = d.split('-').map(Number); return new Date(y, m - 1, day, 12).getTime(); }

  function validImage(value, maxLen = 12000000) {
    return typeof value === 'string' && value.length < maxLen
      && (!value || /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value));
  }

  function normName(s) { return String(s || '').toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }

  function cleanTags(v) {
    const list = Array.isArray(v) ? v : String(v || '').split(',');
    const out = [];
    for (const t of list) {
      const tag = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 30);
      if (tag && !out.some(x => x.toLocaleLowerCase('tr') === tag.toLocaleLowerCase('tr'))) out.push(tag);
    }
    return out.slice(0, 20);
  }

  function makeGame(name = '') {
    const now = Date.now();
    return {id:uid(), name, platform:'', genre:'', about:'', cover:'', tags:[], status:'playing',
      nextGoalId:'', timerStart:0, sourceId:'', created:now, updated:now, lastPlayed:0};
  }

  function fmtMinutes(min) {
    min = Math.round(min || 0);
    if (min < 60) return min + ' dk';
    const h = Math.floor(min / 60), m = min % 60;
    return h + ' sa' + (m ? ' ' + m + ' dk' : '');
  }

  function goalProgress(goals) {
    const total = goals.length, done = goals.filter(g => g.done).length;
    return {total, done, percent: total ? Math.round(done / total * 100) : 0};
  }

  // Bugün Ne Oynasam yedeği → bu uygulamanın oyunlarına birleştirme planı.
  // Çağıran, mevcut veriyi plan dönene kadar değiştirmez (hatalı dosya hiçbir şeye dokunmaz).
  function planBnoImport(data, existing) {
    if (!data || data.format !== 'bugun-ne-oynasam' || data.version !== 1 || !Array.isArray(data.games) || data.games.length > 1000)
      throw Error('Bu dosya geçerli bir "Bugün Ne Oynasam" yedeği değil.');
    const statusMap = {new:'new', playing:'playing', finished:'finished', paused:'paused'};
    const byKey = new Map();
    for (const g of existing) {
      if (g.sourceId) byKey.set('s:' + g.sourceId, g);
      byKey.set('n:' + normName(g.name), g);
    }
    const added = [], updated = [], idMap = new Map(), seen = new Set();
    for (const raw of data.games) {
      if (!raw || typeof raw.id !== 'string' || !String(raw.name || '').trim()) throw Error('Yedekte adı olmayan bir oyun var.');
      if (seen.has(raw.id)) throw Error('Yedekte aynı kimlikli iki oyun var.');
      seen.add(raw.id);
      if (!validImage(raw.cover || '', 5000000)) throw Error('"' + str(raw.name, 60) + '" oyununun kapak görseli bozuk.');
      const sourceId = 'bno:' + str(raw.id, 80), name = str(raw.name, 100).trim();
      const match = byKey.get('s:' + sourceId) || byKey.get('n:' + normName(name));
      if (match) {
        const copy = Object.assign({}, match);
        let changed = false;
        if (raw.cover && raw.cover !== copy.cover) { copy.cover = raw.cover; changed = true; }
        if (!copy.genre && raw.genre) { copy.genre = str(raw.genre, 50); changed = true; }
        if (!copy.platform && raw.platform) { copy.platform = str(raw.platform, 50); changed = true; }
        if (!copy.about && raw.notes) { copy.about = str(raw.notes, 2000); changed = true; }
        if (!copy.sourceId) { copy.sourceId = sourceId; changed = true; }
        if (changed) { copy.updated = Date.now(); updated.push(copy); }
        idMap.set(raw.id, copy.id);
        continue;
      }
      const game = makeGame(name);
      game.sourceId = sourceId;
      game.genre = str(raw.genre, 50); game.platform = str(raw.platform, 50);
      game.about = str(raw.notes, 2000); game.cover = raw.cover || '';
      game.status = statusMap[raw.status] || 'new';
      game.tags = raw.favorite ? ['Favori'] : [];
      game.created = time(raw.created, Date.now());
      added.push(game); idMap.set(raw.id, game.id);
      byKey.set('s:' + sourceId, game); byKey.set('n:' + normName(name), game);
    }
    // Geçmişteki "oynadım" kayıtları oynama süresi olarak gelir.
    const sessions = [];
    if (Array.isArray(data.history)) for (const h of data.history.slice(0, 500)) {
      const gid = h && idMap.get(h.gameId), minutes = clamp(Math.round(num(h && h.minutes)), 0, 1440);
      if (!gid || !minutes || !Number.isFinite(h.time)) continue;
      sessions.push({id:'bno-' + str(h.gameId, 80) + '-' + h.time, gameId:gid, date:today(new Date(h.time)),
        minutes, note:str(h.notes, 500) || 'Bugün Ne Oynasam kaydı', created:time(h.time, Date.now())});
    }
    return {added, updated, sessions};
  }

  function cleanRecord(store, r) {
    if (!r || typeof r !== 'object' || typeof r.id !== 'string' || !r.id || r.id.length > 120) throw Error('Yedekte kimliği bozuk bir kayıt var.');
    const base = {id:r.id};
    if (store !== 'games') {
      if (typeof r.gameId !== 'string' || !r.gameId) throw Error('Yedekte oyuna bağlı olmayan bir kayıt var.');
      base.gameId = r.gameId;
    }
    const created = time(r.created, Date.now());
    switch (store) {
      case 'games': {
        if (!String(r.name || '').trim()) throw Error('Yedekte adı olmayan bir oyun var.');
        if (!validImage(r.cover || '', 5000000)) throw Error('Bir oyunun kapak görseli bozuk.');
        return Object.assign(base, {name:str(r.name, 100).trim(), platform:str(r.platform, 50), genre:str(r.genre, 50),
          about:str(r.about, 2000), cover:r.cover || '', tags:cleanTags(r.tags), status:STATUS[r.status] ? r.status : 'playing',
          nextGoalId:str(r.nextGoalId, 120), timerStart:time(r.timerStart, 0), sourceId:str(r.sourceId, 90),
          created, updated:time(r.updated, created), lastPlayed:time(r.lastPlayed, 0)});
      }
      case 'notes':
        return Object.assign(base, {date:validDate(r.date) ? r.date : today(new Date(created)), text:str(r.text, 20000), created,
          updated:time(r.updated, created)});
      case 'shots':
        if (!r.data || !validImage(r.data) || !validImage(r.thumb || '', 2000000)) throw Error('Yedekte bozuk bir ekran görüntüsü var.');
        return Object.assign(base, {data:r.data, thumb:r.thumb || r.data, caption:str(r.caption, 300), created});
      case 'builds': {
        const fields = Array.isArray(r.fields) ? r.fields.slice(0, 40).map(f => ({k:str(f && f.k, 60), v:str(f && f.v, 1000)}))
          .filter(f => f.k || f.v) : [];
        return Object.assign(base, {name:str(r.name, 80), cls:str(r.cls, 80), level:str(r.level, 20), gear:str(r.gear, 5000),
          skills:str(r.skills, 5000), fields, created, updated:time(r.updated, created)});
      }
      case 'goals':
        return Object.assign(base, {text:str(r.text, 300), done:!!r.done, doneAt:time(r.doneAt, 0), created});
      case 'sessions':
        return Object.assign(base, {date:validDate(r.date) ? r.date : today(new Date(created)),
          minutes:clamp(Math.round(num(r.minutes)), 0, 1440), note:str(r.note, 500), created});
    }
  }

  // Kendi yedeğimizi baştan sona doğrular; bir hata varsa hiçbir şey döndürmez.
  function validateBackup(data) {
    if (!data || data.format !== FORMAT || data.version !== VERSION || !Array.isArray(data.games))
      throw Error('Bu dosya geçerli bir Oyun Kayıt Defteri yedeği değil.');
    const out = {};
    for (const s of STORES) {
      const list = data[s] == null ? [] : data[s];
      if (!Array.isArray(list) || list.length > 50000) throw Error('Yedek dosyası bozuk (' + s + ').');
      const ids = new Set();
      out[s] = list.map(r => {
        const c = cleanRecord(s, r);
        if (ids.has(c.id)) throw Error('Yedekte aynı kimlikli iki kayıt var.');
        ids.add(c.id); return c;
      });
    }
    const gameIds = new Set(out.games.map(g => g.id));
    for (const s of STORES) if (s !== 'games') out[s] = out[s].filter(r => gameIds.has(r.gameId));
    return out;
  }

  function makeBackup(all) {
    const data = {format:FORMAT, version:VERSION, exported:new Date().toISOString()};
    for (const s of STORES) data[s] = all[s] || [];
    return data;
  }

  // Oyunun son oynandığı an: notlar, süre kayıtları ve elle işaretlenen değerden en yenisi.
  function lastPlayedOf(game, notes, sessions) {
    let t = game.lastPlayed || 0;
    for (const n of notes) t = Math.max(t, dateToTime(n.date));
    for (const s of sessions) t = Math.max(t, dateToTime(s.date));
    return t;
  }

  function relDay(t, now = Date.now()) {
    if (!t) return 'henüz oynanmadı';
    const a = new Date(t), b = new Date(now);
    a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0);
    const d = Math.round((b - a) / 86400000);
    if (d <= 0) return 'bugün';
    if (d === 1) return 'dün';
    if (d < 7) return d + ' gün önce';
    if (d < 30) return Math.floor(d / 7) + ' hafta önce';
    if (d < 365) return Math.floor(d / 30) + ' ay önce';
    return Math.floor(d / 365) + ' yıl önce';
  }

  function fmtDate(d) {
    if (!validDate(d)) return '';
    return new Date(dateToTime(d)).toLocaleDateString('tr-TR', {day:'numeric', month:'long', year:'numeric', weekday:'short'});
  }

  return {FORMAT, VERSION, STORES, STATUS, uid, clamp, today, validDate, dateToTime, validImage, normName, cleanTags,
    makeGame, fmtMinutes, goalProgress, planBnoImport, validateBackup, makeBackup, lastPlayedOf, relDay, fmtDate};
});
