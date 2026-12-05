/* Simya Bulmacası — oyun verisi
   Eksenler: s = Sıcaklık (+ ısıtıcı / − soğutucu), y = Yaşam (+ şifalı / − zehirli),
   c = Canlılık (+ uyarıcı / − yatıştırıcı), g = Görüş (+ ışıltılı / − gölgeli),
   k = Koruma (sertleştirici), r = Öz (büyülü), x = Kararsızlık (3 olursa patlar). */
'use strict';
const AX = ['s', 'y', 'c', 'g', 'k', 'r', 'x'];
const AXIS = {
  s: { ad: 'Sıcaklık', neg: 'Soğutucu', pos: 'Isıtıcı', negC: '#5cc8ff', posC: '#ff6a2b', negI: '❄', posI: '🔥' },
  y: { ad: 'Yaşam', neg: 'Zehirli', pos: 'Şifalı', negC: '#a35cff', posC: '#5ee07a', negI: '☠', posI: '✚' },
  c: { ad: 'Canlılık', neg: 'Yatıştırıcı', pos: 'Uyarıcı', negC: '#4fd1c5', posC: '#ffd23f', negI: '☾', posI: '⚡' },
  g: { ad: 'Görüş', neg: 'Gölgeli', pos: 'Işıltılı', negC: '#6b5b9a', posC: '#fff2c2', negI: '◐', posI: '☀' },
  k: { ad: 'Koruma', pos: 'Sertleştirici', posC: '#b8c0cf', posI: '⛨' },
  r: { ad: 'Öz', pos: 'Büyülü', posC: '#ea6bff', posI: '✦' },
  x: { ad: 'Kararsızlık', pos: 'Kararsız', posC: '#ff4d4d', posI: '⚠' }
};
function traitName(a, v) { const A = AXIS[a]; return v < 0 ? A.neg : A.pos; }
function traitIcon(a, v) { const A = AXIS[a]; return v < 0 ? A.negI : A.posI; }
function traitColor(a, v) { const A = AXIS[a]; return v < 0 ? A.negC : A.posC; }

const KAT = { bitki: 'Bitki', mineral: 'Mineral', canavar: 'Canavar parçası', oz: 'Öz' };

