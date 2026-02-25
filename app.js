// State Management
let transactions = JSON.parse(localStorage.getItem('transactions'));

// Check if data is empty OR if it only contains legacy data (from 2023)
const isLegacyData = transactions && transactions.length > 0 &&
    transactions.every(t => new Date(t.date).getFullYear() <= 2023);

if (!transactions || transactions.length === 0 || isLegacyData) {
    transactions = [
        { id: 1, desc: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: '2025-10-01' },
        { id: 2, desc: 'Rent Payment', amount: -28000, type: 'expense', category: 'utilities', date: '2025-10-05' },
        { id: 3, desc: 'Apple Subscription', amount: -999, type: 'expense', category: 'entertainment', date: '2025-10-10' },
        { id: 4, desc: 'Freelance Bonus', amount: 12000, type: 'income', category: 'Salary', date: '2025-11-02' },
        { id: 5, desc: 'Grocery Shopping', amount: -4500, type: 'expense', category: 'groceries', date: '2025-11-15' },
        { id: 6, desc: 'Dining Out', amount: -3200, type: 'expense', category: 'food', date: '2025-12-01' },
        { id: 7, desc: 'Fuel Refill', amount: -5000, type: 'expense', category: 'transport', date: '2025-12-20' },
        { id: 8, desc: 'Year End Bonus', amount: 45000, type: 'income', category: 'Salary', date: '2025-12-30' },
        { id: 9, desc: 'Health Checkup', amount: -2500, type: 'expense', category: 'health', date: '2026-01-05' },
        { id: 10, desc: 'New Gadget', amount: -15000, type: 'expense', category: 'shopping', date: '2026-01-20' },
        { id: 11, desc: 'Salary Feb', amount: 85000, type: 'income', category: 'Salary', date: '2026-02-01' },
        { id: 12, desc: 'Electricity Bill', amount: -3500, type: 'expense', category: 'utilities', date: '2026-02-15' },
        { id: 13, desc: 'Dinner Party', amount: -8000, type: 'expense', category: 'food', date: '2026-02-24' }
    ];
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

let goals = JSON.parse(localStorage.getItem('goals'));
if (!goals || goals.length === 0) {
    goals = [
        { id: 1, name: 'New iPhone 16', target: 80000, saved: 35000 },
        { id: 2, name: 'Bali Trip', target: 150000, saved: 20000 }
    ];
}

let budgets = JSON.parse(localStorage.getItem('budgets')) || {
    food: 10000,
    transport: 5000,
    shopping: 10000,
    entertainment: 5000,
    utilities: 8000,
    health: 3000,
    groceries: 15000,
    education: 10000,
    travel: 20000,
    investment: 15000,
    other: 2000
};

let securityPin = localStorage.getItem('security-pin') || null;
let autoLockTimeout = parseInt(localStorage.getItem('auto-lock-timeout')) || 0; // minutes, 0 = disabled
let inactivityTimer;
let wakeWordEnabled = localStorage.getItem('wake-word-enabled') === 'true';
let wakeMonitor;

let notifications = [
    { id: 1, text: 'Welcome to Expenza! Your financial journey begins here.', time: 'Just now' },
    { id: 2, text: 'Friendly reminder: Rent is due in 2 days.', time: '1 hour ago' }
];

// Liquid Light Interactive Background
function initBackground() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    const particleCount = 40;

    let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    resize();

    class LiquidParticle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.baseSize = Math.random() * 200 + 100;
            this.size = this.baseSize;
            this.color = Math.random() > 0.5 ? 'var(--primary)' : 'var(--accent)';
            this.opacity = Math.random() * 0.15 + 0.05;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Gentler movement toward mouse
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 600) {
                this.x += dx * 0.01;
                this.y += dy * 0.01;
                this.size = this.baseSize * (1 + (600 - dist) / 600);
            } else {
                this.size = this.baseSize;
            }

            if (this.x < -200 || this.x > canvas.width + 200 || this.y < -200 || this.y > canvas.height + 200) {
                this.reset();
            }
        }

        draw() {
            const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
            const colorRgb = this.color === 'var(--primary)' ? '99, 102, 241' : '192, 132, 252';
            gradient.addColorStop(0, `rgba(${colorRgb}, ${this.opacity})`);
            gradient.addColorStop(1, 'rgba(0,0,0,0)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < particleCount; i++) particles.push(new LiquidParticle());

    function animate() {
        ctx.fillStyle = document.body.classList.contains('light-mode') ? '#f8fafc' : '#050810';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount);
}

// DOM Elements
const transactionList = document.getElementById('transaction-list');
const totalBalance = document.getElementById('total-balance');
const monthlyIncome = document.getElementById('monthly-income');
const monthlyExpenses = document.getElementById('monthly-expenses');
const transactionForm = document.getElementById('transaction-form');
const themeToggle = document.getElementById('theme-toggle');
const navItems = document.querySelectorAll('.nav-item');
const appViews = document.querySelectorAll('.app-view');
const addBtn = document.getElementById('add-transaction-btn');
const modal = document.getElementById('transaction-modal');
const closeModal = document.querySelector('.close-modal');
const notifBtn = document.getElementById('notification-btn');
const notifDropdown = document.getElementById('notification-dropdown');
const balanceOptionsBtn = document.getElementById('balance-options-btn');
const balanceDropdown = document.getElementById('balance-dropdown');

// Balance Dropdown Toggle
if (balanceOptionsBtn) {
    balanceOptionsBtn.onclick = (e) => {
        e.stopPropagation();
        balanceDropdown.classList.toggle('show');
    };
}

function toggleBalanceVisibility() {
    const balanceText = document.getElementById('total-balance');
    const incomeText = document.getElementById('monthly-income');
    const expenseText = document.getElementById('monthly-expenses');
    const toggleBtn = event.currentTarget;

    balanceText.classList.toggle('hidden-balance');
    incomeText.classList.toggle('hidden-balance');
    expenseText.classList.toggle('hidden-balance');

    const isHidden = balanceText.classList.contains('hidden-balance');
    toggleBtn.innerHTML = isHidden ?
        '<i class="fas fa-eye"></i> Show Balance' :
        '<i class="fas fa-eye-slash"></i> Hide Balance';

    balanceDropdown.classList.remove('show');
}
window.toggleBalanceVisibility = toggleBalanceVisibility;
const notifBadge = document.getElementById('notif-badge');

// Notification Toggle
if (notifBtn) {
    notifBtn.onclick = (e) => {
        e.stopPropagation();
        notifDropdown.classList.toggle('show');
        notifBadge.classList.remove('active');
    };
}

window.addEventListener('click', () => {
    if (notifDropdown) notifDropdown.classList.remove('show');
    if (balanceDropdown) balanceDropdown.classList.remove('show');
});

if (notifDropdown) {
    notifDropdown.onclick = (e) => e.stopPropagation();
}

// Manual Lock Button
const lockAppBtn = document.getElementById('lock-app-btn');
if (lockAppBtn) {
    lockAppBtn.onclick = () => {
        if (securityPin) {
            document.getElementById('lock-screen').classList.add('active');
        } else {
            const goToSettings = confirm('Security PIN not set. Would you like to set one in Settings?');
            if (goToSettings) navigateTo('settings');
        }
    };
}

// Navigation Logic
function navigateTo(viewId) {
    // Update Nav UI
    navItems.forEach(item => {
        if (item.id === `nav-${viewId}`) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Update View UI
    appViews.forEach(view => {
        if (view.id === `view-${viewId}`) {
            view.classList.add('active');
        } else {
            view.classList.remove('active');
        }
    });

    // Special init for views
    if (viewId === 'transactions') renderFullTransactions();
    if (viewId === 'analytics') updateCharts();
}

// Add Click Listeners to Nav
document.getElementById('nav-dashboard').onclick = (e) => { e.preventDefault(); navigateTo('dashboard'); };
document.getElementById('nav-transactions').onclick = (e) => { e.preventDefault(); navigateTo('transactions'); };
document.getElementById('nav-analytics').onclick = (e) => { e.preventDefault(); navigateTo('analytics'); };
document.getElementById('nav-settings').onclick = (e) => { e.preventDefault(); navigateTo('settings'); };

// Theme Management
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'default';
    applyTheme(savedTheme);
}

function applyTheme(themeName) {
    document.body.className = ''; // Reset
    if (themeName !== 'default') {
        document.body.classList.add(`theme-${themeName}`);
    }
    localStorage.setItem('theme', themeName);

    // Update theme-toggle icon or other UI elements if needed
    const themeSelect = document.getElementById('theme-select');
    if (themeSelect) themeSelect.value = themeName;
}

themeToggle.addEventListener('click', () => {
    // Cycle through themes on palette click
    const themes = ['default', 'neon', 'emerald', 'arctic'];
    const currentTheme = localStorage.getItem('theme') || 'default';
    const nextIndex = (themes.indexOf(currentTheme) + 1) % themes.length;
    applyTheme(themes[nextIndex]);
});

// Voice Commands Logic
function initVoiceCommands() {
    const voiceBtn = document.getElementById('voice-btn');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        console.log('Voice recognition not supported in this browser.');
        voiceBtn.style.display = 'none';
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    voiceBtn.onclick = () => {
        if (wakeMonitor) wakeMonitor.stop(); // Stop wake word monitor while listening to command
        voiceBtn.classList.add('listening');
        recognition.start();
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        processVoiceCommand(transcript);
        voiceBtn.classList.remove('listening');
    };

    recognition.onerror = () => {
        voiceBtn.classList.remove('listening');
    };

    recognition.onend = () => {
        voiceBtn.classList.remove('listening');
        if (wakeWordEnabled) startWakeWordMonitor(); // Restart monitor if enabled
    };

    if (wakeWordEnabled) startWakeWordMonitor();
}

function startWakeWordMonitor() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || !wakeWordEnabled) return;

    if (wakeMonitor) wakeMonitor.stop();

    wakeMonitor = new SpeechRecognition();
    wakeMonitor.continuous = false; // We use false and restart on 'onend' for better browser compatibility
    wakeMonitor.interimResults = true; // High sensitivity
    wakeMonitor.lang = 'en-US';

    wakeMonitor.onresult = (event) => {
        const transcript = Array.from(event.results)
            .map(result => result[0].transcript)
            .join('')
            .toLowerCase();

        if (transcript.includes('hey expenza') || transcript.includes('ok expenza') || transcript.includes('hello expenza')) {
            console.log('Wake word detected!');
            wakeMonitor.stop();
            document.getElementById('voice-btn').click(); // Trigger main recognition

            // Visual feedback
            const toast = document.createElement('div');
            toast.className = 'voice-toast';
            toast.innerHTML = '<i class="fas fa-microphone"></i> Listening...';
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 2000);
        }
    };

    wakeMonitor.onend = () => {
        if (wakeWordEnabled) wakeMonitor.start(); // Keep listening
    };

    wakeMonitor.onerror = (e) => {
        if (e.error === 'not-allowed') {
            console.error('Mic permission denied for wake word.');
            wakeWordEnabled = false;
        }
    };

    try {
        wakeMonitor.start();
    } catch (e) {
        console.log('Monitor already started or failed.');
    }
}

