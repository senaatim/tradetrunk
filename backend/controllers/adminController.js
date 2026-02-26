const db = require('../config/db');

exports.getDashboard = async (req, res, next) => {
    try {
        const [users] = await db.execute('SELECT COUNT(*) as total FROM users');
        const [products] = await db.execute("SELECT COUNT(*) as total FROM products WHERE status != 'deleted'");
        const [orders] = await db.execute('SELECT COUNT(*) as total FROM orders');
        const [revenue] = await db.execute(
            "SELECT COALESCE(SUM(platform_fee), 0) as total FROM orders WHERE status IN ('paid','shipped','delivered')"
        );

        const [recentOrders] = await db.execute(`
            SELECT o.*, p.title as product_title, buyer.username as buyer_name, seller.username as seller_name
            FROM orders o
            JOIN products p ON p.id = o.product_id
            JOIN users buyer ON buyer.id = o.buyer_id
            JOIN users seller ON seller.id = o.seller_id
            ORDER BY o.created_at DESC LIMIT 5
        `);

        const [recentUsers] = await db.execute(
            'SELECT id, username, email, first_name, last_name, role, created_at FROM users ORDER BY created_at DESC LIMIT 5'
        );

        const [ordersByStatus] = await db.execute(
            'SELECT status, COUNT(*) as count FROM orders GROUP BY status'
        );

        const [productsByStatus] = await db.execute(
            'SELECT status, COUNT(*) as count FROM products GROUP BY status'
        );

        res.json({
            success: true,
            stats: {
                totalUsers: users[0].total,
                totalProducts: products[0].total,
                totalOrders: orders[0].total,
                totalRevenue: revenue[0].total,
                recentOrders,
                recentUsers,
                ordersByStatus,
                productsByStatus
            }
        });
    } catch (err) {
        next(err);
    }
};

exports.getUsers = async (req, res, next) => {
    try {
        const { search, role, page = 1, limit = 20 } = req.query;
        let query = 'SELECT id, username, email, first_name, last_name, phone, avatar_url, role, is_verified, created_at FROM users WHERE 1=1';
        const params = [];

        if (search) {
            query += ' AND (username LIKE ? OR email LIKE ? OR first_name LIKE ? OR last_name LIKE ?)';
            const s = `%${search}%`;
            params.push(s, s, s, s);
        }
        if (role) {
            query += ' AND role = ?';
            params.push(role);
        }

        const countQuery = query.replace(/SELECT[\s\S]*?FROM/, 'SELECT COUNT(*) as total FROM');
        const [countRows] = await db.execute(countQuery, params);

        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        params.push(Number(limit), (Number(page) - 1) * Number(limit));

        const [rows] = await db.execute(query, params);

        res.json({
            success: true,
            users: rows,
            total: countRows[0].total,
            page: Number(page),
            pages: Math.ceil(countRows[0].total / Number(limit))
        });
    } catch (err) {
        next(err);
    }
};

exports.updateUserRole = async (req, res, next) => {
    try {
        const { role } = req.body;
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid role' });
        }
        await db.execute('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
        res.json({ success: true, message: `User role updated to ${role}` });
    } catch (err) {
        next(err);
    }
};

exports.deleteUser = async (req, res, next) => {
    try {
        const [user] = await db.execute('SELECT role FROM users WHERE id = ?', [req.params.id]);
        if (user[0]?.role === 'admin') {
            return res.status(400).json({ success: false, message: 'Cannot delete admin users' });
        }
        await db.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'User deleted' });
    } catch (err) {
        next(err);
    }
};

exports.getProducts = async (req, res, next) => {
    try {
        const { search, status, category_id, page = 1, limit = 20 } = req.query;
        let query = `
            SELECT p.*, u.username as seller_name, c.name as category_name,
                   (SELECT image_url FROM product_images WHERE product_id = p.id LIMIT 1) as primary_image
            FROM products p
            LEFT JOIN users u ON u.id = p.seller_id
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE 1=1
        `;
        const params = [];

        if (search) {
            query += ' AND (p.title LIKE ? OR p.description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        if (status) {
            query += ' AND p.status = ?';
            params.push(status);
        }
        if (category_id) {
            query += ' AND p.category_id = ?';
            params.push(category_id);
        }

        const countQuery = query.replace(/SELECT[\s\S]*?FROM products/, 'SELECT COUNT(*) as total FROM products');
        const countParams = [...params];
        const [countRows] = await db.execute(countQuery, countParams);

        query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
        params.push(Number(limit), (Number(page) - 1) * Number(limit));

        const [rows] = await db.execute(query, params);

        res.json({
            success: true,
            products: rows,
            total: countRows[0].total,
            page: Number(page),
            pages: Math.ceil(countRows[0].total / Number(limit))
        });
    } catch (err) {
        next(err);
    }
};

exports.updateProductStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!['active', 'paused', 'sold', 'deleted'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }
        await db.execute('UPDATE products SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ success: true, message: `Product status updated to ${status}` });
    } catch (err) {
        next(err);
    }
};

exports.deleteProduct = async (req, res, next) => {
    try {
        await db.execute("UPDATE products SET status = 'deleted' WHERE id = ?", [req.params.id]);
        res.json({ success: true, message: 'Product deleted' });
    } catch (err) {
        next(err);
    }
};

