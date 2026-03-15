
import { query } from './src/config/db';
import dotenv from 'dotenv';

dotenv.config();

const debugCounselors = async () => {
    try {
        console.log('--- Counselor Master ---');
        const cm = await query("SELECT * FROM counselor_master", []);
        console.log(cm.rows);

        console.log('\n--- User Master (All Users) ---');
        const um = await query("SELECT user_id, full_name, role, department, email FROM user_master", []);
        console.log(um.rows);

        console.log('\n--- Join Check ---');
        const join = await query(`
            SELECT um.full_name as user_name, um.role, cm.full_name as counselor_name, cm.department 
            FROM counselor_master cm
            LEFT JOIN user_master um ON cm.user_id = um.user_id
        `, []);
        console.log(join.rows);

    } catch (err) {
        console.error('Error debugging counselors:', err);
    }
};

debugCounselors();
