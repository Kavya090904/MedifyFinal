import { query } from './src/config/db.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

async function checkOrphans() {
    try {
        console.log('Looking for users...');
        const users = await query("SELECT user_id, full_name, email, role, assigned_counsellor_id FROM user_master WHERE email IN ('ekta@charusat.edu.in', 'hasti@university.edu.in', 'vaishali@medify.com', 'couselor@medify.com') OR full_name LIKE '%Vaishali%' OR full_name LIKE '%Ekta%' OR full_name LIKE '%Hasti%'");
        fs.writeFileSync('check_assignments_output.json', JSON.stringify(users.rows, null, 2));
        console.log('Output written to check_assignments_output.json');
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

checkOrphans();
