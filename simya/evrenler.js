/* Simya Bulmacası — evrenler
   Kurallar (eksenler, malzeme özellikleri, tarif koşulları) bütün evrenlerde aynıdır;
   her evren adları, üretim türlerini, aletleri, müşterileri ve DnD zar notunu değiştirir.
   Listeler data.js'teki INGS (27) ve PRODS (34) sırasıyladır. Evren id'leri NPC ve Dünya Üretici'deki D.TONES ile aynıdır. */
'use strict';
const BASE = {
  ings: INGS.map(i => ({ ad: i.ad, d: i.d, t: Object.assign({}, i.t), lv: i.lv, fiyat: i.fiyat, bas: i.bas })), prods: PRODS.map(p => ({ ad: p.ad, tur: p.tur, e: p.e, ist: p.ist })),
  tools: TOOLS.map(t => ({ ad: t.ad, fiil: t.fiil, d: t.d })), kat: Object.assign({}, KAT), lv: LEVELS.map(l => l.ad), rpos: AXIS.r.pos, mus: MUSTERI.slice()
};
PRODS.forEach(p => { p.sekil = p.tur; });
const TUR_SIRA = ['İksir', 'Hap', 'Toz', 'Merhem', 'Yağ', 'Zehir', 'Panzehir', 'Öz'];
const ZM_TURLER = ['Simya', 'İksir', 'Hap arıtma', 'Zehir / panzehir', 'Demircilik', 'Büyü basma', 'Teknoloji / mod', 'Yemek', 'Diğer'];

/* Müşteri istekleri (PRODS sırasıyla), başına evrenin müşteri rolü gelir */
const ISTEK = ['yaralı; çabucak iyileşmek istiyor.', 'ölümün eşiğinde; en güçlü şifayı istiyor.', 'dondurucu bir yere gidecek; soğuğa dayanmak istiyor.',
  'alevlerin içine girecek; yanmamak istiyor.', 'herkesten hızlı koşmak istiyor.', 'günlerdir uyuyamıyor; derin bir uyku istiyor.', 'zifiri karanlıkta görmek istiyor.',
  'nöbetçilerin önünden fark edilmeden geçmek istiyor.', 'kimseye görünmeden içeri sızmak istiyor.', 'büyük bir dövüşe çıkacak; derisinin taş kesilmesini istiyor.',
  'tükenmiş %G% gücünü tazelemek istiyor.', 'ilk büyük kavgasından önce yüreklenmek istiyor.', 'dövüşün ortasında yutabileceği bir şifa istiyor.',
  'bütün gece gözünü kırpmadan nöbet tutmak istiyor.', 'zihnini korkuya ve fısıltılara karşı sakin tutmak istiyor.', 'rakiplerinin gözünü kamaştıracak bir şey istiyor.',
  'peşindekilerden bir duman perdesiyle kurtulmak istiyor.', 'kesiklere karşı derisini sertleştirmek istiyor.', 'bir engeli ateşle patlatmak istiyor.',
  'bir geçidi kaygan buzla kapatmak istiyor.', 'zehirlendi; zehri vücudundan atmak istiyor.', 'bıçağına sürecek bir zehir istiyor.', 'hedefini öldürmeden bayıltmak istiyor.',
  'dev bir rakibi yerinde dondurmak istiyor.', 'silahının alev alev yanmasını istiyor.', 'silahının buz gibi soğuk vurmasını istiyor.', '%D% karşı silahını güçlendirmek istiyor.',
  'gecenin içinde gölgelerle bir olmak istiyor.', 'tekniklerini keskinleştirmek istiyor.', 'yeni ölen bir yoldaşını geri getirmek istiyor.', 'alevin içinden yürüyüp geçmek istiyor.',
  'dövüşürken bile görünmez kalmak istiyor.', 'geleceği bir anlığına görmek istiyor.', 'tek başına koca bir yükü kaldırmak istiyor.'];

const ADLAR = {
  dark: 'Vesna|Mordrek|Ilse|Corvin|Raska|Edda|Grim|Nyra|Thale|Brannoc|Sable|Hask',
  cn: 'Lin Feng|Su Yao|Bai Qiu|Han Shi|Mei Lan|Zhao Ren|Qing Yu|Wei Lun|Xia Ming|Fang Rui|Lu Shen|Yan Hua',
  jp: 'Haruto|Aiko|Ren|Yui|Daichi|Sora|Kaito|Mio|Takeshi|Nana|Shun|Emi',
  kr: 'Ji-ho|Min-seo|Do-yun|Seo-yeon|Hyun-woo|Ha-eun|Tae-min|Yu-na|Jae-sung|Soo-ah|Kang-dae|Eun-bi',
  west: 'Vex|Nova|Rook|Kira|Dax|Juno|Pax|Lyra|Cade|Ember|Orin|Zia',
  pirate: 'Rumo|Lina|Bram|Pippa|Tobi|Gerd|Marta|Sal|Lodos|Nemo|Ada|Jak',
  db: 'Rado|Kiwi|Pırasa|Chard|Mango|Ruta|Basil|Taro|Fenn|Kumkat|Yuzu|Okra',
  it: 'Gianni|Rosa|Dario|Bianca|Enzo|Lucia|Marco|Viola|Teo|Nina|Cesare|Alba',
  av: 'Kiyo|Tashi|Nima|Pema|Dawa|Mei Lin|Yuki|Sonam|Akiak|Nuka|Jin-Wei|Rinzen'
};

