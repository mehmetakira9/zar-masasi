/* NPC ve Dünya Üretici — kodla çizilen portre ve armalar (SVG).
   Aynı tohum (seed) her zaman aynı resmi verir. */
(function () {
function rng(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hex2(c) { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); }
function shade(c, k) { const [r, g, b] = hex2(c); const f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
const n1 = v => Math.round(v * 10) / 10;
const low = s => String(s || '').toLocaleLowerCase('tr');

const BG = {
  klasik: ['#4a3519', '#1a120a', '#e8c070'], karanlik: ['#3a1f3c', '#0c080e', '#c85a6e'],
  dogu: ['#1d4a40', '#08130f', '#e05a48'], bilimkurgu: ['#0f2e4d', '#040810', '#4fd8ff'],
  murim: ['#4a2030', '#120a10', '#f08aa8'], onepiece: ['#2f7ab0', '#0a2236', '#ffd060'], dragonball: ['#c8601a', '#2a0e04', '#ffd84f'],
  jojo: ['#4a1a5a', '#12061a', '#ffd24f'], senaryo: ['#1a2440', '#05070f', '#7aa8ff'], cyberpunk: ['#3a0a4a', '#06040e', '#ff3ab0']
};
// Yeni evrenler çizimde hangi temel stili (yaka, saç, tabela) kullanır
const STY = { murim: 'dogu', dragonball: 'dogu', onepiece: 'klasik', jojo: 'karanlik', senaryo: 'bilimkurgu', cyberpunk: 'bilimkurgu' };
const sty = t => STY[t] || t;
// data3.js evrenleri: renk ve çizim stili temel evrenden gelir
((window.NPCDATA || {}).TONES || []).forEach(t => { if (!t.renk) return; BG[t.id] = [t.renk[0], t.renk[1], t.renk[2]]; STY[t.id] = { modern: 'bilimkurgu', senaryo: 'bilimkurgu', dogu: 'dogu', klasik: 'klasik' }[t.base] || 'klasik'; });
STY.naruto = 'dogu'; STY.hxh = 'klasik';
function backdrop(id, tone, r) {
  const [a, b, acc] = BG[tone] || BG.klasik;
  let s = `<defs><radialGradient id="${id}bg" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><rect width="100" height="100" fill="url(#${id}bg)"/>`;
  if (tone === 'onepiece') {
    s += `<circle cx="${n1(70 + r() * 14)}" cy="${n1(24 + r() * 8)}" r="10" fill="${acc}" opacity=".7"/>`;
    s += `<path d="M0 66 H100 V100 H0Z" fill="#0e4a70" opacity=".85"/>` + [70, 78, 87].map((y, i) => `<path d="M0 ${y} q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="#bfe6ff" stroke-width=".7" fill="none" opacity="${.5 - i * .12}"/>`).join('');
    s += `<path d="M${n1(14 + r() * 8)} 20 q2 -2 4 0 q2 -2 4 0 M${n1(30 + r() * 10)} 12 q1.6 -1.6 3.2 0 q1.6 -1.6 3.2 0" stroke="#f4f4f4" stroke-width=".8" fill="none" opacity=".8"/>`;
  } else if (tone === 'murim') {
    s += `<path d="M0 72 L12 50 L22 60 L36 34 L50 58 L62 46 L78 62 L90 44 L100 54 V100 H0Z" fill="#2a0e1a" opacity=".85"/>`;
    s += `<path d="M100 8 Q80 14 70 26 Q62 34 54 36 M78 20 Q74 12 66 10" stroke="#2a1410" stroke-width="1.6" fill="none"/>`;
    for (let i = 0; i < 9; i++) { const x = n1(56 + r() * 42), y = n1(6 + r() * 30); s += `<g fill="${acc}" opacity="${n1(.55 + r() * .4)}">${[0, 72, 144, 216, 288].map(d => `<circle cx="${x}" cy="${n1(y - 1.3)}" r="1.1" transform="rotate(${d} ${x} ${y})"/>`).join('')}</g>`; }
  } else if (tone === 'dragonball') {
    s += `<g opacity=".18" fill="${acc}">` + Array.from({ length: 10 }, (_, i) => `<path d="M50 48 L${n1(50 + 90 * Math.cos(i * .628))} ${n1(48 + 90 * Math.sin(i * .628))} L${n1(50 + 90 * Math.cos(i * .628 + .3))} ${n1(48 + 90 * Math.sin(i * .628 + .3))}Z"/>`).join('') + '</g>';
    s += `<path d="M0 82 Q10 74 22 80 L34 72 Q46 80 58 74 L72 82 Q86 72 100 78 V100 H0Z" fill="#3a1a08" opacity=".8"/>`;
  } else if (tone === 'jojo') {
    s += `<g opacity=".14" stroke="${acc}" stroke-width="5">` + [10, 30, 50, 70, 90].map(x => `<path d="M${x} -5 L${x - 30} 105"/>`).join('') + '</g>';
    s += [[10, 26, -12], [84, 20, 10], [8, 62, -6], [88, 58, 14]].map(([x, y, d]) => `<text x="${x}" y="${y}" font-size="${n1(10 + r() * 4)}" font-weight="900" fill="${acc}" opacity=".55" text-anchor="middle" transform="rotate(${d} ${x} ${y})" font-family="sans-serif">ゴ</text>`).join('');
  } else if (tone === 'senaryo') {
    for (let i = 0; i < 16; i++) s += `<circle cx="${n1(r() * 100)}" cy="${n1(r() * 60)}" r="${n1(.3 + r() * .6)}" fill="#dfe8ff" opacity="${n1(.3 + r() * .5)}"/>`;
    s += `<g opacity=".5"><rect x="${n1(6 + r() * 6)}" y="10" width="28" height="15" rx="2" fill="#0a1430" stroke="${acc}" stroke-width=".7"/><path d="M10 15 H28 M10 19 H24" stroke="${acc}" stroke-width=".8"/></g>`;
    s += `<g opacity=".35"><rect x="${n1(64 + r() * 6)}" y="6" width="26" height="12" rx="2" fill="#0a1430" stroke="${acc}" stroke-width=".7"/><path d="M68 11 H86" stroke="${acc}" stroke-width=".8"/></g>`;
  } else if (tone === 'cyberpunk') {
    let x = 0; while (x < 100) { const w = 6 + r() * 10, h = 22 + r() * 40; s += `<rect x="${n1(x)}" y="${n1(100 - h)}" width="${n1(w)}" height="${n1(h)}" fill="#0c0618" opacity=".95"/>`; for (let k = 0; k < 4; k++) s += `<rect x="${n1(x + 1 + r() * (w - 3))}" y="${n1(100 - h + 3 + r() * (h - 6))}" width="1.4" height="1" fill="${r() < .5 ? acc : '#4fe8ff'}" opacity=".8"/>`; x += w + .8; }
    s += `<path d="M0 40 H100" stroke="${acc}" stroke-width=".4" opacity=".4"/>`;
  } else if (tone === 'bilimkurgu') {
    for (let i = 0; i < 22; i++) s += `<circle cx="${n1(r() * 100)}" cy="${n1(r() * 70)}" r="${n1(.3 + r() * .7)}" fill="#cfefff" opacity="${n1(.25 + r() * .6)}"/>`;
    s += `<g stroke="${acc}" stroke-width=".3" opacity=".22">` + [62, 70, 80, 92].map(y => `<path d="M0 ${y}H100"/>`).join('') + [10, 30, 50, 70, 90].map(x => `<path d="M${x} 56L${50 + (x - 50) * 2.4} 100"/>`).join('') + '</g>';
  } else if (tone === 'dogu') {
    s += `<circle cx="${n1(68 + r() * 14)}" cy="${n1(22 + r() * 8)}" r="11" fill="${acc}" opacity=".55"/>`;
    s += `<path d="M0 70 L14 52 L24 62 L38 40 L54 64 L64 54 L80 66 L92 50 L100 58 V100 H0Z" fill="#0c2a22" opacity=".8"/><path d="M0 80 Q25 70 50 78 T100 74 V100 H0Z" fill="#071814" opacity=".9"/>`;
  } else if (tone === 'karanlik') {
    s += `<circle cx="${n1(20 + r() * 12)}" cy="${n1(18 + r() * 6)}" r="9" fill="#e8dcc8" opacity=".35"/><circle cx="${n1(24 + r() * 12)}" cy="${n1(16 + r() * 6)}" r="8" fill="${b}" opacity=".9"/>`;
    s += `<path d="M0 78 L6 64 L9 72 L14 58 L18 74 L84 76 L88 60 L92 70 L96 56 L100 66 V100 H0Z" fill="#000" opacity=".45"/>`;
  } else {
    s += `<g opacity=".12" fill="${acc}">` + Array.from({ length: 8 }, (_, i) => `<path d="M50 30 L${n1(50 + 80 * Math.cos(i * .785 + .2))} ${n1(30 + 80 * Math.sin(i * .785 + .2))} L${n1(50 + 80 * Math.cos(i * .785 + .45))} ${n1(30 + 80 * Math.sin(i * .785 + .45))}Z"/>`).join('') + '</g>';
  }
  return s;
}

/* ---------------- Portre ---------------- */
function portrait(seed, f, tone) {
  f = f || {}; const r = rng(seed); const p = a => a[Math.floor(r() * a.length)]; const ch = x => r() < x;
  const id = 'p' + (seed >>> 0).toString(36) + '_';
  const irk = low(f.irk), mes = low(f.meslek), oz = low(f.gorunus), yasS = low(f.yas);
  const kadin = /kad/i.test(f.cinsiyet || '') || (!f.cinsiyet && ch(.5));
  const old = /^(yaşlı|çok yaşlı)/.test(yasS), mid = /^orta/.test(yasS), young = /^genç/.test(yasS);
  const has = re => re.test(irk);
  const R = {
    elf: has(/elf/), cuce: has(/cüce|ağır yerçekim/), kucuk: has(/buçukluk|gnom/), gnom: has(/gnom/), ork: has(/ork/), tief: has(/tiefling/),
    ejderK: has(/ejderdoğan/), ejderD: has(/ejder soylu/), aasimar: has(/aasimar|yarı-ölümsüz/), android: has(/android|yeşim kukla|dijital/), jade: has(/yeşim kukla/),
    dijital: has(/dijital/), siber: has(/sibernetik/), tilki: has(/tilki/), kaplan: has(/kaplan/), kurt: has(/kurt kanlı/), vey: has(/vey'ri/), kraal: has(/kraal/),
    olu: has(/ölümden|dhampir|lanetli|vampir|zombi/), golge: has(/gölge elf/), yilan: has(/yılan/), turna: has(/turna/), dag: has(/dağ ruhu/), cadi: has(/cadı/), degisken: has(/değişken/),
    saiyan: has(/saiyan/), namek: has(/namek/), buz: has(/buz ırkı/), majin: has(/majin/), balik: has(/balıkadam/), denizkizi: has(/denizkızı/), mink: has(/mink|hayvan insan/),
    gok: has(/gökyüzü/), dokkaebi: has(/dokkaebi/), avatar: has(/avatar/), mutant: has(/mutant|yarı canavar/), krom: has(/kromlu/), biyo: has(/biyo-mod/), ucgoz: has(/üç gözlü/), dev: has(/^dev$/)
  };
  const st = sty(tone);
  if (R.avatar) R.aasimar = true;
  if (R.krom) R.siber = true;
  if (has(/yapay zekâ/)) { R.android = true; R.dijital = true; }
  if (R.mink) R.kurt = true;
  // Renkler
  let skin = p(['#f6d5bb', '#efc19f', '#e0a882', '#c98d62', '#a96f48', '#8a5636', '#6c4128']);
  if (R.elf) skin = p(['#f4dcc8', '#ead0b6', '#e2c2a2', '#c79c78']);
  if (R.golge) skin = p(['#6f6b8e', '#5b587e', '#857fa6']);
  if (R.ork) skin = p(['#8fae6b', '#7a9a5a', '#9bb07e', '#6f8f5c', '#8a9a8a']);
  if (R.tief) skin = p(['#c0505a', '#a2405e', '#8c4c9c', '#b8606a', '#6c5ca0']);
  if (R.ejderK) skin = p(['#b5543c', '#3c7a8a', '#c9a23a', '#5a7a3c', '#9a3c3c', '#a8a8b4']);
  if (R.android) skin = R.jade ? p(['#8fd0b0', '#a8e0c4']) : p(['#d2d8e2', '#e8ecf2', '#a4aebe']);
  if (R.vey) skin = p(['#6fa8d8', '#7cc4c0', '#9a8ad8']);
  if (R.kraal) skin = p(['#8a7a3a', '#6a8a4a', '#7a5a3a']);
  if (R.olu || R.degisken) skin = p(['#ddd8d2', '#cfd2d2', '#e4ded6', '#c8c4cc']);
  if (R.dag) skin = p(['#9aa89a', '#a8aca0', '#8f9a90']);
  if (R.aasimar && !R.olu) skin = p(['#f8e0c8', '#f0d2b0', '#d8b890']);
  if (R.namek) skin = p(['#6fb85a', '#5aa84a', '#7cc46a']);
  if (R.buz) skin = p(['#f0eef4', '#e4dcf0', '#d8d0e8']);
  if (R.majin) skin = p(['#f4a0c0', '#ec8ab4', '#f8b4cc']);
  if (R.balik) skin = p(['#5a9ad0', '#4a8ac0', '#6ab0c8', '#d06a5a']);
  if (R.mutant) skin = p(['#9aa87a', '#b0a088', '#8a9aa0']);
  let hair = p(['#1d1a1a', '#2e2420', '#4a3022', '#6e4526', '#9a6a34', '#c8a060', '#e4d4a4', '#9a3a24', '#5e2618']);
  if (R.elf || R.tief || R.golge) hair = p([hair, '#3e3264', '#e8e8f4', '#24405e', '#1d1a1a']);
  if (R.golge || R.degisken) hair = p(['#ecebf4', '#d8d6e8', '#bdb8d0']);
  if ((tone === 'bilimkurgu' || tone === 'senaryo') && ch(.3) || (tone === 'cyberpunk' || tone === 'jojo') && ch(.5)) hair = p(['#ff4fa0', '#4fd8ff', '#a0ff6a', '#b48cff', '#ffd24f', '#ff6a3a']);
  if (R.biyo) hair = p(['#ff4fa0', '#4fd8ff', '#b48cff', '#f0f0f0']);
  if (R.denizkizi) hair = p(['#ff7a8a', '#4ad0c8', '#f0d070', '#8a6aff']);
  if (R.saiyan) hair = ch(.18) ? '#ffd84f' : '#141214';
  if (R.tilki) hair = p(['#d86a2a', '#e8e0d8', '#b8502a']);
  if (R.dag) hair = p(['#4f7a3e', '#6a8a4a']);
  if (R.turna) hair = '#f0f0f0';
  if (old && !R.saiyan) hair = p(['#bdbdbd', '#d6d6d6', '#eeeeee', '#9c9c9c']); else if (mid && ch(.4) && !R.saiyan) hair = shade(hair, .25);
  let eye = p(['#3a6a9a', '#5a3a20', '#2f6a44', '#6a6a6a', '#2a2018', '#8a6a2a', '#4a8aa0']);
  if (R.olu || R.golge || R.buz || R.majin) eye = p(['#c83a3a', '#b89ad8', '#e8e8e8']);
  if (R.tilki || R.kaplan || R.yilan || R.ejderK || R.ejderD || R.kurt) eye = p(['#e8b030', '#d8c040', '#e88a20']);
  if (R.aasimar) eye = p(['#f4d88a', '#bfe8ff']);
  const glow = R.android || R.dijital ? p(['#66f2ff', '#7dffb0', '#ff6a8a']) : null;
  const pal = {
    klasik: ['#6a2a2a', '#2a4a6a', '#3a5a3a', '#5a4a2a', '#4a2a5a', '#7a5a2a', '#2f5a5a'],
    karanlik: ['#2a2230', '#1e2430', '#3a1e24', '#2a2a2a', '#30261e'],
    dogu: ['#a83232', '#2e6a5a', '#e8e0d0', '#3a4a8a', '#5a2a6a', '#2a2a2a'],
    bilimkurgu: ['#2a3440', '#3a2a40', '#40402a', '#203a3a', '#4a2020'],
    onepiece: ['#c83a3a', '#2a4a8a', '#e8e0d0', '#3a6a3a', '#e8a030', '#2a2a2a', '#f0f0f0'],
    murim: ['#1e1e24', '#e8e4dc', '#7a1e2a', '#2a3a5a', '#4a2a5a', '#1e1e24'],
    dragonball: ['#e8781e', '#2a4ab0', '#b02a2a', '#5a2a8a', '#2a8a5a', '#e8781e'],
    jojo: ['#5a2a8a', '#2a3a8a', '#c83a7a', '#1e1e2a', '#e8c030', '#2a7a6a'],
    senaryo: ['#2a2a30', '#3a3a48', '#e8e4dc', '#2a3a5a', '#4a3a2a'],
    cyberpunk: ['#1e1e2a', '#3a0a3a', '#0a2a3a', '#2a2a1a', '#4a0a1a']
  };
  const cloth = p(pal[tone] || pal[st] || pal.klasik), trim = st === 'bilimkurgu' ? (BG[tone] || BG.bilimkurgu)[2] : tone === 'jojo' ? '#e8c030' : st === 'karanlik' ? '#8a7a6a' : tone === 'murim' ? '#f08aa8' : '#d8b060';
  // Geometri
  let cx = 50, cy = 44, rx = 15.5 + r() * 1.6 - .8, ry = 18.5 + r() * 1.2 - .6, jaw = kadin ? .52 + r() * .12 : .66 + r() * .16;
  if (R.elf || R.golge) { rx -= 1; ry += .6; jaw = Math.min(jaw, .55); }
  if (R.cuce) { rx += 2; ry -= 1.5; cy = 48; jaw = .85; }
  if (R.kucuk) { rx -= .3; ry -= 2; cy = 49; jaw = .6; }
  if (R.ork) { rx += 1.5; jaw = .92; }
  if (R.vey) { ry += 1.5; jaw = .42; }
  if (R.kraal) { rx -= 2; ry += 2; jaw = .35; }
  const sk = skin, skD = shade(skin, -.22), skL = shade(skin, .16);
  const hairD = shade(hair, -.3);
  const shY = cy + ry + 9;
  let s = backdrop(id, tone, r);
  s += `<defs><radialGradient id="${id}sk" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="${skL}"/><stop offset=".7" stop-color="${sk}"/><stop offset="1" stop-color="${skD}"/></radialGradient>
<linearGradient id="${id}cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(cloth, .12)}"/><stop offset="1" stop-color="${shade(cloth, -.35)}"/></linearGradient></defs><g transform="translate(50 106) scale(1.17) translate(-50 -100)">`;
  // Saç stili seçimi
  const doguT = st === 'dogu' && tone !== 'dragonball';
  let hs;
  if (R.vey || R.kraal || R.ejderK || R.namek || R.buz || R.majin) hs = 'none';
  else if (R.android && ch(.45)) hs = 'none';
  else if (/keşiş/.test(mes)) hs = 'bald';
  else if (R.saiyan) hs = kadin ? p(['spiky', 'long', 'bangs']) : 'spiky';
  else if (tone === 'dragonball') hs = p(kadin ? ['bangs', 'ponytail', 'short', 'long', 'bun'] : ['spiky', 'spiky', 'short', 'bald', 'mohawk', 'sidepart']);
  else if (tone === 'jojo') hs = p(kadin ? ['bangs', 'long', 'curly', 'pompadour', 'ponytail'] : ['pompadour', 'pompadour', 'spiky', 'sidepart', 'long', 'curly']);
  else if (tone === 'cyberpunk' && !kadin && ch(.3)) hs = 'mohawk';
  else if (kadin) hs = p(doguT ? ['bun', 'bun', 'long', 'bangs', 'long'] : ['long', 'long', 'bangs', 'ponytail', 'curly', 'short', 'braids', ...(R.cuce ? ['braids', 'braids'] : [])]);
  else hs = p(doguT ? ['bun', 'bun', 'long', 'short', 'sidepart'] : ['short', 'sidepart', 'spiky', 'curly', 'bald', ...(R.elf ? ['long', 'long'] : []), ...(R.ork || tone === 'bilimkurgu' ? ['mohawk'] : []), ...(old ? ['bald', 'bald'] : [])]);
  // Başlık / şapka
  let head = 'none';
  if (tone === 'karanlik' && ch(.38)) head = 'hood';
  else if (/büyü|kâhin|falcı/.test(mes) && ch(.55)) head = 'wizard';
  else if (/muhafız|asker|şövalye|paralı/.test(mes) && (st === 'klasik' || st === 'karanlik') && ch(.4)) head = 'helmet';
  else if (/şapka/.test(oz)) head = doguT ? 'straw' : 'hat';
  else if (tone === 'onepiece' && /kaptan/.test(mes) && ch(.6)) head = 'tricorn';
  else if (tone === 'onepiece' && /deniz kuvvetleri/.test(mes) && ch(.6)) head = 'cap';
  else if ((tone === 'onepiece' || tone === 'dragonball' || tone === 'cyberpunk') && /bandana/.test(oz) || tone === 'onepiece' && ch(.22)) head = 'bandana';
  else if (tone === 'murim' && /gezgin|dilenci|suikast|haydut/.test(mes) && ch(.5)) head = 'straw';
  else if (doguT && /çoban|toplayıcı|gezgin/.test(mes) && ch(.5)) head = 'straw';
  else if ((tone === 'bilimkurgu' || tone === 'cyberpunk') && /pilot|kurye|netrunner|solo/.test(mes) && ch(.45)) head = 'visor';
  else if (tone === 'klasik' && ch(.08)) head = 'hood';
  // Arka saç
  const backHair = (hs === 'long' || hs === 'bangs' || hs === 'braids' || (hs === 'bun' && kadin && ch(.3))) && head !== 'hood' && head !== 'helmet';
  if (head === 'hood') {
    const hc = shade(cloth, -.1);
    s += `<path d="M${n1(cx - rx - 7)} ${n1(cy + ry + 12)} C${n1(cx - rx - 12)} ${n1(cy - ry - 16)} ${n1(cx + rx + 12)} ${n1(cy - ry - 16)} ${n1(cx + rx + 7)} ${n1(cy + ry + 12)}Z" fill="${shade(hc, -.25)}"/>`;
  }
  if (backHair) s += `<path d="M${n1(cx - rx - 2.5)} ${n1(cy - 2)} C${n1(cx - rx - 4)} ${n1(cy - ry - 9)} ${n1(cx + rx + 4)} ${n1(cy - ry - 9)} ${n1(cx + rx + 2.5)} ${n1(cy - 2)} L${n1(cx + rx + 4)} ${n1(cy + ry + 16)} Q${cx} ${n1(cy + ry + 21)} ${n1(cx - rx - 4)} ${n1(cy + ry + 16)}Z" fill="${hairD}"/>`;
  if (hs === 'ponytail') s += `<path d="M${n1(cx + rx * .2)} ${n1(cy - ry + 1)} Q${n1(cx + rx + 13)} ${n1(cy - ry + 2)} ${n1(cx + rx + 7)} ${n1(cy + 16)} Q${n1(cx + rx + 4)} ${n1(cy + 4)} ${n1(cx + rx - 3)} ${n1(cy - ry + 9)}Z" fill="${hairD}"/>`;
  if (R.gok) [-1, 1].forEach(sd => { s += `<path d="M${n1(cx + sd * 6)} ${n1(cy + 4)} C${n1(cx + sd * 30)} ${n1(cy - 22)} ${n1(cx + sd * 40)} ${n1(cy - 6)} ${n1(cx + sd * 34)} ${n1(cy + 14)} C${n1(cx + sd * 30)} ${n1(cy + 8)} ${n1(cx + sd * 24)} ${n1(cy + 16)} ${n1(cx + sd * 18)} ${n1(cy + 12)}Z" fill="#f4f4fa" opacity=".9"/>`; });
  if (hs === 'bun') s += `<circle cx="${cx}" cy="${n1(cy - ry - 3.5)}" r="6.5" fill="${hair}"/><circle cx="${n1(cx - 2)}" cy="${n1(cy - ry - 5.5)}" r="2.2" fill="${shade(hair, .2)}" opacity=".5"/>` + (doguT ? `<path d="M${n1(cx - 11)} ${n1(cy - ry - 1)} L${n1(cx + 11)} ${n1(cy - ry - 7)}" stroke="#c8a060" stroke-width="1.4" stroke-linecap="round"/><circle cx="${n1(cx + 11)}" cy="${n1(cy - ry - 7)}" r="1.6" fill="#5fd3a6"/>` : '');
  // Gövde
  const wide = R.ork || R.cuce ? 6 : R.elf ? -3 : 0;
  s += `<path d="M${-2 - wide} 102 C${2 - wide} ${n1(shY + 8)} ${18 - wide} ${n1(shY + 1)} ${n1(cx - 12)} ${n1(shY - 1)} L${n1(cx + 12)} ${n1(shY - 1)} C${82 + wide} ${n1(shY + 1)} ${98 + wide} ${n1(shY + 8)} ${102 + wide} 102Z" fill="url(#${id}cl)"/>`;
  // Boyun
  const nw = R.ork || R.cuce ? 8 : R.elf || kadin ? 5.2 : 6.2;
  s += `<path d="M${n1(cx - nw)} ${n1(cy + ry - 8)} L${n1(cx - nw)} ${n1(shY + 2)} Q${cx} ${n1(shY + 6)} ${n1(cx + nw)} ${n1(shY + 2)} L${n1(cx + nw)} ${n1(cy + ry - 8)}Z" fill="${skD}"/>`;
  // Yaka
  if (st === 'dogu') {
    s += `<path d="M${n1(cx - 13)} ${n1(shY - 1)} L${n1(cx + 4)} ${n1(shY + 22)} L${n1(cx + 8)} ${n1(shY + 22)} L${n1(cx - 7)} ${n1(shY - 1)}Z" fill="#f2ece0"/><path d="M${n1(cx + 13)} ${n1(shY - 1)} L${n1(cx - 2)} ${n1(shY + 22)} L${n1(cx + 3)} ${n1(shY + 22)} L${n1(cx + 7.5)} ${n1(shY - 1)}Z" fill="${shade(cloth, .25)}"/><path d="M${n1(cx + 13)} ${n1(shY - 1)} L${n1(cx - 2)} ${n1(shY + 22)}" stroke="${trim}" stroke-width="1"/>`;
  } else if (st === 'bilimkurgu') {
    s += `<path d="M${n1(cx - 10)} ${n1(shY - 3)} L${n1(cx - 13)} ${n1(shY + 6)} L${n1(cx - 3)} ${n1(shY + 9)} L${cx} ${n1(shY + 4)} L${n1(cx + 3)} ${n1(shY + 9)} L${n1(cx + 13)} ${n1(shY + 6)} L${n1(cx + 10)} ${n1(shY - 3)}Z" fill="${shade(cloth, .18)}"/><path d="M${n1(cx + 16)} ${n1(shY + 4)} L${n1(cx + 22)} 102" stroke="${trim}" stroke-width="1.6" opacity=".9"/><path d="M${n1(cx - 26)} ${n1(shY + 10)} H${n1(cx - 16)}" stroke="${trim}" stroke-width="1.2" opacity=".7"/>`;
  } else if (st === 'karanlik' && head !== 'hood') {
    s += `<path d="M${n1(cx - 15)} ${n1(shY - 6)} L${n1(cx - 9)} ${n1(shY + 6)} L${cx} ${n1(shY + 2)} L${n1(cx + 9)} ${n1(shY + 6)} L${n1(cx + 15)} ${n1(shY - 6)} L${n1(cx + 7)} ${n1(shY - 2)} L${n1(cx - 7)} ${n1(shY - 2)}Z" fill="${shade(cloth, -.2)}" stroke="${shade(cloth, .2)}" stroke-width=".6"/>`;
  } else if (head !== 'hood') {
    s += `<path d="M${n1(cx - 8)} ${n1(shY - 1)} L${cx} ${n1(shY + 10)} L${n1(cx + 8)} ${n1(shY - 1)}" fill="${skD}" stroke="${trim}" stroke-width="1.1"/>`;
    if (/muhafız|asker|şövalye|paralı|bekçi/.test(mes)) s += `<ellipse cx="${n1(cx - 26 - wide)}" cy="${n1(shY + 5)}" rx="12" ry="7" fill="#8a8f98"/><ellipse cx="${n1(cx + 26 + wide)}" cy="${n1(shY + 5)}" rx="12" ry="7" fill="#8a8f98"/><path d="M${n1(cx - 36 - wide)} ${n1(shY + 6)} Q${n1(cx - 26 - wide)} ${n1(shY + 1)} ${n1(cx - 15 - wide)} ${n1(shY + 6)} M${n1(cx + 15 + wide)} ${n1(shY + 6)} Q${n1(cx + 26 + wide)} ${n1(shY + 1)} ${n1(cx + 36 + wide)} ${n1(shY + 6)}" stroke="#c8ccd4" stroke-width="1" fill="none"/>`;
    else if (ch(.45)) s += `<path d="M${n1(cx - 30 - wide)} ${n1(shY + 3)} Q${n1(cx - 18)} ${n1(shY - 3)} ${n1(cx - 9)} ${n1(shY + 2)} L${n1(cx - 15)} 102 L${-2 - wide} 102Z M${n1(cx + 30 + wide)} ${n1(shY + 3)} Q${n1(cx + 18)} ${n1(shY - 3)} ${n1(cx + 9)} ${n1(shY + 2)} L${n1(cx + 15)} 102 L${102 + wide} 102Z" fill="${shade(p(pal.klasik), -.35)}"/><circle cx="${cx}" cy="${n1(shY + 3)}" r="2.6" fill="${trim}" stroke="${shade(trim, -.4)}" stroke-width=".6"/>`;
  }
  if (head === 'hood') s += `<path d="M${n1(cx - 26)} 102 C${n1(cx - 24)} ${n1(shY + 4)} ${n1(cx - 14)} ${n1(shY - 2)} ${cx} ${n1(shY + 6)} C${n1(cx + 14)} ${n1(shY - 2)} ${n1(cx + 24)} ${n1(shY + 4)} ${n1(cx + 26)} 102Z" fill="${shade(cloth, -.28)}"/>`;
  // Kulaklar
  const ear = (side) => {
    const x = cx + side * (rx - .5), y = cy + 2;
    if (R.vey || R.kraal || R.majin || R.buz) return '';
    if (R.balik) return `<path d="M${n1(x - side)} ${n1(y - 5)} L${n1(x + side * 9)} ${n1(y - 8)} L${n1(x + side * 6)} ${n1(y - 2)} L${n1(x + side * 9)} ${n1(y + 3)} L${n1(x + side * 5)} ${n1(y + 2)} L${n1(x + side * 7)} ${n1(y + 8)} L${n1(x - side)} ${n1(y + 4)}Z" fill="${shade(sk, -.12)}"/>`;
    if (R.namek) return `<path d="M${n1(x - side * 1)} ${n1(y - 3)} L${n1(x + side * 11)} ${n1(y - 9)} L${n1(x + side * 2)} ${n1(y + 6)}Z" fill="${sk}"/>`;
    if (R.android && !R.jade) return `<circle cx="${n1(x + side * .6)}" cy="${y}" r="3.6" fill="${shade(sk, -.25)}"/><circle cx="${n1(x + side * .6)}" cy="${y}" r="1.6" fill="${glow}"/>`;
    if (R.elf || R.golge || R.tief || R.aasimar && ch(.3)) return `<path d="M${n1(x - side * 1)} ${n1(y - 3)} L${n1(x + side * 10)} ${n1(y - 13)} L${n1(x + side * 2)} ${n1(y + 5)}Z" fill="${sk}"/><path d="M${n1(x)} ${n1(y - 2)} L${n1(x + side * 7)} ${n1(y - 9.5)} L${n1(x + side * 1.5)} ${n1(y + 2)}Z" fill="${skD}" opacity=".5"/>`;
    if (R.gnom) return `<path d="M${n1(x - side)} ${n1(y - 4)} L${n1(x + side * 7)} ${n1(y - 7)} L${n1(x + side * 2.5)} ${n1(y + 6)}Z" fill="${sk}"/>`;
    const er = R.kucuk ? 4.4 : 3;
    return `<ellipse cx="${n1(x + side * .8)}" cy="${y}" rx="${er}" ry="${n1(er * 1.6)}" fill="${sk}"/><ellipse cx="${n1(x + side * 1)}" cy="${y}" rx="${n1(er * .45)}" ry="${n1(er * .9)}" fill="${skD}" opacity=".55"/>`;
  };
  if (head !== 'hood' && head !== 'helmet') s += ear(-1) + ear(1);
  // Kafa
  const headD = `M${cx} ${n1(cy - ry)} C${n1(cx + rx * .56)} ${n1(cy - ry)} ${n1(cx + rx)} ${n1(cy - ry * .55)} ${n1(cx + rx)} ${cy} C${n1(cx + rx)} ${n1(cy + ry * .6)} ${n1(cx + rx * jaw)} ${n1(cy + ry)} ${cx} ${n1(cy + ry)} C${n1(cx - rx * jaw)} ${n1(cy + ry)} ${n1(cx - rx)} ${n1(cy + ry * .6)} ${n1(cx - rx)} ${cy} C${n1(cx - rx)} ${n1(cy - ry * .55)} ${n1(cx - rx * .56)} ${n1(cy - ry)} ${cx} ${n1(cy - ry)}Z`;
  if (R.aasimar) s += `<ellipse cx="${cx}" cy="${n1(cy - ry - 2)}" rx="${n1(rx + 3)}" ry="3.2" fill="none" stroke="#ffe8a0" stroke-width="1.4" opacity=".75"/>`;
  if (R.majin) s += `<path d="M${n1(cx - 2)} ${n1(cy - ry + 2)} C${n1(cx - 4)} ${n1(cy - ry - 10)} ${n1(cx + 10)} ${n1(cy - ry - 16)} ${n1(cx + 14)} ${n1(cy - ry - 6)} C${n1(cx + 9)} ${n1(cy - ry - 9)} ${n1(cx + 3)} ${n1(cy - ry - 6)} ${n1(cx + 3)} ${n1(cy - ry + 2)}Z" fill="${sk}"/>`;
  s += `<path d="${headD}" fill="url(#${id}sk)"/>`;
  if (R.buz) s += `<path d="M${n1(cx - rx)} ${n1(cy - 4)} C${n1(cx - rx)} ${n1(cy - ry - 6)} ${n1(cx + rx)} ${n1(cy - ry - 6)} ${n1(cx + rx)} ${n1(cy - 4)} Q${cx} ${n1(cy - ry * .45)} ${n1(cx - rx)} ${n1(cy - 4)}Z" fill="${p(['#7a4ab0', '#5a3a9a', '#3a6ab0'])}"/><ellipse cx="${n1(cx - rx * .3)}" cy="${n1(cy - ry + 3)}" rx="3.4" ry="1.6" fill="#fff" opacity=".3"/>`;
  if (R.namek) s += `<g fill="${shade(sk, -.18)}" opacity=".55"><ellipse cx="${n1(cx - 5)}" cy="${n1(cy - ry + 4)}" rx="3" ry="1.4"/><ellipse cx="${n1(cx + 5)}" cy="${n1(cy - ry + 4)}" rx="3" ry="1.4"/></g>`;
  if (R.ucgoz) s += `<ellipse cx="${cx}" cy="${n1(cy - ry * .45)}" rx="2.4" ry="1.5" fill="#f6f2ea"/><circle cx="${cx}" cy="${n1(cy - ry * .45)}" r="1.1" fill="#2a2018"/>`;
  // Yüz dokuları
  if (R.ejderK || R.yilan) for (let i = 0; i < 9; i++) s += `<path d="M${n1(cx - rx + 2 + r() * 6)} ${n1(cy + 4 + r() * 8)} q1.4 -1.4 2.8 0" stroke="${skD}" stroke-width=".7" fill="none"/>` + `<path d="M${n1(cx + rx - 8 + r() * 6)} ${n1(cy + 4 + r() * 8)} q1.4 -1.4 2.8 0" stroke="${skD}" stroke-width=".7" fill="none"/>`;
  if (R.kaplan) s += `<g stroke="${shade(sk, -.55)}" stroke-width="1.4" stroke-linecap="round"><path d="M${n1(cx - rx + .5)} ${n1(cy + 2)} l5 1.2 M${n1(cx - rx + .5)} ${n1(cy + 6)} l4 0 M${n1(cx + rx - .5)} ${n1(cy + 2)} l-5 1.2 M${n1(cx + rx - .5)} ${n1(cy + 6)} l-4 0 M${cx} ${n1(cy - ry + 3)} v4 M${n1(cx - 4)} ${n1(cy - ry + 4)} l1.5 3.5 M${n1(cx + 4)} ${n1(cy - ry + 4)} l-1.5 3.5"/></g>`;
  if (R.dag) s += `<path d="M${n1(cx - rx + 4)} ${n1(cy - 6)} l4 5 l-2 5 M${n1(cx + rx - 3)} ${n1(cy + 3)} l-4 3 l1 5" stroke="${shade(sk, -.4)}" stroke-width=".8" fill="none"/>`;
  if (R.android && !R.jade) s += `<path d="M${n1(cx - rx + 2)} ${n1(cy + 6)} H${n1(cx - rx * .4)} L${n1(cx - rx * .25)} ${n1(cy + 9)} M${n1(cx + rx - 2)} ${n1(cy - 8)} H${n1(cx + rx * .3)}" stroke="${shade(sk, -.3)}" stroke-width=".7" fill="none"/><path d="M${cx} ${n1(cy - ry + 1)} V${n1(cy - 8)}" stroke="${shade(sk, -.2)}" stroke-width=".6"/>`;
  if (R.jade) s += `<path d="M${n1(cx - rx + 3)} ${n1(cy - 10)} q6 4 4 10 M${n1(cx + rx - 4)} ${n1(cy + 4)} q-4 3 -3 8" stroke="#fff" stroke-width=".6" opacity=".55" fill="none"/>`;
  if (R.vey) s += `<path d="M${n1(cx - 6)} ${n1(cy - ry + 5)} q6 -3 12 0 M${n1(cx - 5)} ${n1(cy - ry + 8.5)} q5 -2.5 10 0 M${n1(cx - 4)} ${n1(cy - ry + 12)} q4 -2 8 0" stroke="${shade(sk, -.3)}" stroke-width=".9" fill="none"/>`;
  // Gözler
  const ey = cy + 1, ex = rx * .42;
  const eyeF = side => {
    const x = cx + side * ex;
    if (R.kraal) return `<ellipse cx="${n1(cx + side * (ex + 1))}" cy="${n1(ey - 1)}" rx="4.6" ry="3.6" fill="#1a1a10"/><ellipse cx="${n1(cx + side * (ex + 1) - 1.4)}" cy="${n1(ey - 2.2)}" rx="1.5" ry="1" fill="#e8f0a0" opacity=".5"/>`;
    if (glow) return `<ellipse cx="${n1(x)}" cy="${n1(ey)}" rx="3.4" ry="1.5" fill="${glow}" opacity=".25"/><ellipse cx="${n1(x)}" cy="${n1(ey)}" rx="2.4" ry=".95" fill="${glow}"/>`;
    if (R.siber && side === 1) return `<circle cx="${n1(x)}" cy="${n1(ey)}" r="3.6" fill="#2a2e36" stroke="#9aa4b4" stroke-width=".9"/><circle cx="${n1(x)}" cy="${n1(ey)}" r="1.6" fill="#ff3a4a"/><circle cx="${n1(x)}" cy="${n1(ey)}" r="3" fill="#ff3a4a" opacity=".18"/><path d="M${n1(x + 3.6)} ${n1(ey)} H${n1(cx + rx - .5)} M${n1(x + 2)} ${n1(ey + 3)} L${n1(x + 5)} ${n1(ey + 7)}" stroke="#9aa4b4" stroke-width=".8"/>`;
    if (/tek göz|bir gözü/.test(low(f.ad) + oz) && side === -1 && /tek göz/.test(low(f.ad))) return `<ellipse cx="${n1(x)}" cy="${n1(ey)}" rx="3.8" ry="3.2" fill="#1d1a1a"/><path d="M${n1(cx - rx - .5)} ${n1(ey - 6)} L${n1(cx + rx + .5)} ${n1(ey - 2)}" stroke="#1d1a1a" stroke-width="1"/>`;
    const big = R.vey ? 1.5 : R.kucuk ? 1.15 : 1;
    const w = 3.1 * big, h = 1.7 * big;
    const ir = R.vey ? '#101418' : eye;
    const slit = R.tilki || R.kaplan || R.yilan || R.ejderK || R.ejderD || R.kurt;
    let o = `<path d="M${n1(x - w)} ${n1(ey)} Q${n1(x)} ${n1(ey - h * 1.9)} ${n1(x + w)} ${n1(ey)} Q${n1(x)} ${n1(ey + h * 1.5)} ${n1(x - w)} ${n1(ey)}Z" fill="${R.vey ? '#101418' : '#f6f2ea'}"/>`;
    if (!R.vey) o += `<circle cx="${n1(x)}" cy="${n1(ey - .1)}" r="${n1(1.55 * big)}" fill="${ir}"/>` + (slit ? `<ellipse cx="${n1(x)}" cy="${n1(ey - .1)}" rx=".38" ry="1.3" fill="#111"/>` : `<circle cx="${n1(x)}" cy="${n1(ey - .1)}" r=".75" fill="#111"/>`);
    o += `<circle cx="${n1(x - .55)}" cy="${n1(ey - .7)}" r=".45" fill="#fff" opacity=".9"/>`;
    o += `<path d="M${n1(x - w - .3)} ${n1(ey + .2)} Q${n1(x)} ${n1(ey - h * 2)} ${n1(x + w + .3)} ${n1(ey - .1)}" stroke="${shade(sk, -.62)}" stroke-width="${kadin ? 1 : .8}" fill="none" stroke-linecap="round"/>`;
    if (kadin && !R.vey) o += `<path d="M${n1(x + side * (w - .2))} ${n1(ey - .6)} l${side * 1.2} -.9" stroke="${shade(sk, -.62)}" stroke-width=".7" stroke-linecap="round"/>`;
    if (old) o += `<path d="M${n1(x + side * (w + .8))} ${n1(ey + .2)} l${side * 1.6} -.8 M${n1(x + side * (w + .8))} ${n1(ey + 1.2)} l${side * 1.6} .6" stroke="${skD}" stroke-width=".5"/>`;
    if (R.olu || R.cadi) o += `<path d="M${n1(x - w + .6)} ${n1(ey + 1.9)} Q${n1(x)} ${n1(ey + 3)} ${n1(x + w - .6)} ${n1(ey + 1.9)}" stroke="${shade(sk, -.35)}" stroke-width=".8" fill="none" opacity=".7"/>`;
    return o;
  };
  s += eyeF(-1) + eyeF(1);
  // Kaşlar
  if (!R.kraal && !(R.android && !R.jade)) {
    const ang = p([-1.4, -.4, 0, .6, 1.4]), th = R.cuce || R.ork ? 2 : kadin ? .9 : 1.4;
    const bc = hs === 'none' || hs === 'bald' ? shade(sk, -.5) : shade(hair, -.15);
    [-1, 1].forEach(side => { const x = cx + side * ex; s += `<path d="M${n1(x - side * 3.2)} ${n1(ey - 4.2 + ang)} Q${n1(x)} ${n1(ey - 5.6)} ${n1(x + side * 3.4)} ${n1(ey - 4.4 - ang * .3)}" stroke="${bc}" stroke-width="${th}" fill="none" stroke-linecap="round"/>`; });
  }
  // Burun
  if (!R.kraal && !R.vey) {
    if (R.ork) s += `<path d="M${n1(cx - 3)} ${n1(cy + 8)} Q${cx} ${n1(cy + 10.5)} ${n1(cx + 3)} ${n1(cy + 8)}" stroke="${skD}" stroke-width="1.2" fill="none"/><circle cx="${n1(cx - 1.6)}" cy="${n1(cy + 8.6)}" r=".7" fill="${shade(sk, -.5)}"/><circle cx="${n1(cx + 1.6)}" cy="${n1(cy + 8.6)}" r=".7" fill="${shade(sk, -.5)}"/>`;
    else if (R.android && !R.jade) s += `<path d="M${cx} ${n1(cy + 5)} v3" stroke="${skD}" stroke-width=".8"/>`;
    else s += `<path d="M${n1(cx - .6)} ${n1(cy + 3)} Q${n1(cx - 1.8)} ${n1(cy + 7.2)} ${n1(cx - 1.4)} ${n1(cy + 8)} Q${n1(cx)} ${n1(cy + 9.2)} ${n1(cx + 1.8)} ${n1(cy + 8)}" stroke="${skD}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
  }
  // Ağız
  const my = cy + ry * .58;
  if (R.kraal) s += `<path d="M${n1(cx - 5)} ${n1(my - 1)} q-2 5 2 7 M${n1(cx + 5)} ${n1(my - 1)} q2 5 -2 7" stroke="${shade(sk, -.5)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  else {
    const mood = p(['smile', 'smile', 'flat', 'smirk', 'frown', 'open']);
    const mw = R.kucuk ? 3.2 : 3.8, lip = kadin ? shade('#c0506a', 0) : shade(sk, -.45);
    if (kadin && !R.android) s += `<path d="M${n1(cx - mw)} ${n1(my)} Q${cx} ${n1(my - 1.2)} ${n1(cx + mw)} ${n1(my)} Q${cx} ${n1(my + 2.4)} ${n1(cx - mw)} ${n1(my)}Z" fill="${lip}" opacity=".85"/>`;
    const d = mood === 'smile' ? `M${n1(cx - mw)} ${n1(my)} Q${cx} ${n1(my + 2.6)} ${n1(cx + mw)} ${n1(my)}` : mood === 'flat' ? `M${n1(cx - mw + .4)} ${n1(my + .4)} L${n1(cx + mw - .4)} ${n1(my + .4)}` :
      mood === 'smirk' ? `M${n1(cx - mw)} ${n1(my + .6)} Q${n1(cx + 1)} ${n1(my + 1.2)} ${n1(cx + mw + .4)} ${n1(my - 1)}` : mood === 'frown' ? `M${n1(cx - mw)} ${n1(my + 1.2)} Q${cx} ${n1(my - 1)} ${n1(cx + mw)} ${n1(my + 1.2)}` : '';
    if (mood === 'open') s += `<path d="M${n1(cx - mw)} ${n1(my)} Q${cx} ${n1(my + 5)} ${n1(cx + mw)} ${n1(my)}Z" fill="#3a1a1a"/><path d="M${n1(cx - mw + .6)} ${n1(my + .2)} H${n1(cx + mw - .6)} L${n1(cx + mw - 1.2)} ${n1(my + 1.2)} H${n1(cx - mw + 1.2)}Z" fill="#f4efe6"/>`;
    else s += `<path d="${d}" stroke="${shade(sk, -.55)}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    if (R.ork) s += `<path d="M${n1(cx - 3.4)} ${n1(my + .6)} l-.8 -4 l2 3.4Z M${n1(cx + 3.4)} ${n1(my + .6)} l.8 -4 l-2 3.4Z" fill="#f4ecd8"/>`;
    if (R.tief || R.olu && ch(.4)) s += `<path d="M${n1(cx - 1.8)} ${n1(my + .3)} l.5 1.6 l.5 -1.5Z M${n1(cx + 1.8)} ${n1(my + .3)} l-.5 1.6 l-.5 -1.5Z" fill="#f4ecd8"/>`;
  }
  // Yanak, çil, yara, dövme
  if (!R.android && !R.kraal && (kadin || young) && ch(.55)) s += `<ellipse cx="${n1(cx - ex - 1.5)}" cy="${n1(ey + 5.5)}" rx="2.6" ry="1.5" fill="#e0607a" opacity=".22"/><ellipse cx="${n1(cx + ex + 1.5)}" cy="${n1(ey + 5.5)}" rx="2.6" ry="1.5" fill="#e0607a" opacity=".22"/>`;
  if (/çil/.test(oz) || (!R.android && ch(.12))) for (let i = 0; i < 10; i++) s += `<circle cx="${n1(cx + (i % 2 ? 1 : -1) * (ex - 2 + r() * 5))}" cy="${n1(ey + 3 + r() * 3.5)}" r=".38" fill="${shade(sk, -.4)}"/>`;
  if (/yara izi|yanık/.test(oz) || ch(.12)) { const sd = ch(.5) ? 1 : -1; s += `<path d="M${n1(cx + sd * (ex - 2))} ${n1(ey - 7)} L${n1(cx + sd * (ex + 2.5))} ${n1(ey + 6)}" stroke="${shade(sk, -.35)}" stroke-width="1.1" stroke-linecap="round"/><path d="M${n1(cx + sd * (ex - 1.2))} ${n1(ey - 3.5)} l${sd * 2} -.6 M${n1(cx + sd * (ex + .3))} ${n1(ey + 1)} l${sd * 2} -.6" stroke="${shade(sk, -.35)}" stroke-width=".6"/>`; }
  if (old) s += `<path d="M${n1(cx - 5)} ${n1(cy - ry * .62)} q5 -1.2 10 0 M${n1(cx - 4)} ${n1(cy - ry * .5)} q4 -1 8 0" stroke="${skD}" stroke-width=".55" fill="none" opacity=".8"/><path d="M${n1(cx - 3.4)} ${n1(cy + 8.5)} q-1.6 2.5 -1 5 M${n1(cx + 3.4)} ${n1(cy + 8.5)} q1.6 2.5 1 5" stroke="${skD}" stroke-width=".55" fill="none" opacity=".8"/>`;
  if ((tone === 'karanlik' || R.ork || R.cadi) && ch(.3)) s += `<path d="M${n1(cx + ex)} ${n1(ey + 4)} l1.4 3 l-1.4 3 l1.4 3" stroke="${shade(sk, -.6)}" stroke-width=".8" fill="none" opacity=".75"/>`;
  if (tone === 'dogu' && (/mühür|tarikat|mürit|yaşlı/.test(oz + mes) || ch(.3))) s += `<path d="M${cx} ${n1(cy - ry * .6)} l1.6 2.4 l-1.6 2.4 l-1.6 -2.4Z" fill="${p(['#e05a48', '#5fd3a6', '#6aa8ff', '#c08aff'])}"/>`;
  if (R.cadi) s += `<path d="M${n1(cx + 1)} ${n1(cy - ry * .62)} a2.2 2.2 0 1 1 -1.6 3.6 a1.7 1.7 0 1 0 1.6 -3.6Z" fill="#b89ad8"/>`;
  // Sakal / bıyık
  const beardP = kadin ? 0 : R.cuce ? .95 : (R.vey || R.kraal || R.android || R.elf || R.ejderK || R.namek || R.buz || R.majin || R.balik) ? .03 : R.ork ? .15 : old ? .6 : doguT ? .25 : .35;
  if (ch(beardP)) {
    const bc = hair, bs = R.cuce ? p(['full', 'braid']) : p(['full', 'goatee', 'stache', 'stubble', ...(old && doguT ? ['long', 'long'] : [])]);
    const jy = cy + ry;
    if (bs === 'full' || bs === 'braid' || bs === 'long') {
      const len = bs === 'braid' ? 14 : bs === 'long' ? 18 : R.cuce ? 9 : 5;
      s += `<path d="M${n1(cx - rx + .5)} ${n1(cy + 2)} C${n1(cx - rx)} ${n1(jy)} ${n1(cx - 7)} ${n1(jy + len)} ${cx} ${n1(jy + len + 1)} C${n1(cx + 7)} ${n1(jy + len)} ${n1(cx + rx)} ${n1(jy)} ${n1(cx + rx - .5)} ${n1(cy + 2)} L${n1(cx + rx * .7)} ${n1(cy + 6)} Q${n1(cx + 4)} ${n1(my - 2.4)} ${cx} ${n1(my - 2)} Q${n1(cx - 4)} ${n1(my - 2.4)} ${n1(cx - rx * .7)} ${n1(cy + 6)}Z" fill="${bc}"/><path d="M${n1(cx - 3.4)} ${n1(my + .3)} Q${cx} ${n1(my + 2.2)} ${n1(cx + 3.4)} ${n1(my + .3)}" stroke="${shade(sk, -.55)}" stroke-width=".9" fill="none"/>`;
      if (bs === 'braid') s += `<rect x="${n1(cx - 2.2)}" y="${n1(jy + 6)}" width="4.4" height="2" rx=".6" fill="#c8a060"/><rect x="${n1(cx - 2)}" y="${n1(jy + 10)}" width="4" height="1.8" rx=".6" fill="#c8a060"/>`;
      s += `<path d="M${n1(cx - 5)} ${n1(my - 1.2)} Q${cx} ${n1(my - 3.4)} ${n1(cx + 5)} ${n1(my - 1.2)} Q${n1(cx + 2)} ${n1(my - .4)} ${cx} ${n1(my - 1.4)} Q${n1(cx - 2)} ${n1(my - .4)} ${n1(cx - 5)} ${n1(my - 1.2)}Z" fill="${shade(bc, -.15)}"/>`;
    } else if (bs === 'goatee') s += `<path d="M${n1(cx - 3)} ${n1(my + 2)} Q${cx} ${n1(cy + ry + 5)} ${n1(cx + 3)} ${n1(my + 2)}Z" fill="${bc}"/><path d="M${n1(cx - 4.5)} ${n1(my - 1)} Q${cx} ${n1(my - 3.2)} ${n1(cx + 4.5)} ${n1(my - 1)}" stroke="${bc}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    else if (bs === 'stache') s += `<path d="M${n1(cx - 6)} ${n1(my)} Q${n1(cx - 3)} ${n1(my - 3.6)} ${cx} ${n1(my - 1.8)} Q${n1(cx + 3)} ${n1(my - 3.6)} ${n1(cx + 6)} ${n1(my)} Q${n1(cx + 3)} ${n1(my - 1.6)} ${cx} ${n1(my - .8)} Q${n1(cx - 3)} ${n1(my - 1.6)} ${n1(cx - 6)} ${n1(my)}Z" fill="${bc}"/>`;
    else s += `<path d="M${n1(cx - rx + 1.5)} ${n1(cy + 5)} C${n1(cx - rx + 1)} ${n1(cy + ry)} ${n1(cx - 5)} ${n1(cy + ry + .5)} ${cx} ${n1(cy + ry + .4)} C${n1(cx + 5)} ${n1(cy + ry + .5)} ${n1(cx + rx - 1)} ${n1(cy + ry)} ${n1(cx + rx - 1.5)} ${n1(cy + 5)}" fill="none" stroke="${bc}" stroke-width="3.2" opacity=".28"/>`;
  }
  // Ön saç
  const top = cy - ry, cyH = cy - ry * 1.34 - 6;
  const cap = (inner) => `M${n1(cx - rx - 1)} ${n1(cy + 1)} C${n1(cx - rx * 1.3 - 2)} ${n1(cyH)} ${n1(cx + rx * 1.3 + 2)} ${n1(cyH)} ${n1(cx + rx + 1)} ${n1(cy + 1)} ${inner}Z`;
  const tL = `L${n1(cx + rx - 1.5)} ${n1(cy - 3)}`, endL = `${n1(cx - rx + 1.5)} ${n1(cy - 3)}`;
  if (head !== 'hood' && head !== 'helmet') {
    if (hs === 'short' || hs === 'ponytail' || hs === 'bun') s += `<path d="${cap(`${tL} Q${n1(cx + rx * .5)} ${n1(top + ry * .35)} ${cx} ${n1(top + ry * .38)} Q${n1(cx - rx * .55)} ${n1(top + ry * .3)} ${endL}`)}" fill="${hair}"/>`;
    else if (hs === 'sidepart') s += `<path d="${cap(`${tL} Q${n1(cx + rx * .4)} ${n1(top + ry * .5)} ${n1(cx - rx * .25)} ${n1(top + ry * .22)} Q${n1(cx - rx * .7)} ${n1(top + ry * .5)} ${endL}`)}" fill="${hair}"/><path d="M${n1(cx - rx * .25)} ${n1(top + ry * .22)} Q${n1(cx - rx * .1)} ${n1(top - 2)} ${n1(cx - rx * .5)} ${n1(top - 3)}" stroke="${hairD}" stroke-width=".7" fill="none"/>`;
    else if (hs === 'bangs') s += `<path d="${cap(`${tL} L${n1(cx + rx - 2)} ${n1(top + ry * .42)} L${n1(cx + 3)} ${n1(top + ry * .46)} L${cx} ${n1(top + ry * .4)} L${n1(cx - 3)} ${n1(top + ry * .47)} L${n1(cx - rx + 2)} ${n1(top + ry * .42)} L${endL}`)}" fill="${hair}"/>`;
    else if (hs === 'long' || hs === 'braids') {
      s += `<path d="${cap(`${tL} Q${n1(cx + rx * .4)} ${n1(top + ry * .32)} ${cx} ${n1(top + ry * .16)} Q${n1(cx - rx * .4)} ${n1(top + ry * .32)} ${endL}`)}" fill="${hair}"/>`;
      [-1, 1].forEach(sd => { s += `<path d="M${n1(cx + sd * (rx - 1))} ${n1(cy - 5)} Q${n1(cx + sd * (rx + 3.5))} ${n1(cy + 10)} ${n1(cx + sd * (rx + 1))} ${n1(cy + ry + 15)} L${n1(cx + sd * (rx - 3.5))} ${n1(cy + ry + 15)} Q${n1(cx + sd * (rx - .5))} ${n1(cy + 10)} ${n1(cx + sd * (rx - 3))} ${n1(cy - 3)}Z" fill="${hair}"/>`; });
      if (hs === 'braids') [-1, 1].forEach(sd => { for (let i = 0; i < 4; i++) s += `<path d="M${n1(cx + sd * (rx + .5))} ${n1(cy + 4 + i * 5)} l${sd * -3} 2.6" stroke="${hairD}" stroke-width=".8"/>`; });
    } else if (hs === 'curly') {
      s += `<path d="${cap(`${tL} Q${cx} ${n1(top + ry * .3)} ${endL}`)}" fill="${hair}"/>`;
      for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8); s += `<circle cx="${n1(cx + Math.cos(a) * (rx + 1))}" cy="${n1(cy - 2 - Math.sin(a) * (ry + 1.5))}" r="${n1(4 + r() * 1.4)}" fill="${i % 2 ? hair : shade(hair, .08)}"/>`; }
    } else if (hs === 'spiky') {
      let pts = ''; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 - i / 10), k = i % 2 ? 5.5 : 0; pts += `${n1(cx + Math.cos(a) * (rx + 1.5 + k * .6))},${n1(cy - 1 - Math.sin(a) * (ry + 2 + k))} `; }
      s += `<polygon points="${pts} ${n1(cx + rx - 1.5)},${n1(cy - 3)} ${cx},${n1(top + ry * .3)} ${n1(cx - rx + 1.5)},${n1(cy - 3)}" fill="${hair}"/>`;
    } else if (hs === 'mohawk') s += `<path d="${cap(`${tL} Q${cx} ${n1(top + ry * .3)} ${endL}`)}" fill="${hair}" opacity=".25"/><path d="M${n1(cx - 3)} ${n1(top + 4)} L${n1(cx - 4.5)} ${n1(top - 9)} Q${cx} ${n1(top - 14)} ${n1(cx + 4.5)} ${n1(top - 9)} L${n1(cx + 3)} ${n1(top + 4)}Z" fill="${hair}"/>`;
    else if (hs === 'pompadour') s += `<path d="${cap(`${tL} Q${n1(cx + rx * .4)} ${n1(top + ry * .3)} ${cx} ${n1(top + ry * .28)} Q${n1(cx - rx * .4)} ${n1(top + ry * .3)} ${endL}`)}" fill="${hair}"/><path d="M${n1(cx - rx + 1)} ${n1(top + 4)} C${n1(cx - rx - 2)} ${n1(top - 12)} ${n1(cx + rx + 10)} ${n1(top - 16)} ${n1(cx + rx + 9)} ${n1(top - 2)} C${n1(cx + rx + 4)} ${n1(top - 7)} ${n1(cx + 4)} ${n1(top - 4)} ${n1(cx + rx - 2)} ${n1(top + 5)}Z" fill="${hair}"/><path d="M${n1(cx - rx + 4)} ${n1(top - 2)} Q${cx} ${n1(top - 10)} ${n1(cx + rx + 5)} ${n1(top - 6)}" stroke="${shade(hair, .25)}" stroke-width=".8" fill="none"/>`;
    else if (hs === 'bald') s += `<ellipse cx="${n1(cx - rx * .3)}" cy="${n1(top + 5)}" rx="4" ry="2" fill="#fff" opacity=".16"/>` + (old ? `<path d="M${n1(cx - rx - .5)} ${n1(cy + 1)} Q${n1(cx - rx - 1)} ${n1(cy - 8)} ${n1(cx - rx + 3)} ${n1(cy - 10)} L${n1(cx - rx + 2)} ${n1(cy - 2)}Z M${n1(cx + rx + .5)} ${n1(cy + 1)} Q${n1(cx + rx + 1)} ${n1(cy - 8)} ${n1(cx + rx - 3)} ${n1(cy - 10)} L${n1(cx + rx - 2)} ${n1(cy - 2)}Z" fill="${hair}"/>` : '');
  }
  if (R.dag && hs !== 'none') s += `<circle cx="${n1(cx - 6)}" cy="${n1(top - 1)}" r="1.6" fill="#a8d080"/><circle cx="${n1(cx + 5)}" cy="${n1(top)}" r="1.3" fill="#c8e090"/>`;
  if (R.turna) s += `<circle cx="${cx}" cy="${n1(top - 1)}" r="3" fill="#d83a3a"/>`;
  // Boynuz / hayvan kulakları
  if (R.tief || R.ejderK || R.ejderD) {
    const hc = R.ejderD ? '#e8d8b0' : p(['#2a2226', '#4a3a3a', '#d8ccb4', '#3a2a40']);
    const big = R.ejderD ? .7 : 1;
    [-1, 1].forEach(sd => { const bx = cx + sd * rx * .45, by = top + 3.5; s += `<path d="M${n1(bx - sd * 2.4)} ${n1(by + 1)} C${n1(bx + sd * 2)} ${n1(by - 12 * big)} ${n1(bx + sd * 10 * big)} ${n1(by - 14 * big)} ${n1(bx + sd * 13 * big)} ${n1(by - 8 * big)} C${n1(bx + sd * 8 * big)} ${n1(by - 9 * big)} ${n1(bx + sd * 4)} ${n1(by - 5 * big)} ${n1(bx + sd * 2.6)} ${n1(by + 1.6)}Z" fill="${hc}"/>`; });
  }
  if (R.dokkaebi || R.buz) {
    const hc = R.buz ? '#2a2226' : p(['#e8d8b0', '#c83a3a', '#3a3a8a']);
    [-1, 1].forEach(sd => { const bx = cx + sd * rx * (R.buz ? .75 : .35), by = top + (R.buz ? 8 : 3); s += `<path d="M${n1(bx - sd * 2)} ${n1(by + 1)} Q${n1(bx + sd * (R.buz ? 7 : 1))} ${n1(by - (R.buz ? 14 : 9))} ${n1(bx + sd * (R.buz ? 4 : 1.5))} ${n1(by - (R.buz ? 15 : 10))} Q${n1(bx + sd * 2)} ${n1(by - 5)} ${n1(bx + sd * 2.4)} ${n1(by + 1.2)}Z" fill="${hc}"/>`; });
  }
  if (R.namek) [-1, 1].forEach(sd => { s += `<path d="M${n1(cx + sd * 3)} ${n1(top + 2)} Q${n1(cx + sd * 5)} ${n1(top - 8)} ${n1(cx + sd * 9)} ${n1(top - 12)}" stroke="${sk}" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="${n1(cx + sd * 9)}" cy="${n1(top - 12)}" r="1.5" fill="${sk}"/>`; });
  if (R.biyo) [-1, 1].forEach(sd => { const bx = cx + sd * rx * .55, by = top + 4; s += `<path d="M${n1(bx - sd * 4.5)} ${n1(by + 1)} L${n1(bx + sd * 2)} ${n1(by - 11)} L${n1(bx + sd * 5.5)} ${n1(by + 2)}Z" fill="${hair}"/><path d="M${n1(bx - sd * 2.2)} ${n1(by)} L${n1(bx + sd * 1.6)} ${n1(by - 7)} L${n1(bx + sd * 3.4)} ${n1(by + 1)}Z" fill="#ffc0d8" opacity=".7"/>`; });
  if (R.tilki || R.kaplan || R.kurt) {
    const ec = R.kaplan ? '#d8902a' : R.kurt ? '#7a7470' : hair;
    [-1, 1].forEach(sd => { const bx = cx + sd * rx * .6, by = top + 4; const tall = R.kaplan ? 7 : 12;
      s += `<path d="M${n1(bx - sd * 5)} ${n1(by + 1)} L${n1(bx + sd * 1.5)} ${n1(by - tall)} L${n1(bx + sd * 6)} ${n1(by + 2)}Z" fill="${ec}"/><path d="M${n1(bx - sd * 2.6)} ${n1(by)} L${n1(bx + sd * 1.3)} ${n1(by - tall + 4)} L${n1(bx + sd * 3.6)} ${n1(by + 1)}Z" fill="#f0c0c0" opacity=".7"/>`; });
  }
  if (R.kraal) s += `<path d="M${n1(cx - 4)} ${n1(top + 2)} Q${n1(cx - 10)} ${n1(top - 10)} ${n1(cx - 16)} ${n1(top - 12)} M${n1(cx + 4)} ${n1(top + 2)} Q${n1(cx + 10)} ${n1(top - 10)} ${n1(cx + 16)} ${n1(top - 12)}" stroke="${shade(sk, -.4)}" stroke-width="1.2" fill="none"/><circle cx="${n1(cx - 16)}" cy="${n1(top - 12)}" r="1.4" fill="${shade(sk, -.4)}"/><circle cx="${n1(cx + 16)}" cy="${n1(top - 12)}" r="1.4" fill="${shade(sk, -.4)}"/>`;
  // Başlıklar
  if (head === 'hood') {
    const hc = shade(cloth, -.1);
    s += `<path fill-rule="evenodd" d="M${n1(cx - rx - 8)} ${n1(cy + ry + 10)} C${n1(cx - rx - 12)} ${n1(cy - ry - 17)} ${n1(cx + rx + 12)} ${n1(cy - ry - 17)} ${n1(cx + rx + 8)} ${n1(cy + ry + 10)} L${n1(cx + rx + 2)} ${n1(cy + ry + 6)} C${n1(cx + rx + 3)} ${n1(cy - 4)} ${n1(cx + rx * .7)} ${n1(top + 4)} ${cx} ${n1(top + 4.5)} C${n1(cx - rx * .7)} ${n1(top + 4)} ${n1(cx - rx - 3)} ${n1(cy - 4)} ${n1(cx - rx - 2)} ${n1(cy + ry + 6)}Z" fill="${hc}"/>`;
    s += `<path d="M${n1(cx - rx)} ${n1(cy - 6)} Q${cx} ${n1(top + 1)} ${n1(cx + rx)} ${n1(cy - 6)} L${n1(cx + rx)} ${n1(cy - 1)} Q${cx} ${n1(cy - 9)} ${n1(cx - rx)} ${n1(cy - 1)}Z" fill="#000" opacity=".22"/>`;
  } else if (head === 'wizard') {
    const hc = p(['#3a3a8a', '#5a2a6a', '#2a4a5a', '#6a2a2a']);
    s += `<ellipse cx="${cx}" cy="${n1(top + 4)}" rx="${n1(rx + 9)}" ry="3.6" fill="${shade(hc, -.2)}"/><path d="M${n1(cx - rx + 1)} ${n1(top + 4)} L${n1(cx + 6)} ${n1(top - 24)} Q${n1(cx + 12)} ${n1(top - 22)} ${n1(cx + 15)} ${n1(top - 16)} Q${n1(cx + 9)} ${n1(top - 18)} ${n1(cx + 8)} ${n1(top - 14)} L${n1(cx + rx - 1)} ${n1(top + 4)}Z" fill="${hc}"/><path d="M${n1(cx - rx + 2)} ${n1(top + 1.5)} L${n1(cx + rx - 2)} ${n1(top + 1.5)}" stroke="${trim}" stroke-width="1.6"/>`;
    s += `<path d="M${n1(cx + 1)} ${n1(top - 7)} l.8 1.8 l1.9 .2 l-1.4 1.2 l.5 1.9 l-1.8 -1 l-1.7 1 l.4 -1.9 l-1.4 -1.2 l1.9 -.2Z" fill="${trim}"/>`;
  } else if (head === 'helmet') {
    s += `<path d="M${n1(cx - rx - 1.5)} ${n1(cy - 1)} C${n1(cx - rx - 2)} ${n1(top - 9)} ${n1(cx + rx + 2)} ${n1(top - 9)} ${n1(cx + rx + 1.5)} ${n1(cy - 1)} L${n1(cx + rx + 1.5)} ${n1(cy + 6)} L${n1(cx + rx - 2)} ${n1(cy + 6)} L${n1(cx + rx - 2.5)} ${n1(cy - 4)} L${n1(cx - rx + 2.5)} ${n1(cy - 4)} L${n1(cx - rx + 2)} ${n1(cy + 6)} L${n1(cx - rx - 1.5)} ${n1(cy + 6)}Z" fill="#8a909a"/><path d="M${n1(cx - rx - 1)} ${n1(cy - 4)} H${n1(cx + rx + 1)}" stroke="#5a606a" stroke-width="1.4"/><rect x="${n1(cx - 1.2)}" y="${n1(cy - 4)}" width="2.4" height="9" fill="#7a808a"/><path d="M${n1(cx - rx * .6)} ${n1(top - 2)} Q${cx} ${n1(top - 6)} ${n1(cx + rx * .6)} ${n1(top - 2)}" stroke="#c8ccd4" stroke-width=".8" fill="none" opacity=".7"/>`;
  } else if (head === 'hat') {
    const hc = p(['#3a2a1a', '#2a2a2a', '#5a3a2a', '#2a3a2a']);
    s += `<ellipse cx="${cx}" cy="${n1(top + 3)}" rx="${n1(rx + 11)}" ry="4" fill="${shade(hc, -.15)}"/><path d="M${n1(cx - rx + 1)} ${n1(top + 3)} Q${n1(cx - rx)} ${n1(top - 11)} ${cx} ${n1(top - 11)} Q${n1(cx + rx)} ${n1(top - 11)} ${n1(cx + rx - 1)} ${n1(top + 3)}Z" fill="${hc}"/><path d="M${n1(cx - rx + 1)} ${n1(top)} H${n1(cx + rx - 1)}" stroke="${trim}" stroke-width="1.6"/>`;
  } else if (head === 'straw') {
    s += `<path d="M${n1(cx - rx - 16)} ${n1(top + 6)} L${cx} ${n1(top - 12)} L${n1(cx + rx + 16)} ${n1(top + 6)} Q${cx} ${n1(top + 2)} ${n1(cx - rx - 16)} ${n1(top + 6)}Z" fill="#d8b878"/><path d="M${cx} ${n1(top - 12)} L${n1(cx - 14)} ${n1(top + 4)} M${cx} ${n1(top - 12)} L${n1(cx + 14)} ${n1(top + 4)} M${cx} ${n1(top - 12)} V${n1(top + 3)}" stroke="#b08a50" stroke-width=".6"/>`;
  } else if (head === 'tricorn') {
    const hc = p(['#1e1a1a', '#3a2418', '#5a1a1a']);
    s += `<path d="M${n1(cx - rx - 12)} ${n1(top + 2)} Q${cx} ${n1(top + 10)} ${n1(cx + rx + 12)} ${n1(top + 2)} Q${n1(cx + rx + 4)} ${n1(top - 4)} ${n1(cx + rx - 2)} ${n1(top - 8)} Q${cx} ${n1(top - 16)} ${n1(cx - rx + 2)} ${n1(top - 8)} Q${n1(cx - rx - 4)} ${n1(top - 4)} ${n1(cx - rx - 12)} ${n1(top + 2)}Z" fill="${hc}"/><path d="M${n1(cx - rx - 10)} ${n1(top + 2)} Q${cx} ${n1(top + 8.5)} ${n1(cx + rx + 10)} ${n1(top + 2)}" stroke="${trim}" stroke-width="1" fill="none"/>` + place('jolly', '#f4f0e6', hc, cx, n1(top - 5), 8);
  } else if (head === 'cap') {
    s += `<path d="M${n1(cx - rx - 1)} ${n1(top + 6)} Q${cx} ${n1(top - 12)} ${n1(cx + rx + 1)} ${n1(top + 6)}Z" fill="#f2f2f4"/><path d="M${n1(cx - rx - 2)} ${n1(top + 6)} H${n1(cx + rx + 2)}" stroke="#2a4a8a" stroke-width="2.4"/><path d="M${n1(cx - 8)} ${n1(top + 7)} Q${cx} ${n1(top + 12)} ${n1(cx + 8)} ${n1(top + 7)}Z" fill="#1e2a4a"/><circle cx="${cx}" cy="${n1(top - 1)}" r="2" fill="#2a4a8a"/>`;
  } else if (head === 'bandana') {
    const bc = p(['#c83a3a', '#2a4a8a', '#e8a030', '#2a2a2a', '#3a8a5a']);
    s += `<path d="M${n1(cx - rx - .5)} ${n1(top + 7)} Q${cx} ${n1(top - 4)} ${n1(cx + rx + .5)} ${n1(top + 7)} L${n1(cx + rx + .5)} ${n1(top + 11)} Q${cx} ${n1(top + 2)} ${n1(cx - rx - .5)} ${n1(top + 11)}Z" fill="${bc}"/><path d="M${n1(cx + rx)} ${n1(top + 9)} l6 -2 l-1 5Z M${n1(cx + rx)} ${n1(top + 9)} l5 4 l-4 2Z" fill="${shade(bc, -.2)}"/>`;
  } else if (head === 'visor') {
    s += `<path d="M${n1(cx - rx - 1)} ${n1(ey - 4)} H${n1(cx + rx + 1)} V${n1(ey + 3)} H${n1(cx - rx - 1)}Z" fill="${BG.bilimkurgu[2]}" opacity=".35"/><path d="M${n1(cx - rx - 1)} ${n1(ey - 4)} H${n1(cx + rx + 1)}" stroke="${BG.bilimkurgu[2]}" stroke-width=".8"/><circle cx="${n1(cx + rx + 1)}" cy="${n1(ey + 3)}" r="2.6" fill="#3a4450"/><path d="M${n1(cx + rx + 1)} ${n1(ey + 5)} Q${n1(cx + rx)} ${n1(my + 2)} ${n1(cx + 5)} ${n1(my + 1)}" stroke="#3a4450" stroke-width="1" fill="none"/>`;
  }
  // Takılar
  if (!R.android && head !== 'hood' && head !== 'helmet' && (/küpe|halka/.test(oz) || ch(.22))) s += `<circle cx="${n1(cx - rx - .4)}" cy="${n1(cy + 7.5)}" r="1.3" fill="none" stroke="#e8c060" stroke-width=".8"/>`;
  if (tone === 'jojo' && ch(.35) && head === 'none' && hs !== 'none') s += `<path d="M${n1(cx - rx + 1)} ${n1(top + ry * .3)} Q${cx} ${n1(top + ry * .1)} ${n1(cx + rx - 1)} ${n1(top + ry * .3)}" stroke="${p(['#e8c030', '#c83a7a', '#4fd8ff'])}" stroke-width="2" fill="none"/>` + place('star', '#e8c030', '#000', n1(cx + rx * .5), n1(top + ry * .24), 5);
  if (tone === 'klasik' && (R.elf || /soylu|saray/.test(mes)) && head === 'none' && hs !== 'none' && ch(.5)) s += `<path d="M${n1(cx - rx + .5)} ${n1(top + ry * .34)} Q${cx} ${n1(top + ry * .12)} ${n1(cx + rx - .5)} ${n1(top + ry * .34)}" stroke="#e8c060" stroke-width="1.1" fill="none"/><circle cx="${cx}" cy="${n1(top + ry * .2 + .6)}" r="1.3" fill="#5fb0ff"/>`;
  if (/kolye|tılsım|anahtar|sembol/.test(oz) || ch(.15)) s += `<path d="M${n1(cx - nw - 1)} ${n1(shY)} Q${cx} ${n1(shY + 10)} ${n1(cx + nw + 1)} ${n1(shY)}" stroke="#d8b060" stroke-width=".7" fill="none"/><circle cx="${cx}" cy="${n1(shY + 5.5)}" r="1.6" fill="${tone === 'dogu' ? '#5fd3a6' : '#d8b060'}"/>`;
  // Çerçeve ışığı
  s += `</g><rect x="1" y="1" width="98" height="98" rx="12" fill="none" stroke="${(BG[tone] || BG.klasik)[2]}" stroke-opacity=".35" stroke-width="1.2"/>`;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Portre">${s}</svg>`;
}

