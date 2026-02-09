import { query } from './src/config/db.js';

async function debugCounselors() {
    try {
        const counselors = await query(
            "SELECT user_id, full_name, role FROM user_master WHERE role = 'counselor'",
            []
        );
        console.log('All Counselors:');
        counselors.rows.forEach(c => {
            console.log(`|${c.full_name}| (ID: ${c.user_id})`);
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

debugCounselors();
