# Bhartiya Kamgar Union — REST API Documentation

Base URL (local dev): `http://localhost:5000/api` (proxied from frontend via `/api`).
Protected endpoints require header: `Authorization: Bearer <JWT_TOKEN>`.

## Health
- `GET /api/health` — Returns service health status.

## Authentication
- `POST /api/auth/login` — Body: `{ email, password }`. Returns `{ token, user }`. Rate-limited.
- `GET /api/auth/me` *(Auth)* — Returns current authenticated admin user.
- `POST /api/auth/change-password` *(Auth)* — Body: `{ currentPassword, newPassword }`.
- `GET /api/auth/users` *(super_admin)* — List admin accounts.
- `POST /api/auth/users` *(super_admin)* — Create `admin` or `editor` account.

## Leadership & Photos
- `GET /api/leadership` — Public list of official leadership team and uploaded photo URLs.
- `PATCH /api/leadership/:id/photo` *(super_admin, admin, editor)* — Attach or remove `photo_url`.
- `POST /api/uploads/image` *(super_admin, admin, editor)* — Multipart upload (`image`, JPG/PNG/WEBP, max 5 MB). Returns `{ url, filename, size }`.
- `GET /api/uploads/images` *(super_admin, admin, editor)* — List uploaded media files.

## Membership Applications
- `POST /api/memberships` — Public submission (validates required fields, Indian mobile, email, DOB/age). Returns `{ reference_code, message }`. **Private fields are never exposed publicly.**
- `GET /api/memberships` *(super_admin, admin)* — Query params: `page`, `limit`, `search`, `status`, `category`.
- `GET /api/memberships/:id` *(super_admin, admin)* — Get single application.
- `PATCH /api/memberships/:id/status` *(super_admin, admin)* — Body: `{ status: 'pending' | 'approved' | 'rejected', admin_notes }`.
- `DELETE /api/memberships/:id` *(super_admin, admin)* — Delete application.
- `GET /api/memberships/export/csv` *(super_admin, admin)* — Export filtered applications to CSV (protected against formula injection).

## Confidential Grievances
- `POST /api/grievances` — Public confidential submission. Returns `{ reference_code, message }`.
- `GET /api/grievances` *(super_admin, admin)* — Filter by `status`.
- `PATCH /api/grievances/:id` *(super_admin, admin)* — Update `status` and `admin_notes`.
- `DELETE /api/grievances/:id` *(super_admin, admin)* — Delete record.

## News & Announcements
- `GET /api/news` — Public list. Query params: `category`, `search`, `limit`.
- `GET /api/news/:idOrSlug` — Public article detail.
- `GET /api/news/admin/all` *(Auth)* — All articles including drafts.
- `POST /api/news` *(super_admin, admin, editor)* — Create article.
- `PUT /api/news/:id` *(super_admin, admin, editor)* — Update article.
- `DELETE /api/news/:id` *(super_admin, admin, editor)* — Delete article.

## Activities & Events
- `GET /api/events` — Public list. Query params: `category`, `status`.
- `GET /api/events/:id` — Event detail with `gallery_images`.
- `POST /api/events` *(super_admin, admin, editor)* — Create event.
- `PUT /api/events/:id` *(super_admin, admin, editor)* — Update event & photos.
- `DELETE /api/events/:id` *(super_admin, admin, editor)* — Delete event.

## Contact Enquiries
- `POST /api/contacts` — Public enquiry submission.
- `GET /api/contacts` *(super_admin, admin)* — Query params: `page`, `limit`, `search`, `status`.
- `PATCH /api/contacts/:id` *(super_admin, admin)* — Update `status` and `admin_notes`.
- `DELETE /api/contacts/:id` *(super_admin, admin)* — Delete enquiry.
- `GET /api/contacts/export/csv` *(super_admin, admin)* — Export enquiries to CSV.

## Admin Dashboard Overview
- `GET /api/dashboard/overview` *(Auth)* — Returns live DB counts and recent records (private membership/contact previews restricted to `admin` and `super_admin`).
