import { query } from './src/config/db.js';
// import fetch from 'node-fetch';  
// Actually, earlier we removed import fetch because it failed. Let's rely on global fetch.
import dotenv from 'dotenv';
dotenv.config();

const API_URL = 'http://localhost:5000/api';
let adminToken = '';
let studentToken = '';
let counselorToken = '';
let studentId = '';
let counselorId = '';

async function test() {
    console.log('--- Starting Counselor Flow Verification (Clean DB) ---');

    // 1. Login as Admin
    console.log('1. Logging in as Admin...');
    const adminRes = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@medify.com', password: 'temp-password123' })
    });

    if (!adminRes.ok) {
        const text = await adminRes.text();
        throw new Error(`Admin login failed: ${adminRes.status} ${text}`);
    }
    const adminData = await adminRes.json();
    adminToken = adminData.token;
    console.log('   Admin logged in.');

    // 2. Find Student and Counselor IDs
    console.log('2. Looking up IDs for test users...');

    // Fetch Students
    const studentsRes = await fetch(`${API_URL}/auth/students`, { headers: { 'Authorization': `Bearer ${adminToken}` } });
    const studentsData = await studentsRes.json();
    const studentUser = studentsData.students.find((s: any) => s.email === 'student@medify.com');

    if (!studentUser) {
        console.log('Available students:', studentsData.students.map((s: any) => s.email));
        throw new Error('Test student (student@medify.com) not found');
    }
    studentId = studentUser.user_id;
    console.log(`   Found Student: ${studentUser.full_name} (${studentId})`);

    // Fetch Counselors
    const counselorsRes = await fetch(`${API_URL}/auth/counselors`, { headers: { 'Authorization': `Bearer ${adminToken}` } });
    const counselorsData = await counselorsRes.json();
    const counselorUser = counselorsData.counselors.find((c: any) => c.email === 'counselor@medify.com');

    if (!counselorUser) {
        console.log('Available counselors:', counselorsData.counselors.map((c: any) => c.email));
        throw new Error('Test counselor (counselor.alice@medify.com) not found');
    }
    counselorId = counselorUser.user_id;
    console.log(`   Found Counselor: ${counselorUser.full_name} (${counselorId})`);

    // 3. Assign Counselor to Student
    console.log('3. Assigning Counselor to Student...');
    const assignRes = await fetch(`${API_URL}/auth/assign-counselor`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ studentId, counselorId })
    });

    if (!assignRes.ok) {
        const text = await assignRes.text();
        throw new Error(`Assignment failed: ${assignRes.status} ${text}`);
    }
    console.log('   Assignment successful.');

    // 4. Login as Student
    console.log('4. Logging in as Student...');
    const loginRes = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'student@medify.com', password: 'temp-password123' })
    });
    const loginData = await loginRes.json();
    studentToken = loginData.token;

    // 5. Generate Slip
    console.log('5. Generating Slip...');
    const slipRes = await fetch(`${API_URL}/slips/create`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${studentToken}`
        },
        body: JSON.stringify({
            institute_id: 1,
            department_name: 'Computer Engineering',
            student_name: 'Student One',
            phone_no: '4444444444',
            emergency_case: 'no',
            description: 'Testing counselor assignment flow',
            service_type: 'OPD'
        })
    });

    if (!slipRes.ok) {
        const text = await slipRes.text();
        throw new Error(`Slip generation failed: ${slipRes.status} ${text}`);
    }

    const slipData = await slipRes.json();
    console.log(`   Slip generated: SLIP-${slipData.slip.slip_no}`);
    console.log('   Expected Counselor ID:', counselorId);
    console.log('   Actual Slip Counselor ID:', slipData.slip.counsellor_id);

    if (slipData.slip.counsellor_id !== counselorId) {
        throw new Error('Slip was NOT assigned to the correct counselor automatically!');
    }
    console.log('   SUCCESS: Slip auto-assigned correctly.');

    // 6. Login as Counselor and verify visibility
    console.log('6. Logging in as Counselor...');
    const cLoginRes = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'counselor@medify.com', password: 'temp-password123' })
    });
    const cLoginData = await cLoginRes.json();
    counselorToken = cLoginData.token;

    console.log('7. Fetching Counselor Slips...');
    const slipsRes = await fetch(`${API_URL}/slips/all`, {
        headers: { 'Authorization': `Bearer ${counselorToken}` }
    });
    const slipsData = await slipsRes.json();

    const found = slipsData.slips.find((s: any) => s.slip_no === slipData.slip.slip_no);
    if (found) {
        console.log('   SUCCESS: Counselor found the assigned slip.');
    } else {
        throw new Error('Counselor could NOT see the assigned slip.');
    }

    console.log('--- Verification Complete: ALL TESTS PASSED ---');
    process.exit(0);
}

test().catch(e => {
    console.error('TEST FAILED:', e);
    process.exit(1);
});
