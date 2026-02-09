import { query } from './src/config/db.js';

async function findCounselorEmails() {
    try {
        const result = await query(
            "SELECT full_name, email FROM user_master WHERE full_name ILIKE '%Muskan%' OR full_name ILIKE '%Rikita%'",
            []
        );
        console.log('Counselor Emails:');
        console.log(JSON.stringify(result.rows, null, 2));
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

findCounselorEmails();
