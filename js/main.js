(function () {
  "use strict";

  const C = window.CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  /* ---------- Dates & text tokens ---------- */
  const [wy, wm, wd] = C.weddingDate.split("-").map(Number);
  const wedding = new Date(wy, wm - 1, wd);
  const now = new Date();
  const years = C.anniversaryNumber || now.getFullYear() - wy;
  const ordinal = (n) => {
    const s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };
  const joinNames = (a) => (a.length < 2 ? a[0] || "" : a.slice(0, -1).join(", ") + " & " + a[a.length - 1]);

  const tokens = {
    dad: C.dad.call,
    mom: C.mom.call,
    dadName: C.dad.name,
    momName: C.mom.name,
    kids: joinNames(C.kids),
    years,
    ordinal: ordinal(years),
    suffix: ordinal(years).replace(/^\d+/, ""),
    date: wedding.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }),
    weddingYear: wy,
    thisYear: now.getFullYear(),
    reasonsCount: C.reasons.length,
  };
  const t = (s) => String(s ?? "").replace(/\{(\w+)\}/g, (m, k) => (k in tokens ? tokens[k] : m));

  document.title = t(C.pageTitle);
  $$("[data-t]").forEach((n) => (n.textContent = t(n.dataset.t)));

  /* ---------- Images (Google Drive aware) ---------- */
  const driveId = (link) => {
    const m = /\/d\/([\w-]{10,})/.exec(link) || /[?&]id=([\w-]{10,})/.exec(link);
    return m ? m[1] : null;
  };
  const imgSources = (link, size) => {
    if (!link) return [];
    const id = /google/.test(link) ? driveId(link) : null;
    if (!id) return [link];
    return [`https://lh3.googleusercontent.com/d/${id}=w${size}`, `https://drive.google.com/thumbnail?id=${id}&sz=w${size}`];
  };
  const mediaUrl = (link) => {
    const id = /google/.test(link) ? driveId(link) : null;
    return id ? `https://drive.google.com/uc?export=download&id=${id}` : link;
  };
  const escXml = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const placeholder = (label, i = 0, w = 800, h = 1000) => {
    const hues = [[340, 30], [20, 45], [280, 330], [200, 300]][i % 4];
    const svg =
      `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>` +
      `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${hues[0]},70%,88%)'/>` +
      `<stop offset='1' stop-color='hsl(${hues[1]},70%,80%)'/></linearGradient></defs>` +
      `<rect width='100%' height='100%' fill='url(#g)'/>` +
      `<text x='50%' y='47%' font-size='${w / 7}' text-anchor='middle'>📷</text>` +
      `<text x='50%' y='60%' font-family='Georgia,serif' font-size='${w / 20}' fill='#7a4b5c' text-anchor='middle'>${escXml(label)}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
  function loadImg(img, link, size, fallback) {
    const srcs = [...imgSources(link, size), fallback].filter(Boolean);
    let k = 0;
    img.classList.remove("loaded");
    img.referrerPolicy = "no-referrer";
    img.onload = () => img.classList.add("loaded");
    img.onerror = () => {
      if (++k < srcs.length) img.src = srcs[k];
    };
    img.removeAttribute("src");
    img.src = srcs[0];
  }

  /* ---------- Canvas helpers ---------- */
  function setupCanvas(cv) {
    const ctx = cv.getContext("2d");
    const fit = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = innerWidth * d;
      cv.height = innerHeight * d;
      cv.style.width = innerWidth + "px";
      cv.style.height = innerHeight + "px";
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    fit();
    addEventListener("resize", fit);
    return ctx;
  }
  function heart(ctx, x, y, s) {
    const top = y - s / 2;
    ctx.beginPath();
    ctx.moveTo(x, top + s * 0.3);
    ctx.bezierCurveTo(x, top, x - s / 2, top, x - s / 2, top + s * 0.3);
    ctx.bezierCurveTo(x - s / 2, top + s * 0.6, x, top + s * 0.8, x, top + s);
    ctx.bezierCurveTo(x, top + s * 0.8, x + s / 2, top + s * 0.6, x + s / 2, top + s * 0.3);
    ctx.bezierCurveTo(x + s / 2, top, x, top, x, top + s * 0.3);
    ctx.fill();
  }

  /* ---------- Floating hearts background ---------- */
  if (!reduceMotion) {
    const ctx = setupCanvas($("#hearts"));
    const colors = ["242,167,189", "233,196,106", "255,248,240"];
    const make = (anywhere) => ({
      x: Math.random() * innerWidth,
      y: anywhere ? Math.random() * innerHeight : innerHeight + 30,
      s: 6 + Math.random() * 16,
      v: 0.25 + Math.random() * 0.6,
      a: 0.08 + Math.random() * 0.22,
      ph: Math.random() * 6.28,
      c: colors[(Math.random() * colors.length) | 0],
    });
    const hs = Array.from({ length: innerWidth < 700 ? 16 : 30 }, () => make(true));
    (function loop() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      hs.forEach((h, i) => {
        h.y -= h.v;
        h.ph += 0.01;
        if (h.y < -30) hs[i] = make(false);
        ctx.fillStyle = `rgba(${h.c},${h.a})`;
        heart(ctx, h.x + Math.sin(h.ph) * 20, h.y, h.s);
      });
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Confetti ---------- */
  const confetti = (() => {
    const ctx = setupCanvas($("#confetti"));
    const colors = ["#f2a7bd", "#e9c46a", "#f7e1a8", "#ffffff", "#c4627f", "#b39ddb"];
    let parts = [];
    let running = false;
    function loop() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach((p) => {
        p.vy += 0.28;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx + Math.sin(p.life / 10) * 0.6;
        p.y += p.vy;
        p.r += p.vr;
        p.life++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        if (p.heart) heart(ctx, 0, 0, p.s * 1.6);
        else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      });
      parts = parts.filter((p) => p.y < innerHeight + 50 && p.life < 500);
      if (parts.length) requestAnimationFrame(loop);
      else {
        running = false;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
      }
    }
    return (x = innerWidth / 2, y = innerHeight / 2, n = 120) => {
      if (reduceMotion) n = Math.min(n, 30);
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = 4 + Math.random() * 10;
        parts.push({
          x, y,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 6,
          s: 6 + Math.random() * 6,
          r: Math.random() * 6.28,
          vr: (Math.random() - 0.5) * 0.3,
          c: colors[(Math.random() * colors.length) | 0],
          heart: Math.random() < 0.3,
          life: 0,
        });
      }
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    };
  })();
  const celebrate = () => {
    confetti(innerWidth * 0.2, innerHeight * 0.6, 90);
    setTimeout(() => confetti(innerWidth * 0.8, innerHeight * 0.6, 90), 250);
    setTimeout(() => confetti(innerWidth / 2, innerHeight * 0.35, 140), 500);
  };

  /* ---------- Music ---------- */
  const musicBtn = $("#musicBtn");
  const audio = C.music ? new Audio(mediaUrl(C.music)) : null;
  if (audio) {
    audio.loop = true;
    audio.volume = 0.5;
    audio.addEventListener("error", () => (musicBtn.hidden = true));
  } else musicBtn.hidden = true;
  const playMusic = () => audio && audio.play().then(() => musicBtn.classList.add("on")).catch(() => {});
  musicBtn.addEventListener("click", () => {
    if (!audio) return;
    if (audio.paused) playMusic();
    else {
      audio.pause();
      musicBtn.classList.remove("on");
    }
  });

  /* ---------- Envelope intro ---------- */
  const startHero = () => document.body.classList.add("started");
  const gate = $("#gate");
  if (C.gate && C.gate.show !== false) {
    $("#gateLetter").textContent = t(C.gate.letter);
    $("#gateTitle").textContent = t(C.gate.title);
    $("#openBtn").textContent = t(C.gate.button);
    const env = $("#envelope");
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      env.classList.add("open");
      playMusic();
      setTimeout(() => {
        gate.classList.add("gone");
        document.body.classList.remove("locked");
        startHero();
        celebrate();
      }, 1700);
      setTimeout(() => gate.remove(), 2800);
    };
    env.addEventListener("click", open);
    env.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && open());
    $("#openBtn").addEventListener("click", open);
  } else {
    gate.remove();
    document.body.classList.remove("locked");
    startHero();
  }

  /* ---------- Together counter ---------- */
  const addMonths = (d, n) => {
    const r = new Date(d);
    r.setMonth(r.getMonth() + n);
    return r;
  };
  function together(to) {
    let months = (to.getFullYear() - wedding.getFullYear()) * 12 + to.getMonth() - wedding.getMonth();
    if (addMonths(wedding, months) > to) months--;
    const s = Math.max(0, Math.floor((to - addMonths(wedding, months)) / 1000));
    return {
      years: Math.max(0, Math.floor(months / 12)),
      months: Math.max(0, months % 12),
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
    };
  }
  const units = [["years", "Years"], ["months", "Months"], ["days", "Days"], ["hours", "Hours"], ["minutes", "Minutes"], ["seconds", "Seconds"]];
  const cells = {};
  units.forEach(([k, label], i) => {
    const u = el("div", "unit glass reveal");
    u.style.setProperty("--d", i * 0.08 + "s");
    cells[k] = el("b", null, "00");
    u.append(cells[k], el("span", null, label));
    $("#counter").append(u);
  });
  const tick = () => {
    const p = together(new Date());
    units.forEach(([k]) => {
      const v = String(p[k]).padStart(2, "0");
      if (cells[k].textContent !== v) cells[k].textContent = v;
    });
  };
  tick();
  setInterval(tick, 1000);

  (function annivNote() {
    const d0 = new Date();
    d0.setHours(0, 0, 0, 0);
    let next = new Date(d0.getFullYear(), wm - 1, wd);
    if (next < d0) next = new Date(d0.getFullYear() + 1, wm - 1, wd);
    const days = Math.round((next - d0) / 864e5);
    const n = ordinal(next.getFullYear() - wy);
    $("#annivNote").textContent =
      days === 0 ? `🎉 Today is your ${n} anniversary!` : `💫 ${days} day${days > 1 ? "s" : ""} to go until your ${n} anniversary`;
  })();

  const ms = Math.max(0, Date.now() - wedding);
  const p0 = together(new Date());
  const stats = [
    [p0.years * 12 + p0.months, "Months together"],
    [Math.floor(ms / 6048e5), "Weeks of love"],
    [Math.floor(ms / 864e5), "Days side by side"],
    [Math.floor(ms / 36e5), "Hours of memories"],
  ];
  const countUp = (node, target, dur = 2200) => {
    const t0 = performance.now();
    const step = (tm) => {
      const p = Math.min(1, (tm - t0) / dur);
      node.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  stats.forEach(([value, label], i) => {
    const s = el("div", "stat glass reveal");
    s.style.setProperty("--d", i * 0.1 + "s");
    const b = el("b", null, "0");
    s.append(b, el("span", null, label));
    s.addEventListener("reveal", () => countUp(b, value), { once: true });
    $("#stats").append(s);
  });

  /* ---------- Then & now ---------- */
  const tn = C.thenAndNow || {};
  const cmp = $("#compare");
  loadImg($(".c-then", cmp), tn.then, 1600, placeholder("Wedding photo", 0, 1200, 900));
  loadImg($(".c-now", cmp), tn.now, 1600, placeholder("Recent photo", 2, 1200, 900));
  $(".c-label.l", cmp).textContent = t(tn.thenLabel || "Then");
  $(".c-label.r", cmp).textContent = t(tn.nowLabel || "Now");
  $("input", cmp).addEventListener("input", (e) => cmp.style.setProperty("--p", e.target.value + "%"));

  /* ---------- Timeline ---------- */
  C.timeline.forEach((it) => {
    const li = el("li", "tl-item reveal");
    const card = el("div", "tl-card glass");
    card.append(el("span", "tl-year", t(it.year)), el("h3", null, t(it.title)), el("p", null, t(it.text)));
    li.append(el("div", "tl-dot", it.icon || "♥"), card);
    $("#timeline").append(li);
  });

  /* ---------- Gallery & lightbox ---------- */
  const shapes = [[800, 1000], [800, 800], [800, 1060], [800, 600]];
  const photos = C.photos.map((p, i) => ({
    link: p.link,
    caption: t(p.caption || ""),
    ph: placeholder(`Memory #${i + 1}`, i, ...shapes[i % shapes.length]),
  }));
  photos.forEach((p, i) => {
    const fig = el("figure", "polaroid reveal");
    fig.style.setProperty("--d", (i % 3) * 0.1 + "s");
    const pc = el("div", "pc");
    pc.style.setProperty("--r", `${(i % 2 ? 1 : -1) * (1 + ((i * 7) % 3))}deg`);
    const frame = el("div", "ph");
    const img = el("img");
    img.loading = "lazy";
    img.alt = p.caption || `Memory ${i + 1}`;
    frame.append(img);
    loadImg(img, p.link, 1000, p.ph);
    pc.append(frame, el("figcaption", null, p.caption));
    fig.append(pc);
    fig.addEventListener("click", () => openLightbox(i));
    $("#gallery").append(fig);
  });

  const lb = $("#lightbox");
  const lbImg = $("img", lb);
  let current = 0;
  function showPhoto(i) {
    current = (i + photos.length) % photos.length;
    const p = photos[current];
    loadImg(lbImg, p.link, 2000, p.ph);
    lbImg.alt = p.caption;
    $("figcaption", lb).textContent = p.caption;
    $(".lb-count", lb).textContent = `${current + 1} / ${photos.length}`;
  }
  function openLightbox(i) {
    showPhoto(i);
    lb.classList.add("show");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
  }
  function closeLightbox() {
    lb.classList.remove("show");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lb-open");
  }
  $(".lb-close", lb).addEventListener("click", closeLightbox);
  $(".lb-prev", lb).addEventListener("click", () => showPhoto(current - 1));
  $(".lb-next", lb).addEventListener("click", () => showPhoto(current + 1));
  lb.addEventListener("click", (e) => e.target === lb && closeLightbox());
  addEventListener("keydown", (e) => {
    if (!lb.classList.contains("show")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPhoto(current - 1);
    if (e.key === "ArrowRight") showPhoto(current + 1);
  });
  let touchX = null;
  lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showPhoto(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Reasons ---------- */
  C.reasons.forEach((r, i) => {
    const card = el("button", "reason reveal");
    card.type = "button";
    card.style.setProperty("--d", (i % 6) * 0.06 + "s");
    const inner = el("div", "reason-inner");
    const front = el("div", "reason-front");
    front.append(el("b", null, String(i + 1)), el("small", null, "tap me"));
    inner.append(front, el("div", "reason-back", t(r)));
    card.append(inner);
    card.addEventListener("click", () => card.classList.toggle("flipped"));
    $("#reasonsGrid").append(card);
  });

  /* ---------- Letter (typewriter) ---------- */
  const letterCard = $("#letterCard");
  const letterBody = $("#letterBody");
  const paras = C.letter.body.map(t);
  $("#letterGreeting").textContent = t(C.letter.greeting);
  $("#letterSign").textContent = t(C.letter.signoff);
  let typingStarted = false;
  letterCard.addEventListener("reveal", () => {
    if (typingStarted) return;
    typingStarted = true;
    const ps = paras.map(() => letterBody.appendChild(el("p")));
    let pi = 0, ci = 0, done = false;
    const finish = () => {
      done = true;
      ps.forEach((p, i) => {
        p.textContent = paras[i];
        p.classList.remove("caret");
      });
      $("#letterSign").classList.add("show");
      letterCard.classList.add("done");
    };
    if (reduceMotion) return finish();
    letterCard.addEventListener("click", finish, { once: true });
    (function type() {
      if (done) return;
      if (pi >= paras.length) return finish();
      const p = ps[pi];
      p.classList.add("caret");
      p.textContent = paras[pi].slice(0, ++ci);
      if (ci >= paras[pi].length) {
        p.classList.remove("caret");
        pi++;
        ci = 0;
        setTimeout(type, 450);
      } else setTimeout(type, 24);
    })();
  });

  /* ---------- Wishes ---------- */
  C.wishes.forEach((w, i) => {
    const card = el("div", "wish glass reveal");
    card.style.setProperty("--d", i * 0.12 + "s");
    card.append(el("p", null, t(w.message)), el("p", "from", "— " + t(w.from)));
    $("#wishesGrid").append(card);
  });

  /* ---------- Cake finale ---------- */
  const cake = $("#cake");
  const blowBtn = $("#blowBtn");
  for (let i = 0; i < Math.min(years, 40); i++) {
    const c = el("span", "candle");
    c.style.setProperty("--d", (Math.random() * 0.6).toFixed(2) + "s");
    c.style.setProperty("--h", 24 + (i % 3) * 5 + "px");
    c.append(el("i", "flame"));
    $("#candles").append(c);
  }
  $("#finaleMsg").textContent = t(C.finale.message);
  blowBtn.textContent = t(C.finale.button);
  blowBtn.addEventListener("click", () => {
    if (cake.classList.toggle("blown")) {
      setTimeout(celebrate, 600);
      setTimeout(() => $("#finaleMsg").classList.add("show"), 900);
      blowBtn.textContent = "Light them again 🕯️";
    } else {
      $("#finaleMsg").classList.remove("show");
      blowBtn.textContent = t(C.finale.button);
    }
  });

  /* ---------- Footer & share ---------- */
  $("#footerText").textContent = t(C.footer);
  const shareBtn = $("#shareBtn");
  shareBtn.addEventListener("click", async () => {
    const data = { title: document.title, text: t(C.shareText), url: location.href };
    if (navigator.share) {
      try { await navigator.share(data); } catch (_) { /* cancelled */ }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(location.href);
      shareBtn.textContent = "Link copied ✓";
    }
  });

  /* ---------- Nav, progress & reveal ---------- */
  const nav = $("#nav");
  const onScroll = () => {
    const h = document.documentElement;
    $("#progress").style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`;
    nav.classList.toggle("show", h.scrollTop > innerHeight * 0.6);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const sectionIO = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        $$("a", nav).forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
      }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  $$("main section[id]").forEach((s) => sectionIO.observe(s));

  const revealIO = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        e.target.dispatchEvent(new Event("reveal"));
        revealIO.unobserve(e.target);
      }),
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((n) => revealIO.observe(n));
})();