/* sh = simge biçimi, c1/c2 = renkler, lv = pazarda açılma seviyesi, fiyat = altın, bas = başta açık */
const INGS = [
  { id: 'ayotu', ad: 'Ay Otu', kat: 'bitki', t: { y: 2, g: 1 }, sh: 'yaprak', c1: '#8fe3b0', c2: '#d9fff0', bas: 1, d: 'Dolunayda toplanan gümüşi yapraklar.' },
  { id: 'korcicegi', ad: 'Kor Çiçeği', kat: 'bitki', t: { s: 2, c: 1 }, sh: 'cicek', c1: '#ff7a3d', c2: '#ffd36b', bas: 1, d: 'Yaprakları dokununca ılık, polenleri kıvılcım gibi.' },
  { id: 'kiragi', ad: 'Kırağı Yosunu', kat: 'bitki', t: { s: -2, c: -1 }, sh: 'yosun', c1: '#7fd6ff', c2: '#e8fbff', bas: 1, d: 'Kuzey kayalıklarında biten, hep buz tutmuş yosun.' },
  { id: 'golgemantari', ad: 'Gölge Mantarı', kat: 'bitki', t: { g: -2, y: -1 }, sh: 'mantar', c1: '#6a4fa0', c2: '#c9b6ff', bas: 1, d: 'Mağara dibinde ışıksız büyür; şapkası ışığı yutar.' },
  { id: 'tuz', ad: 'Tuz Kristali', kat: 'mineral', t: { k: 1, s: -1 }, sh: 'kristal', c1: '#e9eef7', c2: '#9fb0c8', bas: 1, d: 'Kurumuş bir deniz yatağından kırılmış, serin kristaller.' },
  { id: 'suozu', ad: 'Su Özü', kat: 'oz', t: { s: -1, y: 1, c: -1 }, sh: 'oz', sym: 'su', c1: '#3ea8ff', c2: '#bfe6ff', bas: 1, d: 'Durgun bir kaynağın kalbinden damıtılmış öz.' },

  { id: 'uykusarmasigi', ad: 'Uyku Sarmaşığı', kat: 'bitki', t: { c: -2, y: 1 }, sh: 'sarmasik', c1: '#6fd3c7', c2: '#e0fff9', lv: 1, fiyat: 40, d: 'Kokusunu içine çeken esner; çiçekleri gece açar.' },
  { id: 'kanlikok', ad: 'Kanlı Kök', kat: 'bitki', t: { y: 1, k: 1, s: 1 }, sh: 'kok', c1: '#c4384a', c2: '#ffb3a8', lv: 1, fiyat: 45, d: 'Kesince kızıl özsu sızan sert bir kök.' },
  { id: 'engerekotu', ad: 'Engerek Otu', kat: 'bitki', t: { y: -2, c: 1 }, sh: 'yaprak', c1: '#9b5cff', c2: '#e3ccff', lv: 1, fiyat: 50, d: 'Yılan dilini andıran mor yapraklar. Eldivenle tut.' },
  { id: 'simsekyapragi', ad: 'Şimşek Yaprağı', kat: 'bitki', t: { c: 2, x: 1 }, sh: 'simsek', c1: '#ffd23f', c2: '#fff6c2', lv: 2, fiyat: 70, d: 'Fırtınadan sonra biten, hafifçe çıtırdayan yapraklar.' },

  { id: 'kuvars', ad: 'Kuvars Kumu', kat: 'mineral', t: { k: 1, g: 1 }, sh: 'toz', c1: '#f3e7c6', c2: '#bfae86', lv: 1, fiyat: 45, d: 'Işığı kıran ince, parlak kum.' },
  { id: 'demirtozu', ad: 'Demir Tozu', kat: 'mineral', t: { k: 2, c: -1 }, sh: 'toz', c1: '#8a93a6', c2: '#3c4252', lv: 1, fiyat: 60, d: 'Göktaşı demirinden eğelenmiş ağır toz.' },
  { id: 'kukurt', ad: 'Kükürt', kat: 'mineral', t: { s: 2, x: 1, y: -1 }, sh: 'kristal', c1: '#f2d33a', c2: '#a8861a', lv: 2, fiyat: 70, d: 'Yanardağ ağzından. Kokusu genze vurur.' },
  { id: 'aytasi', ad: 'Ay Taşı Tozu', kat: 'mineral', t: { g: 2, r: 1 }, sh: 'kristal', c1: '#cfe2ff', c2: '#8ea8ff', lv: 2, fiyat: 90, d: 'Gece kendi kendine parıldayan taşın tozu.' },
  { id: 'civa', ad: 'Civa Damlası', kat: 'mineral', t: { x: 2, r: 1, y: -1 }, sh: 'damla', c1: '#d6dbe6', c2: '#7d8698', lv: 3, fiyat: 110, d: 'Kıpır kıpır, sıvı gümüş. Hiç yerinde durmaz.' },

  { id: 'yarasakanadi', ad: 'Yarasa Kanadı', kat: 'canavar', t: { g: -2, c: 1 }, sh: 'kanat', c1: '#4a3a5e', c2: '#9a86b8', lv: 1, fiyat: 60, d: 'Mağara yarasasının zarı; karanlıkta yol bulur.' },
  { id: 'trolkani', ad: 'Trol Kanı', kat: 'canavar', t: { y: 3, x: 1 }, sh: 'kan', c1: '#3fae54', c2: '#b8ffb0', lv: 2, fiyat: 140, d: 'Kendi kendine iyileşen trolden, köpürerek akar.' },
  { id: 'orumcekzehri', ad: 'Örümcek Zehri', kat: 'canavar', t: { y: -3, c: -1 }, sh: 'damla', c1: '#7b2fbf', c2: '#d79bff', lv: 2, fiyat: 110, d: 'Dev mağara örümceğinin dişinden sağılmış.' },
  { id: 'ejderpulu', ad: 'Ejder Pulu', kat: 'canavar', t: { k: 2, s: 1 }, sh: 'pul', c1: '#d0452f', c2: '#ffb36b', lv: 3, fiyat: 190, d: 'Hâlâ ılık. Kılıç kırar, ateşe gülümser.' },
  { id: 'basiliskgozu', ad: 'Bazilisk Gözü', kat: 'canavar', t: { k: 3, c: -2 }, sh: 'goz', c1: '#7fdc3a', c2: '#1f3b12', lv: 3, fiyat: 210, d: 'Sönmüş bakışı bile insanı taşa keser gibi.' },
  { id: 'ankatuyu', ad: 'Anka Tüyü', kat: 'canavar', t: { y: 2, s: 2, r: 1 }, sh: 'tuy', c1: '#ff9a2b', c2: '#ffe27a', lv: 4, fiyat: 300, d: 'Küllerinden doğan kuştan; hiç sönmeyen bir sıcaklık.' },

  { id: 'atesozu', ad: 'Ateş Özü', kat: 'oz', t: { s: 3 }, sh: 'oz', sym: 'ates', c1: '#ff5a1f', c2: '#ffd08a', lv: 1, fiyat: 80, d: 'Saf ateş, bir kristal şişeye hapsedilmiş.' },
  { id: 'toprakozu', ad: 'Toprak Özü', kat: 'oz', t: { k: 2 }, sh: 'oz', sym: 'toprak', c1: '#a07a45', c2: '#e6cc9a', lv: 1, fiyat: 80, d: 'Dağların sabrı, avucunda ağır bir küre.' },
  { id: 'havaozu', ad: 'Hava Özü', kat: 'oz', t: { c: 2, g: 1 }, sh: 'oz', sym: 'hava', c1: '#9fe8ff', c2: '#ffffff', lv: 1, fiyat: 80, d: 'Şişede dönüp duran küçük bir rüzgâr.' },
  { id: 'isikozu', ad: 'Işık Özü', kat: 'oz', t: { g: 3 }, sh: 'oz', sym: 'isik', c1: '#fff0a8', c2: '#ffffff', lv: 2, fiyat: 120, d: 'Gün doğumunun ilk ışığı, damıtılmış.' },
  { id: 'golgeozu', ad: 'Gölge Özü', kat: 'oz', t: { g: -3, r: 1 }, sh: 'oz', sym: 'golge', c1: '#3b2d63', c2: '#9d8bd8', lv: 2, fiyat: 140, d: 'Işığı yutan kadife bir karanlık.' },
  { id: 'ruhozu', ad: 'Ruh Özü', kat: 'oz', t: { r: 3 }, sh: 'oz', sym: 'ruh', c1: '#d14cff', c2: '#ffc6ff', lv: 4, fiyat: 260, d: 'Büyünün kendisi; içinde fısıltılar duyulur.' }
];
const ING = Object.fromEntries(INGS.map(i => [i.id, i]));

