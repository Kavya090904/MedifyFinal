import { query } from '../config/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setup() {
    try {
        console.log('Reading schema.sql...');
        const schemaPath = path.join(__dirname, '../../schema.sql');
        const sql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing schema...');
        // Split by semicolon and run each command
        const commands = sql.split(';').filter(cmd => cmd.trim());

        for (const cmd of commands) {
            if (cmd.trim()) {
                await query(cmd);
            }
        }

        console.log('✅ Database setup complete! All tables created.');
        process.exit(0);
    } catch (error: any) {
        console.error('❌ Setup failed:', error.message);
        process.exit(1);
    }
}

setup();
