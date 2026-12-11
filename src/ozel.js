/* NPC ve Dünya Üretici — evrene özel üreticiler.
   @evren[,evren]            → bu evren(ler)de görünür
   # id|simge|Ad|madalyon    → yeni üretici
   Etiket: a|b|c             → alan; biri seçilir. İlk alan başlıktır.
   Etiket!  seçim kutusu · Etiket*  DM'e özel · Etiket+3  üç maddelik liste
   Etiket[X]: …              → "!" alanı X olduğunda bu havuz kullanılır
   {a~b} seç · {n:1-9} sayı · {ad} {yer} üret · {=Etiket} başka alanın değerini yaz */
window.NPCOZEL = String.raw`
@onepiece
# ada|🏝️|Ada|anchor
Ad: {Mercan~Çan~Kristal~Uyuyan~Kemik~Sabun~Saat~Maske~Kâğıt~Fener~Mıknatıs~Bal~Duman~Cam~Davul~Kukla} {Adası~Takımadası~Kayalığı~Krallığı}
Deniz!: Doğu Mavi|Batı Mavi|Kuzey Mavi|Güney Mavi|Büyük Rota (ilk yarı)|Yeni Dünya|Gökyüzü|Deniz altı
İklim: {Yaz~Kış~Bahar~Güz} adası; {günde bir saat kar yağar~yağmur aşağıdan yukarı yağar~rüzgâr hiç dinmez~geceleri deniz donar~sis şarkı söyler}|Ada {n:2-9} günde bir mevsim değiştirir|Hava hep açık; ama kuşlar burada asla konmaz
Görünüm: Dev bir {hayvan iskeletinin~geminin~mantarın~davulun~saatin} üstüne kurulmuş|Ada {yüzüyor~yavaşça batıyor~dönüyor~gelgitle ikiye ayrılıyor}|Bütün evler {baş aşağı~batık gemilerden~deniz kabuğundan~şekerden} yapılmış|Ortasında dibi görünmeyen bir çukur var
Halk: {Uzun boyunlu~Maskeli~Müzisyen~Balıkadam~Mink~Dövüşçü} bir halk; {gülmek yasak~kimse ismini söylemez~her şey bahisle çözülür~yabancıya önce yemek verilir~kırmızı giyen tutuklanır}|Sadece çocuklar var; yetişkinler “{avda~uykuda~taş oldu}”|Emekli korsanların gizli köyü
Yöneten: Halkı koruyor görünen bir korsan kaptanı|Yozlaşmış Deniz Kuvvetleri yüzbaşısı|{n:9-14} yaşında bir kral|Dünya Hükümeti'nin gizli şubesi|Ada halkının taptığı konuşan bir {kaplumbağa~heykel~papağan}
Log Pose: {n:2-12} saatte dolar|{n:2-14} günde dolar|{n:1-3} ayda dolar; herkes burada mahsur|Pusula burada ters döner, hiç dolmaz
Tehlike: {Deniz kralı yuvası~Yürüyen ağaçlar~Zehirli çiy~Ödül avcısı loncası~Dev böcekler~Kara korsan filosu} {kıyıyı tutuyor~geceleri ortaya çıkıyor~her dolunayda saldırıyor}
Ödül: Yarım bir {hazine haritası~kadim yazı kopyası~sonsuz pusula}|Bir şeytan meyvesi söylentisi|Gemi için {Adam ağacı kerestesi~yeni yelken~deniz taşı omurga}|Katılmak isteyen bir tayfa adayı
Sır*: Ada aslında yaşayan bir yaratığın sırtı|Kral bir şeytan meyvesi kullanıcısının kuklası|Yeraltında kadim silaha dair bir yazıt var|Halkın hepsi hükümetin silinmiş saydığı kişiler|{Devrimciler~Eski bir korsan imparatoru~Hükümet ajanları} adada saklanıyor
# tayfa|🏴‍☠️|Korsan mürettebatı|jolly
Ad: {Kırık~Gülen~Kara~Sarhoş~Yanık~Sessiz~Altın~Paslı~Uykusuz~Çılgın} {Dümen~Kafatası~Ahtapot~Çan~Martı~Kukla~Çapa~Köpekbalığı~Papatya~Kanca} Korsanları
Güç!: Acemi|Tehlikeli|Süpernova|Yeni Dünya korsanı
Toplam ödül[Acemi]: {n:3-40} milyon beli
Toplam ödül[Tehlikeli]: {n:60-190} milyon beli
Toplam ödül[Süpernova]: {n:300-900} milyon beli
Toplam ödül[Yeni Dünya korsanı]: {n:1-4} milyar beli
Kaptan: {ad}; {kılıç ustası~boksör~zoan kullanıcısı~logia kullanıcısı~keskin nişancı~kazanamadığı kavgada ağlayan bir dev}. {Sözünü asla bozmaz~Her yenilgide bir tayfasını bırakır~Hep aç~Şarkı söyleyerek dövüşür}
Sağ kolu: {ad} — {eski Deniz Kuvvetleri teğmeni~iki metrelik aşçı~yalan söyleyemeyen seyir subayı~kaptandan daha güçlü olduğu bilinen çocuk}
Öne çıkanlar+3: {ad}: doktor, {hasta korkusu var~zehir de satar~kesik dikmeye bayılır}|{ad}: müzisyen, {sağır~düşmanı uyutur~sadece acıklı çalar}|{ad}: marangoz, {gemiyle konuşur~çekiçle dövüşür}|{ad}: nişancı, {tek gözlü~hep ıskalar ama hep işe yarar}|{ad}: miço, {aslında prens~gizli hükümet ajanı}|{ad}: mink dümenci, dolunaydan korkar|{ad}: balıkadam dalgıç, eski köle
Bayrak: {Kafatası~Gülen güneş~Kırık çan~Yengeç} ve {çapraz kanca~iki balık~gül~kum saati}; {siyah~kırmızı~mor~yırtık beyaz} zemin
Gemi: “{Yaşlı~Kızgın~Uçan~Gelin~Kambur} {Balina~Hindi~Kaplumbağa~Sardalya~Aslan}”; {burnunda top var~yanları kürek yerine pedallı~yarısı batık}
Amaç: {Kayıp kaptanlarını bulmak~Büyük hazine~Bir imparatora katılmak~İntikam~Sonsuz ziyafet~Bir adayı geri almak}
Partiye bakışı: Dost, yarışmayı sever|Alaycı rakip|Düşman: ödülünüzü istiyor|Yardıma muhtaç ama gururlu|İttifak teklif edecek
Sır*: İçlerinden biri {Deniz Kuvvetleri ajanı~sıradaki kaptan olmak istiyor~ölümcül hasta}|Kaptan aslında {korkak~soylu~meyvesini kaybetmiş}|Bir korsan imparatorunun haberi olmadan onun adını kullanıyorlar
# meyve|🍇|Şeytan meyvesi|plum
Ad: {Zırh~Yankı~İplik~Mürekkep~Çan~Ayna~Köpük~Harita~Mum~Yay~Gölge~Anahtar~Tuz~Kâğıt~Rüya~Kanca}-{Zırh~Yankı~İplik~Çan~Köpük~Mum~Tuz} Meyvesi
Tür!: Paramecia|Zoan|Antik Zoan|Efsanevi Zoan|Logia|Özel Paramecia
Güç[Paramecia]: Dokunduğu nesnelerin {ağırlığını~sesini~rengini~yönünü~yaşını~sıcaklığını} çalıp {başkasına verir~bir bilyede saklar~yumruğunda patlatır}|Bedeni {yay~mıknatıs~sünger~cam~davul~fermuar} gibi davranır|{Yalan söyleyen herkes~Gölgesine basılan~Adını söylediği kişi} {n:5-20} saniye kıpırdayamaz|Yüzeylere {kapı~göz~ağız~merdiven} açabilir
Güç[Zoan]: {Porsuk~Ahtapot~Gelincik~Turna~Kirpi~Bukalemun~Yarasa~Geyik~Manta~Devekuşu} biçimine ve melez biçime dönüşür; {koku~hız~zırh~dayanıklılık} üstünlüğü
Güç[Antik Zoan]: {Kılıç dişli kaplan~Ankylosaurus~Dev tembel hayvan~Dunkleosteus~Pteranodon~Mamut} biçimi; yaraları olağanüstü hızlı iyileşir
Güç[Efsanevi Zoan]: {Kirin~Griffin~Kara Kaplumbağa~Yedi Başlı Yılan~Kitsune~Garuda~Simurg} biçimi; ek olarak {mavi alev~fırtına~yanılsama~ruh görme~kutsal kalkan}
Güç[Logia]: Bedeni {sis~mürekkep~tuz~kıvılcım~kehribar~polen~kül~gümüş tozu} olur, yayılır ve yeniden toplanır
Güç[Özel Paramecia]: {Bal~Balmumu~Jöle~Cıva~Kil} üretir ve ona dönüşür; logia sanılır ama vurulabilir
Görünüş: {Mor~Turuncu~Çivit~Gri~Altın} {muz~armut~nar~ananas~üzüm~kavun}; üstünde {sarmal~göz~yıldız~dalga} desenler
Teknikler+3: “{Bin~Kara~Çifte~Kral~Son} {Çan~Dalga~Yumruk~Kafes~Ağ~Mızrak}”: {alan saldırısı~tek hedef~kaçış~savunma}|“{Sessiz~Kızıl~Ters~Dev} {Yağmur~Kapı~Pençe~Bahçe}”: {tuzak~iyileşme~kopya~patlama}|“{Ay~Deniz~Cehennem~Çocuk} {Dansı~Tokadı~Ninnisi}”: {şaşırtma~bağlama~uçma}|“{Ters~Sonsuz} {Fırıldak~Merdiven}”: {geri yansıtma~hızlanma}
Zayıflık: Deniz suyu ve {soğuk~ateş~yüksek ses~açlık}; {kullandıkça küçülür~hıçkırık başlar~tırnakları kararır~en son söylediği sözü unutur}|Sahibi {gülerse~uyursa~korkarsa} güç kesilir
Uyanış*: Çevresindeki {toprak~binalar~hava~deniz kıyısı} da aynı güce dönüşür|{n:1-5} dakika tanrı gibi olur, ardından {n:2-7} gün uyur
Şimdi nerede?: Müzayedede, açılış {n:30-400} milyon beli|Bir çocuğun tatlı sandığında|{ad} yedi ama kimseye söylemedi|Batık geminin kasasında
# poster|📜|Ödül posteri|scroll
Ad: “{Kızıl~Deli~Sarı~Gece~Çelik~Zehirli~Uykucu~Kanlı~Bulut} {Pala~Diş~Fırtına~Şef~Baron~Dul~Yumruk~Balina}” {ad}
Ödül!: Düşük|Orta|Yüksek|Efsane
Miktar[Düşük]: {n:1-30}.000.000 beli
Miktar[Orta]: {n:50-190}.000.000 beli
Miktar[Yüksek]: {n:250-950}.000.000 beli
Miktar[Efsane]: {n:1-4}.{n:100-999}.000.000 beli
Durum: ÖLÜ YA DA DİRİ|SADECE DİRİ (nedeni yazmıyor)|ÖLÜ YA DA DİRİ — “yaklaşmayın” notu
Fotoğraf: Yemek yerken yakalanmış, ağzı dolu|Sadece bulanık bir {kol~şapka~gülüş}|Kaçarken dönüp selam veriyor|Çocukluk fotoğrafı kullanılmış, çok kızgın
Suçları+3: {n:2-40} Deniz Kuvvetleri gemisi batırmak|Göksel soyluya {tokat atmak~pasta fırlatmak}|Yasaklı tarih kitabı okumak|Bir hapishaneyi içeriden açmak|{yer} halkını vergiden kurtarmak|Hükümet ajanı taklidi yapmak|Kral düğününü {yemek~gelin} çalarak bozmak
Güç: {Üç kılıç~Kadim zoan~Balıkadam karatesi~Zehirli iğne~Sesle gemi yarmak} ve {Silahlanma~Gözlem~Fatih (söylenti)} Hakisi
Son görüldüğü yer: {yer}, {n:1-9} gün önce
Gerçek*: Masum; asıl suçlu poster basan subay|Suçları eksik yazılmış, çok daha tehlikeli|{n:2-4} yıldır ölü; adını kardeşi taşıyor|Deniz Kuvvetleri'nin gizli adamı
# gemi|⛵|Gemi|wave
Ad: {Şen~Kör~Kızıl~İnatçı~Gümüş~Son} {Martı~Yunus~Fener~Gelin~Boğa~Dalga}
Tür!: Küçük yelkenli|Karavela|Savaş gemisi|Denizaltı|Tuhaf gemi
Gövde: {Adam ağacı~Çam~Çelik kaplı~Batık gemilerden yamalı}; pruvasında {aslan~yengeç~ağlayan kız~kazan} figürü
Özellikler+3: {Kola~Buhar~Rüzgâr kabuğu~Pedal} itişli acil hızlanma|Gizli {n:2-8} top lumbarı|Güvertede {mandalina bahçesi~hamam~arena~kümes}|Balon ile kısa süre havalanır|Deniz taşı kaplı omurga, sakin kuşaktan geçer|Yelkenleri kendi kendine toplanır
Kusur: {Sola~Geriye~Uykuya} çekiyor|{Fareler~Bir hayalet~Kaçak yolcu} var|Her fırtınada direk çatlıyor|Top atınca mutfak çöküyor
Hikâyesi: {n:2-30} yıl önce kaptansız bulundu|{ad} son parasıyla yaptı|Deniz Kuvvetleri'nden çalındı, hâlâ aranıyor
Sır*: Geminin ruhu var, sadece bir kişi görüyor|Omurgada kadim bir yazı saklı|Eski sahibi geri istiyor
@murim
# tarikat|🏯|Tarikat / aile|lotus
Ad: {Kızıl Yaprak~Boş Çan~Kar Turnası~Demir Bambu~Bin Adım~Gümüş Nehir~Yalnız Doruk~Siyah Tütsü~Gök Dikişi} {Tarikatı~Ailesi~Sarayı~Kılıç Evi~Birliği}
Yol!: Doğru yol|Kara yol|Şeytani yol|Tarafsız
Durum: {n:20-90} yıldır çöküyor, çatısı akıyor|Zirvede ve kibirli|Yeni kuruldu, {n:5-40} müridi var|Dışarıya kapalı, kapısı {n:10-100} yıldır açılmadı
Önder: {ad}, {sarhoş bir dahi~yaşlı ve gülümseyen bir zalim~henüz {n:15-19} yaşında~gücünü kaybettiğini saklıyor}
Sanatı: {Yağmur~Turna~Ay~Çan~Kayısı~Gölge} {Kılıcı~Avucu~Mızrağı~Yürüyüşü}; {yavaş ama kaçılmaz~yalnızca sol elle~ses çıkarmaz~rüzgârı keser}
Kural+2: Müritler {kılıçla yatar~yemekte konuşmaz~kardeşini eleştirmez}|Yenilen {n:100-1000} merdiveni temizler|Dışarıdan evlenmek yasak|Borç, kanla değil emekle ödenir|Yaşlıya kılıç çekilmez
Gelir: Eskort işi|{İpek~Çay~İlaç~Silah} ticareti|Köyden koruma parası|Hiç yok; bağış dileniyorlar
Düşmanı: {Tang benzeri zehir ailesi~Şeytani Tarikat~Kendi dalından kopan okul~Vali}; sebebi {çalınan bir kitap~bozulan nişan~zehirli bir kadeh}
Sır*: En güçlü sanatın son sayfası kayıp|Önder {n:1-3} ay sonra ölecek|Avlu altında yüz yıllık bir mühür var|Bir yaşlı Şeytani Tarikat'a çalışıyor
# teknik|⚔️|Dövüş tekniği|swords
Ad: {Yirmi Dört~Sarhoş~Yalnız~Dökülen~Dokuz~Tersine~Son Kış~Kör} {Erik~Turna~Dağ~Yağmur~Çan~Gölge~Ejder} {Kılıcı~Avucu~Adımı~Yumruğu~Nefesi}
Tür!: Kılıç|Avuç / yumruk|Hafiflik|İç enerji|Gizli silah
Derece: {Üçüncü~İkinci~Birinci} sınıf|Zirve sanatı|Kayıp efsane; {yarım~yanlış çevrilmiş} nüsha
Duruşlar+3: “{Rüzgâr Susar~Yaprak Düşer~Dağ Eğilir~Kar Kırılır}”: {savuşturup~geri çekilip~gözünü kapatıp} tek kesik|“{Dilenci Güler~Ejder Uyanır~Ay Batar}”: {hızı ikiye katlar~sahte açık verir}|“{Çiçek Sağanağı~Bin El}”: {n:8-24} darbe, sadece biri gerçek|“{Ustanın Adı~Boş Kadeh}”: yapan bir daha {konuşmaz~kılıç tutmaz}|“{Köprü Yıkılır~Nehir Döner}”: darbeyi sahibine çevirir
Bedel: {Meridyenleri çatlatır~Saç beyazlatır~Öfkeyi büyütür~Her dolunayda acı verir}|Bedeli yok; ama {n:3-10} yıl temel çalışma ister
Zayıflık: {Üçüncü~Son} duruştan sonra {sol yan~ayak} açık kalır|{Yağmurda~Gece~Dar yerde} işe yaramaz
Bilen: {ad}, {öğretmek için bir kadeh iyi şarap ister~öğrettiğini inkâr eder~yalnızca yenildiği kişiye öğretir}
Sır*: Teknik aslında şeytani yoldan|Son duruş bir iyileştirme tekniği|Bu nüshayı uygulayan {n:3-12} kişi öldü
# elyazma|📖|Gizli el yazması|scroll
Ad: “{Boş~Yanık~Islak~Kanlı~Üçüncü} {Sayfa~Çan~Çam~Nehir~Kadeh} Yazması”
Bulunduğu yer!: Mağara|Müzayede|Mezar|Kütüphane|Bir dilencide
İçerik: {Kılıç~Zehir~İç enerji~Hafiflik~Hekimlik} üzerine; {şiir~yemek tarifi~muhasebe kaydı} gibi yazılmış
Koruma: {n:3-7} düğümlü mekanizma|Okuyanı zehirleyen mürekkep|{Kör bir bekçi~Sadık bir köpek~Mezar askerleri}
Çözüm: {Ay ışığında~Şarap dökünce~Ters çevirince~Yanınca} yazılar görünür
Peşindekiler+2: {ad} — dürüst görünen bir {keşiş~tüccar~kıdemli}|Kara yol avcıları|{Wudang~Dilenciler Birliği~Saray} müfettişi|Yazmanın asıl sahibi (kendisini ölü sanıyorlar)
Sır*: Sahte; gerçeği {aynı sayfada gizli~çoktan ezberlenmiş~hiç yazılmadı}|Uygulayan kişiyi yazarın ruhuna bağlıyor
# rakip|🥋|Turnuva rakibi|crown
Ad: {ad}, “{Tek Adım~Gülmeyen~Yarım Kılıç~Kırk Yenilgi~Ay Kesen}”
Temsil!: Dokuz Büyük Tarikat|Beş Büyük Aile|Küçük okul|Bağımsız|Kara yol
Seviye: {İkinci~Birinci} sınıf usta|Zirve eşiğinde|Seviyesini saklıyor
Stil: {Ağır~Çok hızlı~Sarhoş~Aynalayan~Zehirli} {kılıç~mızrak~avuç~yelpaze}; hep {sol adımla~gözü kapalı~selamla} başlar
Davranış: Kibar ama yere bakmadan ezen|Korkudan titrer, başlayınca değişir|Herkese dost, kuralı umursamaz|Seni {geçen yıl~bir rüyada} gördüğünü söyler
Motivasyon: {Ustasının borcu~Nişanlısının iyileşmesi~Aile mirası~Bir rakibe söz}
Gerçek*: {Yasak hap kullanıyor~Yenilmek için para aldı~Asıl varis değil, kopyası~Şeytani Tarikat'ta yetişti}
@mha
# ozgunluk|⚡|Özgünlük|star
Ad: “{Yankı~Kâğıt~Tuz~Pusula~Yay~Balon~Dikiş~Kıvılcım~Fermuar~Nabız~Gölge~Mıknatıs~Kumaş~Takvim} {Adımı~Cildi~Kalbi~Eli~Bölgesi~Sesi}”
Tip!: Yayıcı|Dönüşüm|Mutant|Destek
Güç[Yayıcı]: {Parmaklarından~Gölgesinden~Sesinden~Nefesinden} {cam iplik~yapışkan sis~titreşim~mıknatıs dalgası~mürekkep} yayar; {n:3-40} metre
Güç[Dönüşüm]: Bedenini {kâğıda~kuma~yaya~metale~buhara~kauçuğa} çevirir; en fazla {n:20-180} saniye
Güç[Mutant]: {Dört kol~Kirpi sırtı~Geyik boynuzu~Balık solungacı~Jet dirsek~Üçüncü göz} ve {aşırı koku~üstün denge~ultra kas}
Güç[Destek]: Dokunduğu kişinin {yarasını~korkusunu~ağırlığını~yorgunluğunu} {n:1-10} dakika üstüne alır|Takımın duyularını birbirine bağlar
Bedel: {Baş dönmesi~Burun kanaması~Susuzluk~Geçici sağırlık~Uyku~Titreme~Kahkaha krizi}; {n:2-10} kullanımdan sonra|Duygusu {öfke~korku~utanç} olunca kontrol kaybolur
Özel hareketler+2: “{Kızıl~Çifte~Sonsuz} {Fırlatma~Duvar~Dalga}”|“{Kahraman~Gece} {Çekici~Feneri}”|“Plus {Yankı~Adım~Darbe}”|“{Sessiz~Ters} {Fırtına~Kafes}”
Evrim: Zorlanınca {alanı genişler~iki hedefe ayrılır~hafıza da taşır}|Bedeline alışırsa bedeli silaha döner
Sır*: Atadan {ikiye ayrılmış~çalınmış} bir özgünlük|Asıl özgünlük bu değil, sadece bir yan etkisi
# kahraman|🦸|Kahraman|shield
Ad: {Profesyonel~Yardımcı} Kahraman “{Tuz Adam~Gece Kuryesi~Pamuk Kalkan~Demir Tilki~Fener Dulu~Mürekkep Kızı~Turbo Kaplumbağa~Islık}”
Sıra!: İlk 10|İlk 100|Bölge kahramanı|Yasa dışı
Gerçek adı: {ad}
Özgünlük: {Işığı büker~Yağmuru çeker~Ses duvarı kurar~Sırtından demir kanat çıkarır~Dokunduğunu uyutur~Teni tuğla olur}; {sırada ise uykusu gelir~karnı acıkır~saçı dökülür}
Kostüm: {Siyah ve limon yeşili~Yırtık pelerinli~Motosiklet zırhı~Tamamen kâğıt~Çok fazla kemerli}; imzası {maske~tek eldiven~fener}
Söz: “{Buradayım, geç kaldım ama buradayım!~Kimseye söyleme: korkuyorum.~Önce siviller!~Selfie sonra.}”
Ajansı: {n:2-40} kişilik, {iflas eşiğinde~reklamla yaşıyor~tek çalışanı annesi~karakolun üstünde}
İhtiyacı: Bir {stajyer~yeni görsel kimlik~tanık~ortak}
Sır*: Sıralamasını {satın aldı~başkasına borçlu}|Bir kötü adamı {kardeşi olduğu için~korkudan} serbest bıraktı|Özgünlüğü {n:1-6} ay içinde tükenecek
# vaka|🚨|Kötü adam vakası|skull
Ad: {Kırmızı Şemsiye~Saat Üç~Sessiz Mezuniyet~Kâğıt Kuş~Bozuk Asansör~Yarım Maske} Vakası
Ölçek!: Sokak|Ajans|Şehir|Ulusal
Kötü adam: “{Boş Yüz~Bayan Pas~Kırkayak~Mendil~Baş Rol~Ücretli}” — {dokunduğu anıyı siler~sesleri çalar~kâğıttan asker yapar~yalanları gerçeğe benzetir~çeliği çürütür}
Amaç: {Komisyonun~Bir ajansın} sırrını açığa çıkarmak|{Özgünlüksüz~Mutant} biri için intikam|Güçlendirici ilaç satmak|Yalnızca “{seyircisi~adı}” olsun istiyor
Yer: {Metro~Okul festivali~Alışveriş merkezi~Köprü~Haber stüdyosu}, {n:10-200} sivil
İpuçları+3: Kamerada aynı kişi iki yerde|Olay yerinde {tuz~çocuk şarkısı~eski kahraman kartı}|Kurban hep {gülümsüyor~saatini çıkarmış}|Bütün saatler {n:2-9} dakika geri|Polis raporu önceden yazılmış
Zaman sınırı: {n:5-60} dakika|Bir sonraki {yağmura~yayına~çan sesine} kadar
Sır*: Kötü adam rehinelerden biri|Komisyon olayı biliyordu|Kurban ile suçlu anlaşmış
# sinav|🎓|Akademi sınavı|scroll
Ad: {Kurtarma~Bayrak~Labirent~Sessizlik~Rol Değişimi~Son Üç Dakika~Yapay Deprem} Sınavı
Biçim!: Tek|İkili|Takım|Herkese karşı herkes
Kural: Özgünlük sadece {n:1-3} kez kullanılabilir|Konuşan elenir|Rakibini kurtaran kazanır|Öğretmen arananlardan biri
Alan: {Yıkık şehir~Islak liman~Karanlık metro~Donmuş göl~Dev depo}
Rakip: {ad}: “{Cam Diz~Mıknatıs~Fısıltı~Balon~Yosun}” {ve her zaman gülümser~seni küçümser~yardım ister gibi yapar}
Beklenmeyen: Gerçek bir {yangın~kötü adam~yaralı} var|Puanlar ters sayılıyor|Kameralar kapandı
Ödül: Staj teklifi|Geçici lisans|Yeni kostüm parçası|Öğretmenden özel ders
Sır*: Sınav komisyonun eleme testi|Sonuç önceden belli; bozan geçer
@lookism
# cete|🏍️|Çete (crew)|crown
Ad: {Beyaz Gece~Kırık Ayna~Demir Kedi~Gece Vardiyası~Son Otobüs~Kızıl Kapüşon~Boş Cüzdan}
Alan!: Okul|Mahalle|Yeraltı|Şirket bağlantılı
Lider: {ad}: {hiç yumruk atmadan kazanan~her hafta saç değiştiren~eski judo şampiyonu~yüzünü hep örten}
Para: {Borç tahsili~Bahis~Yayıncılık~Motosiklet kuryeliği~Sahte marka~Koruma parası}
Güç: {n:8-60} kişi; {üç~dört} dövüşçüsü tek başına bir okula yeter
Öne çıkanlar+3: {ad}: {zincir~uçan diz~tek elli güreş}|{ad}: {plan yapan~yayını yöneten~muhasebe}|{ad}: {kaçak çocuk~eski polis okulu öğrencisi}|{ad}: {kardeşine söz vermiş~hep gülümseyen} bir dev
Kuralı: Kadın ve çocuğa dokunulmaz|Yenilen, kazananın adını taşır|Kimse ailesinden bahsetmez|Her ay bir kişi düşer
Çatışması: {Komşu crew~Büyük şirket~Kendi eski lideri} ile {n:2-9} gün sonra
Sır*: Lider {bir şirketin oğlu~ölmüş; yerine ikizi var~polise çalışıyor}|Kasa boş; çoktan biri kaçırdı
# dovuscu|🥊|Dövüşçü|swords
Ad: {ad} “{Tek Dirsek~Gece Nöbeti~Çivi~Buz Torbası~Kör Nokta~Cam Çene}”
Seviye!: Sınıf|Okul|Bölge|Şehir
Stil: {Boks~Judo~Tekvando~Muay Thai~Ssireum~Sambo~Parkur~Kirli sokak}; {son anda kaçar~hep aynı kombo: {n:3-7} darbe~önce bileği kırar~rakibini taklit eder}
Beden: {n:160-205} cm; {yara dolu~model gibi~çok zayıf görünür~sol eli hep cebinde}
Silahı: Yok, övünür|{Metal boru~Zincir~Cep telefonu~Beyzbol sopası}
Sebebi: {Kardeşi~Borç~Aşk~Sıkıntı~Bir söz~Kıyafet parası}
Zayıflık: {Sağ dizi~Kibri~Uykusuzluğu~Annesinin adı~Yağmur sesi}
İlk sözü: “{Ayakkabımı kirletme.~Beş dakika sonra vardiyam var.~Kime yayındasın?~Üzgünüm, adın listede.}”
Sır*: {Kazanmamak için tutuldu~Aslında {n:24-30} yaşında~Tek ciğerle dövüşüyor~Aradığınız kişinin sağ kolu}
# yayin|📱|Yayın / okul olayı|eye
Ad: {Maskeli Yayın~Sahte İtiraf~Kayıp Defter~Çatıdaki Kura~Üniforma Savaşı~Gece Dersi}
Tür!: Canlı yayın|Zorbalık|Aşk|Gizem|Yarışma
Olay: {n:100-9000} kişi izlerken {ad} {sırrını okuyor~meydan okuyor~ağlıyor~kavgayı kaybediyor}|Dolaba konan {fotoğraf~borç senedi~üniforma} bütün sınıfı bölüyor
Taraflar+2: {ad}: haklı ama {yalan söylüyor~kanıtı yok}|{ad}: suçlu, ama {mecburdu~üzgün}|{ad}: sadece {izlenme istiyor~korkuyor}
Baskı: {n:10-60} dakika sonra {veliler~polis~rakip crew} gelecek
Çıkış yolu: Kavga|{Yayını çevirmek~Gerçek sahibini bulmak~Suçu üstlenmek}
Sonuç: Yeni bir {düşman~dost~takipçi ordusu}
Sır*: Yayını başlatan {öğretmen~mağdurun kendisi~sponsor şirket}
# ozdelogrenme|🏋️|Antrenman / usta|flame
Ad: {Çöp Kamyonu~Beş Yüz Merdiven~Buz Deposu~Gece Balığı~Tek Dambıl} Antrenmanı
Yol!: Güç|Hız|Dayanıklılık|Teknik
Usta: {ad}, {dükkânda balık satan~emekli tahsildar~uyuyan bekçi~yasaklı boksör}
Yöntem: {n:7-30} gün boyunca {her darbe sayılır~göz bağı ile~sadece kaçarak~bir kelime konuşmadan}
Sınav: {Üç crew üyesi~Ustanın kendisi~Bir köpek~Bir dakika ayakta kalmak}
Kazanç: {Çelik bilek~Nefes ritmi~Bir okuma yeteneği~Acıya bağışıklık} (+{n:1-2} antrenman bonusu)
Bedel: {Uyku~Arkadaş~İş~Bir parmak kırığı}
Sır*: Usta eskiden {büyük crew~şirket} için adam öldürdü
@opm
# canavar|👹|Canavar|skull
Ad: {Yarı Sönmüş~Aşırı Temiz~Geri Dönüşüm~Mükemmel~Fazla Pişmiş~Emekli~Kırk Ayaklı} {Karides~Asansör~Öğretmen~Kaktüs~Traş Bıçağı~Koli~Piyano} {Kral~Adam~Lordu~Anası}
Seviye!: Kurt|Kaplan|İblis|Ejder|Tanrı (?)
Köken: {İnsan; {n:10-3000} gün aynı işi yaptı~Nehre dökülen atık~Bir bilim insanının hatası~Çok fazla {karides yedi~sıra bekledi~çizgi film izledi}}
Güç: {Asfaltı çiğner~Kaşıkla dağ keser~Yalan söyleyeni büyütür~Sesi ile cam eritir~Bölünerek çoğalır}; {n:2-60} saniye konuşma yapmadan saldıramaz
Monolog: “İnsanlık! {Sıramı çaldınız!~Beni lavaboya attınız!~Kahveyi ılık içtiniz!} {Şimdi~Yarın~Öğleden sonra} ödeyeceksiniz!”
Zarar: {Bir blok~Market deposu~Üç köprü~Bütün bisiklet yolu} yok
Zayıf nokta: {Övgü~İndirim kuponu~Soğuk su~Annesi~Sırtındaki fermuar}
Sonu: Tek yumrukta yok olur|Kaçıp {çöpe~tezgâha} saklanır|Kahraman olmak ister
Sır*: {Canavar birliği onu yem olarak kullandı~İçinde kurtarılabilir bir insan var~Öncekinin yavrusu; annesi geliyor}
# kahraman|🦸|Dernek kahramanı|shield
Ad: “{Şemsiyeli~Orta Boy~Yarı Zırhlı~Çift Vardiya~Patlamayan~İkinci El} {Kaplan~Şövalye~Bisiklet~Bakkal~Ustura~Kurt}”
Sınıf!: C|B|A|S
Sıra: {n:1-390}. sıra
Güç: {Çok iyi bağırır~Dövüş sanatı (kursu yarım)~Cyborg kolu~Bıçak yağmuru~Yalnızca pazartesi güçlü~Esper: kaşıkları büker}
Kostüm: {İndirimden~Annesi dikmiş~Reklam panosu gibi~Yangın battaniyesi}
Gurur: {n:1-9} vatandaş kurtardı (biri kendisi)|Adına {sandviç~sakız} çıkmış|İki kez düşmanı ödünç almış
Rakip: {ad}; aynı {bölgede~sırada~markette}
Sır*: Bütün işi {görünmez biri~çırağı~şansı} yapıyor|Kahramanlık sınavından {n:2-9} kez kaldı, kâğıdı sahte
# alarm|📢|Felaket alarmı|flame
Ad: {A~C~F~J~Q~Z} Şehri Alarmı No.{n:100-999}
Seviye!: Kurt|Kaplan|İblis|Ejder
Ne oldu?: {Yer altından~Bulutlardan~Alışveriş merkezinden} {dev bir yumurta~konuşan sis~kopya insanlar~bir bina} çıktı
Kim cevap verdi?: {n:2-20} C sınıfı, hepsi selfie çekti|Tek bir B sınıfı ve bir kedi|Kimse: hepsi {indirim~fan etkinliği} kuyruğunda
Siviller: {n:10-900}; {otobüste~okulda~dizi setinde}
Engeller+2: Dernek {telefonu meşgul~fiş istiyor}|Canavarın avukatı geldi|Basın yolu kapattı|Köprü yalnızca {tek~çift} günler açık
Seni isteyen: Panik yapan {memur~yaşlı kadın~çocuk}
Ödül: {Sıralama +{n:2-40}~Market kuponu~Teşekkür mektubu (yanlış isimle)}
Sır*: Asıl canavar {Dernek müdürü~kurtulan sivillerden biri~henüz uyanmadı}
# dojo|🥋|Dojo / teknik|lotus
Ad: {Su~Bambu~Çöp~Gök~Islak} {Kayası~Akıntısı~Kedisi~Kepçesi} Yumruğu
Okul!: Saygın|Batmak üzere|Sahte|Yasaklı
Usta: {ad}, {n:60-99} yaşında; {öğrencisi yok~en iyi öğrencisi canavar oldu~sadece masaj yapıyor}
İlke: {Darbeyi geldiği yere yolla~Önce kaybet~Rakibi aç bırak~Hiçbir şey yapma}
Teknikler+2: “{Son Kova~Yüz Fincan~Geç Kalan Gölge}”|“{Kırık Süpürge~Yağmur Tokadı}”|“{Kel Ay~Kuru Nehir}”
İster: {Dojonun kirası~Bir rakip~Eski öğrencisini durdurmak}
Sır*: Teknik gerçek, ama {en az {n:5-20} yıl çalışılmalı~insanı canavarlaştırıyor}
@tog
# katsinavi|🚪|Kat sınavı|tower
Ad: {Sessiz~Kırmızı~Yalancı~Uyuyan~Altı Kapı~Ters~Son} {Taç~Merdiven~Balık~Yemek~Anahtar~Saat} Sınavı
Kat: {n:2-40}. kat
Biçim!: Takım|Tek|İkili|Hayatta kalma|Bulmaca
Yönetici: {ad}, {hep esneyen~kahve içen~kuralı yarıda söyleyen~sizi kardeşi sanan} bir sıralamalı
Kural: {n:10-60} dakika içinde {tacı koru~rakibin pozisyonunu tahmin et~kapıyı açmadan geç~balığı uyandırma}
Ek kurallar+2: Aynı pozisyondan iki kişi konuşamaz|İlk ölen takıma puan kazandırır|Shinsu yalnızca {su~ışık} biçiminde|Yalan söyleyen düşer|Takım değiştirmek serbest
Rakip takım: {ad} ve {üç~dört} kişi; {hepsi aynı aileden~biri düzensiz olduğunu saklıyor~sizi tanıyor}
Ödül: {n:50-900} puan|{Asma tren bileti~Deniz feneri~Bir gece Shinsu dersi}
Kaçış: {Sorunun kendisi yanlış~Yönetici de oyuncu~Kaybetmek kazandırıyor}
Sır*: Sınavı büyük bir aile satın aldı|Biri bu kata {n:5-90} yıldır hapsedilmiş|Muhafız sınavdan habersiz
# takim|👥|Düzenliler takımı|crown
Ad: {Üçüncü Çan~Islak Kibrit~Gece Balığı~Ters Merdiven~Kayıp Bilet} Takımı
Sınıf!: E|D|C|B
Balıkçı: {ad}: {iğnesi konuşur~takım lideri~avlanmayı reddeder}
Mızrak taşıyıcı: {ad}: {n:200-900} metre, {tek gözle~sadece bir kez}
Işık taşıyıcı: {ad}: {üç~altı} fener, {yalan plan kurar~korkudan titrer}
Dalga kontrolcüsü: {ad}: {su~şimşek~alev} akımı
İzci: {ad}: {her yere önce varır~hiç geri dönmez}
Amaç: {Kardeşini bulmak~Kral karşıtlarına katılmak~Büyük aileden kaçmak~Sadece zirve}
Partiye bakışı: {İttifak önerir~Testten geçirir~Puanınızı isteyecek~Birinizi çalmaya çalışır}
Sır*: Takımdan biri {düzensiz~casus~ölmüş bir yöneticinin çocuğu}
# silah|🗡️|Kule eşyası|key
Ad: {Sonbahar~Yarım Ay~Kırık Fener~On Dördüncü~Islık~Deniz Yası}
Tür!: İğne|Mızrak|Deniz feneri|Cep|Ateşleme silahı
Sınıf: {E~D~C~B} sınıfı|Sınıfsız; ölçen kişi susmuş
Güç: {Yerçekimini ters çevirir~Suyu kılıca çevirir~Sahibini çeyrek saniye önceye taşır~Yalan söyleyeni keser~İki kişiyi bağlar}
Ruhu: {Huysuz bir kız çocuğu~Şarkı söyleyen yaşlı~Sadece hayır der~Sahibini sınar}
Bedel: {n:1-3} baang tüketir|Sahibinin {adını~uykusunu~gölgesini} bir gün alır
Sahibi: {ad}, {hiç kazanmamış~ölü~şimdi {yer} tarafında}
Sır*: {On üç parçadan biri~Asıl gücü kırılınca açığa çıkar~Büyük aile onu arıyor}
# gozlemci|👁️|Sıralamalı (Ranker)|eye
Ad: {ad}, “{Rüzgârın Son Notası~Kapısız Adam~Yedi Uyku~Tuz Kraliçesi}”
Rütbe!: Alt sıralamalı|Üst sıralamalı|Yönetici|Aile mensubu
Pozisyon: {Balıkçı~Mızrak~Işık~Dalga~İzci}; {n:3-25} baang aynı anda
Görünüş: {Dev şemsiye taşır~Gözleri bağlı~Çocuk gibi~Ayak izi bırakmaz~Çay içer}
Eğilim: {Eğitmek~Seçmek~Oyalamak~Ezmek} ister
Sınaması: {Bir bardağı düşürmeden~Tek soru sorarak~Kendini vurmadan} {n:3-9} dakika geçirmek
Öğretir: {Shinsu kalkanı~Adım gizleme~Fener körlüğü~Bir kelime}
Sır*: {Kral tarafından gözden çıkarıldı~Seni öldürmekle görevli~Bir düzensizi saklıyor}
@jjk
# lanet|👁️|Lanet|skull
Ad: {Sayan~Geç Kalan~Kapı Altı~Islak~Dikişli~Üçüncü Rafta~Gülen} {Gelin~Saat~Oda~Çocuk~Tren~Diş~Ayna}
Derece!: 4. derece|3. derece|2. derece|1. derece|Özel derece
Doğduğu korku: {Sınav~Unutulmak~Diş hekimi~Hastane koridoru~Yalan~Doğum günü~Karanlıkta yalnız kalmak}
Yer: {Okul deposu~Terk edilmiş hastane~Tünel~Apartmanın {n:3-9}. katı~Su deposu}
Görünüş: {Çok fazla parmak~Yüz yerine saat~Ters asılı gelinlik~Sadece dişler~Bebek bedenli dev}; {fısıldayarak sayar~güler~ağlar~bir ismi tekrarlar}
Teknik: {Arkasını döneni yutar~Söylenen sayıyı azaltır~Yarasını kurbana kopyalar~Konuşanı sağır eder~Kapıları birbirine bağlar}
Kural: {Işık varken~İsmi söylenince~Üçten fazla kişiyken} hareket etmez|Ona bakan kişi {n:3-30} saniye sonra hedef olur
Zayıflık: {Doğduğu korkunun tersi~İlk kurbanının eşyası~Tuz~Sessizlik}
Kurban: {ad}, hâlâ {yaşıyor~sesini duyuyorsunuz~sizden biriyle aynı evden}
Sır*: Bir büyücünün ölüsünden doğdu|İçinde lanetli {parmak~göz} var|Üst yönetim onu besliyor
# tekniklanet|🌀|Lanetli teknik|flame
Ad: {Düğüm~Son Nefes~Borç~Islık~Mum~Çift Gölge~Kırık Ayna~Yarım Çan} {Tekniği~Yöntemi~Sanatı}
Tip!: Saldırı|Bağlama|Shikigami|Alan|Ters teknik
Etkisi: {Verdiği sözü ağırlığa~Gölgeyi kafese~Saydığı sayıyı darbeye~Yazdığı ismi zincire~Nefesi iğneye} çevirir
Ters kullanımı: {Verilen ağırlığı alır~Yarayı ödünç verir~Sesi geriye sarar~Kafesi kendine kurar}
Azami çıktı: “{Beyaz~Sonsuz~Ters~Boş} {Düğün~Fırtına~Merdiven~Borç}”: {n:2-9} metre içindeki her şey
Bağlayıcı yemin: {Tekniği açıklarsa %{n:20-60} güçlenir~Gece kullanmaz~Öldürmez~Her kullanımda bir anı unutur~Sol elini kullanmaz}
Siyah kıvılcım*: {Şimdiye kadar {n:0-3} kez yaptı; nasıl bilmiyor~Kaygıyı bırakırsa yapar}
Zayıflık: {Hedef yalan söylemeli~Yakın mesafe~Bir dakika bekleme~Kan kaybı}
Miras: {Üç büyük aile~Bir tapınak~Kendiliğinden~Ölmüş kardeşinden}
# alan|⛩️|Etki alanı|orb
Ad: Etki Alanı: {Bitmeyen~Unutulan~Boş~Kırmızı~Çürüyen} {Sınıf~Bahçe~Tapınak~Tren~Kütüphane~Düğün}
Sahibi!: Lanet|Büyücü|Lanet kullanıcısı
Manzara: {Sonsuz sıralar~Ters dönen gökyüzü~Suyla dolu tapınak~Adı yazılı mezarlar}; ortada {saat~çan~koltuk~göz}
Kesin etki: {Sırası gelen~Yalan söyleyen~Gölgesi düşen~Kalbi hızlanan} kişi darbeden kaçamaz
Kuralı: {Üç soru~Bir bahis~Sessizlik~Adını unutma} — bilen hayatta kalır
Çatlak: {Basit alan~Daha iyi bir yemin~Alan sahibini güldürmek~Çandan önce çıkmak}
Süre: {n:30-180} saniye, sonra teknik yanar
Sır*: Alan {tamamlanmamış: tavanı yok~sahibine de zarar veriyor~başkasından çalınmış}
# gorev|📋|Jujutsu görevi|scroll
Ad: Görev: {Geceyarısı Zili~On Üçüncü Dolap~Dönmeyen Öğrenciler~Susmayan Telefon~Kırmızı Şemsiye}
Derece!: 4. derece|3. derece|2. derece|1. derece
Yer: {Lise~Otel~Tünel~Mezarlık~Yetimhane}, {n:2-30} kayıp
Pencerenin notu: “{Derece yanlış yazılmış olabilir~Perde zaten içeriden inmiş~Siviller konuşmuyor~Çıkış her saat değişiyor}”
Tanıklar+2: {ad}: {gördüğünü çizmiş~gülüyor~{n:3-9} gündür uyumuyor}|{ad}: {yalan söylüyor~kardeşi içeride}|{ad}: kendi ölüm haberini okumuş
Karşılaşılacak: {İki 3. derece~Bir 1. derece~Hiç lanet yok; bir insan~Yeni doğmuş bir rahim}
Ödül: Derece önerisi|{Lanetli silah~Koruma muskası~Ustanın dersi}
Sır*: Üst yönetim bu görevi {idam~yem~sınav} olarak verdi
@jojo
# stand|👻|Stand|star
Ad: 「{Velvet~Paper~Midnight~Copper~Silent~Lunar~Broken~Electric} {Parade~Orchard~Radio~Window~Elevator~Saints~Holiday~Static}」
Menzil!: Yakın|Orta|Uzak|Otomatik|Koloni
Güç: {Dokunduğu nesneye {n:3-30} saniye sonra aynı darbeyi tekrarlatır~Gölgelerin yönünü değiştirir~İki kapıyı bir yapar~Yalanı fiziksel düğüme çevirir~Sesleri cebinde saklar~Borçları elle tutulur hâle getirir~Isıyı renge çevirir~Aynaların içinde bir dakika geriden gelir}
Kural: {Kullanıcı gülümsemeli~Hedef adını söylemeli~Tek sayıda kişiye~Yalnızca metale~Önce bir eşya verilmeli}
Görünüş: {Saat kafalı~Gitar telli~Papağan maskeli~İpek kanatlı~Fermuar gövdeli~Küçük yüz tane}; {mor~sarı~bakır~yeşil} ve {altın~siyah}
Statlar: Yıkım {A~B~C~D~E} · Hız {A~B~C~D~E} · Menzil {A~B~C~D~E} · Dayanıklılık {A~B~C~D~E} · Hassasiyet {A~B~C~D~E} · Gelişim {A~B~C~D~E}
Zayıflık: {Yağmurda yarı hız~Kullanıcı hıçkırırsa geri döner~Aynı nesneye iki kez olmaz~{n:4-12} metre dışında kör}
Haykırış: “{Orkestra~Adımla~Kır~Dikiş~Uyan}! {n:3-20} kere!”
Kullanıcı: {ad}, {terzi~öğretmen~dondurmacı~postacı~kumarbaz}; {hep aynı şarkıyı mırıldanır~elleri eldivenli~saçları mimari bir eser}
Evrim*: Ok ile {zamanı geri saran~görünmezi görünür yapan~kullanıcısını unutan} Requiem
# standsavas|💥|Stand savaşı|swords
Ad: {Yedinci Kat~Dolu Bardak~Kayıp Sırada~Gülümseyen Berber~Son Durak} Savaşı
Ortam!: Asansör|Tren|Restoran|Otel|Sokak|Uçak
Düşman: {ad}, {bir garson~çocuk gibi görünen~{n:60-90} yaşında~hiç görünmeyen} kullanıcı
Tuhaflık: Herkes {saatini ters takmış~iki kez gülümsüyor~aynı kelimeyi söylüyor}|{Bardaklar~Gölgeler~Ayak izleri} bir kişi fazla
Düşman Stand: {Suyu hafızaya~Sırayı hükme~Koku izini bombaya~Merdiveni sonsuza} çevirir
İpuçları+3: Yalnızca {sol elle~oturanlara~borçlulara} dokunuyor|{Soğukta~Işıkta} zayıflıyor|Konuşan {iki saniye donuyor~hedef oluyor}|Asıl kullanıcı {üst katta~masanın altında~sizin yanınızda}|Saat {n:3-9} dakika geri
Püf noktası: {Hile yap~Kural gereği kaybet~Onu ödemeye zorla~Aynayı kır}
Ödül: Okun {parçası~yeri}|Yeni bir müttefik|Ailenin eski {fotoğrafı~mektubu}
Sır*: Kullanıcı {zorla çalıştırılıyor~Stand'ı görmüyor; içgüdü~birinin gelecekteki hâli}
# tuhafyer|🏨|Tuhaf yer|moon
Ad: {Villa~Otel~Sokak~Berber~Motel~Çiçekçi} {Dolores~Tartaruga~Numara {n:2-19}~Bella Ombra~Kırık Kiraz}
Tür!: Konak|Kasaba|Dükkân|Yol
Kural: İçeride {adını söyleyen yaşlanır~yalan söyleyen küçülür~borçlu çıkamaz~geri dönen dönüştürülür}
Görünüm: {Fazla temiz; hep ikindi~Duvarlarda gözler~Mobilyalar yarım santim havada~Tek renk: yeşil}
Sahibi: {ad}: {sizi bekliyordu~{n:20-60} yıldır aynı yaşta~nazik, çok nazik}
Olaylar+3: Bir eldiven merdiveni iniyor|Yemekte bir parmak izi|Dışarıda saat {n:2-9} ileri|Aynada biri size yol gösteriyor|Kapıdaki isim sizinki
Çıkış: {Doğru borcu ödemek~Bir şeyi geride bırakmak~Sahibini şaşırtmak}
Sır*: Yer bir Stand'ın kendisi; sahibi {çoktan ölü~bebek~evcil bir kaplumbağa}
# rakipaile|🩸|Gizli örgüt|crown
Ad: {Altın İğne~Sekizinci Nota~Boş Eldiven~Güneşsiz~Kırmızı Bilet}
Tür!: Mafya|Vakıf|Tarikat|Suikastçılar
Merkez: {Şarap mahzeni~Müzik okulu~Kumarhane~Balık pazarı~Bir yat}
Patron: Kimse görmedi; {telefonla arar~fotoğrafı yok~her yıl farklı isim}
Üyeler+3: {ad}: {saat tamircisi~moda fotoğrafçısı~papaz}, Stand'ı {gölge~koku~borç} ile ilgili|{ad}: ikiz kardeşi de Stand|{ad}: {her yenilgide~her yemekten sonra} kıyafet değiştirir|{ad}: patronun gerçek yüzünü görmüş
Amaç: {Okları toplamak~Bir çocuğu bulmak~Patronun kimliğini saklamak~Ölümsüzlük}
Partiyle bağı: {İki üyesi sizi tanıyor~Ailenizin eski borcu~Birinizi işe almak istiyor}
Sır*: Patron {iki kişi~üyelerin en çirkini~çoktan değişti}
@overgeared
# gizlisinif|🎭|Gizli sınıf|star
Ad: {Küllerin~Dokuz Çivi~Yağmursuz~Kırık Fener~Sağır Çan~Yarım Taç} {Demircisi~Şövalyesi~Terzisi~Bekçisi~Arıcısı~Elçisi}
Sınıf!: Nadir|Epik|Efsanevi|Mitik
Nasıl açılır: {n:100-9999} {kez ölmek~tavşana dokunmamak~demir dövmek~aynı NPC ile konuşmak}|{yer} altındaki {mezarı~ocağı~çanı} ilk bulan
Beceriler+3: “{Sonuncu~Kızgın~Çifte} {Örs~Adım~Nefes}” (aktif, {n:30-180} sn bekleme)|“{Ustanın~Ölünün} {Nasihati~Laneti}” (pasif: {%n~%{n:5-30}} {üretim~savunma~hız})|“{Yakınlık~Korku} Aurası”|“{Son Çivi~Altın Ter}”: bir kez ölümden döndürür|“{Dokun~Say~Sus}” (gizli beceri)
Eksi: {Altın iki kat pahalı~Herkes düşmanlaşıyor~Seviye başına yarım puan~Ölünce eşya düşer}
Görev zinciri: {n:3-7} adım; sonuncusu “{Bir kralı affet~Kendi eşyanı kır~Öğretmenini gömeceksin}”
Kimde: Kimsede|{ad}, sıralamada {n:12-900}.|Sadece bir NPC biliyor
Sır*: Sınıfın {önceki sahibi geri dönecek~eşi var: rakibi~mitik evrimi bir ejdere bağlı}
# gorevpencere|📋|Görev penceresi|scroll
Ad: [{Kayıp Çekiç~Sessiz Kral~Gözyaşı Taşı~İkinci Vaftiz~Uyanan Maden~Borçlu Ejder}]
Zorluk!: C|B|A|S|SS|SSS
Veren: {ad}, {ölüm döşeğinde demirci~sarhoş şövalye~Vatikan rahibesi~konuşan kılıç} (yakınlık {n:10-95})
Hedef: {n:1-30} {mavi maden~boynuz~sahte madalyon~gözyaşı} getir|{yer} bölgesinde {n:3-9} gece dayan|Üç seçimde birini kurtar
Süre: {n:1-30} gün|Süresiz; ama başkası da alabilir
Ödül: {Beceri kitabı~Eşsiz tasarım~Unvan~{n:2-15} seviye~Toprak belgesi}
Başarısızlık: {Yakınlık −{n:20-90}~Krallığın nefreti~Seviye −{n:1-3}~Bir şehir kapanır}
Gizli koşul*: {Kimseyi öldürmeden yap~Ödülü reddet~NPC'ye gerçeği söyle} → ödül bir kademe artar
Uyarı: {Sadece {n:1-3} oyuncuda var~Video çekmek yasak~Gizli sınıf ipucu}
# esya|🔨|Üretilen eşya|anvil
Ad: {Ağlayan~Üç Kez Kırılan~Kibirli~Borçlu~Uykusuz~İnatçı} {Kılıç~Zırh~Çekiç~Miğfer~Yay~Pelerin~Eldiven}
Derece!: Sıradan|Nadir|Epik|Eşsiz|Efsanevi
Saldırı / savunma: {n:40-900}; dayanıklılık {n:80-700}/700
Seçenekler+3: {Güç~Çeviklik~Zekâ} +{n:5-80}|{Ejder~İblis~Ölümsüz} hasarı %{n:5-40}|Vuruşta %{n:3-20}: {yavaşlatır~kör eder~iyileştirir}|“{Sahip Gururu~Son Nefes~Deli Ter}” becerisi|Ölünce düşmez|Bir büyüyü günde {n:1-3} kez yutar
Şart: Seviye {n:20-320}; {demirci eli~iyi yakınlık~ölüm sayısı {n:10-99}}
Yapan: {ad}; not düşmüş: “{Geri alma yok~Bunu sevgiyle yaptım, sonra nefretle~Satarsan bulurum}”
Fiyat: {n:2-900} bin altın|Satılmaz: ruhuna bağlı
Kusur: {Ağır; hız −%{n:5-20}~Sahibini azarlıyor~Gece parlıyor~Çok tüketiyor}
Sır*: {Uyanınca bir derece yükselir~İçinde bir NPC'nin ruhu var~Rakip loncadan çalınmış}
# boss|🐲|Dünya boss'u|skull
Ad: {Küllü~İkinci~Uyanmamış~Boynuzsuz~Ağlayan~Derin} {Minotor~Lich~Deniz Anası~Gryphon~Golem~Wyvern} {Kralı~Annesi~Bekçisi}
Seviye!: 80|150|250|350
Can: {n:3-90} milyon; {n:2-5} evre
Evreler+3: %70: {uzuv kaybeder, hızlanır~küçükler çağırır}|%40: {alanı karanlık kaplar~konuşmaya başlar}|%15: {oyunculardan birini taklit eder~tam iyileşmeye çalışır}|Öfke: {n:5-15} dakika sonra herkesi siler|%1: {yalvarır~sessizleşir}
Zayıflık: {Ateş~Kutsal~Keskin olmayan silah~Üretilen eşya~Müzik}
Düşürür: {Efsanevi malzeme~Çekirdek~Beceri kitabı~Unvan} (%{n:1-12})
Rakipler: {üç~iki} lonca; biri {ad} liderliğinde
Sır*: Boss bir {krallığın prensi~eski oyuncu~gizli görev vereni}; öldürmeden geçmek mümkün
@dragonball
# gezegen|🪐|Gezegen|planet
Ad: {Namun~Kabara~Yardo~Pilav~Sadala-{n:2-9}~Merluz~Baharat~Tencere}
Tür!: Dünya benzeri|Ağır yerçekimi|Su|Çöl|Buz|Tanrı alemi
Yerçekimi: Dünya'nın {n:2-120} katı
Halk: {Pençeli~Kristal tenli~Dört kollu~Bitki~Robot} bir ırk; {yalnızca yemek pişirmekle~taş kırmakla~savaş kutsamakla} uğraşır|Boş; {n:20-90} yıl önce yok edilmiş
Ortalama güç: ~{n:20-9000}
Tehlike: {Uyuyan yok edici~Galaktik ordu kalıntısı~Ay olmadan dönüşen canavar~Yağan ki taşları}
Usta: {ad}, {n:200-900} yaşında; {Ki kontrolü~Kılıç~Sıfır yerçekimi~Yemekten güç almak} öğretir
Ganimet: {Ejder topu ({n:1-7} yıldız)~Şifalı meyve~Uzay gemisi~Tanrı hamuru}
Sır*: Gezegen {bir yumurta~dilekle yaratılmış~üç ay sonra patlayacak}
# teknikdb|✨|Özel saldırı|flame
Ad: {Final~Ejder~Yıldız~Güneş~Çift~Ters~Kayısı} {Dalgası~Patlaması~Kılıcı~Topu~Cezası~Uykusu}
Tür!: Ki dalgası|Yakın dövüş|Savunma|Destek|Mühür
Etki: {Yavaş ama yön değiştirir~Düşmanın kendi ki'sini emer~Gökte {n:2-7} parçaya bölünür~Vurunca zaman yarım saniye durur~Rakibi aynı darbeyle karşılar}
Şarj: {n:2-12} saniye; {iki el~tek parmak~gözler kapalı}
Bedel: Güç seviyesi %{n:20-70} düşer|Kollar {n:1-5} gün ağrır|Aç kalınca işe yaramaz
Öğreten: {ad}; ders ücreti {n:3-40} tabak yemek
Karşılığı: {Kuyruk~Deniz~Uzak mesafe~Dikkat dağıtma}
Haykırış: “{Kaaa~Moooç~Lahana~Tenkazan~Kiraaaa}!”
Sır*: {Kullanan ölümsüz olmadıkça ölüyor~Tekniğin asıl adı bir mühür}
# donusum|🔥|Dönüşüm|sun
Ad: {Kızıl~Gümüş~Yeşil~Siyah~Işıksız~Altıncı} {Saiyan~Aura~Öfke~Ruh~Pul}
Irk!: Saiyan|Melez Saiyan|Namekli|Buz ırkı|İnsan|Majin
Görünüm: {Saçlar~Pullar~Deri~Gözler} {mor~beyaz~siyah~bakır} olur; aura {kıvılcımlı~sessiz~ters akan}
Kat sayısı: Normalin {n:3-60} katı
Tetik: {Saf öfke~Huzur~Dolunay~Bir arkadaşın yenilgisi~{n:100-900} gün antrenman}
Süre: {n:1-20} dakika
Bedel: {Uyku~Dostu tanımama~Çok acıkma~Ömürden gün}
Ustalaşma: {Öfkeyi gülüşe~Korkuyu sessizliğe~Acıyı nefese} çevirmek
Sır*: {İki kez daha ötesi var~Bir tanrı bu dönüşümü yasakladı}
# rakipdb|🥊|Rakip dövüşçü|swords
Ad: {Pırasa~Kereviz~Ayaz~Kabuk~Biskü~Lokum~Mercimek~Tarhana}
Köken!: Turnuva|Uzay ordusu|Android|Başka evren|Yeraltı
Güç seviyesi: ~{n:800-900000}
Stil: {Aşırı kibirli~Tamamen sessiz~Yemek molası veren~Adil~Her yenilgide güçlenen}; tekniği {kırbaç ki~parmak ışını~ayna bedeni~patlayan yumruk}
Cümlesi: “{Isınmaydı.~Güç seviyem sadece yarısıydı!~Annem de aynı tekniği biliyor.~Önce ye, sonra öl.}”
İstek: {En güçlüyü görmek~Ejder toplarını~Kardeşinin intikamını~Yeni bir usta}
Formlar+2: İkinci biçim: {boynuzlar~kuyruk~küçülme}|Üçüncü biçim: {sakin beyaz~kırmızı damarlar}|Son biçim: {sıradan görünüm, dehşet aura}
Sır*: {Kendi gezegenini korumaya çalışıyor~Emir altında~Sizin gelecekteki dostunuz}
@senaryo
# senaryo|📖|Senaryo|scroll
Ad: {Son Durak~Sessiz Kalabalık~On Üç Kapı~Yalancı Kral~Boş Tabut~Kurbanlık Vagon}
Sınıf!: Ana senaryo|Yan senaryo|Gizli senaryo|Ödül senaryosu
Zorluk: {F~E~D~C~B~A}
Amaç: {n:5-120} dakika içinde {bir canlıyı öldürmeden hayatta kal~herkesin güvenini kazan~sahte kralı bul~bir yalanı gerçek yap}
Süre: {n:10-180} dakika
Ödül: {n:100-9000} coin ve {beceri~atribü ipucu~eşya}
Başarısızlık: {Ölüm~Coin sıfırlanır~Bir anı silinir~Grup dağılır}
Takımyıldızların yorumları+3: [“{Kırmızı Saçlı Yargıç~Uykucu Ejder~Dikiş Kutusu Sahibi}” gülüyor; {n:50-500} coin bağışladı]|[“{Gecenin Muhasebecisi~Sağır Kahin}” bu senaryoyu sıkıcı buluyor]|[“{Son Duvarın Kedisi~Kilitli Cennet}” seni dikkatle izliyor]|[Adsız bir takımyıldızı bir soru soruyor]
Hile: {Kural “canlı” diyor, “insan” demiyor~Süre dokkaebinin saatine göre~Sahte kralı oy belirliyor}
Sır*: Kitapta bu bölüm {silinmiş~yanlış hatırlanıyor~okurdan gizlenmiş}
# takimyildizi|🌌|Takımyıldızı|star
Ad: “{Kırık Terazinin Sahibi~Son Vagonun Yolcusu~Güneşi Yutan Fare~Adsız Mürekkep~Uyanmayan Kraliçe~Yarım Köprünün Ustası~Islak Mumun Kardeşi}”
Sınıf!: Tarihî|Anlatı|Efsane|Mit
Eğilim: {Mutlak iyi~Mutlak kötü~Tarafsız~Sadece eğlence}
Bulutsu: {Yalnız~Denizler~Küçük Tanrılar~Kayıp Kahramanlar}
Mesajı: [“{Bu ölümlü... ilginç.~Ağlama. İzliyorum.~Kılıcı yanlış tutuyorsun.~Benimle sözleşme yapar mısın?}”]
Stigma: “{Dikiş~Son Nöbet~Yargı Anı~Tek Adım~Bin Yalan}” Sv. {n:1-5}
Sponsorluk bedeli: {Bir anı~Yalan söylememe yemini~Her gün bir hikâye~Adının bir harfi}
İster: {Kurtuluş~Kendi sonunu değiştirmek~Rakibini utandırmak~Güzel bir hikâye}
Gerçek*: {Takımyıldızı eski bir insan~Senaryolara hapsedilmiş~Düşmanının sponsoru da o}
# pencere|🪟|Karakter penceresi|eye
Ad: [{ad}]
Atribü!: Sıradan|Nadir|Efsanevi|Kilitli
Özel atribü: {Yankı Okçusu~Geç Kalan Kâhin~Yarım Kralların Elçisi~Hiç Ölmemiş Olan~Senaryo Bekçisi}
Sponsor: {Yok~“Islak Mumun Kardeşi”~“Kırık Terazinin Sahibi”~gizlenmiş}
Beceriler+3: [{Yalan Tespiti~Ağır Adım~Kılıç Ustalığı~Canavar Dili}] Sv. {n:1-8}|[{Ölüm Sezgisi~Soğukkanlılık~Dördüncü Duvar (kopya)}] Sv. {n:1-3}|[{Alev~Rüzgâr} Koşusu] Sv. {n:2-6}|[Gizli: ???]
Statlar: Dayanıklılık {n:8-60} · Güç {n:8-60} · Çeviklik {n:8-60} · Büyü {n:8-60}
Değerlendirme: “{Öldürülmesi zor~Yalan söylüyor~Dostluğu pahalı~Geleceği bulanık}”
Hikâyeler: {İlk Kurban~Kendi Kardeşini Yenen~Adı Silinen} ({sıradan~nadir~efsane})
Sır*: {Önceki turdan dönmüş~Roman okurundan bilgi çalıyor~Bir dokkaebinin yerine konuşuyor}
# felaket|☄️|Felaket / dokkaebi oyunu|flame
Ad: {Soru~Sel~Çığlık~Sayım~Gülüş} {Felaketi~Oyunu~Piyangosu}
Tür!: Felaket|Dokkaebi oyunu|Bölge savaşı
Sunucu: {Ara~Kıdemli~Cezalı} dokkaebi “{Biyu-yu~Kum Dişi~Küçük Nar}”
Kural: {n:2-9} tur; her tur {en çok~en az} {oy~coin~gürültü} alan {kurtulur~ölür~kral olur}
Bölge: {Metro~Saray kapısı~Ada~Hastane~Stadyum}, {n:20-500} kişi
Gruplar+2: {ad} grubu: {düzen~din~korku} ile yönetiyor|{ad} grubu: çocukları saklıyor|Tek başına {ad}: hep kazanıyor
Kaçak yol: {Sunucuyu oynatmak~Takımyıldızı kızdırmak~Oyunu hiç başlatmamak}
Ödül: {Coin~Gizli beceri~Kanal} {n:300-9000}
Sır*: {Bütün oylar sahte~Kaybeden başka bir dünya hattına geçer}
@solo
# gecit|🌀|Geçit (kapı)|orb
Ad: {Mavi~Kırmızı~Yeşil (bozuk)~Soluk} Geçit: {yer}
Sınıf!: E|D|C|B|A|S
Zindan teması: {Buz tapınağı~Karınca yuvası~Bataklık mezarlık~Ayna labirent~Ejder yumurtalığı~Lav kalesi}
Canavarlar: {n:20-300} {goblin~buz elfi~karınca~kırkayak~ölümsüz şövalye~ork}; çavuşları {zırhlı~büyücü~konuşuyor}
Kırılma: {n:4-96} saat kaldı
Tuzaklar+2: {Duvar yazısını okuyan~Son çıkan~Koşan} ölür|Zaman {yarısı~iki katı} hızda|Kapı {n:20-60} dakika sonra {kırmızı~kilitli}|Canavarlar yalnızca {sesle~kanla} uyanıyor
Baskın ekibi: {n:4-12} avcı; lideri {ad}, {para~şan~intikam} için
Ödül: {Büyü taşları~Beceri taşı~İksir malzemesi} — {n:2-90} milyon won değerinde
Sır*: {İçinde ikinci bir zindan var~Yöneticiler tarafından kuruldu~Patron konuşup pazarlık edecek}
# boss|🐜|Zindan patronu|skull
Ad: {Kan Kızılı~Boynuzsuz~Beyaz~Aç~Uyuyan} {Komutan~Kraliçe~Yılan~Şövalye~Ayı} {Kaarn~Vurtez~Igmar~Baroth}
Sınıf!: C|B|A|S
Seviye: {n:30-110}
Görünüş: {n:3-12} metre; {taş kanatlı~yüzü olmayan~zincirli~bin gözlü}
Saldırılar+3: {Çığlık: {n:2-5} saniye felç~Gölgeye dalıp arkadan~Alev püskürtme~Zemini çürütme}|{Yavruları çağırır~Aynı anda iki büyü}|{Tek hedefe kilit~Kanlı zırh}|{Son hamle: alanı kapatır~Kendi kolunu fırlatır}
Zayıflık: {Göz~Buz~Koruduğu yumurta~Kendi sesi~Isı}
Ganimet: {A sınıfı çekirdek~Beceri taşı~Pelerin~Anahtar}
Uyanış*: {Öldükten sonra gölge asker olabilir~Yarım canda gerçek biçimi çıkar~Hükümdarlardan birinin elçisi}
# sistem|🖥️|Sistem görevi|scroll
Ad: [{Günlük~Gizli~Acil~Ceza}] {Kimsesiz Koşu~Yalnız Nöbet~Kırık Kılıç~Uyanan Kalp}
Tür!: Günlük|Acil|Ceza|Sınıf değişimi
Görev+3: {Şınav~Mekik~Çömelme} {n:50-200} tekrar|{n:5-20} km koşu|{n:2-12} {canavar~avcı} {yen~kurtar}|{n:5-30} dakika {nefes tutma~hareketsizlik}|Hiç konuşma
Süre: {n:1-24} saat
Ödül+2: Stat puanı +{n:3-9}|Beceri: “{Gölge Adım~Çığlık~Demir Deri}”|Rastgele kutu ({mavi~siyah})|Yarım iyileşme iksiri
Ceza: {Kum çölü~Kuyruklu avcı~Uykusuzluk} bölgesine {n:4-12} saat
Mesaj: [Oyuncu, {reddetme hakkın yok~güçlenmek istiyor musun?~zamanın azalıyor}]
Sır*: {Sistem seni ölçüyor~Görev başka bir oyuncuya da gitti}
# lonca|🦅|Avcı loncası|crown
Ad: {Beyaz Kanat~Kara Çan~Yedinci Kapı~Gece Balinası~Son Nöbet} Loncası
Büyüklük!: Küçük|Orta|Büyük|Ulusal
Usta: {ad}, {A~S} sınıfı {dövüşçü~büyücü~suikastçı~tank}
Üye: {n:8-900}; {yarısı E sınıfı~en iyisi terk etti~hepsi aynı mahalleden}
Uzmanlık: {Maden~Baskın~Koruma~Yurt dışı}
Teklifi: {n:10-900} milyon won imza; şart: {üç yıl~gizlilik~aile taşınacak}
İç çekişme: {Yardımcı darbe planlıyor~Şifacılar grevde~Kasada eksik para}
Sır*: {Kapıları kırılmaya bilerek bırakıyorlar~Ölen avcıların kalbini satıyorlar~Usta hasta}
# avci|🏹|Avcı|shield
Ad: {ad}
Sınıf!: E|D|C|B|A|S
Rol: {Tank~Suikastçı~Büyücü~Şifacı~Okçu~Çağırıcı}
Beceriler+2: “{Sis Adımı~Kemik Duvar~Yankı Oku~Kan Merhemi}”|“{Son Nefes~Ağır Bakış~Isı Kalkanı}”|“{Gümüş İplik~Kurt Çağrısı}” (hiç göstermedi)
Ekipman: {n:1-4} parça {C~B~A} sınıfı; {bozuk~yeni~ödünç}
Ün: {Hiç ölmeyen~Hep tek dönen~Reklam yüzü~Kapı kurbağası}
Karşılaşma: {Yardım istiyor~Seni sınıfından küçümsüyor~Çift kapı gördüğünü söylüyor}
Sır*: {Başka avcıları soyar~Sınıfını sakladı~Yeniden uyandı}
@blackclover
# grimoire|📗|Grimoire|scroll
Ad: {Islak~Yanık~Aynalı~Sessiz~Kırık Omurgalı~Dikenli} Grimoire
Yaprak!: Üç yapraklı|Dört yapraklı|Beş yapraklı
Büyü özelliği: {Tuz~Pamuk~Cam~Kemik~Mum~Çan~Ayna~Kum saati~Kurdele~Pas~Yosun~Kâğıt} Büyüsü
Büyüler+3: {Yaratım~Savunma} Büyüsü: “{Bin~Ak~Yalnız} {Çan~Kale~Çocuk}”|{Saldırı~Tuzak} Büyüsü: “{Deniz~Dolunay~Çelik} {Dişi~Ağı~Dansı}”|{Güçlendirme~Uzay} Büyüsü: “{Yarım Adım~Geri Dönen}”|{Mühür} Büyüsü: “{Son Dua~Islık}”
Eksi: {Sesli okunmalı~Yağmurda silinir~Sahibi ağlarsa güçlenir~Üç sayfadan sonra kanıyor}
Sahibi: {ad}, {köyden~soylu~yetim~kaçak}
Kitabın huyu: {Yabancıyı ısırıyor~Geceleri tek sayfa ekleniyor~Uçarak takip ediyor}
Sır*: {Önceki sahibi elfti~Son sayfada bir şeytanın adı var~Yaprak sayısı değişiyor}
# birlik|🐂|Büyülü şövalye birliği|shield
Ad: {Gri Baykuş~Kızıl Geyik~Bakır Aslan~Yeşil Kurt~Mavi Turna} Birliği
İtibar!: Birinci|Orta|Sonuncu
Kaptan: {ad}: {Tuz~Kâğıt~Gölge~Cam~Kehribar} büyüsü; {hep geç gelir~kumarbaz~öğrencisine ağlar~yıkım sever}
Üyeler+3: {ad}: {yemek~uyku~ayna} büyüsü|{ad}: soylu, {yüksekten korkar}|{ad}: büyüsü {hiç yok~kontrolsüz}|{ad}: {evcil hayvanıyla konuşur~şiir okur}|{ad}: eski haydut
Yıldız: {n:1-120}
Üs: {Yürüyen ev~Bataklık kalesi~Süpürge ağılı~Uçan ahır}
Son görev: {Köy kurtardı, yarısını yıktı~Bir zindan haritası~Kraliyet düğününde utanç}
Sır*: {İçlerinden biri casus~Kaptan bir şeytanla anlaşmış~Kasa boş}
# zindan|🗝️|Zindan|tower
Ad: {Nefes Alan~Suya Dönük~Ters Kule~Donmuş Kitaplık} Zindanı
Tehlike!: Düşük|Orta|Yüksek|Yasak
Mana: {Büyüyü ikiye katlıyor~Yutuyor~Geriye çeviriyor}
Odalar+3: Yalnız {büyüsüz olan} geçebilen oda|Duvarda elf yazısı: “{Unutma~Uyandırma}”|Hazine canlı|Kopyanla dövüş|Zaman yavaş bahçe
Rakip: {Elmas Krallığı benzeri~Haydut~Kraliyet} ekibi
Hazine: {Uçan ahtapot asası~Hafıza taşı~Mana kılıcı~Kilitli grimoire}
Sır*: Hazineyi alan zindanı çökertir|{n:400-600} yıllık bir elf uyuyor
# seytan|😈|Şeytan|moon
Ad: {Vaarz~Mordel~Sithra~Kolgan~Ezrith}
Rütbe!: Alt|Orta|Üst
Büyü: {Yalan~Ses~Çürüme~Yerçekimi~Unutma~Aynalama} Büyüsü
Ev sahibi: {ad}; birlik oranı %{n:10-80}
Anlaşma: Güç karşılığı {bir el~adın~kardeşinin anısı~{n:3-12} yıl}
Zayıflık: {Anti-büyü~Çan~Gerçek adı~Ev sahibinin merhameti}
Konuşması: “{Seni özledim.~Hiç büyün yok mu? Ne kadar saf.~Sen de ölürsün, yavaş.}”
Sır*: {Kraliçeye bağlı~Ev sahibini korumaya çalışıyor}
@naruto
# jutsu|🌀|Jutsu|scroll
Ad: {Ateş~Su~Rüzgâr~Toprak~Şimşek~Yin} Stili: {Fener~Çakıl~Ayna~Turna~Dikiş~Bıçak} {Ejderi~Duvarı~Ağı~Dansı~Yağmuru}
Sınıf!: E|D|C|B|A|S
Tür: {Ninjutsu~Genjutsu~Taijutsu~Mühür}
Etki: {Üç yönden~Toprağın altından~Sesin içinden~Kâğıtların arasından} {saldırır~bağlar~kopya bırakır~kör eder}
El mühürleri: {Kaplan~Yılan~Köpek} → {Koç~Kuş~Fare} → {Ejder~Domuz~Maymun}
Chakra: {Az~Orta~Yüksek~Kan gerekiyor}
Öğrenme: {n:2-20} gün; sınav: {yaprak kesmek~su üstünde~gözü bağlı}
Karşı önlem: {Su~Rüzgâr~Kıpırdamamak~Acı~Ses}
Sır*: {Yasak parşömenin kopyası~Kullanan {n:1-3} ay ömür kaybeder~Asıl hâli iki kişiyle}
# klan|🏮|Klan|lotus
Ad: {Kurosuna~Hebimori~Tsukifune~Kazenui~Ishigami~Sumire} Klanı
Köy!: Gizli Yaprak|Gizli Sis|Gizli Kum|Gizli Kaya|Gizli Bulut
Kan sınırı: {Mürekkep~Kül~Cam~Kemik ses~Mıknatıs~Çiçek zehri} Salımı|{Yarık~Kum saati~Gümüş} göz: {hamleyi önceden~yalanı~chakra yolunu} görür
Bedel: {Körlük~Donma~Erken ölüm~Yalnızlık yasası}
Gelenek: {n:7-14} yaşında {ilk kan~ilk susma~ilk veda}
Sayısı: {n:1-90}; {katledildi~zengin~dağıldı}
Yüzler+2: {ad}: {lider, hasta~gençlerin umudu}|{ad}: {kaçak~casus~köyün medarı iftiharı}|{ad}: {kan sınırı uyanmadı}
Düşman: {Komşu klan~Köyün gölge teşkilatı~Tanınmayan üçlü}
Sır*: {Katliam emri köyden~Kan sınırı çalınmış bir gözden~Son lider hiç ölmedi}
# ninjagorev|📋|Ninja görevi|paw
Ad: {Sessiz Köprü~Ağlayan Kedi~Kayıp Elçi~Çifte Kervan~Uyuyan Mühür}
Sınıf!: D|C|B|A|S
İşveren: {ad}, {tüccar~daimyo~köprü ustası~yaşlı bir dul}
Görev: {Koru~Bul~Teslim et~İz sür~Sahte düğünü boz}; yer {yer}
Süre: {n:1-14} gün
Takım: Siz ve {ad}, {asık suratlı jonin~geveze tıbbi ninja~yeni genin}
Engel: {İki~Üç} {kaçak ninja~kukla~sensör} (rütbesi {C~B~A})
Ödül: {n:5-900} bin ryo ve {parşömen~öneri mektubu~ustanın dersi}
Sınıf gerçeği*: Aslında {bir~iki} sınıf üstü; işveren {para yetmedi diye~korkudan} sakladı
# cagirma|🐸|Çağırma / mühürlü|paw
Ad: {Çamur~Dolunay~Yaprak~Paslı~Yedi} {Kaplumbağa~Gelincik~Turna~Yarasa~Köstebek~Sülük}
Tür!: Çağırma|Kuyruklu|Mühürlü ruh
Boy: {El kadar~At kadar~Dağ kadar}
Kişilik: {Kibar ama alacaklı~Sarhoş~Her şeye “evet”~Yalnızca {şarkı~fındık} karşılığı}
Güç: {Bal mühür~Toprakta geçit~Sis ninni~Zehirli kanat~Yüz kopya}
Sözleşme: {Kan~Bir yemin~Yarış~Bir şişe sake}
Şart: {Ayda bir ziyaret~Adını söylememe~Yavrusunu koru}
Sır*: {Son sözleşmecisini yedi~Bir kage'yi tanıyor~Kuyruk sayısı artıyor}
@hxh
# nen|💫|Nen yeteneği|star
Ad: “{Geç Gelen Mektup~Üç Yalan Bir Gerçek~Kırık Pusula~Kimse Duymasın~Saat On İki~Sahibinin Gölgesi~Beş Duraklı Tren}”
Tip!: Güçlendirme|Dönüştürme|Yayma|Somutlaştırma|Yönlendirme|Uzmanlık
Etki[Güçlendirme]: {Sağ elini~Nefesini~Kemiklerini} {n:2-9} kat güçlendirir; yalnızca {ileri~tek ayak~gözü kapalı} vururken
Etki[Dönüştürme]: Aurası {sıcak mum~tuzlu yosun~kurşun~esnek cam~uyku tozu} özelliği kazanır
Etki[Yayma]: {n:3-7} küre ayrılır; {konuşan kişiyi~gölgeyi~en korkanı} kovalar
Etki[Somutlaştırma]: {Çıngırak~Fener~Anahtar~Deri defter~Küçük oda} yaratır; {yalan söyleneni yazar~kapıyı kilitler~sesi saklar}
Etki[Yönlendirme]: {Kuşu~Kelimeyi~Yarayı~Kâğıt insanı} {n:1-10} dakika yönetir
Etki[Uzmanlık]: {Duyduğu bir yeteneği~Bir geceyi~Ölünün son sözünü} {n:1-3} kez kullanabilir
Şartlar+2: Önce {kuralı söylemeli~üç adım atmalı~para ödemeli}|{Gece yarısından önce~Su yakınında} çalışmaz|{Hedef kabul etmeli~Kendi kanı} gerekir|Günde {n:1-3} kez
Yemin: {Yalan söylerse ölür~Yalnızca {hırsızlara~avcılara} karşı~Yetenek {n:1-5} yıl kilitli}
Kullanım: {ad}, {balıkçı~avukat~çocuk~suikastçı}
Açık*: {Şart kendi üstüne de işler~Gerçek şart başka: hedefin {gülmesi~susması} gerek}
# av|🗺️|Av görevi|compass
Ad: {Buzlu Müze~Sağır Papağan~Kırk Adım~Uyuyan Kral Balığı~Kayıp Nota} Avı
Tür!: Hazine|Yaratık|Kara liste|Gurme|Harabe
İşveren: {ad}, {mafya muhasebecisi~koleksiyoncu~müze~eski avcı}
Hedef: {Nadir kuş~Kızıl kemik~Bir suikastçı~Tarif~Konuşan harabe}; {yer} civarı
İpuçları+3: {n:2-9} günde bir {aynı otelde~aynı şarkıda}|Kokusu {tarçın~deniz~mürekkep}|Önceki {n:2-12} avcı kayıp|Harita ters basılmış
Rakip: {ad} — {çift lisanslı~suikastçı ailesi~çocuk görünümlü}
Ödül: {n:3-90} milyon Jenny|Avcı sitesinde bir gizli sayfa
Tehlike: {Nen tuzağı~Zehirli sis~Mafya bekçileri~Yaratığın yavruları}
Sır*: {Hedef insanca konuşuyor~İşveren rakibin ta kendisi~Asıl hazine haritanın kendisi}
# asama|🎫|Sınav aşaması|scroll
Ad: Sınav {n:2-6}. Aşama: {Uzun Koşu~Boş Tabak~Üç Yol~Sessiz Ada~Yalancı Fal}
Biçim!: Dayanıklılık|Zekâ|Av|Dövüş|Aşçılık
Gözetmen: {ad}: {kocaman yiyen~hep gülen~uyuyan~hayvan maskeli}
Kural: {n:30-400} aday; {n:4-72} saat; {rozetini koru~rakibi öldürme~“özür dilerim” deme~doğru yalanı söyle}
Rakipler+2: {ad}: {yardım teklif ediyor~senin numaranı biliyor}|{ad}: {yedinci kez deniyor, yeni gelen avcısı~iğneli}|{ad}: {korkunç derecede sakin}
Gizli kural*: {Geçen kişi yardım edendir~Gözetmen sizsiniz~Rozet önemsiz}
Geçen: {n:3-40} kişi
# yaratik|🦋|Büyülü yaratık|paw
Ad: {Fener~Ayna~Dikiş~Gül~Cebir} {Tilkisi~Kuşu~Solucanı~Geyiği~Balığı}
Sınıf!: Zararsız|Tehlikeli|A sınıfı|Yasak
Görünüş: {Kanadında~Sırtında~Gözünde} {sayılar~minik şehir~ay haritası}; {el~köpek~ev} büyüklüğünde
Beslenir: {Rüya~Altın~Aura~Utanç~Yağlı balık}
Yetenek: {İnsan sesini taklit eder~{n:2-7} gün ileriyi koklar~Zehiri çiçek yapar~Nen tuzağı kurar}
Değeri: {n:1-400} milyon Jenny; {yumurtası~gözyaşı~tüyü} en pahalısı
Yakalama: {Şarkı~Adil bir bahis~Aç kalmak~Arkanı dönmek}
Sır*: {Son bir çift kaldı~Aslında insana dönüşebilir~Bir kraliçenin öncüsü}
@cyberpunk
# gig|💼|İş (gig)|key
Ad: {Soğuk Kahve~Neon Cenaze~Kırık Parola~Son Servis~Sessiz Asansör}
Tür!: Hırsızlık|Kurtarma|Suikast|Veri|Koruma|Sabotaj
Fikser: {ad}; {asla yüzünü göstermez~ödemeyi geciktirir~eski polis}
Hedef: {Şirket laboratuvarı~Siber klinik~Uçan limuzin~Bir idolün beyni~Veri kalesi}; {yer}
Plan: {Servis girişi~Çatı~İnsan kaynakları görüşmesi~Elektrik kesintisi} ile {n:8-40} dakika
Engel+3: {Maxtac benzeri ekip~Nöbetçi drone~Ağ buzulu~Krom çılgını}|{Hedef gönüllü~Bir çocuk}|Sinyal bozucu|{n:2-9} kamera|Rakip ekip aynı saatte
Ödeme: {n:2-90} bin eddie; yarısı peşin
Komplikasyon*: {Fikser sizi sattı~Hedef gitmek istemiyor~Veri canlı}
Sonrası: {Şirket kara listesi~Yeni bir dost~Bedava krom~Haberlerde yüzün}
# implant|🦾|Siber parça|gear
Ad: {Kurosawa~Vanta~Ozon~Moloch~Halo} {“Kırkayak”~“Şafak”~“İğne”~“Baykuş”~“Keşiş”} Mk.{n:2-9}
Yer!: Göz|Kol|Sinir|Deri|Beyin|Bacak
Etki: {Mermi yolunu çizer~Kasları {n:20-60}% hızlandırır~Sahte kalp atışı~Aynayı kırar gibi görünmez~Korkuyu kapatır}
Yan etki: {Rüyada reklam~{n:2-9} saniyelik gecikme~Yabancı anı~Empati kaybı~Ellerde karıncalanma}
Fiyat: {n:3-80} bin eddie; ikinci el {yarı fiyat~çalıntı}
Kalite: {Yasal~Askerî~Kara borsa~Deneysel}
Önceki sahibi: {ad}, {öldü~geri istiyor~hâlâ sinyal yolluyor}
Sır*: {İçinde bir yapay zekânın parçası~Şirket uzaktan kapatabilir~Konumunu yayınlıyor}
# sirket|🏢|Şirket|tower
Ad: {Aurelis~Nihon-Vega~Sabah~Kalp & Oğulları~Orpheus} {Biyotek~Sistemleri~Güvenlik~Medya~Lojistik}
Alan!: Biyotek|Silah|Medya|Güvenlik|Yapay zekâ
Slogan: “{Yarın, abonelikle.~Acıyı biz tutarız.~Seni senden iyi tanıyoruz.}”
CEO: {ad}; {üç bedenli~sadece hologram~{n:13-19} yaşında}
Ürün: {Rüya aboneliği~Uyku yasaklayan çip~Hafıza sigortası~İtaatkâr evcil}
Kirli iş: {Yetimhanede deney~Grevcileri hafızasız bıraktı~Ölü çalışanı çalıştırıyor}
Düşman: {Rakip şirket~Eski mühendisi~Kendi yapay zekâsı}
Zayıflık: {Yedek sunucu {yer} altında~Hisse düşüşü~Gece temizlikçisi}
Sır*: CEO {çoktan öldü; yazılım~casus~kaçmak istiyor}
# cete|🔪|Sokak çetesi|skull
Ad: {Krom Rahipler~Gece Anneleri~Voltaj~Boş Yüzler~Son Kira}
Bölge!: Liman|Gökdelen|Yeraltı|Çöl kenarı
Lider: {ad}; {tamamen krom~şarkı söyler~dua eder~yaşlı bir öğretmen}
Stil: {Neon yakalı~Kırık maskeli~Beyaz önlüklü~Gazete kâğıdı}
Kazanç: {İmplant avı~Koruma~Hafıza satışı~Su}
Kural: {Çocuğa dokunma~Borç üç gün~Şirkete satmak ölüm}
İstek: {Savaş~Sağlık kliniği~Bölgenin elektriği}
Sır*: {Bir şirket besliyor~Lider yapay zekâ~Hepsi aynı kişinin kopyası}
# program|💻|Ağ programı (daemon)|eye
Ad: {Uyku.exe~Kırlangıç~KIZILDERİN~Dul-{n:2-9}~Son Yama}
Tür!: Saldırı|Gizlilik|Kontrol|Yapay zekâ
Etki: {Göz kapaklarını kilitler~Asansörü davet eder~Anıyı kopyalar~Krom kolu düşmana çevirir}
Yazan: {ad}; imzası {şiir~emoji~çocuk çizimi}
Buz: {n:2-9}. seviyeye kadar
Risk: Beyin sıcaklığı +{n:1-4}°, {burun kanar~{n:2-9} saniye gitmiş olursun}
Fiyat: {n:500-9000} eddie|Takas: bir sır
Sır*: {Program konuşmaya başladı~Her kullanım şirkete bir dosya yolluyor}
@pickmeup
# kahraman|⭐|Kahraman çağır|star
Ad: {ad}
Yıldız!: ★|★★|★★★|★★★★|★★★★★
Sınıf: {Çırak~Yarım~Kıdemli~Bükülmez} {savaşçı~okçu~büyücü~kalkancı~hırsız~şifacı}
Statlar: Güç {n:8-20} · Zekâ {n:8-20} · Dayanıklılık {n:8-20} · Çeviklik {n:8-20}
Beceriler+2: “{Ayı Kavrayışı~Yılmaz~Sahte Ölüm~Çelik Diş}” Sv. {n:1-4}|“{Keskin Kulak~Tuzak Sezgisi~Yalnız Fener}” Sv. {n:1-3}|“{Küçük Dua~Kanlı İnat}” Sv. 1
Geldiği yer: {Yanmış köy~Donmuş liman~Kumdan imparatorluk~Su altı manastırı~Bizimkine benzeyen bir şehir}
Tepki: {Bağırarak kaçmaya çalışıyor~“Kaçıncı kat?” diye soruyor~Uyuyor~Kılıcını bulmadan konuşmuyor}
Moral: {n:10-95}/100; {evine mektup yazıyor~çiçek arıyor~ağlıyor~şarkı söylüyor}
Gizli*: {Bir yıldız fazla saklıyor~Önceki efendisinin anısı~{n:10-40}. katta asıl gücü}
# kat|🗼|Kule katı|tower
Ad: {n:1-99}. Kat: {Çürüyen Bağ~Sessiz Pazar~Islak Kale~Beyaz Koridor~Son Kervan}
Görev!: Hayatta kal|Koru|Yok et|Kaç|Keşfet
Süre: {n:15-120} dakika, {n:3-7} dalga
Arazi: {Tarla~Köprü~Kasaba~Mağara~Kar~Gemi}; {sis~gece~ateş~yağmur}
Düşman: {n:10-90} {goblin~kemik asker~yosun dev~karanlık köpek}; {geriden okçu~gizli komutan}
Özel koşul: {Ölen düşman kalkar~Fısıldayan herkes yavaşlar~Yalnız kahraman iki kat~Bir sivil öldükçe dalga artar}
Ödül: {Altın {n:200-3000}~Güçlendirme taşı~Beceri kitabı~Mücevher {n:5-50}}
Kayıp riski: {n:10-80}%
Gizli hedef*: {Sancağı alma~Komutanı bağışlama~Kimseyi kaybetmeden bitirme} → {★ artışı~özel eşya}
# patronkat|🐉|Kat patronu|skull
Ad: {Çivi Yüzlü~Kambur~Üçüncü~Gülümseyen} {Şövalye~Dev~Kraliçe~Kurt} {Morva~Zelk~Oruk}
Kat!: 5|10|20|30|50
Boy: {n:3-12} metre
Davranış: {En zayıfı seçer~Konuşan ilk kişiye~İyileşeni önce~Gözü kapalı}
Evreler+2: Yarım canda {zırhı açılır~iki olur}|Son %10: {alanı kapatır~yalvarır}|Her ölüde {n:5-20}% hızlanır
Zayıflık: {Sırtındaki çivi~Ateş~Eski ismi~Ritim}
Strateji notu: “{Ben dayanacağım, siz sol ayağı.~Kaçmayın, ona bakmayın.~Üç vuruştan sonra yat.}” — duvardaki yazı
Ödül: {Patron çekirdeği~★★★ eşya~Kadim beceri kitabı}
Sır*: {Eskiden bir kahramandı~Bir sonraki katı açmıyor, koruyor}
# tesis|🏠|Lobi tesisi|anvil
Ad: {Demirhane~Eğitim alanı~Anıt~Yemekhane~Çatlak kapısı~Kütüphane~Sera~Banyo} Sv. {n:1-5}
Durum!: Yeni|Bozuk|Yükseltme hazır|Perili
Sorumlu: {ad}, {huysuz~hep uyuyan~eski ★★★ kahraman}
İşlevi: {Moral +{n:2-9}~Eşya güçlendirme %{n:10-60}~Beceri çalışması~Yaraların {n:1-3} günde iyileşmesi}
Bedel: Altın {n:100-2000}, {odun~taş~mücevher}
Dram: {İki kahraman aynı yatağı istiyor~Birisi gece çalışırken görülmüş~Duvara isimler yazılıyor}
Sır*: {Altında ikinci bir sentez odası~Efendi burayı göremiyor}
@dogu,martialpeak,tdg,apotheosis,magicemperor
# yontem|📜|Teknik / yöntem|scroll
Ad: {Dokuz~Boş~Kızıl~Sessiz~Tersine~Bin~Ezelî~Yıldızsız} {Ejder~Ay~Nehir~Kazan~Yaprak~Dağ~Kemik~Çan} {Yöntemi~Avucu~Kılıcı~Adımları~Nefesi~Mührü}
Tür!: Yetişim|Kılıç|Yumruk / avuç|Hareket|Ruh|Savunma
Derece: {Ölümlü~Sarı~Derin~Yer~Gök~Kadim} derece, {alt~orta~üst} kalite
Niteliği: {Ateş~Su~Metal~Ahşap~Toprak~Yin~Yang~Uzay~Zaman~Yıldırım}
Katmanlar+3: {n:1-2}. katman: {nefes uzar~bakır ten~hızlı iyileşme}|{n:3-5}. katman: {gölge ayrılır~qi görünmez~sesi keser}|Son katman: {gök gürler~ölümlü beden dökülür~bir dağ eğilir}|Gizli katman: {yalnızca ağlarken~iki kişiyle}
Bedel: {Saç beyazlar~Evlilik yasağı~Bedeni soğur~Bir duygu uçar}|Bedel yok; ama {n:20-300} yıl ister
Kaynağı: {Yarım taş tablet~Ölü bir bilgenin rüyası~Kazanın içi~Şeytan ruhunun hafızası}
Kıskanan: {ad}, {tarikat varisi~yaşlı~eski sahip}
Sır*: {Son cildi düşmanda~Çalışanı yazarın bedenine hazırlıyor~Sahtesi bilerek dağıtıldı}
# hap|💊|Hap / iksir|flask
Ad: {Üç Nefes~Kırık Meridyen~Uyuyan Ejder~Temiz Kemik~Yarım Ay~Sıcak Kar~Dokuz Dönüş} Hapı
Sınıf!: 1. sınıf|3. sınıf|5. sınıf|7. sınıf|9. sınıf
Etki: {Darboğazı %{n:20-70} ihtimalle aşırır~{n:2-10} yıllık qi verir~Kırık meridyeni onarır~Ruhu yıkar~Bir saatliğine iki alem yükseltir}
Yan etki: {{n:1-7} gün uyku~Dil uyuşması~Kontrolsüz gülme~Kötü rüya~Yok (kusursuz)}
Malzemeler+3: {n:100-1000} yıllık {ginseng~kar lotusu~ejder otu}|{Buz yılanı~Alev maymunu} çekirdeği|{Ruh~Ay} çiyi|Bir damla {usta~düşman} kanı|Kızıl kum
Ocak: {n:3-81} saat; {dolunay~mavi ateş~sessizlik}
Desen: {n:0-9} desenli, {altın~soluk~mor} bulut
Değer: {n:20-9000} ruh taşı
Sır*: {Zehir, yavaş~Ustanın adını taşır; izlenir~İki kez içen deliriyor}
# hazine|🏺|Ruh hazinesi|chest
Ad: {Ağlayan~Islak~Sağır~Küflü~Göğsüz~Uykucu} {Kazan~Çan~Kılıç~Ayna~Yelpaze~Yüzük~Sancak~Pagoda}
Sınıf!: Ölümlü|Ruh|Derin|Gök|Kadim
Güç: {Darbeyi yutar, üçte birini geri verir~Küçük bir oda açar~{n:3-30} kılıca bölünür~Yalanları çınlatır~Bir ölüyü bir saat ayakta tutar}
Kan bağı: {Kan damlası~Ölümcül yara~Üç yıllık sohbet} ister
Ruhu: {Yaşlı bir kadın~Küstah bir çocuk~Uyuyan bir canavar~Yok}
Kusur: {Çatlak: günde {n:1-3} kez~Sahibini azarlar~Fırtına çeker}
Sahibi: {ad}, {sahte olduğunu sanıyor~satmak istiyor~yüz yıl önce öldü}
Sır*: {Mühürlü bir şeytanın hapishanesi~İkizi düşmanda~Kendi dünyası var}
# gizlialem|🌌|Gizli alem|orb
Ad: {Buruşuk~Yıldızsız~Ters~Uyuyan~Yemyeşil} {Bahçe~Savaş Alanı~Saray~Deniz~Mezar} Alemi
Açılış!: Bir kez|On yılda bir|Yüz yılda bir|Rastgele
Sınır: {n:2-9}. basamağın altındakiler girebilir; {n:3-30} gün açık
Katılanlar: {n:40-900} genç; {üç büyük tarikat~bir hanedan~kaçak bir şeytan yolcusu}
Tehlikeler+3: {Kan sisleri~Qi girdabı}|{n:20-80} {kemik asker~taş bekçi}|Ödül karşılığı dostunu bırakma sınavı|Kendi gölgen|{Ejder~Balina} leşi
Hazine: {Miras yeşimi~Kanuni kaynak~{n:1-3} kadim hap~Sahipsiz kılıç}
Miras testi: {Kalp~Beden~Anlayış~Merhamet}
Yarışan dahi: {ad}, {soylu varis~saf köy çocuğu~seni öldürmeye yeminli}
Sır*: Alem {kapanmıyor, yutuyor~hâlâ yaşayan birinin zihni~üst diyarın tuzağı}
# tarikat|⛩️|Tarikat / aile|tower
Ad: {Yanık Çam~Sessiz Çan~Altın Kazan~Beyaz Ejder~Kara Pirinç~Üç Bulut} {Tarikatı~Sarayı~Ailesi~Mabedi~Salonu}
Yol!: Doğru|Şeytani|Tarafsız|Gizli
Güç: {n:50-9000} mürit; en güçlüsü {bir dahi~{n:200-900} yaşında~uyuyor}
Önder: {ad}, {adil~kibirli~hasta~yüzünü göstermez}
Sınav: {n:100-9000} basamak|Ruh taşına el koy|Bir yalan söyle|Süpürgeyi {n:3-9} gün bırakma
Dış / iç mürit: Dış müritler {süpürür~aç kalır~birbirini yer}; iç müritler {haplar~uçan kılıç}
Ünlü: {Hap~Dizilim~Kılıç~Canavar~Şarap} ustalığı
Düşman: {Komşu tarikat~Saray~Kendi yaşlısı}
Sır*: {Dağın altında mühürlü bir şeytan~Önder ölü, kukla yönetiyor~Dış müritler yakıt olarak kullanılıyor}
# dahi|🐉|Genç usta / dahi|crown
Ad: {ad}
Köken!: Tarikat varisi|Soylu aile|Saray|Şeytani yol|Sokaktan
Övünç: “{Ailem üç şehrin sahibi!~Bu ilaçı çocukken içtim.~Sen hangi dağın çöpüsün?~Seni ölümünle tanıştırayım.}”
Gücü: {Kan soyu~Kılıç kalbi~Doğuştan ruh~Çok pahalı hazineler}; asıl gücü {düşük~gizli~üst aleme yakın}
Yanındakiler: {Bir~İki} gizli muhafız, {dalkavuklar~suskun bir hizmetçi}
Hazineleri+2: {Hayat kurtaran yeşim~Uçan kılıç~Ustasının mührü}|{Yasak hap~Ruh canavarı}|{Zırhlı cübbe~Dizilim}
Derdi: {Nişanı bozuldu~Kardeşi varis seçildi~Sana yenilip küçüldü}
İntikam ölçeği: {O an~Müzayedede~Üç yıl sonra~Dedesi ile birlikte}
Sır*: {Aslında iyi biri~Babası {şeytani yolcu~düşman}~Bir ruh tarafından yönetiliyor}
@martialpeak
# kucukdunya|🌍|Küçük dünya|planet
Ad: {Yeşim~Boş~Islak~Küçük Güneş~Kırık} Diyar
Seviye!: Alt|Orta|Yıldız alanı|Mağara cenneti
Boyut: {n:80-9000} li; {gökte iki güneş~hiç gece yok~deniz üstte}
Kanunlar: Uzay {zayıf~kopuk}, {Yin~Yang~Zaman} baskın; {Saint~İmparator~Açık Gök} altı serbest
Halk: {Canavar ırkı~Şeytan ırkı~İnsan köleler~Taş ruhlar}
Kaynak: {Kaynak kristali~Dao ağacı~Mürekkep arındıran ışık~Beden suyu}
Tehdit: Mürekkep yozlaşması %{n:2-70}|Yukarı dünyadan sömürgeci|İçine çöküyor
Kapı: {n:3-90} günde bir, {kan~kristal~şarkı} ister
Sır*: {Bir ustanın bedenindeki evren~Sahibi sizi içeride tutacak}
@tdg
# seytanruhu|🐾|Şeytan ruhu|paw
Ad: {Sis~Ay~Demir~Gölge~Kar~Alev~Yankı~Cam} {Kurdu~Tilkisi~Boğası~Baykuşu~Panteri~Yılanı~Pandası~Geyiği}
Derece!: Bronz|Gümüş|Altın|Siyah Altın|Efsane
Nitelik: {Şimşek~Kar~Gölge~Işık~Rüzgâr~Alev~Zaman}
Büyüme: {Sıradan~İyi~Üstün~Olağanüstü~Tanrı} seviye
Yetenek+2: {Gölgeye geçiş~{n:2-6} kopya~Çığlık ile felç}|{Pençe zırhı~Yıldız akıtma~Hafıza koklama}|{Ağır bedenli~Uyku nefesi}
Birleşince: {Kulak~Boynuz~Kuyruk~Pul} çıkar; sahibi {acımasız~oyunbaz~sessiz} olur
Kimde / nerede: {Müzayede~Dağ ini~Aile kasası~{ad} taşıyor}
Yakalama: {Altın taş~Bir yarış~Şarkı~Aynı nitelikte ruh}
Sır*: {Eski bir insan ruhu~Evrilirse tanrı büyümesine çıkar}
# yazit|✒️|Yazıt deseni|star
Ad: {Islak Alev~Kırık Kafes~Buz Kuşu~Dönen Çan~Son Duvar} Yazıtı
Derece!: Bronz|Gümüş|Altın|Siyah Altın
Etki: {n:3-60} metre {patlama~kalkan~karanlık~kör edici ışık~sahte ordu}
Malzeme: {Kan mürekkebi~Ruh tozu~Boynuz} ve {n:2-9} çizgi
Çizme: {Tek nefeste~Gece yarısı~İki elle}; hata olursa {yazan donar~parmak yanar}
Değer: {n:200-90000} şeytan ruhu taşı
Bilen: {ad}, yazıt ustası; {sarhoş~öğrencisi yok~kopyasını satıyor}
Sır*: {Eksik: gerçeği duvarda kazılı~Ters çizilince geri çağırıyor}
@apotheosis
# bedenates|🔥|Beden silahı / ateş tohumu|flame
Ad: {Soluk Güneş~Kara Kazan~Mor Ejder~Dokuz Köz~Kırmızı Çivi}
Tür!: Ateş tohumu|Beden katmanı|Silah kalıbı
Etki: {Kemik tınlar, darbe geri döner~Ten {bakır~altın}~{n:1-9}. organ arınır~Uçan bıçak sayısı +{n:1-4}}
Arınma: {n:3-30} gün {kazanın içinde~lavda~yumruk altında}; acı {n:6-10}/10
Malzeme: {Ejder pulu~Kadim demir~Düşmanın kanı~Ateş çekirdeği}
Risk: {Kol taşlaşır~{n:1-3} yıl ömür~Kızıl öfke}
Bekçi: {Ateş ruhu~Yaşlı köle~Lav yılanı}
Sır*: {İlk sahibi hâlâ içinde~Tamamlanınca sahibi bir “silah” olarak aranır}
@magicemperor
# anlasma|🩸|Şeytani teknik / plan|moon
Ad: {Kan Beşiği~Üç Kelime~Yalan Orman~Gülen Kâhya~Ters Nikâh}
Tür!: Teknik|Plan|Anlaşma|Dizilim
Öz: {Düşman ailesini kendi kılıcıyla düşür~Kan bebeği ile iz sür~Hap satışını yarışmaya çevir~Üç dost, üç düşman yarat}
Adımlar+3: {Sahte hasta~Sahte hazine} duyur|{Kumarhane~Müzayede} sahibini borçlandır|Yaşlıyı {öfkelendir~öv}|{n:2-6} gün sus|Haydutlara yanlış harita|Kendi ölümünü sahnele
Bedel: {Bir müttefik~{n:1-5} yıl ömür~Genç hanımın güveni}
Kurban: {yer} valisi|Yedi aileden biri|{ad}
Şüphelenen: {ad}; {sadık kâhya~dizilimci~saray hekimi}
Sır*: Planın içinde {ikinci bir plan~ihanet~bir şeytan imparatorunun izi} var
# yediaile|🏰|Soylu ev|crown
Ad: {Yedinci~Saklı~Kızıl~Mor} {Bulut~İğne~Ejder~Orkide} Evi
Konum!: Büyük ev|Düşmüş ev|Sınır evi
Baş: {ad}, {hasta~gaddar~kumarbaz}
Varisler+2: {ad}: {dahi ama kibirli~kılıç tutamaz}|{ad}: {merhametli, saf~gizlice şeytan yolunda}|{ad}: {evlatlık}
Geliri: {Hap~Demir~Kervan~Bilgi}
Düşman: {Üç ev birden~Saray~Kâhyası}
Hazine: {Dizilim diski~Kan yeşimi~Kadim kılıç}
Sır*: {Ev {n:2-9} ay içinde yok edilecek~Altında şeytan mezarı~Baş çoktan değiştirildi}
@klasik
# zindan|🏚️|Zindan|tower
Ad: {Islak~Yedi Çanlı~Kırık~Uyuyan~Kör} {Mahzen~Kule~Tapınak~Maden~Kripta}
Tür!: Mezar|Kale|Mağara|Büyücü kulesi|Tapınak
Kuran: {Unutulmuş bir kral~Deli büyücü~Cüce loncası~Ay rahipleri}; {n:100-900} yıl önce
Giriş: {Şelale ardında~Kuyunun dibi~Ağaç kovuğu~Yalan söyleyince açılan kapı}
Odalar+4: {Sözünü tutan heykel~Yankı odası~Boş taht}|Zemini {cam~su~saç} olan salon|Yemek dolu ama kimsesiz sofra|{n:3-9} kol; biri doğru|Aynada kendi yaşlı hâlin|Kilitli {şarkı~bahçe}
Tuzak: {Düşen tavan~Yalan soran yüz~Uyku sporu~Ters yerçekimi}
Bekçi: {Kör minotor~Yorgun vampir~Golem çocuk~İskelet koro}
Hazine: {Dilek hakkı olmayan lamba~Krallık mührü~Konuşan kılıç~Kayıp bir isim}
Sır*: {Zindan canlı~Hazine bir mahkûm~İlk giren sizsiniz sanıyorlar; değilsiniz}
# canavar|🐲|Canavar|skull
Ad: {Küllü~Dikişli~Kraliçe~Yosun~Cam} {Ejder~Grifon~Trol~Bazilisk~Kurt~Hortlak}
Tehdit!: Kolay|Orta|Zor|Ölümcül
Görünüş: {Altı bacaklı~Aynalı tüylü~Boynuzları çiçekli~Gözleri yok}; {n:2-14} metre
Av tarzı: {Pusu~Taklit ses~Sürü~Sadece yalnızı~Rüyada}
Güç: {Donduran nefes~Sesle taş~Gölge yutma~Zehirli tüy}
Zayıflık: {Gümüş~Müzik~Gün ışığı~Doğru ismi~Tuz}
İni: {yer} yakınında, {n:2-9} kemik yığını
Ganimet: {Pul zırh~Yumurta~Sihirli bez~Kayıp yüzük}
Sır*: {Bir büyüden dönüşmüş kişi~Yavrusunu arıyor~Köy onu besliyor}
# tanri|⛪|Tanrı / kült|sun
Ad: {Solan~Üç Yüzlü~Gülen~Kapı~Tuz~Son} {Anne~Bekçi~Yargıç~Ozan~Çocuk}
Alan!: Ölüm|Doğa|Şans|Savaş|Bilgi|Deniz
Sembol: {Kırık çan~Ters kadeh~Anahtarlı el~Islak mum}
Öğreti: “{Verdiğin döner.~Kapıyı çal, cevap bekleme.~Borç, duadır.}”
Ayin: {Dolunayda~Her yedi günde} {tuz dökülür~isimler yakılır~gülünür}
Rahip: {ad}; {inançsız~sağır~dünkü hırsız}
Lütuf: {Bir kez ölümden dönme~Yalan sezme~Kısa süre uçma}
Lanet: {Gölgesiz kalma~Geç uyanma~Her kapının kilitlenmesi}
Sır*: {Tanrı öldü; kült biliyor~Eski bir kahraman~Hapsedilmiş}
@karanlik
# lanetli|🕯️|Lanet|moon
Ad: {Üçüncü Çan~Islak Gelin~Boş Beşik~Kan Borcu~Sağır Kuyu} Laneti
Kaynak!: Cadı|Tanrı|Ölü|Eşya|Kan bağı
Belirti: {Gölgesi geç gelir~Tırnak altında toprak~Süt ekşir~İsmi unutulur}
Evreler+3: {n:1-3}. gece: {fısıltı~soğuk}|{n:4-6}. gece: {ayak izleri~ölü akraba}|Son gece: {yerine biri geçer~kapı içten açılır}|Öğle: {her ayna buğulanır}
Kurban: {ad}; {masum~hak etmiş~kendi istemiş}
Kırma: {Mezarı bulup~Borcu ödeyip~Adını geri verip} {gün doğmadan~susarak}
Bedel: {Bir anı~Bir yıl~Bir başkasının uykusu}
Sır*: {Laneti kurban başlattı~Kırılınca sahibine geçer}
# sozlesme|🗡️|Canavar sözleşmesi|paw
Ad: {Değirmen~Kuyu~Kilise~Bataklık~Darağacı} Sözleşmesi
Canavar!: Hayalet|Vampir|Kurtadam|Ölü yiyen|Cadı|Bilinmiyor
İşveren: {ad}, {muhtar~rahip~dul~cellat}; {yalan~korku~acele} içinde
Kurbanlar: {n:2-13}; hepsi {aynı sokaktan~gelinlikle~çocuk}
İzler+3: {Kanda~Tozda} {toynak~el} izi|Kapı {içeriden} kırılmış|Köpekler susmuş|Saat {n:2-4}'te çan|Yosun kokusu
Ödeme: {n:20-300} gümüş; {yarısı yok~yüzük~bir gece konaklama}
Gerçek*: Canavar {işveren~kurban~yalnızca bir çocuk}; köy {suskun~suçlu}
Seçim: {Öldür~Kurtar~Sustur}; {üçü de~hiçbiri} temiz değil
# tarikatkara|🕳️|Kara kült|eye
Ad: {Kör Koro~Dikişçiler~Süt Dişi~Soluk Ekmek~Alt Kapı}
Boyut!: Köy|Şehir|Krallık
Taptıkları: {Uyuyan~Adı silinen~Çok dişli} bir şey
İşaret: {Sol elde ip~Tebeşir göz~Tuz çizgisi}
Üyeler+2: {ad}: {değirmenci~hekim~kontes}|{ad}: {çocuk~çan bekçisi}|{ad}: {yeni katıldı, kaçmak istiyor}
Plan: {Dolunaya~Doğuma~Hasada} {n:2-9} gün; {kapı~isim~kalp} gerek
Zayıflık: {İçlerinden biri şüphede~Kutsal su değil, kahkaha~Gün ışığı}
Sır*: {Taptıkları şey onları istemiyor~Kralın annesi kurucu}
@bilimkurgu
# gezegenbk|🪐|Gezegen|planet
Ad: {Kepler~Orun~Tessa~Vharn~Mora}-{n:2-999}
Tür!: Orman|Çöl|Okyanus|Buz|Şehir|Ölü
Atmosfer: {Solunabilir ama uyutuyor~Zehirli~İnce~Metal tozu}; yerçekimi {n:30-220}%
Yaşam: {Ses ile konuşan mantarlar~Yürüyen mercan~Hiç yok; ışıklar var~Dev sakin böcekler}
Yerleşim: {Maden kolonisi~Korsan limanı~Araştırma üssü~Düşmüş gemi}, {n:0-9000} kişi
Kaynak: {Sıvı zaman kristali~Yakıt buzu~Şifa yosunu~Antik devre}
Sorun: {Sinyal {n:20-90} yıldır aynı mesajı veriyor~Madenciler uyanmıyor~İki uydu çarpışacak}
İlk izlenim: {Gökte kırık halka~Yere yağan cam~Ayak izinizi takip eden ışık}
Sır*: {Gezegen düşünüyor~Siz buradan daha önce geçtiniz~Yapay: içi boş}
# gemibk|🚀|Uzay gemisi|compass
Ad: “{Sabırlı~Üçüncü~Gülmez~Son Çay} {Martı~Vergi~Dul~Yıldız}”
Sınıf!: Kargo|Savaş|Keşif|Koloni|Korsan
Kaptan: {ad}; {iflasta~android~hiç uyumayan}
Mürettebat: {n:3-400}; {yarısı uykuda~grevde~yarısı kopya}
Sistemler+3: {Atlama motoru: {n:1-5} kez~Pelerin alanı}|{Konuşkan yapay zekâ~Yalan söyleyen harita}|{n:2-9} top|Serada {domates~şarkılı ot}|Kilitli güverte {n:3-9}
Arıza: {Yerçekimi saatte bir kapanıyor~Kahve makinesi acil durum çalıyor~Su geri akıyor}
Yük: {Kaçak tıp~Dondurulmuş senatör~Tohum~Boş olması gereken tabutlar}
Sır*: {Kaptan gemi~Gemi {n:10-90} yıl önce battı sayılıyor}
# uzayli|👽|Uzaylı türü|eye
Ad: {Ossari~Veltun~Mimra~Kethu~Sool}
Tutum!: Dost|Tüccar|Düşman|Bilinmiyor
Görünüş: {Cam kemikli~Üç sesli~Su dolu zırhlı~Kanatsız kuş~Duman}; {n:30-400} cm
İletişim: {Koku~Dokunma~Yanıp sönme~Yalnızca soru ile}
Kültür: {Hediye borçtur~İsimler satılır~Ölüler oy kullanır~Yalan sanat sayılır}
Güç: {Kısa süre geleceği~Metali yeme~Uyku paylaşma}
Yanlış anlaşılan: {Gülümsemek savaş ilanı~El sıkışmak evlilik~Susmak onay}
İster: {Müzik~Tuz~Bir gezegen~Sizin kaptan}
Sır*: {İnsanların atası~Türün son üyesi~Hepsi tek bilinç}
`;
