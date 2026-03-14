/* ===================================================
   dashboard.js — Dashboard Logic (Restaurant & NGO)
   =================================================== */

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const user = getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }

  // Set sidebar user info
  const av = document.getElementById('sb-avatar');
  const nm = document.getElementById('sb-name');
  const rl = document.getElementById('sb-role');
  if (av) av.textContent = user.name.charAt(0).toUpperCase();
  if (nm) nm.textContent = user.name;
  if (rl) rl.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);

  // Greet name
  const greet = document.getElementById('greet-name');
  if (greet) greet.textContent = user.name.split(' ')[0];

  // Sidebar navigation
  document.querySelectorAll('.sn-item[data-section]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      showSection(item.dataset.section);
      document.getElementById('sidebar')?.classList.remove('open');
    });
  });

  // Init maps when ready
  if (document.getElementById('donation-map')) {
    if (window.mapsReady) initDonationMapPicker();
    else window.pendingMapInit = initDonationMapPicker;
  }

// Role-based init
  if (user.role === 'restaurant' || user.role === 'hostel') {
    loadRestaurantDashboard();
    renderFoodItems(); // init empty food items
  } else if (user.role === 'ngo' || user.role === 'volunteer') {
    loadNGODashboard();
  }

  // Set min datetime for pickup
  const dtEl = document.getElementById('don-time');
  if (dtEl) {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    dtEl.min = now.toISOString().slice(0, 16);
  }
});

/* ---------- SECTION SWITCHER ---------- */
function showSection(sectionId) {
  document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.sn-item').forEach(s => s.classList.remove('active'));

  const target = document.getElementById('section-' + sectionId);
  const nav    = document.querySelector(`.sn-item[data-section="${sectionId}"]`);
  if (target) target.classList.add('active');
  if (nav)    nav.classList.add('active');

  // Refresh maps on section switch
  if (sectionId === 'add-donation') {
    setTimeout(() => {
      if (window.mapsReady) initDonationMapPicker();
    }, 100);
  }
}

/* ===================================================
   RESTAURANT DASHBOARD
   =================================================== */
function loadRestaurantDashboard() {
  const user = getCurrentUser();
  if (!user) return;

  const allDonations = getDonations();
  const myDonations  = allDonations.filter(d => d.donorId === user.id);

  updateRestaurantStats(myDonations);
  renderRecentDonations(myDonations);
  loadMyDonations(myDonations);
}

function updateRestaurantStats(donations) {
  document.getElementById('stat-total')?.textContent && (document.getElementById('stat-total').textContent = donations.length);
  document.getElementById('stat-avail')?.textContent && (document.getElementById('stat-avail').textContent = donations.filter(d => d.status === 'available').length);
  document.getElementById('stat-accepted')?.textContent && (document.getElementById('stat-accepted').textContent = donations.filter(d => d.status === 'accepted').length);
  document.getElementById('stat-picked')?.textContent && (document.getElementById('stat-picked').textContent = donations.filter(d => d.status === 'pickedup').length);

  setStat('stat-total', donations.length);
  setStat('stat-avail', donations.filter(d => d.status === 'available').length);
  setStat('stat-accepted', donations.filter(d => d.status === 'accepted').length);
  setStat('stat-picked', donations.filter(d => d.status === 'pickedup').length);
}

function updateDashboardStats() { loadRestaurantDashboard(); }

