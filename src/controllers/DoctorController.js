const { User, DoctorProfile } = require('../models');

exports.getAllDoctors = async (req, res) => {
    try {
        const doctors = await User.findAll({
            where: { role: 'doctor' },
            attributes: ['id', 'name', 'email', 'pesel'],
            include: [{
                model: DoctorProfile,
                as: 'doctorProfile',
                attributes: ['specialization', 'bio']
            }]
        });
        res.send(doctors);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.getDoctorById = async (req, res) => {
    try {
        const id = req.params.id;
        const doctor = await User.findOne({
            where: { id, role: 'doctor' },
            attributes: ['id', 'name', 'email', 'pesel'],
            include: [{
                model: DoctorProfile,
                as: 'doctorProfile',
                attributes: ['specialization', 'bio']
            }]
        });

        if (!doctor) return res.status(404).send({ message: "Doctor not found" });
        res.send(doctor);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.updateDoctor = async (req, res) => {
    try {
        const id = req.params.id;
        const { name, email, pesel, specialization, bio } = req.body;

        const user = await User.findByPk(id);
        if (!user) return res.status(404).send({ message: "User not found" });

        await user.update({ name, email, pesel });

        const profile = await DoctorProfile.findOne({ where: { userId: id } });
        if (profile) {
            await profile.update({ specialization, bio });
        } else {
            // Create if missing (edge case)
            await DoctorProfile.create({ userId: id, specialization, bio });
        }

        res.send({ message: "Doctor updated successfully!" });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.deleteDoctor = async (req, res) => {
    try {
        const id = req.params.id;
        const user = await User.findByPk(id);
        if (!user) return res.status(404).send({ message: "User not found" });

        // Dependencies (Appointments, Profile) might need handling if no cascade. 
        // Sequelize usually handles Cascade if defined, otherwise we might error.
        // Assuming simple flow for now.
        await user.destroy();
        res.send({ message: "Doctor deleted." });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};
