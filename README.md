# Driveza · Rental demo by NeuroSpark AI

Live demo: **https://haseeb35.github.io/Rental-Demo-NeuroSpark-AI/**

Driveza is a rent-a-car marketplace and multi-tenant fleet management ERP for Pakistan, designed and
developed by [NeuroSpark AI](https://neurosparkai.co).

This repository is a **public, front-end-only demo** for clients:

- `index.html`: product page with the narrated demo video (`assets/driveza-demo.mp4`).
- `demo.html`: an interactive, clickable demo of the four Driveza apps:
  - **Customer app**: search, car details with live price breakdown, passwordless sign-in (demo code shown on screen), booking.
  - **Business ERP**: dashboard, booking requests (approve, decline, record payment, assign driver, hand over, close), fleet, availability calendar, drivers, double-entry finance and reports.
  - **Driver app**: trips on a phone, with status updates (on the way, arrived, started, completed) and alerts.
  - **Super Admin**: verify new rental companies and view platform metrics.

A booking made in the customer app appears in the Business ERP, its driver's phone and the admin
dashboard, just like the real system.

## How it works

Plain HTML, CSS and JavaScript with no build step and no backend. All names, companies, cars and
prices are **fictional dummy data** (`js/data.js`). Each visitor's changes are stored in their own
browser (`localStorage`). Use **Reset demo** to start over.

The production Driveza platform (Next.js 16, React 19, NestJS 11, PostgreSQL 18 with row-level
security, Redis) lives in a separate private repository.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

© 2026 NeuroSpark AI · [neurosparkai.co](https://neurosparkai.co)
