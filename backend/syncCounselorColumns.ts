import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function syncCounselorColumns() {
    try {
        console.log('🔄 Syncing Counselor ID columns...');

        // Update single 'l' from double 'l' if single is null
        const result1 = await query(`
            UPDATE user_master 
            SET assigned_counselor_id = assigned_counsellor_id 
            WHERE assigned_counselor_id IS NULL AND assigned_counsellor_id IS NOT NULL
        `);
        console.log(`✅ Updated ${result1.rowCount} rows: Copied double-l to single-l`);

        // Update double 'l' from single 'l' if double is null (just in case)
        const result2 = await query(`
            UPDATE user_master 
            SET assigned_counsellor_id = assigned_counselor_id 
            WHERE assigned_counsellor_id IS NULL AND assigned_counselor_id IS NOT NULL
        `);
        console.log(`✅ Updated ${result2.rowCount} rows: Copied single-l to double-l`);

        // Verify results
        const users = await query(`
            SELECT full_name, assigned_counselor_id, assigned_counsellor_id 
            FROM user_master 
            WHERE assigned_counselor_id IS NOT NULL OR assigned_counsellor_id IS NOT NULL
        `);

        console.log('\n📊 Validation (Users with assignments):');
        console.table(users.rows.map(u => ({
            Name: u.full_name,
            'Single L (counselor)': u.assigned_counselor_id,
            'Double L (counsellor)': u.assigned_counsellor_id
        })));

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

syncCounselorColumns();
