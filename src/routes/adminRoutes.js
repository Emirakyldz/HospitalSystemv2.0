const express = require('express');
const router = express.Router();
const controller = require('../controllers/AdminController');
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

router.get('/stats', [verifyToken, authorizeRoles('admin')], controller.getStats);

module.exports = router;
