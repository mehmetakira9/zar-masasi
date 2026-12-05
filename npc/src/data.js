/* NPC ve Dünya Üretici — kelime havuzları.
   L("a|b|c") → ["a","b","c"]. Her evrenin (ton) kendi havuzu var; ORTAK havuzlar tüm evrenlere karışır.
   Yeni bir şey eklemek için ilgili satıra "|yeni metin" eklemen yeterli. */
(function () {
const L = s => s.split('|').map(x => x.trim()).filter(Boolean);
window.NPCDATA = { L };
const D = window.NPCDATA;

D.TONES = [
  { id: 'klasik', ad: 'Klasik fantastik', ic: '⚔️' },
  { id: 'karanlik', ad: 'Karanlık fantastik', ic: '🌑' },
  { id: 'dogu', ad: 'Doğu / kültivasyon', ic: '🏯' },
  { id: 'bilimkurgu', ad: 'Bilimkurgu', ic: '🚀' }
];

/* ---------------- ORTAK (her evrende kullanılır) ---------------- */
D.ORTAK = {
  sifat: L('Neşeli|Huysuz|Meraklı|Kuşkucu|Utangaç|Kibirli|Cömert|Cimri|Sabırsız|Sakin|Geveze|Ağzı sıkı|Alaycı|Saf|Kurnaz|Sadık|Ürkek|Gözü kara|Dürüst|Yalancı|Melankolik|Çapkın|Titiz|Dağınık|Batıl inançlı|Hırslı|Tembel|Çalışkan|Nazik|Kaba|Kindar|Bağışlayıcı|Evhamlı|Romantik|Pragmatik|Nostaljik|Çocuksu|Ciddi|Esprili|Dalgın|Gururlu|Mütevazı|Sert|Yumuşak kalpli|Fırsatçı|İnatçı|Vurdumduymaz|Kıskanç|Sezgili|Telaşlı'),
  huy: L('Konuşurken parmaklarında bir sikke döndürür|Herkese lakap takar|Her cümlesine bir atasözü sıkıştırır|Durmadan bir şeyler atıştırır|Göz göze gelmekten kaçınır|Yabancıların adını hiç doğru söyleyemez|Kendinden üçüncü şahıs olarak bahseder|Her şeyi küçük bir deftere not eder|Gerilince kahkaha atar|Sürekli havadan şikâyet eder|Ellerini durmadan ovuşturur|Kendi kendine mırıldanır|Her pazarlığı bir oyuna çevirir|Hiç oturmaz, hep ayakta dikilir|Masaya üç kez vurmadan söz vermez|Eski bir aşkından sık sık bahseder|Herkesi akrabasına benzetir|Soru soranı soruyla yanıtlar|Bir şarkının hep aynı dizesini ıslıkla çalar|Her şeyi koklar|Konuşurken çok yaklaşır|Sürekli özür diler|Kimseye sırtını dönmez|Parayı iki kez sayar|Yemin ederken kulağını çeker|İltifatı hiç kabul etmez|Kendini olduğundan önemli gösterir|Hayvanlarla insanlardan iyi anlaşır|Uyurken bile bir gözü açık gibidir|Her hikâyeyi abartarak anlatır'),
  konusma: L('Fısıltıyla, sanki biri dinliyormuş gibi|Gür ve kahkahalı|Kısık, pipodan yıpranmış bir sesle|Ağır ağır, her kelimeyi tartarak|Hızlı hızlı, cümleleri birbirine bağlayarak|Heyecanlanınca kekeleyerek|Şarkı söyler gibi, sesleri uzatarak|Resmî ve süslü sözlerle|Argo dolu, sokak ağzıyla|Taşra ağzıyla, bol "hee"li|Hafif bir yabancı aksanıyla|Askerî, kısa ve emir gibi|Genizden, burnundan konuşarak|Derin ve yankılı bir sesle|Yumuşak ve şefkatli bir tonla|Alaycı, her lafı iğneleyerek|Her şeyi abartarak, el kol hareketleriyle|Kafiyeli konuşmaya çalışarak|Sürekli soru sorarak|Monoton, hiç duygu belli etmeden|Çatlak ve tiz bir sesle|Kibar ama soğuk bir mesafeyle|Lafı dolandırıp bir türlü sadede gelmeden|Sesini hiç yükseltmeden ama keskin|Çocuk gibi heyecanla, cıvıl cıvıl'),
  yapi: L('İri yarı|Sıska|Tıknaz|Uzun boylu ve ince|Kısa ve geniş omuzlu|Kaslı|Göbekli|Hafif kambur|Zarif|Kemikli ve sert hatlı|Orta boylu, sıradan|Dev gibi|Çelimsiz|Tombul ve güler yüzlü|Dimdik duruşlu'),
  ozellik: L('Yanağında eski bir yanık izi var|Bir gözü bulanık|Saçları erkenden ağarmış|Parmaklarında mürekkep lekeleri|Kulağında altın bir halka|Bir parmağı eksik|Boynunda yılan dövmesi|Kusursuz, bembeyaz dişleri var|Gözlerinin altı mor, uykusuz|Giysileri yamalı ama tertemiz|Pahalı ama eskimiş bir kürk giyiyor|Burnu kırık ve eğri|Yüzü çil dolu|Hafifçe topallıyor, bastonla yürüyor|Hep eldiven giyiyor|Üzerinden ağır bir parfüm kokusu yayılıyor|Bileğine solmuş bir kurdele bağlı|İki farklı renkte gözü var|Kaşının ortasından geçen ince bir yara izi|Elleri nasırlı ve kocaman|Dudağının kenarında küçük bir ben|Sürekli bir şapka ile yüzünü gölgeliyor|Boynunda bir anahtar asılı|Tırnakları kemirilmiş|Gülünce gözleri kayboluyor|Kollarında eski yanık izleri|Bir kulağı yarık|Sesinden çok daha genç görünüyor|Yüzünde kalıcı bir güneş yanığı|Yakasında küçük bir çiçek taşıyor'),
  istek: L('Borcunu ödeyip temiz bir sayfa açmak|Kayıp kardeşini bulmak|Kendi dükkânını açmak|Bir soyluyla evlenip yükselmek|Babasının adını temize çıkarmak|Bir kez olsun gerçek bir maceraya çıkmak|Kasabadan sonsuza dek kaçmak|Rakibini mahvetmek|Ailesini korumak|Ünlü bir ozan tarafından şarkıya konmak|Eski bir aşkını geri kazanmak|Yaşlanmadan önce denizi görmek|Ustasının sırrını öğrenmek|Sessiz, sakin bir yaşam|Zengin olmak, ne pahasına olursa olsun|Bir yemini yerine getirmek|Çocukluk evini geri satın almak|Herkesin kendisine saygı duymasını|İntikam almak|Bir kitap yazmak|Lonca başkanı olmak|Ölmeden önce affedilmek'),
  korku: L('Karanlık|Derin su|Yalnız kalmak|Yaşlanmak|Unutulmak|Ateş|Örümcekler|Yükseklik|Hastalık|Fakirlik|Büyü|Kapalı yerler|Kalabalıklar|Babası|Eski bir ortağın geri dönmesi|Sırrının ortaya çıkması|Ölüler|Kendi öfkesi|Yanlış birine güvenmek|Gök gürültüsü|Köpekler|Aynalar|Hapse düşmek|Başarısız olmak'),
  tavir: L('Dostça|Sıcak ve misafirperver|Nötr|Temkinli|Şüpheci|Soğuk|Düşmanca|Yardım istiyor|Çıkarcı|Hayran|Sabırsız|Korkmuş|Meraklı|Saygılı'),
  sir: L('Aslında kaçak bir soylu|Muhafızlara para karşılığı bilgi satıyor|Bir cinayete tanık oldu ve susuyor|Kumarda her şeyini kaybetti, kimse bilmiyor|Kardeşi aranan bir haydut|Gerçek adı bu değil|Gizlice yasak bir tanrıya tapıyor|Dükkânın kasasından düzenli para çalıyor|Bir başkasının yerine kimlik değiştirmiş|Hasta ve uzun yaşamayacak|Kasabanın en zengin ailesinin gayrimeşru çocuğu|Bir hazinenin yerini biliyor ama korkudan gitmiyor|Partideki birini daha önce görmüş, hatırlıyor|Eski bir suç örgütünün üyesi|Okuma yazma bilmiyor, saklıyor|Birine büyük bir borcu var ve vakit doluyor|Aslında evli, ikinci bir hayatı var|Kendi ölümünü sahnelemiş biri|Rakibinin kuyusuna zehir döktü|Bir canavarla anlaşma yaptı'),
  kanca: L('Partiden kayıp kardeşini bulmalarını istiyor|Kendisini takip eden birinden korunmak istiyor|Bir mektubun gizlice teslim edilmesini istiyor|Partiye ucuza ama şüpheli bir harita satmaya çalışıyor|Bir borçluyu bulup getirene ödül vaat ediyor|Partiden birini eski bir tanıdığı sanıyor|Gece yarısı ormandaki ışıkları gördüğünü anlatıyor|Kaybolan bir çocuğun son görüldüğü yeri biliyor|Partiye yardım teklif ediyor, karşılığında küçük bir iyilik istiyor|Rakibinin dükkânını sabote ettirmek istiyor|Bir yarışmaya katılmaları için yalvarıyor|Çok önemli bir şey bildiğini ima ediyor ama önce güven istiyor|Yolda ona eşlik etmelerini istiyor|Çalınan aile yadigârının peşinde|Partinin aradığı kişiyi tanıdığını söylüyor|Ölmek üzere olan ustasının son isteğini aktarıyor|Partiyi bir davette konuşmaya ikna etmek istiyor|Bir kumar borcunu kapatmaları için yardım istiyor'),
  yaslar: [
    { ad: 'Genç', min: 15, max: 24 }, { ad: 'Yetişkin', min: 25, max: 39 }, { ad: 'Orta yaşlı', min: 40, max: 55 },
    { ad: 'Yaşlı', min: 56, max: 72 }, { ad: 'Çok yaşlı', min: 73, max: 90 }
  ],
  cinsiyet: ['Kadın', 'Erkek'],
  dogruluk: L('Doğru|Doğru|Doğru|Yarı doğru|Yarı doğru|Yalan|Abartılı|Tuzak'),
  nadirlik: L('Sıradan|Nadir|Ender|Destansı|Efsanevi')
};

/* ---------------- KLASİK FANTASTİK ---------------- */
D.klasik = {
  irk: [
    { ad: 'İnsan', w: 10, omur: 1 }, { ad: 'Elf', w: 4, omur: 5 }, { ad: 'Yarı-elf', w: 3, omur: 1.6 },
    { ad: 'Cüce', w: 4, omur: 3.2 }, { ad: 'Buçukluk', w: 3, omur: 1.8 }, { ad: 'Gnom', w: 2, omur: 3.5 },
    { ad: 'Yarı-ork', w: 2, omur: .85 }, { ad: 'Tiefling', w: 2, omur: 1.1 }, { ad: 'Ejderdoğan', w: 1, omur: .9 }, { ad: 'Aasimar', w: 1, omur: 1.4 }
  ],
  ad: {
    Erkek: L('Aldric|Bram|Cedran|Doran|Edrin|Faelan|Garrik|Haldor|Ivor|Jorund|Kael|Loran|Merek|Nolan|Orrin|Perrin|Rurik|Soren|Tobin|Ulric|Varis|Wendel|Yorik|Zarek|Alper|Baran|Kaan|Toygar|Bora|Arslan|Tarkan|Oğuz|Batu|Kayra|Tolga|Aybars|Börü|Ilgaz|Tamay|Erdem|Kutlu|Evren|Gökhan|Yalın|Atak|Dorukhan|Selçuk|Altay|Eymen|Corvin'),
    Kadın: L('Aelin|Brina|Celia|Daria|Elara|Fiora|Gwen|Helga|Isolde|Junia|Kira|Lyra|Mira|Nessa|Orla|Petra|Rhea|Selin|Talia|Una|Vera|Wren|Zara|Alara|Almila|Ilgın|Tomris|Ulya|Börte|Gökçe|Esen|Altınay|Ayşıl|Nilay|Aybüke|Ece|Defne|Yaren|Lale|Sevda|Peri|Ayla|Melis|Saylan|Erinna|Tamsin|Odessa|Liora|Brienne|Maren')
  },
  soyad: L('Taşyürek|Demirkol|Gümüşel|Karaçalı|Kuzgunoğlu|Ateşdağ|Dumanlı|Altınparmak|Söğütlü|Fırtınavadili|Kayalı|Meşecan|Yelkenci|Ashford|Blackwood|Thornbury|Greymoor|Holloway|Oakheart|Rivenscar|Akkurt|Karadağlı|Ilgazlı|Bozkurt|Çelikbaş|Kızılırmak|Yıldızoğlu|Sislivadi|Değirmenci|Okçuoğlu'),
  lakap: L('Tek Göz|Ak Saçlı|Demir Yumruk|Kurnaz|Yaşlı|Kızıl|Uzun|Kara|Sessiz|Gezgin|Kekeme|Altın Diş|Kurt|Şanslı|Yarım Kulak'),
  irkAd: {
    'Elf': L('Aelar|Erevan|Ilyndra|Sylvaris|Faenya|Liriel|Naeris|Vaelis|Elandor|Aeris|Myrthil|Thessaly|Quilla|Ithrin|Saelwyn|Caelynn|Lethiel|Orinel'),
    'Cüce': L('Gromli|Harbek|Torvund|Brundar|Kildrak|Morgra|Helja|Dagny|Ragna|Bofrik|Durgan|Ostrun|Vistra|Hlin|Thrak|Gunnvor|Barrik|Eldeth'),
    'Buçukluk': L('Pip|Milo|Rosie|Tobble|Merric|Lavinia|Cora|Wellby|Finnan|Dido|Poppy|Bramble|Tilda|Hobb|Nettle|Fenwick'),
    'Gnom': L('Fizzwick|Nim|Orryn|Tana|Zook|Wrenn|Bodd|Ellywick|Gimble|Nissa|Tinkel|Quibble|Sprocket|Bimbi'),
    'Yarı-ork': L('Grushk|Thokk|Murza|Ogrim|Baggi|Krusk|Ugra|Shagra|Dench|Volga|Urzul|Gorath|Yevelda|Holg'),
    'Tiefling': L('Akmenos|Kallista|Mordai|Nemeia|Orianna|Damakos|Iados|Umut|Keder|Sabır|Yemin|Hiçlik|Şarkı|Lirien|Zaros|Veshka'),
    'Ejderdoğan': L('Arjhan|Kriv|Medrash|Sora|Thava|Nala|Ghesh|Rhogar|Biri|Daar|Harann|Kava|Torinn|Uadjit'),
    'Aasimar': L('Seraphel|Aurelia|Lumen|Caelum|Ilaria|Tamiel|Solene|Orion|Ariel|Nur|Işıl|Ziya')
  },
  meslek: L('Demirci|Hancı|Tüccar|Şehir muhafızı|Tapınak rahibi|Büyücü çırağı|Ozan|Avcı|Balıkçı|Değirmenci|Şifacı|Simyacı|Kâtip|Paralı asker|Yankesici|Düşkün soylu|Çiftçi|Gemici|Kervancı|Kütüphaneci|Falcı|Marangoz|Terzi|Köy muhtarı|Emekli asker|Gezgin hacı|Fırıncı|Seyis|Yol bekçisi|Haritacı|Arıcı|Kâhin|Madenci|Çömlekçi|Saray uşağı|Lonca ustası|Okçu ustası|Sokak çocuğu|Tefeci|Kaşif'),
  ozellik: L('Belinde bir dizi tılsım şıngırdıyor|Saçları örgülü, uçlarında boncuklar var|Zırhının omzunda eski bir lonca arması|Gözleri hafifçe parlıyor|Pelerininde yol tozu ve yaprak kırıntıları|Boynunda tapınak sembolü taşıyor'),
  konusma: L('Eski destanlardan sözler alıntılayarak|Lonca terimleriyle, ukalaca'),
  istek: L('Bir ejder görmek (uzaktan)|Kayıp elf tapınağını bulmak|Şövalye unvanı almak|Büyü öğrenmek'),
  korku: L('Ejderler|Goblin baskınları|Cadılar|Kraliyet vergi memurları'),
  sir: L('Aslında bir büyücü ama yeteneğini saklıyor|Goblinlere silah satıyor|Kralın kayıp varisi olduğuna inanıyor (belki de doğru)|Bir peri ile anlaşma yaptı, karşılığında sesini verdi'),
  kanca: L('Kuzeydeki terk edilmiş kuleden sesler geldiğini anlatıyor|Değirmenin altında bir mağara bulduğunu fısıldıyor|Bir ejder yumurtası bulduğunu iddia ediyor'),
  /* Yerleşimler */
  yerOn: L('Taş|Kara|Ak|Kızıl|Demir|Söğüt|Kurt|Gümüş|Dumanlı|Yel|Çam|Meşe|Kuzgun|Altın|Sis|Ilgaz|Bulut|Kartal|Gök|Çakıl|Yıldız|Ceviz|Elma|Kavak|Bakır|Turna'),
  yerSon: L('köy|pınar|kale|dere|bel|yurt|tepe|ova|hisar|köprü|liman|kaya|yazı|çeşme|ağıl|burun|geçit|koru|kuyu|vadi|han|bayır'),
  yerTur: [
    { ad: 'Mezra', min: 20, max: 80 }, { ad: 'Köy', min: 80, max: 450 }, { ad: 'Kasaba', min: 450, max: 3500 },
    { ad: 'Şehir', min: 3500, max: 25000 }, { ad: 'Başkent', min: 25000, max: 120000 }
  ],
  yonetim: L('Yaşlılar meclisi|Seçilmiş bir muhtar|Bölgenin lordu, uzaktan|Zengin bir tüccar ailesi|Tapınak başrahibi|Emekli bir şövalye|Tüccar loncası|Kimse; herkes kendi başının çaresine bakıyor|Kraliyet valisi|Gizlice bir hırsızlar loncası'),
  yerOzellik: L('Ünlü bir şarap üretir|Eski bir ejder kafatası meydanı süslüyor|Her yıl büyük bir hasat şenliği yapılır|Şehrin ortasından şelaleli bir nehir geçer|Duvarları dev taş bloklardan, kimin yaptığı bilinmez|Eski bir büyücü kulesi kasabaya tepeden bakar|Kervan yollarının kesiştiği hareketli bir pazar|Bütün evlerin kapısı mavi boyalı|Ormanın kıyısında, elflerle ticaret yapar|Madencilikle zenginleşmiş, her yerde cüce ustalar var|Köprü geçiş ücretiyle geçinir|Meşhur bir şifalı kaplıcası var'),
  yerSorun: L('Goblinler sürüleri çalıyor|Kuyular kuruyor|Genç insanlar ortadan kayboluyor|İki aile arasındaki kan davası alevleniyor|Vergiler ikiye katlandı, halk huzursuz|Gece ormandan ulumalar geliyor|Bir salgın hastalık yayılıyor|Yeni gelen bir tarikat taraftar topluyor|Köprü yıkıldı, ticaret durdu|Madende bir şey uyandı|Lordun askerleri halka zulmediyor|Hasat kötü geçti, kıtlık kapıda'),
  yerYerler: L('Meydandaki eski tapınak|Paslı Çapa Hanı|Dul Marta\'nın fırını|Lonca binası|Terk edilmiş gözetleme kulesi|Su değirmeni|Yaşlı meşe ve altındaki sunak|Demirci ocağı|Pazaryeri|Lordun konağı|Nehir kıyısındaki iskele|Mezarlık ve kilitli türbe|Simyacının çarpık dükkânı|Muhafız kışlası|Kütüphane|At yarışlarının yapıldığı çayır'),
  yerAtmosfer: L('Taze ekmek ve at gübresi kokusu|Sabah sisi evlerin arasına çöküyor|Çan sesleri ve satıcı bağırışları|Rüzgârda savrulan bayraklar|Çamurlu sokaklar, neşeli insanlar|Soğuk ama dost canlısı|Tedirgin bakışlar ve kapalı kepenkler|Her köşede çiçek saksıları'),
  yerSir: L('Kasabanın altında eski bir cüce şehri var|Muhtar aslında bir kılık değiştirici|Tapınağın rahibi kayıplardan sorumlu|Kuyunun dibinde bir portal açılıyor|Lord kasabayı bir ejdere haraç olarak vaat etti|Kasabanın kurucusu bir hırsızdı, hazinesi hâlâ saklı'),
  /* Han */
  hanSifat: L('Sarhoş|Kör|Altın|Uyuyan|Gülen|Paslı|Topal|Kızıl|Dans Eden|Yorgun|Kayıp|Şişko|Gümüş|Ağlayan|Kükreyen|Yaramaz|Uykucu|Ballı|Mavi|Yarım|Sessiz|Cesur|Tek Boynuzlu|Kaçak'),
  hanIsim: L('Ejder|Kuzgun|Kaz|Dev|Keçi|Çapa|At|Tilki|Kazan|Fıçı|Ayı|Kurt|Ozan|Şövalye|Domuz|Mızrak|Kedi|Baykuş|Kupa|Sincap|Grifon|Balina|Kurbağa|Hancı'),
  hanTur: L('Hanı|Hanı|Meyhanesi|Konağı|Yol Hanı|Kervansarayı'),
  yemek: L('Kuzu yahnisi ve kara ekmek|Kızarmış tavuk ve kök sebzeler|Mantarlı börek|Bal ve tereyağlı yulaf lapası|Tütsülenmiş alabalık|Domuz pirzola, elma soslu|Kalın mercimek çorbası|Kaşar peyniri ve turşu tabağı|Yaban domuzu kebabı|Fırında kestane ve sucuk|Etli turta|Haşlanmış patates ve sosis|Elfçe otlu salata (şüpheli derecede taze)|Cüce usulü taş fırın ekmeği|Tuzlu morina ve kara lahana'),
  icecek: L('Kara bira|Bal likörü|Elma şırası|Ev yapımı şarap|Cüce ateş suyu|Sıcak baharatlı şarap|Bitki çayı|Bulanık ale|Elf şarabı (pahalı)|Arpa suyu|Böğürtlen likörü'),
  para: ['bakır', 'gümüş', 'altın'],
  oda: L('Ortak koğuşta saman yatak|Temiz, küçük bir oda|Şömineli geniş oda|Çatı katında, tavanı akıtan bir oda|Ahırın üstünde, sıcak ama kokulu|Lüks süit, ipek çarşaflı'),
  hanOlay: L('Bu gece bir ozan yarışması var|Bir grup paralı asker kavga çıkarmak üzere|Hancı yeni bir fıçı açıyor, içkiler yarı fiyat|Bir soylu kılık değiştirmiş halde köşede oturuyor|Biri bardaklara uyku iksiri koydu|Kapıdan yaralı bir haberci giriyor|Kumar masasında hile yapan biri var|Mutfaktan tuhaf sesler geliyor|Bir düğün kutlaması yapılıyor|Şehir muhafızları birini arıyor|Bir kâhin herkesin falına bakıyor|Ünlü bir maceracı grubu kutlama yapıyor'),
  mudavim: L('her gece aynı köşede savaş hikâyeleri anlatan emekli bir asker|zar oyununda hiç kaybetmeyen sessiz bir yabancı|hancıya âşık olan utangaç bir demirci|sürekli bedava içki dilenen bir ozan|gelen herkesi süzen bir lonca casusu|tek başına satranç oynayan yaşlı bir büyücü|kazandığını hemen içkiye yatıran bir kumarbaz|şehre yeni gelmiş, şaşkın bir çiftçi kızı|her akşam aynı kişiyi bekleyen kederli bir dul|dedikoduyla geçinen bir çamaşırcı|tavernanın kedisini besleyen bir sokak çocuğu|harita satmaya çalışan iflas etmiş bir kâşif'),
  hanSir: L('Mahzende kaçakçı tüneli var|Hancı eski bir suikastçı|Odalardan birinde hayalet yaşıyor|Ünlü güveç tarifi aslında bir lanetli kazandan|Han, hırsızlar loncasının buluşma yeri|Kuyudaki su bir peri pınarından geliyor'),
  /* Dükkân */
  dukkan: {
    'Silahçı': L('Uzun kılıç|Savaş baltası|Kısa yay ve 20 ok|Hançer|Mızrak|Topuz|Arbalet|Cüce savaş çekici|Elf işi ince kılıç|Gümüş kaplama hançer (nadir)'),
    'Zırhçı': L('Deri zırh|Zincir gömlek|Yuvarlak kalkan|Miğfer|Pul zırh|Kalkan arması boyama|Plaka zırh (sipariş)|Kolluk ve dizlik takımı'),
    'Simyacı': L('İyileştirme iksiri|Panzehir|Ateş yağı|Görünmezlik iksiri (bir saat)|Uyku tozu|Dev gücü iksiri|Su altında nefes iksiri|Asit şişesi|Ejder kanı (sahte olabilir)'),
    'Genel mal': L('Halat (15 m)|Fener ve yağ|Çadır|Uyku tulumu|Kazma|Yol erzakı (5 gün)|Çakmaktaşı|Kanca ve ip|Su matarası|Tebeşir ve kömür'),
    'Büyü dükkânı': L('Büyü parşömeni (1. seviye)|Büyü odak kristali|Bilge baykuş tüyü kalem|Kendiliğinden yanan mum|Fısıldayan deniz kabuğu|Asla boşalmayan mürekkep hokkası|Küçük koruma muskası|Yıldız haritası'),
    'Antikacı': L('Eski bir pusula, hep aynı yönü gösteriyor|Paslı bir taç|Kilidi olmayan bir sandık|Bir elf lir|Yarım kalmış bir harita|Yüzü silinmiş bir portre|Eski bir kraliyet sikkesi|Kemikten oyulmuş bir zar seti')
  },
  dukkanAd: L('Usta {adin} {tur} Dükkânı|{sifat} Örs|Gümüş Terazi|{ad} ve Oğulları|Paslı Çivi|Altın Kantar|Kara Kazan|Yıldız Tozu|Mavi Şişe|Yaşlı Baykuş|Son Fırsat|Ejderin Hazinesi'),
  /* Olay */
  ortam: L('Yol|Orman|Dağ|Bataklık|Şehir|Zindan|Kıyı'),
  yaratik: L('goblin çetesi|kurt sürüsü|haydutlar|dev örümcek|ork akıncıları|trol|harpi sürüsü|iskelet devriyesi|yaban domuzu|ayı|peri muzipleri|kobold tuzakçıları|ogre|ejder yavrusu|kılık değiştirmiş bir cadı'),
  olay: {
    'Yol': L('Yolun ortasında devrilmiş bir araba ve yaralı bir tüccar|Bir hacı kafilesi korunmak için eşlik istiyor|Köprünün başında geçiş ücreti isteyen {yaratik}|Bir kervan kurtarılmak üzere; {yaratik} saldırıyor|Yol kenarında yanmış bir han kalıntısı|Bir haberci atı nal kaybetmiş, mektubu acele'),
    'Orman': L('Ağaçların arasında dans eden ışıklar|Avcı tuzağına yakalanmış konuşan bir tilki|{yaratik} izi taze, yakında olmalı|Yosun kaplı eski bir elf heykeli|Kaybolmuş bir çocuk ağlıyor|Bir druid ormanın hastalandığını söylüyor'),
    'Dağ': L('Taş yağmuru! Geçit kapanmak üzere|Bir cüce madenci mağarada mahsur kalmış|Kayalıkta bir grifon yuvası|Dağ keçisi çobanı yolu biliyor ama ücret istiyor|{yaratik} mağarası, içeride parıltı var|Çığ sonrası buzda donmuş bir şövalye'),
    'Bataklık': L('Sisin içinden çağıran bir ses|Bataklık cadısının kulübesi|Çamura gömülmüş bir sandık|{yaratik} sudan çıkıyor|Kayıkçı geçirmek için tuhaf bir bedel istiyor|Bataklık gazı patlıyor'),
    'Şehir': L('Kalabalıkta bir yankesici partiden birini soyuyor|Meydanda bir idam hazırlanıyor, mahkûm masum olduğunu haykırıyor|Bir soylunun arabası birini eziyor, kimse kıpırdamıyor|Gece sokakta {yaratik}|Bir dilenci partiye gizli bir not uzatıyor|Lonca savaşları; iki grup sokakta çatışıyor'),
    'Zindan': L('Tavandan ince bir kum akıyor; tuzak|Zincirli bir mahkûm yardım istiyor|Duvardaki yazıt bir bilmece soruyor|{yaratik} hazine odasını koruyor|Gizli bir geçit esinti yapıyor|Düşmüş bir maceracının günlüğü'),
    'Kıyı': L('Sahile vurmuş batık gemi enkazı|Bir deniz kızı yardım istiyor|Kaçakçılar gece ışık sinyali veriyor|{yaratik} kayalıklarda pusuda|Fırtına yaklaşıyor, balıkçılar sığınak arıyor|Martılar bir şişeye mesaj bırakıyor')
  },
  ganimetEsya: L('Kılıç|Hançer|Yüzük|Pelerin|Asa|Kalkan|Muska|Çizme|Eldiven|Miğfer|Yay|Kolye|Fener|Pusula|Kemer|Tac|Değnek|Kupa'),
  ganimetSanat: L('Gümüş kaplama bir kupa|İnce işlenmiş fildişi tarak|Altın kakmalı bir mücevher kutusu|Bir soylunun portresi|İpek bir duvar halısı|Kehribardan oyulmuş bir ayı heykelciği|Mücevherli bir hançer kını|Eski bir kraliyet mührü'),
  tas: L('akik|kuvars|ametist|yeşim|turmalin|lal|safir|zümrüt|elmas|opal|inci|kehribar'),
  ozelPara: 'altın'
};

/* ---------------- KARANLIK FANTASTİK ---------------- */
D.karanlik = {
  irk: [
    { ad: 'İnsan', w: 10, omur: 1 }, { ad: 'Lanetli kan (dhampir)', w: 3, omur: 3 }, { ad: 'Gölge elfi', w: 3, omur: 5 },
    { ad: 'Cüce', w: 2, omur: 3.2 }, { ad: 'Yarı-ork', w: 2, omur: .85 }, { ad: 'Tiefling', w: 3, omur: 1.1 },
    { ad: 'Değişken (changeling)', w: 2, omur: 1.2 }, { ad: 'Cadı kanlı', w: 2, omur: 1.3 }, { ad: 'Ölümden dönen', w: 1, omur: 1 }, { ad: 'Kurt kanlı', w: 2, omur: 1 }
  ],
  ad: {
    Erkek: L('Corvin|Silas|Mordekai|Lucan|Ambrose|Thane|Wilhelm|Kasimir|Dragan|Radu|Ezra|Grimm|Hollis|Vesper|Bastian|Casimir|Emeric|Fenris|Gideon|Lazar|Malachai|Osric|Piotr|Reinhold|Severin|Tiberiu|Ulrich|Vlad|Karabey|Kuzgun|Ayaz|Sürgün|Kül|Kara|Yasak|Mihail|Anton|Elias'),
    Kadın: L('Morwen|Ravenna|Isolde|Lenore|Agnes|Ottilie|Milena|Vesna|Ilinca|Sable|Ash|Beatrix|Carmilla|Drusilla|Elspeth|Griselda|Hester|Ingrid|Jadwiga|Liesel|Magda|Nadia|Ophelia|Rosamund|Salome|Theodora|Ursula|Wilhelmina|Zorya|Gece|Yas|Ayaz|Kül|Sessiz|Lilith|Anka|Selene')
  },
  soyad: L('Kuzgunyuva|Karatoprak|Mezarcıoğlu|Külbaşı|Ashgrave|Blackmoor|Von Grau|Ravensworth|Holloway|Thornwood|Mortane|Varga|Dragomir|Karanlıkdere|Soluksu|Kemikçi|Yasdağı|Grimwald|Hexley|Crowe|Vael|Lockhart|Sorrowmere|Kurtkan'),
  lakap: L('Lanetli|Yarım Yüz|Solgun|Dul|Cellat|Sürgün|Yetim|Kör Kâhin|Kanlı Eller|Mezar Bekçisi|Kuzgun|Gölge|Kırık Kılıç|Son Varis'),
  irkAd: {
    'Gölge elfi': L('Vhaeryn|Ilvara|Zesstra|Nym|Sabrael|Velkyn|Quavra|Drisinil|Mauvra|Ryld|Ilphrin|Kiaran'),
    'Tiefling': L('Keder|Pişmanlık|Yemin|Hiçlik|Kefaret|Sızı|Mordai|Nemeia|Zariel|Vex|Malice|Torment'),
    'Ölümden dönen': L('İsimsiz|Hatırlamayan|Toprak|Mezartaşı|Ikinci|Dönen|Yarım'),
    'Lanetli kan (dhampir)': L('Vasilica|Dorin|Mirela|Stefan|Valeriu|Ileana|Sorin|Doina')
  },
  meslek: L('Cellat|Mezar kazıcı|Cadı avcısı|Veba doktoru|Ceset hırsızı|Tefeci|Tapınak bekçisi|Sürgün şövalye|Kara pazarcı|Ruh çağırıcı|Kuzgun terbiyecisi|Ölü yıkayıcı|Kaçakçı|Engizisyoncu|Kemik oyucu|Leş toplayıcı|Düşkün soylu|Morg bekçisi|Tımarhane gardiyanı|Tarikat mensubu|Kuyu bekçisi|Paralı asker|Meyhaneci|Dilenci|Ebe (ve fazlası)|Zehirci|Fener bekçisi|Gezgin vaiz|Lanet kırıcı|Kurt avcısı'),
  ozellik: L('Tırnakları kapkara|Kolunda kaba dikiş izleri|Gözlerinde uykusuz bir parıltı|Boynunda bir dizi kurt dişi|Teni neredeyse saydam derecede solgun|Elleri hep buz gibi|Gölgesi biraz gecikmeli hareket ediyor|Yüzünün yarısını bir maske örtüyor|Üzerinden toprak ve tütsü kokusu yayılıyor|Boğazında ip izi var|Saçında bir tutam bembeyaz|Gözbebekleri fazla büyük'),
  konusma: L('Mezar soğukluğunda, tek düze|Araya dua mırıldanarak|Kırık kahkahalarla|Yorgun bir fısıltıyla, sanki çok uzaklardan|Kehanet eder gibi, gizemli'),
  istek: L('Laneti kırmak|Ölen eşini geri getirmek|Cadıyı bulup yakmak|Bir gece olsun kâbus görmeden uyumak|Tarikatın en yükseğine çıkmak|Ruhunu geri satın almak|Kasabayı yakan kişiden intikam'),
  korku: L('Dolunay|Kendi yansıması|Çan sesleri|Diri diri gömülmek|Uyumak|Kilise|Kendi içindeki canavar|Ölülerin fısıltıları'),
  sir: L('Geceleri kurda dönüşüyor|Bir iblise ruhunu sattı|Mezarlıktan ceset çalıp bir büyücüye satıyor|Kasabadaki salgını o başlattı (kaza ile)|Aslında aylar önce öldü|Engizisyon için çalışan bir muhbir|Bodrumunda zincirli biri var|Gerçek bir cadı, ama iyi niyetli'),
  kanca: L('Her gece pencerede beliren yüzden kurtulmak istiyor|Lanetli bir yüzüğü yok etmeleri için yalvarıyor|Kızının tarikata katıldığını, onu geri getirmelerini istiyor|Ormanda yakılmış bir köyün tek tanığı|Bir mezarın açılmasında yardım istiyor|Engizisyonun peşinde olduğu birini saklıyor'),
  yerOn: L('Kül|Kemik|Kuzgun|Ölü|Sessiz|Kara|Çürük|Soluk|Yas|Zehir|Kan|Sis|Diken|Gölge|Mezar|Kırık|Yetim|Lanet'),
  yerSon: L('çukur|bataklık|kuyu|mezar|hisar|kapı|vadi|orman|köy|kilise|dere|tepe|yurt|geçit|harabe'),
  yerTur: [
    { ad: 'Lanetli mezra', min: 15, max: 70 }, { ad: 'Köy', min: 70, max: 400 }, { ad: 'Surlu kasaba', min: 400, max: 3000 },
    { ad: 'Çürüyen şehir', min: 3000, max: 20000 }, { ad: 'Karanlık başkent', min: 20000, max: 90000 }
  ],
  yonetim: L('Acımasız bir baron|Engizisyon mahkemesi|Yaşlı cadılar meclisi|Ölümsüz bir kont|Kilise ve onun fanatikleri|Bir hırsızlar loncası|Korkmuş bir belediye meclisi|Kimse; lord kaçtı|Paralı asker kaptanı|Gizli bir tarikat'),
  yerOzellik: L('Her evin kapısında sarımsak asılı|Meydanda yanmış bir darağacı duruyor|Çanlar her saat başı değil, her ölümde çalar|Güneş burada hiç tam doğmaz gibi|Yarısı yanmış eski bir katedral|Şehir duvarlarının dışı veba çadırlarıyla dolu|Kasaba bir maden çukurunun etrafına kurulmuş|Kuzgunlar kutsal sayılıyor, öldürmek yasak'),
  yerSorun: L('Her gece biri kayboluyor|Veba hızla yayılıyor|Ölüler mezarlarında durmuyor|Engizisyon herkesi cadılıkla suçluyor|Kurtlar köyün etrafını sardı|Baronun vergileri halkı açlığa sürükledi|Çocuklar aynı kâbusu görüyor|Kuyular kana döndü|Tarikat kurban istiyor|Sis hiç dağılmıyor'),
  yerYerler: L('Yanmış katedral|Kuzgun Hanı|Mezarcının kulübesi|Engizisyon kulesi|Veba hastanesi|Baronun kasvetli şatosu|Eski darağacı|Kapalı tımarhane|Çürük iskele|Cadı ağacı|Yer altı mezarlığı|Terk edilmiş manastır'),
  yerAtmosfer: L('Islak taş ve tütsü kokusu|Çan sesleri ve ağıtlar|Sokaklarda kimse göz göze gelmiyor|Pencerelerde mum ışığı, kapılar sürgülü|Kargaların sesi hiç dinmiyor|Soğuk bir sis kemiklere işliyor|Uzaktan bir çocuk şarkısı'),
  yerSir: L('Baron aslında bir vampir|Kasaba bir iblisle yapılan anlaşmayla korunuyor|Engizisyoncu gerçek cadıyı koruyor|Kilisenin altında eski bir tanrı uyuyor|Kayıplar kendi isteğiyle gidiyor|Sis bir ölünün yası'),
  hanSifat: L('Kör|Asılmış|Çürük|Kara|Ağlayan|Kanlı|Son|Yalnız|Sarhoş|Sessiz|Uykusuz|Yaralı|Kırık|Unutulmuş|Gülümseyen'),
  hanIsim: L('Kuzgun|Mezar|Kurt|Rahip|Cellat|Mum|Kafatası|Dul|Kazan|Fener|Yarasa|Keçi|Sürgün|Tabut'),
  hanTur: L('Hanı|Meyhanesi|Batakhanesi|Yol Hanı'),
  yemek: L('Kara ekmek ve kim bilir ne eti|Sulu lahana çorbası|Kan sosisi|Kuru peynir ve küflü elma|Tuzlanmış domuz|Ekşi yulaf lapası|Kemik suyu|Kızarmış sıçan (adı tavşan)|Mantar yahnisi (zehirsiz olduğu söyleniyor)|Ölü yemeği: haşlanmış buğday'),
  icecek: L('Kara bira|Ucuz şarap|Mezar suyu (sert rakı)|Pelin likörü|Kan kırmızısı şarap|Ilık su (pahalı)|Tütsülü ale'),
  para: ['bakır', 'gümüş', 'altın'],
  oda: L('Saman yığını ve fareler|Kilitli, penceresiz oda|Eski bir vaizin odası, duvarda haç izleri|Sıcak ama birisi burada öldü|Tek mum, tek yatak|Çatı katı, kuzgunların sesi'),
  hanOlay: L('Engizisyon kapıda, herkesin kimliğine bakıyor|Bir adam ateşli, veba olabilir|Köşedeki kadın kimsenin göremediği biriyle konuşuyor|Dışarıda bir şey kapıyı tırmalıyor|Hancı bir ölüm ilanı okuyor|Bir kumar oyununda bahis olarak ruh konuluyor|Bir cadı avcısı ödül ilanı asıyor|Bütün mumlar aynı anda sönüyor'),
  mudavim: L('elleri titreyen eski bir cellat|her gece aynı mezar taşını anlatan bir dul|gözleri bağlı kör bir kâhin|bir tarikat için adam toplayan güler yüzlü bir vaiz|yarasını kimseye göstermeyen bir paralı asker|kuzgunuyla konuşan bir kadın|borcunu ödeyemediği için korkan bir kumarbaz|engizisyondan kaçan bir şifacı'),
  hanSir: L('Hancı müşterileri zehirleyip organlarını satıyor|Mahzende bir ghoul kafeste tutuluyor|Hanın kuyusu ölülerin dünyasına açılıyor|Hancı bir vampire ev sahipliği yapıyor|Odalardan biri her gece başka bir yıla açılıyor'),
  dukkan: {
    'Silahçı': L('Gümüş uçlu oklar|Kutsanmış kılıç (ya da öyle diyor)|Tırpan|Cadı avcısı arbaleti|Paslı ama keskin balta|Kemik saplı hançer|Zincirli gürz'),
    'Kemikçi': L('Kurt dişi kolye|Oyulmuş kafatası fener|İnsan kemiğinden zar seti|Kuzgun kafatası muska|Talih getiren parmak kemiği|Kemik flüt'),
    'Ölü ticareti': L('Tabut (çeşitli boylar)|Mumyalama yağı|Mezar taşı yazdırma|Sarımsak çelengi|Kutsal su (sulandırılmış)|Ceset bezi'),
    'Cadı otları': L('Kurtboğan|Ölüm mantarı|Uyku otu|Mandragora kökü|Kan zambağı|Gece sefası tohumu|Kara ot merhemi'),
    'Kara pazar': L('Çalıntı soylu yüzüğü|Lanetli olduğu söylenen ayna|Bir iblis adı yazılı kâğıt|Sahte engizisyon mühürü|Yasak kitap|Zehir şişesi (kokusuz)'),
    'Kutsal eşyalar': L('Kutsal sembol|Dua tespihi|Kutsanmış tuz|Aziz kemiği (sahte?)|Koruma muskası|Mum ve tütsü takımı')
  },
  dukkanAd: L('{adin} Kara Dükkânı|Son Ev|Kemik ve Kül|Kör Kuzgun|Yasaklı Raf|Mezar Taşı|Gümüş Çivi|{sifat} El'),
  ortam: L('Yol|Lanetli orman|Mezarlık|Bataklık|Şehir|Zindan|Harabe'),
  yaratik: L('ghoul sürüsü|kurtadam|vampir yavrusu|yağmacı haydutlar|hayalet|zombi kalabalığı|cadı ve hizmetkârları|kemik köpekleri|fanatik tarikatçılar|dev yarasa|bataklık hortlağı|engizisyon askerleri'),
  olay: {
    'Yol': L('Yol kenarında kazığa geçirilmiş cesetler; bir uyarı|Bir engizisyon kafilesi bir kadını yakmaya götürüyor|{yaratik} karanlıkta takip ediyor|Bir araba sahipsiz, atları korkudan ölü|Bir dilenci kehanette bulunuyor'),
    'Lanetli orman': L('Ağaçlarda asılı bebek bebekler|{yaratik} izleri, insan ayak izine dönüşüyor|Ormanın ortasında masa kurulu, yemek sıcak|Kayıp bir çocuk ama gözleri tamamen siyah|Bir kurt insan dilinde yardım istiyor'),
    'Mezarlık': L('Taze kazılmış bir mezar, içi boş|{yaratik} mezarlar arasında dolaşıyor|Mezarcı ölüleri saymış; biri fazla|Bir türbenin kapısı içeriden kilitli|Gece yarısı bir cenaze alayı, ama tabutu taşıyan yok'),
    'Bataklık': L('Sisin içinde fenerler; kandırıcı ışıklar|Bataklık cadısı bir pazarlık teklif ediyor|{yaratik} sudan yükseliyor|Çamura gömülü bir kilise çanı çalıyor'),
    'Şehir': L('Veba arabası ölüleri topluyor; biri hâlâ canlı|Engizisyon kapıları kırıyor|Sokakta bir tarikat ayini|{yaratik} çatılarda|Bir çocuk partiye lanetli bir bebek satmaya çalışıyor'),
    'Zindan': L('İşkence odası; aletler hâlâ ılık|Zincirli bir mahkûm aslında bir iblis|{yaratik} kemik yığınının içinde|Duvarlardan fısıltılar, isimleri tek tek sayıyor'),
    'Harabe': L('Yanmış bir köy; tek bir ev sağlam|Kuyunun dibinden yardım isteyen bir ses|{yaratik} harabeleri yuvası yapmış|Duvarda kanla yazılmış bir uyarı')
  },
  ganimetEsya: L('Kılıç|Hançer|Yüzük|Pelerin|Asa|Muska|Eldiven|Maske|Kolye|Fener|Ayna|Kitap|Çan|Tırpan|Zincir'),
  ganimetSanat: L('Gümüş bir yas broşu|Siyah kadifeli bir mücevher kutusu|Bir azizin kemiği, altın kafeste|Yağlı boya bir aile portresi (gözler oyulmuş)|Kemikten oyulmuş bir satranç takımı|Lanetli bir müzik kutusu'),
  tas: L('oniks|kan taşı|siyah inci|obsidyen|ametist|lal|jet|duman kuvarsı|siyah elmas'),
  ozelPara: 'altın'
};

/* ---------------- DOĞU / KÜLTİVASYON ---------------- */
D.dogu = {
  irk: [
    { ad: 'İnsan', w: 12, omur: 1.3 }, { ad: 'Tilki soylu', w: 3, omur: 4 }, { ad: 'Ejder soylu', w: 2, omur: 6 },
    { ad: 'Kaplan klanı', w: 2, omur: 1.5 }, { ad: 'Yarı-ölümsüz', w: 1, omur: 8 }, { ad: 'Dağ ruhu', w: 1, omur: 10 },
    { ad: 'Yılan soylu', w: 2, omur: 3 }, { ad: 'Turna halkı', w: 2, omur: 3 }, { ad: 'Yeşim kukla', w: 1, omur: 5 }
  ],
  ad: {
    Erkek: L('Feng|Yun|Hao|Jian|Wei|Ming|Shen|Han|Zhi|Long|Tian|Xin|Chen|Bai|Kai|Lei|Rui|Jun|Qing|Xuan|Yi|Zhen|Hong|Tao|Fei'),
    Kadın: L('Lan|Xue|Mei|Lian|Rou|Ling|Hua|Yan|Ruo|Yu|Xia|Qian|Jing|Su|Ning|Yue|Wan|Xi|Lin|Fang|Zhu|Ying|Shuang|Lu|Hui')
  },
  soyad: L('Lin|Wang|Mo|Bai|Xiao|Ye|Su|Shen|Han|Long|Gu|Lu|Murong|Ouyang|Shangguan|Situ|Qin|Zhao|Feng|Jiang|Yan|Tang|Hua|Ling'),
  lakap: L('Yeşim Kılıç|Ak Turna|Kızıl Lotus|Dokuz Bulut|Sarhoş Ölümsüz|Demir Avuç|Sessiz Rüzgâr|Bin Hap|Gölge Yumruk|Gök Gözlü|Yaşlı Kaplumbağa|Kar Kılıcı|Ay Gölgesi|Altın Çekirdek'),
  heceAd: true,
  irkAd: {
    'Tilki soylu': L('Huli|Yao|Meiyu|Xiaoyue|Hongye|Jiuwei|Linghu|Bai Su'),
    'Yeşim kukla': L('Yeşim-7|Taş Kalp|Sessiz Hizmetkâr|Ustanın Gölgesi|Porselen'),
    'Dağ ruhu': L('Qingfeng|Yaşlı Çam|Bulut Babası|Kaya Ninesi|Shanling')
  },
  kademe: L('Qi Şekillendirme|Temel Eğitim|Temel Eğitim|İç Çekirdek|İç Çekirdek|Altın Çekirdek|İlksel Ruh|Ruh Dönüşümü|Ölümlü (gelişimi yok)|Ölümlü (gelişimi yok)'),
  meslek: L('Dış avlu müridi|İç avlu müridi|Hap ustası|Kılıç ustası|Gezgin dövüşçü|Çay evi sahibi|Tılsım yazıcı|Yer falı ustası|Saray hizmetkârı|Düşmüş prenses|Yaşlı keşiş|Haydut lideri|Silah ustası|Şifacı ot toplayıcı|Kurye (hız tekniği ustası)|Kervan muhafızı|Kumarhane sahibi|Gezgin şair|Tarikat yaşlısı|Müzayede evi yöneticisi|Ruh canavarı terbiyecisi|Lonca muhasebecisi|Ejder kemiği tüccarı|Dilenci (gizli usta)|Tarikat kâtibi|Sürgün edilmiş varis|Dağ çobanı|Çay toplayıcısı|Tarikat aşçısı|Hapishane gardiyanı'),
  ozellik: L('Alnında tarikat mührü parlıyor|Belinde yeşim bir tılsım|Saçları tepede topuz, tahta tokalı|Gözleri hafif altın renginde parlıyor|Kollukları ipekle işlenmiş|Sırtında bez sarılı bir kılıç|Yürürken ayak sesi çıkmıyor|Parmak uçlarında hap tozu lekeleri|Yüzünü yelpazeyle gizliyor|Etrafında hafif bir şeftali çiçeği kokusu'),
  konusma: L('Kendinden "bu naçiz" diye bahsederek|Eski şiirlerden dizeler okuyarak|Kıdemlilere aşırı saygılı, küçüklere tepeden|Her cümleyi "Hmph!" ile bitirerek|Sakin ve bilge, bilmece gibi|"Genç efendi" diye hitap ederek'),
  istek: L('Bir sonraki gelişim kademesine geçmek|Tarikatından atılan ustasının intikamını almak|Efsanevi bir hap tarifini bulmak|Gizli diyara girmek|Nişanlısının kendisini küçümsediği nişanı bozmak|Kılıcıyla göğü yarmak|Ailesinin şerefini geri kazanmak|Ölümsüzlüğe ulaşmak'),
  korku: L('Gelişiminin sakatlanması|Ustasının hayal kırıklığı|Kalp şeytanları|Yüzünü kaybetmek|Göksel yıldırım cezası|Daha güçlü bir kıdemli'),
  sir: L('Yüzüğünde yaşlı bir ruh yaşıyor|Aslında yok edilmiş bir tarikatın son varisi|Kalbinde yasak bir şeytani teknik var|Tarikat liderinin gizli kızı/oğlu|Gelişimi sakat, saklıyor|İblis tarikatı için casusluk yapıyor|Bir ejderin ruhunu yuttu|Gerçek yaşı yüzlerce yıl'),
  kanca: L('Tarikat seçmelerinden önce koruma istiyor|Bir ruh otunu toplamak için dağa eşlik istiyor|Müzayededen önce bir hapı çalmalarını istiyor|Ustasının kayıp el yazmasının izini sürüyor|Bir genç efendinin onu aşağıladığını, intikam istediğini söylüyor|Gizli diyarın kapısının yakında açılacağını biliyor'),
  yerOn: L('Yeşim|Bulut|Gök|Ejder|Turna|Bambu|Şeftali|Ay|Yıldız|Dokuz|Ak|Kızıl Lotus|Altın|Bin Kılıç|Sessiz|Sisli|Mor Şimşek|Gümüş Ay|Kar|Çam'),
  yerSon: L('Dağı|Vadisi|Kasabası|Şehri|Köyü|Geçidi|Nehri Pazarı|Zirvesi|Gölü|Ovası|Tarikatı|Kalesi'),
  yerSonTam: true,
  yerTur: [
    { ad: 'Dağ köyü', min: 50, max: 400 }, { ad: 'Kasaba', min: 400, max: 4000 }, { ad: 'Tarikat dağı', min: 300, max: 5000 },
    { ad: 'Pazar şehri', min: 5000, max: 40000 }, { ad: 'İmparatorluk şehri', min: 40000, max: 300000 }
  ],
  yonetim: L('Yerel bir tarikat|İmparatorluk valisi|Üç büyük aile|Tüccar loncası|Tarikat yaşlıları konseyi|Gizli bir şeytani tarikat|Yaşlı bir münzevi usta|Bir haydut kral'),
  yerOzellik: L('Ruh enerjisi yoğun bir pınarın üzerinde kurulu|Her yıl büyük bir dövüş turnuvası düzenlenir|Ünlü bir hap ustasının dükkânı burada|Eski bir ölümsüzün mezarı yakınlarda|Dağın tepesinde bulutların üstünde bir tapınak|Ruh canavarı pazarıyla ünlü|Kılıç ustalarının hacı yolu üzerinde|Her yüzyılda bir gizli diyar açılır'),
  yerSorun: L('Büyük aileler arasında kan davası|Ruh canavarları dağdan iniyor|Şeytani tarikat müritleri kayıplara karışıyor|Ruh pınarı kuruyor|Vali vergileri ruh taşı olarak istiyor|Tarikat seçmeleri yaklaşıyor, gerginlik yüksek|Gökte tuhaf bir yıldız belirdi|Bir genç efendi herkesi eziyor'),
  yerYerler: L('Bulut Çay Evi|Müzayede evi|Simya loncası|Dövüş arenası|Yaşlı keşişin tapınağı|Ruh otu bahçeleri|Kılıç tepesi|Kumarhane|Büyük ailenin konağı|Şelale arkasındaki mağara|Ruh canavarı ahırları|Yeşim köprü'),
  yerAtmosfer: L('Tütsü ve çay kokusu|Bambu rüzgârda hışırdıyor|Sokaklarda dövüş pratiği yapan müritler|Fenerler ve kâğıt şemsiyeler|Uzaktan bir guzheng ezgisi|Sis dağların eteğine çökmüş|Şeftali çiçekleri yağıyor'),
  yerSir: L('Şehrin altında mühürlü bir şeytan yatıyor|Vali aslında şeytani tarikatın yaşlısı|Ruh pınarı bir ejderin kanından besleniyor|Gizli diyarın anahtarı bir dilencide|Turnuva, müritleri kurban etmek için bir tuzak'),
  hanSifat: L('Sarhoş|Uçan|Dokuz|Gülen|Sessiz|Altın|Yeşim|Kızıl|Bin Yıllık|Mor|Gümüş|Uyuyan|Dans Eden|Yalnız'),
  hanIsim: L('Turna|Ejder|Bulut|Lotus|Kaplan|Tilki|Şeftali|Kaplumbağa|Ay|Bambu|Kılıç|Anka|Sazan|Fener'),
  hanTur: L('Çay Evi|Meyhanesi|Hanı|Konuk Evi|Şarap Evi'),
  yemek: L('Ruh otu ile pişmiş tavuk çorbası|Buharda mantı|Sarhoş karides|Ballı domuz|Lotus kökü çorbası|Ruh canavarı eti (pahalı)|Yeşil soğanlı krep|Pirinç lapası ve turşu|Şeftali tatlısı|Kızarmış ördek|Acı tofu|Ejder sakalı şekeri'),
  icecek: L('Yeşim çay|Şeftali şarabı|Yüz yıllık pirinç şarabı|Bulut sisi çayı|Ruh enerjili kaynak suyu|Ateş şarabı|Krizantem çayı|Sarhoş ölümsüz likörü'),
  para: ['bakır sikke', 'gümüş tael', 'ruh taşı'],
  oda: L('Ortak oda, hasır yatak|Bambu perdeli sakin oda|Meditasyon odası (ruh enerjili)|Bahçeye bakan köşk|Çatı katında küçük oda|Göksel süit (bir ruh taşı)'),
  hanOlay: L('Bir genç efendi kavga arıyor|Bir şair şiir yarışması düzenliyor|İki tarikat müridi düello yapmak üzere|Gizemli bir yaşlı bedava çay dağıtıyor|Müzayede ilanı asılıyor: efsanevi bir hap|Bir kız kılık değiştirmiş kaçak prenses|Biri birinin çayına zehir koydu|Ruh canavarı kafesten kaçtı'),
  mudavim: L('köşede sessizce çay içen, aslında çok güçlü bir yaşlı|herkese dövüş meydan okuyan sarhoş bir kılıççı|bilgi satan bir dilenci|bir tarikat için yetenek arayan kâtip|kumarda hile yapan bir tilki soylu|sürekli şiir okuyan yoksul bir bilgin|yaralı bir kervan muhafızı|ruh otu satan dağlı bir kız'),
  hanSir: L('Hancı emekli bir İlksel Ruh ustası|Mahzende gizli bir ruh pınarı var|Han şeytani tarikatın haber ağı|Çay ustası bir tilki ruhu|Odalardan birinde mühürlü bir kılıç saklı'),
  dukkan: {
    'Hap dükkânı': L('Qi toplama hapı|Kemik güçlendirme hapı|Zehir arındırma hapı|Temel kurma hapı (nadir)|Ruh sakinleştirme tütsüsü|İyileştirme merhemi|Kademe atlama hapı (çok nadir)|Gençlik hapı (sahte?)'),
    'Silah atölyesi': L('Yeşim saplı kılıç|Uçan hançer seti|Demir yelpaze|Ruh bağlı kılıç (nadir)|Mızrak|Okçu eldiveni|Gizli iğneler|Bambu asa'),
    'Tılsım dükkânı': L('Koruma tılsımı|Ateş tılsımı|Hız tılsımı|Gizlenme tılsımı|İletişim yeşimi|Işınlanma tılsımı (tek kullanımlık)|Mühür kâğıdı'),
    'Müzayede evi': L('Eski bir teknik el yazması|Ruh canavarı yumurtası|Bin yıllık ginseng|Ejder pulu|Kırık bir ölümsüz kılıcı|Uzay yüzüğü (depolama)|Gizli diyar haritası'),
    'Ot ve çay': L('Yeşim çay yaprağı|Ruh otu|Ay ışığı çiçeği|Kızıl ginseng|Kar lotusu (nadir)|Uyku otu|Kara mantar'),
    'Ruh canavarı pazarı': L('Ruh tilki yavrusu|Bulut atı|Savaş kaplumbağası|Haberci turna|Zehirli yılan (eğitimli)|Taş maymun')
  },
  dukkanAd: L('{sifat} Hap Salonu|Bin Hazine Köşkü|Yeşim Terazi|{ad} Usta\'nın Atölyesi|Göksel Pazar|Dokuz Ejder Müzayede Evi|Bulut Tılsımları'),
  ortam: L('Dağ yolu|Bambu ormanı|Tarikat|Pazar|Gizli diyar|Nehir'),
  yaratik: L('ruh kurdu sürüsü|haydut müritler|şeytani tarikat suikastçıları|ruh yılanı|dev maymun|taş golem|tilki ruhu|kemik iblisi|genç efendi ve korumaları|zehirli akrep sürüsü'),
  olay: {
    'Dağ yolu': L('Bir genç efendi yolu kesip geçiş vergisi istiyor|{yaratik} saldırıyor|Uçurumdan düşmüş yaralı bir yaşlı|Göksel yıldırım; biri kademe atlıyor|Yol kenarında bir ruh otu, ama koruyucusu var'),
    'Bambu ormanı': L('Bambular arasında bir düello sürüyor|{yaratik} sisin içinde|Gizli bir ustanın kulübesi|Bir kız bayılmış, belinde tarikat nişanı|Ağaçlarda eski kılıç izleri'),
    'Tarikat': L('Seçmeler başlıyor; bir aday hile yapıyor|İç avlu müridi dış avlu müridini dövüyor|Kütüphanede yasak bir bölüm açık kalmış|Yaşlılar arasında gizli bir toplantı|{yaratik} tarikat sınırında görüldü'),
    'Pazar': L('Bir satıcı sahte hap satıyor|Müzayedede herkes aynı esere talip|Bir hırsız ruh taşı kesesini kapıp kaçıyor|{yaratik} kafesten kaçtı|Bir falcı partinin kaderini okuyor'),
    'Gizli diyar': L('Kapı açıldı; yüzlerce mürit içeri koşuyor|{yaratik} hazineyi koruyor|Eski bir ölümsüzün mirası; bir sınav|Diyar çöküyor, çıkışa yarış|Kayıp bir tarikatın kalıntıları'),
    'Nehir': L('Feribotçu aslında gizli bir usta|Suda parlayan bir ejder pulu|{yaratik} sudan çıkıyor|Bir korsan teknesi yaklaşıyor')
  },
  ganimetEsya: L('Kılıç|Yelpaze|Yüzük|Pelerin|Asa|Tılsım|Bilezik|Fener|Ayna|Pagoda|Kazan|Flüt|Fırça|Mühür|Kemer'),
  ganimetSanat: L('Yeşim heykelcik|İpek bir parşömen tablosu|Porselen vazo|Altın kakmalı çay seti|Bin yıllık bir kaligrafi|Bronz bir tütsü kazanı'),
  tas: L('yeşim|ruh taşı|inci|kehribar|mercan|lal|safir|ay taşı'),
  ozelPara: 'ruh taşı',
  ozelGanimet: L('Ruh taşı kesesi|Bir teknik el yazması|Kademe hapı|Ruh otu demeti|Canavar çekirdeği')
};

/* ---------------- BİLİMKURGU ---------------- */
D.bilimkurgu = {
  irk: [
    { ad: 'İnsan (Dünyalı)', w: 8, omur: 1.2 }, { ad: 'Koloni doğumlu', w: 6, omur: 1.1 }, { ad: 'Android', w: 3, omur: 3 },
    { ad: 'Sibernetik', w: 4, omur: 1.3 }, { ad: 'Klon', w: 2, omur: .6 }, { ad: 'Ağır yerçekimli', w: 2, omur: 1 },
    { ad: 'Vey\'ri (uzaylı)', w: 2, omur: 2 }, { ad: 'Kraal (uzaylı)', w: 1, omur: 1.5 }, { ad: 'Dijital bilinç', w: 1, omur: 4 }
  ],
  ad: {
    Erkek: L('Kai|Rex|Orion|Zane|Dax|Ren|Sol|Tycho|Ilya|Mako|Kenji|Talon|Ezra|Rook|Pax|Marcus|Idris|Arjun|Emre|Kerem|Deniz|Mateo|Yusuf|Viktor|Hiro|Bastian|Cole|Juno|Kasimir|Atlas'),
    Kadın: L('Nova|Juno|Vega|Lyra|Mira|Echo|Anya|Yara|Nia|Cass|Ada|Iris|Sena|Defne|Ayla|Priya|Mei|Zara|Kira|Freya|Selene|Tess|Rhea|Imani|Lena|Asha|Saga|Elif|Nadia|Quinn')
  },
  soyad: L('Varga|Okafor|Chen|Reyes|Kowalski|Haddad|Volkov|Tanaka|Mbeki|Aksoy|Yıldırım|Novak|Sato|Kerr|Strand|Oyelaran|Castellano|Ivanova|Demir|Nakamura|Osei|Lindqvist|Ferreira|Kaya|Ortega'),
  lakap: L('Paslı|Kuzgun|Sıfır|Hayalet|Kıvılcım|Kara Kutu|Vida|Yörünge|Statik|Neon|Hurda|Kör Nokta|Son Sinyal|Ağır Metal'),
  irkAd: {
    'Android': L('KX-7 "Kıvılcım"|Model R-44 "Ada"|ARIA-3|Birim 9|TES-12|Mavi|DEKA|Birim "Sessiz"|SERA|Model T-2 "Pamuk"'),
    'Vey\'ri (uzaylı)': L('Ix\'alen|Vuu-Ra|Teshk|Ol\'mira|Zhaav|Kii-tan|Seth\'vaal|Nuuri'),
    'Kraal (uzaylı)': L('Krrt|Zzhak|Tikk-Ta|Qorr|Vrex|Khaa'),
    'Dijital bilinç': L('ECHO|Yedek-2|Anı|Sinyal|Bulut|Gölge Kopya|Prometheus|Lumen'),
    'Klon': L('Kopya-7|İkinci Ada|Ben-3|Nova-B|Rex-9')
  },
  meslek: L('Mekanik|Pilot|Kaçakçı|Şirket yöneticisi|Güvenlik görevlisi|Paralı asker|Hacker|Gemi doktoru|Bar sahibi|Asteroid madencisi|Bilim insanı|Diplomat|Ödül avcısı|Dok işçisi|Hurdacı|Yıldız Kilisesi rahibi|Yapay zekâ terapisti|Gazeteci|Terraform mühendisi|Kargo sorumlusu|Kara borsacı|Klon tasarımcısı|Polis dedektifi|Kâşif|Sendika lideri|Holo-sanatçı|Ajan|Seyyar tamirci|Kumarhane krupiyesi|Kurye'),
  ozellik: L('Siber göz implantı, kırmızı LED|Kolunda holografik dövme|Yerçekimsiz doğmuş gibi uzun ve ince|Boynunda basınç giysisi izleri|Metal parmaklar, tıkırdıyor|Saçında neon şeritler|Ensesinde veri soketi|Yüzünde kozmik radyasyon lekeleri|Sürekli bir AR gözlüğü takıyor|Ses modülatörüyle konuşuyor|Kıyafetinde şirket logosu sökülmüş'),
  konusma: L('Teknik jargonla|Robotik, duygusuz|Eski Dünya argosuyla|Çeviri cihazı gecikmeli çalışıyor|Kısa telsiz diliyle, "tamam, anlaşıldı"|Kurumsal plaza Türkçesiyle'),
  istek: L('Şirkete olan sözleşme borcunu ödemek|Kendi gemisine sahip olmak|Dünya\'yı bir kez görmek|Silinen anılarını geri almak|Koloniyi şirketten kurtarmak|Efsanevi kayıp gemiyi bulmak|İnsan olarak kabul edilmek|Büyük vurgun'),
  korku: L('Boşluk (uzay)|Hava kaçağı|Yapay zekâlar|Hafıza silinmesi|Şirket|Karantina|Sessizlik|Sistem çökmesi'),
  sir: L('Şirket casusu|Aslında bir klon, bilmiyor (ya da biliyor)|Yasa dışı bir yapay zekâyı beyninde taşıyor|Bir isyanın lideri|Gemisinin kargosu canlı|Kendi ölüm kaydını sildirdi|Uzaylılarla gizli temas kurdu|Eski bir savaş suçlusu, yüz değiştirmiş'),
  kanca: L('Kayıp bir kargonun peşinde, yardım istiyor|İstasyondan gizlice çıkmak istiyor|Şifreli bir veri çipi teslim edilmeli|Madende bir şey uyandığını söylüyor|Şirketin koloniyi zehirlediğinin kanıtına sahip|Partiden birini aranan bir suçluya benzetiyor'),
  yerOn: L('Yeni|Ceres|Titan|Vega|Proxima|Kızıl|Demir|Sessiz|Kepler|Europa|Halka|Nova|Öncü|Son|Umut|Kuzey|Pas|Neon|Hades|Orion'),
  yerSon: L('İstasyonu|Kolonisi|Karakolu|Limanı|Kubbesi|Döküm Ocağı|Pazarı|Üssü|Şehri|Rıhtımı'),
  yerSonTam: true,
  yerNumara: true,
  yerTur: [
    { ad: 'Terk edilmiş karakol', min: 0, max: 30 }, { ad: 'Maden kolonisi', min: 200, max: 3000 }, { ad: 'Uzay istasyonu', min: 1000, max: 25000 },
    { ad: 'Yörünge pazarı', min: 5000, max: 60000 }, { ad: 'Gezegen şehri', min: 100000, max: 5000000 }
  ],
  yonetim: L('Şirket yönetim kurulu|Koloni meclisi|Askerî vali|Kaçakçı kartelleri|Bir yapay zekâ|Sendika|Federasyon temsilcisi|Kimse; kaos'),
  yerOzellik: L('Dev bir halka şeklinde dönüyor|Bir gaz devinin yörüngesinde|Bütün koridorlar neon ve reklamla dolu|Eski bir savaş gemisinin içine kurulmuş|Kubbelerin altında yapay orman|Galaksinin en büyük kara borsası|Hidroponik tarlalarıyla ünlü|Asteroidin içine oyulmuş'),
  yerSorun: L('Oksijen tayınlaması başladı|Şirket koloniyi kapatmak istiyor|Bir virüs sistemi ele geçiriyor|Korsanlar ticaret yolunu kesti|Madenciler grevde|Kayıp bir gemi geri döndü, mürettebatsız|Yapay zekâ kontrolden çıkıyor|Mülteciler doluşuyor'),
  yerYerler: L('Ana rıhtım|Kara Delik Bar|Hidroponik bahçe|Şirket kulesi|Hurda pazarı|Revir|Tamirhane|Güvenlik merkezi|Kumarhane|Yıldız Kilisesi|Kapsül oteller|Reaktör çekirdeği'),
  yerAtmosfer: L('Metal ve ozon kokusu|Havalandırmaların sürekli uğultusu|Neon tabelalar ve yağmur simülasyonu|Kalabalık koridorlar, yüz dilde bağırış|Soğuk, steril ve sessiz|Her yerde güvenlik kameraları'),
  yerSir: L('İstasyonun yapay zekâsı bilinç kazandı|Şirket deney yapıyor|Reaktör her an patlayabilir|Alt katlarda bir uzaylı tutuluyor|Yönetici aslında bir android'),
  hanSifat: L('Kara|Paslı|Son|Neon|Sessiz|Kırık|Kayıp|Sıfır|Kızıl|Ağır|Soğuk|Kör'),
  hanIsim: L('Delik|Yörünge|Çapa|Vida|Nebula|Sinyal|Pilot|Kuyruklu Yıldız|Devre|Reaktör|Boşluk|Rıhtım'),
  hanTur: L('Bar|Bar|Kantini|Kulübü|Kapsül Oteli'),
  yemek: L('Sentetik et burger|Hidroponik salata|Protein lapası (renk seçmeli)|Asteroid kebabı|Yapay sushi|Kızarmış böcek (gerçek)|Dondurulmuş Dünya pizzası|Uzaylı mantarı güveci|Enerji barı|Gerçek yumurta (çok pahalı)'),
  icecek: L('Nebula kokteyli|Sentetik bira|Kahve (gerçek çekirdek!)|Reaktör suyu (sert)|Geri dönüştürülmüş su|Uzaylı likörü|Enerji içeceği|Eski Dünya viskisi (efsanevi)'),
  para: ['kredi', 'kredi', 'bin kredi'],
  oda: L('Kapsül yatak|Paylaşımlı kamara|Pencereli oda (yıldız manzaralı)|Ses yalıtımlı süit|Kargo bölmesinde hamak|Lüks kamara, gerçek pencere'),
  hanOlay: L('Güvenlik baskını; herkes duvara|Bir pilot gemisini kumarda bahse koyuyor|Holo-sahnede bir şarkıcı, aslında casus|Elektrikler kesildi|Bir android barmen arızalandı|Biri ödül ilanında partiyi tanıdı|Kara borsa açık artırması başlıyor|Kapıda ölü bir kurye'),
  mudavim: L('emekli bir savaş pilotu, eski madalyalarıyla|her şeyi bilen kör bir hacker|sessizce içen bir ödül avcısı|ucuz implant satan seyyar bir doktor|şirketten kaçmış bir yönetici|vardiyadan çıkmış yorgun madenciler|bir Vey\'ri tüccarı, sürekli gülümsüyor|eski gemisini anlatan yaşlı bir kâşif'),
  hanSir: L('Bar sahibi isyancılara silah sağlıyor|Arka odada yasa dışı beyin taraması|Barmen android aslında bir askerî prototip|Bar bir şirket dinleme noktası'),
  dukkan: {
    'Silah tezgâhı': L('Lazer tabanca|Plazma tüfeği|Şok copu|EMP bombası|Titreşimli bıçak|Kalkan jeneratörü|Keskin nişancı tüfeği|Bilek roketi (yasa dışı)'),
    'Yedek parça': L('Füzyon hücresi|Navigasyon çipi|Hava filtresi|Motor bobini|Hasar kontrol robotu|Kaynak makinesi|Yerçekimi botları'),
    'İmplant kliniği': L('Gece görüş gözü|Refleks güçlendirici|Dil çevirici çip|Kas lifi yükseltmesi|Zehir filtresi|Hafıza bankası|Derin dalış ciğeri'),
    'Kara borsa': L('Sahte kimlik çipi|Askerî şifre çözücü|Yasaklı uyuşturucu|Çalıntı gemi kodları|Uzaylı eseri|Klon ajanlar (kiralık)'),
    'Erzak': L('Protein paketi|Oksijen tüpü|Su arıtıcı|Kurtarma işareti|İlk yardım kiti|Basınç giysisi'),
    'Tersane': L('Mekik (ikinci el)|Kargo konteyneri|Gemi boyası ve kimlik değişimi|Kalkan yükseltmesi|Silah kulesi|Hipersürücü tamiri')
  },
  dukkanAd: L('{adin} Hurdalığı|Neon Parça|Kara Kutu|Yörünge Ticaret|Sıfır Noktası|{sifat} Devre|Paslı Çapa Tamir'),
  ortam: L('İstasyon|Gemi içi|Asteroid kuşağı|Koloni gezegeni|Terk edilmiş gemi|Şehir'),
  yaratik: L('korsanlar|güvenlik robotları|uzaylı parazitler|şirket askerleri|kontrolden çıkmış bir yapay zekâ|mutant madenciler|ödül avcıları|kum solucanı|siber çeteciler|klon askerler'),
  olay: {
    'İstasyon': L('Hava kilidinde hata; biri dışarıda mahsur|{yaratik} rıhtımı bastı|Bir yetkili partiden gizli bir iş istiyor|Koridorda ölü bir şirket ajanı|Güvenlik kameraları bir anda kapandı'),
    'Gemi içi': L('Motor arızası; bir saat içinde tamir şart|Kaçak yolcu bulundu|{yaratik} kargo bölmesinde|Yapay zekâ rotayı değiştirdi|Bir mürettebat üyesi hastalanıyor, tuhaf belirtiler'),
    'Asteroid kuşağı': L('Göktaşı yağmuru|Terk edilmiş bir maden istasyonu sinyal veriyor|{yaratik} pusuda|Değerli bir metal damarı bulundu, rakipler de geliyor'),
    'Koloni gezegeni': L('Kum fırtınası yaklaşıyor|Koloniciler yardım çağrısı yaptı|{yaratik} çiftlikleri basıyor|Yerli bir canlı türü iletişim kurmaya çalışıyor'),
    'Terk edilmiş gemi': L('Kayıt cihazında son mesaj|Yaşam desteği hâlâ çalışıyor... neden?|{yaratik} karanlıkta|Kapsülde dondurulmuş biri var'),
    'Şehir': L('Neon sokaklarda bir kovalamaca|{yaratik} gece pazarında|Bir hacker partiden yardım istiyor|Şirket polisi barikat kurdu')
  },
  ganimetEsya: L('Tabanca|Bıçak|Implant|Kalkan jeneratörü|Ceket|Eldiven|Kask|Bot|Drone|Çip|Tüfek|Kemer|Gözlük|Saat'),
  ganimetSanat: L('Eski Dünya\'dan gerçek bir kitap|Uzaylı kristal heykel|Antika bir kol saati|Bir yıldız haritası hologramı|Gerçek altın plaket|İmzalı bir pilot kaskı'),
  tas: L('kuantum kristali|yıldız tozu|nadir toprak külçesi|uzaylı mücevheri|titanyum külçe|plazma prizması'),
  ozelPara: 'kredi',
  ozelGanimet: L('Kredi çipi|Erişim kartı|Şifreli veri çubuğu|Prototip parça|Askerî tayın')
};

/* Ganimet kademeleri ve büyülü eşya parçaları (tüm evrenler) */
D.ganimetKademe = [
  { ad: 'Seviye 1–4', para: [10, 120], tas: [0, 2], sanat: [0, 1], esya: [0, 1], nad: [60, 30, 10, 0, 0] },
  { ad: 'Seviye 5–10', para: [100, 900], tas: [1, 4], sanat: [0, 2], esya: [1, 2], nad: [20, 45, 30, 5, 0] },
  { ad: 'Seviye 11–16', para: [800, 6000], tas: [2, 6], sanat: [1, 3], esya: [1, 3], nad: [0, 20, 45, 30, 5] },
  { ad: 'Seviye 17+', para: [5000, 40000], tas: [3, 8], sanat: [2, 4], esya: [2, 4], nad: [0, 0, 25, 50, 25] }
];
D.esyaSifat = L('Fısıldayan|Buzdan|Alevli|Gölgeli|Kutsal|Lanetli|Unutulmuş|Yıldızlı|Fırtınalı|Yaşlı|Kızıl|Sessiz|Ağlayan|Gülümseyen|Bilge|Aç|Ezelî|Kırık|Altın|Ay ışığı|Kemik|Rüya|Yankılı|Sabırlı');
D.esyaEtki = [
  L('Karanlıkta hafifçe parlar|Sahibini sıcak tutar|Hiç kirlenmez|Tutan kişiye küçük bir şans verir (günde bir kez yeniden zar)|Yakındaki zehri sezince titrer'),
  L('+1 saldırı ve hasar|Günde bir kez kısa ışınlanma|Su üstünde yürüme|Karanlıkta görme|Bir hayvanla konuşma (günde bir kez)|Ateşe karşı direnç'),
  L('+2 saldırı ve hasar|Günde bir kez görünmezlik|Uçma (10 dakika)|Vurduğu düşmanı yavaşlatır|Büyülere karşı avantaj|Yarayı kapatır (günde 2 kez iyileştirme)'),
  L('+3 saldırı ve hasar|Ölümcül darbeyi bir kez engeller|Zamanı 1 tur durdurur (haftada bir)|Yıldırım çağırır|Ruhları görür ve onlarla konuşur'),
  L('Bir dilek hakkı (bir kez)|Sahibini ölümsüz kılar... bir bedelle|Bir tanrının sesini taşır|Bir orduyu yönetme gücü|Gerçekliği bükme (günde bir kez)')
];
D.esyaHuy = L('Dolunayda hafifçe ısınır|Sahibi yalan söyleyince titrer|Ara sıra eski sahibinin adını fısıldar|Tatlı bir müzik çalar|Hep kuzeyi gösterir|Sahibine kötü rüyalar gördürür|Yağmur yaklaşınca nemlenir|Yeni sahibini sevmez, ağırlaşır|Dokunan herkese hafif bir elektrik verir|Bazen kendiliğinden kaybolup geri gelir|Kediler ondan nefret eder|Sahibinin saçını yavaşça beyazlatır');

/* Söylentiler */
D.soylenti = {
  ORTAK: L('{ad} adlı tüccar borçlarını ödeyemeyip gece kaçtı|Değirmencinin kızı bir yabancıyla gizlice buluşuyor|Eski kuyuya bakan birinin aklı gidiyormuş|{yer} yolunda haydutlar kervan basıyor|Hancı sulandırılmış içki satıyor (bu doğru)|Lordun kayıp oğlu geri dönmüş|Muhafız komutanı rüşvet alıyor|{yer} mezarlığında geceleri ışıklar görülüyor|Bir maceracı grubu dağa çıktı, dönmedi|Pazarda sahte para dolaşıyor|Yaşlı falcı gerçekten geleceği görüyor|Fırıncı ekmeğe kum katıyor|Bir ejder kuzeyde görülmüş|Kasabanın en zengin adamı aslında iflas etti|Bir hazine haritası handa satılıyor|Tapınağın kutsal eşyası çalınmış|Kayıp kedileri biri topluyor|{ad} aslında iki kişi; ikiz olduğunu saklıyor|Ormandaki kulübede yaşayan kadın cadı|Yakında savaş çıkacak'),
  klasik: L('Elflerin ormanında yeni bir kraliçe taç giydi|Cüce madencileri dev bir mücevher buldu ve saklıyor|Kral hasta, varis tartışması başladı|Goblinler bir lider altında birleşiyor|Büyücü kulesinden üç gecedir mor duman çıkıyor'),
  karanlik: L('Barona kan vergisi ödeniyor|Engizisyon bir sonraki hedefini seçti|Veba bir lanet, doğal değil|Ölü rahip pazar günü vaaz verdi|Kuzgunlar bir ölümü haber veriyor|Ormanda bir kurt insan gibi konuşuyor'),
  dogu: L('Gizli diyar yakında açılacak|Bir genç efendi kademe atladı ve intikam yemini etti|Müzayedede efsanevi bir hap satılacak|Şeytani tarikat müritleri kılık değiştirmiş|Yaşlı keşiş aslında bir ölümsüz|Göksel yıldırım dün gece dağın tepesine düştü'),
  bilimkurgu: L('Şirket istasyonu satıyor|Kayıp gemi "Umut-7" sinyal veriyor|Yapay zekâ yöneticileri gözetliyor|Madenlerde uzaylı fosiller bulundu|Kara borsada askerî prototip satılıyor|Oksijen raporları sahte')
};
D.soylentiKaynak = L('Sarhoş bir müşteriden|Pazardaki bir satıcıdan|Bir çocuktan|Muhafızların konuşmasından|Bir dilenciden|Hancıdan|Bir ozanın şarkısından|Kulak misafiri olarak|Bir mektuptan|Rüyada (!)');

/* Olaylar için ortak komplikasyon ve ipuçları */
D.olayTur = L('Savaş|Sosyal|Keşif|Tuhaf|Tehlike|Fırsat');
D.komplikasyon = L('Hava aniden bozuluyor|Bir masum ortada kalıyor|Düşmanlar sandığından daha kalabalık|Birisi partiye ihanet ediyor|Zaman daralıyor|Ortam çöküyor/yanıyor|Üçüncü bir taraf ortaya çıkıyor|Liderleri pazarlık teklif ediyor|Partiden biri tanınıyor|Kaçış yolu kapanıyor|Ganimet sahte çıkıyor|Bir yaratık aslında yardım istiyordu');
D.olayOdul = L('Küçük bir kese para|Bir ipucu: harita parçası|Minnettar bir müttefik|Bir sır öğrenilir|Nadir bir eşya|Yerel itibar artar|Bir borç kazanılır (biri partiye borçlu)|Gizli bir yer keşfedilir|Bir rakip ortaya çıkar|Kaybolan bir eşya geri bulunur');
D.zorluk = L('Kolay|Orta|Orta|Zor|Ölümcül');

/* Dükkân sahibi tutumu */
D.pazarlik = L('Pazarlığa hiç yanaşmaz|Pazarlığı sever, %20 indirim mümkün|Partiye özel indirim yapar (sempati duyuyor)|Yabancılara iki kat fiyat söyler|Takas yapmayı tercih eder|Sadece güvendiği kişilere satar|Taksit kabul eder (faizli)|Her alışverişe küçük bir hediye ekler');
D.dukkanTuhaf = L('Dükkânın kedisi müşterileri seçer|Rafların yarısı satılık değil, hatıra|Sahibi her satışı bir zil ile kutlar|Arka odadan sürekli bir ses geliyor|Fiyat etiketleri bilmece şeklinde|Dükkân sadece geceleri açık|Her eşyanın bir hikâyesi var, anlatmadan satmaz|Ayna müşterilerin gerçek yüzünü gösteriyor');
})();