const TOOLS = [
  { id: 'kazan', ad: 'Kazan', fiil: 'Kaynat', lv: 1, d: 'İksirler kazanda kaynar.' },
  { id: 'havan', ad: 'Havan', fiil: 'Döv', lv: 1, d: 'Haplar, tozlar ve merhemler havanda dövülür.' },
  { id: 'damitici', ad: 'Damıtıcı', fiil: 'Damıt', lv: 2, d: 'Yağlar, zehirler ve panzehirler damıtılır.' },
  { id: 'kadeh', ad: 'Ay Kadehi', fiil: 'Ay ışığında beklet', lv: 4, d: 'Efsanevi karışımlar yalnız Ay Kadehi\'nde olgunlaşır.' }
];
const TOOL = Object.fromEntries(TOOLS.map(t => [t.id, t]));

/* Ürünler. k = koşullar (pozitif sayı: en az; negatif: en fazla). Koşulda olmayan eksenler 2'yi geçmemeli.
   e = etki; {a|b|c} kaliteye göre (★, ★★, ★★★). ist = müşteri isteği. */
const PRODS = [
  // Kazan
  { id: 'sifa', ad: 'Şifa İksiri', al: 'kazan', tur: 'İksir', k: { y: 3 }, tier: 1, renk: '#ff4d6d', e: '{2d4+2|3d4+3|4d4+4} can yeniler.', ist: 'Yaralı bir paralı asker çabucak iyileşmek istiyor.' },
  { id: 'buyuksifa', ad: 'Büyük Şifa İksiri', al: 'kazan', tur: 'İksir', k: { y: 6 }, tier: 3, renk: '#ff2a55', e: '{4d4+4|6d4+6|8d4+8} can yeniler.', ist: 'Ağır yaralı bir şövalye ölümden dönmek üzere; en güçlü şifayı istiyor.' },
  { id: 'sogukdirenc', ad: 'Soğuğa Dayanıklılık İksiri', al: 'kazan', tur: 'İksir', k: { s: 3, y: 1 }, tier: 1, renk: '#ff8a3d', e: '{8 saat|12 saat|24 saat} aşırı soğuktan etkilenmezsin; ilk 1 saat soğuk hasarına direnç.', ist: 'Karlı dağ geçidini aşacak bir kervan soğuğa dayanıklılık iksiri istiyor.' },
  { id: 'atesdirenc', ad: 'Ateşe Direnç İksiri', al: 'kazan', tur: 'İksir', k: { s: -3, k: 1 }, tier: 1, renk: '#4fc3ff', e: '{1 saat|2 saat|4 saat} ateş hasarına direnç.', ist: 'Bir ejder inine girecek olan avcı, alevlere dayanmak istiyor.' },
  { id: 'hiz', ad: 'Rüzgâr Adımı İksiri', al: 'kazan', tur: 'İksir', k: { c: 3 }, tier: 2, renk: '#ffe14d', e: '{1 dakika|10 dakika|1 saat} yürüme hızın +3 m, Çeviklik sınamalarında avantaj.', ist: 'Bir ulak, atından hızlı koşmak istiyor.' },
  { id: 'uyku', ad: 'Uyku Şurubu', al: 'kazan', tur: 'İksir', k: { c: -3 }, tier: 1, renk: '#58d6c8', e: 'İçen DC {12|13|15} Bünye kurtarması yapar; başarısız olursa 1 saat derin uykuya dalar.', ist: 'Kâbuslardan uyuyamayan bir ozan derin bir uyku istiyor.' },
  { id: 'karanlikgorme', ad: 'Baykuş Gözü İksiri', al: 'kazan', tur: 'İksir', k: { g: 3 }, tier: 1, renk: '#fff1a6', e: '{1 saat|4 saat|8 saat} boyunca 18 m karanlıkta görüş.', ist: 'Bir madenci, meşalesiz derin tünellerde görmek istiyor.' },
  { id: 'gizlilik', ad: 'Sis Adımı İksiri', al: 'kazan', tur: 'İksir', k: { g: -3 }, tier: 1, renk: '#7d6bb8', e: '{1 saat|2 saat|4 saat} Gizlilik sınamalarında avantaj.', ist: 'Bir hırsız, muhafızların önünden fark edilmeden geçmek istiyor.' },
  { id: 'gorunmezlik', ad: 'Görünmezlik İksiri', al: 'kazan', tur: 'İksir', k: { g: -3, r: 2 }, tier: 3, renk: '#b9a8ff', e: '{1 dakika|10 dakika|1 saat} görünmez olursun; saldırınca ya da büyü yapınca bozulur.', ist: 'Bir casus, kale salonunda hiç görünmeden dolaşmak istiyor.' },
  { id: 'tasderi', ad: 'Taş Deri İksiri', al: 'kazan', tur: 'İksir', k: { k: 3 }, tier: 2, renk: '#a8b0bf', e: '{10 dakika|1 saat|8 saat} boyunca AC {+1|+2|+2}.', ist: 'Arenaya çıkacak bir gladyatör derisinin taş kesilmesini istiyor.' },
  { id: 'mana', ad: 'Öz İksiri', al: 'kazan', tur: 'İksir', k: { r: 3 }, tier: 3, renk: '#d66bff', e: 'Harcanmış bir büyü yuvasını geri kazanırsın (en fazla {1.|2.|3.} seviye).', ist: 'Büyü gücü tükenmiş bir büyücü özünü tazelemek istiyor.' },
  { id: 'cesaret', ad: 'Aslan Yüreği İksiri', al: 'kazan', tur: 'İksir', k: { c: 2, y: 2 }, tier: 2, renk: '#ffb02e', e: '{1 saat|1 saat|8 saat} korkuya bağışıklık ve {1d4|2d4|3d4} geçici can.', ist: 'Genç bir muhafız ilk savaşından önce yüreklenmek istiyor.' },
  // Havan
  { id: 'sifahapi', ad: 'Şifa Hapı', al: 'havan', tur: 'Hap', k: { y: 2, k: 1 }, tier: 1, renk: '#ff7a8a', e: '{1d8+2|2d8+2|2d8+4} can yeniler; bonus eylemle yutulur.', ist: 'Bir paralı asker savaş ortasında yutabileceği bir şifa istiyor.' },
  { id: 'uyaniklik', ad: 'Uyanıklık Hapı', al: 'havan', tur: 'Hap', k: { c: 2, g: 1 }, tier: 2, renk: '#ffe066', e: '{8|16|24} saat uykusuz kalabilirsin; Algı sınamalarına {+1|+2|+3}.', ist: 'Gece nöbetindeki bir muhafız gözünü kırpmadan sabahlamak istiyor.' },
  { id: 'sakinlik', ad: 'Sükûnet Hapı', al: 'havan', tur: 'Hap', k: { c: -2, y: 1 }, tier: 1, renk: '#6ee0d2', e: '{1 saat|4 saat|8 saat} büyülenme ve korkuya karşı kurtarmalarda avantaj.', ist: 'Bir rahibe, zihnini fısıltılara karşı sakin tutmak istiyor.' },
  { id: 'isiktozu', ad: 'Göz Kamaştıran Toz', al: 'havan', tur: 'Toz', k: { g: 3 }, tier: 2, renk: '#fff6c8', e: 'Fırlatılır: 3 m içindekiler DC {12|13|15} Bünye; başarısız olan 1 tur kör.', ist: 'Bir yol muhafızı, haydutların gözünü kamaştıracak bir şey istiyor.' },
  { id: 'dumantozu', ad: 'Duman Tozu', al: 'havan', tur: 'Toz', k: { g: -3 }, tier: 1, renk: '#5b4f7a', e: '{3|5|6} m yarıçapta 1 dakika kalın duman; alan ağır karanlık sayılır.', ist: 'Bir kaçak, peşindekilerden duman perdesiyle kurtulmak istiyor.' },
  { id: 'demirmerhem', ad: 'Demir Merhem', al: 'havan', tur: 'Merhem', k: { k: 2, y: 1 }, tier: 2, renk: '#9aa6b8', e: 'Sürülür: {1 saat|1 saat|8 saat} kesici ve delici hasarı {1|2|3} azaltır.', ist: 'Kılıç talimine çıkan bir şövalye derisini çelik gibi yapmak istiyor.' },
  { id: 'kortozu', ad: 'Kor Tozu', al: 'havan', tur: 'Toz', k: { s: 3, x: 1 }, tier: 2, renk: '#ff5a1f', e: 'Fırlatılır (6 m): 1,5 m yarıçapta {2d6|3d6|4d6} ateş hasarı; DC 13 Çeviklik yarıya indirir.', ist: 'Bir madenci, kayaları patlatacak ateşli bir toz istiyor.' },
  { id: 'buztuzu', ad: 'Buz Tuzu', al: 'havan', tur: 'Toz', k: { s: -3 }, tier: 1, renk: '#8fe0ff', e: 'Yere serpilir: 3 m kare buzlanır; giren DC {12|13|14} Çeviklik kurtarması yapar ya da yere düşer.', ist: 'Bir köprü bekçisi, geçidi kaygan buzla kapatmak istiyor.' },
  // Damıtıcı
  { id: 'panzehir', ad: 'Panzehir', al: 'damitici', tur: 'Panzehir', k: { y: 2, c: -1 }, tier: 1, renk: '#7ef0a0', e: 'Zehirlenmiş durumunu kaldırır; {1 saat|4 saat|8 saat} zehre karşı kurtarmalarda avantaj.', ist: 'Yılan sokmuş bir avcı, zehri vücudundan atmak istiyor.' },
  { id: 'bicakzehri', ad: 'Engerek Zehri', al: 'damitici', tur: 'Zehir', k: { y: -3 }, tier: 1, renk: '#9b4dff', e: 'Silaha sürülür: sonraki isabet +{1d6|2d6|3d6} zehir hasarı.', ist: 'Bir suikastçı, hançerine sürecek bir zehir istiyor.' },
  { id: 'uyutucu', ad: 'Uyku Zehri', al: 'damitici', tur: 'Zehir', k: { y: -2, c: -2 }, tier: 2, renk: '#6a5cd6', e: 'İçirilir ya da sürülür: DC {13|14|15} Bünye; başarısız olan 1 saat bilinçsiz.', ist: 'Bir ödül avcısı, avını öldürmeden yakalamak istiyor.' },
  { id: 'felc', ad: 'Felç Zehri', al: 'damitici', tur: 'Zehir', k: { y: -3, k: 2 }, tier: 3, renk: '#5fd35f', e: 'Silaha sürülür: vurulan DC {14|15|16} Bünye; başarısız olursa 1 dakika felç.', ist: 'Bir canavar avcısı, devasa bir yaratığı yerinde dondurmak istiyor.' },
  { id: 'alevyagi', ad: 'Alev Yağı', al: 'damitici', tur: 'Yağ', k: { s: 3 }, tier: 1, renk: '#ff6a2b', e: 'Silaha sürülür: {1 dakika|10 dakika|1 saat} isabetlere +1d4 ateş hasarı.', ist: 'Bir paralı asker, kılıcının alev alev yanmasını istiyor.' },
  { id: 'ayazyagi', ad: 'Ayaz Yağı', al: 'damitici', tur: 'Yağ', k: { s: -3 }, tier: 1, renk: '#6fd0ff', e: 'Silaha sürülür: {1 dakika|10 dakika|1 saat} isabetlere +1d4 soğuk hasarı.', ist: 'Bir avcı, okları buz gibi soğuk vursun istiyor.' },
  { id: 'kutsalyag', ad: 'Şafak Yağı', al: 'damitici', tur: 'Yağ', k: { g: 2, y: 2 }, tier: 2, renk: '#ffe9a0', e: 'Silaha sürülür: {1 dakika|10 dakika|1 saat} ölümsüzlere ve iblislere +{1d6|2d6|2d6} ışıltılı hasar.', ist: 'Bir rahip, mezarlıktaki hortlaklara karşı silahını kutsamak istiyor.' },
  { id: 'golgeyagi', ad: 'Gece Yağı', al: 'damitici', tur: 'Yağ', k: { g: -2, r: 1 }, tier: 2, renk: '#4b3f7a', e: 'Pelerine sürülür: {1 saat|4 saat|8 saat} loş ışıkta Gizlilik {+3|+5|+5}.', ist: 'Bir izci, gece ormanında gölgelerle bir olmak istiyor.' },
  { id: 'odakozu', ad: 'Odak Özü', al: 'damitici', tur: 'Öz', k: { r: 3 }, tier: 3, renk: '#e07bff', e: '{1 saat|1 saat|8 saat} boyunca büyü kurtarma DC\'n {+1|+1|+2}.', ist: 'Sınava girecek bir büyü çırağı, büyülerini keskinleştirmek istiyor.' },
  // Ay Kadehi
  { id: 'anka', ad: 'Anka Gözyaşı', al: 'kadeh', tur: 'Öz', k: { y: 6, r: 2 }, tier: 5, renk: '#ff9a2b', e: 'Son 1 dakika içinde ölen bir yaratığı {1|1|4d4} canla diriltir.', ist: 'Yas tutan bir kraliçe, savaşta yeni düşmüş kahramanını geri istiyor.' },
  { id: 'ejderkani', ad: 'Ejder Kanı İksiri', al: 'kadeh', tur: 'İksir', k: { s: 4, k: 3 }, tier: 4, renk: '#e0402a', e: '{1 saat|1 saat|8 saat} ateşe bağışıklık; Güç sınamalarına {+2|+2|+4}.', ist: 'Bir ejder avcısı, alevin içinden yürüyüp geçmek istiyor.' },
  { id: 'gecepecesi', ad: 'Gece Peçesi', al: 'kadeh', tur: 'İksir', k: { g: -4, r: 2 }, tier: 4, renk: '#2e2555', e: '{10 dakika|1 saat|1 saat} görünmezlik; saldırmak ya da büyü yapmak bozmaz.', ist: 'Bir gölge loncası ustası, savaşırken bile görünmez kalmak istiyor.' },
  { id: 'kehanet', ad: 'Kâhin Damlası', al: 'kadeh', tur: 'Öz', k: { g: 4, r: 3 }, tier: 5, renk: '#fff4c2', e: 'Geleceğe dair bir evet/hayır sorusu sorarsın, DM dürüst cevaplar; {1 saat|8 saat|24 saat} Bilgelik sınamalarında avantaj.', ist: 'Yaşlı bir kâhin, görülerini yeniden açmak istiyor.' },
  { id: 'devgucu', ad: 'Dev Gücü İksiri', al: 'kadeh', tur: 'İksir', k: { k: 3, c: 3 }, tier: 4, renk: '#c98a3a', e: '{1 saat|1 saat|8 saat} boyunca Güç değerin {21|23|25} olur.', ist: 'Bir köy demircisi, çöken köprüyü tek başına kaldırmak istiyor.' }
];
const PROD = Object.fromEntries(PRODS.map(p => [p.id, p]));

