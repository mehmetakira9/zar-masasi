// Ekran Galerisi — IndexedDB depolama, görsel işleme ve yedek
(function (root) {
  'use strict';
  const DB_NAME = 'ekran-galerisi';
  let dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('shots')) d.createObjectStore('shots', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('full')) d.createObjectStore('full');
        if (!d.objectStoreNames.contains('thumbs')) d.createObjectStore('thumbs');
        if (!d.objectStoreNames.contains('games')) d.createObjectStore('games', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
      r.onblocked = () => rej(new Error('Veritabanı başka bir pencerede açık.'));
    });
    return dbp;
  }

  function req(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  function done(t) { return new Promise((res, rej) => { t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('İşlem iptal edildi')); }); }

  async function getAll(store) { const d = await open(); return req(d.transaction(store).objectStore(store).getAll()); }
  async function get(store, key) { const d = await open(); return req(d.transaction(store).objectStore(store).get(key)); }
  async function put(store, val, key) {
    const d = await open(); const t = d.transaction(store, 'readwrite');
    key === undefined ? t.objectStore(store).put(val) : t.objectStore(store).put(val, key);
    return done(t);
  }
  async function putMany(store, vals) {
    const d = await open(); const t = d.transaction(store, 'readwrite'); const s = t.objectStore(store);
    for (const v of vals) s.put(v);
    return done(t);
  }
  async function del(store, key) { const d = await open(); const t = d.transaction(store, 'readwrite'); t.objectStore(store).delete(key); return done(t); }

  async function addShot(meta, full, thumb) {
    const d = await open(); const t = d.transaction(['shots', 'full', 'thumbs'], 'readwrite');
    t.objectStore('shots').put(meta); t.objectStore('full').put(full, meta.id); t.objectStore('thumbs').put(thumb, meta.id);
    return done(t);
  }
  async function deleteShots(ids) {
    const d = await open(); const t = d.transaction(['shots', 'full', 'thumbs'], 'readwrite');
    for (const id of ids) { t.objectStore('shots').delete(id); t.objectStore('full').delete(id); t.objectStore('thumbs').delete(id); }
    return done(t);
  }
  async function clearAll() {
    const d = await open(); const t = d.transaction(['shots', 'full', 'thumbs', 'games', 'meta'], 'readwrite');
    for (const s of ['shots', 'full', 'thumbs', 'games', 'meta']) t.objectStore(s).clear();
    return done(t);
  }

  // ---------- Görsel işleme ----------
  const QUALITY = {
    std: { max: 2560, q: 0.88, label: 'Standart (en uzun kenar 2560 px)' },
    high: { max: 3840, q: 0.92, label: 'Yüksek (4K, en uzun kenar 3840 px)' },
    orig: { max: 0, q: 0.92, label: 'Orijinal (dosya olduğu gibi saklanır)' }
  };
  const THUMB_W = 560, THUMB_H = 900;
  let webpOk = null;

  async function decode(blob) {
    if (root.createImageBitmap) {
      try { return await createImageBitmap(blob); } catch (e) { /* aşağıdaki yönteme düş */ }
    }
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image(); img.decoding = 'async'; img.src = url;
      await img.decode();
      return img;
    } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }
  function dims(src) { return { w: src.naturalWidth || src.width, h: src.naturalHeight || src.height }; }

  function canvasOf(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // Büyük küçültmelerde yarıya yarıya inerek daha keskin sonuç
  function resizeTo(src, w, h) {
    let { w: cw, h: ch } = dims(src); let cur = src;
    while (cw / 2 >= w * 1.15 && ch / 2 >= h * 1.15) {
      const nw = Math.round(cw / 2), nh = Math.round(ch / 2);
      const c = canvasOf(nw, nh); const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(cur, 0, 0, nw, nh); cur = c; cw = nw; ch = nh;
    }
    const c = canvasOf(w, h); const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(cur, 0, 0, w, h);
    return c;
  }
  function toBlob(canvas, type, q) { return new Promise(res => canvas.toBlob(b => res(b), type, q)); }
  async function encode(canvas, q) {
    if (webpOk !== false) {
      const b = await toBlob(canvas, 'image/webp', q);
      if (b && b.type === 'image/webp') { webpOk = true; return b; }
      webpOk = false;
    }
    return toBlob(canvas, 'image/jpeg', q);
  }

  // Dosyayı işle: {full, thumb, w, h, origW, origH, resized}
  async function processImage(file, qualityKey) {
    const Q = QUALITY[qualityKey] || QUALITY.std;
    const src = await decode(file);
    try {
      const { w: ow, h: oh } = dims(src);
      if (!ow || !oh) throw new Error('Görsel okunamadı');
      let full, w = ow, h = oh, resized = false;
      const okType = /^image\/(jpeg|webp)$/.test(file.type);
      if (qualityKey === 'orig') {
        full = file;
      } else {
        const scale = Math.min(1, Q.max / Math.max(ow, oh));
        // Zaten küçük ve sıkıştırılmış bir JPG/WebP ise yeniden kodlama, olduğu gibi sakla
        if (scale === 1 && okType && file.size <= ow * oh * 0.9) { full = file; }
        else {
          w = Math.max(1, Math.round(ow * scale)); h = Math.max(1, Math.round(oh * scale)); resized = scale < 1;
          const c = resizeTo(src, w, h);
          full = await encode(c, Q.q);
          if (!full) throw new Error('Görsel sıkıştırılamadı');
          if (scale === 1 && okType && full.size >= file.size) full = file;
        }
      }
      const ts = Math.min(1, THUMB_W / ow, THUMB_H / oh);
      const tw = Math.max(1, Math.round(ow * ts)), th = Math.max(1, Math.round(oh * ts));
      const thumb = await encode(resizeTo(src, tw, th), 0.8);
      return { full, thumb, w, h, origW: ow, origH: oh, resized };
    } finally { if (src.close) src.close(); }
  }

  // Kapak görseli (oyun albümü) — 960 px genişliğe sığdır
  async function processCover(blob) {
    const src = await decode(blob);
    try {
      const { w, h } = dims(src); const s = Math.min(1, 960 / w, 960 / h);
      const c = resizeTo(src, Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)));
      return await encode(c, 0.85);
    } finally { if (src.close) src.close(); }
  }

  // ---------- dataURL dönüşümleri ----------
  function blobToDataURL(b) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); }); }
  function dataURLToBlob(s) {
    const m = String(s || '').match(/^data:([^;,]*)(;base64)?,(.*)$/s);
    if (!m) return null;
    const type = m[1] || 'application/octet-stream';
    if (!m[2]) return new Blob([decodeURIComponent(m[3])], { type });
    const bin = atob(m[3]); const len = bin.length; const arr = new Uint8Array(len);
    for (let i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type });
  }

  // ---------- Yedek ----------
  // Büyük dosyalarda belleği şişirmemek için JSON parça parça Blob'a eklenir
  async function exportBackup({ withImages, settings, onProgress }) {
    const shots = await getAll('shots'); const games = await getAll('games');
    const parts = [];
    parts.push('{"format":"ekran-galerisi","version":1,"exported":' + Date.now() + ',"withImages":' + (withImages ? 'true' : 'false') + ',"settings":' + JSON.stringify(settings || {}) + ',"games":[');
    for (let i = 0; i < games.length; i++) {
      const g = Object.assign({}, games[i]);
      g.cover = g.cover instanceof Blob ? await blobToDataURL(g.cover) : (g.cover || null);
      parts.push((i ? ',' : '') + JSON.stringify(g));
    }
    parts.push('],"shots":[');
    for (let i = 0; i < shots.length; i++) {
      const s = Object.assign({}, shots[i]);
      if (withImages) {
        const full = await get('full', s.id); const thumb = await get('thumbs', s.id);
        s.full = full ? await blobToDataURL(full) : null;
        s.thumb = thumb ? await blobToDataURL(thumb) : null;
      }
      parts.push((i ? ',' : '') + JSON.stringify(s));
      if (onProgress) onProgress(i + 1, shots.length);
    }
    parts.push(']}');
    return new Blob(parts, { type: 'application/json' });
  }

  root.DB = { open, getAll, get, put, putMany, del, addShot, deleteShots, clearAll, processImage, processCover, decode, blobToDataURL, dataURLToBlob, exportBackup, QUALITY };
})(window);
