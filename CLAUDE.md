# mujanti.com website

Static site (GitHub Pages style). Read `README.md` for content editing, then the workspace `CLAUDE.md` and `HANDOFF.md` two folders up.

- Branches: `feat/discovery` holds the offer pages, pricing and enquiry form (unmerged). `feat/sanchay-page` builds on it with the Sanchay product page; notes in `docs/sanchay-page.md`. `main` (live) has the Sanchay page without the discovery pages: on main, sanchay.html links to `enquire.html?offer=…` instead of the offer pages.
- Never push, merge or deploy without the owner's go in that session.
- Offer pages share one enquiry script, `assets/enquiry.js` (offers keyed in `OFFERS`).
