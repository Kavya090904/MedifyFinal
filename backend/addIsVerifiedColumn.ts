
import { query } from './src/config/db.js';

async function addIsVerifiedColumn() {
    try {
        console.log('Checking if is_verified column exists...');
        const checkRes = await query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'user_master' AND column_name = 'is_verified'
        `);

        if (checkRes.rows.length === 0) {
            console.log('Adding is_verified column...');
            await query(`
                ALTER TABLE user_master 
                ADD COLUMN is_verified BOOLEAN DEFAULT FALSE
            `);
            console.log('Column added successfully.');

            // Set existing users to verified for backward compatibility
            console.log('Setting existing users to verified...');
            await query(`UPDATE user_master SET is_verified = TRUE`);
            console.log('Existing users updated.');
        } else {
            console.log('Column is_verified already exists.');
        }
        process.exit(0);
    } catch (error: any) {
        console.error('Error adding column:', error);
        process.exit(1);
    }
}

addIsVerifiedColumn();
