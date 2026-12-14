require('dotenv').config();

const cors = require('cors');
const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');
const { startReminderCron } = require('./jobs/reminderCron');

const app = express();

app.use(cors());
app.use(express.json({ limit: '15mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/prescriptions', prescriptionRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'HerbaScan AI API is running' });
});

app.use((req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message =
    statusCode < 500 ||
    statusCode === 502 ||
    statusCode === 503 ||
    statusCode === 504
      ? error.message
      : 'Internal server error.';

  if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with that unique value already exists.';
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Request data failed validation.';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Request contains an invalid value.';
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  return res.status(statusCode).json({ message });
});

const startServer = async () => {
  await connectDB();
  startReminderCron();

  const port = process.env.PORT || 5000;
  const server = app.listen(port, () => {
    console.log(`HerbaScan AI API listening on port ${port}`);
  });

  return server;
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}

module.exports = { app, startServer };