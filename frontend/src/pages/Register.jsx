import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuth from '../hooks/useAuth';

export default function Register() {
    const [form, setForm] = useState({
        username: '', email: '', password: '', first_name: '', last_name: '', phone: ''
    });
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await register(form);
            toast.success('Account created! Welcome to Trade Trunk');
            navigate('/');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: 480, padding: '40px 20px' }}>
            <div className="card" style={{ padding: 32 }}>
                <h1 style={{ fontSize: 24, marginBottom: 8 }}>Create account</h1>
                <p style={{ color: 'var(--gray-500)', marginBottom: 24, fontSize: 14 }}>Join Trade Trunk and start trading</p>

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div className="form-group">
                            <label>First Name *</label>
                            <input name="first_name" value={form.first_name} onChange={handleChange} required placeholder="John" />
                        </div>
                        <div className="form-group">
                            <label>Last Name *</label>
                            <input name="last_name" value={form.last_name} onChange={handleChange} required placeholder="Doe" />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Username *</label>
                        <input name="username" value={form.username} onChange={handleChange} required placeholder="johndoe" />
                    </div>
                    <div className="form-group">
                        <label>Email *</label>
                        <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" />
                    </div>
                    <div className="form-group">
                        <label>Phone</label>
                        <input name="phone" value={form.phone} onChange={handleChange} placeholder="+233..." />
                    </div>
                    <div className="form-group">
                        <label>Password *</label>
                        <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} placeholder="Min 6 characters" />
                    </div>
                    <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%' }}>
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--gray-500)' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 500 }}>Sign in</Link>
                </p>
            </div>
        </div>
    );
}
