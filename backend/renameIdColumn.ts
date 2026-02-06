import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function migrate() {
    console.log('--- Rename id -> user_id in user_master ---');

    try {
        console.log('Renaming column...');
        await query('ALTER TABLE user_master RENAME COLUMN id TO user_id');
        console.log('✅ Column renamed successfully.');

        // Verify
        const result = await query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'user_master' AND column_name = 'user_id'
        `);

        if (result.rows.length > 0) {
            console.log('✅ Verification: user_id column exists.');
        } else {
            throw new Error('Verification failed: user_id column NOT found.');
        }

        process.exit(0);
    } catch (e) {
        console.error('❌ Migration failed:', e);
        process.exit(1);
    }
}

migrate();
