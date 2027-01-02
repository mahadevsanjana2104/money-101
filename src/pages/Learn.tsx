import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Wallet,
  Lightbulb,
  Clock,
  Search,
  X,
  GraduationCap,
  Moon,
  Sun,
  Check,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  ChevronDown,
  Calculator,
} from "lucide-react";

import { clouds, lessons, lessonContent, type Lesson } from "./learnClouds";
const CompoundInterestStory = lazy(() => import("./CompoundInterestStory"));
const InteractiveLessonStory = lazy(() => import("./InteractiveLessonStory"));

const isAnimatedLesson = (id?: number) => id !== undefined && [1, 6, 7, 8, 9, 10, 103, 107, 109].includes(id);

type LessonProgress = {
  step: number;
  answers: (number | null)[];
  bestScore: number;
  completed: boolean;
};
type LearningProgress = Record<number, LessonProgress>;
const progressKey = "money101-learning-progress-v1";
const freshProgress = (): LessonProgress => ({ step: 0, answers: [null, null, null], bestScore: 0, completed: false });

function loadProgress(): LearningProgress {
  try {
    const data = JSON.parse(localStorage.getItem(progressKey) ?? "{}");
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    const result: LearningProgress = {};
    for (const lesson of lessons) {
      const entry = data[lesson.id];
      if (!entry || !Number.isInteger(entry.step) || entry.step < 0 || entry.step > 6 ||
          !Array.isArray(entry.answers) || entry.answers.length !== 3 ||
          !entry.answers.every((a: unknown) => a === null || a === 0 || a === 1 || a === 2) ||
          !Number.isInteger(entry.bestScore) || entry.bestScore < 0 || entry.bestScore > 3 ||
          typeof entry.completed !== "boolean") continue;
      // Do not allow a stored cursor to skip unanswered questions.
      const firstUnanswered = entry.answers.findIndex((a: number | null) => a === null);
      if (entry.step >= 3 && firstUnanswered >= 0 && entry.step > 3 + firstUnanswered) continue;
      result[lesson.id] = {
        step: entry.step, answers: entry.answers, bestScore: entry.bestScore,
        completed: entry.completed && entry.bestScore >= 2,
      };
    }
    return result;
  } catch {
    return {};
  }
}

// These are the existing Dashboard's localStorage formats. Learn is read-only
// with respect to all three financial keys.
type ActivityTransaction = {
  id: number; name: string; description?: string; category: string;
  date: string; amount: number; type: "income" | "expense";
};
type ActivityBudget = { id: number; category: string; amount: number; month: string };
type ActivityGoal = { id: number; name: string; targetAmount: number; savedAmount: number; targetDate?: string };
type ActivityData = {
  transactions: ActivityTransaction[]; budgets: ActivityBudget[]; goals: ActivityGoal[];
  starterCount: number; unavailable: boolean; skipped: number;
};
const activityKeys = ["money101-transactions", "money101-budgets", "money101-goals"] as const;
const activityMonthNow = () => new Date().toISOString().slice(0, 7);
const money = (value: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2,
}).format(value);
const percent = (value: number) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(value) + "%";
const validMonth = (value: unknown): value is string => typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const validDate = (value: unknown): value is string => {
  if (typeof value !== "string" || !/^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
const positive = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value > 0 && value <= Number.MAX_SAFE_INTEGER;
const nonnegative = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER;
const textField = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const idField = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value);
const objectRow = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const validTransaction = (x: unknown): x is ActivityTransaction => objectRow(x) &&
  idField(x.id) && textField(x.name) && textField(x.category) && validDate(x.date) &&
  positive(x.amount) && (x.type === "income" || x.type === "expense");
const validBudget = (x: unknown): x is ActivityBudget => objectRow(x) && idField(x.id) &&
  textField(x.category) && positive(x.amount) && validMonth(x.month);
const validGoal = (x: unknown): x is ActivityGoal => objectRow(x) && idField(x.id) &&
  textField(x.name) && positive(x.targetAmount) && nonnegative(x.savedAmount) &&
  (x.targetDate === undefined || x.targetDate === "" || validDate(x.targetDate));

// Dashboard seeds these IDs automatically (with the date of first use). Ignore
// exact recognizable starter signatures; edited entries with different names,
// amounts, categories, types or goal deadlines remain usable.
function isStarterTransaction(t: ActivityTransaction) {
  if (t.description) return false;
  return (t.id === 1 && t.name === "Monthly stipend" && t.category === "Income" && t.type === "income" && t.amount === 8000) ||
    (t.id === 2 && t.name === "Groceries" && t.category === "Food" && t.type === "expense" && t.amount === 850) ||
    (t.id === 3 && t.name === "Movie night" && t.category === "Entertainment" && t.type === "expense" && t.amount === 450);
}
function isStarterGoal(g: ActivityGoal) {
  return g.id === 1 && g.name === "Emergency Fund" && g.targetAmount === 20000 && g.savedAmount === 5000 && !g.targetDate;
}
function readFinancialActivity(): ActivityData {
  let unavailable = false;
  let skipped = 0;
  const readRows = (key: string): unknown[] => {
    try {
      const stored = localStorage.getItem(key);
      if (stored === null) return [];
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
      skipped += 1;
    } catch {
      // Corrupt JSON or disabled storage should never prevent ordinary learning.
      // An independent read next time can recover from either.
      unavailable = true;
    }
    return [];
  };
  const tRaw = readRows(activityKeys[0]), bRaw = readRows(activityKeys[1]), gRaw = readRows(activityKeys[2]);
  const tAll = tRaw.filter(validTransaction), budgets = bRaw.filter(validBudget), gAll = gRaw.filter(validGoal);
  skipped += tRaw.length - tAll.length + bRaw.length - budgets.length + gRaw.length - gAll.length;
  const transactions = tAll.filter((t) => !isStarterTransaction(t));
  const goals = gAll.filter((g) => !isStarterGoal(g));
  return { transactions, budgets, goals, starterCount: tAll.length - transactions.length + gAll.length - goals.length, unavailable, skipped };
}
const monthName = (month: string) => new Date(month + "-01T00:00:00Z").toLocaleDateString("en-IN", {
  month: "long", year: "numeric", timeZone: "UTC"
});

function summarizeActivity(data: ActivityData, month: string) {
  const transactions = data.transactions.filter((t) => t.date.slice(0, 7) === month);
  const expenses = transactions.filter((t) => t.type === "expense").sort((a, b) => b.amount - a.amount || b.date.localeCompare(a.date));
  const incomeEntries = transactions.filter((t) => t.type === "income");
  const income = incomeEntries.reduce((sum, t) => sum + t.amount, 0);
  const spending = expenses.reduce((sum, t) => sum + t.amount, 0);
  const categoryTotals = new Map<string, number>();
  for (const entry of expenses) categoryTotals.set(entry.category, (categoryTotals.get(entry.category) ?? 0) + entry.amount);
  const topCategory = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1])[0];
  const budgets = data.budgets.filter((b) => b.month === month).map((b) => ({
    ...b, spent: categoryTotals.get(b.category) ?? 0,
    usage: (categoryTotals.get(b.category) ?? 0) / b.amount * 100,
  })).sort((a, b) => b.usage - a.usage);
  const goalOrder = [...data.goals].sort((a, b) =>
    Number(a.savedAmount >= a.targetAmount) - Number(b.savedAmount >= b.targetAmount));
  return { transactions, expenses, incomeEntries, income, spending, topCategory, budgets, goals: goalOrder,
    emergencyGoals: goalOrder.filter((g) => /emergency|rainy day|safety net|contingency/i.test(g.name)) };
}
type ActivitySummary = ReturnType<typeof summarizeActivity>;
function hasPersonalExample(id: number, summary: ActivitySummary) {
  if (id === 1) return summary.transactions.length > 0 || summary.budgets.length > 0;
  if (id === 2) return summary.expenses.length > 0;
  if (id === 3) return summary.emergencyGoals.length > 0;
  if (id === 4) return summary.goals.length > 0;
  if (id === 5 || id === 6) return summary.goals.some((g) => g.savedAmount > 0);
  if (id === 7) return !!summary.topCategory;
  return false;
}
type ActivitySuggestion = { lessonId: number; reason: string; detail: string; color: string };
function suggestionsFor(summary: ActivitySummary, progress: LearningProgress): ActivitySuggestion[] {
  const ideas: ActivitySuggestion[] = [];
  const budget = summary.budgets[0];
  if (budget) {
    ideas.push({ lessonId: 1,
      reason: budget.usage > 100 ? "A budget is over its limit" : budget.usage === 100 ? "A budget reached its limit" : budget.usage >= 80 ? "A budget is close to its limit" : "Connect your budget to real spending",
      detail: `${budget.category}: ${money(budget.spent)} of ${money(budget.amount)} recorded (${percent(budget.usage)}).`, color: "#e3f17e" });
  } else if (summary.transactions.length) {
    ideas.push({ lessonId: 1, reason: "Your money in and out", detail: `${money(summary.income)} income and ${money(summary.spending)} expenses recorded. Compare the plan with the record.`, color: "#e3f17e" });
  }
  const goal = summary.goals[0];
  if (goal) {
    ideas.push({ lessonId: 4, reason: "A target worth understanding", detail: `${money(goal.savedAmount)} of ${money(goal.targetAmount)} recorded for ${goal.name}.`, color: "#c6e9d5" });
  }
  if (summary.expenses.length) {
    ideas.push({ lessonId: 2, reason: "Reflect on a real purchase", detail: `${summary.expenses.length} expense${summary.expenses.length === 1 ? "" : "s"} recorded. Classify one for yourself without guessing from its category.`, color: "#ffd4bc" });
  }
  if (summary.emergencyGoals.length) {
    const emergency = summary.emergencyGoals[0];
    ideas.push({ lessonId: 3, reason: "Understand your safety net", detail: `${money(emergency.savedAmount)} recorded toward an emergency-labeled goal.`, color: "#ded3fa" });
  }
  if (summary.topCategory) {
    ideas.push({ lessonId: 7, reason: "What if prices changed?", detail: `Use ${money(summary.topCategory[1])} in recorded ${summary.topCategory[0]} expenses to explore a hypothetical price increase.`, color: "#ded3fa" });
  }
  // Prefer lessons that have not yet been completed, without hiding useful review.
  return [...ideas].sort((a, b) => Number(!!progress[a.lessonId]?.completed) - Number(!!progress[b.lessonId]?.completed)).slice(0, 3);
}

