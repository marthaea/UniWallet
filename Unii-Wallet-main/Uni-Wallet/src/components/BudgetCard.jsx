import React, { useEffect, useState } from "react";
import { Card, InputNumber, Progress } from "antd";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { toast } from "react-toastify";
import { db } from "../firebase";
import { budgetStatus, monthKey, parseBudget, spendingForMonth } from "../budget";

const formatUGX = (amount) =>
  new Intl.NumberFormat("en-UG", { style: "currency", currency: "UGX", minimumFractionDigits: 0 }).format(amount);

const progressColour = { ok: "#2970ff", near: "#faad14", over: "#ff4d4f", none: "#2970ff" };

/**
 * This month's spending against a monthly budget. The budget is saved with the user's
 * other data in Firestore, at users/<uid>/settings/budget, so it follows them to any device.
 */
function BudgetCard({ user, transactions, cardStyle }) {
  const [budget, setBudget] = useState(null);
  const [draft, setDraft] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, "users", user.uid, "settings", "budget"))
      .then((snap) => {
        const monthly = snap.exists() ? parseBudget(snap.data().monthly) : null;
        setBudget(monthly);
        setDraft(monthly);
      })
      .catch((error) => console.error("Couldn't load the budget", error));
  }, [user]);

  const month = monthKey(new Date());
  const monthName = new Date().toLocaleString("en-UG", { month: "long", year: "numeric" });
  const { total, categories } = spendingForMonth(transactions, month);
  const status = budgetStatus(total, budget ?? 0);

  const save = async () => {
    const monthly = parseBudget(draft);
    if (!monthly) {
      toast.error("Please enter a budget above zero.");
      return;
    }
    setSaving(true);
    try {
      await setDoc(doc(db, "users", user.uid, "settings", "budget"), { monthly, updatedAt: new Date() });
      setBudget(monthly);
      setEditing(false);
      toast.success("Budget saved");
    } catch (error) {
      console.error("Couldn't save the budget", error);
      toast.error("Couldn't save the budget. Please try again.");
    }
    setSaving(false);
  };

  const message = {
    none: "Set a monthly budget to see how much you have left.",
    ok: `${formatUGX(status.left)} left this month.`,
    near: `Careful: only ${formatUGX(status.left)} left this month.`,
    over: `You're ${formatUGX(-status.left)} over budget this month.`,
  }[status.level];

  return (
    <Card bordered={true} style={cardStyle} className="budget-card">
      <h2>Budget for {monthName}</h2>
      <p style={{ marginBottom: 8 }}>
        Spent {formatUGX(total)}
        {budget ? ` of ${formatUGX(budget)}` : ""}
      </p>
      {budget ? (
        <Progress
          percent={Math.min(status.percent, 100)}
          strokeColor={progressColour[status.level]}
          format={() => `${status.percent}%`}
          aria-label={`${status.percent}% of the monthly budget spent`}
        />
      ) : null}
      <p className={`budget-message budget-${status.level}`} role="status">{message}</p>

      {categories.length > 0 && (
        <ul className="budget-categories" aria-label="Spending by category this month">
          {categories.slice(0, 5).map(({ category, amount }) => (
            <li key={category}>
              <span>{category}</span>
              <span>{formatUGX(amount)}</span>
            </li>
          ))}
        </ul>
      )}

      {editing || !budget ? (
        <div className="budget-edit">
          <label htmlFor="monthly-budget">Monthly budget (UGX)</label>
          <InputNumber
            id="monthly-budget"
            min={1}
            step={10000}
            value={draft}
            onChange={setDraft}
            formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
            parser={(v) => v.replace(/,/g, "")}
            style={{ width: "100%" }}
            onPressEnter={save}
          />
          <div className="btn btn-blue" style={{ margin: "0.75rem 0 0" }} onClick={saving ? undefined : save} role="button" tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !saving && save()}>
            {saving ? "Saving..." : "Save budget"}
          </div>
        </div>
      ) : (
        <div className="btn btn-blue" style={{ margin: 0 }} onClick={() => setEditing(true)} role="button" tabIndex={0}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setEditing(true)}>
          Change budget
        </div>
      )}
    </Card>
  );
}

export default BudgetCard;
