import React, { useState, useEffect } from "react";
import { Routes, Route, NavLink } from "react-router-dom";
import AddTransaction from "./components/AddTransaction";
import ExportCSV from "./components/ExportCSV";
import ExportPDF from "./components/ExportPDF";
import MonthlyReport from "./components/MonthlyReport";
import { db } from "./firebase";
import { getDocs, collection } from "firebase/firestore";
import "./App.css";

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function App() {
  const [transactions, setTransactions] = useState([]);
  const [budget, setBudget] = useState(0);
  const [budgetInput, setBudgetInput] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      const querySnapshot = await getDocs(collection(db, "transactions"));
      const data = querySnapshot.docs.map((doc) => doc.data());
      setTransactions(data);
    };
    fetchTransactions();
  }, []);

  useEffect(() => {
    const key = getCurrentMonthKey();
    const saved = localStorage.getItem(`budget-${key}`);
    if (saved) {
      setBudget(Number(saved));
      setBudgetInput(saved);
    }
  }, []);

  useEffect(() => {
    const key = getCurrentMonthKey();
    if (budget > 0) {
      localStorage.setItem(`budget-${key}`, budget);
    }
  }, [budget]);

  const handleBudgetSubmit = (e) => {
    e.preventDefault();
    setBudget(Number(budgetInput));
  };

  // 🔥 NEW: BUDGET CHECK FUNCTION
  const canAddTransaction = (newTransaction) => {
    if (newTransaction.type !== "expense") return true;

    const amount = parseFloat(newTransaction.amount) || 0;
    const newTotal = currentMonthExpenses + amount;

    return budget === 0 || newTotal <= budget;
  };

  const handleAddTransaction = (newTransaction, options) => {
    if (options && options.rollback) {
      setTransactions((prev) => prev.filter((t, i) => i !== prev.length - 1));
      return;
    }

    setTransactions((prev) => [...prev, newTransaction]);
  };

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  const balance = totalIncome - totalExpense;

  const currentMonthKey = getCurrentMonthKey();

  const currentMonthExpenses = transactions
    .filter((t) => {
      if (t.type !== "expense") return false;
      if (!t.date) return true;
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return key === currentMonthKey;
    })
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  const budgetUsed =
    budget > 0 ? Math.min(100, (currentMonthExpenses / budget) * 100) : 0;

  let budgetMsg = "";
  if (budget > 0) {
    if (currentMonthExpenses > budget) {
      budgetMsg = `⚠️ Over budget by ₹${(
        currentMonthExpenses - budget
      ).toFixed(2)}`;
    } else if (currentMonthExpenses > 0.9 * budget) {
      budgetMsg = `⚠️ Close to budget`;
    } else {
      budgetMsg = `✅ Within budget`;
    }
  }

  return (
    <div className="App">
      <h1>💸 Expense Tracker</h1>

      <div style={{ display: "flex", gap: 16, justifyContent: "center", marginBottom: 24 }}>
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/reports">Reports</NavLink>
        <NavLink to="/export">Export</NavLink>
      </div>

      <Routes>
        <Route
          path="/"
          element={
            <div>
              {/* Summary */}
              <div className="summary-cards">
                <div className="summary-card income">💰 ₹{totalIncome.toFixed(2)}</div>
                <div className="summary-card expense">💸 ₹{totalExpense.toFixed(2)}</div>
                <div className="summary-card balance">🟣 ₹{balance.toFixed(2)}</div>
              </div>

              {/* Budget */}
              <div className="budget-section">
                <form onSubmit={handleBudgetSubmit}>
                  <input
                    type="number"
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                    placeholder="Budget"
                  />
                  <button>Set</button>
                </form>

                {budget > 0 && (
                  <>
                    <p>{budgetMsg}</p>
                    <p>
                      Spent: ₹{currentMonthExpenses.toFixed(2)} / Budget: ₹{budget.toFixed(2)}
                    </p>
                  </>
                )}
              </div>

              {/* 🔥 IMPORTANT: PASS BUDGET CHECK */}
              <AddTransaction
                onAdd={handleAddTransaction}
                checkBudget={canAddTransaction}
              />

              {/* Transactions */}
              <ul>
                {transactions.map((t, i) => (
                  <li key={i}>
                    {t.title} - ₹{t.amount}
                  </li>
                ))}
              </ul>
            </div>
          }
        />

        <Route path="/reports" element={<MonthlyReport transactions={transactions} />} />

        <Route
          path="/export"
          element={
            <>
              <ExportCSV transactions={transactions} />
              <ExportPDF transactions={transactions} />
            </>
          }
        />
      </Routes>
    </div>
  );
}

export default App;