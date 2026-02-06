import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function addRemarksColumn() {
    try {
        const check = await query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'requisitionslip_master' AND column_name = 'remarks';
        `);

        if (check.rows.length === 0) {
            console.log('Adding remarks column to requisitionslip_master...');
            await query('ALTER TABLE requisitionslip_master ADD COLUMN remarks TEXT');
            console.log('✅ Column added successfully.');
        } else {
            console.log('✅ Remarks column already exists.');
        }
    } catch (e) {
        console.error('Error:', e.message);
    } finally {
        process.exit();
    }
}

addRemarksColumn();
