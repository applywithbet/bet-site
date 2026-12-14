// The main page's and Book a demo's pictures and behaviours: the crew and the icons as markup, the design system's
// wiring (the theme switch, the glass), the head's laptop and its desk in use, the tour's videos, the footer's
// wordmark, and pieces rising in as they come up. chrome.js (loaded first) has the bar, the menu and the ways in.

document.querySelectorAll("[data-landing-mascot]").forEach((node) => {
  node.innerHTML = Bet.mascot({ cls: "is-still" });
});
// The crew stand still, except the ones at work in the crew cards (data-live), who idle as they do on the desk
const stillCrew = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-landing-crew]").forEach((node) => {
  const live = "live" in node.dataset && !stillCrew;
  node.innerHTML = Bet.crew(node.dataset.landingCrew, { px: +node.dataset.px || 3, cls: live ? "" : "is-still" });
});
document.querySelectorAll("[data-landing-friend]").forEach((node) => { node.innerHTML = Bet.friend(node.dataset.landingFriend); });
document.querySelectorAll("[data-landing-glyph]").forEach((node) => {
  node.innerHTML = Bet.icon(node.dataset.landingGlyph, { cls: node.dataset.cls || "", drawn: true });
});
// The sun and moon go straight into the button, as on the desk: bet.css stacks a toggle's own icons in one
// grid cell, so a wrapper around each would set them one above the other.
document.getElementById("siteTheme").innerHTML = Bet.icon("sun", { cls: "i-sun", drawn: true }) + Bet.icon("moon", { cls: "i-moon", drawn: true });
// The site's glass pills keep the frost and the light but not the bend (data-bet-glass="still"). The bend is an SVG
// filter the GPU runs again on every frame in which what's behind the glass moves: the bar's pill rides over the whole
// page as it scrolls, the head's sits on the drifting wash. Behind every one of them is only frost, a soft gradient or
// a plain card, where the bend can't be seen, and building it also measures the page while it loads. (The phone's bars
// keep theirs: phone.js.)
document.querySelectorAll(".landing [data-bet-glass]:not([data-bet-glass='still'])").forEach((el) => { el.dataset.betGlass = "still"; });
Bet.init(document);

// ---------- Smooth scrolling (the main page) ----------
// Mouse and trackpad viewers get the design system's Lenis scrolling (Bet.smooth: 1.2s ease-out), as the old site
// had; touch screens and reduced motion keep the browser's own. Lenis 1.1.18 has no anchor handling and ignores
// scroll-padding, so a link to a place on this page glides there through it and stops under the bar (88px).
if (document.getElementById("how-it-works") && matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const samePage = (p) => p.replace(/\/index\.html$/, "/");
  const startSmooth = () => {
    const lenis = Bet.smooth();
    if (!lenis) return;
    window.betLenis = lenis;
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href*='#']");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || samePage(url.pathname) !== samePage(location.pathname) || url.search !== location.search || url.hash.length < 2) return;
      const id = decodeURIComponent(url.hash.slice(1));
      const to = id === "top" ? 0 : document.getElementById(id);
      if (to === null) return;
      e.preventDefault();
      lenis.scrollTo(to, { offset: to === 0 ? 0 : -88 });
      history.pushState(null, "", url.hash);
    });
  };
  if (typeof window.Lenis === "function") startSmooth();
  else {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js";
    s.onload = startSmooth;
    document.head.appendChild(s);
  }
}

// ---------- The head ----------
// The title rises word by word (platform.css animates each .w with its --i).
const title = document.getElementById("heroTitle");
if (title) {
  const words = title.textContent.trim().split(/\s+/);
  title.setAttribute("aria-label", words.join(" "));
  title.textContent = "";
  words.forEach((word, i) => {
    const w = document.createElement("span");
    w.className = "w";
    w.setAttribute("aria-hidden", "true");
    w.style.setProperty("--i", i);
    w.textContent = word;
    title.append(w, i < words.length - 1 ? " " : "");
  });
}

// ---------- The laptop's screen ----------
// The desk on it is laid out at a 14-inch laptop's 1512px and scaled to the screen's width. The ResizeObserver's first
// call comes after the first layout and before the first paint, so the page isn't measured while it loads.
const display = document.querySelector(".mac-display");
const DESK_W = 1512;
if (display) {
  new ResizeObserver(([e]) => {
    const w = e.contentBoxSize?.[0]?.inlineSize ?? e.contentRect.width;
    display.style.setProperty("--k", (w / DESK_W).toFixed(4));
  }).observe(display);
}

// The job cards, drawn the way apply-desk.html's jobCard draws them, from each article's data-* (key phrases come
// marked **like this**, as the desk's one-line descriptions do). The jobs Eco brings in while the page is open wait
// in MORE.
const glyph = (name, cls = "") => Bet.icon(name, { cls, drawn: true });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function fillCard(card, d = card.dataset) {
  const hl = String(d.hl || "").split("|").filter(Boolean).map((h) => `<span class="peek-hl">${esc(h)}</span>`).join("");
  card.innerHTML = `<span class="peek-x">${glyph("close")}</span>
    <span class="peek-av"><img src="logos/${esc(d.logo)}.png" alt="" decoding="async"></span>
    <div class="peek-body">
      <div class="peek-top"><span class="peek-co">${esc(d.co)}</span><span class="peek-when">${esc(d.when)}</span>${d.fresh ? '<span class="peek-chip is-new">New today</span>' : ""}</div>
      <div class="peek-title">${esc(d.title)}</div>
      <p class="peek-about">${esc(d.about).replace(/\*\*([^*]+?)\*\*/g, "<b>$1</b>")}</p>
      <div class="peek-foot">
        <div class="peek-facts"><span class="peek-where">${esc(d.where)}</span><span class="peek-pay">${esc(d.pay)}</span>${hl}</div>
        <div class="peek-acts"><span class="peek-btn is-people">${glyph("person")}Find people${glyph("chevron-down")}</span><span class="peek-btn is-mark">Mark applied</span><span class="peek-btn is-go">Apply with Bet${glyph("arrow-up-right")}</span></div>
      </div>
    </div>`;
  fitLogo(card.querySelector(".peek-av img"));
}
// A logo tile as the desk's fitLogo sets it: a logo that is already a solid square fills its tile, a white mark gets
// a near-black tile, anything else sits at two thirds size on white. Each logo is looked at once (the answer is kept
// for every later tile with it), after the browser has decoded it off the main thread: drawing a logo that isn't
// decoded yet would decode it there, in the middle of the page loading.
const logoFits = new Map();
function fitLogo(img) {
  const tile = img.parentElement, src = img.getAttribute("src");
  let fit = logoFits.get(src);
  if (!fit) {
    const look = () => {
      try {
        const n = 32, c = document.createElement("canvas");
        c.width = c.height = n;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, n, n);
        const d = ctx.getImageData(0, 0, n, n).data;
        let edge = 0, clear = 0, white = 0, ink = 0, light = 0;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = (y * n + x) * 4, a = d[i + 3], lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
          if (a > 128) { ink++; if (lum > 215) light++; }
          if (x > 1 && y > 1 && x < n - 2 && y < n - 2) continue;
          edge++;
          if (a < 200) clear++; else if (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) white++;
        }
        return clear > edge * 0.25 ? (ink && light > ink * 0.8 ? "dark" : "") : white > edge * 0.5 ? "" : "bleed";
      } catch (e) { return ""; }
    };
    const ready = img.decode ? img.decode() : img.complete && img.naturalWidth ? Promise.resolve()
      : new Promise((ok, no) => { img.addEventListener("load", ok, { once: true }); img.addEventListener("error", no, { once: true }); });
    fit = ready.then(look, () => { logoFits.delete(src); return ""; });
    logoFits.set(src, fit);
  }
  fit.then((f) => {
    tile.classList.toggle("is-bleed", f === "bleed");
    tile.classList.toggle("is-dark", f === "dark");
  });
}
const list = document.getElementById("peekList");
const MORE = [
  { co: "Airbnb", logo: "airbnb.com", title: "Software Engineer, University Grad", about: "Builds **search and booking** for guests across **web and mobile**", where: "San Francisco", pay: "$150K–$185K", hl: "New-grad program|Hybrid" },
  { co: "Databricks", logo: "databricks.com", title: "Software Engineer, New Grad", about: "Builds the **data platform** behind **AI workloads** at thousands of companies", where: "San Francisco +1 more", pay: "$155K–$200K", hl: "New-grad program|Bachelor's in CS" },
  { co: "Plaid", logo: "plaid.com", title: "Software Engineer, Early Career", about: "Builds the **APIs** that connect **apps to bank accounts**", where: "San Francisco", pay: "$140K–$175K", hl: "0 to 2 years experience" },
  { co: "Spotify", logo: "spotify.com", title: "Associate Engineer, Backend", about: "Builds the **backend services** behind **playback and playlists**", where: "New York +1 more", pay: "$135K–$170K", hl: "Hybrid|Bachelor's in CS" }
];
if (list) [...list.children].forEach((card, i) => { card.style.setProperty("--n", i); fillCard(card); });

