import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function fixAssignmentsUnified() {
    try {
        console.log('🔍 Fixing Duplicate Columns...');
        
        // 1. Find Counselor Vaishali
        const counselorRes = await query(
            "SELECT user_id, full_name FROM user_master WHERE full_name ILIKE '%Vaishali%' OR email ILIKE '%vaishali%'"
        );
        
        if (counselorRes.rows.length === 0) {
            console.log('❌ Counselor Vaishali not found!');
            process.exit(1);
        }
        
        const counselorId = counselorRes.rows[0].user_id;
        const counselorName = counselorRes.rows[0].full_name;
        console.log(`✅ Using Counselor: ${counselorName} (${counselorId})`);

        // 2. Find Students
        const studentsRes = await query(
            "SELECT user_id, full_name FROM user_master WHERE full_name ILIKE '%Ekta%' OR full_name ILIKE '%Hasti%'"
        );

        for (const student of studentsRes.rows) {
            console.log(`\n👤 Processing: ${student.full_name}`);
            
            // 3. Update BOTH columns in user_master
            // single 'l'
            await query("UPDATE user_master SET assigned_counselor_id = $1 WHERE user_id = $2", [counselorId, student.user_id]);
            // double 'l'
            await query("UPDATE user_master SET assigned_counsellor_id = $1 WHERE user_id = $2", [counselorId, student.user_id]);
            
            console.log(`   ✅ Updated user_master (both spellings)`);

            // 4. Update slips
            await query(
                "UPDATE requisitionslip_master SET counsellor_id = $1, counsellor_name = $2 WHERE student_id = $3",
                [counselorId, counselorName, student.user_id]
            );
            console.log(`   ✅ Updated slips`);
        }

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

fixAssignmentsUnified();
