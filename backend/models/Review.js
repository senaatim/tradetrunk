const db = require('../config/db');

const Review = {
    async create({ order_id, reviewer_id, reviewee_id, product_id, rating, comment }) {
        const [result] = await db.execute(
            'INSERT INTO reviews (order_id, reviewer_id, reviewee_id, product_id, rating, comment) VALUES (?, ?, ?, ?, ?, ?)',
            [order_id, reviewer_id, reviewee_id, product_id, rating, comment || null]
        );
        return result.insertId;
    },

    async findByUser(user_id) {
        const [rows] = await db.execute(`
            SELECT r.*, u.username as reviewer_name, u.avatar_url as reviewer_avatar,
                   p.title as product_title
            FROM reviews r
            JOIN users u ON u.id = r.reviewer_id
            JOIN products p ON p.id = r.product_id
            WHERE r.reviewee_id = ?
            ORDER BY r.created_at DESC
        `, [user_id]);
        return rows;
    },

    async findByProduct(product_id) {
        const [rows] = await db.execute(`
            SELECT r.*, u.username as reviewer_name, u.avatar_url as reviewer_avatar
            FROM reviews r
            JOIN users u ON u.id = r.reviewer_id
            WHERE r.product_id = ?
            ORDER BY r.created_at DESC
        `, [product_id]);
        return rows;
    },

    async getAvgRating(user_id) {
        const [rows] = await db.execute(
            'SELECT COALESCE(AVG(rating), 0) as avg_rating, COUNT(*) as review_count FROM reviews WHERE reviewee_id = ?',
            [user_id]
        );
        return rows[0];
    },

    async hasReviewed(order_id) {
        const [rows] = await db.execute('SELECT id FROM reviews WHERE order_id = ?', [order_id]);
        return rows.length > 0;
    }
};

module.exports = Review;
