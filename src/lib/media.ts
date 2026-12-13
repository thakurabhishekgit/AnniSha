const driveId = (link: string) => {
  const m = /\/d\/([\w-]{10,})/.exec(link) || /[?&]id=([\w-]{10,})/.exec(link);
  return m ? m[1] : null;
};

const isGoogle = (link: string) => /google(usercontent)?\.com/.test(link);

/** Candidate URLs for an image, tried in order until one loads. */
export function imageSources(link: string | undefined, width: number) {
  if (!link) return [];
  const id = isGoogle(link) ? driveId(link) : null;
  if (!id) return [link];
  return [`https://lh3.googleusercontent.com/d/${id}=w${width}`, `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`];
}

export function audioUrl(link: string) {
  const id = isGoogle(link) ? driveId(link) : null;
  return id ? `https://drive.google.com/uc?export=download&id=${id}` : link;
}

const PALETTES = [[340, 30], [20, 45], [280, 330], [200, 300]];
const escXml = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);

export function placeholder(label: string, i = 0, w = 800, h = 1000) {
  const [a, b] = PALETTES[i % PALETTES.length];
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>` +
    `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${a},70%,88%)'/>` +
    `<stop offset='1' stop-color='hsl(${b},70%,80%)'/></linearGradient></defs>` +
    `<rect width='100%' height='100%' fill='url(#g)'/>` +
    `<text x='50%' y='47%' font-size='${w / 7}' text-anchor='middle'>📷</text>` +
    `<text x='50%' y='60%' font-family='Georgia,serif' font-size='${w / 20}' fill='#7a4b5c' text-anchor='middle'>${escXml(label)}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
