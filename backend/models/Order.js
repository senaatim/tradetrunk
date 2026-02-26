const db = require('../config/db');

const Order = {
    async create({ buyer_id, seller_id, product_id, amount, platform_fee, paystack_reference, shipping_address }) {
        const [result] = await db.execute(
            'INSERT INTO orders (buyer_id, seller_id, product_id, amount, platform_fee, paystack_reference, shipping_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [buyer_id, seller_id, product_id, amount, platform_fee, paystack_reference, shipping_address || null]
        );
        return result.insertId;
    },

    async findById(id) {
        const [rows] = await db.execute(`
            SELECT o.*,
                   p.title as product_title, p.price as product_price,
                   (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as product_image,
                   buyer.username as buyer_name, buyer.email as buyer_email,
                   seller.username as seller_name, seller.email as seller_email
            FROM orders o
            JOIN products p ON p.id = o.product_id
            JOIN users buyer ON buyer.id = o.buyer_id
            JOIN users seller ON seller.id = o.seller_id
            WHERE o.id = ?
        `, [id]);
        return rows[0];
    },

    async findByUser(user_id, role = 'buyer') {
        const column = role === 'seller' ? 'seller_id' : 'buyer_id';
        const [rows] = await db.execute(`
            SELECT o.*,
                   p.title as product_title,
                   (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as product_image,
                   buyer.username as buyer_name,
                   seller.username as seller_name
            FROM orders o
            JOIN products p ON p.id = o.product_id
            JOIN users buyer ON buyer.id = o.buyer_id
            JOIN users seller ON seller.id = o.seller_id
            WHERE o.${column} = ?
            ORDER BY o.created_at DESC
        `, [user_id]);
        return rows;
    },

    async updateStatus(id, status) {
        const timestampField = {
            paid: 'paid_at',
            shipped: 'shipped_at',
            delivered: 'delivered_at'
        }[status];

        if (timestampField) {
            await db.execute(
                `UPDATE orders SET status = ?, ${timestampField} = NOW() WHERE id = ?`,
                [status, id]
            );
        } else {
            await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        }
    },

    async findByReference(reference) {
        const [rows] = await db.execute('SELECT * FROM orders WHERE paystack_reference = ?', [reference]);
        return rows[0];
    }
};

module.exports = Order;
