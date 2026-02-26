import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

export default function AdminRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="admin-loading">Loading...</div>;
    if (!user || user.role !== 'admin') return <Navigate to="/login" />;
    return children;
}
