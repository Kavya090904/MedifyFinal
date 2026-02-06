import { query } from '../config/db.js';
import bcrypt from 'bcryptjs';

async function seedAdmin() {
    const email = 'admin@medify.com';
    const password = 'admin123';
    const fullName = 'System Admin';
    const role = 'admin';

    try {
        console.log(`Checking if admin ${email} exists...`);
        const existing = await query('SELECT * FROM user_master WHERE email = $1', [email]);

        if (existing.rows.length > 0) {
            console.log('Admin already exists.');
            process.exit(0);
        }

        console.log('Hashing password...');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        console.log('Inserting admin user...');
        await query(
            `INSERT INTO user_master (full_name, email, password_hash, role)
             VALUES ($1, $2, $3, $4)`,
            [fullName, email, passwordHash, role]
        );

        console.log('✅ Admin user created successfully!');
        console.log('Email: admin@medify.com');
        console.log('Password: admin123');
        process.exit(0);
    } catch (error: any) {
        console.error('❌ Seeding failed:', error.message);
        process.exit(1);
    }
}

seedAdmin();
