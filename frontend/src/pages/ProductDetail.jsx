import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FaEnvelope, FaHeart, FaRegHeart, FaMapMarkerAlt, FaEye, FaEdit, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getProduct, deleteProduct } from '../services/productService';
import { createOrder } from '../services/orderService';
import { initializePayment } from '../services/paymentService';
import { addToWishlist, removeFromWishlist } from '../services/wishlistService';
import { sendMessage } from '../services/messageService';
import { getProductReviews } from '../services/reviewService';
import ImageGallery from '../components/product/ImageGallery';
import StarRating from '../components/common/StarRating';
import useAuth from '../hooks/useAuth';

export default function ProductDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [wishlisted, setWishlisted] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [buying, setBuying] = useState(false);

    useEffect(() => {
        Promise.all([
            getProduct(id),
            getProductReviews(id)
        ]).then(([prodRes, revRes]) => {
            setProduct(prodRes.data.product);
            setReviews(revRes.data.reviews);
        }).finally(() => setLoading(false));
    }, [id]);

    const handleBuy = async () => {
        if (!user) return navigate('/login');
        setBuying(true);
        try {
            const orderRes = await createOrder({ product_id: product.id });
            const payRes = await initializePayment(orderRes.data.order.id);
            window.location.href = payRes.data.authorization_url;
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to process order');
            setBuying(false);
        }
    };

    const handleMessage = async () => {
        if (!user) return navigate('/login');
        if (!message.trim()) return;
        try {
            await sendMessage({ product_id: product.id, recipient_id: product.seller_id, content: message });
            toast.success('Message sent!');
            setMessage('');
        } catch (err) {
            toast.error('Failed to send message');
        }
    };

    const handleWishlist = async () => {
        if (!user) return navigate('/login');
        try {
            if (wishlisted) {
                await removeFromWishlist(product.id);
                setWishlisted(false);
            } else {
                await addToWishlist(product.id);
                setWishlisted(true);
            }
        } catch { /* ignore */ }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this listing?')) return;
        try {
            await deleteProduct(product.id);
            toast.success('Listing deleted');
            navigate('/profile');
        } catch {
            toast.error('Failed to delete');
        }
    };

    if (loading) return <div className="loading" style={{ padding: 60 }}></div>;
    if (!product) return <div className="container" style={{ padding: 60, textAlign: 'center' }}><h2>Product not found</h2></div>;

    const isOwner = user && user.id === product.seller_id;

    return (
        <div className="container" style={{ padding: '20px 16px' }}>
            <div className="product-detail-grid">
                {/* Images */}
                <ImageGallery images={product.images} />

                {/* Details */}
                <div>
                    <span className={`badge badge-${product.condition_type}`} style={{ marginBottom: 8 }}>
                        {product.condition_type?.replace('_', ' ')}
                    </span>
                    <h1 className="product-detail-title">{product.title}</h1>
                    <p className="product-detail-price">
                        GHS {parseFloat(product.price).toFixed(2)}
                    </p>

                    <div className="product-detail-meta">
                        {product.location && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FaMapMarkerAlt /> {product.location}</span>}
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FaEye /> {product.views_count} views</span>
                        {product.category_name && <span>{product.category_name}</span>}
                    </div>

                    <p style={{ lineHeight: 1.8, marginBottom: 24, whiteSpace: 'pre-wrap' }}>{product.description}</p>

                    {/* Actions */}
                    {isOwner ? (
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                            <Link to={`/products/${product.id}/edit`} className="btn btn-primary"><FaEdit /> Edit Listing</Link>
                            <button onClick={handleDelete} className="btn btn-danger"><FaTrash /> Delete</button>
                        </div>
                    ) : (
                        <div>
                            {product.status === 'active' && (
                                <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                                    <button onClick={handleBuy} className="btn btn-primary btn-lg" disabled={buying} style={{ flex: 1 }}>
                                        {buying ? 'Processing...' : 'Buy Now'}
                                    </button>
                                    <button onClick={handleWishlist} className="btn btn-outline btn-lg">
                                        {wishlisted ? <FaHeart color="var(--danger)" /> : <FaRegHeart />}
                                    </button>
                                </div>
                            )}

                            {/* Message seller */}
                            {user && (
                                <div style={{ marginTop: 16 }}>
                                    <h3 style={{ fontSize: 15, marginBottom: 8 }}>Message Seller</h3>
                                    <div className="product-detail-message">
                                        <input
                                            value={message}
                                            onChange={e => setMessage(e.target.value)}
                                            placeholder={`Ask ${product.seller_name} about this item...`}
                                            style={{ flex: 1, padding: '10px 14px', border: '1px solid var(--gray-300)', borderRadius: 'var(--radius)', fontSize: 16 }}
                                        />
                                        <button onClick={handleMessage} className="btn btn-primary"><FaEnvelope /> Send</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Seller info */}
                    <div className="card" style={{ padding: 16, marginTop: 24 }}>
                        <Link to={`/seller/${product.seller_id}`} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{
                                width: 44, height: 44, borderRadius: '50%', background: 'var(--primary-light)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, color: 'var(--primary)', flexShrink: 0
                            }}>
                                {product.seller_name?.[0]?.toUpperCase()}
                            </div>
                            <div>
                                <div style={{ fontWeight: 600 }}>{product.seller_name}</div>
                                <div style={{ fontSize: 13, color: 'var(--gray-500)' }}>{product.seller_location || 'Location not set'}</div>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Reviews */}
            {reviews.length > 0 && (
                <div style={{ marginTop: 40 }}>
                    <h2 style={{ fontSize: 20, marginBottom: 16 }}>Reviews</h2>
                    {reviews.map(r => (
                        <div key={r.id} className="card" style={{ padding: 16, marginBottom: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <div style={{ fontWeight: 600 }}>{r.reviewer_name}</div>
                                <StarRating rating={r.rating} />
                            </div>
                            {r.comment && <p style={{ color: 'var(--gray-600)', fontSize: 14 }}>{r.comment}</p>}
                        </div>
                    ))}
                </div>
            )}

            <style>{`
                .product-detail-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 40px;
                }
                .product-detail-title { font-size: 28px; margin-bottom: 8px; }
                .product-detail-price { font-size: 30px; font-weight: 700; color: var(--primary); margin-bottom: 16px; }
                .product-detail-meta { display: flex; gap: 16px; font-size: 14px; color: var(--gray-500); margin-bottom: 20px; flex-wrap: wrap; }
                .product-detail-message { display: flex; gap: 8px; }
                @media (max-width: 768px) {
                    .product-detail-grid {
                        grid-template-columns: 1fr;
                        gap: 20px;
                    }
                    .product-detail-title { font-size: 22px; }
                    .product-detail-price { font-size: 24px; }
                    .product-detail-message {
                        flex-direction: column;
                    }
                }
            `}</style>
        </div>
    );
}
