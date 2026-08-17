let expenses = [];

function addExpense() {
    const expenseName = document.getElementById("expenseName").value;
    const expenseAmount = Number(document.getElementById("expenseAmount").value);
    const category = document.getElementById("category").value;

    if (expenseName === "" || expenseAmount <= 0) {
        alert("Please enter a valid expense name and amount.");
        return;
    }

    const expense = {
        name: expenseName,
        amount: expenseAmount,
        category: category
    };

    expenses.push(expense);

    document.getElementById("expenseName").value = "";
    document.getElementById("expenseAmount").value = "";

    displayExpenses();
    calculateSummary();
}

function displayExpenses() {
    const expenseList = document.getElementById("expenseList");

    expenseList.innerHTML = "";

    for (let i = 0; i < expenses.length; i++) {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${expenses[i].name}</td>
            <td>${expenses[i].category}</td>
            <td>₹${expenses[i].amount}</td>
        `;

        expenseList.appendChild(row);
    }
}

function calculateSummary() {
    const income = Number(document.getElementById("income").value);

    let totalExpenses = 0;

    for (let i = 0; i < expenses.length; i++) {
        totalExpenses += expenses[i].amount;
    }

    const savings = income - totalExpenses;

    document.getElementById("totalIncome").textContent = `₹${income}`;
    document.getElementById("totalExpenses").textContent = `₹${totalExpenses}`;
    document.getElementById("savings").textContent = `₹${savings}`;

    calculateHighestCategory();
}

function calculateHighestCategory() {
    const categoryTotals = {};

    for (let i = 0; i < expenses.length; i++) {
        const category = expenses[i].category;
        const amount = expenses[i].amount;

        if (categoryTotals[category]) {
            categoryTotals[category] += amount;
        } else {
            categoryTotals[category] = amount;
        }
    }

    let highestCategory = "None";
    let highestAmount = 0;

    for (const category in categoryTotals) {
        if (categoryTotals[category] > highestAmount) {
            highestAmount = categoryTotals[category];
            highestCategory = category;
        }
    }

    document.getElementById("highestCategory").textContent = highestCategory;
}

document.getElementById("income").addEventListener("input", function () {
    calculateSummary();
});