import { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getReports } from '../services/adminService';

export default function Reports() {
    const [reports, setReports] = useState(null);
    const [period, setPeriod] = useState('30');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        getReports({ period })
            .then(res => setReports(res.data.reports))
            .finally(() => setLoading(false));
    }, [period]);

    if (loading) return <div className="admin-loading">Loading reports...</div>;
    if (!reports) return <div className="admin-loading">Failed to load reports</div>;

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Reports</h1>
                <select value={period} onChange={e => setPeriod(e.target.value)} className="period-select">
                    <option value="7">Last 7 days</option>
                    <option value="30">Last 30 days</option>
                    <option value="90">Last 90 days</option>
                </select>
            </div>

            <div className="dashboard-grid">
                <div className="card">
                    <h3 className="card-title">Revenue Over Time</h3>
                    {reports.revenueOverTime.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={reports.revenueOverTime}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" tickFormatter={d => new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })} />
                                <YAxis />
                                <Tooltip labelFormatter={d => new Date(d).toLocaleDateString()} />
                                <Line type="monotone" dataKey="total_sales" stroke="#3b82f6" strokeWidth={2} name="Sales" />
                                <Line type="monotone" dataKey="total_fees" stroke="#10b981" strokeWidth={2} name="Platform Fees" />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="empty-text">No revenue data for this period</p>
                    )}
                </div>

                <div className="card">
                    <h3 className="card-title">User Growth</h3>
                    {reports.userGrowth.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={reports.userGrowth}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" tickFormatter={d => new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })} />
                                <YAxis />
                                <Tooltip labelFormatter={d => new Date(d).toLocaleDateString()} />
                                <Bar dataKey="new_users" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="New Users" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="empty-text">No user data for this period</p>
                    )}
                </div>
            </div>

            <div className="dashboard-grid">
                <div className="card">
                    <h3 className="card-title">Category Breakdown</h3>
                    {reports.categoryBreakdown.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={reports.categoryBreakdown} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={100} />
                                <Tooltip />
                                <Bar dataKey="product_count" fill="#3b82f6" name="Products" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="empty-text">No category data</p>
                    )}
                </div>

                <div className="card">
                    <h3 className="card-title">Top Sellers</h3>
                    {reports.topSellers.length > 0 ? (
                        <table className="admin-table">
                            <thead>
                                <tr><th>#</th><th>Seller</th><th>Sales</th><th>Revenue</th></tr>
                            </thead>
                            <tbody>
                                {reports.topSellers.map((s, i) => (
                                    <tr key={s.id}>
                                        <td>{i + 1}</td>
                                        <td><strong>{s.username}</strong></td>
                                        <td>{s.total_sales}</td>
                                        <td>GHS {Number(s.total_revenue).toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="empty-text">No sales data yet</p>
                    )}
                </div>
            </div>
        </div>
    );
}
