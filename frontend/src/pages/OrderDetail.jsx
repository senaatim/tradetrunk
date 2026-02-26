import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getOrder, updateOrderStatus } from '../services/orderService';
import { createReview } from '../services/reviewService';
import StarRating from '../components/common/StarRating';
import useAuth from '../hooks/useAuth';

const API_URL = 'http://localhost:5000';
const STATUS_STEPS = ['pending', 'paid', 'shipped', 'delivered'];

export default function OrderDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const [order, setOrder] = useState(null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchOrder = () => {
        getOrder(id).then(res => { setOrder(res.data.order); setLoading(false); });
    };

    useEffect(() => { fetchOrder(); }, [id]);

    const handleStatusUpdate = async (status) => {
        try {
            await updateOrderStatus(id, status);
            toast.success(`Order marked as ${status}`);
            fetchOrder();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update');
        }
    };

    const handleReview = async () => {
        if (rating === 0) return toast.error('Please select a rating');
        try {
            await createReview({ order_id: order.id, rating, comment });
            toast.success('Review submitted!');
            setRating(0);
            setComment('');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit review');
        }
    };

    if (loading) return <div className="loading" style={{ padding: 60 }}></div>;
    if (!order) return <div className="container" style={{ padding: 60, textAlign: 'center' }}><h2>Order not found</h2></div>;

    const isBuyer = user.id === order.buyer_id;
    const isSeller = user.id === order.seller_id;
    const currentStep = STATUS_STEPS.indexOf(order.status);

    return (
        <div className="container" style={{ maxWidth: 700, padding: '30px 20px' }}>
            <h1 style={{ fontSize: 24, marginBottom: 24 }}>Order #{order.id}</h1>

            {/* Status timeline */}
            <div className="card" style={{ padding: 24, marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                    <div style={{
                        position: 'absolute', top: 14, left: '10%', right: '10%', height: 3,
                        background: 'var(--gray-200)', zIndex: 0
                    }}></div>
                    {STATUS_STEPS.map((step, i) => (
                        <div key={step} style={{ textAlign: 'center', zIndex: 1, flex: 1 }}>
                            <div style={{
                                width: 30, height: 30, borderRadius: '50%', margin: '0 auto 8px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600,
                                background: i <= currentStep ? 'var(--primary)' : 'var(--gray-200)',
                                color: i <= currentStep ? 'white' : 'var(--gray-400)'
                            }}>
                                {i + 1}
                            </div>
                            <span style={{ fontSize: 12, textTransform: 'capitalize', color: i <= currentStep ? 'var(--primary)' : 'var(--gray-400)' }}>
                                {step}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Order details */}
            <div className="card" style={{ padding: 20, marginBottom: 24, display: 'flex', gap: 16 }}>
                <img
                    src={order.product_image ? `${API_URL}${order.product_image}` : 'https://placehold.co/100x100'}
                    alt="" style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8 }}
                />
                <div style={{ flex: 1 }}>
                    <h3>{order.product_title}</h3>
                    <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>
                        {isBuyer ? `Seller: ${order.seller_name}` : `Buyer: ${order.buyer_name}`}
                    </p>
                    <p style={{ fontSize: 20, fontWeight: 700, color: 'var(--primary)', marginTop: 8 }}>
                        GHS {parseFloat(order.amount).toFixed(2)}
                    </p>
                </div>
                <span className={`badge badge-${order.status}`} style={{ alignSelf: 'flex-start' }}>{order.status}</span>
            </div>

            {/* Actions */}
            {isSeller && order.status === 'paid' && (
                <button onClick={() => handleStatusUpdate('shipped')} className="btn btn-primary btn-lg" style={{ width: '100%', marginBottom: 16 }}>
                    Mark as Shipped
                </button>
            )}
            {isBuyer && order.status === 'shipped' && (
                <button onClick={() => handleStatusUpdate('delivered')} className="btn btn-primary btn-lg" style={{ width: '100%', marginBottom: 16 }}>
                    Confirm Delivery
                </button>
            )}

            {/* Review form */}
            {isBuyer && order.status === 'delivered' && (
                <div className="card" style={{ padding: 20, marginTop: 16 }}>
                    <h3 style={{ marginBottom: 12 }}>Leave a Review</h3>
                    <div style={{ marginBottom: 12 }}>
                        <StarRating rating={rating} onRate={setRating} size={24} />
                    </div>
                    <div className="form-group">
                        <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Write your review..." />
                    </div>
                    <button onClick={handleReview} className="btn btn-primary">Submit Review</button>
                </div>
            )}
        </div>
    );
}