/* ---------------- İkonlar (40×40 kutu) ---------------- */
const IC = {
  star: c => `<path d="M20 3 L24.7 14.6 L37 15.3 L27.5 23.2 L30.6 35.3 L20 28.6 L9.4 35.3 L12.5 23.2 L3 15.3 L15.3 14.6Z" fill="${c}"/>`,
  moon: c => `<path d="M25 4a16 16 0 1 0 11 27A13 13 0 0 1 25 4z" fill="${c}"/>`,
  sun: (c, b) => `<circle cx="20" cy="20" r="8" fill="${c}"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M20 2.5 L21.8 9 L18.2 9Z" fill="${c}" transform="rotate(${i * 30} 20 20)"/>`).join(''),
  tower: (c, b) => `<path d="M8 37V14H12V9H16V14H18V9H22V14H24V9H28V14H32V37Z" fill="${c}"/><path d="M16.5 37V30A3.5 3.5 0 0 1 23.5 30V37Z" fill="${b}"/><rect x="18.5" y="18" width="3" height="5" rx="1.5" fill="${b}"/>`,
  key: (c, b) => `<circle cx="20" cy="10" r="7" fill="${c}"/><circle cx="20" cy="10" r="3" fill="${b}"/><rect x="18.3" y="15" width="3.4" height="21" fill="${c}"/><rect x="21" y="27" width="5" height="3" fill="${c}"/><rect x="21" y="32" width="4" height="3" fill="${c}"/>`,
  crown: (c, b) => `<path d="M6 30 L8 12 L15 21 L20 8 L25 21 L32 12 L34 30Z" fill="${c}"/><rect x="6" y="31" width="28" height="4" rx="1" fill="${c}"/><circle cx="20" cy="25" r="2" fill="${b}"/>`,
  sword: (c, b) => `<path d="M18.5 5 L20 2 L21.5 5 V26 H18.5Z" fill="${c}"/><rect x="12" y="26" width="16" height="3" rx="1.5" fill="${c}"/><rect x="18.5" y="29" width="3" height="6" fill="${c}"/><circle cx="20" cy="36.5" r="2.2" fill="${c}"/>`,
  swords: (c, b) => `<g transform="rotate(38 20 20)">${IC.sword(c, b)}</g><g transform="rotate(-38 20 20)">${IC.sword(c, b)}</g>`,
  shield: (c, b) => `<path d="M8 7 H32 V20 C32 30 26 35 20 38 C14 35 8 30 8 20Z" fill="${c}"/><path d="M20 10 V34 M11 19 H29" stroke="${b}" stroke-width="2.5"/>`,
  flask: (c, b) => `<path d="M16 4 H24 V7 H23 V15 L32 31 A4 4 0 0 1 28.5 37 H11.5 A4 4 0 0 1 8 31 L17 15 V7 H16Z" fill="${c}"/><path d="M12.6 28 H27.4 L29.6 32 A2 2 0 0 1 27.8 34.6 H12.2 A2 2 0 0 1 10.4 32Z" fill="${b}" opacity=".55"/>`,
  coin: (c, b) => `<circle cx="20" cy="20" r="15" fill="${c}"/><circle cx="20" cy="20" r="11.5" fill="none" stroke="${b}" stroke-width="1.6"/><path d="M20 13 L22 18 L27 18 L23 21 L24.5 26 L20 23 L15.5 26 L17 21 L13 18 L18 18Z" fill="${b}"/>`,
  skull: (c, b) => `<path d="M20 4 C10 4 6 11 6 18 C6 23 9 26 12 27 V33 H28 V27 C31 26 34 23 34 18 C34 11 30 4 20 4Z" fill="${c}"/><circle cx="14" cy="18" r="3.8" fill="${b}"/><circle cx="26" cy="18" r="3.8" fill="${b}"/><path d="M20 22 L18 26 H22Z" fill="${b}"/><path d="M16.5 29.5v3.5M20 29.5v3.5M23.5 29.5v3.5" stroke="${b}" stroke-width="1.3"/>`,
  tree: (c, b) => `<circle cx="20" cy="14" r="10" fill="${c}"/><circle cx="12" cy="19" r="7" fill="${c}"/><circle cx="28" cy="19" r="7" fill="${c}"/><rect x="18" y="20" width="4" height="15" fill="${c}"/><path d="M12 36 H28" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`,
  flame: (c, b) => `<path d="M20 3 C22 10 30 14 30 24 A10 10 0 0 1 10 24 C10 18 13 15 15 12 C15 17 17 19 19 19 C17 13 18 8 20 3Z" fill="${c}"/><path d="M20 20 C22 24 25 25.5 25 28.5 A5 5 0 0 1 15 28.5 C15 25.5 18 23.5 20 20Z" fill="${b}" opacity=".6"/>`,
  wave: c => [12, 20, 28].map(y => `<path d="M3 ${y} q4.25 -5 8.5 0 t8.5 0 t8.5 0 t8.5 0" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join(''),
  mug: (c, b) => `<path d="M9 11 H27 V33 A3 3 0 0 1 24 36 H12 A3 3 0 0 1 9 33Z" fill="${c}"/><path d="M27 15 H30.5 A4 4 0 0 1 34.5 19 V24 A4 4 0 0 1 30.5 28 H27" stroke="${c}" stroke-width="3" fill="none"/><path d="M8 12 C7 6 12 5 14 7.5 C16 3.5 22 3.5 23 7.5 C26 5.5 29.5 8 28 12Z" fill="#f4ead0"/><path d="M14 17 V31 M18 17 V31 M22 17 V31" stroke="${b}" stroke-width="1.4" opacity=".45"/>`,
  eye: (c, b) => `<path d="M3 20 Q20 4 37 20 Q20 36 3 20Z" fill="${c}"/><circle cx="20" cy="20" r="6.5" fill="${b}"/><circle cx="20" cy="20" r="3" fill="${c}"/>`,
  lotus: c => `<path d="M20 6 C25 12 25 22 20 30 C15 22 15 12 20 6Z" fill="${c}"/><path d="M20 30 C13 28 7 22 6 14 C12 16 17 21 20 30Z" fill="${c}"/><path d="M20 30 C27 28 33 22 34 14 C28 16 23 21 20 30Z" fill="${c}"/><path d="M8 34 Q20 28 32 34" stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  gear: (c, b) => Array.from({ length: 8 }, (_, i) => `<rect x="17.2" y="3" width="5.6" height="8" rx="1" fill="${c}" transform="rotate(${i * 45} 20 20)"/>`).join('') + `<circle cx="20" cy="20" r="12" fill="${c}"/><circle cx="20" cy="20" r="5" fill="${b}"/>`,
  mountain: (c, b) => `<path d="M2 34 L14 14 L20 22 L26 10 L38 34Z" fill="${c}"/><path d="M26 10 L30.5 19 L27.5 17.5 L25 20 L22.8 15.8Z" fill="${b}"/>`,
  bird: c => `<path d="M4 19 C10 13 15 14 19 19 C23 11 30 8 37 9 C32 12 29 17 27 22 C24 29 17 32 11 31 L15 27 C10 26 7 23 4 19Z" fill="${c}"/>`,
  scroll: (c, b) => `<path d="M10 6 H30 A3 3 0 0 1 30 12 H28 V32 A4 4 0 0 1 24 36 H8 A3 3 0 0 1 8 30 H10Z" fill="${c}"/><path d="M14 15 H24 M14 20 H24 M14 25 H21" stroke="${b}" stroke-width="1.6"/>`,
  compass: (c, b) => `<circle cx="20" cy="20" r="16" fill="none" stroke="${c}" stroke-width="2.5"/><path d="M20 6 L24 20 L20 34 L16 20Z" fill="${c}"/><path d="M6 20 L20 16.5 L34 20 L20 23.5Z" fill="${c}" opacity=".6"/><circle cx="20" cy="20" r="2.5" fill="${b}"/>`,
  chest: (c, b) => `<path d="M5 17 C5 10 9 7 20 7 C31 7 35 10 35 17Z" fill="${c}"/><rect x="5" y="18" width="30" height="16" rx="1.5" fill="${c}"/><rect x="5" y="16.5" width="30" height="2.6" fill="${b}"/><rect x="17" y="15" width="6" height="8" rx="1" fill="${b}"/><circle cx="20" cy="19.6" r="1.3" fill="${c}"/>`,
  paw: c => `<ellipse cx="20" cy="27" rx="9" ry="7.5" fill="${c}"/><ellipse cx="9" cy="17" rx="3.6" ry="4.6" fill="${c}"/><ellipse cx="15.5" cy="10.5" rx="3.6" ry="4.8" fill="${c}"/><ellipse cx="24.5" cy="10.5" rx="3.6" ry="4.8" fill="${c}"/><ellipse cx="31" cy="17" rx="3.6" ry="4.6" fill="${c}"/>`,
  anvil: c => `<path d="M4 12 H30 C30 16 34 17 37 17 V19 C31 19 27 20 25 24 V27 H29 V32 H11 V27 H15 V24 C12 21 8 19 4 18Z" fill="${c}"/>`,
  planet: (c, b) => `<circle cx="20" cy="20" r="10" fill="${c}"/><ellipse cx="20" cy="20" rx="18" ry="5.5" fill="none" stroke="${c}" stroke-width="2.2" transform="rotate(-20 20 20)"/><path d="M12 17 Q20 14 28 17" stroke="${b}" stroke-width="1.4" fill="none" opacity=".6"/>`,
  leaf: (c, b) => `<path d="M6 34 C6 16 18 6 34 6 C34 22 24 34 6 34Z" fill="${c}"/><path d="M8 32 L28 12" stroke="${b}" stroke-width="1.6"/>`,
  anchor: (c, b) => `<circle cx="20" cy="7" r="3.6" fill="none" stroke="${c}" stroke-width="2.6"/><rect x="18.5" y="10" width="3" height="25" fill="${c}"/><rect x="11" y="14" width="18" height="3" rx="1.5" fill="${c}"/><path d="M5 22 Q6 35 20 36 Q34 35 35 22 L31 25 Q30 31 20 32 Q10 31 9 25Z" fill="${c}"/>`,
  jolly: (c, b) => `<path d="M5 30 L35 10 M5 10 L35 30" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M20 6 C12 6 9 11 9 17 C9 21 11 23 13.5 24 V28 H26.5 V24 C29 23 31 21 31 17 C31 11 28 6 20 6Z" fill="${c}"/><circle cx="15.5" cy="17" r="3" fill="${b}"/><circle cx="24.5" cy="17" r="3" fill="${b}"/><path d="M20 20 L18.5 23 H21.5Z" fill="${b}"/>`,
  orb: (c, b) => `<circle cx="20" cy="20" r="15" fill="#f0a020"/><circle cx="20" cy="20" r="15" fill="none" stroke="${c}" stroke-width="1.6"/><ellipse cx="14" cy="13" rx="5" ry="3" fill="#fff" opacity=".45" transform="rotate(-30 14 13)"/>` + [[20, 17], [15, 23], [25, 23]].map(([x, y]) => `<path d="M${x} ${y - 3.4} L${x + 1} ${y - 1} L${x + 3.4} ${y - .8} L${x + 1.5} ${y + .8} L${x + 2.1} ${y + 3.2} L${x} ${y + 1.9} L${x - 2.1} ${y + 3.2} L${x - 1.5} ${y + .8} L${x - 3.4} ${y - .8} L${x - 1} ${y - 1}Z" fill="#d82a2a"/>`).join(''),
  plum: (c, b) => [0, 72, 144, 216, 288].map(d => `<circle cx="20" cy="11" r="7" fill="${c}" transform="rotate(${d} 20 20)"/>`).join('') + `<circle cx="20" cy="20" r="4.5" fill="${b}"/>` + [0, 60, 120, 180, 240, 300].map(d => `<circle cx="20" cy="15" r="1" fill="${c}" transform="rotate(${d} 20 20)"/>`).join('')
};
const METAL = ['#e7c45a', '#e6e6ee'], COLR = ['#b8343a', '#2f5aa8', '#2f7a4a', '#6a3a8a', '#262428', '#b8662a'];
const ARMA_IC = {
  klasik: ['tower', 'crown', 'key', 'star', 'tree', 'mountain', 'sword', 'bird', 'wave', 'moon', 'anvil', 'flame'],
  karanlik: ['skull', 'moon', 'bird', 'eye', 'sword', 'flame', 'tower', 'key'],
  dogu: ['lotus', 'mountain', 'sun', 'flame', 'wave', 'bird', 'moon', 'leaf'],
  bilimkurgu: ['planet', 'gear', 'star', 'eye', 'compass', 'flame'],
  murim: ['plum', 'plum', 'sword', 'mountain', 'lotus', 'swords', 'moon'],
  onepiece: ['anchor', 'wave', 'compass', 'bird', 'sun', 'jolly'],
  dragonball: ['orb', 'orb', 'flame', 'star', 'mountain', 'sun'],
  jojo: ['star', 'eye', 'moon', 'key', 'crown', 'flame'],
  senaryo: ['eye', 'star', 'scroll', 'crown', 'swords', 'key'],
  cyberpunk: ['eye', 'gear', 'skull', 'flame', 'planet']
};
const ICON_KEY = [
  [/korsan|kurukafa/, 'jolly'], [/kapsül|ejder topu|fasulye/, 'orb'], [/erik/, 'plum'], [/çapa|tersane|seyir|liman|martı/, 'anchor'], [/siber|klinik|netrunner/, 'eye'],
  [/silah|kılıç|mızrak/, 'sword'], [/zırh|kalkan/, 'shield'], [/simya|hap|iksir|cadı ot/, 'flask'], [/büyü|yıldız|tılsım/, 'star'], [/antika|anahtar/, 'key'],
  [/kemik|ölü|mezar|kafatası|tabut/, 'skull'], [/genel|erzak|sandık/, 'chest'], [/müzayede|kantar|terazi|hazine|altın|para/, 'coin'], [/ot|çay|bahçe/, 'leaf'],
  [/canavar|kurt|ayı|tilki|kaplan|kedi/, 'paw'], [/parça|tersane|tamir|vida|devre|hurda/, 'gear'], [/implant|kara borsa|göz/, 'eye'], [/kutsal/, 'sun'],
  [/kuzgun|turna|kaz|baykuş|anka|grifon|yarasa|kuş/, 'bird'], [/ejder|ateş|alev|reaktör/, 'flame'], [/ay\b|mum|gece/, 'moon'], [/lotus|şeftali/, 'lotus'],
  [/balina|sazan|çapa|liman|deniz/, 'wave'], [/nebula|yörünge|kuyruklu|boşluk|delik/, 'planet'], [/örs|demir/, 'anvil'], [/dev|kale|kule/, 'tower'], [/şövalye|kral|taç/, 'crown']
];
function iconFor(text, def) { const t = low(text); for (const [re, ic] of ICON_KEY) if (re.test(t)) return ic; return def; }
function place(ic, c, b, x, y, size) { const k = size / 40; return `<g transform="translate(${n1(x - size / 2)} ${n1(y - size / 2)}) scale(${n1(k * 100) / 100})">${(IC[ic] || IC.star)(c, b)}</g>`; }

