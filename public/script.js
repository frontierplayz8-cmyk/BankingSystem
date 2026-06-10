// Global state management
let token = localStorage.getItem("token") || null;
let currentUser = null;
let currentAccount = null;

// DOM Elements
const authSection = document.getElementById("auth-section");
const dashboardSection = document.getElementById("dashboard-section");
const userProfileNav = document.getElementById("user-profile-nav");
const navUserName = document.getElementById("nav-user-name");
const navAvatar = document.getElementById("nav-avatar");

// Auth Tabs & Forms
const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

// Dashboard Elements
const balanceAmount = document.getElementById("balance-amount");
const accountId = document.getElementById("account-id");
const accountStatus = document.getElementById("account-status");
const noAccountAction = document.getElementById("no-account-action");
const createAccountBtn = document.getElementById("create-account-btn");
const refreshBalanceBtn = document.getElementById("refresh-balance-btn");
const sendFrontierBtn = document.getElementById("send-frontier-btn");
const logoutBtn = document.getElementById("logout-btn");

// General Transfer Form
const transferForm = document.getElementById("transfer-form");
const txToAccount = document.getElementById("tx-to-account");
const txAmount = document.getElementById("tx-amount");
const txIdempotency = document.getElementById("tx-idempotency");
const genIdempotencyBtn = document.getElementById("gen-idempotency-btn");

// Balance Query Form
const balanceLookupForm = document.getElementById("balance-lookup-form");
const lookupEmail = document.getElementById("lookup-email");
const lookupResult = document.getElementById("lookup-result");
const lookupOwner = document.getElementById("lookup-owner");
const lookupAmount = document.getElementById("lookup-amount");
const lookupStatus = document.getElementById("lookup-status");

// Initialization
document.addEventListener("DOMContentLoaded", () => {
    // Generate an initial idempotency key
    generateIdempotencyKey();
    
    // Check initial session
    if (token) {
        initializeDashboard();
    } else {
        showAuthScreen();
    }
});

// Toast Notification System
function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    const icon = document.createElement("span");
    icon.className = "toast-icon";
    icon.innerHTML = type === "success" ? "✓" : "✕";
    
    const text = document.createElement("span");
    text.className = "toast-message";
    text.innerText = message;
    
    toast.appendChild(icon);
    toast.appendChild(text);
    container.appendChild(toast);
    
    // Remove toast after 5s
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(100%)";
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

// Fetch helper with headers automatically configured
async function apiRequest(url, options = {}) {
    options.headers = options.headers || {};
    options.headers["Content-Type"] = "application/json";
    if (token) {
        options.headers["Authorization"] = `Bearer ${token}`;
    }
    
    try {
        const response = await fetch(url, options);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || `Request failed with status ${response.status}`);
        }
        
        return data;
    } catch (error) {
        console.error(`API Error on ${url}:`, error);
        throw error;
    }
}

// Auth Tab Switching
tabLogin.addEventListener("click", () => {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
});

tabRegister.addEventListener("click", () => {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
});

// Register Action
registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("reg-name").value;
    const email = document.getElementById("reg-email").value;
    const password = document.getElementById("reg-password").value;
    
    try {
        const data = await apiRequest("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password })
        });
        
        token = data.accessToken;
        localStorage.setItem("token", token);
        showToast("Registration successful!");
        initializeDashboard();
    } catch (error) {
        showToast(error.message, "error");
    }
});

// Login Action
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    
    try {
        const data = await apiRequest("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });
        
        token = data.accessToken;
        localStorage.setItem("token", token);
        showToast("Logged in successfully!");
        initializeDashboard();
    } catch (error) {
        showToast(error.message, "error");
    }
});

// Logout Action
logoutBtn.addEventListener("click", async () => {
    try {
        await apiRequest("/api/auth/logout", { method: "POST" });
    } catch (err) {
        console.error("Logout endpoint failed, clearing state locally:", err);
    }
    
    // Clear state
    token = null;
    currentUser = null;
    currentAccount = null;
    localStorage.removeItem("token");
    
    showToast("Logged out successfully");
    showAuthScreen();
});

// Toggle Screens
function showAuthScreen() {
    authSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");
    userProfileNav.classList.add("hidden");
}

function showDashboardScreen() {
    authSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    userProfileNav.classList.remove("hidden");
}

