const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

(async () => {
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('✔ Schema initialized');
    process.exit(0);
  } catch (e) {
    console.error('Schema init failed:', e.message);
    process.exit(1);
  }
})();
