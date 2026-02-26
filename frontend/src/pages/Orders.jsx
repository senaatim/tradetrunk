import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../services/orderService';

const API_URL = 'http://localhost:5000';

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [tab, setTab] = useState('buyer');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        getOrders(tab).then(res => {
            setOrders(res.data.orders);
        }).finally(() => setLoading(false));
    }, [tab]);

    return (
        <div className="container" style={{ padding: '30px 20px' }}>
            <h1 style={{ fontSize: 24, marginBottom: 20 }}>My Orders</h1>

            <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
                <button className={`btn ${tab === 'buyer' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('buyer')}>Purchases</button>
                <button className={`btn ${tab === 'seller' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('seller')}>Sales</button>
            </div>

            {loading ? <div className="loading"></div> : (
                orders.length === 0 ? (
                    <div className="empty-state">
                        <h3>No {tab === 'buyer' ? 'purchases' : 'sales'} yet</h3>
                        <p>{tab === 'buyer' ? 'Items you buy will appear here' : 'Items you sell will appear here'}</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {orders.map(order => (
                            <Link to={`/orders/${order.id}`} key={order.id} className="card" style={{ padding: 16, display: 'flex', gap: 16, alignItems: 'center' }}>
                                <img
                                    src={order.product_image ? `${API_URL}${order.product_image}` : 'https://placehold.co/80x80?text=No+Image'}
                                    alt=""
                                    style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 8 }}
                                />
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ fontSize: 15, marginBottom: 4 }}>{order.product_title}</h3>
                                    <p style={{ fontSize: 14, color: 'var(--gray-500)' }}>
                                        {tab === 'buyer' ? `Seller: ${order.seller_name}` : `Buyer: ${order.buyer_name}`}
                                    </p>
                                    <p style={{ fontSize: 12, color: 'var(--gray-400)' }}>
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--primary)' }}>GHS {parseFloat(order.amount).toFixed(2)}</p>
                                    <span className={`badge badge-${order.status}`}>{order.status}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )
            )}
        </div>
    );
}
