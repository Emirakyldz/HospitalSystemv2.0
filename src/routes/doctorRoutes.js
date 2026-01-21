const express = require('express');
const router = express.Router();
const controller = require('../controllers/DoctorController');
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// Public: List all doctors
router.get('/', controller.getAllDoctors);

// Public: Get one doctor (useful for profile pages)
router.get('/:id', controller.getDoctorById);

// Admin Only: Update, Delete
router.put('/:id', [verifyToken, authorizeRoles('admin')], controller.updateDoctor);
router.delete('/:id', [verifyToken, authorizeRoles('admin')], controller.deleteDoctor);

module.exports = router;