// The Tracker's week in the bar: one segment per application toward the goal, purple at the start of the week to
// blue at the goal, the next one breathing (the desk's paintSegs).
const GOAL = 10;
const segs = document.getElementById("peekSegs"), weekNum = document.getElementById("peekWeek");
let week = +(weekNum?.textContent || 0);
if (segs) segs.innerHTML = Array.from({ length: GOAL }, (_, i) => `<i class="peek-seg${i < week ? " on" : ""}" style="--t:${(i / (GOAL - 1)).toFixed(3)}"></i>`).join("");

// ---------- The desk in use ----------
// Once the screen has woken, the pointer comes in and presses Apply with Bet on the top job. The job goes in
// progress and the screen cuts to its application, in another tab, where Bet fills each field from Maya's profile
// and drafts the written answer; the pointer presses Submit and it's back to the desk. Then it's applied: the button
// says so, the Tracker's week fills a step, and the job leaves the list for the Tracker. Eco then brings in a new job at the top, marked New today,
// and the next round applies to that one. At the week's goal the bar shines and the rounds stop. Everything waits
// while the laptop is off screen or the tab is hidden; with reduced motion the desk stays as drawn. The pointer and
// the cards move by transforms the compositor runs, so the screen's motion takes nothing from the page's scrolling.
const peek = document.querySelector(".mac-display .peek");
const cursor = document.getElementById("peekCursor");
const jobsCount = document.getElementById("peekJobs");
const stage = document.getElementById("macStage");
if (peek && cursor && list && stage && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  // The desk's clock: its waits and motion stand still while nobody can see the screen (its CSS loops too)
  const clock = sceneClock(stage, () => true, { threshold: 0.15, pauses: peek });
  const wait = clock.wait;
  // Where an element's middle is, in the desk's own (unscaled) pixels
  const k = () => peek.getBoundingClientRect().width / DESK_W;
  const spot = (el, fx = 0.5, fy = 0.5) => {
    const p = peek.getBoundingClientRect(), r = el.getBoundingClientRect(), s = k();
    return { x: (r.left - p.left + r.width * fx) / s, y: (r.top - p.top + r.height * fy) / s };
  };
  // The pointer glides on a slight curve, quick in the middle and settling at the end, as a hand moves a mouse. The
  // curve and its easing are worked out here as keyframes, and the compositor plays them.
  let at = { x: 1180, y: 900 };
  const xy = (p) => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
  const place = (p) => { cursor.style.transform = xy(p); };
  place(at);
  const glide = (to, ms) => {
    const from = { ...at }, bend = { x: (from.x + to.x) / 2 + (to.y - from.y) * 0.18, y: (from.y + to.y) / 2 - (to.x - from.x) * 0.12 };
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const n = Math.max(12, Math.round(ms / 16)), frames = [];
    for (let i = 0; i <= n; i++) {
      const e = ease(i / n), u = 1 - e;
      frames.push({ transform: xy({ x: u * u * from.x + 2 * u * e * bend.x + e * e * to.x, y: u * u * from.y + 2 * u * e * bend.y + e * e * to.y }) });
    }
    at = { ...to };
    const a = clock.track(cursor.animate(frames, { duration: ms, easing: "linear" }));
    return a.finished.then(() => { place(to); a.cancel(); }, () => {});
  };
  const press = async (btn) => {
    cursor.classList.add("is-down"); btn.classList.add("is-down");
    await wait(140);
    cursor.classList.remove("is-down"); btn.classList.remove("is-down");
  };
  const count = (by) => { if (jobsCount) jobsCount.textContent = String(+jobsCount.textContent + by); };
  // A card folding away, and one opening in at the top. Only transforms and opacity move: the cards under it slide by
  // the card's height (and its 16px gap), then the list is put right in one step, where it already looks right.
  const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
  const slide = (cards, from, to, duration) => cards.map((c) => clock.track(c.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }], { duration, easing: EASE_OUT, fill: "forwards" })));
  const fold = async (card) => {
    const h = card.offsetHeight + 16, under = [...list.children].filter((c) => c !== card);
    const all = [clock.track(card.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.98)" }], { duration: 620, easing: EASE_OUT, fill: "forwards" })), ...slide(under, 0, -h, 620)];
    await Promise.all(all.map((a) => a.finished.catch(() => {})));
    card.remove();
    all.forEach((a) => a.cancel());
  };
  const open = async (card) => {
    const h = card.offsetHeight + 16, under = [...list.children].filter((c) => c !== card);
    const all = [clock.track(card.animate([{ opacity: 0, transform: "translateY(-10px) scale(0.98)" }, { opacity: 1, transform: "none" }], { duration: 760, easing: EASE_OUT, fill: "backwards" })), ...slide(under, -h, 0, 760)];
    await Promise.all(all.map((a) => a.finished.catch(() => {})));
    all.forEach((a) => a.cancel());
  };
  // The application, in another tab: built once, then filled in for each job (.peek-app in site.css). Maya's details,
  // as on Bloop's card; the written answer is about the job.
  const ME = [["First name", "Maya"], ["Last name", "Chen"], ["Email", "maya.chen@example.com"],
    ["Phone", "(415) 555-0142"], ["Resume", "Maya Chen Resume.pdf", "document"], ["School", "University of Michigan"],
    ["Degree", "B.S. Computer Science"], ["Graduation", "May 2027"], ["Authorized to work in the US?", "Yes", null, true]];
  const WHY = {
    Stripe: "I want to build the payments tools millions of businesses run on, and Stripe's new-grad program is where I'd learn it best.",
    Airbnb: "I want to build the search and booking guests use on every trip, and Airbnb's new-grad program is where I'd learn it best.",
    Databricks: "I want to build the data platform AI teams run on, and Databricks is where I'd learn it best.",
    Plaid: "I want to build the APIs that connect apps to bank accounts, and Plaid is where I'd learn it best.",
    Spotify: "I want to build the services behind playback and playlists, and Spotify is where I'd learn it best."
  };
  const app = document.createElement("div");
  app.className = "peek-app";
  app.setAttribute("aria-hidden", "true");
  app.innerHTML = `<div class="app-head"><span class="peek-av"><img alt="" decoding="async"></span><span class="app-co"></span><span class="app-careers">Careers</span></div>
    <div class="app-main">
      <p class="app-where"></p>
      <div class="app-title"></div>
      <p class="app-sec">Apply for this job</p>
      <div class="app-grid">${ME.map(([l, v, icon, pick]) => `<div class="app-f"><span class="app-l">${esc(l)}</span><span class="app-box"><span class="app-v">${icon ? glyph(icon) : ""}${esc(v)}</span>${pick ? `<span class="app-chev">${glyph("chevron-down")}</span>` : ""}</span></div>`).join("")}</div>
      <div class="app-f is-long"><span class="app-l"><span class="app-q"></span><span class="app-draft">Draft</span></span><span class="app-box"><span class="app-v app-why"></span></span></div>
      <span class="app-send">Submit application</span>
    </div>
    <aside class="app-bet bet-statusbar">${Bet.mascot({ cls: "is-still" })}<span class="bet-statusbar-text"><b class="app-bet-b"></b><span class="app-bet-s"></span></span><span class="bet-statusbar-ring app-bet-ring"><svg class="ring" viewBox="0 0 32 32"><circle class="trk" cx="16" cy="16" r="13" pathLength="100"/><circle class="bar" cx="16" cy="16" r="13" pathLength="100"/></svg><span class="ok">${glyph("check")}</span></span></aside>`;
  peek.insertBefore(app, cursor);
  const fields = [...app.querySelectorAll(".app-f")], send = app.querySelector(".app-send"), panel = app.querySelector(".app-bet");
  const head = app.querySelector(".app-bet-b"), status = app.querySelector(".app-bet-s"), ring = app.querySelector(".app-bet-ring"), why = app.querySelector(".app-why");
  // The page scrolls with Bet, as a real one does, so the field it's on, and then Submit, stay above the laptop's fade
  // (site.css .mac-stage: solid to 55% of the stage, about 400 of the desk's pixels down the screen). The header stays.
  const CLEAR = 400, main = app.querySelector(".app-main");
  let scrolled = 0, scrolling = null;
  const topOf = (el) => { let y = 0; for (let n = el; n && n !== app; n = n.offsetParent) y += n.offsetTop; return y; };
  const scrollPage = (y, ms = 640) => {
    y = Math.max(0, Math.round(y));
    if (y === scrolled) return;
    scrolling?.cancel();
    scrolling = null;
    if (!ms) { scrolled = y; main.style.transform = y ? `translateY(${-y}px)` : ""; return; }
    const a = clock.track(main.animate([{ transform: `translateY(${-scrolled}px)` }, { transform: `translateY(${-y}px)` }], { duration: ms, easing: EASE_OUT, fill: "forwards" }));
    scrolled = y; scrolling = a;
    a.finished.then(() => { main.style.transform = `translateY(${-y}px)`; a.cancel(); }, () => {});
  };
  const reveal = (el) => { const bottom = topOf(el) + el.offsetHeight - scrolled; if (bottom > CLEAR) scrollPage(scrolled + bottom - CLEAR + 28); };
  const fillApp = async (d) => {
    const img = app.querySelector(".app-head img");
    img.src = `logos/${d.logo}.png`;
    fitLogo(img);
    app.querySelector(".app-co").textContent = d.co;
    app.querySelector(".app-where").textContent = d.where;
    app.querySelector(".app-title").textContent = d.title;
    app.querySelector(".app-q").textContent = `Why ${d.co}?`;
    fields.forEach((f) => f.classList.remove("is-on", "is-done"));
    why.textContent = "";
    send.className = "app-send"; send.textContent = "Submit application";
    // Bet's tab says what the extension's does (autofill/content.js tabState): filling and the field it's on, writing
    // the answers, then ready for you to review with a tick
    panel.classList.remove("is-ready");
    head.textContent = "Filling in your application";
    status.textContent = ME[0][0];
    ring.style.setProperty("--p", 0);
    scrollPage(0, 0);
    app.classList.add("is-on");
    glide({ x: 1060, y: 560 }, 900);
    await wait(420);
    // Field by field, then the written answer word by word
    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      f.classList.add("is-on");
      reveal(f);
      if (f.classList.contains("is-long")) {
        head.textContent = "Writing your answers";
        status.textContent = `Why ${d.co}?`;
        const words = (WHY[d.co] || `I want to grow as an engineer on a team that ships work people use every day, and ${d.co} is where I'd learn it best.`).split(" ");
        for (let w = 1; w <= words.length; w++) { why.textContent = words.slice(0, w).join(" "); await wait(26); }
      } else { status.textContent = ME[i][0]; await wait(110); }
      f.classList.replace("is-on", "is-done");
      ring.style.setProperty("--p", Math.round(((i + 1) / fields.length) * 100));
      await wait(40);
    }
    head.textContent = "Ready for you to review";
    status.textContent = `Filled ${fields.length} fields`;
    panel.classList.add("is-ready");
    reveal(send);
    await wait(760);
    // Looked over, and sent
    await glide(spot(send, 0.4, 0.55), 760);
    send.classList.add("is-hover");
    await wait(240);
    await press(send);
    send.classList.remove("is-hover"); send.classList.add("is-sent");
    send.innerHTML = glyph("check") + "Submitted";
    await wait(700);
    app.classList.remove("is-on");
    await wait(320);
  };
  let next = 0;
  const round = async () => {
    const card = list.firstElementChild;
    const go = card.querySelector(".is-go"), mark = card.querySelector(".is-mark"), top = card.querySelector(".peek-top");
    cursor.classList.add("is-on");
    await glide(spot(go, 0.42, 0.55), 1150);
    go.classList.add("is-hover");
    await wait(380);
    await press(go);
    // In progress, beside the company (a New today chip makes way for it)
    await wait(260);
    top.querySelector(".is-new")?.remove();
    top.insertAdjacentHTML("beforeend", '<span class="peek-chip is-in">In progress</span>');
    go.classList.remove("is-hover");
    await wait(520);
    // The application, filled and sent
    await fillApp({ ...card.dataset, ...card.job });
    await wait(240);
    // Applied: the button says so, and the Tracker's week fills a step
    mark.classList.add("is-applied");
    mark.innerHTML = glyph("check") + "Applied";
    const chip = top.querySelector(".peek-chip:not(.is-new)");
    chip?.classList.add("is-out");
    const seg = segs?.children[week];
    if (seg) { seg.classList.add("on", "pop"); seg.addEventListener("animationend", () => seg.classList.remove("pop"), { once: true }); }
    week = Math.min(GOAL, week + 1);
    if (weekNum) { weekNum.textContent = week; weekNum.classList.remove("roll"); void weekNum.offsetWidth; weekNum.classList.add("roll"); }
    if (week >= GOAL) segs?.parentElement.classList.add("is-met");
    await wait(1300);
    // Off the list and into the Tracker
    await fold(card);
    card.remove(); count(-1);
    if (week >= GOAL) { cursor.classList.remove("is-on"); return false; }
    await wait(1400);
    // Eco's next find comes in at the top
    const d = MORE[next++ % MORE.length];
    const fresh = document.createElement("article");
    fresh.className = "peek-job is-live";
    fillCard(fresh, { ...d, when: "Posted today", fresh: "1" });
    fresh.job = d;
    list.prepend(fresh);
    count(1);
    await open(fresh);
    await wait(1200);
    return true;
  };
  (async () => {
    await window.betIntro;   // the head's entrance starts (chrome.js)
    await wait(3300);        // the rise and the wake (site.css)
    while (await round()) {}
  })();
}

