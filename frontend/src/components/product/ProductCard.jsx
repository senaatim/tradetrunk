import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaMapMarkerAlt } from 'react-icons/fa';

const API_URL = 'http://localhost:5000';

export default function ProductCard({ product, wishlisted, onToggleWishlist }) {
    const imageUrl = product.primary_image
        ? `${API_URL}${product.primary_image}`
        : 'https://placehold.co/300x200?text=No+Image';

    return (
        <div className="card" style={{ transition: 'transform 0.2s', cursor: 'pointer' }}>
            <Link to={`/products/${product.id}`}>
                <div style={{ position: 'relative', paddingTop: '66%', overflow: 'hidden' }}>
                    <img
                        src={imageUrl}
                        alt={product.title}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span className={`badge badge-${product.condition_type}`} style={{ position: 'absolute', top: 8, left: 8 }}>
                        {product.condition_type?.replace('_', ' ')}
                    </span>
                </div>
            </Link>
            <div style={{ padding: 14 }}>
                <Link to={`/products/${product.id}`}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {product.title}
                    </h3>
                </Link>
                <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)', marginBottom: 6 }}>
                    GHS {parseFloat(product.price).toFixed(2)}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, color: 'var(--gray-500)' }}>
                    <span>{product.seller_name}</span>
                    {product.location && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <FaMapMarkerAlt size={11} /> {product.location}
                        </span>
                    )}
                </div>
                {onToggleWishlist && (
                    <button
                        onClick={(e) => { e.preventDefault(); onToggleWishlist(product.id); }}
                        style={{ position: 'absolute', top: 8, right: 8, background: 'white', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'var(--shadow)' }}
                    >
                        {wishlisted ? <FaHeart color="var(--danger)" /> : <FaRegHeart color="var(--gray-400)" />}
                    </button>
                )}
            </div>
        </div>
    );
}
