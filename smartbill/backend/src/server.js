const app = require('./app');
const env = require('./config/env');
const { pool } = require('./config/db');

const server = app.listen(env.port, () => {
  console.log(`SmartBill backend running in ${env.nodeEnv} mode on port ${env.port}`);
});

const shutdown = async (signal) => {
  console.log(`\n${signal} received. Closing server and database pool...`);
  server.close(async () => {
    await pool.end();
    console.log('Shutdown complete.');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