// ---------- The scroll ----------
// The head's copy lifts and fades as the page moves on, the wash's blobs sink slower than the page, and the light on
// the laptop's glass slides a little. Where the browser can tie an animation to the scroll (site.css, "The head's
// scroll"), the compositor does it and nothing runs here. Elsewhere this sets the same values on those four pieces
// only, once a frame, while the head is in view; with reduced motion nothing follows the scroll.
const hero = document.getElementById("hero");
// Out of view, the wash's blobs stop drifting (.is-away, site.css)
if (hero) new IntersectionObserver(([e]) => hero.classList.toggle("is-away", !e.isIntersecting)).observe(hero);
if (hero && !matchMedia("(prefers-reduced-motion: reduce)").matches && !(window.CSS && CSS.supports("animation-timeline: scroll()"))) {
  const copy = hero.querySelector(".hero-copy"), orbA = hero.querySelector(".hero-orb.is-a"), orbB = hero.querySelector(".hero-orb.is-b"), sheen = hero.querySelector(".mac-sheen");
  let heroH = Infinity, queued = false, past = false;
  new ResizeObserver(([e]) => { heroH = e.borderBoxSize?.[0]?.blockSize ?? e.contentRect.height; }).observe(hero);
  const px = (v) => `0 ${v.toFixed(1)}px`;
  const follow = () => {
    queued = false;
    const y = Math.max(0, scrollY);
    if (y > heroH + 200) { if (past) return; past = true; } else past = false;
    const sy = Math.min(y, heroH), q = Math.min(1, y / 460);
    if (copy) { copy.style.translate = px(-64 * q); copy.style.opacity = (1 - 0.9 * q).toFixed(3); }
    if (orbA) orbA.style.translate = px(sy * 0.22);
    if (orbB) orbB.style.translate = px(sy * 0.12);
    if (sheen) sheen.style.translate = px(sy * -0.18);
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
}

// ---------- The dotted bands (see "The dotted bands" in site.css) ----------
// Two bands go between the main page's sections (under the laptop is plain space): before the phone, with Eco the
// fish swimming through when the band comes into view (at most once every 20 seconds, about 150px a second, blowing
// a bubble now and then away from the faded ends); and before the ways in, with Tango the crab on its edge (CSS
// only). Off screen the crab rests. With reduced motion the fish stays away.
{
  const FISH = "<svg class=\"px-sprite\" viewBox=\"0 0 13 8\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><rect x=\"5\" y=\"0\" width=\"4\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"1\" y=\"1\" width=\"1\" height=\"1\" fill=\"#3f66c2\"/><rect x=\"4\" y=\"1\" width=\"1\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"5\" y=\"1\" width=\"2\" height=\"1\" fill=\"#c3d6fb\"/><rect x=\"7\" y=\"1\" width=\"4\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"0\" y=\"2\" width=\"2\" height=\"1\" fill=\"#3f66c2\"/><rect x=\"3\" y=\"2\" width=\"1\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"4\" y=\"2\" width=\"1\" height=\"1\" fill=\"#c3d6fb\"/><rect x=\"5\" y=\"2\" width=\"4\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"9\" y=\"2\" width=\"1\" height=\"1\" fill=\"#ffffff\"/><rect x=\"10\" y=\"2\" width=\"1\" height=\"1\" fill=\"#1c1431\"/><rect x=\"11\" y=\"2\" width=\"1\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"0\" y=\"3\" width=\"3\" height=\"1\" fill=\"#3f66c2\"/><rect x=\"3\" y=\"3\" width=\"6\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"9\" y=\"3\" width=\"2\" height=\"1\" fill=\"#1c1431\"/><rect x=\"11\" y=\"3\" width=\"2\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"0\" y=\"4\" width=\"3\" height=\"1\" fill=\"#3f66c2\"/><rect x=\"3\" y=\"4\" width=\"10\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"0\" y=\"5\" width=\"2\" height=\"1\" fill=\"#3f66c2\"/><rect x=\"3\" y=\"5\" width=\"1\" height=\"1\" fill=\"#4a78d6\"/><rect x=\"4\" y=\"5\" width=\"5\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"9\" y=\"5\" width=\"1\" height=\"1\" fill=\"#e89fc4\"/><rect x=\"10\" y=\"5\" width=\"1\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"11\" y=\"5\" width=\"1\" height=\"1\" fill=\"#4a78d6\"/><rect x=\"1\" y=\"6\" width=\"1\" height=\"1\" fill=\"#3f66c2\"/><rect x=\"4\" y=\"6\" width=\"2\" height=\"1\" fill=\"#4a78d6\"/><rect x=\"6\" y=\"6\" width=\"3\" height=\"1\" fill=\"#6b9bf2\"/><rect x=\"9\" y=\"6\" width=\"2\" height=\"1\" fill=\"#4a78d6\"/><rect x=\"5\" y=\"7\" width=\"4\" height=\"1\" fill=\"#4a78d6\"/></svg>";
  const CRAB = "<svg class=\"px-sprite\" viewBox=\"0 0 15 11\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><rect x=\"1\" y=\"0\" width=\"2\" height=\"1\" fill=\"#f08467\"/><rect x=\"12\" y=\"0\" width=\"2\" height=\"1\" fill=\"#f08467\"/><rect x=\"0\" y=\"1\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"3\" y=\"1\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"11\" y=\"1\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"14\" y=\"1\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"0\" y=\"2\" width=\"2\" height=\"1\" fill=\"#f08467\"/><rect x=\"3\" y=\"2\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"6\" y=\"2\" width=\"1\" height=\"1\" fill=\"#ffffff\"/><rect x=\"8\" y=\"2\" width=\"1\" height=\"1\" fill=\"#ffffff\"/><rect x=\"11\" y=\"2\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"13\" y=\"2\" width=\"2\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"1\" y=\"3\" width=\"3\" height=\"1\" fill=\"#f08467\"/><rect x=\"6\" y=\"3\" width=\"1\" height=\"1\" fill=\"#1c1431\"/><rect x=\"8\" y=\"3\" width=\"1\" height=\"1\" fill=\"#1c1431\"/><rect x=\"11\" y=\"3\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"12\" y=\"3\" width=\"2\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"3\" y=\"4\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"6\" y=\"4\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"8\" y=\"4\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"11\" y=\"4\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"3\" y=\"5\" width=\"9\" height=\"1\" fill=\"#f08467\"/><rect x=\"12\" y=\"5\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"2\" y=\"6\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"3\" y=\"6\" width=\"2\" height=\"1\" fill=\"#ffc6b6\"/><rect x=\"5\" y=\"6\" width=\"8\" height=\"1\" fill=\"#f08467\"/><rect x=\"13\" y=\"6\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"2\" y=\"7\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"3\" y=\"7\" width=\"1\" height=\"1\" fill=\"#ffc6b6\"/><rect x=\"4\" y=\"7\" width=\"9\" height=\"1\" fill=\"#f08467\"/><rect x=\"13\" y=\"7\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"2\" y=\"8\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"3\" y=\"8\" width=\"1\" height=\"1\" fill=\"#ffb0c8\"/><rect x=\"4\" y=\"8\" width=\"7\" height=\"1\" fill=\"#f08467\"/><rect x=\"11\" y=\"8\" width=\"1\" height=\"1\" fill=\"#ffb0c8\"/><rect x=\"12\" y=\"8\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"13\" y=\"8\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"3\" y=\"9\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"4\" y=\"9\" width=\"7\" height=\"1\" fill=\"#f08467\"/><rect x=\"11\" y=\"9\" width=\"2\" height=\"1\" fill=\"#cc5f47\"/><g class=\"fa\"><rect x=\"2\" y=\"10\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"4\" y=\"10\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"10\" y=\"10\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"12\" y=\"10\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/></g><g class=\"fb\"><rect x=\"1\" y=\"10\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"3\" y=\"10\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"11\" y=\"10\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/><rect x=\"13\" y=\"10\" width=\"1\" height=\"1\" fill=\"#cc5f47\"/></g><g class=\"lid\"><rect x=\"6\" y=\"2\" width=\"1\" height=\"1\" fill=\"#f08467\"/><rect x=\"8\" y=\"2\" width=\"1\" height=\"1\" fill=\"#f08467\"/></g></svg>";
  const BUBBLE = '<svg class="px-sprite" viewBox="0 0 4 4" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="0" width="2" height="1" fill="#9cc0f7"/><rect x="0" y="1" width="1" height="1" fill="#9cc0f7"/><rect x="1" y="1" width="1" height="1" fill="#ffffff"/><rect x="3" y="1" width="1" height="1" fill="#9cc0f7"/><rect x="0" y="2" width="1" height="1" fill="#9cc0f7"/><rect x="3" y="2" width="1" height="1" fill="#9cc0f7"/><rect x="1" y="3" width="2" height="1" fill="#9cc0f7"/></svg>';
  const phone = document.querySelector("main > .pocket");
  const band = (cls, friend) => {
    const el = document.createElement("div");
    el.className = "px-band " + cls;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = "<i></i><i></i><i></i><i></i>" + friend;
    return el;
  };
  if (phone && document.querySelector("main > .what")) {
    phone.before(band("px-b2", '<span class="px-swim"><span class="px-bob">' + FISH + "</span></span>"));
    phone.after(band("px-b3", '<span class="px-crab">' + CRAB + "</span>"));
  }
  const bands = document.querySelectorAll(".px-band");
  if (bands.length && "IntersectionObserver" in window) {
    const rest = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting)), { rootMargin: "15% 0px" });
    bands.forEach((b) => rest.observe(b));
    const swim = document.querySelector(".px-swim");
    if (swim && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const water = swim.parentNode;
      let last = -1e9, timer = 0;
      const go = () => {
        const now = Date.now();
        if (now - last < 20000) return;
        last = now;
        water.style.setProperty("--bw", water.offsetWidth + "px");
        swim.style.setProperty("--swim", Math.max(6, water.offsetWidth / 150).toFixed(2) + "s");
        swim.classList.remove("is-on");
        void swim.offsetWidth;
        swim.classList.add("is-on");
        clearInterval(timer);
        let n = 0;
        timer = setInterval(() => {
          if (++n > 6 || !swim.classList.contains("is-on")) { clearInterval(timer); return; }
          const b = water.getBoundingClientRect(), f = swim.getBoundingClientRect();
          if (f.right < b.left + b.width * 0.14 || f.right > b.right - b.width * 0.14) return;
          const bub = document.createElement("span");
          bub.className = "px-bubble";
          bub.innerHTML = BUBBLE;
          bub.style.left = (f.right - b.left - 6) + "px";
          bub.style.top = (f.top - b.top - 10) + "px";
          water.appendChild(bub);
          setTimeout(() => bub.remove(), 1900);
        }, 1300);
      };
      new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) go(); }, { threshold: 0.9 }).observe(water);
      swim.addEventListener("animationend", (e) => { if (e.animationName === "px-swim") swim.classList.remove("is-on"); });
    }
  }
}