function processVoiceCommand(command) {
    console.log('Voice Command:', command);

    // Command examples: "add 500 for lunch", "add income 1000 freelance", "go to settings"
    if (command.includes('add')) {
        const parts = command.split(' ');
        const amountMatch = command.match(/\d+/);
        if (amountMatch) {
            const amount = parseFloat(amountMatch[0]);
            let type = 'expense';
            if (command.includes('income') || command.includes('salary')) type = 'income';

            // Try to find a description (everything after "for" or just the remaining words)
            let desc = 'Voice Entry';
            if (command.includes('for')) {
                desc = command.split('for')[1].trim();
            } else {
                // Heuristic: words that aren't "add", "income", "expense", or the number
                desc = parts.filter(p => p !== 'add' && p !== 'income' && p !== 'expense' && !p.match(/\d+/)).join(' ');
            }

            const newT = {
                id: Date.now(),
                desc: desc.charAt(0).toUpperCase() + desc.slice(1),
                amount: type === 'income' ? amount : -amount,
                type,
                category: 'other',
                date: new Date().toISOString().split('T')[0],
                recurring: false
            };
            transactions.push(newT);
            updateUI();
            updateCharts();
            alert(`Added: ${newT.desc} (₹${amount})`);
        }
    } else if (command.includes('go to')) {
        const view = command.split('go to')[1].trim();
        if (['dashboard', 'transactions', 'analytics', 'settings'].includes(view)) {
            navigateTo(view);
        }
    } else if (command.includes('theme')) {
        if (command.includes('neon')) applyTheme('neon');
        else if (command.includes('emerald')) applyTheme('emerald');
        else if (command.includes('arctic') || command.includes('light')) applyTheme('arctic');
        else if (command.includes('default') || command.includes('dark')) applyTheme('default');
    }
}

