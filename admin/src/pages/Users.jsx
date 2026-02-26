import { useState, useEffect } from 'react';
import { FaSearch, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getUsers, updateUserRole, deleteUser } from '../services/adminService';
import StatusBadge from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import Modal from '../components/common/Modal';

export default function Users() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [deleteModal, setDeleteModal] = useState(null);

    const fetchUsers = () => {
        setLoading(true);
        getUsers({ search, role: roleFilter, page })
            .then(res => {
                setUsers(res.data.users);
                setPages(res.data.pages);
                setTotal(res.data.total);
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchUsers(); }, [search, roleFilter, page]);

    const handleRoleChange = async (userId, newRole) => {
        try {
            await updateUserRole(userId, newRole);
            toast.success(`Role updated to ${newRole}`);
            fetchUsers();
        } catch {
            toast.error('Failed to update role');
        }
    };

    const handleDelete = async () => {
        if (!deleteModal) return;
        try {
            await deleteUser(deleteModal.id);
            toast.success('User deleted');
            setDeleteModal(null);
            fetchUsers();
        } catch {
            toast.error('Failed to delete user');
        }
    };

    return (
        <div>
            <h1 className="page-title">Users ({total})</h1>

            <div className="filters-bar">
                <div className="search-input">
                    <FaSearch className="search-icon" />
                    <input placeholder="Search users..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
                </div>
                <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }}>
                    <option value="">All Roles</option>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                </select>
            </div>

            <div className="card">
                {loading ? <p className="admin-loading">Loading...</p> : (
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Username</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Joined</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.length === 0 ? (
                                    <tr><td colSpan={6} className="empty-text">No users found</td></tr>
                                ) : users.map(u => (
                                    <tr key={u.id}>
                                        <td><strong>{u.username}</strong></td>
                                        <td>{u.first_name} {u.last_name}</td>
                                        <td>{u.email}</td>
                                        <td>
                                            <select value={u.role} onChange={e => handleRoleChange(u.id, e.target.value)} className="role-select">
                                                <option value="user">User</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </td>
                                        <td>{new Date(u.created_at).toLocaleDateString()}</td>
                                        <td>
                                            <button className="btn-icon btn-danger-icon" onClick={() => setDeleteModal(u)} title="Delete user">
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
                title="Delete User"
                onClose={() => setDeleteModal(null)}
                onConfirm={handleDelete}
                confirmText="Delete"
                danger
            >
                <p>Are you sure you want to delete <strong>{deleteModal?.username}</strong>? This action cannot be undone.</p>
            </Modal>
        </div>
    );
}
