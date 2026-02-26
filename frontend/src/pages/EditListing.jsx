import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getProduct, updateProduct } from '../services/productService';
import ProductForm from '../components/product/ProductForm';

export default function EditListing() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        getProduct(id).then(res => setProduct(res.data.product));
    }, [id]);

    const handleSubmit = async (formData) => {
        setLoading(true);
        try {
            await updateProduct(id, formData);
            toast.success('Listing updated!');
            navigate(`/products/${id}`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update');
        } finally {
            setLoading(false);
        }
    };

    if (!product) return <div className="loading" style={{ padding: 60 }}></div>;

    return (
        <div className="container" style={{ maxWidth: 640, padding: '30px 20px' }}>
            <h1 style={{ fontSize: 24, marginBottom: 24 }}>Edit Listing</h1>
            <div className="card" style={{ padding: 28 }}>
                <ProductForm initialData={product} onSubmit={handleSubmit} loading={loading} />
            </div>
        </div>
    );
}
