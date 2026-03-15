
import { query } from './src/config/db';
import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

// Create a direct pool instance with simplified config
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('supabase.co') ? { rejectUnauthorized: false } : false
});

const debugCounselors = async () => {
    try {
        console.log('Fetching counselors...');

        console.log('\n--- Counselor Master (All Rows) ---');
        const cm = await pool.query("SELECT counselor_id, user_id, full_name, department FROM counselor_master");
        console.log(cm.rows);

        console.log('\n--- User Master (Sample Users) ---');
        const um = await pool.query("SELECT user_id, full_name, role, department FROM user_master LIMIT 5");
        console.log(um.rows);

        // Check for users who should be counselors
        if (cm.rows.length > 0) {
            console.log('\n--- Checking User Master for these Counselor IDs ---');
            const userIds = cm.rows.map(r => `'${r.user_id}'`).join(',');
            const check = await pool.query(`SELECT user_id, full_name, role FROM user_master WHERE user_id IN (${userIds})`);
            console.log(check.rows);
        } else {
            console.log('\nNo entries found in counselor_master.');
        }

    } catch (err) {
        console.error('Error debugging counselors:', err);
    } finally {
        await pool.end();
    }
};

debugCounselors();
