/* Kumar Masası — uygulama */
'use strict';
const $ = s => document.querySelector(s);
const KEY = 'kumar-masasi-v1';
const R = n => Math.floor(Math.random() * n);
const d6 = () => 1 + R(6);
const pick = a => a[R(a.length)];
const FACE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const fmt = n => Math.round(n).toLocaleString('tr-TR');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sum = a => a.reduce((x, y) => x + y, 0);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Çekirdek oyunlar ---------- */
const CORE = {
  yd: { tur: 'Yüksek / Düşük', hile: 'Ağırlıklı zar kullan', ic: '🎲',
    kural: 'İki zar atılır. <b>Düşük</b> (2–6) ya da <b>Yüksek</b> (8–12) 1’e 1 öder. 7 gelirse ev bahsin yarısını alır. <b>Tam 7</b> bahsi 4’e 1 öder (riskli).' },
  ct: { tur: 'Çift / Tek', hile: 'Zarları kâsede çevir', ic: '🎲',
    kural: 'Üç zar atılır: toplam <b>çift</b> mi <b>tek</b> mi? 1’e 1 öder. Üç zar aynı gelirse (üçlü) ev kazanır. <b>Üçlü</b> bahsi 30’a 1 öder.' },
  cz: { tur: 'Üç zar tahmini', hile: 'Ağırlıklı zar kullan', ic: '🎲',
    kural: 'Bir sayı seç, üç zar atılır. 1 eşleşme 1’e 1, 2 eşleşme 2’ye 1, 3 eşleşme 10’a 1 öder. Hiç tutmazsa bahis gider.' },
  bz: { tur: 'Blöf zarı', hile: 'Rakibin zarlarına göz at', ic: '🤥',
    kural: 'Sen ve rakip üçer zar atarsınız; yalnız kendi zarlarını görürsün. Rakip <b>artırır</b> ya da <b>bekler</b>; sen görür, çekilir, artırır ya da açarsın. Yüksek toplam kazanır, <b>eşitlikte rakip</b> kazanır. Rakip bazen blöf yapar!' },
  kc: { tur: 'Kart merdiveni', hile: 'Sıradaki karta göz at', ic: '🃏',
    kural: 'Bir kart açılır (1–13). Sıradakinin <b>yüksek</b> mi <b>düşük</b> mü olacağını tahmin et. Her doğru tahmin kazancını katlar; istediğin an <b>çekil</b>. Eşit kart ya da yanlış tahmin her şeyi götürür.' },
  ck: { tur: 'Çark', hile: 'Çarkı gizli pimle durdur', ic: '🎡',
    kural: 'Çarkta 20 dilim var: 10 boş (×0), 6 dilim bahsi geri verir (×1), 2 dilim ×2, 1 dilim ×3, 1 dilim ×6.' },
  yr: { tur: 'Yarış bahsi', hile: 'Yarışçına gizli takviye ver', ic: '🏁',
    kural: 'Beş yarışçıdan birine bahis yap. Oranlar her yarışta yeniden hesaplanır; seçtiğin kazanırsa bahis × oran kadar alırsın.' }
};
const HILE_NOT = 'Hile tutarsa el kazanılır ama hileli kazanç en fazla 1’e 1 öder. Yakalanırsan bahsin gider ve bir o kadar ceza ödersin. Her hile yakalanma ihtimalini artırır; iki kez yakalanan mekândan atılır.';
const HOOKS = ['masaya oturdu ve kazancını dikkatle izliyor; seninle konuşmak istiyor.', 'sana bir iş teklif etti (ayrıntıyı DM belirler).',
  'yanına eğilip bu mekânla ilgili bir sır fısıldadı.', 'seni bir yerden tanıdığını iddia etti.', 'bir sonraki elde ortaklık önerdi.',
  'kaybettiği bir eşyayı geri almak için yardımını istedi.', 'sana bir içki ısmarladı ve kim olduğunu sordu.'];
const KAZAN = ['Kalabalıktan bir alkış koptu.', 'Krupiye dudak büktü.', 'Yan masadakiler sana bakmaya başladı.', 'Şans bu akşam senden yana.'];
const KAYIP = ['Krupiye bahsi soğukkanlılıkla topladı.', 'Arkadan biri kıkırdadı.', 'Ev yine kazandı.', 'Bir dahaki sefere…'];
const SEG = [0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 6, 0, 1, 0, 2, 0, 1, 0, 1];
const SEG_RENK = { 0: '#2a2633', 1: '#3d5a80', 2: '#2a9d8f', 3: '#e9a23b', 6: '#e63946' };

/* ---------- Durum ---------- */
let S = load();
const UI = { tab: 'masa', busy: false, ang: 0, sonuc: null, yarisKare: null };
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { }
  return { v: 1, evren: 'klasik', o: null, son: null, gecmis: [] };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Kaydedilemedi (depolama dolu olabilir).'); } }
const ev = () => EV[(S.o && S.o.evren) || S.evren] || EV.klasik;
const P = (n, e) => `${fmt(n)} ${(e || ev()).para}`;
const oyunBul = k => ev().oyunlar.find(g => g.k === k);

/* ---------- Yardımcılar ---------- */
function toast(m, ms) {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = m; $('#toasts').appendChild(t);
  setTimeout(() => t.classList.add('out'), ms || 2600); setTimeout(() => t.remove(), (ms || 2600) + 400);
}
function modal(html) { $('#mbox').innerHTML = html; $('#modal').hidden = false; }
function kapat() { $('#modal').hidden = true; $('#mbox').innerHTML = ''; }
async function kopyala(t) {
  try { await navigator.clipboard.writeText(t); toast('📋 Kopyalandı — DnD sohbetine yapıştır.'); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('📋 Kopyalandı — DnD sohbetine yapıştır.'); } catch (_) { toast('Kopyalanamadı; metni kutudan elle seç.'); }
    ta.remove();
  }
}
function zarHtml(a, cls) { return `<div class="zarlar ${cls || ''}">${a.map(v => `<span class="zar">${FACE[v]}</span>`).join('')}</div>`; }
async function zarAnim(n) {
  const box = $('#sonuc'); if (!box) return;
  for (let i = 0; i < 7; i++) { box.innerHTML = zarHtml(Array.from({ length: n }, d6), 'donuyor'); await sleep(70); }
}

