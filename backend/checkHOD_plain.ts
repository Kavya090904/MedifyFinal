import { query } from './src/config/db.js';

async function checkHOD() {
    try {
        const result = await query(
            "SELECT user_id, full_name, role, department FROM user_master WHERE role = 'hod'",
            []
        );
        console.log('HOD Users:');
        result.rows.forEach(row => {
            console.log(`- ${row.full_name} (ID: ${row.user_id}) Role: ${row.role} Dept: ${row.department}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkHOD();