// Security PIN Logic
function initSecurity() {
    const lockScreen = document.getElementById('lock-screen');
    const pinInput = document.getElementById('pin-input');
    const unlockBtn = document.getElementById('unlock-btn');
    const lockError = document.getElementById('lock-error');

    if (!securityPin) {
        lockScreen.classList.remove('active');
        return;
    }

    lockScreen.classList.add('active');

    unlockBtn.onclick = () => {
        if (pinInput.value === securityPin) {
            lockScreen.classList.remove('active');
            pinInput.value = '';
            lockError.textContent = '';
        } else {
            lockError.textContent = 'Incorrect PIN. Please try again.';
            pinInput.value = '';
        }
    };

    pinInput.onkeypress = (e) => {
        if (e.key === 'Enter') unlockBtn.onclick();
    };

    // Reset inactivity timer on unlock
    if (securityPin) {
        resetInactivityTimer();
        setupInactivityListeners();
    }
}

function setupInactivityListeners() {
    ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(name => {
        window.addEventListener(name, resetInactivityTimer, true);
    });
}

function resetInactivityTimer() {
    if (inactivityTimer) clearTimeout(inactivityTimer);

    if (autoLockTimeout > 0 && securityPin) {
        inactivityTimer = setTimeout(() => {
            const lockScreen = document.getElementById('lock-screen');
            if (lockScreen && !lockScreen.classList.contains('active')) {
                lockScreen.classList.add('active');
                console.log('Auto-locked due to inactivity');
            }
        }, autoLockTimeout * 60 * 1000);
    }
}

// Color Palette for Categories
const categoryIcons = {
    food: { icon: 'fa-utensils', color: '#f59e0b' },
    transport: { icon: 'fa-car', color: '#3b82f6' },
    shopping: { icon: 'fa-shopping-bag', color: '#ec4899' },
    entertainment: { icon: 'fa-film', color: '#8b5cf6' },
    utilities: { icon: 'fa-bolt', color: '#10b981' },
    health: { icon: 'fa-heartbeat', color: '#ef4444' },
    groceries: { icon: 'fa-cart-shopping', color: '#10b981' },
    education: { icon: 'fa-graduation-cap', color: '#6366f1' },
    travel: { icon: 'fa-plane', color: '#0ea5e9' },
    investment: { icon: 'fa-chart-line', color: '#8b5cf6' },
    other: { icon: 'fa-box', color: '#64748b' },
    salary: { icon: 'fa-wallet', color: '#10b981' }
};

function checkRecurring() {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    const recurringBase = transactions.filter(t => t.recurring);

    recurringBase.forEach(base => {
        // Check if this recurring transaction already exists for this month
        const exists = transactions.some(t => {
            const d = new Date(t.date);
            return t.desc === base.desc &&
                t.amount === base.amount &&
                d.getMonth() === currentMonth &&
                d.getFullYear() === currentYear &&
                !t.recurring; // Don't match the base itself
        });

        if (!exists) {
            // If it's the base from a previous month, add it for this month
            // We only auto-add if the base date is not in the current month
            const baseDate = new Date(base.date);
            if (baseDate.getMonth() !== currentMonth || baseDate.getFullYear() !== currentYear) {
                const newT = {
                    ...base,
                    id: Date.now() + Math.random(),
                    date: today.toISOString().split('T')[0],
                    recurring: false // The auto-generated ones aren't "bases"
                };
                transactions.push(newT);
            }
        }
    });
}

// Update UI
function updateUI() {
    renderTransactions('transaction-list', 5);
    renderTransactions('full-transaction-list');
    calculateTotals();
    renderGoals();
    updateHealthMeter();
    renderFinancialInsights();
    renderBudgetTracker();
    renderNotifications();
    saveToLocalStorage();
}

function updateHealthMeter() {
    const scoreElem = document.getElementById('health-score');
    const statusElem = document.getElementById('health-status');
    const fillElem = document.getElementById('health-gauge-fill');
    if (!scoreElem || !fillElem) return;

    const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = Math.abs(transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0));

    let score = 0;
    if (income > 0) {
        const savingsRatio = (income - expense) / income;
        score = Math.max(0, Math.min(100, Math.round(savingsRatio * 100)));
    }

    // Update Text
    scoreElem.textContent = `${score}%`;

    // Update Gauge (283 is full circumference)
    const offset = 283 - (283 * score) / 100;
    fillElem.style.strokeDashoffset = offset;

    // Update Colors & Status
    if (score >= 40) {
        fillElem.style.stroke = '#10b981'; // Green
        statusElem.textContent = 'Excellent';
        statusElem.style.color = '#10b981';
    } else if (score >= 20) {
        fillElem.style.stroke = '#f59e0b'; // Amber
        statusElem.textContent = 'Stable';
        statusElem.style.color = '#f59e0b';
    } else {
        fillElem.style.stroke = '#f43f5e'; // Red
        statusElem.textContent = 'Critical';
        statusElem.style.color = '#f43f5e';
    }
}

function renderFinancialInsights() {
    const container = document.getElementById('insights-container');
    if (!container) return;
    container.innerHTML = '';

    const insights = [];
    const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = Math.abs(transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0));

    // Insight 1: Spending Ratio
    if (income > 0) {
        const ratio = (expense / income) * 100;
        if (ratio > 80) {
            insights.push({ text: `Warning: You've spent ${ratio.toFixed(0)}% of your income. Consider cutting back.`, type: 'danger' });
        } else if (ratio < 50) {
            insights.push({ text: `Great job! You've saved ${(100 - ratio).toFixed(0)}% of your income this month.`, type: 'success' });
        }
    }

    // Insight 2: Top Category
    const catTotals = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
        catTotals[t.category] = (catTotals[t.category] || 0) + Math.abs(t.amount);
    });
    const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    if (sortedCats.length > 0) {
        insights.push({ text: `Your highest spending is on <strong>${sortedCats[0][0]}</strong> (${formatCurrency(sortedCats[0][1])}).`, type: 'info' });
    }

    // Insight 3: Budget Alerts
    Object.keys(budgets).forEach(cat => {
        const spent = catTotals[cat] || 0;
        const limit = budgets[cat];
        if (spent > limit) {
            insights.push({ text: `🚨 Budget Alert: You exceeded your <strong>${cat}</strong> limit by ${formatCurrency(spent - limit)}!`, type: 'danger' });
        } else if (spent > limit * 0.8) {
            insights.push({ text: `⚠️ Budget Warning: ${cat} is at 80% capacity.`, type: 'warning' });
        }
    });

    if (insights.length === 0) {
        container.innerHTML = '<p class="empty-state">Add more transactions for deep insights.</p>';
    } else {
        insights.forEach(ins => {
            const div = document.createElement('div');
            div.className = `insight-item ${ins.type}`;
            div.innerHTML = ins.text;
            container.appendChild(div);
        });
    }
}

