// The parts every page of applywithbet.com shares, with no other script needed: the Add to Chrome links, the top
// bar's glass once the page scrolls, the menu under 720px, and the copy-email pills.

// The Chrome Web Store listing. Until it is live, every "Add to Chrome" ([data-store]) opens the web app, which
// offers the extension; fill this in and they all go to the listing.
const STORE_URL = "";
if (STORE_URL) document.querySelectorAll("[data-store]").forEach((a) => { a.href = STORE_URL; a.target = "_blank"; a.rel = "noopener"; });

// ---------- The entrance waits for a quiet first frame ----------
// The main page's head moves in as it loads (site.css). If the page hasn't been painted yet, html.js-intro holds that
// motion at its first keyframe while the scripts set the page up; .is-ready lets it go once a frame has been drawn and
// the fonts are in (or after 450ms at most), so it starts at its beginning on a free main thread instead of jumping
// ahead or stuttering under the scripts. window.betIntro resolves at that moment. If the browser had already painted,
// nothing is held.
window.betIntro = new Promise((go) => {
  const html = document.documentElement;
  const painted = performance.getEntriesByType?.("paint").length > 0;
  if (painted || !window.requestAnimationFrame) { html.classList.add("is-ready"); go(); return; }
  html.classList.add("js-intro");
  const fonts = document.fonts?.ready || Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 450))]).then(() =>
    requestAnimationFrame(() => requestAnimationFrame(() => { html.classList.add("is-ready"); go(); })));
});

// ---------- The bar: glass and a hairline once the page scrolls ----------
// A 9px marker at the very top of the page says when the page has moved: once it has left the window the bar turns to
// glass. An IntersectionObserver tells, so nothing runs (or reads the layout) while the page scrolls.
const siteBar = document.getElementById("siteBar");
if (siteBar && "IntersectionObserver" in window) {
  const topMark = document.createElement("span");
  topMark.setAttribute("aria-hidden", "true");
  topMark.style.cssText = "position:absolute;top:0;left:0;width:1px;height:9px;pointer-events:none;visibility:hidden";
  document.body.prepend(topMark);
  new IntersectionObserver(([e]) => siteBar.classList.toggle("is-scrolled", !e.isIntersecting)).observe(topMark);
} else if (siteBar) {
  const scrolled = () => siteBar.classList.toggle("is-scrolled", window.scrollY > 8);
  addEventListener("scroll", scrolled, { passive: true });
  scrolled();
}

// ---------- The menu (under 720px the bar's places fold into it) ----------
const menuBtn = document.getElementById("siteMenu"), siteNav = document.getElementById("siteNav");
if (menuBtn && siteNav) {
  const setOpen = (on) => { siteNav.classList.toggle("is-open", on); menuBtn.setAttribute("aria-expanded", String(on)); };
  menuBtn.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!siteNav.classList.contains("is-open")); });
  siteNav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("click", (e) => { if (!siteNav.contains(e.target)) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && siteNav.classList.contains("is-open")) { setOpen(false); menuBtn.focus(); } });
  matchMedia("(min-width: 720px)").addEventListener("change", () => setOpen(false));
}

// ---------- The bar shows where you are ----------
// A place in the bar that is a part of this page (How it works and Mobile app on the main page) lights while that part
// is in the middle of the window, so the bar doubles as a map of the page. Links to other pages are left alone. The part
// that lights is the one crossing a line 40% down the window, which an IntersectionObserver watches (a root a hair
// tall), so nothing runs while the page scrolls.
const spots = siteNav ? [...siteNav.querySelectorAll(".site-link")].flatMap((a) => {
  const u = new URL(a.getAttribute("href"), location.href);
  const part = u.pathname === location.pathname && u.hash && document.getElementById(decodeURIComponent(u.hash.slice(1)));
  return part ? [{ a, part }] : [];
}) : [];
if (spots.length && "IntersectionObserver" in window) {
  const across = new Set();
  const mark = () => {
    const here = spots.find(({ part }) => across.has(part));
    for (const s of spots) {
      if (s === here) s.a.setAttribute("aria-current", "location");
      else s.a.removeAttribute("aria-current");
    }
  };
  // (In percentages of the window, so it needs no measuring, not even of the window: on phones that forces a layout.)
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? across.add(e.target) : across.delete(e.target)));
    mark();
  }, { rootMargin: "-40% 0px -59.9% 0px" });
  spots.forEach(({ part }) => io.observe(part));
}

// ---------- Copy the email ----------
// The pill says Copied for a moment and a screen reader hears it. If the browser won't copy, the mail app opens.
const mailLive = document.getElementById("mailLive");
const copyText = async (text) => {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  const t = document.createElement("textarea");
  t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0;pointer-events:none";
  document.body.append(t); t.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (e) {}
  t.remove();
  return ok;
};
document.querySelectorAll("[data-copy]").forEach((btn) => {
  let timer = 0;
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy;
    if (!(await copyText(text))) { location.href = "mailto:" + text; return; }
    btn.classList.add("is-copied");
    if (mailLive) { mailLive.textContent = ""; setTimeout(() => { mailLive.textContent = "Email address copied"; }, 30); }
    clearTimeout(timer);
    timer = setTimeout(() => btn.classList.remove("is-copied"), 2000);
  });
});
