const db = require('../config/db');

const Message = {
    async create({ conversation_id, sender_id, content }) {
        const [result] = await db.execute(
            'INSERT INTO messages (conversation_id, sender_id, content) VALUES (?, ?, ?)',
            [conversation_id, sender_id, content]
        );
        return result.insertId;
    },

    async findByConversation(conversation_id) {
        const [rows] = await db.execute(`
            SELECT m.*, u.username as sender_name, u.avatar_url as sender_avatar
            FROM messages m
            JOIN users u ON u.id = m.sender_id
            WHERE m.conversation_id = ?
            ORDER BY m.created_at ASC
        `, [conversation_id]);
        return rows;
    },

    async markRead(conversation_id, user_id) {
        await db.execute(
            'UPDATE messages SET is_read = 1 WHERE conversation_id = ? AND sender_id != ?',
            [conversation_id, user_id]
        );
    }
};

module.exports = Message;
