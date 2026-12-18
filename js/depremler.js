import { fetchQuakesWithCache, haversineKm } from "./ortak.js";

const DEFAULT_LAT = 39.998;
const DEFAULT_LON = 32.866;

const statusEl = document.getElementById("statusEl");
const listEl = document.getElementById("quakeList");
const bannerEl = document.getElementById("alertBanner");
const radiusFilter = document.getElementById("radiusFilter");
const magFilter = document.getElementById("magFilter");

let userLat = DEFAULT_LAT;
let userLon = DEFAULT_LON;

async function loadQuakes() {
  const { list, fromCache } = await fetchQuakesWithCache();
  statusEl.textContent = fromCache
    ? "Çevrimdışı önbellek gösteriliyor (veriler güncel olmayabilir)."
    : `Canlı veri güncellendi (${list.length} kayıt).`;

  const maxR = Number(radiusFilter.value);
  const minM = Number(magFilter.value);

  let dangerDetected = false;
  const filtered = list
    .map((q) => {
      const [lon, lat] = q.geojson?.coordinates || [0, 0];
      const dist = haversineKm(userLat, userLon, lat, lon);
      if (dist <= 50 && q.mag >= 5.0) dangerDetected = true;
      return { ...q, dist };
    })
    .filter((q) => q.dist <= maxR && q.mag >= minM);

  bannerEl.style.display = dangerDetected ? "block" : "none";
  listEl.innerHTML = filtered.length
    ? filtered
        .map(
          (q) =>
            `<li><strong>${q.mag.toFixed(1)}</strong> — ${q.title} | ${q.dist.toFixed(1)} km | Derinlik: ${q.depth} km | ${q.date}</li>`
        )
        .join("")
    : "<li>Seçili filtrede deprem kaydı bulunamadı.</li>";
}

radiusFilter.addEventListener("change", loadQuakes);
magFilter.addEventListener("change", loadQuakes);
document.getElementById("btnRefresh").addEventListener("click", loadQuakes);

if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userLat = pos.coords.latitude;
      userLon = pos.coords.longitude;
      loadQuakes();
    },
    loadQuakes
  );
} else {
  loadQuakes();
}
