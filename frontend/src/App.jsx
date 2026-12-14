
import React, { useEffect, useMemo, useState } from "react";
import API from "./services/api";
import {
  Wallet, LayoutDashboard, ArrowLeftRight, ChartNoAxesCombined,
  Plus, Search, Pencil, Trash2, X, TrendingUp, TrendingDown,
  PiggyBank, Target, Coffee, ShoppingBag, Car, GraduationCap,
  Home, Heart, Plane, Menu, Save
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell
} from "recharts";
import "./App.css";

const COLORS = ["#91b7a2", "#c4a7d7", "#f2b8a0", "#8eb8cc", "#e6cd86", "#d99cae"];
const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

const emptyForm = {
  title: "", amount: "", type: "expense",
  category: "Food", date: new Date().toISOString().slice(0, 10)
};

function App() {
  const [transactions, setTransactions] = useState([]);
  const [activePage, setActivePage] = useState("Dashboard");
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [monthlyBudget, setMonthlyBudget] = useState(
    () => Number(localStorage.getItem("pennywiseBudget")) || 10000
  );
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));
  const [editBudget, setEditBudget] = useState(false);

  const [goals, setGoals] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pennywiseGoals")) || [];
    } catch {
      return [];
    }
  });
  const [goalForm, setGoalForm] = useState({
    name: "", target: "", saved: ""
  });
  const [goalEditId, setGoalEditId] = useState(null);
  const [showGoalForm, setShowGoalForm] = useState(false);

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    localStorage.setItem("pennywiseGoals", JSON.stringify(goals));
  }, [goals]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await API.get("/transactions");
      setTransactions(response.data);
      setError("");
    } catch {
      setError("Unable to load transactions. Check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = income - expenses;

  const thisMonth = new Date().toISOString().slice(0, 7);
  const currentMonthExpenses = transactions
    .filter((t) => t.type === "expense" && String(t.date).slice(0, 7) === thisMonth)
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const remainingBudget = monthlyBudget - currentMonthExpenses;
  const budgetPercentage = monthlyBudget > 0
    ? Math.min((currentMonthExpenses / monthlyBudget) * 100, 100)
    : 0;

  const chartData = useMemo(() => {
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - index));
      const month = date.toISOString().slice(0, 7);
      const label = date.toLocaleString("en-US", { month: "short" });

      const monthIncome = transactions
        .filter((t) => t.type === "income" && String(t.date).slice(0, 7) === month)
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const monthExpense = transactions
        .filter((t) => t.type === "expense" && String(t.date).slice(0, 7) === month)
        .reduce((sum, t) => sum + Number(t.amount), 0);

      return { month: label, Income: monthIncome, Expenses: monthExpense };
    });
  }, [transactions]);

  const categoryData = useMemo(() => {
    const totals = {};
    transactions.filter((t) => t.type === "expense").forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
    });
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const filteredTransactions = transactions.filter((t) =>
    `${t.title} ${t.category} ${t.type}`.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(true);
  };

  const openEdit = (transaction) => {
    setForm({
      title: transaction.title,
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category,
      date: String(transaction.date).slice(0, 10)
    });
    setEditId(transaction._id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || Number(form.amount) <= 0) return;

    try {
      setSaving(true);
      if (editId) {
        await API.put(`/transactions/${editId}`, {
          ...form, amount: Number(form.amount)
        });
      } else {
        await API.post("/transactions", {
          ...form, amount: Number(form.amount)
        });
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
      await fetchTransactions();
    } catch {
      setError("Could not save transaction. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await API.delete(`/transactions/${id}`);
      await fetchTransactions();
    } catch {
      setError("Could not delete transaction.");
    }
  };

  const saveBudget = () => {
    const amount = Number(budgetInput);
    if (amount <= 0 || !Number.isFinite(amount)) return;
    setMonthlyBudget(amount);
    localStorage.setItem("pennywiseBudget", String(amount));
    setEditBudget(false);
  };

  const openGoalAdd = () => {
    setGoalForm({ name: "", target: "", saved: "" });
    setGoalEditId(null);
    setShowGoalForm(true);
  };

  const openGoalEdit = (goal) => {
    setGoalForm({
      name: goal.name,
      target: String(goal.target),
      saved: String(goal.saved)
    });
    setGoalEditId(goal.id);
    setShowGoalForm(true);
  };

  const saveGoal = (e) => {
    e.preventDefault();
    const target = Number(goalForm.target);
    const saved = Number(goalForm.saved);

    if (!goalForm.name.trim() || target <= 0 || saved < 0) return;

    if (goalEditId) {
      setGoals((old) => old.map((g) =>
        g.id === goalEditId
          ? { ...g, name: goalForm.name.trim(), target, saved }
          : g
      ));
    } else {
      setGoals((old) => [
        ...old,
        {
          id: Date.now().toString(),
          name: goalForm.name.trim(),
          target,
          saved
        }
      ]);
    }
    setShowGoalForm(false);
  };

  const deleteGoal = (id) => {
    if (window.confirm("Delete this savings goal?")) {
      setGoals((old) => old.filter((g) => g.id !== id));
    }
  };

  const getIcon = (category) => {
    const icons = {
      Food: Coffee,
      Shopping: ShoppingBag,
      Transport: Car,
      Education: GraduationCap,
      Home: Home,
      Health: Heart,
      Travel: Plane
    };
    const Icon = icons[category] || Wallet;
    return <Icon size={18} />;
  };

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Transactions", icon: ArrowLeftRight },
    { name: "Analytics", icon: ChartNoAxesCombined },
    { name: "Monthly Budget", icon: Wallet },
    { name: "Savings Goals", icon: Target }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Wallet size={25} /></div>
          <div>
            <h2>PennyWise</h2>
            <span>Personal Finance</span>
          </div>
        </div>

        <p className="nav-label">MENU</p>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-link ${activePage === item.name ? "active" : ""}`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <PiggyBank size={25} />
            <p>Small savings today, big dreams tomorrow.</p>
          </div>
          <span>© 2026 PennyWise</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">YOUR MONEY, YOUR CONTROL</p>
            <h1>{activePage}</h1>
          </div>
          <button className="primary-btn" onClick={openAdd}>
            <Plus size={18} /> Add Transaction
          </button>
        </header>

        {error && <div className="error-message">{error}</div>}

        {activePage === "Dashboard" && (
          <>
            <section className="welcome-row">
              <div>
                <h2>Welcome back!</h2>
                <p>Here is what's happening with your money.</p>
              </div>
              <span className="date-pill">
                {new Date().toLocaleDateString("en-IN", {
                  day: "numeric", month: "long", year: "numeric"
                })}
              </span>
            </section>

            <section className="summary-grid">
              <div className="summary-card balance-card">
                <div className="card-top">
                  <span>Total Balance</span>
                  <div className="summary-icon green"><Wallet /></div>
                </div>
                <h2>{money(balance)}</h2>
                <p>Your available balance</p>
              </div>
              <div className="summary-card">
                <div className="card-top">
                  <span>Total Income</span>
                  <div className="summary-icon blue"><TrendingUp /></div>
                </div>
                <h2>{money(income)}</h2>
                <p>Money received</p>
              </div>
              <div className="summary-card">
                <div className="card-top">
                  <span>Total Expenses</span>
                  <div className="summary-icon pink"><TrendingDown /></div>
                </div>
                <h2>{money(expenses)}</h2>
                <p>Money spent</p>
              </div>
              <div className="summary-card">
                <div className="card-top">
                  <span>Transactions</span>
                  <div className="summary-icon purple"><ArrowLeftRight /></div>
                </div>
                <h2>{transactions.length}</h2>
                <p>Total records</p>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Income vs Expenses</h3>
                    <p>Your money movement over 6 months</p>
                  </div>
                </div>
                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barGap={8}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee9e3" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip formatter={(value) => money(value)} />
                      <Legend />
                      <Bar dataKey="Income" fill="#91b7a2" radius={[7, 7, 0, 0]} />
                      <Bar dataKey="Expenses" fill="#e7a99d" radius={[7, 7, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel budget-mini">
                <div className="panel-heading">
                  <div>
                    <h3>Monthly Budget</h3>
                    <p>This month's spending</p>
                  </div>
                  <button className="text-btn" onClick={() => setActivePage("Monthly Budget")}>
                    View
                  </button>
                </div>
                <div className="budget-amount">{money(currentMonthExpenses)}</div>
                <p className="muted">of {money(monthlyBudget)} budget</p>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${budgetPercentage}%` }} />
                </div>
                <div className="budget-foot">
                  <span>{Math.round(budgetPercentage)}% used</span>
                  <strong>{money(remainingBudget)} left</strong>
                </div>
                <div className="mini-divider" />
                <div className="goal-mini-row">
                  <Target size={21} />
                  <div>
                    <strong>{goals.length} Savings Goals</strong>
                    <span>Keep moving towards your dreams</span>
                  </div>
                  <button className="text-btn" onClick={() => setActivePage("Savings Goals")}>View</button>
                </div>
              </div>
            </section>

            <section className="panel recent-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Transactions</h3>
                  <p>Your latest money activity</p>
                </div>
                <button className="text-btn" onClick={() => setActivePage("Transactions")}>
                  View all
                </button>
              </div>
              <TransactionTable
                transactions={[...transactions].slice(-5).reverse()}
                getIcon={getIcon}
                openEdit={openEdit}
                handleDelete={handleDelete}
                loading={loading}
              />
            </section>
          </>
        )}

        {activePage === "Transactions" && (
          <section className="panel page-panel">
            <div className="panel-heading">
              <div>
                <h3>All Transactions</h3>
                <p>Manage your income and expenses</p>
              </div>
              <button className="primary-btn" onClick={openAdd}>
                <Plus size={18} /> Add New
              </button>
            </div>
            <div className="search-box">
              <Search size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, category or type..."
              />
            </div>
            <TransactionTable
              transactions={[...filteredTransactions].reverse()}
              getIcon={getIcon}
              openEdit={openEdit}
              handleDelete={handleDelete}
              loading={loading}
            />
          </section>
        )}

        {activePage === "Analytics" && (
          <>
            <section className="summary-grid">
              <div className="summary-card">
                <span>Total Income</span><h2>{money(income)}</h2>
              </div>
              <div className="summary-card">
                <span>Total Expenses</span><h2>{money(expenses)}</h2>
              </div>
              <div className="summary-card">
                <span>Net Savings</span><h2>{money(balance)}</h2>
              </div>
            </section>
            <section className="dashboard-grid analytics-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div><h3>Income vs Expenses</h3><p>Monthly comparison</p></div>
                </div>
                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => money(value)} />
                      <Legend />
                      <Bar dataKey="Income" fill="#91b7a2" radius={[7, 7, 0, 0]} />
                      <Bar dataKey="Expenses" fill="#e7a99d" radius={[7, 7, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div><h3>Expense Categories</h3><p>Where your money goes</p></div>
                </div>
                {categoryData.length ? (
                  <>
                    <div className="pie-area">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={categoryData} dataKey="value" nameKey="name"
                            cx="50%" cy="50%" outerRadius={90} innerRadius={48}
                            paddingAngle={3}>
                            {categoryData.map((entry, index) => (
                              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => money(value)} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="category-list">
                      {categoryData.map((item, index) => (
                        <div className="category-row" key={item.name}>
                          <span><i style={{ background: COLORS[index % COLORS.length] }} />{item.name}</span>
                          <strong>{money(item.value)}</strong>
                        </div>
                      ))}
                    </div>
                  </>
                ) : <p className="empty-state">Add expenses to see category analytics.</p>}
              </div>
            </section>
          </>
        )}

        {activePage === "Monthly Budget" && (
          <section className="panel page-panel budget-page">
            <div className="panel-heading">
              <div><h3>Monthly Budget Planner</h3><p>Set a spending limit and track your expenses.</p></div>
              <div className="budget-large-icon"><Wallet size={28} /></div>
            </div>
            <div className="budget-main-amount">
              <span>Monthly spending limit</span>
              {editBudget ? (
                <div className="budget-edit">
                  <input type="number" min="1" value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)} />
                  <button className="primary-btn" onClick={saveBudget}><Save size={16} /> Save</button>
                  <button className="icon-btn" onClick={() => setEditBudget(false)}><X size={18} /></button>
                </div>
              ) : (
                <div className="budget-edit">
                  <h2>{money(monthlyBudget)}</h2>
                  <button className="icon-btn" onClick={() => {
                    setBudgetInput(String(monthlyBudget));
                    setEditBudget(true);
                  }}><Pencil size={17} /></button>
                </div>
              )}
            </div>
            <div className="budget-progress-card">
              <div className="budget-stat-row">
                <div><span>Spent this month</span><h2>{money(currentMonthExpenses)}</h2></div>
                <div><span>Remaining</span><h2 className={remainingBudget < 0 ? "negative" : "positive"}>
                  {money(remainingBudget)}
                </h2></div>
              </div>
              <div className="progress-track large">
                <div className={`progress-fill ${budgetPercentage >= 100 ? "over-budget" : ""}`}
                  style={{ width: `${budgetPercentage}%` }} />
              </div>
              <div className="budget-foot">
                <span>{Math.round(budgetPercentage)}% of budget used</span>
                <span>{money(monthlyBudget)} total</span>
              </div>
              {remainingBudget < 0 && (
                <p className="budget-warning">You have exceeded your monthly budget.</p>
              )}
            </div>
            <h3 className="section-subtitle">This month's expenses</h3>
            <TransactionTable
              transactions={transactions.filter((t) =>
                t.type === "expense" && String(t.date).slice(0, 7) === thisMonth
              ).reverse()}
              getIcon={getIcon}
              openEdit={openEdit}
              handleDelete={handleDelete}
              loading={loading}
            />
          </section>
        )}

        {activePage === "Savings Goals" && (
          <section className="goals-page">
            <div className="goals-intro">
              <div>
                <h2>Make your dreams happen ✨</h2>
                <p>Set a target, track your savings, and celebrate every milestone.</p>
              </div>
              <button className="primary-btn" onClick={openGoalAdd}>
                <Plus size={18} /> Add Savings Goal
              </button>
            </div>

            <div className="goal-overview">
              <div className="goal-overview-card">
                <div className="summary-icon green"><Target /></div>
                <span>Total Goals</span><h2>{goals.length}</h2>
              </div>
              <div className="goal-overview-card">
                <div className="summary-icon blue"><PiggyBank /></div>
                <span>Total Saved</span>
                <h2>{money(goals.reduce((sum, g) => sum + Number(g.saved), 0))}</h2>
              </div>
              <div className="goal-overview-card">
                <div className="summary-icon pink"><TrendingUp /></div>
                <span>Total Target</span>
                <h2>{money(goals.reduce((sum, g) => sum + Number(g.target), 0))}</h2>
              </div>
            </div>

            {goals.length === 0 ? (
              <div className="empty-goals">
                <div className="empty-goal-icon"><Target size={38} /></div>
                <h3>No savings goals yet</h3>
                <p>Create your first goal and start saving for something you love.</p>
                <button className="primary-btn" onClick={openGoalAdd}>
                  <Plus size={18} /> Create Your First Goal
                </button>
              </div>
            ) : (
              <div className="goals-grid">
                {goals.map((goal, index) => {
                  const percent = Math.min((goal.saved / goal.target) * 100, 100);
                  const remaining = Math.max(goal.target - goal.saved, 0);
                  const completed = goal.saved >= goal.target;
                  return (
                    <div className="goal-card" key={goal.id}>
                      <div className="goal-card-top">
                        <div className={`goal-symbol goal-color-${index % 5}`}>
                          <Target size={23} />
                        </div>
                        <div className="goal-actions">
                          <button className="icon-btn" onClick={() => openGoalEdit(goal)} title="Edit goal">
                            <Pencil size={17} />
                          </button>
                          <button className="icon-btn delete-btn" onClick={() => deleteGoal(goal.id)} title="Delete goal">
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                      <h3>{goal.name}</h3>
                      <p className="goal-target">Target: {money(goal.target)}</p>
                      <div className="goal-progress-label">
                        <strong>{money(goal.saved)}</strong>
                        <span>{Math.round(percent)}%</span>
                      </div>
                      <div className="progress-track large">
                        <div className={`progress-fill goal-fill-${index % 5}`}
                          style={{ width: `${percent}%` }} />
                      </div>
                      <div className="goal-bottom">
                        {completed ? (
                          <span className="goal-complete">🎉 Goal completed!</span>
                        ) : (
                          <>
                            <span>Remaining</span>
                            <strong>{money(remaining)}</strong>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <form className="modal" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>{editId ? "Edit Transaction" : "Add Transaction"}</h2>
                <p>Enter your transaction details</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>
            <label>Title</label>
            <input required value={form.title} placeholder="e.g. Grocery shopping"
              onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <label>Amount (₹)</label>
            <input required type="number" min="1" value={form.amount} placeholder="Enter amount"
              onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            <label>Transaction Type</label>
            <select value={form.type} onChange={(e) => setForm({
              ...form, type: e.target.value,
              category: e.target.value === "income" ? "Salary" : "Food"
            })}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <label>Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {(form.type === "income"
                ? ["Salary", "Business", "Investment", "Other"]
                : ["Food", "Shopping", "Transport", "Education", "Home", "Health", "Travel", "Other"]
              ).map((category) => <option key={category}>{category}</option>)}
            </select>
            <label>Date</label>
            <input required type="date" value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <button className="primary-btn modal-submit" type="submit" disabled={saving}>
              {saving ? "Saving..." : editId ? "Update Transaction" : "Save Transaction"}
            </button>
          </form>
        </div>
      )}

      {showGoalForm && (
        <div className="modal-overlay" onClick={() => setShowGoalForm(false)}>
          <form className="modal" onSubmit={saveGoal} onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>{goalEditId ? "Edit Savings Goal" : "Create Savings Goal"}</h2>
                <p>Every little step takes you closer.</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setShowGoalForm(false)}>
                <X />
              </button>
            </div>
            <label>Goal Name</label>
            <input required value={goalForm.name} placeholder="e.g. New Laptop"
              onChange={(e) => setGoalForm({ ...goalForm, name: e.target.value })} />
            <label>Target Amount (₹)</label>
            <input required type="number" min="1" value={goalForm.target} placeholder="e.g. 60000"
              onChange={(e) => setGoalForm({ ...goalForm, target: e.target.value })} />
            <label>Already Saved (₹)</label>
            <input required type="number" min="0" value={goalForm.saved} placeholder="e.g. 10000"
              onChange={(e) => setGoalForm({ ...goalForm, saved: e.target.value })} />
            <button className="primary-btn modal-submit" type="submit">
              {goalEditId ? "Update Goal" : "Create Goal"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function TransactionTable({ transactions, getIcon, openEdit, handleDelete, loading }) {
  if (loading) return <p className="empty-state">Loading transactions...</p>;
  if (!transactions.length) return <p className="empty-state">No transactions found. Add your first transaction!</p>;

  return (
    <div className="table-wrap">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Type</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t._id}>
              <td>
                <div className="transaction-name">
                  <div className={`transaction-icon ${t.type}`}>{getIcon(t.category)}</div>
                  <strong>{t.title}</strong>
                </div>
              </td>
              <td>{t.category}</td>
              <td>{new Date(t.date).toLocaleDateString("en-IN")}</td>
              <td className={t.type === "income" ? "income-text" : "expense-text"}>
                {t.type === "income" ? "+" : "-"}{money(t.amount)}
              </td>
              <td><span className={`type-pill ${t.type}`}>{t.type}</span></td>
              <td>
                <div className="action-buttons">
                  <button className="icon-btn" onClick={() => openEdit(t)} title="Edit">
                    <Pencil size={16} />
                  </button>
                  <button className="icon-btn delete-btn" onClick={() => handleDelete(t._id)} title="Delete">
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
