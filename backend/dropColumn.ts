import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function dropDuplicateColumn() {
    try {
        console.log('⚠️  Dropping column assigned_counselor_id (single L)...');

        await query('ALTER TABLE user_master DROP COLUMN IF EXISTS assigned_counselor_id');

        console.log('✅ Column dropped successfully.');

        // Verify columns remaining
        console.log('\n🔍 Verifying remaining columns...');
        const res = await query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'user_master' 
            AND column_name LIKE 'assigned_%'
        `);
        console.table(res.rows);

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

dropDuplicateColumn();
