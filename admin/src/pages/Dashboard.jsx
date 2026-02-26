import { useState, useEffect } from 'react';
import { FaUsers, FaBox, FaShoppingCart, FaMoneyBillWave } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getDashboard } from '../services/adminService';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getDashboard()
            .then(res => setStats(res.data.stats))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="admin-loading">Loading dashboard...</div>;
    if (!stats) return <div className="admin-loading">Failed to load dashboard</div>;

    return (
        <div>
            <h1 className="page-title">Dashboard</h1>

            <div className="stats-grid">
                <StatCard title="Total Users" value={stats.totalUsers} icon={<FaUsers size={24} />} color="#3b82f6" />
                <StatCard title="Total Products" value={stats.totalProducts} icon={<FaBox size={24} />} color="#10b981" />
                <StatCard title="Total Orders" value={stats.totalOrders} icon={<FaShoppingCart size={24} />} color="#8b5cf6" />
                <StatCard title="Platform Revenue" value={`GHS ${Number(stats.totalRevenue).toFixed(2)}`} icon={<FaMoneyBillWave size={24} />} color="#f59e0b" />
            </div>

            <div className="dashboard-grid">
                <div className="card">
                    <h3 className="card-title">Orders by Status</h3>
                    {stats.ordersByStatus.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={stats.ordersByStatus}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="status" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="empty-text">No orders yet</p>
                    )}
                </div>

                <div className="card">
                    <h3 className="card-title">Products by Status</h3>
                    {stats.productsByStatus.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={stats.productsByStatus}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="status" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="empty-text">No products yet</p>
                    )}
                </div>
            </div>

            <div className="dashboard-grid">
                <div className="card">
                    <h3 className="card-title">Recent Orders</h3>
                    {stats.recentOrders.length > 0 ? (
                        <table className="admin-table">
                            <thead>
                                <tr><th>Product</th><th>Buyer</th><th>Amount</th><th>Status</th></tr>
                            </thead>
                            <tbody>
                                {stats.recentOrders.map(o => (
                                    <tr key={o.id}>
                                        <td>{o.product_title}</td>
                                        <td>{o.buyer_name}</td>
                                        <td>GHS {Number(o.amount).toFixed(2)}</td>
                                        <td><StatusBadge status={o.status} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="empty-text">No orders yet</p>
                    )}
                </div>

                <div className="card">
                    <h3 className="card-title">Recent Users</h3>
                    {stats.recentUsers.length > 0 ? (
                        <table className="admin-table">
                            <thead>
                                <tr><th>Username</th><th>Email</th><th>Role</th><th>Joined</th></tr>
                            </thead>
                            <tbody>
                                {stats.recentUsers.map(u => (
                                    <tr key={u.id}>
                                        <td>{u.username}</td>
                                        <td>{u.email}</td>
                                        <td><StatusBadge status={u.role} /></td>
                                        <td>{new Date(u.created_at).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="empty-text">No users yet</p>
                    )}
                </div>
            </div>
        </div>
    );
}