/* ---------- Oturum ---------- */
function yeniOturum(para, mekan) {
  const e = EV[S.evren];
  S.o = { id: Date.now(), evren: e.id, mekan, bas: para, para, kaz: 0, kay: 0, borc: 0, borcAlinan: 0, borcOdenen: 0,
    el: 0, oyun: {}, olaylar: [], log: [], hile: 0, yak: 0, atildi: false, npcSay: 0, hileAcik: false,
    secili: e.oyunlar[0].k, bahis: Math.max(1, Math.round(para * 0.05)), st: null, yaris: null, tarih: new Date().toISOString() };
  S.son = null; UI.sonuc = null; save(); render();
}
function olay(tip, m) {
  const ic = { vurgun: '💰', hile: '🚨', atildi: '🚪', borc: '💸', odeme: '🧾', npc: '🤝' }[tip] || '•';
  S.o.olaylar.push({ tip, ic, m, t: Date.now() });
}
function kayit(k, stake, ret, ozet) {
  const o = S.o, net = ret - stake, g0 = oyunBul(k);
  const g = o.oyun[k] || (o.oyun[k] = { ad: g0.ad, tur: CORE[k].tur, el: 0, net: 0 });
  g.el++; g.net += net; o.el++;
  if (net > 0) o.kaz += net; else o.kay += -net;
  o.log.unshift({ ad: g.ad, m: ozet, net }); if (o.log.length > 40) o.log.length = 40;
  if (net > 0 && (net >= stake * 5 || net >= o.bas * 0.5)) {
    olay('vurgun', `${g.ad}: ${P(stake)} bahisle ${P(net)} kazandı (${ozet}). Mekândakiler fark etti.`);
    toast('💰 <b>Büyük vurgun!</b> Herkes sana bakıyor.', 3500);
  }
  if (!o.atildi && o.npcSay < 2 && o.el >= 3 && Math.random() < 0.07) {
    const e = ev(), n = `${pick(e.npcler)} (${pick(e.adlar)})`, h = pick(HOOKS);
    olay('npc', `${n} ${h}`); o.npcSay++;
    setTimeout(() => modal(`<h3>🤝 Biri yanına geldi</h3><p><b>${esc(n)}</b> ${esc(h)}</p><p class="muted">Bu olay Claude metnine eklendi; DM hikâyeye katar.</p><div class="row"><button class="btn ac" data-act="kapat">Tamam</button></div>`), 900);
  }
  save();
}
/* Hile kontrolü: 'yok' | 'basari' | 'yakalandi' */
function hileSans() { return Math.min(0.75, 0.25 + 0.1 * S.o.hile); }
function hileDene(k, stake) {
  const o = S.o; o.hile++;
  const sans = Math.min(0.75, 0.25 + 0.1 * (o.hile - 1));
  if (Math.random() >= sans) return 'basari';
  o.yak++;
  const e = ev(), g = oyunBul(k), ceza = stake;
  let not = '';
  if (o.para >= ceza) o.para -= ceza;
  else { const kalan = ceza - o.para; o.para = 0; o.borc += kalan; o.mekBorc = true; not = ` Cezanın ${P(kalan)} kısmını ödeyemedi; mekâna borçlu kaldı.`; }
  olay('hile', `${g.ad}: hile (${CORE[k].hile.toLowerCase()}) denerken ${e.fedai} yakaladı; ${P(stake)} bahis ve ${P(ceza)} ceza gitti.${not}`);
  kayit(k, stake + ceza, 0, '🚨 Hile yakalandı');
  if (o.yak >= 2) { o.atildi = true; olay('atildi', `${e.fedai} onu ${o.mekan} mekânından dışarı attı; bir süre buraya giremez.`); }
  save();
  modal(`<h3>🚨 Yakalandın!</h3><p><b>${esc(e.fedai)}</b> hileni fark etti. Bahsin (${P(stake)}) ve ${P(ceza)} ceza gitti.${esc(not)}</p>${o.atildi ? `<p class="kirmizi"><b>Mekândan atıldın.</b> Bu masada artık oynayamazsın.</p>` : '<p class="muted">Bir kez daha yakalanırsan mekândan atılırsın.</p>'}<div class="row"><button class="btn ac" data-act="kapat">Tamam</button></div>`);
  return 'yakalandi';
}
function bahisAl() {
  const o = S.o, inp = $('#bahis');
  let b = Math.floor(Number(inp ? inp.value : o.bahis));
  if (!(b >= 1)) { toast('Bahis en az 1 olmalı.'); return 0; }
  if (b > o.para) { toast(`Yeterli paran yok (${P(o.para)}).`); return 0; }
  o.bahis = b; return b;
}

