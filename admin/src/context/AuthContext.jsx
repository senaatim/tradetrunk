import { createContext, useState, useEffect } from 'react';
import { adminLogin as loginApi, getMe } from '../services/adminService';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (token) {
            getMe()
                .then(res => {
                    if (res.data.user.role === 'admin') {
                        setUser(res.data.user);
                    } else {
                        localStorage.removeItem('admin_token');
                    }
                })
                .catch(() => localStorage.removeItem('admin_token'))
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        const res = await loginApi(email, password);
        if (res.data.user.role !== 'admin') {
            throw new Error('Not an admin account');
        }
        localStorage.setItem('admin_token', res.data.token);
        setUser(res.data.user);
    };

    const logout = () => {
        localStorage.removeItem('admin_token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
