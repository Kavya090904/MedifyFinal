import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function debug() {
    try {
        console.log('--- Counselor Users ---');
        const counselors = await query("SELECT user_id, full_name, email FROM user_master WHERE role = 'counselor'");
        console.table(counselors.rows);

        console.log('\n--- Slips in requisitionslip_master ---');
        const slips = await query("SELECT slip_no, student_name, counsellor_id, counsellor_name, approval_status FROM requisitionslip_master");
        console.table(slips.rows);

        if (counselors.rows.length > 0) {
            const firstCounselorId = counselors.rows[0].user_id;
            console.log(`\n--- Verification for ${counselors.rows[0].email} (${firstCounselorId}) ---`);
            const matched = slips.rows.filter(s => s.counsellor_id === firstCounselorId);
            console.log(`Matched slips: ${matched.length}`);
            if (matched.length > 0) {
                console.table(matched);
            }
        }

    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

debug();
