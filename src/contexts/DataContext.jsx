import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import * as storage from '../utils/storage';
import { seedAllData } from '../utils/seedData';
import { generateId } from '../utils/helpers';

const DataContext = createContext();

export function DataProvider({ children }) {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [sales, setSales] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [debts, setDebts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Initialize data
    useEffect(() => {
        if (!storage.isSeeded()) {
            const data = seedAllData();
            storage.saveProducts(data.products);
            storage.saveCategories(data.categories);
            storage.saveSales(data.sales);
            storage.saveCustomers(data.customers);
            storage.saveDebts(data.debts);
            storage.markSeeded();
            setProducts(data.products);
            setCategories(data.categories);
            setSales(data.sales);
            setCustomers(data.customers);
            setDebts(data.debts);
        } else {
            setProducts(storage.getProducts());
            setCategories(storage.getCategories());
            setSales(storage.getSales());
            setCustomers(storage.getCustomers());
            setDebts(storage.getDebts());
        }
        setLoading(false);
    }, []);

    // ── Products ──
    const addProduct = useCallback((product) => {
        const newProduct = { ...product, id: generateId() };
        setProducts(prev => {
            const updated = [...prev, newProduct];
            storage.saveProducts(updated);
            return updated;
        });
        return newProduct;
    }, []);

    const updateProduct = useCallback((id, updates) => {
        setProducts(prev => {
            const updated = prev.map(p => p.id === id ? { ...p, ...updates } : p);
            storage.saveProducts(updated);
            return updated;
        });
    }, []);

    const deleteProduct = useCallback((id) => {
        setProducts(prev => {
            const updated = prev.filter(p => p.id !== id);
            storage.saveProducts(updated);
            return updated;
        });
    }, []);

    // ── Categories ──
    const addCategory = useCallback((category) => {
        const newCat = { ...category, id: generateId() };
        setCategories(prev => {
            const updated = [...prev, newCat];
            storage.saveCategories(updated);
            return updated;
        });
        return newCat;
    }, []);

    const deleteCategory = useCallback((id) => {
        setCategories(prev => {
            const updated = prev.filter(c => c.id !== id);
            storage.saveCategories(updated);
            return updated;
        });
    }, []);

    // ── Sales ──
    const addSale = useCallback((sale) => {
        const newSale = { ...sale, id: generateId(), date: new Date().toISOString() };
        setSales(prev => {
            const updated = [...prev, newSale];
            storage.saveSales(updated);
            return updated;
        });
        // Decrease stock
        setProducts(prev => {
            const updated = prev.map(p => {
                const saleItem = sale.items.find(i => i.productId === p.id);
                if (saleItem) {
                    return { ...p, quantity: Math.max(0, p.quantity - saleItem.quantity) };
                }
                return p;
            });
            storage.saveProducts(updated);
            return updated;
        });
        return newSale;
    }, []);

    // ── Customers ──
    const addCustomer = useCallback((customer) => {
        const newCustomer = { ...customer, id: generateId(), createdAt: new Date().toISOString() };
        setCustomers(prev => {
            const updated = [...prev, newCustomer];
            storage.saveCustomers(updated);
            return updated;
        });
        return newCustomer;
    }, []);

    // ── Debts ──
    const addDebt = useCallback((debt) => {
        const newDebt = { ...debt, id: generateId(), status: 'pending', payments: [] };
        setDebts(prev => {
            const updated = [...prev, newDebt];
            storage.saveDebts(updated);
            return updated;
        });
        return newDebt;
    }, []);

    const makePayment = useCallback((debtId, amount) => {
        setDebts(prev => {
            const updated = prev.map(d => {
                if (d.id === debtId) {
                    const newPaidAmount = d.paidAmount + amount;
                    const newPayment = { id: generateId(), amount, date: new Date().toISOString() };
                    return {
                        ...d,
                        paidAmount: newPaidAmount,
                        payments: [...d.payments, newPayment],
                        status: newPaidAmount >= d.amount ? 'paid' : 'pending',
                    };
                }
                return d;
            });
            storage.saveDebts(updated);
            return updated;
        });
    }, []);

    const value = {
        products, categories, sales, customers, debts, loading,
        addProduct, updateProduct, deleteProduct,
        addCategory, deleteCategory,
        addSale,
        addCustomer,
        addDebt, makePayment,
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
}

export function useData() {
    const context = useContext(DataContext);
    if (!context) throw new Error('useData must be used within DataProvider');
    return context;
}
