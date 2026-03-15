import bcrypt from 'bcryptjs';
import { query } from '../src/config/db.js';

const counselors = [
  {
    full_name: 'Ravi Sir',
    email: 'ravi.sir@medify.com',
    department: 'CE',
    mobile_number: '+911234567890'
  },
  {
    full_name: 'Rikita Counselor',
    email: 'rikita.counselor@medify.com',
    department: 'CE',
    mobile_number: '+919876543210'
  }
];

async function main() {
  try {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('temp-password123', salt);

    for (const counselor of counselors) {
      const existing = await query('SELECT user_id FROM user_master WHERE email = $1', [counselor.email]);
      if (existing.rows.length > 0) {
        console.log(`Counselor already exists: ${counselor.email}`);
        continue;
      }

      const insertSql = `
        INSERT INTO user_master (user_id, full_name, email, password_hash, role, department, mobile_number, is_verified, must_change_password)
        VALUES (gen_random_uuid(), $1, $2, $3, 'counselor', $4, $5, true, false)
      `;
      await query(insertSql, [counselor.full_name, counselor.email, passwordHash, counselor.department, counselor.mobile_number]);
      console.log(`Inserted counselor: ${counselor.full_name} (${counselor.email})`);
    }

    console.log('Done seeding counselors.');
  } catch (error) {
    console.error('Seeding counselors failed:', error);
  } finally {
    process.exit(0);
  }
}

main();
