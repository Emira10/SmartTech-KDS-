const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from parent directory (Admin Dashboard folder)
app.use(express.static(path.join(__dirname, '..')));

// Import routes
const categoriesRoutes = require('./routes/categories');
const productsRoutes = require('./routes/products');
const customersRoutes = require('./routes/customers');
const salesRoutes = require('./routes/sales');
const settingsRoutes = require('./routes/settings');
const dashboardRoutes = require('./routes/dashboard');
const companyRoutes = require('./routes/company');

// Health check
app.get('/api/health', (req, res) => {
    const db = require('./src/db');
    res.json({ ok: true, db: db.isOpen(), version: '1.0.0' });
});

// Mount routes
app.use('/api/categories', categoriesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/customers', customersRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/company', companyRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

module.exports = app;
