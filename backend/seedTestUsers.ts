import { query } from './src/config/db.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

async function seedTestUsers() {
    const defaultPassword = 'temp-password123';

    // 1 HOD + 3 Counselors
    const users = [
        {
            name: 'Dr. John HOD',
            email: 'hod.test@medify.com',
            role: 'hod',
            dept: 'Medical Department',
            mobile: '1112223333'
        },
        {
            name: 'Alice Counselor',
            email: 'counselor.alice@medify.com',
            role: 'counselor',
            dept: 'Psychology',
            mobile: '4445556666'
        },
        {
            name: 'Bob Counselor',
            email: 'counselor.bob@medify.com',
            role: 'counselor',
            dept: 'Career Guidance',
            mobile: '7778889999'
        },
        {
            name: 'Charlie Counselor',
            email: 'counselor.charlie@medify.com',
            role: 'counselor',
            dept: 'General Health',
            mobile: '0001112222'
        }
    ];

    try {
        console.log('--- Creating Test Users ---');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(defaultPassword, salt);

        for (const user of users) {
            // Check if user exists
            const existing = await query('SELECT id FROM user_master WHERE email = $1', [user.email]);

            if (existing.rows.length === 0) {
                await query(
                    `INSERT INTO user_master (full_name, email, password_hash, role, department, mobile_number, must_change_password)
                      VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                    [user.name, user.email, passwordHash, user.role, user.dept, user.mobile, true]
                );
                console.log(`[CREATED] ${user.role.toUpperCase()}: ${user.email}`);
            } else {
                console.log(`[EXISTS] ${user.role.toUpperCase()}: ${user.email}`);
                // Update password just in case
                await query(
                    'UPDATE user_master SET password_hash = $1, must_change_password = $2 WHERE email = $3',
                    [passwordHash, true, user.email]
                );
            }
        }

        console.log('\n--- Credentials for Testing ---');
        console.log(`Password for all accounts: ${defaultPassword}`);
        users.forEach(u => console.log(`- ${u.role.toUpperCase()}: ${u.email}`));

        process.exit(0);

    } catch (e) {
        console.error('Seeding failed:', e);
        process.exit(1);
    }
}

seedTestUsers();
