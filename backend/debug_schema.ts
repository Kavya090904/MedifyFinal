
import { query } from './src/config/db.js';

async function debugSchema() {
    try {
        console.log('Checking database schema...');

        const tables = ['users', 'user_master', 'counselor_master'];

        for (const table of tables) {
            console.log(`\n--- Checking table: ${table} ---`);
            const existsRes = await query(
                "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1)",
                [table]
            );

            const exists = existsRes.rows[0].exists;
            console.log(`Table '${table}' exists: ${exists}`);

            if (exists) {
                const columnsRes = await query(
                    "SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 ORDER BY ordinal_position",
                    [table]
                );
                console.log(`Columns in '${table}':`);
                columnsRes.rows.forEach(row => {
                    console.log(`  - ${row.column_name} (${row.data_type}, ${row.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'})`);
                });
            }
        }

    } catch (error) {
        console.error('Error debugging schema:', error);
    } finally {
        process.exit(0);
    }
}

debugSchema();
