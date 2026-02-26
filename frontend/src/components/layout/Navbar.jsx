import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaHeart, FaEnvelope, FaShoppingBag, FaSignOutAlt, FaUser, FaBars, FaTimes } from 'react-icons/fa';
import useAuth from '../../hooks/useAuth';
import SearchBar from '../common/SearchBar';
import NotificationBell from '../notification/NotificationBell';
import './Navbar.css';

export default function Navbar() {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className="navbar">
            <div className="container navbar-inner">
                <Link to="/" className="navbar-logo">Trade Trunk</Link>

                <div className="navbar-search">
                    <SearchBar />
                </div>

                <button className="navbar-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                    {menuOpen ? <FaTimes /> : <FaBars />}
                </button>

                <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
                    {user ? (
                        <>
                            <Link to="/sell" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
                                <FaPlus /> Sell
                            </Link>
                            <Link to="/messages" className="navbar-icon" title="Messages" onClick={() => setMenuOpen(false)}>
                                <FaEnvelope /><span className="navbar-label">Messages</span>
                            </Link>
                            <Link to="/wishlist" className="navbar-icon" title="Wishlist" onClick={() => setMenuOpen(false)}>
                                <FaHeart /><span className="navbar-label">Wishlist</span>
                            </Link>
                            <Link to="/orders" className="navbar-icon" title="Orders" onClick={() => setMenuOpen(false)}>
                                <FaShoppingBag /><span className="navbar-label">Orders</span>
                            </Link>
                            <NotificationBell />
                            <Link to="/profile" className="navbar-icon" title="Profile" onClick={() => setMenuOpen(false)}>
                                <FaUser /><span className="navbar-label">Profile</span>
                            </Link>
                            <button onClick={() => { logout(); setMenuOpen(false); }} className="navbar-icon" title="Logout" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <FaSignOutAlt /><span className="navbar-label">Logout</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-outline btn-sm" onClick={() => setMenuOpen(false)}>Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Sign Up</Link>
                        </>
                    )}
                </div>
            </div>

            {/* Mobile search - shown below navbar on small screens */}
            <div className="navbar-search-mobile">
                <div className="container">
                    <SearchBar />
                </div>
            </div>
        </nav>
    );
}
