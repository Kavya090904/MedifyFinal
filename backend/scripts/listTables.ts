import { query } from '../src/config/db.js';

async function main() {
  try {
    const res = await query("SELECT tablename FROM pg_tables WHERE schemaname = 'public'");
    console.log('Public tables:', res.rows.map(r => r.tablename));
  } catch (err) {
    console.error('Error listing tables:', err);
  } finally {
    process.exit(0);
  }
}

main();
