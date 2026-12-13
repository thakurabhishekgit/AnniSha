import type { SiteConfig } from "@/config/site";

const isStr = (v: unknown): v is string => typeof v === "string";
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const strFields = (o: unknown, keys: string[]) => isObj(o) && keys.every((k) => isStr(o[k]));
const listOf = (v: unknown, ok: (x: unknown) => boolean) => Array.isArray(v) && v.every(ok);

/** Returns an error message, or null when `d` is a valid SiteConfig. */
export function validateConfig(d: unknown): string | null {
  if (!isObj(d)) return "Config must be an object";
  if (!strFields(d.dad, ["name", "call"])) return "dad needs name and call";
  if (!strFields(d.mom, ["name", "call"])) return "mom needs name and call";
  if (!listOf(d.kids, isStr) || !(d.kids as string[]).length) return "kids must be a non-empty list of names";
  if (!isStr(d.weddingDate) || !/^\d{4}-\d{2}-\d{2}$/.test(d.weddingDate) || isNaN(Date.parse(d.weddingDate)))
    return "weddingDate must be YYYY-MM-DD";
  if (d.anniversaryNumber !== null && !(Number.isInteger(d.anniversaryNumber) && (d.anniversaryNumber as number) > 0))
    return "anniversaryNumber must be a positive whole number or empty";
  for (const k of ["pageTitle", "shareText", "music", "footer"]) if (!isStr(d[k])) return `${k} must be text`;
  if (!strFields(d.intro, ["letter", "title", "button"]) || typeof (d.intro as Record<string, unknown>).show !== "boolean")
    return "intro is incomplete";
  if (!strFields(d.hero, ["tagline", "ringText"])) return "hero is incomplete";
  if (!strFields(d.thenAndNow, ["then", "now", "thenLabel", "nowLabel"])) return "thenAndNow is incomplete";
  if (!listOf(d.timeline, (x) => strFields(x, ["year", "icon", "title", "text"]))) return "Every timeline item needs year, icon, title and text";
  if (!listOf(d.photos, (x) => strFields(x, ["link", "caption"])) || !(d.photos as unknown[]).length) return "Add at least one photo";
  if (!listOf(d.reasons, isStr) || !(d.reasons as unknown[]).length) return "Add at least one reason";
  if (!strFields(d.letter, ["greeting", "signoff"]) || !listOf((d.letter as Record<string, unknown>).body, isStr)) return "letter is incomplete";
  if (!listOf(d.wishes, (x) => strFields(x, ["from", "message"]))) return "Every wish needs from and message";
  if (!strFields(d.finale, ["message", "closing"])) return "finale is incomplete";
  return null;
}

export const isConfig = (d: unknown): d is SiteConfig => validateConfig(d) === null;
