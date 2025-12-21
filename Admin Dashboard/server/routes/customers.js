const express = require('express');
const router = express.Router();
const customersController = require('../controllers/customersController');

// Routes
router.get('/', customersController.getAll);
router.get('/:id/orders', customersController.getOrders);
router.post('/', customersController.create);
router.delete('/:id', customersController.delete_);
router.get('/analytics/new-per-month', customersController.getNewPerMonth);
router.get('/analytics/types', customersController.getCustomerTypes);
router.get('/analytics/top-regions', customersController.getTopRegions);

module.exports = router;
