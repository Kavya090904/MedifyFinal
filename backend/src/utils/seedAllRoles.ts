import { query } from '../config/db.js';
import bcrypt from 'bcryptjs';

async function seedAllRoles() {
    const defaultPassword = 'temp';
    const users = [
        {
            name: 'System Admin',
            email: 'admin@medify.com',
            role: 'admin',
            dept: 'Information Technology'
        },
        {
            name: 'Test Student',
            email: 'student@medify.com',
            role: 'student',
            dept: 'Computer Science',
            studentId: 'CS2024001'
        },
        {
            name: 'Kavya Shah',
            email: 'receptionist@medify.com',
            role: 'receptionist',
            dept: 'Front Desk'
        },
        {
            name: 'Meghansh Shah',
            email: 'hod@medify.com',
            role: 'hod',
            dept: 'Central Admin'
        },
        {
            name: 'Sarah Joseph',
            email: 'pharmacist@medify.com',
            role: 'pharmacist',
            dept: 'Main Pharmacy'
        },
        {
            name: 'Rajesh Kumar',
            email: 'accountant@medify.com',
            role: 'accountant',
            dept: 'Finance'
        },
        {
            name: 'Anjali Sharma',
            email: 'counselor@medify.com',
            role: 'counselor',
            dept: 'Student Welfare'
        }
    ];

    try {
        console.log('--- Starting Comprehensive Seeding ---');

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(defaultPassword, salt);

        for (const user of users) {
            console.log(`Processing ${user.name} (${user.role})...`);

            // Check if user exists
            const existing = await query('SELECT user_id FROM user_master WHERE email = $1', [user.email]);

            if (existing.rows.length > 0) {
                console.log(`Updating existing user: ${user.email}`);
                await query(
                    `UPDATE user_master SET full_name = $1, role = $2, department = $3, student_id = $4, must_change_password = $5 
                     WHERE email = $6`,
                    [user.name, user.role, user.dept, user.studentId || null, true, user.email]
                );
            } else {
                console.log(`Creating new user: ${user.email}`);
                await query(
                    `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, must_change_password)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                    [user.name, user.email, passwordHash, user.role, user.dept, user.studentId || null, true]
                );
            }
        }

        console.log('\n✅ Seeding complete!');
        console.log('--- Credentials ---');
        users.forEach(u => console.log(`[${u.role.toUpperCase()}]: ${u.email} / ${defaultPassword}`));

        process.exit(0);
    } catch (error: any) {
        console.error('\n❌ Seeding failed:', error.message);
        process.exit(1);
    }
}

seedAllRoles();
