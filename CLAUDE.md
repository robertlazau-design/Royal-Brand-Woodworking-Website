# Royal Brand Woodworking website

Client site built and maintained by Robert Lazau (Golden Boy Productions) for Robert Burlacu,
Royal Brand Woodworking, Portland, OR. Live at https://www.royalbrandwoodworking.com.

## Robert Lazau's rules (from his Golden Boy HQ rulebook)
- Never commit to main. Feature branch + pull request; Robert merges.
- Keep commits few: Vercel caps builds per day.
- Never invent business facts (prices, hours, years, reviews, licenses, service areas). Use what's on the site or ask.
- Contact forms run on Robert's paid Web3Forms account (key in src/lib/submitForm.ts), never the client's.
- Never submit the forms as a test. Robert sends the test.
- Check the Vercel preview before calling a pull request ready.
- Never handle passwords, codes or tokens.

## Stack
- Vite + React 19 + React Router 7 + Tailwind 4. Hosted on Vercel (project royal-brand-woodworking-website).
- Domain is registered at Wix; Wix DNS points the apex (A record) and www (CNAME) at Vercel. www is the main address.
- vercel.json also sends royal-brand-woodworking-website.vercel.app to www, so Google sees one copy of the site.
- Google Search Console: domain property under Burlacu's Google account; Robert is an Owner.

## How pages get to Google
- `npm run build` = client build, then a server build of src/entry-server.tsx, then scripts/prerender.mjs.
- prerender.mjs writes one HTML file per page (dist/index.html, dist/services.html, ...) with that page's
  title, description, canonical, share tags and full text, plus dist/404.html (noindex).
- vercel.json: cleanUrls serves /services from services.html; unknown paths get 404.html with a 404 status.
  There is no catch-all rewrite: a new page needs a route in src/App.tsx AND an entry in src/data/pages.ts.
- In the browser, src/main.tsx renders the app over the pre-rendered HTML (createRoot, no hydration).
- Code that runs during render must work without a browser (no window/document/localStorage outside
  effects or try/catch), or the build fails.

## Adding or changing a page
1. Route in src/App.tsx.
2. Title (60 characters max, main search phrase first) and description (155 max) in src/data/pages.ts.
3. Exactly one <h1> on the page (the build checks this).
4. Add it to public/sitemap.xml and bump <lastmod> for any page whose content changed.
   The IndexNow GitHub Action pings Bing with the changed URLs after the merge deploys.

## Files
- src/data/business.ts: name, phone, address, CCB#, Instagram, workshop hours (HOURS, same as the Google profile), form lead-source choices. Change contact details here; if hours change, also change index.html's openingHoursSpecification and the Google profile.
- src/pages/ContactPage.tsx: /contact, a free message form (Web3Forms) plus phone, email, address and hours. The paid in-home estimate stays on /booking. Old /contact-us redirects here.
- src/data/pages.ts: every page's title and description.
- src/data/gallery.ts, public/photos/web: project photos.
- src/data/servicePages.ts + src/pages/ServiceDetailPage.tsx: the kitchen cabinets, bathroom vanities and custom cabinets pages.
- src/data/reviews.ts: real Google reviews, copied word for word (home page and service pages).
- public/photos/web/kitchen-hero-{800,1200,1920}.webp: the home hero as WebP (Hero.tsx). If the hero photo changes, make new WebP files too.
- index.html: shared head, business schema (JSON-LD), font preloads.
- public/<32 hex>.txt: IndexNow key (public by design).

## Lead events and Speed Insights
- src/lib/leadEvents.ts counts leads as Vercel Web Analytics custom events (Pro plan): `Call Click`, `Email Click` and `Directions Click` from one click listener started in src/main.tsx.
- src/lib/submitForm.ts sends `Form Sent` (page + how they found us) when Web3Forms accepts a form, and `Form Error` (page) when it doesn't.
- Two properties per event at most (Pro's limit). `spot` comes from the nearest `data-spot` (`hero`, `bottom`, `mobile-bar`, `contact`), else header (nav), footer, the section id, or page.
- Never put names, phone numbers, emails, addresses or message text in an event.
- Speed Insights: `<SpeedInsights />` next to `<Analytics />` in src/App.tsx.

## Look and feel (Dec 2026 lift)
- The page black is #131313 because that is the exact black in the shop photos. Dark photos fade into the page with no edge.
  Don't change `--color-royal-bg` without checking the photos on Home and ClosingCall.
- Fonts live in public/fonts (Playfair at weight 560, Libre Franklin), cut down to the characters the site uses. Not Google Fonts.
  A character outside basic Latin may fall back to another font: check it.
- Buttons: `btn btn-gold` (one main action per section) and `btn btn-line`. Text links: `link-gold`. All in src/index.css.
- Keep out: moving review strips, shimmer, glows, icon circles as decoration, thin gold lines beside labels, tiny spaced-out capitals.
- src/components/DoorParts.tsx: one real door (public/photos/web/door-flat.webp) cut into five parts. It arrives apart, closes when it scrolls
  into view, and opens on a tap. People who ask for less motion get it closed.
- src/components/ClosingCall.tsx: the closing call-to-action on Home, Services and the three service pages.
- src/components/ProjectShowcase.tsx: the "What Robert Builds" photo picker on Home; photos come from src/data/gallery.ts.

## The door designer (/order, Dec 30, 2026)
Robert Lazau: "Build the designer". The customer's door is drawn big and changes with every choice. The door comes first and contact
details are step 4, so people see what they're getting before we ask who they are. What gets sent to the shop is unchanged, field for field.
- src/pages/OrderPage.tsx: the form. Steps go by name (`STEPS`: door, fit, sizes, info, review). `lookOf` turns the answers into a door;
  anything not chosen yet is drawn as a plain white oak shaker door, on screen only. It never fills in an answer. `pictureNote` says so
  when the picture can't show a choice (a typed-in color, "Other").
- src/components/door/draw.ts draws the door on a canvas, in inches: the paint or wood first, then light over it. Any size, frame width,
  paint, stain or wood works without a new picture. Paint on the door matches its swatch in src/data/finishColors.ts.
- src/components/door/DoorStage.tsx: the wall, the shadow, the sizes, the close-up of a corner (it moves in by itself when an edge is picked)
  and the small corners on the style buttons. If the pictures can't load, src/components/DoorPreview.tsx (the old drawing) shows instead.
- src/components/door/Pickers.tsx: the picture buttons. The little edge drawings (`CUTS`) copy the shapes in scripts/door/light.py.
- public/door: `light.webp` (how light falls on 4 panels and 6 edges), one sheet per wood, and `chips.webp` for the wood buttons.
  Only the wood in use downloads.
- scripts/door/light.py and woods.py make those pictures in Blender. Not part of the build. A new wood: add it to `WOODS`, run woods.py,
  then add it to `WOOD_FILES` in draw.ts in the same order. A new edge or panel: `EDGES` or `stick()` in light.py, then `EDGES` or `PANELS`
  in draw.ts, in the same order.
- The woods are computer-made and the edge and panel shapes are our reading of the choices, not his real cutters.
  Robert Burlacu should check both against his own samples.
- Testing the form: the real Web3Forms key is in the code, so a test click on Send reaches the shop. Replace `fetch` and block the internet first.
