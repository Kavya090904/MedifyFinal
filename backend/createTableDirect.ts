import { query } from './src/config/db.js';
import dotenv from 'dotenv';
dotenv.config();

async function createTable() {
    console.log('Creating requisitionslip_master table...');
    try {
        await query(`
            CREATE TABLE IF NOT EXISTS requisitionslip_master (
                slip_no SERIAL PRIMARY KEY,
                institute_id INT,
                department_name VARCHAR(255),
                student_id UUID REFERENCES users(id),
                student_name VARCHAR(255),
                phone_no VARCHAR(20),
                date DATE DEFAULT CURRENT_DATE,
                counsellor_id UUID REFERENCES users(id),
                counsellor_name VARCHAR(255),
                approval_status VARCHAR(50) DEFAULT 'pending',
                emergency_case VARCHAR(10) DEFAULT 'no',
                description TEXT,
                service_type VARCHAR(100),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('Table created successfully!');
    } catch (e) {
        console.error('Error creating table:', e);
    }
    process.exit(0);
}

createTable();
