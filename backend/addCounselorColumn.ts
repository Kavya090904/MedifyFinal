import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function addCounselorColumn() {
    console.log('Adding assigned_counsellor_id to user_master...');
    try {
        await query(`
            ALTER TABLE user_master 
            ADD COLUMN IF NOT EXISTS assigned_counsellor_id UUID REFERENCES user_master(id)
        `);
        console.log('Column added successfully!');
    } catch (e) {
        console.error('Error adding column:', e);
    }
    process.exit(0);
}

addCounselorColumn();
