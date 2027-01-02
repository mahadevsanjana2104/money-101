import { Wallet, PiggyBank, Clock, BriefcaseBusiness, ShieldCheck, TrendingUp } from "lucide-react";

export type LessonPage = {
  heading: string;
  body: string;
  note: string;
  term?: { word: string; meaning: string };
  example?: { label: string; rows: [string, string][] };
};
export type Question = { prompt: string; choices: [string, string, string]; correct: number; explanation: string };
export type LessonContent = { pages: [LessonPage, LessonPage, LessonPage]; questions: [Question, Question, Question]; teachBack: string; source: { name: string; url: string }; lab?: string };

const rbi = { name: "RBI · Financial Awareness Messages", url: "https://rbi.org.in/CommonPerson/images/FAME202426022024.pdf" };
const sebi = { name: "SEBI · Things to consider before investing", url: "https://investor.sebi.gov.in/investment-thingsbeforeinv.html" };
const mf = { name: "SEBI · Understanding mutual funds", url: "https://investor.sebi.gov.in/understanding_mf.html" };
const tax = { name: "Income Tax Department · TDS compliance", url: "https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/tds-compliance" };
const taxBasics = { name: "Income Tax Department · Scope of the Income-tax Act", url: "https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/objective-and-scope-new-act" };
const payroll = { name: "Telangana State Warehousing Corporation · HRMS guide (payslip example)", url: "https://www.tgswc.telangana.gov.in/files/30/User-Manuals-Human-Resource-Management-System.pdf?download=1#page=153" };
const cards = { name: "RBI · Credit and debit card directions", url: "https://rbi.org.in/SCRIPTS/BS_ViewMasDirections.aspx?id=12300" };
const upi = { name: "NPCI · UPI frequently asked questions", url: "https://www.npci.org.in/what-we-do/upi/faqs" };
const p = (heading: string, body: string, note: string, word?: string, meaning?: string, rows?: [string, string][]): LessonPage => ({
  heading, body, note,
  ...(word && meaning ? { term: { word, meaning } } : {}),
  ...(rows ? { example: { label: "Let's look at the numbers", rows } } : {}),
});
const q = (prompt: string, choices: [string, string, string], correct: number, explanation: string): Question => ({ prompt, choices, correct, explanation });

export const clouds = [
  { category: "Managing Money", title: "Money basics", description: "Make sense of everyday rupees.", icon: Wallet, color: "#ffd4bc", sky: "#f6b98d", ids: [1, 2, 101], challenge: q("You have ₹8,000 left this month. Rent is ₹6,000 and you want a ₹3,000 jacket. What is the sensible first step?", ["Plan rent first and reconsider the jacket", "Buy both without checking", "Delete the rent transaction"], 0, "A money plan puts necessary costs first, then makes room for optional spending.") },
  { category: "Saving Money", title: "Saving", description: "Give future you a little breathing room.", icon: PiggyBank, color: "#c6e9d5", sky: "#86c6a2", ids: [4, 3, 102], challenge: q("Your phone urgently needs a ₹4,000 repair so you can work. What is money set aside for surprise costs designed to do?", ["Guarantee high returns", "Help cover an unexpected essential cost", "Pay for a planned vacation"], 1, "Emergency savings help with unexpected essential expenses.") },
  { category: "Interest & Inflation", title: "Money over time", description: "See how money grows and prices change.", icon: Clock, color: "#ded3fa", sky: "#b4a2ef", ids: [5, 6, 7], challenge: q("Your savings grow by 5% while prices rise by 5% over one year. Ignoring fees and tax, what happens to what you can buy?", ["It doubles", "It disappears", "It stays about the same"], 2, "Both your money and the cost of the same basket grew by the same proportion.") },
  { category: "Your salary", title: "Your salary", description: "Understand your first pay day.", icon: BriefcaseBusiness, color: "#fae29a", sky: "#ecc76d", ids: [103, 104, 105, 106], challenge: q("The offer says ₹6 lakh CTC. Your first bank credit is less than ₹50,000. What should you inspect?", ["Only the job title", "The salary breakdown and payslip", "Your UPI PIN"], 1, "CTC includes employer costs; your payslip shows earnings and deductions for the pay period.") },
  { category: "Borrowing and safety", title: "Borrowing & safety", description: "Stay in control of bills and payments.", icon: ShieldCheck, color: "#f7cddd", sky: "#e6a4bd", ids: [107, 108, 109, 110], challenge: q("A stranger says you must enter your UPI PIN to receive a refund. What do you do?", ["Enter the PIN", "Send them a screenshot of the PIN", "Stop and verify independently through an official channel"], 2, "You do not need to enter your UPI PIN to receive money. Never share it.") },
  { category: "Investing Basics", title: "Investing", description: "Learn how to compare before investing.", icon: TrendingUp, color: "#e4eea8", sky: "#bed86b", ids: [10, 9, 8], challenge: q("One fund promises fast growth in a social media post. What should you check before deciding?", ["Risk, fees, access to money and official product details", "Only the most recent return", "The number of likes"], 0, "Compare product terms and risk; past returns and social media claims do not guarantee future returns.") },
];

