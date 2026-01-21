const express = require('express');
const router = express.Router();
const controller = require('../controllers/AppointmentController');
const verifyToken = require('../middleware/authMiddleware');

// Public Routes (Patient Flow)
router.post('/', controller.createAppointment); // Anyone can book
router.get('/search/:pesel', controller.getAppointmentsByPesel); // Check by PESEL

// Protected Routes (Doctors/Admin)
router.get('/', verifyToken, controller.getAppointments); // Doctors see theirs, Admin all
router.delete('/:id', verifyToken, controller.deleteAppointment); // Cancel/Delete

module.exports = router;
