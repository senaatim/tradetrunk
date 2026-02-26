import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch } from 'react-icons/fa';

export default function SearchBar() {
    const [query, setQuery] = useState('');
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            navigate(`/browse?search=${encodeURIComponent(query.trim())}`);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{
            display: 'flex',
            flex: 1,
            maxWidth: 500,
            border: '1px solid var(--gray-300)',
            borderRadius: 'var(--radius)',
            overflow: 'hidden'
        }}>
            <input
                type="text"
                placeholder="Search for items..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{
                    flex: 1,
                    padding: '10px 14px',
                    border: 'none',
                    outline: 'none',
                    fontSize: 14
                }}
            />
            <button type="submit" style={{
                padding: '10px 16px',
                background: 'var(--primary)',
                color: 'white',
                border: 'none',
                cursor: 'pointer'
            }}>
                <FaSearch />
            </button>
        </form>
    );
}