function renderRecentDonations(donations) {
  const container = document.getElementById('recent-donations-list');
  if (!container) return;

  const recent = donations.slice().reverse().slice(0, 6);
  if (!recent.length) {
    container.innerHTML = `<div style="padding:32px;text-align:center;color:var(--slate-400);">
      <i class="fa fa-box-open" style="font-size:32px;display:block;margin-bottom:12px;"></i>
      <p>No donations yet. <a href="#" onclick="showSection('add-donation')" style="color:var(--green-600);font-weight:600;">Post your first donation →</a></p>
    </div>`;
    return;
  }

  const statusBadge = {
    available: '<span style="color:var(--green-600);font-weight:600;font-size:12px;"><i class="fa fa-circle" style="font-size:7px;"></i> Available</span>',
    accepted:  '<span style="color:var(--amber-600);font-weight:600;font-size:12px;"><i class="fa fa-circle" style="font-size:7px;"></i> Accepted</span>',
    pickedup:  '<span style="color:var(--blue-600);font-weight:600;font-size:12px;"><i class="fa fa-circle" style="font-size:7px;"></i> Delivered</span>'
  };

  container.innerHTML = `
    <table class="don-table">
      <thead>
        <tr>
          <th>Food Name</th>
          <th>Quantity</th>
          <th>Pickup Time</th>
          <th>Location</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${recent.map(d => `
          <tr>
            <td><strong>${escapeHtml(d.foodName)}</strong></td>
            <td>${escapeHtml(d.quantity)}</td>
            <td>${d.pickupTime ? new Date(d.pickupTime).toLocaleString('en-IN', {dateStyle:'medium',timeStyle:'short'}) : '—'}</td>
            <td>${escapeHtml(d.location)}</td>
            <td>${statusBadge[d.status] || d.status}</td>
            <td>
              ${d.status === 'available' ? `<button class="btn-delete" style="padding:5px 10px;font-size:11px;" onclick="deleteDonation('${d.id}')"><i class="fa fa-trash"></i></button>` : ''}
              ${d.lat ? `<button class="btn-map" style="padding:5px 10px;font-size:11px;" onclick="viewOnMap('${d.id}')"><i class="fa fa-map"></i></button>` : ''}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

let myDonationsFilter = 'all';
function loadMyDonations(donations) {
  if (!donations) {
    const user = getCurrentUser();
    donations = getDonations().filter(d => d.donorId === user?.id);
  }
  const container = document.getElementById('my-donations-grid');
  if (!container) return;

  let filtered = donations;
  if (myDonationsFilter !== 'all') filtered = filtered.filter(d => d.status === myDonationsFilter);
  filtered = filtered.slice().reverse();

  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state">
      <i class="fa fa-box-open"></i>
      <h3>No Donations Found</h3>
      <p>${myDonationsFilter === 'all' ? 'You haven\'t posted any donations yet.' : `No ${myDonationsFilter} donations.`}</p>
      ${myDonationsFilter === 'all' ? `<a href="#" onclick="showSection('add-donation')" style="color:var(--green-600);font-weight:600;margin-top:8px;display:inline-block;">Post your first donation →</a>` : ''}
    </div>`;
    return;
  }

  container.innerHTML = filtered.map(d => buildDonationCard(d, 'restaurant')).join('');
}

function filterDonations(filter, el) {
  myDonationsFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  loadMyDonations();
}

/* ===================================================
   NGO DASHBOARD
   =================================================== */
function loadNGODashboard() {
  const user = getCurrentUser();
  if (!user) return;

  const allDonations = getDonations();
  const myAccepted   = allDonations.filter(d => d.acceptedBy === user.id);
  const myPickedUp   = allDonations.filter(d => d.acceptedBy === user.id && d.status === 'pickedup');
  const available    = allDonations.filter(d => d.status === 'available');

  // Stats
  setStat('stat-total-avail', available.length);
  setStat('stat-my-accepted', myAccepted.filter(d => d.status === 'accepted').length);
  setStat('stat-my-picked',   myPickedUp.length);
  setStat('stat-all-picked',  allDonations.filter(d => d.status === 'pickedup').length);

  // Recent overview
  const recentGrid = document.getElementById('ngo-recent-grid');
  if (recentGrid) {
    const recent = available.slice().reverse().slice(0, 4);
    if (!recent.length) {
      recentGrid.innerHTML = `<div class="empty-state"><i class="fa fa-box-open"></i><h3>No Available Donations</h3><p>Check back soon for new donations.</p></div>`;
    } else {
      recentGrid.innerHTML = recent.map(d => buildDonationCard(d, 'ngo')).join('');
    }
  }

  // Available section
  renderAvailableDonations(available);

  // My accepted
  renderMyAccepted(myAccepted.filter(d => d.status === 'accepted'));

  // Picked up history
  renderPickedUp(myPickedUp);
}

let searchQuery = '';
function renderAvailableDonations(donations) {
  const container = document.getElementById('available-donations-grid');
  if (!container) return;

  let filtered = donations;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(d =>
      d.foodName.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q) ||
      d.donorName.toLowerCase().includes(q)
    );
  }
  filtered = filtered.slice().reverse();

  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state"><i class="fa fa-box-open"></i><h3>No Available Donations</h3><p>${searchQuery ? 'No results for "' + escapeHtml(searchQuery) + '".' : 'No food donations available right now.'}</p></div>`;
    return;
  }
  container.innerHTML = filtered.map(d => buildDonationCard(d, 'ngo')).join('');
}

function searchDonations(val) {
  searchQuery = val;
  const available = getDonations().filter(d => d.status === 'available');
  renderAvailableDonations(available);
}

function renderMyAccepted(donations) {
  const container = document.getElementById('my-accepted-grid');
  if (!container) return;

  if (!donations.length) {
    container.innerHTML = `<div class="empty-state"><i class="fa fa-handshake"></i><h3>No Accepted Donations</h3><p>Browse available food and accept pickups to see them here.</p></div>`;
    return;
  }
  container.innerHTML = donations.slice().reverse().map(d => buildDonationCard(d, 'ngo')).join('');
}

function renderPickedUp(donations) {
  const container = document.getElementById('picked-up-grid');
  if (!container) return;

  if (!donations.length) {
    container.innerHTML = `<div class="empty-state"><i class="fa fa-circle-check"></i><h3>No Pickups Yet</h3><p>Donations you pick up will appear here.</p></div>`;
    return;
  }
  container.innerHTML = donations.slice().reverse().map(d => buildDonationCard(d, 'ngo')).join('');
}

/* ---------- UTILS ---------- */
function setStat(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
