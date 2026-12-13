import { test } from "node:test";
import assert from "node:assert/strict";
import { budgetStatus, monthKey, parseBudget, spendingForMonth, EXPENSE_CATEGORIES } from "../src/budget.js";

const tx = [
  { type: "expense", date: "2026-12-01", amount: 50000, tag: "Food" },
  { type: "expense", date: "2026-12-05", amount: 200000, tag: "Rent" },
  { type: "expense", date: "2026-12-09", amount: 25000, tag: "Food" },
  { type: "income", date: "2026-12-02", amount: 500000, tag: "allowances" },
  { type: "expense", date: "2026-11-30", amount: 99999, tag: "Food" },
  { type: "expense", date: "2026-12-10", amount: 10000 },
];

test("monthKey reads dates as the app saves them", () => {
  assert.equal(monthKey("2026-12-13"), "2026-12");
  assert.equal(monthKey(new Date(2026, 0, 31)), "2026-01");
});

test("spending for a month counts only that month's expenses", () => {
  const s = spendingForMonth(tx, "2026-12");
  assert.equal(s.total, 285000);
  assert.deepEqual(s.categories, [
    { category: "Rent", amount: 200000 },
    { category: "Food", amount: 75000 },
    { category: "Other", amount: 10000 },
  ]);
});

test("a month with no spending is zero", () => {
  assert.deepEqual(spendingForMonth(tx, "2027-01"), { total: 0, categories: [] });
});

test("bad amounts are skipped, not added", () => {
  const s = spendingForMonth([{ type: "expense", date: "2026-12-01", amount: "abc", tag: "Food" }, { type: "expense", date: "2026-12-01", amount: -5, tag: "Food" }], "2026-12");
  assert.equal(s.total, 0);
});

test("budget status levels", () => {
  assert.deepEqual(budgetStatus(100, 0), { level: "none", percent: 0, left: 0 });
  assert.deepEqual(budgetStatus(500, 1000), { level: "ok", percent: 50, left: 500 });
  assert.equal(budgetStatus(800, 1000).level, "near");
  assert.equal(budgetStatus(1000, 1000).level, "near");
  assert.deepEqual(budgetStatus(1200, 1000), { level: "over", percent: 120, left: -200 });
});

test("parseBudget accepts commas and rejects nonsense", () => {
  assert.equal(parseBudget("300,000"), 300000);
  assert.equal(parseBudget(450000.4), 450000);
  assert.equal(parseBudget("0"), null);
  assert.equal(parseBudget("-5"), null);
  assert.equal(parseBudget("lots"), null);
});

test("the original five categories are still there, so old data matches", () => {
  for (const c of ["Tuition", "Rent", "Entertainment", "Groceries", "Transport"]) assert.ok(EXPENSE_CATEGORIES.includes(c));
});

test("CSV rows keep only the app's fields and bad rows are refused", async () => {
  const { cleanCsvRow } = await import("../src/budget.js");
  assert.deepEqual(cleanCsvRow({ name: "Lunch", type: "Expense", date: "2026-12-01", amount: "12,500", tag: "Food", extra: "x" }),
    { type: "expense", date: "2026-12-01", amount: 12500, name: "Lunch", tag: "Food" });
  assert.equal(cleanCsvRow({ type: "gift", date: "2026-12-01", amount: "5" }), null);
  assert.equal(cleanCsvRow({ type: "income", date: "2026-12-01", amount: "" }), null);
  assert.equal(cleanCsvRow({ type: "income", date: "1/12/2026", amount: "5" }), null);
  assert.deepEqual(cleanCsvRow({ type: "income", date: "2026-12-01", amount: "5" }),
    { type: "income", date: "2026-12-01", amount: 5, name: "Imported", tag: "Other" });
});
