import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getWishlist, removeFromWishlist } from '../services/wishlistService';

const API_URL = 'http://localhost:5000';

export default function Wishlist() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchWishlist = () => {
        getWishlist().then(res => { setItems(res.data.items); setLoading(false); });
    };

    useEffect(() => { fetchWishlist(); }, []);

    const handleRemove = async (productId) => {
        try {
            await removeFromWishlist(productId);
            toast.success('Removed from wishlist');
            fetchWishlist();
        } catch {
            toast.error('Failed to remove');
        }
    };

    if (loading) return <div className="loading" style={{ padding: 60 }}></div>;

    return (
        <div className="container" style={{ padding: '30px 20px' }}>
            <h1 style={{ fontSize: 24, marginBottom: 20 }}>My Wishlist</h1>

            {items.length === 0 ? (
                <div className="empty-state">
                    <h3>Your wishlist is empty</h3>
                    <p>Save items you like and come back to them later</p>
                    <Link to="/browse" className="btn btn-primary" style={{ marginTop: 12 }}>Browse Items</Link>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {items.map(item => (
                        <div key={item.id} className="card" style={{ padding: 16, display: 'flex', gap: 16, alignItems: 'center' }}>
                            <Link to={`/products/${item.product_id}`}>
                                <img
                                    src={item.primary_image ? `${API_URL}${item.primary_image}` : 'https://placehold.co/80x80?text=No+Image'}
                                    alt="" style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 8 }}
                                />
                            </Link>
                            <div style={{ flex: 1 }}>
                                <Link to={`/products/${item.product_id}`}>
                                    <h3 style={{ fontSize: 15, marginBottom: 4 }}>{item.title}</h3>
                                </Link>
                                <p style={{ fontSize: 14, color: 'var(--gray-500)' }}>by {item.seller_name}</p>
                                <span className={`badge badge-${item.condition_type}`}>{item.condition_type?.replace('_', ' ')}</span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--primary)' }}>GHS {parseFloat(item.price).toFixed(2)}</p>
                                <span className={`badge badge-${item.status}`}>{item.status}</span>
                            </div>
                            <button onClick={() => handleRemove(item.product_id)} className="btn btn-outline btn-sm" title="Remove">
                                <FaTrash />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
