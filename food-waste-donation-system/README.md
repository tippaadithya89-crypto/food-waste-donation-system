# 🌿 FoodBridge — Food Waste Donation System
### Final Year Project | HTML + CSS + JavaScript + LocalStorage

---

## 📋 Project Overview

FoodBridge is a web-based food waste donation system that connects:
- **Restaurants & Hostels** — Post surplus food donations
- **NGOs & Volunteers** — Browse and accept donations

---

## 🗂️ File Structure

```
food-waste-donation-system/
│
├── index.html                  ← Landing/Home page
├── login.html                  ← Login page
├── register.html               ← Registration page
├── restaurant-dashboard.html  ← Dashboard for Restaurants/Hostels
├── ngo-dashboard.html         ← Dashboard for NGOs/Volunteers
├── donations.html             ← Public donation listings
│
├── css/
│   └── style.css              ← Complete design system
│
└── js/
    ├── auth.js                ← Login, Register, Logout logic
    ├── donation.js            ← Donation CRUD, card rendering, maps
    └── dashboard.js           ← Dashboard UI, stats, filtering
```

---

## 🚀 How to Run

1. Extract/clone the project folder
2. Open `index.html` in any modern browser
3. No server or backend required — runs entirely in browser!

---

## 🔑 Demo Accounts

| Role       | Email            | Password  |
|------------|------------------|-----------|
| Restaurant | resto@demo.com   | demo123   |
| NGO        | ngo@demo.com     | demo123   |

These are auto-created when you open `login.html`.

---

## ✨ Features

### 1. User Authentication
- Register as: Restaurant, Hostel, NGO, or Volunteer
- Login / Logout with session stored in LocalStorage
- Role-based routing to appropriate dashboard

### 2. Restaurant/Hostel Dashboard
- Post food donations (name, qty, pickup time, location, contact)
- Add multiple food items dynamically
- Delete available donations
- View all personal donations with filter by status
- Statistics cards (total, available, accepted, delivered)

### 3. NGO/Volunteer Dashboard
- Browse all available food donations
- Search by food name or location
- Accept pickup → Mark as picked up workflow
- Track personal accepted & delivered history
- Overview stats

### 4. Google Maps Integration
- Click-to-pin location picker on restaurant dashboard
- Auto reverse-geocode fills address field
- "View on Map" button on each donation card (NGO & public)
- Graceful fallback if API key not set

### 5. Donation Tracking
- Status workflow: Available → Accepted → Picked Up
- Color-coded status badges and card top bars
- Real-time stat counters across all dashboards

### 6. Public Donations Page
- Accessible without login
- Filter by status: All / Available / Accepted / Delivered
- Search bar
- Live stats header

---

## 🗺️ Google Maps API Setup

To enable map features:
1. Get a key from: https://console.cloud.google.com/apis/credentials
2. Enable "Maps JavaScript API" and "Geocoding API"
3. In `restaurant-dashboard.html`, `ngo-dashboard.html`, and `donations.html`, replace:
   ```
   AIzaSyDemo_Replace_With_Real_Key
   ```
   with your actual API key.

The system gracefully falls back to text-only mode if no API key is provided.

---

## 💾 LocalStorage Keys

| Key               | Contents                          |
|-------------------|-----------------------------------|
| `fb_users`        | Array of registered users         |
| `fb_current_user` | Currently logged-in user object   |
| `fb_donations`    | Array of all donation objects     |

---

## 🎨 Tech Stack

| Layer    | Technology        |
|----------|-------------------|
| Markup   | HTML5             |
| Styling  | CSS3 (Flexbox/Grid, Custom Properties) |
| Logic    | Vanilla JavaScript ES6+ |
| Storage  | Browser LocalStorage |
| Maps     | Google Maps JavaScript API |
| Icons    | Font Awesome 6.5  |
| Fonts    | Fraunces + DM Sans (Google Fonts) |

---

## 📱 Responsive Design

- Desktop: Full sidebar + multi-column grids
- Tablet: Collapsible sidebar + 2-column stats
- Mobile: Hamburger menu + single-column layout

---

*Developed as a Final Year Project — 2024*