function renderBudgetTracker() {
    const container = document.getElementById('dashboard-budgets');
    if (!container) return;
    container.innerHTML = '<h3>Budget Tracker</h3>';

    const catTotals = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
        catTotals[t.category] = (catTotals[t.category] || 0) + Math.abs(t.amount);
    });

    Object.keys(budgets).forEach(cat => {
        const spent = catTotals[cat] || 0;
        const total = budgets[cat];
        if (total === 0) return;

        const percent = Math.min(100, (spent / total) * 100);
        const barClass = percent > 100 ? 'danger' : (percent > 80 ? 'warning' : '');

        const div = document.createElement('div');
        div.className = `budget-progress-item ${barClass}`;
        div.innerHTML = `
            <div class="budget-info">
                <span>${cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                <span>${formatCurrency(spent)} / ${formatCurrency(total)}</span>
            </div>
            <div class="budget-bar">
                <div class="fill" style="width: ${percent}%"></div>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderNotifications() {
    const list = document.getElementById('notif-list');
    if (!list) return;
    list.innerHTML = '';

    // Auto-generate some logic-based notifications
    if (goals.some(g => g.saved / g.target > 0.9 && g.saved / g.target < 1)) {
        const g = goals.find(g => g.saved / g.target > 0.9);
        if (!notifications.some(n => n.text.includes(g.name))) {
            notifications.unshift({ id: Date.now(), text: `You're almost there! ${g.name} is 90% complete.`, time: 'Recently' });
        }
    }

    notifications.forEach(n => {
        const item = document.createElement('div');
        item.className = 'notif-item';
        item.innerHTML = `
            <p>${n.text}</p>
            <span class="notif-time">${n.time}</span>
        `;
        list.appendChild(item);
    });

    if (notifications.length > 0) {
        notifBadge.classList.add('active');
    }
}

function clearNotifications() {
    notifications = [];
    renderNotifications();
    notifBadge.classList.remove('active');
}

function renderGoals() {
    const goalsList = document.getElementById('goals-list');
    if (!goalsList) return;
    goalsList.innerHTML = '';

    goals.forEach(goal => {
        const percent = Math.min((goal.saved / goal.target) * 100, 100).toFixed(0);
        const item = document.createElement('div');
        item.className = 'goal-item';
        item.innerHTML = `
            <div class="goal-header-row">
                <span class="goal-name">${goal.name}</span>
                <div class="goal-actions">
                    <button class="btn-text" onclick="updateGoalAmount(${goal.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn-text btn-delete-goal" onclick="deleteGoal(${goal.id})"><i class="fas fa-times"></i></button>
                </div>
            </div>
            <div class="goal-progress-wrapper" onclick="updateGoalAmount(${goal.id})">
                <div class="goal-progress">
                    <div class="progress-fill" style="width: ${percent}%"></div>
                </div>
                <div class="goal-stats">
                    <span>${formatCurrency(goal.saved)}</span>
                    <span>${percent}%</span>
                </div>
            </div>
            <div class="goal-target-text">Target: ${formatCurrency(goal.target)}</div>
        `;
        goalsList.appendChild(item);
    });
}

function deleteGoal(id) {
    if (confirm('Are you sure you want to remove this savings goal?')) {
        goals = goals.filter(g => g.id !== id);
        updateUI();
    }
}

function updateGoalAmount(id) {
    const goal = goals.find(g => g.id === id);
    if (!goal) return;

    const newSaved = prompt(`Enter updated savings for "${goal.name}":`, goal.saved);
    if (newSaved !== null) {
        goal.saved = parseFloat(newSaved);
        updateUI();
    }
}

