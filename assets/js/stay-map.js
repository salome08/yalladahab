// Petite carte sur la fiche d'un logement (listing.html et pages stay/).
// Jamais l'adresse exacte : un cercle autour de la localisation approximative (si l'hôte l'a cochée),
// sinon un cercle autour du centre du quartier. Un clic ouvre la carte en grand.
// Carte gratuite : Leaflet (assets/vendor/leaflet) + fond OpenStreetMap, comme assets/js/map.js.
(function () {
  "use strict";

  var POINT_RADIUS = 300; // mètres autour de la localisation approximative
  var AREA_RADIUS = 500;  // mètres autour du centre du quartier

  var TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  var ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

  // Où centrer la carte et quel cercle dessiner.
  function place(YD, l) {
    if (YD.hasPoint(l)) return { center: [Number(l.lat), Number(l.lng)], radius: POINT_RADIUS, zoom: 15 };
    var p = YD.AREA_POINTS[l.area];
    if (p) return { center: p, radius: AREA_RADIUS, zoom: 14 };
    // « Autre quartier de Dahab » ou « Près de Dahab » : tout Dahab, sans cercle.
    return { center: YD.DAHAB_CENTER, radius: 0, zoom: l.area === "near-dahab" ? 11 : 13 };
  }

  function build(el, spot, interactive) {
    var map = L.map(el, {
      center: spot.center,
      zoom: spot.zoom,
      zoomControl: interactive,
      dragging: interactive,
      touchZoom: interactive,
      doubleClickZoom: interactive,
      scrollWheelZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      tap: false,
      attributionControl: true
    });
    L.tileLayer(TILES, { maxZoom: 18, attribution: ATTRIBUTION }).addTo(map);
    map.attributionControl.setPrefix(false);
    if (spot.radius) {
      L.circle(spot.center, { radius: spot.radius, className: "stay-map-circle", interactive: false }).addTo(map);
    }
    return map;
  }

  // Carte en grand, par-dessus la page (Échap ou ✕ pour fermer).
  function openBig(YD, l, spot, opener) {
    var t = YD.t, esc = YD.esc;
    var box = document.createElement("div");
    box.className = "stay-map-big";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", t("listing.location"));
    box.innerHTML =
      '<div class="stay-map-big-inner">' +
        '<div class="stay-map-big-bar">' +
          "<strong>" + esc(t("listing.location")) + "</strong>" +
          '<a class="small" href="' + esc(YD.googleMapsUrl(l)) + '" target="_blank" rel="noopener">' + esc(t("listing.mapGoogle")) + "</a>" +
          '<button type="button" class="stay-map-close" aria-label="' + esc(t("lightbox.close")) + '">✕</button>' +
        "</div>" +
        '<div class="stay-map-big-map"></div>' +
      "</div>";
    document.body.appendChild(box);
    document.body.classList.add("no-scroll");
    var map = build(box.querySelector(".stay-map-big-map"), spot, true);
    setTimeout(function () { map.invalidateSize(); }, 0);
    var closeBtn = box.querySelector(".stay-map-close");
    closeBtn.focus();
    function close() {
      document.removeEventListener("keydown", onKey);
      map.remove();
      box.remove();
      document.body.classList.remove("no-scroll");
      if (opener) opener.focus();
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    closeBtn.addEventListener("click", close);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
  }

  document.addEventListener("yd:listing", function (e) {
    var YD = window.YD, l = e.detail && e.detail.listing;
    var el = document.getElementById("stay-map");
    if (!YD || !l || !el || !window.L) {
      if (el) el.hidden = true;
      return;
    }
    var spot = place(YD, l);
    build(el, spot, false);
    el.addEventListener("click", function () { openBig(YD, l, spot, el); });
    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openBig(YD, l, spot, el); }
    });
  });
})();
