/* Kumar Masası — evrenler
   Evren id'leri NPC ve Dünya Üretici / Simya Bulmacası ile aynıdır.
   oy: "çekirdekOyun:Ad" (yd yüksek/düşük, ct çift/tek, cz üç zar tahmini, bz blöf zarı, kc kart merdiveni, ck çark, yr yarış)
   Kanon karakter yok; oyunlar kendi tasarımımızdır. */
'use strict';
const ADLAR = {
  fant: 'Aldric|Mira|Bren|Selene|Toran|Ysolde|Garrick|Liora|Fenwick|Odette|Rurik|Elsa',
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

const EVRENLER = [
  { id: 'klasik', ad: 'Klasik fantastik', ic: '⚔️', para: 'altın', renk: '#d9a441', nm: 'fant', bas: 100,
    mekan: 'Kırık Kadeh Hanı|Liman meyhanesi “Tuzlu Fıçı”|Loncanın arka odası',
    hava: 'Ocakta ateş çatırdıyor, masalarda bira köpürüyor. Köşedeki zarcı parmaklarıyla masaya vuruyor: “Şansını deneyen var mı?”',
    fedai: 'hancının iri yarı oğulları', tefeci: 'cüce tefeci',
    npc: 'Kapüşonlu bir yabancı|Emekli bir paralı asker|Gezgin bir ozan|Loncadan bir hırsız',
    oy: 'yd:Ejder Gözü|kc:Kraliyet Merdiveni|yr:Han Önü At Yarışı|bz:Yalancı Zar',
    kosu: '🐎 Kara Rüzgâr|🐎 Gümüş Yele|🐎 Yaşlı Kestane|🐎 Fırtına Toynağı|🐎 Çılgın Kısrak|🐎 Değirmenci Atı|🐎 Altın Nal', kart: '⚔️|🛡️|👑|🐉' },

  { id: 'karanlik', ad: 'Karanlık fantastik', ic: '🌑', para: 'gümüş', renk: '#9aa3b5', nm: 'dark', bas: 50,
    mekan: 'Kemik Zar Mahzeni|Asılmış Adam Meyhanesi|Mezarlık kapısındaki çadır',
    hava: 'Mumlar titriyor, duvarlarda kurumuş lekeler. Zarlar kemikten oyulmuş; krupiyenin tek gözü bembeyaz ve hiç kırpmıyor.',
    fedai: 'kukuletalı cellat kardeşler', tefeci: 'mezar soyguncusu tefeci',
    npc: 'Yaralı bir cadı avcısı|Peçeli bir dul|Kaçak bir veba doktoru|Gözleri parlayan sessiz bir çocuk',
    oy: 'ct:Kemik Zarlar|ck:Lanet Çarkı|bz:Ölü Adam Blöfü|yr:Leş Kargası Yarışı',
    kosu: '🪶 Kara Gaga|🪶 Mezar Kuşu|🪶 Kanlı Pençe|🪶 Sessiz Kanat|🪶 Yaşlı Leşçi|🪶 Ay Kargası', kart: '💀|🕯️|🩸|🗝️' },

  { id: 'dogu', ad: 'Xianxia / yetişim', ic: '🏯', para: 'ruh taşı', renk: '#5fd3a8', nm: 'cn', bas: 100,
    mekan: 'Tarikat bahis salonu|Gök Şehri kumarhanesi|Pazar köşesindeki bahis çadırı',
    hava: 'Tütsü kokusu, yeşim masalar, fısıltıyla konuşan müritler. Duvardaki levhada yazıyor: “Kader de bir yetişim yoludur.”',
    fedai: 'salonun kıdemli muhafız yetişimcileri', tefeci: 'tefeci klan kâhyası',
    npc: 'Gezgin bir yaşlı yetişimci|Bir klanın kibirli genç efendisi|Maskeli bir şeytani yetişimci|Bir hap salonu kâtibi',
    oy: 'cz:Üç Yeşim Zar|yr:Ruhani Canavar Yarışı|kc:Yeşim Levha Merdiveni|bz:Qi Blöfü',
    kosu: '🐅 Şimşek Kaplanı|🦊 Dokuz Kuyruk Yavrusu|🐢 Yeşim Kaplumbağa|🦅 Rüzgâr Kartalı|🐍 Alev Yılanı|🐂 Demir Boynuz', kart: '🀄|☯️|🐉|🔥' },

  { id: 'bilimkurgu', ad: 'Bilimkurgu', ic: '🚀', para: 'kredi', renk: '#5ab8ff', nm: 'west', bas: 500,
    mekan: 'İstasyon kantini|Kargo ambarındaki gizli kumarhane|Yörünge kumarhanesi “Sıfır Yerçekimi”',
    hava: 'Holo-ekranlar vızıldıyor, robot krupiye monoton sesle bahisleri sayıyor. Lumboz camının ardında bir gaz devi ağır ağır dönüyor.',
    fedai: 'istasyon güvenlik droidleri', tefeci: 'tefeci kaçakçı',
    npc: 'Kaçak bir pilot|Emekli bir paralı asker|Bir asteroit madencisi|Kimliği silinmiş bir android',
    oy: 'ck:Kuantum Çarkı|yr:Yarış Dronu|kc:Holo-Kart Serisi|yd:Yörünge Zarı',
    kosu: '🛸 Kuyruklu Yıldız|🛸 Nebula-7|🛸 Paslı Kova|🛸 Işık Hızı|🛸 Kara Delik|🛸 Pulsar', kart: '🪐|⭐|☄️|🛰️' },

  { id: 'murim', ad: 'Return of the Mount Hua Sect (Murim)', ic: '🌸', para: 'gümüş tael', renk: '#ff8fb1', nm: 'cn', bas: 50,
    mekan: 'Çay evinin arka odası|Kumarhane sokağındaki salon|Dilenci loncasının avlusu',
    hava: 'Kâse ters kapanıyor, zarlar içinde tıkırdıyor. Masa başında kılıçlarını yanlarına koymuş savaşçılar homurdanıyor.',
    fedai: 'kumarhane sahibinin kiralık kılıçları', tefeci: 'tefeci tüccar loncası',
    npc: 'Sarhoş bir dilenci ustası|Genç bir klan efendisi|Kiralık bir kılıççı|Peçeli bir şeytani tarikat casusu',
    oy: 'ct:Kâse ve Zar|cz:Üç Zar Tahmini|bz:Kılıççı Blöfü|yr:Cırcır Böceği Yarışı',
    kosu: '🦗 Yeşil Şimşek|🦗 Demir Bacak|🦗 Erik Çiçeği|🦗 Yaşlı General|🦗 Gece Ötücüsü|🦗 Kızıl Kanat', kart: '🌸|🗡️|🍵|🏔️' },

  { id: 'onepiece', ad: 'One Piece', ic: '⚓', para: 'Berry', renk: '#ffc94d', nm: 'pirate', bas: 10000,
    mekan: 'Korsan meyhanesi “Paslı Çapa”|Liman kumarhanesi|Geminin güvertesi',
    hava: 'Rom fıçıları, kahkahalar, bir köşede akordeon. Zarcı ayağını masaya dayamış: “Deniz cesurlara güler, ödlekleri yutar!”',
    fedai: 'meyhanenin ödül avcısı fedaileri', tefeci: 'tefeci korsan kaptan',
    npc: 'Ödülü düşük ama azimli bir korsan|Deniz Kuvvetleri’nden bir kaçak|Genç bir haritacı|Yaşlı bir balıkçı',
    oy: 'yd:Fıçı Zarı|yr:Dev Yengeç Yarışı|ck:Pusula Çarkı|bz:Korsan Blöfü',
    kosu: '🦀 Kızıl Kıskaç|🦀 Yaşlı Kabuk|🦀 Hızlı Tuz|🦀 Mercan Prensi|🦀 Kum Fırtınası|🦀 Demir Kıskaç', kart: '⚓|☠️|💰|🗺️' },

  { id: 'dragonball', ad: 'Dragon Ball', ic: '🐉', para: 'Zeni', renk: '#ff9a3c', nm: 'db', bas: 5000,
    mekan: 'Batı şehrinde oyun salonu|Turnuva tribünündeki bahisçi|Kapsül kafe',
    hava: 'Neon tabelalar, uçan arabalar, kalabalık bir salon. Bahisçi cebinden bir kapsül atıyor; pat! diye koca bir bahis tahtası beliriyor.',
    fedai: 'salonun dövüş sanatçısı fedaileri', tefeci: 'tefeci şehir çetesi',
    npc: 'Turnuvada elenmiş bir savaşçı|Kapsül fabrikasında çalışan bir mucit|Bir çöl haydudu|Yaşlı bir dövüş ustası',
    oy: 'yr:Hava Arabası Yarışı|ck:Ejder Çarkı|yd:Kapsül Zarı',
    kosu: '🚗 Turbo Kapsül|🚗 Kum Kaplanı|🚗 Mavi Şimşek|🚗 Hurda Uçan|🚗 Bulut Koşucusu|🚗 Kırmızı Roket', kart: '🐉|⭐|💥|🥋' },

  { id: 'jojo', ad: 'JoJo', ic: '⭐', para: 'dolar', renk: '#c77dff', nm: 'it', bas: 300,
    mekan: 'Kahire’de bir kafenin arka odası|Kasaba barı|Yolcu gemisinin kumar salonu',
    hava: 'Duman, caz, gergin bakışlar. Rakibin gülümsemesi fazla kendinden emin; masada sanki görünmeyen bir şey var. Ortam ゴゴゴ diye uğulduyor.',
    fedai: 'barın tuhaf pozlar veren fedaileri', tefeci: 'tefeci kumarhane sahibi',
    npc: 'Şapkalı esrarengiz bir kumarbaz|Gezgin bir fotoğrafçı|Yaşlı bir falcı|Fazla kibar bir garson',
    oy: 'bz:Gerilim Blöfü|kc:Yüksek mi Alçak mı|ct:Kadeh Altı Zar', kart: '⭐|🃏|🎩|💎' },

  { id: 'senaryo', ad: "Omniscient Reader's Viewpoint", ic: '📖', para: 'Coin', renk: '#7ad7ff', nm: 'kr', bas: 1000,
    mekan: 'Senaryo bahis salonu|Takımyıldızların seyrettiği kumarhane|Metro istasyonu pazarı',
    hava: 'Havada mavi bir pencere beliriyor: [Ek senaryo — Kumar]. Takımyıldızlar izliyor; bazıları şimdiden Coin bağışlamaya hazır.',
    fedai: 'senaryo bekçisi cinler', tefeci: 'tefeci takımyıldız',
    npc: 'Gizemli bir okur|Bir istasyon lideri|Yalnız bir hayatta kalan|Yayıncı bir cin',
    oy: 'ck:Takımyıldız Çarkı|kc:Senaryo Merdiveni|yd:Olasılık Zarı|yr:Canavar Türü Yarışı',
    kosu: '🐀 Dev Fare|🐟 Metro Balığı|🦎 Tünel Kertenkelesi|🐛 Asit Kurdu|🦇 Gölge Yarasası|🐺 Kurt Türü', kart: '📖|⭐|🗡️|💠' },

  { id: 'cyberpunk', ad: 'Cyberpunk', ic: '🌃', para: 'eddie', renk: '#ff3ea5', nm: 'west', bas: 500,
    mekan: 'Neon barın arka odası|Yeraltı kumarhanesi|Pazar çatısındaki bahis kulübesi',
    hava: 'Bas sesi göğsünde, havada krom ve ucuz sentetik ter kokusu. Masadaki herkesin gözünde implant ışığı yanıp sönüyor.',
    fedai: 'çetenin kromlu fedaileri', tefeci: 'tefeci fixer',
    npc: 'Borç batağında bir netrunner|Emekli bir solo|Bir şirket kaçağı|Bir sokak doktoru',
    oy: 'ck:Neon Çark|yr:Drone Yarışı|kc:Veri Kartı Serisi|bz:Krom Blöf',
    kosu: '🛸 Glitch|🛸 Neon Böcek|🛸 Krom Kuzgun|🛸 Sıfır Gün|🛸 Hurdacı|🛸 Kırmızı Hat', kart: '💾|🔌|⚡|💀' },

  { id: 'mha', ad: 'My Hero Academia', ic: '🦸', para: 'yen', renk: '#5ad35a', nm: 'jp', bas: 3000,
    mekan: 'Okul festivali standı|Arka sokakta gizli kumar odası|Çarşıdaki atari salonu',
    hava: 'Festival fenerleri, satıcı bağırışları. Standın üstünde koca bir tabela: “Oyun sırasında özellik (Quirk) kullanmak yasaktır!”',
    fedai: 'devriye gezen yan kahramanlar', tefeci: 'tefeci kötü adam aracısı',
    npc: 'Lisanssız bir uyanık kahraman|Destek bölümünden bir öğrenci|Emekli bir profesyonel kahraman|Şüpheli bir aracı',
    oy: 'ck:Festival Çarkı|yd:Atari Zarı|yr:Robot Yarışı',
    kosu: '🤖 Mini Robot|🤖 Paslı Tank|🤖 Turbo Teneke|🤖 Dişli Kral|🤖 Mavi Bataryalı|🤖 Hurda Kahraman', kart: '🦸|💥|🏫|⭐' },

  { id: 'lookism', ad: 'Lookism', ic: '👊', para: 'won', renk: '#ff6b6b', nm: 'kr', bas: 50000,
    mekan: 'Okul çatısı|Sokak kumarhanesi|Karaoke salonunun arka odası',
    hava: 'Çatıda rüzgâr, ellerde içecek kutuları, kenarda kollarını kavuşturmuş çete üyeleri. “Kaybeden bugünkü yemeği ısmarlıyor.”',
    fedai: 'çetenin iri kemikli abileri', tefeci: 'tefeci çete abisi',
    npc: 'Yeni transfer bir öğrenci|Bir sokak dövüşçüsü|Yolunu kaybetmiş bir çete üyesi|Yarı zamanlı çalışan bir öğrenci',
    oy: 'ct:Çift mi Tek mi|kc:Kart Merdiveni|bz:Sokak Blöfü', kart: '👊|🎤|🏫|💸' },

  { id: 'opm', ad: 'One Punch Man', ic: '🥊', para: 'yen', renk: '#ffd93d', nm: 'jp', bas: 3000,
    mekan: 'Şehir atari salonu|Mahalle kumarhanesi|Kahramanlar Derneği kantini',
    hava: 'Uzakta bir canavar alarmı çalıyor ama kimse masadan kalkmıyor. Duvarda not: “İndirim kuponları bahis olarak kabul edilmez.”',
    fedai: 'C sınıfı kahraman fedaileri', tefeci: 'tefeci yeraltı örgütü',
    npc: 'Sıkılmış bir B sınıfı kahraman|Canavar meraklısı bir bilim insanı|Bir dövüş dojosu öğrencisi|Yorgun bir market kasiyeri',
    oy: 'ck:Market Çekilişi Çarkı|yd:Zar Atışı|yr:Canavar Yarışı Bahsi',
    kosu: '🐙 Ahtapot Canavar|🦟 Dev Sivrisinek|🐸 Kurbağa Adam|🦂 Akrep Canavar|🐌 Salyangoz Lord|🦍 Goril Canavar', kart: '🥊|🦸|👹|🛒' },

  { id: 'jjk', ad: 'Jujutsu Kaisen', ic: '👁️', para: 'yen', renk: '#8a7dff', nm: 'jp', bas: 3000,
    mekan: 'Gizli kumar salonu|Lanetli tapınağın arka odası|Yeraltı bahis odası',
    hava: 'Masaların altında lanet enerjisi kaynıyor. Krupiyenin gölgesi bazen kendi başına hareket ediyor; kimse bunu dile getirmiyor.',
    fedai: 'salonu koruyan lanet kullanıcıları', tefeci: 'tefeci lanetli büyücü',
    npc: 'Bağımsız bir büyücü|Lanetleri görebilen bir çocuk|Yaralı bir gözcü|Lanetli alet satan bir aracı',
    oy: 'cz:Üç Lanet Zarı|bz:Lanet Blöfü|ck:Kader Çarkı', kart: '👁️|🩸|📿|🔥' },

  { id: 'solo', ad: 'Solo Leveling', ic: '🗡️', para: 'won', renk: '#7fa8ff', nm: 'kr', bas: 100000,
    mekan: 'Avcı Loncası kantini|Kapı önündeki bahisçiler|Karaborsa kumarhanesi',
    hava: 'Mavi bir Kapı az ileride vızıldıyor. Avcılar hangi ekibin önce temizleyeceğine bahse giriyor; gözler hırs dolu.',
    fedai: 'loncanın B rütbeli muhafızları', tefeci: 'tefeci karaborsa aracısı',
    npc: 'E rütbeli bir avcı|Lonca değerlendirme memuru|Emekli bir tank avcı|Kapıdan sağ çıkan bir taşıyıcı',
    oy: 'yr:Akın Ekibi Yarışı|kc:Rütbe Merdiveni|yd:Zindan Zarı',
    kosu: '🗡️ Kurt Ekibi|🛡️ Demir Kalkan|🏹 Gece Okçuları|🔥 Alev Loncası|❄️ Buz Avcıları|⚡ Şimşek Ekibi', kart: '🗡️|🛡️|💎|👑' },

  { id: 'hxh', ad: 'Hunter x Hunter', ic: '🃏', para: 'Jenny', renk: '#3ddc97', nm: 'jp', bas: 100000,
    mekan: 'Arena bahis gişesi|Karaborsa kumarhanesi|Liman kumarhanesi',
    hava: 'Bahis gişesinde oranlar dönüyor. Masadakilerin yarısı Nen ile hile yapıyor olabilir; kimse belli etmiyor.',
    fedai: 'kumarhanenin Nen kullanan fedaileri', tefeci: 'tefeci mafya babası',
    npc: 'Lisanslı bir Avcı|Tuhaf bir hokkabaz|Bir karaborsa tüccarı|Bir Avcı sınavı adayı',
    oy: 'bz:Avcı Blöfü|kc:Kart Merdiveni|yr:Arena Dövüşü Bahsi|cz:Üç Zar Tahmini',
    kosu: '🥊 Demir Yumruk|🥋 Rüzgâr Tekmesi|🗡️ Bıçakçı|🦾 Kol Bükücü|🎭 Maskeli Dövüşçü|🐻 Ayı Adam', kart: '🃏|♠️|♦️|♣️' },

  { id: 'naruto', ad: 'Naruto', ic: '🍥', para: 'ryo', renk: '#ff8c3a', nm: 'jp', bas: 5000,
    mekan: 'Kumar kasabası|Çay evi|Sınır kasabasının hanı',
    hava: 'Kâğıt fenerler, sake kokusu, kalabalık bir salon. Bir ninja zarları sallarken parmaklarından mühür işareti kaçmasın diye dikkat ediyor.',
    fedai: 'kumarhanenin kiralık ninjaları', tefeci: 'tefeci kumarhane ağası',
    npc: 'Kaçak bir ninja|Gezgin bir ilaççı|Genç bir genin|Emekli bir jonin',
    oy: 'ct:Kâse Zarı|ck:Şuriken Çarkı|yr:Kurbağa Yarışı|kc:Parşömen Merdiveni',
    kosu: '🐸 Yeşil Zıplayan|🐸 Yağmur Kurbağası|🐸 Dev Ayak|🐸 Bataklık Kralı|🐸 Minik Hop|🐸 Yaşlı Vırak', kart: '🍥|🌀|📜|🔥' },

  { id: 'tog', ad: 'Tower of God', ic: '🗼', para: 'puan', renk: '#4fd1ff', nm: 'kr', bas: 1000,
    mekan: 'Kat kumarhanesi|Sınav salonundaki bahis tahtası|Tırmananlar barı',
    hava: 'Shinsu havada yoğun; masadaki zarlar bile hafifçe süzülüyor. Bir rehber yüksek sesle oranları okuyor.',
    fedai: 'katın yönetici muhafızları', tefeci: 'tefeci aile temsilcisi',
    npc: 'Sıradan bir tırmanıcı|Yorgun bir ışık taşıyıcı|Bir aile kaçağı|Kat sınavı gözlemcisi',
    oy: 'ck:Shinsu Çarkı|bz:Kule Blöfü|yr:Shinsu Balığı Yarışı',
    kosu: '🐟 Mavi Yüzgeç|🐟 Kara Su|🐠 Altın Pul|🐡 Dikenli|🐋 Yavru Dev|🦈 Gölge Kuyruk', kart: '🗼|🌊|💠|👁️' },

  { id: 'overgeared', ad: 'Overgeared (sanal oyun)', ic: '🔨', para: 'altın', renk: '#ffb347', nm: 'kr', bas: 1000,
    mekan: 'Oyun içi kumarhane|Lonca meydanındaki tezgâh|Arena bahis panosu',
    hava: 'Ekranın köşesinde ufak bir uyarı: “Bahisler oyun içi altınladır.” Oyuncular gürültüyle bahis yapıyor, bazıları yayın açmış.',
    fedai: 'şehir muhafızı NPC’ler', tefeci: 'tefeci lonca kâhyası',
    npc: 'Yayıncı bir oyuncu|Bir lonca casusu|Zanaatkâr bir NPC|Yeni başlamış bir acemi',
    oy: 'ck:Şans Kutusu Çarkı|kc:Güçlendirme Merdiveni|yd:Zar Mini Oyunu', kart: '🔨|⚔️|💎|📜' },

  { id: 'pickmeup', ad: 'Pick Me Up', ic: '🎰', para: 'elmas', renk: '#ff7eb6', nm: 'kr', bas: 300,
    mekan: 'Kahramanlar barı|Çekiliş salonu|Zindan kampı',
    hava: 'Ekranda parlayan bir afiş: “Sınırlı süreli bahis etkinliği!” Kahramanlar zindan aralarında sızlanarak elmaslarını sayıyor.',
    fedai: 'etkinlik moderatörü NPC’ler', tefeci: 'tefeci tüccar NPC',
    npc: 'Düşük yıldızlı bir kahraman|Emekli bir 5★ kahraman|Bir etkinlik NPC’si|Yedek listedeki bir kahraman',
    oy: 'ck:Çekiliş Çarkı|kc:Yıldız Merdiveni|bz:Kahraman Blöfü', kart: '⭐|🎰|💎|🗡️' },

  { id: 'blackclover', ad: 'Black Clover', ic: '🍀', para: 'yul', renk: '#3fbf6f', nm: 'fant', bas: 1000,
    mekan: 'Sınır köyü meyhanesi|Başkentin kumarhanesi|Karaborsa pazarı',
    hava: 'Masalarda büyü kitabı taşıyanlar oturuyor; zarlara büyü yapılmasın diye her masada büyü bastırıcı bir taş var.',
    fedai: 'şövalye bölüğünden devriyeler', tefeci: 'tefeci soylu',
    npc: 'Büyüsüz bir köylü|Sarhoş bir büyü şövalyesi|Kaçak bir büyücü|Gezgin bir tüccar',
    oy: 'ck:Büyü Çarkı|ct:Yonca Zarı|yr:Süpürge Yarışı',
    kosu: '🧹 Rüzgâr Süpürgesi|🧹 Yaşlı Saplı|🧹 Gök Dalgası|🧹 Kara Fırça|🧹 Yaprak Uçan|🧹 Şimşek Sapı', kart: '🍀|📕|✨|🗡️' },

  { id: 'martialpeak', ad: 'Martial Peak', ic: '⛰️', para: 'kaynak taşı', renk: '#ffcc66', nm: 'cn', bas: 100,
    mekan: 'Ticaret loncası bahis salonu|Gök şehrin kumarhanesi|Tarikatlar arası müzayede avlusu',
    hava: 'Duvarlarda kaynak taşı ışığı, havada güçlü baskılar. Masa başında kimse kendi alemini saklama gereği duymuyor.',
    fedai: 'loncanın kıdemli muhafızları', tefeci: 'tefeci lonca yöneticisi',
    npc: 'Gezgin bir genç dövüşçü|Bir klanın yaşlısı|Bir hap ustası|Maskeli bir iblis soylu',
    oy: 'cz:Üç Taş Zarı|yr:Ruh Canavarı Yarışı|bz:Alem Blöfü',
    kosu: '🐅 Kızıl Kaplan|🦅 Altın Kartal|🐉 Yavru Ejder|🦏 Taş Gergedan|🦌 Gök Geyiği|🐍 Mor Yılan', kart: '⛰️|🔥|💠|🗡️' },

  { id: 'tdg', ad: 'Tales of Demons and Gods', ic: '🐼', para: 'ruh taşı', renk: '#ff9fe0', nm: 'cn', bas: 100,
    mekan: 'Şehir kumarhanesi|Ruh canavarı pazarı|Akademinin arka bahçesi',
    hava: 'Rün ışıkları masada dans ediyor. Genç müritler ruh canavarlarını gösterip bahse giriyor.',
    fedai: 'şehir muhafızlarının rün ustaları', tefeci: 'tefeci soylu aile',
    npc: 'Bir akademi öğrencisi|Gezgin bir rün ustası|Kibirli bir soylu genç|Maskeli bir iblis tarikatı müridi',
    oy: 'kc:Rün Merdiveni|ck:Rün Çarkı|yr:Ruh Canavarı Yarışı',
    kosu: '🐼 Bambu Ayısı|🐺 Gölge Kurt|🦊 Ateş Tilkisi|🐗 Demir Domuz|🦎 Taş Kertenkele|🦉 Gece Baykuşu', kart: '🐼|📜|💠|🔥' },

  { id: 'apotheosis', ad: 'Apotheosis', ic: '🔥', para: 'ruh taşı', renk: '#ff5e3a', nm: 'cn', bas: 100,
    mekan: 'Klan şehrinin kumarhanesi|Pazarın yanındaki bahis çukuru|Tarikatın dış avlusu',
    hava: 'Ateş çanakları, terli kalabalık, sert bahisler. Burada zayıflar kaybeder; güçlüler daha çok kaybeder.',
    fedai: 'klanın kan muhafızları', tefeci: 'tefeci klan yaşlısı',
    npc: 'Özgürlüğünü yeni kazanmış eski bir köle|Kibirli bir klan üyesi|Bir hap simyacısı|Kaçak bir tarikat müridi',
    oy: 'ct:Kan Zarı|bz:Kemik Blöfü|yr:Arena Canavarı Yarışı',
    kosu: '🐗 Kızıl Yaban Domuzu|🦍 Dev Maymun|🐅 Kan Kaplanı|🦂 Kum Akrebi|🐊 Bataklık Timsahı|🦬 Demir Boğa', kart: '🔥|🩸|🦴|⚔️' },

  { id: 'magicemperor', ad: 'Magic Emperor', ic: '😈', para: 'altın tael', renk: '#c04cff', nm: 'cn', bas: 100,
    mekan: 'Şeytani tarikatın kumar salonu|Kara pazar meyhanesi|Sınır kasabası hanı',
    hava: 'Kırmızı fenerler, mor dumanlar. Şeytani ustalar masada; burada kaybeden bazen yalnızca parasını kaybetmez.',
    fedai: 'şeytani tarikatın muhafızları', tefeci: 'tefeci şeytani tüccar',
    npc: 'Hizmetkâr kılığında bir şeytani usta|Gezgin bir doğru yolcu|Kaçak bir hap ustası|Kan borcu olan bir savaşçı',
    oy: 'bz:Şeytan Blöfü|cz:Üç Kara Zar|ck:Kan Çarkı', kart: '😈|🩸|🌙|🔥' },

  { id: 'avatar', ad: 'Avatar: The Last Airbender', ic: '🌀', para: 'gümüş parça', renk: '#4fb3ff', nm: 'av', bas: 100,
    mekan: 'Liman kasabasında çay evi|Toprak krallığı pazarı|Gezgin sirk çadırı',
    hava: 'Ocakta yasemin çayı kaynıyor; masadaki zarlar dört elementin işaretleriyle oyulmuş. Kapıda tabela: “Masada bükme yapmak yasaktır.”',
    fedai: 'mekânın toprak bükücü fedaileri', tefeci: 'tefeci tüccar loncası',
    npc: 'Gezgin bir hava göçebesi|Emekli bir ateş ulusu askeri|Bir su kabilesi balıkçısı|Bir toprak krallığı tüccarı',
    oy: 'yd:Çay Evi Zarı|yr:Kayık Yarışı|ck:Element Çarkı',
    kosu: '⛵ Mavi Yelken|⛵ Kızıl Pruva|⛵ Yeşil Kürek|⛵ Rüzgâr Kızı|⛵ Yaşlı Sal|⛵ Buz Kıran', kart: '💧|🔥|🪨|🌪️' }
];

EVRENLER.forEach(e => {
  e.oyunlar = e.oy.split('|').map(x => { const [k, ad] = x.split(':'); return { k, ad }; });
  e.mekanlar = e.mekan.split('|');
  e.npcler = e.npc.split('|');
  e.kosucular = e.kosu ? e.kosu.split('|') : [];
  e.kartlar = e.kart.split('|');
  e.adlar = ADLAR[e.nm || 'fant'].split('|');
});
const EV = Object.fromEntries(EVRENLER.map(e => [e.id, e]));
