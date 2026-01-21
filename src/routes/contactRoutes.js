const express = require('express');
const router = express.Router();
const controller = require('../controllers/ContactController');
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// Public: Send Message
router.post('/', controller.createContact);

// Admin Only: View Messages
router.get('/', [verifyToken, authorizeRoles('admin')], controller.getContacts);

module.exports = router;
