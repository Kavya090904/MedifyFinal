import { query } from './src/config/db';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
    const res = await query(
        `SELECT user_id, full_name, email, department, is_verified, assigned_counsellor_id 
         FROM user_master WHERE role = 'student' AND is_verified = FALSE`,
        []
    );
    console.log('Pending (unverified) students:', JSON.stringify(res.rows, null, 2));
    
    // Also check Ravi Sir's user_id
    const ravi = await query(
        `SELECT user_id FROM user_master WHERE email = 'ravi.sir@medify.com'`,
        []
    );
    console.log('\nRavi Sir user_id:', ravi.rows[0]?.user_id);
    
    process.exit(0);
}
run();
