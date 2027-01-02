// Shared by tools/build.mjs (static pages) and api/free.mjs (live free-games page).
import {CSS, V} from './_gen.mjs';

export const SITE = 'https://gameseek-landing-page.vercel.app';
const PLAY = 'https://play.google.com/store/apps/details?id=com.lisowuapp.gameradar';
export const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);

/**
 * The app counts an install only when the referrer says utm_medium=room, so that
 * value stays on every page; utm_campaign tells which page it was. source.js puts
 * the visitor's own ?s= in place of "web".
 */
export const playUrl = page => PLAY + '&referrer=' + encodeURIComponent(`utm_source=web&utm_medium=room&utm_campaign=${page}`);

export const FREE = {en: '/free-pc-games', tr: '/tr/ucretsiz-pc-oyunlari', de: '/de/kostenlose-pc-spiele', es: '/es/juegos-gratis-pc',
  pt: '/pt/jogos-gratis-pc', pl: '/pl/darmowe-gry-pc', ru: '/ru/besplatnye-igry-pc'};
export const LANG_NAMES = {en: 'English', tr: 'Türkçe', de: 'Deutsch', es: 'Español', pt: 'Português', pl: 'Polski', ru: 'Русский'};
export const LOCALES = {en: 'en-US', tr: 'tr-TR', de: 'de-DE', es: 'es-ES', pt: 'pt-BR', pl: 'pl-PL', ru: 'ru-RU'};

