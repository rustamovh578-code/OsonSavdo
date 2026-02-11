import { createContext, useContext, useState, useCallback } from 'react';
import * as storage from '../utils/storage';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => storage.getUser());

    const login = useCallback((userData) => {
        setUser(userData);
        storage.saveUser(userData);
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        storage.clearUser();
    }, []);

    const isAdmin = user?.role === 'admin';
    const isLoggedIn = !!user;

    return (
        <AuthContext.Provider value={{ user, isAdmin, isLoggedIn, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
}
