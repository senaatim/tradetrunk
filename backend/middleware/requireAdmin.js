const db = require('../config/db');

const requireAdmin = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }

        const [rows] = await db.execute('SELECT role FROM users WHERE id = ?', [req.user.id]);
        if (!rows[0] || rows[0].role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Admin access required' });
        }

        next();
    } catch (err) {
        next(err);
    }
};

module.exports = requireAdmin;
