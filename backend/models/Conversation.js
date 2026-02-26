const db = require('../config/db');

const Conversation = {
    async findOrCreate({ product_id, buyer_id, seller_id }) {
        const [existing] = await db.execute(
            'SELECT * FROM conversations WHERE product_id = ? AND buyer_id = ? AND seller_id = ?',
            [product_id, buyer_id, seller_id]
        );

        if (existing[0]) return existing[0];

        const [result] = await db.execute(
            'INSERT INTO conversations (product_id, buyer_id, seller_id) VALUES (?, ?, ?)',
            [product_id, buyer_id, seller_id]
        );
        return { id: result.insertId, product_id, buyer_id, seller_id };
    },

    async findByUser(user_id) {
        const [rows] = await db.execute(`
            SELECT c.*,
                   p.title as product_title,
                   (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as product_image,
                   buyer.username as buyer_name, buyer.avatar_url as buyer_avatar,
                   seller.username as seller_name, seller.avatar_url as seller_avatar,
                   (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
                   (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND sender_id != ? AND is_read = 0) as unread_count
            FROM conversations c
            LEFT JOIN products p ON p.id = c.product_id
            JOIN users buyer ON buyer.id = c.buyer_id
            JOIN users seller ON seller.id = c.seller_id
            WHERE c.buyer_id = ? OR c.seller_id = ?
            ORDER BY c.last_message_at DESC
        `, [user_id, user_id, user_id]);
        return rows;
    },

    async findById(id) {
        const [rows] = await db.execute(`
            SELECT c.*,
                   p.title as product_title, p.price as product_price,
                   (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as product_image,
                   buyer.username as buyer_name, buyer.avatar_url as buyer_avatar,
                   seller.username as seller_name, seller.avatar_url as seller_avatar
            FROM conversations c
            LEFT JOIN products p ON p.id = c.product_id
            JOIN users buyer ON buyer.id = c.buyer_id
            JOIN users seller ON seller.id = c.seller_id
            WHERE c.id = ?
        `, [id]);
        return rows[0];
    },

    async updateLastMessage(id) {
        await db.execute('UPDATE conversations SET last_message_at = NOW() WHERE id = ?', [id]);
    }
};

module.exports = Conversation;
