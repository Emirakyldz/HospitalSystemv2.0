document.addEventListener('DOMContentLoaded', () => {

    // --- Toast Logic ---
    function showToast(message, type = 'success') {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';

        toast.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;

        container.appendChild(toast);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.remove();
                }
            }, 300);
        }, 3000);
    }

    // --- Navigation Logic ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('nav ul.nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }

    // --- Appointment Form Logic ---
    const appointmentForm = document.getElementById("appointmentForm");
    if (appointmentForm) {
        const specialtySelect = document.getElementById("specialty");
        const doctorSelect = document.getElementById("doctor");
        const dateInput = document.getElementById("date");
        const timeSelect = document.getElementById("time");

        let doctorsData = [];

        // 1. Fetch Doctors on Load
        fetch('/api/doctors')
            .then(res => res.json())
            .then(data => {
                doctorsData = data;
                console.log("Doctors loaded raw:", JSON.stringify(doctorsData, null, 2)); // DEBUG: Check exact structure
            })
            .catch(err => showToast("Failed to load doctor list", "error"));

        // 2. Specialty Change -> Filter Doctors
        if (specialtySelect && doctorSelect) {
            specialtySelect.addEventListener("change", () => {
                const specialty = specialtySelect.value;
                doctorSelect.innerHTML = '<option value="">Choose a doctor</option>';
                doctorSelect.disabled = true;

                if (specialty) {
                    console.log("Selected specialty:", specialty);
                    // Filter doctors by specialty
                    const filtered = doctorsData.filter(d => {
                        const spec = d.doctorProfile ? d.doctorProfile.specialization : 'N/A';
                        console.log(`Checking Dr. ${d.name}: Spec=${spec}`);
                        return spec === specialty;
                    });

                    console.log("Filtered doctors:", filtered);

                    if (filtered.length > 0) {
                        filtered.forEach(doc => {
                            const option = document.createElement("option");
                            option.value = doc.id; // Send ID to backend!
                            option.textContent = doc.name;
                            doctorSelect.appendChild(option);
                        });
                        doctorSelect.disabled = false;
                    } else {
                        // Optional: Show message if no doctors found
                    }
                }

                // Reset dependent fields
                if (timeSelect) {
                    timeSelect.innerHTML = '<option value="">Choose a time</option>';
                    timeSelect.disabled = true;
                }
                if (dateInput) dateInput.value = "";
            });
        }

        // 3. Update Available Times (Frontend Mock)
        if (doctorSelect && dateInput && timeSelect) {
            function updateAvailableTimes() {
                const date = dateInput.value;
                const doctorId = doctorSelect.value;

                timeSelect.innerHTML = '<option value="">Choose a time</option>';
                timeSelect.disabled = true;

                if (date && doctorId) {
                    // Mock times - logic moved/verified from inline script
                    const availableTimes = [
                        "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
                        "11:00", "11:30", "13:00", "13:30", "14:00", "14:30",
                        "15:00", "15:30", "16:00", "16:30"
                    ];

                    availableTimes.forEach((time) => {
                        const option = document.createElement("option");
                        option.value = time;
                        option.textContent = time;
                        timeSelect.appendChild(option);
                    });
                    timeSelect.disabled = false;
                }
            }

            dateInput.addEventListener("change", updateAvailableTimes);
            doctorSelect.addEventListener("change", updateAvailableTimes);
        }

        // Weekend Validation (Frontend)
        if (dateInput) {
            dateInput.addEventListener("change", function () {
                if (!this.value) return;
                const selectedDate = new Date(this.value);
                const day = selectedDate.getDay(); // 0 = Sunday, 6 = Saturday
                if (day === 0 || day === 6) {
                    showToast("Our workdays are Monday to Friday.", "error");
                    this.value = "";
                }
            });
        }

        // Form Submission
        appointmentForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const formData = new FormData(appointmentForm);
            const data = {};
            formData.forEach((value, key) => {
                data[key] = value.trim();
            });

            try {
                const response = await fetch("/api/appointments", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                });

                const json = await response.json();

                if (response.ok) {
                    const confirmMsg = document.getElementById("confirmationMessage");
                    const appNum = document.getElementById("appointmentNumber");
                    if (confirmMsg && appNum) {
                        appNum.textContent = json.id;
                        confirmMsg.classList.remove("hidden");
                    }
                    showToast("Appointment confirmed!", "success");
                    appointmentForm.reset();
                } else {
                    showToast(json.message || "Error booking appointment.", "error");
                }
            } catch (error) {
                console.error(error);
                showToast("Failed to connect to the server.", "error");
            }
        });
    }

    // --- Contact Form Logic ---
    const contactForm = document.querySelector("#contact-form");
    if (contactForm) {
        contactForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const message = document.getElementById("message").value.trim();

            if (!name || !email || !message) {
                showToast("Please fill in all fields.", "error");
                return;
            }

            try {
                const response = await fetch("/api/contacts", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, email, message })
                });

                const data = await response.json();

                if (response.ok) {
                    showToast("Message sent successfully!", "success");
                    contactForm.reset();
                } else {
                    showToast(data.message || "Failed to send message.", "error");
                }
            } catch (error) {
                showToast("Error connecting to server.", "error");
            }
        });
    }

    // --- Check Status Logic ---
    const checkStatusForm = document.getElementById('checkStatusForm');
    if (checkStatusForm) {
        checkStatusForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const peselInput = document.getElementById('checkPesel');
            const pesel = peselInput.value.trim();
            const resultsDiv = document.getElementById('statusResults');

            if (!pesel) return;

            // Simple debug to prove listener works
            // alert("Checking status for: " + pesel);

            try {
                const res = await fetch(`/api/appointments/search/${pesel}`);
                console.log(`Checking status for ${pesel}, Status: ${res.status}`);

                if (!res.ok) throw new Error("Fetch failed");

                const apps = await res.json();
                console.log("Apps found:", apps);

                resultsDiv.classList.remove('hidden'); // Ensure class removed
                resultsDiv.style.display = 'block';    // Force display

                resultsDiv.innerHTML = '<h3>Your Appointments</h3>';
                if (apps.length === 0) {
                    resultsDiv.innerHTML += '<p>No appointments found for this PESEL.</p>';
                } else {
                    const ul = document.createElement('ul');
                    apps.forEach(app => {
                        const doctorName = app.doctor ? app.doctor.name : 'Unknown Doctor';
                        const li = document.createElement('li');
                        li.textContent = `${app.date} at ${app.time} - ${doctorName} (${app.status})`;
                        ul.appendChild(li);
                    });
                    resultsDiv.appendChild(ul);
                }
            } catch (err) {
                console.error("Check Status Error:", err);
                showToast("Error checking status.", "error");
            }
        });
    }

    // --- Modal Logic (Migrated from inline) ---
    const authModal = document.getElementById('authModal');
    const openBtn = document.getElementById('adminLoginBtn');
    const closeBtn = document.querySelector('.close-modal');

    if (openBtn) {
        openBtn.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent default if it's strictly a formatted button
            authModal.classList.remove('hidden');
        });
    }
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            authModal.classList.add('hidden');
        });
    }
    window.addEventListener('click', (e) => {
        if (e.target == authModal) {
            authModal.classList.add('hidden');
        }
    });

    // --- Login Logic (New Implementation) ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPass').value.trim();
            const errorText = document.getElementById('authError');

            if (!email || !password) {
                showToast("Please fill in email and password.", "error");
                return;
            }

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok) {
                    showToast("Login successful!", "success");
                    localStorage.setItem('token', data.accessToken);
                    localStorage.setItem('role', data.role);
                    authModal.classList.add('hidden');

                    // Redirection Logic
                    setTimeout(() => {
                        if (data.role === 'admin') {
                            window.location.href = '/admin.html';
                        } else if (data.role === 'doctor') {
                            window.location.href = '/doctor.html';
                        } else {
                            // patient or other
                            showToast("Logged in as Patient", "info");
                        }
                    }, 1000);
                } else {
                    if (errorText) {
                        errorText.textContent = data.message || "Login failed";
                        errorText.classList.remove('hidden');
                    }
                    showToast(data.message || "Login failed", "error");
                }
            } catch (err) {
                console.error(err);
                showToast("Connection error during login.", "error");
            }
        });
    }

    // --- Logout Logic ---
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            window.location.href = '/index.html';
        });
    }

    // --- Admin Dashboard Logic ---
    if (document.body.classList.contains('admin-page')) {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');

        if (!token || role !== 'admin') {
            window.location.href = '/index.html'; // Protect route
            return;
        }

        // Tabs
        const tabs = document.querySelectorAll('.tab-btn');
        const contents = document.querySelectorAll('.tab-content');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                contents.forEach(c => c.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById(tab.dataset.tab).classList.add('active');
            });
        });

        // Load Data
        loadAdminAppointments();
        loadAdminDoctors();
        loadAdminContacts();

        // 1. Appointments
        async function loadAdminAppointments() {
            try {
                // Admin uses general endpoint, filtered by role in backend
                const res = await fetch('/api/appointments', {
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                const data = await res.json();
                const list = document.getElementById('adminAppointmentsList');

                list.innerHTML = '';
                if (data.length === 0) {
                    list.innerHTML = '<p>No appointments found.</p>';
                    return;
                }

                data.forEach(app => {
                    const div = document.createElement('div');
                    div.className = 'data-item';
                    div.innerHTML = `
                        <div>
                            <strong>${app.date} ${app.time}</strong> - ${app.patientName} (${app.pesel})<br>
                            Doctor: ${app.doctor ? app.doctor.name : 'Unknown'} | Status: ${app.status}
                        </div>
                        <button onclick="deleteAppointment(${app.id})" style="color: red;">Delete</button>
                    `;
                    list.appendChild(div);
                });
            } catch (e) { console.error(e); }
        }

        // 2. Doctors
        async function loadAdminDoctors() {
            try {
                const res = await fetch('/api/doctors'); // Public endpoint is fine for list
                const data = await res.json();
                const list = document.getElementById('adminDoctorsList');

                list.innerHTML = '';
                data.forEach(doc => {
                    const div = document.createElement('div');
                    div.className = 'data-item';
                    const spec = doc.doctorProfile ? doc.doctorProfile.specialization : 'N/A';
                    div.innerHTML = `
                        <div>
                            <strong>${doc.name}</strong> - ${spec}<br>
                            ${doc.email} | PESEL: ${doc.pesel || 'N/A'}
                        </div>
                        <div>
                            <button onclick="openEditDoctor(${doc.id})" style="margin-right: 10px;">Edit</button>
                            <button onclick="deleteDoctor(${doc.id})" style="color: red;">Delete</button>
                        </div>
                    `;
                    list.appendChild(div);
                });
            } catch (e) { console.error(e); }
        }

        // 3. Contacts
        async function loadAdminContacts() {
            try {
                const res = await fetch('/api/contacts', {
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                if (res.ok) {
                    const data = await res.json();
                    const list = document.getElementById('adminContactsList');
                    list.innerHTML = '';

                    if (data.length === 0) {
                        list.innerHTML = '<p>No messages.</p>';
                        return;
                    }

                    data.forEach(c => {
                        const div = document.createElement('div');
                        div.className = 'data-item';
                        div.innerHTML = `
                            <div>
                                <strong>${c.name}</strong> (${c.email})<br>
                                ${c.message}
                            </div>
                        `;
                        list.appendChild(div);
                    });
                } else {
                    document.getElementById('adminContactsList').innerHTML = '<p>No contacts or API missing.</p>';
                }
            } catch (e) { console.error(e); }
        }

        // Add Doctor Logic
        const addDocBtn = document.getElementById('addDoctorBtn');
        const docModal = document.getElementById('doctorModal');
        const closeDoc = document.getElementById('closeDocModal');
        const docForm = document.getElementById('doctorForm');

        if (addDocBtn) addDocBtn.onclick = () => docModal.classList.remove('hidden');
        if (closeDoc) closeDoc.onclick = () => docModal.classList.add('hidden');

        if (docForm) {
            docForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = document.getElementById('docId').value;
                const name = document.getElementById('docName').value;
                const email = document.getElementById('docEmail').value;
                const pesel = document.getElementById('docPesel').value;
                const password = document.getElementById('docPass').value;
                const specialty = document.getElementById('docSpec').value;
                const bio = document.getElementById('docBio').value;

                try {
                    let url = '/api/auth/register';
                    let method = 'POST';
                    let body = { name, email, password, role: 'doctor', specialization: specialty, bio, pesel };

                    if (id) {
                        url = `/api/doctors/${id}`;
                        method = 'PUT';
                        // If updating, password might be empty (handled in backend if we implement logic, but for now simple update)
                        // Note: Our UpdateController updates name, email, pesel, spec, bio. NOT password currently.
                        // If password is provided, it will be updated. If not, it will be ignored.
                        if (!password) {
                            delete body.password; // Don't send empty password for update
                        }
                    }

                    const res = await fetch(url, {
                        method: method,
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': 'Bearer ' + token
                        },
                        body: JSON.stringify(body)
                    });

                    if (res.ok) {
                        alert(id ? "Doctor updated!" : "Doctor added!");
                        docModal.classList.add('hidden');
                        docForm.reset();
                        document.getElementById('docId').value = ''; // Reset ID
                        document.getElementById('docModalTitle').innerText = "Add Doctor"; // Reset title
                        document.getElementById('docPass').placeholder = ""; // Reset placeholder
                        loadAdminDoctors();
                    } else {
                        const err = await res.json();
                        alert("Failed: " + err.message);
                    }
                } catch (e) { console.error(e); }
            });
        }

        // Open Edit Modal
        window.openEditDoctor = async (id) => {
            try {
                const res = await fetch(`/api/doctors/${id}`);
                if (!res.ok) {
                    console.error("Failed to fetch doctor for edit:", res.status, await res.text());
                    alert("Failed to load doctor data for editing.");
                    return;
                }
                const doc = await res.json();

                document.getElementById('docId').value = doc.id;
                document.getElementById('docName').value = doc.name;
                document.getElementById('docEmail').value = doc.email;
                document.getElementById('docPesel').value = doc.pesel || '';
                document.getElementById('docSpec').value = doc.doctorProfile ? doc.doctorProfile.specialization : '';
                document.getElementById('docBio').value = doc.doctorProfile ? doc.doctorProfile.bio : '';
                document.getElementById('docPass').value = ''; // Clear password field for security
                document.getElementById('docPass').placeholder = "Leave blank to keep current";

                document.getElementById('docModalTitle').innerText = "Edit Doctor";
                document.getElementById('doctorModal').classList.remove('hidden');
            } catch (e) { console.error(e); }
        };

        // Add Button Reset
        if (addDocBtn) {
            addDocBtn.onclick = () => {
                document.getElementById('doctorForm').reset();
                document.getElementById('docId').value = '';
                document.getElementById('docModalTitle').innerText = "Add Doctor";
                document.getElementById('docPass').placeholder = ""; // Clear placeholder for new doctor
                docModal.classList.remove('hidden');
            };
        }

        // Delete Doctor
        window.deleteDoctor = async (id) => {
            if (!confirm("Delete this doctor?")) return;
            try {
                const res = await fetch(`/api/doctors/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                if (res.ok) {
                    loadAdminDoctors();
                } else {
                    console.error("Delete doctor failed:", res.status, await res.text());
                    alert("Delete failed");
                }
            } catch (e) { console.error(e); }
        };

        // Global Delete function
        window.deleteAppointment = async (id) => {
            if (!confirm("Are you sure?")) return;
            try {
                const res = await fetch(`/api/appointments/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                if (res.ok) {
                    loadAdminAppointments();
                } else {
                    alert("Delete failed");
                }
            } catch (e) { console.error(e); }
        };
    }

    // --- Doctor Dashboard Logic ---
    if (document.body.classList.contains('doctor-page')) {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');

        if (!token || role !== 'doctor') {
            window.location.href = '/index.html';
            return;
        }

        // Load Own Appointments
        loadDoctorAppointments();

        async function loadDoctorAppointments() {
            try {
                const res = await fetch('/api/appointments', {
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                const data = await res.json();
                const list = document.getElementById('doctorAppointmentsList');

                list.innerHTML = '';
                if (data.length === 0) {
                    list.innerHTML = '<p>No appointments found.</p>';
                    return;
                }

                data.forEach(app => {
                    const div = document.createElement('div');
                    div.className = 'data-item';
                    div.innerHTML = `
                        <div>
                            <strong>${app.date} ${app.time}</strong><br>
                            Patient: ${app.patientName} (PESEL: ${app.pesel})<br>
                            Status: ${app.status}
                        </div>
                        <button onclick="cancelAppointment(${app.id})" style="color: red;">Cancel</button>
                    `;
                    list.appendChild(div);
                });
            } catch (e) { console.error(e); }
        }

        window.cancelAppointment = async (id) => {
            if (!confirm("Cancel this appointment?")) return;
            try {
                const res = await fetch(`/api/appointments/${id}`, {
                    method: 'DELETE', // Using delete as cancel for simplicity based on routes
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                if (res.ok) {
                    loadDoctorAppointments();
                } else {
                    alert("Action failed");
                }
            } catch (e) { console.error(e); }
        };
    }

});
