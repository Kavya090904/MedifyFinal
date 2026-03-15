
import { query } from './src/config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const BASE_URL = 'http://localhost:5000/api/auth';

async function verifyStudentFlow() {
    console.log('--- Starting Student Verification Flow Test ---');

    const counselorEmail = 'testcounselor_verify@medify.com';
    const counselorName = 'Test Counselor Verify';
    const studentEmail = 'teststudent_verify@medify.com';
    const studentPassword = 'Password123!';

    try {
        // 1. Cleanup
        console.log('Cleaning up old test data...');
        await query('DELETE FROM user_master WHERE email IN ($1, $2)', [counselorEmail, studentEmail]);

        // 2. Create Counselor
        console.log('Creating test counselor...');
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash('CounselorPass123', salt);
        const counselorRes = await query(
            `INSERT INTO user_master (full_name, email, password_hash, role, department, mobile_number, is_verified)
             VALUES ($1, $2, $3, 'counselor', 'CSE', '9999999999', true)
             RETURNING user_id, full_name`,
            [counselorName, counselorEmail, hash]
        );
        const counselorId = counselorRes.rows[0].user_id;

        await query(
            `INSERT INTO counselor_master (user_id, full_name, department) VALUES ($1, $2, 'CSE')`,
            [counselorId, counselorName]
        );
        console.log('Counselor created.');

        // 3. Register Student
        console.log('Registering student...');
        const registerRes = await fetch(`${BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                full_name: 'Test Student Verify',
                email: studentEmail,
                password: studentPassword, // Plain password for registration
                role: 'student',
                department: 'CSE',
                student_id: 'S1001',
                mobile_number: '8888888888',
                counselor_name: counselorName
            })
        });

        const registerData = await registerRes.json();
        console.log('Register Response Status:', registerRes.status);
        console.log('Register Response:', registerData);

        if (registerRes.status !== 201) {
            throw new Error('Registration failed');
        }

        // 4. Verify DB State
        console.log('Checking DB state...');
        const studentDbRes = await query('SELECT is_verified, assigned_counsellor_id FROM user_master WHERE email = $1', [studentEmail]);
        const studentDb = studentDbRes.rows[0];
        console.log('Student in DB:', studentDb);
        const assignedId = studentDb.assigned_counsellor_id;

        if (studentDb.is_verified) throw new Error('Student should NOT be verified yet');
        if (assignedId !== counselorId) throw new Error('Counselor assignment failed');

        // 5. Try Login (Should Fail)
        console.log('Attempting student login (should fail)...');
        const failLoginRes = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: studentEmail, password: studentPassword })
        });
        console.log('Login Response Status (Expected 401):', failLoginRes.status);
        if (failLoginRes.status !== 401) throw new Error('Login succeeded but should have failed');

        // 6. Login Counselor
        console.log('Logging in counselor...');
        const counselorLoginRes = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: counselorEmail, password: 'CounselorPass123' })
        });
        const counselorData = await counselorLoginRes.json();
        const token = counselorData.token;
        if (!token) throw new Error('Counselor login failed');
        console.log('Counselor logged in.');

        // 7. Get Pending Students
        console.log('Fetching pending students...');
        const pendingRes = await fetch(`${BASE_URL}/pending-students`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const pendingData = await pendingRes.json();
        console.log('Pending Students:', pendingData.students.length);
        const targetStudent = pendingData.students.find((s: any) => s.email === studentEmail);
        if (!targetStudent) throw new Error('Target student not found in pending list');

        // 8. Approve Student
        console.log('Approving student...');
        const approveRes = await fetch(`${BASE_URL}/approve-student`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ studentId: targetStudent.user_id })
        });
        console.log('Approve Response Status:', approveRes.status);
        const approveData = await approveRes.json();
        console.log('Approve Response:', approveData);

        if (approveRes.status !== 200) throw new Error('Approval failed');

        // 9. Verify DB State Again
        const studentDbRes2 = await query('SELECT is_verified FROM user_master WHERE email = $1', [studentEmail]);
        if (!studentDbRes2.rows[0].is_verified) throw new Error('Student still not verified in DB');
        console.log('Student IS verified in DB.');

        // 10. Login Student (Should Succeed)
        console.log('Attempting student login (should succeed)...');
        const successLoginRes = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: studentEmail, password: studentPassword })
        });
        console.log('Login Response Status (Expected 200):', successLoginRes.status);
        if (successLoginRes.status !== 200) throw new Error('Login failed after verification');

        console.log('--- TEST PASSED SUCCESSFULLY ---');

    } catch (error) {
        console.error('Test Failed:', error);
    } finally {
        console.log('Cleaning up...');
        await query('DELETE FROM user_master WHERE email IN ($1, $2)', [counselorEmail, studentEmail]);
        process.exit(0);
    }
}

verifyStudentFlow();
