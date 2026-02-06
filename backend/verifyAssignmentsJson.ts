import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function verifyFixJson() {
    try {
        console.log('🔍 Verifying Assignments (JSON Result)...\n');

        const users = await query(
            "SELECT full_name, role, assigned_counsellor_id FROM user_master WHERE full_name ILIKE '%Ekta%' OR full_name ILIKE '%Hasti%'"
        );
        console.log('Users:', JSON.stringify(users.rows, null, 2));

        const slips = await query(
            `SELECT s.slip_no, s.student_name, s.counsellor_name, s.counsellor_id 
             FROM requisitionslip_master s 
             JOIN user_master u ON s.student_id = u.user_id 
             WHERE u.full_name ILIKE '%Ekta%' OR u.full_name ILIKE '%Hasti%'`
        );
        console.log('Slips:', JSON.stringify(slips.rows, null, 2));

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

verifyFixJson();
