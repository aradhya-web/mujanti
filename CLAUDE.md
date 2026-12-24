# mujanti.com website

Static site (GitHub Pages style). Read `README.md` for content editing, then the workspace `CLAUDE.md` and `HANDOFF.md` two folders up.

- Branches: `feat/discovery` holds the offer pages, pricing and enquiry form (unmerged). `feat/sanchay-page` builds on it with the Sanchay product page; notes in `docs/sanchay-page.md`. `main` (live) has the Sanchay page without the discovery pages: on main, sanchay.html links to `enquire.html?offer=…` instead of the offer pages.
- Never push, merge or deploy without the owner's go in that session.
- Offer pages share one enquiry script, `assets/enquiry.js` (offers keyed in `OFFERS`).

## Where styles live (one copy each)

| File | Used by |
|---|---|
| `assets/site.css` | header, colours and type on every page |
| `assets/knowledge.css` | every article in `knowledge/` (not its index) |
| `assets/sanchay.css` | `sanchay.html`, `sanchay-fpo.html`, `sanchay-ngo.html` |
| `assets/sanchay-partner.css` | the FPO and NGO Sanchay pages only |
| `assets/offer-page.css` | the offer pages |

A new article links `../assets/knowledge.css` first, then `../assets/site.css`. Put only what is unique to a page in its own `<style>`. Never paste a shared style block into a page.
