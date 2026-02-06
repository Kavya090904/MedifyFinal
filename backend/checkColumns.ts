import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

import fs from 'fs';

async function checkColumns() {
    try {
        console.log('Checking user_master columns...');
        const res = await query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'requisitionslip_master'
            ORDER BY column_name
        `);
        fs.writeFileSync('columns.json', JSON.stringify(res.rows, null, 2));
        console.log('Written to columns.json');
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

checkColumns();
