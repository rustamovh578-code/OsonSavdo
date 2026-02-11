import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import './AppLayout.css';

const pageTitles = {
    '/': 'Bosh sahifa',
    '/ombor': 'Ombor',
    '/savdo': 'Savdo',
    '/nasiya': 'Nasiya daftari',
    '/hisobotlar': 'Hisobotlar',
};

export default function AppLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();
    const title = pageTitles[location.pathname] || 'OsonSavdo';

    return (
        <div className="app-layout">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="app-main">
                <Header title={title} onMenuClick={() => setSidebarOpen(true)} />
                <main className="app-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
