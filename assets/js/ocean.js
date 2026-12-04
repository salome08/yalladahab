// Yalla Dahab · thème « Plongée » (essai).
// Ajoute le décor sous-marin : rayons et bulles dans le bandeau, apnéiste sur sa corde,
// créatures fluorescentes qui s'allument quand on descend, profondimètre, abysses en bas.
// Tout est décoratif (aria-hidden, pointer-events: none) : rien ne change dans les annonces
// ni dans le contact WhatsApp.
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lang = (document.documentElement.lang || "en").slice(0, 2);
  var TEXT = {
    fr: { depth: "Profondeur", zones: ["Lagon", "Récif", "Grand bleu", "Abysses"], bottom: "−100 m · Vous avez touché le fond", up: "Remonter à la surface ↑" },
    en: { depth: "Depth", zones: ["Lagoon", "Reef", "The blue", "Abyss"], bottom: "−100 m · You reached the bottom", up: "Back to the surface ↑" },
    ar: { depth: "العمق", zones: ["البحيرة", "الشعاب", "الأزرق", "الأعماق"], bottom: "−١٠٠ م · وصلت للقاع", up: "اطلع للسطح ↑" }
  };
  var tx = TEXT[lang] || TEXT.en;
  var MAX_DEPTH = 100;

  // ---------- Créatures (dessins originaux, traits « néon ») ----------
  var ART = {
    jelly:
      '<svg viewBox="0 0 200 210"><g class="move">' +
        '<path class="fill" d="M40 88C40 30 160 30 160 88C150 96 142 84 132 92C122 100 112 86 100 94C88 100 78 86 68 92C58 98 50 84 40 88Z"/>' +
        '<path class="soft" d="M62 80C64 52 136 52 138 80"/>' +
        '<g class="pulse"><circle class="dot" cx="80" cy="64" r="3.2"/><circle class="dot" cx="100" cy="57" r="3.6"/><circle class="dot" cx="120" cy="64" r="3.2"/></g>' +
        '<g class="sway">' +
          '<path d="M58 94C50 120 66 140 56 168C50 184 60 194 56 204"/>' +
          '<path d="M80 98C74 130 90 150 80 190"/>' +
          '<path d="M120 98C128 126 112 148 122 186"/>' +
          '<path d="M142 94C150 118 134 140 146 168"/>' +
          '<path class="soft" d="M92 96q-8 20 4 34q-10 14 2 32q-8 12 0 26"/>' +
          '<path class="soft" d="M108 96q8 20 -4 34q10 14 -2 32q8 12 0 26"/>' +
        "</g>" +
      "</g></svg>",
    manta:
      '<svg viewBox="0 0 220 165"><g class="move"><g class="flap">' +
        '<path class="fill" d="M110 40C96 40 84 46 74 56C56 60 30 72 6 96C40 94 62 98 80 108C90 116 100 122 110 124C120 122 130 116 140 108C158 98 180 94 214 96C190 72 164 60 146 56C136 46 124 40 110 40Z"/>' +
        '<path d="M98 42C94 32 90 28 83 28M122 42C126 32 130 28 137 28"/>' +
        '<path d="M110 124L110 162"/>' +
        '<path class="soft" d="M90 68C100 80 120 80 130 68M97 88h26M99 95h22M101 102h18"/>' +
        '<path class="soft" d="M40 86C60 82 74 84 84 90M180 86C160 82 146 84 136 90"/>' +
      "</g></g></svg>",
    turtle:
      '<svg viewBox="0 0 200 165"><g class="move">' +
        '<g class="flap"><path class="fill" d="M64 64C42 46 20 44 6 52C24 60 42 72 60 82Z"/><path class="fill" d="M136 64C158 46 180 44 194 52C176 60 158 72 140 82Z"/></g>' +
        '<path class="fill" d="M72 126C62 140 56 152 58 160C68 154 78 144 84 134Z"/><path class="fill" d="M128 126C138 140 144 152 142 160C132 154 122 144 116 134Z"/>' +
        '<ellipse class="fill" cx="100" cy="88" rx="44" ry="56"/>' +
        '<path d="M100 32C88 32 86 14 100 8C114 14 112 32 100 32Z"/>' +
        '<circle class="dot" cx="94" cy="18" r="2.2"/><circle class="dot" cx="106" cy="18" r="2.2"/>' +
        '<path class="soft" d="M100 62L116 74L111 96H89L84 74ZM100 32V62M116 74L143 68M84 74L57 68M111 96L130 124M89 96L70 124M100 144V118"/>' +
      "</g></svg>",
    school:
      '<svg viewBox="0 0 260 130"><defs><g id="oc-fish"><path class="fill" d="M0 0C8 -9 24 -9 32 0C24 9 8 9 0 0Z"/><path d="M32 0L43 -7L43 7Z"/><circle class="dot" cx="8" cy="-1" r="1.8"/></g></defs>' +
        '<g class="move">' +
          '<use href="#oc-fish" transform="translate(20 40)"/><use href="#oc-fish" transform="translate(70 22) scale(.85)"/>' +
          '<use href="#oc-fish" transform="translate(64 64) scale(.9)"/><use href="#oc-fish" transform="translate(118 44)"/>' +
          '<use href="#oc-fish" transform="translate(124 86) scale(.8)"/><use href="#oc-fish" transform="translate(170 20) scale(.75)"/>' +
          '<use href="#oc-fish" transform="translate(176 62) scale(.95)"/><use href="#oc-fish" transform="translate(214 98) scale(.7)"/>' +
        "</g></svg>",
    seahorse:
      '<svg viewBox="0 0 120 200"><g class="move">' +
        '<path class="fill" d="M70 20C58 14 44 18 42 30L14 34C10 35 10 41 14 42L44 44C46 52 52 58 58 62C46 74 40 92 46 108C52 124 66 128 70 144C72 132 78 122 82 110C92 90 92 68 80 54C86 40 82 24 70 20Z"/>' +
        '<path d="M70 144C74 160 64 176 52 174C42 172 40 160 48 156C54 153 60 158 58 164"/>' +
        '<path d="M66 18L68 7M74 21L82 12M79 27L89 22"/>' +
        '<path class="soft" d="M86 66C100 70 102 88 90 94"/>' +
        '<path class="soft" d="M52 78h16M48 90h20M48 102h19M54 114h16M60 126h12"/>' +
        '<circle class="dot pulse" cx="58" cy="30" r="3"/>' +
      "</g></svg>",
    angler:
      '<svg viewBox="0 0 220 170"><g class="move">' +
        '<path class="fill" d="M40 90C40 50 80 30 120 36C160 42 186 66 190 92L214 72L210 112L190 100C182 130 150 150 110 148C70 146 40 128 40 90Z"/>' +
        '<path d="M40 90C56 98 76 100 96 92"/>' +
        '<path class="soft" d="M46 92l4 -9l4 9l4 -10l4 10l4 -10l4 10l4 -9l4 9M54 96l4 8l4 -8l4 8l4 -8l4 8"/>' +
        '<circle cx="80" cy="66" r="8"/><circle class="dot" cx="82" cy="66" r="3.4"/>' +
        '<path class="soft" d="M130 40C140 26 156 30 160 46M120 110C130 124 146 126 150 114"/>' +
        '<path d="M94 38C86 10 58 4 42 18"/>' +
        '<g class="pulse" style="color:var(--neon-amber)"><circle class="dot" cx="40" cy="25" r="7"/><circle cx="40" cy="25" r="13" class="soft"/></g>' +
      "</g></svg>"
  };

  // Où les créatures apparaissent (en % de la hauteur de la page).
  var CAST = [
    { art: "jelly", top: 15, side: "end", x: "3%", w: 150, c: "--neon-pink", anim: "ocean-bob", dur: "6s" },
    { art: "school", top: 31, side: "start", x: "1%", w: 180, c: "--neon-cyan", anim: "ocean-swim", dur: "9s", flip: true },
    { art: "manta", top: 46, side: "end", x: "1%", w: 230, c: "--neon-violet", anim: "ocean-glide", dur: "8s" },
    { art: "seahorse", top: 61, side: "start", x: "3%", w: 90, c: "--neon-amber", anim: "ocean-bob", dur: "5s", flip: true },
    { art: "turtle", top: 74, side: "end", x: "3%", w: 160, c: "--neon-lime", anim: "ocean-glide", dur: "10s" }
  ];

  function el(html) {
    var d = document.createElement("div");
    d.innerHTML = html;
    return d.firstChild;
  }

  function creature(spec, style) {
    var node = el('<div class="creature" aria-hidden="true">' + ART[spec.art] + "</div>");
    node.dataset.side = spec.side;
    if (spec.flip) node.dataset.flip = "";
    node.style.cssText = style + "--x:" + spec.x + ";--w:" + spec.w + "px;--wm:" + Math.round(spec.w * .6) + "px;--c:var(" + spec.c + ");--anim:" + spec.anim + ";--dur:" + spec.dur + ";";
    return node;
  }

  function decorateHero() {
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var bubbles = "";
    var seeds = [[8, 6, 11, 0], [18, 10, 9, 3], [31, 5, 12, 6], [47, 8, 10, 1.5], [63, 12, 13, 4.5], [72, 6, 8, 2], [86, 9, 11, 7], [94, 5, 9, 5]];
    seeds.forEach(function (s) {
      bubbles += '<i style="left:' + s[0] + "%;--s:" + s[1] + "px;--d:" + s[2] + "s;--w:" + s[3] + 's"></i>';
    });
    var diver =
      '<div class="ocean-diver" aria-hidden="true"><span class="rope"></span>' +
        '<svg viewBox="0 0 80 240"><g fill="#052036" fill-opacity=".9" stroke="rgba(127,230,245,.55)" stroke-width="1.2">' +
          '<g class="kick"><path d="M36 78C30 60 16 44 5 27C17 31 29 30 40 17C51 30 63 31 75 27C64 44 50 60 44 78Z"/></g>' +
          '<path d="M36 76C33 98 30 120 29 141C26 159 25 177 27 192C28 198 32 201 36 202H44C48 201 52 198 53 192C55 177 54 159 51 141C50 120 47 98 44 76Z"/>' +
          '<path fill="none" d="M27 190C21 176 20 160 23 146M53 190C59 176 60 160 57 146"/>' +
          '<circle cx="40" cy="210" r="10"/>' +
          '<path fill="none" stroke="#7fe6f5" stroke-width="2.2" stroke-linecap="round" d="M34 211h12"/>' +
        "</g>" +
        '<g class="breath" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1.2"><circle cx="54" cy="198" r="2.5"/><circle cx="58" cy="182" r="3.2"/><circle cx="55" cy="164" r="2"/></g>' +
        "</svg>" +
      "</div>";
    hero.insertAdjacentHTML("afterbegin",
      '<div class="ocean-rays" aria-hidden="true"></div><div class="ocean-bubbles" aria-hidden="true">' + bubbles + "</div>" + diver);
  }

  function addLife() {
    var layer = el('<div class="ocean-life" aria-hidden="true"></div>');
    var tall = document.body.scrollHeight > 1700;
    CAST.forEach(function (spec, i) {
      if (!tall && i % 2) return; // pages courtes : moins de créatures
      layer.appendChild(creature(spec, "top:" + spec.top + "%;"));
    });
    // la baudroie des abysses vit tout en bas, dans le pied de page
    layer.appendChild(creature({ art: "angler", side: "end", x: "6%", w: 210, c: "--neon-cyan", anim: "ocean-glide", dur: "9s", flip: true }, "bottom:40px;"));
    document.body.insertBefore(layer, document.body.firstChild);

    var all = layer.querySelectorAll(".creature");
    if (reduce || !("IntersectionObserver" in window)) {
      all.forEach(function (c) { c.classList.add("lit"); });
      return;
    }
    // chaque créature s'allume quand elle arrive au milieu de l'écran ;
    // ses animations s'arrêtent quand elle n'est plus visible (batterie du téléphone)
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) e.target.classList.add("lit");
        e.target.querySelectorAll(".move,.pulse,.sway,.flap").forEach(function (n) {
          n.style.animationPlayState = e.isIntersecting ? "running" : "paused";
        });
      });
    }, { rootMargin: "0px 0px -25% 0px" });
    all.forEach(function (c) { io.observe(c); });
  }

  function depthGauge() {
    var gauge = el(
      '<div class="depth-gauge" role="status" aria-live="off" title="' + tx.depth + '">' +
        '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M5 13l7 7 7-7"/></svg>' +
        '<span class="m">0 m</span><span class="zone"></span>' +
      "</div>");
    var rail = el('<div class="depth-rail" aria-hidden="true"><i></i></div>');
    document.body.appendChild(rail);
    document.body.appendChild(gauge);
    var m = gauge.querySelector(".m");
    var zone = gauge.querySelector(".zone");
    var ticking = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      var d = Math.round(p * MAX_DEPTH);
      m.textContent = (d ? "−" : "") + d + " m";
      zone.textContent = "· " + tx.zones[d < 10 ? 0 : d < 30 ? 1 : d < 65 ? 2 : 3];
      rail.style.setProperty("--p", p.toFixed(4));
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function abyssNote() {
    var inner = document.querySelector("#site-footer .footer-inner > div");
    if (!inner) return;
    inner.insertAdjacentHTML("afterbegin", '<p class="abyss-note">' + tx.bottom + "</p>");
    var a = document.createElement("a");
    a.href = "#";
    a.className = "abyss-up";
    a.textContent = tx.up;
    a.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
    var p = document.createElement("p");
    p.appendChild(a);
    inner.appendChild(p);
  }

  function start() {
    decorateHero();
    abyssNote();
    addLife();
    depthGauge();
  }

  // app.js remplit l'en-tête, le pied de page et les annonces : on attend la fin du chargement.
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
