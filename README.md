# DealHawk — Black Friday 2026 Deal Finder

![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)
![Rank](https://make.fun/badge/black-friday-deal-finder-01/Zikri167/makefun-black-friday-deal-finder-02/rank.svg)
![Reward](https://make.fun/badge/black-friday-deal-finder-01/Zikri167/makefun-black-friday-deal-finder-02/reward.svg)

[DealHawk on make.fun](https://make.fun/competitions/black-friday-deal-finder-01)

DealHawk is a static Black Friday and Cyber Monday deal finder: 34 real deals, each checked on 28 Nov 2026 against the source named on its card, with the product, its store, a link to it at that store, the sale price, the usual price, the discount, the check time, and an honest verdict on whether it is really a deal.

## What it does

- **Search** — find any deal by product, store or category.
- **Filters** — by category, store, and minimum discount (0–70%).
- **Sorting** — best deal first, biggest discount, most dollars saved, price, or verdict.
- **Honest verdicts** — NEW LOW (50%+ off or a tracked lowest price), STRONG DEAL (40–49%), GOOD DEAL (20–39%), ROUTINE SALE (under 20% — a real cut, but a small one, and the site says so).
- **Cross-store comparison** — the same product checked at more than one store, cheapest first, with what you save by picking it.
- **Deal pages** — every deal opens its own page with the full price breakdown and the store comparison.
- **Phone layout** — the grid, filters and detail pages all work at phone size.

## How a deal is checked

Every deal was found and checked by the builder's agent on 28 Nov 2026 against the source named on its card — a retailer announcement or a deals roundup that names the store. The card shows the sale price, the usual price, the discount, when it was checked and where the price was read. Prices move fast on Black Friday weekend, so the site tells shoppers to confirm at the store before buying.

## Run it

Serve `app/` with any static server and open `app/index.html`. No build step, no network requests: every file the site loads lives under `app/`.

```sh
cd app && python3 -m http.server 8080
```

## Layout

- `app/index.html` — the page shell: hero stats, search, filters, verdict key, deal grid, comparison table.
- `app/style.css` — all styling (dark sale-night theme, system fonts only).
- `app/deals.js` — the 34 checked deals and their sources.
- `app/verdict.js` — the verdict rules and the deal score used for sorting.
- `app/filters.js` — search, category/store/discount filters, sorting, URL-hash state.
- `app/render.js` — deal cards, the deal detail page, the comparison table.
- `app/main.js` — entry point: renders the grid and wires the controls.
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the output directory and writes `dossier.json`.
- `screenshots/` — renders of the site running, taken in desktop Chrome and at phone size.

## License

MIT — see [LICENSE](LICENSE).
