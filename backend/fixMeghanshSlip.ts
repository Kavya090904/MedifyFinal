import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function fixMeghanshSlip() {
    try {
        console.log('🔧 Fixing Meghansh\'s Slip...');

        // 1. Get User ID (Meghansh)
        // From debug: c12e8270-f374-4960-bc4c-100a20c77847
        const studentId = 'c12e8270-f374-4960-bc4c-100a20c77847';

        // 2. Get Counselor ID (Vaishali)
        // From debug user record: 4a9d32e1-6779-482f-a0cf-6a14d8e43746
        const counselorId = '4a9d32e1-6779-482f-a0cf-6a14d8e43746';

        // Get Counselor Name
        const cRes = await query("SELECT full_name FROM user_master WHERE user_id = $1", [counselorId]);
        const counselorName = cRes.rows[0].full_name;

        // 3. Update Slips
        const res = await query(
            "UPDATE requisitionslip_master SET counsellor_id = $1, counsellor_name = $2 WHERE student_id = $3 AND counsellor_id IS NULL",
            [counselorId, counselorName, studentId]
        );

        console.log(`✅ Updated ${res.rowCount} slips for Meghansh.`);

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

fixMeghanshSlip();
