import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function inspectSlips() {
    try {
        console.log('Inspecting slip_master...');

        // Get one row to see columns
        const res = await query('SELECT * FROM slip_master');

        if (res.rows.length === 0) {
            console.log('No slips found.');
        } else {
            console.log('Columns:', Object.keys(res.rows[0]));
            console.log('\nFirst 5 slips:');
            console.log(JSON.stringify(res.rows.slice(0, 5), null, 2));
        }

    } catch (error: any) {
        console.error('Error:', error.message);
    } finally {
        process.exit();
    }
}

inspectSlips();