/* ---------- Tek adımlı oyunlar ---------- */
async function oyna(k, sec) {
  if (UI.busy || !S.o || S.o.atildi) return;
  const o = S.o, b = bahisAl(); if (!b) return;
  let hile = 'yok';
  if (o.hileAcik) { o.hileAcik = false; hile = hileDene(k, b); if (hile === 'yakalandi') { UI.sonuc = null; render(); return; } }
  UI.busy = true; o.para -= b; save();
  const zorla = hile === 'basari';
  let r;
  try {
    if (k === 'yd') r = await oynaYD(sec, b, zorla);
    else if (k === 'ct') r = await oynaCT(sec, b, zorla);
    else if (k === 'cz') r = await oynaCZ(sec, b, zorla);
    else if (k === 'ck') r = await oynaCK(b, zorla);
    else if (k === 'yr') r = await oynaYR(sec, b, zorla);
  } finally { UI.busy = false; }
  if (!r) { render(); return; }
  if (zorla) { r.ret = Math.min(Math.max(r.ret, 2 * b), 2 * b); r.ozet += ' (🤫 hileyle)'; }
  o.para += r.ret; kayit(k, b, r.ret, r.ozet);
  const net = r.ret - b;
  UI.sonuc = { k, html: r.html + `<div class="sonucyazi ${net > 0 ? 'yesil' : net < 0 ? 'kirmizi' : ''}">${net > 0 ? `+${P(net)} kazandın! ${pick(KAZAN)}` : net < 0 ? `−${P(-net)} kaybettin. ${pick(KAYIP)}` : 'Berabere: bahsin geri döndü.'}</div>` };
  render();
}
async function oynaYD(sec, b, zorla) {
  let z; const ok = s => sec === 'dusuk' ? s <= 6 : sec === 'yuksek' ? s >= 8 : s === 7;
  do { z = [d6(), d6()]; } while (zorla && !ok(sum(z)));
  await zarAnim(2);
  const s = sum(z); let ret = 0;
  if (sec === 'yedi') ret = s === 7 ? 5 * b : 0;
  else if (s === 7) ret = Math.floor(b / 2);
  else ret = ok(s) ? 2 * b : 0;
  const ad = { dusuk: 'Düşük', yuksek: 'Yüksek', yedi: 'Tam 7' }[sec];
  return { ret, html: zarHtml(z) + `<div class="toplam">Toplam <b>${s}</b></div>`, ozet: `${ad} dedi, ${z.join('+')}=${s}` };
}
async function oynaCT(sec, b, zorla) {
  let z; const uclu = a => a[0] === a[1] && a[1] === a[2];
  const ok = a => sec === 'uclu' ? uclu(a) : !uclu(a) && (sum(a) % 2 === 0) === (sec === 'cift');
  do { z = [d6(), d6(), d6()]; } while (zorla && !ok(z));
  await zarAnim(3);
  const s = sum(z), ret = ok(z) ? (sec === 'uclu' ? 31 * b : 2 * b) : 0;
  const ad = { cift: 'Çift', tek: 'Tek', uclu: 'Üçlü' }[sec];
  return { ret, html: zarHtml(z) + `<div class="toplam">Toplam <b>${s}</b> · ${uclu(z) ? 'ÜÇLÜ!' : s % 2 ? 'tek' : 'çift'}</div>`, ozet: `${ad} dedi, ${z.join('+')}=${s}${uclu(z) ? ' (üçlü)' : ''}` };
}
async function oynaCZ(sec, b, zorla) {
  let z; const n = Number(sec);
  do { z = [d6(), d6(), d6()]; } while (zorla && !z.includes(n));
  await zarAnim(3);
  const m = z.filter(v => v === n).length, ret = [0, 2, 3, 11][m] * b;
  return { ret, html: zarHtml(z) + `<div class="toplam">${FACE[n]} seçtin · <b>${m}</b> eşleşme</div>`, ozet: `${n} seçti, ${z.join('-')} (${m} eşleşme)` };
}
async function oynaCK(b, zorla) {
  const adaylar = SEG.map((v, i) => [v, i]).filter(x => !zorla || x[0] === 2);
  const i = pick(adaylar)[1], mult = SEG[i];
  const w = $('#cark');
  if (w) {
    const hedef = 360 - (i * 18 + 9) + (Math.random() * 10 - 5);
    UI.ang = UI.ang - (UI.ang % 360) + 360 * 5 + hedef;
    w.style.transform = `rotate(${UI.ang}deg)`;
    await sleep(3200);
  }
  return { ret: mult * b, html: `<div class="carksonuc" style="--c:${SEG_RENK[mult]}">×${mult}</div>`, ozet: `çark ×${mult}` };
}
/* Yarış */
function yarisKur() {
  const e = ev(), ad = e.kosucular.slice().sort(() => Math.random() - 0.5).slice(0, 5);
  const hz = ad.map(() => Math.round(Math.random() * 20) / 10);
  const kaz = [0, 0, 0, 0, 0], N = 1500;
  for (let t = 0; t < N; t++) kaz[yarisSim(hz).kazanan]++;
  const oran = kaz.map(c => Math.max(1.3, Math.floor(0.88 / Math.max(c / N, 0.02) * 10) / 10));
  S.o.yaris = { ad, hz, oran };
}
function yarisSim(hz, kare) {
  const p = [0, 0, 0, 0, 0], F = 60;
  for (let t = 0; t < 200; t++) {
    for (let i = 0; i < 5; i++) p[i] += Math.random() * 6 + hz[i] * 0.55;
    if (kare) kare.push(p.slice());
    const m = Math.max(...p);
    if (m >= F) return { kazanan: p.indexOf(m) };
  }
  return { kazanan: p.indexOf(Math.max(...p)) };
}
async function oynaYR(sec, b, zorla) {
  const y = S.o.yaris, i = Number(sec); let kare, sonuc, deneme = 0;
  const kv = document.getElementById('kv' + i); if (kv) kv.classList.add('secili');
  do { kare = []; sonuc = yarisSim(y.hz, kare); deneme++; } while (zorla && sonuc.kazanan !== i && deneme < 2000);
  for (let f = 0; f < kare.length; f++) {
    for (let j = 0; j < 5; j++) { const el = document.getElementById('ko' + j); if (el) el.style.left = `calc(${Math.min(100, kare[f][j] / 60 * 100)}% - ${Math.min(100, kare[f][j] / 60 * 100) * 0.28}px)`; }
    await sleep(110);
  }
  const ret = sonuc.kazanan === i ? Math.floor(b * y.oran[i]) : 0;
  const html = `<div class="toplam">🏁 Kazanan: <b>${esc(y.ad[sonuc.kazanan])}</b>${sonuc.kazanan === i ? ' — senin seçimin!' : `<br><span class="muted">Senin seçimin: ${esc(y.ad[i])}</span>`}</div>`;
  const oz = `${y.ad[i]} (×${y.oran[i]}) seçti, kazanan ${y.ad[sonuc.kazanan]}`;
  yarisKur(); save();
  return { ret, html, ozet: oz };
}

/* ---------- Kart merdiveni ---------- */
const kartAd = v => ({ 1: 'A', 11: 'V', 12: 'K', 13: 'P' }[v] || String(v));
const kartYeni = () => ({ v: 1 + R(13), s: R(4) });
function kcBasla() {
  if (UI.busy || S.o.atildi) return;
  const b = bahisAl(); if (!b) return;
  S.o.para -= b; S.o.st = { k: 'kc', b, kart: kartYeni(), sonraki: kartYeni(), carp: 1, adim: 0, bakti: false };
  UI.sonuc = null; save(); render();
}
const kcOran = (v, yon) => { const p = yon === 'y' ? (13 - v) / 13 : (v - 1) / 13; return p > 0 ? 0.95 / p : 0; };
function kcTahmin(yon) {
  const st = S.o.st; if (!st || st.k !== 'kc') return;
  const eski = st.kart, yeni = st.sonraki, okk = yon === 'y' ? yeni.v > eski.v : yeni.v < eski.v;
  st.kart = yeni; st.sonraki = kartYeni(); st.bakti = false;
  if (okk) {
    st.carp *= kcOran(eski.v, yon); st.adim++;
    if (st.carp >= 50 || st.adim >= 10) { toast('Masa sınırına ulaştın; kazanç otomatik alındı.'); return kcCekil(); }
    save(); render();
  } else {
    const e = ev();
    S.o.st = null;
    kayit('kc', st.b, 0, `${st.adim} doğru tahminden sonra ${kartAd(eski.v)}→${kartAd(yeni.v)} ile yandı`);
    UI.sonuc = { k: 'kc', html: kartHtml(yeni, e) + `<div class="sonucyazi kirmizi">${yeni.v === eski.v ? 'Eşit kart!' : 'Yanlış tahmin!'} −${P(st.b)}. ${pick(KAYIP)}</div>` };
    render();
  }
}
function kcCekil() {
  const st = S.o.st; if (!st || st.k !== 'kc' || st.adim < 1) return;
  const ret = Math.floor(st.b * st.carp); S.o.para += ret; S.o.st = null;
  kayit('kc', st.b, ret, `${st.adim} doğru tahmin, ×${st.carp.toFixed(2)} ile çekildi`);
  UI.sonuc = { k: 'kc', html: `<div class="sonucyazi yesil">💰 Çekildin: +${P(ret - st.b)} (×${st.carp.toFixed(2)}). ${pick(KAZAN)}</div>` };
  render();
}
function kcBak() {
  const st = S.o.st; if (!st || st.bakti) return;
  st.hileStake = st.b;
  const sans = hileSans();
  S.o.hile++;
  if (Math.random() < sans) {
    S.o.yak++; S.o.st = null;
    const e = ev(), ceza = st.b; let not = '';
    if (S.o.para >= ceza) S.o.para -= ceza; else { const k = ceza - S.o.para; S.o.para = 0; S.o.borc += k; S.o.mekBorc = true; not = ` Cezanın ${P(k)} kısmı mekâna borç kaldı.`; }
    olay('hile', `${oyunBul('kc').ad}: desteye göz atarken ${e.fedai} yakaladı; ${P(st.b)} bahis ve ${P(ceza)} ceza gitti.${not}`);
    kayit('kc', st.b + ceza, 0, '🚨 Hile yakalandı');
    if (S.o.yak >= 2) { S.o.atildi = true; olay('atildi', `${e.fedai} onu ${S.o.mekan} mekânından dışarı attı; bir süre buraya giremez.`); }
    save(); UI.sonuc = null; render();
    modal(`<h3>🚨 Yakalandın!</h3><p><b>${esc(e.fedai)}</b> desteye baktığını gördü. Bahsin ve ${P(ceza)} ceza gitti.${esc(not)}</p>${S.o.atildi ? '<p class="kirmizi"><b>Mekândan atıldın.</b></p>' : ''}<div class="row"><button class="btn ac" data-act="kapat">Tamam</button></div>`);
    return;
  }
  st.bakti = true; save(); render();
}

