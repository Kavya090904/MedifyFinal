
import { query } from './src/config/db';
import dotenv from 'dotenv';

dotenv.config();

const findRikita = async () => {
    try {
        const result = await query(
            "SELECT user_id, full_name, email, role, department FROM user_master WHERE LOWER(full_name) LIKE '%rikita%'",
            []
        );
        console.log('User found:', result.rows);
    } catch (err) {
        console.error('Error finding user:', err);
    }
};

findRikita();
