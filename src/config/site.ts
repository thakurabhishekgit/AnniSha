/* =====================================================================
   All website content lives in ./site.json.
   Edit it at /edit on the live site (saves to GitHub → Vercel rebuilds),
   or edit site.json by hand and push.

   Tokens usable inside ANY text (replaced everywhere on the site):
     {dad} {mom}           → what you call them (Papa, Mummy)
     {dadName} {momName}   → their real names
     {kids}                → all kids' names ("A, B & C")
     {years} {ordinal}     → 23 / 23rd
     {date} {weddingYear}

   Photos: Google Drive share links like
     https://drive.google.com/file/d/FILE_ID/view?usp=sharing
   (Drive → Share → General access → "Anyone with the link" → Viewer)
   Files in /public also work, e.g. "/photos/1.jpg".
   ===================================================================== */

import data from "./site.json";

type Person = { name: string; call: string };

export type SiteConfig = {
  dad: Person;
  mom: Person;
  kids: string[];
  /** YYYY-MM-DD */
  weddingDate: string;
  /** null = auto (this year − wedding year) */
  anniversaryNumber: number | null;
  pageTitle: string;
  shareText: string;
  intro: { show: boolean; letter: string; title: string; button: string };
  /** mp3 in /public (e.g. "/music.mp3") or a link; "" hides the player */
  music: string;
  hero: { tagline: string; ringText: string };
  thenAndNow: { then: string; now: string; thenLabel: string; nowLabel: string };
  timeline: { year: string; icon: string; title: string; text: string }[];
  photos: { link: string; caption: string }[];
  reasons: string[];
  letter: { greeting: string; body: string[]; signoff: string };
  wishes: { from: string; message: string }[];
  finale: { message: string; closing: string };
  footer: string;
};

export const site: SiteConfig = data;
