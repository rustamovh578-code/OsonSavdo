import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { Package, ShoppingCart, BookOpen, TrendingUp, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency, formatCurrencyShort, getToday, calculateProfit } from '../utils/helpers';
import './Dashboard.css';

export default function Dashboard() {
    const { products, sales, customers, debts } = useData();
    const { user, isAdmin } = useAuth();
    const today = getToday();

    const todaySales = sales.filter(s => s.date?.startsWith(today));
    const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
    const todayProfit = todaySales.reduce((sum, s) => sum + calculateProfit(s), 0);

    const totalDebt = debts
        .filter(d => d.status === 'pending')
        .reduce((sum, d) => sum + (d.amount - d.paidAmount), 0);

    const lowStock = products.filter(p => p.quantity <= (p.minQuantity || 5));

    const overdueDebts = debts.filter(d => {
        if (d.status === 'paid') return false;
        return new Date(d.dueDate) < new Date();
    });

    return (
        <div className="dashboard">
            <div className="dashboard-welcome animate-fadeInUp">
                <h2>Xush kelibsiz, {user?.name || 'Foydalanuvchi'}! 👋</h2>
                <p>Bugungi savdo holati va umumiy ko'rsatkichlar</p>
            </div>

            <div className="dashboard-stats">
                <div className="stat-card stat-card-primary animate-fadeInUp" style={{ animationDelay: '0.05s' }}>
                    <div className="stat-card-icon">
                        <ShoppingCart size={22} />
                    </div>
                    <div className="stat-card-info">
                        <span className="stat-card-label">Bugungi savdo</span>
                        <span className="stat-card-value">{formatCurrencyShort(todayRevenue)}</span>
                        <span className="stat-card-sub">{todaySales.length} ta tranzaksiya</span>
                    </div>
                </div>

                {isAdmin && (
                    <div className="stat-card stat-card-success animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
                        <div className="stat-card-icon">
                            <TrendingUp size={22} />
                        </div>
                        <div className="stat-card-info">
                            <span className="stat-card-label">Bugungi foyda</span>
                            <span className="stat-card-value">{formatCurrencyShort(todayProfit)}</span>
                            <span className="stat-card-sub stat-card-positive">
                                <ArrowUpRight size={14} /> Sof foyda
                            </span>
                        </div>
                    </div>
                )}

                <div className="stat-card stat-card-warning animate-fadeInUp" style={{ animationDelay: '0.15s' }}>
                    <div className="stat-card-icon">
                        <BookOpen size={22} />
                    </div>
                    <div className="stat-card-info">
                        <span className="stat-card-label">Jami qarz</span>
                        <span className="stat-card-value">{formatCurrencyShort(totalDebt)}</span>
                        <span className="stat-card-sub">{overdueDebts.length} ta muddati o'tgan</span>
                    </div>
                </div>

                <div className="stat-card stat-card-danger animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
                    <div className="stat-card-icon">
                        <Package size={22} />
                    </div>
                    <div className="stat-card-info">
                        <span className="stat-card-label">Kam qolgan</span>
                        <span className="stat-card-value">{lowStock.length} ta</span>
                        <span className="stat-card-sub">tovar tugayapti</span>
                    </div>
                </div>
            </div>

            <div className="dashboard-grid">
                {/* Recent Sales */}
                <div className="dashboard-section animate-fadeInUp" style={{ animationDelay: '0.25s' }}>
                    <h3 className="dashboard-section-title">Oxirgi savdolar</h3>
                    <div className="dashboard-list">
                        {sales.slice(-8).reverse().map(sale => (
                            <div key={sale.id} className="dashboard-list-item">
                                <div className="dashboard-list-info">
                                    <span className="dashboard-list-name">
                                        {sale.items.map(i => i.name).join(', ')}
                                    </span>
                                    <span className="dashboard-list-meta">
                                        {new Date(sale.date).toLocaleString('uz-UZ', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
                                    </span>
                                </div>
                                <div className="dashboard-list-right">
                                    <span className="dashboard-list-amount">{formatCurrency(sale.total)}</span>
                                    <span className={`dashboard-list-badge badge-${sale.paymentType === 'naqd' ? 'success' : sale.paymentType === 'plastik' ? 'primary' : 'warning'}`}>
                                        {sale.paymentType === 'naqd' ? '💵 Naqd' : sale.paymentType === 'plastik' ? '💳 Plastik' : '📒 Nasiya'}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {sales.length === 0 && (
                            <div className="dashboard-empty">Hali savdo yo'q</div>
                        )}
                    </div>
                </div>

                {/* Low Stock Alert */}
                <div className="dashboard-section animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
                    <h3 className="dashboard-section-title">
                        <AlertTriangle size={18} />
                        Kam qolgan tovarlar
                    </h3>
                    <div className="dashboard-list">
                        {lowStock.slice(0, 6).map(product => (
                            <div key={product.id} className="dashboard-list-item">
                                <div className="dashboard-list-info">
                                    <span className="dashboard-list-name">{product.name}</span>
                                    <span className="dashboard-list-meta">
                                        Min: {product.minQuantity || 5} dona
                                    </span>
                                </div>
                                <div className="dashboard-list-right">
                                    <span className={`dashboard-stock-badge ${product.quantity <= 3 ? 'stock-critical' : 'stock-low'}`}>
                                        {product.quantity} dona
                                    </span>
                                </div>
                            </div>
                        ))}
                        {lowStock.length === 0 && (
                            <div className="dashboard-empty">Barcha tovarlar yetarli ✅</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
