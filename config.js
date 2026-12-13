/* =====================================================================
   ✨ EDIT EVERYTHING HERE — this is the only file you need to change ✨

   Tokens you can use inside ANY text below (they are replaced everywhere):
     {dad} {mom}           → what you call them (e.g. Papa, Mummy)
     {dadName} {momName}   → their real names
     {kids}                → all kids' names joined ("A, B & C")
     {years} {ordinal}     → 23 / 23rd   (auto-calculated from weddingDate)
     {date} {weddingYear} {thisYear}

   Photos: paste Google Drive share links like
     https://drive.google.com/file/d/FILE_ID/view?usp=sharing
   (Drive → Share → General access → "Anyone with the link" → Viewer)
   Local files also work, e.g. "assets/photos/1.jpg".
   ===================================================================== */

window.CONFIG = {
  dad: { name: "Dad's Name", call: "Papa" },
  mom: { name: "Mom's Name", call: "Mummy" },
  kids: ["Abhishek"],

  weddingDate: "2003-12-15", // YYYY-MM-DD  ← set the real wedding date
  anniversaryNumber: null, // null = auto (this year − wedding year). Or force e.g. 23

  pageTitle: "Happy {ordinal} Anniversary, {dad} & {mom} ❤",
  shareText: "Celebrating {years} beautiful years of {dad} & {mom} 💖",

  gate: {
    show: true,
    letter: "For the most\nbeautiful couple\nwe know",
    title: "A little surprise for {mom} & {dad}…",
    button: "Open with love 💌",
  },

  // Best: put an mp3 at assets/music.mp3. Drive audio links work only sometimes.
  // Set to "" to hide the music button.
  music: "assets/music.mp3",

  thenAndNow: {
    then: "", // wedding photo link
    now: "", // recent photo link (same pose = extra magic)
    thenLabel: "{weddingYear}",
    nowLabel: "{thisYear}",
  },

  timeline: [
    { year: "{weddingYear}", icon: "💍", title: "The Wedding Day", text: "Two hearts, one promise — and the beginning of our whole world." },
    { year: "20XX", icon: "🏡", title: "Our First Home", text: "Small rooms, big dreams, and a lot of chai." },
    { year: "20XX", icon: "👶", title: "The Family Grew", text: "And then came {kids} — the chaos you happily signed up for." },
    { year: "20XX", icon: "🌏", title: "Adventures Together", text: "Road trips, festivals, late-night talks and countless memories." },
    { year: "20XX", icon: "🌱", title: "Building Dreams", text: "Through every high and every storm, always side by side." },
    { year: "{thisYear}", icon: "✨", title: "{ordinal} Anniversary", text: "{years} years later, still choosing each other every single day." },
  ],

  // 10–15 memories. caption is shown on the polaroid and in the full-screen view.
  photos: [
    { link: "", caption: "Where it all began" },
    { link: "", caption: "The wedding day" },
    { link: "", caption: "First trip together" },
    { link: "", caption: "Our first home" },
    { link: "", caption: "Welcome, little one" },
    { link: "", caption: "Festival vibes" },
    { link: "", caption: "Family vacation" },
    { link: "", caption: "Silly faces" },
    { link: "", caption: "Birthday smiles" },
    { link: "", caption: "Sunday mornings" },
    { link: "", caption: "Still holding hands" },
    { link: "", caption: "Dressed up & dazzling" },
    { link: "", caption: "Laughing together" },
    { link: "", caption: "Our happy family" },
    { link: "", caption: "Forever & always" },
  ],

  reasons: [
    "The way you still make each other laugh after all these years.",
    "You showed us what a real partnership looks like.",
    "{dad}'s patience and {mom}'s strength — the perfect team.",
    "Every quiet sacrifice you made so we could dream loudly.",
    "Sunday mornings that always felt like home.",
    "You never let a fight end without making up.",
    "Your love for each other is our biggest lesson.",
    "{mom} saves the best piece for {dad} — and he gives it back.",
    "Late-night talks over chai.",
    "You believed in us even when we didn't.",
    "You turned a house into a home.",
    "Your inside jokes we still don't understand.",
    "How you celebrate even the smallest wins.",
    "You stood by each other through every storm.",
    "You make ordinary days feel special.",
    "Your endless blessings and prayers.",
    "Family trips — and the beautiful chaos in the car.",
    "You taught us respect, kindness and honesty.",
    "{dad}'s terrible jokes, and {mom} laughing anyway.",
    "You still hold hands.",
    "You give without ever keeping count.",
    "Every festival feels magical because of you.",
    "Because you chose each other — every day, for {years} years.",
  ],

  letter: {
    greeting: "Dear {mom} & {dad},",
    body: [
      "Happy {ordinal} anniversary! {years} years ago you made a promise to each other, and every single day since, you have kept it — through the easy days and the hard ones.",
      "Everything we know about love, we learned by watching you. The way you care for each other, laugh together, and hold the family together is the most beautiful thing we have ever seen.",
      "Thank you for every sacrifice, every blessing, every hug and every lesson. We are who we are because of you.",
      "Here's to many, many more years of love, laughter and togetherness. We love you endlessly.",
    ],
    signoff: "With all our love,\n{kids}",
  },

  wishes: [
    { from: "{kids}", message: "You two are our forever role models. Happy anniversary!" },
    { from: "Family", message: "Wishing you a lifetime of love and happiness together." },
    { from: "Friends", message: "{years} years and still the cutest couple we know!" },
  ],

  finale: {
    button: "Make a wish & blow the candles 🌬️",
    message: "May your love keep growing brighter with every passing year. Happy {ordinal} Anniversary, {dad} & {mom}! 💖",
  },

  footer: "Made with ♥ by {kids}",
};
