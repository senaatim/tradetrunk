import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getOrders, updateOrderStatus } from '../services/adminService';
import StatusBadge from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';

const STATUSES = ['', 'pending', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded'];

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);

    const fetchOrders = () => {
        setLoading(true);
        getOrders({ status: statusFilter, page })
            .then(res => {
                setOrders(res.data.orders);
                setPages(res.data.pages);
                setTotal(res.data.total);
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchOrders(); }, [statusFilter, page]);

    const handleStatusChange = async (id, newStatus) => {
        try {
            await updateOrderStatus(id, newStatus);
            toast.success(`Order status updated to ${newStatus}`);
            fetchOrders();
        } catch {
            toast.error('Failed to update order status');
        }
    };

    return (
        <div>
            <h1 className="page-title">Orders ({total})</h1>

            <div className="status-tabs">
                {STATUSES.map(s => (
                    <button
                        key={s}
                        className={`tab ${statusFilter === s ? 'active' : ''}`}
                        onClick={() => { setStatusFilter(s); setPage(1); }}
                    >
                        {s || 'All'}
                    </button>
                ))}
            </div>

            <div className="card">
                {loading ? <p className="admin-loading">Loading...</p> : (
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Product</th>
                                    <th>Buyer</th>
                                    <th>Seller</th>
                                    <th>Amount</th>
                                    <th>Fee</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.length === 0 ? (
                                    <tr><td colSpan={9} className="empty-text">No orders found</td></tr>
                                ) : orders.map(o => (
                                    <tr key={o.id}>
                                        <td>#{o.id}</td>
                                        <td>{o.product_title}</td>
                                        <td>{o.buyer_name}</td>
                                        <td>{o.seller_name}</td>
                                        <td>GHS {Number(o.amount).toFixed(2)}</td>
                                        <td>GHS {Number(o.platform_fee).toFixed(2)}</td>
                                        <td><StatusBadge status={o.status} /></td>
                                        <td>{new Date(o.created_at).toLocaleDateString()}</td>
                                        <td>
                                            <select value={o.status} onChange={e => handleStatusChange(o.id, e.target.value)} className="status-select">
                                                <option value="pending">Pending</option>
                                                <option value="paid">Paid</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                                <option value="cancelled">Cancelled</option>
                                                <option value="refunded">Refunded</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination page={page} pages={pages} onPageChange={setPage} />
            </div>
        </div>
    );
}
