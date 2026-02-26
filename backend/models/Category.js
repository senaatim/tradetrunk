const db = require('../config/db');

const Category = {
    async findAll() {
        const [rows] = await db.execute('SELECT * FROM categories ORDER BY name');
        return rows;
    },

    async findById(id) {
        const [rows] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
        return rows[0];
    },

    async findBySlug(slug) {
        const [rows] = await db.execute('SELECT * FROM categories WHERE slug = ?', [slug]);
        return rows[0];
    }
};

module.exports = Category;
