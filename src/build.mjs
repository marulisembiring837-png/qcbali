// Static site generator for qcindependentbali.com
// Usage: node src/build.mjs            -> production build in ./public (clean URLs, .htaccess)
//        node src/build.mjs --preview  -> preview build in ./preview (links end in index.html, sample reviews shown)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SRC, '..');
const PREVIEW = process.argv.includes('--preview');
const OUT = path.join(ROOT, PREVIEW ? 'preview' : 'public');

const site = JSON.parse(fs.readFileSync(path.join(SRC, 'site.json'), 'utf8'));
const images = JSON.parse(fs.readFileSync(path.join(SRC, 'images.json'), 'utf8'));
const langs = site.languageOrder.filter(l => fs.existsSync(path.join(SRC, 'i18n', l + '.json')));
const dict = Object.fromEntries(langs.map(l => [l, JSON.parse(fs.readFileSync(path.join(SRC, 'i18n', l + '.json'), 'utf8'))]));
const DEF = site.defaultLang;
const SERVICES = ['independent-inspection', 'construction-management', 'document-review', 'project-audit'];
const SVC_IMG = { 'independent-inspection': 'svc-inspection', 'construction-management': 'svc-management', 'document-review': 'svc-documents', 'project-audit': 'svc-audit' };
const SVC_PRICE = { 'independent-inspection': 550, 'construction-management': 1200, 'document-review': 200, 'project-audit': 250 };
const GALLERY = Object.keys(dict[DEF].gallery.photos);
const showSamples = PREVIEW || !site.testimonialsAreSamples;

// ---------- helpers ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const langPrefix = l => (l === DEF ? '' : l + '/');
// page keys are paths like '' (home), 'services/', 'services/project-audit/'
const depth = (l, key) => (langPrefix(l) + key).split('/').filter(Boolean).length;
const up = (l, key) => '../'.repeat(depth(l, key)) || './';
const href = (from, fromLang, to, toLang = fromLang) => {
  let p = up(fromLang, from) + langPrefix(toLang) + to;
  if (PREVIEW) p += 'index.html';
  return p.replace(/^\.\/(?=.)/, '');
};
const asset = (l, key, file) => up(l, key) + 'assets/' + file;
const VER = {};
const vasset = (l, key, file) => asset(l, key, file) + '?v=' + (VER[file] ??= crypto.createHash('sha1').update(fs.readFileSync(path.join(SRC, 'assets', file))).digest('hex').slice(0, 8));
const abs = (l, key) => site.domain + '/' + langPrefix(l) + key;
const waLink = t => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t.common.waMessage)}`;
const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.geoQuery)}`;

