import { query } from './src/config/db';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const updatePasswords = async () => {
    const newPassword = '123456';
    const counselorEmails = ['ravi.sir@medify.com', 'rikita.counselor@medify.com'];

    try {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(newPassword, salt);

        for (const email of counselorEmails) {
            const result = await query(
                "UPDATE user_master SET password_hash = $1 WHERE email = $2 RETURNING full_name, email",
                [passwordHash, email]
            );

            if (result.rows.length > 0) {
                console.log(`✅ Password updated for: ${result.rows[0].full_name} (${result.rows[0].email})`);
            } else {
                console.log(`❌ User not found: ${email}`);
            }
        }

        console.log(`\nNew password for both counselors: ${newPassword}`);
    } catch (err) {
        console.error('Error updating passwords:', err);
    }
    process.exit(0);
};

updatePasswords();
