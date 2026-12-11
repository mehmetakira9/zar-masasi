/* NPC ve Dünya Üretici — üreticiler.
   Her tür (npc, yer, han...) sıralı alanlardan oluşur; her alanın kendi üretici fonksiyonu vardır.
   Böylece "kilitle ve yeniden üret" alan alan çalışır. */
(function () {
const D = window.NPCDATA, L = D.L;
const R = () => Math.random();
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = a => a[Math.floor(R() * a.length)];
const wpick = a => { const t = a.reduce((s, x) => s + (x.w || 1), 0); let r = R() * t; for (const x of a) { r -= (x.w || 1); if (r < 0) return x; } return a[a.length - 1]; };
const pickN = (a, n) => { const c = a.slice(); const out = []; while (c.length && out.length < n) out.push(c.splice(Math.floor(R() * c.length), 1)[0]); return out; };
const T = tone => D[tone] || D.klasik;
// Evrene özel havuz iki kat ağırlıkla + ortak havuz
const pool = (tone, k) => { const t = T(tone)[k] || [], o = D.ORTAK[k] || []; return t.concat(t, o); };
const fmt = n => n.toLocaleString('tr-TR');
const cap = s => s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) : s;
const trLow = s => String(s || '').toLocaleLowerCase('tr');
// Türkçe tamlayan eki: Bram'ın, Elif'in, Mira'nın, Orkun'un, Gül'ün
function genitive(n) {
  const w = trLow(n).replace(/[^a-zçğıöşü]/g, ''); const v = (w.match(/[aeıioöuü]/g) || ['a']).pop();
  const suf = { a: 'ın', ı: 'ın', e: 'in', i: 'in', o: 'un', u: 'un', ö: 'ün', ü: 'ün' }[v];
  return n + "'" + (/[aeıioöuü]$/.test(w) ? 'n' : '') + suf;
}

function name(tone, irk, cins) {
  const t = T(tone);
  cins = cins === 'Kadın' ? 'Kadın' : (cins === 'Erkek' ? 'Erkek' : pick(D.ORTAK.cinsiyet));
  const rk = t.irkAd && Object.keys(t.irkAd).find(k => irk && irk.startsWith(k));
  if (rk && R() < .75) {
    let n = pick(t.irkAd[rk]);
    if (R() < .35 && !/["\d]/.test(n)) n += ' ' + (R() < .6 ? pick(t.soyad) : '"' + pick(t.lakap) + '"');
    return n;
  }
  const g = t.ad[cins] || t.ad.Erkek;
  if (t.soyadOnce) { // Kore: Kim Ji-ho
    let n = pick(t.soyad) + ' ' + pick(g);
    if (R() < .2) n += ' "' + pick(t.lakap) + '"';
    return n;
  }
  if (t.heceAd) { // Doğu: soyad + 1-2 heceli ad (Lin Xuelan)
    let given = pick(g); if (R() < .55) given += trLow(pick(g));
    let n = pick(t.soyad) + ' ' + given;
    if (R() < .18) n += ' "' + pick(t.lakap) + '"';
    return n;
  }
  let n = pick(g); const r = R();
  if (r < .55) n += ' ' + pick(t.soyad); else if (r < .75) n += ' "' + pick(t.lakap) + '"';
  return n;
}
const shortName = tone => { const t = T(tone); const g = t.ad[pick(D.ORTAK.cinsiyet)]; return t.heceAd || t.soyadOnce ? pick(t.soyad) + ' ' + pick(g) : pick(g) + (R() < .4 ? ' ' + pick(t.soyad) : ''); };
// {a~b~c} → birini seç
const choose = s => String(s).replace(/\{([^{}]*~[^{}]*)\}/g, (_, x) => pick(x.split('~')));
// Fiyatı okunur yuvarla: 12.345 → 12.300
const roundNice = n => n >= 10000 ? Math.round(n / 1000) * 1000 : n >= 1000 ? Math.round(n / 100) * 100 : n >= 100 ? Math.round(n / 10) * 10 : n;
function placeName(tone) {
  const t = T(tone); const on = pick(t.yerOn), son = pick(t.yerSon);
  if (t.yerNumara && R() < .45) return on + '-' + ri(2, 99) + ' ' + son;
  return t.yerSonTam ? on + ' ' + son : on + son;
}
function price(tone, lvl) {
  const t = T(tone), p = t.para;
  if (t.fiyat) { const a = t.fiyat.a[Math.min(2, lvl)]; return fmt(roundNice(ri(a[0], a[1]))) + ' ' + t.fiyat.birim; }
  if (tone === 'bilimkurgu') return lvl === 0 ? ri(3, 25) + ' kredi' : lvl === 1 ? ri(30, 400) + ' kredi' : ri(1, 9) + '.' + ri(1, 9) + '00 kredi';
  return lvl === 0 ? ri(2, 9) + ' ' + p[0] : lvl === 1 ? ri(1, 8) + ' ' + p[1] : ri(1, 5) + ' ' + p[2];
}
function fill(s, tone) {
  return choose(String(s).replace(/\{n:(\d+)-(\d+)\}/g, (_, a, b) => fmt(ri(+a, +b)))).replace(/\{ad\}/g, () => shortName(tone)).replace(/\{yer\}/g, () => placeName(tone))
    .replace(/\{yaratik\}/g, () => pick(T(tone).yaratik)).replace(/\{sifat\}/g, () => pick(T(tone).hanSifat));
}
function miniNpc(tone) {
  const t = T(tone); const irk = wpick(t.irk).ad;
  return shortName(tone) + ' (' + irk + ', ' + trLow(pick(D.ORTAK.sifat)) + ')';
}
const HAN_ATM = {
  klasik: L('Şöminede çıtırdayan ateş, duman altı tavan|Uzun ahşap masalar, bira kokusu ve kahkahalar|Loş ve sessiz, köşelerde fısıltılar|Bir ozan lavta çalıyor, kalabalık eşlik ediyor|Temiz ve ferah, pencerelerde çiçekler|Tavandan sarkan av hayvanı postları|Yerde talaş, duvarlarda eski kalkanlar'),
  karanlik: L('Tek bir şömine, gerisi karanlık|Kimse yüksek sesle konuşmuyor|Duvarlarda kurt postları ve muskalar|Bira ekşi, ışık zayıf, bakışlar sert|Yağmur damı dövüyor, kapı hep gıcırdıyor|Köşede biri durmadan dua ediyor'),
  dogu: L('Kâğıt fenerler ve tütsü kokusu|Bambu perdelerin ardında sessiz masalar|Ortada çay töreni yapılan alçak bir sahne|Balkondan dağ manzarası, şelale sesi|Kalabalık, gürültülü, zarlar şakırdıyor|Bir guzheng ezgisi her şeyin üstünde'),
  bilimkurgu: L('Neon ışıklar ve bas ağırlıklı müzik|Holo-reklamlar duvarlarda kayıyor|Penceresiz, havalandırma uğulduyor|Sıfır yerçekimi bölümünde yüzen bardaklar|Robot garsonlar masalar arasında süzülüyor|Kırık ekranlar ve yanıp sönen tabelalar'),
  murim: L('Kırmızı fenerler, kalabalık masalar, şarap kokusu|İkinci katta kılıçlı adamlar sessizce izliyor|Masalar sık sık kırılıyor; hancı hesabı yazıyor|Erik çiçekli avluya açılan sakin bir köşk|Dilenciler kapıda, ustalar içeride'),
  onepiece: L('Fıçılar masa olmuş, herkes şarkı söylüyor|Duvarlar ödül posterleriyle kaplı|Tavandan balık ağları ve gemi fenerleri sarkıyor|İskeleye bakan açık teras, martılar tepede|Kavga çıkacak gibi gergin, herkes kılıcının yanında'),
  dragonball: L('Tabaklar tavana kadar yığılmış|Televizyonda turnuva yayını, herkes bağırıyor|Sakin bir dağ lokantası, şelale sesi|Kapsül evden bozma tuhaf bir bina'),
  jojo: L('Fazla sakin, fazla temiz; bir şeyler yanlış|Pencerelerden güneş, masalarda taze domates|Arka planda dramatik bir gitar solosu çalıyor|Herkes aynı anda size dönüp bakıyor (ゴゴゴ)'),
  senaryo: L('Metro peronundan bozma, loş ve tedirgin|Gökte asılı bir sistem penceresi her şeyi aydınlatıyor|Kalabalık ama kimse kimseye güvenmiyor|Masalar barikat malzemesinden'),
  cyberpunk: L('Neon, sigara dumanı ve bas ağırlıklı müzik|Holo-dansçılar ve krom kollu fedailer|Penceresiz bir bodrum, kablolar tavandan sarkıyor|Yağmurlu sokağa bakan ramen tezgâhı')
};
const GANIMET_BASLIK = {
  onepiece: L('Korsan hazinesi|Batık gemi sandığı|Deniz Kuvvetleri kasası|Ödül avcısının kesesi|Kayalık mağaradaki sandık'),
  murim: L('Tarikat hazine odası|Ölmüş bir ustanın mağarası|Haydut zulası|Eskort kafilesinin yükü|Gizli el yazması sandığı'),
  dragonball: L('Kapsül kutusu|Uzay kapsülü enkazı|Kızıl Kurdele deposu|Turnuva ödülü|Haydut kampı'),
  jojo: L('Mafya kasası|Konağın gizli odası|Kumarhane kasası|Bir Stand kullanıcısının sandığı'),
  senaryo: L('Senaryo ödülü|Bonus kutu|Dokkaebi hediye paketi|Hayatta kalanların zulası|Canavar leşi'),
  cyberpunk: L('Kurumsal kasa|Çete zulası|Ölü solonun çantası|Veri kasası|Kara pazar sevkiyatı')
};
const GANIMET_EK = {
  onepiece: L('Rom şişesi|Salyangoz telefon|Deniz haritası|Kayıt pusulası'),
  murim: L('Panzehir hapı|İç yara merhemi|Tarikat nişanı|Mühürlü mektup'),
  dragonball: L('Şifalı fasulye|Boş kapsül|Bozuk scouter|Ejder topu radarı parçası'),
  jojo: L('Tuhaf bir ok ucu|Polaroid fotoğraf|Mafya rozeti|İtalyanca bir not'),
  senaryo: L('Stat iksiri|Tek kullanımlık beceri parşömeni|Coin kesesi|Hazır ramen'),
  cyberpunk: L('Stim enjektörü|Veri çipi|Sahte kimlik|EMP bombası'),
  bilimkurgu: L('Medikit|Enerji hücresi|Şifreli veri çubuğu|Kırık drone')
};

/* ---------------- Türler ---------------- */
const TYPES = {
  npc: {
    ad: 'NPC', ic: '🧑', title: 'ad', art: 'portre',
    sub: f => [f.irk, f.meslek].filter(Boolean).join(' · '),
    fields: [
      { k: 'ad', l: 'Ad' }, { k: 'cinsiyet', l: 'Cinsiyet' }, { k: 'irk', l: 'Irk' }, { k: 'meslek', l: 'Meslek' }, { k: 'guc', l: 'Güç / yetenek' }, { k: 'yas', l: 'Yaş' },
      { k: 'gorunus', l: 'Görünüş' }, { k: 'kisilik', l: 'Kişilik' }, { k: 'konusma', l: 'Konuşma / ses' }, { k: 'tavir', l: 'Partiye tavrı' },
      { k: 'istek', l: 'İstek' }, { k: 'korku', l: 'Korku' }, { k: 'sir', l: 'Sır', dm: 1 }, { k: 'kanca', l: 'Macera kancası' }
    ],
    opts: [
      { k: 'irk', l: 'Irk', ch: tone => T(tone).irk.map(x => x.ad) },
      { k: 'cins', l: 'Cinsiyet', ch: () => ['Kadın', 'Erkek'] }
    ],
    gen: {
      cinsiyet: c => c.opt.cins || pick(D.ORTAK.cinsiyet),
      irk: c => c.opt.irk || wpick(T(c.tone).irk).ad,
      ad: c => name(c.tone, c.f.irk, c.f.cinsiyet),
      meslek: c => { const t = T(c.tone); let m = pick(t.meslek); if (t.kademe) { const k = pick(t.kademe); m += ' · ' + (k.startsWith('Ölümlü') ? 'Ölümlü' : (t.kademeFmt || '{k} kademesi').replace('{k}', fill(k, c.tone))); } return m; },
      guc: c => cap(fill(pick(pool(c.tone, 'guc')), c.tone)),
      yas: c => {
        const grp = wpick(D.ORTAK.yaslar.map((x, i) => Object.assign({ w: [2, 4, 3, 2, 1][i] }, x)));
        const r = T(c.tone).irk.find(x => x.ad === c.f.irk); const om = r ? r.omur : 1;
        return grp.ad + ' (' + Math.round(ri(grp.min, grp.max) * om) + ')';
      },
      gorunus: c => { const o = pickN(pool(c.tone, 'ozellik'), R() < .35 ? 2 : 1); return pick(D.ORTAK.yapi) + '. ' + o.join('. ') + '.'; },
      kisilik: c => { const s = pickN(D.ORTAK.sifat, 2); return s[0] + ' ve ' + trLow(s[1]) + '. ' + pick(D.ORTAK.huy) + '.'; },
      konusma: c => pick(pool(c.tone, 'konusma')),
      tavir: c => pick(D.ORTAK.tavir),
      istek: c => pick(pool(c.tone, 'istek')),
      korku: c => pick(pool(c.tone, 'korku')),
      sir: c => pick(pool(c.tone, 'sir')),
      kanca: c => pick(pool(c.tone, 'kanca'))
    }
  },
  yer: {
    ad: 'Yerleşim', ic: '🏘️', title: 'ad', art: 'arma',
    sub: f => f.tur || '',
    fields: [
      { k: 'ad', l: 'Ad' }, { k: 'tur', l: 'Büyüklük' }, { k: 'yonetim', l: 'Kim yönetiyor?' }, { k: 'ozellik', l: 'Ünlü olduğu şey' },
      { k: 'sorun', l: 'Şu anki sorun' }, { k: 'atmosfer', l: 'Atmosfer' }, { k: 'yerler', l: 'Önemli yerler', list: 1 },
      { k: 'kisiler', l: 'Önemli kişiler', list: 1 }, { k: 'soylenti', l: 'Söylenti' }, { k: 'sir', l: 'Gizli gerçek', dm: 1 }
    ],
    opts: [{ k: 'boy', l: 'Büyüklük', ch: tone => T(tone).yerTur.map(x => x.ad) }],
    gen: {
      ad: c => placeName(c.tone),
      tur: c => { const ts = T(c.tone).yerTur; const t = ts.find(x => x.ad === c.opt.boy) || pick(ts); const n = ri(t.min, t.max); return t.ad + ' · ' + (n ? fmt(n) + ' nüfus' : 'neredeyse boş'); },
      yonetim: c => pick(T(c.tone).yonetim),
      ozellik: c => pick(T(c.tone).yerOzellik),
      sorun: c => pick(T(c.tone).yerSorun),
      atmosfer: c => pick(T(c.tone).yerAtmosfer),
      yerler: c => pickN(T(c.tone).yerYerler, ri(3, 4)),
      kisiler: c => Array.from({ length: ri(2, 3) }, () => { const t = T(c.tone); return shortName(c.tone) + ' — ' + trLow(pick(t.meslek)) + ', ' + trLow(pick(D.ORTAK.sifat)); }),
      soylenti: c => fill(pick(D.soylenti.ORTAK.concat(D.soylenti[c.tone] || [])), c.tone),
      sir: c => pick(T(c.tone).yerSir)
    }
  },
  han: {
    ad: 'Han / meyhane', ic: '🍺', title: 'ad', art: 'tabela',
    sub: f => f.sahibi ? 'Sahibi: ' + String(f.sahibi).split(' (')[0] : '',
    fields: [
      { k: 'ad', l: 'Ad' }, { k: 'sahibi', l: 'Sahibi' }, { k: 'atmosfer', l: 'Atmosfer' }, { k: 'menu', l: 'Menü', list: 1 },
      { k: 'icecek', l: 'İçecekler', list: 1 }, { k: 'oda', l: 'Odalar', list: 1 }, { k: 'mudavim', l: 'Müdavimler', list: 1 },
      { k: 'olay', l: 'Bu gece' }, { k: 'sir', l: 'Hanın sırrı', dm: 1 }
    ],
    opts: [],
    gen: {
      ad: c => { const t = T(c.tone); const r = R(); const tur = pick(t.hanTur);
        if (r < .15) return pick(t.hanIsim) + ' ile ' + pick(t.hanIsim) + ' ' + tur;
        return pick(t.hanSifat) + ' ' + pick(t.hanIsim) + ' ' + tur; },
      sahibi: c => { const t = T(c.tone); const irk = wpick(t.irk).ad; return name(c.tone, irk) + ' (' + irk + ', ' + trLow(pick(D.ORTAK.sifat)) + '). ' + pick(D.ORTAK.huy) + '.'; },
      atmosfer: c => pick(T(c.tone).hanAtm || HAN_ATM[c.tone] || HAN_ATM[T(c.tone).base] || HAN_ATM.klasik),
      menu: c => pickN(T(c.tone).yemek, 4).map((x, i) => x + ' — ' + price(c.tone, i === 3 && R() < .5 ? 1 : 0)),
      icecek: c => pickN(T(c.tone).icecek, 3).map(x => x + ' — ' + price(c.tone, /pahalı|efsanevi|yüz yıllık/i.test(x) ? 1 : 0)),
      oda: c => pickN(T(c.tone).oda, 2).map((x, i) => x + ' — ' + price(c.tone, i ? 1 : 0) + ' / gece'),
      mudavim: c => pickN(T(c.tone).mudavim, 3).map(x => shortName(c.tone) + ': ' + x),
      olay: c => pick(T(c.tone).hanOlay),
      sir: c => pick(T(c.tone).hanSir)
    }
  },
  dukkan: {
    ad: 'Dükkân', ic: '🛒', title: 'ad', art: 'tabela',
    sub: f => f.tur || '',
    fields: [
      { k: 'ad', l: 'Ad' }, { k: 'tur', l: 'Tür' }, { k: 'sahibi', l: 'Sahibi' }, { k: 'tuhaf', l: 'Tuhaflığı' },
      { k: 'pazarlik', l: 'Pazarlık' }, { k: 'mallar', l: 'Satılanlar', list: 1 }, { k: 'sir', l: 'Sır', dm: 1 }
    ],
    opts: [{ k: 'tur', l: 'Tür', ch: tone => Object.keys(T(tone).dukkan) }],
    gen: {
      tur: c => c.opt.tur && T(c.tone).dukkan[c.opt.tur] ? c.opt.tur : pick(Object.keys(T(c.tone).dukkan)),
      ad: c => { const t = T(c.tone); const nm = () => pick(t.ad[pick(D.ORTAK.cinsiyet)]);
        const da = Array.isArray(t.dukkanAd) ? t.dukkanAd : (t.dukkanAd[c.f.tur] || [].concat(...Object.values(t.dukkanAd)));
        return choose(pick(da)).replace('{tur}', c.f.tur || 'Ticaret').replace(/\{adin\}/g, () => genitive(nm())).replace(/\{ad\}/g, nm).replace('{sifat}', pick(t.hanSifat)); },
      sahibi: c => miniNpc(c.tone) + '. ' + pick(D.ORTAK.huy) + '.',
      tuhaf: c => pick(D.dukkanTuhaf),
      pazarlik: c => pick(D.pazarlik),
      mallar: c => { const list = T(c.tone).dukkan[c.f.tur] || pick(Object.values(T(c.tone).dukkan));
        return pickN(list, Math.min(list.length, ri(4, 6))).map(x => { const n = /nadir|sipariş|efsane|çok nadir|pahalı|yasa dışı/i.test(x) ? 2 : R() < .3 ? 0 : 1; return x + ' — ' + price(c.tone, n); }); },
      sir: c => pick(D.ORTAK.sir.concat(T(c.tone).sir))
    }
  },
  soylenti: {
    ad: 'Söylenti tablosu', ic: '🗣️', title: 'baslik', art: 'madalyon', icon: 'scroll',
    sub: f => (f.liste || []).length ? 'd' + (f.liste || []).length + ' tablosu' : '',
    fields: [
      { k: 'baslik', l: 'Başlık' }, { k: 'liste', l: 'Söylentiler', list: 1, table: 1 }, { k: 'gercek', l: 'Gerçekler ve kaynak', list: 1, dm: 1, pair: 'liste' }
    ],
    opts: [{ k: 'zar', l: 'Zar', ch: () => ['d6', 'd8', 'd10', 'd12', 'd20'], def: 'd6' }],
    gen: {
      baslik: c => placeName(c.tone) + ' söylentileri',
      liste: c => { const n = parseInt(String(c.opt.zar || 'd6').slice(1), 10) || 6;
        return pickN(D.soylenti.ORTAK.concat(D.soylenti[c.tone] || [], D.soylenti[c.tone] || []), n).map(x => fill(x, c.tone)); },
      gercek: c => (c.f.liste || []).map(() => pick(D.ORTAK.dogruluk) + ' — ' + pick(D.soylentiKaynak))
    }
  },
  ganimet: {
    ad: 'Ganimet', ic: '💰', title: 'baslik', art: 'madalyon', icon: 'chest',
    sub: f => f.kademe || '',
    fields: [
      { k: 'baslik', l: 'Başlık' }, { k: 'kademe', l: 'Kademe' }, { k: 'para', l: 'Para' }, { k: 'taslar', l: 'Değerli taşlar', list: 1 },
      { k: 'sanat', l: 'Sanat eserleri', list: 1 }, { k: 'esyalar', l: 'Büyülü / özel eşyalar', list: 1 }
    ],
    opts: [{ k: 'kademe', l: 'Kademe', ch: () => D.ganimetKademe.map(x => x.ad) }],
    gen: {
      kademe: c => (D.ganimetKademe.find(x => x.ad === c.opt.kademe) || pick(D.ganimetKademe)).ad,
      baslik: c => (T(c.tone).ganBaslik || GANIMET_BASLIK[c.tone]) ? pick(T(c.tone).ganBaslik || GANIMET_BASLIK[c.tone]) : pick(L('Hazine sandığı|Ejderin kalıntıları|Kayıp kervanın yükü|Haydut zulası|Unutulmuş mezar|Düşmüş maceracının çantası|Gizli bölme|Tapınak hazinesi|Batık gemi sandığı')),
      para: c => { const k = D.ganimetKademe.find(x => x.ad === c.f.kademe) || D.ganimetKademe[0]; const t = T(c.tone);
        const a = ri(k.para[0], k.para[1]);
        if (t.paraBirim) return fmt(roundNice(a * t.paraBirim.k)) + ' ' + t.paraBirim.ad;
        if (c.tone === 'bilimkurgu') return fmt(a * 10) + ' kredi';
        if ((c.tone === 'dogu' || T(c.tone).base === 'dogu')) return fmt(Math.max(1, Math.round(a / 10))) + ' ruh taşı, ' + fmt(a) + ' gümüş tael';
        return fmt(a) + ' altın, ' + fmt(ri(k.para[0], k.para[1]) * 3) + ' gümüş' + (R() < .4 ? ', ' + fmt(ri(20, 400)) + ' bakır' : ''); },
      taslar: c => { const k = D.ganimetKademe.find(x => x.ad === c.f.kademe) || D.ganimetKademe[0]; const n = ri(k.tas[0], k.tas[1]);
        const idx = D.ganimetKademe.indexOf(k); const val = [10, 50, 100, 500, 1000];
        const pb = T(c.tone).paraBirim;
        const unit = pb ? ' ' + pb.ad : c.tone === 'bilimkurgu' ? ' kredi' : (c.tone === 'dogu' || T(c.tone).base === 'dogu') ? ' ruh taşı' : ' altın';
        return Array.from({ length: n }, () => { const v = val[Math.min(4, idx + ri(0, 1))] * (pb ? pb.k : c.tone === 'bilimkurgu' ? 10 : 1) / (!pb && (c.tone === 'dogu' || T(c.tone).base === 'dogu') ? 10 : 1);
          return ri(1, 3) + ' × ' + pick(T(c.tone).tas) + ' (tanesi ' + fmt(v) + unit + ')'; }); },
      sanat: c => { const k = D.ganimetKademe.find(x => x.ad === c.f.kademe) || D.ganimetKademe[0]; return pickN(T(c.tone).ganimetSanat, ri(k.sanat[0], k.sanat[1])); },
      esyalar: c => { const k = D.ganimetKademe.find(x => x.ad === c.f.kademe) || D.ganimetKademe[0]; const t = T(c.tone);
        const out = Array.from({ length: ri(k.esya[0], k.esya[1]) }, () => {
          const tot = k.nad.reduce((a, b) => a + b, 0); let r = R() * tot, n = 0; for (; n < 5; n++) { r -= k.nad[n]; if (r < 0) break; } n = Math.min(4, n);
          return pick(D.esyaSifat) + ' ' + pick(t.ganimetEsya) + ' [' + D.ORTAK.nadirlik[n] + '] — ' + pick(D.esyaEtki[n]) + (R() < .6 ? '. Huyu: ' + trLow(pick(D.esyaHuy)) : '') + '.'; });
        if (t.ozelGanimet && R() < .7) out.push(choose(pick(t.ozelGanimet)) + ' — ' + price(c.tone, 1 + (R() < .3 ? 1 : 0)) + ' değerinde');
        if (R() < .5) out.push(pick(T(c.tone).ganEk || GANIMET_EK[c.tone] || L('İyileştirme iksiri|Büyü parşömeni|Bir harita parçası|Mühürlü bir mektup|Kırık bir anahtar|Gizemli bir zar')) + (R() < .5 ? ' ×' + ri(2, 3) : ''));
        return out; }
    }
  },
  olay: {
    ad: 'Olay / karşılaşma', ic: '⚔️', title: 'olay', art: 'madalyon', icon: 'compass',
    sub: f => [f.ortam, f.tur, f.zorluk].filter(Boolean).join(' · '),
    fields: [
      { k: 'olay', l: 'Ne oluyor?' }, { k: 'ortam', l: 'Ortam' }, { k: 'tur', l: 'Tür' }, { k: 'zorluk', l: 'Zorluk' },
      { k: 'komplikasyon', l: 'Komplikasyon', dm: 1 }, { k: 'odul', l: 'Ödül / sonuç' }
    ],
    opts: [{ k: 'ortam', l: 'Ortam', ch: tone => T(tone).ortam }],
    gen: {
      ortam: c => c.opt.ortam && T(c.tone).olay[c.opt.ortam] ? c.opt.ortam : pick(T(c.tone).ortam),
      olay: c => { const t = T(c.tone); const list = t.olay[c.f.ortam] || pick(Object.values(t.olay)); return cap(fill(pick(list), c.tone)); },
      tur: c => /\{yaratik\}|saldır|baskın|pusu/i.test(c.f.olay || '') ? 'Savaş' : pick(D.olayTur),
      zorluk: c => pick(D.zorluk),
      komplikasyon: c => pick(D.komplikasyon),
      odul: c => pick(D.olayOdul)
    }
  }
};
// "Savaş" tespiti için olay metni doldurulmadan önce bakılamıyor; yaratık geçen olaylar zaten saldırı içerir.
TYPES.olay.gen.tur = c => /saldır|baskın|pusu|takip|çete|sürü|haydut|korsan|asker|robot|kurtadam|ghoul|zombi|trol|ogre|canavar|suikast|tetikçi|drone|android|kuşat|yolu kesiyor|basıyor/i.test(c.f.olay || '') ? pick(['Savaş', 'Savaş', 'Tehlike']) : pick(D.olayTur);

/* Bir kaydı (taslağı) üret. locks: kilitli alan adları kümesi */
function generate(type, tone, opt, prev, locks) {
  const def = TYPES[type]; const f = Object.assign({}, prev || {});
  const c = { tone, opt: opt || {}, f };
  for (const fd of def.fields) {
    if (locks && locks.has(fd.k) && f[fd.k] != null && f[fd.k] !== '') continue;
    f[fd.k] = def.gen[fd.k](c);
  }
  // ad alanı listede yoksa/sonda üretilmeliyse sıralama: npc'de irk/cinsiyet önce gelsin
  return f;
}
// npc'de 'ad' irk ve cinsiyetten sonra üretilmeli: alan sırası gösterim için, üretim sırası ayrı
TYPES.npc.order = ['cinsiyet', 'irk', 'ad', 'meslek', 'guc', 'yas', 'gorunus', 'kisilik', 'konusma', 'tavir', 'istek', 'korku', 'sir', 'kanca'];
TYPES.dukkan.order = ['tur', 'ad', 'sahibi', 'tuhaf', 'pazarlik', 'mallar', 'sir'];
TYPES.ganimet.order = ['kademe', 'baslik', 'para', 'taslar', 'sanat', 'esyalar'];
TYPES.olay.order = ['ortam', 'olay', 'tur', 'zorluk', 'komplikasyon', 'odul'];
function generateOrdered(type, tone, opt, prev, locks) {
  const def = TYPES[type]; const f = Object.assign({}, prev || {});
  const c = { tone, opt: opt || {}, f };
  const order = def.order || def.fields.map(x => x.k);
  for (const k of order) {
    if (locks && locks.has(k) && f[k] != null && f[k] !== '') continue;
    f[k] = def.gen[k](c);
  }
  return f;
}
function regenField(type, tone, opt, f, k) {
  const c = { tone, opt: opt || {}, f: Object.assign({}, f) };
  const v = TYPES[type].gen[k](c);
  const out = Object.assign({}, f, { [k]: v });
  // eşli alan (söylenti → gerçekler) uzunluğu uyumlu kalsın
  for (const fd of TYPES[type].fields) if (fd.pair === k) out[fd.k] = TYPES[type].gen[fd.k]({ tone, opt, f: out });
  return out;
}

/* ---------------- Evrene özel üreticiler (ozel.js) ---------------- */
const anahtar = s => trLow(s).replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/[^a-z0-9]/g, '');
function yaz(s, tone) { // iç içe {a~b} seçimleri bitene kadar çöz
  s = String(s);
  for (let i = 0; i < 6 && /\{/.test(s); i++) {
    const y = s.replace(/\{n:(\d+)-(\d+)\}/g, (_, a, b) => fmt(ri(+a, +b))).replace(/\{ad\}/g, () => shortName(tone)).replace(/\{yer\}/g, () => placeName(tone))
      .replace(/\{([^{}]*~[^{}]*)\}/g, (_, x) => pick(x.split('~'))).replace(/\{([^{}=~:]+)\}/g, '$1');
    if (y === s) break; s = y;
  }
  return s;
}
// '|' ile ayır ama { } içindeyken ayırma
function bol(s) { const o = []; let d = 0, b = ''; for (const ch of s) { if (ch === '{') d++; if (ch === '}') d--; if (ch === '|' && d === 0) { o.push(b); b = ''; } else b += ch; } o.push(b); return o.map(x => x.trim()).filter(Boolean); }
(function ozelKur() {
  let tones = [], yeni = [];
  for (let line of String(window.NPCOZEL || '').split('\n')) {
    line = line.trim(); if (!line) continue;
    if (line[0] === '@') { tones = line.slice(1).split(',').map(x => x.trim()); yeni = []; continue; }
    if (line[0] === '#') {
      const [id, ic, ad, icon] = line.slice(1).split('|').map(x => x.trim());
      yeni = tones.map(tone => { const t = { tone, ad, ic, icon: icon || 'star', art: 'madalyon', title: null, fields: [], opts: [], gen: {}, sub: () => '', sec: null }; TYPES[tone + '-' + id] = t; return t; });
      continue;
    }
    const i = line.indexOf(': '); const m = line.slice(0, i).match(/^([^!*+[\]]+)(?:\[([^\]]+)\])?(!)?(\*)?(?:\+(\d))?$/);
    if (i < 0 || !m) { console.warn('ozel.js satırı okunamadı:', line); continue; }
    const l = m[1].trim(), k = anahtar(l), havuz = bol(line.slice(i + 2));
    yeni.forEach(t => {
      let fd = t.fields.find(x => x.k === k);
      if (!fd) {
        fd = { k, l, _h: {} }; if (m[4]) fd.dm = 1; if (m[5]) { fd.list = 1; fd._n = +m[5]; }
        t.fields.push(fd); if (!t.title) t.title = k;
        if (m[3]) { t.sec = k; t.opts.push({ k, l, ch: () => havuz }); t.sub = f => String(f[k] || ''); }
        t.gen[k] = c => {
          if (t.sec === k && c.opt[k] && havuz.includes(c.opt[k])) return c.opt[k];
          const h = fd._h[c.f[t.sec]] || fd._h[''] || Object.values(fd._h)[0];
          return fd.list ? pickN(h, fd._n).map(x => yaz(x, c.tone)) : cap(yaz(pick(h), c.tone));
        };
      }
      fd._h[m[2] || ''] = havuz;
    });
  }
  Object.values(TYPES).filter(t => t.sec).forEach(t => { t.order = [t.sec].concat(t.fields.map(x => x.k).filter(k => k !== t.sec)); });
})();

window.NPCGEN = { TYPES, generate: generateOrdered, regenField, rnd: { ri, pick, pickN } };
})();
