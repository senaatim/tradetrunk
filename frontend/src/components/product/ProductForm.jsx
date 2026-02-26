import { useState, useEffect } from 'react';
import { getCategories } from '../../services/categoryService';

export default function ProductForm({ initialData, onSubmit, loading }) {
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({
        title: '', description: '', price: '', category_id: '', condition_type: 'good', location: '',
        ...initialData
    });
    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);

    useEffect(() => {
        getCategories().then(res => setCategories(res.data.categories));
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleImages = (e) => {
        const files = Array.from(e.target.files);
        setImages(files);
        setPreviews(files.map(f => URL.createObjectURL(f)));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.keys(form).forEach(key => {
            if (form[key]) formData.append(key, form[key]);
        });
        images.forEach(img => formData.append('images', img));
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="form-group">
                <label>Title *</label>
                <input name="title" value={form.title} onChange={handleChange} required placeholder="What are you selling?" />
            </div>

            <div className="form-group">
                <label>Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange} required placeholder="Describe your item in detail..." />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                <div className="form-group">
                    <label>Price (GHS) *</label>
                    <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} required placeholder="0.00" />
                </div>

                <div className="form-group">
                    <label>Category</label>
                    <select name="category_id" value={form.category_id} onChange={handleChange}>
                        <option value="">Select category</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                <div className="form-group">
                    <label>Condition</label>
                    <select name="condition_type" value={form.condition_type} onChange={handleChange}>
                        <option value="new">New</option>
                        <option value="like_new">Like New</option>
                        <option value="good">Good</option>
                        <option value="fair">Fair</option>
                        <option value="poor">Poor</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Location</label>
                    <input name="location" value={form.location} onChange={handleChange} placeholder="e.g. Accra, Ghana" />
                </div>
            </div>

            <div className="form-group">
                <label>Images (up to 5)</label>
                <input type="file" accept="image/*" multiple onChange={handleImages} />
                {previews.length > 0 && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                        {previews.map((src, i) => (
                            <img key={i} src={src} alt="" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 6 }} />
                        ))}
                    </div>
                )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Saving...' : (initialData ? 'Update Listing' : 'Create Listing')}
            </button>
        </form>
    );
}
