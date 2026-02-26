import ProductCard from './ProductCard';

export default function ProductGrid({ products, wishlistedIds = [], onToggleWishlist }) {
    if (!products || products.length === 0) {
        return (
            <div className="empty-state">
                <h3>No products found</h3>
                <p>Try adjusting your search or filters</p>
            </div>
        );
    }

    return (
        <div className="grid grid-4">
            {products.map(product => (
                <ProductCard
                    key={product.id}
                    product={product}
                    wishlisted={wishlistedIds.includes(product.id)}
                    onToggleWishlist={onToggleWishlist}
                />
            ))}
        </div>
    );
}
