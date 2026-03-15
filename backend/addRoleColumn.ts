
import { query } from './src/config/db.js';

async function separateSchemaUpdate() {
    try {
        console.log('Adding "role" column to user_master...');
        await query(`
            DO $$ 
            BEGIN 
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                               WHERE table_name = 'user_master' AND column_name = 'role') THEN
                    ALTER TABLE user_master ADD COLUMN role VARCHAR(50) DEFAULT 'student';
                    RAISE NOTICE 'Added role column';
                ELSE
                    RAISE NOTICE 'role column already exists';
                END IF;
            END $$;
        `);
        console.log('Schema update complete.');
    } catch (e) {
        console.error('Error updating schema:', e);
    } finally {
        process.exit(0);
    }
}

separateSchemaUpdate();