function img(l, key, name, alt, { sizes = '100vw', cls = '', eager = false } = {}) {
  const m = images[name];
  if (!m) throw new Error('missing image ' + name);
  const srcset = m.w.map(w => `${asset(l, key, 'img/' + name + '-' + w + '.webp')} ${w}w`).join(', ');
  const def = m.w[Math.min(1, m.w.length - 1)];
  const [W, H] = [def, Math.round(def * m.ratio)];
  return `<img src="${asset(l, key, 'img/' + name + '-' + def + '.webp')}" srcset="${srcset}" sizes="${sizes}" width="${W}" height="${H}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}

const icon = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L21 7.5l-1.4-1.4z"/></svg>',
  warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 1 21h22L12 2zm1 15h-2v-2h2v2zm0-4h-2V9h2v4z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.6 3.6a1 1 0 0 1-.3 1z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true" class="flip"><path d="M12 4l-1.4 1.4 5.6 5.6H4v2h12.2l-5.6 5.6L12 20l8-8z"/></svg>'
};

// ---------- shared blocks ----------
function emailLink(t, cls = 'btn btn-ghost') {
  const subj = encodeURIComponent(t.common.emailSubject), body = encodeURIComponent(t.common.emailBody);
  // address is assembled by script to keep it away from spam harvesters
  return `<a class="${cls} js-mail" href="#contact-email" data-u="${site.emailUser}" data-d="${site.emailDomain}" data-q="?subject=${subj}&amp;body=${body}">${icon.mail}<span>${esc(t.common.ctaEmail)}</span></a>`;
}
const waBtn = (t, cls = 'btn btn-wa') => `<a class="${cls}" href="${waLink(t)}" target="_blank" rel="noopener">${icon.wa}<span>${esc(t.common.ctaWhatsapp)}</span></a>`;

function ctaBand(t, l, key) {
  return `<section class="cta-band" id="get-started"><div class="wrap cta-grid">
  <div><h2>${esc(t.common.cta.title)}</h2><p>${esc(t.common.cta.text)}</p><p class="small">${esc(t.common.cta.note)}</p></div>
  <div class="cta-actions">${waBtn(t, 'btn btn-wa btn-lg')}${emailLink(t, 'btn btn-light btn-lg')}<a class="cta-phone" href="tel:${site.phoneE164}">${icon.phone}<span>${esc(site.phone)}</span></a></div>
</div></section>`;
}

function testimonials(t) {
  if (!showSamples) return '';
  const T = t.common.testimonials;
  return `<section class="band"><div class="wrap"><h2>${esc(T.title)}</h2>
  ${site.testimonialsAreSamples ? `<p class="sample-note">${esc(T.sampleBadge)}</p>` : ''}
  <div class="grid3 quotes">${T.items.map(q => `<figure class="quote"><blockquote>${esc(q.quote)}</blockquote><figcaption><strong>${esc(q.name)}</strong><span>${esc(q.role)}</span></figcaption></figure>`).join('')}</div>
</div></section>`;
}

function serviceCards(t, l, key, skip) {
  return `<div class="${skip ? "grid3" : "grid4"} svc-cards">${SERVICES.filter(s => s !== skip).map(s => {
    const S = t.services.items[s];
    return `<a class="svc-card" href="${href(key, l, 'services/' + s + '/')}">${img(l, key, SVC_IMG[s], S.name, { sizes: '(max-width:700px) 100vw, 25vw' })}<div><h3>${esc(S.name)}</h3><p>${esc(S.short)}</p><p class="card-price">${esc(S.price)}</p><span class="more">${esc(t.common.learnMore)} ${icon.arrow}</span></div></a>`;
  }).join('')}</div>`;
}

function pricingTable(t, l, key) {
  const P = t.services.pricing;
  return `<section class="band band-soft" id="pricing"><div class="wrap">
  <div class="head-row"><div><h2>${esc(P.title)}</h2><p>${esc(P.intro)}</p></div></div>
  <div class="price-table" role="table" aria-label="${esc(P.title)}">
    <div class="price-row price-head" role="row"><span role="columnheader">${esc(P.colService)}</span><span role="columnheader">${esc(P.colPrice)}</span></div>
    ${P.rows.map(r => `<div class="price-row" role="row"><div role="cell"><strong>${esc(r.name)}</strong><span>${esc(r.detail)}</span></div><div role="cell" class="price">${esc(r.price)}</div></div>`).join('')}
  </div>
  <ul class="price-notes">${P.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
  ${key === 'services/' ? '' : `<p><a class="more" href="${href(key, l, 'services/')}#compare">${esc(t.services.compare.link)} ${icon.arrow}</a></p>`}
  <div class="actions">${waBtn(t)}${emailLink(t, 'btn btn-outline')}</div>
</div></section>`;
}

function compareTable(t, l, key) {
  const S = t.services, C = S.compare;
  const plans = [['free', C.freeName, S.pricing.rows[0].price, null], ['document-review'], ['project-audit'], ['independent-inspection'], ['construction-management']].map(([k, n, p]) => k === 'free' ? { k, name: n, price: p } : { k, name: S.items[k].name, price: S.items[k].price, url: href(key, l, 'services/' + k + '/') });
  const REC = 3;
  const cell = (v, i) => {
    const cls = i === REC ? ' class="rec"' : '';
    if (v === 'y') return `<td${cls}><span class="cmp-y" aria-hidden="true">${icon.check}</span><span class="sr">${esc(C.yes)}</span></td>`;
    if (v === 'n') return `<td${cls}><span class="cmp-n" aria-hidden="true">–</span><span class="sr">${esc(C.no)}</span></td>`;
    return `<td${cls}>${esc(v)}</td>`;
  };
  return `<section class="band" id="compare"><div class="wrap">
  <div class="head-row"><div><h2>${esc(C.title)}</h2><p>${esc(C.intro)}</p></div></div>
  <div class="cmp-scroll" tabindex="0" role="region" aria-label="${esc(C.title)}"><table class="cmp">
    <thead><tr><th scope="col" class="cmp-feat">${esc(C.colFeature)}</th>${plans.map((p, i) => `<th scope="col"${i === REC ? ' class="rec"' : ''}>${i === REC ? `<span class="cmp-badge">${esc(C.recommended)}</span>` : ''}${p.url ? `<a href="${p.url}">${esc(p.name)}</a>` : esc(p.name)}<span class="cmp-price">${esc(p.price)}</span></th>`).join('')}</tr></thead>
    <tbody>${C.rows.map((r, ri) => `<tr${ri === 0 ? ' class="cmp-best"' : ''}><th scope="row">${esc(r.label)}</th>${r.cells.map(cell).join('')}</tr>`).join('')}</tbody>
  </table></div>
  <div class="actions">${waBtn(t)}${emailLink(t, 'btn btn-outline')}</div>
</div></section>`;
}

function steps(t) {
  return `<ol class="steps">${t.how.steps.map((s, i) => `<li><span class="num">${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>`;
}

function breadcrumb(t, l, key, items) {
  const all = [[t.common.breadcrumbHome, '']].concat(items);
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${all.map(([n, k], i) => i < all.length - 1 ? `<li><a href="${href(key, l, k)}">${esc(n)}</a></li>` : `<li aria-current="page">${esc(n)}</li>`).join('')}</ol></nav>`;
}
function breadcrumbLd(t, l, items) {
  const all = [[t.common.breadcrumbHome, '']].concat(items);
  return { '@type': 'BreadcrumbList', itemListElement: all.map(([n, k], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: abs(l, k) })) };
}

function pageHead(t, l, key, title, text, image) {
  return `<header class="page-head${image ? ' has-img' : ''}">${image ? img(l, key, image, '', { eager: true }) : ''}<div class="wrap"><h1>${esc(title)}</h1><p class="lead">${esc(text)}</p></div></header>`;
}

// ---------- organisation schema ----------
function orgLd(t, l) {
  return {
    '@type': 'ProfessionalService',
    '@id': site.domain + '/#business',
    name: t.common.brand,
    description: t.home.description,
    url: abs(l, ''),
    logo: site.domain + '/assets/img/logo-full.png',
    image: site.domain + '/assets/img/og-image.jpg',
    telephone: site.phoneE164,
    email: `${site.emailUser}@${site.emailDomain}`,
    address: { '@type': 'PostalAddress', streetAddress: site.address.street, addressLocality: site.address.locality, addressRegion: site.address.region, postalCode: site.address.postalCode, addressCountry: site.address.country },
    areaServed: { '@type': 'AdministrativeArea', name: 'Bali, Indonesia' },
    openingHours: site.openingHours,
    founder: { '@type': 'Person', name: site.founder },
    knowsLanguage: ['en', 'id'],
    ...(site.sameAs.length ? { sameAs: site.sameAs } : {}),
    hasOfferCatalog: { '@type': 'OfferCatalog', name: t.common.nav.services, itemListElement: SERVICES.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t.services.items[s].name, url: abs(l, 'services/' + s + '/') }, priceSpecification: { '@type': 'PriceSpecification', minPrice: SVC_PRICE[s], priceCurrency: 'USD' } })) }
  };
}

// ---------- layout ----------
function layout({ l, key, title, description, body, ld = [], ogImage = 'og-image.jpg', noindex = false }) {
  const t = dict[l];
  const C = t.common;
  const nav = [['home', ''], ['services', 'services/'], ['how', 'how-it-works/'], ['about', 'about/'], ['gallery', 'gallery/'], ['faq', 'faq/'], ['contact', 'contact/']];
  const active = k => (k === '' ? key === '' : key.startsWith(k)) ? ' aria-current="page"' : '';
  const fullTitle = key === '' ? `${title} | ${C.brandShort}` : `${title} | ${C.brand}`;
  const alternates = langs.map(x => `<link rel="alternate" hreflang="${x === 'zh' ? 'zh-Hans' : x}" href="${abs(x, key)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${abs(DEF, key)}">`;
  const ldAll = { '@context': 'https://schema.org', '@graph': [orgLd(t, l), { '@type': 'WebSite', '@id': site.domain + '/#website', url: site.domain + '/', name: C.brand, inLanguage: l, publisher: { '@id': site.domain + '/#business' } }, ...ld] };
  const langMenu = langs.length > 1 ? `<div class="langs"><h2>${esc(C.footer.languages)}</h2><ul>${langs.map(x => `<li><a href="${href(key, l, key, x)}" hreflang="${x}" lang="${x}" data-lang="${x}"${x === l ? ' aria-current="true"' : ''}>${esc(dict[x].meta.name)}</a></li>`).join('')}</ul></div>` : '';
  // Automatic language: on default-language pages, send visitors whose browser prefers a supported language to that version.
  const autoLang = l === DEF && langs.length > 1 ? `<script>(function(){try{var L=${JSON.stringify(langs.filter(x => x !== DEF))},s=localStorage.getItem('lang');if(/bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent))return;var c=s;if(!c){var n=navigator.languages||[navigator.language||''];for(var i=0;i<n.length;i++){var x=(n[i]||'').toLowerCase().split('-')[0];if(x==='${DEF}')return;if(L.indexOf(x)>-1){c=x;break}}}if(c&&L.indexOf(c)>-1)location.replace(${JSON.stringify(up(l, key))}+c+'/'+${JSON.stringify(key + (PREVIEW ? 'index.html' : ''))}+location.hash)}catch(e){}})()</script>` : '';
  const pixel = site.facebookPixel ? `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${site.facebookPixel}');fbq('track','PageView');</script>` : '';
  return `<!DOCTYPE html>
<html lang="${l === 'zh' ? 'zh-Hans' : l}" dir="${t.meta.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="claude:search" content="Website of an independent construction quality control and inspection company in Bali, with services, process, site photo gallery, FAQ and contact details. Clean corporate layout in deep blue and green with photos of villas and construction sites.">
${autoLang}
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<link rel="canonical" href="${abs(l, key)}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(C.brand)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(l, key)}">
<meta property="og:image" content="${site.domain}/assets/img/${ogImage}">
<meta property="og:locale" content="${t.meta.ogLocale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#16306e">
<link rel="icon" href="${asset(l, key, 'img/icon-32.png')}" sizes="32x32">
<link rel="icon" href="${asset(l, key, 'img/icon-192.png')}" sizes="192x192">
<link rel="apple-touch-icon" href="${asset(l, key, 'img/icon-180.png')}">
<link rel="preload" href="${asset(l, key, 'fonts/montserrat-latin-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${vasset(l, key, 'site.css')}">
<script type="application/ld+json">${JSON.stringify(ldAll).replace(/</g, '\\u003c')}</script>
${pixel}
</head>
<body>
<a class="skip" href="#main">${esc(C.skip)}</a>
<header class="topbar">
  <div class="wrap bar">
    <a class="logo" href="${href(key, l, '')}" aria-label="${esc(C.brand)}"><img src="${asset(l, key, 'img/logo-mark.png')}" srcset="${asset(l, key, 'img/logo-mark@2x.png')} 2x" width="76" height="46" alt=""><span><strong>NOVMA</strong><small>QC Independent Bali</small></span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><span class="bars" aria-hidden="true"></span><span class="sr">${esc(C.menu)}</span></button>
    <nav id="nav" class="nav" aria-label="Main">
      <ul>${nav.map(([k, p]) => `<li><a href="${href(key, l, p)}"${active(p)}>${esc(C.nav[k])}</a></li>`).join('')}</ul>
      <a class="btn btn-primary nav-cta" href="${href(key, l, 'contact/')}">${esc(C.ctaShort)}</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="footer">
  <div class="wrap foot-grid">
    <div class="foot-about">
      <a class="logo logo-light" href="${href(key, l, '')}"><img src="${asset(l, key, 'img/logo-mark.png')}" width="76" height="46" alt=""><span><strong>NOVMA</strong><small>QC Independent Bali</small></span></a>
      <p>${esc(C.footer.about)}</p>
    </div>
    <div><h2>${esc(C.footer.explore)}</h2><ul>${nav.slice(1).map(([k, p]) => `<li><a href="${href(key, l, p)}">${esc(C.nav[k])}</a></li>`).join('')}<li><a href="${href(key, l, 'services/')}#pricing">${esc(C.nav.pricing)}</a></li></ul></div>
    <div><h2>${esc(C.footer.servicesTitle)}</h2><ul>${SERVICES.map(s => `<li><a href="${href(key, l, 'services/' + s + '/')}">${esc(t.services.items[s].name)}</a></li>`).join('')}</ul></div>
    <div><h2>${esc(C.footer.contactTitle)}</h2><ul class="foot-contact">
      <li><a href="${waLink(t)}" target="_blank" rel="noopener">${icon.wa}<span>${esc(site.phone)}</span></a></li>
      <li>${emailLink(t, 'js-mail-text')}</li>
      <li><a href="${mapLink}" target="_blank" rel="noopener">${icon.pin}<span>${esc(site.address.street)}, ${esc(site.address.locality)}, ${esc(site.address.region)} ${esc(site.address.postalCode)}</span></a></li>
    </ul></div>
  </div>
  <div class="wrap">${langMenu}</div>
  <div class="wrap foot-bottom"><p>© ${new Date().getFullYear()} ${esc(C.brand)}. ${esc(C.footer.rights)}</p></div>
</footer>
<script src="${vasset(l, key, 'site.js')}" defer></script>
</body>
</html>
`;
}

// ---------- pages ----------
const pages = {};

pages[''] = (t, l, key) => {
  const H = t.home;
  const body = `
<section class="hero">
  ${img(l, key, 'hero-villa', '', { eager: true, cls: 'hero-bg' })}
  <div class="wrap hero-in">
    <p class="kicker">${esc(H.heroKicker)}</p>
    <h1>${esc(H.heroTitle)}</h1>
    <p class="lead">${esc(H.heroText)}</p>
    <div class="actions">${waBtn(t, 'btn btn-wa btn-lg')}<a class="btn btn-light btn-lg" href="${href(key, l, 'services/')}">${esc(H.heroSecondary)}</a></div>
  </div>
</section>
<section class="trust"><ul class="wrap">${H.trust.map(x => `<li>${icon.check}<span>${esc(x)}</span></li>`).join('')}</ul></section>

<section class="band"><div class="wrap split">
  <div><h2>${esc(H.problemTitle)}</h2><p class="lead">${esc(H.problemText)}</p><p class="small muted">${esc(H.problemNote)}</p></div>
  <ul class="problems">${H.problems.map(p => `<li>${icon.warn}<div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div></li>`).join('')}</ul>
</div></section>

<section class="band band-soft"><div class="wrap">
  <div class="head-row"><div><h2>${esc(H.servicesTitle)}</h2><p>${esc(H.servicesText)}</p></div><span class="links"><a class="link" href="${href(key, l, 'services/')}#pricing">${esc(t.common.nav.pricing)} ${icon.arrow}</a><a class="link" href="${href(key, l, 'services/')}">${esc(t.common.allServices)} ${icon.arrow}</a></span></div>
  ${serviceCards(t, l, key)}
</div></section>

<section class="band"><div class="wrap split split-img">
  ${img(l, key, 'site-excavation', t.gallery.photos['site-excavation'], { sizes: '(max-width:900px) 100vw, 45vw', cls: 'tall' })}
  <div><h2>${esc(H.whyTitle)}</h2><ul class="why">${t.about.why.map(w => `<li>${icon.check}<div><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></div></li>`).join('')}</ul></div>
</div></section>

<section class="band band-navy"><div class="wrap">
  <div class="head-row"><div><h2>${esc(H.stepsTitle)}</h2><p>${esc(H.stepsText)}</p></div><a class="link" href="${href(key, l, 'how-it-works/')}">${esc(t.common.learnMore)} ${icon.arrow}</a></div>
  ${steps(t)}
</div></section>

<section class="band"><div class="wrap">
  <div class="head-row"><div><h2>${esc(H.galleryTitle)}</h2><p>${esc(H.galleryText)}</p></div><a class="link" href="${href(key, l, 'gallery/')}">${esc(H.galleryLink)} ${icon.arrow}</a></div>
  <div class="strip">${['site-rebar-footing', 'site-slump-test', 'site-rebar-spacing', 'site-formwork-check', 'site-wall-alignment', 'site-rebar-joint'].map(n => `<figure>${img(l, key, n, t.gallery.photos[n], { sizes: '(max-width:700px) 50vw, 16vw' })}</figure>`).join('')}</div>
</div></section>
${testimonials(t)}
${ctaBand(t, l, key)}`;
  return { title: H.title, description: H.description, body };
};

pages['services/'] = (t, l, key) => {
  const S = t.services;
  const body = `${pageHead(t, l, key, S.heading, S.intro)}
<div class="wrap">${breadcrumb(t, l, key, [[t.common.nav.services, key]])}</div>
<section class="band pt0"><div class="wrap svc-list">${SERVICES.map((s, i) => {
    const X = S.items[s];
    return `<article class="svc-row">${img(l, key, SVC_IMG[s], X.name, { sizes: '(max-width:900px) 100vw, 40vw' })}<div><h2><a href="${href(key, l, 'services/' + s + '/')}">${esc(X.name)}</a></h2><p class="lead">${esc(X.intro)}</p><p><strong>${esc(S.forTitle)}:</strong> ${esc(X.for)}</p><a class="btn btn-outline" href="${href(key, l, 'services/' + s + '/')}">${esc(t.common.learnMore)}</a></div></article>`;
  }).join('')}</div></section>
${compareTable(t, l, key)}
${pricingTable(t, l, key)}
${testimonials(t)}
${ctaBand(t, l, key)}`;
  return { title: S.title, description: S.description, body, ld: [breadcrumbLd(t, l, [[t.common.nav.services, key]])] };
};

for (const s of SERVICES) {
  pages['services/' + s + '/'] = (t, l, key) => {
    const S = t.services, X = S.items[s];
    const crumbs = [[t.common.nav.services, 'services/'], [X.name, key]];
    const body = `${pageHead(t, l, key, X.title, X.short, SVC_IMG[s])}
<div class="wrap">${breadcrumb(t, l, key, crumbs)}</div>
<section class="band pt0"><div class="wrap split">
  <div><p class="lead">${esc(X.intro)}</p><div class="for-box"><h2>${esc(S.forTitle)}</h2><p>${esc(X.for)}</p></div><div class="actions">${waBtn(t)}${emailLink(t, 'btn btn-outline')}</div></div>
  <div class="card"><p class="price-tag">${esc(X.price)}</p><h2>${esc(S.includedTitle)}</h2><ul class="checks">${X.included.map(i => `<li>${icon.check}<span>${esc(i)}</span></li>`).join('')}</ul></div>
</div></section>
<section class="band band-navy"><div class="wrap"><h2>${esc(t.home.stepsTitle)}</h2>${steps(t)}</div></section>
${pricingTable(t, l, key)}
<section class="band"><div class="wrap"><h2>${esc(S.otherTitle)}</h2>${serviceCards(t, l, key, s)}</div></section>
${ctaBand(t, l, key)}`;
    const ld = [breadcrumbLd(t, l, crumbs), { '@type': 'Service', name: X.name, serviceType: X.name, description: X.description, url: abs(l, key), provider: { '@id': site.domain + '/#business' }, offers: { '@type': 'Offer', priceSpecification: { '@type': 'PriceSpecification', minPrice: SVC_PRICE[s], priceCurrency: 'USD' } }, areaServed: { '@type': 'AdministrativeArea', name: 'Bali, Indonesia' } }];
    return { title: X.title, description: X.description, body, ld, ogImage: null };
  };
}

pages['how-it-works/'] = (t, l, key) => {
  const H = t.how;
  const body = `${pageHead(t, l, key, H.heading, H.intro, 'handshake')}
<div class="wrap">${breadcrumb(t, l, key, [[t.common.nav.how, key]])}</div>
<section class="band pt0"><div class="wrap">${steps(t)}</div></section>
<section class="band band-soft"><div class="wrap split">
  <div><h2>${esc(H.reportsTitle)}</h2><ul class="checks">${H.reports.map(r => `<li>${icon.check}<span>${esc(r)}</span></li>`).join('')}</ul></div>
  <div><h2>${esc(H.paymentTitle)}</h2><p>${esc(H.paymentText)}</p><div class="pay">${H.payments.map(p => `<div class="pay-row"><div class="pay-bar" style="--w:${parseInt(p.pct)}%"><span>${esc(p.pct)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join('')}</div></div>
</div></section>
${ctaBand(t, l, key)}`;
  const ld = [breadcrumbLd(t, l, [[t.common.nav.how, key]]), { '@type': 'HowTo', name: H.title, step: H.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.text })) }];
  return { title: H.title, description: H.description, body, ld };
};

pages['about/'] = (t, l, key) => {
  const A = t.about;
  const body = `${pageHead(t, l, key, A.heading, A.intro, 'villa-pool')}
<div class="wrap">${breadcrumb(t, l, key, [[t.common.nav.about, key]])}</div>
<section class="band pt0"><div class="wrap split">
  <div><h2>${esc(A.storyTitle)}</h2><p class="lead">${esc(A.story)}</p><h2>${esc(A.missionTitle)}</h2><p class="lead">${esc(A.mission)}</p></div>
  <div class="card"><h2>${esc(A.independenceTitle)}</h2><ul class="checks">${A.independence.map(i => `<li>${icon.check}<span>${esc(i)}</span></li>`).join('')}</ul></div>
</div></section>
<section class="band band-soft" id="why"><div class="wrap"><h2>${esc(A.whyTitle)}</h2><ul class="why why-grid">${A.why.map(w => `<li>${icon.check}<div><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></div></li>`).join('')}</ul></div></section>
<section class="band"><div class="wrap split split-img">
  ${img(l, key, 'site-checklist', t.gallery.photos['site-checklist'], { sizes: '(max-width:900px) 100vw, 40vw', cls: 'tall' })}
  <div><p class="kicker dark">${esc(A.founderTitle)}</p><h2>${esc(A.founderName)}</h2><p class="muted">${esc(A.founderRole)}</p><p class="lead">${esc(A.founderText)}</p><div class="actions">${waBtn(t)}</div></div>
</div></section>
${testimonials(t)}
${ctaBand(t, l, key)}`;
  return { title: A.title, description: A.description, body, ld: [breadcrumbLd(t, l, [[t.common.nav.about, key]])] };
};

pages['gallery/'] = (t, l, key) => {
  const G = t.gallery;
  const body = `${pageHead(t, l, key, G.heading, G.intro)}
<div class="wrap">${breadcrumb(t, l, key, [[t.common.nav.gallery, key]])}</div>
<section class="band pt0"><div class="wrap gallery">${GALLERY.map(n => `<figure>${img(l, key, n, G.photos[n], { sizes: '(max-width:600px) 50vw, (max-width:1000px) 33vw, 25vw' })}<figcaption>${esc(G.photos[n])}</figcaption></figure>`).join('')}</div></section>
${ctaBand(t, l, key)}`;
  return { title: G.title, description: G.description, body, ld: [breadcrumbLd(t, l, [[t.common.nav.gallery, key]])] };
};

pages['faq/'] = (t, l, key) => {
  const F = t.faq;
  const body = `${pageHead(t, l, key, F.heading, F.intro)}
<div class="wrap">${breadcrumb(t, l, key, [[t.common.nav.faq, key]])}</div>
<section class="band pt0"><div class="wrap narrow faq">${F.items.map((x, i) => `<details${i === 0 ? ' open' : ''}><summary><h2>${esc(x.q)}</h2></summary><p>${esc(x.a)}</p></details>`).join('')}</div></section>
${ctaBand(t, l, key)}`;
  const ld = [breadcrumbLd(t, l, [[t.common.nav.faq, key]]), { '@type': 'FAQPage', mainEntity: F.items.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }];
  return { title: F.title, description: F.description, body, ld };
};

pages['contact/'] = (t, l, key) => {
  const K = t.contact;
  const body = `${pageHead(t, l, key, K.heading, K.intro)}
<div class="wrap">${breadcrumb(t, l, key, [[t.common.nav.contact, key]])}</div>
<section class="band pt0"><div class="wrap split">
  <div class="card">
    <h2>${esc(K.sendTitle)}</h2>
    <ol class="sendlist">${K.send.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <div class="actions">${waBtn(t, 'btn btn-wa btn-lg')}${emailLink(t, 'btn btn-outline btn-lg')}</div>
    <p class="small muted">${esc(K.responseNote)}</p>
  </div>
  <div>
    <h2>${esc(K.channelsTitle)}</h2>
    <dl class="channels">
      <div>${icon.wa}<dt>${esc(K.whatsappLabel)}</dt><dd><a href="${waLink(t)}" target="_blank" rel="noopener">${esc(site.phone)}</a></dd></div>
      <div>${icon.phone}<dt>${esc(K.phoneLabel)}</dt><dd><a href="tel:${site.phoneE164}">${esc(site.phone)}</a></dd></div>
      <div id="contact-email">${icon.mail}<dt>${esc(K.emailLabel)}</dt><dd>${emailLink(t, 'js-mail-text')}</dd></div>
      <div>${icon.pin}<dt>${esc(K.addressLabel)}</dt><dd><address>${esc(site.address.street)}<br>${esc(site.address.locality)}<br>${esc(site.address.region)} ${esc(site.address.postalCode)}, ${esc(site.address.countryName)}</address><a href="${mapLink}" target="_blank" rel="noopener">${esc(K.mapLink)}</a></dd></div>
      <div>${icon.clock}<dt>${esc(K.hoursLabel)}</dt><dd>${esc(K.hours)}</dd></div>
    </dl>
  </div>
</div></section>`;
  return { title: K.title, description: K.description, body, ld: [breadcrumbLd(t, l, [[t.common.nav.contact, key]])] };
};

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
const write = (rel, content) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
const copyDir = (a, b) => fs.cpSync(a, b, { recursive: true });

copyDir(path.join(SRC, 'assets'), path.join(OUT, 'assets'));

const keys = Object.keys(pages);
for (const l of langs) {
  const t = dict[l];
  for (const key of keys) {
    const p = pages[key](t, l, key);
    write(langPrefix(l) + key + 'index.html', layout({ l, key, ...p, ogImage: p.ogImage === null ? 'og-image.jpg' : (p.ogImage || 'og-image.jpg') }));
  }
  // 404 per language
  const N = t.notFound;
  const nf = layout({ l, key: '', title: N.title, description: N.text, noindex: true, body: `<section class="band"><div class="wrap narrow center"><h1>${esc(N.heading)}</h1><p class="lead">${esc(N.text)}</p><p><a class="btn btn-primary" href="${PREVIEW ? 'index.html' : '/' + langPrefix(l)}">${esc(N.back)}</a></p></div></section>` });
  // 404 is served from any path, so it uses absolute asset paths in production
  write(langPrefix(l) + '404.html', PREVIEW ? nf : nf.replace(/(href|src|srcset)="(?:\.\/)?assets\//g, '$1="/assets/').replace(/, assets\//g, ', /assets/').replace(/href="(?!https?:|\/|#|tel:|mailto:)([^"]*)"/g, (m, p) => `href="/${langPrefix(l)}${p}"`));
}

// sitemap with hreflang alternates
const urls = keys.flatMap(key => langs.map(l => `<url><loc>${abs(l, key)}</loc>${langs.map(x => `<xhtml:link rel="alternate" hreflang="${x === 'zh' ? 'zh-Hans' : x}" href="${abs(x, key)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${abs(DEF, key)}"/><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.domain}/sitemap.xml\n`);

if (!PREVIEW) {
  const other = langs.filter(x => x !== DEF);
  const langRules = other.length ? `# Automatic language: first visit to the home page goes to the visitor's browser language.
# Search engines and anyone who picked a language (cookie "lang") are not redirected.
RewriteCond %{HTTP_COOKIE} !(^|;\\s*)lang= [NC]
RewriteCond %{HTTP_USER_AGENT} !(bot|crawl|spider|slurp|facebookexternalhit|lighthouse) [NC]
RewriteCond %{HTTP:Accept-Language} ^(${other.join('|')}) [NC]
RewriteRule ^$ /%1/ [R=302,L,NC]
` : '';
  write('.htaccess', `# Generated by src/build.mjs. Edit there, not here.
Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
RewriteEngine On

# Force HTTPS and the bare domain
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} ^www\\. [NC]
RewriteRule ^(.*)$ https://qcindependentbali.com/$1 [R=301,L]

# Old WordPress addresses -> new pages
RewriteRule ^keunggulan/?$ /about/#why [R=301,L,NE]
RewriteRule ^alur-kerja/?$ /how-it-works/ [R=301,L]
RewriteRule ^kontak/?$ /contact/ [R=301,L]
RewriteRule ^visi-dan-misi/?$ /about/ [R=301,L]
RewriteRule ^hello-world/?$ / [R=301,L]
RewriteRule ^(sitemap_index|page-sitemap|post-sitemap|category-sitemap|author-sitemap|wp-sitemap)\\.xml$ /sitemap.xml [R=301,L]
RewriteRule ^(category|author|tag)/ / [R=301,L]
RewriteRule ^(feed|comments/feed)/?$ / [R=301,L]
RewriteRule ^(wp-admin|wp-login\\.php|xmlrpc\\.php|wp-content|wp-includes|wp-json)(/.*)?$ - [G,L]

${langRules}</IfModule>

<IfModule mod_headers.c>
Header set X-Content-Type-Options "nosniff"
Header set Referrer-Policy "strict-origin-when-cross-origin"
Header set X-Frame-Options "SAMEORIGIN"
<FilesMatch "\\.(webp|png|jpg|woff2|css|js)$">
Header set Cache-Control "public, max-age=2592000"
</FilesMatch>
<FilesMatch "\\.html$">
Header set Cache-Control "public, max-age=600"
</FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml application/xml
</IfModule>
`);
}

console.log(`Built ${keys.length} pages x ${langs.length} language(s) into ${path.relative(ROOT, OUT)}/${showSamples ? '' : ' (sample testimonials hidden)'}`);
