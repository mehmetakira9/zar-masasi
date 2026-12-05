// Ekran Galerisi — saf yardımcılar (oyun tahmini, tarih ayıklama, biçimlendirme)
(function (root) {
  'use strict';

  // Bilinen Steam uygulama kimlikleri → oyun adı (tahmin için; kullanıcı her zaman değiştirebilir)
  const STEAM = {
    '1245620': 'Elden Ring', '2622380': 'Elden Ring Nightreign', '1086940': "Baldur's Gate 3", '1091500': 'Cyberpunk 2077',
    '292030': 'The Witcher 3: Wild Hunt', '1089090': 'One Piece: Pirate Warriors 4', '1113560': 'NieR Replicant ver.1.22474487139...',
    '524220': 'NieR:Automata', '1326470': 'Sons Of The Forest', '242760': 'The Forest', '1422450': 'Deadlock', '1604030': 'V Rising',
    '1940340': 'Darkest Dungeon II', '262060': 'Darkest Dungeon', '1971870': 'Mortal Kombat 1', '203160': 'Tomb Raider',
    '750920': 'Shadow of the Tomb Raider', '2054970': "Dragon's Dogma 2", '367500': "Dragon's Dogma: Dark Arisen",
    '208650': 'Batman: Arkham Knight', '227300': 'Euro Truck Simulator 2', '270880': 'American Truck Simulator',
    '261550': 'Mount & Blade II: Bannerlord', '374320': 'Dark Souls III', '570940': 'Dark Souls: Remastered',
    '335300': 'Dark Souls II: Scholar of the First Sin', '814380': 'Sekiro: Shadows Die Twice', '1888160': 'Armored Core VI: Fires of Rubicon',
    '1627720': 'Lies of P', '2358720': 'Black Myth: Wukong', '1174180': 'Red Dead Redemption 2', '271590': 'Grand Theft Auto V',
    '1145360': 'Hades', '1145350': 'Hades II', '413150': 'Stardew Valley', '105600': 'Terraria', '892970': 'Valheim',
    '489830': 'The Elder Scrolls V: Skyrim Special Edition', '377160': 'Fallout 4', '1716740': 'Starfield', '1593500': 'God of War',
    '2322010': 'God of War Ragnarök', '1817070': "Marvel's Spider-Man Remastered", '1817190': "Marvel's Spider-Man: Miles Morales",
    '582010': 'Monster Hunter: World', '2246340': 'Monster Hunter Wilds', '1446780': 'Monster Hunter Rise', '730': 'Counter-Strike 2',
    '570': 'Dota 2', '1172470': 'Apex Legends', '252490': 'Rust', '1623730': 'Palworld', '1172620': 'Sea of Thieves',
    '548430': 'Deep Rock Galactic', '1551360': 'Forza Horizon 5', '1190460': 'Death Stranding', '1462040': 'Final Fantasy VII Remake Intergrade',
    '2909400': 'Final Fantasy VII Rebirth', '1328670': 'Mass Effect Legendary Edition', '1196590': 'Resident Evil Village',
    '2050650': 'Resident Evil 4', '883710': 'Resident Evil 2', '990080': 'Hogwarts Legacy', '1158310': 'Crusader Kings III',
    '281990': 'Stellaris', '1142710': 'Total War: Warhammer III', '289070': "Sid Meier's Civilization VI", '1295660': "Sid Meier's Civilization VII",
    '367520': 'Hollow Knight', '1030300': 'Hollow Knight: Silksong', '238960': 'Path of Exile', '2694490': 'Path of Exile 2',
    '2344520': 'Diablo IV', '1599340': 'Lost Ark', '230410': 'Warframe', '1085660': 'Destiny 2', '553850': 'Helldivers 2',
    '2215430': 'Ghost of Tsushima', '1151640': 'Horizon Zero Dawn', '2420110': 'Horizon Forbidden West', '1222140': 'Detroit: Become Human',
    '1426210': 'It Takes Two', '1687950': 'Persona 5 Royal', '2161700': 'Persona 3 Reload', '534380': 'Dying Light 2', '264710': 'Subnautica',
    '275850': "No Man's Sky", '739630': 'Phasmophobia', '294100': 'RimWorld', '427520': 'Factorio', '255710': 'Cities: Skylines',
    '379430': 'Kingdom Come: Deliverance', '1771300': 'Kingdom Come: Deliverance II', '526870': 'Satisfactory', '1363080': 'Manor Lords',
    '1332010': 'Stray', '1774580': 'Star Wars Jedi: Survivor', '1172380': 'Star Wars Jedi: Fallen Order', '601150': 'Devil May Cry 5',
    '2124490': 'Silent Hill 2', '1203220': 'Naraka: Bladepoint', '1966720': 'Lethal Company', '346110': 'ARK: Survival Evolved',
    '2399830': 'ARK: Survival Ascended', '1240440': 'Halo Infinite', '976730': 'Halo: The Master Chief Collection',
    '1903340': 'Clair Obscur: Expedition 33', '1325200': 'Nioh 2', '485510': 'Nioh', '250900': 'The Binding of Isaac: Rebirth',
    '1794680': 'Vampire Survivors', '646570': 'Slay the Spire', '1868140': 'Dave the Diver', '2379780': 'Balatro',
    '2183900': 'Warhammer 40,000: Space Marine 2', '812140': "Assassin's Creed Odyssey", '582160': "Assassin's Creed Origins",
    '359550': "Tom Clancy's Rainbow Six Siege", '2357570': 'Overwatch 2', '1062090': 'Timberborn'
  };

  const TR_MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const TR_DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

  // Arama/karşılaştırma için sadeleştir: küçük harf, aksansız, sadece harf+rakam
  function norm(s) {
    return String(s || '').replace(/İ/g, 'i').replace(/I/g, 'i').toLowerCase().replace(/ı/g, 'i')
      .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
  }
  // Aramada kelimeleri korur
  function normWords(s) {
    return String(s || '').replace(/İ/g, 'i').replace(/I/g, 'i').toLowerCase().replace(/ı/g, 'i')
      .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function mk(y, mo, d, h, mi, s) {
    y = +y; mo = +mo; d = +d; h = +(h || 0); mi = +(mi || 0); s = +(s || 0);
    if (y < 1995 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || s > 59) return null;
    const t = new Date(y, mo - 1, d, h, mi, s).getTime();
    return isNaN(t) ? null : t;
  }

  const DATE_RES = [
    // 20231105195311 (Steam), Screenshot_20240102-123456 (Android)
    { re: /(?:^|\D)((?:19|20)\d{2})(\d{2})(\d{2})[_\-T ]?(\d{2})(\d{2})(\d{2})(?=\D|$)/, f: m => mk(m[1], m[2], m[3], m[4], m[5], m[6]) },
    // 2024-01-12 19-23-11 · 2024.01.02 - 19.23.11 · 2024_01_02_19_23_11
    { re: /((?:19|20)\d{2})[-_.](\d{1,2})[-_.](\d{1,2})(?:(?:[ _T]|\s*-\s*)(\d{1,2})[-_.:h](\d{2})(?:[-_.:m](\d{2}))?)?/, f: m => mk(m[1], m[2], m[3], m[4], m[5], m[6]) },
    // 12_01_2024 19_23_11 (gün önce; ikinci sayı 12'den büyükse ay önce)
    {
      re: /(?:^|\D)(\d{1,2})[-_.](\d{1,2})[-_.]((?:19|20)\d{2})(?:[ _]+(\d{1,2})[-_.:](\d{2})(?:[-_.:](\d{2}))?)?/, f: m => {
        let d = +m[1], mo = +m[2]; if (mo > 12 && d <= 12) { const t = d; d = mo; mo = t; }
        return mk(m[3], mo, d, m[4], m[5], m[6]);
      }
    },
    // 20240112 (yalnız tarih)
    { re: /(?:^|\D)((?:19|20)\d{2})(\d{2})(\d{2})(?=\D|$)/, f: m => mk(m[1], m[2], m[3]) }
  ];

  function dateFromName(name) {
    const s = String(name || '');
    for (const p of DATE_RES) { const m = s.match(p.re); if (m) { const t = p.f(m); if (t) return t; } }
    return null;
  }

  const NOISE = /\b(screenshot|screen shot|screencap|ekran goruntusu|ekran görüntüsü|capture|snapshot|snap|photo ?mode|fotograf modu|uncompressed|steam|img|image|pic|shot|ss|nvidia|geforce|xbox|game ?bar|win|final)\b/gi;
  const GENERIC_DIRS = new Set(['screenshots', 'screenshot', 'captures', 'capture', 'ekrangoruntuleri', 'ekrangoruntusu', 'pictures', 'resimler',
    'images', 'img', 'remote', 'steam', 'desktop', 'masaustu', 'indirilenler', 'downloads', 'videos', 'videolar', 'photos', 'fotograflar',
    'galeri', 'gallery', 'uncompressed', 'userdata', 'screens', 'ss', 'yeniklasor', 'newfolder', 'dcim', 'camera']);

  // Dosya adından okunabilir başlık çıkar: "EldenRing_2026-01-03_12-00-00" → "Elden Ring"
  function titleFromName(name) {
    let s = String(name || '').replace(/\.[a-z0-9]{2,5}$/i, '');
    for (const p of DATE_RES) s = s.replace(new RegExp(p.re.source, 'g'), ' ');
    s = s.replace(/([a-zçğıöşü])([A-ZÇĞİÖŞÜ])/g, '$1 $2').replace(/([A-Za-z])(\d{3,})/g, '$1 $2');
    s = s.replace(/ekran\s*(g[öo]r[üu]nt[üu]s[üu]|resmi|al[ıi]nt[ıi]s[ıi]|kayd[ıi])/gi, ' ').replace(/foto[ğg]raf\s*modu/gi, ' ');
    s = s.replace(/[_.\-–—()[\]{}#+~,;]+/g, ' ').replace(NOISE, ' ');
    s = s.split(/\s+/).filter(w => w && !/^\d+$/.test(w) || /^(2|3|4|5|6|7|ii|iii|iv|vi|2077|2042)$/i.test(w)).join(' ');
    s = s.replace(/^\d+\s+/, '').replace(/\s+\d{1,2}$/, '').replace(/\s+/g, ' ').trim();
    if ((s.match(/[a-zçğıöşü]/gi) || []).length < 3) return '';
    if (s.length > 60) s = s.slice(0, 60).trim();
    return s;
  }

  function steamIdFrom(name, path) {
    const p = String(path || '').replace(/\\/g, '/');
    let m = p.match(/\/(\d{2,8})\/screenshots\//i);
    if (m) return m[1];
    m = String(name || '').match(/^(\d{2,8})_(?:19|20)\d{12}_\d+\./);
    if (m) return m[1];
    return null;
  }

  function folderFrom(path) {
    const parts = String(path || '').replace(/\\/g, '/').split('/').filter(Boolean);
    parts.pop();
    for (let i = parts.length - 1; i >= 0; i--) {
      const n = norm(parts[i]);
      if (!n || /^\d+$/.test(n) || GENERIC_DIRS.has(n)) continue;
      return parts[i];
    }
    return '';
  }

  // Aday metni mevcut oyunlarla eşleştir
  function matchGame(text, games) {
    const n = norm(text);
    if (n.length < 2) return null;
    let best = null, bestScore = 0;
    for (const g of games) {
      const gn = norm(g.name);
      if (!gn) continue;
      let score = 0;
      if (gn === n) score = 100;
      else if (gn.length >= 4 && n.startsWith(gn)) score = 60 + gn.length;
      else if (n.length >= 5 && gn.startsWith(n)) score = 50 + n.length;
      else if (gn.length >= 6 && n.includes(gn)) score = 40 + gn.length;
      else {
        const short = norm(String(g.name).split(/[:\-–(]/)[0]);
        if (short.length >= 5 && (n === short || n.startsWith(short))) score = 45 + short.length;
      }
      if (score > bestScore) { bestScore = score; best = g; }
    }
    return best;
  }

  function knownName(text) {
    const n = norm(text);
    if (!n) return null;
    for (const v of Object.values(STEAM)) if (norm(v) === n) return v;
    return null;
  }

  // Bir dosya için oyun tahmini: {gameId, name, source, steamId}
  function guessGame(name, path, games) {
    const steamId = steamIdFrom(name, path);
    if (steamId) {
      const bySteam = games.find(g => String(g.steamId || '') === steamId);
      if (bySteam) return { gameId: bySteam.id, name: bySteam.name, source: 'Steam kimliği ' + steamId, steamId };
      const sn = STEAM[steamId];
      if (sn) {
        const g = matchGame(sn, games);
        if (g) return { gameId: g.id, name: g.name, source: 'Steam kimliği ' + steamId, steamId };
        return { gameId: null, name: sn, source: 'Steam kimliği ' + steamId, steamId };
      }
      return { gameId: null, name: 'Steam oyunu #' + steamId, source: 'Steam kimliği ' + steamId + ' (bilinmiyor)', steamId };
    }
    const folder = folderFrom(path);
    const cands = [];
    if (folder) cands.push({ t: folder, src: 'klasör adı' });
    const t = titleFromName(name);
    if (t) cands.push({ t, src: 'dosya adı' });
    for (const c of cands) {
      const g = matchGame(c.t, games);
      if (g) return { gameId: g.id, name: g.name, source: c.src, steamId: null };
    }
    for (const c of cands) {
      const k = knownName(c.t) || matchGame(c.t, Object.values(STEAM).map(v => ({ id: null, name: v })));
      if (k) return { gameId: null, name: typeof k === 'string' ? k : k.name, source: c.src, steamId: null };
    }
    if (cands.length) return { gameId: null, name: cands[0].t, source: cands[0].src, steamId: null };
    return { gameId: null, name: '', source: '', steamId: null };
  }

  function pad(n) { return String(n).padStart(2, '0'); }
  function fmtBytes(b) {
    b = +b || 0;
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(0) + ' KB';
    if (b < 1073741824) return (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace('.', ',') + ' MB';
    return (b / 1073741824).toFixed(2).replace('.', ',') + ' GB';
  }
  function fmtDate(t, withTime) {
    if (!t) return '—';
    const d = new Date(t);
    let s = d.getDate() + ' ' + TR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
    if (withTime) s += ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    return s;
  }
  function fmtDay(t) { const d = new Date(t); return d.getDate() + ' ' + TR_MONTHS[d.getMonth()] + ', ' + TR_DAYS[d.getDay()]; }
  function fmtMonth(t) { const d = new Date(t); return TR_MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
  function dayKey(t) { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function monthKey(t) { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function stamp(t) { const d = new Date(t || Date.now()); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '_' + pad(d.getHours()) + '-' + pad(d.getMinutes()) + '-' + pad(d.getSeconds()); }
  function toLocalInput(t) { const d = new Date(t || Date.now()); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function slug(s) {
    const r = String(s || '').replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/[ıİ]/g, 'i').replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u')
      .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return r.slice(0, 50) || 'ekran';
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  root.Core = { STEAM, norm, normWords, dateFromName, titleFromName, steamIdFrom, folderFrom, matchGame, guessGame, fmtBytes, fmtDate, fmtDay, fmtMonth, dayKey, monthKey, stamp, toLocalInput, slug, uid, TR_MONTHS };
})(typeof window !== 'undefined' ? window : globalThis);
