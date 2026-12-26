# Money 101

**Money school, minus the boring.**

Money 101 is a personal finance web app that brings money tracking and financial education together. It helps users understand where their money goes, set savings goals, build budgets and connect financial concepts to their own recorded activity.

## Current development status

Stage 1 (money management) and Stage 2 (financial learning) are implemented. Stage 3 (Money Lab) is next.

## Features

### Money management

- Record, edit and delete income and expenses; review monthly totals and spending categories.
- Set category budgets, monitor usage and receive budget warnings.
- Create savings goals, record contributions and track progress and savings-plan insights.
- View financial observations based on recorded transactions.
- Use a consistent light or dark theme across the app.

### Financial learning

- Browse ten bite-sized lessons across four learning paths.
- Study step-by-step explanations and practical rupee-based examples.
- Complete 30 quiz questions with immediate feedback, scores, retries and saved progress.
- Connect budgeting, spending reflections, goals, interest and inflation concepts to recorded financial activity.
- Get contextual lesson suggestions based on the selected month and current savings goals.

## Development roadmap

| Stage | Scope | Status |
| --- | --- | --- |
| 1 | Expense tracking, dashboard, budgets, savings goals and insights | Implemented |
| 2 | Learn library, lesson reader, quizzes and personal activity connections | Implemented |
| 3 | Money Lab: simple and compound interest, SIP, EMI, inflation and savings goal calculators | Planned |
| 4 | Testing, accessibility, onboarding, product polish, deployment and public demo | Planned |

## Tech stack

- React and TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide icons
- Browser localStorage for recorded activity, learning progress and theme preferences

## Run locally

Use a supported Node.js version (the installed Vite 8 dependency requires Node.js 20.19+ on the Node 20 release line, or 22.12+ on newer release lines).

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite in your browser.

### Checks

```bash
npm run lint
npm run build
```

Preview the production build locally with:

```bash
npm run preview
```

## Project structure

```text
money-101/
├── public/
├── src/
│   ├── assets/
│   ├── pages/
│   │   ├── LandingPage.tsx
│   │   ├── Dashboard.tsx
│   │   └── Learn.tsx
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── package.json
├── package-lock.json
└── vite.config.ts
```

Current routes: `/`, `/dashboard` and `/learn`.

## How data is handled

The current version is a browser-local prototype. Financial activity and lesson progress are stored in localStorage, not in a connected bank account, server database or authenticated account. Clearing browser storage may remove recorded activity. Recognizable starter entries are excluded from Learn's personal examples; dashboard totals may still include them.

The examples and calculators are educational, not predictions or personalized investment recommendations.

## Development workflow

- Keep `main` as a working, tested baseline.
- Develop the next feature on a short-lived branch.
- Run the checks before merging; use clear commit messages.
- Tag completed stages as milestones. The existing Stage 2 snapshot can be tagged `v0.2.0`.
- Never commit actual financial records, credentials, private environment files, installed dependencies or generated build output.
