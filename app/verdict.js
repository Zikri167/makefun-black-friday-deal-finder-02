// verdict.js — turns a deal's prices into an honest "is it really a deal"
// signal. The rules are fixed and written down here so every badge on the
// site means the same thing:
//   NEW LOW      — 50%+ off, or a named lowest-ever price in the source.
//   STRONG DEAL  — 40–49% off.
//   GOOD DEAL    — 20–39% off.
//   ROUTINE SALE — under 20% off: a real cut, but a small one.
// A deal never claims a bigger verdict than its discount supports. The
// verdictNote in deals.js carries the human evidence behind each badge.

import { discountPct } from "./deals.js";

export const VERDICT_ORDER = ["NEW LOW", "STRONG DEAL", "GOOD DEAL", "ROUTINE SALE"];

export function verdictRank(v) {
  const i = VERDICT_ORDER.indexOf(v);
  return i === -1 ? 99 : i;
}

export function verdictClass(v) {
  if (v === "NEW LOW") return "v-newlow";
  if (v === "STRONG DEAL") return "v-strong";
  if (v === "GOOD DEAL") return "v-good";
  return "v-routine";
}

// A 0–100 "deal score" for sorting: mostly the discount, with a small
// bonus for a NEW LOW badge and a small penalty for a high sale price,
// so the biggest real savings float to the top.
export function dealScore(d) {
  const pct = discountPct(d);
  const saved = d.was - d.sale;
  let score = pct * 10 + Math.min(60, saved / 5);
  if (d.verdict === "NEW LOW") score += 40;
  if (d.verdict === "ROUTINE SALE") score -= 60;
  return Math.round(score);
}

export function bestDeal(deals) {
  return [...deals].sort((a, b) => dealScore(b) - dealScore(a))[0];
}

export function avgDiscount(deals) {
  if (!deals.length) return 0;
  const sum = deals.reduce((s, d) => s + discountPct(d), 0);
  return Math.round(sum / deals.length);
}

export function totalSavings(deals) {
  return deals.reduce((s, d) => s + (d.was - d.sale), 0);
}
