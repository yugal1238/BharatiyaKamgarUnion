# Bhartiya Kamgar Union

> **"Unity, Rights, Dignity & Justice for Every Worker"**

Official full-stack multi-page web application for **Bhartiya Kamgar Union**, built with React, TypeScript, Tailwind CSS, Node.js, Express, and SQLite (`node:sqlite` in Node 24, with PostgreSQL reference schema included for production scaling).

## Official Leadership
- **Founder:** Ulhas Mhatre
- **President:** Vrushali Ulhas Mhatre
- **Vice President:** Ayush Bhimjiyani
- **Treasurer:** Urmila Ulhas Mhatre
- **General Secretary:** Yogita Ulhas Mhatre

*(Official office addresses, phone numbers, email addresses, biographies, and photographs are intentionally left as clean placeholders until supplied by the union administration.)*

## Pages & Features
1. **Home** — Hero (*"Together We Stand. Together We Grow."*), About preview, Mission & Vision, Leadership highlights, Why Join, Workers' Rights awareness, Latest News & Activities, Membership CTA.
2. **About Us** — Introduction, Mission, Vision, Core Values, Commitments, and Collective Representation.
3. **Our Leadership** — Dignified profile cards with photo placeholder frames ready for official photos.
4. **Our Objectives** — 8 core union objectives.
5. **Workers' Rights** — General awareness across Minimum Wages, Workplace Safety, Fair Treatment, Working Hours & Overtime, Social Security, Welfare, Grievance Representation, and Anti-Discrimination (with clear non-legal-advice notice).
6. **Membership** — 11-field validated membership registration form persisted securely via REST API with reference code confirmation. Private member data is never displayed publicly.
7. **Activities & Events** — Dynamic event cards, category filter, detail modal, and multi-photo gallery.
8. **News & Updates** — Search, category filters, pinned notices, and reader modal.
9. **Contact Us** — General Enquiry form + Confidential Grievance tab + explicit official contact placeholders.
10. **Admin Dashboard (`/admin`)** — Protected by JWT authentication + RBAC (`super_admin`, `admin`, `editor`) with bcryptjs password hashing:
    - Live dashboard overview counts
    - Membership application management (search, status/category filter, pagination, approve/reject/notes, delete, CSV export)
    - Confidential grievance tracking
    - News CRUD + cover image upload
    - Activities & Events CRUD + cover & multi-photo gallery upload
    - Contact enquiry management + CSV export
    - **Leadership & Photos Manager** for uploading, replacing, or removing official photos afterwards

## How to Add Photos Afterwards
1. Sign in to the **Admin Portal** at `/admin/login`.
2. **Leadership Photos:** Go to **Leadership & Photos**, click **Upload Photo** on any leader card, and select a JPG, PNG, or WEBP file (up to 5 MB). It updates immediately on both the Home and Leadership pages.
3. **Event / Gallery Photos:** Go to **Activities & Events**, click **Edit / Add Photos**, and upload a cover photo and/or multiple gallery photos.
4. **News Cover Photos:** Go to **News & Updates**, click **Edit** (or **Publish News**), and upload a cover photo.

## Local Development Setup

### Prerequisites
- Node.js v22+ / v24+ (uses native `node:sqlite` on Node 24 — zero external DB install needed for dev)

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure environment variables
Copy `server/.env.example` to `server/.env` and set a strong `JWT_SECRET` and initial admin credentials.

### 3. Run backend & frontend
Open two terminals:
```bash
# Terminal 1 — Express API (http://localhost:5000)
npm run dev:server

# Terminal 2 — React + Vite UI (http://localhost:5173)
npm run dev:client
```

### 4. Create or reset an Admin account anytime
```bash
npm run seed:admin
```

### Local Admin Login
Create or reset a local admin account using `npm run seed:admin`. Set credentials privately in `server/.env`; never commit real passwords. Use unique, strong credentials in production.

## Production Build
```bash
npm run build
npm start
```

## Documentation
- [API Documentation](docs/API.md)
- [Deployment & PostgreSQL Migration Guide](docs/DEPLOYMENT.md)
- [PostgreSQL Schema](server/src/db/schema.sql)
