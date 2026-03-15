
import { query } from './src/config/db';
import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('supabase.co') ? { rejectUnauthorized: false } : false
});

const fixCounselorRoles = async () => {
    try {
        console.log('Fixing counselor roles...');

        // Update user_master based on existing entries in counselor_master
        const result = await pool.query(`
            UPDATE user_master
            SET role = 'counselor'
            FROM counselor_master
            WHERE user_master.user_id = counselor_master.user_id
            AND user_master.role != 'counselor'
            RETURNING user_master.user_id, user_master.full_name, user_master.role;
        `);

        console.log(`Updated ${result.rowCount} users to counselor role.`);
        console.log('Updated users:', result.rows);

    } catch (err) {
        console.error('Error fixing counselor roles:', err);
    } finally {
        await pool.end();
    }
};

fixCounselorRoles();
