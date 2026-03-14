/* ===================================================
   donation.js — Donation Management Module
   =================================================== */

const FB_DONATIONS_KEY = 'fb_donations';

/* ---------- DATA HELPERS ---------- */
function getDonations() {
  return JSON.parse(localStorage.getItem(FB_DONATIONS_KEY) || '[]');
}
function saveDonations(donations) {
  localStorage.setItem(FB_DONATIONS_KEY, JSON.stringify(donations));
}
function getDonationById(id) {
  return getDonations().find(d => d.id === id) || null;
}

/* ---------- EXTRA FOOD ITEMS ---------- */
let extraFoodItems = [];
let foodItemCounter = 0;

function addFoodItem() {
  foodItemCounter++;
  const id = 'fi_' + foodItemCounter;
  extraFoodItems.push({ id, name: '', qty: '' });
  renderFoodItems();
}

function removeFoodItem(id) {
  extraFoodItems = extraFoodItems.filter(f => f.id !== id);
  renderFoodItems();
}

function renderFoodItems() {
  const container = document.getElementById('food-items-list');
  if (!container) return;
  if (!extraFoodItems.length) {
    container.innerHTML = '<p style="font-size:13px;color:var(--slate-400);padding:8px 0;">No additional items. Click "Add Another Item" to add more food items.</p>';
    return;
  }
  container.innerHTML = extraFoodItems.map(fi => `
    <div class="food-item-row" id="row-${fi.id}">
      <div class="form-group" style="margin-bottom:0;">
        <label>Item Name</label>
        <div class="input-wrap">
          <i class="fa fa-bowl-food"></i>
          <input type="text" id="fi-name-${fi.id}" placeholder="e.g. Rice, Chapati" value="${fi.name}" oninput="updateFoodItem('${fi.id}', 'name', this.value)"/>
        </div>
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Quantity</label>
        <div class="input-wrap">
          <i class="fa fa-hashtag"></i>
          <input type="text" id="fi-qty-${fi.id}" placeholder="e.g. 10 plates" value="${fi.qty}" oninput="updateFoodItem('${fi.id}', 'qty', this.value)"/>
        </div>
      </div>
      <button class="btn-remove-item" onclick="removeFoodItem('${fi.id}')" title="Remove">
        <i class="fa fa-trash"></i>
      </button>
    </div>
  `).join('');
}

function updateFoodItem(id, field, value) {
  const item = extraFoodItems.find(f => f.id === id);
  if (item) item[field] = value;
}

/* ---------- SUBMIT DONATION ---------- */
function submitDonation() {
  const user  = getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }

  const errEl = document.getElementById('don-error');
  const sucEl = document.getElementById('don-success');
  hideAlert(errEl); hideAlert(sucEl);

  const foodName = document.getElementById('don-name')?.value?.trim();
  const qty      = document.getElementById('don-qty')?.value?.trim();
  const time     = document.getElementById('don-time')?.value;
  const contact  = document.getElementById('don-contact')?.value?.trim();
  const location = document.getElementById('don-location')?.value?.trim();
  const notes    = document.getElementById('don-notes')?.value?.trim();

  if (!foodName) { showAlert(errEl, '⚠️ Food name is required.'); return; }
  if (!qty)      { showAlert(errEl, '⚠️ Quantity is required.'); return; }
  if (!time)     { showAlert(errEl, '⚠️ Pickup time is required.'); return; }
  if (!contact)  { showAlert(errEl, '⚠️ Contact number is required.'); return; }
  if (!location) { showAlert(errEl, '⚠️ Pickup location is required.'); return; }

  // Build extra items list
  const items = [{ name: foodName, qty }];
  extraFoodItems.forEach(fi => {
    if (fi.name.trim()) items.push({ name: fi.name.trim(), qty: fi.qty.trim() });
  });

  const donation = {
    id:         'don_' + Date.now(),
    donorId:    user.id,
    donorName:  user.name,
    donorRole:  user.role,
    foodName,
    quantity:   qty,
    pickupTime: time,
    contact,
    location,
    notes,
    items,
    lat:        window._donationLat || null,
    lng:        window._donationLng || null,
    status:     'available',
    acceptedBy: null,
    acceptedAt: null,
    pickedAt:   null,
    createdAt:  new Date().toISOString()
  };

  const donations = getDonations();
  donations.push(donation);
  saveDonations(donations);

  showAlert(sucEl, '✅ Donation posted successfully! NGOs can now see and accept it.');
  clearDonationForm();

  // Refresh stats if on dashboard
  if (typeof updateDashboardStats === 'function') updateDashboardStats();
  if (typeof loadMyDonations === 'function') loadMyDonations();
}

