import { haversineKm } from "./ortak.js";

const statusEl = document.getElementById("statusText");
const listEl = document.getElementById("assemblyList");
const CACHE_KEY = "sarsinti_net_assembly_cache";

const map = L.map("map").setView([39.9334, 32.8597], 14);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap",
}).addTo(map);

async function fetchAssemblyPoints(lat, lon, radiusMeters = 2500) {
  const query = `
    [out:json][timeout:15];
    (
      node["emergency"="assembly_point"](around:${radiusMeters},${lat},${lon});
      way["emergency"="assembly_point"](around:${radiusMeters},${lat},${lon});
    );
    out center;
  `;
  const url = "https://overpass-api.de/api/interpreter?data=" + encodeURIComponent(query);
  const res = await fetch(url);
  if (!res.ok) throw new Error("Overpass yanıt vermedi");
  const data = await res.json();
  return (data.elements || [])
    .map((el) => {
      const pLat = el.lat ?? el.center?.lat;
      const pLon = el.lon ?? el.center?.lon;
      if (typeof pLat !== "number" || typeof pLon !== "number") return null;
      return {
        id: el.id,
        name: el.tags?.name || "Toplanma Alanı",
        lat: pLat,
        lon: pLon,
        distKm: haversineKm(lat, lon, pLat, pLon),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.distKm - b.distKm);
}

function renderPoints(userLat, userLon, points) {
  map.setView([userLat, userLon], 15);
  L.marker([userLat, userLon]).addTo(map).bindPopup("Konumunuz");

  listEl.innerHTML = "";
  for (const pt of points.slice(0, 15)) {
    L.marker([pt.lat, pt.lon])
      .addTo(map)
      .bindPopup(`${pt.name} (${pt.distKm.toFixed(2)} km)`);

    const li = document.createElement("li");
    li.textContent = `${pt.name} — ${pt.distKm.toFixed(2)} km`;
    listEl.appendChild(li);
  }
}

navigator.geolocation.getCurrentPosition(
  async (pos) => {
    const { latitude: lat, longitude: lon } = pos.coords;
    statusEl.textContent = `Konum: ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    try {
      const points = await fetchAssemblyPoints(lat, lon);
      localStorage.setItem(CACHE_KEY, JSON.stringify({ lat, lon, points }));
      renderPoints(lat, lon, points);
    } catch {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (cached) {
        statusEl.textContent = "Çevrimdışı önbellek gösteriliyor.";
        renderPoints(cached.lat, cached.lon, cached.points);
      } else {
        statusEl.textContent = "Toplanma alanları alınamadı.";
      }
    }
  },
  () => {
    statusEl.textContent = "Konum izni verilmedi.";
  }
);
