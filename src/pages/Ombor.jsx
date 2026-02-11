import { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/UI/Toast';
import { Package, Search, Plus, Edit3, Trash2, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import './Ombor.css';

export default function Ombor() {
    const { products, categories, addProduct, updateProduct, deleteProduct, addCategory, deleteCategory } = useData();
    const toast = useToast();
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [catModalOpen, setCatModalOpen] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [newCatIcon, setNewCatIcon] = useState('📦');

    const [form, setForm] = useState({
        name: '', barcode: '', categoryId: '', costPrice: '', sellPrice: '', quantity: '', minQuantity: '5'
    });

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                p.barcode?.includes(search);
            const matchCategory = filterCategory === 'all' || p.categoryId === filterCategory;
            return matchSearch && matchCategory;
        });
    }, [products, search, filterCategory]);

    const totalValue = products.reduce((sum, p) => sum + p.sellPrice * p.quantity, 0);
    const lowStockCount = products.filter(p => p.quantity <= (p.minQuantity || 5)).length;

    const openAddModal = () => {
        setEditingProduct(null);
        setForm({ name: '', barcode: '', categoryId: categories[0]?.id || '', costPrice: '', sellPrice: '', quantity: '', minQuantity: '5' });
        setModalOpen(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setForm({
            name: product.name,
            barcode: product.barcode || '',
            categoryId: product.categoryId || '',
            costPrice: String(product.costPrice),
            sellPrice: String(product.sellPrice),
            quantity: String(product.quantity),
            minQuantity: String(product.minQuantity || 5),
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.name || !form.sellPrice || !form.costPrice) {
            toast.error('Barcha maydonlarni to\'ldiring');
            return;
        }
        const data = {
            name: form.name,
            barcode: form.barcode,
            categoryId: form.categoryId,
            costPrice: Number(form.costPrice),
            sellPrice: Number(form.sellPrice),
            quantity: Number(form.quantity) || 0,
            minQuantity: Number(form.minQuantity) || 5,
        };
        if (editingProduct) {
            updateProduct(editingProduct.id, data);
            toast.success('Tovar yangilandi');
        } else {
            addProduct(data);
            toast.success('Yangi tovar qo\'shildi');
        }
        setModalOpen(false);
    };

    const handleDelete = (product) => {
        if (confirm(`"${product.name}" ni o'chirmoqchimisiz?`)) {
            deleteProduct(product.id);
            toast.success('Tovar o\'chirildi');
        }
    };

    const handleAddCategory = () => {
        if (!newCatName.trim()) return;
        addCategory({ name: newCatName.trim(), icon: newCatIcon });
        setNewCatName('');
        toast.success('Kategoriya qo\'shildi');
    };

    const getCategoryName = (catId) => {
        return categories.find(c => c.id === catId)?.name || '—';
    };
    const getCategoryIcon = (catId) => {
        return categories.find(c => c.id === catId)?.icon || '📦';
    };

    return (
        <div className="ombor">
            {/* Stats */}
            <div className="ombor-stats">
                <div className="ombor-stat">
                    <span className="ombor-stat-value">{products.length}</span>
                    <span className="ombor-stat-label">Jami tovarlar</span>
                </div>
                <div className="ombor-stat">
                    <span className="ombor-stat-value">{formatCurrency(totalValue)}</span>
                    <span className="ombor-stat-label">Umumiy qiymat</span>
                </div>
                <div className="ombor-stat">
                    <span className="ombor-stat-value">{categories.length}</span>
                    <span className="ombor-stat-label">Kategoriyalar</span>
                </div>
                <div className={`ombor-stat ${lowStockCount > 0 ? 'ombor-stat-alert' : ''}`}>
                    <span className="ombor-stat-value">{lowStockCount}</span>
                    <span className="ombor-stat-label">Kam qolgan</span>
                </div>
            </div>

            {/* Toolbar */}
            <div className="ombor-toolbar">
                <div className="ombor-search">
                    <Search size={18} className="ombor-search-icon" />
                    <input
                        className="form-input ombor-search-input"
                        placeholder="Tovar nomi yoki shtrix-kod..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select className="form-select ombor-filter" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                    <option value="all">Barcha kategoriyalar</option>
                    {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                    ))}
                </select>
                <Button variant="ghost" size="md" onClick={() => setCatModalOpen(true)}>
                    Kategoriyalar
                </Button>
                <Button icon={Plus} size="lg" onClick={openAddModal}>
                    Tovar qo'shish
                </Button>
            </div>

            {/* Products Table */}
            <div className="ombor-table-wrap">
                <table className="ombor-table">
                    <thead>
                        <tr>
                            <th>Tovar</th>
                            <th>Kategoriya</th>
                            <th>Kelish narxi</th>
                            <th>Sotish narxi</th>
                            <th>Qoldiq</th>
                            <th>Foyda</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map(product => {
                            const isLow = product.quantity <= (product.minQuantity || 5);
                            const profit = product.sellPrice - product.costPrice;
                            return (
                                <tr key={product.id} className={isLow ? 'ombor-row-low' : ''}>
                                    <td>
                                        <div className="ombor-product-cell">
                                            <span className="ombor-product-icon">{getCategoryIcon(product.categoryId)}</span>
                                            <div>
                                                <span className="ombor-product-name">{product.name}</span>
                                                {product.barcode && <span className="ombor-product-barcode">{product.barcode}</span>}
                                            </div>
                                        </div>
                                    </td>
                                    <td><span className="ombor-cat-badge">{getCategoryName(product.categoryId)}</span></td>
                                    <td>{formatCurrency(product.costPrice)}</td>
                                    <td className="ombor-sell-price">{formatCurrency(product.sellPrice)}</td>
                                    <td>
                                        <span className={`ombor-qty-badge ${isLow ? 'ombor-qty-low' : 'ombor-qty-ok'}`}>
                                            {isLow && <AlertTriangle size={12} />}
                                            {product.quantity} dona
                                        </span>
                                    </td>
                                    <td className="ombor-profit">{formatCurrency(profit)}</td>
                                    <td>
                                        <div className="ombor-actions">
                                            <button className="ombor-action-btn" onClick={() => openEditModal(product)} title="Tahrirlash">
                                                <Edit3 size={16} />
                                            </button>
                                            <button className="ombor-action-btn ombor-action-delete" onClick={() => handleDelete(product)} title="O'chirish">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {filteredProducts.length === 0 && (
                    <div className="ombor-empty">
                        <Package size={48} />
                        <span>Tovar topilmadi</span>
                    </div>
                )}
            </div>

            {/* Add/Edit Product Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingProduct ? 'Tovarni tahrirlash' : 'Yangi tovar qo\'shish'}>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Tovar nomi *</label>
                        <input className="form-input" placeholder="Masalan: Coca-Cola 1L" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Shtrix-kod</label>
                            <input className="form-input" placeholder="4600000001" value={form.barcode} onChange={e => setForm({ ...form, barcode: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Kategoriya</label>
                            <select className="form-select" value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}>
                                <option value="">Tanlang</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Kelish narxi (so'm) *</label>
                            <input className="form-input" type="number" min="0" placeholder="8000" value={form.costPrice} onChange={e => setForm({ ...form, costPrice: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Sotish narxi (so'm) *</label>
                            <input className="form-input" type="number" min="0" placeholder="12000" value={form.sellPrice} onChange={e => setForm({ ...form, sellPrice: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Miqdori</label>
                            <input className="form-input" type="number" min="0" placeholder="50" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Min. miqdor (ogohlantirish)</label>
                            <input className="form-input" type="number" min="0" placeholder="5" value={form.minQuantity} onChange={e => setForm({ ...form, minQuantity: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-actions">
                        <Button variant="secondary" onClick={() => setModalOpen(false)}>Bekor qilish</Button>
                        <Button type="submit">{editingProduct ? 'Saqlash' : 'Qo\'shish'}</Button>
                    </div>
                </form>
            </Modal>

            {/* Category Modal */}
            <Modal isOpen={catModalOpen} onClose={() => setCatModalOpen(false)} title="Kategoriyalar" size="sm">
                <div className="cat-list">
                    {categories.map(cat => (
                        <div key={cat.id} className="cat-item">
                            <span>{cat.icon} {cat.name}</span>
                            <button className="ombor-action-btn ombor-action-delete" onClick={() => { deleteCategory(cat.id); toast.info('Kategoriya o\'chirildi'); }}>
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="cat-add">
                    <select className="form-select cat-icon-select" value={newCatIcon} onChange={e => setNewCatIcon(e.target.value)}>
                        {['📦', '🥤', '🍞', '🥛', '🍫', '🧹', '🧴', '🍎', '🥩', '🧊', '☕', '🎁'].map(icon => (
                            <option key={icon} value={icon}>{icon}</option>
                        ))}
                    </select>
                    <input className="form-input" placeholder="Kategoriya nomi" value={newCatName} onChange={e => setNewCatName(e.target.value)} />
                    <Button icon={Plus} size="sm" onClick={handleAddCategory}>Qo'shish</Button>
                </div>
            </Modal>
        </div>
    );
}
