"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  LayoutDashboard,
  Wallet,
  Target,
  BookOpen,
  ChartNoAxesCombined,
  BrainCircuit,
  CircleHelp,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Sprout,
  X,
  Trash2,
  Pencil,
  Sun,
  Moon,
  ArrowRight,
} from "lucide-react";

// TRANSACTION TYPE
type Transaction = {
  id: number;
  name: string;
  description?: string;
  category: string;
  date: string;
  amount: number;
  type: "income" | "expense";
};

// GOAL TYPE
type Goal = {
  id: number;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate?: string;
};

// MONTHLY BUDGET TYPE
type Budget = {
  id: number;
  category: string;
  amount: number;
  month: string;
};

// TODAY'S DATE
const today = new Date().toISOString().slice(0, 10);

// CURRENT MONTH
const currentMonth = today.slice(0, 7);

// EXPENSE CATEGORIES
const expenseCategories = [
  "Food",
  "Transport",
  "Shopping",
  "Education",
  "Entertainment",
  "Bills",
  "Health",
  "Other expense",
];

// INITIAL SAMPLE TRANSACTIONS
const initialTransactions: Transaction[] = [
  {
    id: 1,
    name: "Monthly stipend",
    category: "Income",
    date: today,
    amount: 8000,
    type: "income",
  },
  {
    id: 2,
    name: "Groceries",
    category: "Food",
    date: today,
    amount: 850,
    type: "expense",
  },
  {
    id: 3,
    name: "Movie night",
    category: "Entertainment",
    date: today,
    amount: 450,
    type: "expense",
  },
];

// INITIAL SAMPLE GOALS
const initialGoals: Goal[] = [
  {
    id: 1,
    name: "Emergency Fund",
    targetAmount: 20000,
    savedAmount: 5000,
  },
];

// CURRENCY FORMATTER
const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);

