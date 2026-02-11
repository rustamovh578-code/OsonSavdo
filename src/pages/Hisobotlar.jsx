import { useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { TrendingUp, DollarSign, ShoppingCart, Receipt, Package, AlertTriangle } from 'lucide-react';
import { formatCurrency, formatCurrencyShort, calculateProfit, getToday, getLastNDays, getDayName } from '../utils/helpers';
import './Hisobotlar.css';

export default function Hisobotlar() {
    const { products, sales, debts } = useData();
    const today = getToday();

    // Daily summary
    const todaySales = sales.filter(s => s.date?.startsWith(today));
    const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
    const todayProfit = todaySales.reduce((sum, s) => sum + calculateProfit(s), 0);
    const avgCheck = todaySales.length > 0 ? Math.round(todayRevenue / todaySales.length) : 0;

    // Weekly chart data
    const last7Days = getLastNDays(7);
    const weeklyData = useMemo(() => {
        return last7Days.map(day => {
            const daySales = sales.filter(s => s.date?.startsWith(day));
            const revenue = daySales.reduce((s, sale) => s + sale.total, 0);
            const profit = daySales.reduce((s, sale) => s + calculateProfit(sale), 0);
            return { date: day, dayName: getDayName(day), revenue, profit, count: daySales.length };
        });
    }, [sales, last7Days]);

    const maxRevenue = Math.max(...weeklyData.map(d => d.revenue), 1);

    // Top products
    const topProducts = useMemo(() => {
        const productMap = {};
        sales.forEach(sale => {
            sale.items.forEach(item => {
                if (!productMap[item.productId]) {
                    productMap[item.productId] = { name: item.name, totalQty: 0, totalRevenue: 0 };
                }
                productMap[item.productId].totalQty += item.quantity;
                productMap[item.productId].totalRevenue += item.sellPrice * item.quantity;
            });
        });
        return Object.values(productMap).sort((a, b) => b.totalQty - a.totalQty).slice(0, 5);
    }, [sales]);

    const maxQty = Math.max(...topProducts.map(p => p.totalQty), 1);

    // Low stock products
    const lowStock = products
        .filter(p => p.quantity <= (p.minQuantity || 5))
        .sort((a, b) => a.quantity - b.quantity);

    // Payment breakdown
    const paymentBreakdown = useMemo(() => {
        const naqd = sales.filter(s => s.paymentType === 'naqd').reduce((s, sale) => s + sale.total, 0);
        const plastik = sales.filter(s => s.paymentType === 'plastik').reduce((s, sale) => s + sale.total, 0);
        const nasiya = sales.filter(s => s.paymentType === 'nasiya').reduce((s, sale) => s + sale.total, 0);
        const total = naqd + plastik + nasiya;
        return { naqd, plastik, nasiya, total };
    }, [sales]);

    return (
        <div className="hisobot">
            {/* Daily Stats */}
            <div className="hisobot-stats">
                <div className="hisobot-stat hisobot-stat-revenue">
                    <div className="hisobot-stat-icon"><ShoppingCart size={22} /></div>
                    <div>
                        <span className="hisobot-stat-label">Bugungi savdo</span>
                        <span className="hisobot-stat-value">{formatCurrencyShort(todayRevenue)}</span>
                    </div>
                </div>
                <div className="hisobot-stat hisobot-stat-profit">
                    <div className="hisobot-stat-icon"><TrendingUp size={22} /></div>
                    <div>
                        <span className="hisobot-stat-label">Sof foyda</span>
                        <span className="hisobot-stat-value">{formatCurrencyShort(todayProfit)}</span>
                    </div>
                </div>
                <div className="hisobot-stat hisobot-stat-count">
                    <div className="hisobot-stat-icon"><Receipt size={22} /></div>
                    <div>
                        <span className="hisobot-stat-label">Tranzaksiyalar</span>
                        <span className="hisobot-stat-value">{todaySales.length} ta</span>
                    </div>
                </div>
                <div className="hisobot-stat hisobot-stat-avg">
                    <div className="hisobot-stat-icon"><DollarSign size={22} /></div>
                    <div>
                        <span className="hisobot-stat-label">O'rtacha chek</span>
                        <span className="hisobot-stat-value">{formatCurrencyShort(avgCheck)}</span>
                    </div>
                </div>
            </div>

            <div className="hisobot-grid">
                {/* Sales Chart */}
                <div className="hisobot-section hisobot-chart-section">
                    <h3 className="hisobot-section-title">📊 Haftalik savdo</h3>
                    <div className="hisobot-chart">
                        {weeklyData.map((day, i) => (
                            <div key={i} className="hisobot-chart-col">
                                <div className="hisobot-chart-bar-wrap">
                                    <div
                                        className={`hisobot-chart-bar ${day.date === today ? 'hisobot-chart-bar-today' : ''}`}
                                        style={{ height: `${(day.revenue / maxRevenue) * 100}%` }}
                                    >
                                        <span className="hisobot-chart-tooltip">{formatCurrencyShort(day.revenue)}</span>
                                    </div>
                                </div>
                                <span className={`hisobot-chart-label ${day.date === today ? 'hisobot-chart-label-today' : ''}`}>
                                    {day.dayName}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Payment Breakdown */}
                <div className="hisobot-section">
                    <h3 className="hisobot-section-title">💰 To'lov turlari</h3>
                    <div className="hisobot-payment-list">
                        <div className="hisobot-payment-item">
                            <div className="hisobot-payment-info">
                                <span className="hisobot-payment-dot" style={{ background: '#10b981' }} />
                                <span>💵 Naqd</span>
                            </div>
                            <div className="hisobot-payment-right">
                                <span className="hisobot-payment-amount">{formatCurrency(paymentBreakdown.naqd)}</span>
                                <div className="hisobot-mini-bar"><div className="hisobot-mini-fill" style={{ width: `${paymentBreakdown.total ? (paymentBreakdown.naqd / paymentBreakdown.total) * 100 : 0}%`, background: '#10b981' }} /></div>
                            </div>
                        </div>
                        <div className="hisobot-payment-item">
                            <div className="hisobot-payment-info">
                                <span className="hisobot-payment-dot" style={{ background: '#6366f1' }} />
                                <span>💳 Plastik</span>
                            </div>
                            <div className="hisobot-payment-right">
                                <span className="hisobot-payment-amount">{formatCurrency(paymentBreakdown.plastik)}</span>
                                <div className="hisobot-mini-bar"><div className="hisobot-mini-fill" style={{ width: `${paymentBreakdown.total ? (paymentBreakdown.plastik / paymentBreakdown.total) * 100 : 0}%`, background: '#6366f1' }} /></div>
                            </div>
                        </div>
                        <div className="hisobot-payment-item">
                            <div className="hisobot-payment-info">
                                <span className="hisobot-payment-dot" style={{ background: '#f59e0b' }} />
                                <span>📒 Nasiya</span>
                            </div>
                            <div className="hisobot-payment-right">
                                <span className="hisobot-payment-amount">{formatCurrency(paymentBreakdown.nasiya)}</span>
                                <div className="hisobot-mini-bar"><div className="hisobot-mini-fill" style={{ width: `${paymentBreakdown.total ? (paymentBreakdown.nasiya / paymentBreakdown.total) * 100 : 0}%`, background: '#f59e0b' }} /></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Top Products */}
                <div className="hisobot-section">
                    <h3 className="hisobot-section-title">🏆 Top tovarlar</h3>
                    <div className="hisobot-top-list">
                        {topProducts.map((product, i) => (
                            <div key={i} className="hisobot-top-item">
                                <span className="hisobot-top-rank">#{i + 1}</span>
                                <div className="hisobot-top-info">
                                    <span className="hisobot-top-name">{product.name}</span>
                                    <div className="hisobot-top-bar-wrap">
                                        <div className="hisobot-top-bar" style={{ width: `${(product.totalQty / maxQty) * 100}%` }} />
                                    </div>
                                </div>
                                <div className="hisobot-top-stats">
                                    <span className="hisobot-top-qty">{product.totalQty} dona</span>
                                    <span className="hisobot-top-revenue">{formatCurrency(product.totalRevenue)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Low Stock */}
                <div className="hisobot-section">
                    <h3 className="hisobot-section-title"><AlertTriangle size={18} /> Kam qolgan tovarlar</h3>
                    <div className="hisobot-low-list">
                        {lowStock.map(product => (
                            <div key={product.id} className="hisobot-low-item">
                                <span className="hisobot-low-name">{product.name}</span>
                                <span className={`hisobot-low-qty ${product.quantity <= 3 ? 'hisobot-low-critical' : 'hisobot-low-warning'}`}>
                                    {product.quantity} dona
                                </span>
                            </div>
                        ))}
                        {lowStock.length === 0 && <div className="hisobot-empty">✅ Barcha tovarlar yetarli</div>}
                    </div>
                </div>
            </div>
        </div>
    );
}
