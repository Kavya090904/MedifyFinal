import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function truncateAllData() {
    try {
        console.log('⚠️  Truncating all tables...\n');

        // Use TRUNCATE with CASCADE to force delete even with FK constraints
        await query('TRUNCATE TABLE user_master CASCADE');
        console.log('✅ All users deleted!');

        // Verify
        const check = await query('SELECT COUNT(*) as count FROM user_master');
        console.log(`\n📊 Users remaining: ${check.rows[0].count}`);

        console.log('\n📝 To re-seed users, run:');
        console.log('   npx tsx src/utils/seedAllRoles.ts');

    } catch (error: any) {
        console.error('❌ Error:', error.message);
    } finally {
        process.exit();
    }
}

truncateAllData();
