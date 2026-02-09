import { query } from './src/config/db.js';

async function debugData() {
    try {
        const students = await query(
            "SELECT full_name, student_id, assigned_counsellor_id FROM user_master WHERE full_name ILIKE '%Shreya%' OR full_name ILIKE '%riya%'",
            []
        );
        console.log('Students JSON:');
        console.log(JSON.stringify(students.rows, null, 2));

        const counselors = await query(
            "SELECT user_id, full_name FROM user_master WHERE role = 'counselor'",
            []
        );
        console.log('Counselors JSON:');
        console.log(JSON.stringify(counselors.rows, null, 2));

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

debugData();
