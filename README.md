# FinTrack — Personal Income & Expense Tracker

**Milestone Project 1** built with **Semantic HTML5, CSS3 (Flexbox & Grid), and Vanilla ES6+ JavaScript**.

## Features Implemented

### Core Features
1. **Add Transactions:** Record income and expenses with description, amount, type, category, and date.
2. **Real-Time Summary Cards:** Displays Current Balance, Total Income, and Total Expenses, recalculating automatically upon every change.
3. **Visually Distinct Transaction List:** Color-coded income (green) and expense (red) entries sorted by date.
4. **Edit & Delete Entries:** Modify existing entries inline via the form or delete transactions with instant UI and balance updates.
5. **Form Validation:** Prevents empty inputs, rejects zero or negative numbers, and displays inline accessible error messages.
6. **Persistent Storage:** Saves all transactions automatically in `localStorage`.
7. **Filter & Empty State:** Filter transactions by type or category, with a clean empty state prompt when no entries match.

### Bonus / Stretch Features
- **Dark / Light Mode Toggle:** Saves theme preference in `localStorage`.
- **Category-Wise Expense Chart:** Pure CSS horizontal progress bars calculating category share dynamically.
- **CSV Export:** Download all recorded transactions as a `.csv` spreadsheet file.
- **Live Currency Conversion (`fetch` + `async/await`):** Fetches real-time INR-to-USD exchange rates from Open Exchange Rates API (`open.er-api.com`) to display balance in USD.

## Project Structure
```
income-expense-tracker/
├── index.html      # Semantic HTML5 markup and accessible form labels
├── style.css       # Responsive CSS Grid/Flexbox layout, variables, and themes
├── script.js       # ES6+ modular logic, validation, localStorage, API & CSV export
├── .gitignore      # Ignores OS and editor metadata files
└── README.md       # Project documentation
```

## Screenshots
Dashboard
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/a7daf529-423d-4731-8f4f-008d8131d78e" />
Add Transaction
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/d9793ee6-d758-44fe-8391-d7e0ed097e58" />
Update Transaction
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/aeeafffe-ff52-4b03-987a-72c26b7fa16d" />
Dark mode
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/44385da9-7c9e-42ec-b56f-171ccc114da9" />
Transaction details export as csv
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/d1695a81-5dea-4820-9be2-bcccd1269d4b" />
## Live Link
https://income-expense-tracker-mauve.vercel.app/







