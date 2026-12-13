# AnniSha 💖 — An Anniversary Surprise

A fully static, animated anniversary website. No backend, no database, so it deploys to Vercel as-is.

## The experience

1. **Envelope intro**: tap the wax seal, the envelope opens, music starts and confetti bursts.
2. **Hero**: a big gold "23rd", the couple's names in script and the wedding date.
3. **Together for**: a live counter (years → seconds) plus count-up stats (months, weeks, days, hours) and the number of days until the next anniversary.
4. **Then & Now**: drag a slider between the wedding photo and a recent one.
5. **Our Love Story**: an animated timeline of milestones.
6. **Memory Lane**: 15 polaroid photos with captions; tap for a full-screen viewer (arrow keys and swipe work).
7. **Reasons We Love You**: 23 flip cards.
8. **A Letter For You**: a handwritten-style letter that types itself out.
9. **Wishes**: messages from family and friends.
10. **Let's Celebrate**: a cake with one candle per year; blow them out for fireworks of confetti.
11. Floating hearts background, a scroll progress bar, sticky nav, music toggle and a share button.

## Customise: edit only `config.js`

- **Names**: `dad.name`, `mom.name` (real names) and `dad.call`, `mom.call` (Papa, Mummy).
- **Date**: `weddingDate`. The anniversary number (23rd) is calculated from it.
- **Text tokens** such as `{mom}`, `{dad}`, `{years}`, `{ordinal}` and `{kids}` work in every text field, so a name change shows up everywhere.
- **Photos**: paste Google Drive links into `photos[].link` and `thenAndNow`.

### Google Drive photos
1. Upload the photo to Drive, then right-click it and choose **Share**.
2. Under **General access**, choose **Anyone with the link** (Viewer).
3. Copy the link (`https://drive.google.com/file/d/FILE_ID/view?usp=sharing`) and paste it into `config.js`.

Until a link is added, a pretty placeholder is shown. Local files work too, for example `assets/photos/1.jpg`.

### Music
Put an mp3 at `assets/music.mp3`. Drive-hosted audio is unreliable, so a local file is recommended. If no file is found, the music button hides itself.

## Run locally
Open `index.html` in a browser, or run `npx serve .`.

## Deploy on Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repo `thakurabhishekgit/AnniSha`.
2. Framework preset: **Other**. Leave the build command empty and the output directory as `.`.
3. Click **Deploy**. Every `git push` redeploys automatically.
