import { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../services/adminService';
import Modal from '../components/common/Modal';

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ name: '', icon: '' });
    const [editingId, setEditingId] = useState(null);
    const [deleteModal, setDeleteModal] = useState(null);

    const fetchCategories = () => {
        setLoading(true);
        getCategories()
            .then(res => setCategories(res.data.categories))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchCategories(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        try {
            if (editingId) {
                await updateCategory(editingId, form);
                toast.success('Category updated');
            } else {
                await createCategory(form);
                toast.success('Category created');
            }
            setForm({ name: '', icon: '' });
            setEditingId(null);
            fetchCategories();
        } catch {
            toast.error('Failed to save category');
        }
    };

    const handleEdit = (cat) => {
        setEditingId(cat.id);
        setForm({ name: cat.name, icon: cat.icon || '' });
    };

    const handleDelete = async () => {
        if (!deleteModal) return;
        try {
            await deleteCategory(deleteModal.id);
            toast.success('Category deleted');
            setDeleteModal(null);
            fetchCategories();
        } catch {
            toast.error('Failed to delete category');
        }
    };

    const handleCancel = () => {
        setEditingId(null);
        setForm({ name: '', icon: '' });
    };

    return (
        <div>
            <h1 className="page-title">Categories</h1>

            <div className="card" style={{ marginBottom: 24 }}>
                <h3 className="card-title">{editingId ? 'Edit Category' : 'Add Category'}</h3>
                <form onSubmit={handleSubmit} className="category-form">
                    <div className="form-group">
                        <label>Name *</label>
                        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Category name" />
                    </div>
                    <div className="form-group">
                        <label>Icon (emoji or text)</label>
                        <input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} placeholder="e.g. electronics" />
                    </div>
                    <div className="category-form-actions">
                        <button type="submit" className="btn btn-primary">
                            {editingId ? 'Update' : <><FaPlus /> Add</>}
                        </button>
                        {editingId && <button type="button" className="btn btn-secondary" onClick={handleCancel}>Cancel</button>}
                    </div>
                </form>
            </div>

            <div className="card">
                {loading ? <p className="admin-loading">Loading...</p> : (
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Slug</th>
                                    <th>Icon</th>
                                    <th>Products</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categories.length === 0 ? (
                                    <tr><td colSpan={6} className="empty-text">No categories</td></tr>
                                ) : categories.map(c => (
                                    <tr key={c.id}>
                                        <td>{c.id}</td>
                                        <td><strong>{c.name}</strong></td>
                                        <td>{c.slug}</td>
                                        <td>{c.icon || '-'}</td>
                                        <td>{c.product_count}</td>
                                        <td>
                                            <div className="action-buttons">
                                                <button className="btn-icon" onClick={() => handleEdit(c)} title="Edit"><FaEdit /></button>
                                                <button className="btn-icon btn-danger-icon" onClick={() => setDeleteModal(c)} title="Delete"><FaTrash /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <Modal
                open={!!deleteModal}
                title="Delete Category"
                onClose={() => setDeleteModal(null)}
                onConfirm={handleDelete}
                confirmText="Delete"
                danger
            >
                <p>Delete <strong>{deleteModal?.name}</strong>? Products in this category will become uncategorized.</p>
            </Modal>
        </div>
    );
}
