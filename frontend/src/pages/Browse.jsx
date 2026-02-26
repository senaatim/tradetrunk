import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaFilter, FaTimes } from 'react-icons/fa';
import { getProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';
import ProductGrid from '../components/product/ProductGrid';
import Pagination from '../components/common/Pagination';

export default function Browse() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        search: searchParams.get('search') || '',
        category_id: searchParams.get('category') || '',
        min_price: '',
        max_price: '',
        condition_type: '',
        sort: 'newest'
    });

    useEffect(() => {
        getCategories().then(res => setCategories(res.data.categories));
    }, []);

    useEffect(() => {
        setLoading(true);
        const params = { ...filters, page: searchParams.get('page') || 1 };
        Object.keys(params).forEach(k => !params[k] && delete params[k]);

        getProducts(params)
            .then(res => {
                setProducts(res.data.products);
                setPagination({ page: res.data.page, pages: res.data.pages, total: res.data.total });
            })
            .finally(() => setLoading(false));
    }, [searchParams, filters]);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setSearchParams(prev => {
            if (value) prev.set(key, value);
            else prev.delete(key);
            prev.delete('page');
            return prev;
        });
    };

    const filterContent = (
        <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 15 }}>Filters</h3>
                <button className="browse-filter-close" onClick={() => setShowFilters(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>
                    <FaTimes />
                </button>
            </div>

            <div className="form-group">
                <label>Category</label>
                <select value={filters.category_id} onChange={e => handleFilterChange('category_id', e.target.value)}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>

            <div className="form-group">
                <label>Condition</label>
                <select value={filters.condition_type} onChange={e => handleFilterChange('condition_type', e.target.value)}>
                    <option value="">Any</option>
                    <option value="new">New</option>
                    <option value="like_new">Like New</option>
                    <option value="good">Good</option>
                    <option value="fair">Fair</option>
                    <option value="poor">Poor</option>
                </select>
            </div>

            <div className="form-group">
                <label>Min Price</label>
                <input type="number" value={filters.min_price} onChange={e => handleFilterChange('min_price', e.target.value)} placeholder="0" />
            </div>

            <div className="form-group">
                <label>Max Price</label>
                <input type="number" value={filters.max_price} onChange={e => handleFilterChange('max_price', e.target.value)} placeholder="Any" />
            </div>

            <div className="form-group">
                <label>Sort By</label>
                <select value={filters.sort} onChange={e => handleFilterChange('sort', e.target.value)}>
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                </select>
            </div>
        </div>
    );

    return (
        <div className="container" style={{ padding: '20px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
                <h1 style={{ fontSize: 22 }}>
                    {filters.search ? `Results for "${filters.search}"` : 'Browse Items'}
                    <span style={{ fontSize: 14, color: 'var(--gray-500)', fontWeight: 400, marginLeft: 8 }}>
                        ({pagination.total} items)
                    </span>
                </h1>
                <button className="browse-filter-toggle" onClick={() => setShowFilters(!showFilters)}>
                    <FaFilter /> Filters
                </button>
            </div>

            <div className="browse-layout">
                {/* Sidebar Filters */}
                <aside className={`browse-sidebar ${showFilters ? 'open' : ''}`}>
                    {filterContent}
                </aside>

                {/* Overlay for mobile */}
                {showFilters && <div className="browse-overlay" onClick={() => setShowFilters(false)} />}

                {/* Products */}
                <main style={{ flex: 1, minWidth: 0 }}>
                    {loading ? <div className="loading"></div> : <ProductGrid products={products} />}
                    <Pagination
                        page={pagination.page}
                        pages={pagination.pages}
                        onPageChange={p => setSearchParams(prev => { prev.set('page', p); return prev; })}
                    />
                </main>
            </div>

            <style>{`
                .browse-layout {
                    display: flex;
                    gap: 20px;
                }
                .browse-sidebar {
                    width: 240px;
                    flex-shrink: 0;
                }
                .browse-filter-toggle {
                    display: none;
                    align-items: center;
                    gap: 6px;
                    padding: 8px 14px;
                    background: var(--primary);
                    color: white;
                    border: none;
                    border-radius: var(--radius);
                    cursor: pointer;
                    font-size: 14px;
                }
                .browse-filter-close {
                    display: none;
                }
                .browse-overlay {
                    display: none;
                }
                @media (max-width: 768px) {
                    .browse-filter-toggle {
                        display: inline-flex;
                    }
                    .browse-filter-close {
                        display: block;
                    }
                    .browse-sidebar {
                        display: none;
                        position: fixed;
                        top: 0;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        width: 100%;
                        z-index: 200;
                        padding: 20px;
                        background: white;
                        overflow-y: auto;
                    }
                    .browse-sidebar.open {
                        display: block;
                    }
                    .browse-overlay {
                        display: block;
                        position: fixed;
                        top: 0;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        background: rgba(0,0,0,0.4);
                        z-index: 199;
                    }
                }
            `}</style>
        </div>
    );
}