/* ---------- Blöf zarı ---------- */
function bzBasla() {
  if (UI.busy || S.o.atildi) return;
  const b = bahisAl(); if (!b) return;
  const sen = [d6(), d6(), d6()], ra = [d6(), d6(), d6()], t = sum(ra);
  const art = t >= 12 || Math.random() < 0.3;
  S.o.para -= b;
  S.o.st = { k: 'bz', b, yatan: b, sen, ra, art, npc: pick(ev().adlar), okundu: '', bakti: false };
  UI.sonuc = null; save(); render();
}
function bzBitir(ret, ozet, mesaj) {
  const st = S.o.st; S.o.para += ret; S.o.st = null;
  kayit('bz', st.yatan, ret, ozet);
  const net = ret - st.yatan;
  UI.sonuc = { k: 'bz', html: `<div class="bzacik"><div><small>Sen</small>${zarHtml(st.sen)}<b>${sum(st.sen)}</b></div><div><small>${esc(st.npc)}</small>${zarHtml(st.ra)}<b>${sum(st.ra)}</b></div></div><div class="sonucyazi ${net > 0 ? 'yesil' : 'kirmizi'}">${mesaj} ${net > 0 ? `+${P(net)}` : `−${P(-net)}`}</div>` };
  render();
}
function bzKarsilas() {
  const st = S.o.st, s = sum(st.sen), r = sum(st.ra), kaz = s > r;
  bzBitir(kaz ? st.yatan * 2 : 0, `${s} vs ${r}${st.art ? ' (rakip artırmıştı)' : ''}`, kaz ? 'Zarlar açıldı: kazandın!' : s === r ? 'Eşitlik — rakip kazanır.' : 'Zarlar açıldı: rakip kazandı.');
}
function bzHamle(h) {
  const st = S.o.st; if (!st || st.k !== 'bz') return;
  if (h === 'cekil') return bzBitir(0, `çekildi (${sum(st.sen)} vs ${sum(st.ra)})`, 'Çekildin.');
  if (h === 'ac') return bzKarsilas();
  if (h === 'gor' || h === 'artir') {
    if (S.o.para < st.b) { toast('Bunun için yeterli paran yok.'); return; }
    S.o.para -= st.b; st.yatan += st.b;
    if (h === 'artir') {
      const t = sum(st.ra), gorur = t >= 10 || Math.random() < 0.3;
      if (!gorur) return bzBitir(st.yatan + st.b, `artırdı, rakip çekildi (${sum(st.sen)} vs ${t})`, `${st.npc} zarlarını kapatıp çekildi!`);
    }
    return bzKarsilas();
  }
  if (h === 'oku') {
    const blof = sum(st.ra) < 12;
    st.okundu = (blof ? Math.random() < 0.65 : Math.random() < 0.3) ? `${st.npc}’in gözü seğiriyor, parmakları masada tıkırdıyor… blöf olabilir.` : `${st.npc} sakin, neredeyse sıkılmış görünüyor.`;
    save(); render();
  }
  if (h === 'bak') {
    const sans = hileSans(); S.o.hile++;
    if (Math.random() < sans) {
      S.o.yak++; const e = ev(), ceza = st.b; let not = '';
      if (S.o.para >= ceza) S.o.para -= ceza; else { const k = ceza - S.o.para; S.o.para = 0; S.o.borc += k; S.o.mekBorc = true; not = ` Cezanın ${P(k)} kısmı mekâna borç kaldı.`; }
      olay('hile', `${oyunBul('bz').ad}: rakibin zarlarına bakarken ${e.fedai} yakaladı; ${P(st.yatan)} masadaki para ve ${P(ceza)} ceza gitti.${not}`);
      S.o.st = null; kayit('bz', st.yatan + ceza, 0, '🚨 Hile yakalandı');
      if (S.o.yak >= 2) { S.o.atildi = true; olay('atildi', `${e.fedai} onu ${S.o.mekan} mekânından dışarı attı; bir süre buraya giremez.`); }
      save(); UI.sonuc = null; render();
      modal(`<h3>🚨 Yakalandın!</h3><p><b>${esc(e.fedai)}</b> rakibin zarlarına baktığını gördü. Masadaki paran ve ${P(ceza)} ceza gitti.${esc(not)}</p>${S.o.atildi ? '<p class="kirmizi"><b>Mekândan atıldın.</b></p>' : ''}<div class="row"><button class="btn ac" data-act="kapat">Tamam</button></div>`);
      return;
    }
    st.bakti = true; save(); render();
  }
}

/* ---------- Borç ---------- */
function borcPenceresi() {
  const o = S.o, e = ev(), kalan = o.bas - o.borcAlinan;
  if (kalan < 1) { modal(`<h3>💸 Borç</h3><p>${esc(e.tefeci)} başını iki yana salladı: “Sana daha fazla veremem.”</p><div class="row"><button class="btn" data-act="kapat">Tamam</button></div>`); return; }
  const sec = [0.25, 0.5, 1].map(f => Math.min(kalan, Math.max(1, Math.round(o.bas * f)))).filter((v, i, a) => a.indexOf(v) === i);
  modal(`<h3>💸 ${esc(e.tefeci)}</h3><p class="muted">Faiz %50: aldığının 1,5 katını geri ödersin. Borç Claude metnine yazılır; DM peşine adam takabilir.</p>
    <div class="col">${sec.map(v => `<button class="btn" data-act="borcal" data-v="${v}">${P(v)} al → ${P(Math.ceil(v * 1.5))} öde</button>`).join('')}</div>
    <div class="row"><button class="btn ghost" data-act="kapat">Vazgeç</button></div>`);
}
function borcAl(v) {
  const o = S.o, e = ev(); v = Math.floor(v); const od = Math.ceil(v * 1.5);
  o.para += v; o.borcAlinan += v; o.borc += od;
  olay('borc', `Borç aldı: ${e.tefeci} ${P(v)} verdi; ${P(od)} geri ödenecek.`); o.tefBorc = true;
  save(); kapat(); render(); toast(`💸 ${P(v)} aldın. Borcun: ${P(o.borc)}`);
}
function borcOde() {
  const o = S.o; const v = Math.min(o.para, o.borc); if (v < 1) return;
  o.para -= v; o.borc -= v; o.borcOdenen += v;
  olay('odeme', `${P(v)} borç ödedi${o.borc > 0 ? `; kalan borç ${P(o.borc)}` : '; borcu kapandı'}.`);
  save(); render(); toast(`🧾 ${P(v)} ödendi.`);
}

