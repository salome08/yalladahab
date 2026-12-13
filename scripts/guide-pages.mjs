// Pages « guide » pour Google (dossier dahab/) : une page par quartier qui a au moins 3 logements,
// une page « location au mois » et une page « appartements à louer ».
// Chaque page a un vrai texte (différent pour chaque page) + les logements du moment en cartes,
// pour répondre aux recherches comme « apartment for rent Dahab », « Assala Dahab rent », « Dahab monthly rent ».
// Appelé par build-share-pages.mjs à chaque mise à jour, donc les cartes et les prix restent à jour.
import fs from "node:fs";

export const GUIDE_DIR = "dahab";
const MIN_AREA = 3;

// Textes des quartiers (anglais : c'est la langue des recherches des voyageurs).
const AREA_TEXT = {
  lighthouse: {
    lead: "Lighthouse is the busiest part of Dahab: the seafront promenade, cafés, restaurants, dive centres and the famous Lighthouse reef are all within a few minutes' walk.",
    more: [
      "It is the easiest area for a first stay in Dahab. You can walk everywhere, snorkel or dive straight from the shore and find a supermarket, a gym or a coworking space around the corner.",
      "The flip side: it is livelier and a bit noisier than the north of the bay. Ask the host whether the place is on the promenade or a few streets back if you want quiet nights.",
    ],
  },
  assala: {
    lead: "Assala is the local neighbourhood in the north of Dahab, a short walk or ride from Lighthouse. It is calmer, more residential and popular with long-stay travellers, freedivers and digital nomads.",
    more: [
      "Many apartments are only a few minutes from the sea, groceries and fruit shops are cheaper than on the promenade, and monthly rents are often lower than in Lighthouse.",
      "It is a good choice if you stay a few weeks or months and want to live a little more like a local.",
    ],
  },
  "eel-garden": {
    lead: "Eel Garden is a quiet seafront area just north of Assala, named after the reef where garden eels pop out of the sand. Snorkelling here is easy and calm.",
    more: [
      "It suits people who want peace, sea access and sunsets over the mountains, while staying a short ride from the cafés of Lighthouse.",
    ],
  },
  mashraba: {
    lead: "Mashraba is the area south of Lighthouse along the promenade, towards the Lagoon. It has many small hotels, camps and apartments, often at friendly prices.",
    more: [
      "You can walk to the restaurants of the bay in a few minutes, and it is usually a bit quieter at night than Lighthouse.",
    ],
  },
};

const GENERIC_AREA = (name) => ({
  lead: `Stays for rent in ${name}, Dahab, listed by local hosts you contact directly on WhatsApp.`,
  more: [],
});

