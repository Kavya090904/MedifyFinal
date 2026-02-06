import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function migrate() {
    console.log('Renaming id to counselor_id in counselor_master...');
    try {
        await query('ALTER TABLE counselor_master RENAME COLUMN id TO counselor_id;');
        console.log('Successfully renamed column.');

        // Let's also verify the current structure
        const result = await query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'counselor_master';");
        console.log('Current structure of counselor_master:');
        console.table(result.rows);
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        process.exit();
    }
}

migrate();