/* ---------- Claude metni ---------- */
function ozetMetin(o) {
  const e = EV[o.evren], p = n => `${fmt(n)} ${e.para}`, sg = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + p(Math.abs(n));
  const oy = Object.values(o.oyun);
  const L = [`🎲 KUMAR MASASI — SONUÇ${o.bitis ? '' : ' (masa hâlâ açık)'}`,
    `Evren: ${e.ad} · Mekân: ${o.mekan}`,
    `Oynanan: ${oy.length ? oy.map(g => `${g.ad} (${g.tur}) ${g.el} el: ${sg(g.net)}`).join(' · ') : 'henüz el oynanmadı'}`,
    `Başlangıç parası: ${p(o.bas)}`,
    `Kazanılan: ${p(o.kaz)} · Kaybedilen: ${p(o.kay)} · Kumar sonucu: ${sg(o.kaz - o.kay)}`];
  if (o.borcAlinan || o.borc) L.push(`Borç: ${p(o.borcAlinan)} alındı, ${p(o.borcOdenen)} ödendi → kalan borç ${p(o.borc)} (${[o.tefBorc ? e.tefeci : '', o.mekBorc ? 'mekâna ceza borcu' : ''].filter(Boolean).join(' + ')})`);
  L.push(`SON PARA: ${p(o.para)}${o.borc ? ` (ayrıca ${p(o.borc)} borçlu)` : ''}`);
  if (o.olaylar.length) { L.push('Özel olaylar:'); o.olaylar.forEach(x => L.push(`- ${x.ic} ${x.m}`)); }
  else L.push('Özel olay: yok');
  L.push('(DM: Karakterin parasını SON PARA olarak güncelle; borcu ve olayları hikâyeye kat. Büyük kazanç dikkat çeker.)');
  return L.join('\n');
}