function clearDonationForm() {
  ['don-name','don-qty','don-time','don-contact','don-location','don-notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  extraFoodItems = [];
  window._donationLat = null;
  window._donationLng = null;
  renderFoodItems();
  document.getElementById('map-coords')?.classList.add('hidden');
}

/* ---------- ACCEPT DONATION (NGO) ---------- */
function acceptDonation(donationId) {
  const user = getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }

  const donations = getDonations();
  const don = donations.find(d => d.id === donationId);
  if (!don) return;
  if (don.status !== 'available') { alert('This donation is no longer available.'); return; }

  don.status     = 'accepted';
  don.acceptedBy = user.id;
  don.acceptedByName = user.name;
  don.acceptedAt = new Date().toISOString();
  saveDonations(donations);

  if (typeof loadNGODashboard === 'function') loadNGODashboard();
}

/* ---------- MARK AS PICKED UP ---------- */
function markPickedUp(donationId) {
  const user = getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }

  const donations = getDonations();
  const don = donations.find(d => d.id === donationId);
  if (!don) return;

  don.status   = 'pickedup';
  don.pickedAt = new Date().toISOString();
  saveDonations(donations);

  if (typeof loadNGODashboard === 'function') loadNGODashboard();
}

/* ---------- DELETE DONATION ---------- */
function deleteDonation(donationId) {
  if (!confirm('Are you sure you want to delete this donation?')) return;
  const donations = getDonations().filter(d => d.id !== donationId);
  saveDonations(donations);
  if (typeof loadRestaurantDashboard === 'function') loadRestaurantDashboard();
}

