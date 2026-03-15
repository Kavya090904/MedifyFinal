
import { query } from './src/config/db';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

const updatePassword = async () => {
    const email = 'rikita@medify.com';
    const newPassword = 'password123';

    try {
        console.log(`Updating password for ${email}...`);

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(newPassword, salt);

        const result = await query(
            "UPDATE user_master SET password_hash = $1 WHERE email = $2 RETURNING full_name, email",
            [passwordHash, email]
        );

        if (result.rows.length > 0) {
            console.log('Password updated successfully for:', result.rows[0]);
            console.log(`New password is: ${newPassword}`);
        } else {
            console.log('User not found.');
        }

    } catch (err) {
        console.error('Error updating password:', err);
    }
};

updatePassword();