/* Arma (yerleşim), tabela (han/dükkân), madalyon (diğerleri) */
function emblem(seed, rec, tone) {
  const r = rng(seed); const p = a => a[Math.floor(r() * a.length)];
  const kind = (window.NPCGEN && window.NPCGEN.TYPES[rec.type] || {}).art || 'arma';
  const id = 'e' + (seed >>> 0).toString(36) + '_';
  const f = rec.f || {};
  let s = backdrop(id, tone, r);
  const acc = (BG[tone] || BG.klasik)[2];
  const st = sty(tone);
  if (kind === 'arma' && tone === 'onepiece' && r() < .45) {
    const fc = p(['#141214', '#141214', '#7a1414']);
    s += `<path d="M22 12 V92" stroke="#6a4a2a" stroke-width="2.4" stroke-linecap="round"/><path d="M23 14 Q44 8 60 14 T88 14 V62 Q72 56 58 62 T23 62Z" fill="${fc}" stroke="#000" stroke-opacity=".3"/>`;
    s += place(p(['jolly', 'jolly', 'skull']), '#f4f0e6', fc, 55, 38, 34);
  } else if (kind === 'arma') {
    const metalFirst = r() < .5; const m = p(METAL), c = p(COLR);
    const fieldC = metalFirst ? m : c, divC = metalFirst ? c : m;
    let shape;
    if (st === 'dogu') shape = r() < .5 ? 'M50 14 A34 34 0 1 1 49.9 14Z' : 'M28 12 H72 V84 L50 72 L28 84Z';
    else if (st === 'bilimkurgu') shape = r() < .5 ? 'M50 12 L82 30 V66 L50 88 L18 66 V30Z' : 'M18 18 H82 L76 62 L50 88 L24 62Z';
    else shape = p(['M20 16 H80 V48 C80 72 64 84 50 92 C36 84 20 72 20 48Z', 'M22 16 H78 V54 A28 30 0 0 1 22 54Z', 'M20 16 H80 V60 Q80 80 50 92 Q20 80 20 60Z']);
    const div = p(['plain', 'pale', 'fess', 'bend', 'chevron', 'quarter', 'bordure']);
    s += `<defs><clipPath id="${id}sh"><path d="${shape}"/></clipPath><linearGradient id="${id}gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>`;
    s += `<path d="${shape}" fill="#000" opacity=".35" transform="translate(1.5 2.5)"/>`;
    s += `<g clip-path="url(#${id}sh)"><rect width="100" height="100" fill="${fieldC}"/>`;
    if (div === 'pale') s += `<rect x="50" width="50" height="100" fill="${divC}"/>`;
    if (div === 'fess') s += `<rect y="50" width="100" height="50" fill="${divC}"/>`;
    if (div === 'bend') s += `<path d="M0 0 H24 L100 76 V100 H76 L0 24Z" fill="${divC}"/>`;
    if (div === 'chevron') s += `<path d="M0 80 L50 40 L100 80 V96 L50 56 L0 96Z" fill="${divC}"/>`;
    if (div === 'quarter') s += `<rect x="50" width="50" height="50" fill="${divC}"/><rect y="50" width="50" height="50" fill="${divC}"/>`;
    s += `<rect width="100" height="100" fill="url(#${id}gl)"/></g>`;
    s += `<path d="${shape}" fill="none" stroke="${div === 'bordure' ? divC : shade(METAL[0], -.25)}" stroke-width="${div === 'bordure' ? 5 : 2}"/>`;
    const ic = p(ARMA_IC[tone] || ARMA_IC.klasik);
    const chargeC = ['pale', 'quarter', 'bend'].includes(div) ? (fieldC === '#262428' ? METAL[1] : '#1c1a1e') : divC === fieldC ? '#1c1a1e' : divC;
    const cc = div === 'plain' || div === 'bordure' ? (metalFirst ? c : m) : chargeC;
    s += `<g filter="none">${place(ic, cc, fieldC, 50, div === 'chevron' ? 34 : 48, div === 'chevron' ? 22 : 30)}</g>`;
    if (div === 'chevron') s += place(ic, cc, fieldC, 50, 74, 12);
  } else if (kind === 'tabela') {
    const text = (f.ad || '') + ' ' + (f.tur || '');
    const ic = iconFor(text, rec.type === 'han' ? 'mug' : 'coin');
    if (st === 'bilimkurgu') {
      const neon = p(['#4fd8ff', '#ff4fa0', '#a0ff6a', '#ffd24f']);
      s += `<rect x="16" y="24" width="68" height="52" rx="10" fill="#0a1018" stroke="${neon}" stroke-width="2"/><rect x="16" y="24" width="68" height="52" rx="10" fill="none" stroke="${neon}" stroke-width="6" opacity=".18"/>`;
      s += `<g opacity=".25">${place(ic, neon, '#0a1018', 50, 50, 40)}</g>${place(ic, neon, '#0a1018', 50, 50, 32)}`;
      s += `<path d="M30 24 V12 M70 24 V12" stroke="#4a5868" stroke-width="2"/>`;
    } else if (st === 'dogu') {
      const bc = p(['#8a1e1e', '#1e3a34', '#2a1e3a']);
      s += `<path d="M24 12 H76" stroke="#3a2a1a" stroke-width="3" stroke-linecap="round"/><path d="M34 12 V18 M66 12 V18" stroke="#c8a060" stroke-width="1.2"/>`;
      s += `<rect x="30" y="18" width="40" height="70" rx="3" fill="${bc}" stroke="#d8b060" stroke-width="2.2"/><rect x="34" y="22" width="32" height="62" rx="2" fill="none" stroke="#d8b060" stroke-width=".7"/>`;
      s += place(ic, '#e8c870', bc, 50, 44, 22) + `<path d="M40 66 H60 M42 72 H58 M44 78 H56" stroke="#e8c870" stroke-width="1.6" opacity=".6"/>`;
    } else {
      const wood = st === 'karanlik' ? '#3a2a22' : p(['#7a4a2a', '#8a5a32', '#6a3e22']);
      const shape = p(['rect', 'oval', 'shield']);
      s += `<path d="M10 14 H72 M14 14 L22 22" stroke="#2a2420" stroke-width="3" stroke-linecap="round"/><path d="M30 14 V26 M70 14 V26" stroke="#8a8478" stroke-width="1.2" stroke-dasharray="2 1.5"/>`;
      s += `<defs><linearGradient id="${id}wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(wood, .15)}"/><stop offset="1" stop-color="${shade(wood, -.3)}"/></linearGradient></defs>`;
      const board = shape === 'oval' ? `<ellipse cx="50" cy="54" rx="34" ry="28" fill="url(#${id}wd)" stroke="${shade(wood, -.5)}" stroke-width="2"/>` : shape === 'shield' ? `<path d="M18 26 H82 V54 C82 72 66 82 50 88 C34 82 18 72 18 54Z" fill="url(#${id}wd)" stroke="${shade(wood, -.5)}" stroke-width="2"/>` : `<rect x="16" y="26" width="68" height="54" rx="5" fill="url(#${id}wd)" stroke="${shade(wood, -.5)}" stroke-width="2"/>`;
      s += board;
      for (let i = 0; i < 5; i++) s += `<path d="M${22 + r() * 10} ${n1(34 + i * 9 + r() * 3)} q${n1(14 + r() * 10)} ${n1(r() * 2 - 1)} ${n1(30 + r() * 20)} 0" stroke="${shade(wood, -.35)}" stroke-width=".5" fill="none" opacity=".7"/>`;
      s += place(ic, st === 'karanlik' ? '#c8b8a0' : '#f0d488', shade(wood, -.2), 50, 53, 30);
    }
  } else {
    const ic = (window.NPCGEN.TYPES[rec.type] || {}).icon || 'star';
    s += `<circle cx="50" cy="50" r="34" fill="${shade((BG[tone] || BG.klasik)[1], .12)}" stroke="${acc}" stroke-width="2"/><circle cx="50" cy="50" r="29" fill="none" stroke="${acc}" stroke-width=".7" stroke-dasharray="2 2.5" opacity=".7"/>`;
    for (let i = 0; i < 8; i++) s += `<circle cx="${n1(50 + 38.5 * Math.cos(i * .785))}" cy="${n1(50 + 38.5 * Math.sin(i * .785))}" r="1.5" fill="${acc}" opacity=".7"/>`;
    s += place(rec.type === 'olay' && /savaş/i.test(f.tur || '') ? 'swords' : ic, acc, shade((BG[tone] || BG.klasik)[1], .12), 50, 50, 34);
  }
  s += `<rect x="1" y="1" width="98" height="98" rx="12" fill="none" stroke="${acc}" stroke-opacity=".35" stroke-width="1.2"/>`;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Arma">${s}</svg>`;
}

function art(rec) {
  const tone = rec.tone || 'klasik';
  return rec.type === 'npc' ? portrait(rec.seed || 1, rec.f, tone) : emblem(rec.seed || 1, rec, tone);
}
function brand() {
  return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--accent2)"/></linearGradient></defs><path d="M20 2 L35 10 V24 C35 31 28 36 20 38 C12 36 5 31 5 24 V10Z" fill="url(#bm)"/><path d="M20 6 L31 12 V23 C31 28.5 26 32.5 20 34 C14 32.5 9 28.5 9 23 V12Z" fill="var(--bg)"/><circle cx="20" cy="17" r="5" fill="url(#bm)"/><path d="M11 30 C12 24 16 22.5 20 22.5 C24 22.5 28 24 29 30 C26 32.5 23 33.5 20 34 C17 33.5 14 32.5 11 30Z" fill="url(#bm)"/></svg>`;
}
window.NPCART = { art, portrait, emblem, brand, IC, place };
})();