// ---------- Bloop travels ----------
// Bloop, the octopus who fills the applications, starts in the bar as the logo. Once you scroll down to its first stop
// it comes out and goes from stop to stop down the page: its place in the first crew card (filling the form), beside
// each step of the phone section as that step lights up (where the gap beside the phone has room), and the corner of
// "Bring Bet to your people". It stays with the last stop you reached until you reach the next, riding off the screen
// with it if need be, and goes back into the bar only when the footer comes up (or when you scroll back above its first
// stop). At rest Bloop is the page's own octopus in that spot, so it scrolls with the page exactly; only on the way
// does one fixed copy fly, small, on a low arc, its legs going. A stop must be reached for a moment before Bloop sets
// off, so a quick scroll past doesn't send it. With a mouse on screens 720px and wider; otherwise, and with reduced
// motion, every spot keeps its own still octopus and nothing travels.
(() => {
  const bar = document.getElementById("siteBar");
  const logo = document.querySelector(".site-logo");
  if (!bar || !logo || !logo.querySelector("svg") || !window.Bet) return;
  const tileWho = document.querySelector('#how-it-works [data-landing-crew="bloop"]');
  const teamOcto = document.querySelector(".way-octo");
  const pocket = document.querySelector(".pocket");
  const pkPanel = pocket?.querySelector(".phone-panel"), pkText = pocket?.querySelector(".pocket-text");
  // A small Bloop beside each step's title (shown only while travelling)
  pocket?.querySelectorAll(".pk-step h3").forEach((h3) => {
    const s = document.createElement("span");
    s.className = "pk-bloop";
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = Bet.mascot({ cls: "is-still" });
    h3.prepend(s);
  });
  const spots = [logo, tileWho, teamOcto, ...(pocket ? pocket.querySelectorAll(".pk-bloop") : [])].filter((s) => s?.querySelector("svg"));
  spots.forEach((s) => s.setAttribute("data-bloop-spot", ""));
  const svgOf = (spot) => spot.querySelector("svg");
  const NAV = svgOf(logo);

  const fly = document.createElement("div");
  fly.className = "bloop";
  fly.setAttribute("aria-hidden", "true");
  fly.innerHTML = Bet.mascot({ cls: "is-still" });
  document.body.append(fly);

  const K = 10;                 // glide stiffness: most of the way in half a second, landed in about a second
  const SMALL = 44;             // the most it measures on the way
  const RATIO = 14 / 16;
  const DWELL = 110;            // ms a new stop must stay reached before Bloop sets off
  const ROOM = 40 + 2 * 18, SNUG = 32 + 2 * 12;   // the gap a step's Bloop needs beside the phone, at 40px and at 32px
  const story = pocket?.querySelector(".pocket-story");
  const foot = document.querySelector(".site-foot");

  // Which spot (an svg) Bloop belongs in with the page scrolled to y: the last stop reached by then. A box is reached
  // once its bottom is in view, or, if it is too tall for that, once its top is a third of the way down; the phone
  // section once the middle of its phone (where the lit step's title sits) is 120px up from the bottom of the screen;
  // the footer once its top is a little above the middle of the screen (or near the very end of the page).
  // Where each stop is reached is worked out once, in page coordinates (from the layout, so a card still rising in
  // doesn't shift it), and again only when the window or the page changes size; while the page scrolls, finding the
  // stop is arithmetic.
  const rect = (el) => el.getBoundingClientRect();
  const pageTop = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  const tileSvg = svgOf(tileWho || logo), teamSvg = svgOf(teamOcto || logo);
  let geo = null;
  function measure() {
    const vh = innerHeight, top = rect(bar).bottom;
    const reach = (el) => {
      const h = el?.offsetHeight;
      if (!h) return Infinity;
      const t = pageTop(el);
      return Math.min(t + h - vh + 16, t - top - 0.3 * (vh - top));
    };
    const room = pkPanel && pkText ? rect(pkText).left - rect(pkPanel).right : 0;
    geo = {
      bar: top,
      tile: tileWho ? reach(tileWho.closest(".tile")) : Infinity,
      pocket: story && room >= SNUG ? pageTop(story) + rect(pkPanel).height / 2 - vh + 120 : Infinity,
      card: teamOcto?.offsetWidth ? reach(teamOcto.closest(".way")) : Infinity,
      foot: foot ? Math.min(pageTop(foot) - 0.55 * vh, document.documentElement.scrollHeight - vh - 40) : Infinity
    };
    if (pocket && room >= SNUG && pocket.classList.contains("bloop-snug") !== room < ROOM) pocket.classList.toggle("bloop-snug", room < ROOM);
  }
  // lit: the lit step's Bloop (an svg), looked up once a frame
  function wanted(y, lit) {
    let pick = NAV;
    if (y >= geo.tile) pick = tileSvg;
    if (lit && y >= geo.pocket) pick = lit;
    if (y >= geo.card) pick = teamSvg;
    if (y >= geo.foot) pick = NAV;
    return pick;
  }
  const litStep = () => (geo.pocket < Infinity ? pocket.querySelector(".pk-step.is-on .pk-bloop svg") : null);

  let on = false;                // travelling at all
  let home = NAV;                // the spot Bloop rests in (null while it flies)
  let target = NAV;              // the spot it is heading for, or resting in
  let cand = null, candT = 0;    // a spot wanted, and since when
  let ex = 0, ey = 0, vx = 0, vy = 0, bw = 24, d0 = 0, lift = 0, bow = -1;   // the gap to the target and its speed, width, arc
  let fromBar = false;           // this flight set off from the bar
  let lastT = 0, raf = 0, wakeUntil = 0;
  const lastAt = new Map();      // a spot's centre when last looked at, for its speed on screen
  const centre = (svg) => { const r = rect(svg); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; };
  const ramp = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  const settle = (svg) => spots.forEach((s) => s.classList.toggle("is-home", svgOf(s) === svg));
  function bounce(svg) {
    svg.classList.remove("bloop-spot-bounce");
    void svg.getBoundingClientRect();
    svg.classList.add("bloop-spot-bounce");
    svg.addEventListener("animationend", () => svg.classList.remove("bloop-spot-bounce"), { once: true });
  }
  function draw(x, y) {
    fly.style.width = bw.toFixed(2) + "px";
    fly.style.transform = `translate3d(${(x - bw / 2).toFixed(2)}px, ${(y - (bw * RATIO) / 2).toFixed(2)}px, 0)`;
  }

  function tick(t) {
    const step = lastT ? (t - lastT) / 1000 : 0;
    const dt = Math.max(0, Math.min(0.05, step || 1 / 60));
    lastT = t;
    if (!geo) measure();
    // A change only when the stop is the same a little above and below where the page is (no flip-flop on a line)
    const sy = scrollY, lit = litStep();
    const want = wanted(sy + 40, lit) === wanted(sy - 40, lit) ? wanted(sy, lit) : target;
    // The place and speed on screen of the spots that matter this frame, all read before any write: the one Bloop is
    // heading for while it flies, and both ends while a new stop waits for Bloop to set off. At rest with nothing to
    // set off for, nothing is measured.
    const at = new Map();
    const look = (svg) => {
      if (at.has(svg)) return;
      const p = centre(svg), was = lastAt.get(svg), age = was ? (t - was.t) / 1000 : 0;
      const fresh = age > 0 && age < 0.1;
      p.vx = fresh ? (p.x - was.x) / age : 0;
      p.vy = fresh ? (p.y - was.y) / age : 0;
      p.t = t;
      at.set(svg, p);
      lastAt.set(svg, p);
    };
    if (!home || want !== target) look(target);
    if (want !== target) look(want);
    if (want !== target) {
      if (want !== cand) { cand = want; candT = t; }
      if (t - candT >= DWELL) {
        const from = at.get(target), to = at.get(want), vh = innerHeight;
        let off = false;
        if (home) {                                  // setting off from a spot: Bloop leaves it empty
          // from where the spot is, but never from further off the screen than its own size
          const hw = from.w / 2, hh = (from.w * RATIO) / 2;
          const x = Math.max(-hw, Math.min(innerWidth + hw, from.x)), y = Math.max(-hh, Math.min(vh + hh, from.y));
          off = x !== from.x || y !== from.y;
          ex = x - to.x; ey = y - to.y; bw = from.w;
          vx = off ? 0 : from.vx - to.vx; vy = off ? 0 : from.vy - to.vy;
          fromBar = home === NAV;
          home = null;
          settle(null);
          fly.classList.add("is-out");
        } else {                                     // changing course on the way: same place, same speed on screen
          ex += from.x - to.x; ey += from.y - to.y + lift;
          vx += from.vx - to.vx; vy += from.vy - to.vy;
        }
        vx = Math.max(-K * Math.abs(ex), Math.min(K * Math.abs(ex), vx));   // no overshoot, no swing off the page
        vy = Math.max(-K * Math.abs(ey), Math.min(K * Math.abs(ey), vy));
        target = want; cand = null; lift = 0;
        d0 = Math.hypot(ex, ey);
        bow = off ? 0 : want === NAV ? 1 : -1;       // a hop that bows up; under the bar on the way into it; straight in from the edge
      }
    } else cand = null;
    if (home) return false;
    // The glide: an exact step of a critically damped spring on the gap, the same at any frame rate
    const d = Math.exp(-K * dt), gx = vx + K * ex, gy = vy + K * ey;
    ex = (ex + gx * dt) * d; ey = (ey + gy * dt) * d;
    vx = (vx - K * gx * dt) * d; vy = (vy - K * gy * dt) * d;
    const to = at.get(target), dist = Math.hypot(ex, ey);
    const wt = to.w + (Math.min(SMALL, to.w) - to.w) * ramp((dist - 12) / 120);   // small on the way, its size on landing
    bw += (wt - bw) * (1 - Math.exp(-dt * 12));
    const p = d0 > 0 ? Math.max(0, Math.min(1, 1 - dist / d0)) : 1;
    lift = bow * Math.min(56, d0 * 0.14) * Math.sin(Math.PI * p);               // a low arc, furthest out halfway
    if (dist < 0.75 && Math.hypot(vx, vy) < 24 && Math.abs(wt - bw) < 0.4) {  // landed: the spot's own octopus again
      home = target;
      fly.classList.remove("is-out", "is-walking");
      settle(home);
      bounce(home);
      return false;
    }
    fly.classList.toggle("is-walking", dist > 4);
    const dy = to.y + ey + lift;
    fly.classList.toggle("over-bar", target === NAV || (fromBar && dy < geo.bar + bw));
    draw(to.x + ex, dy);
    return true;
  }
  function loop(t) {
    raf = 0;
    if (!on) return;
    const busy = tick(t);
    if (busy || cand || t < wakeUntil) raf = requestAnimationFrame(loop);
    else lastT = 0;
  }
  const wake = (ms = 900) => {
    if (!on) return;
    wakeUntil = Math.max(wakeUntil, performance.now() + ms);
    if (!raf) raf = requestAnimationFrame(loop);
  };

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const able = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 720px)");
  function setUp() {
    const want = able.matches && !calm.matches;
    if (want === on) return;
    on = want;
    document.documentElement.classList.toggle("bloop-travel", on);
    fly.classList.remove("is-out", "is-walking");
    cand = null; lastT = 0; lastAt.clear();
    if (on) {
      // Start where the page already is (a reload halfway down, a link to #phone), without a flight. That's worked out
      // in the first frame, when the page is laid out anyway, rather than while the scripts are still setting it up.
      requestAnimationFrame(() => {
        if (!on) return;
        measure();
        target = home = wanted(scrollY, litStep());
        settle(home);
        wake(1500);
      });
    } else {
      spots.forEach((s) => s.classList.remove("is-home"));
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
  }
  setUp();
  able.addEventListener("change", setUp);
  calm.addEventListener("change", setUp);
  addEventListener("scroll", () => wake(), { passive: true });
  addEventListener("resize", () => { geo = null; wake(); });
  // The stops move when the page's height changes (the fonts coming in, the phone section sizing itself)
  new ResizeObserver(() => { geo = null; }).observe(document.body);
  document.fonts?.ready.then(() => { geo = null; wake(600); });
})();