/* tr: 8 üretim türü (İksir, Hap, Toz, Merhem, Yağ, Zehir, Panzehir, Öz yerine) "Ad/ZarMasasıTürNo" */
const EVRENLER = [
  { id: 'klasik', ad: 'Klasik fantastik', ic: '⚔️', us: 'Simyacı', zar: 'Zeka (Simyacı malzemeleri)', g: 'büyü', dk: 'ölümsüzlere ve iblislere',
    tr: 'İksir/1|Hap/2|Toz/0|Merhem/0|Yağ/0|Zehir/3|Panzehir/3|Öz/0' },

  { id: 'karanlik', ad: 'Karanlık fantastik', ic: '🌑', us: 'Kara Simyacı', zar: 'Zeka (Simyacı malzemeleri)', g: 'büyü', rp: 'Lanetli', dk: 'ölümsüzlere ve iblislere', nm: 'dark',
    kat: 'Mezar otu|Kemik & taş|Canavar parçası|Lanet özü',
    tl: 'Kara Kazan,Kaynat;Kemik Havan,Döv;Kan İmbiği,Damıt;Kurban Sunağı,Ay tutulmasında beklet',
    tr: 'Kara iksir/1|Muska/5|Lanet tozu/0|Mühür merhemi/0|Lanetli eşya/5|Zehir/3|Arındırıcı/3|Büyü aleti/5',
    i: 'Mezar Otu|Kara Gül|Ölü Ayaz Yosunu|Leş Mantarı|Kefen Tuzu|Kör Kuyu Suyu|Ağıt Sarmaşığı|Asılmış Adam Kökü|Kurt Dili|Fırtına Dikeni|Kemik Kumu|Paslı Zincir Tozu|Cehennem Kükürdü|Ölü Ay Taşı|Kara Civa|Vampir Yarasa Kanadı|Ghoul Kanı|Dul Örümcek Zehri|Kara Ejder Pulu|Taşlaşmış Göz|İblis Tüyü|Cehennem Ateşi Özü|Mezar Toprağı Özü|Ölüm Nefesi Özü|Son Mum Işığı|Gece Özü|Lanetli Ruh Özü',
    p: 'Kara Şifa|Kan Bağı İksiri|Kor Kanı İksiri|Mezar Soğuğu İksiri|Kurt Koşusu İksiri|Ölüm Uykusu|Gece Gözü İksiri|Kefen Adımı|Hayalet İksiri|Kemik Zırh İksiri|Kara Öz İksiri|İblis Yüreği|Kan Mühürlü Muska|Uykusuz Nöbet Muskası|Fısıltı Kesen Muska|Kutsal Kül|Kefen Dumanı|Kemik Merhemi|Cehennem Külü|Ölü Ayazı Tozu|Arındırma Suyu|Kurt Dişi Zehri|Kâbus Zehri|Taş Lanet|Lanetli Alev Kılıcı|Ölü Ayazı Bıçağı|Gümüş Kutsama Hançeri|Gölge Pelerini|Kara Büyü Odağı|Ölüyü Kaldıran Kâse|İblis Kanı|Hayalet Peçe|Kemik Kehanet Zarı|Dev Laneti',
    rol: 'Bir cadı avcısı|Lanetli bir şövalye|Bir mezar bekçisi|Kaçak bir rahibe|Bir ölü gömücü|Bir kan tarikatı kaçkını|Yaralı bir paralı asker|Bir veba doktoru' },

  { id: 'dogu', ad: 'Xianxia / yetişim', ic: '🏯', us: 'Hap Arıtıcı', lv: 'Hap Çırağı|1. Derece Arıtıcı|3. Derece Arıtıcı|5. Derece Arıtıcı|7. Derece Arıtıcı|9. Derece Arıtıcı',
    zar: 'Zeka (Herbalizm takımı)', g: 'qi', rp: 'Qi yüklü', dk: 'iblis yetişimcilere ve hortlaklara', nm: 'cn',
    kat: 'Ruhani ot|Maden & yeşim|Canavar çekirdeği|Göksel öz',
    tl: 'Simya Kazanı,Kaynat;Hap Fırını,Arıt;Ruh İmbiği,Damıt;Gök Ocağı,Gök ateşinde arıt',
    tr: 'İksir/1|Hap/2|Hap tozu/2|Merhem/0|Ruh yağı/0|Zehir hapı/3|Arındırma hapı/3|Ruhani hap/2',
    i: 'Ay Işığı Ginsengi|Al Alev Lotusu|Buz Kalbi Otu|Gölge Lingzhi|Yeşim Tuzu|Ruh Kaynağı Suyu|Sükûnet Bambusu|Kan Ginseng Kökü|Yılan Dili Otu|Gök Gürültüsü Otu|Yeşim Kumu|Kara Demir Tozu|Yer Ateşi Kükürdü|Ay Yeşimi Tozu|Kararsız Civa Qi|Gece Kanadı Pulu|Bin Yıllık Kaplumbağa Kanı|Yedi Adım Örümcek Zehri|Toprak Ejderi Pulu|Taş Bakışlı Canavar Gözü|Ateş Anka Tüyü|Gök Ateşi Özü|Dağ Ruhu Özü|Rüzgâr Qi Özü|Güneş Qi Özü|Yin Gölge Özü|Ölümsüz Ruh Özü',
    p: 'Kemik Kaynatan İksir|Bin Yıllık Can İksiri|Yang Ateşi İksiri|Buz Ruhu İksiri|Rüzgâr Adımı İksiri|Huzur Ruhu Çayı|Ruh Gözü İksiri|Gölge Adımı İksiri|Boşlukta Saklanma İksiri|Elmas Beden İksiri|Qi Toplama İksiri|Kaplan Yüreği İksiri|Kan Dolduran Hap|Uyanık Ruh Hapı|Kalp Sakinleştiren Hap|Gün Işığı Hap Tozu|Sis Saçan Hap Tozu|Demir Beden Merhemi|Ateş Patlatan Hap Tozu|Buz Mühür Tozu|Yüz Zehir Arındırma Hapı|Yedi Adım Zehir Hapı|Ruh Uyutan Zehir Hapı|Damar Mühürleyen Zehir Hapı|Yang Alev Yağı|Yin Ayaz Yağı|Göksel Işık Yağı|Gece Gölgesi Yağı|Ruh Odaklayan Hap|Ölümden Dönüş Hapı|Ejder Kanı İksiri|Boşluk Peçesi İksiri|Göksel Kehanet Hapı|Dev Beden İksiri',
    rol: 'Bir dış mürit|Yaralı bir iç mürit|Bir tarikat yaşlısı|Gezgin bir yetişimci|Bir klanın genç efendisi|Bir hap salonu kâtibi|Bir kılıç yetişimcisi|Kaçak bir şeytani yetişimci' },

  { id: 'bilimkurgu', ad: 'Bilimkurgu', ic: '🚀', us: 'Biyoteknisyen', zar: 'Zeka (Tamirci aletleri)', g: 'psi', rp: 'Psiyonik', dk: 'yabancı parazitlere ve droidlere', nm: 'west',
    kat: 'Biyo örnek|Mineral & alaşım|Yaratık dokusu|Enerji hücresi',
    tl: 'Biyo-Reaktör,Sentezle;Nano-Pres,Sıkıştır;Moleküler Ayırıcı,Ayrıştır;Kuantum Haznesi,Kuantum alanında beklet',
    tr: 'Med-stim/6|Nano-tablet/6|Taktik granül/6|Biyojel/6|Silah modu/6|Biyotoksin/3|Detoks enjeksiyonu/3|İmplant modu/6',
    i: 'Biyolüminesan Yosun|Plazma Çiçeği|Kriyo Liken|Karanlık Madde Sporu|Silikat Kristali|Steril Soğutucu Sıvı|Uyuşturucu Asma|Kızıl Biyo-Kök|Toksik Neon Yaprak|Statik Eğrelti|Fotonik Kum|Titanyum Tozu|Volatil Kükürt Bileşiği|Yıldız Tozu Kristali|Sıvı Metal Damla|Boşluk Yarasası Zarı|Rejeneratif Yaratık Kanı|Asit Örümcek Salgısı|Zırhlı Yaratık Plakası|Taşlaşmış Sensör Gözü|Güneş Kuşu Tüyü|Füzyon Hücresi|Grafen Çekirdek|İyon Rüzgârı Hücresi|Foton Hücresi|Karanlık Enerji Hücresi|Psiyonik Kristal',
    p: 'Med-Stim|Tam Onarım Stimi|Termal Stim|Isı Kalkanı Stimi|Refleks Stimi|Kriyo Uyku Stimi|Gece Görüşü Stimi|Sessiz Mod Stimi|Optik Kamuflaj Stimi|Dermal Zırh Stimi|Psi Şarj Stimi|Savaş Stimi|Medi-Tablet|Uyanıklık Tableti|Sakinleştirici Tablet|Flaş Granül|Duman Granülü|Kevlar Biyojeli|Termit Granülü|Kriyo Granül|Detoks Enjeksiyonu|Nörotoksin Kartuşu|Bayıltıcı Gaz|Felç Toksini|Plazma Namlu Modu|Kriyo Namlu Modu|UV Işın Modu|Gölge Kaplama Modu|Psi Amplifikatör İmplantı|Nanit Diriltme Çekirdeği|Ejder Çekirdeği Stimi|Faz Kaydırıcı Stim|Kâhin Yapay Zekâ İmplantı|Ekzo-Güç Stimi',
    rol: 'Bir istasyon güvenlikçisi|Bir asteroit madencisi|Kaçak bir pilot|Bir koloni doktoru|Bir paralı asker|Bir keşif subayı|Bir kaçakçı|Bir araştırma bilimcisi' },

  { id: 'murim', ad: 'Return of the Mount Hua Sect (Murim)', ic: '🌸', us: 'Hekim', zar: 'Bilgelik (Herbalizm takımı)', g: 'iç güç', rp: 'İç güç', dk: 'şeytani tarikat savaşçılarına', nm: 'cn',
    kat: 'Şifalı ot|Maden|Canavar parçası|Öz',
    tl: 'Bakır Kazan,Kaynat;Taş Havan,Döv;Zehir İmbiği,Damıt;Gizli Hap Fırını,Kırk dokuz gün arıt',
    tr: 'İksir/1|Hap/2|Gizli silah tozu/0|Merhem/0|Kılıç yağı/0|Zehir/3|Panzehir/3|İç güç hapı/2',
    i: 'Erik Çiçeği Yaprağı|Al Kaplan Otu|Kar Dağı Lotusu|Kara Mantar|Dağ Tuzu|Kaynak Suyu Özü|Uyku Söğüdü|Bin Yıllık Ginseng|Yılan Otu|Yıldırım Bambusu|Beyaz Kum|Soğuk Demir Tozu|Yer Ateşi Taşı|Ay Yeşimi|Kızıl Civa|Gece Kartalı Tüyü|Kan Kaplanı Kanı|Yüz Ayaklı Zehri|Demir Sırtlı Pul|Taş Kurbağa Gözü|Kızıl Turna Tüyü|Saf Yang Özü|Dağ Özü|Rüzgâr Özü|Şafak Özü|Saf Yin Özü|Öz Çiçeği Damlası',
    p: 'Yara Kapatan Çay|Hayat Kurtaran İksir|Sıcak Kan İksiri|Serin Yürek İksiri|Hafif Adım İksiri|Derin Uyku Çayı|Gece Kartalı İksiri|Gölge Adım İksiri|Kayıp Beden İksiri|Demir Gömlek İksiri|İç Güç Dolduran İksir|Kaplan Cesareti İksiri|Kan Toplayan Hap|Uyanık Göz Hapı|Kalp Dinginliği Hapı|Göz Kör Eden Toz|Kara Sis Tozu|Demir Deri Merhemi|Kızıl Patlama Tozu|Kar Kristali Tozu|Yüz Zehir Panzehiri|Yedi Adım Ölüm Zehri|Uyuşturan Sis Zehri|Damar Kilitleyen Zehir|Kızıl Erik Kılıç Yağı|Kar Çiçeği Kılıç Yağı|Doğru Yol Kılıç Yağı|Gece Hırsızı Yağı|Saf İç Güç Hapı|Ölü Kaldıran Hap|Ejder Damarı İksiri|Görünmez Gölge İksiri|Göğü Okuyan Hap|Dev Kuvvet İksiri',
    rol: 'Bir tarikat müridi|Yaralı bir gezgin kılıççı|Bir dilenci loncası habercisi|Bir tüccar loncası muhafızı|Bir tarikat yaşlısı|Genç bir klan efendisi|Bir kiralık kılıç|Bir tarikat aşçısı' },

  { id: 'onepiece', ad: 'One Piece', ic: '⚓', us: 'Gemi Aşçısı', zar: 'Bilgelik (Aşçı gereçleri)', g: 'haki', rp: 'Haki', dk: 'hortlak tayfalara ve deniz canavarlarına', nm: 'pirate',
    kat: 'Ada bitkisi|Deniz minerali|Deniz canavarı|Gizemli öz',
    tl: 'Gemi Kazanı,Pişir;Aşçı Havanı,Döv;Gemi İmbiği,Damıt;Efsane Tava,Dolunayda pişir',
    tr: 'Yemek/7|İlaç hapı/2|Baharat bombası/0|İlaç merhemi/0|Silah cilası/0|Zehir/3|Panzehir/3|Efsane yemek/7',
    i: 'Şifalı Deniz Yosunu|Acı Ateş Biberi|Buzul Adası Nanesi|Mürekkep Mantarı|Deniz Tuzu|Tatlı Kaynak Suyu|Uyku Limonu|Kızıl Ada Zencefili|Balon Balığı Yaprağı|Fırtına Adası Kahvesi|Kumsal Kumu|Gemi Çivisi Tozu|Volkan Adası Tuzu|İnci Tozu|Cıva Midyesi|Gece Martısı Kanadı|Deniz Kralı Eti|Kutu Denizanası Zehri|Zırhlı Yengeç Kabuğu|Taş Balık Gözü|Gök Adası Kuşu Tüyü|Volkan Ateşi Özü|Ada Toprağı Özü|Rüzgâr Kavanozu|Güneş Adası Özü|Gece Denizi Mürekkebi|Gizemli Meyve Suyu',
    p: 'Deniz Kralı Çorbası|Büyük Ziyafet Güveci|Sıcak Biber Çorbası|Buzlu Ada Şerbeti|Rüzgâr Koşucusu Kebabı|Ninni Sütü|Gece Gözü Balık Çorbası|Sessiz Adım Çayı|Hayalet Tayfa Çorbası|Demir Gövde Güveci|Haki Pilavı|Korsan Yüreği Kebabı|Asker Hapı|Nöbetçi Kahve Hapı|Sakin Deniz Hapı|Göz Yakan Biber Bombası|Mürekkep Bombası|Yengeç Kabuğu Merhemi|Ateş Biberi Bombası|Buz Tuzu Bombası|Deniz Panzehiri|Denizanası Zehri|Uyuşturan Balon Zehri|Taş Balık Zehri|Alevli Kılıç Cilası|Buzlu Kılıç Cilası|Güneş Işığı Cilası|Gece Denizi Cilası|Haki Odak Çorbası|Ölümden Dönüş Ziyafeti|Deniz Ejderi Güveci|Hayalet Gemi Çorbası|Kâhin Balığı Sushisi|Dev Kuvvet Ziyafeti',
    rol: 'Bir korsan tayfasının topçusu|Bir deniz subayı|Yaralı bir korsan kaptanı|Bir gemi marangozu|Bir ada köyü balıkçısı|Bir ödül avcısı|Bir dümenci|Bir devrimci haberci' },

  { id: 'dragonball', ad: 'Dragon Ball', ic: '🐉', us: 'Aşçı-Mucit', zar: 'Zeka (Aşçı gereçleri)', g: 'ki', rp: 'Ki', dk: 'iblislere ve yapay savaşçılara', nm: 'db',
    kat: 'Bitki & tohum|Mineral|Canavar parçası|Ki özü',
    tl: 'Dev Tencere,Pişir;Kapsül Pres,Sıkıştır;Laboratuvar İmbiği,Damıt;Kutsal Tapınak Kâsesi,Yıldızların altında beklet',
    tr: 'Yemek/7|Enerji hapı/2|Kapsül bomba/6|Tıbbi jel/6|Ki kaplaması/0|Zehir/3|Panzehir/3|Ki özü/0',
    i: 'Şifa Tohumu Yaprağı|Ateş Dağı Biberi|Kuzey Buzul Nanesi|Karanlık Orman Mantarı|Kaya Tuzu|Kutsal Su|Ninni Çayı Yaprağı|Kızıl Kök Turp|Dikenli Zehir Kaktüsü|Şimşek Meyvesi|Kapsül Kumu|Ağır Metal Tozu|Lav Kükürdü|Yıldız Taşı Tozu|Kararsız Enerji Sıvısı|Gece Pterosaur Kanadı|Dinozor Eti|Dev Akrep Zehri|Dinozor Pulu|Taş Sürüngen Gözü|Anka Kuşu Tüyü|Ateş Ki Özü|Toprak Ki Özü|Rüzgâr Ki Özü|Işık Ki Özü|Gölge Ki Özü|Saf Ki Kristali',
    p: 'Savaşçı Çorbası|Dev İştah Ziyafeti|Volkan Körisi|Buzul Dondurması|Hız Eriştesi|Uyku Sütü|Gece Gözü Çorbası|Sessiz Adım Çayı|Görünmezlik Çorbası|Taş Kas Güveci|Ki Pilavı|Savaşçı Yüreği Kebabı|Şifa Fasulyesi Hapı|Antrenman Hapı|Meditasyon Hapı|Güneş Patlaması Kapsülü|Duman Kapsülü|Tıbbi Onarım Jeli|Patlayıcı Kapsül|Dondurucu Kapsül|Genel Panzehir|Akrep Zehri|Uyku Gazı|Felç Serumu|Ateş Ki Kaplaması|Buz Ki Kaplaması|Kutsal Işık Kaplaması|Gölge Ki Kaplaması|Saf Ki Özü|Diriliş Özü|Ejder Gücü Ziyafeti|Hayalet Adım Çorbası|Kehanet Özü|Dev Kas Ziyafeti',
    rol: 'Bir dövüş turnuvası katılımcısı|Bir dağ keşişi|Yaralı bir savaşçı|Bir kapsül şirketi mühendisi|Bir çöl haydudu|Bir köy çiftçisi|Bir uzaylı paralı asker|Bir dövüş okulu öğrencisi' },

  { id: 'jojo', ad: 'JoJo', ic: '⭐', us: 'Gizemli Şef', zar: 'Bilgelik (Aşçı gereçleri)', g: 'ruh gücü', rp: 'Ruhani', dk: 'vampirlere ve zombilere', nm: 'it',
    kat: 'Akdeniz bitkisi|Taş & mineral|Tuhaf yaratık|Ruh özü',
    tl: 'Trattoria Tenceresi,Pişir;Mermer Havan,Döv;Antik İmbik,Damıt;Firavun Kâsesi,Güneş tutulmasında beklet',
    tr: 'Tuhaf yemek/7|Nefes hapı/2|Kum tuzağı/0|Şifa merhemi/0|Güneş yağı/0|Zehir/3|Panzehir/3|Ruh eşyası/0',
    i: 'Fesleğen Yaprağı|Kırmızı Acı Biber|Nane Yaprağı|Trüf Mantarı|Deniz Tuzu|Kaynak Suyu|Papatya|Kızıl Pancar Kökü|Zehirli Sarmaşık|Kıvılcımlı Espresso Çekirdeği|Çöl Kumu|Mıknatıslı Demir Tozu|Volkan Kükürdü|Güneş Taşı Tozu|Gümüş Civa|Çöl Yarasası Kanadı|Vampir Kanı Damlası|Akrep Zehri|Kertenkele Pulu|Taşlaşmış Göz|Kartal Tüyü|Güneş Nefesi Özü|Antik Toprak Özü|Rüzgâr Nefesi Özü|Güneş Işığı Özü|Gölge Özü|Ruh Parçası',
    p: 'İyileştiren Domates Çorbası|Mucize Lazanya|Acı Biberli Makarna|Buzlu Granita|Turbo Espresso|Ninni Papatya Çayı|Gece Gözü Kalamarı|Sessiz Kedi Sütü|Görünmez Minestrone|Taş Deri Risotto|Ruh Toplayan Pizza|Altın Yürek Tiramisu|Nefes Hapı|Uykusuz Nöbet Hapı|Soğukkanlılık Hapı|Güneş Kumu Tuzağı|Gölge Kumu Tuzağı|Güneş Nefesi Merhemi|Kızgın Kum Tuzağı|Buzlu Kum Tuzağı|Akrep Panzehiri|Akrep İğnesi Zehri|Uyutan Şarap Zehri|Taşlaştıran Zehir|Alev Nefesi Yağı|Ayaz Nefesi Yağı|Güneş Işığı Yağı|Gölge Yağı|Ruh Odak Kolyesi|Ruhu Geri Çağıran Maske|Ejder Kanı Şarabı|Görünmez Ruh Şarabı|Kehanet Kitabı Sayfası|Dev Kas Şarabı',
    rol: 'Bir İtalyan aşçı|Bir çete üyesi|Bir sokak çocuğu|Bir arkeolog|Bir yolcu gemisi kaptanı|Garip bir ressam|Bir vampir avcısı|Bir kasabalı öğrenci' },

  { id: 'senaryo', ad: "Omniscient Reader's Viewpoint", ic: '📖', us: 'Senaryo Simyacısı', zar: 'Zeka (Simyacı malzemeleri)', g: 'büyü gücü', rp: 'Hikâye gücü', dk: 'iblislere ve canavar türlerine', nm: 'kr',
    kat: 'Mutant bitki|Metro molozu|Canavar parçası|Hikâye özü',
    tl: 'Dokkaebi Kazanı,Kaynat;Hayatta Kalma Havanı,Döv;Senaryo İmbiği,Damıt;Takımyıldız Kâsesi,Yıldızların gözü önünde beklet',
    tr: 'İksir/1|Hap/2|Taktik eşya/8|Merhem/0|Silah güçlendirmesi/4|Zehir/3|Panzehir/3|Takımyıldız armağanı/8',
    i: 'Metro Yosunu|Kıvılcım Çiçeği|Soğuk Tünel Likeni|Mutant Mantar|Kırık Fayans Tuzu|Arıtılmış Şişe Suyu|Uyku Sarmaşığı|Kızıl Kök|Zehirli Sarmaşık|Elektrikli Kablo Otu|Cam Kumu|Ray Demiri Tozu|Patlayıcı Kükürt|Yıldız Işığı Tozu|Kararsız Olasılık Damlası|Mağara Yarasası Kanadı|Rejeneratif Canavar Kanı|Dev Örümcek Zehri|Zırhlı Kertenkele Pulu|Taşlaşmış Canavar Gözü|Ateş Kuşu Tüyü|Ateş Hikâyesi Özü|Toprak Hikâyesi Özü|Rüzgâr Hikâyesi Özü|Işık Hikâyesi Özü|Gölge Hikâyesi Özü|Takımyıldız Parçası',
    p: 'Düşük Seviye Şifa İksiri|Yüksek Seviye Şifa İksiri|Soğuk Senaryo İksiri|Isı Direnci İksiri|Çevik Kaçış İksiri|Uyku İksiri|Karanlık Tünel İksiri|Gizlenme İksiri|Gözden Kaybolma İksiri|Demir Beden İksiri|Büyü Gücü İksiri|Cesaret İksiri|Acil Durum Hapı|Uykusuzluk Hapı|Zihin Koruma Hapı|Flaş Fişeği|Sis Bombası|Demir Deri Merhemi|Yangın Bombası|Buz Bombası|Genel Panzehir|Canavar Zehri|Bayıltıcı Zehir|Felç Zehri|Alev Kılıç Güçlendirmesi|Buz Kılıç Güçlendirmesi|Kutsal Işık Güçlendirmesi|Gölge Güçlendirmesi|Takımyıldız Odak Armağanı|Takımyıldız Diriliş Armağanı|Ejder Kanı İksiri|Hikâye Peçesi İksiri|Kehanet Armağanı|Dev Gücü İksiri',
    rol: 'Bir metro hayatta kalanı|Bir enkarnasyon|Bir senaryo grubu lideri|Yaralı bir öğrenci|Bir dokkaebi tüccarı|Bir eski asker|Regresör olduğunu iddia eden biri|Bir ofis çalışanı' },

  { id: 'cyberpunk', ad: 'Cyberpunk', ic: '🌃', us: 'Sokak Doktoru', zar: 'Zeka (Tamirci aletleri)', g: 'RAM', rp: 'Veri', dk: 'siber-psikozlulara ve droidlere', nm: 'west',
    kat: 'Sentetik bitki|Hurda & alaşım|Biyo-parça|Veri / enerji',
    tl: 'Sentez Tankı,Sentezle;Hap Presi,Presle;Kara Laboratuvar Kulesi,Ayrıştır;Netrunner Kapsülü,Sanal ağda derle',
    tr: 'Stim/6|Sentetik hap/6|Taktik granül/6|Med-sprey/6|Silah modu/6|Virüs & toksin/3|Detoks/3|İmplant modu/6',
    i: 'Neon Yosunu|Termal Biber Hibriti|Kriyo Jel Otu|Kara Spor Mantarı|Silikon Tuzu|Filtreli Soğutma Suyu|Sentetik Melatonin Asması|Biyo-Kızıl Kök|Toksik Sokak Otu|Statik Yaprak|Fiber Optik Kum|Krom Tozu|Patlayıcı Polimer|Holo-Kristal Tozu|Sıvı Krom|Drone Kanat Plakası|Nanit Kanı|Sentetik Nörotoksin|Kevlar Pul Plaka|Taşlaşmış Optik Sensör|Altın Biyo-Tüy|Termal Çekirdek|Grafen Plaka|İyon Akü|Foton Akü|Karartma Çipi|Saf Veri Çipi',
    p: 'Med-Stim|Travma Ekibi Stimi|Isıtıcı Stim|Soğutma Stimi|Refleks Stimi|Bayılt-Uyut Stimi|Gece Görüş Stimi|Sessiz Adım Stimi|Termo-Optik Stim|Subdermal Zırh Stimi|RAM Doldurucu Stim|Adrenalin Stimi|Biyo-Onarım Hapı|Uyanık Kal Hapı|Sakin Mod Hapı|Flaş Granül|Duman Granülü|Kevlar Med-Spreyi|Termit Granülü|Kriyo Granül|Detoks Kartuşu|Nörotoksin Bıçak Kaplaması|Uyuşturucu Gaz Kartuşu|Sinir Kilitleyen Virüs|Termal Namlu Modu|Kriyo Namlu Modu|UV Işın Modu|Optik Kamuflaj Modu|Nöral İşlemci İmplantı|Yeniden Başlatma İmplantı|Ejder Çekirdeği Stimi|Hayalet Protokol Stimi|Kehanet Algoritması İmplantı|Titan Kas Stimi',
    rol: 'Bir netrunner|Bir paralı solo|Bir sokak çetesi üyesi|Bir şirket ajanı|Bir taksi şoförü|Bir sokak müzisyeni|Bir fikser|Bir medya muhabiri' },

  { id: 'mha', ad: 'My Hero Academia', ic: '🦸', us: 'Destek Mühendisi', zar: 'Zeka (Tamirci aletleri)', g: 'yetenek', rp: 'Yetenek', dk: 'kötülere ve yapay canavarlara', nm: 'jp',
    kat: 'Bitki & ilaç|Malzeme & alaşım|Canavar dokusu|Yetenek örneği',
    tl: 'Serum Tankı,Karıştır;Kapsül Presi,Presle;Laboratuvar İmbiği,Damıt;Prototip Tezgâhı,Prototipe dönüştür',
    tr: 'Destek serumu/6|Kurtarma hapı/2|Destek bombası/6|Kostüm jeli/6|Kostüm modu/6|Bastırıcı serum/3|Panzehir/3|Destek ekipmanı/6',
    i: 'Şifa Jeli Bitkisi|Isı Ped Çiçeği|Soğutucu Mentol Otu|Gölge Mantarı|Kaya Tuzu Plakası|Steril Su|Sakinleştirici Lavanta|Kızıl Kök Ekstresi|Toksik Sarmaşık|Elektrik Yaprağı|Fiber Kum|Karbon Lif Tozu|Nitro Jel|Parlak Kristal Tozu|Kararsız Sıvı Metal|Yarasa Sonar Plakası|Rejenerasyon Kan Örneği|Felç Toksini Örneği|Zırh Pulu Örneği|Taşlaştıran Göz Lensi|Anka Tüyü Örneği|Isı Yeteneği Hücresi|Sertleşme Yeteneği Hücresi|Rüzgâr Yeteneği Hücresi|Işık Yeteneği Hücresi|Gölge Yeteneği Hücresi|Saf Yetenek Kristali',
    p: 'İlk Yardım Serumu|Acil Kurtarma Serumu|Termal Serum|Soğutma Serumu|Hız Serumu|Uyku Serumu|Gece Görüş Serumu|Gizlenme Serumu|Görünmezlik Serumu|Sertleşme Serumu|Yetenek Şarj Serumu|Kahraman Yüreği Serumu|Kurtarma Hapı|Devriye Hapı|Panik Önleyici Hap|Flaş Bomba|Sis Bombası|Darbe Emici Jel|Alev Bombası|Buz Bombası|Panzehir Enjektörü|Bıçak Toksin Kaplaması|Uyutucu Bastırıcı|Felç Bastırıcı Serum|Alev Silah Modu|Buz Silah Modu|Işık Silah Modu|Gölge Pelerin Modu|Odak Visörü|Yaşam Destek Ünitesi|Ejder Zırhı Serumu|Hayalet Pelerin Serumu|Öngörü Gözlüğü|Güç Artırıcı Serum',
    rol: 'Bir kahraman stajyeri|Bir ajans kahramanı|Bir kurtarma ekibi üyesi|Bir destek bölümü öğrencisi|Bir yeraltı kahramanı|Bir polis memuru|Bir yardımcı kahraman|Yetenekli bir sivil' },

  { id: 'lookism', ad: 'Lookism', ic: '👊', us: 'Takviye Ustası', zar: 'Bilgelik (Aşçı gereçleri)', g: 'dövüş gücü', rp: 'Kararlılık', dk: 'çete üyelerine ve kiralık dövüşçülere', nm: 'kr',
    kat: 'Market bitkisi|Mutfak & mineral|Hayvan ürünü|Gizli öz',
    tl: 'Mutfak Tenceresi,Kaynat;Blender,Karıştır;Kimya Seti,Damıt;Büyükannenin Ocağı,Gece boyu demle',
    tr: 'Enerji içeceği/7|Spor takviyesi/2|Sokak hilesi/8|Spor merhemi/0|Sargı hilesi/8|Bayıltıcı ilaç/3|Ayıltıcı/3|Gizli tarif/7',
    i: 'Aloe Vera|Acı Biber|Nane|Kara Mantar|Kaya Tuzu|Maden Suyu|Papatya|Kızıl Ginseng|Zehirli Sarmaşık|Kafein Yaprağı|Pudra Şekeri|Demir Takviyesi|Biber Gazı Kristali|Parlak Sim|Kararsız Kimyasal|Gece Kuşu Tüyü|Yılan Kanı Toniği|Akrep Zehri|Timsah Derisi|Taşlaşmış Balık Gözü|Altın Kuş Tüyü|Ateş Sosu Özü|Protein Özü|Taurin Özü|Vitamin Özü|Gece Gölgesi Özü|Büyükannenin Gizli Özü',
    p: 'Toparlanma İçeceği|Hastane Kaçkını Tonik|Sıcak Zencefil Toniği|Buzlu Elektrolit|Çeviklik Enerjisi|Uyku Toniği|Gece Gözü Toniği|Gizli Takip Toniği|Kalabalıkta Kaybolma Toniği|Taş Kas Toniği|Kararlılık İçeceği|Cesaret Toniği|Ağrı Kesici Takviye|Sınav Gecesi Takviyesi|Sakinlik Takviyesi|Göz Kamaştıran Sim|Duman Bombası|Morluk Merhemi|Biber Gazı Bombası|Kaygan Buz Tuzu|Ayıltıcı Tuz|Bıçak Sargısı Zehri|Bayıltan Damla|Felç Eden Sprey|Kızgın Sargı|Buzlu Sargı|Parlayan Sargı|Gölge Kapüşon Spreyi|Odak Tarifi|Mucize Dönüş Çorbası|Ejder Gücü Toniği|Hayalet Kapüşon Toniği|Önsezi Çayı|Dev Kas Toniği',
    rol: 'Bir lise kavgacısı|Bir çete lideri|Bir video yayıncısı dövüşçü|Bir yarı zamanlı kasiyer|Bir boks kulübü üyesi|Bir model|Bir kiralık dövüşçü|Bir okul başkanı' },

  { id: 'opm', ad: 'One Punch Man', ic: '🥊', us: 'Kahraman Aşçısı', zar: 'Bilgelik (Aşçı gereçleri)', g: 'esper gücü', rp: 'Esper', dk: 'canavarlara ve robotlara', nm: 'jp',
    kat: 'Süpermarket ürünü|Mineral & hurda|Canavar parçası|Laboratuvar özü',
    tl: 'Pirinç Pişirici,Pişir;Mutfak Havanı,Döv;Dernek Laboratuvarı,Damıt;Gizli Laboratuvar Tankı,Tankta olgunlaştır',
    tr: 'Ev yemeği/7|Dernek takviyesi/2|Kahraman bombası/6|Tıbbi jel/0|Ekipman kaplaması/6|Canavar zehri/3|Panzehir/3|Laboratuvar özü/6',
    i: 'İndirimli Ispanak|Acı Kırmızı Biber|Buzdolabı Marulu|Kanalizasyon Mantarı|Sofra Tuzu|Musluk Suyu|Papatya Çayı|Kızıl Turp|Şüpheli Yaban Otu|Şimşek Lahanası|Cam Kırığı Kumu|Demir Plaka Tozu|Patlayıcı Kükürt|Meteor Tozu|Sıvı Metal|Dev Sivrisinek Kanadı|Rejeneratif Canavar Eti|Dev Örümcek Zehri|Zırhlı Canavar Kabuğu|Taşlaşmış Canavar Gözü|Altın Horoz Tüyü|Alev Çekirdeği|Granit Çekirdeği|Rüzgâr Çekirdeği|Işık Çekirdeği|Karanlık Madde Çekirdeği|Esper Kristali',
    p: 'Antrenman Sonrası Çorbası|Hastane Kaçırtan Güveç|Kış Ayı Güveci|Serin Soğuk Erişte|Koşu Sonrası Muz Smoothie|Ninni Sütü|Gece Gözü Havuç Çorbası|Sessiz Adım Çayı|Görünmez Çorba|Taş Karın Güveci|Esper Pilavı|Kahraman Yüreği Kebabı|Dernek Ağrı Kesicisi|Devriye Takviyesi|Panik Kesici|Flaş Bomba|Duman Bombası|Darbe Jeli|Napalm Bombası|Buz Bombası|Canavar Panzehiri|Canavar Diş Zehri|Bayıltıcı Gaz|Felç Zehri|Alev Kaplama|Buz Kaplama|Işın Kaplama|Gölge Kaplama|Esper Odak Özü|Diriltme Özü|Ejder Seviyesi Güveç|Hayalet Ninja Çorbası|Kehanet Özü|Dev Kas Güveci',
    rol: 'C sınıfı bir kahraman|Bir dernek bilim insanı|Bir sokak satıcısı|Bir dövüş sanatları öğrencisi|Kiralık bir ninja|B sınıfı bir kahraman|Bir sivil|Bir robot tamircisi' },

  { id: 'jjk', ad: 'Jujutsu Kaisen', ic: '👁️', us: 'Büyü Aleti Ustası', zar: 'Zeka (Simyacı malzemeleri)', g: 'lanet enerjisi', rp: 'Lanet enerjisi', dk: 'lanetlere', nm: 'jp',
    kat: 'Tapınak bitkisi|Taş & mühür|Lanet parçası|Lanet özü',
    tl: 'Tapınak Kazanı,Kaynat;Mühür Havanı,Döv;Lanet İmbiği,Damıt;Mühürlü Sunak,Bariyer içinde beklet',
    tr: 'Lanetli iksir/1|Koruyucu muska/5|Muska tozu/5|Mühür merhemi/5|Lanetli alet/0|Lanet zehri/3|Lanet arındırıcı/3|Lanetli eşya/0',
    i: 'Tapınak Pelin Otu|Kırmızı Kamelya|Kış Dağı Yosunu|Lanetli Mantar|Arınma Tuzu|Kutsal Kaynak Suyu|Sakinlik Sarmaşığı|Kızıl Bağ Kökü|Zehirli Kamelya Yaprağı|Yıldırım Bambusu|Ofuda Kumu|Demir Mühür Tozu|Lanetli Kükürt|Ay Mühür Taşı|Kararsız Lanet Damlası|Lanet Yarasası Kanadı|Rejeneratif Lanet Eti|Örümcek Laneti Zehri|Zırhlı Lanet Pulu|Taşlaşmış Lanet Gözü|Kızıl Turna Tüyü|Ateş Laneti Özü|Toprak Mühür Özü|Rüzgâr Laneti Özü|Arınma Işığı Özü|Kara Lanet Özü|Lanetli Kemik Parçası',
    p: 'Yara Kapatan Su|Büyük Arınma Suyu|Sıcak Mühür Suyu|Serin Bariyer Suyu|Hızlı Adım Suyu|Uyku Laneti Suyu|Lanet Gözü Suyu|Varlık Gizleyen Su|Görünmezlik Laneti|Taş Beden Laneti|Lanet Enerjisi Suyu|Kararlılık Suyu|Şifa Muskası|Uyanıklık Muskası|Zihin Koruma Muskası|Arınma Işığı Tozu|Bariyer Sisi Tozu|Mühür Merhemi|Ateş Mühür Tozu|Buz Mühür Tozu|Lanet Arındırıcı|Lanetli Bıçak Zehri|Uyutan Lanet|Bağlayan Lanet|Alevli Lanetli Alet|Buzlu Lanetli Alet|Kutsal Işık Aleti|Gölge Pelerin Aleti|Lanet Odak Kolyesi|Ruh Bağlayan Kemik|Ejder Laneti İksiri|Bariyer Peçesi Laneti|Kehanet Gözü|Dev Laneti İksiri',
    rol: 'Dördüncü derece bir büyücü|Bir büyü okulu öğrencisi|Lanetleri görebilen bir sivil|Bir yardımcı ajan|Lanetli bir sivil|Bir tapınak rahibi|Yaralı ikinci derece bir büyücü|Bir lanet avcısı' },

  { id: 'solo', ad: 'Solo Leveling', ic: '🗡️', us: 'Zanaatkâr', zar: 'Zeka (Simyacı malzemeleri)', g: 'mana', rp: 'Mana', dk: 'gölgelere ve iblis canavarlara', nm: 'kr',
    kat: 'Zindan bitkisi|Mana kristali|Canavar parçası|Mana özü',
    tl: 'Lonca Kazanı,Kaynat;Mana Havanı,Döv;Zindan İmbiği,Damıt;Kapı Ocağı,Kapı enerjisinde beklet',
    tr: 'İksir/1|Hap/2|Taktik zanaat/8|Güçlendirme merhemi/0|Silah güçlendirmesi/4|Zehir/3|Panzehir/3|Zanaat eşyası/4',
    i: 'Zindan Şifa Otu|Lav Çiçeği|Buz Zindanı Yosunu|Gölge Mantarı|Mana Tuzu|Arıtılmış Mana Suyu|Uyku Sarmaşığı|Ork Kanı Kökü|Zehirli Kertenkele Otu|Yıldırım Otu|E Seviye Kristal Kumu|D Seviye Demir Tozu|Kararsız Lav Kükürdü|C Seviye Mana Kristali|Kararsız Mana Damlası|Dev Yarasa Kanadı|Troll Kanı|Dev Örümcek Zehri|Yer Ejderi Pulu|Taş Bakışlı Canavar Gözü|Ateş Kuşu Tüyü|Ateş Kristali Özü|Toprak Kristali Özü|Rüzgâr Kristali Özü|Işık Kristali Özü|Gölge Kristali Özü|S Seviye Mana Çekirdeği',
    p: 'Düşük Şifa İksiri|Yüksek Şifa İksiri|Sıcaklık İksiri|Ateş Direnci İksiri|Çeviklik İksiri|Uyku İksiri|Karanlık Görüş İksiri|Gizlilik İksiri|Görünmezlik İksiri|Dayanıklılık İksiri|Mana İksiri|Cesaret İksiri|Acil Şifa Hapı|Uyanıklık Hapı|Zihin Direnci Hapı|Flaş Kristali|Duman Kristali|Zırh Güçlendirme Merhemi|Patlayıcı Kristal|Buz Kristali|Panzehir|Zehirli Hançer Kaplaması|Uyku Zehri|Felç Zehri|Alev Silah Güçlendirmesi|Buz Silah Güçlendirmesi|Kutsal Silah Güçlendirmesi|Gölge Pelerin Güçlendirmesi|Mana Odak Kolyesi|Diriliş Kristali|Ejder Kanı İksiri|Gölge Peçesi İksiri|Kehanet Kristali|Dev Gücü İksiri',
    rol: 'E seviye bir avcı|Bir lonca baskın ekibi üyesi|Bir avcı derneği memuru|Bir şifacı avcı|Bir tank avcı|Bir lonca başkanı|Bir taşıyıcı|Bir suikastçı avcı' },

  { id: 'hxh', ad: 'Hunter x Hunter', ic: '🃏', us: 'Gurme Avcı', zar: 'Bilgelik (Aşçı gereçleri)', g: 'Nen', rp: 'Nen', dk: 'Nen canavarlarına ve lanetli varlıklara', nm: 'west',
    kat: 'Yabani bitki|Mineral|Büyülü hayvan parçası|Nen özü',
    tl: 'Gurme Avcı Tenceresi,Pişir;Taş Havan,Döv;Zehir İmbiği,Damıt;Nen Sunağı,Nen ile mühürle',
    tr: 'Avcı yemeği/7|İlaç/2|Avcı tuzağı/8|Merhem/0|Nen aşılı silah/0|Zehir/3|Panzehir/3|Nen eşyası/0',
    i: 'Orman Şifa Otu|Yanardağ Biberi|Kar Lotusu|Ölüm Mantarı|Kaya Tuzu|Şelale Suyu|Uyku Çiçeği|Kızıl Kök|Zehirli Sarmaşık|Şimşek Meyvesi|Kum Saati Kumu|Demir Tozu|Kararsız Kükürt|Ay Taşı Tozu|Civa Damlası|Gece Yarasası Kanadı|Büyülü Hayvan Kanı|Dev Akrep Zehri|Zırhlı Kertenkele Pulu|Taş Bakışlı Kurbağa Gözü|Gökkuşağı Kuşu Tüyü|Alev Nen Özü|Toprak Nen Özü|Rüzgâr Nen Özü|Işık Nen Özü|Gölge Nen Özü|Saf Nen Kristali',
    p: 'Avcı Şifa Çorbası|Büyük Avcı Ziyafeti|Dağ Kampı Çorbası|Serinleten Meyve Şerbeti|Hızlı Adım Eriştesi|Uyku Çorbası|Gece Avcısı Çorbası|Sessiz Adım Çayı|Görünmez Avcı Yemeği|Demir Beden Güveci|Nen Toplayan Pilav|Avcı Yüreği Kebabı|İlk Yardım Hapı|Uykusuzluk İlacı|Sakinlik İlacı|Göz Kamaştıran Tuzak|Duman Tuzağı|Demir Deri Merhemi|Ateş Tuzağı|Buz Tuzağı|Panzehir|Bıçak Zehri|Uyutucu Zehir|Felç Zehri|Alev Nen Silahı|Buz Nen Silahı|Işık Nen Silahı|Gölge Nen Pelerini|Nen Odak Kartı|Ölü Kaldıran Nen Kartı|Ejder Kanı Ziyafeti|Gizli Varlık Çorbası|Kâhin Kartı|Dev Kuvvet Ziyafeti',
    rol: 'Bir lisanslı avcı|Bir avcı adayı|Bir gurme avcı|Bir hazine avcısı|Bir mafya koruması|Bir dövüş kulesi dövüşçüsü|Bir kara liste avcısı|Bir arkeolog avcı' },

  { id: 'naruto', ad: 'Naruto', ic: '🍥', us: 'Tıbbi Ninja', zar: 'Zeka (Herbalizm takımı)', g: 'çakra', rp: 'Çakra', dk: 'hortlaklara ve çağrılmış canavarlara', nm: 'jp',
    kat: 'Şifalı ot|Mineral|Hayvan parçası|Çakra özü',
    tl: 'Köy Tenceresi,Pişir;Ninja Havanı,Döv;Tıbbi İmbik,Damıt;Mühür Çemberi,Mühürle',
    tr: 'Şifalı yemek/7|Asker hapı/2|Ninja bombası/0|Tıbbi merhem/0|Kunai kaplaması/0|Zehir/3|Panzehir/3|Mühür parşömeni/5',
    i: 'Şifalı Yaprak|Ateş Ülkesi Biberi|Kar Ülkesi Yosunu|Bataklık Mantarı|Dağ Tuzu|Kaynak Suyu|Ninni Çiçeği|Kızıl Kök|Zehir Otu|Yıldırım Ülkesi Otu|Kum Ülkesi Kumu|Demir Tozu|Patlayıcı Kükürt|Ay Taşı Tozu|Civa Damlası|Gece Yarasası Kanadı|Dev Semender Kanı|Dev Örümcek Zehri|Dev Kaplumbağa Kabuğu|Taş Yılan Gözü|Ateş Kuşu Tüyü|Ateş Çakrası Özü|Toprak Çakrası Özü|Rüzgâr Çakrası Özü|Işık Çakrası Özü|Gölge Çakrası Özü|Saf Çakra Kristali',
    p: 'Şifalı Ramen|Büyük Şifa Güveci|Ateş Ülkesi Çorbası|Kar Şerbeti|Hızlı Adım Onigirisi|Uyku Çayı|Gece Görüşü Çorbası|Sessiz Adım Çayı|Görünmezlik Çorbası|Demir Beden Güveci|Çakra Dolduran Ramen|Ateş İradesi Kebabı|Asker Hapı|Nöbet Hapı|Sakin Zihin Hapı|Flaş Bombası|Sis Bombası|Tıbbi Merhem|Patlayıcı Toz Bombası|Buz Bombası|Panzehir|Kunai Zehri|Uyku Zehri|Felç Zehri|Alev Kunai Kaplaması|Buz Kunai Kaplaması|Işık Kunai Kaplaması|Gölge Pelerin Kaplaması|Çakra Odak Parşömeni|Diriliş Mühür Parşömeni|Ejder Kanı Çorbası|Gölge Peçesi Çorbası|Kehanet Parşömeni|Dev Kuvvet Güveci',
    rol: 'Bir genin|Bir chunin takım lideri|Bir tıbbi ninja|Maskeli bir özel birlik ajanı|Bir köy ramen aşçısı|Kaçak bir ninja|Bir sınır muhafızı|Bir tüccar kervanı sahibi' },

  { id: 'tog', ad: 'Tower of God', ic: '🗼', us: 'Kule Simyacısı', zar: 'Zeka (Simyacı malzemeleri)', g: 'shinsu', rp: 'Shinsu', dk: 'Kule canavarlarına ve gölgelere', nm: 'kr',
    kat: 'Kat bitkisi|Kat minerali|Kule canavarı|Shinsu özü',
    tl: 'Shinsu Kazanı,Kaynat;Kule Havanı,Döv;Shinsu İmbiği,Damıt;Fener Sunağı,Shinsu akıntısında beklet',
    tr: 'Shinsu iksiri/1|Kule hapı/2|Tuzak eşyası/8|Merhem/0|İğne kaplaması/0|Zehir/3|Panzehir/3|Kule eşyası/8',
    i: 'Kat Şifa Otu|Kızıl Kat Çiçeği|Buzul Katı Yosunu|Gölge Katı Mantarı|Shinsu Tuzu|Saf Shinsu Suyu|Uyku Sarmaşığı|Kızıl Kök|Zehirli Kat Otu|Şimşek Otu|Fener Kumu|Kule Demiri Tozu|Kararsız Kükürt|Işık Kristali Tozu|Kararsız Shinsu Damlası|Gece Kuşu Kanadı|Dev Yılan Kanı|Kule Örümceği Zehri|Su Ejderi Pulu|Taş Bakışlı Balık Gözü|Ateş Kuşu Tüyü|Ateş Shinsusu Özü|Toprak Shinsusu Özü|Rüzgâr Shinsusu Özü|Işık Shinsusu Özü|Kara Shinsu Özü|Saf Shinsu Kristali',
    p: 'Shinsu Şifa İksiri|Büyük Shinsu Şifası|Sıcak Akıntı İksiri|Serin Akıntı İksiri|Hız Akıntısı İksiri|Uyku Akıntısı İksiri|Gece Gözü İksiri|Gizlenme İksiri|Görünmezlik İksiri|Shinsu Kalkanı İksiri|Shinsu Dolduran İksir|Cesaret İksiri|Acil Şifa Hapı|Uyanıklık Hapı|Sakin Zihin Hapı|Flaş Tuzağı|Sis Tuzağı|Kalkan Merhemi|Patlama Tuzağı|Buz Tuzağı|Panzehir|Zehirli İğne Kaplaması|Uyku Zehri|Felç Zehri|Alev İğne Kaplaması|Buz İğne Kaplaması|Işık İğne Kaplaması|Gölge Pelerin Kaplaması|Odak Feneri|Diriliş Feneri|Ejder Kanı İksiri|Gölge Peçesi İksiri|Kehanet Feneri|Dev Gücü İksiri',
    rol: 'Bir tırmanıcı|Bir fener taşıyıcı|Bir dalga kontrolcüsü|Bir mızrak taşıyıcı|Bir kılavuz|Üst katlardan bir rütbeli|Bir kat yöneticisi|Büyük bir ailenin hizmetkârı' },

  { id: 'overgeared', ad: 'Overgeared (sanal oyun)', ic: '🔨', us: 'Demirci', zar: 'Zeka (Demirci aletleri)', g: 'mana', rp: 'Mana', dk: 'ölümsüzlere ve iblislere', nm: 'west',
    kat: 'Bitki|Cevher|Canavar düşürmesi|Öz taşı',
    tl: 'Simya Kazanı,Kaynat;Örs Havanı,Döv;Demirci İmbiği,Damıt;Efsanevi Örs,Efsanevi ateşte döv',
    tr: 'İksir/1|Hap/2|Bomba/8|Güçlendirme merhemi/0|Bileme taşı/4|Zehir/3|Panzehir/3|Efsanevi zanaat/4',
    i: 'Yeşil Şifa Otu|Kor Çiçeği|Kırağı Otu|Zehirli Mantar|Tuz Cevheri|Temiz Kaynak Suyu|Uyku Sarmaşığı|Ork Kökü|Engerek Otu|Şimşek Otu|Cam Kumu|Demir Cevheri|Kükürt Cevheri|Mithril Tozu|Kararsız Civa|Goblin Yarasa Kanadı|Troll Kanı|Dev Örümcek Zehri|Nadir Ejder Pulu|Nadir Bazilisk Gözü|Efsanevi Anka Tüyü|Ateş Taşı|Toprak Taşı|Rüzgâr Taşı|Işık Taşı|Gölge Taşı|Efsanevi Öz Taşı',
    p: 'Küçük Can İksiri|Büyük Can İksiri|Isınma İksiri|Ateş Direnci İksiri|Hareket Hızı İksiri|Uyku İksiri|Karanlık Görüş İksiri|Gizlilik İksiri|Görünmezlik İksiri|Savunma İksiri|Mana İksiri|Cesaret İksiri|Acil Can Hapı|Uyanıklık Hapı|Zihin Direnci Hapı|Flaş Bombası|Duman Bombası|Zırh Güçlendirme Merhemi|Ateş Bombası|Buz Bombası|Panzehir|Hançer Zehri|Uyku Zehri|Felç Zehri|Alev Bileme Taşı|Buz Bileme Taşı|Kutsal Bileme Taşı|Gölge Bileme Taşı|Büyü Odak Yüzüğü|Diriliş Taşı|Ejder Kanı İksiri|Gölge Peçesi İksiri|Kâhin Yüzüğü|Dev Gücü İksiri',
    rol: 'Bir lonca tankı|Bir büyücü oyuncu|Bir köylü NPC|Bir sıralama oyuncusu|Bir paralı oyuncu|Bir lonca zanaatkârı|Bir krallık şövalyesi NPC|Yeni başlayan bir oyuncu' },

  { id: 'pickmeup', ad: 'Pick Me Up', ic: '🎰', us: 'Zanaatkâr', zar: 'Zeka (Simyacı malzemeleri)', g: 'mana', rp: 'Mana', dk: 'iblislere ve zindan patronlarına', nm: 'west',
    kat: 'Zindan bitkisi|Zindan cevheri|Canavar düşürmesi|Kristal öz',
    tl: 'Kamp Kazanı,Kaynat;Zanaat Havanı,Döv;Zindan İmbiği,Damıt;Çağrı Sunağı,Çağrı ışığında beklet',
    tr: 'İksir/1|Hap/2|Savaş eşyası/8|Güçlendirme merhemi/0|Ekipman güçlendirmesi/4|Zehir/3|Panzehir/3|Uyanış eşyası/8',
    i: '1★ Şifa Otu|Alev Çiçeği|Buz Çiçeği|Zehir Mantarı|Tuz Taşı|Mavi Kaynak Suyu|Uyku Çiçeği|Kırmızı Kök|Zehirli Diken|Yıldırım Otu|Kristal Kum|Demir Cevheri|Kararsız Kükürt|Yıldız Taşı|Kararsız Civa|Gece Yarasası Kanadı|Troll Kanı|Dev Örümcek Zehri|Wyvern Pulu|Medusa Gözü|Anka Tüyü|Ateş Kristali|Toprak Kristali|Rüzgâr Kristali|Işık Kristali|Karanlık Kristal|5★ Uyanış Kristali',
    p: 'Küçük Can İksiri|Büyük Can İksiri|Soğuk Direnci İksiri|Ateş Direnci İksiri|Hız Takviyesi İksiri|Uyku İksiri|Karanlık Görüş İksiri|Gizlilik Takviyesi İksiri|Görünmezlik İksiri|Savunma Takviyesi İksiri|Mana İksiri|Moral İksiri|Acil Can Hapı|Uyanıklık Hapı|Panik Önleyici Hap|Flaş Taşı|Duman Taşı|Zırh Takviyesi Merhemi|Ateş Bombası|Buz Bombası|Panzehir|Hançer Zehri|Uyku Zehri|Felç Zehri|Ateş Elementi Güçlendirmesi|Buz Elementi Güçlendirmesi|Işık Elementi Güçlendirmesi|Karanlık Elementi Güçlendirmesi|Beceri Odak Kristali|Diriliş Kristali|Ejder Kanı İksiri|Gölge Peçesi İksiri|Kehanet Kristali|Titan Gücü İksiri',
    rol: 'Bir 1★ kahraman|Bir tank kahraman|Bir şifacı kahraman|Bir okçu kahraman|Bir 5★ kahraman|Bir köy NPC’si|Bir zindan tüccarı|Bir büyücü kahraman' },

  { id: 'blackclover', ad: 'Black Clover', ic: '🍀', us: 'Büyü Aleti Ustası', zar: 'Zeka (Simyacı malzemeleri)', g: 'mana', rp: 'Mana', dk: 'iblislere ve lanetli büyücülere', nm: 'west',
    kat: 'Büyülü bitki|Mana taşı|Büyülü yaratık|Mana özü',
    tl: 'Kraliyet Kazanı,Kaynat;Rün Havanı,Döv;Mana İmbiği,Damıt;Yonca Sunağı,Dolunay manasında beklet',
    tr: 'İksir/1|Muska/5|Büyü tozu/0|Büyü merhemi/0|Büyü aleti/5|Lanet/3|Lanet kırıcı/3|Lanetli eşya/0',
    i: 'Yonca Yaprağı|Alev Gülü|Buz Çanı Çiçeği|Kara Mantar|Mana Tuzu|Kristal Göl Suyu|Uyku Sarmaşığı|Kızıl Mana Kökü|Engerek Yaprağı|Yıldırım Lalesi|Mana Kumu|Demir Rün Tozu|Kararsız Kükürt|Ay Mana Taşı|Kararsız Civa|Gece Kuzgunu Kanadı|Troll Kanı|Dev Örümcek Zehri|Ateş Ejderi Pulu|Taşlaştıran Göz|Anka Tüyü|Ateş Manası Özü|Toprak Manası Özü|Rüzgâr Manası Özü|Işık Manası Özü|Karanlık Manası Özü|İblis Kristali',
    p: 'Şifa İksiri|Büyük Şifa İksiri|Sıcak Mana İksiri|Ateş Kalkanı İksiri|Rüzgâr Süpürgesi İksiri|Uyku İksiri|Gece Gözü İksiri|Gizlenme İksiri|Görünmezlik İksiri|Demir Beden İksiri|Mana İksiri|Aslan Yüreği İksiri|Şifa Muskası|Uyanıklık Muskası|Zihin Kalkanı Muskası|Işık Büyüsü Tozu|Sis Büyüsü Tozu|Kalkan Büyüsü Merhemi|Alev Büyüsü Tozu|Buz Büyüsü Tozu|Lanet Kırıcı|Zehir Laneti|Uyku Laneti|Felç Laneti|Alev Kılıcı Aleti|Buz Kılıcı Aleti|Işık Kılıcı Aleti|Gölge Pelerini Aleti|Mana Odak Yüzüğü|Diriliş Yüzüğü|Ejder Kanı İksiri|Gölge Peçesi İksiri|Kehanet Aynası|Dev Gücü İksiri',
    rol: 'Bir sihirli şövalye|Bir köylü büyücü|Bir soylu büyücü|Bir şövalye takımı kaptanı|Bir kilise rahibesi|Bir büyü kitabı kulesi öğrencisi|Bir sınır muhafızı|Kaçak bir lanet büyücüsü' },

  { id: 'martialpeak', ad: 'Martial Peak', ic: '⛰️', us: 'Hap Ustası', lv: 'Hap Çırağı|Ölümlü Derece|Yer Derecesi|Gök Derecesi|Kutsal Derece|Ölümsüz Derece',
    zar: 'Zeka (Herbalizm takımı)', g: 'qi', rp: 'Kutsal qi', dk: 'iblis ırkına ve ruh canavarlarına', nm: 'cn',
    kat: 'Ruhani ot|Değerli maden|Canavar çekirdeği|Dao özü',
    tl: 'Bakır Hap Kazanı,Kaynat;Taş Değirmen,Öğüt;Ruh Fırını,Arıt;Gökkubbe Fırını,Gök şimşeğinde arıt',
    tr: 'İksir/1|Hap/2|Hap tozu/2|Merhem/0|Silah yağı/0|Zehir hapı/3|Arındırma hapı/3|Kutsal hap/2',
    i: 'Gümüş Ay Otu|Kızıl Güneş Çiçeği|Bin Yıllık Kar Lotusu|Gölge Ruh Mantarı|Kutsal Tuz Kristali|Ruh Pınarı Suyu|Dinginlik Orkidesi|Ejder Kanı Kökü|Mor Zehir Otu|Gök Gürültüsü Meyvesi|Altın Kum|Kara Demir Cevheri|Yer Alevi Kükürdü|Yıldız Kristali Tozu|Kaos Civa Damlası|Gölge Kartal Tüyü|Kadim Canavar Kanı|Yedi Renk Örümcek Zehri|Kara Ejder Pulu|Taş Kaplumbağa Gözü|Kızıl Anka Tüyü|Gök Alevi Özü|Dağ Damarı Özü|Fırtına Dao Özü|Güneş Dao Özü|Yin Ay Özü|Dao Kaynağı Kristali',
    p: 'Kemik Onaran İksir|Hayat Kurtaran Kutsal İksir|Sıcak Yang İksiri|Serin Yin İksiri|Uçan Adım İksiri|Ruh Dinlendiren Çay|Gök Gözü İksiri|Gölge Saklanma İksiri|Boşlukta Kaybolma İksiri|Altın Beden İksiri|Ruh Gücü İksiri|Savaş Ruhu İksiri|Yara Kapatan Hap|Ruh Uyanıklığı Hapı|Kalp Koruma Hapı|Güneş Patlaması Tozu|Kara Sis Tozu|Altın Deri Merhemi|Yer Alevi Tozu|Kar Fırtınası Tozu|Bin Zehir Arındırma Hapı|Ruh Kemiren Zehir Hapı|Ruh Uyutan Zehir Hapı|Damar Donduran Zehir Hapı|Güneş Alevi Kılıç Yağı|Ay Ayazı Kılıç Yağı|Kutsal Işık Kılıç Yağı|Gölge Dao Yağı|Dao Odak Hapı|Ruh Geri Çağıran Kutsal Hap|Ejder Damarı İksiri|Boşluk Gizlenme İksiri|Göğün İradesi Hapı|Dağ Taşıyan İksir',
    rol: 'Bir dış tarikat müridi|Bir tarikat hazine bekçisi|Bir ruh canavarı avcısı|Gezgin bir yetişimci|Bir şehir lordunun muhafızı|Bir simya loncası kâtibi|Genç bir aile efendisi|Kaçak bir iblis yetişimcisi' },

  { id: 'tdg', ad: 'Tales of Demons and Gods', ic: '🐼', us: 'Simyacı', lv: 'Çırak|Bronz Simyacı|Gümüş Simyacı|Altın Simyacı|Efsanevi Simyacı|Kutsal Simyacı',
    zar: 'Zeka (Herbalizm takımı)', g: 'ruh gücü', rp: 'Ruh gücü', dk: 'iblis ruhlarına ve kara tarikat üyelerine', nm: 'cn',
    kat: 'Ruh otu|Rün taşı|İblis canavarı parçası|İblis ruhu',
    tl: 'Hap Kazanı,Kaynat;Rün Havanı,Döv;Ruh İmbiği,Damıt;Kutsal Rün Dizisi,Rün dizisinde beklet',
    tr: 'İksir/1|Hap/2|Rün tozu/0|Merhem/0|Rün yağı/0|Zehir/3|Panzehir/3|İblis ruhu hapı/2',
    i: 'Gümüş Ay Çimeni|Kızıl Alev Otu|Buz Ruhu Çiçeği|Gölge İblisi Mantarı|Rün Tuzu|Ruh Gölü Suyu|Uyku Sarmaşığı|Kan Kaplan Kökü|Zehirli Akrep Otu|Yıldırım Kurt Otu|Rün Kumu|Kara Demir Tozu|Kararsız Kükürt|Ay Rün Taşı|Kararsız Civa|Gölge Şahin Kanadı|İblis Canavarı Kanı|Örümcek İblisi Zehri|Toprak Ejderi Pulu|Taş İblis Gözü|Alev Anka Tüyü|Alev İblisi Ruhu|Toprak İblisi Ruhu|Rüzgâr İblisi Ruhu|Işık İblisi Ruhu|Gölge İblisi Ruhu|Kadim İblis Ruhu',
    p: 'Can Yenileyen İksir|Büyük Can İksiri|Sıcak Ruh İksiri|Serin Ruh İksiri|Rüzgâr Kurdu İksiri|Uyku İksiri|Gece Kedisi İksiri|Gölge Adım İksiri|Görünmezlik İksiri|Taş Deri İksiri|Ruh Gücü İksiri|Kaplan Yüreği İksiri|Kan Dolduran Hap|Uyanık Ruh Hapı|Sakin Zihin Hapı|Işık Rünü Tozu|Sis Rünü Tozu|Demir Deri Merhemi|Alev Rünü Tozu|Buz Rünü Tozu|Panzehir|Akrep Zehri|Uyku Zehri|Felç Zehri|Alev Rünü Yağı|Buz Rünü Yağı|Işık Rünü Yağı|Gölge Rünü Yağı|Ruh Odak Hapı|Ruh Döndüren Hap|Ejder Kanı İksiri|Gölge Peçesi İksiri|Kehanet Hapı|Dev Gücü İksiri',
    rol: 'Bir akademi öğrencisi|Bir şehir muhafızı|Bir iblis canavarı avcısı|Bir aile ustası|Bir kara tarikat kaçkını|Bir simya loncası kâtibi|Bir ormancı|Genç bir efendi' },

  { id: 'apotheosis', ad: 'Apotheosis', ic: '🔥', us: 'Hap Ustası', lv: 'Çırak|Hap Hizmetkârı|Hap Ustası|Hap Kralı|Hap İmparatoru|Hap Tanrısı',
    zar: 'Zeka (Herbalizm takımı)', g: 'qi', rp: 'Kan özü', dk: 'iblislere ve kemik canavarlarına', nm: 'cn',
    kat: 'Ruhani ot|Maden|Canavar kanı & kemiği|Ölümsüz öz',
    tl: 'Yeşim Kazan,Kaynat;Kemik Havan,Döv;Kan Arıtma Fırını,Arıt;Ölümsüz Fırın,Ölümsüz alevde arıt',
    tr: 'İksir/1|Hap/2|Hap tozu/2|Kemik merhemi/0|Silah yağı/0|Zehir/3|Panzehir/3|Kan hapı/2',
    i: 'Altın Işık Otu|Kızıl Kan Çiçeği|Soğuk Ay Otu|Kemik Mantarı|Beyaz Kemik Tuzu|Ölümsüz Pınar Suyu|Ruh Dinlendiren Ot|Kan Damarı Kökü|Kara Engerek Otu|Gök Gürültüsü Otu|Altın Kum|Kara Demir Tozu|Cehennem Kükürdü|Yıldız Taşı Tozu|Kaos Civa|Kemik Yarasası Kanadı|Ejder Kanı Damlası|Bin Ayaklı Zehri|Kemik Ejderi Pulu|Taş Yılan Gözü|Kızıl Anka Tüyü|Ölümsüz Alev Özü|Kemik Dağı Özü|Fırtına Özü|Güneş Özü|Kara Ay Özü|Ölümsüz Ruh Özü',
    p: 'Kemik Yenileyen İksir|Kan Yenileyen Büyük İksir|Isıtan Kan İksiri|Soğuk Kan İksiri|Uçan Kartal İksiri|Ruh Uyutan Çay|Gece Gözü İksiri|Gölge Adım İksiri|Kaybolan Beden İksiri|Demir Kemik İksiri|Qi Toplayan İksir|Savaşçı Kanı İksiri|Kan Toplayan Hap|Ruh Uyanıklığı Hapı|Kalp Koruyan Hap|Göz Kör Eden Hap Tozu|Kara Sis Hap Tozu|Kemik Sertleştiren Merhem|Cehennem Ateşi Tozu|Soğuk Ay Tozu|Zehir Söken Panzehir|Bin Ayak Zehri|Ruh Uyutan Zehir|Kemik Kilitleyen Zehir|Ölümsüz Alev Kılıç Yağı|Soğuk Ay Kılıç Yağı|Altın Işık Kılıç Yağı|Kara Ay Yağı|Kan Odaklayan Hap|Ölümden Dönüş Kan Hapı|Ejder Kanı İksiri|Boşluk Peçesi İksiri|Göğü Gören Kan Hapı|Dev Kemik İksiri',
    rol: 'Bir hizmetkâr mürit|Bir iç tarikat müridi|Bir kan arıtıcı yetişimci|Bir tarikat yaşlısı|Bir köle yetişimci|Gezgin bir hap tüccarı|Bir tarikat cellâdı|Genç bir tarikat ustası' },

  { id: 'magicemperor', ad: 'Magic Emperor', ic: '😈', us: 'Şeytani Hekim', lv: 'Çırak|Şeytani Hekim|Kara Hap Ustası|Zehir Kralı|Şeytani Büyük Usta|Gece İmparatoru Hekimi',
    zar: 'Zeka (Zehirci takımı)', g: 'şeytani qi', rp: 'Şeytani qi', dk: 'hortlaklara ve ruh canavarlarına', nm: 'cn',
    kat: 'Zehirli ot|Kara maden|Şeytani canavar|Şeytani öz',
    tl: 'Şeytani Kazan,Kaynat;Kara Havan,Döv;Zehir Fırını,Arıt;Kara Gök Fırını,Kara alevde arıt',
    tr: 'Şeytani iksir/1|Şeytani hap/2|Zehir tozu/3|Merhem/0|Kan yağı/0|Zehir/3|Panzehir/3|Kara öz/0',
    i: 'Soluk Ay Otu|Kan Alevi Çiçeği|Ölüm Ayazı Otu|Ceset Mantarı|Kara Tuz|Ruh Kuyusu Suyu|Kâbus Sarmaşığı|Kan Kökü|Yılan Kalbi Otu|Kara Şimşek Otu|Kemik Kumu|Kara Demir Tozu|Cehennem Kükürdü|Kan Ay Taşı|Kaos Civa|Kan Yarasası Kanadı|Şeytani Canavar Kanı|Bin Zehir Örümceği|Kara Ejder Pulu|Taş Şeytan Gözü|Kızıl Anka Tüyü|Cehennem Ateşi Özü|Ceset Toprağı Özü|Kara Rüzgâr Özü|Kan Ay Işığı Özü|Mutlak Karanlık Özü|Şeytani Ruh Çekirdeği',
    p: 'Kan Dolduran İksir|Ölümü Kandıran İksir|Kan Alevi İksiri|Ölüm Ayazı İksiri|Kara Rüzgâr İksiri|Kâbussuz Uyku İksiri|Kan Gözü İksiri|Gölge Suikastçı İksiri|Hiçlik İksiri|Kara Demir Beden İksiri|Şeytani Qi İksiri|Kan Öfkesi İksiri|Şeytani Şifa Hapı|Uykusuz Kan Hapı|Kalbi Donduran Hap|Kör Eden Zehir Tozu|Kara Sis Zehir Tozu|Kara Demir Merhemi|Cehennem Ateşi Tozu|Ölüm Ayazı Tozu|Bin Zehir Panzehiri|Yılan Kalbi Zehri|Kâbus Zehri|Ruh Kilitleyen Zehir|Kan Alevi Yağı|Ölüm Ayazı Yağı|Kan Ay Işığı Yağı|Suikastçı Gölge Yağı|Şeytani Odak Özü|Ölüyü Kaldıran Kara Öz|Kara Ejder Kanı İksiri|Hiçlik Peçesi İksiri|Kan Ay Kehaneti Özü|Dev Şeytan İksiri',
    rol: 'Bir şeytani tarikat müridi|Bir saray hizmetkârı|Bir zehir ustası çırağı|Bir suikastçı|Bir doğru yol casusu|Bir kara pazar tüccarı|Yaralı bir şeytani savaşçı|Bir tarikat yaşlısının hizmetkârı' },

  { id: 'avatar', ad: 'Avatar: The Last Airbender', ic: '🌀', us: 'Çay Ustası', lv: 'Çırak|Çaycı|Şifacı|Çay Ustası|Bilge Usta|Dört Ulus Ustası',
    zar: 'Bilgelik (Herbalizm takımı)', g: 'bükme', rp: 'Ruhani', dk: 'kötü ruhlara ve karanlık ruhlara', nm: 'av',
    kat: 'Bitki & çay yaprağı|Taş & mineral|Hayvan parçası|Element özü',
    tl: 'Çaydanlık,Demle;Taş Havan,Döv;Bakır İmbik,Damıt;Ruh Dünyası Sunağı,Ruh dünyasında beklet',
    tr: 'Çay/1|Baharatlı yemek/7|Tütsü/0|Şifa merhemi/0|Bükücü yağı/0|Zehir/3|Panzehir/3|Ruh dünyası iksiri/1',
    i: 'Su Kabilesi Şifa Otu|Ateş Ulusu Acı Biberi|Kutup Buz Yosunu|Bataklık Mantarı|Toprak Krallığı Kaya Tuzu|Kutup Kaynak Suyu|Yasemin Çayı Yaprağı|Ginseng Kökü|Akrep Otu|Fırtına Çiçeği|Kristal Çöl Kumu|Kara Demir Tozu|Yanardağ Kükürdü|Ay Taşı Tozu|Kararsız Civa|Mağara Yarasası Kanadı|Ruh Balığı Özsuyu|Kör Örümcek Zehri|Ateş Ejderi Pulu|Dev Kaplumbağa Kabuğu|Gök Bizonu Tüyü|Ejder Ateşi Közü|Toprak Ruhu Taşı|Hava Tapınağı Rüzgârı|Güneş Işığı Özü|Kara Ruh Özü|Ruh Dünyası Kristali',
    p: 'Şifa Çayı|Büyük Şifa Çayı|Ateş Ulusu Isınma Çayı|Serin Nane Çayı|Rüzgâr Adımı Çayı|Yasemin Uyku Çayı|Gece Baykuşu Çayı|Gölge Adım Çayı|Sis Perdesi Çayı|Taş Deri Çayı|Bükme Gücü Çayı|Ejder Yüreği Çayı|Ginseng Köftesi|Acı Biberli Pilav|Tatlı Lotus Keki|Parlayan Tütsü|Sis Tütsüsü|Taş Deri Merhemi|Ateş Tozu Tütsüsü|Buz Ruhu Tütsüsü|Bataklık Panzehiri|Akrep İğnesi Zehri|Uyku Dumanı Zehri|Damar Kilitleyen Zehir|Ateş Eldiveni Yağı|Buz Kılıcı Yağı|Ruh Kovucu Yağ|Gece Pelerini Yağı|Meditasyon İksiri|Ruh Dünyasından Dönüş İksiri|Ejder Ateşi Çayı|Ay Gölgesi Çayı|Ruh Kâhini İksiri|Dağ Kaldıran Çay',
    rol: 'Bir su bükücü şifacı|Bir toprak krallığı köylüsü|Bir ateş ulusu askeri|Bir hava göçebesi keşişi|Gezgin bir çay tüccarı|Bir ruh dünyası araştırmacısı|Bir kuzey kabilesi avcısı|Bir kasaba muhafızı' }
];
const EVREN = Object.fromEntries(EVRENLER.map(e => [e.id, e]));

