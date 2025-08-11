import React, { useState } from "react";
import { db } from "../firebase";
import { collection, addDoc, onSnapshot, query, orderBy } from "firebase/firestore";

function AddTransaction({ onAdd }) {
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
      date: new Date().toISOString(), // Add date field
    };

    // Optimistically update UI
    onAdd(newTransaction);
    // Reset form and loading state immediately
    setAmount("");
    setTitle("");
    setType("income");
    setLoading(false);

    try {
      await addDoc(collection(db, "transactions"), newTransaction);
    } catch (error) {
      alert("Failed to add transaction. Please try again.");
      // Optionally, remove the transaction from UI (rollback)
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
      <select value={type} onChange={(e) => setType(e.target.value)} required disabled={loading}>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>
      <button type="submit" disabled={loading}>{loading ? "Adding..." : "Add Transaction"}</button>
    </form>
  );
}

export default AddTransaction;

