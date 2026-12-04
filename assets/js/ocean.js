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
  var TENT = function (x, d, len) {
    return '<path class="thin sway d' + d + '" d="M' + x + ' 94C' + (x - 8) + ' 120 ' + (x + 8) + ' 146 ' + x + ' 172C' + (x - 7) + ' 196 ' + (x + 6) + ' 214 ' + x + ' ' + len + '"/>';
  };
  var FISH = function (x, y, s, d) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><g class="wiggle d' + d + '">' +
      '<path class="fill" d="M0 0C6 -8 20 -10 30 -4L39 -10L36 0L39 10L30 4C20 10 6 8 0 0Z"/>' +
      '<path class="thin" d="M12 -7L17 -13L23 -8M8 1Q18 3 28 0"/><circle class="dot" cx="6" cy="-1.5" r="1.7"/></g></g>';
  };
  var ART = {
    jelly:
      '<svg viewBox="0 0 200 240"><g class="move">' +
        TENT(46, 1, 214) + TENT(62, 3, 230) + TENT(78, 2, 206) + TENT(122, 4, 226) + TENT(138, 1, 210) + TENT(154, 3, 232) +
        '<path class="thick sway d2" d="M93 100C84 118 101 132 90 150C81 166 98 178 89 200"/>' +
        '<path class="thick sway d4" d="M107 100C116 118 99 132 110 150C119 166 102 178 111 200"/>' +
        '<path class="fill" d="M38 90C36 40 70 22 100 22C130 22 164 40 162 90C154 96 146 88 138 94C130 100 122 90 114 96C106 102 94 102 86 96C78 90 70 100 62 94C54 88 46 96 38 90Z"/>' +
        '<path class="soft" d="M58 84C58 54 78 40 100 40C122 40 142 54 142 84"/>' +
        '<path class="soft thin" d="M100 40V92M82 45Q75 66 73 90M118 45Q125 66 127 90M66 52Q58 70 56 90M134 52Q142 70 144 90"/>' +
        '<path class="pulse thin" d="M93 60a7 7 0 0 1 7 -8M107 60a7 7 0 0 0 -7 -8M93 64a7 7 0 0 0 7 8M107 64a7 7 0 0 1 -7 8"/>' +
        '<g class="pulse d2"><circle class="dot" cx="46" cy="92" r="2.2"/><circle class="dot" cx="62" cy="95" r="2.2"/><circle class="dot" cx="78" cy="95" r="2.2"/><circle class="dot" cx="94" cy="99" r="2.2"/><circle class="dot" cx="106" cy="99" r="2.2"/><circle class="dot" cx="122" cy="95" r="2.2"/><circle class="dot" cx="138" cy="95" r="2.2"/><circle class="dot" cx="154" cy="92" r="2.2"/></g>' +
      "</g></svg>",
    manta:
      '<svg viewBox="0 0 220 170"><g class="move"><g class="flap">' +
        '<path class="fill" d="M110 40C96 40 84 46 74 56C56 60 30 72 6 96C40 94 62 98 80 108C90 116 100 122 110 124C120 122 130 116 140 108C158 98 180 94 214 96C190 72 164 60 146 56C136 46 124 40 110 40Z"/>' +
        '<path d="M98 42C94 32 90 28 83 28M122 42C126 32 130 28 137 28"/>' +
        '<path class="thin" d="M110 124C110 140 108 152 112 166"/>' +
        '<path class="soft" d="M92 52C100 46 120 46 128 52"/><path class="soft thin" d="M96 64C104 70 116 70 124 64"/>' +
        '<path class="soft thin" d="M97 88h26M99 94h22M101 100h18M30 88C56 80 74 84 86 92M190 88C164 80 146 84 134 92M50 78C66 72 78 74 88 80M170 78C154 72 142 74 132 80"/>' +
        '<g class="pulse"><circle class="dot" cx="110" cy="108" r="1.8"/><circle class="dot" cx="64" cy="86" r="1.6"/><circle class="dot" cx="156" cy="86" r="1.6"/></g>' +
      "</g></g></svg>",
    turtle:
      '<svg viewBox="0 0 200 190"><g class="move">' +
        '<g class="row-l"><path class="fill" d="M58 70C40 56 20 50 6 56C14 62 30 72 54 84Z"/><path class="soft thin" d="M54 76C38 66 24 60 12 57"/><circle class="dot" cx="30" cy="61" r="1.8"/><circle class="dot" cx="42" cy="67" r="1.6"/></g>' +
        '<g class="row-r"><path class="fill" d="M142 70C160 56 180 50 194 56C186 62 170 72 146 84Z"/><path class="soft thin" d="M146 76C162 66 176 60 188 57"/><circle class="dot" cx="170" cy="61" r="1.8"/><circle class="dot" cx="158" cy="67" r="1.6"/></g>' +
        '<path class="fill" d="M66 146C56 160 52 172 56 180C64 174 72 164 78 156Z"/><path class="fill" d="M134 146C144 160 148 172 144 180C136 174 128 164 122 156Z"/>' +
        '<path class="thin" d="M100 164V176"/>' +
        '<path class="fill" d="M100 40C130 40 148 64 148 98C148 134 128 160 100 164C72 160 52 134 52 98C52 64 70 40 100 40Z"/>' +
        '<path class="soft thin" d="M100 48C126 48 140 68 140 98C140 130 124 152 100 156C76 152 60 130 60 98C60 68 74 48 100 48Z"/>' +
        '<path class="soft" d="M100 58L114 67V84L100 92L86 84V67ZM100 92L114 100V119L100 128L86 119V100ZM100 128L112 136L100 152L88 136Z"/>' +
        '<path class="soft thin" d="M114 67L134 58M114 84L141 90M114 119L140 126M112 136L126 150M86 67L66 58M86 84L59 90M86 119L60 126M88 136L74 150"/>' +
        '<path d="M100 40C90 40 88 24 92 16C95 10 105 10 108 16C112 24 110 40 100 40Z"/>' +
        '<circle class="dot" cx="95.5" cy="20" r="1.8"/><circle class="dot" cx="104.5" cy="20" r="1.8"/>' +
        '<g class="pulse"><circle class="dot" cx="100" cy="75" r="2"/><circle class="dot" cx="100" cy="110" r="2"/><circle class="dot" cx="124" cy="104" r="1.6"/><circle class="dot" cx="76" cy="104" r="1.6"/></g>' +
      "</g></svg>",
    school:
      '<svg viewBox="0 0 260 130"><g class="move">' +
        FISH(20, 44, 1, 1) + FISH(66, 22, .85, 2) + FISH(62, 70, .9, 3) + FISH(112, 46, 1, 4) + FISH(120, 92, .8, 1) +
        FISH(162, 22, .75, 3) + FISH(170, 66, .95, 2) + FISH(212, 44, .7, 4) + FISH(206, 100, .7, 1) +
      "</g></svg>",
    seahorse:
      '<svg viewBox="0 0 120 210"><g class="move">' +
        '<path class="fill" d="M22 45L38 42C42 30 54 22 66 24C78 26 84 36 82 48C80 56 76 60 78 66C92 76 98 100 90 120C86 130 82 136 80 144L70 144C66 134 54 128 50 112C46 98 46 84 52 72C48 64 44 58 40 54L22 52Z"/>' +
        '<path d="M80 144C84 160 82 176 72 186C62 196 46 192 46 180C46 170 58 166 64 174C68 180 62 186 58 182"/>' +
        '<path class="soft thin" d="M70 144C72 160 70 172 62 180"/>' +
        '<path class="thin" d="M61 24L60 16M67 24L69 15M72 27L77 19"/>' +
        '<circle cx="60" cy="38" r="4.5"/><circle class="dot" cx="60" cy="38" r="2"/>' +
        '<path class="soft" d="M92 90C108 90 112 110 92 118"/><path class="soft thin" d="M94 95L106 97M94 101L109 104M93 107L106 111"/>' +
        '<path class="soft thin" d="M54 78Q66 82 80 74M50 90Q66 96 88 88M50 102Q68 108 90 100M52 114Q68 120 88 112M58 126Q70 131 84 126M66 136Q74 140 82 136"/>' +
        '<path class="soft thin" d="M74 62C82 60 84 66 78 68"/>' +
        '<g class="pulse"><circle class="dot" cx="86" cy="80" r="1.8"/><circle class="dot" cx="91" cy="96" r="1.8"/><circle class="dot" cx="88" cy="112" r="1.8"/><circle class="dot" cx="80" cy="128" r="1.6"/></g>' +
      "</g></svg>",
    angler:
      '<svg viewBox="0 0 220 170"><g class="move">' +
        '<path class="fill" d="M40 90C40 50 80 30 120 36C160 42 186 66 190 92L214 72L210 112L190 100C182 130 150 150 110 148C70 146 40 128 40 90Z"/>' +
        '<path d="M40 90C56 98 76 100 96 92"/>' +
        '<path class="soft thin" d="M46 92l4 -9l4 9l4 -10l4 10l4 -10l4 10l4 -9l4 9M54 96l4 8l4 -8l4 8l4 -8l4 8"/>' +
        '<circle cx="80" cy="66" r="8"/><circle class="dot" cx="82" cy="66" r="3.4"/>' +
        '<path class="soft" d="M130 40C140 26 156 30 160 46M116 104C128 102 140 108 148 120C134 122 124 116 116 104Z"/>' +
        '<path class="soft thin" d="M136 36L140 46M146 32L148 44M154 34L154 46M126 108L130 115M136 111L139 118M196 84L208 78M196 94L208 98"/>' +
        '<g class="pulse d3"><circle class="dot" cx="110" cy="80" r="1.8"/><circle class="dot" cx="130" cy="88" r="1.8"/><circle class="dot" cx="150" cy="96" r="1.8"/><circle class="dot" cx="168" cy="98" r="1.6"/><circle class="dot" cx="120" cy="126" r="1.6"/></g>' +
        '<path d="M94 38C86 10 58 4 42 18"/>' +
        '<g class="pulse" style="color:var(--neon-pink)"><circle class="dot" cx="40" cy="25" r="7"/><circle class="thin" cx="40" cy="25" r="13"/><circle class="soft thin" cx="40" cy="25" r="19"/></g>' +
      "</g></svg>"
  };

  // Où les créatures apparaissent (en % de la hauteur de la page).
  var CAST = [
    { art: "jelly", top: 15, side: "end", x: "3%", w: 150, c: "--neon-pink", anim: "ocean-bob", dur: "6s" },
    { art: "school", top: 31, side: "start", x: "1%", w: 190, c: "--neon-cyan", anim: "ocean-school", dur: "16s", flip: true },
    { art: "manta", top: 46, side: "end", x: "1%", w: 230, c: "--neon-violet", anim: "ocean-glide", dur: "8s" },
    { art: "seahorse", top: 61, side: "start", x: "3%", w: 90, c: "--neon-pink", anim: "ocean-bob", dur: "5s", flip: true },
    { art: "turtle", top: 74, side: "end", x: "3%", w: 160, c: "--neon-cyan", anim: "ocean-glide", dur: "10s" }
  ];

  function el(html) {
    var d = document.createElement("div");
    d.innerHTML = html;
    return d.firstChild;
  }

  function creature(spec, style) {
    var node = el('<div class="creature" aria-hidden="true">' + ART[spec.art] + "</div>");
    node.dataset.side = spec.side;
    node.dataset.art = spec.art;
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
    layer.appendChild(creature({ art: "angler", side: "end", x: "6%", w: 210, c: "--neon-violet", anim: "ocean-glide", dur: "9s", flip: true }, "bottom:40px;"));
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
        e.target.querySelectorAll(".move,.pulse,.sway,.flap,.wiggle,.row-l,.row-r").forEach(function (n) {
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
