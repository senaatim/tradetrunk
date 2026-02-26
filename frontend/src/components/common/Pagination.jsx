export default function Pagination({ page, pages, onPageChange }) {
    if (pages <= 1) return null;

    return (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 30 }}>
            <button
                className="btn btn-outline btn-sm"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
            >
                Previous
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button
                    key={p}
                    className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => onPageChange(p)}
                >
                    {p}
                </button>
            ))}
            <button
                className="btn btn-outline btn-sm"
                disabled={page >= pages}
                onClick={() => onPageChange(page + 1)}
            >
                Next
            </button>
        </div>
    );
}
