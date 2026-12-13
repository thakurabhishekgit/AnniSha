# AnniSha 💖 — An Anniversary Surprise

An animated anniversary website built with Next.js 16, React 19, Tailwind CSS 4, Motion and Lenis smooth scrolling. No backend or database: it deploys to Vercel as a static page.

## The experience

1. **Envelope intro**: twinkling stars, a pulsing wax seal, then the envelope opens and the screen parts like curtains, with confetti and music.
2. **Hero**: a gold "23rd" with a rotating ring of text, the names revealed letter by letter, mouse parallax and scroll fade.
3. **Together For**: a live counter with rolling digits, count-up stats and a countdown to the anniversary.
4. **Then & Now**: a before/after photo slider that animates itself once to show it can be dragged.
5. **Our Love Story**: a timeline whose line draws itself as you scroll.
6. **Memory Lane**: a pinned horizontal-scroll polaroid gallery and a swipeable full-screen viewer.
7. **Reasons We Love You**: 3D tilting flip cards with a "discovered" progress bar and confetti once all are found.
8. **A Letter For You**: a handwritten-style letter that types itself out.
9. **Wishes**: two marquee rows of messages.
10. **Let's Celebrate**: a cake with one candle per year. Blow them out with a button or for real into the microphone for fireworks.

## Edit online at `/edit`

Open `https://<your-site>/edit`, enter the password, change anything and press **Save & publish**. The change is committed to `src/config/site.json` on GitHub, and Vercel rebuilds the site within about a minute.

One-time setup in Vercel → Settings → Environment Variables (then redeploy):

| Name | Value |
| --- | --- |
| `EDIT_PASSWORD` | any strong password for the editor |
| `GITHUB_TOKEN` | a GitHub fine-grained token with **Contents: Read and write** on this repo only |

## Customise by hand: `src/config/site.json`

- Names: `dad`, `mom`, `kids`. The wedding date is `weddingDate`.
- Tokens like `{mom}`, `{dad}`, `{kids}`, `{years}` and `{ordinal}` work in every text field.
- Photos: paste Google Drive share links into `photos[].link` and `thenAndNow`. Set each file to "Anyone with the link → Viewer".
- Music: put an mp3 at `public/music.mp3`.

## Develop

```bash
npm install
npm run dev
```

## Deploy on Vercel
Import the GitHub repo at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js automatically; click **Deploy**. Every push redeploys.
