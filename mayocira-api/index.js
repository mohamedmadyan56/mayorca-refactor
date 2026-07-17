require('dotenv').config();
const validateEnv = require('./config/env');
validateEnv();

const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('./config/cors');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');
const connectDB = require('./config/db');

const app = express();

// Connect MongoDB
connectDB();

// Security
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

app.use(cors);

// Body Parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Logging
app.use(
  morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
    skip: (req) => req.url === '/api/health',
  })
);

// Static Files
app.use(
  '/uploads',
  express.static('uploads', {
    maxAge: '30d',
    immutable: true,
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

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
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
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;