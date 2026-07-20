require('dotenv').config();
const validateEnv = require('./config/env');
validateEnv();

const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const cors = require('./config/cors');
const { generalLimiter, authLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');
const connectDB = require('./config/db');

const app = express();

// Connect MongoDB
connectDB();

// Request ID
app.use((req, res, next) => {
  req.id = uuidv4();
  res.setHeader('X-Request-Id', req.id);
  next();
});

// Security
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

app.use(cors);

// Rate Limiting
app.use('/api/', generalLimiter);
app.use('/api/auth', authLimiter);

// Body Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(
  morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
    skip: (req) => req.url === '/api/health',
  })
);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/pilgrims', require('./routes/pilgrims'));
app.use('/api/trips', require('./routes/trips'));
app.use('/api/delegates', require('./routes/delegates'));
app.use('/api/employees', require('./routes/employees'));
app.use('/api/groups', require('./routes/groups'));
app.use('/api/flight-routes', require('./routes/flightRoutes'));
app.use('/api/contracts', require('./routes/contracts'));
app.use('/api/documents', require('./routes/documents'));
app.use('/api/hajj-applicants', require('./routes/hajjApplicants'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/templates', require('./routes/templates'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/activities', require('./routes/activities'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/files', require('./routes/files'));

// Health Check
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.json({
    success: true,
    data: {
      status: dbState === 1 ? 'ok' : 'degraded',
      environment: process.env.NODE_ENV,
      database: dbStatus[dbState] || 'unknown',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      requestId: req.id,
    },
  });
});


// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found`,
    },
  });
});

// Error Handler
app.use(errorHandler);
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful Shutdown
const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
    process.exit(0); // everything is okay
  });
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = app;