export const T = {
  en: {skip: 'Skip to content', free: 'Free games', lists: 'Game lists', friends: 'Play with friends', getApp: 'Get the app', get: 'Get it on Google Play',
    hub: '/games', home: '/',
    bar: 'Games that fit you', barSub: 'Free for Android', close: 'Close',
    qr: 'On a computer? Point your phone\'s camera here to open GameSeek on Google Play.', qrAlt: 'QR code that opens GameSeek on Google Play',
    ask: 'Or ask in your own words', askText: 'GameSeek finds PC and Mac games from a sentence like this one, shows the price in your currency and can check them against your PC. Free for Android.',
    credit: 'Game pictures and facts come from Steam. GameSeek is not affiliated with, or endorsed by, Valve, Steam or the publishers of the games named here. All names and pictures belong to their owners.',
    privacy: 'Website privacy', appPrivacy: 'App privacy', terms: 'Terms', contact: 'Contact'},
  tr: {skip: 'İçeriğe geç', free: 'Ücretsiz oyunlar', lists: 'Oyun listeleri', friends: 'Arkadaşlarla seç', getApp: 'Uygulamayı indir', get: 'Google Play\'den indir',
    hub: '/tr/oyunlar', home: '/tr',
    bar: 'Sana uyan oyunlar', barSub: 'Android\'de ücretsiz', close: 'Kapat',
    qr: 'Bilgisayarda mısın? Telefonunun kamerasını buraya tut, GameSeek Google Play\'de açılsın.', qrAlt: 'GameSeek\'i Google Play\'de açan QR kod',
    ask: 'Ya da kendi cümlenle sor', askText: 'GameSeek böyle bir cümleden PC ve Mac oyunları bulur, fiyatı gösterir ve bilgisayarının kaldırıp kaldırmayacağına bakar. Android\'de ücretsiz.',
    credit: 'Oyun görselleri ve bilgileri Steam\'den alınmıştır. GameSeek\'in Valve, Steam ya da burada adı geçen oyunların yayıncılarıyla bir bağı yoktur. Tüm isimler ve görseller sahiplerine aittir.',
    privacy: 'Site gizliliği', appPrivacy: 'Uygulama gizliliği', terms: 'Şartlar', contact: 'İletişim'},
  de: {skip: 'Zum Inhalt', free: 'Kostenlose Spiele', friends: 'Mit Freunden spielen', getApp: 'App holen', get: 'Bei Google Play holen', home: '/',
    bar: 'Spiele, die passen', barSub: 'Gratis für Android', close: 'Schließen',
    qr: 'Am Computer? Richte die Handykamera hierher, um GameSeek bei Google Play zu öffnen.', qrAlt: 'QR-Code, der GameSeek bei Google Play öffnet',
    ask: 'Oder frag mit eigenen Worten', askText: 'GameSeek findet PC- und Mac-Spiele zu einem Satz wie diesem, zeigt den Preis und prüft, ob dein PC sie schafft. Kostenlos für Android.',
    credit: 'GameSeek gehört nicht zu Epic Games, GOG, Valve oder den Herausgebern der genannten Spiele. Namen und Bilder gehören ihren Inhabern.', privacy: 'Datenschutz der Website', appPrivacy: 'Datenschutz der App', terms: 'Nutzungsbedingungen', contact: 'Kontakt'},
  es: {skip: 'Ir al contenido', free: 'Juegos gratis', friends: 'Jugar con amigos', getApp: 'Descargar la app', get: 'Descargar en Google Play', home: '/',
    bar: 'Juegos para ti', barSub: 'Gratis para Android', close: 'Cerrar',
    qr: '¿Estás en el ordenador? Apunta aquí con la cámara del móvil para abrir GameSeek en Google Play.', qrAlt: 'Código QR que abre GameSeek en Google Play',
    ask: 'O pregunta con tus palabras', askText: 'GameSeek encuentra juegos de PC y Mac a partir de una frase como esta, muestra el precio y comprueba si tu PC puede con ellos. Gratis para Android.',
    credit: 'GameSeek no está afiliado a Epic Games, GOG, Valve ni a las editoras de los juegos mencionados. Los nombres y las imágenes pertenecen a sus dueños.', privacy: 'Privacidad del sitio', appPrivacy: 'Privacidad de la app', terms: 'Condiciones', contact: 'Contacto'},
  pt: {skip: 'Ir para o conteúdo', free: 'Jogos grátis', friends: 'Jogar com amigos', getApp: 'Baixar o app', get: 'Baixar no Google Play', home: '/',
    bar: 'Jogos para você', barSub: 'Grátis para Android', close: 'Fechar',
    qr: 'No computador? Aponte a câmera do celular para cá e abra o GameSeek no Google Play.', qrAlt: 'QR code que abre o GameSeek no Google Play',
    ask: 'Ou pergunte com suas palavras', askText: 'O GameSeek encontra jogos de PC e Mac a partir de uma frase como esta, mostra o preço e confere se o seu PC roda. Grátis para Android.',
    credit: 'O GameSeek não é afiliado à Epic Games, à GOG, à Valve nem às editoras dos jogos citados. Nomes e imagens pertencem aos seus donos.', privacy: 'Privacidade do site', appPrivacy: 'Privacidade do app', terms: 'Termos', contact: 'Contato'},
  pl: {skip: 'Przejdź do treści', free: 'Darmowe gry', friends: 'Graj ze znajomymi', getApp: 'Pobierz aplikację', get: 'Pobierz z Google Play', home: '/',
    bar: 'Gry dla Ciebie', barSub: 'Za darmo na Androida', close: 'Zamknij',
    qr: 'Siedzisz przy komputerze? Skieruj tu aparat telefonu, a GameSeek otworzy się w Google Play.', qrAlt: 'Kod QR otwierający GameSeek w Google Play',
    ask: 'Albo zapytaj własnymi słowami', askText: 'GameSeek znajduje gry na PC i Maca na podstawie takiego zdania, pokazuje cenę i sprawdza, czy Twój komputer je uciągnie. Za darmo na Androida.',
    credit: 'GameSeek nie jest powiązany z Epic Games, GOG, Valve ani z wydawcami wymienionych gier. Nazwy i obrazy należą do ich właścicieli.', privacy: 'Prywatność strony', appPrivacy: 'Prywatność aplikacji', terms: 'Regulamin', contact: 'Kontakt'},
  ru: {skip: 'К содержанию', free: 'Бесплатные игры', friends: 'Играть с друзьями', getApp: 'Скачать', get: 'Скачать в Google Play', home: '/',
    bar: 'Игры для вас', barSub: 'Бесплатно для Android', close: 'Закрыть',
    qr: 'Вы за компьютером? Наведите камеру телефона, и GameSeek откроется в Google Play.', qrAlt: 'QR-код, который открывает GameSeek в Google Play',
    ask: 'Или спросите своими словами', askText: 'GameSeek находит игры для ПК и Mac по такой фразе, показывает цену и проверяет, потянет ли их ваш компьютер. Бесплатно для Android.',
    credit: 'GameSeek не связан с Epic Games, GOG, Valve и издателями упомянутых игр. Названия и изображения принадлежат их владельцам.', privacy: 'Конфиденциальность сайта', appPrivacy: 'Конфиденциальность приложения', terms: 'Условия', contact: 'Контакты'},
};
// Languages without their own lists link to the English ones.
for (const l of Object.keys(T)) { T[l].hub ??= T.en.hub; T[l].lists ??= ''; }

