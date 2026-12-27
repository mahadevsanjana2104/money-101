import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  PiggyBank,
  Wallet,
  TrendingUp,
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

const lessons = [
  {
    id: 1,
    title: "Budgeting Basics",
    category: "Managing Money",
    description: "Understand how to plan your income and control your spending.",
    time: "5 min",
    level: "Beginner",
    icon: Wallet,
    color: "bg-[#eaf3e9] text-[#315c43]",
    introduction:
      "Budgeting means creating a plan for how you will use your money. It helps you understand how much you earn, spend and save.",
  },
  {
    id: 2,
    title: "Needs vs Wants",
    category: "Managing Money",
    description: "Learn to distinguish essential expenses from non-essential spending.",
    time: "4 min",
    level: "Beginner",
    icon: Lightbulb,
    color: "bg-[#fff1df] text-[#a76535]",
    introduction:
      "Needs are things required for everyday living, while wants are things that make life more enjoyable but are not essential.",
  },
  {
    id: 3,
    title: "Building an Emergency Fund",
    category: "Saving Money",
    description: "Discover why emergency savings matter and how to start building them.",
    time: "6 min",
    level: "Beginner",
    icon: PiggyBank,
    color: "bg-[#eaf3e9] text-[#47734f]",
    introduction:
      "An emergency fund is money kept aside for unexpected expenses such as medical bills, repairs or sudden loss of income.",
  },
  {
    id: 4,
    title: "Understanding Savings",
    category: "Saving Money",
    description: "Explore saving habits and ways to achieve your financial goals.",
    time: "5 min",
    level: "Beginner",
    icon: TrendingUp,
    color: "bg-[#f0ebf7] text-[#79639e]",
    introduction:
      "Saving means setting aside a portion of your income instead of spending all of it. Regular saving can help you prepare for future goals.",
  },
  {
    id: 5,
    title: "Simple Interest",
    category: "Interest & Inflation",
    description: "Understand how interest is calculated on your original amount.",
    time: "5 min",
    level: "Beginner",
    icon: TrendingUp,
    color: "bg-[#eaf3e9] text-[#315c43]",
    introduction:
      "Simple interest is calculated only on the original amount of money invested or borrowed.",
  },
  {
    id: 6,
    title: "Compound Interest",
    category: "Interest & Inflation",
    description: "Discover how interest can earn additional interest over time.",
    time: "7 min",
    level: "Beginner",
    icon: TrendingUp,
    color: "bg-[#fff1df] text-[#a76535]",
    introduction:
      "Compound interest is interest calculated on both the original amount and the interest accumulated over time.",
  },
  {
    id: 7,
    title: "Understanding Inflation",
    category: "Interest & Inflation",
    description: "Learn why prices increase and how inflation affects purchasing power.",
    time: "6 min",
    level: "Beginner",
    icon: Lightbulb,
    color: "bg-[#f0ebf7] text-[#79639e]",
    introduction:
      "Inflation is the general increase in prices over time. As prices rise, the same amount of money buys fewer goods and services.",
  },
  {
    id: 8,
    title: "Introduction to SIPs",
    category: "Investing Basics",
    description: "Understand how Systematic Investment Plans work.",
    time: "7 min",
    level: "Beginner",
    icon: TrendingUp,
    color: "bg-[#eaf3e9] text-[#47734f]",
    introduction:
      "A Systematic Investment Plan (SIP) allows you to invest a fixed amount regularly in a mutual fund. Returns are not guaranteed.",
  },
  {
    id: 9,
    title: "Mutual Funds Explained",
    category: "Investing Basics",
    description: "Learn how mutual funds collect and invest money from multiple investors.",
    time: "8 min",
    level: "Beginner",
    icon: GraduationCap,
    color: "bg-[#fff1df] text-[#a76535]",
    introduction:
      "A mutual fund pools money from multiple investors and invests it in assets such as shares or bonds. Its value can go up or down.",
  },
  {
    id: 10,
    title: "Investing Fundamentals",
    category: "Investing Basics",
    description: "Explore risk, returns, diversification and long-term investing.",
    time: "8 min",
    level: "Beginner",
    icon: BookOpen,
    color: "bg-[#f0ebf7] text-[#79639e]",
    introduction:
      "Investing means putting money into assets with the aim of growing its value over time. Every investment carries some level of risk.",
  },
];

const topics = [
  {
    category: "Managing Money",
    title: "Make money make sense.",
    description: "Spending, budgeting and everyday choices.",
    icon: Wallet,
    color: "bg-[#ffd4bc]",
    symbol: "✿",
  },
  {
    category: "Saving Money",
    title: "Future you says thanks.",
    description: "Create a cushion and save for what matters.",
    icon: PiggyBank,
    color: "bg-[#c6e9d5]",
    symbol: "✦",
  },
  {
    category: "Interest & Inflation",
    title: "The money time machine.",
    description: "Find out what happens to money over time.",
    icon: Clock,
    color: "bg-[#ded3fa]",
    symbol: "↗",
  },
  {
    category: "Investing Basics",
    title: "Let's talk investing.",
    description: "Get familiar with funds, risk and investing.",
    icon: TrendingUp,
    color: "bg-[#f8e59a]",
    symbol: "◈",
  },
];

const categories = ["All Topics", ...topics.map((topic) => topic.category)];

type Lesson = (typeof lessons)[number];

type LessonPage = {
  heading: string;
  body: string;
  note: string;
  example?: { label: string; rows: [string, string][] };
};
type Question = { prompt: string; choices: [string, string, string]; correct: number; explanation: string };
type LessonContent = { pages: [LessonPage, LessonPage, LessonPage]; questions: [Question, Question, Question] };

