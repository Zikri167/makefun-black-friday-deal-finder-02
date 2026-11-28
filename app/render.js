// render.js — turns deals into page HTML: deal cards, the detail view and
// the cross-store comparison table. Every card shows the same facts: the
// product, its store, the sale price, the usual price, the discount, the
// verdict badge, when the price was checked and the source that showed it.

import { discountPct, money, CHECKED_DAY } from "./deals.js";
import { verdictClass, dealScore } from "./verdict.js";

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function verdictBadge(d) {
  return `<span class="badge ${verdictClass(d.verdict)}">${esc(d.verdict)}</span>`;
}

export function cardHTML(d) {
  const pct = discountPct(d);
  const saved = d.was - d.sale;
  const also =
    d.alsoAt && d.alsoAt.length
      ? `<p class="also">Also: ${d.alsoAt
          .map((a) => `${esc(a.store)} ${money(a.price)}`)
          .join(" · ")}</p>`
      : "";
  const tag = d.tag ? `<span class="tag">${esc(d.tag)}</span>` : "";
  return `<article class="card" data-id="${esc(d.id)}">
    <div class="card-top">
      <span class="store">${esc(d.store)}</span>${tag}${verdictBadge(d)}
    </div>
    <h3 class="card-name"><a href="#deal=${esc(d.id)}">${esc(d.name)}</a></h3>
    <p class="card-cat">${esc(d.category)}</p>
    <div class="prices">
      <span class="sale">${money(d.sale)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="saved">You save ${money(saved)}</p>
    <p class="note">${esc(d.verdictNote)}</p>
    ${also}
    <p class="checked">Checked ${esc(CHECKED_DAY)} · ${esc(d.source)}, ${esc(d.sourceDate)}</p>
    <a class="deal-btn" href="${esc(d.url)}" target="_blank" rel="noopener">View deal at ${esc(d.store)} →</a>
  </article>`;
}

export function gridHTML(deals) {
  if (!deals.length) {
    return `<p class="empty">No deals match those filters. Clear the search or lower the minimum discount.</p>`;
  }
  return deals.map(cardHTML).join("\n");
}

export function detailHTML(d, all) {
  const pct = discountPct(d);
  const saved = d.was - d.sale;
  const score = dealScore(d);
  const rows = [{ store: d.store, price: d.sale, best: true }]
    .concat((d.alsoAt || []).map((a) => ({ store: a.store, price: a.price, best: false })))
    .sort((a, b) => a.price - b.price);
  const compareRows = rows
    .map(
      (r) =>
        `<tr><td>${esc(r.store)}</td><td>${money(r.price)}</td><td>${
          r.best ? "Best price" : money(r.price - rows[0].price) + " more"
        }</td></tr>`
    )
    .join("\n");
  const siblings = all
    .filter((x) => x.category === d.category && x.id !== d.id)
    .slice(0, 3);
  const sibHTML = siblings.length
    ? `<h3>More in ${esc(d.category)}</h3><div class="grid mini">${siblings
        .map(cardHTML)
        .join("\n")}</div>`
    : "";
  return `<section class="detail">
    <p class="back"><a href="#">← All deals</a></p>
    <div class="detail-head">
      <span class="store big">${esc(d.store)}</span>${verdictBadge(d)}
    </div>
    <h2>${esc(d.name)}</h2>
    <p class="card-cat">${esc(d.category)}</p>
    <div class="prices big">
      <span class="sale">${money(d.sale)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="saved">You save ${money(saved)} · Deal score ${Math.min(100, score)}/100</p>
    <p class="note big">${esc(d.verdictNote)}</p>
    <h3>Compare this product across stores</h3>
    <table class="compare">
      <thead><tr><th>Store</th><th>Price</th><th>vs best</th></tr></thead>
      <tbody>${compareRows}</tbody>
    </table>
    <p class="checked">Price checked ${esc(CHECKED_DAY)} · Source: ${esc(d.source)}, ${esc(d.sourceDate)}. Prices can change — confirm at the store.</p>
    <a class="deal-btn big" href="${esc(d.url)}" target="_blank" rel="noopener">View deal at ${esc(d.store)} →</a>
    ${sibHTML}
  </section>`;
}

export function compareTableHTML(deals) {
  // One row per product sold at more than one store, best price first.
  const multi = deals.filter((d) => d.alsoAt && d.alsoAt.length);
  if (!multi.length) return "";
  const rows = multi
    .map((d) => {
      const prices = [{ store: d.store, price: d.sale }]
        .concat(d.alsoAt)
        .sort((a, b) => a.price - b.price);
      const cells = prices
        .map(
          (p, i) =>
            `<td class="${i === 0 ? "best" : ""}">${esc(p.store)}<br><strong>${money(p.price)}</strong></td>`
        )
        .join("");
      const pad = prices.length < 3 ? "<td>—</td>".repeat(3 - prices.length) : "";
      const save = money(prices[prices.length - 1].price - prices[0].price);
      return `<tr><td><strong>${esc(d.name)}</strong></td>${cells}${pad}<td>Save ${save} by picking ${esc(prices[0].store)}</td></tr>`;
    })
    .join("\n");
  return `<section class="compare-block">
    <h2>Same product, different stores — who is cheapest?</h2>
    <p>We checked the same product at more than one store. The cheapest store wins; the table shows what you save by picking it.</p>
    <table class="compare wide">
      <thead><tr><th>Product</th><th>Cheapest</th><th>Next</th><th>Highest</th><th>You save</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>`;
}
