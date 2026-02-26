import { FaStar, FaRegStar } from 'react-icons/fa';

export default function StarRating({ rating, onRate, size = 16 }) {
    return (
        <div style={{ display: 'flex', gap: 2 }}>
            {[1, 2, 3, 4, 5].map(star => (
                <span
                    key={star}
                    onClick={() => onRate && onRate(star)}
                    style={{ cursor: onRate ? 'pointer' : 'default', color: '#f59e0b', fontSize: size }}
                >
                    {star <= rating ? <FaStar /> : <FaRegStar />}
                </span>
            ))}
        </div>
    );
}
