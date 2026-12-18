import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const SUPABASE_URL = "https://PROJE_ID.supabase.co";
export const SUPABASE_ANON_KEY = "SUPABASE_ANON_KEY";
export const FLASK_BASE_URL = "http://localhost:5000";
export const KANDILLI_URL = "https://api.orhanaydogdu.com.tr/deprem/kandilli/live";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function fetchQuakesWithCache() {
  const cacheKey = "sarsinti_net_quakes_cache";
  try {
    const res = await fetch(KANDILLI_URL);
    if (!res.ok) throw new Error("API yanıt vermedi");
    const json = await res.json();
    const list = Array.isArray(json.result) ? json.result : [];
    localStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), list }));
    return { list, fromCache: false };
  } catch {
    const raw = localStorage.getItem(cacheKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { list: parsed.list || [], fromCache: true, savedAt: parsed.savedAt };
    }
    return { list: [], fromCache: true, savedAt: null };
  }
}

export async function pollFlaskAlarm() {
  try {
    const res = await fetch(`${FLASK_BASE_URL}/api/alarm/latest`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
