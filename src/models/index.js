const sequelize = require('../config/database');
const User = require('./User');
const DoctorProfile = require('./DoctorProfile');
const Appointment = require('./Appointment');
const Contact = require('./Contact');

// User <-> DoctorProfile (One-to-One)
User.hasOne(DoctorProfile, { foreignKey: 'userId', as: 'doctorProfile' });
DoctorProfile.belongsTo(User, { foreignKey: 'userId' });

// User (Doctor) <-> Appointment (One-to-Many)
User.hasMany(Appointment, { foreignKey: 'doctorId', as: 'doctorAppointments' });
Appointment.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });

module.exports = {
    sequelize,
    User,
    DoctorProfile,
    Appointment,
    Contact
};
