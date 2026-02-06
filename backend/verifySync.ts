import { query } from './src/config/db.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

async function verifySync() {
    try {
        const users = await query(`
            SELECT full_name, assigned_counselor_id, assigned_counsellor_id 
            FROM user_master 
            WHERE assigned_counselor_id IS NOT NULL OR assigned_counsellor_id IS NOT NULL
        `);

        fs.writeFileSync('verify_sync_output.json', JSON.stringify(users.rows, null, 2));
        console.log('Verification data written to verify_sync_output.json');

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

verifySync();
