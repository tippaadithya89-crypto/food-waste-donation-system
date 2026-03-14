# FoodBridge Admin Page Implementation Plan

## Completed Steps
- [x] Created TODO.md with detailed steps

## Remaining Steps (to be marked complete progressively)

### 1. Create Admin Dashboard HTML (admin-dashboard.html) ✅
- Copy restaurant-dashboard structure
- Add admin-specific sidebar nav: Overview, All Users, All Donations, Manage Users, Platform Stats
- Sections for each: tables/cards for users/donations, actions (delete/approve/ban)
- Integrate auth.js, dashboard.js, donation.js + admin-specific logic

### 2. Update Registration (register.html) ✅
- Add Admin role radio option (hidden by default or special link)
- Style consistently with other roles

### 3. Update Auth Module (auth.js) ✅
- Add admin role redirect to admin-dashboard.html
- Seed demo admin user: admin@demo.com / demo123
- Add `requireAdmin()` guard function
- Update nav detection for admin role

### 4. Extend Dashboard JS (dashboard.js) ✅
- `loadAdminDashboard()`: load all users/donations stats
- `renderAllUsersTable()`, `renderAllDonationsTable()`
- Admin section switching

### 5. Extend Donation JS (donation.js) ✅
- `deleteUser(id)`, `banUser(id)`, `changeUserRole(id, role)`
- `approveDonation(id)` (if needed)
- Admin action handlers

### 6. Update Navigation (index.html, login.html, donations.html) ✅
- Detect logged-in admin → show "Admin Panel" link
- Add admin demo login button in login.html
- `loadAdminDashboard()`: load all users/donations stats
- `renderAllUsersTable()`, `renderAllDonationsTable()`
- Admin section switching

### 5. Extend Donation JS (donation.js)
- `deleteUser(id)`, `banUser(id)`, `changeUserRole(id, role)`
- `approveDonation(id)` (if needed)
- Admin action handlers

### 6. Update Navigation (index.html, login.html, donations.html)
- Detect logged-in admin → show "Admin Panel" link
- Add admin demo login button in login.html

### 7. CSS Enhancements (style.css)
- Admin badge/color scheme (e.g. purple/orange)
- Admin table styles
- Action button variants (ban, approve)

### 8. Testing & Demo
- Register new admin (or use demo)
- Login → verify dashboard access
- View/edit users & donations
- Test guards (non-admin can't access)
- Mobile responsiveness

### Next Action
✅ Create admin-dashboard.html first

*Updated after each step completion*