// ---------- The crew ----------
// Three cards in the order their initials spell bet, each its member at work. The row rises in card after card as it
// comes into view; each scene loops only while its card is on screen and the tab is shown. With reduced motion the
// cards stay as drawn in index.html: the form filled, three jobs found, the week at 7 of 10.
const crewRow = document.getElementById("how-it-works");
if (crewRow && !stillCrew) {
  crewRow.classList.add("is-armed");
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { crewRow.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.2 });
  io.observe(crewRow);
}
// A loop's clock (the crew's scenes, the laptop's desk): waits that stand still while the piece is off screen or the
// tab is hidden, or while ready() says its member isn't there (call update() when that may have changed). The waits
// are timers that are stopped and restarted, so a waiting loop costs nothing between its steps. Animations handed to
// track() pause and play with the clock, and the CSS loops inside opts.pauses (the piece itself by default) pause
// too (.bet-anim-off).
function sceneClock(el, ready = () => true, opts = {}) {
  let seen = false;
  const waits = new Set(), anims = new Set(), pauses = opts.pauses || el;
  const live = () => seen && !document.hidden && ready();
  const run = (w) => { if (w.timer) return; w.t0 = performance.now(); w.timer = setTimeout(() => { waits.delete(w); w.done(); }, Math.max(0, w.left)); };
  const hold = (w) => { if (!w.timer) return; clearTimeout(w.timer); w.timer = 0; w.left -= performance.now() - w.t0; };
  const update = () => {
    const on = live();
    waits.forEach(on ? run : hold);
    anims.forEach((a) => { if (on && a.playState === "paused") a.play(); else if (!on && a.playState === "running") a.pause(); });
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; pauses.classList.toggle("bet-anim-off", !seen); update(); }, { threshold: opts.threshold ?? 0.2 }).observe(el);
  document.addEventListener("visibilitychange", update);
  const wait = (ms) => new Promise((done) => { const w = { left: ms, timer: 0, t0: 0, done }; waits.add(w); if (live()) run(w); });
  const track = (a) => {
    anims.add(a);
    if (!live()) a.pause();
    a.finished.then(() => anims.delete(a), () => anims.delete(a));
    return a;
  };
  return { wait, update, track };
}
// The first time a piece comes near the window: when its scene is set up, so nothing is measured while the page loads
function whenNear(el, fn) {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: "50% 0px" });
  io.observe(el);
}

