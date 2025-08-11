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
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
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

  const handleAddTransaction = (newTransaction, options) => {
    if (options && options.rollback) {
      setTransactions((prev) => prev.filter((t, i) => i !== prev.length - 1));
    } else {
      setTransactions((prev) => [...prev, newTransaction]);
    }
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
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return key === currentMonthKey;
    })
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
  const budgetUsed = budget > 0 ? Math.min(100, (currentMonthExpenses / budget) * 100) : 0;
  let budgetMsg = "";
  if (budget > 0) {
    if (currentMonthExpenses > budget) {
      budgetMsg = `⚠️ Over budget by ₹${(currentMonthExpenses - budget).toFixed(2)}`;
    } else if (currentMonthExpenses > 0.9 * budget) {
      budgetMsg = `⚠️ Close to budget`;
    } else {
      budgetMsg = `✅ Within budget`;
    }
  }

  return (
    <div className="App">
      <h1>💸 Expense Tracker</h1>

      {/* Simple Nav Tabs */}
      <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 24 }}>
        <NavLink to="/" end style={({isActive}) => ({ padding: '10px 16px', borderRadius: 10, textDecoration: 'none', fontWeight: 800, color: isActive ? '#2e7d5b' : '#3a4668', background: isActive ? '#e0fff7' : '#f6faff', border: '1px solid #e0ecff' })}>Dashboard</NavLink>
        <NavLink to="/reports" style={({isActive}) => ({ padding: '10px 16px', borderRadius: 10, textDecoration: 'none', fontWeight: 800, color: isActive ? '#2e7d5b' : '#3a4668', background: isActive ? '#e0fff7' : '#f6faff', border: '1px solid #e0ecff' })}>Reports</NavLink>
        <NavLink to="/export" style={({isActive}) => ({ padding: '10px 16px', borderRadius: 10, textDecoration: 'none', fontWeight: 800, color: isActive ? '#2e7d5b' : '#3a4668', background: isActive ? '#e0fff7' : '#f6faff', border: '1px solid #e0ecff' })}>Export</NavLink>
      </div>

      <Routes>
        <Route path="/" element={
          <div>
            <div className="summary-cards">
              <div className="summary-card income">
                <span className="icon">💰</span>
                <div className="label">Income</div>
                <div className="value">₹{totalIncome.toFixed(2)}</div>
              </div>
              <div className="summary-card expense">
                <span className="icon">💸</span>
                <div className="label">Expense</div>
                <div className="value">₹{totalExpense.toFixed(2)}</div>
              </div>
              <div className="summary-card balance">
                <span className="icon">🟣</span>
                <div className="label">Balance</div>
                <div className="value">₹{balance.toFixed(2)}</div>
              </div>
            </div>

            {/* Budget */}
            <div className="budget-section">
              <form onSubmit={handleBudgetSubmit} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 12 }}>
                <label htmlFor="budget" style={{ fontWeight: 700, color: '#3a4668' }}>Monthly Budget:</label>
                <input id="budget" type="number" min="0" value={budgetInput} onChange={e => setBudgetInput(e.target.value)} style={{ width: 140, padding: 10, borderRadius: 10, border: '1.5px solid #b3c6f7' }} />
                <button type="submit" style={{ padding: '10px 18px', borderRadius: 10, background: '#b3c6f7', color: '#3a4668', fontWeight: 800, border: 'none', cursor: 'pointer' }}>Set</button>
              </form>
              {budget > 0 && (
                <>
                  <div style={{ height: 18, background: '#e0ecff', borderRadius: 8, overflow: 'hidden', margin: '0 auto 8px', width: '90%' }}>
                    <div style={{ width: `${budgetUsed}%`, background: budgetUsed > 100 ? '#ff5858' : '#7fd8be', height: '100%', transition: 'width 0.5s' }}></div>
                  </div>
                  <div style={{ fontWeight: 700, color: budgetUsed > 100 ? '#ff5858' : '#2e7d5b' }}>{budgetMsg}</div>
                  <div style={{ color: '#3a4668', fontSize: 14, marginTop: 4 }}>
                    Spent: ₹{currentMonthExpenses.toFixed(2)} / Budget: ₹{budget.toFixed(2)}
                  </div>
                </>
              )}
            </div>

            {/* Transaction Form */}
            <AddTransaction onAdd={handleAddTransaction} />

            {/* Transactions List */}
            <div className="transaction-section" id="dashboard">
              <h2>🧾 Transactions</h2>
              <ul>
                {transactions.map((transaction, index) => (
                  <li key={index} className={transaction.type === "income" ? "income" : "expense"}>
                    <span className="tx-icon" role="img" aria-label={transaction.type === "income" ? "income" : "expense"}>
                      {transaction.type === "income" ? "🟢" : "🔴"}
                    </span>
                    <strong>{transaction.title}</strong>
                    &nbsp; Amount: ₹{transaction.amount}
                    &nbsp; Type: <em>{transaction.type}</em>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        } />

        <Route path="/reports" element={
          <div className="monthly-report-section" id="reports">
            <h2>📊 Monthly Reports</h2>
            <MonthlyReport transactions={transactions} />
          </div>
        } />

        <Route path="/export" element={
          <div id="export">
            <h2>📤 Export Data</h2>
            <div className="export-buttons">
              <ExportCSV transactions={transactions} />
              <ExportPDF transactions={transactions} />
            </div>
          </div>
        } />
      </Routes>
    </div>
  );
}

export default App;


