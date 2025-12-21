const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

// Routes
router.get('/top-products', dashboardController.getTopProducts);
router.get('/monthly-sales', dashboardController.getMonthlySales);
router.get('/low-stock-products', dashboardController.getLowStockProducts);
router.get('/yearly-comparison', dashboardController.getYearlyComparison);
router.get('/inventory', dashboardController.getInventory);
router.get('/stats', dashboardController.getStats);

module.exports = router;
