import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ShoppingCart, Eye, EyeOff, Settings } from 'lucide-react';
import Button from '../components/UI/Button';
import './Login.css';

export default function Login() {
    const { login } = useAuth();
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState('admin');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setError('Ismingizni kiriting');
            return;
        }
        if (!password.trim()) {
            setError('Parolni kiriting');
            return;
        }
        login({ name: name.trim(), role, loginTime: new Date().toISOString() });
    };

    return (
        <div className="login-page">
            <div className="login-card animate-scaleIn">
                <div className="login-logo">
                    <div className="login-logo-icon">
                        <ShoppingCart size={26} />
                    </div>
                    <h1 className="login-logo-name">OsonSavdo</h1>
                    <p className="login-logo-desc">Savdo boshqaruv tizimi</p>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Ismingiz</label>
                        <input
                            className="form-input"
                            type="text"
                            placeholder="Masalan: Anvar"
                            value={name}
                            onChange={(e) => { setName(e.target.value); setError(''); }}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Parol</label>
                        <div className="login-password-wrap">
                            <input
                                className="form-input"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Parolni kiriting"
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                            />
                            <button
                                type="button"
                                className="login-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Rol tanlang</label>
                        <div className="login-roles">
                            <button
                                type="button"
                                className={`login-role-btn ${role === 'admin' ? 'login-role-active' : ''}`}
                                onClick={() => setRole('admin')}
                            >
                                <span className="login-role-icon"><Settings size={26} /></span>
                                <span className="login-role-name">Admin</span>
                                <span className="login-role-desc">To'liq nazorat</span>
                            </button>
                            <button
                                type="button"
                                className={`login-role-btn ${role === 'sotuvchi' ? 'login-role-active' : ''}`}
                                onClick={() => setRole('sotuvchi')}
                            >
                                <span className="login-role-icon"><ShoppingCart size={26} /></span>
                                <span className="login-role-name">Sotuvchi</span>
                                <span className="login-role-desc">Faqat savdo</span>
                            </button>
                        </div>
                    </div>

                    {error && <p className="login-error">{error}</p>}

                    <Button type="submit" size="lg" fullWidth>
                        Kirish
                    </Button>
                </form>

                <p className="login-hint">
                    Demo rejim: istalgan ism va parol bilan kiring
                </p>
            </div>
        </div>
    );
}
