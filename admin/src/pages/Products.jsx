import { useState, useEffect } from 'react';
import { FaSearch, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getProducts, updateProductStatus, deleteProduct } from '../services/adminService';
import StatusBadge from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import Modal from '../components/common/Modal';

const API_URL = 'http://localhost:5000';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [deleteModal, setDeleteModal] = useState(null);

    const fetchProducts = () => {
        setLoading(true);
        getProducts({ search, status: statusFilter, page })
            .then(res => {
                setProducts(res.data.products);
                setPages(res.data.pages);
                setTotal(res.data.total);
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchProducts(); }, [search, statusFilter, page]);

    const handleStatusChange = async (id, newStatus) => {
        try {
            await updateProductStatus(id, newStatus);
            toast.success(`Status updated to ${newStatus}`);
            fetchProducts();
        } catch {
            toast.error('Failed to update status');
        }
    };

    const handleDelete = async () => {
        if (!deleteModal) return;
        try {
            await deleteProduct(deleteModal.id);
            toast.success('Product deleted');
            setDeleteModal(null);
            fetchProducts();
        } catch {
            toast.error('Failed to delete product');
        }
    };

    return (
        <div>
            <h1 className="page-title">Products ({total})</h1>

            <div className="filters-bar">
                <div className="search-input">
                    <FaSearch className="search-icon" />
                    <input placeholder="Search products..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
                </div>
                <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="sold">Sold</option>
                    <option value="paused">Paused</option>
                    <option value="deleted">Deleted</option>
                </select>
            </div>

            <div className="card">
                {loading ? <p className="admin-loading">Loading...</p> : (
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Title</th>
                                    <th>Seller</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.length === 0 ? (
                                    <tr><td colSpan={7} className="empty-text">No products found</td></tr>
                                ) : products.map(p => (
                                    <tr key={p.id}>
                                        <td>
                                            {p.primary_image ? (
                                                <img src={`${API_URL}${p.primary_image}`} alt="" className="table-thumb" />
                                            ) : (
                                                <div className="table-thumb-placeholder">No img</div>
                                            )}
                                        </td>
                                        <td><strong>{p.title}</strong></td>
                                        <td>{p.seller_name}</td>
                                        <td>{p.category_name || '-'}</td>
                                        <td>GHS {Number(p.price).toFixed(2)}</td>
                                        <td>
                                            <select value={p.status} onChange={e => handleStatusChange(p.id, e.target.value)} className="status-select">
                                                <option value="active">Active</option>
                                                <option value="paused">Paused</option>
                                                <option value="sold">Sold</option>
                                                <option value="deleted">Deleted</option>
                                            </select>
                                        </td>
                                        <td>
                                            <button className="btn-icon btn-danger-icon" onClick={() => setDeleteModal(p)} title="Delete product">
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination page={page} pages={pages} onPageChange={setPage} />
            </div>

            <Modal
                open={!!deleteModal}
                title="Delete Product"
                onClose={() => setDeleteModal(null)}
                onConfirm={handleDelete}
                confirmText="Delete"
                danger
            >
                <p>Are you sure you want to delete <strong>{deleteModal?.title}</strong>?</p>
            </Modal>
        </div>
    );
}
