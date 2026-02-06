import { query } from './src/config/db.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

async function debugStudentByID() {
    try {
        const searchTerm = '%d24ce161%'; // Searching by part of email/name
        const result = {
            user: null,
            slips: []
        };

        // 1. Find User by broad search
        const userRes = await query(
            "SELECT user_id, full_name, email, assigned_counsellor_id FROM user_master WHERE email ILIKE $1 OR full_name ILIKE $1",
            [searchTerm]
        );

        if (userRes.rows.length > 0) {
            result.user = userRes.rows;
            // 2. Check Slips for ALL matching users
            for (const u of userRes.rows) {
                const slips = await query("SELECT * FROM requisitionslip_master WHERE student_id = $1", [u.user_id]);
                // @ts-ignore
                u.slips = slips.rows;
            }
        }

        fs.writeFileSync('debug_student_output.json', JSON.stringify(result, null, 2));
        console.log('Written to debug_student_output.json');

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

debugStudentByID();
