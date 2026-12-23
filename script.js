
const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

const search = document.getElementById("search");
const filterType = document.getElementById("filterType");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editId = null;

date.valueAsDate = new Date();

const formatMoney = value => {
    return "₹" + value.toFixed(2);
};

// Save transactions

function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Update summary

function updateSummary() {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    totalIncome.textContent = formatMoney(income);
    totalExpense.textContent = formatMoney(expense);
    balance.textContent = formatMoney(income - expense);
}

// Display transactions

function displayTransactions() {

    const searchValue = search.value.toLowerCase();
    const filterValue = filterType.value;

    const filteredTransactions = transactions.filter(item => {

        const matchesSearch =
            item.description.toLowerCase().includes(searchValue) ||
            item.category.toLowerCase().includes(searchValue);

        const matchesType =
            filterValue === "all" || item.type === filterValue;

        return matchesSearch && matchesType;
    });

    transactionList.innerHTML = "";

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            '<p class="empty">No transactions found. Add your first transaction!</p>';
        return;
    }

    filteredTransactions.forEach(item => {

        const div = document.createElement("div");
        div.className = "transaction";

        const sign = item.type === "income" ? "+" : "-";
        const color = item.type === "income"
            ? "income-text"
            : "expense-text";

        div.innerHTML = `
            <div class="transaction-info">
                <h3>${escapeHTML(item.description)}</h3>
                <p>${escapeHTML(item.category)} | ${escapeHTML(item.date)}</p>
            </div>

            <div class="transaction-actions">
                <span class="${color}">
                    ${sign}${formatMoney(item.amount)}
                </span>

                <button class="edit-btn"
                    data-id="${item.id}">Edit</button>

                <button class="delete-btn"
                    data-id="${item.id}">Delete</button>
            </div>
        `;

        transactionList.appendChild(div);
    });
}

// Prevent HTML injection

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Add or update transaction

form.addEventListener("submit", function(e) {

    e.preventDefault();

    const descriptionValue = description.value.trim();
    const amountValue = Number(amount.value);
    const typeValue = type.value;
    const categoryValue = category.value;
    const dateValue = date.value;

    errorMessage.textContent = "";

    if (!descriptionValue || !amount.value ||
        !typeValue || !categoryValue || !dateValue) {

        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amountValue) || amountValue <= 0) {
        errorMessage.textContent = "Amount must be a positive number.";
        return;
    }

    const transaction = {
        id: editId || Date.now().toString(),
        description: descriptionValue,
        amount: amountValue,
        type: typeValue,
        category: categoryValue,
        date: dateValue
    };

    if (editId) {

        transactions = transactions.map(item =>
            item.id === editId ? transaction : item
        );

        editId = null;
        document.getElementById("submitBtn").textContent =
            "Add Transaction";

    } else {

        transactions.push(transaction);
    }

    saveTransactions();
    updateSummary();
    displayTransactions();

    form.reset();
    date.valueAsDate = new Date();
});

// Edit and delete transactions

transactionList.addEventListener("click", function(e) {

    const id = e.target.dataset.id;

    if (!id) return;

    if (e.target.classList.contains("delete-btn")) {

        transactions = transactions.filter(item => item.id !== id);

        if (editId === id) {
            editId = null;
            form.reset();
            date.valueAsDate = new Date();
            document.getElementById("submitBtn").textContent =
                "Add Transaction";
        }

        saveTransactions();
        updateSummary();
        displayTransactions();
    }

    if (e.target.classList.contains("edit-btn")) {

        const item = transactions.find(item => item.id === id);

        description.value = item.description;
        amount.value = item.amount;
        type.value = item.type;
        category.value = item.category;
        date.value = item.date;

        editId = id;

        document.getElementById("submitBtn").textContent =
            "Update Transaction";

        form.scrollIntoView({ behavior: "smooth" });
    }
});

// Search transactions

search.addEventListener("input", displayTransactions);

// Filter transactions

filterType.addEventListener("change", displayTransactions);

// Dark and light mode

document.getElementById("themeBtn").addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    this.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";

    localStorage.setItem("theme", isDark ? "dark" : "light");
});

// Category summary

function updateCategorySummary() {

    const summary = document.getElementById("categorySummary");

    const expenses = transactions.filter(
        item => item.type === "expense"
    );

    const categories = {};

    expenses.forEach(item => {
        categories[item.category] =
            (categories[item.category] || 0) + item.amount;
    });

    summary.innerHTML = "";

    const values = Object.entries(categories);

    if (values.length === 0) {
        summary.innerHTML = '<p class="empty">No expense data available.</p>';
        return;
    }

    const maxAmount = Math.max(...values.map(item => item[1]));

    values.forEach(([name, total]) => {

        const percentage = (total / maxAmount) * 100;

        summary.innerHTML += `
            <div class="category-item">
                <div class="category-info">
                    <span>${escapeHTML(name)}</span>
                    <strong>${formatMoney(total)}</strong>
                </div>

                <div class="progress">
                    <div class="progress-bar"
                        style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    });
}

// Export CSV

document.getElementById("exportBtn").addEventListener("click", function() {

    if (transactions.length === 0) {
        alert("No transactions available to export.");
        return;
    }

    const headers = [
        "Description", "Amount", "Type", "Category", "Date"
    ];

    const rows = transactions.map(item => [
        item.description,
        item.amount,
        item.type,
        item.category,
        item.date
    ]);

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        ).join("\n");

    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "transactions.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// Initial loading

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    document.getElementById("themeBtn").textContent = "☀️ Light Mode";
}

function renderApp() {
    updateSummary();
    displayTransactions();
    updateCategorySummary();
}



const originalSaveTransactions = saveTransactions;

saveTransactions = function() {
    originalSaveTransactions();
    updateCategorySummary();
};

renderApp();