/* ---------- BUILD DONATION CARD HTML ---------- */
function buildDonationCard(don, context = 'public') {
  const user    = getCurrentUser();
  const statusLabels  = { available: 'Available', accepted: 'Accepted', pickedup: 'Delivered' };
  const badgeClass    = { available: 'badge-available', accepted: 'badge-accepted', pickedup: 'badge-pickedup' };

  const timeFormatted = don.pickupTime
    ? new Date(don.pickupTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : '—';

  const itemTags = (don.items && don.items.length > 1)
    ? `<div class="dc-items-list">
         <h5>All Items</h5>
         ${don.items.map(it => `<span class="dc-item-tag">${escapeHtml(it.name)} ${it.qty ? '× ' + escapeHtml(it.qty) : ''}</span>`).join('')}
       </div>`
    : '';

  let footer = '';

  if (context === 'restaurant') {
    // Restaurant view: delete button
    if (don.status === 'available') {
      footer = `<button class="btn-delete" onclick="deleteDonation('${don.id}')"><i class="fa fa-trash"></i> Delete</button>`;
    }
    if (don.lat && don.lng) {
      footer += `<button class="btn-map" onclick="viewOnMap('${don.id}')"><i class="fa fa-map"></i> Map</button>`;
    }
    if (don.status === 'accepted') {
      footer += `<span style="font-size:12px;color:var(--amber-600);padding:8px;"><i class="fa fa-handshake"></i> Accepted by ${escapeHtml(don.acceptedByName || 'NGO')}</span>`;
    }
  } else if (context === 'ngo') {
    if (don.status === 'available') {
      footer = `<button class="btn-accept" onclick="acceptDonation('${don.id}')"><i class="fa fa-handshake"></i> Accept Pickup</button>`;
    } else if (don.status === 'accepted' && don.acceptedBy === user?.id) {
      footer = `<button class="btn-pickup" onclick="markPickedUp('${don.id}')"><i class="fa fa-circle-check"></i> Mark as Picked Up</button>`;
    }
    if (don.lat && don.lng) {
      footer += `<button class="btn-map" onclick="viewOnMap('${don.id}')"><i class="fa fa-map"></i> View on Map</button>`;
    }
  } else {
    // public
    if (don.lat && don.lng) {
      footer = `<button class="btn-map" onclick="viewOnMap('${don.id}')"><i class="fa fa-map"></i> View on Map</button>`;
    }
    if (don.status === 'available' && user && (user.role === 'ngo' || user.role === 'volunteer')) {
      footer += `<button class="btn-accept" onclick="acceptAndRedirect('${don.id}')"><i class="fa fa-handshake"></i> Accept Pickup</button>`;
    }
  }

  return `
    <div class="donation-card" id="card-${don.id}">
      <div class="dc-status-bar ${don.status}"></div>
      <div class="dc-body">
        <div class="dc-badge ${badgeClass[don.status]}">
          <i class="fa fa-circle" style="font-size:7px;"></i> ${statusLabels[don.status]}
        </div>
        <div class="dc-food-name">${escapeHtml(don.foodName)}</div>
        <div class="dc-donor"><i class="fa fa-store"></i> ${escapeHtml(don.donorName)}</div>
        <div class="dc-meta">
          <div class="dc-meta-row"><i class="fa fa-weight-scale"></i> <span><strong>Qty:</strong> ${escapeHtml(don.quantity)}</span></div>
          <div class="dc-meta-row"><i class="fa fa-clock"></i> <span><strong>Pickup:</strong> ${timeFormatted}</span></div>
          <div class="dc-meta-row"><i class="fa fa-map-marker-alt"></i> <span>${escapeHtml(don.location)}</span></div>
          <div class="dc-meta-row"><i class="fa fa-phone"></i> <span>${escapeHtml(don.contact)}</span></div>
          ${don.notes ? `<div class="dc-meta-row"><i class="fa fa-note-sticky"></i> <span>${escapeHtml(don.notes)}</span></div>` : ''}
        </div>
        ${itemTags}
      </div>
      ${footer ? `<div class="dc-footer">${footer}</div>` : ''}
    </div>
  `;
}

/* ---------- MAP FUNCTIONS ---------- */
function viewOnMap(donationId) {
  const don = getDonationById(donationId);
  if (!don) return;

  document.getElementById('map-modal').classList.remove('hidden');
  document.getElementById('view-map-info').innerHTML = `
    <strong>${escapeHtml(don.foodName)}</strong> — ${escapeHtml(don.donorName)}<br/>
    <i class="fa fa-map-marker-alt" style="color:var(--green-600)"></i> ${escapeHtml(don.location)}
  `;

  if (!don.lat || !don.lng) {
    document.getElementById('view-map').innerHTML = `
      <div class="map-fallback">
        <i class="fa fa-map"></i>
        <p>No GPS coordinates for this donation.<br/>Location: <strong>${escapeHtml(don.location)}</strong></p>
      </div>`;
    return;
  }

  const initViewMap = () => {
    const mapEl = document.getElementById('view-map');
    if (!mapEl) return;
    mapEl.innerHTML = '';
    if (!window.mapsReady || !window.google) {
      mapEl.innerHTML = `<div class="map-fallback"><i class="fa fa-map"></i><p>Maps not available.<br/>Lat: ${don.lat}, Lng: ${don.lng}</p></div>`;
      return;
    }
    const center = { lat: parseFloat(don.lat), lng: parseFloat(don.lng) };
    const map = new google.maps.Map(mapEl, { center, zoom: 15, mapTypeControl: false });
    new google.maps.Marker({
      position: center, map,
      title: don.foodName,
      icon: { url: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png' }
    });
  };

  if (window.mapsReady) initViewMap();
  else window.pendingMapInit = initViewMap;
}

function closeMapModal() {
  document.getElementById('map-modal')?.classList.add('hidden');
}

/* ---------- INIT DONATION MAP PICKER ---------- */
function initDonationMapPicker() {
  const mapEl = document.getElementById('donation-map');
  if (!mapEl) return;

  if (!window.mapsReady || !window.google) {
    mapEl.innerHTML = `<div class="map-fallback">
      <i class="fa fa-map"></i>
      <p>Google Maps not available.<br/>Please enter address in the location field above.<br/><small>Add a valid Google Maps API key to enable map picker.</small></p>
    </div>`;
    return;
  }

  const defaultCenter = { lat: 20.5937, lng: 78.9629 }; // India center
  const map = new google.maps.Map(mapEl, {
    center: defaultCenter, zoom: 5,
    mapTypeControl: false, streetViewControl: false
  });

  let marker = null;

  map.addListener('click', (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    window._donationLat = lat;
    window._donationLng = lng;

    if (marker) marker.setMap(null);
    marker = new google.maps.Marker({ position: e.latLng, map, title: 'Pickup Location' });

    document.getElementById('map-lat').textContent = lat.toFixed(6);
    document.getElementById('map-lng').textContent = lng.toFixed(6);
    document.getElementById('map-coords').classList.remove('hidden');

    // Reverse geocode to fill address
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === 'OK' && results[0]) {
        const locEl = document.getElementById('don-location');
        if (locEl && !locEl.value) locEl.value = results[0].formatted_address;
      }
    });
  });
}

/* ---------- NGO REDIRECT ACCEPT ---------- */
function acceptAndRedirect(donationId) {
  const user = getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }
  acceptDonation(donationId);
  window.location.href = 'ngo-dashboard.html';
}

/* ---------- UTIL ---------- */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
