const express = require('express');
const router = express.Router();
const categoriesController = require('../controllers/categoriesController');

// Routes
router.get('/', categoriesController.getAll);
router.post('/', categoriesController.create);
router.delete('/:id', categoriesController.delete_);

module.exports = router;