// Render Transactions
function renderTransactions(containerId = 'transaction-list', limit = null) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const searchTerm = document.getElementById('global-search')?.value.toLowerCase() || '';
    const typeFilter = document.getElementById('filter-type')?.value || 'all';
    const catFilter = document.getElementById('filter-category')?.value || 'all';

    container.innerHTML = '';

    // Sort and Filter transactions
    let filtered = transactions.filter(t => {
        const matchesSearch = t.desc.toLowerCase().includes(searchTerm) ||
            t.category.toLowerCase().includes(searchTerm);

        let matchesType = true;
        if (containerId === 'full-transaction-list' && typeFilter !== 'all') {
            matchesType = t.type === typeFilter;
        }

        let matchesCat = true;
        if (containerId === 'full-transaction-list' && catFilter !== 'all') {
            matchesCat = t.category.toLowerCase() === catFilter.toLowerCase();
        }

        return matchesSearch && matchesType && matchesCat;
    });

    let sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

    if (limit) sorted = sorted.slice(0, limit);

    if (sorted.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No transactions found</p></div>';
        return;
    }

    sorted.forEach(t => {
        const cat = categoryIcons[t.category.toLowerCase()] || categoryIcons.other;
        const item = document.createElement('div');
        item.className = 'transaction-item';

        const formattedAmount = formatCurrency(Math.abs(t.amount));
        const prefix = t.type === 'income' ? '+' : '-';

        item.innerHTML = `
            <div class="t-icon" style="background: ${cat.color}20; color: ${cat.color}">
                <i class="fas ${cat.icon}"></i>
            </div>
            <div class="t-details">
                <span class="t-name">${t.desc}</span>
                <span class="t-date">${new Date(t.date).toLocaleDateString()}</span>
            </div>
            <div class="t-amount ${t.type}">
                ${prefix}${formattedAmount}
                ${t.recurring ? '<span class="recurring-badge">Recurring</span>' : ''}
            </div>
            <div class="t-actions">
                <button class="btn-small btn-edit" onclick="editTransaction(${t.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-small btn-delete" onclick="deleteTransaction(${t.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(item);
    });
}

// Calculate Totals
function calculateTotals() {
    const total = transactions.reduce((acc, t) => acc + t.amount, 0);
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0);

    totalBalance.textContent = formatCurrency(total);
    monthlyIncome.textContent = formatCurrency(income);
    monthlyExpenses.textContent = formatCurrency(Math.abs(expense));
}

// Add/Edit Transaction
transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = document.getElementById('edit-id').value;
    const desc = document.getElementById('desc').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const type = document.getElementById('type').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    const recurring = document.getElementById('recurring').checked;

    const transactionData = {
        id: id ? parseInt(id) : Date.now(),
        desc,
        amount: type === 'income' ? amount : -amount,
        type,
        category,
        date,
        recurring
    };

    if (id) {
        const index = transactions.findIndex(t => t.id === parseInt(id));
        transactions[index] = transactionData;
    } else {
        transactions.push(transactionData);
    }

    updateUI();
    updateCharts();

    // Close modal and reset form
    modal.classList.remove('show');
    transactionForm.reset();
});

function editTransaction(id) {
    const t = transactions.find(item => item.id === id);
    if (!t) return;

    document.getElementById('edit-id').value = t.id;
    document.getElementById('desc').value = t.desc;
    document.getElementById('amount').value = Math.abs(t.amount);
    document.getElementById('type').value = t.type;
    document.getElementById('category').value = t.category;
    document.getElementById('date').value = t.date;
    document.getElementById('recurring').checked = t.recurring || false;

    document.getElementById('modal-title').textContent = 'Edit Transaction';
    document.getElementById('submit-btn').textContent = 'Update';

    modal.classList.add('show');
}

function deleteTransaction(id) {
    if (confirm('Delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        updateUI();
        updateCharts();
    }
}

// Modal Logic
addBtn.onclick = () => {
    document.getElementById('edit-id').value = '';
    document.getElementById('modal-title').textContent = 'New Transaction';
    document.getElementById('submit-btn').textContent = 'Add Transaction';
    transactionForm.reset();
    modal.classList.add('show');
    document.getElementById('date').valueAsDate = new Date();
};

const goalModal = document.getElementById('goal-modal');
const goalForm = document.getElementById('goal-form');

function openGoalModal() { goalModal.classList.add('show'); }
function closeGoalModal() { goalModal.classList.remove('show'); }

goalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newGoal = {
        id: Date.now(),
        name: document.getElementById('goal-name').value,
        target: parseFloat(document.getElementById('goal-target').value),
        saved: parseFloat(document.getElementById('goal-saved').value)
    };
    goals.push(newGoal);
    updateUI();
    closeGoalModal();
    goalForm.reset();
});

function exportData() {
    let csv = 'Date,Description,Amount,Type,Category,Recurring\n';
    transactions.forEach(t => {
        csv += `${t.date},${t.desc},${t.amount},${t.type},${t.category},${t.recurring}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', 'expenza_data.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

closeModal.onclick = () => modal.classList.remove('show');

window.onclick = (e) => {
    if (e.target === modal) modal.classList.remove('show');
};

// Chart.js Configuration
let mainChart;
let catChart;
let comparisonChart;
let ratioChart;

function initCharts() {
    const ctx = document.getElementById('mainSpendingChart').getContext('2d');

    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.4)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');

    mainChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Spending',
                data: [120, 190, 300, 50, 200, 300, 450],
                borderColor: '#6366f1',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                backgroundColor: gradient,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#fff',
                pointHoverRadius: 6,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });

    // Small Sparkline Chart
    const miniCtx = document.getElementById('balanceChartMini').getContext('2d');
    new Chart(miniCtx, {
        type: 'line',
        data: {
            labels: [1, 2, 3, 4, 5, 6, 7],
            datasets: [{
                data: [65, 59, 80, 81, 56, 55, 40],
                borderColor: '#6366f1',
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.4
            }]
        },
        options: {
            plugins: { legend: { display: false } },
            scales: { x: { display: false }, y: { display: false } },
            maintainAspectRatio: false
        }
    });

    // Category Breakdown Chart
    const catCtx = document.getElementById('categoryChart').getContext('2d');
    catChart = new Chart(catCtx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: { display: false }
            }
        }
    });

    // Monthly Comparison Chart (Analytics View)
    const compCtx = document.getElementById('comparisonChart')?.getContext('2d');
    if (compCtx) {
        comparisonChart = new Chart(compCtx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Income',
                        data: [],
                        backgroundColor: '#10b981',
                        borderRadius: 5
                    },
                    {
                        label: 'Expense',
                        data: [],
                        backgroundColor: '#f43f5e',
                        borderRadius: 5
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { color: '#94a3b8', font: { family: 'Outfit' } }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#94a3b8' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });
    }

    // Ratio Chart (Analytics View)
    const ratioCtx = document.getElementById('ratioChart')?.getContext('2d');
    if (ratioCtx) {
        ratioChart = new Chart(ratioCtx, {
            type: 'doughnut',
            data: {
                labels: ['Income', 'Expenses'],
                datasets: [{
                    data: [0, 0],
                    backgroundColor: ['#10b981', '#f43f5e'],
                    borderWidth: 0,
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#94a3b8', font: { family: 'Outfit', size: 14 }, padding: 20 }
                    }
                },
                cutout: '70%'
            }
        });
    }

    updateCharts();
}

