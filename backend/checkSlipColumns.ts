import { query } from './src/config/db.js';

async function checkColumns() {
    try {
        const result = await query(
            "SELECT column_name FROM information_schema.columns WHERE table_name = 'requisitionslip_master'",
            []
        );
        console.log('Columns:');
        console.log(JSON.stringify(result.rows.map(r => r.column_name), null, 2));
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkColumns();
