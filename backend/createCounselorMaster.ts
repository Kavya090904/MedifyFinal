import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function migrate() {
    console.log('--- Creating counselor_master Table & Migrating Data ---');

    try {
        // 1. Create Table
        console.log('Creating table...');
        await query(`
            CREATE TABLE IF NOT EXISTS counselor_master (
                id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                user_id UUID NOT NULL REFERENCES user_master(user_id) ON DELETE CASCADE UNIQUE,
                full_name VARCHAR(255) NOT NULL,
                department VARCHAR(100),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Table created.');

        // 2. Migrate Existing Counselors
        console.log('Migrating existing counselors...');
        const result = await query(`
            INSERT INTO counselor_master (user_id, full_name, department)
            SELECT user_id, full_name, department
            FROM user_master
            WHERE role = 'counselor'
            ON CONFLICT (user_id) DO UPDATE 
            SET full_name = EXCLUDED.full_name, 
                department = EXCLUDED.department,
                updated_at = CURRENT_TIMESTAMP
            RETURNING user_id, full_name
        `);

        console.log(`✅ Migrated/Updated ${result.rows.length} counselors:`);
        result.rows.forEach(r => console.log(`- ${r.full_name} (${r.id})`));

        process.exit(0);
    } catch (e) {
        console.error('❌ Migration failed:', e);
        process.exit(1);
    }
}

migrate();
