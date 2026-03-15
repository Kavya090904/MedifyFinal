import { query } from './src/config/db';
import dotenv from 'dotenv';

dotenv.config();

const updateRaviDepartment = async () => {
    try {
        // First check current state
        console.log('Checking Ravi Sir current department...');
        const before = await query(
            "SELECT user_id, full_name, email, department FROM user_master WHERE email = 'ravi.sir@medify.com'",
            []
        );
        console.log('Before update:', before.rows);

        // Update department from CE to IT
        console.log('\nUpdating department to IT...');
        const result = await query(
            "UPDATE user_master SET department = 'IT' WHERE email = 'ravi.sir@medify.com' RETURNING user_id, full_name, email, department",
            []
        );
        console.log('After update:', result.rows);

        if (result.rowCount === 0) {
            console.log('No rows updated. Ravi Sir not found with that email.');
        } else {
            console.log(`\n✅ Successfully updated Ravi Sir's department to IT!`);
        }
    } catch (err) {
        console.error('Error updating department:', err);
    }
    process.exit(0);
};

updateRaviDepartment();
