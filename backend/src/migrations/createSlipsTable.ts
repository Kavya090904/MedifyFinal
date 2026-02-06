import { query } from '../config/db.js';

async function migrate() {
    console.log('Starting migration: creating requisitionslip_master table...');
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
        console.log('Migration successful: requisitionslip_master table created.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
