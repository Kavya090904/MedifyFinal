import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function fixAssignments() {
    try {
        console.log('🔍 Finding User IDs...');

        // 1. Find Counselor Vaishali
        const counselorRes = await query(
            "SELECT user_id, full_name, email FROM user_master WHERE full_name ILIKE '%Vaishali%' OR email ILIKE '%vaishali%' OR email ILIKE '%counselor%'"
        );

        let counselorId;
        // Logic to pick the right counselor if multiple return, but user mentioned "Vaishali mam"
        const vaishali = counselorRes.rows.find(u => u.full_name.toLowerCase().includes('vaishali') || u.email.toLowerCase().includes('vaishali'));

        if (vaishali) {
            counselorId = vaishali.user_id;
            console.log(`✅ Found Counselor: ${vaishali.full_name} (${counselorId})`);
        } else {
            console.log("❌ Could not find counselor named Vaishali. Users found:", counselorRes.rows);
            // Fallback to generic counselor for testing if Vaishali strictly doesn't exist yet (though user implies she does)
            if (counselorRes.rows.length > 0) {
                counselorId = counselorRes.rows[0].user_id;
                console.log(`⚠️ Falling back to counselor: ${counselorRes.rows[0].full_name}`);
            } else {
                console.log("❌ No counselors found at all.");
                process.exit(1);
            }
        }

        // 2. Find Students Ekta and Hasti
        const studentsRes = await query(
            "SELECT user_id, full_name, email FROM user_master WHERE full_name ILIKE '%Ekta%' OR full_name ILIKE '%Hasti%' OR email ILIKE '%ekta%' OR email ILIKE '%hasti%'"
        );

        console.log(`🔍 Found ${studentsRes.rows.length} students matching Ekta/Hasti`);

        for (const student of studentsRes.rows) {
            console.log(`\n👤 Processing User: ${student.full_name} (${student.email})`);

            // 3. Update User Master Assignment
            await query(
                "UPDATE user_master SET assigned_counsellor_id = $1 WHERE user_id = $2",
                [counselorId, student.user_id]
            );
            console.log(`   ✅ Assigned counselor ${counselorId} to user ${student.user_id}`);

            // 4. Update Existing Slips (so they show up in dashboard)
            const updateSlips = await query(
                "UPDATE requisitionslip_master SET counsellor_id = $1, counsellor_name = $2 WHERE student_id = $3",
                [counselorId, vaishali ? vaishali.full_name : 'Counselor', student.user_id]
            );
            console.log(`   ✅ Updated ${updateSlips.rowCount} existing slips.`);
        }

    } catch (e: any) {
        console.error('❌ Error:', e.message);
    } finally {
        process.exit();
    }
}

fixAssignments();
