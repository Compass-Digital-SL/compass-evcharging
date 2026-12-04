# STILLWATT · Charge Forward. Stay a While.

A Compass Digital portfolio concept: a landing page for a fictional premium EV charging destination, art-directed as "The Electric Oasis".

- **Stack:** `index.html`, `style.css`, `script.js` (vanilla). GSAP, ScrollTrigger and Lenis from CDNs. No build step.
- **Images:** `assets/img/` (optimised WebP, see `CREDITS.md`).
- **Live:** https://compass-evcharging.vercel.app

## Adding real business details
Open `script.js` and fill in the `CONFIG` object at the top (address, hours, phone, email, maps link, social links). Empty values keep the dashed placeholders on the page. With an email set, the contact form opens the visitor's email app; without one it says that messages are not sent.

## Motion
Hero reveal, scroll-linked energy line, a charging cable drawn through the three steps, a pinned horizontal journey rail (desktop only) and image reveals. Under `prefers-reduced-motion` all of it is off and the content shows at once. On phones the pinned sequences become natural stacked or swipe layouts.

## Deploy
```bash
vercel deploy --prod --yes --scope nuvira2
```
