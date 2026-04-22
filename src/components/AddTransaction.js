import React, { useState } from "react";
import { db } from "../firebase";
import { collection, addDoc } from "firebase/firestore";

function AddTransaction({ onAdd, checkBudget }) {
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("income");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const newTransaction = {
      amount: parseFloat(amount),
      title,
      type,
      date: new Date().toISOString(),
    };

    // 🔥 BUDGET CHECK (SAFE BLOCK)
    if (checkBudget && !checkBudget(newTransaction)) {
      alert("❌ Budget exceeded! Cannot add expense.");
      setLoading(false);
      return;
    }

    // UI update first
    onAdd(newTransaction);

    setAmount("");
    setTitle("");
    setType("income");
    setLoading(false);

    try {
      await addDoc(collection(db, "transactions"), newTransaction);
    } catch (error) {
      alert("Failed to add transaction");
      onAdd(newTransaction, { rollback: true });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
        disabled={loading}
      />

      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        disabled={loading}
      />

      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        disabled={loading}
      >
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>

      <button type="submit" disabled={loading}>
        {loading ? "Adding..." : "Add Transaction"}
      </button>
    </form>
  );
}

export default AddTransaction;