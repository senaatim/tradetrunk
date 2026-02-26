import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="container" style={{ textAlign: 'center', padding: '100px 20px' }}>
            <h1 style={{ fontSize: 72, color: 'var(--gray-300)', marginBottom: 16 }}>404</h1>
            <h2 style={{ marginBottom: 8 }}>Page Not Found</h2>
            <p style={{ color: 'var(--gray-500)', marginBottom: 24 }}>The page you're looking for doesn't exist.</p>
            <Link to="/" className="btn btn-primary">Go Home</Link>
        </div>
    );
}
