
// Get HTML elements
const transactionForm = document.getElementById("transactionForm");
const transactionList = document.getElementById("transactionList");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const clearAllButton = document.getElementById("clearAll");

// Load saved transactions
let transactions = [];

try {
    transactions = JSON.parse(
        localStorage.getItem("myFinanceData")
    ) || [];
} catch (error) {
    transactions = [];
}

// Format Indonesian Rupiah
function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(amount);
}

// Show today's date
document.getElementById("today").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

// Set default transaction date
document.getElementById("date").value =
    new Date().toLocaleDateString("en-CA");

// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "myFinanceData",
        JSON.stringify(transactions)
    );
}

// Add a new transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const description =
        document.getElementById("description").value.trim();

    const type =
        document.getElementById("type").value;

    const amount = Number(
        document.getElementById("amount").value
    );

    const category =
        document.getElementById("category").value;

    const date =
        document.getElementById("date").value;

    if (
        !description ||
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        !date
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {
        id: Date.now() + Math.random(),
        description: description,
        type: type,
        amount: amount,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();
    updateDashboard();

    transactionForm.reset();

    document.getElementById("date").value =
        new Date().toLocaleDateString("en-CA");

    document.getElementById("type").value = "income";

    alert("Transaction added successfully!");
});

// Update dashboard
function updateDashboard() {

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpense += transaction.amount;
        }

    });

    const balance = totalIncome - totalExpense;

    balanceElement.textContent = formatRupiah(balance);
    incomeElement.textContent = formatRupiah(totalIncome);
    expenseElement.textContent = formatRupiah(totalExpense);

    displayTransactions();
}

// Display transaction history
function displayTransactions() {

    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML = `
            <tr>
                <td colspan="6" class="empty">
                    No transactions yet. Start by adding one!
                </td>
            </tr>
        `;
        return;
    }

    const sortedTransactions = [...transactions].sort(
        (a, b) => b.date.localeCompare(a.date) || b.id - a.id
    );

    sortedTransactions.forEach(function(transaction) {

        const row = document.createElement("tr");

        const values = [
            transaction.description,
            transaction.category,
            transaction.date,
            transaction.type === "income" ? "Income" : "Expense",
            formatRupiah(transaction.amount)
        ];

        values.forEach(function(value, index) {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (index === 3) {
                cell.className =
                    transaction.type === "income"
                    ? "income-text"
                    : "expense-text";
            }

            if (index === 4) {
                cell.className =
                    transaction.type === "income"
                    ? "income-text"
                    : "expense-text";
            }

            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        transactionList.appendChild(row);

    });
}

// Delete one transaction
function deleteTransaction(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    updateDashboard();
}

// Clear all transactions
clearAllButton.addEventListener("click", function() {

    if (transactions.length === 0) {
        alert("There are no transactions to clear.");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete all transactions?"
    );

    if (!confirmed) return;

    transactions = [];

    saveTransactions();
    updateDashboard();
});

// Display saved data when page opens
updateDashboard();
