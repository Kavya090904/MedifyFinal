import { query } from './src/config/db.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

async function listAllUsers() {
    try {
        const res = await query('SELECT email, role, must_change_password FROM user_master ORDER BY role');
        fs.writeFileSync('all_users.json', JSON.stringify(res.rows, null, 2));
        console.log('Output written to all_users.json');
        console.log(`Total users: ${res.rows.length}`);
    } catch (e) {
        console.error('Error:', e);
    } finally {
        process.exit();
    }
}

listAllUsers();