const lessonContent: Record<number, LessonContent> = {
  1: {
    pages: [
      { heading: "Give every rupee a job.", body: "A budget is a plan for your money, not a punishment. Start by listing the income you expect to receive and the expenses you expect to pay. The difference tells you how much is available for savings, other spending or unexpected costs.", note: "A budget is a plan; your tracker records what actually happened." },
      { heading: "A month in Asha's wallet.", body: "Asha receives ₹12,000 in a month. She estimates ₹6,000 in essential expenses and ₹3,000 in flexible spending. That leaves ₹3,000 available for savings or other priorities. If her groceries cost more than expected, her available amount changes.", example: { label: "Asha's example monthly plan", rows: [["Income", "₹12,000"], ["Essential expenses", "− ₹6,000"], ["Flexible spending", "− ₹3,000"], ["Available for other priorities", "₹3,000"]] }, note: "Income − planned expenses = money still available." },
      { heading: "Plans are allowed to change.", body: "A budget works best when it reflects real life. Compare planned spending with your actual transactions. If one category goes over its limit, you can revisit the plan for the rest of the month. Budgets can be different from one month to the next.", note: "A category budget is a spending limit, not an extra source of money." }
    ],
    questions: [
      { prompt: "What is the main purpose of a budget?", choices: ["To stop all spending", "To plan where your money goes", "To increase your income automatically"], correct: 1, explanation: "Budgeting helps you plan your income, spending and savings. It does not require stopping all spending." },
      { prompt: "You receive ₹10,000 and plan to spend ₹7,500. How much remains?", choices: ["₹2,500", "₹7,500", "₹17,500"], correct: 0, explanation: "₹10,000 − ₹7,500 = ₹2,500." },
      { prompt: "Your food expenses exceed your budget. What does that mean?", choices: ["Your total income has doubled", "Your recorded transactions should be deleted", "Your food spending is above the planned limit"], correct: 2, explanation: "A budget compares actual spending with a planned limit. The record is still useful." }
    ]
  },
  2: {
    pages: [
      { heading: "What matters in this moment?", body: "A need is something essential in a particular situation; a want is something optional that adds enjoyment or convenience. Food, basic housing and necessary transport are examples of needs. A premium upgrade may be a want, even when the underlying item is a need.", note: "Needs and wants depend on a person's situation, not on a fixed list." },
      { heading: "Same category, different purpose.", body: "Nila needs transport to a class. Compare a bus ticket that gets her there with a more expensive optional ride. Both are transport expenses, but the extra convenience may be a want if the bus is suitable. If accessibility or safety makes the bus unsuitable, the ride may instead meet a need.", example: { label: "Example choices", rows: [["Basic bus fare", "₹30"], ["Optional ride fare", "₹180"], ["Difference", "₹150"]] }, note: "Cost alone does not decide whether something is essential." },
      { heading: "Make room for enjoyment.", body: "Identifying a want is not the same as saying it is bad. Optional purchases can be part of a balanced plan. Thinking about urgency, alternatives and your other priorities helps you understand the trade-offs before choosing.", note: "The goal is intentional spending, not guilt." }
    ],
    questions: [
      { prompt: "Which is generally an essential expense?", choices: ["A second pair of headphones for style", "An optional streaming upgrade", "Basic groceries"], correct: 2, explanation: "Basic food is an everyday necessity; optional upgrades are usually wants." },
      { prompt: "Does a need always cost less than a want?", choices: ["No, cost alone does not determine necessity", "Yes, always", "Only when paid in cash"], correct: 0, explanation: "Expensive expenses can be essential. Context and purpose matter." },
      { prompt: "What is the best description of a want?", choices: ["An expense that must never be allowed", "An optional purchase that may add enjoyment", "Any expense above ₹100"], correct: 1, explanation: "Wants are optional, but they can still have a place in a budget." }
    ]
  },
  3: {
    pages: [
      { heading: "An umbrella for a rainy day.", body: "An emergency fund is money set aside for unexpected essential costs, such as a necessary repair or an interruption in income. It is separate from money intended for regular purchases or planned holidays.", note: "An emergency fund helps provide a cushion; it cannot prevent emergencies." },
      { heading: "What could a cushion cover?", body: "Imagine Ravi's essential expenses are ₹10,000 each month. If he has ₹25,000 set aside, that would cover two and a half months at those assumed expense levels. Real expenses can vary, so this is an illustration rather than a guarantee.", example: { label: "Ravi's hypothetical cushion", rows: [["Monthly essentials", "₹10,000"], ["Emergency savings", "₹25,000"], ["Months covered", "2.5"]] }, note: "Months of coverage = available emergency savings ÷ monthly essential expenses." },
      { heading: "Accessible means useful.", body: "Liquidity describes how readily money can be accessed. An emergency may happen at short notice, so access matters as well as the amount saved. A fund for unpredictable expenses serves a different purpose from savings for a planned purchase.", note: "Emergency savings targets vary with income stability, obligations and circumstances." }
    ],
    questions: [
      { prompt: "What is an emergency fund generally for?", choices: ["Unexpected essential expenses", "Guaranteed investment profits", "An already planned holiday"], correct: 0, explanation: "Emergency savings are for unplanned essential expenses or income interruptions." },
      { prompt: "₹24,000 in savings and ₹8,000 in monthly essentials covers how many months?", choices: ["2 months", "3 months", "8 months"], correct: 1, explanation: "₹24,000 ÷ ₹8,000 = 3 months at that assumed spending level." },
      { prompt: "What does liquidity mean?", choices: ["How much money an asset guarantees to earn", "The number of budgets you have", "How readily money can be accessed"], correct: 2, explanation: "Liquidity concerns access to money, not a guaranteed return." }
    ]
  },
  4: {
    pages: [
      { heading: "Saving has a purpose.", body: "Saving means setting money aside instead of spending it now. Goals give that money a purpose: a course, a device, a trip, or unexpected costs. A goal becomes easier to measure when it has a target amount and a time frame.", note: "Savings are what you set aside; a savings goal describes what you want to reach." },
      { heading: "Make a goal measurable.", body: "Meera wants ₹18,000 for a course in six months and has already saved ₹6,000. If she saves an equal amount each month and there is no interest or additional cost, the calculation is straightforward.", example: { label: "Meera's course goal", rows: [["Target", "₹18,000"], ["Already saved", "₹6,000"], ["Remaining", "₹12,000"], ["6 equal monthly contributions", "₹2,000 each"]] }, note: "Monthly amount = remaining target ÷ months remaining." },
      { heading: "Small contributions still count.", body: "Savings progress is the fraction of your target that you have reached. In the example, Meera starts at one-third of her goal. If her available income changes, the monthly contribution or timeline can change too.", note: "Progress is not the same as money remaining: 50% saved means half the target is still left." }
    ],
    questions: [
      { prompt: "Which detail makes a savings goal easier to measure?", choices: ["A vague intention", "A target amount and timeline", "A random daily expense"], correct: 1, explanation: "A target and timeline make progress and remaining contributions easier to calculate." },
      { prompt: "Your target is ₹20,000 and you saved ₹8,000. How much is left?", choices: ["₹12,000", "₹28,000", "₹8,000"], correct: 0, explanation: "₹20,000 − ₹8,000 = ₹12,000." },
      { prompt: "₹5,000 saved toward a ₹10,000 target equals what progress?", choices: ["5%", "10%", "50%"], correct: 2, explanation: "₹5,000 ÷ ₹10,000 × 100 = 50%." }
    ]
  },
  5: {
    pages: [
      { heading: "Interest on the starting amount.", body: "Simple interest is calculated on the principal, meaning the original amount. At a fixed simple annual interest rate, the interest for each full year is the same if the principal stays unchanged. It can describe money earned or money owed.", note: "Simple interest = principal × annual rate (as a decimal) × years." },
      { heading: "Do the maths with ₹10,000.", body: "Suppose ₹10,000 earns simple interest at a hypothetical 5% per year for two years, with no fees, taxes or changes to the principal. Convert 5% to 0.05, then multiply.", example: { label: "Illustrative simple interest", rows: [["Principal", "₹10,000"], ["Interest in year 1", "₹500"], ["Interest in year 2", "₹500"], ["Total amount", "₹11,000"]] }, note: "Interest earned is ₹1,000; total amount includes the original ₹10,000." },
      { heading: "Interest can work in either direction.", body: "Interest can represent earnings on savings or a cost of borrowing. A stated annual rate by itself does not describe every loan or account: actual charges, repayment schedules, fees and compounding rules may change the outcome.", note: "This example uses fixed simple interest, not a real product quotation." }
    ],
    questions: [
      { prompt: "What does simple interest use as its calculation base?", choices: ["The interest earned last year", "The original principal", "An inflation index"], correct: 1, explanation: "Simple interest uses the original principal rather than accumulated interest." },
      { prompt: "₹5,000 at 4% simple annual interest for 1 year earns how much?", choices: ["₹200", "₹20", "₹5,200 in interest alone"], correct: 0, explanation: "₹5,000 × 0.04 × 1 = ₹200 in interest." },
      { prompt: "At a fixed simple rate with unchanged principal, yearly interest is…", choices: ["Always doubled", "Always zero after year one", "The same each year"], correct: 2, explanation: "Each year's interest uses the same principal and fixed rate." }
    ]
  },
  6: {
    pages: [
      { heading: "Interest on interest.", body: "Compound interest is calculated on the principal plus previously accumulated interest that remains in the account. With a positive fixed rate and no withdrawals, the amount used for the calculation grows. Compounding can also increase debts.", note: "The timing of compounding matters: annual and monthly compounding can produce different results." },
      { heading: "Watch the second year.", body: "Imagine a starting amount of ₹10,000 growing at a hypothetical 10% per year, compounded annually, without fees, taxes or withdrawals. In year two, interest is calculated on ₹11,000, not ₹10,000.", example: { label: "Two years of annual compounding", rows: [["Starting amount", "₹10,000"], ["After year 1", "₹11,000"], ["Year 2 interest", "₹1,100"], ["After year 2", "₹12,100"]] }, note: "The total interest is ₹2,100, compared with ₹2,000 under simple interest in the same example." },
      { heading: "Growth is not a promise.", body: "A compound interest formula models a stated rate and frequency. With annual compounding, the model is principal × (1 + annual rate)^years. Investment values may fluctuate, and returns, fees and taxes can change actual results.", note: "The example demonstrates maths, not a predicted investment return." }
    ],
    questions: [
      { prompt: "What makes compound interest different from simple interest?", choices: ["It always earns 10%", "It never uses the principal", "It can include previously accumulated interest"], correct: 2, explanation: "Compound interest is calculated on principal plus accumulated interest." },
      { prompt: "₹1,000 grows 10% annually. What is its balance after two full years, assuming annual compounding?", choices: ["₹1,210", "₹1,200", "₹1,100"], correct: 0, explanation: "₹1,000 × 1.10 × 1.10 = ₹1,210." },
      { prompt: "Does a hypothetical compounding example guarantee an investment return?", choices: ["Yes, for any asset", "No, real investment returns can vary", "Yes, whenever the chart rises"], correct: 1, explanation: "A formula illustrates assumptions. Actual investment returns can differ, including losses." }
    ]
  },
  7: {
    pages: [
      { heading: "Same money, different buying power.", body: "Inflation describes a general rise in prices over time. Purchasing power is how much goods or services your money can buy. If prices rise and your money does not grow, it may buy less than before.", note: "Inflation is measured across a basket of goods; individual prices can rise or fall differently." },
      { heading: "The ₹100 lunch.", body: "Imagine a lunch costing ₹100 today. If its price rises by a hypothetical 6%, it would cost ₹106 after the increase. A ₹100 note still has the same face value, but it buys less of that lunch.", example: { label: "A hypothetical price change", rows: [["Original price", "₹100"], ["Price increase", "₹6"], ["New price", "₹106"]] }, note: "Price increase = original price × percentage increase." },
      { heading: "Nominal vs real.", body: "Nominal growth is the change in the amount of money. Real growth accounts for price changes. If a balance increases by 5% while prices rise by 5% over the same period, its purchasing power is approximately unchanged under these assumptions.", note: "The exact real growth calculation is (1 + nominal growth) ÷ (1 + inflation) − 1." }
    ],
    questions: [
      { prompt: "What does inflation usually do to purchasing power when money stays unchanged?", choices: ["It reduces purchasing power", "It doubles purchasing power", "It changes the currency symbol"], correct: 0, explanation: "When general prices rise, unchanged money generally buys less." },
      { prompt: "A ₹200 item rises in price by 10%. What is its new price?", choices: ["₹210", "₹180", "₹220"], correct: 2, explanation: "10% of ₹200 is ₹20; ₹200 + ₹20 = ₹220." },
      { prompt: "Nominal savings growth and inflation are both 4% over the same period. Under those assumptions, purchasing power is…", choices: ["Exactly doubled", "Unchanged", "Zero"], correct: 1, explanation: "The savings amount and prices increase by the same proportion." }
    ]
  },
  8: {
    pages: [
      { heading: "A habit, not a separate investment.", body: "A Systematic Investment Plan (SIP) is a way of investing a chosen amount at regular intervals, commonly into a mutual fund. It describes the method of contributing, not the kind of asset held by the fund.", note: "An SIP is not a guarantee of profit or protection against losses." },
      { heading: "Units change with the price.", body: "Imagine an SIP contribution of ₹1,000 each month. If a fund unit costs ₹100 in month one and ₹80 in month two, the same contribution buys different numbers of units. Assume no fees or taxes and allow fractional units.", example: { label: "Illustrative purchases", rows: [["Month 1: ₹100 per unit", "10 units"], ["Month 2: ₹80 per unit", "12.5 units"], ["Total contributed", "₹2,000"], ["Total units", "22.5"]] }, note: "Equal contributions buy more units at lower prices and fewer at higher prices." },
      { heading: "Contributions are not returns.", body: "The current value of an SIP investment depends on the units held and their current price, after applicable charges. The total amount contributed is known, but future market value is not. Even regular investing can lead to losses.", note: "Regular investing alone does not remove market risk." }
    ],
    questions: [
      { prompt: "What does a SIP describe?", choices: ["A guaranteed interest rate", "A method of investing regularly", "A bank loan instalment"], correct: 1, explanation: "A SIP schedules periodic contributions, commonly to a mutual fund." },
      { prompt: "A ₹500 contribution buys units priced at ₹50. How many units are bought, ignoring charges?", choices: ["10 units", "50 units", "100 units"], correct: 0, explanation: "₹500 ÷ ₹50 = 10 units." },
      { prompt: "Can the value of an SIP investment fall?", choices: ["No, regular investing prevents loss", "Only if contributions stop", "Yes, the underlying investment may fall in value"], correct: 2, explanation: "SIPs do not eliminate the risk of the underlying mutual fund." }
    ]
  },
  9: {
    pages: [
      { heading: "Many people, one pool of money.", body: "A mutual fund pools money from multiple investors and invests according to a stated objective. A fund may hold shares, bonds or other assets. Investors own units of the fund rather than directly owning each underlying holding.", note: "Funds differ in objectives, holdings, risk, fees and investment rules." },
      { heading: "Meet NAV.", body: "Net asset value (NAV) per unit represents a fund's net assets divided by outstanding units. Suppose a fund unit is valued at ₹50. An illustrative ₹2,000 purchase, ignoring charges, buys 40 units. If the NAV later falls to ₹45, those units are valued at ₹1,800.", example: { label: "Example fund unit values", rows: [["Purchase", "₹2,000"], ["Units at ₹50 each", "40"], ["Later NAV", "₹45"], ["Later value", "₹1,800"]] }, note: "NAV may rise or fall; a change in value is not guaranteed income." },
      { heading: "A label is only the beginning.", body: "Equity funds generally invest primarily in shares, and debt funds primarily in debt instruments; both carry risks. Diversification spreads exposure across holdings, but does not eliminate the chance of losses. Fees and other fund terms also affect outcomes.", note: "A lower NAV alone does not mean that one fund is cheaper or better than another." }
    ],
    questions: [
      { prompt: "What does a mutual fund do?", choices: ["Guarantees returns for everyone", "Pools investor money and invests according to its objective", "Always invests in one company's shares"], correct: 1, explanation: "A mutual fund pools contributions and holds assets in line with its stated objective." },
      { prompt: "You own 20 units with NAV of ₹60. What is their illustrative value before charges?", choices: ["₹80", "₹3", "₹1,200"], correct: 2, explanation: "20 × ₹60 = ₹1,200." },
      { prompt: "Does a diversified fund eliminate all risk?", choices: ["No", "Yes, always", "Only when the NAV is low"], correct: 0, explanation: "Diversification can spread exposure; investment losses remain possible." }
    ]
  },
  10: {
    pages: [
      { heading: "Money that takes on risk.", body: "Investing means holding assets with the hope of generating income or growth. Risk is the possibility that outcomes differ from expectations, including losing money. Return is the gain or loss relative to the amount invested.", note: "The possibility of a greater return is not a promise that it will occur." },
      { heading: "A return can be negative.", body: "Imagine investing ₹5,000 in a hypothetical asset. If its value falls to ₹4,500, the change is a loss of ₹500, or 10% of the original amount, before costs. If the value rises to ₹5,500, the gain is 10%, under the same assumptions.", example: { label: "Illustrative outcomes", rows: [["Starting amount", "₹5,000"], ["Scenario A: final value ₹4,500", "−10%"], ["Scenario B: final value ₹5,500", "+10%"]] }, note: "Return (%) = (ending value − starting value) ÷ starting value × 100, ignoring cash flows and costs." },
      { heading: "Different goals, different risks.", body: "Time horizon means how long money can remain invested. Diversification spreads exposure, liquidity concerns ease of access, and volatility describes how much value moves over time. These concepts help explain why different assets behave differently.", note: "Actual choices depend on circumstances, product terms and the risks involved; education is not a personalized recommendation." }
    ],
    questions: [
      { prompt: "What is investment risk?", choices: ["The possibility that outcomes differ from expectations", "A guaranteed extra payment", "The price of a single unit only"], correct: 0, explanation: "Risk includes uncertain outcomes and the possibility of losing money." },
      { prompt: "An asset goes from ₹1,000 to ₹900. What is its return, ignoring fees and cash flows?", choices: ["+10%", "−10%", "−90%"], correct: 1, explanation: "(₹900 − ₹1,000) ÷ ₹1,000 × 100 = −10%." },
      { prompt: "What does diversification do?", choices: ["Promises a fixed profit", "Removes all market risk", "Spreads exposure across different holdings"], correct: 2, explanation: "Diversification spreads exposure but does not guarantee profit or prevent losses." }
    ]
  }
};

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
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const libraryRef = useRef<HTMLElement>(null);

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
  const featured = lessons.find((lesson) => progress[lesson.id] && !progress[lesson.id].completed)
    ?? lessons.find((lesson) => !progress[lesson.id]?.completed) ?? lessons[0];
  const activeProgress = selectedLesson ? progress[selectedLesson.id] ?? freshProgress() : freshProgress();
  const activeContent = selectedLesson ? lessonContent[selectedLesson.id] : null;
  const currentStep = activeProgress.step;
  const activeQuestion = currentStep >= 3 && currentStep < 6 ? activeContent?.questions[currentStep - 3] : null;
  const checkedAnswer = currentStep >= 3 && currentStep < 6 ? activeProgress.answers[currentStep - 3] : null;
  const currentScore = activeContent?.questions.filter((q, i) => activeProgress.answers[i] === q.correct).length ?? 0;
  const nextLesson = selectedLesson
    ? [...lessons.filter((lesson) => lesson.id > selectedLesson.id), ...lessons.filter((lesson) => lesson.id < selectedLesson.id)]
        .find((lesson) => !progress[lesson.id]?.completed)
    : undefined;
  const lessonAction = (id: number) => progress[id]?.completed ? "Review lesson" : progress[id] ? "Resume lesson" : "Start lesson";

  const searchTerm = search.trim().toLowerCase();
  const filteredLessons = lessons.filter((lesson) => {
    const matchesCategory =
      activeCategory === "All Topics" || lesson.category === activeCategory;
    const matchesSearch =
      lesson.title.toLowerCase().includes(searchTerm) ||
      lesson.description.toLowerCase().includes(searchTerm) ||
      lesson.category.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  // Native dialogs support keyboard focus, Escape and dismissal.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedLesson && !dialog.open) dialog.showModal();
    if (!selectedLesson && dialog.open) dialog.close();
  }, [selectedLesson]);

  useEffect(() => {
    try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch { /* In-memory progress still works. */ }
  }, [progress]);

  useEffect(() => {
    if (selectedLesson) {
      dialogRef.current?.scrollTo({ top: 0 });
      stepHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [selectedLesson, currentStep]);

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
    libraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openLesson(lesson: Lesson, connected = false) {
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

  const personalSection = selectedLesson && (currentStep < 3 || currentStep === 6 || fromActivity) ? (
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

      <main className="mx-auto max-w-[1180px] px-5 pb-10 pt-8 sm:px-8 sm:pt-12">
        <section className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[color:var(--learn-accent)]">
              <GraduationCap size={19} />
              The Money Class
            </p>
            <h1 className="text-[clamp(2.65rem,6vw,4.7rem)] font-extrabold leading-[1.02] tracking-tight">
              Money school.
              <span className="block font-serif italic text-[color:var(--learn-heading-accent)]">
                Minus the boring.
              </span>
            </h1>
          </div>
          <p className="max-w-[270px] text-sm leading-6 text-[color:var(--learn-muted)] sm:pb-1 sm:text-base">
            Small lessons. Everyday examples. A little more confidence with every rupee.
          </p>
        </section>

        {/* Featured topic and quick course overview */}
        <section className="grid gap-4 md:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
          <div className="relative flex min-h-[280px] items-center overflow-hidden rounded-3xl border-2 border-[#263528] bg-[#e3f17e] p-5 text-[#263528] shadow-[0_5px_0_#263528] sm:p-8">
            <div className="relative z-10 w-[66%] sm:w-[60%]">
              <p className="mb-4 text-xs font-extrabold uppercase tracking-widest">
                {completedCount === lessons.length ? "Look how far you came" : progress[featured.id] ? "Pick up where you left off" : "Start here"}
              </p>
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                {featured.title}
              </h2>
              <p className="mt-3 max-w-[280px] text-sm leading-6 text-[#3f5433]">
                {featured.description}
              </p>
              <button
                type="button"
                onClick={() => openLesson(featured)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#263528] bg-[#263528] px-4 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#3b5941] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#263528]"
              >
                {lessonAction(featured.id)} <ArrowRight size={18} />
              </button>
              <p className="mt-4 flex items-center gap-2 text-xs font-semibold">
                <Clock size={15} /> {featured.time} · {featured.level}
              </p>
            </div>
            {/* Original rupee illustration, built from simple CSS shapes. */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-[34%] overflow-hidden sm:w-[40%]" aria-hidden="true">
              <div className="absolute right-0 top-1/2 h-28 w-28 -translate-y-1/2 rotate-[-12deg] rounded-full border-2 border-dashed border-[#74823b] sm:right-3 sm:h-48 sm:w-48" />
              <div className="absolute right-4 top-[28%] grid h-[72px] w-[72px] rotate-[-12deg] place-items-center rounded-full border-[3px] border-[#263528] bg-[#ffbd72] font-serif text-5xl font-bold shadow-[4px_5px_0_#263528,inset_0_0_0_5px_#ffe3a3] sm:right-9 sm:top-[20%] sm:h-32 sm:w-32 sm:text-7xl">
                ₹
              </div>
              <div className="absolute right-1 top-[59%] grid h-16 w-14 rotate-[12deg] place-items-center rounded-lg border-2 border-[#263528] bg-[#ded3fa] px-1 text-center text-[10px] font-extrabold leading-tight shadow-[3px_3px_0_#263528] sm:right-4 sm:h-24 sm:w-20 sm:text-sm">
                <span>✦<br />little by little.</span>
              </div>
              <span className="absolute right-4 top-5 text-2xl font-bold sm:right-7 sm:top-8 sm:text-4xl">✳</span>
            </div>
          </div>

          <div className="rounded-3xl border border-[color:var(--learn-border)] bg-[var(--learn-surface)] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold">Your learning library</h2>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f8e59a] text-[#263528]">
                <BookOpen size={23} />
              </span>
            </div>
            <p className="mt-5 text-5xl font-extrabold tracking-tight">
              {completedCount}<span className="ml-1 text-2xl text-[color:var(--learn-muted)]">/ {lessons.length} complete</span>
            </p>
            <p className="mt-3 text-sm leading-6 text-[color:var(--learn-muted)]">
              {completedCount === lessons.length ? "You completed every lesson. Return whenever you want a refresher." : "Learn at your own pace. Each completed knowledge check fills your progress bar."}
            </p>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[var(--learn-subtle)]" role="progressbar" aria-label="Completed lessons" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={completedCount}>
              <div className="h-full rounded-full bg-[var(--learn-accent)] transition-all" style={{ width: `${completedCount / lessons.length * 100}%` }} />
            </div>
            <button
              type="button"
              onClick={() => chooseTopic("All Topics")}
              className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[color:var(--learn-accent)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--learn-accent)]"
            >
              Browse all topics <ArrowRight size={18} />
            </button>
          </div>
        </section>

        {/* Four clickable learning paths */}
        <section className="mt-9" aria-label="Learning paths">
          <h2 className="mb-4 text-2xl font-extrabold tracking-tight">Choose your path</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {topics.map((topic) => {
              const TopicIcon = topic.icon;
              const pathLessons = lessons.filter((lesson) => lesson.category === topic.category);
              const count = pathLessons.length;
              const done = pathLessons.filter((lesson) => progress[lesson.id]?.completed).length;
              return (
                <button
                  type="button"
                  key={topic.category}
                  aria-pressed={activeCategory === topic.category}
                  onClick={() => chooseTopic(topic.category)}
                  className={`group flex min-h-[174px] flex-col rounded-2xl border-2 border-[#263528] p-4 text-left text-[#263528] shadow-[0_3px_0_#263528] transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--learn-accent)] sm:p-5 ${topic.color} ${activeCategory === topic.category ? "ring-2 ring-[color:var(--learn-accent)] ring-offset-2 ring-offset-[color:var(--learn-bg)]" : ""}`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-2xl leading-none" aria-hidden="true">{topic.symbol}</span>
                    <TopicIcon size={23} />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold leading-tight tracking-tight sm:text-xl">
                    {topic.title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[#435045]">{topic.description}</p>
                  <span className="mt-auto flex items-center justify-between gap-1 pt-4 text-xs font-extrabold">
                    {done}/{count} complete <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="m101-activity-home" aria-labelledby="activity-title">
          <div className="activity-heading">
            <div>
              <h2 id="activity-title">Learn from your own money.</h2>
              <p>Small lessons connected to the records in your dashboard.</p>
            </div>
            <label className="personal-select-label activity-month">Activity month
              <select aria-label="Activity month" value={activityMonth} onChange={(event) => setActivityMonth(event.target.value)}>
                {availableMonths.map((month) => <option key={month} value={month}>{monthName(month)}</option>)}
              </select>
            </label>
          </div>
          {activitySuggestions.length ? (
            <div className="activity-suggestions">
              {activitySuggestions.map((idea) => {
                const lesson = lessons.find((item) => item.id === idea.lessonId)!;
                const Icon = lesson.icon;
                return (
                  <button key={idea.lessonId} type="button" className="activity-suggestion" style={{ background: idea.color }} onClick={() => openLesson(lesson, true)}>
                    <div className="activity-suggestion-icon"><Icon size={21} /></div>
                    <h3>{idea.reason}</h3>
                    <p>{idea.detail}</p>
                    <span>{progress[idea.lessonId]?.completed ? "Revisit" : "Explore"}: {lesson.title} <ArrowRight size={17} /></span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="activity-empty">
              <div className="activity-empty-icon"><Wallet size={25} /></div>
              <div><h3>Make the first connection.</h3><p>No personal activity is available to connect for this month yet. Log your own transactions, set a budget or create a savings goal to see relevant examples here.</p></div>
              <Link to="/dashboard" className="activity-dashboard-link">Open dashboard <ArrowRight size={17} /></Link>
            </div>
          )}
          <p className="activity-source-note">Uses recorded amounts in this browser, not a connected bank account. Transactions and budgets follow the selected month; savings goals show their current recorded state.{financialActivity.starterCount > 0 ? " Recognizable dashboard starter entries are excluded. Dashboard totals may still include them." : ""}{financialActivity.skipped > 0 || financialActivity.unavailable ? " Some invalid or unreadable records were skipped." : ""}</p>
        </section>

        <section ref={libraryRef} id="lesson-library" className="mt-10 scroll-mt-6">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Explore lessons</h2>
              <p className="mt-1 text-sm text-[color:var(--learn-muted)]">Find a topic that fits your money questions.</p>
            </div>
            <label className="flex w-full items-center gap-3 rounded-xl border border-[color:var(--learn-border)] bg-[var(--learn-surface)] px-4 py-3 text-[color:var(--learn-muted)] focus-within:border-[color:var(--learn-accent)] sm:w-[280px]">
              <Search size={19} className="shrink-0" />
              <input
                aria-label="Search lessons"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search lessons..."
                className="min-w-0 flex-1 bg-transparent text-sm text-[color:var(--learn-ink)] outline-none"
              />
              {search && (
                <button type="button" aria-label="Clear search" onClick={() => setSearch("")} className="rounded p-1 hover:bg-[var(--learn-soft)]">
                  <X size={16} />
                </button>
              )}
            </label>
          </div>

          <div className="mb-7 flex flex-wrap gap-2" aria-label="Filter lessons">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-lg border px-3 py-2 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--learn-accent)] sm:text-sm ${activeCategory === category ? "border-[color:var(--learn-button)] bg-[var(--learn-button)] text-[color:var(--learn-button-ink)]" : "border-[color:var(--learn-border)] bg-[var(--learn-surface)] text-[color:var(--learn-muted)] hover:border-[color:var(--learn-accent)]"}`}
              >
                {category}
              </button>
            ))}
          </div>

          <p className="mb-4 text-xs font-semibold text-[color:var(--learn-muted)]" aria-live="polite">
            {filteredLessons.length} {filteredLessons.length === 1 ? "topic" : "topics"} found
          </p>

          {filteredLessons.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredLessons.map((lesson) => {
                const Icon = lesson.icon;
                const topic = topics.find((item) => item.category === lesson.category);
                const lessonProgress = progress[lesson.id];
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => openLesson(lesson)}
                    className="group flex min-h-[230px] flex-col rounded-2xl border border-[color:var(--learn-border)] bg-[var(--learn-surface)] p-5 text-left transition hover:-translate-y-1 hover:border-[color:var(--learn-accent)] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--learn-accent)]"
                  >
                    <div className="flex w-full items-start justify-between gap-3">
                      <span className={`grid h-12 w-12 place-items-center rounded-xl text-[#263528] ${topic?.color ?? lesson.color}`}>
                        <Icon size={24} />
                      </span>
                      <span className="flex items-center gap-1 rounded-full bg-[var(--learn-subtle)] px-3 py-1 text-xs font-semibold text-[color:var(--learn-muted)]">
                        <Clock size={13} /> {lesson.time}
                      </span>
                    </div>
                    <p className="mt-4 text-xs font-bold uppercase tracking-wide text-[color:var(--learn-muted)]">
                      {lesson.category}
                    </p>
                    <h3 className="mt-1 text-lg font-extrabold tracking-tight">{lesson.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-[color:var(--learn-muted)]">{lesson.description}</p>
                    <div className="mt-4 flex w-full items-center justify-between border-t border-[color:var(--learn-divider)] pt-4">
                      <span className="flex items-center gap-1 text-xs font-semibold text-[color:var(--learn-muted)]">{lessonProgress?.completed ? <><CheckCircle2 size={15} className="text-[color:var(--learn-accent)]" /> Completed · {lessonProgress.bestScore}/3</> : lessonProgress ? "In progress" : lesson.level}</span>
                      <span className="flex items-center gap-1 text-sm font-extrabold text-[color:var(--learn-accent)]">
                        {lessonAction(lesson.id)} <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[color:var(--learn-border)] bg-[var(--learn-surface)] px-5 py-12 text-center">
              <Search size={28} className="mx-auto mb-3 text-[color:var(--learn-muted)]" />
              <h3 className="text-lg font-extrabold">No lessons found</h3>
              <p className="mt-2 text-sm text-[color:var(--learn-muted)]">Try a different search or browse all topics.</p>
              <button
                type="button"
                onClick={() => { setSearch(""); setActiveCategory("All Topics"); }}
                className="mt-4 rounded-xl bg-[var(--learn-button)] px-5 py-3 text-sm font-bold text-[color:var(--learn-button-ink)]"
              >
                Show all topics
              </button>
            </div>
          )}
        </section>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--learn-border)] pt-5 text-sm text-[color:var(--learn-muted)]">
          <p>Financial education, one small step at a time.</p>
          <Link to="/dashboard" className="flex items-center gap-2 font-bold text-[color:var(--learn-accent)] hover:underline">
            Back to my money <ArrowRight size={17} />
          </Link>
        </footer>
      </main>

      {/* Accessible, step-by-step lesson workbook; its position is saved in this browser. */}
      <dialog
        ref={dialogRef}
        onClose={closePreview}
        onClick={(event) => { if (event.target === event.currentTarget) closePreview(); }}
        aria-labelledby="learn-preview-title"
        className="m101-reader fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[730px] overflow-y-auto rounded-3xl border-2 border-[color:var(--learn-border)] bg-[var(--learn-surface)] p-0 text-[color:var(--learn-ink)] shadow-xl backdrop:bg-[#20392d]/65"
      >
        {selectedLesson && activeContent && (
          <div className="reader-inner">
            <header className="reader-header">
              <div className="min-w-0">
                <p className="text-xs font-extrabold uppercase tracking-widest text-[color:var(--learn-muted)]">{selectedLesson.category}</p>
                <h2 id="learn-preview-title" className="mt-1 text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">{selectedLesson.title}</h2>
              </div>
              <button type="button" aria-label="Close lesson" onClick={closePreview} className="shrink-0 rounded-full border border-[color:var(--learn-border)] p-2 hover:bg-[var(--learn-soft)]"><X size={21} /></button>
            </header>
            <div className="reader-track" aria-label={currentStep === 6 ? "Lesson finished" : `Lesson step ${currentStep + 1} of 6`}>
              {Array.from({ length: 6 }, (_, i) => <span key={i} className={i < currentStep ? "done" : i === currentStep ? "current" : ""} />)}
            </div>
            <div className="reader-caption">
              <span>{currentStep < 3 ? `Read · ${currentStep + 1} of 3` : currentStep < 6 ? `Knowledge check · ${currentStep - 2} of 3` : "Knowledge check finished"}</span>
              <span>{currentStep < 3 ? selectedLesson.time + " full lesson" : currentStep < 6 ? "3 questions" : "Your result"}</span>
            </div>

            {fromActivity && personalSection}
            {currentStep < 3 && (
              <section className="reader-body" key={`read-${currentStep}`}>
                <h3 tabIndex={-1} ref={stepHeadingRef} className="reader-heading">{activeContent.pages[currentStep].heading}</h3>
                <p className="reader-prose">{activeContent.pages[currentStep].body}</p>
                {activeContent.pages[currentStep].example && (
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
                {(selectedLesson.id === 5 || selectedLesson.id === 6) && currentStep === 1 && (
                  <Link to={`/money-lab?mode=${selectedLesson.id === 5 ? "simple" : "compound"}`} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[color:var(--learn-border)] bg-[var(--learn-soft)] px-4 py-3 text-sm font-extrabold text-[color:var(--learn-accent)] hover:underline"><Calculator size={18} /> Try this in Money Lab <ArrowRight size={17} /></Link>
                )}
                {selectedLesson.id === 5 && currentStep === 2 && (
                  <Link to="/money-lab?tool=emi" className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[color:var(--learn-border)] bg-[var(--learn-soft)] px-4 py-3 text-sm font-extrabold text-[color:var(--learn-accent)] hover:underline"><Calculator size={18} /> Explore loan repayments with the EMI calculator <ArrowRight size={17} /></Link>
                )}
                {selectedLesson.id === 4 && currentStep === 1 && (
                  <Link to="/money-lab?tool=savings" className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[color:var(--learn-border)] bg-[var(--learn-soft)] px-4 py-3 text-sm font-extrabold text-[color:var(--learn-accent)] hover:underline"><Calculator size={18} /> Try the savings goal calculator <ArrowRight size={17} /></Link>
                )}
                {selectedLesson.id === 7 && currentStep === 2 && (
                  <Link to="/money-lab?tool=inflation" className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[color:var(--learn-border)] bg-[var(--learn-soft)] px-4 py-3 text-sm font-extrabold text-[color:var(--learn-accent)] hover:underline"><Calculator size={18} /> Explore inflation in Money Lab <ArrowRight size={17} /></Link>
                )}
                {selectedLesson.id === 8 && currentStep === 2 && (
                  <Link to="/money-lab?tool=sip" className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[color:var(--learn-border)] bg-[var(--learn-soft)] px-4 py-3 text-sm font-extrabold text-[color:var(--learn-accent)] hover:underline"><Calculator size={18} /> Try the SIP calculator <ArrowRight size={17} /></Link>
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
