import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function check() {
    try {
        console.log('Checking for requisitionslip_master table...');
        const res = await query("SELECT to_regclass('public.requisitionslip_master')");
        if (res.rows[0].to_regclass) {
            console.log('Table EXISTS: requisitionslip_master');
        } else {
            console.log('Table DOES NOT EXIST: requisitionslip_master');
        }
    } catch (e) {
        console.error('Error checking table:', e);
    }
    process.exit(0);
}

check();