function updateCharts() {
    const activeTab = document.querySelector('.chart-tabs button.active')?.textContent || 'Daily';
    // 1. Group transactions by time for the Main Chart
    const expenseTs = transactions.filter(t => t.type === 'expense');
    let chartData = [];

    if (activeTab === 'Daily') {
        // Last 7 days
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const labels = [];
        const data = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            labels.push(days[d.getDay()]);

            const daySum = expenseTs
                .filter(t => new Date(t.date).toDateString() === d.toDateString())
                .reduce((acc, t) => acc + Math.abs(t.amount), 0);
            data.push(daySum);
        }
        mainChart.data.labels = labels;
        mainChart.data.datasets[0].data = data;
    } else if (activeTab === 'Weekly') {
        // Last 4 weeks
        mainChart.data.labels = ['3 Weeks Ago', '2 Weeks Ago', 'Last Week', 'This Week'];
        const data = [0, 0, 0, 0];
        const now = new Date();

        expenseTs.forEach(t => {
            const td = new Date(t.date);
            const diffDays = Math.floor((now - td) / (1000 * 60 * 60 * 24));
            if (diffDays < 7) data[3] += Math.abs(t.amount);
            else if (diffDays < 14) data[2] += Math.abs(t.amount);
            else if (diffDays < 21) data[1] += Math.abs(t.amount);
            else if (diffDays < 28) data[0] += Math.abs(t.amount);
        });
        mainChart.data.datasets[0].data = data;
    } else {
        // Last 6 months
        const labels = [];
        const data = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setDate(1);
            d.setMonth(d.getMonth() - i);
            labels.push(d.toLocaleString('default', { month: 'short' }));

            const monthSum = expenseTs
                .filter(t => {
                    const td = new Date(t.date);
                    return td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear();
                })
                .reduce((acc, t) => acc + Math.abs(t.amount), 0);
            data.push(monthSum);
        }
        mainChart.data.labels = labels;
        mainChart.data.datasets[0].data = data;
    }

    mainChart.update();

    // Process Category Data
    const timeFilter = document.getElementById('category-time-filter')?.value || 'all';
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let expenseTransactions = transactions.filter(t => t.type === 'expense');

    if (timeFilter === 'month') {
        expenseTransactions = expenseTransactions.filter(t => {
            const d = new Date(t.date);
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        });
    } else if (timeFilter === 'last-month') {
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
        expenseTransactions = expenseTransactions.filter(t => {
            const d = new Date(t.date);
            return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
        });
    }

    const categoryData = {};

    expenseTransactions.forEach(t => {
        const cat = t.category.toLowerCase();
        categoryData[cat] = (categoryData[cat] || 0) + Math.abs(t.amount);
    });

    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);
    const colors = labels.map(label => categoryIcons[label]?.color || categoryIcons.other.color);

    catChart.data.labels = labels;
    catChart.data.datasets[0].data = data;
    catChart.data.datasets[0].backgroundColor = colors;
    catChart.update();

    renderLegend(categoryData, colors);
    generateInsights(categoryData);

    // Update Analytics: Comparison Chart (Last 6 Months)
    if (comparisonChart) {
        const last6Months = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setDate(1); // Set to 1st to avoid month-skipping issues
            d.setMonth(d.getMonth() - i);
            last6Months.push({
                month: d.toLocaleString('default', { month: 'short' }),
                year: d.getFullYear(),
                monthIdx: d.getMonth(),
                income: 0,
                expense: 0
            });
        }

        last6Months.forEach(m => {
            transactions.forEach(t => {
                const td = new Date(t.date);
                if (td.getMonth() === m.monthIdx && td.getFullYear() === m.year) {
                    if (t.type === 'income') m.income += t.amount;
                    else m.expense += Math.abs(t.amount);
                }
            });
        });

        comparisonChart.data.labels = last6Months.map(m => m.month);
        comparisonChart.data.datasets[0].data = last6Months.map(m => m.income);
        comparisonChart.data.datasets[1].data = last6Months.map(m => m.expense);
        comparisonChart.update();
    }

    // Update Analytics: Ratio Chart
    if (ratioChart) {
        const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
        const totalExpense = Math.abs(transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0));

        ratioChart.data.datasets[0].data = [totalIncome, totalExpense];
        ratioChart.update();
    }
}

function generateInsights(data) {
    const container = document.getElementById('insights-container');
    const totalExpense = Object.values(data).reduce((a, b) => a + b, 0);

    let insights = [];

    if (totalExpense > 0) {
        // Find top category
        const sortedCats = Object.entries(data).sort((a, b) => b[1] - a[1]);
        const [topCat, topVal] = sortedCats[0];
        const percent = ((topVal / totalExpense) * 100).toFixed(0);

        insights.push(`Your highest spending is in <strong>${topCat}</strong>, accounting for ${percent}% of total expenses.`);

        if (percent > 40) {
            insights.push(`Warning: ${topCat} is consuming a large portion of your budget. Consider reviewing these costs.`);
        } else {
            insights.push(`Your spending across categories looks relatively balanced.`);
        }

        // Budget Limit Warnings
        Object.keys(data).forEach(cat => {
            const limit = budgets[cat] || 0;
            if (limit > 0 && data[cat] > limit) {
                insights.push(`🚨 <strong>Budget Alert!</strong> You've exceeded your monthly limit for <strong>${cat}</strong> by ${formatCurrency(data[cat] - limit)}.`);
            } else if (limit > 0 && data[cat] > limit * 0.8) {
                insights.push(`⚠️ You've spent 80% of your <strong>${cat}</strong> budget.`);
            }
        });
    } else {
        insights.push("Start adding transactions to see personalized financial insights!");
    }

    container.innerHTML = insights.map(i => `<p class="insight-text">${i}</p>`).join('');
}

function renderBudgetProgress() {
    const container = document.getElementById('dashboard-budgets');
    if (!container) return;

    container.innerHTML = '<h3>Budget Tracker</h3>';

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyExpenses = transactions.filter(t => {
        const d = new Date(t.date);
        return t.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    Object.keys(budgets).forEach(cat => {
        const limit = budgets[cat];
        if (limit <= 0) return;

        const spent = monthlyExpenses
            .filter(t => t.category.toLowerCase() === cat.toLowerCase())
            .reduce((acc, t) => acc + Math.abs(t.amount), 0);

        const percent = Math.min((spent / limit) * 100, 100).toFixed(0);
        const statusClass = spent > limit ? 'danger' : (spent > limit * 0.8 ? 'warning' : '');

        const row = document.createElement('div');
        row.className = `budget-progress-item ${statusClass}`;
        row.innerHTML = `
            <div class="budget-info">
                <span>${cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                <span>${formatCurrency(spent)} / ${formatCurrency(limit)}</span>
            </div>
            <div class="budget-bar">
                <div class="fill" style="width: ${percent}%"></div>
            </div>
        `;
        container.appendChild(row);
    });
}

function renderLegend(data, colors) {
    const legend = document.getElementById('category-legend');
    legend.innerHTML = '';

    Object.keys(data).forEach((label, index) => {
        const item = document.createElement('div');
        item.className = 'legend-item';
        item.innerHTML = `
            <div class="legend-color" style="background: ${colors[index]}"></div>
            <span>${label.charAt(0).toUpperCase() + label.slice(1)}</span>
            <span style="margin-left: auto; font-weight: 600;">${formatCurrency(data[label])}</span>
        `;
        legend.appendChild(item);
    });
}

// Persistance
function saveToLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
    localStorage.setItem('goals', JSON.stringify(goals));
    localStorage.setItem('budgets', JSON.stringify(budgets));
    if (securityPin) localStorage.setItem('security-pin', securityPin);
    else localStorage.removeItem('security-pin');
    localStorage.setItem('auto-lock-timeout', autoLockTimeout);
}

// Premium 3D & Magnetic Interaction
function initCardTilt() {
    document.addEventListener('mousemove', (e) => {
        // Global Aura Logic
        document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
        document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);

        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            const rect = card.getBoundingClientRect();
            const isHovering = (
                e.clientX >= rect.left &&
                e.clientX <= rect.right &&
                e.clientY >= rect.top &&
                e.clientY <= rect.bottom
            );

            if (isHovering) {
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                // Card Magnetic Tilt
                const rotateX = (y - centerY) / 12;
                const rotateY = (centerX - x) / 12;
                card.style.transform = `translateY(-10px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(40px)`;

                // Magnetic Glow Edge Logic
                card.style.setProperty('--mouse-x-card', `${x}px`);
                card.style.setProperty('--mouse-y-card', `${y}px`);

                // Subtle shine update
                card.style.setProperty('--x', `${x}px`);
                card.style.setProperty('--y', `${y}px`);
            } else {
                card.style.transform = 'translateZ(0) rotateX(0) rotateY(0)';
            }
        });
    });
}

