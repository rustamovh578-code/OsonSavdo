import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Menu, Sun, Moon, LogOut } from 'lucide-react';
import './Header.css';

export default function Header({ title, onMenuClick }) {
    const { logout, user } = useAuth();
    const { theme, toggleTheme } = useTheme();

    return (
        <header className="header">
            <div className="header-left">
                <button className="header-menu-btn" onClick={onMenuClick}>
                    <Menu size={22} />
                </button>
                <h1 className="header-title">{title}</h1>
            </div>
            <div className="header-right">
                <button
                    className="header-icon-btn"
                    onClick={toggleTheme}
                    title={theme === 'light' ? 'Tungi rejim' : 'Kunduzgi rejim'}
                >
                    {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>
                <button className="header-icon-btn header-logout-btn" onClick={logout} title="Chiqish">
                    <LogOut size={20} />
                </button>
            </div>
        </header>
    );
}
