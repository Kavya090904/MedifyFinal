import { query } from './src/config/db.js';

async function checkEmails() {
    try {
        const result = await query(
            "SELECT user_id, full_name, email, assigned_counsellor_id FROM user_master WHERE email IN ('23ce01@medify.com', '23ce011@medify.com')",
            []
        );
        console.log('Target Users:');
        console.log(JSON.stringify(result.rows, null, 2));

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkEmails();
