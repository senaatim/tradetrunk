const db = require('../config/db');

const Wishlist = {
    async add(user_id, product_id) {
        await db.execute(
            'INSERT IGNORE INTO wishlists (user_id, product_id) VALUES (?, ?)',
            [user_id, product_id]
        );
    },

    async remove(user_id, product_id) {
        await db.execute('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?', [user_id, product_id]);
    },

    async findByUser(user_id) {
        const [rows] = await db.execute(`
            SELECT w.*, p.title, p.price, p.condition_type, p.status,
                   (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as primary_image,
                   u.username as seller_name
            FROM wishlists w
            JOIN products p ON p.id = w.product_id
            JOIN users u ON u.id = p.seller_id
            WHERE w.user_id = ?
            ORDER BY w.created_at DESC
        `, [user_id]);
        return rows;
    },

    async isWishlisted(user_id, product_id) {
        const [rows] = await db.execute(
            'SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?',
            [user_id, product_id]
        );
        return rows.length > 0;
    }
};

module.exports = Wishlist;
