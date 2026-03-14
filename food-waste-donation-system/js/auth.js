/* ===================================================
   auth.js — Authentication Module
   =================================================== */

const FB_USERS_KEY = 'fb_users';
const FB_CURRENT_KEY = 'fb_current_user';

function getUsers() {
  return JSON.parse(localStorage.getItem(FB_USERS_KEY) || '[]');
}

function saveUsers(users) {
  localStorage.setItem(FB_USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(FB_CURRENT_KEY) || 'null');
}

function setCurrentUser(user) {
  localStorage.setItem(FB_CURRENT_KEY, JSON.stringify(user));
}

/* ---------- LOGIN ---------- */
function loginUser() {
  const email    = document.getElementById('login-email')?.value?.trim();
  const password = document.getElementById('login-password')?.value;
  const errEl    = document.getElementById('login-error');

  if (!email || !password) {
    showAlert(errEl, '⚠️ Please enter email and password.');
    return;
  }

  const users = getUsers();
  const user  = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

  if (!user) {
    showAlert(errEl, '❌ Invalid email or password. Please try again.');
    return;
  }

  setCurrentUser(user);
  redirectByRole(user.role);
}

/* ---------- REGISTER ---------- */
function registerUser() {
  const nameEl    = document.getElementById('reg-name');
  const emailEl   = document.getElementById('reg-email');
  const phoneEl   = document.getElementById('reg-phone');
  const addrEl    = document.getElementById('reg-address');
  const pwEl      = document.getElementById('reg-password');
  const confEl    = document.getElementById('reg-confirm');
  const errEl     = document.getElementById('reg-error');
  const sucEl     = document.getElementById('reg-success');
  const roleInput = document.querySelector('input[name="role"]:checked');

  hideAlert(errEl);
  hideAlert(sucEl);

  if (!roleInput) { showAlert(errEl, '⚠️ Please select your role.'); return; }
  if (!nameEl.value.trim())  { showAlert(errEl, '⚠️ Name/Organization name is required.'); return; }
  if (!emailEl.value.trim()) { showAlert(errEl, '⚠️ Email address is required.'); return; }
  if (!phoneEl.value.trim()) { showAlert(errEl, '⚠️ Phone number is required.'); return; }
  if (!addrEl.value.trim())  { showAlert(errEl, '⚠️ Address is required.'); return; }
  if (pwEl.value.length < 6) { showAlert(errEl, '⚠️ Password must be at least 6 characters.'); return; }
  if (pwEl.value !== confEl.value) { showAlert(errEl, '❌ Passwords do not match.'); return; }

  const users = getUsers();
  if (users.find(u => u.email.toLowerCase() === emailEl.value.trim().toLowerCase())) {
    showAlert(errEl, '❌ This email is already registered. Please login.');
    return;
  }

  const newUser = {
    id:      'user_' + Date.now(),
    name:    nameEl.value.trim(),
    email:   emailEl.value.trim().toLowerCase(),
    phone:   phoneEl.value.trim(),
    address: addrEl.value.trim(),
    password: pwEl.value,
    role:    roleInput.value,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveUsers(users);
  setCurrentUser(newUser);

  showAlert(sucEl, '✅ Account created! Redirecting to your dashboard...');
  setTimeout(() => redirectByRole(newUser.role), 1500);
}

/* ---------- LOGOUT ---------- */
function logoutUser() {
  localStorage.removeItem(FB_CURRENT_KEY);
  window.location.href = 'login.html';
}

/* ---------- REDIRECT BY ROLE ---------- */
function redirectByRole(role) {
  if (role === 'admin') {
    window.location.href = 'admin-dashboard.html';
  } else if (role === 'restaurant' || role === 'hostel' || role === 'functions') {
    window.location.href = 'restaurant-dashboard.html';
  } else {
    window.location.href = 'ngo-dashboard.html';
  }
}

function requireAdmin() {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    alert('Administrator access required');
    logoutUser();
    return false;
  }
  return true;
}

/* ---------- ROUTE GUARD ---------- */
function requireAuth(allowedRoles) {
  const user = getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return null; }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    redirectByRole(user.role);
    return null;
  }
  return user;
}

function seedDemoAdmin() {
  let users = getUsers();
  const demoAdmin = users.find(u => u.email === 'admin@demo.com');
  if (!demoAdmin) {
    users.push({
      id: 'admin_demo',
      name: 'Platform Administrator',
      email: 'admin@demo.com',
      password: 'demo123',
      role: 'admin',
      phone: '9000000000',
      address: 'Admin Control Center',
      createdAt: new Date().toISOString()
    });
    saveUsers(users);
    console.log('✅ Demo admin created: admin@demo.com / demo123');
  }
}
seedDemoAdmin(); // Run on load

/* ---------- HELPERS ---------- */
function showAlert(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}
function hideAlert(el) {
  if (!el) return;
  el.classList.add('hidden');
  el.textContent = '';
}

/* Sidebar toggle */
function toggleSidebar() {
  document.getElementById('sidebar')?.classList.toggle('open');
}

/* Close sidebar on outside click */
document.addEventListener('click', (e) => {
  const sidebar = document.getElementById('sidebar');
  if (sidebar && sidebar.classList.contains('open')) {
    if (!sidebar.contains(e.target) && !e.target.closest('.hamburger')) {
      sidebar.classList.remove('open');
    }
  }
});
