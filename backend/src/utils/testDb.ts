import { Pool } from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

console.log('Testing connection with URL:', process.env.DATABASE_URL);

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function testConnection() {
    try {
        const res = await pool.query('SELECT NOW()');
        console.log('✅ Success! Database connected at:', res.rows[0].now);

        const tables = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
        console.log('Tables in database:', tables.rows.map(r => r.table_name));

        if (!tables.rows.some(r => r.table_name === 'users')) {
            console.error('❌ ERROR: Table "users" does not exist. Did you run the schema.sql?');
        }
    } catch (err: any) {
        console.error('❌ CONNECTION FAILED:', err.message);
    } finally {
        await pool.end();
    }
}

testConnection();
