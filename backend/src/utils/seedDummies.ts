import { query } from '../config/db.js';
import bcrypt from 'bcryptjs';

async function seedDummyUsers() {
    const users = [
        {
            name: 'Meghansh Shah',
            email: 'meghansh@medify.com',
            password: 'temp-meghansh',
            role: 'hod',
            dept: 'Administration',
            id: 'HOD-MEGH-001'
        },
        {
            name: 'Kavya Shah',
            email: 'kavya@medify.com',
            password: 'temp-kavya',
            role: 'receptionist',
            dept: 'Front Desk',
            id: 'REC-KAV-001'
        }
    ];

    try {
        console.log('Starting dummy user seeding...');

        for (const user of users) {
            console.log(`Processing ${user.name}...`);

            // Delete if exists to ensure clean state
            await query('DELETE FROM user_master WHERE email = $1', [user.email]);

            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(user.password, salt);

            await query(
                `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, must_change_password)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [user.name, user.email, passwordHash, user.role, user.dept, user.id, true]
            );

            console.log(`✅ ${user.name} added with role: ${user.role}`);
        }

        console.log('\n--- Credentials for Testing ---');
        users.forEach(u => {
            console.log(`${u.name}: ${u.email} / ${u.password}`);
        });

        process.exit(0);
    } catch (error: any) {
        console.error('❌ Seeding failed:', error.message);
        process.exit(1);
    }
}

seedDummyUsers();
