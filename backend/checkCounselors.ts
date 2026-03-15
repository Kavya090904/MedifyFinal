
import { query } from './src/config/db';
import dotenv from 'dotenv';

dotenv.config();

const checkCounselors = async () => {
    try {
        console.log('Checking counselors in database...');
        const res = await query("SELECT user_id, full_name, role, department FROM user_master WHERE role = 'counselor'", []);
        console.log('Counselors found:', res.rows);

        console.log('Checking all departments present in user_master:');
        const deptRes = await query("SELECT DISTINCT department FROM user_master", []);
        console.log('Departments:', deptRes.rows);
    } catch (err) {
        console.error('Error checking counselors:', err);
    }
};

checkCounselors();
