// Words of the home pages and the list overviews.
// The three answers are real ones from the app, recorded on a phone in December 2026.
const ANSWERS = [[2408820, 1245560, 2918500], [305620, 706020, 2254990], [370910, 865610, 770390]];

export const HOME = {
  en: {
    title: 'GameSeek: find your next PC game in one sentence', og: '/assets/og.png',
    desc: 'Say what you feel like playing and get PC and Mac games that fit, with a reason for each, the price in your country and a check against your PC. Free for Android.',
    h1: 'Say what you feel like playing. Get games that fit.',
    sub: 'GameSeek turns one sentence into a short list of PC and Mac games, tells you why each one fits and shows what it costs in your country.',
    note: 'Free Android app with ads. You start with 5 searches, then get one back every hour.',
    hero: {src: '/assets/app-answer.webp', w: 600, h: 1367, alt: 'GameSeek on a phone: the question "cozy co-op game to play with my partner" and the first answers, Luma Island and Roots of Pacha'},
    askH2: 'Three questions, three real answers', askLead: 'We typed these into the app. Nobody has to know a genre name or tick thirty boxes.',
    answers: [['cozy co-op game to play with my partner', 0], ['a lonely snowy survival game', 1], ['a rainy detective story I can finish in one weekend', 2]].map(([q, i]) => ({q, games: ANSWERS[i]})),
    freeH2: 'Paid games that are free today', freeLead: 'Epic Games, GOG and Steam give away full games, usually for a few days. The app and this site show which ones, and until when.', freeLink: 'All free PC games right now',
    rows: [
      {shot: {src: '/assets/app-prices.webp', w: 600, h: 929, alt: 'Answers in GameSeek with the sale price of The Long Dark and Fade to Silence'}, h: 'The price and your PC are part of the answer', p: 'Every suggestion shows its current Steam price and discount for your country. Pick your graphics card, processor and memory once, and one switch hides the games that ask for more.'},
      {shot: {src: '/assets/app-free.webp', w: 600, h: 1045, alt: 'The Explore screen in GameSeek with the section Free to keep right now'}, h: 'Free games and discounts in one place', p: 'The Explore screen starts with the paid games you can keep for free today and goes on with the biggest discounts. On a game\'s page you also see other stores, where we know their price. (Picture from December 2026.)'},
    ],
    playH2: 'Four friends, no idea what to play?', playLead: 'Open a room in the browser, send the link and let everybody add games. The wheel picks one that fits the whole group. No app and no account needed.', playLink: 'Open a room',
    listsH2: 'Lists we wrote for this site', listsLead: 'One reason per game, normal prices and real requirements, so you can decide without opening ten tabs.', allLists: 'All lists',
    lists: ['games-for-low-end-pc', 'co-op-games-under-10-dollars', 'couch-co-op-games-for-two', 'short-games-to-finish-in-one-evening', 'stardew-valley', 'hades', 'skyrim', 'phasmophobia'],
    faqH2: 'Questions',
    faq: [['What does GameSeek cost?', 'The app is free and shows ads. You start with five AI searches. After that you can hold two and get one back every hour, or earn more by watching a short ad. GameSeek Pro is optional and removes the ads and the limit.'],
      ['Is there an iPhone version?', 'Not yet. The app is for Android only at the moment. On an iPhone or a computer you can use the lists, the free games page and the game wheel on this website.'],
      ['Where do the suggestions come from?', 'From a catalogue of more than 10,000 PC and Mac games on Steam. An AI chooses from it and explains its choice. It can be wrong about a detail, so have a look at the trailer and the store page before you buy.'],
      ['How does it know if my PC can run a game?', 'You choose your graphics card, processor and memory from a list. The app compares them with the minimum requirements on Steam. That is a good guide, but not a promise about frame rates.'],
      ['Which languages does it speak?', 'The app itself is available in 15 languages, and the AI answers in the language of your question.']],
    hubTitle: 'PC game lists: similar games, co-op, low-end PCs and more | GameSeek', hubDesc: 'Hand-written lists of PC games: games like your favourite, co-op for two or for eight, games for weak computers and small budgets. Each game with one clear reason.',
    hubH1: 'Find a PC game by what you like', hubIntro: 'Every list here is short on purpose. Each game has one reason for being on it, its normal price and its real requirements from Steam.', likeH2: 'Games like…', hubAsk: 'something like Hades but slower and cheaper',
  },
  tr: {
    title: 'GameSeek: tek cümleyle sıradaki oyununu bul', og: '/assets/og-tr.png',
    desc: 'Ne oynamak istediğini yaz, sana uyan PC ve Mac oyunlarını nedeniyle, Türkiye fiyatıyla ve bilgisayarına uygunluğuyla gör. Android\'de ücretsiz.',
    h1: 'Ne oynamak istediğini yaz, sana uyan oyunu bul.',
    sub: 'GameSeek tek bir cümleden sana uygun PC ve Mac oyunlarını bulur, neden uyduğunu anlatır ve Türkiye fiyatını gösterir.',
    note: 'Ücretsiz Android uygulaması, reklam içerir. 5 arama hakkıyla başlarsın, sonra her saat bir hak geri gelir.',
    hero: {src: '/assets/app-tr-price.webp', w: 600, h: 1190, alt: 'GameSeek\'te Dead Cells sayfası: Steam fiyatı, indirim ve diğer mağazaların fiyatları'},
    askH2: 'Üç soru, üç gerçek cevap', askLead: 'Bunları uygulamaya biz yazdık. İngilizce sormuştuk, burada çevirisini görüyorsun. Sen Türkçe sorarsan cevap da Türkçe gelir.',
    answers: [['sevgilimle oynayacağım sıcacık bir co-op oyunu', 0], ['karlar içinde tek başına hayatta kalma oyunu', 1], ['bir hafta sonunda bitecek, yağmurlu bir dedektif hikâyesi', 2]].map(([q, i]) => ({q, games: ANSWERS[i]})),
    freeH2: 'Bugün ücretsiz olan paralı oyunlar', freeLead: 'Epic Games, GOG ve Steam zaman zaman tam oyunları birkaç günlüğüne ücretsiz veriyor. Hangileri olduğunu ve ne zaman biteceğini hem uygulamada hem burada görebilirsin.', freeLink: 'Şu an ücretsiz olan bütün oyunlar',
    rows: [
      {shot: {src: '/assets/app-tr-pc.webp', w: 600, h: 1086, alt: 'GameSeek\'te filtreler: platform, fiyat aralığı, tür ve PC\'mde çalışabilir seçeneği'}, h: 'Bilgisayarının kaldıracağı oyunlar', p: 'Ekran kartını, işlemcini ve belleğini bir kez seç. Sonra tek bir düğme, bilgisayarına ağır gelecek oyunları gizlesin.'},
      {shot: {src: '/assets/app-tr-free.webp', w: 600, h: 481, alt: 'GameSeek\'te Şu an ücretsiz bölümü'}, h: 'Ücretsiz oyunlar ve fiyatlar tek yerde', p: 'Her öneride Steam\'in Türkiye fiyatı ve indirimi yazar. Oyun sayfasında, fiyatını bildiğimiz diğer mağazalar da görünür. (Görsel Aralık 2026\'dan.)'},
    ],
    playH2: 'Arkadaşlarla ne oynayacağınıza karar veremiyor musunuz?', playLead: 'Tarayıcıda bir oda aç, bağlantıyı gönder, herkes oyun eklesin. Çark hepinize uyan bir oyunu seçsin. Uygulama da hesap da gerekmiyor. Oda sayfası şimdilik İngilizce.', playLink: 'Oda aç',
    listsH2: 'Bu site için yazdığımız listeler', listsLead: 'Her oyun için tek bir neden, Türkiye fiyatı, sistem bilgisi ve Türkçe desteği. On sekme açmadan karar ver.', allLists: 'Bütün listeler',
    lists: ['dusuk-sistem-oyunlari', 'turkce-destekli-hikayeli-oyunlar', 'turkce-destekli-arkadasla-oynanan-oyunlar', 'sevgiliyle-oynanacak-oyunlar', '5-dolar-alti-oyunlar', 'gta-5', 'stardew-valley', 'mount-and-blade-2-bannerlord'],
    faqH2: 'Sorular',
    faq: [['GameSeek ücretli mi?', 'Uygulama ücretsiz ve reklam gösteriyor. Beş yapay zekâ aramasıyla başlıyorsun. Sonrasında en fazla iki hakkın oluyor ve her saat biri geri geliyor. Kısa bir reklam izleyerek de hak kazanabilirsin. GameSeek Pro isteğe bağlı, reklamları ve sınırı kaldırıyor.'],
      ['iPhone sürümü var mı?', 'Henüz yok. Uygulama şimdilik yalnızca Android\'de. iPhone\'da ya da bilgisayarda bu sitedeki listeleri, ücretsiz oyunlar sayfasını ve oyun çarkını kullanabilirsin.'],
      ['Öneriler nereden geliyor?', 'Steam\'deki 10.000\'den fazla PC ve Mac oyununun bulunduğu bir katalogdan. Yapay zekâ bu katalogdan seçiyor ve nedenini anlatıyor. Ayrıntılarda yanılabilir, satın almadan önce fragmana ve mağaza sayfasına bak.'],
      ['Bilgisayarımın kaldırıp kaldırmayacağını nasıl biliyor?', 'Ekran kartını, işlemcini ve belleğini listeden seçiyorsun. Uygulama bunları Steam\'deki en düşük sistem gereksinimleriyle karşılaştırıyor. İyi bir yol göstericidir, ama kare hızı sözü vermez.'],
      ['Türkçe kullanabiliyor muyum?', 'Evet. Uygulamanın arayüzü Türkçe ve sorularını Türkçe yazabilirsin. Toplam 15 dil var.']],
    hubTitle: 'PC oyun listeleri: benzer oyunlar, co-op, düşük sistem | GameSeek', hubDesc: 'Elle yazılmış PC oyun listeleri: sevdiğin oyunun benzerleri, arkadaşlarla oynanacaklar, düşük sistem ve Türkçe destekli oyunlar. Her oyunun bir nedeni var.',
    hubH1: 'Sevdiğine göre PC oyunu bul', hubIntro: 'Listeler bilerek kısa. Her oyunun listede olmasının bir nedeni var, yanında da Türkiye fiyatı, sistem bilgisi ve Türkçe desteği yazıyor.', likeH2: 'Şuna benzer oyunlar', hubAsk: 'Hades gibi ama daha sakin ve daha ucuz bir oyun',
  },
};

