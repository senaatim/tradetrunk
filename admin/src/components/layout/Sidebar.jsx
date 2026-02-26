import { NavLink } from 'react-router-dom';
import { FaTachometerAlt, FaUsers, FaBox, FaShoppingCart, FaTags, FaChartBar } from 'react-icons/fa';

const links = [
    { to: '/', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { to: '/users', icon: <FaUsers />, label: 'Users' },
    { to: '/products', icon: <FaBox />, label: 'Products' },
    { to: '/orders', icon: <FaShoppingCart />, label: 'Orders' },
    { to: '/categories', icon: <FaTags />, label: 'Categories' },
    { to: '/reports', icon: <FaChartBar />, label: 'Reports' },
];

export default function Sidebar({ open, onClose }) {
    return (
        <>
            {open && <div className="sidebar-overlay" onClick={onClose} />}
            <aside className={`sidebar ${open ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h2>Trade Trunk</h2>
                    <span>Admin Panel</span>
                </div>
                <nav className="sidebar-nav">
                    {links.map(link => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.to === '/'}
                            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                            onClick={onClose}
                        >
                            {link.icon}
                            <span>{link.label}</span>
                        </NavLink>
                    ))}
                </nav>
            </aside>
        </>
    );
}
