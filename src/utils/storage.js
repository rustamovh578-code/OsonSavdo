const STORAGE_PREFIX = 'osonsavdo_';

function getKey(key) {
    return STORAGE_PREFIX + key;
}

export function getData(key) {
    try {
        const data = localStorage.getItem(getKey(key));
        return data ? JSON.parse(data) : null;
    } catch {
        return null;
    }
}

export function setData(key, value) {
    try {
        localStorage.setItem(getKey(key), JSON.stringify(value));
        return true;
    } catch {
        return false;
    }
}

export function removeData(key) {
    localStorage.removeItem(getKey(key));
}

// ── Products ──
export function getProducts() {
    return getData('products') || [];
}
export function saveProducts(products) {
    setData('products', products);
}

// ── Categories ──
export function getCategories() {
    return getData('categories') || [];
}
export function saveCategories(categories) {
    setData('categories', categories);
}

// ── Sales ──
export function getSales() {
    return getData('sales') || [];
}
export function saveSales(sales) {
    setData('sales', sales);
}

// ── Customers ──
export function getCustomers() {
    return getData('customers') || [];
}
export function saveCustomers(customers) {
    setData('customers', customers);
}

// ── Debts ──
export function getDebts() {
    return getData('debts') || [];
}
export function saveDebts(debts) {
    setData('debts', debts);
}

// ── User & Auth ──
export function getUser() {
    return getData('user');
}
export function saveUser(user) {
    setData('user', user);
}
export function clearUser() {
    removeData('user');
}

// ── Theme ──
export function getTheme() {
    return getData('theme') || 'light';
}
export function saveTheme(theme) {
    setData('theme', theme);
}

// ── Seeded flag ──
export function isSeeded() {
    return getData('seeded') === true;
}
export function markSeeded() {
    setData('seeded', true);
}
