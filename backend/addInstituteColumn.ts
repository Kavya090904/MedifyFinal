import { query } from './src/config/db.js';

async function migrate() {
    try {
        console.log('Checking for institute column in user_master...');
        const checkResult = await query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'user_master' AND column_name = 'institute'
        `);

        if (checkResult.rows.length === 0) {
            console.log('Adding institute column to user_master...');
            await query(`ALTER TABLE user_master ADD COLUMN institute VARCHAR(255)`);
            console.log('Successfully added institute column.');
        } else {
            console.log('institute column already exists.');
        }
        process.exit(0);
    } catch (error: any) {
        console.error('Migration failed:', error.message);
        process.exit(1);
    }
}

migrate();
