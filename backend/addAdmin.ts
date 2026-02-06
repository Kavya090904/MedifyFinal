import { query } from './src/config/db.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

async function seedAdmin() {
    const password = 'temp';

    try {
        console.log('Creating admin user...');

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Check if admin exists
        const existing = await query('SELECT user_id FROM user_master WHERE email = $1', ['admin@medify.com']);

        if (existing.rows.length > 0) {
            console.log('Admin already exists, updating password...');
            await query(
                'UPDATE user_master SET password_hash = $1, must_change_password = $2 WHERE email = $3',
                [passwordHash, false, 'admin@medify.com']
            );
        } else {
            console.log('Creating new admin user...');
            await query(
                `INSERT INTO user_master (full_name, email, password_hash, role, department, must_change_password)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                ['System Admin', 'admin@medify.com', passwordHash, 'admin', 'Administration', false]
            );
        }

        console.log('\n✅ Admin created successfully!');
        console.log('--- Credentials ---');
        console.log('Email: admin@medify.com');
        console.log('Password: temp');

    } catch (error: any) {
        console.error('❌ Error:', error.message);
    } finally {
        process.exit();
    }
}

seedAdmin();