// MAIN DASHBOARD
function Dashboard() {
  // TRANSACTION STATE
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem("money101-transactions");
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });

  // GOALS STATE
  const [goals, setGoals] = useState<Goal[]>(() => {
    try {
      const saved = localStorage.getItem("money101-goals");
      return saved ? JSON.parse(saved) : initialGoals;
    } catch {
      return initialGoals;
    }
  });

  // MONTHLY BUDGETS STATE
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    try {
      const saved = localStorage.getItem("money101-budgets");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // THEME STATE
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      return localStorage.getItem("money101-theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("money101-theme", isDarkMode ? "dark" : "light");
    } catch {
      // The dashboard still works if browser storage is unavailable.
    }
  }, [isDarkMode]);

  const [activeSection, setActiveSection] = useState(() => window.location.hash.slice(1) || "overview");

  useEffect(() => {
    const onHashChange = () => setActiveSection(window.location.hash.slice(1) || "overview");
    const syncTheme = (event: StorageEvent) => {
      if (event.key === "money101-theme") setIsDarkMode(event.newValue === "dark");
    };
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("storage", syncTheme);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  // SELECTED MONTH STATE
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  // TRANSACTION MODAL STATE
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // GOAL MODAL STATE
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null);

  // BUDGET MODAL STATE
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [editingBudgetId, setEditingBudgetId] = useState<number | null>(null);

  // BUDGET FORM STATES
  const [budgetCategory, setBudgetCategory] = useState("Food");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [budgetMonth, setBudgetMonth] = useState(currentMonth);

  // CONTRIBUTION MODAL STATE
  const [contributionGoalId, setContributionGoalId] = useState<number | null>(null);
  const [contributionAmount, setContributionAmount] = useState("");
  const [showMoneyExplainer, setShowMoneyExplainer] = useState(false);

  // TRANSACTION FORM STATES
  const [type, setType] = useState<"income" | "expense">("expense");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(today);

  // GOAL FORM STATES
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [savedAmount, setSavedAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");

  // SAVE TRANSACTIONS IN LOCAL STORAGE
  useEffect(() => {
    localStorage.setItem(
      "money101-transactions",
      JSON.stringify(transactions)
    );
  }, [transactions]);

  // SAVE GOALS IN LOCAL STORAGE
  useEffect(() => {
    localStorage.setItem(
      "money101-goals",
      JSON.stringify(goals)
    );
  }, [goals]);

  // SAVE BUDGETS IN LOCAL STORAGE
  useEffect(() => {
    localStorage.setItem(
      "money101-budgets",
      JSON.stringify(budgets)
    );
  }, [budgets]);

  // MONTH-WISE TRANSACTION FILTERING
  const monthlyTransactions = transactions.filter(
    (item) => item.date.startsWith(selectedMonth)
  );

  // BUDGETS FOR THE SELECTED MONTH
  const monthlyBudgets = budgets.filter(
    (budget) => budget.month === selectedMonth
  );

  // AUTOMATIC FINANCIAL CALCULATIONS
  const totalIncome = monthlyTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpenses = monthlyTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpenses;

  // EXPENSE CATEGORY BREAKDOWN
  const categoryExpenses = monthlyTransactions
    .filter((item) => item.type === "expense")
    .reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {});

  // SORT CATEGORIES FROM HIGHEST TO LOWEST SPENDING
  const categoryBreakdown = Object.entries(categoryExpenses)
    .sort((a, b) => b[1] - a[1]);

  // PREVIOUS MONTH CALCULATION
  const previousMonthDate = new Date(
    `${selectedMonth}-01T00:00:00`
  );

  previousMonthDate.setMonth(
    previousMonthDate.getMonth() - 1
  );

  const previousMonth =
    `${previousMonthDate.getFullYear()}-${String(
      previousMonthDate.getMonth() + 1
    ).padStart(2, "0")}`;

  // PREVIOUS MONTH TRANSACTIONS
  const previousMonthTransactions = transactions.filter(
    (item) => item.date.startsWith(previousMonth)
  );

  // PREVIOUS MONTH INCOME
  const previousIncome = previousMonthTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  // PREVIOUS MONTH EXPENSES
  const previousExpenses = previousMonthTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const previousBalance = previousIncome - previousExpenses;
  const balanceChange = previousBalance !== 0
    ? ((balance - previousBalance) / Math.abs(previousBalance)) * 100
    : null;

  // PERCENTAGE CHANGE
  const incomeChange =
    previousIncome > 0
      ? ((totalIncome - previousIncome) / previousIncome) * 100
      : null;

  const expenseChange =
    previousExpenses > 0
      ? ((totalExpenses - previousExpenses) / previousExpenses) * 100
      : null;

  // FINANCIAL INSIGHTS (derived from the selected month's transactions and budgets)
  const savingsRate =
    totalIncome > 0 ? (balance / totalIncome) * 100 : null;



  const budgetInsightStats = monthlyBudgets.reduce(
    (stats, budget) => {
      const spent = categoryExpenses[budget.category] || 0;
      const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

      return {
        totalBudget: stats.totalBudget + budget.amount,
        totalSpent: stats.totalSpent + spent,
        overBudgetCount: stats.overBudgetCount + (spent > budget.amount ? 1 : 0),
        fullyUsedCount: stats.fullyUsedCount + (percentage === 100 ? 1 : 0),
        nearLimitCount:
          stats.nearLimitCount +
          (percentage >= 80 && percentage < 100 ? 1 : 0),
      };
    },
    {
      totalBudget: 0,
      totalSpent: 0,
      overBudgetCount: 0,
      fullyUsedCount: 0,
      nearLimitCount: 0,
    }
  );

  // RESET TRANSACTION FORM
  function resetForm() {
    setName("");
    setDescription("");
    setAmount("");
    setCategory("Food");
    setDate(today);
    setType("expense");
    setEditingId(null);
  }

  // OPEN ADD TRANSACTION MODAL
  function openAddTransaction() {
    resetForm();
    setShowModal(true);
  }

  // ADD / UPDATE TRANSACTION
  function handleAddTransaction(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (
      !name.trim() ||
      !amount ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      return;
    }

    const updatedTransaction: Transaction = {
      id: editingId ?? Date.now(),
      name: name.trim(),
      description: description.trim() || undefined,
      category,
      date,
      amount: numericAmount,
      type,
    };

    // Build the next transaction list so budget warnings can be checked
    // immediately for both new and edited transactions.
    const updatedTransactions =
      editingId !== null
        ? transactions.map((item) =>
            item.id === editingId ? updatedTransaction : item
          )
        : [updatedTransaction, ...transactions];

    setTransactions(updatedTransactions);

    // Budgets can be exceeded, but notify the user when spending crosses
    // the 80% warning point or reaches/exceeds 100% of the category limit.
    if (type === "expense") {
      const transactionMonth = date.slice(0, 7);
      const matchingBudget = budgets.find(
        (budget) =>
          budget.category === category && budget.month === transactionMonth
      );

      if (matchingBudget) {
        const previousSpent = transactions
          .filter(
            (item) =>
              item.type === "expense" &&
              item.category === category &&
              item.date.startsWith(transactionMonth)
          )
          .reduce((sum, item) => sum + item.amount, 0);

        const updatedSpent = updatedTransactions
          .filter(
            (item) =>
              item.type === "expense" &&
              item.category === category &&
              item.date.startsWith(transactionMonth)
          )
          .reduce((sum, item) => sum + item.amount, 0);

        const previousPercentage =
          (previousSpent / matchingBudget.amount) * 100;
        const updatedPercentage =
          (updatedSpent / matchingBudget.amount) * 100;
        const crossedThresholds = [80, 100].filter(
          (threshold) =>
            previousPercentage < threshold &&
            updatedPercentage >= threshold
        );

        if (crossedThresholds.length > 0) {
          const warningMessages = crossedThresholds.map((threshold) =>
            threshold === 80
              ? `You've used 80% of your ${category} budget.`
              : `You've reached or exceeded your ${category} budget.`
          );
          window.alert(warningMessages.join("\n\n"));
        }
      }
    }

    resetForm();
    setShowModal(false);
  }

  // DELETE TRANSACTION
  function handleDeleteTransaction(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    setTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  // EDIT TRANSACTION
  function handleEditTransaction(item: Transaction) {
    setEditingId(item.id);
    setName(item.name);
    setDescription(item.description ?? "");
    setAmount(String(item.amount));
    setCategory(item.category);
    setDate(item.date);
    setType(item.type);
    setShowModal(true);
  }

  // FORMAT TRANSACTION DATE
  function formatDate(value: string) {
    return new Date(value + "T00:00:00").toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
      }
    );
  }

  // FORMAT SELECTED MONTH
  function formatMonth(value: string) {
    if (!value) return "";

    return new Date(value + "-01T00:00:00").toLocaleDateString(
      "en-IN",
      {
        month: "long",
        year: "numeric",
      }
    );
  }

  // RESET GOAL FORM
  function resetGoalForm() {
    setGoalName("");
    setTargetAmount("");
    setSavedAmount("");
    setTargetDate("");
    setEditingGoalId(null);
  }

  // RESET BUDGET FORM
  function resetBudgetForm() {
    setBudgetCategory("Food");
    setBudgetAmount("");
    setBudgetMonth(selectedMonth);
    setEditingBudgetId(null);
  }

  // OPEN ADD BUDGET MODAL
  function openAddBudget() {
    resetBudgetForm();
    setShowBudgetModal(true);
  }

  // ADD / UPDATE BUDGET
  function handleAddBudget(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const numericAmount = Number(budgetAmount);

    if (
      !budgetCategory ||
      !budgetMonth ||
      !budgetAmount ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      return;
    }

    // PREVENT DUPLICATE CATEGORY BUDGETS FOR THE SAME MONTH
    const duplicateBudget = budgets.some(
      (budget) =>
        budget.category === budgetCategory &&
        budget.month === budgetMonth &&
        budget.id !== editingBudgetId
    );

    if (duplicateBudget) {
      alert("A budget for this category already exists for this month.");
      return;
    }

    if (editingBudgetId !== null) {
      setBudgets((previous) =>
        previous.map((budget) =>
          budget.id === editingBudgetId
            ? {
                ...budget,
                category: budgetCategory,
                amount: numericAmount,
                month: budgetMonth,
              }
            : budget
        )
      );
    } else {
      const newBudget: Budget = {
        id: Date.now(),
        category: budgetCategory,
        amount: numericAmount,
        month: budgetMonth,
      };

      setBudgets((previous) => [...previous, newBudget]);
    }

    resetBudgetForm();
    setShowBudgetModal(false);
  }

  // EDIT BUDGET
  function handleEditBudget(budget: Budget) {
    setEditingBudgetId(budget.id);
    setBudgetCategory(budget.category);
    setBudgetAmount(String(budget.amount));
    setBudgetMonth(budget.month);
    setShowBudgetModal(true);
  }

  // DELETE BUDGET
  function handleDeleteBudget(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this budget?"
    );

    if (!confirmed) return;

    setBudgets((previous) =>
      previous.filter((budget) => budget.id !== id)
    );
  }

  // OPEN ADD GOAL MODAL
  function openAddGoal() {
    resetGoalForm();
    setShowGoalModal(true);
  }

  // OPEN EDIT GOAL MODAL
  function handleEditGoal(goal: Goal) {
    setEditingGoalId(goal.id);
    setGoalName(goal.name);
    setTargetAmount(String(goal.targetAmount));
    setSavedAmount(String(goal.savedAmount));
    setTargetDate(goal.targetDate || today);
    setShowGoalModal(true);
  }

  // ADD / UPDATE GOAL
  function handleAddGoal(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const target = Number(targetAmount);
    const saved = Number(savedAmount || 0);

    if (
      !goalName.trim() ||
      !targetAmount ||
      !targetDate ||
      !Number.isFinite(target) ||
      !Number.isFinite(saved) ||
      target <= 0 ||
      saved < 0 ||
      saved > target
    ) {
      return;
    }

    if (editingGoalId !== null) {
      setGoals((previous) =>
        previous.map((goal) =>
          goal.id === editingGoalId
            ? {
                ...goal,
                name: goalName.trim(),
                targetAmount: target,
                savedAmount: saved,
                targetDate: targetDate,
              }
            : goal
        )
      );
    } else {
      const newGoal: Goal = {
        id: Date.now(),
        name: goalName.trim(),
        targetAmount: target,
        savedAmount: saved,
        targetDate: targetDate,
      };

      setGoals((previous) => [...previous, newGoal]);
    }

    resetGoalForm();
    setShowGoalModal(false);
  }

  // DELETE GOAL
  function handleDeleteGoal(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this goal?"
    );

    if (!confirmed) return;

    setGoals((previous) =>
      previous.filter((goal) => goal.id !== id)
    );
  }

  // OPEN CONTRIBUTION MODAL
  function openContributionModal(id: number) {
    setContributionGoalId(id);
    setContributionAmount("");
  }

  // ADD MONEY TO GOAL
  function handleAddContribution(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const contribution = Number(contributionAmount);

    if (
      !Number.isFinite(contribution) ||
      contribution <= 0 ||
      contributionGoalId === null
    ) {
      return;
    }

    setGoals((previous) =>
      previous.map((goal) =>
        goal.id === contributionGoalId
          ? {
              ...goal,
              savedAmount: Math.min(
                goal.savedAmount + contribution,
                goal.targetAmount
              ),
            }
          : goal
      )
    );

    setContributionGoalId(null);
    setContributionAmount("");
  }

  // Presentation-only data for the spending chart and navigation.
  const categoryPalette: Record<string, string> = {
    Food: "#ffbc83", Transport: "#a5d6bd", Shopping: "#d9c4f5",
    Education: "#e3f17e", Entertainment: "#f6db7b", Bills: "#a8c9df",
    Health: "#f6bcd2", "Other expense": "#b8c5aa",
  };
  const categoryColor = (category: string) => categoryPalette[category] ?? "#b8c5aa";
  const expenseSegments = categoryBreakdown.map(([category, value], index) => {
    const previous = categoryBreakdown.slice(0, index).reduce((sum, [, amount]) => sum + amount, 0);
    const start = totalExpenses > 0 ? (previous / totalExpenses) * 100 : 0;
    const end = totalExpenses > 0 ? ((previous + value) / totalExpenses) * 100 : 0;
    return `${categoryColor(category)} ${start}% ${end}%`;
  });
  const spentShare = totalIncome > 0 ? (totalExpenses / totalIncome) * 100 : null;

  const navigation = [
    { id: "overview", title: "Overview", icon: LayoutDashboard },
    { id: "transactions", title: "My Money", icon: Wallet },
    { id: "breakdown", title: "Spending breakdown", icon: ChartNoAxesCombined },
    { id: "budgets", title: "My Budgets", icon: ChartNoAxesCombined },
    { id: "goals", title: "My Goals", icon: Target },
    { id: "financial-insights", title: "Financial Insights", icon: CircleHelp },
  ];

  return (
    <div className={`m101-dashboard ${isDarkMode ? "money101-dark" : ""}`} data-theme={isDarkMode ? "dark" : "light"}>
      <style>{`
        .m101-dashboard {
          --dash-bg: #faf7ef; --dash-surface: #fffefa; --dash-ink: #263528;
          --dash-muted: #626e60; --dash-line: #dedcd0; --dash-accent: #315c43;
          --dash-soft: #eaf3e9; --dash-track: #f0efe5; --dash-hover: #ddebd5;
          --dash-warning-bg: #ffead8; --dash-out: #a65b32;
          --dash-button: #263528; --dash-button-ink: #fffefa; --dash-button-hover: #3b5941;
          --dash-shadow: #263528;
          background: var(--dash-bg); color: var(--dash-ink); min-height: 100vh;
          color-scheme: light; font-family: Inter, ui-sans-serif, system-ui, sans-serif;
        }
        .m101-dashboard[data-theme="dark"] {
          --dash-bg: #17261f; --dash-surface: #24382d; --dash-ink: #f4f3e9;
          --dash-muted: #c3cdbf; --dash-line: #4b5f50; --dash-accent: #bde2c1;
          --dash-soft: #324d3b; --dash-track: #304335; --dash-hover: #3b5941;
          --dash-warning-bg: #4c382b; --dash-out: #ffbb91;
          --dash-button: #c6e9d5; --dash-button-ink: #20392d; --dash-button-hover: #a8d9b9;
          --dash-shadow: #0e1c14; color-scheme: dark;
        }
        .m101-dashboard :is(a,button,input,select,textarea):focus-visible { outline: 3px solid #d99450; outline-offset: 3px; }
        .m101-dashboard a { text-decoration: none; }
        .m101-dashboard button { cursor: pointer; }
        .m101-dashboard button:disabled { cursor: not-allowed; }
        .m101-dashboard input::placeholder,.m101-dashboard textarea::placeholder { color: var(--dash-muted); opacity: .75; }
        .m101-dashboard [id] { scroll-margin-top: 22px; }
        .dash-layout { display: flex; align-items: flex-start; min-height: 100vh; }
        .dash-sidebar { position: sticky; top: 0; width: 236px; height: 100vh; flex: 0 0 236px; align-self: flex-start; overflow-y: auto; display: flex; flex-direction: column; padding: 27px 17px 18px; background: var(--dash-surface); border-right: 1px solid var(--dash-line); }
        .dash-logo { font-size: 26px; font-weight: 950; letter-spacing: -1.7px; line-height: 1; color: var(--dash-accent); white-space: nowrap; }
        .dash-logo span { color: #de9256; }
        .dash-sidebar .dash-logo { margin: 3px 10px 36px; }
        .dash-nav-label { font-size: 11px; color: var(--dash-muted); letter-spacing: 1.2px; font-weight: 850; margin: 0 10px 9px; text-transform: uppercase; }
        .dash-nav { display: flex; flex-direction: column; gap: 5px; }
        .dash-nav a,.dash-nav .dash-coming { display: flex; align-items: center; gap: 10px; min-height: 43px; color: var(--dash-muted); border: 1px solid transparent; border-radius: 10px; padding: 9px 10px; font-size: 13px; font-weight: 700; line-height: 1.35; }
        .dash-nav a:hover { background: var(--dash-soft); color: var(--dash-accent); }
        .dash-nav a[aria-current] { background: var(--dash-soft); color: var(--dash-accent); font-weight: 850; border-color: var(--dash-line); }
        .dash-nav-icon { flex: 0 0 auto; }
        .dash-nav .dash-coming { color: var(--dash-muted); font-size: 12px; }
        .dash-nav .dash-coming small { margin-left: auto; font-weight: 650; font-size: 10px; }
        .dash-learning-nav { border-top: 1px solid var(--dash-line); margin-top: 22px; padding-top: 18px; }
        .dash-sidebar-note { margin-top: auto; padding: 15px; color: #263528; background: #ded3fa; border: 1px solid #263528; border-radius: 13px; box-shadow: 0 3px 0 #263528; display: block; }
        .dash-sidebar-note > span { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
        .dash-sidebar-note h3 { font-size: 17px; font-weight: 950; letter-spacing: -.04em; line-height: 1.15; }
        .dash-sidebar-note p { font-size: 12px; color: #455447; line-height: 1.6; margin-top: 8px; }
        .dash-sidebar-note:hover h3 { text-decoration: underline; text-underline-offset: 3px; }
        .dash-main { min-width: 0; width: 100%; flex: 1; max-width: 1220px; padding: 31px 32px 28px; margin: 0 auto; }
        .dash-mobile-nav,.dash-mobile-brand { display: none; }
        .dash-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 18px; margin-bottom: 29px; }
        .dash-header-date { color: var(--dash-muted); font-size: 12px; font-weight: 750; margin-bottom: 9px; }
        .dash-header h1 { font-size: clamp(36px,4.3vw,61px); font-weight: 950; line-height: .99; letter-spacing: -.065em; }
        .dash-header h1 em { font: italic 700 0.78em/1.1 Georgia,serif; color: var(--dash-accent); letter-spacing: -.055em; }
        .dash-header-actions { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; justify-content: flex-end; }
        .dash-primary,.dash-small-action { display: inline-flex; justify-content: center; align-items: center; gap: 7px; background: var(--dash-button); color: var(--dash-button-ink); border: 1px solid var(--dash-button); border-radius: 11px; padding: 12px 15px; font-size: 13px; font-weight: 850; box-shadow: 0 3px 0 var(--dash-shadow); white-space: nowrap; }
        .dash-primary:hover,.dash-small-action:hover { background: var(--dash-button-hover); }
        .dash-small-action { background: var(--dash-soft); color: var(--dash-accent); border: 1px solid var(--dash-line); box-shadow: none; padding: 9px 12px; }
        .dash-small-action:hover { background: var(--dash-hover); }
        .dash-theme { display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid var(--dash-line); background: var(--dash-surface); color: var(--dash-ink); border-radius: 50%; }
        .dash-theme:hover { background: var(--dash-soft); }
        .dash-overview-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 11px; margin-bottom: 13px; }
        .dash-overview-heading h2 { font-size: 21px; font-weight: 900; letter-spacing: -.04em; }
        .dash-month { display: flex; align-items: center; gap: 5px; border: 1px solid var(--dash-line); background: var(--dash-surface); color: var(--dash-accent); border-radius: 10px; padding: 8px 11px; font-size: 13px; font-weight: 750; }
        .dash-month input { border: 0; background: transparent; color: var(--dash-accent); min-width: 0; }
        .dash-summary { display: grid; grid-template-columns: minmax(0,1.65fr) minmax(200px,1fr); gap: 14px; }
        .dash-balance-card { display: flex; flex-direction: column; justify-content: space-between; min-height: 247px; position: relative; overflow: hidden; color: #263528; background: #e3f17e; border: 2px solid #263528; border-radius: 23px; padding: 24px; box-shadow: 0 4px 0 #263528; }
        .dash-balance-card .dash-balance-top { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; position: relative; z-index: 1; }
        .dash-balance-top button { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; color: #263528; }
        .dash-balance-top button:hover { background: #d1e35c; }
        .dash-balance-value { position: relative; z-index: 1; font-size: clamp(32px, 4.25vw, 59px); letter-spacing: -.065em; font-weight: 950; line-height: 1.12; margin: 8px 0 6px; overflow-wrap: anywhere; max-width: 100%; font-variant-numeric: tabular-nums; }
        .dash-balance-note { font-size: 12px; color: #43543a; font-weight: 650; position: relative; z-index: 1; }
        .dash-balance-art { position: absolute; top: 14px; right: 19px; display: grid; place-items: center; width: 59px; height: 59px; background: #ffbd72; border: 2px solid #263528; box-shadow: 3px 3px 0 #263528,inset 0 0 0 4px #ffe4a5; border-radius: 50%; font: 800 39px/1 Georgia,serif; transform: rotate(-13deg); }
        .dash-balance-details { margin-top: 22px; z-index: 1; }
        .dash-income-meter { margin-top: 13px; }
        .dash-income-meter label { display: flex; justify-content: space-between; gap: 11px; font-size: 11px; font-weight: 750; }
        .dash-income-track { height: 10px; margin-top: 6px; border-radius: 10px; background: #f6f9d9; border: 1px solid #5e704b; overflow: hidden; }
        .dash-income-track span { display: block; height: 100%; background: #527952; }
        .dash-flow-stack { display: grid; gap: 12px; }
        .dash-flow-card { color: #263528; border: 1.5px solid #263528; box-shadow: 0 3px 0 #263528; border-radius: 18px; padding: 14px 17px; display: flex; flex-direction: column; justify-content: center; min-width: 0; }
        .dash-flow-card.in { background: #c6e9d5; }
        .dash-flow-card.out { background: #ffd4bc; }
        .dash-flow-label { display: flex; align-items: center; justify-content: space-between; gap: 5px; font-size: 13px; font-weight: 850; }
        .dash-flow-label span { display: grid; place-items: center; padding: 6px; border-radius: 9px; border: 1px solid #263528; background: #fffefa; }
        .dash-flow-card strong { font-size: clamp(23px,2.8vw,33px); font-weight: 950; letter-spacing: -.045em; line-height: 1.15; margin-top: 4px; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
        .dash-flow-card p { font-size: 11px; line-height: 1.5; color: #455447; margin-top: 4px; }
        .dash-panel { min-width: 0; border: 1px solid var(--dash-line); border-radius: 20px; background: var(--dash-surface); padding: 21px; }
        .dash-workbench { display: grid; grid-template-columns: minmax(0,1.45fr) minmax(255px,1fr); align-items: start; gap: 15px; margin-top: 28px; }
        .dash-section-head { display: flex; align-items: start; justify-content: space-between; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
        .dash-section-title { font-size: 23px; line-height: 1.16; font-weight: 950; letter-spacing: -.045em; }
        .dash-transaction-list { max-height: 390px; overflow-y: auto; scrollbar-width: thin; padding: 2px 2px 1px; }
        .dash-transaction-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; min-height: 72px; border-bottom: 1px dashed var(--dash-line); padding: 12px 0; }
        .dash-transaction-row:last-child { border: 0; }
        .dash-transaction-label { display: flex; min-width: 0; align-items: center; gap: 10px; flex: 1; }
        .dash-transaction-label > div:first-child { flex: 0 0 auto; padding: 9px; }
        .dash-transaction-actions { display: flex; flex-shrink: 0; justify-content: flex-end; align-items: center; gap: 4px; }
        .dash-transaction-actions > p { font-variant-numeric: tabular-nums; font-size: 14px; white-space: nowrap; }
        .dash-breakdown { display: flex; flex-direction: column; align-items: stretch; gap: 13px; }
        .dash-donut { width: 148px; aspect-ratio: 1; margin: 1px auto; border-radius: 50%; padding: 20px; display: grid; place-items: center; }
        .dash-donut > div { display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; width: 100%; height: 100%; border-radius: 50%; background: var(--dash-surface); padding: 6px; overflow: hidden; }
        .dash-donut > div span { color: var(--dash-muted); font-size: 10px; font-weight: 650; }
        .dash-donut > div strong { font-size: 16px; font-weight: 950; letter-spacing: -.035em; line-height: 1.2; max-width: 100%; overflow-wrap: anywhere; }
        .dash-category-list { display: flex; flex-direction: column; gap: 6px; margin-top: 3px; }
        .dash-category { display: grid; grid-template-columns: 11px minmax(0,1fr) auto; gap: 7px; align-items: center; font-size: 12px; }
        .dash-category-dot { width: 10px; height: 10px; border: 1px solid #263528; border-radius: 3px; }
        .dash-category-name { font-weight: 700; overflow-wrap: anywhere; }
        .dash-category-amount { text-align: right; font-weight: 850; white-space: nowrap; }
        .dash-category-track { grid-column: 2 / 4; border-radius: 5px; background: var(--dash-track); height: 5px; overflow: hidden; margin-bottom: 5px; }
        .dash-category-track i { height: 100%; display: block; border-radius: 5px; }
        .dash-block { margin-top: 23px; }
        .dash-insight-grid { display: grid; grid-template-columns: minmax(0,1.2fr) minmax(0,1fr); gap: 15px; align-items: stretch; }
        .dash-add-envelope { display: flex; justify-content: center; align-items: center; gap: 7px; border: 1px dashed var(--dash-line); border-radius: 12px; background: var(--dash-soft); color: var(--dash-accent); font-size: 13px; font-weight: 800; padding: 12px; width: 100%; margin: 0 0 15px; }
        .dash-add-envelope:hover { background: var(--dash-hover); }
        .dash-goal-card,.dash-budget-card { min-width: 0; border: 1px solid var(--dash-line); border-radius: 15px; background: var(--dash-bg); padding: 19px; }
        .dash-goal-card { border-top: 5px solid #c6e9d5; }
        .dash-budget-card { border-top: 4px solid #f8e59a; }
        .dash-learning-card { display: flex; flex-direction: column; align-items: start; border: 1.5px solid #263528; background: #ded3fa; color: #263528; border-radius: 19px; padding: 23px; box-shadow: 0 3px 0 #263528; }
        .dash-learning-card h2 { font-size: 25px; font-weight: 950; line-height: 1.13; letter-spacing: -.045em; }
        .dash-learning-card p { font-size: 14px; color: #455447; line-height: 1.65; margin-top: 12px; }
        .dash-learning-card .dash-lesson-button { margin-top: auto; padding-top: 17px; color: #263528; font-size: 13px; font-weight: 850; display: inline-flex; align-items: center; gap: 6px; }
        .dash-learning-card .dash-lesson-button:hover { text-decoration: underline; }
        .dash-money-lab { background: var(--dash-surface); border: 1px dashed var(--dash-line); border-radius: 14px; padding: 18px 20px; margin-top: 16px; display: flex; align-items: center; gap: 12px; color: var(--dash-muted); }
        .dash-money-lab:hover { border-color: var(--dash-accent); }
        .dash-money-lab h3 { color: var(--dash-ink); font-weight: 850; font-size: 14px; }
        .dash-money-lab p { font-size: 12px; line-height: 1.5; margin-top: 3px; }
        .dash-footer { margin-top: 25px; padding: 20px 0 0; border-top: 1px solid var(--dash-line); display: flex; gap: 10px; justify-content: space-between; color: var(--dash-muted); font-size: 12px; align-items: center; flex-wrap: wrap; }
        .dash-footer a { display: inline-flex; align-items: center; gap: 7px; font-weight: 800; color: var(--dash-accent); }
        @media (max-width: 1100px) {
          .dash-sidebar { width: 205px; flex-basis: 205px; padding-inline: 12px; }
          .dash-main { padding: 26px 22px; }
          .dash-workbench { grid-template-columns: minmax(0,1.35fr) minmax(220px,1fr); }
          .dash-panel { padding: 17px; }
          .dash-transaction-row { align-items: flex-start; }
          .dash-transaction-actions { flex-wrap: wrap; max-width: 103px; }
          .dash-transaction-actions > p { width: 100%; text-align: right; }
        }
        @media (max-width: 930px) {
          .dash-sidebar { display: none; }
          .dash-mobile-brand { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
          .dash-mobile-nav { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 23px; }
          .dash-mobile-nav a { font-size: 12px; font-weight: 750; padding: 8px 10px; border-radius: 9px; border: 1px solid var(--dash-line); background: var(--dash-surface); color: var(--dash-muted); }
          .dash-mobile-nav a[aria-current] { color: var(--dash-accent); background: var(--dash-soft); }
          .dash-mobile-nav a:last-child { color: #263528; background: #ded3fa; border-color: #263528; }
          .dash-transaction-actions { max-width: none; flex-wrap: nowrap; }
          .dash-transaction-actions > p { width: auto; }
        }
        @media (max-width: 650px) {
          .dash-main { padding: 19px 15px 24px; }
          .dash-header { align-items: start; flex-direction: column; gap: 13px; margin-bottom: 18px; }
          .dash-header h1 { font-size: 39px; }
          .dash-header-actions { justify-content: start; width: 100%; }
          .dash-header-actions .dash-theme { display: none; }
          .dash-workbench,.dash-summary,.dash-insight-grid { grid-template-columns: 1fr; }
          .dash-summary { gap: 12px; }
          .dash-balance-card { min-height: 220px; padding: 19px; }
          .dash-flow-stack { grid-template-columns: repeat(2,minmax(0,1fr)); }
          .dash-flow-card { padding: 13px 10px; }
          .dash-flow-label { font-size: 12px; }
          .dash-flow-label span { padding: 4px; }
          .dash-flow-label span svg { width: 16px; height: 16px; }
          .dash-flow-card strong { font-size: 24px; }
          .dash-workbench { margin-top: 22px; gap: 12px; }
          .dash-section-title { font-size: 22px; }
          .dash-transaction-actions { flex-wrap: wrap; max-width: 105px; }
          .dash-transaction-actions > p { width: 100%; text-align: right; }
          .dash-transaction-list { max-height: 480px; }
          .dash-transaction-label { gap: 7px; }
          .dash-mobile-brand .dash-theme { display: grid; }
          .dash-money-lab { align-items: flex-start; }
          .dash-panel { padding: 15px; }
          .dash-goal-card,.dash-budget-card { padding: 15px; }
        }
        @media (min-width: 651px) { .dash-mobile-brand .dash-theme { display: none; } }
        @media (prefers-reduced-motion: reduce) {
          .m101-dashboard *,.m101-dashboard *::before,.m101-dashboard *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
        }
      `}</style>
      <div className="dash-layout">
        <aside className="dash-sidebar" aria-label="Dashboard sidebar">
          <a href="/" className="dash-logo">money<span>101.</span></a>
          <p className="dash-nav-label">My notebook</p>
          <nav aria-label="Dashboard navigation" className="dash-nav">
            {navigation.map(({id, title, icon: Icon}) => (
              <a key={id} href={`#${id}`} aria-current={activeSection === id ? "location" : undefined} onClick={() => setActiveSection(id)}>
                <Icon size={19} className="dash-nav-icon" /> {title}
              </a>
            ))}
          </nav>
          <div className="dash-learning-nav">
            <p className="dash-nav-label">Learn & explore</p>
            <nav aria-label="Learning navigation" className="dash-nav">
              <a href="/learn"><BookOpen size={19} className="dash-nav-icon"/> Learn <ArrowUpRight size={15} className="ml-auto shrink-0"/></a>
              <a href="/money-lab"><BrainCircuit size={19} className="dash-nav-icon" /> Money Lab <ArrowUpRight size={15} className="ml-auto shrink-0"/></a>
            </nav>
          </div>
          <a href="/learn" className="dash-sidebar-note">
            <span><BookOpen size={23}/><span aria-hidden="true" className="text-2xl leading-none">✦</span></span>
            <h3>Money school.<br/>Minus the boring.</h3>
            <p>A little learning goes a long way.</p>
          </a>
        </aside>
        <main className="dash-main">
          <div className="dash-mobile-brand">
            <a href="/" className="dash-logo">money<span>101.</span></a>
            <button type="button" className="dash-theme" onClick={() => setIsDarkMode((current) => !current)} aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}>
              {isDarkMode ? <Sun size={19}/> : <Moon size={19}/>}
            </button>
          </div>
          <header className="dash-header">
            <div>
              <p className="dash-header-date">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
              <h1>My money <em>daybook.</em></h1>
            </div>
            <div className="dash-header-actions">
              <button type="button" className="dash-theme" onClick={() => setIsDarkMode((current) => !current)} aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"} title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}>
                {isDarkMode ? <Sun size={19}/> : <Moon size={19}/>}
              </button>
              <button type="button" className="dash-primary" onClick={openAddTransaction}><Plus size={18}/> Add transaction</button>
            </div>
          </header>
          <nav className="dash-mobile-nav" aria-label="Quick navigation">
            {navigation.map(({id, title}) => <a key={id} href={`#${id}`} onClick={() => setActiveSection(id)} aria-current={activeSection === id ? "location" : undefined}>{title}</a>)}
            <a href="/learn">Learn ↗</a>
            <a href="/money-lab">Money Lab ↗</a>
          </nav>

          <section id="overview">
            <div className="dash-overview-heading">
              <h2>Your financial snapshot</h2>
              <label className="dash-month">
                <span className="sr-only">Choose month</span>
                <input type="month" value={selectedMonth} max={currentMonth} onChange={(e) => { if (e.target.value) setSelectedMonth(e.target.value); }} aria-label="Choose dashboard month" />
              </label>
            </div>
            <div className="dash-summary">
              <div className="dash-balance-card">
                <div>
                  <div className="dash-balance-top">Left this month <button type="button" onClick={() => setShowMoneyExplainer(true)} aria-label="What does left this month mean?"><CircleHelp size={17}/></button></div>
                  <div className="dash-balance-art" aria-hidden="true">₹</div>
                  <h3 className="dash-balance-value">{formatMoney(balance)}</h3>
                  <p className="dash-balance-note">Income minus expenses · {formatMonth(selectedMonth)}</p>
                </div>
                <div className="dash-balance-details">
                  <p className="text-sm font-extrabold">Savings rate: {savingsRate !== null ? `${savingsRate.toFixed(1)}%` : "Add income to calculate"}</p>
                  {balanceChange !== null && <p className="dash-balance-note mt-1">{balanceChange >= 0 ? "+" : "−"}{Math.abs(balanceChange).toFixed(1)}% vs {formatMonth(previousMonth)}</p>}
                  {spentShare !== null && <div className="dash-income-meter">
                    <label><span>Recorded income spent</span><strong>{spentShare.toFixed(1)}%</strong></label>
                    <div className="dash-income-track" role="progressbar" aria-label="Recorded income spent" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(Math.round(spentShare),100)} aria-valuetext={`${spentShare.toFixed(1)} percent of recorded income`}><span style={{width: `${Math.min(Math.max(spentShare,0),100)}%`}}/></div>
                  </div>}
                </div>
              </div>
              <div className="dash-flow-stack">
                <div className="dash-flow-card in">
                  <div className="dash-flow-label">Income <span aria-hidden="true"><ArrowDownRight size={19}/></span></div>
                  <strong>{formatMoney(totalIncome)}</strong>
                  <p>{incomeChange !== null ? `${incomeChange >= 0 ? "+" : "−"}${Math.abs(incomeChange).toFixed(1)}% vs ${formatMonth(previousMonth)}` : "No previous-month comparison"}</p>
                </div>
                <div className="dash-flow-card out">
                  <div className="dash-flow-label">Expenses <span aria-hidden="true"><ArrowUpRight size={19}/></span></div>
                  <strong>{formatMoney(totalExpenses)}</strong>
                  <p>{expenseChange !== null ? `${expenseChange >= 0 ? "+" : "−"}${Math.abs(expenseChange).toFixed(1)}% vs ${formatMonth(previousMonth)}` : "No previous-month comparison"}</p>
                </div>
              </div>
            </div>
            <div className="mt-4 text-xs text-[color:var(--dash-muted)]">Your recorded monthly cash flow, not your total bank balance.</div>
            {(() => {
              const attentionBudget = monthlyBudgets
                .map((budget) => {
                  const spent = categoryExpenses[budget.category] || 0;
                  return { ...budget, spent, percentage: budget.amount > 0 ? (spent / budget.amount) * 100 : 0 };
                })
                .filter((budget) => budget.percentage >= 80)
                .sort((a, b) => b.percentage - a.percentage)[0];
              return attentionBudget ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[color:var(--dash-out)] bg-[var(--dash-warning-bg)] p-4">
                  <div>
                    <p className="text-sm font-bold text-[color:var(--dash-out)]">Needs attention · {attentionBudget.category} budget</p>
                    <p className="mt-1 text-sm text-[color:var(--dash-muted)]">{formatMoney(attentionBudget.spent)} of {formatMoney(attentionBudget.amount)} used ({Math.round(attentionBudget.percentage)}%).</p>
                  </div>
                  <a href="/learn" className="rounded-xl bg-[var(--dash-button)] px-4 py-2 text-sm font-semibold text-[color:var(--dash-button-ink)] hover:bg-[var(--dash-button-hover)]">How budgets work</a>
                </div>
              ) : null;
            })()}

          </section>

          <div className="dash-workbench">
          {/* RECENT TRANSACTIONS */}
          <section id="transactions" className="dash-panel dash-ledger">
            <div className="dash-section-head">
              <div>
                <h2 className="dash-section-title">My Money</h2>
                <p className="mt-1 text-sm text-[color:var(--dash-muted)]">
                  Transactions for {formatMonth(selectedMonth)}.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">

                {/* ADD TRANSACTION BUTTON */}
                <button
                  onClick={openAddTransaction}
                  className="dash-small-action"
                >
                  <Plus size={15} className="mr-1 inline" />
                  Add transaction
                </button>
              </div>
            </div>

            <div className="dash-transaction-list">
              {monthlyTransactions.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="mb-3 text-4xl">🌱</div>
                  <p className="font-semibold">No transactions for this month.</p>
                  <p className="mt-2 text-sm text-[color:var(--dash-muted)]">
                    Try selecting another month or add a transaction.
                  </p>
                </div>
              ) : (
                monthlyTransactions
                  .slice()
                  .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="dash-transaction-row group"
                    >
                      <div className="dash-transaction-label">
                        <div
                          className={`rounded-xl p-3 ${
                            item.type === "income"
                              ? "bg-[var(--dash-soft)] text-[color:var(--dash-accent)]"
                              : "bg-[var(--dash-warning-bg)] text-[color:var(--dash-out)]"
                          }`}
                        >
                          {item.type === "income"
                            ? <ArrowDownRight size={20} />
                            : <ArrowUpRight size={20} />}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-bold">{item.name}</p>
                          <p className="text-[13px] text-[color:var(--dash-muted)]">
                            {item.description ? `${item.description} · ` : ""}{item.category !== item.name ? `${item.category} · ` : ""}{formatDate(item.date)}
                          </p>
                        </div>
                      </div>

                      <div className="dash-transaction-actions">
                        <p
                          className={`font-bold ${
                            item.type === "income"
                              ? "text-[color:var(--dash-accent)]"
                              : "text-[color:var(--dash-out)]"
                          }`}
                        >
                          {item.type === "income" ? "+" : "-"}
                          {formatMoney(item.amount)}
                        </p>

                        <button
                          onClick={() => handleEditTransaction(item)}
                          aria-label={`Edit ${item.name}`}
                          className="rounded-lg p-1.5 text-[color:var(--dash-muted)] opacity-100 transition hover:bg-[var(--dash-soft)] hover:text-[color:var(--dash-accent)]"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDeleteTransaction(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="rounded-lg p-1.5 text-[color:var(--dash-muted)] opacity-100 transition hover:bg-[var(--dash-warning-bg)] hover:text-[color:var(--dash-out)]"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </section>

          <section id="breakdown" className="dash-panel dash-breakdown">
            <div>
              <h2 className="dash-section-title">Where it went.</h2>
              <p className="mt-1 text-sm text-[color:var(--dash-muted)]">Spending by category · {formatMonth(selectedMonth)}</p>
            </div>
            {categoryBreakdown.length > 0 && totalExpenses > 0 ? <>
              <div className="dash-donut" role="img" aria-label={`Total expenses ${formatMoney(totalExpenses)}. See category amounts below.`} style={{background: `conic-gradient(${expenseSegments.join(", ")})`}}>
                <div><span>Total spent</span><strong>{formatMoney(totalExpenses)}</strong></div>
              </div>
              <div className="dash-category-list">
                {categoryBreakdown.map(([category, amount]) => {
                  const percentage = (amount / totalExpenses) * 100;
                  return <div className="dash-category" key={category}>
                    <span className="dash-category-dot" style={{background: categoryColor(category)}} aria-hidden="true"/>
                    <span className="dash-category-name">{category} <small className="text-[color:var(--dash-muted)]">{percentage.toFixed(1)}%</small></span>
                    <span className="dash-category-amount">{formatMoney(amount)}</span>
                    <div className="dash-category-track" aria-hidden="true"><i style={{width: `${percentage}%`,background: categoryColor(category)}}/></div>
                  </div>;
                })}
              </div>
            </> : <div className="rounded-2xl border border-dashed border-[color:var(--dash-line)] py-9 text-center">
              <ChartNoAxesCombined size={30} className="mx-auto mb-3 text-[color:var(--dash-accent)]"/>
              <h3 className="font-extrabold">No expenses recorded yet.</h3>
              <p className="mt-2 px-3 text-sm text-[color:var(--dash-muted)]">Add an expense to see your category breakdown.</p>
              <button type="button" onClick={openAddTransaction} className="dash-small-action mt-4"><Plus size={16}/> Add transaction</button>
            </div>}
          </section>
          </div>
          {/* MONTHLY CATEGORY BUDGETS */}
          <section
            id="budgets"
            className="dash-panel dash-block"
          >
            <div className="dash-section-head">
              <div>
                <p className="text-sm text-[color:var(--dash-muted)]">
                  Plan your spending ahead
                </p>
                <h2 className="dash-section-title">
                  My Budgets
                </h2>
                <p className="mt-2 text-sm text-[color:var(--dash-muted)]">
                  Set spending limits for different categories in {formatMonth(selectedMonth)}.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddBudget}
                className="dash-small-action"
              >
                <Plus size={16} />
                Add budget
              </button>
            </div>

            {monthlyBudgets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[color:var(--dash-line)] bg-[var(--dash-soft)] py-10 text-center">
                <div className="mb-3 text-4xl">🌿</div>
                <p className="font-semibold">
                  No budgets set for this month.
                </p>
                <p className="mt-2 text-sm text-[color:var(--dash-muted)]">
                  Create a category budget to start planning your spending.
                </p>
                <button
                  type="button"
                  onClick={openAddBudget}
                  className="mt-5 rounded-xl bg-[var(--dash-button)] px-5 py-3 text-sm font-semibold text-[color:var(--dash-button-ink)] transition hover:bg-[var(--dash-button-hover)]"
                >
                  Add budget
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {monthlyBudgets.map((budget) => {
                  // Only expense transactions from this category and month
                  // contribute to the budget's actual spending.
                  const spent = monthlyTransactions
                    .filter(
                      (item) =>
                        item.type === "expense" &&
                        item.category === budget.category
                    )
                    .reduce((sum, item) => sum + item.amount, 0);

                  const remaining = budget.amount - spent;
                  const percentage = (spent / budget.amount) * 100;
                  const progress = Math.min(percentage, 100);
                  const isOverBudget = spent > budget.amount;
                  const isAtLimit = spent === budget.amount;
                  const hasReachedWarning = percentage >= 80;

                  const statusLabel = isOverBudget
                    ? "Budget exceeded"
                    : isAtLimit
                      ? "Fully used"
                      : hasReachedWarning
                        ? "Approaching limit"
                        : "Within budget";

                  const statusClass = isOverBudget || isAtLimit
                    ? "bg-[var(--dash-warning-bg)] text-[color:var(--dash-out)]"
                    : hasReachedWarning
                      ? "bg-[var(--dash-warning-bg)] text-[color:var(--dash-out)]"
                      : "bg-[var(--dash-soft)] text-[color:var(--dash-accent)]";

                  const progressClass = isOverBudget || isAtLimit
                    ? "bg-[#bd8052]"
                    : hasReachedWarning
                      ? "bg-[#d18a60]"
                      : "bg-[#77ae83]";

                  return (
                    <div
                      key={budget.id}
                      className="dash-budget-card"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[13px] font-medium uppercase tracking-wide text-[color:var(--dash-muted)]">
                            Category
                          </p>
                          <h3 className="mt-1 text-lg font-bold">
                            {budget.category}
                          </h3>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEditBudget(budget)}
                            aria-label={`Edit ${budget.category} budget`}
                            className="rounded-lg p-2 text-[color:var(--dash-muted)] transition hover:bg-[var(--dash-soft)] hover:text-[color:var(--dash-accent)]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteBudget(budget.id)}
                            aria-label={`Delete ${budget.category} budget`}
                            className="rounded-lg p-2 text-[color:var(--dash-muted)] transition hover:bg-[var(--dash-warning-bg)] hover:text-[color:var(--dash-out)]"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="mt-5 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[13px] text-[color:var(--dash-muted)]">
                            Amount spent
                          </p>
                          <p className="mt-1 text-xl font-extrabold text-[color:var(--dash-accent)]">
                            {formatMoney(spent)}
                          </p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${statusClass}`}>
                          {statusLabel}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 text-[13px] text-[color:var(--dash-muted)]">
                        <span className="flex items-center gap-1">Budget limit <button type="button" onClick={() => setShowMoneyExplainer(true)} aria-label="Explain budget limit" className="rounded-full p-1 text-[color:var(--dash-accent)] hover:bg-[var(--dash-soft)]"><CircleHelp size={15} /></button></span>
                        <span className="font-semibold text-[color:var(--dash-accent)]">
                          {formatMoney(budget.amount)}
                        </span>
                      </div>

                      <div
                        className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--dash-track)]"
                        role="progressbar"
                        aria-valuenow={Math.round(Math.min(percentage, 100))}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${budget.category} budget usage`}
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${progressClass}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-3 text-[13px]">
                        <span className={hasReachedWarning ? "font-semibold text-[color:var(--dash-out)]" : "text-[color:var(--dash-muted)]"}>
                          {percentage.toFixed(1)}% used
                        </span>
                        <span className={`text-right font-semibold ${remaining < 0 ? "text-[color:var(--dash-out)]" : "text-[color:var(--dash-accent)]"}`}>
                          {remaining < 0
                            ? `Over by ${formatMoney(Math.abs(remaining))}`
                            : `${formatMoney(remaining)} remaining`}
                        </span>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* SAVINGS GOALS */}
          <section className="dash-block">

            {/* SAVINGS GOALS */}
            <div id="goals" className="dash-panel">

              <div className="dash-section-head">
                <div>
                  <p className="text-sm text-[color:var(--dash-muted)]">Your savings journey</p>
                  <h3 className="dash-section-title">My Goals</h3>
                </div>

                <div className="rounded-xl bg-[var(--dash-soft)] p-3 text-[color:var(--dash-accent)]">
                  <Target size={23} />
                </div>
              </div>

              <button
                onClick={openAddGoal}
                className="dash-add-envelope"
              >
                <Plus size={17} />
                Add goal
              </button>

              {goals.length === 0 ? (
                <div className="py-8 text-center">
                  <div className="mb-3 text-4xl">🌱</div>
                  <p className="font-semibold">No goals yet!</p>
                  <p className="mt-2 text-sm text-[color:var(--dash-muted)]">
                    Create your first savings goal and start small.
                  </p>
                </div>
              ) : (
                <div className={`grid gap-4 ${goals.length > 1 ? "xl:grid-cols-2" : ""}`}>
                  {goals.map((goal) => {
                    const progress = Math.min(
                      (goal.savedAmount / goal.targetAmount) * 100,
                      100
                    );

                    const remaining = Math.max(
                      goal.targetAmount - goal.savedAmount,
                      0
                    );

                    const completed = progress >= 100;

                    return (
                      <div
                        key={goal.id}
                        className="dash-goal-card"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h4 className="break-words font-bold">
                              {goal.name}
                            </h4>
                            <p className="mt-1 text-[13px] text-[color:var(--dash-muted)]">
                              {completed ? "Goal completed! 🎉" : "Savings goal"}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              onClick={() => handleEditGoal(goal)}
                              aria-label={`Edit ${goal.name}`}
                              className="rounded-lg p-2 text-[color:var(--dash-muted)] hover:bg-[var(--dash-soft)] hover:text-[color:var(--dash-accent)]"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDeleteGoal(goal.id)}
                              aria-label={`Delete ${goal.name}`}
                              className="rounded-lg p-2 text-[color:var(--dash-muted)] hover:bg-[var(--dash-warning-bg)] hover:text-[color:var(--dash-out)]"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>

                        <div className="mt-5 flex items-end justify-between gap-2">
                          <p className="text-xl font-extrabold">
                            {formatMoney(goal.savedAmount)}
                          </p>
                          <p className="text-[13px] text-[color:var(--dash-muted)]">
                            of {formatMoney(goal.targetAmount)}
                          </p>
                        </div>

                        <div
                          className="mt-3 h-3 overflow-hidden rounded-full bg-[var(--dash-track)]"
                          role="progressbar"
                          aria-valuenow={Math.round(progress)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${goal.name} progress`}
                        >
                          <div
                            className="h-full rounded-full bg-[#77ae83] transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <p className="text-[13px] text-[color:var(--dash-muted)]">
                            {Math.round(progress)}% completed
                          </p>
                          <p className="text-[13px] text-[color:var(--dash-muted)]">
                            {completed
                              ? "You've reached your goal!"
                              : `${formatMoney(remaining)} left`}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center gap-2 text-[13px] text-[color:var(--dash-muted)]">
                          <span>📅</span>

                          {goal.targetDate ? (
                            <p>
                              Target date:{" "}
                              <span className="font-semibold text-[color:var(--dash-accent)]">
                                {new Date(goal.targetDate + "T00:00:00").toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )}
                              </span>
                            </p>
                          ) : (
                            <p>No target date set. Edit this goal to add one.</p>
                          )}
                        </div>

                        {/* SAVINGS GOAL INSIGHTS */}
                        {(() => {
                          const daysRemaining = goal.targetDate
                            ? Math.ceil(
                                (new Date(goal.targetDate + "T00:00:00").getTime() -
                                  new Date(today + "T00:00:00").getTime()) /
                                  (1000 * 60 * 60 * 24)
                              )
                            : null;

                          const monthsRemaining =
                            daysRemaining !== null && daysRemaining > 0
                              ? daysRemaining / 30.4375
                              : null;

                          const monthlySavingsNeeded =
                            monthsRemaining !== null && remaining > 0
                              ? Math.ceil(remaining / monthsRemaining)
                              : null;

                          let insightMessage =
                            "Set a deadline to see how much you need to save each month.";

                          if (completed) {
                            insightMessage = "You've reached your savings target. Well done!";
                          } else if (daysRemaining !== null && daysRemaining < 0) {
                            insightMessage =
                              "Your target date has passed. Edit the deadline to create a new savings plan.";
                          } else if (daysRemaining === 0) {
                            insightMessage =
                              "Today is your target date. Any remaining amount is still to be saved.";
                          } else if (monthlySavingsNeeded !== null) {
                            insightMessage =
                              "This is the amount to save each month to reach your goal by the target date.";
                          }

                          return (
                            <div className="mt-4 rounded-2xl border border-[color:var(--dash-line)] bg-[var(--dash-soft)] p-4">
                              <p className="text-sm font-semibold text-[color:var(--dash-accent)]">Savings plan</p>

                              {monthlySavingsNeeded !== null ? (
                                <div className="mt-3">
                                  <p className="text-sm font-semibold text-[color:var(--dash-accent)]">
                                    Save this much each month
                                  </p>
                                  <p className="mt-1 text-2xl font-extrabold text-[color:var(--dash-accent)]">
                                    {formatMoney(monthlySavingsNeeded)}
                                    <span className="ml-1 text-sm font-medium text-[color:var(--dash-muted)]">
                                      / month
                                    </span>
                                  </p>
                                </div>
                              ) : null}

                              <p className="mt-2 text-sm leading-5 text-[color:var(--dash-muted)]">
                                {insightMessage}
                              </p>

                              {daysRemaining !== null && daysRemaining > 0 ? (
                                <p className="mt-2 text-[13px] font-medium text-[color:var(--dash-muted)]">
                                  {daysRemaining} day{daysRemaining === 1 ? "" : "s"} remaining
                                </p>
                              ) : null}
                            </div>
                          );
                        })()}

                        <button
                          onClick={() => openContributionModal(goal.id)}
                          disabled={completed}
                          className="mt-4 flex items-center gap-2 rounded-xl bg-[var(--dash-button)] px-5 py-3 text-sm font-semibold text-[color:var(--dash-button-ink)] transition hover:bg-[var(--dash-button-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Plus size={16} />
                          {completed ? "Goal completed" : "Add to goal"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </section>

          <div className="dash-insight-grid dash-block">
          {/* FINANCIAL INSIGHTS */}
          <section
            id="financial-insights"
            className="dash-panel"
          >
            <div className="mb-7">
              <p className="text-sm text-[color:var(--dash-muted)]">
                Helpful patterns from your recorded finances
              </p>
              <h2 className="dash-section-title">
                Financial Insights
              </h2>
              <p className="mt-2 text-sm text-[color:var(--dash-muted)]">
                A quick view of your money habits for {formatMonth(selectedMonth)}.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {/* BUDGET HEALTH */}
              <div className="rounded-2xl border border-[color:var(--dash-line)] bg-[var(--dash-soft)] p-5">
                <p className="text-sm font-medium text-[color:var(--dash-muted)]">
                  Monthly budget health
                </p>
                {monthlyBudgets.length > 0 ? (
                  <>
                    <h3
                      className={`mt-2 text-xl font-bold ${
                        budgetInsightStats.overBudgetCount > 0
                          ? "text-[color:var(--dash-out)]"
                          : "text-[color:var(--dash-accent)]"
                      }`}
                    >
                      {budgetInsightStats.overBudgetCount > 0
                        ? `${budgetInsightStats.overBudgetCount} budget${budgetInsightStats.overBudgetCount === 1 ? "" : "s"} exceeded`
                        : budgetInsightStats.fullyUsedCount > 0
                          ? `${budgetInsightStats.fullyUsedCount} budget${budgetInsightStats.fullyUsedCount === 1 ? "" : "s"} fully used`
                          : budgetInsightStats.nearLimitCount > 0
                            ? `${budgetInsightStats.nearLimitCount} budget${budgetInsightStats.nearLimitCount === 1 ? "" : "s"} nearing limit`
                            : "Budgets on track"}
                    </h3>
                    <p className="mt-1 text-2xl font-extrabold">
                      {formatMoney(budgetInsightStats.totalSpent)}
                      <span className="ml-1 text-sm font-medium text-[color:var(--dash-muted)]">
                        / {formatMoney(budgetInsightStats.totalBudget)}
                      </span>
                    </p>
                    <p className="mt-2 text-[13px] leading-5 text-[color:var(--dash-muted)]">
                      Spent against the combined limits of categories with budgets. {budgetInsightStats.overBudgetCount > 0
                        ? "Some categories have gone over their limits. Check My Budgets for the exact amounts."
                        : budgetInsightStats.fullyUsedCount > 0
                          ? "At least one category has used its full budget."
                          : budgetInsightStats.nearLimitCount > 0
                            ? "Some categories have used at least 80% of their limits. Keep an eye on new expenses."
                            : "Your recorded spending is below the warning level for your set category budgets."}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-[color:var(--dash-muted)]">
                    Set monthly category budgets to receive insights about your budget progress.
                  </p>
                )}
              </div>
            </div>

            <p className="mt-5 text-[13px] leading-relaxed text-[color:var(--dash-muted)]">
              These insights are calculated from the income, expenses, and budgets
              you record in Money 101. They describe spending patterns and are not
              predictions or professional financial advice.
            </p>
          </section>

            <section className="dash-learning-card" id="explore">
              <div className="mb-4 flex w-full items-center justify-between gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-xl border border-[#263528] bg-[#fffefa]"><BookOpen size={25}/></span>
                <span className="text-xs font-extrabold">Today's money note · 20 sec</span>
              </div>
              <h2>{monthlyBudgets.some((b) => b.category === "Entertainment" && (categoryExpenses.Entertainment || 0) / b.amount >= 0.8) ? "How budgets work" : "What is an emergency fund?"}</h2>
              <p>{monthlyBudgets.some((b) => b.category === "Entertainment" && (categoryExpenses.Entertainment || 0) / b.amount >= 0.8) ? "A budget is a spending limit for a category. Reaching 80% is a reminder to pause and plan before using the rest." : "An emergency fund is money kept aside for unexpected costs, so you do not have to rely on borrowing."}</p>
              <a href="/learn" className="dash-lesson-button">Explore money concepts <ArrowRight size={18}/></a>
            </section>
          </div>
          <a href="/money-lab" className="dash-money-lab">
            <BrainCircuit size={25} className="shrink-0 text-[color:var(--dash-accent)]"/>
            <div><h3>Money Lab · Interest simulator</h3><p>Change the amount, time and rate to see how simple and compound interest work.</p></div>
            <ArrowRight size={19} className="ml-auto shrink-0 text-[color:var(--dash-accent)]"/>
          </a>
          <footer className="dash-footer">
            <span className="flex items-center gap-2"><Sprout size={16}/> Your recorded data stays in this browser.</span>
            <a href="/learn">Learn at your pace <ArrowRight size={16}/></a>
          </footer>
        </main>
      </div>

      {showMoneyExplainer && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#20392d]/50 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowMoneyExplainer(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="money-explainer-title" className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-[var(--dash-surface)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-[color:var(--dash-out)]">Money 101 · 20-second lesson</p><h2 id="money-explainer-title" className="mt-1 text-xl font-bold text-[color:var(--dash-accent)]">A quick money term</h2></div><button type="button" onClick={() => setShowMoneyExplainer(false)} aria-label="Close explanation" className="rounded-full p-2 text-[color:var(--dash-muted)] hover:bg-[var(--dash-track)]"><X size={20} /></button></div>
            <p className="mt-4 text-sm leading-6 text-[color:var(--dash-muted)]">“Left this month” is your income minus your expenses. It is your cash flow for the selected month, not your total bank balance. A budget limit is the amount you planned to spend in one category; the progress bar shows how much of that limit your recorded expenses have used.</p>
            <button type="button" onClick={() => setShowMoneyExplainer(false)} className="mt-5 w-full rounded-xl bg-[var(--dash-button)] px-5 py-3 text-sm font-semibold text-[color:var(--dash-button-ink)]">Got it</button>
          </div>
        </div>
      )}

      {/* ADD / EDIT TRANSACTION MODAL */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#20392d]/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowModal(false);
              resetForm();
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[var(--dash-surface)] p-6 shadow-2xl sm:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-extrabold">
                  {editingId !== null ? "Edit transaction" : "Add transaction"}
                </h2>
                <p className="mt-2 text-sm text-[color:var(--dash-muted)]">
                  Every little detail helps you understand your money.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="rounded-full p-2 text-[color:var(--dash-muted)] hover:bg-[var(--dash-track)]"
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleAddTransaction} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Transaction type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setType("income");
                      setCategory("Salary");
                    }}
                    className={`rounded-xl border p-4 font-semibold transition ${
                      type === "income"
                        ? "border-[color:var(--dash-accent)] bg-[var(--dash-soft)] text-[color:var(--dash-accent)]"
                        : "border-[color:var(--dash-line)] bg-[var(--dash-surface)] text-[color:var(--dash-muted)]"
                    }`}
                  >
                    <ArrowDownRight className="mx-auto mb-2" size={21} />
                    Income
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setType("expense");
                      setCategory("Food");
                    }}
                    className={`rounded-xl border p-4 font-semibold transition ${
                      type === "expense"
                        ? "border-[color:var(--dash-out)] bg-[var(--dash-warning-bg)] text-[color:var(--dash-out)]"
                        : "border-[color:var(--dash-line)] bg-[var(--dash-surface)] text-[color:var(--dash-muted)]"
                    }`}
                  >
                    <ArrowUpRight className="mx-auto mb-2" size={21} />
                    Expense
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="tx-name" className="mb-2 block text-sm font-semibold">
                  Transaction title
                </label>
                <input
                  type="text"
                  id="tx-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Electricity, groceries, monthly stipend"
                  required
                  maxLength={60}
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none transition focus:border-[color:var(--dash-accent)]"
                />
              </div>

              <div>
                <label htmlFor="tx-description" className="mb-2 block text-sm font-semibold">
                  Additional details (optional)
                </label>
                <input
                  type="text"
                  id="tx-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Monthly electricity bill"
                  maxLength={80}
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                />
              </div>

              <div>
                <label htmlFor="tx-amount" className="mb-2 block text-sm font-semibold">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  id="tx-amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  required
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none transition focus:border-[color:var(--dash-accent)]"
                />
              </div>

              <div>
                <label htmlFor="tx-category" className="mb-2 block text-sm font-semibold">
                  Category
                </label>
                <select
                  id="tx-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                >
                  {type === "income" ? (
                    <>
                      <option value="Salary">Salary</option>
                      <option value="Stipend">Stipend</option>
                      <option value="Freelance">Freelance</option>
                      <option value="Gift">Gift</option>
                      <option value="Other income">Other income</option>
                    </>
                  ) : (
                    <>
                      <option value="Food">Food</option>
                      <option value="Transport">Transport</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Education">Education</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Bills">Bills</option>
                      <option value="Health">Health</option>
                      <option value="Other expense">Other expense</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="tx-date" className="mb-2 block text-sm font-semibold">
                  Transaction date
                </label>
                <input
                  type="date"
                  id="tx-date"
                  value={date}
                  max={today}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[var(--dash-button)] py-4 font-semibold text-[color:var(--dash-button-ink)] transition hover:bg-[var(--dash-button-hover)]"
              >
                {editingId !== null ? "Update transaction" : "Add transaction"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT GOAL MODAL */}
      {showGoalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#20392d]/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowGoalModal(false);
              resetGoalForm();
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[var(--dash-surface)] p-6 shadow-2xl sm:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-extrabold">
                  {editingGoalId !== null ? "Edit your goal" : "Add goal"}
                </h2>
                <p className="mt-2 text-sm text-[color:var(--dash-muted)]">
                  Give your savings a purpose, one step at a time.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowGoalModal(false);
                  resetGoalForm();
                }}
                className="rounded-full p-2 text-[color:var(--dash-muted)] hover:bg-[var(--dash-track)]"
                aria-label="Close goal modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleAddGoal} className="space-y-5">
              <div>
                <label htmlFor="goal-name" className="mb-2 block text-sm font-semibold">
                  Goal name
                </label>
                <input
                  type="text"
                  id="goal-name"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder="e.g. Emergency fund, New laptop"
                  maxLength={50}
                  required
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                />
              </div>

              <div>
                <label htmlFor="goal-target" className="mb-2 block text-sm font-semibold">
                  Target amount (₹)
                </label>
                <input
                  type="number"
                  id="goal-target"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  placeholder="e.g. 20000"
                  min="0.01"
                  step="0.01"
                  required
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                />
              </div>

              <div>
                <label htmlFor="goal-saved" className="mb-2 block text-sm font-semibold">
                  Already saved (₹)
                </label>
                <input
                  type="number"
                  id="goal-saved"
                  value={savedAmount}
                  onChange={(e) => setSavedAmount(e.target.value)}
                  placeholder="Enter 0 if you haven't saved anything"
                  min="0"
                  step="0.01"
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                />
                <p className="mt-2 text-[13px] text-[color:var(--dash-muted)]">
                  This is the amount you've already put towards this goal.
                </p>
              </div>

              <div>
                <label htmlFor="goal-date" className="mb-2 block text-sm font-semibold">
                  Target date
                </label>

                <input
                  type="date"
                  id="goal-date"
                  value={targetDate}
                  min={today}
                  onChange={(e) => setTargetDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                />

                <p className="mt-2 text-[13px] text-[color:var(--dash-muted)]">
                  When would you like to achieve this savings goal?
                </p>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[var(--dash-button)] py-4 font-semibold text-[color:var(--dash-button-ink)] transition hover:bg-[var(--dash-button-hover)]"
              >
                {editingGoalId !== null ? "Update goal" : "Add goal"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT BUDGET MODAL */}
      {showBudgetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#20392d]/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowBudgetModal(false);
              resetBudgetForm();
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[var(--dash-surface)] p-6 shadow-2xl sm:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-extrabold">
                  {editingBudgetId !== null ? "Edit budget" : "Add budget"}
                </h2>
                <p className="mt-2 text-sm text-[color:var(--dash-muted)]">
                  Set a spending limit for a category and month.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowBudgetModal(false);
                  resetBudgetForm();
                }}
                className="rounded-full p-2 text-[color:var(--dash-muted)] hover:bg-[var(--dash-track)]"
                aria-label="Close budget modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleAddBudget} className="space-y-5">

              {/* CATEGORY */}
              <div>
                <label htmlFor="budget-category" className="mb-2 block text-sm font-semibold">
                  Expense category
                </label>

                <select
                  id="budget-category"
                  value={budgetCategory}
                  onChange={(e) => setBudgetCategory(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                >
                  {expenseCategories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* AMOUNT */}
              <div>
                <label htmlFor="budget-limit" className="mb-2 block text-sm font-semibold">
                  Monthly budget limit (₹)
                </label>

                <input
                  type="number"
                  id="budget-limit"
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(e.target.value)}
                  placeholder="e.g. 3000"
                  min="0.01"
                  step="0.01"
                  required
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                />

                <p className="mt-2 text-[13px] text-[color:var(--dash-muted)]">
                  Enter the maximum amount you plan to spend in this category.
                </p>
              </div>

              {/* MONTH */}
              <div>
                <label htmlFor="budget-month" className="mb-2 block text-sm font-semibold">
                  Budget month
                </label>

                <input
                  type="month"
                  id="budget-month"
                  value={budgetMonth}
                  onChange={(e) => setBudgetMonth(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                />

                <p className="mt-2 text-[13px] text-[color:var(--dash-muted)]">
                  You can also plan budgets for future months.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowBudgetModal(false);
                    resetBudgetForm();
                  }}
                  className="w-full rounded-full border border-[color:var(--dash-line)] bg-[var(--dash-surface)] py-4 font-semibold text-[color:var(--dash-accent)] transition hover:bg-[var(--dash-soft)]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[var(--dash-button)] py-4 font-semibold text-[color:var(--dash-button-ink)] transition hover:bg-[var(--dash-button-hover)]"
                >
                  {editingBudgetId !== null ? "Update budget" : "Add budget"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MONEY TO GOAL MODAL */}
      {contributionGoalId !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#20392d]/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setContributionGoalId(null);
              setContributionAmount("");
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-[var(--dash-surface)] p-6 shadow-2xl sm:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-extrabold">Add to your goal</h2>
                <p className="mt-2 text-sm text-[color:var(--dash-muted)]">
                  Every contribution brings you a little closer.
                </p>
              </div>

              <button
                onClick={() => {
                  setContributionGoalId(null);
                  setContributionAmount("");
                }}
                className="rounded-full p-2 text-[color:var(--dash-muted)] hover:bg-[var(--dash-track)]"
                aria-label="Close contribution modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleAddContribution} className="space-y-5">
              <div>
                <label htmlFor="goal-contribution" className="mb-2 block text-sm font-semibold">
                  Contribution amount (₹)
                </label>
                <input
                  type="number"
                  id="goal-contribution"
                  value={contributionAmount}
                  onChange={(e) => setContributionAmount(e.target.value)}
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  required
                  className="w-full rounded-xl border border-[color:var(--dash-line)] bg-[var(--dash-surface)] px-4 py-3 outline-none focus:border-[color:var(--dash-accent)]"
                />
              </div>

              <p className="text-[13px] leading-5 text-[color:var(--dash-muted)]">
                Contributions update your savings goal only. They are not
                added to your transaction list or deducted from your
                monthly balance.
              </p>

              <button
                type="submit"
                className="w-full rounded-xl bg-[var(--dash-button)] py-4 font-semibold text-[color:var(--dash-button-ink)] transition hover:bg-[var(--dash-button-hover)]"
              >
                Add contribution
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;