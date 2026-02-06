import { query } from './src/config/db.js';
// import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

const API_URL = 'http://localhost:5000/api';

async function test() {
    console.log('--- Testing New Counselor Sync ---');

    try {
        // 1. Login as Admin
        const adminRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@medify.com', password: 'temp-password123' })
        });
        const adminData = await adminRes.json();
        const token = adminData.token;

        // 2. Create New Counselor
        const newEmail = `counselor.new.${Date.now()}@test.com`;
        console.log(`Creating new counselor: ${newEmail}`);

        const createRes = await fetch(`${API_URL}/auth/admin/create-user`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                full_name: 'New Test Counselor',
                email: newEmail,
                role: 'counselor',
                department: 'Medical',
                mobile_number: '9999999999'
            })
        });

        const createData = await createRes.json();
        if (!createRes.ok) throw new Error(`Creation failed: ${JSON.stringify(createData)}`);

        const userId = createData.user.id;
        console.log(`User created. ID: ${userId}`);

        // 3. Verify in counselor_master
        const check = await query('SELECT * FROM counselor_master WHERE user_id = $1', [userId]);
        if (check.rows.length > 0) {
            console.log('✅ SUCCESS: Counselor found in counselor_master!');
            console.log(check.rows[0]);
        } else {
            console.error('❌ FAILURE: Counselor NOT found in counselor_master.');
            process.exit(1);
        }

        process.exit(0);

    } catch (e) {
        console.error('Test failed:', e);
        process.exit(1);
    }
}

test();
