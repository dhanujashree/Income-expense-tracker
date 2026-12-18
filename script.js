// State & Constants
const STORAGE_KEY = "fintrack_transactions_v1";
const THEME_KEY = "fintrack_theme_v1";

let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let usdExchangeRate = null;

// DOM Elements
const form = document.getElementById("transaction-form");
const editIdInput = document.getElementById("edit-id");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const totalBalanceEl = document.getElementById("total-balance");
const convertedBalanceEl = document.getElementById("converted-balance");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");

const transactionListEl = document.getElementById("transaction-list");
const emptyStateEl = document.getElementById("empty-state");
const categoryChartEl = document.getElementById("category-chart");

const filterTypeEl = document.getElementById("filter-type");
const filterCategoryEl = document.getElementById("filter-category");
const exportCsvBtn = document.getElementById("export-csv-btn");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const themeIconEl = document.getElementById("theme-icon");

// Format Currency in INR
const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);

// Set Default Date to Today
const setDefaultDate = () => {
  const today = new Date().toISOString().split("T")[0];
  dateInput.value = today;
};

// Save Transactions to localStorage
const saveTransactions = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
};

// Fetch Live INR -> USD Exchange Rate
const fetchExchangeRate = async () => {
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/INR");
    if (!response.ok) throw new Error("Network error");
    const data = await response.json();
    usdExchangeRate = data?.rates?.USD ?? null;
    updateSummary();
  } catch (error) {
    convertedBalanceEl.textContent = "USD conversion unavailable offline";
  }
};

// Clear Validation Errors
const clearErrors = () => {
  ["description", "amount", "type", "category", "date"].forEach((field) => {
    document.getElementById(field).classList.remove("input-error");
    document.getElementById(`${field}-error`).textContent = "";
  });
};

// Set Field Validation Error
const setFieldError = (fieldId, message) => {
  document.getElementById(fieldId).classList.add("input-error");
  document.getElementById(`${fieldId}-error`).textContent = message;
};

// Validate Form Inputs
const validateForm = () => {
  clearErrors();
  let isValid = true;

  const description = descriptionInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!description) {
    setFieldError("description", "Please enter a description.");
    isValid = false;
  }

  if (Number.isNaN(amount) || amount <= 0) {
    setFieldError("amount", "Enter a positive amount greater than 0.");
    isValid = false;
  }

  if (!type) {
    setFieldError("type", "Select a transaction type.");
    isValid = false;
  }

  if (!category) {
    setFieldError("category", "Please choose a category.");
    isValid = false;
  }

  if (!date) {
    setFieldError("date", "Please select a valid date.");
    isValid = false;
  }

  return isValid;
};

// Reset Form to Default Add Mode
const resetForm = () => {
  form.reset();
  editIdInput.value = "";
  submitBtn.textContent = "Add Transaction";
  cancelEditBtn.classList.add("hidden");
  clearErrors();
  setDefaultDate();
};

// Update Summary Cards
const updateSummary = () => {
  const income = transactions
    .filter(({ type }) => type === "income")
    .reduce((sum, { amount }) => sum + amount, 0);

  const expense = transactions
    .filter(({ type }) => type === "expense")
    .reduce((sum, { amount }) => sum + amount, 0);

  const balance = income - expense;

  totalIncomeEl.textContent = `+${formatINR(income)}`;
  totalExpenseEl.textContent = `-${formatINR(expense)}`;
  totalBalanceEl.textContent = formatINR(balance);

  if (usdExchangeRate !== null) {
    const usdAmount = (balance * usdExchangeRate).toFixed(2);
    convertedBalanceEl.textContent = `Approx. $${usdAmount} USD`;
  }
};

// Render Category-Wise Expense Bar Chart
const renderCategoryChart = () => {
  const expenses = transactions.filter(({ type }) => type === "expense");

  if (expenses.length === 0) {
    categoryChartEl.innerHTML = `<p class="muted-text">Add expenses to view category distribution.</p>`;
    return;
  }

  const totalExpense = expenses.reduce((sum, { amount }) => sum + amount, 0);
  const categoryTotals = expenses.reduce((acc, { category, amount }) => {
    acc[category] = (acc[category] || 0) + amount;
    return acc;
  }, {});

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  categoryChartEl.innerHTML = sortedCategories
    .map(([category, amount]) => {
      const percentage = ((amount / totalExpense) * 100).toFixed(1);
      return `
        <div class="chart-row">
          <div class="chart-label-row">
            <span>${category}</span>
            <span>${formatINR(amount)} (${percentage}%)</span>
          </div>
          <div class="chart-track">
            <div class="chart-fill" style="width: ${percentage}%"></div>
          </div>
        </div>
      `;
    })
    .join("");
};

