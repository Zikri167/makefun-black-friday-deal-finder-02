// main.js — entry point. Renders the deal grid, wires the search box,
// the category / store / discount filters and the sort menu, keeps the
// filter state in the URL hash so a filtered view is shareable, and shows
// a detail page when the hash names a deal (#deal=<id>).

import { DEALS, CATEGORIES, STORES, CHECKED_DAY, CHECKED_NOTE } from "./deals.js";
import { blankState, readStateFromHash, writeStateToHash, applyFilters, countByCategory, countByStore } from "./filters.js";
import { gridHTML, detailHTML, compareTableHTML } from "./render.js";
import { bestDeal, avgDiscount, totalSavings } from "./verdict.js";

const $ = (sel) => document.querySelector(sel);

function chipRow(items, counts, current, key) {
  return items
    .map((item) => {
      const n = counts ? counts[item] || 0 : 0;
      const label = counts ? `${item} (${n})` : item;
      return `<button class="chip ${current === item ? "on" : ""}" data-${key}="${item}">${label}</button>`;
    })
    .join("");
}

function renderStats() {
  const best = bestDeal(DEALS);
  $("#stat-deals").textContent = String(DEALS.length);
  $("#stat-avg").textContent = avgDiscount(DEALS) + "%";
  $("#stat-saved").textContent = "$" + Math.round(totalSavings(DEALS)).toLocaleString("en-US");
  $("#stat-best").textContent = best.name;
  $("#stat-best-price").textContent =
    "$" + best.sale.toFixed(2).replace(/\.00$/, "") + " (was $" + best.was.toFixed(2).replace(/\.00$/, "") + ")";
}

function renderFilters(state) {
  const catCounts = countByCategory(DEALS);
  const storeCounts = countByStore(DEALS);
  $("#cat-chips").innerHTML =
    `<button class="chip ${state.category === "All" ? "on" : ""}" data-cat="All">All (${DEALS.length})</button>` +
    chipRow(CATEGORIES, catCounts, state.category, "cat");
  $("#store-chips").innerHTML =
    `<button class="chip ${state.store === "All" ? "on" : ""}" data-store="All">All stores</button>` +
    chipRow(STORES, storeCounts, state.store, "store");
  $("#min-discount").value = String(state.minDiscount);
  $("#min-label").textContent =
    state.minDiscount > 0 ? state.minDiscount + "% off or more" : "Any discount";
  $("#sort").value = state.sort;
  $("#q").value = state.q;
}

function renderGrid(state) {
  const shown = applyFilters(DEALS, state);
  $("#deal-count").textContent =
    shown.length === DEALS.length
      ? `${DEALS.length} deals`
      : `${shown.length} of ${DEALS.length} deals`;
  $("#grid").innerHTML = gridHTML(shown);
}

function renderCompare() {
  $("#compare").innerHTML = compareTableHTML(DEALS);
}

function renderDetail(id) {
  const d = DEALS.find((x) => x.id === id);
  if (!d) {
    $("#view-list").hidden = false;
    $("#view-detail").hidden = true;
    return;
  }
  $("#view-list").hidden = true;
  $("#view-detail").hidden = false;
  $("#view-detail").innerHTML = detailHTML(d, DEALS);
  window.scrollTo(0, 0);
}

function renderList() {
  $("#view-detail").hidden = true;
  $("#view-list").hidden = false;
}

function currentDealId() {
  const m = window.location.hash.match(/#deal=([a-z0-9-]+)/);
  return m ? m[1] : null;
}

function route() {
  const id = currentDealId();
  if (id) renderDetail(id);
  else renderList();
}

function init() {
  const state = readStateFromHash();
  $("#checked-line").textContent = CHECKED_NOTE;
  renderStats();
  renderFilters(state);
  renderGrid(state);
  renderCompare();

  $("#q").addEventListener("input", (e) => {
    state.q = e.target.value;
    writeStateToHash(state);
    renderGrid(state);
  });
  $("#cat-chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    state.category = b.dataset.cat;
    writeStateToHash(state);
    renderFilters(state);
    renderGrid(state);
  });
  $("#store-chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-store]");
    if (!b) return;
    state.store = b.dataset.store;
    writeStateToHash(state);
    renderFilters(state);
    renderGrid(state);
  });
  $("#min-discount").addEventListener("input", (e) => {
    state.minDiscount = parseInt(e.target.value, 10) || 0;
    writeStateToHash(state);
    renderFilters(state);
    renderGrid(state);
  });
  $("#sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    writeStateToHash(state);
    renderGrid(state);
  });
  $("#clear-filters").addEventListener("click", () => {
    Object.assign(state, blankState());
    writeStateToHash(state);
    renderFilters(state);
    renderGrid(state);
  });
  window.addEventListener("hashchange", route);
  route();
}

document.addEventListener("DOMContentLoaded", init);