// Startup
function init() {
    initSecurity();
    initBackground();
    initTheme();
    checkRecurring();
    loadSettings();
    updateUI();
    initCharts();
    setupCardListeners();
    renderBudgetSettings();
    initSearch();
    initVoiceCommands();
    initCardTilt();
}

function setupCardListeners() {
    const incomeCard = document.querySelector('.card-summary.income');
    const expensesCard = document.querySelector('.card-summary.expenses');

    if (incomeCard) incomeCard.onclick = () => {
        navigateTo('transactions');
        document.getElementById('filter-type').value = 'income';
        // In a real app we'd also trigger the filter logic here
    };

    if (expensesCard) expensesCard.onclick = () => {
        navigateTo('transactions');
        document.getElementById('filter-type').value = 'expense';
    };

    // Chart Tabs
    const chartTabs = document.querySelectorAll('.chart-tabs button');
    chartTabs.forEach(tab => {
        tab.onclick = () => {
            chartTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            updateCharts(); // Refresh with "new" data period
        };
    });

    // Category Filter Dropdown
    const catFilter = document.getElementById('category-time-filter');
    if (catFilter) {
        catFilter.onchange = () => updateCharts();
    }

    // Detailed View Filters
    const typeFilter = document.getElementById('filter-type');
    const detailedCatFilter = document.getElementById('filter-category');

    if (typeFilter) typeFilter.onchange = () => renderTransactions('full-transaction-list');
    if (detailedCatFilter) detailedCatFilter.onchange = () => renderTransactions('full-transaction-list');
}

function loadSettings() {
    const name = localStorage.getItem('user-name') || 'User Name';
    document.querySelector('.user-info .name').textContent = name;
    document.getElementById('setting-name').value = name;

    // Load PIN
    document.getElementById('setting-pin').value = securityPin || '';

    // Load Timeout
    document.getElementById('setting-timeout').value = autoLockTimeout;

    // Load Wake Word
    const wakeToggle = document.getElementById('setting-wake-word');
    if (wakeToggle) wakeToggle.checked = wakeWordEnabled;
}

const wakeToggle = document.getElementById('setting-wake-word');
if (wakeToggle) {
    wakeToggle.onchange = (e) => {
        wakeWordEnabled = e.target.checked;
        localStorage.setItem('wake-word-enabled', wakeWordEnabled);
        if (wakeWordEnabled) {
            startWakeWordMonitor();
            alert('Wake word "Hey Expenza" activated. Try saying it!');
        } else {
            if (wakeMonitor) wakeMonitor.stop();
        }
    };
}

document.getElementById('setting-name').addEventListener('input', (e) => {
    const name = e.target.value;
    document.querySelector('.user-info .name').textContent = name;
    localStorage.setItem('user-name', name);
});

document.getElementById('setting-pin').addEventListener('input', (e) => {
    const pin = e.target.value;
    if (pin.length === 4 || pin.length === 0) {
        securityPin = pin || null;
        saveToLocalStorage();
        if (securityPin) {
            setupInactivityListeners();
            resetInactivityTimer();
        }
    }
});

document.getElementById('setting-timeout').addEventListener('change', (e) => {
    autoLockTimeout = parseInt(e.target.value);
    saveToLocalStorage();
    resetInactivityTimer();
});

function initSearch() {
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
        searchInput.oninput = () => {
            renderTransactions('transaction-list', 5);
            renderTransactions('full-transaction-list');
        };
    }
}

function renderBudgetSettings() {
    const container = document.getElementById('budget-inputs');
    if (!container) return;
    container.innerHTML = '';

    Object.keys(budgets).forEach(cat => {
        const row = document.createElement('div');
        row.className = 'budget-row';
        row.innerHTML = `
            <label>${cat.charAt(0).toUpperCase() + cat.slice(1)}</label>
            <input type="number" value="${budgets[cat]}" onchange="updateBudget('${cat}', this.value)">
        `;
        container.appendChild(row);
    });
}

function updateBudget(cat, value) {
    budgets[cat] = parseFloat(value);
    updateUI();
    updateCharts();
}

document.getElementById('theme-select').addEventListener('change', (e) => {
    applyTheme(e.target.value);
});

function clearAllData() {
    if (confirm('CRITICAL: This will delete everything. Proceed?')) {
        localStorage.clear();
        location.reload();
    }
}

function renderFullTransactions() {
    renderTransactions('full-transaction-list');
}

// Import Logic
const importModal = document.getElementById('import-modal');
const fileInput = document.getElementById('file-input');
const dropZone = document.getElementById('drop-zone');
let pendingTransactions = [];

function openImportModal() { importModal.classList.add('show'); }
function closeImportModal() {
    importModal.classList.remove('show');
    resetImport();
}

function resetImport() {
    pendingTransactions = [];
    document.getElementById('import-preview').innerHTML = '';
    document.getElementById('import-actions').style.display = 'none';
    dropZone.style.display = 'block';
    fileInput.value = '';
}

// Drag & Drop Handlers
if (dropZone) {
    dropZone.ondragover = (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    };
    dropZone.ondragleave = () => dropZone.classList.remove('dragover');
    dropZone.ondrop = (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    };
}

if (fileInput) {
    fileInput.onchange = (e) => {
        if (e.target.files.length) handleFile(e.target.files[0]);
    };
}

function handleFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        processImportData(jsonData);
    };
    reader.readAsArrayBuffer(file);
}

