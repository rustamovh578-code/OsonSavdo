import { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/UI/Toast';
import { Search, Plus, Phone, Calendar, DollarSign, Users, AlertCircle, ChevronRight, ArrowLeft } from 'lucide-react';
import { formatCurrency, formatDate, formatRelativeDate, formatPhone, getInitials } from '../utils/helpers';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import './Nasiya.css';

export default function Nasiya() {
    const { customers, debts, addCustomer, makePayment } = useData();
    const toast = useToast();

    const [search, setSearch] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [addModal, setAddModal] = useState(false);
    const [payModal, setPayModal] = useState(false);
    const [payDebtId, setPayDebtId] = useState(null);
    const [payAmount, setPayAmount] = useState('');
    const [newName, setNewName] = useState('');
    const [newPhone, setNewPhone] = useState('');

    // Customer debts summary
    const customerSummary = useMemo(() => {
        return customers.map(c => {
            const customerDebts = debts.filter(d => d.customerId === c.id);
            const totalDebt = customerDebts.reduce((s, d) => s + d.amount, 0);
            const totalPaid = customerDebts.reduce((s, d) => s + d.paidAmount, 0);
            const remaining = totalDebt - totalPaid;
            const overdueCount = customerDebts.filter(d => d.status !== 'paid' && new Date(d.dueDate) < new Date()).length;
            const lastPayment = customerDebts.flatMap(d => d.payments).sort((a, b) => new Date(b.date) - new Date(a.date))[0];
            return { ...c, totalDebt, totalPaid, remaining, overdueCount, debtsCount: customerDebts.length, lastPayment };
        }).filter(c => c.debtsCount > 0 || search);
    }, [customers, debts, search]);

    const filteredCustomers = customerSummary.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search)
    );

    const totalAllDebt = customerSummary.reduce((s, c) => s + c.remaining, 0);
    const overdueTotal = customerSummary.filter(c => c.overdueCount > 0).length;

    const selectedDebts = selectedCustomer
        ? debts.filter(d => d.customerId === selectedCustomer.id).sort((a, b) => new Date(b.date) - new Date(a.date))
        : [];

    const handleAddCustomer = () => {
        if (!newName.trim() || !newPhone.trim()) { toast.error('Barcha maydonlarni to\'ldiring'); return; }
        addCustomer({ name: newName.trim(), phone: newPhone.trim() });
        setAddModal(false);
        setNewName('');
        setNewPhone('');
        toast.success('Yangi mijoz qo\'shildi');
    };

    const openPayment = (debtId) => {
        setPayDebtId(debtId);
        setPayAmount('');
        setPayModal(true);
    };

    const handlePayment = () => {
        const amount = Number(payAmount);
        if (!amount || amount <= 0) { toast.error('To\'g\'ri summani kiriting'); return; }
        const debt = debts.find(d => d.id === payDebtId);
        const remaining = debt.amount - debt.paidAmount;
        if (amount > remaining) { toast.error(`Maksimal summa: ${formatCurrency(remaining)}`); return; }
        makePayment(payDebtId, amount);
        setPayModal(false);
        toast.success('To\'lov qabul qilindi!');
    };

    return (
        <div className="nasiya">
            {/* Stats */}
            <div className="nasiya-stats">
                <div className="nasiya-stat">
                    <div className="nasiya-stat-icon nasiya-stat-icon-primary"><DollarSign size={20} /></div>
                    <div><span className="nasiya-stat-value">{formatCurrency(totalAllDebt)}</span><span className="nasiya-stat-label">Jami qarz</span></div>
                </div>
                <div className="nasiya-stat">
                    <div className="nasiya-stat-icon nasiya-stat-icon-warning"><Users size={20} /></div>
                    <div><span className="nasiya-stat-value">{customerSummary.filter(c => c.remaining > 0).length}</span><span className="nasiya-stat-label">Qarzdor mijozlar</span></div>
                </div>
                <div className="nasiya-stat">
                    <div className="nasiya-stat-icon nasiya-stat-icon-danger"><AlertCircle size={20} /></div>
                    <div><span className="nasiya-stat-value">{overdueTotal}</span><span className="nasiya-stat-label">Muddati o'tgan</span></div>
                </div>
            </div>

            <div className="nasiya-content">
                {/* Customer List */}
                <div className={`nasiya-list-panel ${selectedCustomer ? 'nasiya-list-hidden' : ''}`}>
                    <div className="nasiya-toolbar">
                        <div className="nasiya-search">
                            <Search size={18} className="nasiya-search-icon" />
                            <input className="form-input nasiya-search-input" placeholder="Mijoz qidirish..." value={search} onChange={e => setSearch(e.target.value)} />
                        </div>
                        <Button icon={Plus} onClick={() => setAddModal(true)}>Yangi mijoz</Button>
                    </div>

                    <div className="nasiya-customer-list">
                        {filteredCustomers.map(customer => (
                            <button key={customer.id} className="nasiya-customer-card" onClick={() => setSelectedCustomer(customer)}>
                                <div className={`nasiya-avatar ${customer.overdueCount > 0 ? 'nasiya-avatar-danger' : customer.remaining > 0 ? 'nasiya-avatar-warning' : 'nasiya-avatar-success'}`}>
                                    {getInitials(customer.name)}
                                </div>
                                <div className="nasiya-customer-info">
                                    <span className="nasiya-customer-name">{customer.name}</span>
                                    <span className="nasiya-customer-phone">{formatPhone(customer.phone)}</span>
                                </div>
                                <div className="nasiya-customer-right">
                                    <span className={`nasiya-customer-amount ${customer.remaining <= 0 ? 'nasiya-paid' : ''}`}>
                                        {customer.remaining > 0 ? formatCurrency(customer.remaining) : 'To\'langan ✓'}
                                    </span>
                                    {customer.overdueCount > 0 && (
                                        <span className="nasiya-overdue-badge">{customer.overdueCount} ta muddati o'tgan</span>
                                    )}
                                </div>
                                <ChevronRight size={18} className="nasiya-chevron" />
                            </button>
                        ))}
                        {filteredCustomers.length === 0 && (
                            <div className="nasiya-empty"><Users size={40} /><span>Mijoz topilmadi</span></div>
                        )}
                    </div>
                </div>

                {/* Customer Detail */}
                {selectedCustomer && (
                    <div className="nasiya-detail-panel animate-slideInRight">
                        <button className="nasiya-back-btn" onClick={() => setSelectedCustomer(null)}>
                            <ArrowLeft size={18} /> Orqaga
                        </button>

                        <div className="nasiya-detail-header">
                            <div className="nasiya-detail-avatar">{getInitials(selectedCustomer.name)}</div>
                            <div>
                                <h2 className="nasiya-detail-name">{selectedCustomer.name}</h2>
                                <p className="nasiya-detail-phone"><Phone size={14} /> {formatPhone(selectedCustomer.phone)}</p>
                            </div>
                        </div>

                        <div className="nasiya-detail-summary">
                            <div className="nasiya-detail-stat">
                                <span className="nasiya-detail-stat-label">Jami qarz</span>
                                <span className="nasiya-detail-stat-value">{formatCurrency(selectedCustomer.totalDebt)}</span>
                            </div>
                            <div className="nasiya-detail-stat">
                                <span className="nasiya-detail-stat-label">To'langan</span>
                                <span className="nasiya-detail-stat-value nasiya-paid">{formatCurrency(selectedCustomer.totalPaid)}</span>
                            </div>
                            <div className="nasiya-detail-stat">
                                <span className="nasiya-detail-stat-label">Qolgan</span>
                                <span className="nasiya-detail-stat-value nasiya-remaining">{formatCurrency(selectedCustomer.remaining)}</span>
                            </div>
                        </div>

                        <h3 className="nasiya-timeline-title">Qarz tarixi</h3>
                        <div className="nasiya-timeline">
                            {selectedDebts.map(debt => {
                                const remaining = debt.amount - debt.paidAmount;
                                const isOverdue = debt.status !== 'paid' && new Date(debt.dueDate) < new Date();
                                return (
                                    <div key={debt.id} className={`nasiya-debt-card ${debt.status === 'paid' ? 'nasiya-debt-paid' : isOverdue ? 'nasiya-debt-overdue' : ''}`}>
                                        <div className="nasiya-debt-header">
                                            <div>
                                                <span className="nasiya-debt-amount">{formatCurrency(debt.amount)}</span>
                                                <span className={`nasiya-debt-status ${debt.status === 'paid' ? 'status-paid' : isOverdue ? 'status-overdue' : 'status-pending'}`}>
                                                    {debt.status === 'paid' ? '✓ To\'langan' : isOverdue ? '⚠ Muddati o\'tgan' : '⏳ Kutilmoqda'}
                                                </span>
                                            </div>
                                            <span className="nasiya-debt-date"><Calendar size={12} /> {formatDate(debt.date)}</span>
                                        </div>
                                        <div className="nasiya-debt-progress">
                                            <div className="nasiya-progress-bar">
                                                <div className="nasiya-progress-fill" style={{ width: `${Math.min(100, (debt.paidAmount / debt.amount) * 100)}%` }} />
                                            </div>
                                            <span className="nasiya-progress-text">
                                                {formatCurrency(debt.paidAmount)} / {formatCurrency(debt.amount)}
                                            </span>
                                        </div>
                                        <div className="nasiya-debt-meta">
                                            <span>Muddat: {formatDate(debt.dueDate)}</span>
                                            {remaining > 0 && (
                                                <Button variant="success" size="sm" onClick={() => openPayment(debt.id)}>
                                                    To'lov qilish
                                                </Button>
                                            )}
                                        </div>
                                        {debt.payments.length > 0 && (
                                            <div className="nasiya-payments">
                                                <span className="nasiya-payments-title">To'lovlar:</span>
                                                {debt.payments.map(p => (
                                                    <div key={p.id} className="nasiya-payment-item">
                                                        <span>+{formatCurrency(p.amount)}</span>
                                                        <span>{formatRelativeDate(p.date)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            {selectedDebts.length === 0 && (
                                <div className="nasiya-empty"><span>Qarz yozuvlari yo'q</span></div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Add Customer Modal */}
            <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="Yangi mijoz" size="sm">
                <div className="form-group">
                    <label className="form-label">Ism *</label>
                    <input className="form-input" placeholder="Masalan: Anvar Karimov" value={newName} onChange={e => setNewName(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">Telefon raqam *</label>
                    <input className="form-input" placeholder="901234567" value={newPhone} onChange={e => setNewPhone(e.target.value)} />
                </div>
                <div className="form-actions">
                    <Button variant="secondary" onClick={() => setAddModal(false)}>Bekor</Button>
                    <Button onClick={handleAddCustomer}>Qo'shish</Button>
                </div>
            </Modal>

            {/* Payment Modal */}
            <Modal isOpen={payModal} onClose={() => setPayModal(false)} title="To'lov qabul qilish" size="sm">
                <div className="form-group">
                    <label className="form-label">To'lov summasi (so'm)</label>
                    <input className="form-input" type="number" min="1" placeholder="Summa kiriting" value={payAmount} onChange={e => setPayAmount(e.target.value)} autoFocus />
                </div>
                <div className="form-actions">
                    <Button variant="secondary" onClick={() => setPayModal(false)}>Bekor</Button>
                    <Button variant="success" onClick={handlePayment}>✓ Qabul qilish</Button>
                </div>
            </Modal>
        </div>
    );
}
