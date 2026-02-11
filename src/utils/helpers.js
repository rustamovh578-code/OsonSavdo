// Currency formatting
export function formatCurrency(amount) {
    if (amount === null || amount === undefined) return '0 so\'m';
    return new Intl.NumberFormat('uz-UZ').format(Math.round(amount)) + ' so\'m';
}

// Short currency (e.g., 12.5M, 1.2K)
export function formatCurrencyShort(amount) {
    if (amount >= 1_000_000_000) return (amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + ' mlrd';
    if (amount >= 1_000_000) return (amount / 1_000_000).toFixed(1).replace(/\.0$/, '') + ' mln';
    if (amount >= 1_000) return (amount / 1_000).toFixed(1).replace(/\.0$/, '') + ' ming';
    return formatCurrency(amount);
}

// Date formatting
export function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString('uz-UZ', {
        year: 'numeric', month: '2-digit', day: '2-digit'
    });
}

export function formatDateTime(date) {
    const d = new Date(date);
    return d.toLocaleDateString('uz-UZ', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit'
    });
}

export function formatRelativeDate(date) {
    const now = new Date();
    const d = new Date(date);
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Bugun';
    if (diffDays === 1) return 'Kecha';
    if (diffDays < 7) return `${diffDays} kun oldin`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} hafta oldin`;
    return formatDate(date);
}

// UUID generator
export function generateId() {
    return crypto.randomUUID ? crypto.randomUUID() :
        'xxxx-xxxx-xxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
}

// Calculate profit
export function calculateProfit(sale) {
    if (!sale || !sale.items) return 0;
    return sale.items.reduce((total, item) => {
        return total + (item.sellPrice - item.costPrice) * item.quantity;
    }, 0);
}

// Percentage change
export function percentChange(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
}

// Get today's date string
export function getToday() {
    return new Date().toISOString().split('T')[0];
}

// Get dates for last N days
export function getLastNDays(n) {
    const dates = [];
    for (let i = n - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
}

// Day names in Uzbek
const dayNames = ['Yak', 'Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha'];
export function getDayName(dateStr) {
    return dayNames[new Date(dateStr).getDay()];
}

// Generate initials from name
export function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

// Debounce
export function debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}

// Phone number formatter
export function formatPhone(phone) {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 9) {
        return `+998 ${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5, 7)} ${cleaned.slice(7)}`;
    }
    if (cleaned.length === 12 && cleaned.startsWith('998')) {
        return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8, 10)} ${cleaned.slice(10)}`;
    }
    return phone;
}