function processImportData(rows) {
    if (rows.length < 2) {
        alert("Invalid file format or empty file.");
        return;
    }

    const headers = rows[0].map(h => String(h).toLowerCase());

    // Attempt to find column indices
    const dateIdx = headers.findIndex(h => h.includes('date') || h.includes('time'));
    const descIdx = headers.findIndex(h => h.includes('desc') || h.includes('partic') || h.includes('narr') || h.includes('name'));
    const amountIdx = headers.findIndex(h => h.includes('amount') || h.includes('withdrawal') || h.includes('deposit') || h.includes('value'));

    if (dateIdx === -1 || descIdx === -1 || amountIdx === -1) {
        alert("Could not automatically detect Date, Description, and Amount columns. Please ensure your file has these headers.");
        return;
    }

    pendingTransactions = [];
    const previewRows = [];

    // Skip header and process rows
    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row[dateIdx] || !row[amountIdx]) continue;

        let amount = parseFloat(String(row[amountIdx]).replace(/[^\d.-]/g, ''));
        if (isNaN(amount)) continue;

        const desc = String(row[descIdx] || 'Bank Transaction');
        const dateStr = String(row[dateIdx]);

        // Basic Date Normalization (SheetJS usually handles this but safety first)
        let date = new Date(dateStr);
        if (isNaN(date.getTime())) date = new Date();

        const type = amount >= 0 ? 'income' : 'expense';

        // Smart Category Guessing
        let category = 'other';
        const lowDesc = desc.toLowerCase();
        if (lowDesc.includes('swiggy') || lowDesc.includes('zomato') || lowDesc.includes('rest') || lowDesc.includes('food')) category = 'food';
        else if (lowDesc.includes('uber') || lowDesc.includes('ola') || lowDesc.includes('petrol') || lowDesc.includes('fuel')) category = 'transport';
        else if (lowDesc.includes('amazon') || lowDesc.includes('flipkart') || lowDesc.includes('myntra') || lowDesc.includes('shop')) category = 'shopping';
        else if (lowDesc.includes('netflix') || lowDesc.includes('hotstar') || lowDesc.includes('movie')) category = 'entertainment';
        else if (lowDesc.includes('bill') || lowDesc.includes('recharge') || lowDesc.includes('rent')) category = 'utilities';
        else if (lowDesc.includes('hospital') || lowDesc.includes('pharm') || lowDesc.includes('med')) category = 'health';
        else if (lowDesc.includes('salary') || lowDesc.includes('wages')) category = 'salary';

        const t = {
            id: Date.now() + i,
            desc: desc,
            amount: amount,
            type: type,
            category: category,
            date: date.toISOString().split('T')[0],
            recurring: false
        };

        pendingTransactions.push(t);
        previewRows.push(`
            <tr>
                <td>${t.date}</td>
                <td>${t.desc}</td>
                <td class="${t.type}">${formatCurrency(t.amount)}</td>
                <td>${category}</td>
            </tr>
        `);
    }

    renderImportPreview(previewRows);
}

function renderImportPreview(previewRows) {
    const container = document.getElementById('import-preview');
    container.innerHTML = `
        <table class="import-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Category</th>
                </tr>
            </thead>
            <tbody>
                ${previewRows.slice(0, 10).join('')}
                ${previewRows.length > 10 ? `<tr><td colspan="4" style="text-align: center; color: var(--text-secondary)">... and ${previewRows.length - 10} more rows</td></tr>` : ''}
            </tbody>
        </table>
    `;

    document.getElementById('import-actions').style.display = 'flex';
    document.getElementById('import-count').textContent = `${pendingTransactions.length} transactions detected`;
    dropZone.style.display = 'none';
}

document.getElementById('confirm-import-btn').onclick = () => {
    transactions = [...transactions, ...pendingTransactions];
    updateUI();
    updateCharts();
    closeImportModal();
    alert(`Successfully imported ${pendingTransactions.length} transactions!`);
};

// Report Logic
const reportModal = document.getElementById('report-modal');

function generateMonthlyReport() {
    const now = new Date();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const month = monthNames[now.getMonth()];
    const year = now.getFullYear();

    const monthlyT = transactions.filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === year;
    });

    const income = monthlyT.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = monthlyT.filter(t => t.type === 'expense').reduce((acc, t) => acc + Math.abs(t.amount), 0);
    const savings = income - expense;

    const catTotals = {};
    monthlyT.filter(t => t.type === 'expense').forEach(t => {
        catTotals[t.category] = (catTotals[t.category] || 0) + Math.abs(t.amount);
    });

    const topCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const reportHTML = `
        <div class="report-header">
            <div class="report-title">
                <h1>Expenza Financial Report</h1>
                <p>${month} ${year}</p>
            </div>
            <div class="report-meta" style="text-align: right">
                <p>Generated on: ${new Date().toLocaleDateString()}</p>
                <p>Status: <strong>Consolidated</strong></p>
            </div>
        </div>

        <div class="report-summary-grid">
            <div class="report-stat-card">
                <h4>Total Income</h4>
                <p style="color: #10b981">${formatCurrency(income)}</p>
            </div>
            <div class="report-stat-card">
                <h4>Total Expenses</h4>
                <p style="color: #f43f5e">${formatCurrency(expense)}</p>
            </div>
            <div class="report-stat-card">
                <h4>Net Savings</h4>
                <p style="color: #6366f1">${formatCurrency(savings)}</p>
            </div>
        </div>

        <div class="report-sections">
            <div class="report-section">
                <h3>Spending Breakdown</h3>
                <table class="report-table-mini">
                    <tbody>
                        ${topCats.map(([cat, val]) => `
                            <tr>
                                <td>${cat.charAt(0).toUpperCase() + cat.slice(1)}</td>
                                <td style="text-align: right; font-weight: 600;">${formatCurrency(val)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div class="report-section">
                <h3>Top Transactions</h3>
                <table class="report-table-mini">
                    <tbody>
                        ${monthlyT.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount)).slice(0, 5).map(t => `
                            <tr>
                                <td>${t.desc}</td>
                                <td style="text-align: right; color: ${t.type === 'income' ? '#10b981' : '#f43f5e'}">${formatCurrency(t.amount)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="report-footer" style="margin-top: 50px; text-align: center; border-top: 1px solid #eee; padding-top: 20px; font-size: 0.8rem; color: #666;">
            <p>This report was generated automatically by Expenza. All records are based on local data exports.</p>
        </div>
    `;

    document.getElementById('report-container').innerHTML = reportHTML;
    reportModal.classList.add('show');
}

function closeReportModal() { reportModal.classList.remove('show'); }

document.getElementById('download-report-btn').onclick = () => {
    const element = document.getElementById('report-container');
    const opt = {
        margin: 10,
        filename: `Expenza_Report_${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
};

// Add global exposure for inline onclicks if necessary
window.navigateTo = navigateTo;
window.openGoalModal = openGoalModal;
window.closeGoalModal = closeGoalModal;
window.openImportModal = openImportModal;
window.closeImportModal = closeImportModal;
window.generateMonthlyReport = generateMonthlyReport;
window.closeReportModal = closeReportModal;

// Startup
init();