const metadata: Record<number, [string, string]> = {
  1: ["Budgeting Basics", "Make a simple plan for your money."],
  2: ["Needs vs Wants", "Tell essentials and optional purchases apart."],
  101: ["Where did my money go?", "Find the small expenses that add up."],
  4: ["Understanding Savings", "Set money aside for something you want."],
  3: ["Building an Emergency Fund", "Prepare for an unexpected expense."],
  102: ["Fixed and recurring deposits", "See two ways to save with a bank."],
  5: ["Simple Interest", "See how money earns interest on the starting amount."],
  6: ["Compound Interest", "Discover interest that earns interest."],
  7: ["Understanding Inflation", "Why the same rupees buy less over time."],
  103: ["CTC vs In-hand Pay", "Why your offer and bank credit can differ."],
  104: ["Read Your Payslip", "Find earnings, deductions and take-home pay."],
  105: ["Income Tax Basics", "Understand why income tax exists."],
  106: ["What is TDS?", "See why tax can be deducted before payday."],
  107: ["How Credit Cards Work", "Understand spending now and paying later."],
  108: ["The Minimum Due Trap", "Know what paying only the minimum can cost."],
  109: ["How EMIs Work", "Understand a loan's monthly instalments."],
  110: ["UPI Safety & Scams", "Spot suspicious requests before you pay."],
  10: ["Investing Fundamentals", "Learn risk, returns and spreading your money."],
  9: ["Mutual Funds Explained", "Understand investing together through a fund."],
  8: ["Introduction to SIPs", "Understand regular contributions without promises."],
};

export const lessons = clouds.flatMap(cloud => cloud.ids.map(id => ({
  id, title: metadata[id][0], description: metadata[id][1], category: cloud.category,
  time: "3 min", level: "Beginner", icon: cloud.icon,
})));
export type Lesson = (typeof lessons)[number];