// Bloop fills: it moves to each field of the Stripe application and types it in, name, graduation, school; the
// resume goes in as a file; the written answer comes word by word and is left as a Draft. A pause on the finished
// form, then it clears and starts again. Where Bloop travels between the bar and its spots (the site's
// "Bloop travels", html.bloop-travel), the work waits until Bloop has landed here (its spot .is-home).
const fillScene = document.querySelector(".scene-fill");
if (fillScene && !stillCrew) {
  const who = fillScene.querySelector(".fill-who"), form = fillScene.querySelector(".fill-form");
  const clock = sceneClock(fillScene, () => !document.documentElement.classList.contains("bloop-travel") || who.classList.contains("is-home"));
  const wait = clock.wait;
  // Bloop landing here or leaving (its spot's .is-home), or travelling being switched on or off, starts or stops the work
  new MutationObserver(clock.update).observe(who, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(clock.update).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const fields = [...form.querySelectorAll(".fld")].map((f) => {
    const v = f.querySelector(".fld-v");
    return { f, v, text: v.textContent, html: v.innerHTML, long: f.classList.contains("is-long"), file: f.classList.contains("is-file") };
  });
  const reset = () => fields.forEach(({ f, v }) => { f.classList.remove("is-on", "is-done"); v.textContent = ""; });
  const moveTo = (f) => who.style.setProperty("--y", Math.max(0, f.offsetTop + Math.min(f.offsetHeight, 58) / 2 - who.offsetHeight / 2).toFixed(1) + "px");
  reset();
  // Bloop starts beside the first field, put there (not moved there) once the card comes near
  whenNear(fillScene, () => { who.style.transition = "none"; moveTo(fields[0].f); void who.offsetWidth; who.style.transition = ""; });
  (async () => {
    await wait(900);
    for (;;) {
      for (const { f, v, text, html, long, file } of fields) {
        moveTo(f);
        await wait(420);
        f.classList.add("is-on");
        await wait(220);
        if (file) {
          await wait(260);
          v.innerHTML = html;
          v.classList.remove("pop");
          void v.offsetWidth;
          v.classList.add("pop");
          await wait(300);
        } else if (long) {
          const words = text.split(" ");
          for (let i = 1; i <= words.length; i++) { v.textContent = words.slice(0, i).join(" "); await wait(55 + Math.random() * 45); }
        } else {
          for (let i = 1; i <= text.length; i++) { v.textContent = text.slice(0, i); await wait(38 + Math.random() * 34); }
        }
        await wait(180);
        f.classList.remove("is-on");
        f.classList.add("is-done");
        await wait(260);
      }
      await wait(2800);
      form.classList.add("is-clearing");
      await wait(420);
      reset();
      form.classList.remove("is-clearing");
      moveTo(fields[0].f);
      await wait(700);
    }
  })();
}

// Eco finds: the jobs in its list are drawn like the desk's (logo tile, company, title, New today). The fish swims
// to a new spot, blows a bubble or two, and a new job comes in at the top while the oldest leaves at the bottom.
const findList = document.getElementById("findList");
function findRow(row, d = row.dataset) {
  row.innerHTML = `<span class="peek-av"><img src="logos/${esc(d.logo)}.png" alt=""></span><span class="find-txt"><small>${esc(d.co)}${d.fresh ? '<span class="peek-chip is-new">New today</span>' : ""}</small><span>${esc(d.title)}</span></span>`;
  fitLogo(row.querySelector(".peek-av img"));
}
if (findList) [...findList.children].forEach((row) => findRow(row));
document.querySelectorAll(".fill-head .peek-av img").forEach(fitLogo);
const findScene = document.querySelector(".scene-find");
if (findScene && findList && !stillCrew) {
  const wait = sceneClock(findScene).wait;
  const FINDS = [
    { co: "Airbnb", logo: "airbnb.com", title: "Software Engineer, University Grad" },
    { co: "Notion", logo: "notion.com", title: "Software Engineer, New Grad" },
    { co: "Databricks", logo: "databricks.com", title: "Software Engineer, New Grad" },
    { co: "Spotify", logo: "spotify.com", title: "Associate Engineer, Backend" },
    { co: "Plaid", logo: "plaid.com", title: "Software Engineer, Early Career" },
    { co: "Stripe", logo: "stripe.com", title: "Software Engineer, New Grad" },
    { co: "Figma", logo: "figma.com", title: "Product Designer, Early Career" },
    { co: "Ramp", logo: "ramp.com", title: "Software Engineer, Frontend" }
  ];
  const sea = findScene.querySelector(".find-sea"), fish = findScene.querySelector(".find-fish"), face = fish.firstElementChild;
  const room = () => Math.max(0, sea.clientWidth - fish.offsetWidth);
  let x = 0, facing = 1, n = 0;
  fish.style.setProperty("--swim", "0s");
  // The fish starts a little way in, put there once the card comes near
  whenNear(findScene, () => { x = Math.round(room() * 0.08); fish.style.setProperty("--x", x + "px"); });
  const swimTo = async (to) => {
    const dir = to >= x ? 1 : -1;
    if (dir !== facing) { facing = dir; face.style.setProperty("--face", dir); await wait(240); }
    const ms = Math.round(Math.max(800, Math.abs(to - x) * 7.5));
    fish.style.setProperty("--swim", ms + "ms");
    fish.style.setProperty("--x", to + "px");
    x = to;
    await wait(ms);
  };
  const bubble = (big) => {
    const b = document.createElement("span");
    b.className = "find-bubble" + (big ? " is-big" : "");
    b.innerHTML = Bet.friend("bubble");
    b.style.left = (x + (facing > 0 ? fish.offsetWidth - 4 : -8)).toFixed(1) + "px";
    b.style.top = "16px";
    sea.append(b);
    b.addEventListener("animationend", () => b.remove(), { once: true });
  };
  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const bringIn = async () => {
    const d = FINDS[n++ % FINDS.length];
    const was = findList.querySelector(".peek-chip.is-new");
    was?.classList.add("is-out");
    const row = document.createElement("div");
    row.className = "find-job";
    findRow(row, { ...d, fresh: "1" });
    findList.prepend(row);
    const last = findList.lastElementChild, h = last.offsetHeight + "px";
    row.animate([{ height: "0px", marginBottom: "0px", opacity: 0, transform: "translateY(-10px) scale(0.97)" }, { height: h, marginBottom: "8px", opacity: 1, transform: "none" }], { duration: 720, easing: EASE });
    await last.animate([{ height: h, marginBottom: "8px", opacity: 1 }, { height: "0px", marginBottom: "0px", opacity: 0 }], { duration: 720, easing: EASE, fill: "forwards" }).finished;
    last.remove();
    was?.remove();
  };
  (async () => {
    await wait(1000);
    for (;;) {
      const r = room();
      let to = Math.round(r * (0.1 + Math.random() * 0.8));
      if (Math.abs(to - x) < r * 0.3) to = x > r / 2 ? Math.round(r * (0.04 + Math.random() * 0.2)) : Math.round(r * (0.76 + Math.random() * 0.2));
      await swimTo(to);
      bubble(false);
      await wait(200);
      bubble(true);
      await wait(260);
      await bringIn();
      await wait(1000);
    }
  })();
}

// Tango tracks: the count for the week and its goal bar, Tango standing over the last application. It walks to
// the next segment, the segment lights and the count rolls up; at the goal the bar shines and a heart rises. Then a
// new week: Tango walks back as the bar empties.
const trackScene = document.querySelector(".scene-track");
const trackSegs = document.getElementById("trackSegs"), trackNum = document.getElementById("trackNum"), crab = document.getElementById("trackCrab");
if (trackScene && trackSegs && trackNum && crab) {
  const WEEK = 10, FROM = 3;
  let done = stillCrew ? +trackNum.textContent : FROM;
  trackNum.textContent = done;
  trackSegs.innerHTML = Array.from({ length: WEEK }, (_, i) => `<i class="track-seg${i < done ? " on" : ""}" style="--t:${(i / (WEEK - 1)).toFixed(3)}"></i>`).join("");
  const seg = (i) => trackSegs.children[Math.max(0, Math.min(WEEK - 1, i))];
  const xFor = (i) => seg(i).offsetLeft + seg(i).offsetWidth / 2 - crab.offsetWidth / 2;
  let spot = done - 1;
  const place = () => crab.style.setProperty("--x", xFor(spot).toFixed(1) + "px");
  const snap = () => { crab.style.transition = "none"; place(); void crab.offsetWidth; crab.style.transition = ""; };
  // (The observer's first call, after the first layout and before the first paint, puts Tango in place.)
  new ResizeObserver(snap).observe(trackSegs);
  if (!stillCrew) {
    const wait = sceneClock(trackScene).wait;
    const walkTo = async (i, per = 280) => {
      const steps = Math.abs(i - spot);
      if (!steps) return;
      spot = i;
      crab.style.setProperty("--walk", steps * per + "ms");
      crab.classList.add("is-walking");
      place();
      await wait(steps * per);
      crab.classList.remove("is-walking");
    };
    const count = (v) => { trackNum.textContent = v; trackNum.classList.remove("roll"); void trackNum.offsetWidth; trackNum.classList.add("roll"); };
    const heart = () => {
      const h = document.createElement("span");
      h.className = "track-heart";
      h.innerHTML = Bet.friend("heart");
      h.style.left = (xFor(spot) + crab.offsetWidth / 2 - 11).toFixed(1) + "px";
      h.style.top = "-34px";
      crab.parentElement.append(h);
      h.addEventListener("animationend", () => h.remove(), { once: true });
    };
    (async () => {
      await wait(1100);
      for (;;) {
        while (done < WEEK) {
          await walkTo(done);
          await wait(140);
          const s = seg(done);
          s.classList.add("on", "pop");
          s.addEventListener("animationend", () => s.classList.remove("pop"), { once: true });
          count(++done);
          await wait(620);
        }
        trackScene.classList.add("is-met");
        crab.classList.add("is-hop");
        heart();
        await wait(1300);
        crab.classList.remove("is-hop");
        await wait(1900);
        // A new week: back to the start as the bar empties behind
        trackScene.classList.remove("is-met");
        const back = walkTo(FROM - 1, 130);
        for (let i = WEEK - 1; i >= FROM; i--) { seg(i).classList.remove("on"); await wait(130); }
        await back;
        done = FROM;
        count(done);
        await wait(1100);
      }
    })();
  }
}

// ---------- Rise in once, as each piece comes up the page ----------
const reveals = document.querySelectorAll("[data-reveal]");
if (reveals.length && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js-reveal");
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  reveals.forEach((el) => io.observe(el));
}

// ---------- The footer's wordmark ----------
// The octopus and "bet" span the footer exactly, ink edge to ink edge (the letters' side bearings come from canvas
// text metrics), and sit on the rule.
const mark = document.querySelector(".sf-mark"), markWord = mark?.querySelector(".word");
if (mark && markWord) {
  const fitMark = () => {
    const F = 100, cs = getComputedStyle(markWord), ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return;
    ctx.font = `${cs.fontWeight} ${F}px ${cs.fontFamily}`;
    const text = markWord.textContent, all = ctx.measureText(text), first = ctx.measureText(text.charAt(0));
    const ls = (parseFloat(cs.letterSpacing) || 0) / parseFloat(cs.fontSize);
    const left = -first.actualBoundingBoxLeft / F, right = (all.width - all.actualBoundingBoxRight) / F + ls;
    const lh = parseFloat(cs.lineHeight) / parseFloat(cs.fontSize);
    let below = 0;
    if (isFinite(all.fontBoundingBoxAscent) && isFinite(all.fontBoundingBoxDescent)) {
      const half = (lh * F - all.fontBoundingBoxAscent - all.fontBoundingBoxDescent) / 2;
      below = (all.fontBoundingBoxDescent + half - all.actualBoundingBoxDescent) / F;
    }
    markWord.style.margin = `0 ${(-right).toFixed(4)}em ${(-below).toFixed(4)}em ${(-left).toFixed(4)}em`;
    mark.style.fontSize = F + "px";
    const kids = mark.children;
    const ink = (kids[kids.length - 1].getBoundingClientRect().right - right * F) - kids[0].getBoundingClientRect().left;
    mark.style.fontSize = (F * mark.clientWidth / ink).toFixed(2) + "px";
  };
  // Fitted once the page has loaded and the main thread is free (it's at the very bottom), and again with the fonts in
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
  idle(() => { fitMark(); document.fonts?.ready.then(fitMark); }, { timeout: 2500 });
  let fitQueued = false;
  addEventListener("resize", () => { if (!fitQueued) { fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fitMark(); }); } });
}

