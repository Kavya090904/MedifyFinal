import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function clearAllUsers() {
    try {
        console.log('⚠️  Deleting ALL users from user_master...');

        // Delete all users
        const result = await query('DELETE FROM user_master');

        console.log(`✅ Deleted ${result.rowCount} users from the database.`);
        console.log('\n📝 Database is now empty.');
        console.log('Run "npx tsx src/utils/seedAllRoles.ts" to re-seed users.');

    } catch (error: any) {
        console.error('❌ Error:', error.message);
    } finally {
        process.exit();
    }
}

clearAllUsers();
