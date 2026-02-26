import { useState } from 'react';

const API_URL = 'http://localhost:5000';

export default function ImageGallery({ images = [] }) {
    const [activeIndex, setActiveIndex] = useState(0);

    if (images.length === 0) {
        return (
            <div style={{ background: 'var(--gray-100)', borderRadius: 'var(--radius)', height: 300, maxHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gray-400)' }}>
                No images
            </div>
        );
    }

    return (
        <div>
            <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: 12 }}>
                <img
                    src={`${API_URL}${images[activeIndex].image_url}`}
                    alt="Product"
                    style={{ width: '100%', height: 'auto', maxHeight: '50vh', objectFit: 'contain', background: 'var(--gray-100)' }}
                />
            </div>
            {images.length > 1 && (
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
                    {images.map((img, i) => (
                        <img
                            key={img.id}
                            src={`${API_URL}${img.image_url}`}
                            alt=""
                            onClick={() => setActiveIndex(i)}
                            style={{
                                width: 72, height: 72, objectFit: 'cover', borderRadius: 6, cursor: 'pointer',
                                border: i === activeIndex ? '2px solid var(--primary)' : '2px solid transparent'
                            }}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
