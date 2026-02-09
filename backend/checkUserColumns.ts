import { query } from './src/config/db.js';

async function checkColumns() {
    try {
        const res = await query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'user_master'
        `);
        console.log('Columns in user_master:');
        console.log(JSON.stringify(res.rows, null, 2));
        process.exit(0);
    } catch (error: any) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

checkColumns();
