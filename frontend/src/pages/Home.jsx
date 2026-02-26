import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import { getProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';
import ProductGrid from '../components/product/ProductGrid';

const CATEGORY_ICONS = {
    laptop: '💻', shirt: '👕', home: '🏠', car: '🚗', football: '⚽',
    book: '📚', gamepad: '🎮', heart: '💝', briefcase: '💼', box: '📦'
};

export default function Home() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            getProducts({ limit: 8 }),
            getCategories()
        ]).then(([prodRes, catRes]) => {
            setProducts(prodRes.data.products);
            setCategories(catRes.data.categories);
        }).finally(() => setLoading(false));
    }, []);

    return (
        <div>
            {/* Hero */}
            <section className="home-hero">
                <div className="container">
                    <h1 className="home-hero-title">Buy & Sell Second-Hand Items</h1>
                    <p className="home-hero-subtitle">
                        Trade Trunk is your trusted P2P marketplace. Find great deals or sell what you no longer need.
                    </p>
                    <div className="home-hero-actions">
                        <Link to="/browse" className="btn btn-lg" style={{ background: 'white', color: 'var(--primary)' }}>
                            Browse Items
                        </Link>
                        <Link to="/sell" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>
                            Start Selling
                        </Link>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="container" style={{ padding: '40px 16px' }}>
                <h2 style={{ marginBottom: 20, fontSize: 22 }}>Browse Categories</h2>
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))' }}>
                    {categories.map(cat => (
                        <Link key={cat.id} to={`/browse?category=${cat.id}`} className="card" style={{ padding: '16px 8px', textAlign: 'center', transition: 'transform 0.2s' }}>
                            <div style={{ fontSize: 28, marginBottom: 6 }}>{CATEGORY_ICONS[cat.icon] || '📦'}</div>
                            <div style={{ fontSize: 13, fontWeight: 500 }}>{cat.name}</div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Latest Listings */}
            <section className="container" style={{ padding: '0 16px 50px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h2 style={{ fontSize: 22 }}>Latest Listings</h2>
                    <Link to="/browse" style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                        View all <FaArrowRight size={12} />
                    </Link>
                </div>
                {loading ? <div className="loading"></div> : <ProductGrid products={products} />}
            </section>

            <style>{`
                .home-hero {
                    background: linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%);
                    color: white;
                    padding: 80px 0;
                    text-align: center;
                }
                .home-hero-title { font-size: 42px; font-weight: 800; margin-bottom: 16px; }
                .home-hero-subtitle { font-size: 18px; opacity: 0.9; max-width: 500px; margin: 0 auto 30px; }
                .home-hero-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
                @media (max-width: 768px) {
                    .home-hero { padding: 50px 0; }
                    .home-hero-title { font-size: 28px; }
                    .home-hero-subtitle { font-size: 15px; padding: 0 16px; }
                }
                @media (max-width: 480px) {
                    .home-hero-title { font-size: 24px; }
                    .home-hero-actions { flex-direction: column; align-items: center; }
                }
            `}</style>
        </div>
    );
}
