// Uebernimmt Aenderungen aus der Website-Verwaltung in assets/data/updates.json.
// Gleiche Regel wie assets/js/news-data.js: geloeschte Beitraege fallen weg,
// bearbeitete und eigene Beitraege kommen aus dem Worker.
import { readFile } from "node:fs/promises";

const SITE = "https://velocity.corepointgroup.net";

export function applyOverlay(posts, overlay) {
  if (!Array.isArray(overlay?.posts) || !Array.isArray(overlay.suppressedIds) || overlay.suppressedIds.some(id => typeof id !== "string"))
    throw new Error("Invalid news overlay.");
  const suppressed = new Set(overlay.suppressedIds), known = new Map(posts.map(p => [p.id, p]));
  const edited = overlay.posts.map(p => p.gallery || !known.get(p.id)?.gallery ? p : { ...p, gallery: known.get(p.id).gallery });
  return [...new Map([...posts.filter(p => !suppressed.has(p.id)), ...edited].map(p => [p.id, p])).values()]
    .sort((a, b) => Date.parse(b.publishedAt ?? 0) - Date.parse(a.publishedAt ?? 0));
}

// Ein Fehler bricht den Abgleich ab, damit Geloeschtes nicht wieder auftaucht.
export async function loadOverlay(fetcher = fetch) {
  const config = await readFile("config.js", "utf8").catch(error => { if (error.code === "ENOENT") return ""; throw error; });
  const api = config.match(/^window\.VELOCITY_API_URL\s*=\s*'(https:\/\/[^']+)'/m)?.[1]?.replace(/\/$/, "");
  if (!api) return null;
  const response = await fetcher(`${api}/news/overlay`, { headers: { Origin: SITE }, signal: AbortSignal.timeout(15000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`News overlay failed (HTTP ${response.status}).`);
  return response.json();
}