exports.getOrders = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        let query = `
            SELECT o.*, p.title as product_title,
                   buyer.username as buyer_name, seller.username as seller_name
            FROM orders o
            JOIN products p ON p.id = o.product_id
            JOIN users buyer ON buyer.id = o.buyer_id
            JOIN users seller ON seller.id = o.seller_id
            WHERE 1=1
        `;
        const params = [];

        if (status) {
            query += ' AND o.status = ?';
            params.push(status);
        }

        const countQuery = query.replace(/SELECT[\s\S]*?FROM orders/, 'SELECT COUNT(*) as total FROM orders');
        const countParams = [...params];
        const [countRows] = await db.execute(countQuery, countParams);

        query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
        params.push(Number(limit), (Number(page) - 1) * Number(limit));

        const [rows] = await db.execute(query, params);

        res.json({
            success: true,
            orders: rows,
            total: countRows[0].total,
            page: Number(page),
            pages: Math.ceil(countRows[0].total / Number(limit))
        });
    } catch (err) {
        next(err);
    }
};

exports.getOrderDetail = async (req, res, next) => {
    try {
        const [rows] = await db.execute(`
            SELECT o.*, p.title as product_title, p.description as product_description,
                   buyer.username as buyer_name, buyer.email as buyer_email,
                   seller.username as seller_name, seller.email as seller_email
            FROM orders o
            JOIN products p ON p.id = o.product_id
            JOIN users buyer ON buyer.id = o.buyer_id
            JOIN users seller ON seller.id = o.seller_id
            WHERE o.id = ?
        `, [req.params.id]);

        if (!rows[0]) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        res.json({ success: true, order: rows[0] });
    } catch (err) {
        next(err);
    }
};

exports.updateOrderStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!['pending', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const timestampField = { paid: 'paid_at', shipped: 'shipped_at', delivered: 'delivered_at' }[status];
        if (timestampField) {
            await db.execute(`UPDATE orders SET status = ?, ${timestampField} = NOW() WHERE id = ?`, [status, req.params.id]);
        } else {
            await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
        }
        res.json({ success: true, message: `Order status updated to ${status}` });
    } catch (err) {
        next(err);
    }
};

exports.getCategories = async (req, res, next) => {
    try {
        const [rows] = await db.execute(`
            SELECT c.*, (SELECT COUNT(*) FROM products WHERE category_id = c.id AND status != 'deleted') as product_count
            FROM categories c ORDER BY name
        `);
        res.json({ success: true, categories: rows });
    } catch (err) {
        next(err);
    }
};

exports.createCategory = async (req, res, next) => {
    try {
        const { name, icon } = req.body;
        if (!name) {
            return res.status(400).json({ success: false, message: 'Category name is required' });
        }
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const [result] = await db.execute(
            'INSERT INTO categories (name, slug, icon) VALUES (?, ?, ?)',
            [name, slug, icon || null]
        );
        res.status(201).json({ success: true, category: { id: result.insertId, name, slug, icon } });
    } catch (err) {
        next(err);
    }
};

exports.updateCategory = async (req, res, next) => {
    try {
        const { name, icon } = req.body;
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        await db.execute(
            'UPDATE categories SET name = ?, slug = ?, icon = ? WHERE id = ?',
            [name, slug, icon || null, req.params.id]
        );
        res.json({ success: true, message: 'Category updated' });
    } catch (err) {
        next(err);
    }
};

exports.deleteCategory = async (req, res, next) => {
    try {
        await db.execute('UPDATE products SET category_id = NULL WHERE category_id = ?', [req.params.id]);
        await db.execute('DELETE FROM categories WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Category deleted' });
    } catch (err) {
        next(err);
    }
};

exports.getReports = async (req, res, next) => {
    try {
        const { period = '30' } = req.query;

        const [revenueOverTime] = await db.execute(`
            SELECT DATE(created_at) as date,
                   SUM(amount) as total_sales,
                   SUM(platform_fee) as total_fees,
                   COUNT(*) as order_count
            FROM orders
            WHERE status IN ('paid','shipped','delivered')
              AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
            GROUP BY DATE(created_at) ORDER BY date
        `, [Number(period)]);

        const [topSellers] = await db.execute(`
            SELECT u.id, u.username, u.first_name, u.last_name,
                   COUNT(o.id) as total_sales,
                   SUM(o.amount) as total_revenue
            FROM users u
            JOIN orders o ON o.seller_id = u.id
            WHERE o.status IN ('paid','shipped','delivered')
            GROUP BY u.id ORDER BY total_revenue DESC LIMIT 10
        `);

        const [categoryBreakdown] = await db.execute(`
            SELECT c.name, COUNT(p.id) as product_count,
                   COALESCE(SUM(CASE WHEN o.status IN ('paid','shipped','delivered') THEN o.amount ELSE 0 END), 0) as revenue
            FROM categories c
            LEFT JOIN products p ON p.category_id = c.id
            LEFT JOIN orders o ON o.product_id = p.id
            GROUP BY c.id ORDER BY revenue DESC
        `);

        const [userGrowth] = await db.execute(`
            SELECT DATE(created_at) as date, COUNT(*) as new_users
            FROM users
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
            GROUP BY DATE(created_at) ORDER BY date
        `, [Number(period)]);

        res.json({
            success: true,
            reports: { revenueOverTime, topSellers, categoryBreakdown, userGrowth }
        });
    } catch (err) {
        next(err);
    }
};
