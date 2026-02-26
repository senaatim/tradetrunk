import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { verifyPayment } from '../services/paymentService';

export default function PaymentCallback() {
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState('verifying');
    const [orderId, setOrderId] = useState(null);

    useEffect(() => {
        const reference = searchParams.get('reference');
        if (reference) {
            verifyPayment(reference)
                .then(res => {
                    setStatus('success');
                    setOrderId(res.data.order_id);
                })
                .catch(() => setStatus('failed'));
        } else {
            setStatus('failed');
        }
    }, [searchParams]);

    return (
        <div className="container" style={{ maxWidth: 500, padding: '80px 20px', textAlign: 'center' }}>
            {status === 'verifying' && (
                <div>
                    <div className="loading"></div>
                    <h2 style={{ marginTop: 20 }}>Verifying payment...</h2>
                </div>
            )}
            {status === 'success' && (
                <div>
                    <FaCheckCircle size={64} color="var(--success)" />
                    <h2 style={{ marginTop: 16 }}>Payment Successful!</h2>
                    <p style={{ color: 'var(--gray-500)', margin: '12px 0 24px' }}>Your order has been confirmed.</p>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                        {orderId && <Link to={`/orders/${orderId}`} className="btn btn-primary">View Order</Link>}
                        <Link to="/orders" className="btn btn-outline">All Orders</Link>
                    </div>
                </div>
            )}
            {status === 'failed' && (
                <div>
                    <FaTimesCircle size={64} color="var(--danger)" />
                    <h2 style={{ marginTop: 16 }}>Payment Failed</h2>
                    <p style={{ color: 'var(--gray-500)', margin: '12px 0 24px' }}>Something went wrong with your payment. Please try again.</p>
                    <Link to="/browse" className="btn btn-primary">Back to Browse</Link>
                </div>
            )}
        </div>
    );
}
