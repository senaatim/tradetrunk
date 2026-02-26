export default function StatCard({ title, value, icon, color = '#3b82f6' }) {
    return (
        <div className="stat-card" style={{ borderLeft: `4px solid ${color}` }}>
            <div className="stat-card-icon" style={{ color }}>{icon}</div>
            <div>
                <p className="stat-card-title">{title}</p>
                <h3 className="stat-card-value">{value}</h3>
            </div>
        </div>
    );
}