/* Çok nadir "kusursuz arıtma": ekstra adet + bir kalite artışı. Evrene uygun adı. */
const KUSURSUZ = {
  klasik: 'Altın Işıltı', karanlik: 'Kanlı Ay Mührü', dogu: 'Hap Bulutu', bilimkurgu: 'Sıfır Hata Sentezi', murim: 'Erik Çiçeği Deseni',
  onepiece: 'Efsane Tabak', dragonball: 'Ejder Lezzeti', jojo: 'Altın Ruh Dokunuşu', senaryo: 'Takımyıldız Onayı', cyberpunk: 'Kusursuz Derleme',
  mha: 'Mükemmel Prototip', lookism: 'Büyükanne Dokunuşu', opm: 'Ciddi Tarif', jjk: 'Lanet Çiçeği Mührü', solo: 'Gizli Başarım',
  hxh: 'Nen Parıltısı', naruto: 'Bilge Dokunuşu', tog: 'Shinsu Taçlanması', overgeared: 'Efsanevi Başarı', pickmeup: '5★ Çekiliş',
  blackclover: 'Yonca Işıltısı', martialpeak: 'Hap Deseni', tdg: 'Ruh Rünü Deseni', apotheosis: 'Ölümsüz Hap Hâlesi', magicemperor: 'Kara Hap Bulutu', avatar: 'Uyum Halkası'
};

