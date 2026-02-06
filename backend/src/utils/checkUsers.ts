import { query } from '../config/db.js';

async function checkUsers() {
    try {
        const res = await query('SELECT user_id, full_name, email, role FROM user_master');
        console.log('--- Current Users in Database ---');
        console.table(res.rows);
        process.exit(0);
    } catch (error: any) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

checkUsers();
