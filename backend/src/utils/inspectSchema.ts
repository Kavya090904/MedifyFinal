import { Pool } from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('supabase.co') ? { rejectUnauthorized: false } : false
});

async function inspectSchema() {
    try {
        console.log('Inspecting user_master schema...');

        // Check user_master columns
        const res = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'user_master'
    `);

        if (res.rows.length === 0) {
            console.log('❌ Table user_master not found!');
        } else {
            console.log('✅ Found user_master columns:');
            console.table(res.rows);
        }

    } catch (err: any) {
        console.error('❌ Schema inspection failed:', err.message);
    } finally {
        await pool.end();
    }
}

inspectSchema();
