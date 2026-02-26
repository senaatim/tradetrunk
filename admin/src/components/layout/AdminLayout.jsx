import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { FaBars, FaSignOutAlt } from 'react-icons/fa';
import Sidebar from './Sidebar';
import useAuth from '../../hooks/useAuth';

export default function AdminLayout() {
    const { user, logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="admin-layout">
            <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="admin-main">
                <header className="admin-header">
                    <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        <FaBars />
                    </button>
                    <div className="admin-header-right">
                        <span className="admin-user-name">{user?.first_name} {user?.last_name}</span>
                        <button className="btn-icon" onClick={logout} title="Logout">
                            <FaSignOutAlt />
                        </button>
                    </div>
                </header>
                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