const ICON = '<svg viewBox="0 0 512 512" aria-hidden="true"><path fill="#4285F4" d="M47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3L303.6 256 47 0z"/><path fill="#34A853" d="M325.3 234.3 104.6 13l280.8 161.2-60.1 60.1z"/><path fill="#EA4335" d="M104.6 499 325.3 277.7l60.1 60.1L104.6 499z"/><path fill="#FBBC04" d="M472.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8z"/></svg>';
export const getButton = (lang, page, id = '') => `<a class="get" data-play${id && ` id="${id}"`} href="${esc(playUrl(page))}">${ICON}${T[lang].get}</a>`;
export const qr = lang => `<div class="qr"><img data-qr src="/assets/qr/web.svg" alt="${esc(T[lang].qrAlt)}" width="112" height="112" loading="lazy"><span>${T[lang].qr}</span></div>`;
/** A question the reader could type, above the button. */
export const askBox = (lang, page, question) => `<aside class="ask"><span class="q">${esc(question)}</span>
<h2>${T[lang].ask}</h2><p>${T[lang].askText}</p>${getButton(lang, page)}${qr(lang)}</aside>`;

const ld = o => `<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', ...o}).replace(/</g, '\\u003c')}</script>`;
export const faqLd = list => ({'@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: a}}))});
export const faqHtml = list => list.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n');
export const crumbLd = trail => ({'@type': 'BreadcrumbList', itemListElement: trail.map(([name, path], i) => ({'@type': 'ListItem', position: i + 1, name, item: SITE + path}))});

/** alternates: {lang: path} of the same page in other languages, its own included. */
export function layout({lang, path, title, desc, page, body, alternates = {}, jsonld = [], image = '/assets/og.png', headerButton = true}) {
  const t = T[lang], langs = Object.keys(alternates);
  const links = langs.length > 1 ? langs.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE + alternates[l]}">`).join('\n')
    + `\n<link rel="alternate" hreflang="x-default" href="${SITE + (alternates.en || path)}">\n` : '';
  const big = image.startsWith('/') ? SITE + image : image;
  return `<!doctype html>
<html lang="${lang}" data-page="${page}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${page.startsWith('home') ? '\n<meta name="google-site-verification" content="R60pXKSIfX6jv8PFXeg6u4P1Ecbj_roGs3Ir0qwtesw">' : ''}
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE + path}">
${links}<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GameSeek">
<meta property="og:locale" content="${LOCALES[lang].replace('-', '_')}">
<meta property="og:url" content="${SITE + path}">
<meta property="og:image" content="${esc(big)}">
${image.startsWith('/') ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0B0B17">
<link rel="icon" href="/assets/icon-64.png" sizes="64x64" type="image/png">
<link rel="apple-touch-icon" href="/rooms/logo.png">
<style>${CSS}</style>
${jsonld.map(ld).join('\n')}
<script src="/rooms/source.js?v=${V}" defer></script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="wrap top"><a class="brand" href="${t.home}"><img src="/assets/icon-64.png" alt="" width="36" height="36">GameSeek</a>
<nav aria-label="GameSeek"><a href="${FREE[lang]}">${t.free}</a>${t.lists && `<a href="${t.hub}">${t.lists}</a>`}<a href="/play">${t.friends}</a></nav>
${headerButton ? `<a class="mini" data-play href="${esc(playUrl(page))}">${t.getApp}</a>` : ''}</header>
<main id="main" class="wrap">
${body}
</main>
<footer><div class="wrap">
<div class="fl"><a href="${FREE[lang]}">${t.free}</a>${t.lists && `<a href="${t.hub}">${t.lists}</a>`}<a href="/play">${t.friends}</a><a href="/rooms-privacy">${t.privacy}</a>
<a href="https://mewing-conifer-7fe.notion.site/Privacy-Policy-33404abdc779804fab41c367c4dc06d4" rel="noopener">${t.appPrivacy}</a>
<a href="https://mewing-conifer-7fe.notion.site/Terms-of-Service-33404abdc77980b799a1cc44422cc1c7" rel="noopener">${t.terms}</a>
<a href="https://discord.gg/C74zwcyKn" rel="noopener">Discord</a><a href="mailto:lisowuapp@gmail.com">${t.contact}</a></div>
${langs.length > 1 ? `<div class="fl">${langs.map(l => `<a href="${alternates[l]}${alternates[l] === '/' ? '?lang=en' : ''}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ''}>${LANG_NAMES[l]}</a>`).join('')}</div>` : ''}
<p>${t.credit}</p>
</div></footer>
<div class="bar" id="bar"><img src="/assets/icon-64.png" alt="" width="42" height="42"><span><b>${t.bar}</b>${t.barSub}</span><a class="mini" data-play href="${esc(playUrl(page))}">${t.getApp}</a><button type="button" aria-label="${t.close}">×</button></div>
</body>
</html>
`;
}
