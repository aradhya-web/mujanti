# Sanchay product page (mujanti.com/sanchay.html)

Built 12 Dec 2026 on branch `feat/sanchay-page` (from `feat/discovery`). Shipped to `main` (live) on 12 Dec 2026 on the owner's go, without the `feat/discovery` pages: on main, offer links go to `enquire.html?offer=…`, and there is no sitemap or "ways to start" card.

## Files
| File | What |
|---|---|
| `sanchay.html` | The product page. Self-contained CSS; no framework. |
| `assets/sanchay/*.svg` | Tile icons copied from `design/sanchay-icons-v2/svg/tile/` (C2PA metadata stripped). Add more the same way. |
| `assets/sanchay/hero.jpg`, `season.jpg` | Canva illustrations (no people, no text). Source links below. |
| `index.html` | Sanchay band after Services (`#sanchay`), nav + footer link, 4th "ways to start" card, form option. |
| `assets/enquiry.js` | Offer `sanchay`: adds an "I am" select (FPO / grower / exporter / input company / NGO / other) and a members count. |
| `enquire.html`, `sitemap.xml` | Offer list and sitemap entry. |

## Rules for this page
- Claim only what the Sanchay app does today. Every workflow card has a status chip: `chip live` (In the app), `chip soon` (Coming for the pilot), `chip plan` (Planned). Check `code/krivoro` and `HANDOFF.md` before moving a card to "In the app". "In the app" = merged and deployed to krivo.mujanti.com, not just on a branch.
- No testimonials, farmer counts or usage numbers until real pilot farmers exist and agree.
- Farmer names in examples are illustrative ("Ramesh", "Lakshmi"); never real member data.
- Wording that needs the owner's OK before going live: "₹99 a year, planned for 2027", "Free pilot with one coffee FPO planned for January 2027", "Mujanti does not sell farmer data".
- Workflow cards carry `data-for="farmer fpo exporter inputs"`; the audience buttons and filter chips use these keys, and the audience button also preselects the form's "I am" value. Card counts are computed in JS.

## Where interest lands
Form posts to `api.mujanti.com/api/enquiries` (source WEBSITE). Admin > More > Leads in app.mujanti.com shows it. Interest = FPO_OFFICE when "An FPO office or board" is picked, else OTHER; the note reads `Offer: Sanchay app for our FPO ... I am: <who>. Farmers or members: <n>.` and `size` holds the member count. Lead statuses include DEMO, so mark a lead DEMO once shown the app.

## Demo
The live web app already has a sample FPO: krivo.mujanti.com > "FPO office sign in" > "Try the demo FPO (sample data)" (`app/lib/screens/office/office_demo.dart`, DemoGateway, no real data). There is no farmer-side demo yet. See the research doc linked in HANDOFF.md before building one.

## Illustrations (Canva, 12 Dec 2026)
- `assets/sanchay/hero.jpg` (1456×819): Canva design DAHdgbpYkmY https://canva.link/mre4rt4a92o74mp (media MAHdgXLvbxs). Used as the hero background on `sanchay.html` and the homepage Sanchay band, under a dark green gradient so text stays readable.
- `assets/sanchay/season.jpg` (640×640): Canva design DAHdgT8uggo https://canva.link/mi2itkernxqch17 (media MAHdgXVO05I). Blossom, green and red cherries, dried beans.
- Both are AI illustrations with no people or text. Replace with real estate photos (with consent) when the pilot has them.
- `assets/sanchay/plans/plan-diary.webp`, `plan-plus.webp`, `plan-office.webp` (800×450, 15 Dec 2026): plan card illustrations, Canva media MAHdv33_ecU, MAHdv45AS0I, MAHdv6PPdfE. The harvest and office pictures show illustrated people at a distance, no real persons. Copies: `design/website-redesign/sanchay-plans/`.
- `assets/sanchay/ngo.webp` (800×450, 15 Dec 2026): NGO block illustration, no people, Canva media MAHdv5m0Cdc. `assets/sanchay/og-sanchay.jpg` (1200×630): share image, built from hero.jpg with the page's own text (`design/website-redesign/sanchay-round1/`).
- Export note: the cloud container and the Mac VM cannot reach export-download.canva.com; the files were captured through the Claude built-in browser.

## Screenshots (14 Dec 2026)
`assets/sanchay/screens/*.webp`, shown in the `#screens` section. Taken from the live app (krivo.mujanti.com, release e11bc17) in the Claude built-in browser: farmer screens from the no-sign-up try-out (390 px phone view, Kannada), office screens from "Try the demo FPO (sample data)" (1280×800, scaled to 960×600). Sources and script: `design/website-redesign/sanchay-shots/`. Retake them when the app's screens change; never use a real farm's screens without consent.
Status check on 14 Dec: picker book, sale check, Speak and cow feed plan are live for farm owners; the KCC loan file sheet exists in code but no screen opens it, so it is marked Coming.

## Enquiry path and questions (15 Dec 2026)
- Hero and plans have WhatsApp buttons; phones get a fixed WhatsApp button. Links with `data-who="ngo|fpo"` preselect the form's "I am" value. Links with `data-track` call `window.MujantiTrack` if it exists (it does not yet, so nothing is counted).
- `#ngo` block: every line carries a chip. Farmers, women and men, acres, crops and villages come from the office Plan screen (`/v1/org/profile`). Livestock and a multi-FPO view are Planned.
- `#faq`: 10 questions with FAQPage JSON-LD. Keep the visible answers and the JSON-LD identical. Do not say where the server is until the droplet region is confirmed, and do not promise in-app export or deletion.
- The main heading carries the search words in `.h1-kw`; the tagline stays as the visible headline.

## Round 3 and 4 (15 Dec 2026)

- Coffee year strip pictures: `assets/sanchay/season/{blossom,care,picking,drying,report}.webp` (Canva media MAHdv00v-d0, MAHdv-uu5Tg, MAHdv-E5G5k, MAHdv4hROMo, MAHdvzKKMME). Audience cards: `assets/sanchay/aud/{exporter,inputs}.webp` (MAHdv63bPnk, MAHdv0KGBNc); growers and FPO cards reuse the plan pictures. All made with AI, no people, no text.
- Real screenshots now sit in CSS frames (phone border, office window bar). The screenshots themselves are unchanged.
- New pages: `sanchay-fpo.html`, `sanchay-ngo.html`. They reuse the workflow cards, chips and FAQ answers from `sanchay.html` word for word. When a chip or answer changes on `sanchay.html`, change it on these pages too. Each page's FAQPage JSON-LD must match its visible questions.
- New guides: `knowledge/coffee-cost-per-kg.html`, `knowledge/coffee-picker-book.html`. All rupee figures in them are labelled as made-up examples.
- Build script and copies: `design/website-redesign/sanchay-round3/`.
- Kannada page: draft text only, waiting for Ashok's read. Not on the site.
