import { query } from './src/config/db.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

async function debugEktaToFile() {
    try {
        const result = {
            user: null,
            slips: []
        };

        // 1. Get Ekta's User Details
        const userRes = await query("SELECT user_id, full_name, email, assigned_counsellor_id FROM user_master WHERE full_name ILIKE '%Ekta%' OR email ILIKE '%ekta%'");

        if (userRes.rows.length > 0) {
            result.user = userRes.rows[0];
            // 2. Check Slips
            const slips = await query("SELECT * FROM requisitionslip_master WHERE student_id = $1", [userRes.rows[0].user_id]);
            // @ts-ignore
            result.slips = slips.rows;
        }

        fs.writeFileSync('debug_ekta_output.json', JSON.stringify(result, null, 2));
        console.log('Written to debug_ekta_output.json');

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

debugEktaToFile();
