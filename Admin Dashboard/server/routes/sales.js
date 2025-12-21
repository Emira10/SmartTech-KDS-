const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');

// Routes
router.get('/', salesController.getAll);

module.exports = router;
