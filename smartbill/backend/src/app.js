const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const db = require('./config/db');
const apiRoutes = require('./routes');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request timeout middleware
app.use((req, res, next) => {
  res.setTimeout(env.requestTimeoutMs, () => {
    if (!res.headersSent) {
      res.status(503).json({
        status: 503,
        code: 'REQUEST_TIMEOUT',
        message: 'Request timed out. Please try again.',
      });
    }
  });
  next();
});

// Health check endpoint (always available even in maintenance mode)
app.get('/api/health', async (req, res) => {
  try {
    const dbTime = await db.checkConnection();
    res.status(200).json({
      status: 'ok',
      service: 'smartbill-backend',
      database: 'connected',
      maintenance: env.maintenanceMode,
      timestamp: dbTime.now,
    });
  } catch (err) {
    res.status(503).json({
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      message: 'Database is unavailable',
    });
  }
});

// Maintenance mode gate
app.use((req, res, next) => {
  if (env.maintenanceMode) {
    return res.status(503).json({
      status: 503,
      code: 'MAINTENANCE_MODE',
      message: 'SmartBill is currently undergoing scheduled maintenance. Please try again later.',
    });
  }
  return next();
});

app.use('/api', apiRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: 404,
    code: 'NOT_FOUND',
    message: 'Route not found',
  });
});

// Central error handler
app.use(errorMiddleware);

module.exports = app;
