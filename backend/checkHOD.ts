import { query } from './src/config/db.js';

async function checkHOD() {
    try {
        const result = await query(
            "SELECT user_id, full_name, role, department FROM user_master WHERE role = 'hod'",
            []
        );
        console.log('HOD Users in system:');
        console.table(result.rows);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkHOD();