const LEVELS = [
  { ad: 'Çırak', xp: 0 }, { ad: 'Kalfa', xp: 120 }, { ad: 'Simyacı', xp: 320 },
  { ad: 'Usta Simyacı', xp: 650 }, { ad: 'Büyük Usta', xp: 1100 }, { ad: 'Efsanevi Simyacı', xp: 1800 }
];
const ZORLUK = ['', 'Kolay', 'Orta', 'Zor', 'Usta işi', 'Efsanevi'];
const DC = ['', 10, 12, 14, 16, 18];

/* Müşteri adları (kim oldukları siparişin isteğinde yazıyor) */
const MUSTERI = ['Doruk', 'Sela', 'Arven', 'Tamsin', 'Kıvılcım', 'Nur', 'Gorrim', 'Lirel', 'Vask', 'Hatun', 'Mara', 'Oren',
  'Zeren', 'Ilyra', 'Bodrik', 'Seravel', 'Kestrel', 'Pim'];

/* Zar Masası tarif türü eşlemesi */
function zmTur(p) {
  if (p.tur === 'İksir') return 'İksir';
  if (p.tur === 'Hap') return 'Hap arıtma';
  if (p.tur === 'Zehir' || p.tur === 'Panzehir') return 'Zehir / panzehir';
  return 'Simya';
}
