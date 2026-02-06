import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function cleanup() {
    console.log('--- Cleaning up junk test users ---');
    try {
        // Delete users matching the pattern student_<timestamp>@test.com or counselor_<timestamp>@test.com
        // We use regex to be specific and avoid deleting 'verification_student' or 'counselor.alice'

        const result = await query(
            `DELETE FROM user_master 
             WHERE email ~ '^(student|counselor)_[0-9]+@test\\.com$'
             RETURNING email`
        );

        console.log(`Deleted ${result.rows.length} users:`);
        result.rows.forEach(row => console.log(`- ${row.email}`));

        console.log('\nCleanup complete.');
        process.exit(0);
    } catch (e) {
        console.error('Cleanup failed:', e);
        process.exit(1);
    }
}

cleanup();
