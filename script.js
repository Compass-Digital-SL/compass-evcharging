/* STILLWATT — The Electric Oasis · Compass Digital concept
   ------------------------------------------------------------------
   BUSINESS DETAILS: fill these in for a real location. Empty values
   keep the clearly marked placeholders on the page.                  */
const CONFIG = {
  address: "",        // e.g. "12 Example Road, Town, Postcode"
  hours: "",          // e.g. "Open 24 hours" (only if verified)
  phone: "",          // e.g. "+00 000 000 000"
  email: "",          // e.g. "hello@example.com" (also used by the contact form)
  mapsUrl: "",        // full Google/Apple Maps link for "Get Directions"
  socials: { instagram: "", linkedin: "", facebook: "" }
};

(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Business details ---------- */
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  $$("[data-field]").forEach((el) => {
    const key = el.dataset.field, val = (CONFIG[key] || "").trim();
    if (!val) return;
    if (key === "email") el.innerHTML = `<a href="mailto:${esc(val)}">${esc(val)}</a>`;
    else if (key === "phone") el.innerHTML = `<a href="tel:${esc(val.replace(/[^\d+]/g, ""))}">${esc(val)}</a>`;
    else el.textContent = val;
  });
  $$("[data-social]").forEach((a) => {
    const url = (CONFIG.socials[a.dataset.social] || "").trim();
    if (url) {
      a.href = url; a.target = "_blank"; a.rel = "noopener"; a.removeAttribute("aria-disabled");
      const ph = $(".ph", a); if (ph) ph.remove();
    } else {
      a.addEventListener("click", (e) => e.preventDefault());
    }
  });
  const dir = $("[data-directions]"), dirNote = $("[data-directions-note]");
  if (dir) {
    if (CONFIG.mapsUrl) { dir.href = CONFIG.mapsUrl; dir.target = "_blank"; dir.rel = "noopener"; }
    else dir.addEventListener("click", (e) => { e.preventDefault(); if (dirNote) dirNote.hidden = false; });
  }
  const yr = $("[data-year]"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Contact form (honest concept behaviour) ---------- */
  const form = $("[data-form]"), status = $("[data-form-status]");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstBad = null;
    $$("input[required], textarea[required]", form).forEach((f) => {
      const bad = !f.value.trim() || (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
      f.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad && !firstBad) firstBad = f;
    });
    status.classList.remove("is-ok");
    if (firstBad) { status.textContent = "Please add your name, a valid email and a short message."; firstBad.focus(); return; }
    const d = new FormData(form);
    if (CONFIG.email) {
      const body = `Name: ${d.get("name")}\nEmail: ${d.get("email")}\nTopic: ${d.get("topic")}\n\n${d.get("message")}`;
      window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("STILLWATT enquiry: " + d.get("topic"))}&body=${encodeURIComponent(body)}`;
      status.textContent = "Opening your email app to send this message.";
    } else {
      status.textContent = "Thank you. STILLWATT is a concept page, so this message was not sent. Add a contact email in script.js to connect the form.";
    }
    status.classList.add("is-ok");
  });

  /* ---------- Navigation ---------- */
  const nav = $("[data-nav]"), toggle = $("[data-menu-toggle]"), menu = $("#site-menu");
  let lenis = null;
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); } });
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  let lastY = 0;
  const onScroll = (y) => {
    nav.classList.toggle("is-solid", y > 40);
    const hide = y > window.innerHeight * 0.9 && y > lastY + 2 && !nav.classList.contains("is-open");
    if (y < lastY - 2 || y < 80) nav.classList.remove("is-hidden"); else if (hide) nav.classList.add("is-hidden");
    lastY = y;
  };
  window.addEventListener("scroll", () => onScroll(window.scrollY), { passive: true });
  onScroll(window.scrollY);
  nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));

  // In-page links: smooth with Lenis when present, offset for the fixed nav
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id.length < 2 || a.hasAttribute("data-directions") || a.hasAttribute("data-social")) return;
    const target = $(id); if (!target) return;
    e.preventDefault();
    const offset = id === "#top" ? 0 : -(nav.offsetHeight - 1);
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", id);
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }));

  /* ---------- Motion ---------- */
  const reveal = () => root.classList.remove("js-motion");
  if (reduce || !window.gsap || !window.ScrollTrigger) { reveal(); return; }

  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on("scroll", (e) => { ScrollTrigger.update(); onScroll(e.scroll); });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Split display headings into words (keeps text readable to assistive tech)
  $$("[data-split]").forEach((h) => {
    h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true");
          w.style.cssText = "display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em";
          const i = document.createElement("span"); i.className = "wi"; i.style.display = "inline-block"; i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
    walk(h);
    gsap.from($$(".wi", h), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.06,
      scrollTrigger: { trigger: h, start: "top 85%", once: true } });
  });

  // GSAP takes over the initial states that CSS held while scripts loaded
  gsap.set(".hero .line__in", { yPercent: 105, y: 0 });
  gsap.set("[data-hero-fade]", { opacity: 0 });
  gsap.set("[data-reveal]", { opacity: 0, y: 28 });
  root.classList.remove("js-motion");

  // Hero intro
  const heroImg = $("[data-hero-media] img");
  const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
  intro.fromTo(heroImg, { scale: 1.18, filter: "brightness(.4)" }, { scale: 1.04, filter: "brightness(1)", duration: 2.4, ease: "power3.out" })
       .to(".hero .line__in", { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.25)
       .fromTo(".hr-arc", { strokeDashoffset: 1 }, { strokeDashoffset: 0.72, duration: 2.2, ease: "power2.inOut" }, 0.2)
       .fromTo("[data-hero-fade]", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.75);

  // Hero scroll-away
  gsap.to(heroImg, { yPercent: 10, scale: 1.12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__inner", { yPercent: -18, opacity: 0.15, ease: "none", scrollTrigger: { trigger: ".hero", start: "30% top", end: "bottom top", scrub: true } });
  gsap.to(".hr-arc", { strokeDashoffset: 0.25, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__ring", { rotate: 40, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // Energy line follows page progress
  gsap.to(".energy__fill", { scaleY: 1, ease: "none", scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.4 } });

  // Generic reveals
  ScrollTrigger.batch("[data-reveal]", { start: "top 88%", once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08 }) });

  // Image clip reveals
  $$("[data-clip]").forEach((fig) => {
    const img = $("img", fig);
    gsap.fromTo(fig, { clipPath: "inset(18% 0% 0% 0% round 6px)" }, { clipPath: "inset(0% 0% 0% 0% round 6px)", duration: 1.4, ease: "expo.out",
      scrollTrigger: { trigger: fig, start: "top 88%", once: true } });
    if (img && !img.hasAttribute("data-parallax")) gsap.fromTo(img, { scale: 1.16 }, { scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: fig, start: "top 88%", once: true } });
  });

  const mm = gsap.matchMedia();
  mm.add("(min-width: 901px)", () => {
    // Parallax
    $$("[data-parallax]").forEach((img) => {
      const amt = parseFloat(img.dataset.parallax) || -8;
      gsap.fromTo(img, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: "none", scrollTrigger: { trigger: img.closest("figure, section"), start: "top bottom", end: "bottom top", scrub: true } });
    });

    // Charging cable path through the three steps
    gsap.fromTo(".cable__line", { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none",
      scrollTrigger: { trigger: ".exp__track", start: "top 70%", end: "bottom 70%", scrub: 0.6 } });

    // Journey: pinned horizontal rail
    const rail = $("[data-rail]");
    const dist = () => Math.max(0, rail.scrollWidth - window.innerWidth);
    gsap.to(rail, { x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: ".journey", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } });
  });

  // Step numerals: active state + numeral drift
  $$("[data-step]").forEach((s) => {
    ScrollTrigger.create({ trigger: s, start: "top 60%", end: "bottom 40%", toggleClass: "is-active" });
    gsap.fromTo($(".step__num", s), { yPercent: 20 }, { yPercent: -20, ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // Concept charger: draw the cable and reveal notes
  gsap.timeline({ scrollTrigger: { trigger: ".pillar", start: "top 75%", once: true } })
    .fromTo(".pl-cable", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" })
    .fromTo(".pl-plug", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.5, ease: "back.out(2)" }, "-=0.2")
    .fromTo(".pl-notes > *", { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.08 }, 0.3)
    .fromTo(".pl-halo", { opacity: 0.2 }, { opacity: 1, duration: 0.8, repeat: 1, yoyo: true }, 0.4);

  // Location panel route
  gsap.fromTo(".lm-route", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut",
    scrollTrigger: { trigger: ".visit__panel", start: "top 75%", once: true } });

  // Final CTA orb
  gsap.fromTo(".final__orb", { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, ease: "none",
    scrollTrigger: { trigger: ".final", start: "top bottom", end: "center center", scrub: true } });
  mm.add("(max-width: 900px)", () => {
    gsap.fromTo(".final__media img", { yPercent: -6 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".final", start: "top bottom", end: "bottom top", scrub: true } });
  });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
