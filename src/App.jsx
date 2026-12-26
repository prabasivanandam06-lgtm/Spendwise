import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Receipt,
  Wallet,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Pencil, Target,
  Trash2,
  Tag,
  ReceiptText
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from "recharts";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("sw_dark_mode") === "true"
  );
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringFrequency, setRecurringFrequency] = useState("Monthly");

  const [searchTerm, setSearchTerm] = useState("");
  const [date, setDate] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("Default");
  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All Categories");
    setFromDate("");
    setToDate("");
    setSortBy("Default");
  };

  const [income, setIncome] = useState(
    () => Number(localStorage.getItem("sw_income")) || 80000
  );

  const [monthlyBudget, setMonthlyBudget] = useState(
    () => Number(localStorage.getItem("sw_budget")) || 30000
  );

  const [isEditingIncome, setIsEditingIncome] = useState(false);
  const [isEditingBudget, setIsEditingBudget] = useState(false);

  const [toast, setToast] = useState(null);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);

  const [categoryBudgets, setCategoryBudgets] = useState(() => {
    const saved = localStorage.getItem("sw_cat_budgets");

    return saved
      ? JSON.parse(saved)
      : {
        Food: 5000,
        Travel: 10000,
        Shopping: 5000,
        Bills: 5000,
        Entertainment: 5000
      };
  });

  // Expenses
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem("sw_expenses");

    if (saved) {
      const parsed = JSON.parse(saved);

      // Give old expenses an id if they don't already have one
      return parsed.map((expense) => ({
        ...expense,
        id: expense.id ?? Date.now() + Math.random()
      }));
    }

    return [
      {
        id: Date.now() + 1,
        name: "Ticket",
        amount: 10000,
        category: "Travel",
        date: ""
      },
      {
        id: Date.now() + 2,
        name: "Book",
        amount: 700,
        category: "Shopping",
        date: ""
      }
    ];
  });

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem("sw_expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("sw_income", income);
  }, [income]);
  useEffect(() => {
    localStorage.setItem("sw_dark_mode", darkMode);
  }, [darkMode]);
  useEffect(() => {
    localStorage.setItem("sw_budget", monthlyBudget);
  }, [monthlyBudget]);

  useEffect(() => {
    localStorage.setItem(
      "sw_cat_budgets",
      JSON.stringify(categoryBudgets)
    );
  }, [categoryBudgets]);

  const showToast = (message, type = "info") => {
    setToast({ message, type });

    setTimeout(() => {
      setToast(null);
    }, 3000);
  };
  const exportToCSV = () => {
    if (expenses.length === 0) {
      showToast("No expenses to export!", "danger");
      return;
    }

    const headers = ["Name", "Category", "Amount", "Date"];

    const rows = expenses.map((expense) => [
      expense.name,
      expense.category,
      expense.amount,
      expense.date
        ? new Date(expense.date).toLocaleDateString("en-GB")
        : "No date"
    ]);

    const csvContent = [
      headers,
      ...rows
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "spendwise-expenses.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    showToast("Expenses exported successfully!", "success");
  };

  const formatCurrency = (val) => {
    const numeric = Number(val) || 0;
    const isNegative = numeric < 0;
    const formatted = Math.abs(numeric).toLocaleString("en-IN");

    return isNegative ? `-₹${formatted}` : `₹${formatted}`;
  };

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyExpenses = expenses.filter((e) => {
    if (!e.date) return false;

    const expenseDate = new Date(e.date);

    return (
      expenseDate.getMonth() === currentMonth &&
      expenseDate.getFullYear() === currentYear
    );
  });

  const totalExpenses = monthlyExpenses.reduce(
    (sum, e) => sum + Number(e.amount),
    0
  );
  const balance = income - totalExpenses;
  const remainingBudget = monthlyBudget - totalExpenses;
  const budgetExceeded = remainingBudget < 0;

  // Search + Category + Date filters + Sort
  const filteredExpenses = [...expenses]
    .filter((e) => {
      const matchesSearch = e.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "All Categories" ||
        e.category === selectedCategory;

      const matchesFromDate =
        !fromDate || (e.date && e.date >= fromDate);

      const matchesToDate =
        !toDate || (e.date && e.date <= toDate);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesFromDate &&
        matchesToDate
      );
    })
    .sort((a, b) => {
      if (sortBy === "High to Low") {
        return Number(b.amount) - Number(a.amount);
      }

      if (sortBy === "Low to High") {
        return Number(a.amount) - Number(b.amount);
      }

      if (sortBy === "Name: A-Z") {
        return a.name.localeCompare(b.name);
      }

      return 0;
    });

  // Add / Update Expense
  const handleAddExpense = () => {
    if (
      !name.trim() ||
      !amount ||
      Number(amount) <= 0 ||
      !category
    ) {
      showToast(
        "Please fill out all fields correctly!",
        "danger"
      );
      return;
    }

    // UPDATE EXISTING EXPENSE
    if (editingIndex !== null) {
      const updatedExpenses = expenses.map((expense) =>
        expense.id === editingIndex
          ? {
            ...expense,
            name: name.trim(),
            amount: Number(amount),
            category,
            date
          }
          : expense
      );

      setExpenses(updatedExpenses);
      setEditingIndex(null);

      setName("");
      setAmount("");
      setCategory("");
      setDate("");
      setShowForm(false);

      showToast(
        "Expense updated successfully!",
        "success"
      );

      return;
    }

    // ADD NEW EXPENSE
    const newExp = {
      id: Date.now(),
      name: name.trim(),
      amount: Number(amount),
      category,
      date,
      isRecurring,
      recurringFrequency: isRecurring ? recurringFrequency : null
    };

    setExpenses([newExp, ...expenses]);

    if (totalExpenses + Number(amount) > monthlyBudget) {
      showToast(
        "⚠️ Overall Monthly Budget Exceeded!",
        "danger"
      );
    } else {
      showToast(
        "Expense added successfully!",
        "success"
      );
    }

    setName("");
    setAmount("");
    setCategory("");
    setDate("");
    setShowForm(false);
    setIsRecurring(false);
    setRecurringFrequency("Monthly");
  };

  // Edit Expense
  const handleEditExpense = (id) => {
    const expense = expenses.find(
      (e) => e.id === id
    );

    if (!expense) return;

    setName(expense.name);
    setAmount(expense.amount);
    setCategory(expense.category);
    setDate(expense.date || "");
    setIsRecurring(Boolean(expense.isRecurring));
    setRecurringFrequency(
      expense.recurringFrequency || "Monthly"
    );
    setEditingIndex(id);
    setActiveTab("Dashboard");
    setShowForm(true);
  };

  // Delete Expense
  const confirmDelete = () => {
    if (deleteIndex !== null) {
      setExpenses(
        expenses.filter(
          (expense) => expense.id !== deleteIndex
        )
      );

      setDeleteIndex(null);

      showToast(
        "Expense deleted!",
        "info"
      );
    }
  };

  // Category & Chart Analytics Data
  const categoryData = Object.keys(categoryBudgets)
    .map((cat) => {
      const spent = expenses
        .filter((e) => e.category === cat)
        .reduce(
          (s, e) => s + Number(e.amount),
          0
        );

      return {
        name: cat,
        value: spent
      };
    })
    .filter((item) => item.value > 0); const getTopThreeCategories = () => {
      return [...categoryData]
        .sort((a, b) => b.value - a.value)
        .slice(0, 3);
    };

  const monthlyData = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ].map((month, index) => {
    const total = expenses
      .filter((e) => {
        if (!e.date) return false;

        const expenseDate = new Date(e.date);

        return (
          expenseDate.getMonth() === index &&
          expenseDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, e) => sum + Number(e.amount), 0);

    return {
      month,
      amount: total
    };
  });
  const topThreeCategories = Object.keys(categoryBudgets)
    .map((cat) => {
      const spent = expenses
        .filter((e) => e.category === cat)
        .reduce(
          (sum, e) => sum + Number(e.amount),
          0
        );

      return {
        name: cat,
        amount: spent
      };
    })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3);

  const topCategory =
    categoryData.length > 0
      ? categoryData.reduce(
        (prev, current) =>
          prev.value > current.value
            ? prev
            : current
      ).name
      : "None";


  const highestSingleExpense =
    expenses.length > 0
      ? expenses.reduce((prev, current) =>
        Number(prev.amount) >
          Number(current.amount)
          ? prev
          : current
      )
      : null;

  const COLORS = [
    "#10b981",
    "#3b82f6",
    "#f59e0b",
    "#8b5cf6",
    "#ef4444"
  ];

  return (
    <div className={`app ${darkMode ? "dark-mode" : ""}`}>

      {/* Toast */}
      {toast && (
        <div
          className={`toast toast-${toast.type}`}
        >
          {toast.message}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteIndex !== null && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3>Confirm Delete</h3>

            <p>
              Are you sure you want to delete this expense?
            </p>

            <div className="modal-actions">
              <button
                className="cancel-btn"
                onClick={() =>
                  setDeleteIndex(null)
                }
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                onClick={confirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>SpendWise</h2>

        <nav>
          {[
            { name: "Dashboard", icon: LayoutDashboard },
            { name: "Expenses", icon: Receipt },
            { name: "Budgets", icon: Wallet },
            { name: "Analytics", icon: BarChart3 }
          ].map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-btn ${activeTab === name ? "active" : ""}`}
              onClick={() => setActiveTab(name)}
            >
              <Icon size={18} strokeWidth={2} />
              <span>{name}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="main-content">

        <header className="header">
          <div>
            <h1>{activeTab}</h1>
            <p>
              Here's an overview of your finances.
            </p>
          </div>
          <div className="header-actions">
            {activeTab === "Dashboard" && (
              <button
                className="add-expense-toggle-btn"
                onClick={() =>
                  setShowForm(!showForm)
                }
              >
                {showForm
                  ? "Close Form"
                  : "+ Add Expense"}
              </button>
            )}
            <button
              className="theme-toggle-btn"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? "☀ Light" : "☾ Dark"}
            </button>
          </div>
        </header>

        {/* ================= DASHBOARD ================= */}
        {activeTab === "Dashboard" && (
          <section className="dashboard-view">

            {/* Add Expense Form */}
            {showForm && (
              <div className="add-expense-panel">
                <h3>Add New Expense</h3>

                <input
                  type="text"
                  placeholder="Expense name"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                />

                <input
                  type="number"
                  placeholder="Amount"
                  value={amount}
                  onChange={(e) =>
                    setAmount(e.target.value)
                  }
                />

                <input
                  type="date"
                  value={date}
                  onChange={(e) =>
                    setDate(e.target.value)
                  }
                />

                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value)
                  }
                >
                  <option value="">
                    Select Category
                  </option>

                  <option value="Food">
                    Food
                  </option>

                  <option value="Travel">
                    Travel
                  </option>

                  <option value="Shopping">
                    Shopping
                  </option>

                  <option value="Bills">
                    Bills
                  </option>

                  <option value="Entertainment">
                    Entertainment
                  </option>
                </select>
                <label className="recurring-option">
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                  />
                  Recurring Expense
                </label>

                {isRecurring && (
                  <select
                    value={recurringFrequency}
                    onChange={(e) => setRecurringFrequency(e.target.value)}
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                )}

                <button
                  className="submit-btn"
                  onClick={handleAddExpense}
                >
                  {editingIndex !== null
                    ? "Update Expense"
                    : "Add Expense"}
                </button>

                {editingIndex !== null && (
                  <button
                    className="cancel-edit-btn"
                    onClick={() => {
                      setEditingIndex(null);
                      setName("");
                      setAmount("");
                      setCategory("");
                      setDate("");
                      setShowForm(false);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            )}

            {/* Summary Cards */}
            <div className="summary-cards">
              <div className="card">
                <div className="card-heading">
                  <span className="card-title">
                    Total Balance
                  </span>

                  <Wallet size={20} strokeWidth={2} />
                </div>

                <h2
                  className={
                    balance < 0
                      ? "negative-val"
                      : ""
                  }
                >
                  {formatCurrency(balance)}
                </h2>
              </div>

              {/* Income */}
              <div className="card">
                <div className="card-heading">
                  <span className="card-title">
                    Total Income
                  </span>

                  <TrendingUp size={20} strokeWidth={2} />
                </div>

                {isEditingIncome ? (
                  <input
                    type="number"
                    className="card-input"
                    value={
                      income === 0
                        ? ""
                        : income
                    }
                    onChange={(e) =>
                      setIncome(
                        e.target.value === ""
                          ? 0
                          : Math.max(
                            0,
                            parseInt(
                              e.target.value,
                              10
                            ) || 0
                          )
                      )
                    }
                    onBlur={() =>
                      setIsEditingIncome(false)
                    }
                    autoFocus
                  />
                ) : (
                  <h2
                    className="income-val"
                    onClick={() => setIsEditingIncome(true)}
                  >
                    {formatCurrency(income)}
                    <Pencil size={14} strokeWidth={2} />
                  </h2>
                )}

                <span className="sub-tag green">
                  +8.4% this month
                </span>
              </div>

              {/* Expenses */}
              <div className="card">
                <div className="card-heading">
                  <span className="card-title">
                    Total Expenses
                  </span>

                  <TrendingDown size={20} strokeWidth={2} />
                </div>

                <h2 className="expense-val">
                  {formatCurrency(totalExpenses)}
                </h2>

                <span className="sub-tag red">
                  -5.2% this month
                </span>
              </div>

              {/* Budget */}
              <div className="card">
                <div className="card-heading">
                  <span className="card-title">
                    Monthly Budget
                  </span>

                  <Target size={20} strokeWidth={2} />
                </div>

                {isEditingBudget ? (
                  <input
                    type="number"
                    className="card-input"
                    value={
                      monthlyBudget === 0
                        ? ""
                        : monthlyBudget
                    }
                    onChange={(e) =>
                      setMonthlyBudget(
                        e.target.value === ""
                          ? 0
                          : Math.max(
                            0,
                            parseInt(
                              e.target.value,
                              10
                            ) || 0
                          )
                      )
                    }
                    onBlur={() =>
                      setIsEditingBudget(false)
                    }
                    autoFocus
                  />
                ) : (
                  <h2
                    className="budget-val"
                    onClick={() =>
                      setIsEditingBudget(true)
                    }
                  >
                    {formatCurrency(monthlyBudget)}
                    <Pencil size={14} strokeWidth={2} />
                  </h2>
                )}

                <div className="progress-bar-bg">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${Math.min(
                        (totalExpenses /
                          (monthlyBudget || 1)) *
                        100,
                        100
                      )}%`
                    }}
                  ></div>
                </div>

                <span className="progress-text">
                  {(
                    (totalExpenses /
                      (monthlyBudget || 1)) *
                    100
                  ).toFixed(1)}
                  % used
                </span>
                {totalExpenses >= monthlyBudget && (
                  <span className="budget-warning danger">
                    🚨 Monthly budget exceeded!
                  </span>
                )}

                {totalExpenses >= monthlyBudget * 0.8 &&
                  totalExpenses < monthlyBudget && (
                    <span className="budget-warning warning">
                      ⚠️ You're close to your monthly budget
                    </span>
                  )}
                <span className={budgetExceeded ? "budget-warning" : "budget-remaining"}>
                  {budgetExceeded
                    ? `Over budget by ${formatCurrency(Math.abs(remainingBudget))}`
                    : `Remaining: ${formatCurrency(remainingBudget)}`}
                </span>
              </div>
            </div>

            {/* Search + Category */}
            <div className="filter-bar">
              <input
                type="text"
                placeholder="Search expenses..."
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
              />

              <select
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(
                    e.target.value
                  )
                }
              >
                <option value="All Categories">
                  All Categories
                </option>

                <option value="Food">
                  Food
                </option>

                <option value="Travel">
                  Travel
                </option>

                <option value="Shopping">
                  Shopping
                </option>

                <option value="Bills">
                  Bills
                </option>

                <option value="Entertainment">
                  Entertainment
                </option>
              </select>
            </div>

            {/* Date Filter */}
            <div className="filter-row">

              <label>
                From

                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) =>
                    setFromDate(e.target.value)
                  }
                />
              </label>

              <label>
                To

                <input
                  type="date"
                  value={toDate}
                  onChange={(e) =>
                    setToDate(e.target.value)
                  }
                />
              </label>

            </div>
            <button
              className="clear-filters-btn"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
            {/* Monthly Spending */}

            {/* Top 3 Spending Categories */}

            {/* Recent Expenses */}
            <div className="recent-expenses-card">

              <h3>Recent Expenses</h3>

              <div className="expense-list">

                {filteredExpenses.length === 0 ? (
                  <div className="empty-state">
                    <h4>No expenses found</h4>
                    <p>
                      {searchTerm ||
                        selectedCategory !== "All Categories" ||
                        fromDate ||
                        toDate
                        ? "Try changing your search or filters."
                        : "Add your first expense to get started."}
                    </p>
                  </div>
                ) : (
                  filteredExpenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="expense-item"
                    >

                      <div className="expense-info">

                        <h4>{exp.name}</h4>

                        <p>{exp.category}</p>

                        <p>
                          {exp.date
                            ? new Date(
                              exp.date
                            ).toLocaleDateString(
                              "en-IN"
                            )
                            : "No date"}
                        </p>

                      </div>

                      <div className="expense-action">

                        <span className="expense-amount">
                          {formatCurrency(
                            exp.amount
                          )}
                        </span>

                        <button
                          className="edit-btn"
                          onClick={() => handleEditExpense(exp.id)}
                        >
                          <Pencil size={14} strokeWidth={2} />
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => setDeleteIndex(exp.id)}
                        >
                          <Trash2 size={14} strokeWidth={2} />
                          Delete
                        </button>

                      </div>

                    </div>
                  ))
                )}

              </div>
            </div>

          </section>
        )}

        {/* ================= EXPENSES ================= */}
        {activeTab === "Expenses" && (
          <section className="expenses-table-view">
            <button
              className="submit-btn"
              onClick={exportToCSV}
            >
              Export CSV
            </button>

            <div className="filter-row">

              <input
                type="text"
                placeholder="Search expenses..."
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
              />

              <select
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(
                    e.target.value
                  )
                }
              >
                <option value="All Categories">
                  All Categories
                </option>

                <option value="Food">
                  Food
                </option>

                <option value="Travel">
                  Travel
                </option>

                <option value="Shopping">
                  Shopping
                </option>

                <option value="Bills">
                  Bills
                </option>

                <option value="Entertainment">
                  Entertainment
                </option>
              </select>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value)
                }
              >
                <option value="Default">
                  Sort by: Default
                </option>

                <option value="High to Low">
                  Amount: High to Low
                </option>

                <option value="Low to High">
                  Amount: Low to High
                </option>

                <option value="Name: A-Z">
                  Name: A-Z
                </option>
              </select>

            </div>
            <button
              className="clear-filters-btn"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
            <div className="expenses-table-scroll">
              <table className="expenses-table">

                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Recurring</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan="6">
                        <div className="empty-state">
                          <h4>No expenses found</h4>
                          <p>
                            {searchTerm ||
                              selectedCategory !== "All Categories" ||
                              fromDate ||
                              toDate
                              ? "Try changing your search or filters."
                              : "Add your first expense to get started."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map((exp) => (
                      <tr key={exp.id}>


                        <td className="bold-cell">
                          {exp.name}
                        </td>

                        <td>
                          <span
                            className={`cat-pill ${exp.category.toLowerCase()}`}
                          >
                            {exp.category}
                          </span>
                        </td>

                        <td>
                          {exp.date
                            ? new Date(
                              exp.date
                            ).toLocaleDateString(
                              "en-IN"
                            )
                            : "No date"}
                        </td>
                        <td>
                          {exp.isRecurring ? `🔁 ${exp.recurringFrequency}` : "-"}
                        </td>

                        <td className="bold-cell">
                          {formatCurrency(
                            exp.amount
                          )}
                        </td>

                        <td>
                          <button
                            className="edit-btn"
                            onClick={() =>
                              handleEditExpense(exp.id)
                            }
                          >
                            <Pencil size={14} strokeWidth={2} />
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() =>
                              setDeleteIndex(exp.id)
                            }
                          >
                            <Trash2 size={14} strokeWidth={2} />
                            Delete
                          </button>
                        </td>

                      </tr>
                    ))
                  )}

                </tbody>

              </table>
            </div>
          </section>
        )}

        {/* ================= BUDGETS ================= */}
        {activeTab === "Budgets" && (
          <section className="budgets-view">

            <h3>
              Category Budget Allocations
            </h3>

            <div className="budget-grid">

              {Object.keys(categoryBudgets).map(
                (cat) => {

                  const limit =
                    categoryBudgets[cat];

                  const spent =
                    expenses
                      .filter(
                        (e) =>
                          e.category === cat
                      )
                      .reduce(
                        (s, e) =>
                          s +
                          Number(
                            e.amount
                          ),
                        0
                      );

                  const percent =
                    limit > 0
                      ? Math.round(
                        (spent / limit) *
                        100
                      )
                      : 0;

                  return (
                    <div
                      key={cat}
                      className="budget-card"
                    >

                      <div className="budget-header">

                        <span>{cat}</span>

                        <input
                          type="number"
                          value={
                            limit === 0
                              ? ""
                              : limit
                          }
                          onChange={(e) => {

                            const val =
                              e.target.value === ""
                                ? 0
                                : Math.max(
                                  0,
                                  parseInt(
                                    e.target.value,
                                    10
                                  ) || 0
                                );

                            setCategoryBudgets({
                              ...categoryBudgets,
                              [cat]: val
                            });

                          }}
                        />

                      </div>

                      <div className="progress-bar-bg">

                        <div
                          className="progress-bar-fill"
                          style={{
                            width: `${Math.min(
                              percent,
                              100
                            )}%`
                          }}
                        ></div>

                      </div>

                      <div className="budget-footer">

                        <span>
                          Spent:{" "}
                          {formatCurrency(
                            spent
                          )}
                        </span>

                        <span>
                          {percent}% used
                        </span>

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          </section>
        )}

        {/* ================= ANALYTICS ================= */}
        {activeTab === "Analytics" && (
          <section className="analytics-view">

            <div className="analytics-summary-cards">

              <div className="card">

                <div className="card-heading">
                  <span className="card-title">
                    Top Category
                  </span>
                  <Tag size={20} strokeWidth={2} />
                </div>

                <h2>
                  {topCategory}
                </h2>

                <span className="sub-tag">
                  {categoryData.length > 0
                    ? formatCurrency(
                      categoryData.find(
                        (c) =>
                          c.name ===
                          topCategory
                      )?.value || 0
                    )
                    : "₹0"}
                </span>

              </div>

              <div className="card">

                <div className="card-heading">
                  <span className="card-title">
                    Highest Single Expense
                  </span>
                  <ReceiptText size={20} strokeWidth={2} />
                </div>

                <h2>
                  {highestSingleExpense
                    ? highestSingleExpense.name
                    : "None"}
                </h2>

                <span className="sub-tag">
                  {highestSingleExpense
                    ? formatCurrency(
                      highestSingleExpense.amount
                    )
                    : "₹0"}
                </span>

              </div>

              <div className="card">


                <div className="card-heading">
                  <span className="card-title">
                    Total Categories Active
                  </span>
                  <BarChart3 size={20} strokeWidth={2} />
                </div>

                <h2>
                  {categoryData.length}
                </h2>

                <span className="sub-tag">
                  Categories logged
                </span>

              </div>

            </div>

            <div className="charts-grid">
              {categoryData.length === 0 ? (
                <div className="empty-state analytics-empty">
                  <h4>📊 No analytics available</h4>
                  <p>Add some expenses to see your spending insights.</p>
                </div>
              ) : (
                <>
                  {/* Pie Chart */}
                  <div className="chart-card">

                    <h3>
                      Spending by Category (Pie)
                    </h3>

                    <div
                      style={{
                        width: "100%",
                        height: 260
                      }}
                    >

                      <ResponsiveContainer>

                        <PieChart>

                          <Pie
                            data={categoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            dataKey="value"
                          >

                            {categoryData.map(
                              (_, idx) => (
                                <Cell
                                  key={idx}
                                  fill={
                                    COLORS[
                                    idx %
                                    COLORS.length
                                    ]
                                  }
                                />
                              )
                            )}

                          </Pie>

                          <Tooltip
                            formatter={(v) =>
                              formatCurrency(v)
                            }
                          />

                          <Legend />

                        </PieChart>

                      </ResponsiveContainer>

                    </div>

                  </div>

                  {/* Bar Chart */}
                  <div className="chart-card">

                    <h3>
                      Spending Comparison (Bar)
                    </h3>

                    <div
                      style={{
                        width: "100%",
                        height: 260
                      }}
                    >

                      <ResponsiveContainer>

                        <BarChart
                          data={categoryData}
                        >

                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                          />

                          <XAxis
                            dataKey="name"
                          />

                          <YAxis />

                          <Tooltip
                            formatter={(v) =>
                              formatCurrency(v)
                            }
                          />

                          <Bar
                            dataKey="value"
                            fill="#3b82f6"
                            radius={[
                              4,
                              4,
                              0,
                              0
                            ]}
                          />

                        </BarChart>

                      </ResponsiveContainer>

                    </div>

                  </div>
                  {/* Top 3 Spending Categories */}
                  <div className="chart-card top-categories-card">

                    <h3>Top 3 Spending Categories</h3>

                    <div className="top-categories-list">

                      {topThreeCategories.map((item, index) => (
                        <div
                          className="top-category-item"
                          key={item.name}
                        >
                          <span className="category-rank">
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <span className="category-name">
                            {item.name}
                          </span>

                          <strong>
                            {formatCurrency(item.amount)}
                          </strong>
                        </div>
                      ))}

                    </div>

                  </div>

                </>)}
            </div>

          </section>
        )}

      </main>

    </div>
  );
}

export default App;