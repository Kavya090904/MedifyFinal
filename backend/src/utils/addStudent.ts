import { query } from '../config/db.js';
import bcrypt from 'bcryptjs';

async function addTestStudent() {
    const email = 'student@medify.com';
    const password = 'temp-password123';
    const fullName = 'Test Admin Student';
    const role = 'student';
    const department = 'Computer Science';
    const studentId = 'CS2024001';

    try {
        console.log(`Checking if student ${email} exists...`);
        const existing = await query('SELECT * FROM user_master WHERE email = $1', [email]);

        if (existing.rows.length > 0) {
            console.log('Student already exists. Deleting to reset...');
            await query('DELETE FROM user_master WHERE email = $1', [email]);
        }

        console.log('Hashing temporary password...');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        console.log('Inserting admin-added student with must_change_password = true...');
        await query(
            `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, must_change_password)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [fullName, email, passwordHash, role, department, studentId, true]
        );

        console.log('✅ Test student created successfully!');
        console.log('Email:', email);
        console.log('Temporary Password:', password);
        console.log('Note: This user MUST change their password upon login.');
        process.exit(0);
    } catch (error: any) {
        console.error('❌ Failed to add student:', error.message);
        process.exit(1);
    }
}

addTestStudent();
