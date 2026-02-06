import { query } from './src/config/db.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

async function debug() {
    try {
        const res = await query("SELECT email, role, must_change_password FROM user_master WHERE email IN ('hod@medify.com', 'accountant@medify.com', 'pharmacist@medify.com', 'receptionist@medify.com')");
        fs.writeFileSync('debug_users_output.json', JSON.stringify(res.rows, null, 2));
        console.log('Output written to debug_users_output.json');
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

debug();
