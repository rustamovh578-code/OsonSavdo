import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { LayoutDashboard, Package, ShoppingCart, BookOpen, BarChart3, X } from 'lucide-react';
import './Sidebar.css';

const navItems = [
    { path: '/', label: 'Bosh sahifa', icon: LayoutDashboard, adminOnly: false },
    { path: '/ombor', label: 'Ombor', icon: Package, adminOnly: false },
    { path: '/savdo', label: 'Savdo', icon: ShoppingCart, adminOnly: false },
    { path: '/nasiya', label: 'Nasiya', icon: BookOpen, adminOnly: false },
    { path: '/hisobotlar', label: 'Hisobotlar', icon: BarChart3, adminOnly: true },
];

export default function Sidebar({ isOpen, onClose }) {
    const { isAdmin, user } = useAuth();
    const location = useLocation();

    const filteredItems = navItems.filter(item => !item.adminOnly || isAdmin);

    return (
        <>
            {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
            <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <div className="sidebar-logo-icon">
                            <ShoppingCart size={22} />
                        </div>
                        <div className="sidebar-logo-text">
                            <span className="sidebar-logo-name">OsonSavdo</span>
                            <span className="sidebar-logo-tag">CRM Tizimi</span>
                        </div>
                    </div>
                    <button className="sidebar-close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <nav className="sidebar-nav">
                    {filteredItems.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/'}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                            }
                            onClick={onClose}
                        >
                            <item.icon size={20} />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-user-avatar">
                            {user?.name?.[0] || 'U'}
                        </div>
                        <div className="sidebar-user-info">
                            <span className="sidebar-user-name">{user?.name || 'Foydalanuvchi'}</span>
                            <span className="sidebar-user-role">
                                {isAdmin ? 'Administrator' : 'Sotuvchi'}
                            </span>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
