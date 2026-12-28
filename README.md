# FinTrack — Personal Finance Management App

**FinTrack** is a full-stack personal finance web application designed with a responsive **glassmorphism UI** across desktop, tablet, and mobile devices. It lets users track income and expenses, manage category budgets, monitor savings goals, and export financial reports.

---

## Features

- **Authentication:** Email/password and Google Sign-In with JWT-based session handling and per-user data isolation.
- **Dashboard:** Live financial overview with summary cards, spending charts (Recharts), and time-of-day greetings.
- **Transactions:** Full CRUD (Add, Edit, Delete) with live search, type/category filtering, optional notes, and IST-safe local date handling.
- **Budgets:** Category-based monthly budgets with animated progress bars that highlight overspending.
- **Goals:** Savings goals with custom contribution inputs and completion tracking.
- **Reports:** Visual analytics and one-click **CSV Export**.
- **UI & Experience:** Dynamic dark/light mode toggle (with persistence), ultra-glassmorphism styling, smooth page transitions, and a mobile bottom navigation bar.
- **AI Spending Insights:** Rule-based dashboard banner that analyzes week-over-week category spikes, savings health, and goal completion forecasts.
- **Receipt Scanner (OCR):** Client-side bill scanning using Tesseract.js to auto-fill transaction amounts and dates from uploaded receipt images.

---

## Tech Stack

- **Frontend:** React (Vite), Recharts, Lucide React, CSS3 (Glassmorphism + Responsive Media Queries)
- **Backend:** Node.js, Express.js, JWT Authentication
- **Database:** MySQL

---

## Project Structure

```text
FINTRACK/
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── db.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   ├── ASSETS/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── AIInsightsCard.jsx
│   │   │   └── ReceiptScanner.jsx
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md