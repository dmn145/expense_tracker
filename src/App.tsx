import { useEffect, useState } from "react";
import "./App.css";
import { supabase } from "./supabaseClient";

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from "chart.js";
import { Pie, Line } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement
);

type Expense = {
  id: number;
  title: string;
  amount: number;
  category: string;
  created_at: string;
};

function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchExpenses = async () => {
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.log("Error fetching expenses:", error);
    } else {
      setExpenses(data || []);
    }
  };

useEffect(() => {
  const loadExpenses = async () => {
    await fetchExpenses();
  };

  loadExpenses();
}, []);

  const addExpense = async () => {
    if (!title || !amount) return;

    const { error } = await supabase.from("expenses").insert([
      {
        title,
        amount: Number(amount),
        category,
      },
    ]);

    if (error) {
      console.log("Error adding expense:", error);
    } else {
      setTitle("");
      setAmount("");
      setCategory("Food");
      fetchExpenses();
    }
  };

  const deleteExpense = async (id: number) => {
    const { error } = await supabase.from("expenses").delete().eq("id", id);

    if (error) {
      console.log("Error deleting expense:", error);
    } else {
      fetchExpenses();
    }
  };

  const filteredExpenses = expenses.filter((expense) =>
    expense.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  const categoryTotals = expenses.reduce((acc: Record<string, number>, expense) => {
    acc[expense.category] =
      (acc[expense.category] || 0) + Number(expense.amount);
    return acc;
  }, {});

  const categoryColors: Record<string, string> = {
    Food: "#4caf50",
    Transport: "#2196f3",
    Shopping: "#ff9800",
    Bills: "#9c27b0",
    Other: "#607d8b",
  };

  const pieChartData = {
    labels: Object.keys(categoryTotals),
    datasets: [
      {
        label: "Spending by Category",
        data: Object.values(categoryTotals),
        backgroundColor: Object.keys(categoryTotals).map(
          (cat) => categoryColors[cat] || "#999999"
        ),
        borderColor: "#ffffff",
        borderWidth: 2,
      },
    ],
  };

  const monthlyTotals = expenses.reduce((acc: Record<string, number>, expense) => {
    const date = new Date(expense.created_at);
    const month = date.toLocaleString("default", {
      month: "short",
      year: "numeric",
    });

    acc[month] = (acc[month] || 0) + Number(expense.amount);
    return acc;
  }, {});

  const lineChartData = {
    labels: Object.keys(monthlyTotals),
    datasets: [
      {
        label: "Monthly Spending",
        data: Object.values(monthlyTotals),
        borderColor: "#2196f3",
        backgroundColor: "#2196f3",
        tension: 0.3,
      },
    ],
  };

  return (
    <div className="container">
      <h1>Expense Tracker</h1>
      <p className="subtitle">
        Track expenses, review spending patterns, and manage your budget.
      </p>

      <h2>Total: ${total.toFixed(2)}</h2>

      <div className="formRow">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="Food">Food</option>
          <option value="Transport">Transport</option>
          <option value="Shopping">Shopping</option>
          <option value="Bills">Bills</option>
          <option value="Other">Other</option>
        </select>

        <button onClick={addExpense}>Add</button>
      </div>

      <input
        className="searchInput"
        type="text"
        placeholder="Search..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <ul>
        {filteredExpenses.map((expense) => (
          <li key={expense.id}>
            {expense.title} - ${Number(expense.amount).toFixed(2)} (
            {expense.category})
            <button onClick={() => deleteExpense(expense.id)}>Delete</button>
          </li>
        ))}
      </ul>

      <div className="charts">
        <div className="chartBox">
          <h2>Category Breakdown</h2>
          <Pie data={pieChartData} />
        </div>

        <div className="chartBox">
          <h2>Monthly Spending</h2>
          <Line data={lineChartData} />
        </div>
      </div>
    </div>
  );
}

export default App;