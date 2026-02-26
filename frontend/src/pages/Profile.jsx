import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaCamera } from 'react-icons/fa';
import useAuth from '../hooks/useAuth';
import { updateProfile, uploadAvatar } from '../services/userService';
import { getUserProducts } from '../services/productService';
import ProductGrid from '../components/product/ProductGrid';

const API_URL = 'http://localhost:5000';

export default function Profile() {
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({});
    const [tab, setTab] = useState('listings');

    useEffect(() => {
        if (user) {
            setForm({ first_name: user.first_name, last_name: user.last_name, phone: user.phone || '', bio: user.bio || '', location: user.location || '' });
            getUserProducts(user.id).then(res => setProducts(res.data.products));
        }
    }, [user]);

    const handleSave = async () => {
        try {
            await updateProfile(form);
            toast.success('Profile updated');
            setEditing(false);
        } catch {
            toast.error('Failed to update profile');
        }
    };

    const handleAvatar = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const fd = new FormData();
        fd.append('avatar', file);
        try {
            await uploadAvatar(fd);
            toast.success('Avatar updated');
            window.location.reload();
        } catch {
            toast.error('Failed to upload avatar');
        }
    };

    if (!user) return null;

    return (
        <div className="container" style={{ padding: '20px 16px' }}>
            <div className="card" style={{ padding: '20px 16px', marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                        <div style={{
                            width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-light)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: 'var(--primary)',
                            overflow: 'hidden'
                        }}>
                            {user.avatar_url
                                ? <img src={`${API_URL}${user.avatar_url}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                : user.first_name?.[0]?.toUpperCase()
                            }
                        </div>
                        <label style={{
                            position: 'absolute', bottom: 0, right: 0, background: 'var(--primary)', color: 'white',
                            borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                        }}>
                            <FaCamera size={10} />
                            <input type="file" accept="image/*" onChange={handleAvatar} style={{ display: 'none' }} />
                        </label>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <h2 style={{ fontSize: 20 }}>{user.first_name} {user.last_name}</h2>
                        <p style={{ color: 'var(--gray-500)', fontSize: 14 }}>@{user.username}</p>
                    </div>
                    <button onClick={() => setEditing(!editing)} className="btn btn-outline btn-sm">
                        {editing ? 'Cancel' : 'Edit Profile'}
                    </button>
                </div>

                {editing && (
                    <div style={{ marginTop: 20 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <div className="form-group">
                                <label>First Name</label>
                                <input value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Last Name</label>
                                <input value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Phone</label>
                            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Location</label>
                            <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Bio</label>
                            <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} />
                        </div>
                        <button onClick={handleSave} className="btn btn-primary">Save Changes</button>
                    </div>
                )}
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
                <button className={`btn ${tab === 'listings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('listings')}>
                    My Listings ({products.length})
                </button>
            </div>

            {tab === 'listings' && (
                products.length > 0
                    ? <ProductGrid products={products} />
                    : <div className="empty-state">
                        <h3>No listings yet</h3>
                        <p>Start selling by creating your first listing</p>
                        <Link to="/sell" className="btn btn-primary" style={{ marginTop: 12 }}>Create Listing</Link>
                    </div>
            )}
        </div>
    );
}
