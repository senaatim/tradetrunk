const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const db = require('./db');

async function seed() {
    try {
        const hash = await bcrypt.hash('Admin@123', 10);
        await db.execute(
            `INSERT INTO users (username, email, password_hash, first_name, last_name, role)
             VALUES (?, ?, ?, ?, ?, 'admin')
             ON DUPLICATE KEY UPDATE role = 'admin'`,
            ['admin', 'admin@tradetrunk.com', hash, 'Admin', 'User']
        );
        console.log('Admin user seeded successfully');
        console.log('Email: admin@tradetrunk.com');
        console.log('Password: Admin@123');
        process.exit(0);
    } catch (err) {
        console.error('Seed failed:', err.message);
        process.exit(1);
    }
}

seed();
