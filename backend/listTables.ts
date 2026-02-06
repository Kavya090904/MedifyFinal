import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function listTables() {
    try {
        console.log('Listing tables...');
        const res = await query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log(JSON.stringify(res.rows, null, 2));
    } catch (error: any) {
        console.error('Error:', error.message);
    } finally {
        process.exit();
    }
}

listTables();
