import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer style={{
            background: 'var(--gray-800)',
            color: 'var(--gray-400)',
            padding: '40px 0',
            marginTop: 60
        }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 30 }}>
                <div>
                    <h3 style={{ color: 'white', marginBottom: 8 }}>Trade Trunk</h3>
                    <p style={{ fontSize: 14 }}>Your trusted P2P marketplace for second-hand goods.</p>
                </div>
                <div style={{ display: 'flex', gap: 40 }}>
                    <div>
                        <h4 style={{ color: 'white', marginBottom: 8, fontSize: 14 }}>Browse</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14 }}>
                            <Link to="/browse" style={{ color: 'var(--gray-400)' }}>All Items</Link>
                            <Link to="/browse?category=1" style={{ color: 'var(--gray-400)' }}>Electronics</Link>
                            <Link to="/browse?category=2" style={{ color: 'var(--gray-400)' }}>Fashion</Link>
                        </div>
                    </div>
                    <div>
                        <h4 style={{ color: 'white', marginBottom: 8, fontSize: 14 }}>Account</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14 }}>
                            <Link to="/profile" style={{ color: 'var(--gray-400)' }}>Profile</Link>
                            <Link to="/orders" style={{ color: 'var(--gray-400)' }}>Orders</Link>
                            <Link to="/sell" style={{ color: 'var(--gray-400)' }}>Sell an Item</Link>
                        </div>
                    </div>
                </div>
            </div>
            <div className="container" style={{ borderTop: '1px solid var(--gray-700)', marginTop: 30, paddingTop: 20, fontSize: 13, textAlign: 'center' }}>
                &copy; {new Date().getFullYear()} Trade Trunk. All rights reserved.
            </div>
        </footer>
    );
}
