import { query } from './src/config/db.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

async function debugCounselorData() {
    try {
        console.log('=== Debugging Counselor Data ===\n');

        // 1. Get all users
        console.log('1. All Users:');
        const users = await query('SELECT user_id, full_name, email, role FROM user_master ORDER BY role');
        console.log(JSON.stringify(users.rows, null, 2));

        // 2. Get counselor assignments
        console.log('\n2. Counselor Assignments:');
        try {
            const assignments = await query('SELECT * FROM counselor_assignments');
            console.log(JSON.stringify(assignments.rows, null, 2));
        } catch (e: any) {
            console.log('Table counselor_assignments may not exist:', e.message);
            // Try other possible table names
            try {
                const cm = await query('SELECT * FROM counselor_master');
                console.log('counselor_master:', JSON.stringify(cm.rows, null, 2));
            } catch (e2) {
                console.log('No counselor assignment table found');
            }
        }

        // 3. Get all slips
        console.log('\n3. All Slips:');
        const slips = await query('SELECT slip_id, student_id, student_name, status, counselor_id FROM slip_master');
        console.log(JSON.stringify(slips.rows, null, 2));

        // Save to file for easy viewing
        const debugData = {
            users: users.rows,
            slips: slips.rows
        };
        fs.writeFileSync('debug_counselor_data.json', JSON.stringify(debugData, null, 2));
        console.log('\nData saved to debug_counselor_data.json');

    } catch (error: any) {
        console.error('Error:', error.message);
    } finally {
        process.exit();
    }
}

debugCounselorData();
