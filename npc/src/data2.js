/* NPC ve Dünya Üretici — ek evrenler (v2).
   {a~b~c} → üretim sırasında a, b veya c'den biri seçilir.
   Kanon karakterler kullanılmaz; NPC'ler o evrenin kurallarına uyan özgün kişilerdir. */
(function () {
const D = window.NPCDATA, L = D.L;

/* Mevcut evrenlerin yeni adları ve yeni evrenler */
D.TONES.find(t => t.id === 'dogu').ad = 'Xianxia / yetişim';
D.TONES.push(
  { id: 'murim', ad: 'Murim (Hua Dağı tarzı)', ic: '🌸' },
  { id: 'onepiece', ad: 'One Piece', ic: '⚓' },
  { id: 'dragonball', ad: 'Dragon Ball', ic: '🐉' },
  { id: 'jojo', ad: 'JoJo tarzı tuhaf macera', ic: '⭐' },
  { id: 'senaryo', ad: 'Kıyamet senaryosu (ORV tarzı)', ic: '📖' },
  { id: 'cyberpunk', ad: 'Cyberpunk', ic: '🌃' }
);

/* ---------------- Güç / yetenek (NPC alanı) ---------------- */
D.ORTAK.guc = L('Özel bir gücü yok; ama çok inatçı|Sıradan biri, ama sezgileri güçlü|Gizli bir yeteneği var, kendisi de bilmiyor');
D.klasik.guc = L('Büyü bilmez; ama {kılıç~mızrak~yay~balta} kullanmada ustadır|Küçük hile büyüleri bilir: ışık, kıvılcım, fısıltı|Şifa duası: günde bir kez küçük yaraları kapatır|Hayvanlarla konuşabilir (en çok kargalarla)|{Ateş~Buz~Şimşek~Rüzgâr} büyüsünde yetenekli bir çırak|Kilit açma ve gizlenmede usta|Tek dokunuşla zehri sezer|Yüksek sesle şarkı söyleyince yanındakiler cesaretlenir (ozan büyüsü)|Bir peri kutsaması: asla kaybolmaz|Eski dilleri okuyabilir');
D.karanlik.guc = L('Ölülerin son sözlerini duyabilir|Kan büyüsü: kendi kanıyla mühür çizer|Kurt sezgisi: korkunun kokusunu alır|Lanetleri görebilir, kırmayı bilmez|Gümüş kılıçla canavar avında usta|Gölgeye karışıp kaybolabilir (kısa süre)|Rüyalardan kehanet çıkarır|Ruh çağırma: bir ölüye tek soru sorabilir|Zehir yapmada ve ayırt etmede usta');
D.dogu.guc = L('Kan soyu: {Ejder~Anka~Kirin~Kara Kaplumbağa~Gök Kurdu~Dokuz Kuyruklu Tilki} (henüz uyanmamış)|Teknik: {Gök Yaran~Dokuz Ejder~Ay Gölgesi~Yıldız Kırıcı~Sonsuz Alev~Buz Ruhu} {Kılıcı~Avucu~Yumruğu~Adımları}|{Birinci~İkinci~Üçüncü~Dördüncü~Beşinci} sınıf hap ustası|Dizilim (formation) ustası: tuzak ve bariyer kurar|Ruh duyusu olağanüstü geniş|Uzay yüzüğünde eski bir ustanın ruhu yaşıyor|Şeytani yol tekniği: başkasının qi\'sini emer (yasak)|Bedeni {Altın~Yeşim~Ejder~Vajra} beden arındırmasından geçmiş');
/* Xianxia'ya Martial Peak / Magic Emperor tadı */
const ekle = (o, k, s) => { o[k] = (o[k] || []).concat(L(s)); };
ekle(D.dogu, 'meslek', 'Şeytani yol ustası|Kan soyu avcısı|Dizilim ustası|Gizli tarikat ajanı|İmparatorluk prensi (sürgün)|Hap ocağı çırağı|Hazine avcısı|Ruh canavarı terbiyecisi');
ekle(D.dogu, 'sir', 'Bedeninde eski bir şeytan imparatorun ruhu uyanıyor|Kan soyu sanılanın tersine lanetli|Yüz yıl sonrasından geri dönmüş (yeniden doğuş)|Tarikat liderinin gizli düşmanıyla çalışıyor|Hap yerine sahte hap satıp servet yaptı');
ekle(D.dogu, 'kanca', 'Gizli bir alem (secret realm) açılıyor, kalabalık bir ekip arıyor|Kan soyunu uyandıracak ejder kanı satın almak istiyor|Bir dizilim tuzağına kısılmış ustasını kurtarmak istiyor|Hap yarışmasında ona yardım edecek birini arıyor');
ekle(D.dogu, 'istek', 'Kan soyunu tam uyandırmak|Gökleri ve dünyayı yaratan kadim tekniği bulmak|Kendisini aşağılayan genç ustayı yenmek|Hap ustalarının zirvesine çıkmak');

D.bilimkurgu.guc =L('Pilotlukta doğal yetenek: refleksleri olağanüstü|Siber göz: termal ve yakınlaştırma|Gemi sistemlerine sinirsel bağlantı|Telepatik hassasiyet (deney ürünü)|Her makineyi tamir edebilir|Ağır yerçekimine dayanıklı kaslar|Mikro drone sürüsü kullanır|Uzaylı dillerini anlar (çip)');

/* Murim: Kore manhwa okunuşlu heceler (soyad + 1-2 hece) */
const KR_E = L('Myung|Cheon|Gol|Hyun|Jin|Seok|Mun|Sang|Gyeong|Chan|Dong|Won|Ho|Woon|Gun|Pyo|Jun|Il|Seung|Tae|Gang|Mu');
const KR_K = L('Seol|So|Hwa|Ryeon|Yeon|Ah|Mi|Hee|Ran|Soo|Rin|Yeong|Bi|Ju|Ha|Eun|Sol');

/* ---------------- MURİM (Hua Dağı tarzı) ---------------- */
D.murim = {
  irk: [{ ad: 'İnsan', w: 20, omur: 1.2 }, { ad: 'Kuzey Denizi halkı', w: 2, omur: 1.2 }, { ad: 'Batı\'dan gelen yabancı', w: 1, omur: 1 }, { ad: 'Güney vahşi kabilesi', w: 1, omur: 1 }],
  ad: { Erkek: KR_E, Kadın: KR_K }, heceAd: true,
  soyad: L('Namgung|Tang|Peng|Moyong|Jegal|Baek|Yoon|Jo|Hyun|Chung|Wi|Ma|Do|Seo|Ha|Gu|Bang|Mo'),
  lakap: L('Erik Çiçeği Kılıcı|Kara Rüzgâr|Kanlı Yumruk|Bin Hançer|Sarhoş Dilenci|Gök Gürleyen Mızrak|Yalnız Kurt|Beyaz Turna|Kızıl Şeytan|Demir Kol|Gölge Adım|Sessiz Bambu|Ölüm Tarakçısı'),
  kademe: L('Sıradan halk (dövüş sanatı yok)|Sıradan halk (dövüş sanatı yok)|Üçüncü sınıf savaşçı|İkinci sınıf savaşçı|İkinci sınıf savaşçı|Birinci sınıf usta|Birinci sınıf usta|Zirve ustası|Kusursuz Füzyon (Hwagyeong) ustası|Doğaya erişmiş efsanevi usta'),
  kademeFmt: '{k}',
  meslek: L('Hua Dağı tarikatı müridi|Şaolin keşişi|Wudang taocusu|Emei rahibesi|Kunlun kılıççısı|Zhongnan müridi|Dilenciler Birliği üyesi|Namgung ailesi kılıççısı|Tang ailesi zehir ve gizli silah ustası|Peng ailesi kılıççısı|Şeytani Tarikat müridi|Kara Yol haydudu|Eskort ajansı muhafızı|Meyhaneci|Demirci|Hekim|Tarikat kâtibi|Saray muhafızı|Gizli suikastçı|Bilgi tüccarı|Gezgin kılıç ustası|Tarikat yaşlısı|Tüccar loncası temsilcisi|Dövüş okulu hocası|Haydut kralı|Yaşlı balıkçı (gizli usta)'),
  guc: L('{Erik Çiçeği~Yirmi Dört~Gök Gürleyen~Ejder~Kaplan~Turna~Bulut~Ay Işığı~Kızıl Alev~Buz Kalbi~Gece Yağmuru} {Kılıç Tekniği~Avuç İçi~Yumruğu~Adımları~Zihin Yöntemi~Hançer Yağmuru}|Kılıç enerjisini (geom-gi) çiçek gibi açtırabilir|Hafiflik tekniği: çatıdan çatıya sessizce koşar|Basit ama kusursuz temel duruş; yıllarca temel çalışmış|Gizli silah ve zehirde usta: {iğne~demir kum~zehirli toz~hançer}|Şeytani Tarikat\'ın kan tekniği (yasak, iz bırakır)|Dış güç (sert beden): kılıç tenini kesemez|İç enerjisi (nae-gong) olağanüstü derin, ama teknik bilmez|Şaolin\'in Vajra yumruğu|Sarhoş dövüş stili'),
  ozellik: L('Siyah tarikat cübbesinde erik çiçeği işlemesi|Belinde paslı ama keskin bir kılıç|Saçları sıkı topuz, alnında bant|Elleri kılıç nasırı dolu|Bambu şapkasını hiç çıkarmıyor|Bileğinde gizli hançer kını|Gözlerinde sakin, yaşlı bir bakış (genç yüzüne rağmen)|Yüzünde eski bir kılıç izi|Kollarında Dilenciler Birliği düğümleri|Eldivenleri zehre karşı'),
  konusma: L('"Bu yaşlı adam" diye kendinden bahsederek|Kibar ama alaycı, tam bir "genç usta"|Kıdemlilere eğilip selam vererek|Sözünü kılıcıyla bitiren, az konuşan|Sürekli para ve tarikat bütçesinden yakınarak'),
  istek: L('Tarikatını eski şanına kavuşturmak|Dokuz Büyük Tarikat ile Beş Büyük Aile arasında yükselmek|Şeytani Tarikat\'tan intikam almak|Kayıp dövüş el yazmasını bulmak|Zirve\'ye ulaşmak|Ustasının adını temize çıkarmak|Murim turnuvasında birinci olmak|Ailesinin varisi seçilmek'),
  korku: L('Qi sapması (iç enerjinin delirmesi)|Şeytani Tarikat\'ın geri dönüşü|Tarikatın yüzünü kara çıkarmak|Kılıcını kaybetmek|Kıdemlisinin öfkesi|Meridyenlerinin kırılması'),
  sir: L('Yüz yıl önce ölmüş bir ustanın yeniden doğmuş hâli|Şeytani Tarikat için casusluk yapıyor|Tarikatın gizli el yazmasını çaldı|Meridyenleri doğuştan kapalı, sahte güç gösteriyor|Rakip ailenin kayıp çocuğu|İmparatorluk sarayının ajanı|Ustasını kendisi zehirledi|Bir haydut çetesinin gizli lideri'),
  kanca: L('Tarikat bağış toplamak için güvenilir eskort arıyor|Şeytani Tarikat izleri bulduğunu söylüyor|Kayıp el yazmasının bir sayfasını satmak istiyor|Ailesi bir düelloya meydan okundu, yardımcı arıyor|Murim Birliği toplantısına davetiye götürülmesi gerek|Haydutlar köyü haraca bağladı'),
  yerOn: L('Huayin|Kaifeng|Luoyang|Chengdu|Xi\'an|Nanjing|Wuhan|Hangzhou|Hefei|Erik Çiçeği|Kızıl Kayın|Sisli Bambu|Beyaz Turna|Yeşil Çam|Demir Kılıç|Ay Gölü'),
  yerSon: L('Kasabası|Şehri|Köyü|Pazarı|Dağı|Vadisi|Geçidi|Konağı'), yerSonTam: true,
  yerTur: [{ ad: 'Dağ köyü', min: 60, max: 500 }, { ad: 'Pazar kasabası', min: 500, max: 5000 }, { ad: 'Tarikat dağı', min: 200, max: 3000 }, { ad: 'Büyük şehir', min: 20000, max: 200000 }, { ad: 'İmparatorluk başkenti', min: 200000, max: 1000000 }],
  yonetim: L('Bir Dokuz Büyük Tarikat üyesi|Beş Büyük Aile\'den biri|İmparatorluk valisi|Tüccar loncası|Kara Yol\'un haydut birliği|Gizlice Şeytani Tarikat|Köy muhtarı ve yaşlılar|Dilenciler Birliği şubesi'),
  yerOzellik: L('Dağın tepesinde erik ağaçlarıyla dolu bir tarikat|Ünlü bir eskort ajansının merkezi|Dövüşçülerin uğrak meyhaneleri|Her yıl gençler turnuvası yapılır|Tang ailesinin zehir bahçeleri yakında|Şaolin\'e giden hacı yolunun üzerinde|Büyük bir nehir limanı|Eski bir savaşın mezar tepesi'),
  yerSorun: L('Tarikat fakirleşti, binalar çöküyor|Kara Yol haydutları kervanları basıyor|Şeytani Tarikat müritleri kılık değiştirip geziyor|İki büyük aile arasında evlilik krizi|Vali dövüş sanatçılarını yasaklamak istiyor|Bir usta zehirlendi, katil aranıyor|Turnuva öncesi müritler kavga ediyor|Veba benzeri garip bir hastalık'),
  yerYerler: L('Erik bahçeli tarikat avlusu|Eskort ajansı|Gümüş Bulut Meyhanesi|Dilenciler köprüsü|Hekim dükkânı|Demirci ocağı|Valilik|Dövüş meydanı|Kumarhane|Tapınak|Nehir iskelesi|Kitap ve el yazması dükkânı'),
  yerAtmosfer: L('Erik çiçekleri ve tütsü kokusu|Sokakta kılıç taşıyanlar ve tedirgin halk|Meyhanelerden kahkaha ve tabure kırılma sesi|Sabah sisi ve uzaktan çan sesi|Pazar gürültüsü, şişkebap ve çay buharı'),
  yerSir: L('Valinin gizli efendisi Şeytani Tarikat|Tarikatın altında unutulmuş bir hazine odası var|Haydut kralı aslında soylu bir ailenin varisi|Turnuva bir suikast için tuzak|Kasabanın yaşlı balıkçısı yaşayan bir efsane'),
  hanSifat: L('Sarhoş|Gümüş|Kızıl|Erik|Uçan|Gülen|Yalnız|Yaşlı|Altın|Mavi|Dokuz'),
  hanIsim: L('Bulut|Ejder|Turna|Kaplan|Kılıç|Ay|Çam|Bambu|Şarap|Fener|Sazan'),
  hanTur: L('Meyhanesi|Hanı|Konuk Evi|Şarap Evi'),
  yemek: L('Şişkin mantı (bao)|Erişte çorbası|Kızarmış domuz|Acılı tofu|Buharda balık|Pirinç lapası|Kızarmış tavuk|Et yahnisi|Susamlı çörek|Ballı şeker çubuğu'),
  icecek: L('Erik şarabı|Sarı pirinç şarabı|Yeşil çay|Sert sorgum likörü (pahalı)|Krizantem çayı|Ev yapımı şarap'),
  para: ['bakır para', 'gümüş nyang', 'altın nyang'],
  paraBirim: { ad: 'gümüş nyang', k: 1 },
  oda: L('Ortak oda|Temiz, küçük oda|Bahçeli köşk|Çatı katı|Soylu süiti'),
  hanOlay: L('Bir genç usta masaları kırıp kavga çıkarıyor|İki tarikat müridi düello sözü veriyor|Dilenci kılığında biri kulağına bir haber fısıldıyor|Gizemli bir yaşlı bedava şarap ısmarlıyor|Bir eskort kafilesi yaralı geldi|Kumarda hile yapan biri yakalandı|Şeytani Tarikat\'tan biri tanındı, herkes kılıcına uzanıyor'),
  mudavim: L('her gece sarhoş olan ama asla düşmeyen yaşlı bir adam|bilgi satan bir dilenci çocuk|kılıcını hiç kınından çıkarmayan bir gezgin|eskort ajansının yorgun muhafızları|tarikat bütçesini kısan kâtip|herkese meydan okuyan genç usta|yalnız şarap içen peçeli bir kadın'),
  hanSir: L('Hancı emekli bir Zirve ustası|Mahzende Şeytani Tarikat\'ın haber kulesi var|Meyhane, Dilenciler Birliği\'nin buluşma yeri|Hancı tarikatlara zehir satıyor'),
  dukkan: {
    'Silah ustası': L('Kaliteli düz kılıç (jian)|Kılıç bakımı ve bileme|Ağır kılıç (dao)|Gizli iğne kutusu|Mızrak|Meteor demirinden kılıç (çok nadir)|Bilek koruyucu'),
    'Hekim ve ilaç': L('İç yara merhemi|Panzehir hapı|Qi dengeleyici hap|Kemik kaynatma ilacı|Akupunktur seansı|Ginseng kökü (bin yıllık? pek değil)'),
    'El yazması dükkânı': L('Temel nefes yöntemi (üçüncü sınıf)|Hafiflik tekniğinin ilk cildi|Sahte gizli teknik kitabı|Tarikatlar tarihi|Harita: Kara Yol yolları'),
    'Giysi ve terzi': L('Tarikat cübbesi (kendi işlemesi)|Gece kıyafeti|Bambu şapka|Deri bilekler|İpek kuşak'),
    'Eskort ajansı': L('Kervan koruma (bir gün)|Mektup ulaştırma|Değerli eşya taşıma|Gizli kişi kaçırma (yasa dışı)')
  },
  dukkanAd: { 'Silah ustası': L('{sifat} Kılıç Atölyesi|{adin} Demirhanesi|Bin Kılıç Ocağı'), 'Hekim ve ilaç': L('{adin} Hekimhanesi|Yeşil Ot Eczanesi|Bin Yıllık Ginseng Dükkânı'), 'El yazması dükkânı': L('Bin Kitap Köşkü|{adin} Kitap Evi|Eski Mürekkep'), 'Giysi ve terzi': L('Kızıl Kuşak Terzisi|{adin} İpek Evi'), 'Eskort ajansı': L('Kaplan Eskort Ajansı|{sifat} Turna Eskort Ajansı|Demir Kalkan Eskortları') },
  ortam: L('Dağ yolu|Tarikat|Pazar|Nehir|Kara Yol ormanı|Turnuva'),
  yaratik: L('Kara Yol haydutları|Şeytani Tarikat suikastçıları|zehirli yılanlar|sapkın usta ve müritleri|rakip ailenin muhafızları|vahşi kaplan|kiralık katiller'),
  olay: {
    'Dağ yolu': L('{yaratik} yolu kesiyor|Bir eskort kafilesi pusuya düşmüş|Uçurumun dibinde yaralı bir usta|Bir köprüyü tutan yalnız kılıççı geçiş için düello istiyor'),
    'Tarikat': L('Yeni müritler seçiliyor; bir aday tuhaf derecede yetenekli|Kıdemli kardeş genç müridi eziyor|Tarikatın hazinesi boş, yaşlılar panikte|Gece avluya {yaratik} giriyor'),
    'Pazar': L('Bir dilenci kalabalıkta birinin cüzdanını alıyor|Bir genç usta sokak satıcısını dövüyor|Sahte hap satan biri yakalanıyor|{yaratik} kalabalığa karışmış'),
    'Nehir': L('Feribot korsanları yolcuları soyuyor|Nehirde bir ceset; elinde tarikat nişanı|{yaratik} teknelere saldırıyor'),
    'Kara Yol ormanı': L('Ağaçların arasında haydut kampı|{yaratik} pusuda|Kaçırılmış bir soylu kızı'),
    'Turnuva': L('Bir katılımcının kılıcı zehirli|Turnuva hakemine rüşvet verilmiş|Hiç tanınmayan bir genç herkesi tek hamlede yeniyor|{yaratik} seyirciler arasında')
  },
  ganimetEsya: L('Kılıç|Hançer|Yelpaze|Kuşak|Bilezik|Yüzük|Flüt|Mızrak|El yazması|Tütsü kabı|Muska'),
  ganimetSanat: L('Yeşim heykelcik|İpek tablo|Porselen çay seti|Altın kakmalı kılıç kını|Ünlü bir ustanın kaligrafisi'),
  tas: L('yeşim|inci|kehribar|mercan|lal|safir'),
  ozelPara: 'gümüş nyang',
  ozelGanimet: L('Gizli dövüş el yazması|Bin yıllık ginseng|Zehir panzehiri|Tarikat nişanı|Kılıç ruhu taşı')
};

/* ---------------- ONE PIECE ---------------- */
D.onepiece = {
  irk: [{ ad: 'İnsan', w: 12, omur: 1 }, { ad: 'Balıkadam', w: 3, omur: 1.2 }, { ad: 'Mink', w: 2, omur: 1 }, { ad: 'Dev', w: 1, omur: 3 }, { ad: 'Cüce (minik halk)', w: 1, omur: 1.5 }, { ad: 'Uzun kollu kabile', w: 1, omur: 1 }, { ad: 'Uzun bacaklı kabile', w: 1, omur: 1 }, { ad: 'Gökyüzü halkı', w: 1, omur: 1 }, { ad: 'Denizkızı', w: 1, omur: 1.3 }],
  ad: {
    Erkek: L('Rosco|Taro|Jiro|Hector|Basil|Gonzo|Orlo|Kaito|Ryo|Silvio|Barnaby|Hank|Diego|Zeke|Toby|Ivo|Raul|Hikaru|Ozzie|Benji|Saburo|Felix|Gaston|Pedro|Bruno|Kenzo|Otto|Lucio|Dante|Wilbur'),
    Kadın: L('Coral|Rina|Saki|Marisol|Yuki|Odette|Pearl|Kiko|Bianca|Ruby|Hana|Esme|Tamsin|Sora|Amaya|Isla|Delphine|Mei|Carla|Nell|Lola|Kanna|Dora|Mira|Opal|Sirena')
  },
  soyad: L('Blackwater|Tuzlu|Saltbeard|Harbor|Kanca|Gale|Marlin|Dalga|Fırtına|Riggs|Barrel|Kraken|Anchorage|Morgana|Duman'),
  lakap: L('Kızıl Pala|Demir Çene|Fırtına Kedisi|Tuzlu|Altın Diş|Martı|Kara Yelken|Dalgakıran|Çifte Çapa|Kum Fırtınası|Paslı Kanca|Gülen Köpekbalığı|Top Güllesi|Ölü Rüzgâr|Mavi Pençe|Yüz Bıçak|Zehirli Mürekkep|Kükreyen'),
  irkAd: { 'Balıkadam': L('Gill|Kaptan Mors|Hamsi|Riff|Marlo|Shiro|Kalamaro|Pinna'), 'Mink': L('Pati|Wanko|Nyara|Garu|Bucky|Tora|Kuro|Mimi'), 'Dev': L('Gorbal|Hagen|Ulfgar|Brunhild|Yorvik|Sigrun') },
  kademe: L('Ödülü yok|Ödülü yok|Ödülü yok|Ödül: 3.000.000 beli|Ödül: 15.000.000 beli|Ödül: 48.000.000 beli|Ödül: 120.000.000 beli|Ödül: 350.000.000 beli'),
  kademeFmt: '{k}',
  meslek: L('Korsan kaptanı|Korsan tayfası|Gemi aşçısı|Seyir subayı|Gemi doktoru|Gemi marangozu|Deniz Kuvvetleri eri|Deniz Kuvvetleri subayı|Ödül avcısı|Devrimci Ordu ajanı|Dünya Hükümeti gizli ajanı|Balıkçı|Liman tüccarı|Kara borsa simsarı|Kumarhane sahibi|Ada şefi|Gazete martısı dağıtıcısı|Arkeolog|Silah ustası|Kaçmış köle|Kasaba doktoru|Barmen|Gemi yapımcısı|Haritacı|Müzisyen|Kılıç ustası|Sirk oyuncusu|Deniz Kuvvetleri bilim insanı|Kraliyet muhafızı|Hapishane gardiyanı'),
  guc: L('Şeytan meyvesi (Paramecia): {bedenini yay gibi sıkıştırıp fırlar~dokunduğunu cama çevirir~bedenini kâğıt kadar inceltir~sesini silaha çevirir~nesneleri küçültüp büyütür~ter yerine yapıştırıcı salgılar~dokunduğu yüzeyi kaygan buz pateni pistine çevirir~gölgesini ayrı bir kişi gibi gönderir}|Şeytan meyvesi (Zoan): {kurt~timsah~akbaba~yaban domuzu~mors~pars~ahtapot~at} biçimine dönüşür|Şeytan meyvesi (Logia): bedeni {sise~mürekkebe~küle~tuza~buhara~çamura} dönüşebilir|Şeytan meyvesi yok; ama yumruğu taş kırar|Gözlem Hakisi: kısa süreliğine saldırıları önceden sezer|Silahlanma Hakisi: yumruklarını kara çelik gibi sertleştirir|Hükümet ajanlarının hız adımları ve parmak tabancası tekniği|Balıkadam karatesi: sudaki nemi darbe dalgasına çevirir|Keskin nişancı: sapanla bir mil öteden vurur|Tek kılıçla gemi direği keser|Kendi icadı tuhaf silahlar ({buharlı yumruk~ahtapot mürekkebi bombası~yay topuklu ayakkabı})|Deniz canavarlarını evcilleştirebilir'),
  ozellik: L('Hasır değil ama hep aynı eski şapkayı takıyor|Bir eli yerine altın kanca|Göğsünde dev bir dövme: kendi korsan bayrağı|Gözünde göz bandı ve omzunda papağan|Sırtında ödül posteri kadar büyük bir yara|Bıyıkları kıvrık, deniz kuvvetleri pelerini omzunda|Pantolonu tuzdan bembeyaz olmuş|Her yerde salyangoz telefon taşıyor|Belinde üç farklı pusula|Kemikli et kokusu hiç üstünden gitmiyor'),
  konusma: L('Her cümlesinin sonuna kendine has tuhaf bir gülüş ekleyerek|Denizci argosuyla, "Ahoy!"|Deniz Kuvvetleri disipliniyle, "Adalet!" diye bağırarak|Kendi korsan bayrağını övmeden konuşamayan|Teatral, her şeyi şarkıya çevirerek'),
  istek: L('Büyük Rota\'nın sonuna ulaşmak|Kendi gemisine ve tayfasına sahip olmak|Efsanevi hazineyi bulmak|Ödülünü artırmak (gururla)|Adasını korsanlardan kurtarmak|Bütün denizlerin haritasını çıkarmak|Deniz Kuvvetleri\'nde amiral olmak|Kayıp arkadaşını yeniden bulmak'),
  korku: L('Deniz suyu (şeytan meyvesi yediği için)|Deniz Kuvvetleri amiralleri|Dünya Hükümeti\'nin ajanları|Fırtına|Göksel soylular|Tayfasını kaybetmek|Aç kalmak'),
  sir: L('Bir şeytan meyvesi yedi, kimse bilmiyor|Deniz Kuvvetleri\'ne bilgi sızdırıyor|Yasak kadim yazıları okuyabiliyor|Ünlü bir korsanın gizli çocuğu|Ödül posteri sahte; aslında çok daha tehlikeli|Göksel soyluların kaçak kölesi|Gemisinin ambarında çalıntı bir şeytan meyvesi var|Devrimci Ordu\'nun casusu'),
  kanca: L('Gemisine tayfa arıyor, ama ücret yerine macera vaat ediyor|Adayı haraca bağlayan korsanlardan kurtulmak istiyor|Kalıcı rota pusulasını satmak istiyor|Kayıp bir adanın haritasını buldu|Deniz Kuvvetleri\'nden kaçan birini saklıyor|Yeraltı müzayedesinde satılacak arkadaşını kurtarmak istiyor'),
  yerOn: L('Martı|Kum|Mercan|Kurukafa|Şeker|Kılıç|Fırtına|Sis|Kehribar|Sabun|Davul|Çan|Balina|Ay|Kristal|Kömür|Bulut|Kaplumbağa|Gök Gürültüsü|Mandalina|Ateş|Buz|Çiçek|Saat'),
  yerSon: L('Adası|Limanı|Kasabası|Takımadası|Kayalığı|Krallığı'), yerSonTam: true,
  yerTur: [{ ad: 'Küçük ada köyü', min: 50, max: 600 }, { ad: 'Liman kasabası', min: 600, max: 8000 }, { ad: 'Deniz Kuvvetleri üssü', min: 500, max: 5000 }, { ad: 'Korsan cenneti', min: 2000, max: 30000 }, { ad: 'Ada krallığı', min: 20000, max: 500000 }],
  yonetim: L('Yozlaşmış bir Deniz Kuvvetleri komutanı|Bir korsan kaptanı; ada onun himayesinde|Ada kralı|Dünya Hükümeti\'ne bağlı bir vali|Köy yaşlısı|Bir mafya ailesi|Büyük bir korsan imparatorunun bayrağı (himaye)|Halk meclisi'),
  yerOzellik: L('Her yerde dev mantarlar büyüyor|Ada bir dev kaplumbağanın sırtında|Kalıcı bir festival adası: her gün kutlama|Dünyaca ünlü bir gemi tersanesi|Sabun köpüklü şeffaf ağaçlar|Kışı hiç bitmeyen kar adası|Gökyüzünden düşmüş bir kalenin harabeleri|Kumarhaneleriyle ünlü'),
  yerSorun: L('Korsanlar haraç topluyor|Deniz Kuvvetleri halkı eziyor|Göksel bir soylu ziyarete geliyor; herkes korkuyor|Bir deniz canavarı limanı kapattı|Yeraltı müzayedesinde insan satılıyor|Hazine söylentisi yüzünden korsanlar akın ediyor|Kuraklık|Kraliyet ailesine darbe hazırlanıyor'),
  yerYerler: L('Liman|Deniz Kuvvetleri karakolu|Sarhoş Martı Barı|Tersane|Pazar|Gazete martısı kulübesi|Doktorun evi|Eski fener|Kumarhane|Kraliyet sarayı|Yeraltı müzayede salonu|Kayalıklardaki mağara'),
  yerAtmosfer: L('Tuz, rom ve kızarmış balık kokusu|Martı çığlıkları ve dalga sesi|Rengârenk bayraklar ve kahkahalar|Ödül posterleriyle kaplı duvarlar|Ufukta yaklaşan bir fırtına'),
  yerSir: L('Adanın altında yasak kadim yazılarla dolu bir taş var|Vali, bir korsan imparatoruna çalışıyor|Halk aslında bir şeytan meyvesinin yanılsamasında yaşıyor|Fenerin bekçisi efsanevi bir korsan|Adayı batıracak bir silah gömülü'),
  hanSifat: L('Sarhoş|Tuzlu|Kızıl|Gülen|Yaşlı|Paslı|Dans Eden|Uykucu|Altın|Kör|Yaramaz|Şişko'),
  hanIsim: L('Martı|Çapa|Ahtapot|Fıçı|Deniz Kralı|Balina|Pusula|Dümen|Papağan|Yengeç|Denizkızı|Kurukafa'),
  hanTur: L('Barı|Barı|Meyhanesi|Deniz Lokantası|Hanı'),
  yemek: L('Deniz canavarı bifteği|Balık çorbası|Kemikli et yığını|Mandalina tatlısı|Pirinç topları|Izgara kalamar|Korsan güveci|Kızarmış deniz kralı kuyruğu (pahalı)|Tuzlu balık ve sake|Kocaman sandviç|Deniz kabuğu pilavı'),
  icecek: L('Rom|Sake|Grog|Süt (gerçekten!)|Mandalina suyu|Kara bira|Kola (gemi yakıtı)'),
  para: ['beli', 'beli', 'beli'],
  fiyat: { birim: 'beli', a: [[100, 900], [1000, 9000], [20000, 300000]] },
  paraBirim: { ad: 'beli', k: 1000 },
  oda: L('Hamakta yatak|Liman manzaralı oda|Fıçıların arasında bir köşe|Kaptan odası (pahalı)'),
  hanOlay: L('Deniz Kuvvetleri barı basıyor|Bir korsan tayfası kutlama yapıyor; kavga çıkacak|Barmen yeni ödül posterlerini asıyor; biri partiye benziyor|Kumarda bir gemi bahse konuluyor|Gazete martısı kötü bir haber getirdi|Kapıdan yaralı bir ödül avcısı giriyor'),
  mudavim: L('sürekli eski korsan çağını anlatan tek bacaklı bir ihtiyar|ödül posterlerini koleksiyon yapan çocuk|sessizce içen bir Deniz Kuvvetleri kaçağı|gemisini kaybetmiş bir kaptan|bütün denizleri gezdiğini iddia eden yalancı bir gezgin|gizli bir bilgi tüccarı'),
  hanSir: L('Barmen emekli efsanevi bir korsan|Bar, Devrimci Ordu\'nun haber noktası|Mahzende kaçak şeytan meyveleri saklanıyor|Barın sahibi bir korsan imparatorunun eski tayfası'),
  dukkan: {
    'Silah ve kılıç': L('Sağlam katana|Çakmaklı tabanca|Top güllesi (10\'lu)|Deniz taşı kelepçe (yasa dışı)|Ünlü bir ustanın kılıcı (çok nadir)|Bilek bıçağı'),
    'Seyir malzemesi': L('Kayıt pusulası (Log Pose)|Tek adaya kalıcı pusula|Salyangoz telefon|Deniz haritası|Dürbün|Gazete aboneliği'),
    'Tersane': L('Yelken tamiri|Küçük tekne|Gövde güçlendirme|Kafa figürü oyma|Kürek seti'),
    'Kara pazar': L('Şeytan meyvesi (gerçek mi? çok pahalı)|Sahte ödül posteri|Çalıntı hazine haritası|Hükümet belgeleri'),
    'Erzak': L('Bir aylık et|Fıçı içme suyu|Limon (iskorbüte karşı)|Rom fıçısı|Pirinç çuvalı')
  },
  dukkanAd: { 'Silah ve kılıç': L('{adin} Silah Dükkânı|{sifat} Kılıç Ustası|Top Güllesi Cephaneliği'), 'Seyir malzemesi': L('Martı Seyir Malzemeleri|{adin} Pusula Dükkânı|Yıldız Haritacısı'), 'Tersane': L('{sifat} Tersane|{adin} Tersanesi|Dalga Kıran Tersanesi'), 'Kara pazar': L('Kurukafa Kara Pazarı|Gölge İskele|{adin} Arka Kapısı'), 'Erzak': L('Denizci Erzakı|{adin} Erzak Dükkânı|Fıçı ve Limon') },
  ortam: L('Açık deniz|Liman|Ada ormanı|Deniz Kuvvetleri üssü|Kış adası|Gökyüzü adası'),
  yaratik: L('dev deniz canavarı|korsan tayfası|Deniz Kuvvetleri birliği|ödül avcıları|dev yengeç|Hükümet ajanları|balıkadam çetesi|köpekbalığı sürüsü|dev kuş|şeytan meyvesi kullanıcısı bir kaptan'),
  olay: {
    'Açık deniz': L('{yaratik} gemiyi kuşatıyor|Bir sal üzerinde baygın bir yabancı|Ani bir fırtına ve girdap|Batık bir geminin enkazında hazine sandığı|Sis içinden hayalet gibi bir gemi çıkıyor'),
    'Liman': L('Deniz Kuvvetleri limanı kapattı, aramalar yapılıyor|{yaratik} bir dükkânı yağmalıyor|Bir korsan kaptanı partiye tayfa olmayı teklif ediyor|Bir çocuk ödül posterini görüp bağırıyor'),
    'Ada ormanı': L('Dev hayvanlar avlanıyor|{yaratik} izi|Ağaçlara kazınmış eski bir korsan uyarısı|Kadim bir taş yazıt'),
    'Deniz Kuvvetleri üssü': L('Hücrelerde idam bekleyen bir korsan|{yaratik} devriye geziyor|Silah deposunda deniz taşı kelepçeler'),
    'Kış adası': L('Çığ ve donmuş bir gemi|{yaratik} karların içinden|Kimsenin bilmediği bir doktor kalesi'),
    'Gökyüzü adası': L('Bulutların üstünde altın bir şehir harabesi|{yaratik} göklerde|Bir "tanrı" adası yönetiyor')
  },
  ganimetEsya: L('Kılıç|Tabanca|Pusula|Kemer tokası|Kolye|Şapka|Pelerin|Dürbün|Altın kanca|Yüzük|Kasket|Sandalet'),
  ganimetSanat: L('Altın kaplı gemi figürü|Eski bir kadim taş yazıt sürtmesi|Krallık tacı|Mücevherli kadeh|Ünlü bir korsanın şapkası (sahte?)'),
  tas: L('inci|mercan|zümrüt|yakut|altın külçe|safir'),
  ozelPara: 'beli',
  ozelGanimet: L('Şeytan meyvesi (bilinmeyen tür)|Kalıcı rota pusulası|Deniz taşı kelepçe|Hazine haritası|Ödül posteri koleksiyonu')
};

/* ---------------- DRAGON BALL ---------------- */
D.dragonball = {
  irk: [{ ad: 'Dünyalı', w: 10, omur: 1 }, { ad: 'Saiyan', w: 3, omur: 1.2 }, { ad: 'Melez Saiyan', w: 2, omur: 1.1 }, { ad: 'Namekli', w: 2, omur: 3 }, { ad: 'Android', w: 2, omur: 3 }, { ad: 'Majin', w: 1, omur: 20 }, { ad: 'Buz ırkı', w: 1, omur: 5 }, { ad: 'Hayvan insan', w: 2, omur: 1 }, { ad: 'Üç gözlü halk', w: 1, omur: 1 }],
  ad: {
    Erkek: L('Taro|Kenta|Hiro|Gin|Aki|Bora|Yamato|Jiro|Riku|Daichi|Kazu|Tatsu|Goro|Shin|Raito|Sanzo|Tenko|Musashi|Pinto|Biskü'),
    Kadın: L('Momo|Rin|Suzu|Mika|Nami|Yui|Aiko|Hana|Defne|Chiko|Ran|Mari|Kumi|Tama|Lime|Kiwi|Pepa')
  },
  soyad: L('Kapsül|Kame|Yama|Kumo|Kaze|Tora|Ryu|Kinto|Mochi|Dojo'),
  lakap: L('Uçan Yumruk|Ejder Ayak|Kızıl Aura|Turna Okulu|Kaplumbağa Okulu|Mavi Şimşek|Dünyanın En Güçlüsü (değil)|Tek Tekme|Dağ Kıran|Patlayan Avuç'),
  irkAd: {
    'Saiyan': L('Pırasa|Bamya|Kereviz|Turp|Enginar|Pancar|Lahan|Kabak|Brokoli|Ispanak|Patlıcan|Semizotu'),
    'Melez Saiyan': L('Pirinç|Bulgur|Mısır|Arpa|Darı|Yulaf'),
    'Namekli': L('Salyan|Kabuk|Nekko|Slagg|Tirsil|Kaydık|Sümük-ü (çok saygın)'),
    'Buz ırkı': L('Ayaz|Kırağı|Don|Zemheri|Kar Fırtınası|Buzdolabı|Soğukhava'),
    'Majin': L('Lokum|Pişmaniye|Helva|Akide|Pamuk Şeker|Köpük'),
    'Android': L('Android 23|Android 31|Android 41|Android 7-B|Android 58|Android 66')
  },
  kademe: L('Güç seviyesi ~5|Güç seviyesi ~40|Güç seviyesi ~180|Güç seviyesi ~1.200|Güç seviyesi ~18.000|Güç seviyesi ~150.000|Güç seviyesi ölçülemiyor (scouter patladı)'),
  kademeFmt: '{k}',
  meslek: L('Dövüş sanatları öğrencisi|Dövüş okulu ustası|Çöl haydudu|Kapsül şirketi mühendisi|Köy çiftçisi|Turnuva sunucusu|Polis memuru|Çılgın bilim insanı|Uzay korsanı|Galaktik ordu askeri|Tanrı tapınağı bekçisi|Ninja (kiralık ordu)|Gezgin keşiş|Restoran sahibi|Lise öğrencisi|Rock yıldızı|Eski ordu kumandanı|Sihirbaz|Kahin nine (kristal küre)|Ejder topu avcısı'),
  guc: L('Kendi ki dalgası tekniği: {Şimşek~Ejder~Kızıl~Yıldız~Kartal~Turna~Volkan} {Topu~Dalgası~Yumruğu~Patlaması~Kılıcı}|Uçma tekniği (yeni öğrendi, inişleri kötü)|Hız ile ardında hayal görüntüsü bırakır|Güç katlama tekniği: bedeni zorlar, sonra günlerce ağrır|Öfkelenince saçları altın rengine dönüyor (henüz kontrolsüz)|Ki\'yi hissedip saklayabilir|Kopyalanma tekniği (en fazla 2 kopya)|Güneş parlaması: herkesi kör eder|Bedenini esnetip kollarını uzatabilir|Yenilen yaralardan iyileşip güçlenir|Çok güçlü ama sadece dolunayda'),
  ozellik: L('Turuncu dövüş giysisi, sırtında bir okul işareti|Ağırlıklı antrenman botları|Kafasında tek bir uzun saç tutamı|Belinde maymun kuyruğu (saklıyor)|Kafasında kırmızı bir bandana|Kulağında tuhaf küpeler|Scouter takıyor (kırık)|Alnında altı nokta (keşiş izi)|Bedeni yara izi dolu, gülümsemesi hep aynı'),
  konusma: L('Her şeyi dövüşe bağlayarak, "Daha güçlü biriyle dövüşmek istiyorum!"|Kibirli prens gibi, herkese "böcek" diye|Sakin ve bilge, kısa cümlelerle|Turnuva sunucusu gibi bağırarak|Aç olduğunu sürekli söyleyerek'),
  istek: L('Dünya Dövüş Turnuvası\'nı kazanmak|Yedi ejder topunu toplayıp bir dilek dilemek|Ustasını geçmek|Ailesini uzaylılardan korumak|Kayıp gezegeninin intikamını almak|Bir tanrıyla dövüşmek|Kapsül şirketini büyütmek|Ölmüş arkadaşını geri getirmek'),
  korku: L('İğneler (doktor)|Uçmak (yükseklik)|Gezegeni yok eden güçler|Kendi içindeki öfke|Annesinin terliği|Güçsüz kalmak'),
  sir: L('Gizlice bir ejder topu saklıyor|Aslında uzaylı; Dünya\'da büyümüş|Kötü bir bilim insanının yarattığı android|Gelecekten gelmiş|Bir zamanlar uzay ordusundaydı|Bir tanrının hizmetkârı|Gücü bir kolyeden geliyor'),
  kanca: L('Ejder topu radarını tamir ettirmek istiyor|Köyü bir haydut çetesine karşı korunmalı|Turnuvaya takım arkadaşı arıyor|Gökyüzünden düşen bir uzay kapsülü buldu|Ustası kayboldu, son görüldüğü yer dağ tapınağı|Kızıl Kurdele ordusunun kalıntıları peşinde'),
  yerOn: L('Batı|Doğu|Kuzey|Güney|Kapsül|Bulut|Turna|Kızıl Kum|Kaplumbağa|Muz|Lotus|Yaban|Ejder|Kar|Çöl|Kristal'),
  yerSon: L('Köyü|Kenti|Adası|Vadisi|Başkenti|Tapınağı|Dağı'), yerSonTam: true,
  yerTur: [{ ad: 'Dağ köyü', min: 30, max: 400 }, { ad: 'Kasaba', min: 400, max: 6000 }, { ad: 'Başkent', min: 100000, max: 3000000 }, { ad: 'Dövüş tapınağı', min: 10, max: 200 }, { ad: 'Yabancı gezegen', min: 1000, max: 900000 }],
  yonetim: L('Kral (bir köpek!)|Belediye başkanı|Kapsül şirketi|Haydut lideri|Dövüş okulu ustası|Uzaylı bir vali|Kimse; herkes kendi başına'),
  yerOzellik: L('Dev bir dövüş turnuvası arenası|Kapsül evlerle dolu modern şehir|Dinozorların dolaştığı vahşi ormanlar|Gökyüzüne uzanan dev bir kule|Okyanusun ortasında minik bir ada evi|Yeşil gökyüzü ve mavi çimenli bir gezegen'),
  yerSorun: L('Bir uzaylı gemisi kasabaya indi|Haydutlar kervanları soyuyor|Bir android kontrolden çıktı|Turnuvaya hile karışmış|Ejder topu ararken herkes birbirine düştü|Gökte iki kişi dövüşüyor; binalar yıkılıyor'),
  yerYerler: L('Dövüş okulu|Turnuva arenası|Kapsül şirketi binası|Ramen dükkânı|Polis karakolu|Dağ tapınağı|Antrenman şelalesi|Uzay limanı|Laboratuvar|Ejder topu düştüğü krater'),
  yerAtmosfer: L('Gökte uçan arabalar ve ki parlamaları|Yerde dev kraterler ve yıkık binalar|Sakin köy havası, uzaktan bir patlama|Turnuva kalabalığının coşkusu'),
  yerSir: L('Şehrin altında gizli bir android fabrikası|Belediye başkanı bir ejder topu saklıyor|Kasabanın koruyucusu emekli bir tanrı|Gelecekten gelen biri burada saklanıyor'),
  hanSifat: L('Aç|Uçan|Altın|Patlayan|Kızıl|Mutlu|Dev|Uykucu|Yaşlı'),
  hanIsim: L('Ejder|Ramen|Kaplumbağa|Bulut|Maymun|Kapsül|Turna|Dinozor'),
  hanTur: L('Ramen Dükkânı|Lokantası|Barı|Hanı'),
  yemek: L('Dev ramen kasesi|Dinozor kuyruğu kızartması|Bir dağ pirinç|Dumpling (100 adet)|Kızarmış balık|Et şiş|Şifalı fasulye (çok pahalı)'),
  icecek: L('Yeşil çay|Kola|Pirinç şarabı|Süt|Enerji içeceği'),
  para: ['zeni', 'zeni', 'zeni'],
  fiyat: { birim: 'zeni', a: [[200, 900], [1000, 20000], [50000, 900000]] },
  paraBirim: { ad: 'zeni', k: 1000 },
  oda: L('Kapsül ev (cebinizde!)|Basit oda|Yer yatağı|Lüks süit'),
  hanOlay: L('Bir yemek yeme yarışması: biri 80 kase yedi|Bir uzaylı kapıdan girip "en güçlünüz kim?" diye soruyor|Haydutlar soygun yapıyor, ama yanlış dükkânı seçtiler|Turnuva katılımcıları kavga ediyor'),
  mudavim: L('hiç durmadan yiyen ve parası olmayan bir dövüşçü|scouter\'ıyla herkesi ölçen bir uzaylı|eski turnuva şampiyonu|kristal küreli kahin nine|ejder topu radarını tamir eden bir mühendis'),
  hanSir: L('Aşçı eski bir uzay ordusu askeri|Dükkânın arkasında bir ejder topu saklı|Sahibi bir android'),
  dukkan: {
    'Kapsül mağazası': L('Ev kapsülü|Motosiklet kapsülü|Uçak kapsülü|Buzdolabı kapsülü|Boş kapsül seti'),
    'Dövüş malzemesi': L('Ağırlıklı giysi|Dövüş giysisi (okul işaretli)|Antrenman ağırlığı|Bandaj|Kemer'),
    'Teknoloji': L('Scouter (ikinci el)|Ejder topu radarı (bozuk)|Yerçekimi odası (sipariş)|Uzay kapsülü (çok nadir)'),
    'Şifacı': L('Şifalı fasulye (tek)|İyileşme tankı seansı|Bitki çayı|Bandaj')
  },
  dukkanAd: { 'Kapsül mağazası': L('Kapsül Market|{adin} Kapsülleri|Cep Ev Galerisi'), 'Dövüş malzemesi': L('{adin} Dövüş Malzemeleri|Kaplumbağa Kabuğu Spor|Turna Okulu Mağazası'), 'Teknoloji': L('Gelecek Teknoloji|{adin} Laboratuvarı|Radar ve Robotik'), 'Şifacı': L('Şifalı Fasulye Bahçesi|{adin} Şifa Evi|Kutsal Kule Bitkicisi') },
  ortam: L('Dağ|Şehir|Turnuva|Uzay|Çöl|Okyanus adası'),
  yaratik: L('haydut çetesi|dev dinozor|Kızıl Kurdele androidleri|uzay korsanları|kötü bir bilim insanının robotu|uzaylı savaşçı|ninja suikastçı|kibirli Saiyan'),
  olay: {
    'Dağ': L('{yaratik} yolda|Şelale altında antrenman yapan bir usta|Dağın tepesinde ejder topu parlıyor'),
    'Şehir': L('{yaratik} şehri basıyor|Banka soygunu; polis çaresiz|Gökten bir kapsül düşüyor'),
    'Turnuva': L('Ön elemelerde hile|{yaratik} turnuvaya kayıt oldu|Hakem bayıldı; kural yok!'),
    'Uzay': L('{yaratik} gemiye çıkıyor|Yok edilmiş bir gezegenin enkazı|Bir uzay ordusu teslimiyet istiyor'),
    'Çöl': L('Çöl haydudu ejder topunu kaptı|{yaratik} kumların altından'),
    'Okyanus adası': L('Yaşlı bir usta öğrenci arıyor|{yaratik} kıyıya çıkıyor')
  },
  ganimetEsya: L('Dövüş giysisi|Asa|Kılıç|Bileklik|Küpe|Scouter|Kapsül|Kemer|Bandana'),
  ganimetSanat: L('Altın bir turnuva kupası|Antika bir kristal küre|Bir tanrının heykeli|Uzaylı mücevheri'),
  tas: L('uzay kristali|altın külçe|elmas|safir|yakut'),
  ozelPara: 'zeni',
  ozelGanimet: L('Ejder topu ({1~2~3~4~5~6~7} yıldızlı)|Şifalı fasulye|Kapsül seti|Scouter')
};

/* ---------------- JOJO TARZI TUHAF MACERA ---------------- */
D.jojo = {
  irk: [{ ad: 'İnsan', w: 16, omur: 1 }, { ad: 'Vampir', w: 1, omur: 10 }, { ad: 'Kadim savaşçı', w: 0.4, omur: 50 }, { ad: 'Zombi hizmetkâr', w: 0.6, omur: 1 }],
  ad: {
    Erkek: L('Koji|Tetsuya|Haruto|Daisuke|Shinji|Ryota|Matteo|Fabio|Renzo|Sandro|Nico|Elliot|Rudy|Clint|Wesley|Duke|Akira|Enzo|Vito|Dante|Hayato|Kazuki|Leon|Ozzie'),
    Kadın: L('Aiko|Reiko|Sayuri|Kana|Mio|Chiara|Giulia|Serena|Paola|Daisy|Marlene|Peggy|Yume|Nanami|Bianca|Viola-chan|Rosa|Stella|Ivy|Tina')
  },
  soyad: L('Higashiyama|Kirishima|Sorano|Bellucci|Moretti|Valenti|Kobayashi|Fukuda|Ricci|Greco|Morgan|Hayward|Kurosawa|Tanizaki'),
  lakap: L('Kırık Metronom|Fortissimo|Bas Gitar|Diskotek|Pizzicato|Ritim|Staccato|Rock\'n Roll|Encore|Crescendo'),
  kademe: L('Stand kullanıcısı değil|Stand kullanıcısı değil|Stand kullanıcısı (yeni uyandı)|Stand kullanıcısı (deneyimli)|Hamon ustası|Stand kullanıcısı (tehlikeli)'),
  kademeFmt: '{k}',
  meslek: L('Lise öğrencisi|Mangaka|Mafya üyesi|Mafya patronu|Polis memuru|Hamon ustası|Vampir avcısı|Kumarbaz|İtalyan lokantası aşçısı|Sanat galerisi sahibi|Turist rehberi|Vakıf araştırmacısı|Jokey|Rock yıldızı|Kuaför|Okul öğretmeni|Doktor|Çocuk dahi|Taksi şoförü|Satranç dahisi|Tuhafiye dükkânı sahibi|Hapishane mahkûmu|Gardiyan|Tefeci|Moda tasarımcısı|Kasaba muhtarı'),
  guc: L('Stand「{Gümüş~Kızıl~Mor~Yalnız~Elektrik~Kırık~Gece~Sessiz~Altın~Çılgın~Turkuaz~Sarhoş} {Metronom~Plak~Saksafon~Kaset~Radyo~Akordeon~Tango~Disko~Senfoni~Gitar~Nota~Mikrofon}」: {dokunduğu nesneyi kilide çevirir~zamanı 2 saniye geri sarar (günde bir)~gölgeden gölgeye geçer~sesleri katılaştırıp duvar yapar~yazdığı rakam gerçek bir şeyin sayısını değiştirir~birinin kalp atışını müziğe çevirip yönetir~çevresindeki sıcaklığı çalar~nesneleri kaktüse dönüştürür~bedenini minik oyuncak askerlere böler~dokunduğu kişinin en kötü anısını yüksek sesle oynatır~demiri çeker ama sadece pazartesileri~yalan söyleyenin teri kızarır~kâğıda katlanmış her şeyi gerçek yapar}. Güç {A~B~C~D}, Hız {A~B~C~D}, Menzil {A~B~C~E}|Hamon (dalga) nefesi: güneş enerjisiyle vampirleri eritir|Stand yok; ama zarı her zaman istediği gibi atar (hile mi?)|Stand yok; olağanüstü gözlem ve blöf ustası|Otomatik Stand: kendi bilinci var, sahibini dinlemiyor|Vampir gücü: dondurucu dokunuş ve damarlardan saldırı'),
  ozellik: L('Kocaman kabarık pompadur saçı|Okul üniforması, yakası altın zincirli|Sıra dışı bir poz vermeden duramıyor|Kalp şeklinde delikli tuhaf bir takım elbise|Omzunda yıldız şeklinde bir doğum lekesi|Kafasında kocaman bir şapka, üstünde rozetler|Dudaklarında koyu ruj ve kalın eyeliner|Gömleğinde fermuar desenleri|Dizlerine kadar çizmeler ve pelerin|Gözlükleri hep parıldıyor'),
  konusma: L('"Yare yare..." diye iç çekerek|Teatral, her kelimeyi vurgulayarak|İtalyanca kelimelerle süsleyerek, "Arrivederci!"|Planını uzun uzun anlatarak (ki bu onun hatası)|Sakin ama tüyler ürpertici, sıradan hayatını korumak için her şeyi göze alan'),
  istek: L('Sessiz, sakin bir hayat|Mafyanın patronu olmak|Ölümsüz olmak|Kasabasını korumak|Kayıp babasını bulmak|Bir şaheser manga çizmek|Bütün Stand kullanıcılarını yenmek|Annesinin hastalığını iyileştirmek'),
  korku: L('Güneş ışığı|Kendi Stand\'ı|Geçmişinin ortaya çıkması|Ayna|Kaybetmek (kumarda)|Saat tik takları'),
  sir: L('Kasabadaki kayıpların arkasındaki seri katil|Gizlice bir Stand oku taşıyor|Aslında ölmüş, Stand\'ı yaşıyor|Mafya patronunun gizli kimliği|Vampir, gündüzleri bodrumda uyuyor|Stand\'ını kontrol edemiyor, insanlar zarar görüyor|Bir vakıf için Stand kullanıcılarını kaydediyor'),
  kanca: L('Kasabada tuhaf olaylar oluyor, birlikte araştıralım diyor|Bir Stand kullanıcısı onu takip ediyor|Taş maskeli bir müzayededen haberi var|Kumarda ruhunu kaybetmiş kardeşini kurtarmak istiyor|Mafya içinde bir hain bulmalarını istiyor|Mısır\'a giden uzun bir yolculuğa eşlik istiyor'),
  yerOn: L('Kirigaoka|Hoshimura|Sakuracho|San Ambrogio|Kaktüs|Turkuaz|Sessiz Dere|Gümüş Tepe|Kızıl Kubbe|Napoli Rione|Kahire Pazarı|Moriwaka'),
  yerSon: L('Kasabası|Mahallesi|Sokağı|Kenti|Köyü'), yerSonTam: true,
  yerTur: [{ ad: 'Sakin kasaba', min: 5000, max: 60000 }, { ad: 'Mahalle', min: 800, max: 9000 }, { ad: 'Büyük şehir', min: 300000, max: 3000000 }, { ad: 'Çöl köyü', min: 50, max: 600 }],
  yonetim: L('Belediye başkanı (şüpheli derecede kibar)|Bir mafya ailesi|Bir vakıf|Polis şefi|Kimse; ama herkes birinden korkuyor'),
  yerOzellik: L('Dışarıdan çok sakin görünen bir kasaba|Her köşede İtalyan lokantası|Eski bir Mısır harabesi yakınında|Tuhaf bir taş ok kayıplara karışmış|Kocaman bir kemer köprü|Ünlü bir mangaka burada yaşıyor'),
  yerSorun: L('İnsanlar iz bırakmadan kayboluyor|Kasabada yeni Stand kullanıcıları uyanıyor|Mafya savaşı başlamak üzere|Vampirler gece sokaklarda|Bir Stand kasabayı bir zaman döngüsüne soktu|Herkes aynı rüyayı görüyor'),
  yerYerler: L('Lise|İtalyan lokantası|Kafe|Kumarhane|Polis karakolu|Hapishane|Galeri|Tren istasyonu|Eski konak|Plaj|Manga stüdyosu|Mezarlık'),
  yerAtmosfer: L('Havada açıklanamaz bir "ゴゴゴ" gerginliği|Güneşli, sakin ve fazla düzenli|Renkli sokaklar, dramatik gölgeler|Kalabalık pazarda tuhaf pozlar'),
  yerSir: L('Kasabanın sevilen biri seri katil|Belediye binasının altında Stand oku saklı|Mafya patronu aslında bir çocuk|Kasaba bir Stand\'ın içinde'),
  hanSifat: L('Kızıl|Altın|Yalnız|Dans Eden|Tuhaf|Gece|Kırık|Muhteşem'),
  hanIsim: L('Domates|Pizza|Kaktüs|Kertenkele|Nota|Kedi|Ok'),
  hanTur: L('Lokantası|Kafesi|Barı|Trattoria'),
  yemek: L('Domates soslu mozzarella (sizi iyileştirir?)|Napoliten pizza|Ev yapımı makarna|Kızarmış karides|Tiramisu|Ramen|Onigiri|Ballı tost'),
  icecek: L('Espresso|Kola|Kırmızı şarap|Su (bölgenin en temiz suyu)|Milkshake'),
  para: ['yen', 'yen', 'yen'],
  fiyat: { birim: 'yen', a: [[300, 900], [1000, 9000], [20000, 200000]] },
  paraBirim: { ad: 'yen', k: 100 },
  oda: L('Otel odası|Pansiyon|Konak odası|Tren kompartımanı'),
  hanOlay: L('Aşçının yemeği müşterinin ağrılarını tuhaf biçimde iyileştiriyor|Bir kumarbaz ruhunu bahse koymayı teklif ediyor|Garson aslında düşman bir Stand kullanıcısı|Bütün masalar bir anda kaktüse döndü'),
  mudavim: L('her gün aynı masada oturan kibar bir ofis çalışanı|sürekli poz veren bir lise öğrencisi|pahalı takım elbiseli bir mafya üyesi|yorgun bir mangaka|kumar oynamayı seven bir çocuk'),
  hanSir: L('Aşçı bir Stand kullanıcısı|Lokanta mafyanın kasası|Bodrumda bir vampir uyuyor'),
  dukkan: {
    'Tuhafiye': L('Eski bir müzik kutusu (Stand izli?)|Tuhaf bir ok ucu|Kocaman bir şapka|Antika bir saat'),
    'Butik': L('Kalp desenli takım elbise|Fermuarlı ceket|Altın zincir|Çizme'),
    'Kitapçı ve manga': L('İmzalı manga|Antika bir Mısır haritası|Tarot destesi'),
    'Spor mağazası': L('Beyzbol sopası|Kaykay|Bowling topu (çok sert)')
  },
  dukkanAd: { 'Tuhafiye': L('{adin} Tuhafiyesi|Gümüş Ok Antika|Tik Tak Eskici'), 'Butik': L('Kalp Butik|{adin} Moda Evi|Fermuar ve Zincir'), 'Kitapçı ve manga': L('Kaktüs Kitabevi|{adin} Manga Dükkânı|Kırık Kalem'), 'Spor mağazası': L('{adin} Spor|Home Run Spor Malzemeleri') },
  ortam: L('Kasaba sokağı|Lise|Tren|Çöl|Mafya karargâhı|Eski konak'),
  yaratik: L('düşman bir Stand kullanıcısı|vampir ve zombileri|kadim savaşçı|mafya tetikçileri|kontrolsüz bir otomatik Stand|yeni uyanmış, panik içindeki bir Stand kullanıcısı|Stand kullanan bir köpek'),
  olay: {
    'Kasaba sokağı': L('{yaratik} saldırıyor ama Stand\'ın kuralı belirsiz|Bir kedi, Stand kullanıcısı olduğu belli olan bir bitkiyle oynuyor|Herkes aynı anda saatine bakıyor'),
    'Lise': L('Öğretmen tuhaf bir Stand\'la sınıfı kilitliyor|{yaratik} okul bahçesinde'),
    'Tren': L('Trende biri birer birer yolcuları yaşlandırıyor|{yaratik} kompartımanda'),
    'Çöl': L('{yaratik} kum fırtınasının içinden|Seraplar gerçek oluyor'),
    'Mafya karargâhı': L('Patron bir sınav veriyor: düştüğü şarabı tek yudumda iç|{yaratik} kapıda'),
    'Eski konak': L('Taş maskeli bir koleksiyon|{yaratik} karanlık odada')
  },
  ganimetEsya: L('Ok ucu|Maske|Kolye|Saat|Şapka|Kaset|Plak|Kalem|Yüzük|Rozet'),
  ganimetSanat: L('Kadim bir taş maske (dikkat!)|Kırmızı bir mücevher|İmzalı bir rock plak|Bir ünlü ressamın tablosu'),
  tas: L('kırmızı mücevher|elmas|yakut|opal'),
  ozelPara: 'yen',
  ozelGanimet: L('Stand oku parçası|Taş maske|Hamon antrenman maskesi|Mafya kasasının anahtarı')
};

/* ---------------- KIYAMET SENARYOSU (ORV tarzı) ---------------- */
D.senaryo = {
  irk: [{ ad: 'İnsan', w: 14, omur: 1 }, { ad: 'Dokkaebi', w: 2, omur: 30 }, { ad: 'Takımyıldız avatarı', w: 1, omur: 10 }, { ad: 'Yarı canavar (mutasyon)', w: 1, omur: 1 }, { ad: 'Başka dünyadan gelen', w: 1, omur: 1.5 }],
  ad: {
    Erkek: L('Ji-ho|Min-jun|Seo-jun|Do-yun|Hyun-woo|Tae-yang|Jae-min|Woo-jin|Sung-ho|Dong-hyun|Joon-young|Sang-woo|Ha-neul|Kyung-soo'),
    Kadın: L('Ha-eun|Seo-yeon|Ji-woo|Yu-na|Min-seo|Soo-ah|Ye-rin|Da-in|Hye-won|Chae-won|Na-yeon|Bo-ra|Eun-bi|Si-a')
  },
  soyad: L('Kim|Lee|Park|Choi|Jung|Kang|Yoo|Han|Shin|Yoon|Jang|Seo|Oh|Baek'), soyadOnce: true,
  lakap: L('Kara Alev|Sessiz Kılıç|Senaryo Avcısı|Hayalet Okçu|Kanlı Kraliçe|Okuyucu|Son Hayatta Kalan|Yalancı Peygamber|Dokuz Hayat|Kırık Taç'),
  irkAd: { 'Dokkaebi': L('Dokkaebi Kanal Sahibi|Küçük Dokkaebi Bo-bo|Orta Dokkaebi Garam|Kızıl Dokkaebi') },
  kademe: L('Hayatta kalan (1. senaryo)|Hayatta kalan (3. senaryo)|Hayatta kalan (7. senaryo)|Taçsız kral adayı|Bölge lideri|Anlatı sahibi|Efsane sınıfı hikâye sahibi'),
  kademeFmt: '{k}',
  meslek: L('Eski ofis çalışanı|Asker|Lise öğrencisi|Polis|Doktor|Web romanı okuru|İdol|Okçu|Gangster|Klan lideri|Kıyamet tarikatı lideri|Dokkaebi kanal sahibi|Sığınak aşçısı|Öğretmen|Çocuk|Dokkaebi çarşısı satıcısı|Metro makinisti|Hemşire|Yazılımcı|Kickboks hocası'),
  guc: L('Takımyıldız sponsoru:「{Gecenin Gözcüsü~Kızıl Ejderin Kızı~Ölümsüz Kılıç Ustası~Kayıp Bahçenin Bekçisi~Yalancıların Prensi~Mavi Göğün Savaşçısı~Fırtınaların Annesi~Kırık Zincirlerin Kralı}」 — stigma: {Alev Kılıcı~Hikâye Kalkanı~Sahne Değiştirme~Ölüm Sezgisi~Kuşatma Okları}|Atribü: {Okçu~Gözlemci~Kılıç Azizi~Canavar Terbiyecisi~Şifacı~Kumarbaz~Hayalet} ({Sıradan~Nadir~Efsanevi})|Sponsor yok; ama "olasılık" ona hep gülümsüyor|Coin ile statlarını artırmış: Güç ve Çeviklik yüksek|Hikâye: "{İlk Senaryonun Hayatta Kalanı~Canavar Avcısı~İhanet Etmeyen}"|Yüzleri ve yalanları sezen gizli beceri|Bir dokkaebinin özel ilgisini çekiyor (yayın izlenmesi yüksek)'),
  ozellik: L('Takım elbisesi yırtık, eli kanlı bir kılıç|Okul üniforması ve sırtında yay|Gözlerinde sistem pencereleri yansıyor|Sırtında kocaman bir yiyecek çantası|Omzunda küçük bir dokkaebi oturuyor|Kolunda takımyıldızın mesajları hafifçe parlıyor|Yüzünde metro tünelinden kalma kurum|Telefonunu hâlâ bırakmıyor (şarjı yok)'),
  konusma: L('Senaryoyu biliyormuş gibi kendinden emin|Takımyıldızların mesajlarını okuyup gülerek|Dokkaebi gibi sunucu tonunda, "Değerli izleyiciler!"|Panik içinde, sürekli soru sorarak|Soğuk ve hesapçı, herkese "kaynak" gözüyle bakarak'),
  istek: L('Bir sonraki senaryoyu hayatta atlatmak|Ailesine ulaşmak|Taçsız kral olmak|Senaryoların sonunu görmek|Kendi takımyıldızını bulmak|Bir dokkaebiden intikam almak|Sığınağını korumak|Herkesi kurtarmak'),
  korku: L('Bir sonraki senaryonun zamanı dolması|Takımyıldızların ilgisini kaybetmek|Canavar dalgası|İhanet|Karanlık metro tünelleri|Sponsorunun cezası'),
  sir: L('Geleceği biliyor: bu senaryoları önceden okudu|Gerileme yaşamış biri (zamanı başa sarıyor)|Bir takımyıldızın gizli avatarı|Önceki senaryoda arkadaşını feda etti|Dokkaebi ile gizli anlaşması var|Aslında bir senaryo rehberi (NPC değil!)'),
  kanca: L('Bir sonraki senaryo için ortak arıyor|Kayıp kız kardeşinin hangi istasyonda olduğunu biliyor|Dokkaebi çarşısında ucuz bir efsanevi eşya gördü|Sığınağı bir canavar sürüsüne karşı savunmak gerek|Bir takımyıldızın gizli görevini paylaşmak istiyor'),
  yerOn: L('Seul|Gangnam|Myeongdong|Jongno|Itaewon|Sinchon|Hongdae|Yongsan|Chungmuro|Geumho|Dongho|Gwanghwamun'),
  yerSon: L('İstasyonu|Bölgesi|Yeraltı Pazarı|Sığınağı|Kalesi|Harabesi'), yerSonTam: true,
  yerTur: [{ ad: 'Sığınak', min: 20, max: 300 }, { ad: 'İstasyon üssü', min: 100, max: 2000 }, { ad: 'Harap şehir bölgesi', min: 0, max: 800 }, { ad: 'Dokkaebi çarşısı', min: 50, max: 500 }, { ad: 'Bağımsız krallık', min: 1000, max: 20000 }],
  yonetim: L('Güçlü bir klan lideri|Kıyamet tarikatı|Taçsız kral adayı|Askerî kalıntılar|Dokkaebi (görünmez biçimde)|Kimse; herkes kendi senaryosunda'),
  yerOzellik: L('Metro tünellerine kurulmuş bir yaşam|Dokkaebi çarşısına açılan kapı|Takımyıldızların en çok izlediği bölge|Bariyerle çevrili tek güvenli alan|Dev bir canavar leşinin içine kurulmuş pazar'),
  yerSorun: L('Senaryo süresi doluyor, herkes panikte|Erzak tükendi; insanlar birbirine düşüyor|Canavar dalgası yaklaşıyor|Bir klan bölgeyi işgal etti|Takımyıldızlar kavga ediyor, olasılık bozuluyor|İhanet: biri sığınağın kapısını açtı'),
  yerYerler: L('Metro peronu|Dokkaebi çarşısı girişi|Yıkık alışveriş merkezi|Ordu barikatı|Hastane|Su deposu|Klan karargâhı|Okul çatısı'),
  yerAtmosfer: L('Gökte dev bir dokkaebinin yüzü|Havada asılı sistem mesajları|Toz, kan ve sessizlik|Kalabalık sığınakta korku ve fısıltılar'),
  yerSir: L('Sığınağın lideri insanları sponsoruna kurban ediyor|Bu bölge bir senaryonun gizli tuzağı|Dokkaebi yayın izlenmesi için olayları kışkırtıyor'),
  hanSifat: L('Son|Kırık|Sessiz|Gizli|Sarhoş|Yorgun'),
  hanIsim: L('Durak|Sığınak|Hikâye|Yıldız|Coin|Peron'),
  hanTur: L('Barı|Kantini|Çadırı'),
  yemek: L('Konserve ton balığı|Hazır ramen (çok değerli)|Canavar eti şişi|Kuru ekmek|Mısır konservesi|Kızarmış böcek canavarı'),
  icecek: L('Soju (son şişe)|Şişe su|Kahve (eski)|Enerji içeceği'),
  para: ['coin', 'coin', 'coin'],
  fiyat: { birim: 'coin', a: [[10, 90], [100, 900], [1000, 20000]] },
  paraBirim: { ad: 'coin', k: 10 },
  oda: L('Peronda bir köşe|Çadır|Eski ofis odası|Klan karargâhında yatak'),
  hanOlay: L('Gökte yeni senaryo bildirimi çıkıyor|Biri son ramen paketini çaldı|Bir dokkaebi "bonus görev" duyuruyor|Bir klan haraç almaya geldi'),
  mudavim: L('senaryoyu bildiğini iddia eden bir okur|sürekli sistem mesajı okuyan bir çocuk|coinlerini sayan bir satıcı|takımyıldızlara dua eden yaşlı bir kadın'),
  hanSir: L('Bar sahibi bir dokkaebi avatarı|Mahzende gizli bir efsanevi eşya'),
  dukkan: {
    'Dokkaebi çarşısı': L('Stat artırıcı (Güç +1)|Senaryo ipucu (tek kullanımlık)|C sınıfı kılıç|Mini kalkan eşyası|Takımyıldız mesaj filtresi|Beceri kitabı (nadir)'),
    'Erzak': L('Su ve yiyecek paketi|İlk yardım çantası|El feneri|Pil'),
    'Kara borsa': L('Başkasının hikâyesi (yasak)|Sahte senaryo bilgisi|Canavar çekirdeği')
  },
  dukkanAd: { 'Dokkaebi çarşısı': L('Dokkaebi Çarşısı #{1~4~7~9}|Boynuzlu Mağaza|Yıldız Tozu Tezgâhı'), 'Erzak': L('{adin} Tezgâhı|Son Durak Pazarı|Peron Bakkalı'), 'Kara borsa': L('Gölge Tezgâh|{adin} Gizli Çantası|Kayıp Hikâyeler') },
  ortam: L('Metro tüneli|Harabe şehir|Dokkaebi çarşısı|Senaryo alanı|Sığınak'),
  yaratik: L('dev böcek canavarları|8. sınıf canavar sürüsü|ihanetçi hayatta kalanlar|dokkaebinin eğlence canavarı|dev yeraltı yılanı|gözü dönmüş bir klan|kıyamet tarikatı müritleri'),
  olay: {
    'Metro tüneli': L('Senaryo: "Bir canlıyı öldür" — vagonda panik|{yaratik} karanlıkta|Raylarda yaralı bir çocuk'),
    'Harabe şehir': L('{yaratik} binalar arasında|Bir klan diğerini kuşattı|Gökten bonus kutu düşüyor; herkes koşuyor'),
    'Dokkaebi çarşısı': L('Bir satıcı sahte efsanevi eşya satıyor|Dokkaebi bir oyun teklif ediyor'),
    'Senaryo alanı': L('Senaryo süresi: 30 dakika|{yaratik} alanın ortasında|Gizli senaryo tetiklendi'),
    'Sığınak': L('Lider kapıyı kapatmak istiyor, dışarıda insanlar var|{yaratik} duvarı tırmalıyor')
  },
  ganimetEsya: L('Kılıç|Yay|Kalkan|Yüzük|Kolye|Ceket|Eldiven|Kitap|Taç'),
  ganimetSanat: L('Bir takımyıldızın hediyesi|Eski bir web romanının basılı kopyası|Dokkaebi madalyası'),
  tas: L('canavar çekirdeği|hikâye kristali|takımyıldız tozu'),
  ozelPara: 'coin',
  ozelGanimet: L('Coin kesesi|Beceri kitabı|Hikâye parçası|Stat iksiri')
};

/* ---------------- CYBERPUNK ---------------- */
D.cyberpunk = {
  irk: [{ ad: 'İnsan', w: 8, omur: 1 }, { ad: 'Kromlu (ağır implantlı)', w: 5, omur: 1 }, { ad: 'Biyo-modlu', w: 2, omur: 1 }, { ad: 'Kurumsal klon', w: 1, omur: .7 }, { ad: 'Android', w: 1, omur: 3 }, { ad: 'Toksik bölge mutantı', w: 1, omur: .8 }, { ad: 'Yapay zekâ kabuğu', w: 1, omur: 5 }],
  ad: {
    Erkek: L('Jax|Dex|Kenji|Vlad|Rico|Marcus|Tomas|Ozan|Kerem|Yuto|Darnell|Felix|Ivan|Mateo|Zed|Ravi|Bo|Hiro|Luka|Omar'),
    Kadın: L('Rina|Nyx|Vex|Yuki|Ana|Lexi|Mira|Sena|Selin|Kat|Dina|Zoe|Ivy|Jun|Mei|Tasha|Lia|Esra|Noor|Sasha')
  },
  soyad: L('Okada|Reyes|Volkov|Nakamura|Kaya|Mbeki|Castillo|Demir|Chen|Novak|Arslan|Ortiz|Kowalski|Sato'),
  lakap: L('Krom|Kıvılcım|Sıfır-Gün|Glitch|Neon|Pas|Bıçak|Statik|Kara ICE|Fişek|Duman|Hayalet|Sinyal|Yarım Kalp'),
  irkAd: { 'Android': L('Unit-77|SERA-4|Kopya-Ada|MX-Boy'), 'Yapay zekâ kabuğu': L('ECHO|Lumen|Pazar-Gecesi.exe|Anı') },
  kademe: L('Sokak seviyesi|Sokak seviyesi|Bilinen bir isim|Efsane (sokakta adı fısıldanır)|Kurumsal hedef listesinde'),
  kademeFmt: '{k}',
  meslek: L('Netrunner|Solo (paralı asker)|Siber cerrah|Aracı (fixer)|Korporat yönetici|Çete üyesi|Göçebe|Medya muhabiri|Ağır siber suç polisi|Kurye|Barmen|Holo-dansçı|Rock sanatçısı|Silah tüccarı|Hacker çocuk|Sokak doktoru|Robot tamircisi|Uçan taksi pilotu|Ramen tezgâhı sahibi|Kurumsal güvenlik şefi|Organ kaçakçısı|Beyin dansı (BD) yapımcısı'),
  guc: L('Bileğe gömülü monotel kırbaç|Refleks hızlandırıcı: zaman yavaşlıyor gibi|Sinir ağı güvertesi: kapıları, kameraları ve silahları hackler|Optik implant: yakınlaştırma ve termal görüş|Alt deri zırh|Kan pompası: hızlı iyileşme|Ses taklit çipi|Kollarından çıkan bıçak kollar|Akıllı silah bağlantısı: mermiler köşe döner|Hiç implantı yok; saf yetenek|Siberpsikozun eşiğinde: aşırı güçlü, aşırı tehlikeli'),
  ozellik: L('Yüzünde neon dövmeler|Bir kolu tamamen krom|Gözleri ayna gibi parlıyor|Ensesinde üç veri soketi|Saçları elektrik mavisi|Ceketinde çete logosu|Kurumsal takım elbise, kusursuz|Yüzünün yarısı metal plaka|Sürekli sigara (sentetik)|Parmak uçlarında veri kabloları'),
  konusma: L('Sokak argosuyla, "choom"|Kurumsal plaza diliyle|Netrunner jargonuyla, "ICE\'ı deldim"|Kısa ve tehditkâr|Neon tabelaları gibi hızlı ve parlak'),
  istek: L('Büyük vurgun ve şehirden kaçış|Efsane olmak|Kurumdan intikam|Kız kardeşinin implant borcunu ödemek|Ağın derinliklerine dalmak|Kendi barını açmak|Ölmeden önce gerçek bir ağaç görmek'),
  korku: L('Siberpsikoz|Kurumlar|Ağda kaybolmak|Borç tahsilatçıları|Beyin silinmesi|Krom reddi'),
  sir: L('Bir kurum için çalışan köstebek|Kafasında yasa dışı bir yapay zekâ var|Ölü bir efsanenin dijital kopyası|Organ kaçakçılarına müşteri buluyor|Polise muhbirlik yapıyor|Siberpsikoz belirtilerini saklıyor'),
  kanca: L('Bir veri çipini kurumdan çalmak için ekip kuruyor|Kayıp kardeşinin son sinyalini buldu|Çetesi bir kurum tarafından ezildi; yardım istiyor|Bir kurye işi: paket içini açmayın|Siberpsikoz geçiren arkadaşını polisten önce bulmak istiyor'),
  yerOn: L('Neon|Pas|Kızıl|Krom|Gece|Sıfır|Duman|Liman|Yeni|Kuzey|Asit|Watson-gibi|Kule|Çöl'),
  yerSon: L('Bölgesi|Mahallesi|Çarşısı|Kulesi|Rıhtımı|Kenti|Blokları'), yerSonTam: true, yerNumara: true,
  yerTur: [{ ad: 'Çete bölgesi', min: 2000, max: 40000 }, { ad: 'Kurumsal merkez', min: 5000, max: 80000 }, { ad: 'Çöl göçebe kampı', min: 50, max: 800 }, { ad: 'Megablok', min: 10000, max: 50000 }, { ad: 'Megaşehir', min: 2000000, max: 9000000 }],
  yonetim: L('Bir megakurum|Çete konseyi|Belediye (kurumların kuklası)|Göçebe klan şefi|Aracıların gizli ağı'),
  yerOzellik: L('Gökdelenler arasında asılı neon reklamlar|Kurumların kulesi bulutların üstünde|Asit yağmuru hiç dinmiyor|Kara pazar her gece kuruluyor|Terk edilmiş eğlence parkı çete üssü olmuş'),
  yerSorun: L('Çete savaşı|Kurum mahalleyi yıkıp kule dikecek|Siberpsikoz vakaları arttı|Su ve gıda fiyatları uçtu|Bir yapay zekâ ağdan sızıyor'),
  yerYerler: L('Siber klinik|Ramen tezgâhı|Kara pazar|Çete barı|Kurumsal kule|Polis karakolu|Megablok asansörü|Çöplük|Gece kulübü|Netrunner ini'),
  yerAtmosfer: L('Neon, yağmur ve kızarmış yağ kokusu|Uçan arabaların uğultusu|Holo-reklamlar herkesin yüzünde|Sirenler hiç susmuyor'),
  yerSir: L('Kurum gizli insan deneyleri yapıyor|Polis şefi çeteden maaş alıyor|Ağda bir yapay zekâ mahalleyi izliyor'),
  hanSifat: L('Neon|Kırık|Kızıl|Pas|Sıfır|Kör|Sarhoş|Statik'),
  hanIsim: L('Krom|Kablo|Kurt|Sinyal|Reaktör|Kafatası|Yılan|Kedi'),
  hanTur: L('Bar|Kulübü|Ramen'),
  yemek: L('Sentetik et burger|Kızarmış böcek proteini|Ramen (gerçek yumurtalı, pahalı)|Soya köftesi|Sokak taco\'su'),
  icecek: L('Sentetik bira|Neon kokteyl|Gerçek viski (efsane fiyat)|Enerji içeceği|Arıtılmış su'),
  para: ['eddie', 'eddie', 'eddie'],
  fiyat: { birim: 'eddie', a: [[5, 60], [80, 900], [1000, 50000]] },
  paraBirim: { ad: 'eddie', k: 10 },
  oda: L('Kapsül otel|Megablok dairesi|Motelde oda|Klinik koltuğu'),
  hanOlay: L('Polis baskını|Bir aracı iş teklif ediyor|Çete ödeşmesi|Biri siberpsikoz geçiriyor|Holo-sahnede şarkıcı aslında bir kurum ajanı'),
  mudavim: L('emekli bir solo|bilgi satan bir netrunner|kurumdan kaçmış bir yönetici|eski bir rock yıldızı|sigarasını hiç bırakmayan bir aracı'),
  hanSir: L('Barın arkasında organ kliniği|Bar sahibi bir aracı|Barmen bir yapay zekâ'),
  dukkan: {
    'Siber klinik': L('Optik implant|Refleks hızlandırıcı|Alt deri zırh|Sinir ağı güvertesi|Bıçak kollar (yasa dışı)'),
    'Silah dükkânı': L('Akıllı tabanca|Pompalı tüfek|Monotel kırbaç|EMP bombası|Keskin nişancı tüfeği'),
    'Netrunner ekipmanı': L('Hack programı (ICE kırıcı)|Soğutma küveti|Veri çipi|Güverte yükseltmesi'),
    'Kara pazar': L('Kurumsal kimlik kartı|Çalıntı implant|Yasa dışı BD kaydı|Sahte kimlik'),
    'Araç galerisi': L('İkinci el motosiklet|Zırhlı araç|Uçan araba (çok pahalı)')
  },
  dukkanAd: { 'Siber klinik': L('{adin} Siber Kliniği|Krom Kalp Kliniği|Yeni Beden Ripperdoc'), 'Silah dükkânı': L('Neon Silah|{adin} Cephanesi|Kurşun ve Krom'), 'Netrunner ekipmanı': L('Sıfır-Gün Ekipman|{adin} Güverte Atölyesi|ICE Kırıcılar'), 'Kara pazar': L('Kara Kablo Pazarı|{adin} Bagajı|Gölge Bölge Takası'), 'Araç galerisi': L('Pas Garaj|{adin} Motor|Uçan Teker Galerisi') },
  ortam: L('Neon sokak|Kurumsal kule|Ağ (siber uzay)|Çöl otoyolu|Çete bölgesi|Kara pazar'),
  yaratik: L('çete üyeleri|kurumsal güvenlik timi|siberpsikozlu biri|polis drone\'ları|kiralık solo|çılgın bir yapay zekâ|göçebe akıncıları'),
  olay: {
    'Neon sokak': L('{yaratik} birini kovalıyor|Yerde parlayan bir veri çipi|Bir kurye vuruldu; paket yanında'),
    'Kurumsal kule': L('Asansörde güvenlik kontrolü|{yaratik} kapıda'),
    'Ağ (siber uzay)': L('Kara ICE seni fark etti|Ağda kaybolmuş bir zihin yardım istiyor|{yaratik} sistemde'),
    'Çöl otoyolu': L('{yaratik} konvoya saldırıyor|Kum fırtınasında bozulan bir araç'),
    'Çete bölgesi': L('Çeteler geçiş ücreti istiyor|{yaratik} çatılarda'),
    'Kara pazar': L('Sahte implant satılıyor|{yaratik} pazarı basıyor')
  },
  ganimetEsya: L('İmplant|Tabanca|Bıçak|Ceket|Gözlük|Veri çipi|Kask|Bot|Eldiven'),
  ganimetSanat: L('Gerçek bir yağlı boya tablo|Antika vinil plak|Kurumsal ödül plaketi|Eski dünyadan bir kitap'),
  tas: L('veri çipi|nadir metal|kuantum işlemci|sentetik elmas'),
  ozelPara: 'eddie',
  ozelGanimet: L('Şifreli veri çipi|Kurumsal erişim kartı|Askerî implant prototipi|Eddie dolu kredi çubuğu')
};

/* Söylentiler */
Object.assign(D.soylenti, {
  murim: L('Şeytani Tarikat geri döndü|Hua Dağı\'nın kayıp el yazması bulundu|Bir genç tek hamlede Birinci sınıf bir ustayı yendi|Tang ailesi yeni bir zehir geliştirdi|Murim Birliği toplanacak|Dilenciler Birliği bir hain arıyor'),
  onepiece: L('Yeni bir şeytan meyvesi müzayedede satılacak|Bir Deniz Kuvvetleri amirali bu sulara geliyor|Efsanevi bir korsanın hazinesi bu adada gömülü|Bir çaylak korsanın ödülü üç katına çıktı|Gece denizden dev bir gölge yükseldi|Dünya Hükümeti bir adayı haritadan silecek'),
  dragonball: L('Dağın tepesine bir ejder topu düştü|Uzaylılar Dünya\'ya geliyor|Turnuvada bir çocuk yetişkinleri yeniyor|Kızıl Kurdele ordusu yeniden kuruluyor|Biri ölüleri diriltmiş'),
  jojo: L('Kasabada biri tuhaf bir okla vuruldu|Lokantanın yemekleri hastalıkları iyileştiriyor|Bir kumarbaz insanların ruhlarını topluyor|Konakta güneşten kaçan biri yaşıyor|Kayıp kedi bir bitkiye dönüşmüş'),
  senaryo: L('Bir sonraki senaryo "kral seçimi" olacak|Gangnam\'da gizli bir güvenli bölge var|Bir okur senaryoları önceden biliyormuş|Dokkaebi çarşısında efsanevi bir kılıç satılık|Takımyıldızlar birini cezalandırdı'),
  cyberpunk: L('Kurum yeni bir yapay zekâ deniyor|Efsanevi bir solo geri döndü|Bir megablokta su zehirlendi|Ağda hayalet bir netrunner dolaşıyor|Polis büyük bir çete baskınına hazırlanıyor')
});
})();
