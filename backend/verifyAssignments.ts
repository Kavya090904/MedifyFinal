import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function verifyFix() {
    try {
        console.log('🔍 Verifying Assignments...\n');

        // Check Users
        console.log('1. User Assignments (Ekta & Hasti):');
        const users = await query(
            "SELECT full_name, role, assigned_counsellor_id FROM user_master WHERE full_name ILIKE '%Ekta%' OR full_name ILIKE '%Hasti%'"
        );
        console.table(users.rows);

        // Check Slips
        console.log('\n2. Slips for these users:');
        const slips = await query(
            `SELECT s.slip_no, s.student_name, s.counsellor_name, s.counsellor_id 
             FROM requisitionslip_master s 
             JOIN user_master u ON s.student_id = u.user_id 
             WHERE u.full_name ILIKE '%Ekta%' OR u.full_name ILIKE '%Hasti%'`
        );
        console.table(slips.rows);

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

verifyFix();
