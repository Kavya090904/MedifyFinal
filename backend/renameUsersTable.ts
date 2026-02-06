import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function renameTable() {
    console.log('Renaming users table to user_master...');
    try {
        await query('ALTER TABLE IF EXISTS "users" RENAME TO "user_master"');
        console.log('Table renamed successfully!');
    } catch (e) {
        console.error('Error renaming table:', e);
    }
    process.exit(0);
}

renameTable();
