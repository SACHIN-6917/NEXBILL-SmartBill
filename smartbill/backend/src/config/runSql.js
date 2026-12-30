const fs = require('fs');
const path = require('path');
const { pool } = require('./db');

const runSqlFile = async () => {
  const fileArg = process.argv[2];
  if (!fileArg) {
    console.error('Usage: node src/config/runSql.js <relative-path-to-sql-file>');
    process.exit(1);
  }

  const sqlPath = path.resolve(__dirname, '../../', fileArg);
  if (!fs.existsSync(sqlPath)) {
    console.error(`SQL file not found: ${sqlPath}`);
    process.exit(1);
  }

  const sql = fs.readFileSync(sqlPath, 'utf8');
  const client = await pool.connect();

  try {
    console.log(`Executing ${fileArg}...`);
    await client.query(sql);
    console.log(`Successfully executed ${fileArg}`);
  } catch (err) {
    console.error(`Error executing ${fileArg}:`, err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
};

runSqlFile();
