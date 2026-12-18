import { supabase, fetchQuakesWithCache, pollFlaskAlarm } from "./ortak.js";

const listEl = document.getElementById("testResults");

document.getElementById("btnRunTests").addEventListener("click", async () => {
  const checks = [];

  const { data: { session } } = await supabase.auth.getSession();
  checks.push({ name: "Oturum Geçerliliği", ok: Boolean(session) });

  const quakeRes = await fetchQuakesWithCache();
  checks.push({ name: "Kandilli API / Önbellek", ok: quakeRes.list.length > 0 });

  const flaskRes = await pollFlaskAlarm();
  checks.push({ name: "Flask Köprü Sunucu", ok: flaskRes !== null });

  checks.push({ name: "Konum API Desteği", ok: "geolocation" in navigator });
  checks.push({ name: "Kamera API Desteği", ok: Boolean(navigator.mediaDevices?.getUserMedia) });
  checks.push({ name: "İvmeölçer (DeviceMotion)", ok: "DeviceMotionEvent" in window });

  listEl.innerHTML = checks
    .map((c) => `<li>${c.ok ? "🟢" : "🔴"} ${c.name}</li>`)
    .join("");
});