/* ---------- Evrene özel gizli özellikler, başlangıç malzemeleri ve pazar sırası ----------
   Klasik fantastik data.js'teki değerleri aynen kullanır. Diğer evrenler sabit bir tohumla (evren id + deneme no) üretilir:
   - Her malzemenin ANA özelliği (adını veren özellik, ör. ateşli → Isıtıcı) aynı yönde kalır, gücü ±1 oynayabilir.
   - Yan özellikler ya korunur ya başka bir eksene geçer. Malzemenin data.js'te zaten olan bir ekseni seçilirse yönü korunur
     (ateşli bir şey hiçbir zaman Soğutucu olmaz). Özellik sayısı değişmez.
   - 15 ucuz malzemeden (başlangıç + 1. seviye) 6'sı başlangıç olur; diğerlerinin pazar seviyesi ve fiyatı da karışır.
   EV_SEED: her evren için bütün denetimlerden geçen ilk deneme numarası (evCheck ile bulundu; üretici değişirse yeniden bulunmalı). */
const EV_SEED = { cyberpunk: 1, overgeared: 1, pickmeup: 1, apotheosis: 1 };  // listede olmayanlar: 0
function evHash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function evRng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const EV_POOL0 = BASE.ings.map((b, n) => n).filter(n => BASE.ings[n].bas || BASE.ings[n].lv === 1);
const EV_FIYAT = { 1: [40, 80], 2: [70, 140], 3: [110, 210], 4: [250, 300] };
function genEvren(id, n) {
  const R = evRng(evHash(id + '#' + n)), pick = a => a[Math.floor(R() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const t = BASE.ings.map(b => {
    const ent = Object.entries(b.t).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]));
    const [a0, v0] = ent[0], o = {}, used = new Set([a0]);
    let m = Math.abs(v0); const r = R(); if (r < .25) m--; else if (r > .8) m++;
    o[a0] = Math.sign(v0) * Math.max(1, Math.min(a0 === 'x' ? 2 : 3, m));
    ent.slice(1).forEach(([a, v]) => {
      let ax = a;
      if (R() < .55 || used.has(a)) { const pool = AX.filter(z => !used.has(z) && !(z === 'x' && used.has('x'))); ax = pick(pool); }
      used.add(ax);
      const s = ax in b.t ? Math.sign(b.t[ax]) : AXIS[ax].neg && R() < .5 ? -1 : 1;
      o[ax] = s * Math.max(1, Math.min(2, Math.abs(v)));
    });
    return o;
  });
  const pool = shuffle(EV_POOL0), start = pool.slice(0, 6), rest = pool.slice(6);
  const lv = BASE.ings.map(b => b.lv || 0);
  start.forEach(k => { lv[k] = 0; }); rest.forEach(k => { lv[k] = 1; });
  BASE.ings.forEach((b, k) => { if ((b.lv || 0) >= 2) { const r = R(); lv[k] = Math.max(b.lv === 4 ? 3 : 2, Math.min(4, b.lv + (r < .25 ? -1 : r > .75 ? 1 : 0))); } });
  const up = shuffle(rest).slice(0, 2), down = shuffle(BASE.ings.map((b, k) => k).filter(k => lv[k] === 2)).slice(0, 2);
  up.forEach(k => { lv[k] = 2; }); down.forEach(k => { lv[k] = 1; });
  const fiyat = BASE.ings.map((b, k) => {
    if (!lv[k]) return undefined;
    if (b.lv === lv[k] && b.fiyat) return b.fiyat;
    const [lo, hi] = EV_FIYAT[lv[k]]; return Math.round((lo + R() * (hi - lo)) / 5) * 5;
  });
  return { t, start, lv, fiyat };
}
/* 2-4 malzemelik bütün karışımları dolaşır (sıralı çoklu küme). cb(idler, vektör) */
function evEnum(T, cb, only) {
  const N = T.length, v = { s: 0, y: 0, c: 0, g: 0, k: 0, r: 0, x: 0 }, ids = [];
  (function rec(from) {
    if (ids.length >= 2) cb(ids, v);
    if (ids.length === 4) return;
    for (let i = from; i < N; i++) {
      if (only && !only.has(i)) continue;
      const t = T[i]; for (const a in t) v[a] += t[a]; ids.push(i); rec(i); ids.pop(); for (const a in t) v[a] -= t[a];
    }
  })(0);
}
function evBest(al, v) {
  if (v.x >= 3) return null; let best = null;
  for (const p of PRODS) {
    if (p.al !== al) continue; let ok = true;
    for (const a in p.k) { const n = p.k[a]; if (n > 0 ? v[a] < n : v[a] > n) { ok = false; break; } }
    if (ok) for (const a of AX) if (!(a in p.k) && (a === 'x' ? v.x > 2 : Math.abs(v[a]) > 2)) { ok = false; break; }
    if (ok && (!best || Object.keys(p.k).length > Object.keys(best.k).length || (Object.keys(p.k).length === Object.keys(best.k).length && p.tier > best.tier))) best = p;
  }
  return best;
}
/* Denetim: bütün tarifler yapılabiliyor mu, başlangıç malzemeleriyle Kazan/Havan'da kaç tarif çıkıyor? */
function evCheck(g) {
  const all = new Set(), st = new Set();
  evEnum(g.t, (ids, v) => { for (const al of ['kazan', 'havan', 'damitici', 'kadeh']) { const p = evBest(al, v); if (p) all.add(p.id); } });
  evEnum(g.t, (ids, v) => { for (const al of ['kazan', 'havan']) { const p = evBest(al, v); if (p) st.add(p.id); } }, new Set(g.start));
  return { ok: all.size === PRODS.length && st.size >= 6, missing: PRODS.filter(p => !all.has(p.id)).map(p => p.id), startN: st.size, start: [...st] };
}
function evFindSeed(id, max = 300) { for (let n = 0; n < max; n++) { const c = evCheck(genEvren(id, n)); if (c.ok) return n; } return -1; }