// Render Filtered Transaction List
const renderTransactions = () => {
  const selectedType = filterTypeEl.value;
  const selectedCategory = filterCategoryEl.value;

  const filtered = transactions
    .filter((tx) => (selectedType === "all" ? true : tx.type === selectedType))
    .filter((tx) => (selectedCategory === "all" ? true : tx.category === selectedCategory))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (filtered.length === 0) {
    transactionListEl.innerHTML = "";
    emptyStateEl.classList.remove("hidden");
    return;
  }

  emptyStateEl.classList.add("hidden");

  transactionListEl.innerHTML = filtered
    .map(({ id, description, amount, type, category, date }) => {
      const sign = type === "income" ? "+" : "-";
      const amountClass = type === "income" ? "income-text" : "expense-text";

      return `
        <li class="transaction-item ${type}">
          <div class="tx-info">
            <span class="tx-title">${description}</span>
            <div class="tx-meta">
              <span class="tx-category">${category}</span>
              <span>${date}</span>
            </div>
          </div>
          <div class="tx-right">
            <span class="tx-amount ${amountClass}">${sign}${formatINR(amount)}</span>
            <div class="tx-actions">
              <button type="button" class="action-btn edit-btn" data-id="${id}" aria-label="Edit ${description}">
                Edit
              </button>
              <button type="button" class="action-btn delete-btn" data-id="${id}" aria-label="Delete ${description}">
                Delete
              </button>
            </div>
          </div>
        </li>
      `;
    })
    .join("");
};

// Re-render Complete UI
const updateUI = () => {
  updateSummary();
  renderTransactions();
  renderCategoryChart();
};

// Handle Form Submit (Add or Update)
const handleFormSubmit = (event) => {
  event.preventDefault();
  if (!validateForm()) return;

  const editId = editIdInput.value;
  const transactionData = {
    id: editId || Date.now().toString(),
    description: descriptionInput.value.trim(),
    amount: parseFloat(parseFloat(amountInput.value).toFixed(2)),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value,
  };

  if (editId) {
    transactions = transactions.map((tx) => (tx.id === editId ? transactionData : tx));
  } else {
    transactions = [transactionData, ...transactions];
  }

  saveTransactions();
  resetForm();
  updateUI();
};

// Start Editing a Transaction
const startEditTransaction = (id) => {
  const target = transactions.find((tx) => tx.id === id);
  if (!target) return;

  const { description, amount, type, category, date } = target;
  editIdInput.value = id;
  descriptionInput.value = description;
  amountInput.value = amount;
  typeInput.value = type;
  categoryInput.value = category;
  dateInput.value = date;

  submitBtn.textContent = "Update Transaction";
  cancelEditBtn.classList.remove("hidden");
  clearErrors();
  descriptionInput.focus();
};

// Delete a Transaction
const deleteTransaction = (id) => {
  transactions = transactions.filter((tx) => tx.id !== id);
  if (editIdInput.value === id) {
    resetForm();
  }
  saveTransactions();
  updateUI();
};

// Handle List Clicks (Event Delegation)
const handleListClick = (event) => {
  const editBtn = event.target.closest(".edit-btn");
  const deleteBtn = event.target.closest(".delete-btn");

  if (editBtn) {
    startEditTransaction(editBtn.dataset.id);
  } else if (deleteBtn) {
    deleteTransaction(deleteBtn.dataset.id);
  }
};

// Export Transactions to CSV
const exportToCSV = () => {
  if (transactions.length === 0) {
    alert("No transactions available to export.");
    return;
  }

  const headers = ["ID", "Description", "Amount (INR)", "Type", "Category", "Date"];
  const rows = transactions.map(({ id, description, amount, type, category, date }) => [
    id,
    `"${description.replace(/"/g, '""')}"`,
    amount.toFixed(2),
    type,
    `"${category}"`,
    date,
  ]);

  const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `transactions_${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Theme Toggle
const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
  themeIconEl.innerHTML = theme === "dark" ? "&#9728;" : "&#9790;";
  localStorage.setItem(THEME_KEY, theme);
};

const toggleTheme = () => {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(current === "dark" ? "light" : "dark");
};

// Initialize Application
const init = () => {
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(savedTheme);
  setDefaultDate();
  updateUI();
  fetchExchangeRate();

  form.addEventListener("submit", handleFormSubmit);
  cancelEditBtn.addEventListener("click", resetForm);
  transactionListEl.addEventListener("click", handleListClick);
  filterTypeEl.addEventListener("change", renderTransactions);
  filterCategoryEl.addEventListener("change", renderTransactions);
  exportCsvBtn.addEventListener("click", exportToCSV);
  themeToggleBtn.addEventListener("click", toggleTheme);
};

init();
