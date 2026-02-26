import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FaMapMarkerAlt, FaCalendarAlt } from 'react-icons/fa';
import { getUserProfile } from '../services/userService';
import { getUserProducts } from '../services/productService';
import { getUserReviews } from '../services/reviewService';
import ProductGrid from '../components/product/ProductGrid';
import StarRating from '../components/common/StarRating';

const API_URL = 'http://localhost:5000';

export default function SellerProfile() {
    const { id } = useParams();
    const [seller, setSeller] = useState(null);
    const [products, setProducts] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [tab, setTab] = useState('listings');

    useEffect(() => {
        getUserProfile(id).then(res => setSeller(res.data.user));
        getUserProducts(id).then(res => setProducts(res.data.products));
        getUserReviews(id).then(res => setReviews(res.data.reviews));
    }, [id]);

    if (!seller) return <div className="loading" style={{ padding: 60 }}></div>;

    return (
        <div className="container" style={{ padding: '20px 16px' }}>
            <div className="card" style={{ padding: '20px 16px', marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{
                        width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-light)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: 'var(--primary)',
                        overflow: 'hidden', flexShrink: 0
                    }}>
                        {seller.avatar_url
                            ? <img src={`${API_URL}${seller.avatar_url}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : seller.first_name?.[0]?.toUpperCase()
                        }
                    </div>
                    <div>
                        <h2>{seller.first_name} {seller.last_name}</h2>
                        <p style={{ color: 'var(--gray-500)', fontSize: 14 }}>@{seller.username}</p>
                        <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 13, color: 'var(--gray-500)' }}>
                            {seller.location && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FaMapMarkerAlt /> {seller.location}</span>}
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FaCalendarAlt /> Joined {new Date(seller.created_at).toLocaleDateString()}</span>
                        </div>
                    </div>
                    <div style={{ marginLeft: 'auto', textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <StarRating rating={Math.round(seller.avg_rating)} />
                            <span style={{ fontSize: 14, color: 'var(--gray-500)' }}>({seller.review_count})</span>
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 4 }}>{seller.listing_count} listings</div>
                    </div>
                </div>
                {seller.bio && <p style={{ marginTop: 16, color: 'var(--gray-600)' }}>{seller.bio}</p>}
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
                <button className={`btn ${tab === 'listings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('listings')}>Listings</button>
                <button className={`btn ${tab === 'reviews' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('reviews')}>Reviews ({reviews.length})</button>
            </div>

            {tab === 'listings' && <ProductGrid products={products} />}
            {tab === 'reviews' && (
                reviews.length > 0 ? reviews.map(r => (
                    <div key={r.id} className="card" style={{ padding: 16, marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                            <strong>{r.reviewer_name}</strong>
                            <StarRating rating={r.rating} size={14} />
                        </div>
                        {r.comment && <p style={{ fontSize: 14, color: 'var(--gray-600)' }}>{r.comment}</p>}
                        <p style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 6 }}>For: {r.product_title}</p>
                    </div>
                )) : <div className="empty-state"><h3>No reviews yet</h3></div>
            )}
        </div>
    );
}
