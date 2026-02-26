const db = require('../config/db');

const Product = {
    async create({ seller_id, category_id, title, description, price, condition_type, location }) {
        const [result] = await db.execute(
            'INSERT INTO products (seller_id, category_id, title, description, price, condition_type, location) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [seller_id, category_id || null, title, description, price, condition_type || 'good', location || null]
        );
        return result.insertId;
    },

    async addImage(product_id, image_url, is_primary = false, sort_order = 0) {
        const [result] = await db.execute(
            'INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES (?, ?, ?, ?)',
            [product_id, image_url, is_primary ? 1 : 0, sort_order]
        );
        return result.insertId;
    },

    async findAll({ search, category_id, min_price, max_price, condition_type, sort, page = 1, limit = 12 }) {
        let query = `
            SELECT p.*, u.username as seller_name, u.avatar_url as seller_avatar,
                   c.name as category_name,
                   (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as primary_image
            FROM products p
            LEFT JOIN users u ON u.id = p.seller_id
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE p.status = 'active'
        `;
        const params = [];

        if (search) {
            query += ' AND MATCH(p.title, p.description) AGAINST(? IN BOOLEAN MODE)';
            params.push(search + '*');
        }
        if (category_id) {
            query += ' AND p.category_id = ?';
            params.push(category_id);
        }
        if (min_price) {
            query += ' AND p.price >= ?';
            params.push(min_price);
        }
        if (max_price) {
            query += ' AND p.price <= ?';
            params.push(max_price);
        }
        if (condition_type) {
            query += ' AND p.condition_type = ?';
            params.push(condition_type);
        }

        // Count total
        const countQuery = query.replace(/SELECT[\s\S]*?FROM/, 'SELECT COUNT(*) as total FROM');
        const [countRows] = await db.execute(countQuery, params);
        const total = countRows[0].total;

        // Sort
        switch (sort) {
            case 'price_asc': query += ' ORDER BY p.price ASC'; break;
            case 'price_desc': query += ' ORDER BY p.price DESC'; break;
            case 'oldest': query += ' ORDER BY p.created_at ASC'; break;
            default: query += ' ORDER BY p.created_at DESC';
        }

        // Pagination
        const offset = (page - 1) * limit;
        query += ' LIMIT ? OFFSET ?';
        params.push(Number(limit), offset);

        const [rows] = await db.execute(query, params);
        return { products: rows, total, page: Number(page), pages: Math.ceil(total / limit) };
    },

    async findById(id) {
        const [rows] = await db.execute(`
            SELECT p.*, u.username as seller_name, u.avatar_url as seller_avatar, u.location as seller_location,
                   c.name as category_name
            FROM products p
            LEFT JOIN users u ON u.id = p.seller_id
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE p.id = ?
        `, [id]);

        if (!rows[0]) return null;

        const [images] = await db.execute(
            'SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order',
            [id]
        );

        await db.execute('UPDATE products SET views_count = views_count + 1 WHERE id = ?', [id]);

        return { ...rows[0], images };
    },

    async findByUser(user_id) {
        const [rows] = await db.execute(`
            SELECT p.*,
                   (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as primary_image
            FROM products p
            WHERE p.seller_id = ? AND p.status != 'deleted'
            ORDER BY p.created_at DESC
        `, [user_id]);
        return rows;
    },

    async update(id, { category_id, title, description, price, condition_type, location, status }) {
        await db.execute(
            'UPDATE products SET category_id = ?, title = ?, description = ?, price = ?, condition_type = ?, location = ?, status = ? WHERE id = ?',
            [category_id || null, title, description, price, condition_type, location || null, status || 'active', id]
        );
    },

    async deleteImages(product_id) {
        await db.execute('DELETE FROM product_images WHERE product_id = ?', [product_id]);
    },

    async softDelete(id) {
        await db.execute("UPDATE products SET status = 'deleted' WHERE id = ?", [id]);
    },

    async markSold(id) {
        await db.execute("UPDATE products SET status = 'sold' WHERE id = ?", [id]);
    }
};

module.exports = Product;