// Fetch Profile and Balance on Dashboard Load
async function initializeDashboard() {
    try {
        // Since there is no profile details endpoint, we can infer status from balance endpoint
        // Let's call GET /api/accounts/balance to get balance details
        const data = await apiRequest("/api/accounts/balance");
        
        showDashboardScreen();
        
        // Render Nav avatar
        // Since we don't have the user's name directly in balance response, we can decode the JWT to extract user initials if we want, or fallback to User
        // Let's query balance or handle info
        if (data.account) {
            currentAccount = data.account;
            renderAccountInfo(data);
        } else {
            // No account exists yet
            renderNoAccountState();
        }
        
        // We can decode JWT token to extract User details or display generic initials
        try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            // Show email or ID as fallback
            navUserName.innerText = payload.email || "Active User";
            navAvatar.innerText = (payload.email || "U")[0].toUpperCase();
        } catch (e) {
            navUserName.innerText = "User Profile";
            navAvatar.innerText = "U";
        }
        
    } catch (error) {
        // If query fails (invalid token, etc.), kick user to auth screen
        showToast("Session expired. Please log in again.", "error");
        token = null;
        localStorage.removeItem("token");
        showAuthScreen();
    }
}

// Render account state when account exists
function renderAccountInfo(data) {
    noAccountAction.classList.add("hidden");
    balanceAmount.innerText = Number(data.balance).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    accountId.innerText = data.account.id;
    accountStatus.innerText = data.account.status;
    accountStatus.className = `detail-value status-badge`;
}

// Render state when no account is created yet
function renderNoAccountState() {
    balanceAmount.innerText = "0.00";
    accountId.innerText = "None (Click create)";
    accountStatus.innerText = "Inactive";
    accountStatus.className = `detail-value status-badge`;
    noAccountAction.classList.remove("hidden");
}

// Create Account Action
createAccountBtn.addEventListener("click", async () => {
    try {
        const data = await apiRequest("/api/accounts", { method: "POST" });
        showToast("Account created successfully!");
        // Refresh dashboard
        initializeDashboard();
    } catch (error) {
        showToast(error.message, "error");
    }
});

// Refresh Balance Button
refreshBalanceBtn.addEventListener("click", async () => {
    refreshBalanceBtn.disabled = true;
    try {
        const data = await apiRequest("/api/accounts/balance");
        renderAccountInfo(data);
        showToast("Balance updated!");
    } catch (error) {
        showToast(error.message, "error");
    } finally {
        refreshBalanceBtn.disabled = false;
    }
});

// Send 1 Crore to Frontier Action
sendFrontierBtn.addEventListener("click", async () => {
    sendFrontierBtn.disabled = true;
    const originalText = sendFrontierBtn.innerHTML;
    sendFrontierBtn.innerHTML = "Processing Transfer...";
    
    try {
        const data = await apiRequest("/api/transections/send-to-frontier", { method: "POST" });
        showToast("Successfully sent 1 Crore PKR to Frontier Playz!");
        // Refresh balance
        initializeDashboard();
    } catch (error) {
        showToast(error.message, "error");
    } finally {
        sendFrontierBtn.disabled = false;
        sendFrontierBtn.innerHTML = originalText;
    }
});

// Generate Idempotency Key
function generateIdempotencyKey() {
    const key = 'tx-' + Math.random().toString(36).substring(2, 9) + '-' + Date.now();
    txIdempotency.value = key;
}

genIdempotencyBtn.addEventListener("click", generateIdempotencyKey);

// Submit General Transfer Form
transferForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const toAccount = txToAccount.value;
    const amount = Number(txAmount.value);
    const idempotencyKey = txIdempotency.value;
    
    // We also need the user's active account ID as fromAccount
    if (!currentAccount || !currentAccount.id) {
        showToast("You must create an active account first!", "error");
        return;
    }
    
    try {
        const data = await apiRequest("/api/transections", {
            method: "POST",
            body: JSON.stringify({
                fromAccount: currentAccount.id,
                toAccount,
                amount,
                idempotencyKey
            })
        });
        
        showToast("Transfer executed successfully!");
        // Clear form and reset key
        txToAccount.value = "";
        txAmount.value = "";
        generateIdempotencyKey();
        
        // Refresh dashboard balance
        initializeDashboard();
    } catch (error) {
        showToast(error.message, "error");
    }
});

// Submit Balance Query Lookup Form
balanceLookupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = lookupEmail.value;
    
    try {
        const data = await apiRequest(`/api/accounts/balance?email=${encodeURIComponent(email)}`);
        
        lookupResult.classList.remove("hidden");
        // Show owner fallback email
        lookupOwner.innerText = email;
        lookupAmount.innerText = Number(data.balance).toLocaleString("en-US") + " PKR";
        
        if (data.account) {
            lookupStatus.innerText = data.account.status;
            lookupStatus.className = `lookup-value status-badge`;
        } else {
            lookupStatus.innerText = "No account";
            lookupStatus.className = `lookup-value status-badge`;
        }
        
    } catch (error) {
        showToast(error.message, "error");
        lookupResult.classList.add("hidden");
    }
});
