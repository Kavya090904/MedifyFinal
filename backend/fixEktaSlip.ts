import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function fixEktaSlip() {
    try {
        console.log('🔧 Fixing Ekta\'s Slip...');

        // 1. Get Counselor ID (Vaishali)
        // We know it from previous output: 4a9d32e1-6779-482f-a0cf-6a14d8e43746
        const counselorId = '4a9d32e1-6779-482f-a0cf-6a14d8e43746';
        // Or fetch to be safe
        const cRes = await query("SELECT full_name FROM user_master WHERE user_id = $1", [counselorId]);
        const counselorName = cRes.rows[0].full_name;

        // 2. Update Slips for D24CE161 (Ekta)
        // Targeting by student_id we found: ef04aa86-0b4b-47e4-ae2e-e15884e46f8f
        const studentId = 'ef04aa86-0b4b-47e4-ae2e-e15884e46f8f';

        const res = await query(
            "UPDATE requisitionslip_master SET counsellor_id = $1, counsellor_name = $2 WHERE student_id = $3 AND counsellor_id IS NULL",
            [counselorId, counselorName, studentId]
        );

        console.log(`✅ Updated ${res.rowCount} slips for Ekta (D24CE161).`);

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

fixEktaSlip();
