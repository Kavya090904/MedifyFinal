import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function verify() {
    console.log('--- Verifying counselor_master ---');

    try {
        const result = await query('SELECT * FROM counselor_master');
        console.log(`Found ${result.rows.length} counselors in master table:`);
        result.rows.forEach(r => {
            console.log(`- ID: ${r.id}`);
            console.log(`  User ID: ${r.user_id}`);
            console.log(`  Name: ${r.full_name}`);
            console.log(`  Dept: ${r.department}`);
        });

        if (result.rows.length >= 2) {
            console.log('✅ Verification Passed: Counselors found.');
            process.exit(0);
        } else {
            console.error('❌ Verification Failed: Not enough counselors found.');
            process.exit(1);
        }

    } catch (e) {
        console.error('❌ Verification failed:', e);
        process.exit(1);
    }
}

verify();
