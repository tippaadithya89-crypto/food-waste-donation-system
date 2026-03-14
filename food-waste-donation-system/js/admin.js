/* ===================================================
   admin.js — Admin Dashboard Logic
   =================================================== */

function loadAdminDashboard() {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') return;

  // Set sidebar info (admin-dashboard specific)
  document.getElementById('sb-avatar').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('sb-name').textContent = user.name;
  document.getElementById('sb-role').textContent = 'Admin';

  // Load stats
  updateAdminStats();

  // Load initial sections
  renderAllUsersTable();
  loadAllDonations();
  renderManageUsers();

  // Sidebar nav for admin
  document.querySelectorAll('.sn-item[data-section]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      showSection(item.dataset.section);
    });
  });

  console.log('✅ Admin dashboard loaded');
}

function updateAdminStats() {
  const users = getUsers();
  const donations = getDonations();

  setStat('stat-total-users', users.length);
  setStat('stat-total-donations', donations.length);
  setStat('stat-available', donations.filter(d => d.status === 'available').length);
  setStat('stat-delivered', donations.filter(d => d.status === 'pickedup').length);
}

function renderAllUsersTable() {
  const users = getUsers();
  const container = document.getElementById('all-users-table');
  if (!container) return;

  if (!users.length) {
    container.innerHTML = '<div class="empty-state"><i class="fa fa-users"></i><h3>No Users</h3><p>No registered users yet.</p></div>';
    return;
  }

  container.innerHTML = `
    <table class="don-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          <th>Email</th>
          <th>Role</th>
          <th>Phone</th>
          <th>Created</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${users.map(u => {
          const roleBadge = u.role === 'admin' ? 'badge-admin' : `badge-${u.role}`;
          return `
            <tr>
              <td>${u.id.slice(0,8)}...</td>
              <td><strong>${escapeHtml(u.name)}</strong></td>
              <td>${escapeHtml(u.email)}</td>
              <td><span class="dc-badge ${roleBadge}">${escapeHtml(u.role)}</span></td>
              <td>${escapeHtml(u.phone)}</td>
              <td>${new Date(u.createdAt).toLocaleDateString()}</td>
              <td>
                <button class="btn-delete" onclick="deleteUser('${u.id}')" title="Delete"><i class="fa fa-trash"></i></button>
                <button class="btn-map" onclick="viewUserDetails('${u.id}')" title="Details"><i class="fa fa-eye"></i></button>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

let adminDonationsFilter = 'all';
function loadAllDonations(filter = 'all') {
  adminDonationsFilter = filter;
  const donations = getDonations();
  const container = document.getElementById('all-donations-grid');
  if (!container) return;

  let filtered = donations;
  if (filter !== 'all') filtered = filtered.filter(d => d.status === filter);
  filtered = filtered.slice().reverse();

  if (!filtered.length) {
    container.innerHTML = '<div class="empty-state"><i class="fa fa-boxes-stacked"></i><h3>No Donations</h3><p>No donations match this filter.</p></div>';
    return;
  }

  container.innerHTML = filtered.map(d => buildAdminDonationCard(d)).join('');
}

function buildAdminDonationCard(don) {
  const timeFormatted = don.pickupTime ? new Date(don.pickupTime).toLocaleString('en-IN', {dateStyle:'medium',timeStyle:'short'}) : '—';
  const donor = getUsers().find(u => u.id === don.donorId) || {name: 'Unknown'};

  return `
    <div class="donation-card">
      <div class="dc-status-bar ${don.status}"></div>
      <div class="dc-body">
        <div class="dc-badge badge-${don.status}">
          <i class="fa fa-circle" style="font-size:7px;"></i> ${don.status}
        </div>
        <div class="dc-food-name">${escapeHtml(don.foodName)}</div>
        <div class="dc-donor"><i class="fa fa-user"></i> ${escapeHtml(donor.name)} (${don.donorRole})</div>
        <div class="dc-meta">
          <div class="dc-meta-row"><strong>Qty:</strong> ${escapeHtml(don.quantity)}</div>
          <div class="dc-meta-row"><strong>Pickup:</strong> ${timeFormatted}</div>
          <div class="dc-meta-row"><strong>Status:</strong> ${don.status}</div>
        </div>
      </div>
      <div class="dc-footer">
        <button class="btn-delete" onclick="deleteDonation('${don.id}')"><i class="fa fa-trash"></i> Delete</button>
        ${don.lat ? `<button class="btn-map" onclick="viewOnMap('${don.id}')"><i class="fa fa-map"></i> Map</button>` : ''}
      </div>
    </div>
  `;
}

function renderManageUsers() {
  const users = getUsers().filter(u => u.role !== 'admin'); // Exclude admins
  const container = document.getElementById('manage-users-grid');
  if (!container) return;

  if (!users.length) {
    container.innerHTML = '<div class="empty-state"><i class="fa fa-users-cog"></i><h3>No Users to Manage</h3></div>';
    return;
  }

  container.innerHTML = users.map(u => `
    <div class="donation-card">
      <div class="dc-body">
        <div class="dc-food-name">${escapeHtml(u.name)}</div>
        <div class="dc-donor"><i class="fa fa-envelope"></i> ${escapeHtml(u.email)}</div>
        <div class="dc-meta">
          <div class="dc-meta-row"><strong>Role:</strong> <span class="dc-badge badge-${u.role}">${u.role}</span></div>
          <div class="dc-meta-row"><strong>Phone:</strong> ${escapeHtml(u.phone)}</div>
          <div class="dc-meta-row"><strong>Joined:</strong> ${new Date(u.createdAt).toLocaleDateString()}</div>
        </div>
      </div>
      <div class="dc-footer">
        <select onchange="changeUserRole('${u.id}', this.value)" style="margin-right:8px;">
          <option value="restaurant" ${u.role==='restaurant'?'selected':''}>Restaurant</option>
          <option value="hostel" ${u.role==='hostel'?'selected':''}>Hostel</option>
          <option value="ngo" ${u.role==='ngo'?'selected':''}>NGO</option>
          <option value="volunteer" ${u.role==='volunteer'?'selected':''}>Volunteer</option>
        </select>
        <button class="btn-delete" onclick="deleteUser('${u.id}')"><i class="fa fa-trash"></i></button>
      </div>
    </div>
  `).join('');
}

function adminFilterDonations(filter, el) {
  document.querySelectorAll('#section-donations .filter-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  loadAllDonations(filter);
}

function deleteUser(userId) {
  if (!confirm('Delete this user? All their data will be removed.')) return;
  let users = getUsers().filter(u => u.id !== userId);
  saveUsers(users);
  renderAllUsersTable();
  renderManageUsers();
  updateAdminStats();
}

function changeUserRole(userId, newRole) {
  let users = getUsers();
  const user = users.find(u => u.id === userId);
  if (user) {
    user.role = newRole;
    saveUsers(users);
    renderAllUsersTable();
    renderManageUsers();
  }
}

function viewUserDetails(userId) {
  const user = getUsers().find(u => u.id === userId);
  if (!user) return;
  alert(`User Details:\n\nID: ${user.id}\nName: ${user.name}\nEmail: ${user.email}\nRole: ${user.role}\nPhone: ${user.phone}\nAddress: ${user.address}`);
}

function exportUsersCSV() {
  const users = getUsers();
  let csv = 'ID,Name,Email,Role,Phone,Address,Created\n';
  users.forEach(u => {
    csv += `"${u.id}","${u.name.replace(/"/g,'""')}","${u.email}","${u.role}","${u.phone}","${u.address.replace(/"/g,'""')}","${u.createdAt}"\n`;
  });
  const blob = new Blob([csv], {type: 'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'foodbridge-users.csv';
  a.click();
  URL.revokeObjectURL(url);
}

// Make functions global for onclick handlers
window.deleteUser = deleteUser;
window.changeUserRole = changeUserRole;
window.viewUserDetails = viewUserDetails;
window.exportUsersCSV = exportUsersCSV;
window.adminFilterDonations = adminFilterDonations;
window.loadAllDonations = loadAllDonations;
