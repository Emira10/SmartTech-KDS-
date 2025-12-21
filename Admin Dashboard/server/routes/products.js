const express = require('express');
const router = express.Router();
const productsController = require('../controllers/productsController');

// Routes
router.get('/', productsController.getAll);
router.get('/stats/summary', productsController.getStats);
router.post('/', productsController.create);
router.put('/:id', productsController.update);
router.delete('/:id', productsController.delete_);
router.get('/sales-by-product', productsController.getSalesByProduct);
router.get('/sales-by-category', productsController.getSalesByCategory);

module.exports = router;
