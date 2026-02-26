const COLORS = {
    active: '#10b981', sold: '#6366f1', paused: '#f59e0b', deleted: '#ef4444',
    pending: '#f59e0b', paid: '#3b82f6', shipped: '#8b5cf6', delivered: '#10b981',
    cancelled: '#ef4444', refunded: '#6b7280',
    admin: '#8b5cf6', user: '#3b82f6'
};

export default function StatusBadge({ status }) {
    const bg = COLORS[status] || '#6b7280';
    return (
        <span style={{
            display: 'inline-block', padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600,
            background: bg + '20', color: bg, textTransform: 'capitalize'
        }}>
            {status}
        </span>
    );
}
