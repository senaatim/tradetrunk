const db = require('../config/db');

const Notification = {
    async create({ user_id, type, title, content, reference_id, reference_type }) {
        const [result] = await db.execute(
            'INSERT INTO notifications (user_id, type, title, content, reference_id, reference_type) VALUES (?, ?, ?, ?, ?, ?)',
            [user_id, type, title, content || null, reference_id || null, reference_type || null]
        );
        return result.insertId;
    },

    async findByUser(user_id) {
        const [rows] = await db.execute(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
            [user_id]
        );
        return rows;
    },

    async markRead(id, user_id) {
        await db.execute('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, user_id]);
    },

    async markAllRead(user_id) {
        await db.execute('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0', [user_id]);
    },

    async getUnreadCount(user_id) {
        const [rows] = await db.execute(
            'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0',
            [user_id]
        );
        return rows[0].count;
    }
};

module.exports = Notification;
