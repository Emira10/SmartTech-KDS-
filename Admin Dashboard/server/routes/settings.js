const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');

// Routes
router.get('/', settingsController.getAll);
router.get('/backup', settingsController.getBackup);
router.get('/:key', settingsController.getByKey);
router.post('/', settingsController.create);
router.delete('/:key', settingsController.delete_);

module.exports = router;
