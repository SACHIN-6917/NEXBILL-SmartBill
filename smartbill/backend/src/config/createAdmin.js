const bcrypt = require('bcryptjs');
require('./env');
const { pool } = require('./db');

const createAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const fullName = process.env.ADMIN_NAME || 'System Admin';

  if (!email || !password) {
    console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('Error: ADMIN_PASSWORD must be at least 8 characters.');
    process.exit(1);
  }

  const client = await pool.connect();
  try {
    const roleRes = await client.query("SELECT id FROM roles WHERE name = 'Admin'");
    if (roleRes.rows.length === 0) {
      throw new Error("Admin role not found. Run 'npm run db:seed' first.");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await client.query(
      `INSERT INTO users (role_id, full_name, email, password_hash)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, full_name, email, is_active, created_at`,
      [roleRes.rows[0].id, fullName, email.toLowerCase(), passwordHash]
    );

    if (result.rows.length === 0) {
      console.log(`Admin user with email '${email}' already exists.`);
    } else {
      console.log('Admin user created:', result.rows[0]);
    }
  } catch (err) {
    console.error('Failed to create admin user:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
};

createAdmin();