// Existing answer order is retained for the first ten lessons, so saved quizzes stay valid.
const oldQuestions: Record<number, [Question, Question, Question]> = {
  1: [
      { prompt: "What is the main purpose of a budget?", choices: ["To stop all spending", "To plan where your money goes", "To increase your income automatically"], correct: 1, explanation: "Budgeting helps you plan your income, spending and savings. It does not require stopping all spending." },
      { prompt: "You receive ₹10,000 and plan to spend ₹7,500. How much remains?", choices: ["₹2,500", "₹7,500", "₹17,500"], correct: 0, explanation: "₹10,000 − ₹7,500 = ₹2,500." },
      { prompt: "Your food expenses exceed your budget. What does that mean?", choices: ["Your total income has doubled", "Your recorded transactions should be deleted", "Your food spending is above the planned limit"], correct: 2, explanation: "A budget compares actual spending with a planned limit. The record is still useful." }
    ],
  2: [
      { prompt: "Which is generally an essential expense?", choices: ["A second pair of headphones for style", "An optional streaming upgrade", "Basic groceries"], correct: 2, explanation: "Basic food is an everyday necessity; optional upgrades are usually wants." },
      { prompt: "Does a need always cost less than a want?", choices: ["No, cost alone does not determine necessity", "Yes, always", "Only when paid in cash"], correct: 0, explanation: "Expensive expenses can be essential. Context and purpose matter." },
      { prompt: "What is the best description of a want?", choices: ["An expense that must never be allowed", "An optional purchase that may add enjoyment", "Any expense above ₹100"], correct: 1, explanation: "Wants are optional, but they can still have a place in a budget." }
    ],
  3: [
      { prompt: "What is an emergency fund generally for?", choices: ["Unexpected essential expenses", "Guaranteed investment profits", "An already planned holiday"], correct: 0, explanation: "Emergency savings are for unplanned essential expenses or income interruptions." },
      { prompt: "₹24,000 in savings and ₹8,000 in monthly essentials covers how many months?", choices: ["2 months", "3 months", "8 months"], correct: 1, explanation: "₹24,000 ÷ ₹8,000 = 3 months at that assumed spending level." },
      { prompt: "What does liquidity mean?", choices: ["How much money an asset guarantees to earn", "The number of budgets you have", "How readily money can be accessed"], correct: 2, explanation: "Liquidity concerns access to money, not a guaranteed return." }
    ],
  4: [
      { prompt: "Which detail makes a savings goal easier to measure?", choices: ["A vague intention", "A target amount and timeline", "A random daily expense"], correct: 1, explanation: "A target and timeline make progress and remaining contributions easier to calculate." },
      { prompt: "Your target is ₹20,000 and you saved ₹8,000. How much is left?", choices: ["₹12,000", "₹28,000", "₹8,000"], correct: 0, explanation: "₹20,000 − ₹8,000 = ₹12,000." },
      { prompt: "₹5,000 saved toward a ₹10,000 target equals what progress?", choices: ["5%", "10%", "50%"], correct: 2, explanation: "₹5,000 ÷ ₹10,000 × 100 = 50%." }
    ],
  5: [
      { prompt: "What does simple interest use as its calculation base?", choices: ["The interest earned last year", "The original principal", "The price of groceries"], correct: 1, explanation: "Simple interest uses the original principal rather than accumulated interest." },
      { prompt: "₹5,000 at 4% simple annual interest for 1 year earns how much?", choices: ["₹200", "₹20", "₹5,200 in interest alone"], correct: 0, explanation: "₹5,000 × 0.04 × 1 = ₹200 in interest." },
      { prompt: "If the original amount and simple interest rate stay the same, yearly interest is…", choices: ["Always doubled", "Always zero after year one", "The same each year"], correct: 2, explanation: "Each year's interest uses the same principal and fixed rate." }
    ],
  6: [
      { prompt: "What makes compound interest different from simple interest?", choices: ["It always earns 10%", "It never uses the principal", "It can include interest already earned"], correct: 2, explanation: "Compound interest is calculated on principal plus accumulated interest." },
      { prompt: "₹1,000 grows 10% annually. What is its balance after two full years, assuming annual compounding?", choices: ["₹1,210", "₹1,200", "₹1,100"], correct: 0, explanation: "₹1,000 × 1.10 × 1.10 = ₹1,210." },
      { prompt: "Does this made-up example guarantee what you will earn?", choices: ["Yes, for any asset", "No, real investment returns can vary", "Yes, whenever the chart rises"], correct: 1, explanation: "A formula illustrates assumptions. Actual investment returns can differ, including losses." }
    ],
  7: [
      { prompt: "What does inflation usually do to purchasing power when money stays unchanged?", choices: ["It reduces purchasing power", "It doubles purchasing power", "It changes the currency symbol"], correct: 0, explanation: "When general prices rise, unchanged money generally buys less." },
      { prompt: "A ₹200 item rises in price by 10%. What is its new price?", choices: ["₹210", "₹180", "₹220"], correct: 2, explanation: "10% of ₹200 is ₹20; ₹200 + ₹20 = ₹220." },
      { prompt: "Your savings and prices both rise by 4%. Ignoring fees and taxes, how does your buying power change?", choices: ["Exactly doubled", "Unchanged", "Zero"], correct: 1, explanation: "The savings amount and prices increase by the same proportion." }
    ],
  8: [
      { prompt: "What does a SIP describe?", choices: ["A guaranteed interest rate", "A method of investing regularly", "A bank loan instalment"], correct: 1, explanation: "A SIP schedules periodic contributions, commonly to a mutual fund." },
      { prompt: "A ₹500 contribution buys units priced at ₹50. How many units are bought, ignoring charges?", choices: ["10 units", "50 units", "100 units"], correct: 0, explanation: "₹500 ÷ ₹50 = 10 units." },
      { prompt: "Can the value of an SIP investment fall?", choices: ["No, regular investing prevents loss", "Only if contributions stop", "Yes, the underlying investment may fall in value"], correct: 2, explanation: "SIPs do not eliminate the risk of the underlying mutual fund." }
    ],
  9: [
      { prompt: "What does a mutual fund do?", choices: ["Guarantees returns for everyone", "Pools investor money and invests according to its objective", "Always invests in one company's shares"], correct: 1, explanation: "A mutual fund pools contributions and holds assets in line with its stated objective." },
      { prompt: "You own 20 units with NAV of ₹60. What is their illustrative value before charges?", choices: ["₹80", "₹3", "₹1,200"], correct: 2, explanation: "20 × ₹60 = ₹1,200." },
      { prompt: "Does a diversified fund eliminate all risk?", choices: ["No", "Yes, always", "Only when the NAV is low"], correct: 0, explanation: "Diversification can spread exposure; investment losses remain possible." }
    ],
  10: [
      { prompt: "What is investment risk?", choices: ["The possibility that outcomes differ from expectations", "A guaranteed extra payment", "The price of a single unit only"], correct: 0, explanation: "Risk includes uncertain outcomes and the possibility of losing money." },
      { prompt: "An asset goes from ₹1,000 to ₹900. What is its return, ignoring fees and cash flows?", choices: ["+10%", "−10%", "−90%"], correct: 1, explanation: "(₹900 − ₹1,000) ÷ ₹1,000 × 100 = −10%." },
      { prompt: "What does diversification do?", choices: ["Promises a fixed profit", "Removes all market risk", "Spreads exposure across different holdings"], correct: 2, explanation: "Diversification spreads exposure but does not guarantee profit or prevent losses." }
    ],
};

