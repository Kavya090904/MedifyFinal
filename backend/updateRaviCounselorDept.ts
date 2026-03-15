import { query } from './src/config/db';
import dotenv from 'dotenv';

dotenv.config();

const updateRaviCounselorDept = async () => {
    try {
        // First check the actual columns in counselor_master
        console.log('Checking counselor_master columns...');
        const cols = await query(
            `SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'counselor_master' ORDER BY ordinal_position`,
            []
        );
        console.log('Columns:', cols.rows);

        // Check current state
        console.log('\nChecking Ravi Sir in counselor_master...');
        const before = await query(
            `SELECT * FROM counselor_master WHERE full_name = 'Ravi Sir'`,
            []
        );
        console.log('Before update:', before.rows);

        // Update department from CE to IT
        console.log('\nUpdating department to IT...');
        const result = await query(
            `UPDATE counselor_master SET department = 'IT', updated_at = CURRENT_TIMESTAMP WHERE full_name = 'Ravi Sir' RETURNING *`,
            []
        );
        console.log('After update:', result.rows);

        if (result.rowCount === 0) {
            console.log('No rows updated.');
        } else {
            console.log(`\n✅ Successfully updated Ravi Sir's department to IT in counselor_master!`);
        }
    } catch (err) {
        console.error('Error:', err);
    }
    process.exit(0);
};

updateRaviCounselorDept();
