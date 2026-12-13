// Budget and category maths for UniWallet. No React or Firebase in here, so it can be
// tested on its own (tests/budget.test.js).

/** Expense categories. The first five are the ones the app has always had, so old data still matches. */
export const EXPENSE_CATEGORIES = [
  "Tuition",
  "Rent",
  "Entertainment",
  "Groceries",
  "Transport",
  "Food",
  "Airtime & data",
  "Books & stationery",
  "Health",
  "Other",
];

export const INCOME_CATEGORIES = ["scholarships", "allowances", "part-time jobs", "Financial-aid"];

/** "2026-12" for any date string or Date. */
export function monthKey(date) {
  if (typeof date === "string" && /^\d{4}-\d{2}/.test(date)) return date.slice(0, 7);
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Spending in one month: the total and each category, biggest first. */
export function spendingForMonth(transactions, month) {
  const byCategory = {};
  let total = 0;
  for (const t of transactions) {
    if (t.type !== "expense" || !t.date || monthKey(t.date) !== month) continue;
    const amount = Number(t.amount);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    const category = t.tag || "Other";
    byCategory[category] = (byCategory[category] || 0) + amount;
    total += amount;
  }
  const categories = Object.entries(byCategory)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
  return { total, categories };
}

/**
 * Where spending stands against a monthly budget.
 * level: "none" (no budget set), "ok", "near" (80% or more) or "over".
 */
export function budgetStatus(spent, budget) {
  if (!Number.isFinite(budget) || budget <= 0) {
    return { level: "none", percent: 0, left: 0 };
  }
  const percent = Math.round((spent / budget) * 100);
  const left = budget - spent;
  const level = spent > budget ? "over" : percent >= 80 ? "near" : "ok";
  return { level, percent, left };
}

/** A budget typed by the user, as a whole number of shillings, or null if it isn't a sensible amount. */
export function parseBudget(value) {
  const n = typeof value === "number" ? value : Number(String(value).replace(/[,\s]/g, ""));
  if (!Number.isFinite(n) || n <= 0 || n > 1e12) return null;
  return Math.round(n);
}

/** Keeps only the fields the app uses, or returns null if the row isn't a valid transaction. */
export function cleanCsvRow(row) {
  const type = String(row.type || "").trim().toLowerCase();
  const amount = parseFloat(String(row.amount || "").replace(/,/g, ""));
  const date = String(row.date || "").trim();
  if (!["income", "expense"].includes(type)) return null;
  if (!Number.isFinite(amount) || amount <= 0) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return {
    type,
    date,
    amount,
    name: String(row.name || "").trim().slice(0, 200) || "Imported",
    tag: String(row.tag || "").trim().slice(0, 60) || "Other",
  };
}
