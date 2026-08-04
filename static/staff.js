// ── Tab Navigation ───────────────────────────────────────────────────
function showPetsTab() {
    document.getElementById('customerSection').style.display = 'none';
    document.getElementById('petSection').style.display = 'block';
    document.getElementById('appointmentsSection').style.display = 'none';
    document.getElementById('navCustomers').classList.remove('active');
    document.getElementById('navPets').classList.add('active');
    document.getElementById('navAppointments').classList.remove('active');
    loadPets();
    loadGuestPets();
}

function showCustomersTab() {
    document.getElementById('customerSection').style.display = 'block';
    document.getElementById('petSection').style.display = 'none';
    document.getElementById('appointmentsSection').style.display = 'none';
    document.getElementById('navPets').classList.remove('active');
    document.getElementById('navAppointments').classList.remove('active');
    document.getElementById('navCustomers').classList.add('active');
    loadGuestCustomers();
    refreshStats();
}

function showAppointmentsTab() {
    document.getElementById('customerSection').style.display = 'none';
    document.getElementById('petSection').style.display = 'none';
    document.getElementById('appointmentsSection').style.display = 'block';
    document.getElementById('navCustomers').classList.remove('active');
    document.getElementById('navPets').classList.remove('active');
    document.getElementById('navAppointments').classList.add('active');
    loadAllAppointments();
    loadGuestAppointments();
}

// ── Refresh Statistics ──────────────────────────────────────────────
async function refreshStats() {
    try {
        const guestRes = await fetch('/api/guest-customers');
        const guestData = await guestRes.json();
        if (guestData.success) {
            document.getElementById('totalGuestCustomers').textContent = guestData.guests.length;
        }
    } catch (error) {
        console.error('Error refreshing stats:', error);
    }
}

// ── Show/Hide Messages ─────────────────────────────────────────────
function showMessage(text, type) {
    const msg = document.getElementById('message');
    msg.textContent = text;
    msg.style.backgroundColor = type === 'success' ? '#10b981' : '#ef4444';
    msg.style.display = 'block';
    setTimeout(() => {
        msg.style.display = 'none';
    }, 4000);
}