/* Seçili evren ve onun hazırlanmış bilgileri */
let EV = null;
function applyEvren(id) {
  const E = EVREN[id] || EVREN.klasik, klasik = E.id === 'klasik';
  const tr = E.tr.split('|').map(x => { const [ad, z] = x.split('/'); return { ad, zm: ZM_TURLER[+z] || 'Simya' }; });
  const trOf = base => tr[TUR_SIRA.indexOf(base)];
  const sub = s => s.replace(/%G%/g, E.g).replace(/%D%/g, E.dk);
  const ingN = klasik ? null : E.i.split('|'), prodN = klasik ? null : E.p.split('|'), rol = klasik ? null : E.rol.split('|');
  const katN = klasik ? null : E.kat.split('|'), tools = klasik ? null : E.tl.split(';').map(x => x.split(','));
  if (!klasik && (ingN.length !== INGS.length || prodN.length !== PRODS.length || tools.length !== TOOLS.length || katN.length !== 4)) console.warn('Evren verisi eksik:', E.id, ingN.length, prodN.length);
  Object.keys(KAT).forEach((k, n) => { KAT[k] = klasik ? BASE.kat[k] : katN[n]; });
  const G = klasik ? null : genEvren(E.id, EV_SEED[E.id] || 0);
  INGS.forEach((i, n) => {
    const b = BASE.ings[n];
    i.t = Object.assign({}, klasik ? b.t : G.t[n]);
    if (klasik) { i.lv = b.lv; i.fiyat = b.fiyat; i.bas = b.bas; }
    else { i.bas = G.lv[n] ? undefined : 1; i.lv = G.lv[n] || undefined; i.fiyat = G.fiyat[n]; }
    i.ad = klasik ? BASE.ings[n].ad : ingN[n] || BASE.ings[n].ad;
    i.d = klasik ? BASE.ings[n].d : `${KAT[i.kat]} · ${E.ad}. Özelliklerini kullandıkça öğrenirsin.`;
  });
  PRODS.forEach((p, n) => {
    const b = BASE.prods[n], t = trOf(b.tur);
    p.ad = klasik ? b.ad : prodN[n] || b.ad; p.tur = t.ad; p.zm = t.zm; p.e = sub(b.e);
    p.ist = klasik ? b.ist : rol[evHash(E.id + p.id) % rol.length] + ' ' + sub(ISTEK[n]);
  });
  TOOLS.forEach((t, n) => {
    const b = BASE.tools[n];
    if (klasik) { t.ad = b.ad; t.fiil = b.fiil; t.d = b.d; return; }
    t.ad = tools[n][0]; t.fiil = tools[n][1];
    const ts = [...new Set(PRODS.filter(p => p.al === t.id).map(p => p.tur))];
    t.d = `${t.ad}: ${ts.join(', ').toLocaleLowerCase('tr')} burada yapılır.`;
  });
  const lv = E.lv ? E.lv.split('|') : klasik ? BASE.lv : ['Çırak', 'Kalfa', E.us, 'Usta ' + E.us, 'Büyük Usta', 'Efsanevi ' + E.us];
  LEVELS.forEach((l, n) => { l.ad = lv[n]; });
  AXIS.r.pos = E.rp || BASE.rpos;
  MUSTERI.length = 0; MUSTERI.push(...(E.nm ? ADLAR[E.nm].split('|') : BASE.mus));
  EV = { id: E.id, ad: E.ad, ic: E.ic, zar: E.zar, klasik, ks: KUSURSUZ[E.id] || 'Kusursuz Arıtma', turler: [...new Set(tr.map(x => x.ad))] };
  return EV;
}
