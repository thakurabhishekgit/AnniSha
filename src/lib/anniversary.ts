import { site } from "@/config/site";

const [wy, wm, wd] = site.weddingDate.split("-").map(Number);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const weddingDate = () => new Date(wy, wm - 1, wd);
export const years = site.anniversaryNumber ?? new Date().getFullYear() - wy;

export function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

const joinNames = (a: string[]) => (a.length < 2 ? a[0] ?? "" : `${a.slice(0, -1).join(", ")} & ${a[a.length - 1]}`);

const tokens: Record<string, string | number> = {
  dad: site.dad.call,
  mom: site.mom.call,
  dadName: site.dad.name,
  momName: site.mom.name,
  kids: joinNames(site.kids),
  years,
  ordinal: ordinal(years),
  suffix: ordinal(years).replace(/^\d+/, ""),
  date: `${wd} ${MONTHS[wm - 1]} ${wy}`,
  weddingYear: wy,
  reasonsCount: site.reasons.length,
};

export const t = (s?: string) => String(s ?? "").replace(/\{(\w+)\}/g, (m, k: string) => (k in tokens ? String(tokens[k]) : m));

const addMonths = (d: Date, n: number) => {
  const r = new Date(d);
  r.setMonth(r.getMonth() + n);
  return r;
};

export function together(to: Date) {
  const w = weddingDate();
  let months = (to.getFullYear() - w.getFullYear()) * 12 + to.getMonth() - w.getMonth();
  if (addMonths(w, months) > to) months--;
  const s = Math.max(0, Math.floor((to.getTime() - addMonths(w, months).getTime()) / 1000));
  return {
    years: Math.max(0, Math.floor(months / 12)),
    months: Math.max(0, months % 12),
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    totalMonths: Math.max(0, months),
  };
}

export function nextAnniversary(now: Date) {
  const d0 = new Date(now);
  d0.setHours(0, 0, 0, 0);
  let next = new Date(d0.getFullYear(), wm - 1, wd);
  if (next < d0) next = new Date(d0.getFullYear() + 1, wm - 1, wd);
  return { days: Math.round((next.getTime() - d0.getTime()) / 864e5), number: next.getFullYear() - wy };
}
