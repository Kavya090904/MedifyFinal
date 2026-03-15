
import { query } from './src/config/db.js';
import bcrypt from 'bcryptjs';

async function testLoginFlow() {
    const testEmail = 'testuser123@example.com';
    const testPassword = 'TestPassword123';

    try {
        console.log('--- Starting Login Flow Test ---');

        // 1. Clean up existing test user
        await query('DELETE FROM user_master WHERE email = $1', [testEmail]);
        console.log(`Cleaned up user: ${testEmail}`);

        // 2. Register user manually (replicating authController.ts logic)
        console.log('Registering user...');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(testPassword, salt);

        const insertRes = await query(
            `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, mobile_number, must_change_password)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING user_id, email, password_hash, role`,
            ['Test User', testEmail, passwordHash, 'student', 'CSE', 'ST123', '1234567890', false]
        );

        const user = insertRes.rows[0];
        console.log('User registered successfully.');
        console.log('Stored Hash:', user.password_hash);

        // 3. Verify Login (replicating authController.ts verification)
        console.log('\n--- Verifying Login ---');
        console.log('Attempting login with correct password...');

        const loginRes = await query('SELECT * FROM user_master WHERE email = $1', [testEmail]);
        if (loginRes.rows.length === 0) {
            console.error('Login Failed: User not found in DB');
            return;
        }

        const dbUser = loginRes.rows[0];
        const isMatch = await bcrypt.compare(testPassword, dbUser.password_hash);

        console.log(`Password Match Result: ${isMatch}`);

        if (isMatch) {
            console.log('SUCCESS: Login verification passed!');
        } else {
            console.error('FAILURE: improved debugging needed. Hash mismatch.');
            console.error('Input Password:', testPassword);
            console.error('DB Hash:', dbUser.password_hash);
        }

        // 4. Test wrong password
        console.log('\n--- Testing Wrong Password ---');
        const isWrongMatch = await bcrypt.compare('WrongPassword', dbUser.password_hash);
        console.log(`Wrong Password Match Result (Expected false): ${isWrongMatch}`);

    } catch (error) {
        console.error('Test Failed with Error:', error);
    } finally {
        // cleanup
        await query('DELETE FROM user_master WHERE email = $1', [testEmail]);
        console.log('\nTest user cleaned up.');
        process.exit(0);
    }
}

testLoginFlow();
