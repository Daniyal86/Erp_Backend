const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
require('dotenv').config();

const sequelize = require('./config/database');
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const libraryRoutes = require('./modules/library/library.routes');
const admissionRoutes = require('./modules/admissions/routes/admission.routes');
const studentRoutes = require('./modules/students/routes/student.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Welcome Route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to JMCT ERP API - Phase 4 Student Module Enabled',
    version: '1.4.0'
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/admissions', admissionRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/dashboard', dashboardRoutes);


// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Resource not found',
    data: null
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
    data: null
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Authenticate with DB
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    // Even if DB fails, we listen so user can see it's trying
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT} (Warning: No DB connection)`);
    });
  }
}

startServer();