export const GROUPS = {
  en: [['For your PC and your budget', ['games-for-low-end-pc', 'games-for-2-gb-ram', 'open-world-games-for-low-end-pc', 'horror-games-for-low-end-pc', 'shooters-for-low-end-pc', 'strategy-games-for-low-end-pc', 'story-games-for-low-end-pc', 'pc-games-under-5-dollars', 'best-free-games-on-steam', 'good-games-for-mac', 'good-games-for-steam-deck']],
    ['With other people', ['co-op-games-under-10-dollars', 'couch-co-op-games-for-two', 'online-co-op-games-for-two', 'funny-co-op-games-for-friends', 'co-op-survival-games', 'party-games-for-four-players-on-one-pc', 'pc-games-for-6-or-more-players']],
    ['By mood and time', ['cozy-games-on-steam', 'short-games-to-finish-in-one-evening', 'pc-games-for-people-who-never-play', 'roguelikes-for-beginners', 'detective-games-on-pc', 'city-building-games']]],
  tr: [['Bilgisayarına ve bütçene göre', ['dusuk-sistem-oyunlari', '2-gb-ram-oyunlari', 'dusuk-sistem-acik-dunya-oyunlari', 'dusuk-sistem-korku-oyunlari', '5-dolar-alti-oyunlar', 'steam-ucretsiz-oyunlar']],
    ['Türkçe destekli', ['turkce-destekli-hikayeli-oyunlar', 'turkce-destekli-arkadasla-oynanan-oyunlar']],
    ['Birlikte oynamak için', ['sevgiliyle-oynanacak-oyunlar', 'kalabalik-grup-oyunlari']],
    ['Ruh haline göre', ['rahatlatici-oyunlar', 'bir-aksamda-biten-oyunlar']]],
};
