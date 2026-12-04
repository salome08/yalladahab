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

  // ---------- Créatures (dessins originaux, traits « néon » inspirés de la vraie anatomie) ----------
  function r1(n) { return Math.round(n * 10) / 10; }
  function grad(id) {
    return '<defs><radialGradient id="' + id + '" cx="50%" cy="40%" r="60%">' +
      '<stop offset="0" stop-color="currentColor" stop-opacity=".38"/><stop offset=".6" stop-color="currentColor" stop-opacity=".12"/>' +
      '<stop offset="1" stop-color="currentColor" stop-opacity=".02"/></radialGradient></defs>';
  }
  // bord festonné de la méduse et ses tentacules fins
  function jellyParts() {
    var x0 = 30, x1 = 170, n = 16, w = (x1 - x0) / n, y = 92, rim = "", tents = "", k;
    for (k = 0; k < n; k++) {
      var a = x1 - k * w, b = a - w;
      rim += "Q" + r1(a - w / 2) + " " + (y + 9) + " " + r1(b) + " " + y;
    }
    for (k = 1; k < n; k += 1) {
      if (k % 2 && k !== 7 && k !== 9) continue;
      var x = x0 + k * w, len = 150 + ((k * 37) % 70), s = (k % 3) - 1, d = 1 + (k % 4);
      tents += '<path class="hair sway d' + d + '" d="M' + r1(x) + " " + (y + 4) + "C" + r1(x + 6 * s) + " " + (y + 40) + " " + r1(x - 8 * s) + " " + (y + 80) + " " + r1(x + 2 * s) + " " + (y + 110) +
        "S" + r1(x + 4) + " " + (y + len - 20) + " " + r1(x - 3 * s) + " " + (y + len) + '"/>';
    }
    return { rim: rim, tents: tents };
  }
  // bras buccaux en ruban plissé
  function oralArm(x0, dir, len, d) {
    var L = [], R = [], i, steps = 14;
    for (i = 0; i <= steps; i++) {
      var t = i / steps, y = 96 + t * len, cx = x0 + dir * (Math.sin(t * 3.2) * 9 + t * 6);
      var w = 7 * (1 - t * .75), frill = (i % 2 ? 3 : -1) * (1 - t * .5);
      L.push(r1(cx - w - frill) + " " + r1(y));
      R.unshift(r1(cx + w + frill) + " " + r1(y));
    }
    return '<path class="fill sway d' + d + '" d="M' + L.join("L") + "L" + R.join("L") + 'Z"/>';
  }
  // dents en aiguille du poisson des abysses
  function teeth() {
    var d = "", i;
    for (i = 0; i < 8; i++) {
      var xu = 40 + i * 7.5, yu = 84 + (xu - 36) * .19, lu = 15 - i * 1.3;
      var xl = 32 + i * 8, yl = 104 - (xl - 26) * .11, ll = 13 - i * 1.2;
      d += "M" + r1(xu) + " " + r1(yu) + "L" + r1(xu + 1.5) + " " + r1(yu + lu);
      d += "M" + r1(xl) + " " + r1(yl) + "L" + r1(xl + 2) + " " + r1(yl - ll);
    }
    return '<path class="thin" d="' + d + '"/>';
  }
  // petit poisson fusilier (tête à gauche)
  function fish(x, y, s, d) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><g class="wiggle d' + d + '">' +
      '<path class="fill" d="M0 0C6 -7 16 -10 28 -8C33 -7 36 -5 38 -3L46 -10C44 -5 43 -2 43 0C43 2 44 5 46 10L38 3C36 5 33 7 28 8C16 10 6 7 0 0Z"/>' +
      '<path class="thin" d="M14 -9C18 -14 26 -13 31 -7M13 1L19 5M22 7L27 10"/>' +
      '<path class="soft hair" d="M9 -5C11 -2 11 2 9 5M10 -1C20 -2 30 -1 38 0"/>' +
      '<circle class="hair" cx="5" cy="-1.5" r="2.2"/><circle class="dot" cx="5" cy="-1.5" r="1"/></g></g>';
  }

  var J = jellyParts();
  var ART = {
    jelly:
      '<svg viewBox="0 0 200 290">' + grad("g-jelly") + '<g class="move">' +
        J.tents +
        oralArm(94, -1, 120, 2) + oralArm(106, 1, 128, 4) + oralArm(99, -1, 96, 3) + oralArm(101, 1, 104, 1) +
        '<path fill="url(#g-jelly)" d="M30 92C28 48 62 18 100 18C138 18 172 48 170 92' + J.rim + 'Z"/>' +
        '<path class="soft" d="M44 88C46 58 70 38 100 38C130 38 154 58 156 88"/>' +
        '<path class="soft hair" d="M100 20V92M74 26Q64 58 60 92M126 26Q136 58 140 92M52 42Q42 66 42 92M148 42Q158 66 158 92M87 21Q82 56 80 92M113 21Q118 56 120 92"/>' +
        '<path class="pulse" d="M92 60a7 7 0 1 1 7 -8M108 60a7 7 0 1 0 -7 -8M92 66a7 7 0 1 0 7 8M108 66a7 7 0 1 1 -7 8"/>' +
      "</g></svg>",
    manta:
      '<svg viewBox="0 0 240 200">' + grad("g-manta") + '<g class="move"><g class="flap">' +
        '<path fill="url(#g-manta)" d="M120 50L136 51C168 57 204 71 236 104C220 104 198 108 180 116C164 122 150 130 140 142C134 150 128 156 124 162L116 162C112 156 106 150 100 142C90 130 76 122 60 116C42 108 20 104 4 104C36 71 72 57 104 51Z"/>' +
        '<path class="fill" d="M136 51C138 38 134 26 124 14C122 24 124 40 129 51ZM104 51C102 38 106 26 116 14C118 24 116 40 111 51Z"/><path class="soft hair" d="M132 47C131 36 128 26 124 18M108 47C109 36 112 26 116 18M112 52Q120 55 128 52"/>' +
        '<path class="thin" d="M140 56C172 62 204 76 230 101M100 56C68 62 36 76 10 101"/>' +
        '<path class="soft" d="M138 68C156 70 170 78 178 91C162 87 148 83 136 81ZM102 68C84 70 70 78 62 91C78 87 92 83 104 81Z"/>' +
        '<path class="soft hair" d="M108 58C107 92 110 130 116 160M132 58C133 92 130 130 124 160M184 104C170 100 156 100 144 104M56 104C70 100 84 100 96 104"/>' +
        '<path class="thin" d="M120 162C120 176 118 186 121 198"/><path class="soft" d="M115 158L120 151L125 158"/>' +
        '<g class="pulse"><circle class="dot" cx="114" cy="110" r="1.6"/><circle class="dot" cx="126" cy="116" r="1.4"/><circle class="dot" cx="118" cy="128" r="1.3"/></g>' +
      "</g></g></svg>",
    turtle:
      '<svg viewBox="0 0 200 210">' + grad("g-turtle") + '<g class="move">' +
        '<g class="row-l"><path class="fill" d="M60 76C40 64 18 60 2 66C4 72 14 80 30 88C40 94 50 98 56 98Z"/><path class="soft hair" d="M54 84C38 76 22 70 8 68M44 92C34 88 24 84 16 80"/><circle class="dot" cx="22" cy="74" r="1.4"/><circle class="dot" cx="34" cy="80" r="1.4"/><circle class="dot" cx="44" cy="86" r="1.3"/></g>' +
        '<g class="row-r"><path class="fill" d="M140 76C160 64 182 60 198 66C196 72 186 80 170 88C160 94 150 98 144 98Z"/><path class="soft hair" d="M146 84C162 76 178 70 192 68M156 92C166 88 176 84 184 80"/><circle class="dot" cx="178" cy="74" r="1.4"/><circle class="dot" cx="166" cy="80" r="1.4"/><circle class="dot" cx="156" cy="86" r="1.3"/></g>' +
        '<path class="fill" d="M128 166C140 170 150 180 152 192C142 192 130 184 122 174ZM72 166C60 170 50 180 48 192C58 192 70 184 78 174Z"/>' +
        '<path class="thin" d="M100 188V200"/>' +
        '<path fill="url(#g-turtle)" d="M100 50C126 50 146 64 150 94C154 126 140 158 118 174C110 180 104 184 100 188C96 184 90 180 82 174C60 158 46 126 50 94C54 64 74 50 100 50Z"/>' +
        '<path class="soft hair" d="M100 58C122 58 138 70 142 95C145 123 133 151 114 166C108 171 104 174 100 177C96 174 92 171 86 166C67 151 55 123 58 95C62 70 78 58 100 58Z"/>' +
        '<path class="soft" d="M89 62L111 62L114 82L100 88L86 82ZM86 82L100 88L114 82L117 108L100 116L83 108ZM83 108L100 116L117 108L116 134L100 142L84 134ZM84 134L100 142L116 134L112 156L100 162L88 156Z"/>' +
        '<path class="soft hair" d="M111 62L126 64M114 82L141 84M117 108L144 112M116 134L136 144M112 156L118 166M89 62L74 64M86 82L59 84M83 108L56 112M84 134L64 144M88 156L82 166"/>' +
        '<path class="fill" d="M100 50C92 50 88 42 88 32C88 20 94 12 100 12C106 12 112 20 112 32C112 42 108 50 100 50Z"/>' +
        '<path class="soft hair" d="M95 22L100 18L105 22L100 26ZM94 34L100 30L106 34L100 38Z"/>' +
        '<circle class="dot" cx="91.5" cy="26" r="1.8"/><circle class="dot" cx="108.5" cy="26" r="1.8"/>' +
      "</g></svg>",
    school:
      '<svg viewBox="0 0 270 130"><g class="move">' +
        fish(16, 46, 1, 1) + fish(64, 24, .86, 2) + fish(60, 74, .92, 3) + fish(110, 48, 1, 4) + fish(118, 96, .8, 1) +
        fish(160, 22, .76, 3) + fish(168, 68, .96, 2) + fish(214, 44, .72, 4) + fish(210, 100, .7, 1) +
      "</g></svg>",
    seahorse:
      '<svg viewBox="0 0 130 240">' + grad("g-sea") + '<g class="move">' +
        '<path fill="url(#g-sea)" d="M10 58L34 53C38 42 48 34 60 34C63 30 66 27 69 27C72 30 74 33 76 36C80 41 82 46 80 52C79 57 77 60 77 63C91 73 100 96 96 120C94 134 90 143 86 150L72 152C66 144 56 136 50 124C42 108 42 88 50 75C46 72 41 68 37 64L8 65Z"/>' +
        '<path d="M86 150C92 172 88 196 74 212C60 226 36 222 34 202C32 186 48 178 60 184C68 190 66 202 58 204"/>' +
        '<path d="M72 152C78 172 75 192 65 203C56 212 43 209 42 198C41 190 50 187 55 193"/>' +
        '<path class="soft hair" d="M78 160L84 158M77 170L86 169M76 180L86 181M72 190L82 194M66 199L74 205M57 205L60 214M47 203L44 212"/>' +
        '<path class="soft hair" d="M50 82Q66 86 82 78M47 92Q66 98 90 88M46 102Q66 108 93 98M47 112Q68 118 94 108M50 122Q68 128 93 118M55 132Q70 138 91 128M62 141Q74 146 88 138"/>' +
        '<path class="thin" d="M80 79L84 76M89 89L93 87M93 99L97 98M94 109L98 109M93 119L97 120M90 129L94 131"/>' +
        '<path class="fill" d="M95 98C106 100 112 112 108 126L95 128Z"/><path class="soft hair" d="M96 103L108 105M96 109L111 112M96 115L110 119M96 121L105 124"/>' +
        '<path class="soft" d="M79 64L88 60L88 70Z"/>' +
        '<path class="thin" d="M62 33L61 25M67 28L69 20M73 32L77 25"/>' +
        '<circle cx="60" cy="46" r="5"/><circle class="dot" cx="61" cy="46" r="2.2"/>' +
        '<path class="soft hair" d="M12 61L34 58"/>' +
      "</g></svg>",
    angler:
      '<svg viewBox="0 0 240 180">' + grad("g-angler") + '<g class="move">' +
        '<path fill="url(#g-angler)" d="M36 84C40 54 66 34 104 32C146 30 176 52 190 80L222 60C218 76 216 92 222 114L190 98C182 128 152 150 112 152C72 154 42 136 30 112C28 109 27 107 26 104C46 102 72 99 100 96C74 94 52 90 36 84Z"/>' +
        '<path d="M36 84C52 90 74 94 100 96M26 104C46 102 72 99 100 96"/>' +
        teeth() +
        '<circle cx="80" cy="62" r="5"/><circle class="dot" cx="81" cy="62" r="2"/>' +
        '<path class="soft" d="M126 104C138 100 150 106 156 118C144 122 132 116 126 104Z"/><path class="soft hair" d="M130 106L148 112M131 110L150 117"/>' +
        '<path class="soft hair" d="M140 38L144 48M150 36L152 47M160 40L160 50M196 76L216 64M196 84L216 80M196 92L216 98M196 98L216 110"/>' +
        '<g class="pulse d3"><circle class="dot" cx="120" cy="60" r="1.5"/><circle class="dot" cx="140" cy="70" r="1.5"/><circle class="dot" cx="158" cy="82" r="1.5"/><circle class="dot" cx="132" cy="88" r="1.3"/><circle class="dot" cx="170" cy="98" r="1.3"/><circle class="dot" cx="112" cy="130" r="1.3"/><circle class="dot" cx="140" cy="132" r="1.3"/></g>' +
        '<path d="M104 34C98 10 62 0 42 12C34 17 31 24 32 30"/>' +
        '<g class="pulse" style="color:var(--neon-pink)"><circle class="dot" cx="32" cy="35" r="6"/><circle class="thin" cx="32" cy="35" r="12"/><circle class="soft hair" cx="32" cy="35" r="19"/><path class="soft hair" d="M28 41L24 50M32 41V52M36 41L40 50"/></g>' +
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
    document.body.insertBefore(layer, document.body.firstChild);
    // la baudroie des abysses vit tout en bas, dans le pied de page (au-dessus de son fond noir)
    var footer = document.getElementById("site-footer");
    var abyss = el('<div class="ocean-life abyss-life" aria-hidden="true"></div>');
    abyss.appendChild(creature({ art: "angler", side: "start", x: "6%", w: 210, c: "--neon-violet", anim: "ocean-glide", dur: "9s" }, "top:60px;"));
    (footer || document.body).appendChild(abyss);

    var all = document.querySelectorAll(".ocean-life .creature");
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
    // tout en bas de la page, on ne peut pas descendre plus : la baudroie s'allume dès qu'elle est visible
    var ioBottom = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("lit"); });
    }, { threshold: .3 });
    all.forEach(function (c) { (c.parentNode === abyss ? ioBottom : io).observe(c); });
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
