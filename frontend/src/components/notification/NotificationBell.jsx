import { useState, useEffect, useRef } from 'react';
import { FaBell } from 'react-icons/fa';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../../services/notificationService';

export default function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [open, setOpen] = useState(false);
    const ref = useRef();

    const fetchNotifications = async () => {
        try {
            const res = await getNotifications();
            setNotifications(res.data.notifications);
            setUnreadCount(res.data.unreadCount);
        } catch { /* ignore */ }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleMarkRead = async (id) => {
        await markNotificationRead(id);
        fetchNotifications();
    };

    const handleMarkAllRead = async () => {
        await markAllNotificationsRead();
        fetchNotifications();
    };

    return (
        <div ref={ref} style={{ position: 'relative' }}>
            <button onClick={() => setOpen(!open)} className="navbar-icon" title="Notifications" style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative' }}>
                <FaBell />
                {unreadCount > 0 && (
                    <span style={{
                        position: 'absolute', top: 0, right: 0, background: 'var(--danger)', color: 'white',
                        borderRadius: '50%', width: 16, height: 16, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div style={{
                    position: 'absolute', right: 0, top: '100%', marginTop: 8, width: 320, background: 'white',
                    borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)', zIndex: 50, maxHeight: 400, overflowY: 'auto'
                }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: 14 }}>Notifications</strong>
                        {unreadCount > 0 && (
                            <button onClick={handleMarkAllRead} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: 12 }}>
                                Mark all read
                            </button>
                        )}
                    </div>
                    {notifications.length === 0 ? (
                        <p style={{ padding: 20, textAlign: 'center', color: 'var(--gray-400)', fontSize: 14 }}>No notifications</p>
                    ) : (
                        notifications.slice(0, 10).map(n => (
                            <div
                                key={n.id}
                                onClick={() => !n.is_read && handleMarkRead(n.id)}
                                style={{
                                    padding: '10px 16px', borderBottom: '1px solid var(--gray-100)', cursor: 'pointer',
                                    background: n.is_read ? 'white' : 'var(--primary-light)'
                                }}
                            >
                                <p style={{ fontSize: 13, fontWeight: n.is_read ? 400 : 600 }}>{n.title}</p>
                                {n.content && <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>{n.content}</p>}
                                <p style={{ fontSize: 11, color: 'var(--gray-400)', marginTop: 4 }}>
                                    {new Date(n.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
