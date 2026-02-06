import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function check() {
    try {
        const res = await query(`
            SELECT column_name, is_nullable 
            FROM information_schema.columns 
            WHERE table_name = 'requisitionslip_master';
        `);
        console.table(res.rows);
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

check();
