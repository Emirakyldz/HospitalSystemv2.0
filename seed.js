const { sequelize, User, DoctorProfile } = require('./src/models');
const bcrypt = require('bcryptjs');

const doctorsData = [
    { name: 'Dr. Sarah Johnson', specialty: 'Cardiologist' },
    { name: 'Dr. Michael Brown', specialty: 'Neurologist' },
    { name: 'Dr. Emily Davis', specialty: 'Dermatologist' },
    { name: 'Dr. James Wilson', specialty: 'Pediatrician' },
    { name: 'Dr. Olivia Martinez', specialty: 'Oncologist' },
    { name: 'Dr. Daniel Lee', specialty: 'Orthopedic_Surgeon' },
    { name: 'Dr. Ava Taylor', specialty: 'Psychiatrist' },
    { name: 'Dr. Gregory House', specialty: 'General_Surgeon' },
    { name: 'Dr. Sophia Clark', specialty: 'Endocrinologist' },
    { name: 'Dr. Benjamin Wright', specialty: 'Radiologist' },
    { name: 'Dr. Mia Scott', specialty: 'Gynecologist' },
    { name: 'Dr. Ethan Moore', specialty: 'Urologist' }
];

async function seed() {
    try {
        await sequelize.sync();

        const hashedPassword = bcrypt.hashSync("password123", 8);

        // Create Admin
        const [admin, createdAdmin] = await User.findOrCreate({
            where: { email: 'admin@hospital.com' },
            defaults: {
                name: 'System Admin',
                password_hash: hashedPassword,
                role: 'admin'
            }
        });
        console.log(createdAdmin ? 'Admin created.' : 'Admin exists.');

        // Create Doctors
        for (const doc of doctorsData) {
            const email = doc.name.toLowerCase().replace(/ /g, '.') + '@hospital.com'; // dr..sarah.johnson@hospital.com -> dr.sarah.johnson@hospital.com
            const cleanEmail = email.replace('dr..', 'dr.');

            const [user, created] = await User.findOrCreate({
                where: { email: cleanEmail },
                defaults: {
                    name: doc.name,
                    password_hash: hashedPassword,
                    role: 'doctor'
                }
            });

            // Generate random 11 digit PESEL if missing or strictly update
            const randomPesel = Math.floor(10000000000 + Math.random() * 90000000000).toString();

            if (created) {
                await user.update({ pesel: randomPesel });
                await DoctorProfile.create({
                    userId: user.id,
                    specialization: doc.specialty,
                    bio: `Expert in ${doc.specialty}. Dedicated to providing the best care.`
                });
                console.log(`Created: ${doc.name}`);
            } else {
                // Update existing user if no PESEL
                if (!user.pesel) {
                    await user.update({ pesel: randomPesel });
                    console.log(`Updated PESEL for: ${doc.name}`);
                }

                // Ensure profile exists or update it
                const [profile, profileCreated] = await DoctorProfile.findOrCreate({
                    where: { userId: user.id },
                    defaults: {
                        specialization: doc.specialty,
                        bio: `Expert in ${doc.specialty}. Dedicated to providing the best care.`
                    }
                });

                if (!profileCreated) {
                    // Optional: Update bio/spec if you want to enforce seed data
                    await profile.update({
                        specialization: doc.specialty,
                        bio: `Expert in ${doc.specialty}. Dedicated to providing the best care.`
                    });
                    console.log(`Updated Profile for: ${doc.name}`);
                }
            }
        }

    } catch (error) {
        console.error('Seeding failed:', error);
    } finally {
        await sequelize.close();
    }
}

seed();