/* ---------- Görünümler ---------- */
function render() {
  const e = ev();
  document.documentElement.style.setProperty('--ac', e.renk);
  $('#evIc').textContent = e.ic; $('#evAd').textContent = e.ad;
  $('#paraKutu').hidden = !S.o;
  if (S.o) { $('#para').textContent = fmt(S.o.para); $('#paraAd').textContent = e.para; }
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === UI.tab));
  const v = $('#view');
  if (UI.tab === 'gecmis') v.innerHTML = gecmisHtml();
  else if (UI.tab === 'ayar') v.innerHTML = ayarHtml();
  else v.innerHTML = S.o ? masaHtml() : S.son ? sonHtml() : kurHtml();
  if (UI.tab === 'masa' && S.o && S.o.secili === 'ck') { const w = $('#cark'); if (w) { w.style.transition = 'none'; w.style.transform = `rotate(${UI.ang}deg)`; void w.offsetWidth; w.style.transition = ''; } }
}
function kurHtml() {
  const e = EV[S.evren];
  return `<section class="kart giris">
    <div class="evbas"><span class="evic">${e.ic}</span><div><h2>${esc(e.ad)}</h2><small>Para birimi: <b>${esc(e.para)}</b></small></div></div>
    <p class="hava">${esc(e.hava)}</p>
    <div class="oyunliste">${e.oyunlar.map(g => `<span class="chip">${CORE[g.k].ic} ${esc(g.ad)} <i>${CORE[g.k].tur}</i></span>`).join('')}</div>
    <label class="lbl">Mekân</label>
    <select id="mekan">${e.mekanlar.map(m => `<option>${esc(m)}</option>`).join('')}</select>
    <label class="lbl">Karakterinin parası (DnD’deki)</label>
    <div class="paragir"><input id="basPara" type="number" inputmode="numeric" min="1" step="1" placeholder="örn. ${fmt(e.bas)}"><span>${esc(e.para)}</span></div>
    <button class="btn ac buyuk" data-act="otur">🪑 Masaya otur</button>
    <button class="btn ghost" data-act="evren">🌍 Evren değiştir</button>
  </section>
  <p class="muted kucuk">Ev her zaman biraz avantajlıdır; uzun oynayan sonunda kaybeder. Sonucu “📋 Claude için kopyala” ile DnD sohbetine yapıştır.</p>`;
}
function masaHtml() {
  const o = S.o, e = ev(), net = o.para - o.bas - o.borcAlinan + o.borcOdenen;
  const st = o.st, kilit = !!st || UI.busy;
  let h = `<section class="durum"><div><small>Başlangıç</small><b>${fmt(o.bas)}</b></div><div><small>Kumar sonucu</small><b class="${o.kaz - o.kay >= 0 ? 'yesil' : 'kirmizi'}">${o.kaz - o.kay >= 0 ? '+' : '−'}${fmt(Math.abs(o.kaz - o.kay))}</b></div><div><small>Borç</small><b class="${o.borc ? 'kirmizi' : ''}">${fmt(o.borc)}</b></div><div><small>El</small><b>${o.el}</b></div></section>
  <div class="mekanbas">📍 ${esc(o.mekan)}</div>`;
  if (o.atildi) {
    h += `<section class="kart atildi"><h3>🚪 Mekândan atıldın</h3><p>${esc(e.fedai)} seni kapının önüne koydu. Bu masada artık oynayamazsın. Sonucu kopyalayıp masadan kalk.</p></section>`;
  } else {
    h += `<nav class="oyunsec">${e.oyunlar.map(g => `<button class="${o.secili === g.k ? 'on' : ''}" data-act="oyun" data-k="${g.k}" ${kilit && o.secili !== g.k ? 'disabled' : ''}>${CORE[g.k].ic} ${esc(g.ad)}</button>`).join('')}</nav>`;
    h += `<section class="masa">${oyunHtml(o.secili)}</section>`;
  }
  h += `<section class="altbar">
    ${!o.atildi && o.para < 1 && !st ? `<p class="kirmizi">Paran bitti. Borç alabilir ya da masadan kalkabilirsin.</p>` : ''}
    <div class="row wrap">
      <button class="btn" data-act="borc" ${o.atildi ? 'disabled' : ''}>💸 Borç al</button>
      ${o.borc > 0 ? `<button class="btn" data-act="borcode" ${o.para < 1 ? 'disabled' : ''}>🧾 Borç öde</button>` : ''}
      <button class="btn ac" data-act="kopyala">📋 Claude için kopyala</button>
      <button class="btn kirmizibtn" data-act="kalk" ${kilit ? 'disabled' : ''}>🚪 Masadan kalk</button>
    </div></section>`;
  if (o.olaylar.length) h += `<section class="kart"><h4>Özel olaylar</h4><ul class="olaylar">${o.olaylar.map(x => `<li>${x.ic} ${esc(x.m)}</li>`).join('')}</ul></section>`;
  if (o.log.length) h += `<section class="kart"><h4>Son eller</h4><ul class="log">${o.log.slice(0, 12).map(l => `<li><span>${esc(l.ad)}: ${esc(l.m)}</span><b class="${l.net > 0 ? 'yesil' : l.net < 0 ? 'kirmizi' : ''}">${l.net > 0 ? '+' : l.net < 0 ? '−' : '±'}${fmt(Math.abs(l.net))}</b></li>`).join('')}</ul></section>`;
  return h;
}
function bahisHtml() {
  const o = S.o, b = Math.min(o.bahis, Math.max(1, o.para));
  return `<div class="bahis"><label>Bahis</label><div class="paragir"><input id="bahis" type="number" inputmode="numeric" min="1" step="1" value="${b}"><span>${esc(ev().para)}</span></div>
    <div class="chips"><button data-act="bh" data-f="min">En az</button><button data-act="bh" data-f="yarim">÷2</button><button data-act="bh" data-f="cift">×2</button><button data-act="bh" data-f="ceyrek">¼ para</button><button data-act="bh" data-f="hepsi">Hepsi</button></div></div>`;
}
function hileHtml(k) {
  const o = S.o;
  return `<label class="hile ${o.hileAcik ? 'on' : ''}"><input type="checkbox" data-act="hile" ${o.hileAcik ? 'checked' : ''}> 🤫 Hile: ${CORE[k].hile.toLowerCase()} <small>(yakalanma ~%${Math.round(hileSans() * 100)})</small></label>`;
}
function oyunHtml(k) {
  const o = S.o, e = ev(), g = oyunBul(k), c = CORE[k], son = UI.sonuc && UI.sonuc.k === k ? UI.sonuc.html : '';
  let h = `<div class="oyunbas"><h3>${c.ic} ${esc(g.ad)}</h3><small>${c.tur}</small><button class="bilgi" data-act="kural" data-k="${k}" aria-label="Kurallar">?</button></div>`;
  if (k === 'yd') h += `<div id="sonuc" class="sonuc">${son || '<p class="muted">Bahsini koy ve seçimini yap.</p>'}</div>${bahisHtml()}
    <div class="secim three"><button class="btn" data-act="oyna" data-s="dusuk">⬇ Düşük<br><small>2–6 · 1’e 1</small></button><button class="btn" data-act="oyna" data-s="yedi">7️⃣ Tam 7<br><small>4’e 1</small></button><button class="btn" data-act="oyna" data-s="yuksek">⬆ Yüksek<br><small>8–12 · 1’e 1</small></button></div>${hileHtml(k)}`;
  else if (k === 'ct') h += `<div id="sonuc" class="sonuc">${son || '<p class="muted">Üç zar kâsede. Çift mi, tek mi?</p>'}</div>${bahisHtml()}
    <div class="secim three"><button class="btn" data-act="oyna" data-s="cift">Çift<br><small>1’e 1</small></button><button class="btn" data-act="oyna" data-s="uclu">Üçlü<br><small>30’a 1</small></button><button class="btn" data-act="oyna" data-s="tek">Tek<br><small>1’e 1</small></button></div>${hileHtml(k)}`;
  else if (k === 'cz') h += `<div id="sonuc" class="sonuc">${son || '<p class="muted">Bir sayı seç; üç zardan kaçı tutacak?</p>'}</div>${bahisHtml()}
    <div class="secim six">${[1, 2, 3, 4, 5, 6].map(n => `<button class="btn zarbtn" data-act="oyna" data-s="${n}">${FACE[n]}</button>`).join('')}</div>${hileHtml(k)}`;
  else if (k === 'ck') h += `<div class="carkkutu"><div class="ok">▼</div>${carkSvg()}</div><div id="sonuc" class="sonuc kisa">${son || ''}</div>${bahisHtml()}
    <div class="secim"><button class="btn ac buyuk" data-act="oyna" data-s="cevir">🎡 Çarkı çevir</button></div>${hileHtml(k)}`;
  else if (k === 'yr') {
    if (!o.yaris || o.yaris.ad.length !== 5) { yarisKur(); save(); }
    const y = o.yaris;
    h += `<div class="pist">${y.ad.map((a, i) => `<div class="kulvar" id="kv${i}"><small class="kad">${esc(a.split(' ').slice(1).join(' '))}</small><span class="kosucu" id="ko${i}">${esc(a.split(' ')[0])}</span></div>`).join('')}<div class="bitis"></div></div>
    <div id="sonuc" class="sonuc kisa">${son || ''}</div>${bahisHtml()}
    <div class="secim col">${y.ad.map((a, i) => `<button class="btn yrbtn" data-act="oyna" data-s="${i}"><span>${esc(a)}</span><b>×${y.oran[i]}</b></button>`).join('')}</div>${hileHtml(k)}`;
  } else if (k === 'kc') {
    const st = o.st && o.st.k === 'kc' ? o.st : null;
    if (!st) h += `<div id="sonuc" class="sonuc">${son || '<p class="muted">Bahsini koy, ilk kart açılsın.</p>'}</div>${bahisHtml()}<div class="secim"><button class="btn ac buyuk" data-act="kcbasla">🃏 Kartı aç</button></div>`;
    else {
      const my = kcOran(st.kart.v, 'y'), md = kcOran(st.kart.v, 'd');
      h += `<div class="sonuc">${kartHtml(st.kart, e)}${st.bakti ? `<div class="bakti">🤫 Sıradaki kart: <b>${kartAd(st.sonraki.v)}</b></div>` : ''}
        <div class="toplam">Bahis ${P(st.b)} · çarpan <b>×${st.carp.toFixed(2)}</b> · ${st.adim} doğru${st.adim ? `<br>Çekilirsen: <b>${P(Math.floor(st.b * st.carp))}</b>` : ''}</div></div>
        <div class="secim three"><button class="btn" data-act="kc" data-y="d" ${md ? '' : 'disabled'}>⬇ Düşük<br><small>×${md ? md.toFixed(2) : '–'}</small></button>
        <button class="btn ac" data-act="kccek" ${st.adim ? '' : 'disabled'}>💰 Çekil</button>
        <button class="btn" data-act="kc" data-y="y" ${my ? '' : 'disabled'}>⬆ Yüksek<br><small>×${my ? my.toFixed(2) : '–'}</small></button></div>
        ${st.bakti ? '' : `<button class="btn ghost hilebtn" data-act="kcbak">🤫 Sıradaki karta göz at <small>(yakalanma ~%${Math.round(hileSans() * 100)})</small></button>`}`;
    }
  } else if (k === 'bz') {
    const st = o.st && o.st.k === 'bz' ? o.st : null;
    if (!st) h += `<div id="sonuc" class="sonuc">${son || '<p class="muted">Bahsini (ante) koy, zarlar kapalı atılsın.</p>'}</div>${bahisHtml()}<div class="secim"><button class="btn ac buyuk" data-act="bzbasla">🤥 El aç</button></div>`;
    else {
      h += `<div class="sonuc"><div class="bzacik"><div><small>Senin zarların</small>${zarHtml(st.sen)}<b>${sum(st.sen)}</b></div>
        <div><small>${esc(st.npc)}</small>${st.bakti ? zarHtml(st.ra) + `<b>${sum(st.ra)}</b>` : zarHtml([0, 0, 0].map(() => 0), 'kapali').replace(/<span class="zar"><\/span>/g, '<span class="zar">?</span>')}</div></div>
        <div class="toplam">Masada senin paran: <b>${P(st.yatan)}</b></div>
        <p class="npcsoz">${st.art ? `💬 <b>${esc(st.npc)}</b> zarlarına bakıp gülümsedi ve bahsi <b>artırdı</b> (+${P(st.b)}).` : `💬 <b>${esc(st.npc)}</b> zarlarına baktı, omuz silkti ve <b>bekledi</b>.`}</p>
        ${st.okundu ? `<p class="okundu">👀 ${esc(st.okundu)}</p>` : ''}</div>
        <div class="secim two">${st.art
          ? `<button class="btn ac" data-act="bz" data-h="gor" ${o.para < st.b ? 'disabled' : ''}>👁 Gör<br><small>+${P(st.b)}</small></button><button class="btn" data-act="bz" data-h="cekil">🏳 Çekil<br><small>${P(st.yatan)} gider</small></button>`
          : `<button class="btn ac" data-act="bz" data-h="artir" ${o.para < st.b ? 'disabled' : ''}>⬆ Artır<br><small>+${P(st.b)}</small></button><button class="btn" data-act="bz" data-h="ac">🎲 Aç<br><small>karşılaştır</small></button>`}</div>
        <div class="row wrap">${st.art && !st.okundu ? '<button class="btn ghost" data-act="bz" data-h="oku">👀 Yüzünü oku</button>' : ''}${st.bakti ? '' : `<button class="btn ghost hilebtn" data-act="bz" data-h="bak">🤫 Zarlarına göz at <small>(~%${Math.round(hileSans() * 100)})</small></button>`}</div>`;
    }
  }
  return h;
}
function kartHtml(c, e) { return `<div class="oyunkart"><span class="kd">${kartAd(c.v)}</span><span class="ks">${e.kartlar[c.s]}</span><span class="kd alt">${kartAd(c.v)}</span></div>`; }
function carkSvg() {
  const r = 120, cx = 130, cy = 130; let s = '';
  SEG.forEach((v, i) => {
    const a0 = (i * 18 - 90) * Math.PI / 180, a1 = ((i + 1) * 18 - 90) * Math.PI / 180, am = ((i + 0.5) * 18 - 90) * Math.PI / 180;
    s += `<path d="M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 0 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z" fill="${SEG_RENK[v]}" stroke="#0008" stroke-width="1"/>`;
    s += `<text x="${cx + r * 0.75 * Math.cos(am)}" y="${cy + r * 0.75 * Math.sin(am)}" transform="rotate(${(i + 0.5) * 18} ${cx + r * 0.75 * Math.cos(am)} ${cy + r * 0.75 * Math.sin(am)})" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="13" font-weight="700">×${v}</text>`;
  });
  return `<svg id="cark" class="cark" viewBox="0 0 260 260" width="240" height="240"><circle cx="130" cy="130" r="126" fill="var(--ac)"/>${s}<circle cx="130" cy="130" r="18" fill="#111" stroke="var(--ac)" stroke-width="3"/><text x="130" y="131" text-anchor="middle" dominant-baseline="middle" font-size="16">${ev().ic}</text></svg>`;
}
function sonHtml() {
  const o = S.son, t = ozetMetin(o), net = o.para - o.bas;
  return `<section class="kart son"><h2>🎲 Masadan kalktın</h2><p class="buyuksayi ${net >= 0 ? 'yesil' : 'kirmizi'}">${net >= 0 ? '+' : '−'}${P(Math.abs(net), EV[o.evren])}</p>
    <p class="muted">Son para: <b>${P(o.para, EV[o.evren])}</b>${o.borc ? ` · Borç: <b class="kirmizi">${P(o.borc, EV[o.evren])}</b>` : ''}</p>
    <textarea class="metin" readonly rows="12">${esc(t)}</textarea>
    <button class="btn ac buyuk" data-act="kopyalason">📋 Claude için kopyala</button>
    <button class="btn" data-act="yeni">🪑 Yeni masa</button></section>`;
}
function gecmisHtml() {
  if (!S.gecmis.length) return '<section class="kart"><h3>📜 Geçmiş</h3><p class="muted">Henüz bitmiş masa yok.</p></section>';
  return `<section class="kart"><h3>📜 Geçmiş masalar</h3><ul class="gecmis">${S.gecmis.map((o, i) => {
    const e = EV[o.evren] || EV.klasik, net = o.para - o.bas;
    return `<li><button class="gbtn" data-act="gac" data-i="${i}"><span>${e.ic} <b>${esc(e.ad)}</b><br><small>${new Date(o.tarih).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })} · ${esc(o.mekan)}</small></span><b class="${net >= 0 ? 'yesil' : 'kirmizi'}">${net >= 0 ? '+' : '−'}${fmt(Math.abs(net))}</b></button></li>`;
  }).join('')}</ul></section>`;
}
function ayarHtml() {
  return `<section class="kart"><h3>💾 Yedek</h3><p class="muted">Bütün masalar bu cihazda saklanır. Telefon değiştirirken yedeği indirip yükle.</p>
    <div class="row wrap"><button class="btn" data-act="yedekal">⬇ Yedeği indir</button><button class="btn" data-act="yedekyukle">⬆ Yedeği yükle</button></div></section>
    <section class="kart"><h3>📖 Kurallar</h3><ul class="kurallar">${Object.values(CORE).map(c => `<li><b>${c.ic} ${c.tur}:</b> ${c.kural}</li>`).join('')}<li><b>🤫 Hile:</b> ${HILE_NOT}</li><li><b>💸 Borç:</b> Masanın başında yazdığın paranın en fazla tamamı kadar borç alabilirsin; faizi %50.</li></ul></section>
    <section class="kart"><h3>⚠️ Sıfırla</h3><button class="btn kirmizibtn" data-act="sifirla">Bütün verileri sil</button></section>
    <p class="muted kucuk">Kumar Masası · DnD için kişisel araç · kumar-v1</p>`;
}
function evrenPenceresi() {
  modal(`<h3>🌍 Evren seç</h3><div class="evgrid">${EVRENLER.map(e => `<button class="evsec ${e.id === S.evren ? 'on' : ''}" data-act="evsec" data-id="${e.id}" style="--c:${e.renk}"><span>${e.ic}</span><b>${esc(e.ad)}</b><small>${esc(e.para)}</small></button>`).join('')}</div><div class="row"><button class="btn ghost" data-act="kapat">Kapat</button></div>`);
}

