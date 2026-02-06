import { query } from './src/config/db.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

async function resetUsersStrict() {
    const defaultPassword = 'temp-password123';

    // Define the EXACT list of allowed users
    const allowedUsers = [
        {
            name: 'System Admin',
            email: 'admin@medify.com',
            role: 'admin',
            dept: 'IT',
            mobile_number: '0000000000'
        },
        {
            name: 'Dr. John HOD',
            email: 'hod.test@medify.com',
            role: 'hod',
            dept: 'Medical',
            mobile_number: '1111111111'
        },
        {
            name: 'Alice Counselor',
            email: 'counselor.alice@medify.com',
            role: 'counselor',
            dept: 'Psychology',
            mobile_number: '2222222222'
        },
        {
            name: 'Bob Counselor',
            email: 'counselor.bob@medify.com',
            role: 'counselor',
            dept: 'Career',
            mobile_number: '3333333333'
        },
        {
            name: 'Student One',
            email: 'student.one@medify.com',
            role: 'student',
            dept: 'CS',
            student_id: 'STU001',
            mobile_number: '4444444444'
        },
        {
            name: 'Student Two',
            email: 'student.two@medify.com',
            role: 'student',
            dept: 'IT',
            student_id: 'STU002',
            mobile_number: '5555555555'
        },
        {
            name: 'Student Three',
            email: 'student.three@medify.com',
            role: 'student',
            dept: 'Mech',
            student_id: 'STU003',
            mobile_number: '6666666666'
        },
        {
            name: 'Student Four',
            email: 'student.four@medify.com',
            role: 'student',
            dept: 'Civil',
            student_id: 'STU004',
            mobile_number: '7777777777'
        }
    ];

    try {
        console.log('--- STRICT RESET OF DATA ---');

        // 1. Delete everyone NOT in the allowed list
        const allowedEmails = allowedUsers.map(u => `'${u.email}'`).join(',');
        console.log(`Keeping only: ${allowedEmails}`);

        // 0. Break self-references & Clear dependencies
        console.log('Breaking self-references (assigned_counsellor_id)...');
        await query('UPDATE user_master SET assigned_counsellor_id = NULL');

        console.log('Clearing old requisition slips...');
        await query('DELETE FROM requisitionslip_master');

        // 1. Delete everyone NOT in the allowed list
        const deleteResult = await query(
            `DELETE FROM user_master WHERE email NOT IN (${allowedEmails}) RETURNING email`
        );
        console.log(`Deleted ${deleteResult.rows.length} users.`);

        // 2. Upsert allowed users
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(defaultPassword, salt);

        for (const user of allowedUsers) {
            const existing = await query('SELECT id FROM user_master WHERE email = $1', [user.email]);

            if (existing.rows.length === 0) {
                await query(
                    `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, mobile_number, must_change_password)
                      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                    [user.name, user.email, passwordHash, user.role, user.dept, user.student_id || null, user.mobile_number, true]
                );
                console.log(`[CREATED] ${user.role.toUpperCase()}: ${user.email}`);
            } else {
                console.log(`[EXISTS] ${user.role.toUpperCase()}: ${user.email}`);
                // Ensure password is correct
                await query(
                    'UPDATE user_master SET password_hash = $1, must_change_password = $2 WHERE email = $3',
                    [passwordHash, true, user.email]
                );
            }
        }

        console.log('\n--- Active Accounts ---');
        console.log(`Password: ${defaultPassword}`);
        allowedUsers.forEach(u => console.log(`${u.role.toUpperCase()}: ${u.email}`));

        process.exit(0);

    } catch (e) {
        console.error('Reset failed:', e);
        process.exit(1);
    }
}

resetUsersStrict();
