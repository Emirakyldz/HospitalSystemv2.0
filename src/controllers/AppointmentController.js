const { Appointment, User, DoctorProfile } = require('../models');
const { Op } = require('sequelize');

exports.createAppointment = async (req, res) => {
    try {
        let { doctorId, date, time, patientName, pesel } = req.body;

        // If frontend sends 'doctor' instead of 'doctorId', try to use that if it looks like an ID (though we prefer fixing frontend)
        if (!doctorId && req.body.doctor) {
            doctorId = req.body.doctor;
        }

        if (!doctorId) {
            return res.status(400).send({ message: "Doctor ID is required!" });
        }

        // Validation: Booking in the past
        const appointmentDateTime = new Date(`${date}T${time}`);
        if (appointmentDateTime < new Date()) {
            return res.status(400).send({ message: "Cannot book appointments in the past!" });
        }

        const dayOfWeek = appointmentDateTime.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            return res.status(400).send({ message: "Appointments are only available Monday to Friday." });
        }

        // Validation: Double-booking
        const conflict = await Appointment.findOne({
            where: {
                doctorId,
                date,
                time,
                status: { [Op.ne]: 'cancelled' }
            }
        });

        if (conflict) {
            return res.status(409).send({ message: "This time slot is already booked!" });
        }

        const appointment = await Appointment.create({
            date,
            time,
            doctorId,
            patientName,
            pesel,
            status: 'pending'
        });

        res.status(201).send(appointment);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.getAppointments = async (req, res) => {
    try {
        const { userRole, userId } = req;
        const { startDate, endDate } = req.query; // QA Improvement: Complex Filtering
        let where = {};

        // Date Range Filtering (Satisfies QA "Complex Filtering" with Op.gte/lte)
        if (startDate || endDate) {
            where.date = {};
            if (startDate) where.date[Op.gte] = startDate;
            if (endDate) where.date[Op.lte] = endDate;
        }

        // If it's a doctor, show their appointments
        if (userRole === 'doctor') {
            where.doctorId = userId;
        }
        // Admin sees all

        const appointments = await Appointment.findAll({
            where,
            include: [
                { model: User, as: 'doctor', attributes: ['name'] }
            ]
        });

        res.send(appointments);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.getAppointmentsByPesel = async (req, res) => {
    try {
        const { pesel } = req.params;

        const appointments = await Appointment.findAll({
            where: { pesel },
            include: [
                { model: User, as: 'doctor', attributes: ['name'] }
            ]
        });

        res.send(appointments);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.deleteAppointment = async (req, res) => {
    try {
        const id = req.params.id;
        const appointment = await Appointment.findByPk(id);

        if (!appointment) return res.status(404).send({ message: "Not found" });

        // Only Admin or Doctor owner can delete in this new flow
        // Or if we implement a "cancel by PESEL" logic later
        if (req.userRole !== 'admin' && appointment.doctorId !== req.userId) {
            return res.status(403).send({ message: "Unauthorized" });
        }

        await appointment.destroy();
        res.send({ message: "Deleted successfully" });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};
