import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function debugEktaSlip() {
    try {
        console.log('🔍 Debugging Ekta...\n');

        // 1. Get Ekta's User Details
        const userRes = await query("SELECT user_id, full_name, email, assigned_counsellor_id FROM user_master WHERE full_name ILIKE '%Ekta%' OR email ILIKE '%ekta%'");

        if (userRes.rows.length === 0) {
            console.log('❌ User Ekta not found!');
            return;
        }

        const ekta = userRes.rows[0];
        console.log('User Found:', ekta);

        // 2. Check Slips for this User ID
        const slips = await query("SELECT * FROM requisitionslip_master WHERE student_id = $1", [ekta.user_id]);

        if (slips.rows.length === 0) {
            console.log('\n❌ No slips found for Ekta.');
        } else {
            console.log(`\n✅ Found ${slips.rows.length} slips for Ekta:`);
            console.table(slips.rows.map(s => ({
                slip_no: s.slip_no,
                status: s.approval_status,
                counsellor: s.counsellor_name,
                counsellor_id: s.counsellor_id
            })));
        }

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

debugEktaSlip();
