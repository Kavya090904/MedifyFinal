import { query } from '../src/config/db.js';

async function main() {
  try {
    const res = await query('SELECT * FROM counselor_master');
    console.log('counselor_master rows:', res.rows);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}

main();
