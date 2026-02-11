import { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/UI/Toast';
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, BookOpen, ShoppingBag, X, UserPlus } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import './Savdo.css';

export default function Savdo() {
    const { products, customers, addSale, addDebt, addCustomer } = useData();
    const toast = useToast();

    const [search, setSearch] = useState('');
    const [cart, setCart] = useState([]);
    const [paymentModal, setPaymentModal] = useState(false);
    const [paymentType, setPaymentType] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState('');
    const [customerSearch, setCustomerSearch] = useState('');
    const [newCustomerModal, setNewCustomerModal] = useState(false);
    const [newCustomerName, setNewCustomerName] = useState('');
    const [newCustomerPhone, setNewCustomerPhone] = useState('');
    const [receiptModal, setReceiptModal] = useState(false);
    const [lastSale, setLastSale] = useState(null);

    const filteredProducts = useMemo(() => {
        if (!search) return products.filter(p => p.quantity > 0);
        const q = search.toLowerCase();
        return products.filter(p => p.quantity > 0 && (p.name.toLowerCase().includes(q) || p.barcode?.includes(search)));
    }, [products, search]);

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.phone?.includes(customerSearch)
    );

    const cartTotal = cart.reduce((sum, item) => sum + item.sellPrice * item.qty, 0);
    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(i => i.productId === product.id);
            if (existing) {
                if (existing.qty >= product.quantity) {
                    toast.error('Omborda yetarli tovar yo\'q');
                    return prev;
                }
                return prev.map(i => i.productId === product.id ? { ...i, qty: i.qty + 1 } : i);
            }
            return [...prev, {
                productId: product.id,
                name: product.name,
                costPrice: product.costPrice,
                sellPrice: product.sellPrice,
                qty: 1,
                maxQty: product.quantity,
            }];
        });
    };

    const updateQty = (productId, delta) => {
        setCart(prev => prev.map(item => {
            if (item.productId === productId) {
                const newQty = item.qty + delta;
                if (newQty <= 0) return null;
                if (newQty > item.maxQty) { toast.error('Omborda yetarli tovar yo\'q'); return item; }
                return { ...item, qty: newQty };
            }
            return item;
        }).filter(Boolean));
    };

    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(i => i.productId !== productId));
    };

    const openPayment = () => {
        if (cart.length === 0) { toast.error('Savat bo\'sh'); return; }
        setPaymentType('');
        setSelectedCustomer('');
        setPaymentModal(true);
    };

    const completeSale = () => {
        if (!paymentType) { toast.error('To\'lov turini tanlang'); return; }
        if (paymentType === 'nasiya' && !selectedCustomer) { toast.error('Mijozni tanlang'); return; }

        const saleData = {
            items: cart.map(i => ({ productId: i.productId, name: i.name, costPrice: i.costPrice, sellPrice: i.sellPrice, quantity: i.qty })),
            total: cartTotal,
            paymentType,
            customerId: paymentType === 'nasiya' ? selectedCustomer : undefined,
        };

        const sale = addSale(saleData);

        if (paymentType === 'nasiya') {
            addDebt({
                customerId: selectedCustomer,
                saleId: sale.id,
                amount: cartTotal,
                paidAmount: 0,
                date: sale.date,
                dueDate: new Date(Date.now() + 30 * 86400000).toISOString(),
            });
        }

        setLastSale({ ...sale, paymentType });
        setPaymentModal(false);
        setCart([]);
        setReceiptModal(true);
        toast.success('Savdo muvaffaqiyatli yakunlandi!');
    };

    const handleAddCustomer = () => {
        if (!newCustomerName.trim() || !newCustomerPhone.trim()) { toast.error('Barcha maydonlarni to\'ldiring'); return; }
        const customer = addCustomer({ name: newCustomerName.trim(), phone: newCustomerPhone.trim() });
        setSelectedCustomer(customer.id);
        setNewCustomerModal(false);
        setNewCustomerName('');
        setNewCustomerPhone('');
        toast.success('Yangi mijoz qo\'shildi');
    };

    return (
        <div className="savdo">
            {/* Product Grid (Left) */}
            <div className="savdo-products">
                <div className="savdo-products-header">
                    <div className="savdo-search">
                        <Search size={18} className="savdo-search-icon" />
                        <input className="form-input savdo-search-input" placeholder="Tovar qidirish..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>
                <div className="savdo-products-grid">
                    {filteredProducts.map(product => {
                        const isLow = product.quantity <= (product.minQuantity || 5);
                        return (
                            <button key={product.id} className={`savdo-product-card ${isLow ? 'savdo-product-low' : ''}`} onClick={() => addToCart(product)}>
                                {isLow && <span className="savdo-low-badge">Kam!</span>}
                                <span className="savdo-product-emoji">📦</span>
                                <span className="savdo-product-name">{product.name}</span>
                                <span className="savdo-product-price">{formatCurrency(product.sellPrice)}</span>
                                <span className={`savdo-product-stock ${isLow ? 'savdo-stock-low' : ''}`}>{product.quantity} dona</span>
                            </button>
                        );
                    })}
                    {filteredProducts.length === 0 && (
                        <div className="savdo-products-empty">
                            <ShoppingBag size={40} />
                            <span>Tovar topilmadi</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Cart (Right) */}
            <div className="savdo-cart">
                <div className="savdo-cart-header">
                    <h3>🛒 Savat</h3>
                    <span className="savdo-cart-count">{cartCount} ta</span>
                </div>

                {cart.length === 0 ? (
                    <div className="savdo-cart-empty">
                        <ShoppingBag size={36} />
                        <span>Savatga tovar qo'shing</span>
                    </div>
                ) : (
                    <div className="savdo-cart-items">
                        {cart.map(item => (
                            <div key={item.productId} className="savdo-cart-item">
                                <div className="savdo-cart-item-info">
                                    <span className="savdo-cart-item-name">{item.name}</span>
                                    <span className="savdo-cart-item-price">{formatCurrency(item.sellPrice)}</span>
                                </div>
                                <div className="savdo-cart-item-controls">
                                    <button className="savdo-qty-btn" onClick={() => updateQty(item.productId, -1)}><Minus size={14} /></button>
                                    <span className="savdo-qty-value">{item.qty}</span>
                                    <button className="savdo-qty-btn" onClick={() => updateQty(item.productId, 1)}><Plus size={14} /></button>
                                    <button className="savdo-remove-btn" onClick={() => removeFromCart(item.productId)}><X size={14} /></button>
                                </div>
                                <div className="savdo-cart-item-total">{formatCurrency(item.sellPrice * item.qty)}</div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="savdo-cart-footer">
                    <div className="savdo-cart-total">
                        <span>Jami:</span>
                        <span className="savdo-cart-total-value">{formatCurrency(cartTotal)}</span>
                    </div>
                    <Button size="lg" fullWidth onClick={openPayment} disabled={cart.length === 0}>
                        Sotish
                    </Button>
                </div>
            </div>

            {/* Payment Modal */}
            <Modal isOpen={paymentModal} onClose={() => setPaymentModal(false)} title="To'lov turi">
                <div className="payment-total">
                    <span>To'lov summasi:</span>
                    <span className="payment-total-amount">{formatCurrency(cartTotal)}</span>
                </div>
                <div className="payment-types">
                    <button className={`payment-type-card ${paymentType === 'naqd' ? 'payment-type-active' : ''}`} onClick={() => setPaymentType('naqd')}>
                        <Banknote size={32} />
                        <span className="payment-type-name">Naqd pul</span>
                        <span className="payment-type-icon-bg">💵</span>
                    </button>
                    <button className={`payment-type-card ${paymentType === 'plastik' ? 'payment-type-active' : ''}`} onClick={() => setPaymentType('plastik')}>
                        <CreditCard size={32} />
                        <span className="payment-type-name">Plastik karta</span>
                        <span className="payment-type-icon-bg">💳</span>
                    </button>
                    <button className={`payment-type-card ${paymentType === 'nasiya' ? 'payment-type-active' : ''}`} onClick={() => setPaymentType('nasiya')}>
                        <BookOpen size={32} />
                        <span className="payment-type-name">Nasiya (Qarz)</span>
                        <span className="payment-type-icon-bg">📒</span>
                    </button>
                </div>

                {paymentType === 'nasiya' && (
                    <div className="payment-customer animate-fadeInUp">
                        <label className="form-label">Mijozni tanlang</label>
                        <input className="form-input" placeholder="Ism yoki telefon..." value={customerSearch} onChange={e => setCustomerSearch(e.target.value)} />
                        <div className="payment-customer-list">
                            {filteredCustomers.map(c => (
                                <button key={c.id} className={`payment-customer-item ${selectedCustomer === c.id ? 'payment-customer-active' : ''}`} onClick={() => setSelectedCustomer(c.id)}>
                                    <span className="payment-customer-avatar">{c.name[0]}</span>
                                    <div>
                                        <span className="payment-customer-name">{c.name}</span>
                                        <span className="payment-customer-phone">+998 {c.phone}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                        <Button variant="ghost" icon={UserPlus} size="sm" onClick={() => setNewCustomerModal(true)}>
                            Yangi mijoz qo'shish
                        </Button>
                    </div>
                )}

                <div className="form-actions" style={{ marginTop: 'var(--space-4)' }}>
                    <Button variant="secondary" onClick={() => setPaymentModal(false)}>Bekor qilish</Button>
                    <Button size="lg" onClick={completeSale}>✓ Tasdiqlash</Button>
                </div>
            </Modal>

            {/* New Customer Modal */}
            <Modal isOpen={newCustomerModal} onClose={() => setNewCustomerModal(false)} title="Yangi mijoz" size="sm">
                <div className="form-group">
                    <label className="form-label">Ism *</label>
                    <input className="form-input" placeholder="Masalan: Anvar" value={newCustomerName} onChange={e => setNewCustomerName(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">Telefon raqam *</label>
                    <input className="form-input" placeholder="901234567" value={newCustomerPhone} onChange={e => setNewCustomerPhone(e.target.value)} />
                </div>
                <div className="form-actions">
                    <Button variant="secondary" onClick={() => setNewCustomerModal(false)}>Bekor</Button>
                    <Button onClick={handleAddCustomer}>Qo'shish</Button>
                </div>
            </Modal>

            {/* Receipt Modal */}
            <Modal isOpen={receiptModal} onClose={() => setReceiptModal(false)} title="Chek" size="sm">
                {lastSale && (
                    <div className="receipt">
                        <div className="receipt-header">
                            <span className="receipt-store">OsonSavdo</span>
                            <span className="receipt-date">{new Date(lastSale.date).toLocaleString('uz-UZ')}</span>
                        </div>
                        <div className="receipt-items">
                            {lastSale.items.map((item, i) => (
                                <div key={i} className="receipt-item">
                                    <span>{item.name} x{item.quantity}</span>
                                    <span>{formatCurrency(item.sellPrice * item.quantity)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="receipt-total">
                            <span>Jami:</span>
                            <span>{formatCurrency(lastSale.total)}</span>
                        </div>
                        <div className="receipt-payment">
                            To'lov: {lastSale.paymentType === 'naqd' ? '💵 Naqd' : lastSale.paymentType === 'plastik' ? '💳 Plastik' : '📒 Nasiya'}
                        </div>
                        <div className="receipt-footer">Xaridingiz uchun rahmat! 🙏</div>
                    </div>
                )}
                <div className="form-actions">
                    <Button fullWidth onClick={() => setReceiptModal(false)}>Yopish</Button>
                </div>
            </Modal>
        </div>
    );
}
