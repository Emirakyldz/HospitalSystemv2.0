# Hospital Appointment System 🏥

## Project Overview
This project is a comprehensive **Hospital Appointment Management System** designed to facilitate interaction between patients, doctors, and administrators. It features a modern, responsive user interface and a robust backend API.

The system is built with **Node.js, Express, and SQLite**, utilizing **Sequelize ORM** for database management and **JWT** for secure authentication.

---

## 🚀 Key Features

### 1. Public Access (Patients)
- **View Doctors:** Browse a list of specialists with detailed profiles and hover effects.
- **Book Appointments:** Schedule appointments with validation (no past dates, no weekends, no double-booking).
- **Check Status:** Verify appointment status using a unique **PESEL** (Personal ID) number.
- **Contact Form:** Send inquiries to the hospital administration.

### 2. Doctor Portal (Role-Based)
- **Secure Login:** Dedicated access for doctors.
- **My Appointments:** View only the appointments assigned to the logged-in doctor.
- **Manage Schedule:** Cancel upcoming appointments if necessary.
- **Profile:** Doctors have auto-generated profiles with specialties and bios.

### 3. Admin Dashboard (Role-Based)
- **Full Management:** View all appointments, doctors, and contact messages.
- **Doctor Management:** Add new doctors, edit existing profiles (Name, Specialist, Bio, PESEL), or delete doctors.
- **Statistics:** View system analytics (e.g., appointments per doctor).
- **Security:** Protected routes accessible only to Admin users.

---

## 🛠 Technology Stack

- **Backend:** Node.js, Express.js
- **Database:** SQLite (Relational DB)
- **ORM:** Sequelize (Advanced filtering, relations, aggregation)
- **Authentication:** JSON Web Token (JWT) + Bcrypt (Password Hashing)
- **Frontend:** HTML5, CSS3 (Modern Flex/Grid), Vanilla JavaScript (Fetch API)

---

---

## Accounts for testing purposes

- admin@hospital.com / password123
- <doctorname>@hospital.com / password123 --dr.sarah.johnson@hospital.com / password123

---

## 📋 Installation & Setup

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd hospital-appointment-system
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```properties
   PORT=3000
   JWT_SECRET=your_secure_secret_key
   ```

4. **Initialize Database**
   The project includes a seeder script to populate initial data (Admin and Doctors).
   ```bash
   node seed.js
   ```

5. **Run the Server**
   ```bash
   npm start
   ```
   The server will start at `http://localhost:3000`.


## 👨‍💻 Developed By
**Emir Akyıldız**  
*Hospital Appointment System Project*
