const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, DoctorProfile } = require('../models');

exports.register = async (req, res) => {
    try {
        const { name, email, password, role, specialization, bio } = req.body;

        // Simple validation
        if (!name || !email || !password) {
            return res.status(400).send({ message: "Content can not be empty!" });
        }

        const hashedPassword = bcrypt.hashSync(password, 8);

        const user = await User.create({
            name,
            email,
            password_hash: hashedPassword,
            role: role || 'patient'
        });

        if (role === 'doctor') {
            await DoctorProfile.create({
                userId: user.id,
                specialization: specialization || 'General',
                bio: bio || ''
            });
        }

        res.send({ message: "User registered successfully!" });
    } catch (err) {
        res.status(500).send({ message: err.message || "Some error occurred while creating the User." });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(404).send({ message: "User not found." });
        }

        const passwordIsValid = bcrypt.compareSync(password, user.password_hash);

        if (!passwordIsValid) {
            return res.status(401).send({ accessToken: null, message: "Invalid Password!" });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not defined in environment variables.");
        }

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
            expiresIn: 86400 // 24 hours
        });

        res.status(200).send({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            accessToken: token
        });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};