export function writeGuidePages({ listings, slugOf, site, chrome, h }) {
  const { esc, money, nightPrice, areaLabel, text, EN } = h;
  fs.mkdirSync(GUIDE_DIR, { recursive: true });
  const live = listings.filter((l) => slugOf[l.id] && l.photos && l.photos[0]);
  const hasPrice = (l) => !!(nightPrice(l).night || l.price_week || l.price_month);
  // Les logements avec prix d'abord (les voyageurs veulent voir les prix), puis les plus récents.
  const order = (a, b) => (hasPrice(b) - hasPrice(a)) || String(b.created_at || "").localeCompare(String(a.created_at || ""));

  const card = (l, mode) => {
    const { night, from } = nightPrice(l);
    let price = "";
    if (mode === "month" && l.price_month) price = `<strong>${esc(money(l.price_month, l.currency))}</strong> / month`;
    else if (night) price = `${from ? "from " : ""}<strong>${esc(money(night, l.currency))}</strong> / night`;
    else if (l.price_week) price = `<strong>${esc(money(l.price_week, l.currency))}</strong> / week`;
    else if (l.price_month) price = `<strong>${esc(money(l.price_month, l.currency))}</strong> / month`;
    else price = "Price on WhatsApp";
    return `<a class="card listing-card" href="/stay/${esc(slugOf[l.id])}">` +
      `<div class="photo"><img src="${esc(l.photos[0])}" alt="${esc(text(l.title))}, ${esc(areaLabel(l))}" loading="lazy"></div>` +
      `<div class="card-body"><p class="card-meta">${esc(areaLabel(l))} · ${l.guests} guests</p><h3>${esc(text(l.title))}</h3><p class="price">${price}</p></div></a>`;
  };

  const range = (arr, field) => {
    const byCur = {};
    for (const l of arr) if (l[field] > 0) (byCur[l.currency || "USD"] ||= []).push(Number(l[field]));
    return Object.entries(byCur).map(([cur, v]) => v.length > 1 ? `${money(Math.min(...v), cur)} to ${money(Math.max(...v), cur)}` : money(v[0], cur)).join(", or ");
  };

  // Liste des pages, pour les liens entre elles.
  const areaCounts = {};
  for (const l of live) areaCounts[l.area] = (areaCounts[l.area] || 0) + 1;
  const areas = Object.keys(areaCounts).filter((a) => areaCounts[a] >= MIN_AREA && /^[a-z0-9-]+$/.test(a) && a !== "other-dahab" && a !== "near-dahab")
    .sort((a, b) => areaCounts[b] - areaCounts[a]);
  const areaName = (a) => EN["area." + a] || a;

  const pages = [];
  pages.push({
    file: "apartments-for-rent",
    title: "Apartments for rent in Dahab, Egypt",
    h1: "Apartments and houses for rent in Dahab",
    desc: `${live.length} apartments, studios and houses for rent in Dahab, Egypt, by the night, week or month. Contact local hosts directly on WhatsApp, no booking fees.`,
    intro: [
      `Yalla Dahab lists ${live.length} places to stay in Dahab, South Sinai, put online by the people who own or manage them: apartments, studios, rooftop flats, chalets and villas, from Lighthouse and Assala to Eel Garden and Mashraba.`,
      "There is no booking system and no commission. You see the photos and prices, then message the host on WhatsApp to check dates, ask questions and agree on payment together.",
    ],
    items: [...live].sort(order),
    mode: "night",
    crumb: "Apartments for rent",
  });

  const monthly = live.filter((l) => l.price_month > 0).sort((a, b) => a.price_month - b.price_month);
  const others = live.filter((l) => !(l.price_month > 0)).sort(order).slice(0, Math.max(0, 12 - monthly.length));
  pages.push({
    file: "monthly-rent",
    title: "Monthly rent in Dahab: apartments for a month or more",
    h1: "Monthly rentals in Dahab",
    desc: `Apartments and studios for rent by the month in Dahab, Egypt${monthly.length ? `, from ${range(monthly, "price_month").split(" to ")[0]}` : ""}. Long stays for digital nomads, freedivers and divers, direct WhatsApp contact with local hosts.`,
    intro: [
      "Dahab is one of the favourite long-stay places on the Red Sea: digital nomads, freedivers, divers and climbers often come for a few weeks and end up staying months. Renting by the month is much cheaper than booking night by night.",
      monthly.length ? `On Yalla Dahab, ${monthly.length} hosts show a monthly price right now, from ${range(monthly, "price_month")}. Many other hosts also give a monthly rate if you ask: tell them your dates on WhatsApp.` : "Many hosts give a monthly rate if you ask: tell them your dates on WhatsApp.",
      "Tip: ask whether electricity, internet and cleaning are included, and whether the price is the same in high season (Christmas, New Year, Easter).",
    ],
    items: monthly.concat(others),
    mode: "month",
    crumb: "Monthly rent",
  });

  for (const a of areas) {
    const name = areaName(a);
    const t = AREA_TEXT[a] || GENERIC_AREA(name);
    const inArea = live.filter((l) => l.area === a).sort(order);
    const nights = inArea.filter((l) => nightPrice(l).night).map((l) => ({ ...l, price_night: nightPrice(l).night }));
    const priceLine = nights.length >= 2 ? `Nightly prices in ${name} on Yalla Dahab currently go from ${range(nights, "price_night")}.` : "";
    pages.push({
      file: a,
      title: `Stays for rent in ${name}, Dahab: apartments and studios`,
      h1: `Where to stay in ${name}, Dahab`,
      desc: `${inArea.length} apartments, studios and houses for rent in ${name}, Dahab, by the night or month. Contact local hosts directly on WhatsApp, no booking fees.`,
      intro: [t.lead, ...t.more, `${inArea.length} places in ${name} are listed below. ${priceLine}`.trim()],
      items: inArea,
      mode: "night",
      crumb: name,
      area: a,
    });
  }

  const links = pages.map((p) => ({ href: `/${GUIDE_DIR}/${p.file}`, label: p.crumb }));
  const keep = new Set();
  for (const p of pages) {
    const url = `${site}/${GUIDE_DIR}/${p.file}`;
    const image = p.items[0] ? p.items[0].photos[0] : `${site}/assets/img/share-home-soleil.jpg`;
    const ld = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Yalla Dahab", item: `${site}/` },
        { "@type": "ListItem", position: 2, name: "Stays in Dahab", item: `${site}/listings.html` },
        { "@type": "ListItem", position: 3, name: p.crumb, item: url },
      ],
    };
    const head = [
      `<title>${esc(p.title)} · Yalla Dahab</title>`,
      `<meta name="description" content="${esc(p.desc)}">`,
      `<link rel="canonical" href="${esc(url)}">`,
      `<meta property="og:title" content="${esc(p.title)}">`,
      `<meta property="og:description" content="${esc(p.desc)}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:url" content="${esc(url)}">`,
      `<meta property="og:site_name" content="Yalla Dahab">`,
      `<meta property="og:image" content="${esc(image)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
    ].join("\n  ");
    const filterLink = p.area ? `/listings.html?area=${p.area}` : "/listings.html";
    const others = links.filter((x) => !x.href.endsWith("/" + p.file));
    const body =
      `<div class="container guide">` +
      `<div class="page-head"><p class="muted guide-crumb"><a href="/">Yalla Dahab</a> › <a href="/listings.html">Stays in Dahab</a> › ${esc(p.crumb)}</p>` +
      `<h1>${esc(p.h1)}</h1>${p.intro.filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join("")}` +
      `<p><a class="btn" href="${esc(filterLink)}">See them on the map and filter by price</a></p></div>` +
      `<div class="grid guide-grid">${p.items.map((l) => card(l, p.mode)).join("")}</div>` +
      `<section class="section seo-areas"><h2>How it works</h2><p>Every place is listed by a local host. Open a listing, check the photos and price, then tap WhatsApp to talk to the host directly. No booking fees, no commission: you agree on dates and payment together.</p>` +
      `<h2>More stays in Dahab</h2><nav class="area-links" aria-label="More stays in Dahab">${others.map((x) => `<a href="${esc(x.href)}">${esc(x.label)}</a>`).join("")}</nav></section>` +
      `</div>`;
    const html = `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <base href="/">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  ${head}\n  ${chrome.headLinks}\n</head>\n` +
      `<body data-page="guide">\n${chrome.header}\n<main>\n${body}\n</main>\n${chrome.tail}`;
    const file = `${p.file}.html`;
    keep.add(file);
    fs.writeFileSync(`${GUIDE_DIR}/${file}`, html);
  }
  for (const f of fs.readdirSync(GUIDE_DIR)) if (f.endsWith(".html") && !keep.has(f)) fs.unlinkSync(`${GUIDE_DIR}/${f}`);
  return pages.map((p) => `${GUIDE_DIR}/${p.file}`);
}

// Morceaux communs du site (en-tête, pied de page, styles, scripts), pris dans host.html
// pour que les pages guide suivent automatiquement les changements du site.
export function siteChrome(file = "host.html") {
  const html = fs.readFileSync(file, "utf8");
  const headStart = html.indexOf('<link rel="icon"');
  const headLinks = html.slice(headStart, html.indexOf("</head>")).trim();
  const header = html.slice(html.indexOf('<header id="site-header">'), html.indexOf("</header>") + "</header>".length);
  const tail = html.slice(html.indexOf("<footer"));
  if (headStart < 0 || !header || !tail) throw new Error(`${file} : en-tête ou pied de page introuvable`);
  return { headLinks, header, tail };
}
