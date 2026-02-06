import { query } from './src/config/db.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

async function reset() {
    console.log('--- Starting Database User Cleanup ---');
    const defaultPassword = 'temp-password123';

    // Exact list of users requested
    const users = [
        { name: 'System Admin', email: 'admin@medify.com', role: 'admin', dept: 'IT' },
        { name: 'Head of Department', email: 'hod@medify.com', role: 'hod', dept: 'Administration' },
        { name: 'Counselor One', email: 'counselor1@medify.com', role: 'counselor', dept: 'General' },
        { name: 'Counselor Two', email: 'counselor2@medify.com', role: 'counselor', dept: 'Academic' },
        { name: 'Student One', email: 'student1@medify.com', role: 'student', dept: 'CS', sid: 'S101' },
        { name: 'Student Two', email: 'student2@medify.com', role: 'student', dept: 'CS', sid: 'S102' },
        { name: 'Student Three', email: 'student3@medify.com', role: 'student', dept: 'ME', sid: 'S103' },
        { name: 'Student Four', email: 'student4@medify.com', role: 'student', dept: 'EE', sid: 'S104' },
        { name: 'Main Receptionist', email: 'receptionist@medify.com', role: 'receptionist', dept: 'Front Desk' },
        { name: 'Lead Pharmacist', email: 'pharmacist@medify.com', role: 'pharmacist', dept: 'Pharmacy' },
        { name: 'Senior Accountant', email: 'accountant@medify.com', role: 'accountant', dept: 'Finance' },
    ];

    try {
        console.log('1. Clearing existing user and counselor data (cascading)...');
        // Truncate user_master with CASCADE to clear counselor_master and requisitionslip_master
        await query('TRUNCATE user_master CASCADE;');
        console.log('   Tables cleared.');

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(defaultPassword, salt);

        console.log('2. Seeding exact 11 users...');
        for (const u of users) {
            const result = await query(
                `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, must_change_password)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)
                 RETURNING user_id`,
                [u.name, u.email, passwordHash, u.role, u.dept, u.sid || null, false]
            );

            const userId = result.rows[0].user_id;

            if (u.role === 'counselor') {
                await query(
                    'INSERT INTO counselor_master (user_id, full_name, department) VALUES ($1, $2, $3)',
                    [userId, u.name, u.dept]
                );
            }
            console.log(`   - Added ${u.role}: ${u.email}`);
        }

        console.log('--- Cleanup & Seeding Complete ---');
        process.exit(0);
    } catch (error) {
        console.error('Cleanup failed:', error);
        process.exit(1);
    }
}

reset();