// ── Load Customers for Dropdown ────────────────────────────────────
async function loadCustomers() {
    try {
        const res = await fetch('/api/customers');
        const data = await res.json();
        if (data.success) {
            const select = document.getElementById('petOwner');
            select.innerHTML = '<option value="">Select customer...</option>';
            data.customers.forEach(customer => {
                const option = document.createElement('option');
                option.value = customer.email;
                option.textContent = customer.email;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading customers:', error);
    }
}

// ── Load Guest Customers ─────────────────────────────────────────────
async function loadGuestCustomers() {
    const tbody = document.getElementById('guestCustomersTable');
    
    tbody.innerHTML = `
        <tr>
            <td colspan="5" style="text-align: center; color: #64748b; padding: 30px;">
                ⏳ Loading guest customers...
            </td>
        </tr>
    `;
    
    try {
        const res = await fetch('/api/guest-customers');
        const data = await res.json();
        
        if (data.success && data.guests && data.guests.length > 0) {
            tbody.innerHTML = '';
            data.guests.forEach(guest => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${guest.id}</td>
                    <td><span class="truncate" title="${guest.email}">${guest.email}</span></td>
                    <td>${guest.phone || '—'}</td>
                    <td>${guest.created_at}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-convert" onclick="convertGuestToRegistered(${guest.id}, '${guest.email}')">
                                🔄 Convert to Registered
                            </button>
                            <button class="btn-delete" onclick="deleteGuestUser(${guest.id})">
                                🗑️ Delete
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
            document.getElementById('totalGuestCustomers').textContent = data.guests.length;
        } else {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: #64748b; padding: 30px;">
                        No guest customers yet.
                    </td>
                </tr>
            `;
            document.getElementById('totalGuestCustomers').textContent = '0';
        }
    } catch (error) {
        console.error('Error loading guest customers:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #ef4444; padding: 30px;">
                    ❌ Error loading guest customers. Please refresh the page.
                </td>
            </tr>
        `;
    }
}

// ── Generate Strong Password ──────────────────────────────────────
function generateStrongPassword() {
    const length = 14;
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%^&*';
    
    // Ensure at least one of each type
    let password = '';
    password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
    password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
    password += numbers.charAt(Math.floor(Math.random() * numbers.length));
    password += special.charAt(Math.floor(Math.random() * special.length));
    
    // Fill the rest with random characters
    const allChars = uppercase + lowercase + numbers + special;
    for (let i = 4; i < length; i++) {
        password += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }
    
    // Shuffle the password
    password = password.split('').sort(() => Math.random() - 0.5).join('');
    
    // Set the password in the input field
    const passwordInput = document.getElementById('convertGuestPassword');
    const confirmInput = document.getElementById('convertGuestConfirmPassword');
    passwordInput.value = password;
    confirmInput.value = password;
    
    // Trigger the strength checker
    checkConvertPasswordStrength(password);
    
    // Show success message
    showMessage('✅ Strong password generated!', 'success');
}

// ── Convert Guest to Registered User (Open Modal) ──────────────────
function convertGuestToRegistered(userId, email) {
    // Set the values in the modal
    document.getElementById('convertGuestId').value = userId;
    document.getElementById('convertGuestEmail').value = email;
    
    // Reset fields
    document.getElementById('convertGuestPhone').value = '';
    document.getElementById('convertGuestAddress').value = '';
    document.getElementById('convertGuestPassword').value = '';
    document.getElementById('convertGuestConfirmPassword').value = '';
    
    // Reset strength indicators
    document.getElementById('convertStrengthBar').style.width = '0%';
    document.getElementById('convertStrengthLabel').textContent = 'Enter a password';
    document.getElementById('convertStrengthLabel').style.color = '#94a3b8';
    
    // Reset requirement items
    const reqItems = document.querySelectorAll('#convertGuestForm .req-item');
    reqItems.forEach(item => {
        item.classList.remove('met');
        const icon = item.querySelector('.req-icon');
        if (icon) {
            icon.style.background = 'transparent';
            icon.style.borderColor = '#94a3b8';
            icon.style.color = '#94a3b8';
            icon.style.transform = 'scale(1)';
        }
    });
    
    // Show the modal
    document.getElementById('convertGuestModal').style.display = 'flex';
    
    // Add password strength checker
    const passwordInput = document.getElementById('convertGuestPassword');
    passwordInput.oninput = function() {
        checkConvertPasswordStrength(this.value);
    };
}

// ── Close Convert Guest Modal ──────────────────────────────────────
function closeConvertGuestModal() {
    document.getElementById('convertGuestModal').style.display = 'none';
}

// ── Toggle Password Visibility ─────────────────────────────────────
function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.innerHTML = isHidden
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
}

// ── Check Password Strength for Convert Modal ──────────────────────
const convertRules = [
    { id: 'convert-req-len',     test: p => p.length >= 8 },
    { id: 'convert-req-upper',   test: p => /[A-Z]/.test(p) },
    { id: 'convert-req-lower',   test: p => /[a-z]/.test(p) },
    { id: 'convert-req-num',     test: p => /[0-9]/.test(p) },
    { id: 'convert-req-special', test: p => /[^A-Za-z0-9]/.test(p) },
];

const convertLevels = [
    { label: 'Very weak',  color: '#ef4444', pct: '20%'  },
    { label: 'Weak',       color: '#f97316', pct: '40%'  },
    { label: 'Fair',       color: '#eab308', pct: '60%'  },
    { label: 'Strong',     color: '#22c55e', pct: '80%'  },
    { label: 'Very strong',color: '#34d399', pct: '100%' },
];

function checkConvertPasswordStrength(password) {
    const metCount = convertRules.filter(r => r.test(password)).length;

    convertRules.forEach(r => {
        const el = document.getElementById(r.id);
        if (el) {
            el.classList.toggle('met', r.test(password));
            const icon = el.querySelector('.req-icon');
            if (icon) {
                if (r.test(password)) {
                    icon.style.background = '#10b981';
                    icon.style.borderColor = '#10b981';
                    icon.style.color = '#fff';
                    icon.style.transform = 'scale(1.2)';
                } else {
                    icon.style.background = 'transparent';
                    icon.style.borderColor = '#94a3b8';
                    icon.style.color = '#94a3b8';
                    icon.style.transform = 'scale(1)';
                }
            }
        }
    });

    const bar = document.getElementById('convertStrengthBar');
    const label = document.getElementById('convertStrengthLabel');

    if (!password) {
        bar.style.width = '0%';
        label.textContent = 'Enter a password';
        label.style.color = '#94a3b8';
        return;
    }

    const level = convertLevels[metCount - 1] || convertLevels[0];
    bar.style.width = level.pct;
    bar.style.background = level.color;
    label.textContent = level.label;
    label.style.color = level.color;
}

function isConvertPasswordStrong(password) {
    return convertRules.every(r => r.test(password));
}

// ── Submit Guest Conversion ────────────────────────────────────────
async function submitGuestConversion(e) {
    e.preventDefault();
    
    const userId = document.getElementById('convertGuestId').value;
    const email = document.getElementById('convertGuestEmail').value;
    const phone = document.getElementById('convertGuestPhone').value.trim();
    const address = document.getElementById('convertGuestAddress').value.trim();
    const password = document.getElementById('convertGuestPassword').value;
    const confirmPassword = document.getElementById('convertGuestConfirmPassword').value;
    
    // Validate phone
    if (!phone) {
        showMessage('Please enter a phone number.', 'error');
        return;
    }
    
    // Validate password
    if (!password) {
        showMessage('Please enter a password.', 'error');
        return;
    }
    
    if (!isConvertPasswordStrong(password)) {
        showMessage('Password does not meet all requirements.', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage('Passwords do not match.', 'error');
        return;
    }
    
    // Show loading state on button
    const btn = document.querySelector('#convertGuestForm .modal-btn-submit');
    const originalText = btn.textContent;
    btn.textContent = '⏳ Converting...';
    btn.disabled = true;
    
    try {
        const response = await fetch(`/api/guest/${userId}/convert`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                password: password,
                email: email,
                phone: phone,
                address: address
            })
        });
        const data = await response.json();
        
        btn.textContent = originalText;
        btn.disabled = false;
        
        showMessage(data.message, data.success ? 'success' : 'error');
        
        if (data.success) {
            // Close the modal
            closeConvertGuestModal();
            
            // Reload the guest customers list
            loadGuestCustomers();
            // Also refresh the stats
            refreshStats();
            
            // Show success message and offer to refresh
            setTimeout(() => {
                if (confirm('✅ Guest converted to registered customer successfully!\n\nClick OK to refresh the page to see the new registered customer.')) {
                    location.reload();
                }
            }, 500);
        }
    } catch (error) {
        console.error('Error:', error);
        btn.textContent = originalText;
        btn.disabled = false;
        showMessage('Something went wrong. Please try again.', 'error');
    }
}

// ── Delete Guest User ─────────────────────────────────────────────
async function deleteGuestUser(userId) {
    if (!confirm('⚠️ Are you sure you want to delete this guest user?\n\nThis will also delete their pets and appointments. This action cannot be undone!')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/guest/${userId}`, {
            method: 'DELETE'
        });
        const data = await response.json();
        
        showMessage(data.message, data.success ? 'success' : 'error');
        
        if (data.success) {
            // Reload the guest customers list
            loadGuestCustomers();
            // Also refresh the stats
            refreshStats();
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Something went wrong. Please try again.', 'error');
    }
}

// ── Load Registered Pets ONLY ───────────────────────────────────────
async function loadPets() {
    const tbody = document.getElementById('registeredPetsTable');
    
    tbody.innerHTML = `
        <tr>
            <td colspan="9" style="text-align: center; color: #64748b; padding: 30px;">
                ⏳ Loading registered pets...
            </td>
        </tr>
    `;
    
    try {
        const res = await fetch('/api/pets');
        const data = await res.json();
        
        if (data.success && data.pets && data.pets.length > 0) {
            tbody.innerHTML = '';
            data.pets.forEach(pet => {
                // ── Fix: Properly check for allergies and medical history ──
                let statusClass = 'pet-status-healthy';
                let statusText = '✅ Healthy';
                
                // Check if allergies exist and is not 'none' or 'n/a' or empty
                const hasRealAllergies = pet.allergies && 
                                        pet.allergies.trim() !== '' && 
                                        pet.allergies.trim().toLowerCase() !== 'none' &&
                                        pet.allergies.trim().toLowerCase() !== 'n/a';
                
                // Check if medical history exists and is not 'none' or 'n/a' or empty
                const hasRealMedicalHistory = pet.medical_history && 
                                             pet.medical_history.trim() !== '' && 
                                             pet.medical_history.trim().toLowerCase() !== 'none' &&
                                             pet.medical_history.trim().toLowerCase() !== 'n/a';
                
                if (hasRealAllergies) {
                    statusClass = 'pet-status-critical';
                    statusText = '⚠️ Has Allergies';
                } else if (hasRealMedicalHistory) {
                    statusClass = 'pet-status-warning';
                    statusText = '⚠️ Needs Attention';
                }
                
                const petType = pet.pet_type || 'Dog';
                const petIcon = petType === 'Cat' ? '🐈' : '🐕';
                const petTypeLabel = petType === 'Cat' ? 'Cat' : 'Dog';
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${pet.id}</td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            ${pet.pet_image ? 
                                `<img src="${pet.pet_image}" style="width: 35px; height: 35px; border-radius: 50%; object-fit: cover;">` : 
                                `<span style="font-size: 24px;">${petIcon}</span>`
                            }
                            <strong>${pet.name}</strong>
                        </div>
                    </td>
                    <td><span class="pet-type-badge ${petType === 'Cat' ? 'cat' : 'dog'}">${petTypeLabel}</span></td>
                    <td>${pet.breed || '—'}</td>
                    <td>${pet.age || '—'}</td>
                    <td>${pet.gender || '—'}</td>
                    <td><span class="truncate" title="${pet.owner_email}">${pet.owner_email}</span></td>
                    <td><span class="pet-status ${statusClass}">${statusText}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-edit" onclick="showEditPetModal(${pet.id})">✏️ Edit</button>
                            <button class="btn-delete" onclick="deletePet(${pet.id})">🗑️ Delete</button>
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
        } else {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; color: #64748b; padding: 30px;">
                        No registered pets yet. Click "Register Pet" to add one.
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        console.error('Error loading registered pets:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; color: #ef4444; padding: 30px;">
                    ❌ Error loading registered pets. Please refresh the page.
                </td>
            </tr>
        `;
    }
}

// ── Load Guest Pets ──────────────────────────────────────────────────
async function loadGuestPets() {
    const tbody = document.getElementById('guestPetsTable');
    
    tbody.innerHTML = `
        <tr>
            <td colspan="9" style="text-align: center; color: #64748b; padding: 30px;">
                ⏳ Loading guest pets...
            </td>
        </tr>
    `;
    
    try {
        const res = await fetch('/api/guest-pets');
        const data = await res.json();
        
        if (data.success && data.pets && data.pets.length > 0) {
            tbody.innerHTML = '';
            data.pets.forEach(pet => {
                // ── Fix: Properly check for allergies and medical history ──
                let statusClass = 'pet-status-healthy';
                let statusText = '✅ Healthy';
                
                // Check if allergies exist and is not 'none' or 'n/a' or empty
                const hasRealAllergies = pet.allergies && 
                                        pet.allergies.trim() !== '' && 
                                        pet.allergies.trim().toLowerCase() !== 'none' &&
                                        pet.allergies.trim().toLowerCase() !== 'n/a';
                
                // Check if medical history exists and is not 'none' or 'n/a' or empty
                const hasRealMedicalHistory = pet.medical_history && 
                                             pet.medical_history.trim() !== '' && 
                                             pet.medical_history.trim().toLowerCase() !== 'none' &&
                                             pet.medical_history.trim().toLowerCase() !== 'n/a';
                
                if (hasRealAllergies) {
                    statusClass = 'pet-status-critical';
                    statusText = '⚠️ Has Allergies';
                } else if (hasRealMedicalHistory) {
                    statusClass = 'pet-status-warning';
                    statusText = '⚠️ Needs Attention';
                }
                
                const petType = pet.pet_type || 'Dog';
                const petIcon = petType === 'Cat' ? '🐈' : '🐕';
                const petTypeLabel = petType === 'Cat' ? 'Cat' : 'Dog';
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${pet.id}</td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            ${pet.pet_image ? 
                                `<img src="${pet.pet_image}" style="width: 35px; height: 35px; border-radius: 50%; object-fit: cover;">` : 
                                `<span style="font-size: 24px;">${petIcon}</span>`
                            }
                            <strong>${pet.name}</strong>
                        </div>
                    </td>
                    <td><span class="pet-type-badge ${petType === 'Cat' ? 'cat' : 'dog'}">${petTypeLabel}</span></td>
                    <td>${pet.breed || '—'}</td>
                    <td>${pet.age || '—'}</td>
                    <td>${pet.gender || '—'}</td>
                    <td><span class="truncate" title="${pet.customer_email}">${pet.customer_email}</span></td>
                    <td><span class="pet-status ${statusClass}">${statusText}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-edit" onclick="showEditPetModal(${pet.id})">✏️ Edit</button>
                            <button class="btn-delete" onclick="deletePet(${pet.id})">🗑️ Delete</button>
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
            document.getElementById('totalGuestPets').textContent = data.pets.length;
        } else {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; color: #64748b; padding: 30px;">
                        No guest pets yet.
                    </td>
                </tr>
            `;
            document.getElementById('totalGuestPets').textContent = '0';
        }
    } catch (error) {
        console.error('Error loading guest pets:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; color: #ef4444; padding: 30px;">
                    ❌ Error loading guest pets. Please refresh the page.
                </td>
            </tr>
        `;
    }
}

// ── Update Appointment Counts (Total and Pending - ALL appointments) ──
async function updateAppointmentCounts() {
    try {
        const totalRes = await fetch('/api/appointments/count');
        const totalData = await totalRes.json();
        if (totalData.success) {
            document.getElementById('totalAppointments').textContent = totalData.count;
        }
        
        const pendingRes = await fetch('/api/appointments/pending-count');
        const pendingData = await pendingRes.json();
        if (pendingData.success) {
            document.getElementById('pendingAppointments').textContent = pendingData.count;
        }
    } catch (error) {
        console.error('Error updating appointment counts:', error);
    }
}

// ── Load Appointments (Registered Customers Only for the table) ──
async function loadAllAppointments() {
    const tbody = document.getElementById('appointmentsTableBody');
    
    tbody.innerHTML = `
        <tr>
            <td colspan="9" style="text-align: center; color: #64748b; padding: 30px;">
                ⏳ Loading appointments...
            </td>
        </tr>
    `;
    
    try {
        await updateAppointmentCounts();
        
        const res = await fetch('/api/appointments/all');
        const data = await res.json();
        
        if (data.success && data.appointments && data.appointments.length > 0) {
            tbody.innerHTML = '';
            data.appointments.forEach(app => {
                const statusClass = `status-${app.status}`;
                const statusLabel = app.status.charAt(0).toUpperCase() + app.status.slice(1);
                
                let actionsHTML = '';
                if (app.status === 'pending') {
                    actionsHTML = `
                        <button class="btn-confirm" onclick="updateAppointmentStatus(${app.id}, 'confirmed')">Confirm</button>
                        <button class="btn-cancel" onclick="updateAppointmentStatus(${app.id}, 'cancelled')">Cancel</button>
                    `;
                } else if (app.status === 'confirmed') {
                    actionsHTML = `
                        <button class="btn-complete" onclick="updateAppointmentStatus(${app.id}, 'completed')">Complete</button>
                        <button class="btn-cancel" onclick="updateAppointmentStatus(${app.id}, 'cancelled')">Cancel</button>
                    `;
                } else {
                    actionsHTML = `<span style="color: #64748b; font-size: 11px;">No actions</span>`;
                }
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${app.id}</td>
                    <td>${app.pet_name}</td>
                    <td><span class="truncate" title="${app.customer_email}">${app.customer_email}</span></td>
                    <td>${app.service_name}</td>
                    <td>${app.appointment_date}</td>
                    <td>${app.appointment_time}</td>
                    <td><span class="pet-status ${statusClass}">${statusLabel}</span></td>
                    <td><span style="font-size: 12px; color: #38bdf8;">👤 Registered</span></td>
                    <td>
                        <div class="action-buttons">
                            ${actionsHTML}
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
        } else {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; color: #64748b; padding: 30px;">
                        No appointments from registered customers yet.
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        console.error('Error loading appointments:', error);
        document.getElementById('totalAppointments').textContent = '0';
        document.getElementById('pendingAppointments').textContent = '0';
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; color: #ef4444; padding: 30px;">
                    ❌ Error loading appointments. Please refresh the page.
                </td>
            </tr>
        `;
    }
}

// ── Load Guest Appointments ──────────────────────────────────────────
async function loadGuestAppointments() {
    const tbody = document.getElementById('guestAppointmentsTable');
    
    tbody.innerHTML = `
        <tr>
            <td colspan="8" style="text-align: center; color: #64748b; padding: 30px;">
                ⏳ Loading guest appointments...
            </td>
        </tr>
    `;
    
    try {
        const res = await fetch('/api/guest-appointments');
        const data = await res.json();
        
        if (data.success && data.appointments && data.appointments.length > 0) {
            tbody.innerHTML = '';
            data.appointments.forEach(app => {
                const statusClass = `status-${app.status}`;
                const statusLabel = app.status.charAt(0).toUpperCase() + app.status.slice(1);
                
                let actionsHTML = '';
                if (app.status === 'pending') {
                    actionsHTML = `
                        <button class="btn-confirm" onclick="updateAppointmentStatus(${app.id}, 'confirmed')">Confirm</button>
                        <button class="btn-cancel" onclick="updateAppointmentStatus(${app.id}, 'cancelled')">Cancel</button>
                    `;
                } else if (app.status === 'confirmed') {
                    actionsHTML = `
                        <button class="btn-complete" onclick="updateAppointmentStatus(${app.id}, 'completed')">Complete</button>
                        <button class="btn-cancel" onclick="updateAppointmentStatus(${app.id}, 'cancelled')">Cancel</button>
                    `;
                } else {
                    actionsHTML = `<span style="color: #64748b; font-size: 11px;">No actions</span>`;
                }
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${app.id}</td>
                    <td>${app.pet_name}</td>
                    <td><span class="truncate" title="${app.customer_email}">${app.customer_email}</span></td>
                    <td>${app.service_name}</td>
                    <td>${app.appointment_date}</td>
                    <td>${app.appointment_time}</td>
                    <td><span class="pet-status ${statusClass}">${statusLabel}</span></td>
                    <td>
                        <div class="action-buttons">
                            ${actionsHTML}
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
            document.getElementById('totalGuestAppointments').textContent = data.appointments.length;
        } else {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center; color: #64748b; padding: 30px;">
                        No guest appointments yet.
                    </td>
                </tr>
            `;
            document.getElementById('totalGuestAppointments').textContent = '0';
        }
    } catch (error) {
        console.error('Error loading guest appointments:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; color: #ef4444; padding: 30px;">
                    ❌ Error loading guest appointments. Please refresh the page.
                </td>
            </tr>
        `;
    }
}

// ── Pet Image Preview ──────────────────────────────────────────────────
function previewPetImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('petImagePreview');
        preview.innerHTML = `<img src="${e.target.result}" style="width: 100%; height: 100%; object-fit: cover;">`;
    };
    reader.readAsDataURL(file);
}

function previewEditPetImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('editPetImagePreview');
        preview.innerHTML = `<img src="${e.target.result}" style="width: 100%; height: 100%; object-fit: cover;">`;
    };
    reader.readAsDataURL(file);
}

// ── Get base64 image from file input ──────────────────────────────────
function getBase64Image(fileInput) {
    return new Promise((resolve) => {
        const file = fileInput.files[0];
        if (!file) {
            resolve('');
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
            resolve(e.target.result);
        };
        reader.readAsDataURL(file);
    });
}

// ── Update Appointment Status ──────────────────────────────────────
async function updateAppointmentStatus(appointmentId, status) {
    if (!confirm(`Are you sure you want to mark this appointment as ${status}?`)) return;
    
    try {
        const res = await fetch(`/api/appointments/${appointmentId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        const data = await res.json();
        
        if (data.success) {
            showMessage(`Appointment ${status}! ✅`, 'success');
            loadAllAppointments();
            loadGuestAppointments();
        } else {
            showMessage(data.message || 'Error updating appointment.', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Something went wrong. Please try again.', 'error');
    }
}

// ── Add Pet Modal ──────────────────────────────────────────────────
function showAddPetModal() {
    document.getElementById('addPetModal').style.display = 'flex';
    loadCustomers();
    document.getElementById('petForm').reset();
    document.getElementById('petImagePreview').innerHTML = '<span style="color: #64748b; font-size: 12px; text-align: center;">No<br>Image</span>';
}

function closeAddPetModal() {
    document.getElementById('addPetModal').style.display = 'none';
}

async function submitPet(e) {
    e.preventDefault();
    
    const customer_email = document.getElementById('petOwner').value;
    const pet_type = document.getElementById('petType').value;
    const name = document.getElementById('petName').value.trim();
    const breed = document.getElementById('petBreed').value.trim();
    const age = document.getElementById('petAge').value;
    const gender = document.getElementById('petGender').value;
    const color = document.getElementById('petColor').value.trim();
    const weight = document.getElementById('petWeight').value;
    const allergies = document.getElementById('petAllergies').value.trim();
    const medical_history = document.getElementById('petMedicalHistory').value.trim();
    
    const imageInput = document.getElementById('petImage');
    let pet_image = '';
    if (imageInput && imageInput.files && imageInput.files[0]) {
        pet_image = await getBase64Image(imageInput);
    }
    
    if (!customer_email) {
        showMessage('Please select a customer.', 'error');
        return;
    }
    if (!name) {
        showMessage('Please enter pet name.', 'error');
        return;
    }
    
    try {
        const res = await fetch('/api/pets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                customer_email, pet_type, name, breed, age, gender, color, weight, allergies, medical_history, pet_image
            })
        });
        const data = await res.json();
        
        if (data.success) {
            showMessage('Pet registered successfully! 🎉', 'success');
            closeAddPetModal();
            loadPets();
            loadGuestPets();
            const totalPetsEl = document.getElementById('totalPets');
            if (totalPetsEl) {
                const current = parseInt(totalPetsEl.textContent) || 0;
                totalPetsEl.textContent = current + 1;
            }
        } else {
            showMessage(data.message || 'Error registering pet.', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Something went wrong. Please try again.', 'error');
    }
}

// ── Edit Pet Modal ──────────────────────────────────────────────────
async function showEditPetModal(petId) {
    document.getElementById('editPetModal').style.display = 'flex';
    
    try {
        const res = await fetch('/api/pets');
        const data = await res.json();
        if (data.success) {
            const pet = data.pets.find(p => p.id === petId);
            if (pet) {
                document.getElementById('editPetId').value = pet.id;
                document.getElementById('editPetType').value = pet.pet_type || 'Dog';
                document.getElementById('editPetName').value = pet.name || '';
                document.getElementById('editPetBreed').value = pet.breed || '';
                document.getElementById('editPetAge').value = pet.age || '';
                document.getElementById('editPetGender').value = pet.gender || '';
                document.getElementById('editPetColor').value = pet.color || '';
                document.getElementById('editPetWeight').value = pet.weight || '';
                document.getElementById('editPetAllergies').value = pet.allergies || '';
                document.getElementById('editPetMedicalHistory').value = pet.medical_history || '';
                
                const preview = document.getElementById('editPetImagePreview');
                if (pet.pet_image) {
                    preview.innerHTML = `<img src="${pet.pet_image}" style="width: 100%; height: 100%; object-fit: cover;">`;
                } else {
                    preview.innerHTML = `<span style="color: #64748b; font-size: 12px; text-align: center;">No<br>Image</span>`;
                }
            }
        }
    } catch (error) {
        console.error('Error loading pet details:', error);
    }
}

function closeEditPetModal() {
    document.getElementById('editPetModal').style.display = 'none';
}

async function updatePet(e) {
    e.preventDefault();
    
    const petId = document.getElementById('editPetId').value;
    const pet_type = document.getElementById('editPetType').value;
    const name = document.getElementById('editPetName').value.trim();
    const breed = document.getElementById('editPetBreed').value.trim();
    const age = document.getElementById('editPetAge').value;
    const gender = document.getElementById('editPetGender').value;
    const color = document.getElementById('editPetColor').value.trim();
    const weight = document.getElementById('editPetWeight').value;
    const allergies = document.getElementById('editPetAllergies').value.trim();
    const medical_history = document.getElementById('editPetMedicalHistory').value.trim();
    
    const imageInput = document.getElementById('editPetImage');
    let pet_image = '';
    if (imageInput && imageInput.files && imageInput.files[0]) {
        pet_image = await getBase64Image(imageInput);
    }
    
    if (!name) {
        showMessage('Please enter pet name.', 'error');
        return;
    }
    
    try {
        const res = await fetch(`/api/pets/${petId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pet_type, name, breed, age, gender, color, weight, allergies, medical_history, pet_image })
        });
        const data = await res.json();
        
        if (data.success) {
            showMessage('Pet updated successfully! ✅', 'success');
            closeEditPetModal();
            loadPets();
            loadGuestPets();
        } else {
            showMessage(data.message || 'Error updating pet.', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Something went wrong. Please try again.', 'error');
    }
}

// ── Delete Pet ──────────────────────────────────────────────────────
async function deletePet(petId) {
    if (!confirm('Are you sure you want to delete this pet? This action cannot be undone.')) {
        return;
    }
    
    try {
        const res = await fetch(`/api/pets/${petId}`, {
            method: 'DELETE'
        });
        const data = await res.json();
        
        if (data.success) {
            showMessage('Pet deleted successfully! 🗑️', 'success');
            loadPets();
            loadGuestPets();
            const totalPetsEl = document.getElementById('totalPets');
            if (totalPetsEl) {
                const current = parseInt(totalPetsEl.textContent) || 0;
                totalPetsEl.textContent = current > 0 ? current - 1 : 0;
            }
        } else {
            showMessage(data.message || 'Error deleting pet.', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Something went wrong. Please try again.', 'error');
    }
}

// ── Logout ──────────────────────────────────────────────────────────
function showLogoutModal() {
    document.getElementById('logoutModal').style.display = 'flex';
}

function closeLogoutModal() {
    document.getElementById('logoutModal').style.display = 'none';
}

async function confirmLogout() {
    closeLogoutModal();
    try {
        await fetch('/logout');
        sessionStorage.clear();
        localStorage.removeItem('rememberedEmail');
        localStorage.removeItem('email');
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('role');
        sessionStorage.removeItem('role');
        window.location.href = '/';
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = '/';
    }
}

// ── Close modals on ESC key ──────────────────────────────────────
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeAddPetModal();
        closeEditPetModal();
        closeConvertGuestModal();
        closeLogoutModal();
    }
});

// ── Click outside modal to close ──────────────────────────────────
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
        closeAddPetModal();
        closeEditPetModal();
        closeConvertGuestModal();
        closeLogoutModal();
    }
});

// ── Load data on page load ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
    loadGuestCustomers();
    loadGuestPets();
    loadGuestAppointments();
    loadPets();
    loadAllAppointments();
    showCustomersTab();
});

// ── Also reload when coming back to page ──────────────────────────
window.addEventListener('pageshow', function() {
    loadGuestCustomers();
    loadGuestPets();
    loadGuestAppointments();
    loadPets();
    loadAllAppointments();
});