// MonthlyReport.js
import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function getMonthlyData(transactions) {
  // Group by month (YYYY-MM)
  const monthly = {};
  transactions.forEach((t) => {
    const date = t.date ? new Date(t.date) : new Date();
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!monthly[key]) monthly[key] = { income: 0, expense: 0 };
    if (t.type === 'income') monthly[key].income += parseFloat(t.amount) || 0;
    if (t.type === 'expense') monthly[key].expense += parseFloat(t.amount) || 0;
  });
  const labels = Object.keys(monthly).sort();
  const income = labels.map((k) => monthly[k].income);
  const expense = labels.map((k) => monthly[k].expense);
  return { labels, income, expense };
}

const MonthlyReport = ({ transactions }) => {
  const { labels, income, expense } = getMonthlyData(transactions);
  const data = {
    labels,
    datasets: [
      {
        label: 'Income',
        backgroundColor: '#7fd8be',
        data: income,
      },
      {
        label: 'Expense',
        backgroundColor: '#d8a7ff',
        data: expense,
      },
    ],
  };
  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Monthly Income vs. Expense' },
    },
  };
  return (
    <div style={{ background: '#f6faff', borderRadius: 18, padding: 24, margin: '32px 0' }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default MonthlyReport;
