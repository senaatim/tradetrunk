import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createProduct } from '../services/productService';
import ProductForm from '../components/product/ProductForm';

export default function CreateListing() {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (formData) => {
        setLoading(true);
        try {
            const res = await createProduct(formData);
            toast.success('Listing created!');
            navigate(`/products/${res.data.product.id}`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create listing');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: 640, padding: '30px 20px' }}>
            <h1 style={{ fontSize: 24, marginBottom: 24 }}>Sell an Item</h1>
            <div className="card" style={{ padding: 28 }}>
                <ProductForm onSubmit={handleSubmit} loading={loading} />
            </div>
        </div>
    );
}
