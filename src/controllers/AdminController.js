const { Appointment, User, sequelize } = require('../models');

exports.getStats = async (req, res) => {
    try {
        // Group by Doctor
        const stats = await Appointment.findAll({
            attributes: [
                'doctorId',
                [sequelize.fn('COUNT', sequelize.col('Appointment.id')), 'count']
            ],
            include: [
                { model: User, as: 'doctor', attributes: ['name'] }
            ],
            group: ['doctorId', 'doctor.id', 'doctor.name']
        });

        res.send(stats);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};
