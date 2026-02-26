const db = require('../config/db');

class User {
    static async create(userData) {
        const query = `
            INSERT INTO users (username, email, password_hash, phone, address)
            VALUES (?, ?, ?, ?, ?)
        `;
        const [result] = await db.execute(query, [
            userData.username,
            userData.email,
            userData.password_hash,
            userData.phone,
            userData.address
        ]);
        return result.insertId;
    }

    static async findByEmail(email) {
        const query = 'SELECT * FROM users WHERE email = ?';
        const [rows] = await db.execute(query, [email]);
        return rows[0];
    }

    static async findById(id) {
        const query = 'SELECT * FROM users WHERE id = ?';
        const [rows] = await db.execute(query, [id]);
        return rows[0];
    }
}

module.exports = User;