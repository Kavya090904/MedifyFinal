import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function clearAllData() {
    try {
        console.log('⚠️  Clearing all data from database...\n');

        // Clear tables in order (child tables first to avoid FK constraints)
        console.log('Deleting from slip_master...');
        const slips = await query('DELETE FROM slip_master');
        console.log(`  Deleted ${slips.rowCount || 0} slips`);

        console.log('Deleting from counselor_master...');
        try {
            const counselors = await query('DELETE FROM counselor_master');
            console.log(`  Deleted ${counselors.rowCount || 0} counselor assignments`);
        } catch (e) {
            console.log('  Table may not exist, skipping...');
        }

        console.log('Deleting from user_master...');
        const users = await query('DELETE FROM user_master');
        console.log(`  Deleted ${users.rowCount || 0} users`);

        console.log('\n✅ Database cleared successfully!');
        console.log('\n📝 To re-seed users, run:');
        console.log('   npx tsx src/utils/seedAllRoles.ts');

    } catch (error: any) {
        console.error('❌ Error:', error.message);
    } finally {
        process.exit();
    }
}

clearAllData();