// ---------- The tour (Book a demo) ----------
// Four slides, one shown at a time with the ones either side at the edges. The shown slide's video plays once the
// carousel is on screen, from 1 s in (past its title card); its dot fills as it plays, and at its end the next slide
// comes in. The arrows, the dots, the arrow keys, a swipe or a press on a slide at the side change slides; the round
// button on the video (or a press on the video) stops and starts it. Off screen it pauses. The file is picked as the old
// player picked it: Safari gets the HLS copy, and 720p when the tile is up to about 1400 device pixels wide. With
// reduced motion nothing starts by itself.
const reel = document.getElementById("reel");
if (reel) {
  const START = 1;
  const track = reel.querySelector(".reel-track");
  const view = reel.querySelector(".reel-view");
  const slides = [...reel.querySelectorAll(".reel-slide")];
  const dots = [...reel.querySelectorAll(".reel-dot")];
  const videos = slides.map((s) => s.querySelector("video"));
  const live = document.getElementById("reelLive");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const appleHls = /Apple/.test(navigator.vendor || "") && !!videos[0].canPlayType("application/vnd.apple.mpegurl");
  const slow = () => { const c = navigator.connection; return !!c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || "")); };
  const small = (el) => el.clientWidth * (devicePixelRatio || 1) <= 1400 || slow();
  const srcFor = (el, name) => `${name}${small(el) ? "-720" : ""}.${appleHls ? "m3u8" : "mp4"}#t=${START}`;
  const glyph = { play: Bet.icon("play", { tile: true }), pause: Bet.icon("pause") };
  let at = 0, seen = false, paused = still, raf = 0;
  const cur = () => videos[at];
  // Each video's own button shows what a press would do
  const showState = () => slides.forEach((s, j) => {
    const playing = j === at && !paused;
    const b = s.querySelector(".reel-play");
    b.setAttribute("aria-label", playing ? "Pause the video" : "Play the video");
    b.querySelector(".reel-play-i").innerHTML = playing ? glyph.pause : glyph.play;
  });
  const play = () => {
    const el = cur();
    if (!el.getAttribute("src")) el.src = srcFor(el, slides[at].dataset.video);
    const p = el.play();
    if (p?.catch) p.catch((e) => { if (e?.name === "NotAllowedError") { paused = true; showState(); } });
  };
  // The shown dot fills smoothly while its video plays
  const paint = () => {
    const el = cur(), d = el.duration;
    if (d) dots[at].style.setProperty("--t", Math.max(0, Math.min(1, (el.currentTime - START) / (d - START))).toFixed(4));
    raf = el.paused ? 0 : requestAnimationFrame(paint);
  };
  const go = (i, byUser) => {
    i = (i + slides.length) % slides.length;
    if (i === at) return;
    const hadFocus = reel.contains(document.activeElement) ? document.activeElement : null;
    cur().pause();
    dots[at].style.setProperty("--t", 0);
    at = i;
    slides.forEach((s, j) => { s.classList.toggle("is-on", j === at); s.inert = j !== at; });
    dots.forEach((d, j) => { d.classList.toggle("is-on", j === at); if (j === at) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
    track.style.setProperty("--at", at);
    const el = cur();
    if (el.getAttribute("src") && el.readyState > 0) el.currentTime = START;
    if (byUser) { paused = false; live.textContent = slides[at].getAttribute("aria-label"); }
    // Focus that was in the slide going away moves to the same place in the new one
    if (hadFocus?.closest(".reel-slide")) slides[at].querySelector(".reel-play").focus({ preventScroll: true });
    else if (hadFocus?.classList.contains("reel-dot")) dots[at].focus({ preventScroll: true });
    showState();
    if (seen && !paused) play();
  };
  const toggle = () => {
    paused = !paused;
    if (paused) cur().pause(); else play();
    showState();
  };
  videos.forEach((el, j) => {
    el.addEventListener("loadedmetadata", () => { if (el.currentTime < START) el.currentTime = START; });
    el.addEventListener("play", () => { if (j === at && !raf) raf = requestAnimationFrame(paint); });
    el.addEventListener("ended", () => { if (j === at) { dots[at].style.setProperty("--t", 1); go(at + 1, false); } });
    el.addEventListener("click", toggle);
  });
  slides.forEach((s) => s.querySelector(".reel-play").addEventListener("click", toggle));
  reel.querySelector(".reel-arrow.is-prev").addEventListener("click", () => go(at - 1, true));
  reel.querySelector(".reel-arrow.is-next").addEventListener("click", () => go(at + 1, true));
  dots.forEach((d, j) => d.addEventListener("click", () => go(j, true)));
  reel.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1, true); }
    else if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1, true); }
  });
  // A press on a slide at the side brings it in (they are inert, so the press lands on the track)
  view.addEventListener("click", (e) => {
    if (e.target.closest(".reel-slide.is-on")) return;
    const r = slides[at].getBoundingClientRect();
    if (e.clientX < r.left) go(at - 1, true); else if (e.clientX > r.right) go(at + 1, true);
  });
  // A sideways swipe moves one slide
  let from = null;
  view.addEventListener("pointerdown", (e) => { from = e.pointerType === "mouse" ? null : [e.clientX, e.clientY]; });
  view.addEventListener("pointercancel", () => { from = null; });
  view.addEventListener("pointerup", (e) => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    from = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) go(at + (dx < 0 ? 1 : -1), true);
  });
  showState();
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (!seen) { if (!cur().paused) cur().pause(); return; }
    if (!paused) play();
  }, { threshold: 0.4 }).observe(view);
  document.addEventListener("visibilitychange", () => { if (document.hidden) cur().pause(); else if (seen && !paused) play(); });
}
