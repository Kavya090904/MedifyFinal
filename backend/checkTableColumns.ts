import { query } from './src/config/db.js';

async function checkColumns() {
    try {
        const res = await query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'requisitionslip_master'
        `);
        console.log('Columns in requisitionslip_master:');
        console.table(res.rows);

        const res2 = await query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'user_master'
        `);
        console.log('Columns in user_master:');
        console.table(res2.rows);

        process.exit();
    } catch (error: any) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

checkColumns();
