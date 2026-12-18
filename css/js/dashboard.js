import { supabase, fetchQuakesWithCache, haversineKm, pollFlaskAlarm } from "./ortak.js";

const userEmailEl = document.getElementById("userEmail");
const btnLogout = document.getElementById("btnLogout");
const linkLogin = document.getElementById("linkLogin");
const locStatusEl = document.getElementById("locStatus");
const nearestQuakeEl = document.getElementById("nearestQuake");
const hardwareStatusEl = document.getElementById("hardwareStatus");

async function initAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user) {
    userEmailEl.textContent = session.user.email;
    btnLogout.style.display = "inline-flex";
    linkLogin.style.display = "none";
  } else {
    userEmailEl.textContent = "Misafir Modu";
    btnLogout.style.display = "none";
    linkLogin.style.display = "inline-flex";
  }
}

btnLogout.addEventListener("click", async () => {
  await supabase.auth.signOut();
  window.location.reload();
});

async function loadNearestQuake(userLat, userLon) {
  const { list, fromCache } = await fetchQuakesWithCache();
  if (!list.length) {
    nearestQuakeEl.textContent = "Deprem verisi alınamadı";
    return;
  }

  let nearest = null;
  let minDist = Infinity;
  for (const q of list) {
    const [lon, lat] = q.geojson?.coordinates || [0, 0];
    const dist = haversineKm(userLat, userLon, lat, lon);
    if (dist < minDist) {
      minDist = dist;
      nearest = { ...q, dist };
    }
  }

  if (nearest) {
    const suffix = fromCache ? " (önbellek)" : "";
    nearestQuakeEl.textContent = `${nearest.mag.toFixed(1)} — ${nearest.dist.toFixed(1)} km${suffix}`;
  }
}

async function checkHardware() {
  const alarm = await pollFlaskAlarm();
  if (!alarm) {
    hardwareStatusEl.textContent = "Bağlantı yok (çevrimdışı)";
    hardwareStatusEl.className = "value badge-warn";
    return;
  }
  if (alarm.active) {
    hardwareStatusEl.textContent = `ALARM! ${alarm.magnitude_g}g sarsıntı`;
    hardwareStatusEl.className = "value badge-warn";
  } else {
    hardwareStatusEl.textContent = "Bağlı — İzleniyor";
    hardwareStatusEl.className = "value badge-ok";
  }
}

if ("geolocation" in navigator) {
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      locStatusEl.textContent = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      loadNearestQuake(latitude, longitude);
    },
    () => {
      locStatusEl.textContent = "İzin verilmedi (varsayılan konum)";
      loadNearestQuake(39.998, 32.866);
    }
  );
} else {
  locStatusEl.textContent = "Konum desteklenmiyor";
  loadNearestQuake(39.998, 32.866);
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

initAuth();
checkHardware();
setInterval(checkHardware, 4000);
