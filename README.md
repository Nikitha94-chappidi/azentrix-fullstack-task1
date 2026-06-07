# Azentrix Personal Budget Tracker 💰📊

**Live Demo Link:** [https://azentrix-fullstack-task1-blush.vercel.app/](https://azentrix-fullstack-task1-blush.vercel.app/)

A high-fidelity, responsive, and intuitive web application designed for small businesses and individuals to track their daily income and expenses in one consolidated dashboard. This replaces clunky spreadsheets and overly complex financial applications with a clean, glassmorphic workspace.

**Github Repository Name:** `azentrix-fullstack-task1`

---

## 🚀 Key Features

1. **Full CRUD Operations**: Create, Read, Update, and Delete income and expense transaction entries.
2. **Dynamic Dashboard Metrics**: Instantly calculated cumulative Net Balance, Monthly Income, and Monthly Expenses.
3. **Monthly Budget Goal**:
   - Set a monthly expense budget.
   - Dynamic progress bar transitioning from Green (under 70% budget spent) to Yellow (70-90%) and Red (>90% or exceeded).
   - Clear alerts warning you when you are close to or exceed your budget.
4. **Interactive SVG Charts**:
   - **Expense Breakdown Donut Chart**: Shows expense categories proportionally, with interactive center labels updating on segment hover.
   - **6-Month Cashflow Bar Chart**: Compare monthly income vs. expenses to analyze your financial trend.
5. **Advanced Filters & Search**: Search descriptions, filter by Type (Income/Expense), Category (Salary, Rent, Utilities, Food, etc.), or Month/Year, and sort columns by Date and Amount.
6. **Responsive Layout**: Designed first for visual impact, transforming tables into readable vertical cards on mobile viewports.
7. **CSV Export**: Export your entire transaction history to a CSV file at the click of a button for spreadsheet analysis.
8. **Theme Switcher**: Switch between Light Mode and Dark Mode with smooth transitions; preferences persist in your browser.
9. **Instant Data Persistence**: Uses `localStorage` to save all transactions and budget settings automatically.

---

## 🛠️ Tech Stack & Design Rationale

- **Frontend Core**: **React (Vite)**
  - *Why*: Provides outstanding component modularity, instant hot module replacement (HMR) for developer efficiency, and a light production build output.
- **Styling**: **Vanilla CSS (Modern)**
  - *Why*: Written from scratch to achieve maximal aesthetic control. Utilizes HSL-tailored custom variables, backdrop blur filters for a modern glassmorphic look, and CSS Grid/Flexbox for seamless responsiveness.
- **Charts**: **Custom SVG Charts**
  - *Why*: Eliminates heavy external charting library dependencies, preventing version conflicts. Custom SVG elements offer responsive viewports, CSS hover transitions, and tooltips while maintaining 100% lightweight performance.
- **Icons**: **Lucide React**
  - *Why*: Clean, modern outline vector icon sets that match the aesthetic of modern finance dashboards.
- **Data Persistence**: **HTML5 LocalStorage**
  - *Why*: Simplifies developer setup (no local database installation required) while keeping data stored locally on the user's system.

---

## 💻 Local Setup Instructions

Follow these simple steps to run the application on your computer:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 16+ is recommended).

### Steps
1. Navigate to the project directory:
   ```bash
   cd azentrix-fullstack-task1
   ```

2. Install the project dependencies:
   ```bash
   npm install
   ```

3. Start the local Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to the address shown in your terminal (usually `http://localhost:5173`).

---

## 📂 Project Structure

```
azentrix-fullstack-task1/
├── index.html                # App entry html page (loads Inter/Outfit fonts & SEO tags)
├── package.json              # Project metadata & npm dependencies
├── vite.config.js            # Vite configurations
├── README.md                 # Setup & documentation (this file)
└── src/
    ├── main.jsx              # React mounting script
    ├── App.jsx               # Main state controller, routing tabs, and CRUD hooks
    ├── index.css             # Fluid layout grid systems, theme tokens, & custom classes
    └── components/
        ├── ThemeToggle.jsx   # Theme switcher (syncs with system & localStorage)
        ├── Dashboard.jsx     # Financial metrics, budget progress bar, and recent feeds
        ├── TransactionForm.jsx # Validation modal form for adding/editing transactions
        ├── TransactionList.jsx # History grid featuring sorting, search, filtering, and CSV export
        └── AnalyticsView.jsx   # Custom SVG Donut and Bar charts with tooltip logic
```

---

## 📈 Approach Explanation

1. **UX-First Mentality**: The interface features dynamic hover scaling, smooth slide-ins, and distinct semantic colors (emerald for positive transactions, rose for negative transactions) to keep users engaged and informed.
2. **Pre-populated Experience**: To prevent a blank and confusing state upon first launch, the application checks if local storage is empty and pre-fills the ledger with a set of realistic transactions for the current and previous months. This instantly displays the charts and metric cards in action.
3. **Responsive Table conversion**: HTML tables are notorious for breaking on mobile. By using CSS media queries and the `data-label` attribute on cells, the table rows seamlessly stack as independent, bordered cards on screens narrower than 768px.