export const lessonContent: Record<number, LessonContent> = {
  1: { pages: [
    p("Your payday is here.", "Asha receives ₹12,000. Rent and groceries are coming up, and she wants to save for a trip. How can she make room for all three?", "Plan before spending.", "Budget", "A plan for where your money will go."),
    p("Give each rupee somewhere to go.", "Asha plans her essential costs first, then optional spending. She keeps the rest for savings or other priorities.", "Income minus planned costs is what remains.", undefined, undefined, [["Income", "₹12,000"], ["Essentials", "− ₹6,000"], ["Other spending", "− ₹3,000"], ["Remaining", "₹3,000"]]),
    p("What if groceries cost more?", "Her food spending is ₹500 over the amount she planned. She can change the plan for other spending without deleting her actual spending.", "A budget can change. A transaction records what happened.")
  ], questions: oldQuestions[1], teachBack: "How would you plan ₹10,000 for a month?", source: rbi },
  2: { pages: [
    p("Food or new headphones?", "Nina has ₹1,000 left. She needs groceries, but she also loves a new pair of headphones.", "Some things cannot wait; others can.", "Need", "Something necessary for everyday life in your situation."),
    p("Enjoyment belongs in a plan, too.", "The extra headphones might be a want. That does not make them bad. Nina can first cover food and decide later if there is room.", "Optional spending is not a failure.", "Want", "Something you would enjoy but can usually manage without."),
    p("The same item can mean different things.", "A phone might be necessary for work but a second phone for its colour might be optional. The reason matters more than its price.", "Ask what the purchase is for.")
  ], questions: oldQuestions[2], teachBack: "Explain why two people might judge the same purchase differently.", source: rbi },
  101: { pages: [
    p("Five little payments.", "Dev orders tea for ₹50 each weekday. Each purchase feels tiny. At the end of the week he has spent ₹250.", "Small payments can add up.", "Expense", "Money you spend."),
    p("Sort the spending.", "Dev puts tea, snacks and restaurant bills together under Food. Now he can see the total without looking through every payment.", "Grouping helps you see patterns.", "Category", "A group of similar expenses.", [["Tea, five days", "₹250"], ["Snacks", "₹150"], ["Restaurant", "₹400"], ["Food total", "₹800"]]),
    p("Look without judging.", "Review one week's spending. Pick one group you want to understand better. You do not have to stop enjoying what you buy.", "Knowing where money goes is the first step.")
  ], questions: [q("Five ₹50 tea purchases total?", ["₹50", "₹250", "₹500"], 1, "Five times ₹50 is ₹250."), q("Why group similar expenses?", ["See how much they add up to", "Hide them", "Earn more automatically"], 0, "Categories make patterns visible."), q("You see higher food spending. What first?", ["Delete the expenses", "Panic", "Review the purchases and your plan"], 2, "Understand the pattern before changing anything.")], teachBack: "Tell a friend how small payments can become a large monthly expense.", source: rbi },
  4: { pages: [
    p("A bicycle six months from now.", "Meera wants a bicycle costing ₹12,000. Rather than finding the entire amount on one day, she sets some money aside each month.", "Small amounts can build toward something.", "Savings", "Money you set aside for later."),
    p("Make the target visible.", "Meera has ₹4,000 already. She needs ₹8,000 more. If she has six months left and earns no interest, that's about ₹1,334 a month.", "Amount left = target minus amount saved.", "Savings goal", "A target amount with a reason and often a date.", [["Target", "₹12,000"], ["Saved", "₹4,000"], ["Still needed", "₹8,000"]]),
    p("Check the progress.", "If you have saved ₹5,000 toward ₹10,000, you are halfway there. If life changes, the amount or date can change too.", "A savings plan should fit real life.")
  ], questions: oldQuestions[4], teachBack: "Explain how you would save for a ₹10,000 purchase.", source: rbi, lab: "?tool=savings" },
  3: { pages: [
    p("An unexpected repair.", "Ravi needs ₹4,000 to repair the phone he uses for work. His next payday is two weeks away. Money saved separately would help.", "Surprise expenses are easier with a cushion.", "Emergency fund", "Money reserved for unexpected essential costs or loss of income."),
    p("How long could your cushion last?", "Suppose essential bills are ₹8,000 per month and your cushion is ₹24,000. It could cover three months at those costs.", "The right amount depends on your situation.", undefined, undefined, [["Cushion", "₹24,000"], ["Monthly essentials", "₹8,000"], ["Months covered", "3"]]),
    p("Can you get to it when needed?", "Money held for a surprise is useful when you can access it in time. Check any withdrawal restrictions or charges.", "Easy access matters for unexpected bills.", "Liquidity", "How readily money can be accessed.")
  ], questions: oldQuestions[3], teachBack: "Why is emergency money different from a holiday fund?", source: rbi, lab: "?tool=savings" },
  102: { pages: [
    p("One amount, one period.", "Anu has ₹10,000 and wants to keep it at a bank for a set time. The bank offers interest under agreed terms.", "Check the terms before setting money aside.", "Fixed deposit (FD)", "A bank deposit of one lump sum for a chosen period."),
    p("A little every month instead.", "Her friend has ₹1,000 available each month instead of ₹10,000 today. A bank offers a plan to deposit a regular amount.", "The deposit pattern is the main difference.", "Recurring deposit (RD)", "A bank deposit built by regular instalments over a chosen period."),
    p("Compare the terms.", "One person has ₹12,000 today; another saves ₹1,000 monthly for twelve months. Both should check rates, duration, early withdrawal rules and tax treatment.", "Neither example recommends a specific bank or product.", undefined, undefined, [["FD contribution", "₹12,000 once"], ["RD contributions", "₹1,000 × 12"], ["Total put in for either", "₹12,000"]])
  ], questions: [q("Who normally puts in a lump sum at the beginning?", ["FD saver", "RD saver", "Credit card borrower"], 0, "A fixed deposit starts with a lump sum."), q("Who deposits a regular amount?", ["Only an FD saver", "An RD saver", "No one"], 1, "A recurring deposit uses regular deposits."), q("What should you compare before opening a deposit?", ["Only the advertisement", "Only the bank logo", "Rate, period and early withdrawal terms"], 2, "Terms determine how the deposit works.")], teachBack: "Explain FD and RD to someone saving for the first time.", source: rbi },
  5: { pages: [
    p("Your ₹5,000 earns ₹200.", "Imagine you put ₹5,000 aside at a fixed 4% a year, with interest calculated on the same starting amount.", "Interest is the extra amount earned or charged.", "Simple interest", "Interest calculated only on the original sum."),
    p("The starting amount stays the same.", "In the next year, another ₹200 is earned using the original ₹5,000. The calculation does not include last year's ₹200.", "The original sum is sometimes called principal.", "Principal", "The original amount saved, invested or borrowed.", [["Starting amount", "₹5,000"], ["Year 1 interest", "₹200"], ["Year 2 interest", "₹200"], ["Total after two years", "₹5,400"]]),
    p("The same maths can apply to borrowing.", "If interest is charged on the same starting amount at a fixed simple rate, yearly interest stays the same. Real loans may use different calculations.", "Read the actual loan terms before comparing costs.")
  ], questions: oldQuestions[5], teachBack: "What amount is simple interest calculated on?", source: rbi, lab: "?mode=simple" },
  6: { pages: [
    p("Interest that earns more interest.", "Imagine ₹1,000 earns ₹100 in year one. Instead of taking the ₹100 out, it stays with the original money.", "Next time, the calculation can use the larger amount.", "Compound interest", "Interest calculated on the original amount and accumulated interest."),
    p("The second year looks different.", "At an assumed fixed 10% yearly rate, the second year earns ₹110 on ₹1,100, giving ₹1,210. This is an illustration, not a promised return.", "The longer money compounds, the more the balance can change.", undefined, undefined, [["Start", "₹1,000"], ["Year 1", "₹1,100"], ["Year 2", "₹1,210"]]),
    p("It can work against you, too.", "If unpaid borrowing charges are added to a balance and future charges use that larger balance, debt can grow. Actual credit terms vary.", "Compounding is a calculation. It is not guaranteed growth.")
  ], questions: oldQuestions[6], teachBack: "Why is the second year's interest different from the first?", source: rbi, lab: "?mode=compound" },
  7: { pages: [
    p("Your ₹500 buys less than last year.", "An everyday basket of groceries cost ₹500. A year later, the same basket costs ₹550. Your ₹500 now cannot buy all of it.", "Money can stay the same while prices change.", "Inflation", "A rise in the general price level over time."),
    p("See what changed.", "A ₹200 item becomes ₹220 after a 10% price rise. This is one price example, not a measurement of overall inflation.", "Compare how much money buys, not just the number printed on it.", "Purchasing power", "How much goods or services your money can buy.", [["Old price", "₹200"], ["Increase", "₹20"], ["New price", "₹220"]]),
    p("What if savings grow too?", "If your savings increase 4% and the same basket becomes 4% more expensive over the same period, your buying power stays the same, ignoring tax and fees.", "Compare growth with rising prices.")
  ], questions: oldQuestions[7], teachBack: "Explain why ₹500 might not buy exactly what it bought last year.", source: rbi, lab: "?tool=inflation" },
  103: { pages: [
    p("Your first job offer looks exciting.", "Priya's offer says ₹6 lakh per year. She expects ₹50,000 in her bank every month, but receives less.", "The employer's cost and your take-home pay are not the same.", "CTC", "Cost to company: the total cost the employer includes in compensation."),
    p("Some parts are not monthly cash.", "An offer can include employer contributions, benefits or variable pay. Not every part is deposited into your bank each month.", "Check the written offer's breakdown.", "Gross pay", "Earnings before employee deductions for a pay period."),
    p("What reaches your bank?", "An illustrative monthly gross amount is ₹45,000. If deductions total ₹4,000, net pay is ₹41,000. Actual pay depends on your offer and deductions.", "Net or in-hand pay is what remains after deductions.", "Net pay", "Pay after deductions.", [["Gross pay", "₹45,000"], ["Deductions", "− ₹4,000"], ["Net pay", "₹41,000"]])
  ], questions: [q("Does annual CTC divided by 12 always equal in-hand pay?", ["Yes", "No", "Only in the first month"], 1, "CTC may include costs that are not monthly cash."), q("₹45,000 gross minus ₹4,000 deductions equals?", ["₹41,000", "₹49,000", "₹4,000"], 0, "Subtract deductions from gross pay."), q("Where should you look for the actual agreed components?", ["A friend's pay", "Social media", "Your written offer and payslip"], 2, "Your own payroll documents explain your compensation.")], teachBack: "Explain why a ₹6 lakh CTC does not automatically mean ₹50,000 in hand.", source: payroll },
  104: { pages: [
    p("Pay day comes with a document.", "You receive ₹41,000. You want to understand why. Your employer provides a statement of earnings and amounts taken out.", "Keep the document so you can check your pay.", "Payslip", "A record of earnings and deductions for a pay period."),
    p("Read the subtraction.", "Find total earnings, then the amounts taken out. Some may be tax or employee contributions, depending on your situation.", "Each deduction should have a label.", "Deduction", "An amount subtracted from earnings.", [["Total earnings", "₹45,000"], ["Total deductions", "− ₹4,000"], ["Net pay", "₹41,000"]]),
    p("Match it to your bank.", "Compare the net pay and pay period to your bank credit. If something is unclear, ask your payroll team for the explanation.", "Do not share a full payslip publicly.")
  ], questions: [q("What shows your earnings and deductions?", ["A payslip", "A shopping receipt", "A UPI PIN"], 0, "A payslip records payroll details."), q("Which amount normally matches ordinary salary credit?", ["Annual CTC", "Gross earnings", "Net pay"], 2, "Net pay reflects deductions; confirm any separate credits."), q("A deduction looks unfamiliar. What should you do?", ["Ignore it forever", "Ask payroll for an explanation", "Post your whole payslip publicly"], 1, "Ask payroll privately and check your records.")], teachBack: "Show a friend the three main totals on a payslip.", source: payroll },
  105: { pages: [
    p("Your income and a public contribution.", "Kiran earns a salary. Depending on the law and his circumstances, some of his income may be subject to tax.", "Not everyone owes the same amount.", "Income tax", "Tax charged under law on eligible income."),
    p("Not every rupee is treated identically.", "The amount counted for tax depends on the applicable rules, income and deductions. A friend's tax calculation may not match yours.", "Use the rules for the applicable tax year.", "Taxable income", "Income counted for tax after applying relevant rules."),
    p("Check before making assumptions.", "Rules change. For exact current amounts, dates or filing obligations, check the Income Tax Department's guidance or qualified help.", "This lesson teaches the concept, not tax rates or personalised tax advice.")
  ], questions: [q("Does everyone with a salary automatically owe the same tax?", ["Yes", "No", "Only if they share a city"], 1, "Tax depends on applicable rules and individual circumstances."), q("Which rules should you check?", ["The applicable tax year", "Any random year", "A friend's salary only"], 0, "Tax rules change."), q("Where should you verify current tax rules?", ["A rumour", "An old screenshot", "Official Income Tax Department guidance"], 2, "Official guidance is the appropriate starting point.")], teachBack: "Explain why two salaries might lead to different tax amounts.", source: taxBasics },
  106: { pages: [
    p("Some tax can be taken out before payday.", "Your payslip shows a tax deduction. Your employer may deduct tax and send it to the government on your behalf when required.", "This is tax collected before the money reaches you.", "TDS", "Tax deducted at source."),
    p("It counts toward your tax.", "Tax already deducted may be credited against the tax you owe, subject to applicable rules. It is not automatically your final total.", "Keep payroll and tax records."),
    p("Check your records.", "Compare the deductions shown on your payslips with the official tax information available for the applicable year. Ask payroll if a record looks wrong.", "TDS and filing requirements depend on current law.")
  ], questions: [q("What does TDS describe?", ["A tax deduction at source", "A loan instalment", "A shopping offer"], 0, "It is tax deducted before payment, as required by law."), q("Is TDS always exactly your final tax?", ["Yes", "No", "Only for every employee"], 1, "Final liability depends on applicable rules."), q("Where can you verify the rules?", ["A stranger's message", "A random forwarded image", "Official Income Tax Department"], 2, "Use official guidance for the relevant year.")], teachBack: "Explain why tax may appear as a deduction on payday.", source: tax },
  107: { pages: [
    p("Buy today, pay later.", "Sana buys a ₹2,000 ticket with her credit card. The money is not immediately taken from her bank balance; she has used credit from the issuer.", "It is borrowed money, not additional income.", "Credit card", "A card that lets you borrow up to an agreed limit for purchases."),
    p("Your bill arrives.", "The issuer sends a statement showing purchases, amounts due and a payment deadline. Read it even if you recognise every purchase.", "Understand the payment deadline.", "Due date", "The date by which payment is required."),
    p("Read the total, not just the small number.", "Paying less than the total amount due can lead to interest under the card terms. Check the terms, fees and statement rather than assuming every purchase is free borrowing.", "A card bill is still money you owe.")
  ], questions: [q("A credit card purchase is generally:", ["New salary", "Credit from the card issuer", "A gift"], 1, "You use credit and must repay according to terms."), q("What should you check on the bill?", ["Total due and due date", "Only the logo", "Nothing"], 0, "The bill tells you what is due and when."), q("Can paying less than the total lead to interest?", ["Never", "Only on Sundays", "Yes"], 2, "Interest may apply under the card terms.")], teachBack: "Explain why a credit card limit is not money you own.", source: cards },
  108: { pages: [
    p("The bill offers two numbers.", "A card statement shows ₹10,000 total due and ₹500 minimum due. Paying ₹500 does not make the rest disappear.", "The remaining balance can still cost money.", "Minimum due", "The minimum payment required by the card statement."),
    p("What remains after the payment?", "Ignoring new charges and fees, ₹9,500 remains. The issuer can charge interest according to the terms. Paying the minimum does not preserve the usual interest-free period.", "Minimum does not mean full repayment.", undefined, undefined, [["Total due", "₹10,000"], ["Payment", "− ₹500"], ["Remaining before charges", "₹9,500"]]),
    p("Understand the real bill.", "Read the issuer's interest and fee details. If repayment is difficult, contact the issuer promptly through its official channels to discuss options.", "Avoid assuming a small payment is a cheap loan.")
  ], questions: [q("₹10,000 due minus ₹500 paid leaves?", ["₹0", "₹10,500", "₹9,500 before charges"], 2, "The remaining balance is ₹9,500 before further charges."), q("Can interest still apply after paying the minimum?", ["Yes", "Never", "Only after a year"], 0, "The remaining balance may attract interest under the terms."), q("If payment is difficult, who can clarify options?", ["An unknown caller", "The card issuer through official channels", "A social media commenter"], 1, "Use your issuer's official contact channels.")], teachBack: "Why is the minimum due different from the total due?", source: cards },
  109: { pages: [
    p("A purchase is split across months.", "Arjun borrows money for a laptop. Instead of repaying in one amount, his loan agreement describes regular monthly payments.", "Monthly affordability is only one part of the cost.", "EMI", "Equated monthly instalment: a regular monthly repayment under a loan."),
    p("A payment has two jobs.", "A loan instalment typically repays part of the amount borrowed and interest. Suppose twelve payments of ₹2,100 add up to ₹25,200 for a ₹24,000 loan.", "The total paid can exceed what was borrowed.", undefined, undefined, [["Amount borrowed", "₹24,000"], ["12 payments of ₹2,100", "₹25,200"], ["Difference before other fees", "₹1,200"]]),
    p("Look past the monthly number.", "A longer repayment period can mean smaller monthly payments but more total interest, all else equal. Check the rate, total cost and fees before agreeing.", "Compare both the monthly payment and total repayment.")
  ], questions: [q("What does an EMI describe?", ["A reward", "A regular monthly loan repayment", "A salary deduction in every job"], 1, "An EMI is a monthly instalment under a loan."), q("Twelve payments of ₹2,100 total?", ["₹25,200", "₹2,100", "₹24,000"], 0, "Multiply the payment by the number of months."), q("What else should you compare besides the EMI?", ["The lender's logo", "The app colour", "Total cost, fees and terms"], 2, "A low monthly amount does not always mean a cheap loan.")], teachBack: "Explain why two loans with different monthly payments may have different total costs.", source: rbi, lab: "?tool=emi" },
  110: { pages: [
    p("A refund message feels urgent.", "Someone calls and says you must type your UPI PIN to receive a refund. That is a warning sign.", "You do not enter a UPI PIN to receive money.", "UPI PIN", "A secret code used to authorise UPI actions such as sending money."),
    p("Pause before tapping.", "A payment request may ask you to approve sending money. Read the amount and recipient in your trusted app. Do not approve an unfamiliar request.", "Never share your PIN or one-time codes.", "Collect request", "A request asking someone to pay through UPI."),
    p("Verify separately.", "If you suspect fraud, stop communicating with the caller. Contact your bank or payment app through its official channel. If money has been lost, report promptly using official channels.", "A real support agent does not need your PIN.")
  ], questions: [q("Do you enter your UPI PIN to receive money?", ["Yes", "No", "Only from strangers"], 1, "A PIN is not required for receiving money."), q("An unexpected collect request arrives. What first?", ["Verify the recipient and amount independently", "Approve immediately", "Share your PIN"], 0, "Read and verify before authorising a payment."), q("Where do you seek help with suspected fraud?", ["The suspicious caller", "A random forwarded number", "Official bank or payment app channels"], 2, "Use verified official channels.")], teachBack: "Tell a friend what to do when someone asks for a PIN to send a refund.", source: upi },
  10: { pages: [
    p("Your ₹1,000 could become ₹900.", "When you put money into an investment, its value might rise or fall. You cannot know every future outcome.", "Investment growth is not always guaranteed.", "Risk", "The possibility of a different outcome than expected, including losing money."),
    p("See the difference.", "If an illustrative investment goes from ₹1,000 to ₹900, it has lost ₹100, or 10%, before fees or taxes.", "A return can be positive or negative.", "Return", "The gain or loss on money invested.", [["Start", "₹1,000"], ["Later value", "₹900"], ["Return", "−10%"]]),
    p("Don't assume one choice fits everyone.", "Spreading money across investments can reduce dependence on one holding but not eliminate all losses. Compare risk, fees, access to money, restrictions and taxes before deciding.", "Education helps you compare, not pick a product.", "Diversification", "Spreading investments across different holdings.")
  ], questions: oldQuestions[10], teachBack: "Explain risk and return using a ₹1,000 example.", source: sebi },
  9: { pages: [
    p("People combine their money.", "Imagine several people contributing money to a common pool. The pool invests according to published rules. Each person owns part of it.", "The pool's value can rise or fall.", "Mutual fund", "A regulated investment vehicle that pools investor money."),
    p("What is a little part worth?", "Suppose you own 20 pieces of a fund and each is worth ₹60. Your illustrative holding is worth ₹1,200 before any charges.", "The value per piece changes as the fund's value changes.", "NAV", "Net asset value: the value per unit of a fund.", [["Units held", "20"], ["NAV per unit", "₹60"], ["Illustrative value", "₹1,200"]]),
    p("Compare what is inside.", "Funds follow different objectives and can hold different investments. Check the official scheme documents, risk, costs and exit terms. Spreading holdings does not remove all risk.", "A mutual fund does not guarantee profit.")
  ], questions: oldQuestions[9], teachBack: "How is a mutual fund different from buying one company's shares?", source: mf },
  8: { pages: [
    p("A little money at regular intervals.", "Instead of investing one large amount, Riya chooses an illustrative ₹500 contribution every month to a mutual fund.", "The schedule is not a promise of profit.", "SIP", "Systematic investment plan: a way to invest regularly."),
    p("The price changes.", "If a fund unit costs ₹50, ₹500 buys ten units, ignoring charges. At ₹100 per unit, the same amount buys five units.", "The amount of money stays the same; the number of units may change.", "Unit", "A small ownership share of a fund.", [["Contribution", "₹500"], ["At ₹50 per unit", "10 units"], ["At ₹100 per unit", "5 units"]]),
    p("Regular does not mean risk-free.", "The fund's value may go down even while you contribute regularly. A Money Lab projection uses assumptions, not predicted returns.", "Check risk, cost and fit before choosing an investment.")
  ], questions: oldQuestions[8], teachBack: "Explain why regularly investing ₹500 does not guarantee a return.", source: mf, lab: "?tool=sip" },
};