/* ---------- Olaylar ---------- */
document.addEventListener('click', ev_ => {
  const t = ev_.target.closest('[data-act]'); if (!t || t.disabled) return;
  const a = t.dataset.act, o = S.o;
  if (a === 'kapat') return kapat();
  if (a === 'tab') { UI.tab = t.dataset.t; return render(); }
  if (a === 'evren') { if (o) return toast('Evren değiştirmek için önce masadan kalk.'); return evrenPenceresi(); }
  if (a === 'evsec') { S.evren = t.dataset.id; S.son = null; save(); kapat(); UI.tab = 'masa'; return render(); }
  if (a === 'otur') {
    const v = Math.floor(Number($('#basPara').value));
    if (!(v >= 1)) return toast('Önce karakterinin parasını yaz.');
    return yeniOturum(v, $('#mekan').value);
  }
  if (a === 'oyun') { if (o.st || UI.busy) return; o.secili = t.dataset.k; UI.sonuc = null; save(); return render(); }
  if (a === 'bh') {
    const inp = $('#bahis'); let b = Math.floor(Number(inp.value)) || 1; const f = t.dataset.f;
    if (f === 'min') b = Math.max(1, Math.round(o.bas * 0.01)); else if (f === 'yarim') b = Math.max(1, Math.floor(b / 2)); else if (f === 'cift') b = b * 2;
    else if (f === 'ceyrek') b = Math.max(1, Math.floor(o.para / 4)); else if (f === 'hepsi') b = o.para;
    b = Math.max(1, Math.min(b, Math.max(1, o.para))); inp.value = b; o.bahis = b; save(); return;
  }
  if (a === 'kural') { const c = CORE[t.dataset.k]; return modal(`<h3>${c.ic} ${c.tur}</h3><p>${c.kural}</p>${['bz', 'kc'].includes(t.dataset.k) ? '' : `<p class="muted">🤫 ${HILE_NOT}</p>`}<div class="row"><button class="btn ac" data-act="kapat">Tamam</button></div>`); }
  if (a === 'oyna') return oyna(o.secili, t.dataset.s);
  if (a === 'kcbasla') return kcBasla();
  if (a === 'kc') return kcTahmin(t.dataset.y);
  if (a === 'kccek') return kcCekil();
  if (a === 'kcbak') return kcBak();
  if (a === 'bzbasla') return bzBasla();
  if (a === 'bz') return bzHamle(t.dataset.h);
  if (a === 'borc') return borcPenceresi();
  if (a === 'borcal') return borcAl(Number(t.dataset.v));
  if (a === 'borcode') return borcOde();
  if (a === 'kopyala') return kopyala(ozetMetin(o));
  if (a === 'kopyalason') return kopyala(ozetMetin(S.son));
  if (a === 'kalk') return modal(`<h3>🚪 Masadan kalk?</h3><p>Son paran: <b>${P(o.para)}</b>${o.borc ? ` · borcun: <b>${P(o.borc)}</b>` : ''}. Sonuç metni hazırlanacak.</p><div class="row"><button class="btn ghost" data-act="kapat">Oynamaya devam</button><button class="btn ac" data-act="kalkonay">Kalk</button></div>`);
  if (a === 'kalkonay') {
    o.bitis = new Date().toISOString(); delete o.st; delete o.yaris; o.log = o.log.slice(0, 10);
    S.gecmis.unshift(o); if (S.gecmis.length > 60) S.gecmis.length = 60;
    S.son = o; S.o = null; UI.sonuc = null; save(); kapat(); return render();
  }
  if (a === 'yeni') { S.son = null; save(); return render(); }
  if (a === 'gac') {
    const g = S.gecmis[Number(t.dataset.i)]; const txt = ozetMetin(g);
    return modal(`<h3>${EV[g.evren].ic} ${esc(EV[g.evren].ad)}</h3><textarea class="metin" readonly rows="12">${esc(txt)}</textarea><div class="row wrap"><button class="btn ac" data-act="gkop" data-i="${t.dataset.i}">📋 Kopyala</button><button class="btn kirmizibtn" data-act="gsil" data-i="${t.dataset.i}">🗑 Sil</button><button class="btn ghost" data-act="kapat">Kapat</button></div>`);
  }
  if (a === 'gkop') return kopyala(ozetMetin(S.gecmis[Number(t.dataset.i)]));
  if (a === 'gsil') { S.gecmis.splice(Number(t.dataset.i), 1); save(); kapat(); return render(); }
  if (a === 'yedekal') {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const u = URL.createObjectURL(blob), l = document.createElement('a');
    l.href = u; l.download = `kumar-masasi-yedek-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(l); l.click(); l.remove();
    setTimeout(() => URL.revokeObjectURL(u), 2000); return toast('⬇ Yedek indirildi.');
  }
  if (a === 'yedekyukle') return $('#fileIn').click();
  if (a === 'sifirla') return modal(`<h3>⚠️ Her şey silinsin mi?</h3><p>Açık masa ve bütün geçmiş silinir. Geri alınamaz.</p><div class="row"><button class="btn ghost" data-act="kapat">Vazgeç</button><button class="btn kirmizibtn" data-act="sifirlaonay">Sil</button></div>`);
  if (a === 'sifirlaonay') { S = { v: 1, evren: 'klasik', o: null, son: null, gecmis: [] }; save(); kapat(); UI.tab = 'masa'; return render(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.act === 'hile') { S.o.hileAcik = t.checked; save(); t.closest('.hile').classList.toggle('on', t.checked); if (t.checked) toast('🤫 Hile sıradaki elde denenecek.'); }
  if (t.id === 'bahis') { const b = Math.floor(Number(t.value)); if (b >= 1) { S.o.bahis = b; save(); } }
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') kapat(); });
$('#fileIn').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!d || d.v !== 1 || !Array.isArray(d.gecmis)) throw new Error('biçim');
    S = d; save(); UI.tab = 'masa'; render(); toast('⬆ Yedek yüklendi.');
  } catch (err) { toast('Bu dosya Kumar Masası yedeği değil.'); }
});

render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
