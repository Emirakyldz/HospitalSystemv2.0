const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Appointment = sequelize.define('Appointment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    date: {
        type: DataTypes.STRING, // YYYY-MM-DD
        allowNull: false
    },
    time: {
        type: DataTypes.STRING, // HH:MM
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'confirmed', 'cancelled'),
        defaultValue: 'pending'
    },
    // Added for No-Login Flow
    patientName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    pesel: {
        type: DataTypes.STRING,
        allowNull: false
    }
    // patientId can remain but be nullable if we want to support both, 
    // but for this specific request, we rely on name/pesel.
});

module.exports = Appointment;