function MoneyFacts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="personal-facts">
      {rows.map(([label, value], index) => <div key={index}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

function ActivityEmpty({ children }: { children: string }) {
  return (
    <div className="personal-empty">
      <p>{children}</p>
      <Link to="/dashboard" className="personal-link">Open my dashboard <ArrowRight size={16} /></Link>
    </div>
  );
}

function PersonalExample({ lessonId, month, summary, starterCount }: { lessonId: number; month: string; summary: ActivitySummary; starterCount: number }) {
  const [expenseId, setExpenseId] = useState<number | null>(null);
  const [reflection, setReflection] = useState<{ expenseId: number; value: "Need" | "Want" | "Depends" } | null>(null);
  const [goalId, setGoalId] = useState<number | null>(null);
  const activeExpense = summary.expenses.find((expense) => expense.id === expenseId) ?? summary.expenses[0];
  const goalOptions = lessonId === 3 ? summary.emergencyGoals : lessonId === 5 || lessonId === 6
    ? summary.goals.filter((goal) => goal.savedAmount > 0) : summary.goals;
  const activeGoal = goalOptions.find((goal) => goal.id === goalId) ?? goalOptions[0];
  const goalPicker = goalOptions.length > 1 ? (
    <label className="personal-select-label">Choose a recorded goal
      <select value={activeGoal?.id ?? ""} onChange={(event) => setGoalId(Number(event.target.value))}>
        {goalOptions.map((goal) => <option key={goal.id} value={goal.id}>{goal.name}</option>)}
      </select>
    </label>
  ) : null;
  const monthly = lessonId === 1 || lessonId === 2 || lessonId === 7;

  return (
    <div className="personal-context" id="personal-lesson-context">
      <p className="personal-eyebrow"><Wallet size={16} /> {monthly ? monthName(month) + " · Your recorded activity" : lessonId <= 6 ? "Your current recorded goals" : "Learning context"}</p>

      {lessonId === 1 && (
        <>
          <h4>Compare your plan with your record.</h4>
          {summary.transactions.length || summary.budgets.length ? (
            <>
              <MoneyFacts rows={[
                ["Income recorded", summary.incomeEntries.length ? money(summary.income) : "None logged"],
                ["Expenses recorded", summary.expenses.length ? money(summary.spending) : "None logged"],
                ["Recorded difference", summary.transactions.length ? money(summary.income - summary.spending) : "Not available"],
              ]} />
              {summary.budgets.length ? (
                <div className="personal-budget">
                  <p><strong>{summary.budgets[0].category}</strong> · highest recorded budget usage this month</p>
                  <div className="personal-meter" role="progressbar" aria-label="Recorded category budget usage" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, summary.budgets[0].usage)} aria-valuetext={percent(summary.budgets[0].usage)}><span style={{ width: `${Math.min(summary.budgets[0].usage, 100)}%`, background: summary.budgets[0].usage >= 100 ? "#a24f36" : "#467454" }} /></div>
                  <p className="personal-budget-value">{money(summary.budgets[0].spent)} of {money(summary.budgets[0].amount)} · {percent(summary.budgets[0].usage)}</p>
                  <p>{summary.budgets[0].usage > 100 ? "Recorded spending is above the planned category limit." : summary.budgets[0].usage === 100 ? "Recorded spending has reached this category limit." : "Compare the recorded amount with the limit as the month changes."}</p>
                </div>
              ) : <p className="personal-copy">No category budget is saved for this month. The recorded income and expenses still illustrate the budgeting formula.</p>}
              <p className="personal-fineprint">The difference uses only logged amounts, not your bank balance or available cash. Unlogged income and expenses are unknown.</p>
              <Link to="/dashboard" className="personal-link">Compare with the dashboard <ArrowRight size={16} /></Link>
            </>
          ) : <ActivityEmpty>No personal transactions or category budgets are recorded for this month yet. Add your own entries to connect this concept to real numbers.</ActivityEmpty>}
        </>
      )}

      {lessonId === 2 && (
        <>
          <h4>What did this purchase mean to you?</h4>
          {activeExpense ? (
            <>
              <label className="personal-select-label">Choose an expense
                <select value={activeExpense.id} onChange={(event) => { setExpenseId(Number(event.target.value)); setReflection(null); }}>
                  {summary.expenses.map((expense) => <option key={expense.id} value={expense.id}>{expense.name} · {money(expense.amount)}</option>)}
                </select>
              </label>
              <MoneyFacts rows={[["Recorded purchase", activeExpense.name], ["Category", activeExpense.category], ["Amount", money(activeExpense.amount)]]} />
              <p className="personal-copy">In your situation, was this purchase essential, optional, or dependent on the circumstances?</p>
              <div className="personal-choices" aria-label="Reflect on the selected purchase">
                {(["Need", "Want", "Depends"] as const).map((answer) => (
                  <button type="button" key={answer} aria-pressed={reflection?.expenseId === activeExpense.id && reflection.value === answer} onClick={() => setReflection({ expenseId: activeExpense.id, value: answer })}>{answer}</button>
                ))}
              </div>
              {reflection?.expenseId === activeExpense.id && <p className="personal-reflection" role="status">{reflection.value === "Need" ? "You see this as essential in your situation. Consider what made it necessary." : reflection.value === "Want" ? "You see this as optional. Enjoyment can still be a valid part of your spending plan." : "Context matters. Consider whether an alternative was suitable or the expense was necessary that day."}</p>}
              <p className="personal-fineprint">This is a reflection, not a graded answer. It does not label or modify your transaction.</p>
            </>
          ) : <ActivityEmpty>No personal expenses are logged for this month. You can still use the worked example in the lesson.</ActivityEmpty>}
        </>
      )}

      {lessonId === 3 && (
        <>
          <h4>What does your emergency goal tell you?</h4>
          {activeGoal ? (
            <>
              {goalPicker}
              <MoneyFacts rows={[["Emergency-labeled goal", activeGoal.name], ["Target", money(activeGoal.targetAmount)], ["Saved toward goal", money(activeGoal.savedAmount)], ["Amount remaining", money(Math.max(0, activeGoal.targetAmount - activeGoal.savedAmount))]]} />
              <div className="personal-meter" role="progressbar" aria-label="Recorded emergency goal progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, activeGoal.savedAmount / activeGoal.targetAmount * 100)}><span style={{ width: `${Math.min(activeGoal.savedAmount / activeGoal.targetAmount * 100, 100)}%` }} /></div>
              <p className="personal-copy">{percent(activeGoal.savedAmount / activeGoal.targetAmount * 100)} of the recorded target. Goal savings are different from a verified accessible cash balance.</p>
              <p className="personal-fineprint">We cannot estimate months of emergency coverage from this record alone: your essential monthly expenses and accessible savings would also be needed.</p>
              <Link to="/dashboard" className="personal-link">View my goals <ArrowRight size={16} /></Link>
            </>
          ) : <ActivityEmpty>No personal goal labeled as emergency, rainy day, safety net or contingency is recorded. Money 101 will not assume an ordinary savings goal is an emergency fund.</ActivityEmpty>}
        </>
      )}

      {lessonId === 4 && (
        <>
          <h4>See the maths of one of your goals.</h4>
          {activeGoal ? (
            <>
              {goalPicker}
              <MoneyFacts rows={[["Recorded goal", activeGoal.name], ["Target", money(activeGoal.targetAmount)], ["Saved", money(activeGoal.savedAmount)], ["Still to reach", money(Math.max(0, activeGoal.targetAmount - activeGoal.savedAmount))]]} />
              <div className="personal-meter" role="progressbar" aria-label="Recorded savings goal progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, activeGoal.savedAmount / activeGoal.targetAmount * 100)}><span style={{ width: `${Math.min(activeGoal.savedAmount / activeGoal.targetAmount * 100, 100)}%` }} /></div>
              <p className="personal-copy">{percent(activeGoal.savedAmount / activeGoal.targetAmount * 100)} of your recorded target. {activeGoal.savedAmount >= activeGoal.targetAmount ? "The recorded goal target has been reached." : "Progress is saved amount divided by target amount."}</p>
              {activeGoal.targetDate && <p className="personal-fineprint">Saved target date: {new Date(activeGoal.targetDate + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}.</p>}
              <Link to="/dashboard" className="personal-link">View my goals <ArrowRight size={16} /></Link>
            </>
          ) : <ActivityEmpty>No personal savings goal is recorded yet. Create a goal in your dashboard to see your own target, remaining amount and progress here.</ActivityEmpty>}
        </>
      )}

      {(lessonId === 5 || lessonId === 6) && (
        <>
          <h4>Try the formula with a familiar number.</h4>
          {activeGoal ? (
            <>
              {goalPicker}
              <p className="personal-copy">Your recorded saved amount for {activeGoal.name} is {money(activeGoal.savedAmount)}. Use that number only as the starting point for a hypothetical maths example at a fixed 5% annual rate for two years.</p>
              <MoneyFacts rows={[
                ["Example principal (recorded saved amount)", money(activeGoal.savedAmount)],
                ["Assumed annual rate", "5% (hypothetical)"],
                ["Assumed time", "2 years"],
                [lessonId === 5 ? "Example simple interest" : "Example compounded interest", money(lessonId === 5 ? activeGoal.savedAmount * .05 * 2 : activeGoal.savedAmount * (1.05 ** 2 - 1))],
                ["Example ending amount", money(lessonId === 5 ? activeGoal.savedAmount * 1.1 : activeGoal.savedAmount * 1.05 ** 2)],
              ]} />
              <p className="personal-fineprint">Illustration only: annual compounding where applicable, no fees, taxes or extra contributions. This does not mean your savings earn this rate, are investable, or will reach this amount.</p>
            </>
          ) : <ActivityEmpty>No personal goal with a positive saved amount is available for a tailored arithmetic example. The lesson's hypothetical numbers still work.</ActivityEmpty>}
        </>
      )}

      {lessonId === 7 && (
        <>
          <h4>Imagine the same spending at different prices.</h4>
          {summary.topCategory ? (
            <>
              <p className="personal-copy">Your highest recorded spending category this month is {summary.topCategory[0]}. Imagine that the exact same purchases cost 5% more.</p>
              <MoneyFacts rows={[
                ["Recorded category spending", money(summary.topCategory[1])],
                ["Assumed price change", "+5% (hypothetical)"],
                ["Example additional cost", money(summary.topCategory[1] * .05)],
                ["Example spending at new prices", money(summary.topCategory[1] * 1.05)],
              ]} />
              <p className="personal-fineprint">This is a hypothetical illustration, not measured inflation, a price prediction or an estimate of your actual future spending.</p>
            </>
          ) : <ActivityEmpty>No personal expenses are logged for this month. Use the lesson's price example instead.</ActivityEmpty>}
        </>
      )}

      {starterCount > 0 && lessonId <= 7 && <p className="personal-fineprint">Recognizable dashboard starter entries are excluded here, so these figures may differ from dashboard totals that still include them.</p>}

      {lessonId >= 8 && (
        <>
          <h4>Keep investment examples separate from your tracker.</h4>
          <p className="personal-copy">Your dashboard records money in and out, category budgets and savings goals, but it does not record investment holdings, fund units or actual returns. A transaction or saved amount does not establish that you hold an investment.</p>
          <p className="personal-fineprint">The lesson uses hypothetical examples only. No personal investment return, product choice or investment amount is inferred from your financial records.</p>
        </>
      )}
    </div>
  );
}

function Learn() {
  // Share the dashboard's saved theme instead of storing a separate preference.
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      return localStorage.getItem("money101-theme") === "dark";
    } catch {
      return false;
    }
  });
  const [activeCategory, setActiveCategory] = useState("All Topics");
  const [search, setSearch] = useState("");
  const [allLessons, setAllLessons] = useState(false);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challengeAnswer, setChallengeAnswer] = useState<number | null>(null);
  const [challenges, setChallenges] = useState<Record<string, boolean>>(() => {
    try {
      const data = JSON.parse(localStorage.getItem("money101-cloud-challenges-v1") || "{}");
      return Object.fromEntries(clouds.filter(c => data?.[c.category] === true).map(c => [c.category, true]));
    } catch { return {}; }
  });
  const [lastLesson, setLastLesson] = useState(() => {
    try { return Number(localStorage.getItem("money101-last-lesson-v1")); } catch { return 0; }
  });
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const libraryRef = useRef<HTMLElement>(null);
  const libraryTitleRef = useRef<HTMLHeadingElement>(null);

  const [progress, setProgress] = useState<LearningProgress>(loadProgress);
  const [financialActivity, setFinancialActivity] = useState<ActivityData>(readFinancialActivity);
  const [activityMonth, setActivityMonth] = useState(activityMonthNow);
  const [showPersonal, setShowPersonal] = useState(false);
  const [fromActivity, setFromActivity] = useState(false);
  const summary = summarizeActivity(financialActivity, activityMonth);
  const activitySuggestions = suggestionsFor(summary, progress);
  const availableMonths = [...new Set([
    activityMonthNow(), activityMonth, ...financialActivity.transactions.map((t) => t.date.slice(0, 7)),
    ...financialActivity.budgets.map((b) => b.month),
  ])].sort((a, b) => b.localeCompare(a));
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  const completedCount = lessons.filter((lesson) => progress[lesson.id]?.completed).length;
  const activeCloud = clouds.find(cloud => cloud.category === activeCategory);
  const lastCloud = clouds.find(cloud => cloud.ids.includes(lastLesson));
  const featured = lessons.find(lesson => lesson.id === lastLesson && progress[lesson.id] && !progress[lesson.id].completed)
    ?? lessons.find(lesson => lastCloud?.ids.includes(lesson.id) && !progress[lesson.id]?.completed)
    ?? lessons.find(lesson => progress[lesson.id] && !progress[lesson.id].completed)
    ?? lessons.find(lesson => !progress[lesson.id]?.completed) ?? lessons[0];
  const activeProgress = selectedLesson ? progress[selectedLesson.id] ?? freshProgress() : freshProgress();
  const activeContent = selectedLesson ? lessonContent[selectedLesson.id] : null;
  const currentStep = activeProgress.step;
  const activeQuestion = currentStep >= 3 && currentStep < 6 ? activeContent?.questions[currentStep - 3] : null;
  const checkedAnswer = currentStep >= 3 && currentStep < 6 ? activeProgress.answers[currentStep - 3] : null;
  const currentScore = activeContent?.questions.filter((q, i) => activeProgress.answers[i] === q.correct).length ?? 0;
  const currentCloud = clouds.find(cloud => cloud.ids.includes(selectedLesson?.id ?? 0));
  const nextLesson = selectedLesson
    ? [...lessons.filter(lesson => currentCloud?.ids.includes(lesson.id)), ...lessons]
        .find(lesson => lesson.id !== selectedLesson.id && !progress[lesson.id]?.completed)
    : undefined;

  const searchTerm = search.trim().toLowerCase();
  const filteredLessons = lessons.filter(lesson => {
    if (searchTerm) return [lesson.title, lesson.description, lesson.category,
      ...lessonContent[lesson.id].pages.map(page => page.term?.word ?? "")].some(value => value.toLowerCase().includes(searchTerm));
    return allLessons || (activeCloud?.ids.includes(lesson.id) ?? false);
  });

  // Native dialogs support keyboard focus, Escape and dismissal.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedLesson && !dialog.open) dialog.showModal();
    if (!selectedLesson && dialog.open) dialog.close();
  }, [selectedLesson]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(progressKey) || "{}");
      localStorage.setItem(progressKey, JSON.stringify({ ...(stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {}), ...progress }));
    } catch {
      try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch { /* In-memory progress still works. */ }
    }
  }, [progress]);

  useEffect(() => {
    if (selectedLesson) {
      dialogRef.current?.scrollTo({ top: 0 });
      stepHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [selectedLesson, currentStep]);

  useEffect(() => {
    try { localStorage.setItem("money101-cloud-challenges-v1", JSON.stringify(challenges)); } catch { /* In-memory progress still works. */ }
  }, [challenges]);
  useEffect(() => {
    try { localStorage.setItem("money101-last-lesson-v1", String(lastLesson)); } catch { /* In-memory progress still works. */ }
  }, [lastLesson]);

  // The dashboard saves independently. Refresh on focus and storage changes
  // without persisting, mutating, or transmitting any financial records.
  useEffect(() => {
    const refreshActivity = () => setFinancialActivity(readFinancialActivity());
    const syncActivity = (event: StorageEvent) => {
      if (event.key === null || activityKeys.some((key) => key === event.key)) refreshActivity();
    };
    window.addEventListener("storage", syncActivity);
    window.addEventListener("focus", refreshActivity);
    return () => {
      window.removeEventListener("storage", syncActivity);
      window.removeEventListener("focus", refreshActivity);
    };
  }, []);

  // Keep open Learn tabs in sync with theme changes made in another tab.
  useEffect(() => {
    const syncTheme = (event: StorageEvent) => {
      if (event.key === "money101-theme") {
        setIsDarkMode(event.newValue === "dark");
      }
    };
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  function toggleTheme() {
    const next = !isDarkMode;
    setIsDarkMode(next);
    try {
      localStorage.setItem("money101-theme", next ? "dark" : "light");
    } catch {
      // Theme switching still works for this visit if storage is unavailable.
    }
  }

  function chooseTopic(category: string) {
    setActiveCategory(category);
    setSearch("");
    setAllLessons(false);
    setChallengeOpen(false);
    setChallengeAnswer(null);
    libraryRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    requestAnimationFrame(() => libraryTitleRef.current?.focus({ preventScroll: true }));
  }

  function openLesson(lesson: Lesson, connected = false) {
    setLastLesson(lesson.id);
    setFromActivity(connected);
    setShowPersonal(connected || (progress[lesson.id]?.step === 1 && hasPersonalExample(lesson.id, summary)));
    setProgress((previous) => previous[lesson.id] ? previous : { ...previous, [lesson.id]: freshProgress() });
    setSelectedAnswer(null);
    setSelectedLesson(lesson);
  }

  function updateLesson(updater: (entry: LessonProgress) => LessonProgress) {
    if (!selectedLesson) return;
    const id = selectedLesson.id;
    setProgress((previous) => ({ ...previous, [id]: updater(previous[id] ?? freshProgress()) }));
  }

  function goToStep(step: number) {
    if (!activeContent || step < 0 || step > 6) return;
    if (step > currentStep && currentStep >= 3 && currentStep < 6 && checkedAnswer === null) return;
    setSelectedAnswer(null);
    setFromActivity(false);
    setShowPersonal(step === 1 && selectedLesson !== null && hasPersonalExample(selectedLesson.id, summary));
    updateLesson((entry) => {
      if (step === 6) {
        const score = activeContent.questions.filter((q, i) => entry.answers[i] === q.correct).length;
        return { ...entry, step, bestScore: Math.max(entry.bestScore, score), completed: entry.completed || score >= 2 };
      }
      return { ...entry, step };
    });
  }

  function checkAnswer() {
    if (currentStep < 3 || currentStep > 5 || selectedAnswer === null || checkedAnswer !== null) return;
    const questionIndex = currentStep - 3;
    updateLesson((entry) => ({ ...entry, answers: entry.answers.map((answer, index) => index === questionIndex ? selectedAnswer : answer) }));
  }

  function restartLesson(step: 0 | 3) {
    setFromActivity(false);
    setShowPersonal(false);
    setSelectedAnswer(null);
    updateLesson((entry) => ({ ...entry, step, answers: [null, null, null] }));
  }

  function closePreview() {
    setFromActivity(false);
    setShowPersonal(false);
    setSelectedAnswer(null);
    setSelectedLesson(null);
  }

  const personalSection = selectedLesson && selectedLesson.id <= 10 && (currentStep < 3 || currentStep === 6 || fromActivity) ? (
    <div className={`personal-area ${fromActivity ? "at-top" : ""}`}>
      <button type="button" className="personal-toggle" aria-expanded={showPersonal} aria-controls="personal-lesson-context" onClick={() => setShowPersonal((shown) => !shown)}>
        <span><Wallet size={19} /> {selectedLesson.id >= 8 ? "How this relates to the tracker" : "Connect to my money"}</span>
        <ChevronDown size={18} style={{ transform: showPersonal ? "rotate(180deg)" : "none" }} />
      </button>
      {showPersonal && <PersonalExample key={`${selectedLesson.id}-${activityMonth}`} lessonId={selectedLesson.id} month={activityMonth} summary={summary} starterCount={financialActivity.starterCount} />}
    </div>
  ) : null;

  return (
    <div
      className="money101-learn min-h-screen bg-[var(--learn-bg)] text-[color:var(--learn-ink)] motion-safe:transition-colors motion-safe:duration-200"
      data-theme={isDarkMode ? "dark" : "light"}
    >
      <style>{`
        .money101-learn {
          color-scheme: light;
          --learn-bg: #faf7ef;
          --learn-surface: #fffefa;
          --learn-ink: #263528;
          --learn-muted: #626e60;
          --learn-border: #dedcd0;
          --learn-divider: #e9e7de;
          --learn-accent: #315c43;
          --learn-heading-accent: #427455;
          --learn-soft: #eaf3e9;
          --learn-subtle: #f2f1e8;
          --learn-button: #315c43;
          --learn-button-ink: #ffffff;
          --learn-button-hover: #244833;
        }
        .money101-learn[data-theme="dark"] {
          color-scheme: dark;
          --learn-bg: #17261f;
          --learn-surface: #24382d;
          --learn-ink: #f4f3e9;
          --learn-muted: #c3cdbf;
          --learn-border: #4b5f50;
          --learn-divider: #3e5343;
          --learn-accent: #bde2c1;
          --learn-heading-accent: #add9b4;
          --learn-soft: #324d3b;
          --learn-subtle: #304335;
          --learn-button: #c6e9d5;
          --learn-button-ink: #20392d;
          --learn-button-hover: #a8d9b9;
        }
        .money101-learn .m101-reader { overscroll-behavior: contain; }
        .money101-learn .m101-reader[open] { display:block; }
        .reader-inner { padding: 28px 30px 24px; }
        .reader-header { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; }
        .reader-track { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:5px; margin:22px 0 8px; }
        .reader-track span { height:7px; border-radius:8px; background:var(--learn-subtle); border:1px solid var(--learn-border); }
        .reader-track span.done { background:var(--learn-accent); border-color:var(--learn-accent); }
        .reader-track span.current { background:#e3f17e; border-color:#71823a; }
        .reader-caption { display:flex; justify-content:space-between; gap:8px; color:var(--learn-muted); font-size:12px; font-weight:700; }
        .reader-body { padding:27px 0 23px; }
        .ci-story-reader { scroll-padding-bottom:100px; }
        .ci-reader-read { padding-bottom:0; }
        .ci-reader-read .reader-body { padding-top:19px; padding-bottom:15px; }
        .ci-reader-read .reader-note { margin-top:15px; padding:13px 14px; }
        .ci-reader-read .reader-actions { position:sticky; bottom:0; z-index:10; margin-inline:-30px; padding:12px 30px; background:var(--learn-surface); box-shadow:0 -5px 12px color-mix(in srgb,var(--learn-surface) 88%,transparent); }
        @media(max-width:540px) { .ci-reader-read .reader-actions { margin-inline:-16px; padding:9px 16px; gap:6px; }.ci-reader-read .reader-saved { font-size:10px; line-height:1.2; } }
        .reader-heading { font-size:clamp(24px,4.4vw,34px); font-weight:850; line-height:1.13; letter-spacing:-.045em; }
        .reader-heading:focus { outline:none; }
        .reader-prose { margin:15px 0 0; color:var(--learn-ink); font-size:16px; line-height:1.7; }
        .reader-example { background:#e3f17e; color:#263528; border:1.5px solid #263528; border-radius:16px; padding:18px 20px; box-shadow:0 3px 0 #263528; margin-top:23px; }
        .reader-example h4 { display:flex; gap:9px; align-items:center; font-weight:850; font-size:14px; margin-bottom:11px; }
        .reader-example dl>div { display:flex; justify-content:space-between; align-items:baseline; gap:16px; padding:9px 0; border-bottom:1px dashed #a1ad57; font-size:14px; }
        .reader-example dl>div:last-child { border:0; padding-bottom:0; }
        .reader-example dd { flex-shrink:0; font-weight:850; font-variant-numeric:tabular-nums; }
        .reader-example .example-total { font-weight:850; }
        .reader-example .example-total dd { font-size:19px; }
        .reader-note { display:flex; align-items:flex-start; gap:12px; background:#ded3fa; border:1px solid #263528; color:#263528; padding:17px 18px; border-radius:14px; margin-top:24px; }
        .reader-note strong,.reader-feedback strong { font-size:14px; font-weight:850; }
        .reader-note p,.reader-feedback p { font-size:14px; line-height:1.6; margin-top:4px; }
        .reader-question-copy { font-size:14px; color:var(--learn-muted); margin-top:9px; }
        .reader-choices { display:grid; gap:10px; margin-top:19px; min-width:0; }
        .reader-choice { position:relative; display:flex; align-items:center; gap:12px; min-height:55px; padding:12px 14px; border-radius:13px; border:1.5px solid var(--learn-border); background:var(--learn-bg); font-size:15px; line-height:1.4; cursor:pointer; }
        .reader-choice input { position:absolute; opacity:0; width:1px; height:1px; }
        .reader-choice:focus-within { outline:2px solid var(--learn-accent); outline-offset:2px; }
        .reader-choice.selected { background:var(--learn-soft); border-color:var(--learn-accent); }
        .reader-choice.correct,.reader-feedback.correct { background:#c6e9d5; color:#263528; border-color:#447250; }
        .reader-choice.incorrect,.reader-feedback.incorrect { background:#ffd4bc; color:#263528; border-color:#996440; }
        .reader-choice:has(input:disabled) { cursor:default; }
        .choice-letter { display:grid; flex-shrink:0; place-items:center; width:30px; height:30px; border-radius:8px; border:1px solid var(--learn-border); font-weight:850; font-size:13px; }
        .reader-choice.selected .choice-letter { background:var(--learn-button); color:var(--learn-button-ink); }
        .reader-choice.correct .choice-letter,.reader-choice.incorrect .choice-letter { border-color:#263528; }
        .reader-choice>span:nth-of-type(2) { flex:1; }
        .reader-feedback { padding:14px 16px; margin-top:15px; border:1px solid; border-radius:13px; }
        .reader-actions { display:flex; align-items:center; gap:10px; border-top:1px solid var(--learn-divider); padding-top:19px; flex-wrap:wrap; }
        .reader-primary,.reader-secondary { min-height:44px; display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:11px 15px; border:1px solid var(--learn-border); border-radius:12px; font-size:14px; font-weight:800; cursor:pointer; }
        .reader-primary { margin-left:auto; background:var(--learn-button); color:var(--learn-button-ink); border-color:var(--learn-button); }
        .reader-primary:hover:not(:disabled) { background:var(--learn-button-hover); }
        .reader-primary:disabled { opacity:.45; cursor:not-allowed; }
        .reader-secondary { color:var(--learn-accent); background:var(--learn-surface); }
        .reader-secondary:hover { background:var(--learn-soft); }
        .reader-primary:focus-visible,.reader-secondary:focus-visible { outline:2px solid var(--learn-accent); outline-offset:3px; }
        .reader-saved { display:flex; align-items:center; gap:5px; font-size:11px; color:var(--learn-muted); }
        .reader-result { text-align:center; }
        .result-sticker { display:grid; place-items:center; width:68px; height:68px; margin:0 auto 22px; transform:rotate(-8deg); background:#ded3fa; color:#263528; border:2px solid #263528; border-radius:20px; box-shadow:3px 4px 0 #263528; }
        .result-sticker.passed { background:#e3f17e; }
        .reader-score { margin-top:10px; color:var(--learn-accent); }
        .reader-score strong { font-size:44px; font-weight:900; letter-spacing:-.06em; }
        .reader-score span { font-size:17px; font-weight:700; }
        .reader-result .reader-prose { margin-top:4px; color:var(--learn-muted); }
        .reader-score-dots { display:flex; gap:7px; justify-content:center; margin:15px 0 20px; }
        .reader-score-dots span { display:grid; place-items:center; width:34px; height:34px; border:1px solid #263528; border-radius:10px; color:#263528; }
        .reader-score-dots .right { background:#c6e9d5; }
        .reader-score-dots .wrong { background:#ffd4bc; }
        .reader-review-list { text-align:left; background:var(--learn-bg); border:1px solid var(--learn-border); padding:16px; border-radius:15px; margin-top:20px; }
        .reader-review-list>div { display:flex; gap:9px; padding:12px 0; border-bottom:1px solid var(--learn-divider); font-size:13px; }
        .reader-review-list>div:last-child { padding-bottom:0; border:0; }
        .reader-review-list strong { font-weight:800; }
        .reader-review-list p { color:var(--learn-muted); margin-top:4px; line-height:1.55; }
        .review-right { color:var(--learn-accent); }
        .review-wrong { color:#a76435; }
        .money101-learn[data-theme="dark"] .review-wrong { color:#ffbf94; }
        @media(max-width:540px) {
          .reader-inner { padding:18px 16px; }
          .reader-body { padding:22px 0 18px; }
          .reader-prose { font-size:15px; }
          .reader-example { padding:15px; }
          .reader-example dl>div { font-size:13px; gap:9px; }
          .reader-example .example-total dd { font-size:16px; }
          .reader-actions { gap:8px; }
          .reader-saved { order:3; width:100%; justify-content:center; }
          .reader-primary,.reader-secondary { padding:10px 12px; font-size:13px; }
          .reader-result~.reader-actions .reader-primary { flex:1 0 100%; margin:0; }
          .reader-result~.reader-actions .reader-secondary { flex:1; }
          .reader-choice { font-size:14px; padding:11px; gap:9px; }
        }
        @media(prefers-reduced-motion: reduce) {
          .money101-learn * { transition:none !important; scroll-behavior:auto !important; }
        }
        .m101-activity-home { margin-top:38px; padding:24px; background:var(--learn-surface); border:1px solid var(--learn-border); border-radius:24px; }
        .activity-heading { display:flex; justify-content:space-between; align-items:flex-end; gap:18px; margin-bottom:18px; }
        .activity-heading h2 { font-size:clamp(23px,3vw,30px); font-weight:850; letter-spacing:-.04em; line-height:1.12; }
        .activity-heading p { font-size:14px; line-height:1.6; color:var(--learn-muted); margin-top:6px; }
        .personal-select-label { display:flex; flex-direction:column; gap:6px; font-size:12px; font-weight:750; color:var(--learn-muted); min-width:0; max-width:100%; }
        .personal-select-label select { width:100%; max-width:100%; min-height:42px; background:var(--learn-surface); border:1px solid var(--learn-border); border-radius:10px; padding:8px 11px; color:var(--learn-ink); font-size:14px; }
        .activity-month { flex:0 0 165px; }
        .activity-suggestions { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr)); gap:12px; }
        .activity-suggestion { display:flex; flex-direction:column; text-align:left; gap:8px; padding:17px; border:1.5px solid #263528; border-radius:15px; color:#263528; box-shadow:0 3px 0 #263528; min-width:0; transition:transform .18s; }
        .activity-suggestion:hover { transform:translateY(-3px); }
        .activity-suggestion:focus-visible,.activity-dashboard-link:focus-visible,.personal-link:focus-visible,.personal-choices button:focus-visible,.personal-toggle:focus-visible,.personal-select-label select:focus-visible { outline:2px solid var(--learn-accent); outline-offset:3px; }
        .activity-suggestion-icon { display:grid; width:38px; height:38px; place-items:center; color:#263528; border:1px solid #263528; background:#fffefa; border-radius:10px; transform:rotate(-4deg); }
        .activity-suggestion h3 { margin-top:4px; font-size:17px; line-height:1.25; font-weight:850; letter-spacing:-.025em; overflow-wrap:anywhere; }
        .activity-suggestion p { color:#435045; font-size:13px; line-height:1.6; margin-bottom:6px; overflow-wrap:anywhere; }
        .activity-suggestion>span { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:auto; font-size:12px; font-weight:850; line-height:1.4; }
        .activity-suggestion>span svg { flex-shrink:0; }
        .activity-source-note { margin-top:15px; font-size:11px; color:var(--learn-muted); line-height:1.6; }
        .activity-empty { display:flex; align-items:center; gap:15px; border:1px dashed var(--learn-border); border-radius:16px; padding:18px; background:var(--learn-soft); }
        .activity-empty-icon { width:48px; height:48px; flex-shrink:0; display:grid; place-items:center; border-radius:13px; border:1px solid #263528; background:#ded3fa; color:#263528; transform:rotate(-5deg); }
        .activity-empty h3 { font-size:16px; font-weight:850; }
        .activity-empty p { font-size:13px; line-height:1.55; color:var(--learn-muted); margin-top:4px; }
        .activity-dashboard-link { flex-shrink:0; display:flex; align-items:center; gap:7px; border-radius:10px; padding:12px 14px; font-size:13px; font-weight:850; background:var(--learn-button); color:var(--learn-button-ink); }
        .activity-dashboard-link:hover { background:var(--learn-button-hover); }
        .personal-area { margin:0 0 21px; }
        .personal-area.at-top { margin:20px 0 0; }
        .personal-toggle { display:flex; align-items:center; justify-content:space-between; width:100%; gap:10px; text-align:left; border:1px solid var(--learn-border); background:var(--learn-soft); color:var(--learn-accent); border-radius:12px; padding:12px 14px; font-weight:850; font-size:14px; }
        .personal-toggle>span { display:flex; align-items:center; gap:8px; }
        .personal-toggle svg { flex-shrink:0; }
        .personal-toggle:hover { border-color:var(--learn-accent); }
        .personal-context { margin-top:10px; color:var(--learn-ink); background:var(--learn-bg); border:1px solid var(--learn-border); border-radius:16px; padding:17px; overflow-wrap:anywhere; }
        .personal-eyebrow { display:flex; align-items:center; gap:7px; font-weight:750; font-size:11px; text-transform:uppercase; letter-spacing:.055em; color:var(--learn-accent); margin-bottom:10px; }
        .personal-context h4 { font-size:19px; font-weight:850; letter-spacing:-.025em; line-height:1.2; margin-bottom:12px; }
        .personal-facts { display:grid; margin:11px 0; }
        .personal-facts>div { display:flex; justify-content:space-between; align-items:baseline; gap:14px; font-size:13px; border-bottom:1px dashed var(--learn-divider); padding:10px 0; }
        .personal-facts>div:last-child { border:0; }
        .personal-facts dt { color:var(--learn-muted); }
        .personal-facts dd { text-align:right; font-weight:800; font-variant-numeric:tabular-nums; max-width:60%; }
        .personal-budget { border:1px solid var(--learn-border); border-radius:12px; background:var(--learn-surface); padding:13px; margin:12px 0; }
        .personal-budget p { font-size:13px; line-height:1.55; }
        .personal-budget p strong { font-weight:800; }
        .personal-budget .personal-budget-value { font-weight:800; margin:8px 0 4px; }
        .personal-meter { height:9px; border-radius:8px; background:var(--learn-subtle); border:1px solid var(--learn-border); overflow:hidden; margin:10px 0; }
        .personal-meter span { display:block; height:100%; background:#5b9168; border-radius:7px; }
        .personal-copy,.personal-empty p { font-size:14px; line-height:1.6; color:var(--learn-ink); }
        .personal-copy+.personal-copy { margin-top:9px; }
        .personal-fineprint { font-size:12px; line-height:1.6; color:var(--learn-muted); margin-top:10px; }
        .personal-link { display:inline-flex; align-items:center; gap:6px; font-size:13px; color:var(--learn-accent); font-weight:800; margin-top:13px; }
        .personal-link:hover { text-decoration:underline; }
        .personal-choices { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
        .personal-choices button { flex:1 0 auto; min-height:42px; padding:8px 13px; background:var(--learn-surface); border:1px solid var(--learn-border); color:var(--learn-ink); border-radius:10px; font-weight:800; font-size:13px; }
        .personal-choices button[aria-pressed="true"] { background:#ded3fa; color:#263528; border-color:#263528; }
        .personal-reflection { padding:11px 13px; margin-top:10px; background:#c6e9d5; color:#263528; border-radius:10px; font-size:13px; line-height:1.6; }
        @media(max-width:600px) {
          .m101-activity-home { padding:17px; }
          .activity-heading { align-items:stretch; flex-direction:column; gap:12px; }
          .activity-month { flex:auto; }
          .activity-empty { align-items:flex-start; flex-wrap:wrap; gap:12px; padding:14px; }
          .activity-empty>div:nth-child(2) { flex:1; min-width:0; }
          .activity-dashboard-link { width:100%; justify-content:center; }
          .personal-context { padding:13px; }
        }
        .sky-main button:focus-visible,.sky-main a:focus-visible,.sky-main summary:focus-visible,.sky-word summary:focus-visible { outline:3px solid var(--learn-accent); outline-offset:3px; }
        .sky-intro { display:flex; justify-content:space-between; align-items:flex-end; gap:20px; margin-bottom:23px; }
        .sky-kicker { display:flex; align-items:center; gap:7px; font-size:10px; font-weight:850; letter-spacing:.11em; text-transform:uppercase; }
        .sky-intro .sky-kicker { color:var(--learn-accent); margin-bottom:9px; }
        .sky-intro h1 { font-size:clamp(31px,5vw,56px); letter-spacing:-.055em; line-height:1.04; font-weight:850; }
        .sky-intro h1 span { display:block; font-family:Georgia,serif; font-style:italic; color:var(--learn-heading-accent); }
        .sky-subtitle { margin-top:9px; font-size:13px; color:var(--learn-muted); }
        .sky-total { flex:0 0 125px; font-size:12px; color:var(--learn-muted); font-weight:700; text-align:right; }
        .sky-total-number { display:block; color:var(--learn-ink); font-size:36px; line-height:1.05; font-weight:850; letter-spacing:-.05em; }
        .sky-total-number small { font-size:21px; color:var(--learn-muted); }
        .sky-progress { background:#26352824; height:6px; border-radius:100px; overflow:hidden; margin-top:8px; }
        .sky-progress i { display:block; border-radius:inherit; background:#315c43; height:100%; transition:width .45s ease; }
        .sky-total .sky-progress { background:var(--learn-border); }
        .sky-total .sky-progress i { background:var(--learn-accent); }
        .sky-continue { width:100%; display:flex; gap:16px; align-items:center; text-align:left; padding:17px 20px; background:#e3f17e; color:#263528; border:1.5px solid #263528; border-radius:18px; box-shadow:0 4px 0 #263528; transition:transform .18s ease; }
        .sky-continue:hover { transform:translateY(-2px); }
        .sky-play { display:grid; place-items:center; background:#263528; color:#fff; width:48px; height:48px; flex-shrink:0; border-radius:50%; }
        .sky-continue-copy { display:grid; gap:3px; flex:1; min-width:0; }
        .sky-continue-copy strong { font-size:clamp(19px,3vw,25px); line-height:1.15; letter-spacing:-.035em; }
        .sky-continue-copy>span:last-child { font-size:12px; color:#435045; }
        .sky-continue-end { display:flex; gap:7px; align-items:center; font-size:12px; font-weight:750; flex-shrink:0; }
        .sky-continue-end>svg:last-child { margin-left:6px; }
        .sky-activity { margin-top:18px; padding:14px 17px; border-radius:18px; }
        .sky-activity .activity-heading { align-items:center; margin:0 0 8px; gap:8px; flex-direction:row; }
        .sky-activity .activity-heading h2 { font-size:15px; display:flex; gap:7px; align-items:center; letter-spacing:-.025em; }
        .sky-activity .activity-heading h2 svg { flex-shrink:0; color:var(--learn-accent); }
        .sky-activity .activity-month { flex:0 0 150px; }
        .sky-activity .activity-month select { min-height:36px; font-size:12px; }
        .sky-activity-link { display:flex; width:100%; gap:12px; align-items:center; justify-content:space-between; text-align:left; padding:9px 0; font-size:13px; }
        .sky-activity-link>span:first-child { display:grid; gap:3px; min-width:0; }
        .sky-activity-link strong,.sky-activity-link small { overflow-wrap:anywhere; }
        .sky-activity-link small { color:var(--learn-muted); line-height:1.45; font-size:12px; }
        .sky-activity-link>span:last-child,.sky-activity-link>a { display:flex; gap:5px; align-items:center; color:var(--learn-accent); font-weight:800; flex-shrink:0; }
        .sky-activity-link:hover>span:last-child,.sky-activity-link>a:hover { text-decoration:underline; }
        .sky-more { color:var(--learn-muted); font-size:12px; }
        .sky-more summary { cursor:pointer; font-weight:700; width:fit-content; padding:5px 0; }
        .sky-more p { line-height:1.55; margin:3px 0 5px; }
        .sky-privacy { font-size:11px; }
        .sky-library { margin-top:29px; scroll-margin-top:16px; }
        .sky-library-heading { display:flex; align-items:flex-end; justify-content:space-between; gap:15px; margin-bottom:15px; }
        .sky-library-heading h2 { font-size:clamp(24px,3vw,30px); font-weight:850; letter-spacing:-.04em; line-height:1.1; }
        .sky-library-heading p { margin-top:5px; color:var(--learn-muted); font-size:13px; }
        .sky-library-controls { display:flex; gap:12px; align-items:center; }
        .sky-search { display:flex; align-items:center; gap:8px; padding:9px 12px; background:var(--learn-surface); border:1px solid var(--learn-border); border-radius:12px; color:var(--learn-muted); min-width:0; max-width:250px; }
        .sky-search:focus-within { border-color:var(--learn-accent); outline:1px solid var(--learn-accent); }
        .sky-search input { background:transparent; outline:none; min-width:0; width:100%; color:var(--learn-ink); font-size:13px; }
        .sky-search input::-webkit-search-cancel-button { display:none; }
        .sky-text-link { color:var(--learn-accent); font-weight:800; font-size:12px; white-space:nowrap; text-decoration:underline; text-underline-offset:3px; min-height:32px; }
        .sky-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; }
        .sky-cloud { display:flex; flex-direction:column; border:1.5px solid #263528; border-radius:22px; overflow:hidden; text-align:left; color:#263528; box-shadow:0 3px 0 #263528; min-width:0; transition:transform .2s ease,box-shadow .2s ease; }
        .sky-cloud:hover { transform:translateY(-4px); box-shadow:0 7px 0 #263528; }
        .sky-art { position:relative; height:116px; display:grid; place-items:center; width:100%; overflow:hidden; border-bottom:1px solid #26352830; isolation:isolate; }
        .sky-orbit { position:absolute; inset:12px 20% -30px; border:1px dashed #26352865; border-radius:50%; transform:rotate(-12deg); }
        .sky-star { position:absolute; font-size:22px; z-index:1; color:#263528; }
        .star-one { left:13%; top:15%; }
        .star-two { right:13%; top:48%; font-size:25px; }
        .sky-illustration { width:114px; height:82px; display:grid; place-items:center; position:relative; z-index:2; }
        .sky-puff { position:absolute; bottom:9px; width:114px; height:46px; background:#fffdf2; border-radius:50px; border:2px solid #263528; box-shadow:3px 4px 0 #263528; }
        .sky-puff::before,.sky-puff::after { position:absolute; content:""; background:inherit; border:2px solid #263528; border-bottom:0; }
        .sky-puff::before { width:55px; height:51px; border-radius:50% 50% 0 0; top:-29px; left:19px; transform:rotate(-8deg); }
        .sky-puff::after { width:42px; height:39px; border-radius:50% 50% 0 0; top:-15px; right:7px; transform:rotate(12deg); }
        .sky-cloud-icon { z-index:2; transform:rotate(-8deg) translateY(3px); display:grid; place-items:center; }
        .sky-mist { position:absolute; inset:0; z-index:3; background:radial-gradient(ellipse at 15% 75%,#f8f8ef 4%,transparent 65%),radial-gradient(ellipse at 95% 18%,#faf7ef 8%,transparent 58%),#faf7ef25; backdrop-filter:blur(1px); transition:opacity .55s; pointer-events:none; }
        .sky-cleared-icon { position:absolute; z-index:4; right:10px; top:10px; border-radius:50%; width:32px; height:32px; display:grid; place-items:center; background:#315c43; color:#fff; }
        .sky-cloud-copy { display:flex; flex:1; flex-direction:column; padding:13px 14px 15px; width:100%; }
        .sky-cloud-copy h3 { font-weight:850; font-size:clamp(17px,2.3vw,22px); letter-spacing:-.03em; line-height:1.14; }
        .sky-cloud-copy>p:not(.sky-cloud-next) { font-size:12px; line-height:1.4; margin:5px 0 12px; color:#435045; }
        .sky-cloud-status { margin-top:auto; display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:12px; font-weight:850; }
        .sky-cloud-next { margin-top:7px; font-size:10px; color:#435045; line-height:1.4; }
        .sky-open { background:var(--learn-surface); border:1px solid var(--learn-border); border-radius:22px; padding:17px; }
        .sky-back { display:flex; align-items:center; gap:7px; font-weight:800; color:var(--learn-accent); font-size:13px; margin-bottom:13px; min-height:36px; }
        .sky-open-banner { color:#263528; display:flex; flex-wrap:wrap; gap:13px; align-items:center; border:1px solid #263528; padding:15px; border-radius:15px; }
        .sky-open-banner>div:nth-child(2) { flex:1; }
        .sky-open-banner strong { font-size:19px; font-weight:850; }
        .sky-open-banner p { font-size:12px; }
        .sky-open-banner .sky-progress { width:100%; margin:0; }
        .sky-list { display:flex; flex-direction:column; gap:7px; margin-top:13px; }
        .sky-lesson-row { display:flex; align-items:center; text-align:left; gap:12px; padding:13px; border:1px solid var(--learn-border); border-radius:13px; min-width:0; }
        .sky-lesson-row:hover,.sky-next-row { background:var(--learn-soft); border-color:var(--learn-accent); }
        .sky-row-icon { flex-shrink:0; color:var(--learn-accent); }
        .sky-row-copy { flex:1; display:grid; gap:3px; min-width:0; }
        .sky-row-copy strong { font-size:15px; line-height:1.2; }
        .sky-row-copy small { color:var(--learn-muted); font-size:12px; line-height:1.4; }
        .sky-next-tag { color:var(--learn-accent); font-size:11px; font-weight:850; }
        .sky-row-end { display:flex; gap:7px; align-items:center; font-size:11px; font-weight:800; color:var(--learn-accent); flex-shrink:0; }
        .sky-challenge { border:1px dashed var(--learn-border); border-radius:13px; margin-top:13px; overflow:hidden; }
        .sky-challenge-toggle { display:flex; gap:12px; padding:14px; align-items:center; width:100%; text-align:left; color:var(--learn-accent); }
        .sky-challenge-toggle>span { display:grid; flex:1; gap:2px; }
        .sky-challenge-toggle small { color:var(--learn-muted); font-size:11px; }
        .sky-challenge-body { padding:0 15px 15px; font-size:14px; line-height:1.6; }
        .sky-challenge-choices { display:grid; gap:8px; margin:11px 0; }
        .sky-challenge-choices button { text-align:left; border:1px solid var(--learn-border); padding:10px 13px; border-radius:10px; background:var(--learn-bg); }
        .sky-challenge-choices button:not(:disabled):hover { border-color:var(--learn-accent); }
        .sky-challenge-choices button.sky-correct { background:#c6e9d5; color:#263528; border-color:#315c43; }
        .sky-challenge-choices button.sky-incorrect { background:#ffd4bc; color:#263528; border-color:#a76535; }
        .sky-no-results { color:var(--learn-muted); text-align:center; padding:20px; }
        .sky-footer { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; border-top:1px solid var(--learn-border); margin-top:27px; padding-top:15px; color:var(--learn-muted); font-size:12px; }
        .sky-footer a { display:flex; gap:6px; align-items:center; color:var(--learn-accent); font-weight:800; }
        .sky-word { margin-top:15px; background:var(--learn-soft); padding:11px 13px; border-radius:12px; border:1px solid var(--learn-border); }
        .sky-word summary { cursor:pointer; color:var(--learn-accent); font-weight:800; font-size:14px; }
        .sky-word summary span { font-size:11px; font-weight:650; margin-left:6px; }
        .sky-word p { font-size:14px; margin-top:8px; line-height:1.55; }
        .sky-teachback { text-align:left; margin-top:16px; border:1px solid var(--learn-border); border-radius:12px; padding:13px; background:var(--learn-soft); font-size:14px; }
        .sky-teachback strong { display:block; margin-bottom:6px; color:var(--learn-accent); }
        .sky-source { text-align:left; font-size:12px; color:var(--learn-muted); margin-top:16px; }
        .sky-source summary { cursor:pointer; font-weight:750; }
        .sky-source a { display:inline-block; margin-top:8px; color:var(--learn-accent); text-decoration:underline; overflow-wrap:anywhere; }
        @media(max-width:720px) { .sky-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; } .sky-art { height:96px; } .sky-library-heading { align-items:stretch; flex-direction:column; gap:12px; } .sky-search { max-width:none; flex:1; } }
        @media(max-width:560px) {
          .money101-learn>header>div { padding:12px 16px; gap:8px; }
          .money101-learn>header nav { flex:1 1 100%; justify-content:space-between; gap:4px; }
          .money101-learn>header nav>a,.money101-learn>header nav>span { padding:8px 5px; gap:4px; font-size:12px; }
          .money101-learn>header nav>button { height:36px; min-width:36px; padding:5px; }
          .money101-learn>header nav svg { width:16px; }
        }
        @media(max-width:440px) { .sky-intro { gap:7px; align-items:flex-end; } .sky-total { flex:0 0 75px; font-size:10px; } .sky-total-number { font-size:29px; } .sky-total-number small { font-size:16px; } .sky-continue { padding:13px 11px; gap:9px; } .sky-play { width:34px; height:34px; } .sky-play svg { width:20px; } .sky-continue-end { flex-direction:column; gap:3px; font-size:10px; } .sky-continue-end>svg:last-child { display:none; } .sky-activity { padding:12px; } .sky-activity .activity-heading h2 { font-size:13px; } .sky-activity .activity-month { flex-basis:118px; } .sky-activity-link { align-items:flex-start; gap:7px; } .sky-activity-link>a { font-size:11px; flex-shrink:1; } .sky-cloud-copy { padding:10px; } .sky-cloud-copy>p:not(.sky-cloud-next) { font-size:11px; } .sky-cloud-next { font-size:10px; } .sky-art { height:86px; } .sky-illustration { transform:scale(.8); } .sky-open { padding:10px; } .sky-lesson-row { padding:10px; gap:8px; } .sky-row-end>svg { width:14px; } .sky-row-copy strong { font-size:14px; } }
        @media(prefers-reduced-motion:reduce) { .money101-learn *, .money101-learn *::before, .money101-learn *::after { animation:none !important; transition:none !important; scroll-behavior:auto !important; } }
      `}</style>
      {/* Keep the existing dashboard route and Money 101 logo. */}
      <header className="border-b border-[color:var(--learn-border)] bg-[var(--learn-surface)]">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <Link
            to="/dashboard"
            className="text-2xl font-extrabold tracking-tight text-[color:var(--learn-accent)]"
          >
            money<span className="text-[#de9256]">101.</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-2" aria-label="Main navigation">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[color:var(--learn-muted)] transition hover:bg-[var(--learn-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--learn-accent)]"
            >
              <ArrowLeft size={17} />
              <span>Dashboard</span>
            </Link>
            <span aria-current="page" className="flex items-center gap-2 rounded-xl bg-[var(--learn-soft)] px-3 py-2 text-sm font-bold text-[color:var(--learn-accent)]">
              <BookOpen size={17} />
              Learn
            </span>
            <Link to="/money-lab" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[color:var(--learn-muted)] transition hover:bg-[var(--learn-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--learn-accent)]"><Calculator size={17} /> Money Lab</Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-full border border-[color:var(--learn-border)] bg-[var(--learn-surface)] px-3 text-sm font-bold text-[color:var(--learn-ink)] transition hover:bg-[var(--learn-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--learn-accent)]"
            >
              {isDarkMode ? <Sun size={19} /> : <Moon size={19} />}
              <span className="hidden sm:inline">{isDarkMode ? "Light" : "Dark"}</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="sky-main mx-auto max-w-[1120px] px-4 pb-10 pt-7 sm:px-8 sm:pt-10">
        <section className="sky-intro">
          <div>
            <p className="sky-kicker"><GraduationCap size={17} /> THE MONEY CLASS</p>
            <h1>Money school.<span> Minus the boring.</span></h1>
            <p className="sky-subtitle">Find your way through money, one little cloud at a time.</p>
          </div>
          <div className="sky-total" aria-label={`${completedCount} of ${lessons.length} lessons completed`}>
            <span className="sky-total-number">{completedCount}<small>/{lessons.length}</small></span>
            <span>lessons cleared</span>
            <div className="sky-progress"><i style={{ width: `${completedCount / lessons.length * 100}%` }} /></div>
          </div>
        </section>

        <button type="button" className="sky-continue" onClick={() => openLesson(featured)}>
          <span className="sky-play"><ArrowRight size={25} /></span>
          <span className="sky-continue-copy">
            <span className="sky-kicker">{completedCount === lessons.length ? "All lessons cleared · revisit" : progress[featured.id] && !progress[featured.id].completed ? "Pick up where you left off" : "Continue · your next step"}</span>
            <strong>{featured.title}</strong>
            <span>{featured.description}{isAnimatedLesson(featured.id) ? " · Interactive story" : ""}</span>
          </span>
          <span className="sky-continue-end"><Clock size={15} /> {featured.time}<ArrowRight size={20} /></span>
        </button>

        <section className="m101-activity-home sky-activity" aria-labelledby="activity-title">
          <div className="activity-heading">
            <div><h2 id="activity-title"><Wallet size={20} /> Learn from your own money.</h2></div>
            <label className="personal-select-label activity-month"><span className="sr-only">Activity month</span>
              <select aria-label="Activity month" value={activityMonth} onChange={(event) => setActivityMonth(event.target.value)}>
                {availableMonths.map((month) => <option key={month} value={month}>{new Date(month + "-01T00:00:00Z").toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" })}</option>)}
              </select>
            </label>
          </div>
          {activitySuggestions.length ? (
            <>
              <button type="button" className="sky-activity-link" onClick={() => openLesson(lessons.find(l => l.id === activitySuggestions[0].lessonId)!, true)}>
                <span><strong>{activitySuggestions[0].reason}</strong><small>{activitySuggestions[0].detail}</small></span>
                <span>Explore <ArrowRight size={17} /></span>
              </button>
              {activitySuggestions.length > 1 && (
                <details className="sky-more"><summary>More connections</summary>
                  {activitySuggestions.slice(1).map(idea => <button type="button" className="sky-activity-link" key={idea.lessonId} onClick={() => openLesson(lessons.find(l => l.id === idea.lessonId)!, true)}><span><strong>{idea.reason}</strong><small>{idea.detail}</small></span><span>Explore <ArrowRight size={17} /></span></button>)}
                </details>
              )}
            </>
          ) : (
            <div className="sky-activity-link sky-activity-empty"><span><strong>Make your first connection.</strong><small>Record a purchase or goal to see how a lesson relates to it.</small></span><Link to="/dashboard">Open dashboard <ArrowRight size={17} /></Link></div>
          )}
          <details className="sky-more sky-privacy"><summary>About your activity</summary><p>Uses amounts recorded on this device, not a connected bank account. Transactions and budgets follow the selected month; savings goals show their current recorded state.{financialActivity.starterCount > 0 ? " Recognizable dashboard starter entries are excluded." : ""}{financialActivity.skipped > 0 || financialActivity.unavailable ? " Invalid or unreadable records were skipped." : ""}</p></details>
        </section>

        <section ref={libraryRef} id="lesson-library" className="sky-library">
          <div className="sky-library-heading">
            <div>
              <h2 ref={libraryTitleRef} tabIndex={-1}>{searchTerm ? "Search results" : activeCategory === "All Topics" ? allLessons ? "All lessons" : "Your learning sky" : activeCloud?.title}</h2>
              <p>{searchTerm ? `${filteredLessons.length} matching lessons` : allLessons ? "Explore the complete beginner collection." : activeCloud ? activeCloud.description : "Pick any cloud. Everything is open to you."}</p>
            </div>
            <div className="sky-library-controls">
              <label className="sky-search">
                <Search size={18} className="shrink-0" />
                <input aria-label="Search lessons" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Find a lesson..." />
                {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X size={18} /></button>}
              </label>
              <button type="button" className="sky-text-link" onClick={() => { chooseTopic("All Topics"); setAllLessons(true); }}>All lessons</button>
            </div>
          </div>

          {!searchTerm && !allLessons && !activeCloud ? (
            <div className="sky-grid" aria-label="Six learning clouds">
              {clouds.map(cloud => {
                const done = cloud.ids.filter(id => progress[id]?.completed).length;
                const ratio = done / cloud.ids.length;
                const CloudIcon = cloud.icon;
                return (
                  <button type="button" className="sky-cloud" key={cloud.category}
                    style={{ background: cloud.color }}
                    onClick={() => chooseTopic(cloud.category)}
                    aria-label={`${cloud.title}, ${done} of ${cloud.ids.length} lessons complete, open cloud`}>
                    <div className="sky-art" style={{ background: cloud.sky }} aria-hidden="true">
                      <span className="sky-star star-one">✦</span><span className="sky-star star-two">✧</span>
                      <span className="sky-orbit" />
                      <div className="sky-illustration">
                        <span className="sky-puff" />
                        <span className="sky-cloud-icon"><CloudIcon size={34} strokeWidth={1.8} /></span>
                      </div>
                      <div className="sky-mist" style={{ opacity: (1 - ratio) * .7 }} />
                      {ratio === 1 && <span className="sky-cleared-icon"><Check size={20} strokeWidth={3} /></span>}
                    </div>
                    <div className="sky-cloud-copy">
                      <h3>{cloud.title}</h3>
                      <p>{cloud.description}</p>
                      <div className="sky-cloud-status"><span>{ratio === 1 ? "Cloud cleared!" : done ? `${done}/${cloud.ids.length} cleared` : "Peek inside"}</span><ArrowRight size={18} /></div>
                      <div className="sky-progress" role="progressbar" aria-label={`${cloud.title} progress`} aria-valuenow={done} aria-valuemax={cloud.ids.length} aria-valuemin={0}><i style={{ width: `${ratio * 100}%` }} /></div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="sky-open">
              <button type="button" className="sky-back" onClick={() => chooseTopic("All Topics")}><ArrowLeft size={18} /> Back to clouds</button>
              {activeCloud && !searchTerm && !allLessons && (
                <div className="sky-open-banner" style={{ background: activeCloud.color }}>
                  <activeCloud.icon size={36} strokeWidth={1.8} />
                  <div><strong>{activeCloud.ids.filter(id => progress[id]?.completed).length} of {activeCloud.ids.length} lessons cleared</strong></div>
                  <div className="sky-progress"><i style={{ width: `${activeCloud.ids.filter(id => progress[id]?.completed).length / activeCloud.ids.length * 100}%` }} /></div>
                </div>
              )}
              {filteredLessons.length ? (
                <div className="sky-list" aria-label="Lessons">
                  {filteredLessons.map(lesson => {
                    const done = progress[lesson.id]?.completed;
                    const next = activeCloud && !searchTerm && !allLessons && activeCloud.ids.find(id => !progress[id]?.completed) === lesson.id;
                    return (
                      <button type="button" className={`sky-lesson-row ${next ? "sky-next-row" : ""}`} key={lesson.id} onClick={() => openLesson(lesson)}>
                        <span className="sky-row-icon">{done ? <CheckCircle2 size={23} /> : next ? <ArrowRight size={22} /> : <BookOpen size={20} />}</span>
                        <span className="sky-row-copy"><strong>{lesson.title}</strong><small>{lesson.description}</small>{isAnimatedLesson(lesson.id) && <span className="sky-next-tag">Interactive story</span>}{next && <span className="sky-next-tag">Next up</span>}</span>
                        <span className="sky-row-end"><span>{done ? "Completed" : progress[lesson.id] ? "Resume" : lesson.time}</span><ArrowRight size={19} /></span>
                      </button>
                    );
                  })}
                </div>
              ) : <p className="sky-no-results">No lessons found. Try a different word, or go back to your clouds.</p>}
              {activeCloud && !searchTerm && !allLessons && (
                <div className="sky-challenge">
                  <button className="sky-challenge-toggle" type="button" aria-expanded={challengeOpen} onClick={() => { setChallengeOpen(!challengeOpen); setChallengeAnswer(null); }}>
                    <Trophy size={23} /><span><strong>{challenges[activeCloud.category] ? "Challenge completed" : "Final challenge"}</strong><small>One real-life situation · optional</small></span><ChevronDown size={19} style={{ transform: challengeOpen ? "rotate(180deg)" : undefined }} />
                  </button>
                  {challengeOpen && <div className="sky-challenge-body">
                    <p className="font-bold">{activeCloud.challenge.prompt}</p>
                    <div className="sky-challenge-choices">
                      {activeCloud.challenge.choices.map((choice, i) => <button type="button" key={choice} disabled={challengeAnswer !== null} className={challengeAnswer === null ? "" : i === activeCloud.challenge.correct ? "sky-correct" : i === challengeAnswer ? "sky-incorrect" : ""} onClick={() => {
                        setChallengeAnswer(i);
                        if (i === activeCloud.challenge.correct) setChallenges(previous => ({ ...previous, [activeCloud.category]: true }));
                      }}>{choice}</button>)}
                    </div>
                    {challengeAnswer !== null && <div role="status"><strong>{challengeAnswer === activeCloud.challenge.correct ? "Nice work!" : "Not quite. Try again."}</strong><p>{activeCloud.challenge.explanation}</p><button type="button" className="sky-text-link" onClick={() => setChallengeAnswer(null)}>Try again</button></div>}
                  </div>}
                </div>
              )}
            </div>
          )}
        </section>

        <footer className="sky-footer">
          <p>Financial education, one small step at a time.</p>
          <Link to="/dashboard">Back to my money <ArrowRight size={17} /></Link>
        </footer>
      </main>

      {/* Accessible, step-by-step lesson workbook; its position is saved in this browser. */}
      <dialog
        ref={dialogRef}
        onClose={closePreview}
        onClick={(event) => { if (event.target === event.currentTarget) closePreview(); }}
        aria-labelledby="learn-preview-title"
        className={`m101-reader fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[730px] overflow-y-auto rounded-3xl border-2 border-[color:var(--learn-border)] bg-[var(--learn-surface)] p-0 text-[color:var(--learn-ink)] shadow-xl backdrop:bg-[#20392d]/65 ${isAnimatedLesson(selectedLesson?.id) && currentStep < 3 ? "ci-story-reader" : ""}`}
      >
        {selectedLesson && activeContent && (
          <div className={`reader-inner ${isAnimatedLesson(selectedLesson.id) && currentStep < 3 ? "ci-reader-read" : ""}`}>
            <header className="reader-header">
              <div className="min-w-0">
                <p className="text-xs font-extrabold uppercase tracking-widest text-[color:var(--learn-muted)]">{currentCloud?.title ?? selectedLesson.category}</p>
                <h2 id="learn-preview-title" className="mt-1 text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">{selectedLesson.title}</h2>
              </div>
              <button type="button" aria-label="Close lesson" onClick={closePreview} className="shrink-0 rounded-full border border-[color:var(--learn-border)] p-2 hover:bg-[var(--learn-soft)]"><X size={21} /></button>
            </header>
            <div className="reader-track" aria-label={currentStep === 6 ? "Lesson finished" : `Lesson step ${currentStep + 1} of 6`}>
              {Array.from({ length: 6 }, (_, i) => <span key={i} className={i < currentStep ? "done" : i === currentStep ? "current" : ""} />)}
            </div>
            <div className="reader-caption">
              <span>{currentStep < 3 ? `${isAnimatedLesson(selectedLesson.id) ? "Story" : "Read"} · ${currentStep + 1} of 3` : currentStep < 6 ? `Knowledge check · ${currentStep - 2} of 3` : "Knowledge check finished"}</span>
              <span>{currentStep < 3 ? selectedLesson.time + " full lesson" : currentStep < 6 ? "3 questions" : "Your result"}</span>
            </div>

            {fromActivity && personalSection}
            {currentStep < 3 && (
              <section className="reader-body" key={`read-${currentStep}`}>
                <h3 tabIndex={-1} ref={stepHeadingRef} className="reader-heading">{selectedLesson.id === 6 ? ["A little money seed.", "What if we leave it longer?", "The other side of growth."][currentStep] : activeContent.pages[currentStep].heading}</h3>
                {isAnimatedLesson(selectedLesson.id) ? <Suspense fallback={<p role="status" className="reader-prose">Getting your story ready…</p>}>{selectedLesson.id === 6 ? <CompoundInterestStory key={currentStep} scene={currentStep} /> : <InteractiveLessonStory key={`${selectedLesson.id}-${currentStep}`} lessonId={selectedLesson.id} scene={currentStep} />}</Suspense> : <p className="reader-prose">{activeContent.pages[currentStep].body}</p>}
                {activeContent.pages[currentStep].term && (
                  <details className="sky-word" key={`word-${currentStep}`}>
                    <summary>{activeContent.pages[currentStep].term.word} <span>Tap for meaning</span></summary>
                    <p>{activeContent.pages[currentStep].term.meaning}</p>
                  </details>
                )}
                {!isAnimatedLesson(selectedLesson.id) && activeContent.pages[currentStep].example && (
                  <div className="reader-example">
                    <h4><Wallet size={20} /> {activeContent.pages[currentStep].example.label}</h4>
                    <dl>
                      {activeContent.pages[currentStep].example.rows.map(([name, amount], i, rows) => (
                        <div key={name} className={i === rows.length - 1 ? "example-total" : ""}><dt>{name}</dt><dd>{amount}</dd></div>
                      ))}
                    </dl>
                  </div>
                )}
                <aside className="reader-note">
                  <Lightbulb size={22} className="shrink-0" />
                  <div><strong>Remember this.</strong><p>{activeContent.pages[currentStep].note}</p></div>
                </aside>
                {currentStep === 2 && selectedLesson.id === 5 && <Link to="/money-lab?tool=emi" className="mt-4 mr-3 inline-flex items-center gap-2 text-sm font-extrabold text-[color:var(--learn-accent)] hover:underline"><Calculator size={18} /> Explore loan repayments <ArrowRight size={17} /></Link>}
                {currentStep === 2 && activeContent.lab && (
                  <Link to={`/money-lab${activeContent.lab}`} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[color:var(--learn-border)] bg-[var(--learn-soft)] px-4 py-3 text-sm font-extrabold text-[color:var(--learn-accent)] hover:underline"><Calculator size={18} /> Try it in Money Lab <ArrowRight size={17} /></Link>
                )}
              </section>
            )}

            {currentStep >= 3 && currentStep < 6 && activeQuestion && (
              <section className="reader-body" key={`quiz-${currentStep}`}>
                <h3 tabIndex={-1} ref={stepHeadingRef} className="reader-heading">{activeQuestion.prompt}</h3>
                <p className="reader-prose reader-question-copy">Choose one answer.</p>
                <fieldset className="reader-choices">
                  <legend className="sr-only">Choose your answer</legend>
                  {activeQuestion.choices.map((answer, i) => {
                    const checked = checkedAnswer !== null;
                    const chosen = checked ? checkedAnswer === i : selectedAnswer === i;
                    const state = checked && i === activeQuestion.correct ? "correct" : checked && chosen ? "incorrect" : chosen ? "selected" : "";
                    return (
                      <label className={`reader-choice ${state}`} key={answer}>
                        <input type="radio" name="quiz-answer" value={i} checked={chosen} disabled={checked} onChange={() => setSelectedAnswer(i)} />
                        <span className="choice-letter" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
                        <span>{answer}</span>
                        {checked && i === activeQuestion.correct ? <CheckCircle2 size={22} className="shrink-0" /> : checked && chosen ? <XCircle size={22} className="shrink-0" /> : null}
                      </label>
                    );
                  })}
                </fieldset>
                {checkedAnswer !== null && (
                  <div role="status" className={`reader-feedback ${checkedAnswer === activeQuestion.correct ? "correct" : "incorrect"}`}>
                    <strong>{checkedAnswer === activeQuestion.correct ? "That's right!" : "Not quite — keep going."}</strong>
                    <p>{activeQuestion.explanation}</p>
                  </div>
                )}
              </section>
            )}

            {currentStep === 6 && (
              <section className="reader-body reader-result" key="result">
                <div className={`result-sticker ${currentScore >= 2 ? "passed" : ""}`} aria-hidden="true">{currentScore >= 2 ? <Trophy size={34} /> : <BookOpen size={34} />}</div>
                <h3 tabIndex={-1} ref={stepHeadingRef} className="reader-heading">{currentScore >= 2 ? "Look at you go!" : "Keep at it."}</h3>
                <p className="reader-score"><strong>{currentScore}</strong><span> / 3 correct</span></p>
                <p className="reader-prose">{currentScore >= 2 ? "Lesson complete. One more money concept in your toolkit." : "You need 2 correct answers to complete this lesson. Review the explanations, then try again."}</p>
                <div className="reader-score-dots" aria-label={`${currentScore} of 3 correct`}>
                  {activeContent.questions.map((q, i) => <span key={q.prompt} className={activeProgress.answers[i] === q.correct ? "right" : "wrong"}>{activeProgress.answers[i] === q.correct ? <Check size={18} /> : <X size={18}/>}</span>)}
                </div>
                {activeProgress.completed && currentScore < 2 && <p className="text-sm font-semibold text-[color:var(--learn-accent)]">Your earlier completion is still saved.</p>}
                <div className="sky-teachback"><strong>Explain it to a friend.</strong><p>{activeContent.teachBack}</p></div>
                {activeContent.lab && <Link to={`/money-lab${activeContent.lab}`} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[color:var(--learn-border)] bg-[var(--learn-soft)] px-4 py-3 text-sm font-extrabold text-[color:var(--learn-accent)] hover:underline"><Calculator size={18} /> Try it in Money Lab <ArrowRight size={17} /></Link>}
                <details className="sky-source"><summary>Go deeper · official reading</summary><a href={activeContent.source.url} target="_blank" rel="noopener noreferrer">{activeContent.source.name} ↗</a>{selectedLesson.category === "Your salary" && <p>Reviewed 29 December 2026. Check current rules for the applicable year.</p>}</details>
                <div className="reader-review-list">
                  <h4 className="font-extrabold">Your answers</h4>
                  {activeContent.questions.map((q, i) => (
                    <div key={q.prompt}>
                      <span className={activeProgress.answers[i] === q.correct ? "review-right" : "review-wrong"}>{activeProgress.answers[i] === q.correct ? <CheckCircle2 size={20} /> : <XCircle size={20}/>}</span>
                      <div><strong>{q.prompt}</strong><p>{q.explanation}</p></div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {!fromActivity && personalSection}
            <footer className="reader-actions">
              {currentStep === 6 ? (
                <>
                  <button type="button" className="reader-secondary" onClick={() => restartLesson(0)}><BookOpen size={18} /> Review lesson</button>
                  <button type="button" className="reader-secondary" onClick={() => restartLesson(3)}><RotateCcw size={17} /> Retry quiz</button>
                  <button type="button" className="reader-primary" onClick={currentScore >= 2 && nextLesson ? () => openLesson(nextLesson) : closePreview}>
                    {currentScore >= 2 && nextLesson ? "Next lesson" : "Back to library"} <ArrowRight size={18} />
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="reader-secondary" onClick={currentStep === 0 ? closePreview : () => goToStep(currentStep - 1)}>
                    <ArrowLeft size={18} /> {currentStep === 0 ? "Library" : "Back"}
                  </button>
                  <span className="reader-saved"><Check size={14} /> Progress stored on this device</span>
                  {currentStep < 3 ? (
                    <button type="button" className="reader-primary" onClick={() => goToStep(currentStep + 1)}>{currentStep === 2 ? "Start quiz" : "Continue"} <ArrowRight size={18} /></button>
                  ) : checkedAnswer === null ? (
                    <button type="button" className="reader-primary" disabled={selectedAnswer === null} onClick={checkAnswer}>Check answer <ArrowRight size={18} /></button>
                  ) : (
                    <button type="button" className="reader-primary" onClick={() => goToStep(currentStep + 1)}>{currentStep === 5 ? "See results" : "Next question"} <ArrowRight size={18} /></button>
                  )}
                </>
              )}
            </footer>
          </div>
        )}
      </dialog>
    </div>
  );
}

export default Learn;
