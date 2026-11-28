// filters.js — search, category / store / discount filters and sorting.
// Pure functions over the deal list: given a state object they return the
// deals to show, in order. Nothing here touches the page.

import { discountPct } from "./deals.js";
import { dealScore, verdictRank } from "./verdict.js";

export function blankState() {
  return {
    q: "",
    category: "All",
    store: "All",
    minDiscount: 0,
    sort: "best",
  };
}

export function readStateFromHash() {
  const state = blankState();
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash) return state;
  const params = new URLSearchParams(hash);
  if (params.get("q")) state.q = params.get("q");
  if (params.get("cat")) state.category = params.get("cat");
  if (params.get("store")) state.store = params.get("store");
  const min = parseInt(params.get("min") || "0", 10);
  if (!Number.isNaN(min)) state.minDiscount = min;
  if (params.get("sort")) state.sort = params.get("sort");
  return state;
}

export function writeStateToHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount > 0) params.set("min", String(state.minDiscount));
  if (state.sort !== "best") params.set("sort", state.sort);
  const s = params.toString();
  history.replaceState(null, "", s ? "#" + s : "#");
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) < state.minDiscount) return false;
    if (q) {
      const hay = (d.name + " " + d.store + " " + d.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  out = [...out];
  if (state.sort === "best") out.sort((a, b) => dealScore(b) - dealScore(a));
  else if (state.sort === "discount")
    out.sort((a, b) => discountPct(b) - discountPct(a));
  else if (state.sort === "price-low") out.sort((a, b) => a.sale - b.sale);
  else if (state.sort === "price-high") out.sort((a, b) => b.sale - a.sale);
  else if (state.sort === "saved")
    out.sort((a, b) => b.was - b.sale - (a.was - a.sale));
  else if (state.sort === "verdict")
    out.sort((a, b) => verdictRank(a.verdict) - verdictRank(b.verdict));
  return out;
}

export function countByCategory(deals) {
  const counts = {};
  for (const d of deals) counts[d.category] = (counts[d.category] || 0) + 1;
  return counts;
}

export function countByStore(deals) {
  const counts = {};
  for (const d of deals) counts[d.store] = (counts[d.store] || 0) + 1;
  return counts;
}
