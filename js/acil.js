import { supabase } from "./ortak.js";

const outEl = document.getElementById("outMsg");

function getLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve({ lat: null, lon: null });
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => resolve({ lat: null, lon: null })
    );
  });
}

async function logEmergency(eventType, target, message, coords) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("emergency_logs").insert({
    user_id: user.id,
    event_type: eventType,
    target,
    message,
    lat: coords.lat,
    lon: coords.lon,
  });
}

document.getElementById("btnTrapped").addEventListener("click", async () => {
  const coords = await getLocation();
  const locText = coords.lat ? `${coords.lat.toFixed(5)}, ${coords.lon.toFixed(5)}` : "Konum alınamadı";
  const msg = `ACİL DURUM! Enkaz altındayım. Konum: ${locText} | Saat: ${new Date().toLocaleTimeString("tr-TR")}`;
  outEl.textContent = msg;
  await logEmergency("enkaz_altindayim", "112_ve_kisiler", msg, coords);
});

document.getElementById("btnFelt").addEventListener("click", async () => {
  const coords = await getLocation();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    await supabase.from("quake_reports").insert({
      user_id: user.id,
      intensity: "hissedildi",
      lat: coords.lat,
      lon: coords.lon,
    });
  }
  outEl.textContent = "Deprem yaşadım bildiriminiz kaydedildi.";
});

document.getElementById("btnUnitMsg").addEventListener("click", async () => {
  const unit = document.getElementById("unitSelect").value;
  const coords = await getLocation();
  const locText = coords.lat ? `${coords.lat.toFixed(5)}, ${coords.lon.toFixed(5)}` : "Konum alınamadı";
  const msg = `${unit} için acil destek talebi. Konum: ${locText}`;
  outEl.textContent = msg;
  await logEmergency("yetkili_birim", unit, msg, coords);
});
