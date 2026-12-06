# Sahulat: services platform (FemHack 2026, MWAD Final)

Customers book home and health services, providers manage jobs in real time, admins run the marketplace.
Stack: React + Vite, Tailwind, React Router, Context, Axios, React Hook Form, framer-motion | Node + Express, MongoDB + Mongoose, JWT, bcrypt, Socket.IO, Multer + Cloudinary.

## AI tools declaration
I used **Claude (Anthropic)** as an AI coding assistant during the event for code help, review and documentation. I read and understood the code I am submitting and can explain it. *(Apne hisaab se edit karo agar aur tools bhi use kiye.)*

## Seeded users (run `node seed.js` in `server/`)
| Role | Email | Password |
|---|---|---|
| Customer | customer@sahulat.com | 123456 |
| Provider (pre-verified) | provider@sahulat.com | 123456 |
| Admin | admin@sahulat.com | 123456 |

Admin sign-up from the register page needs the invite code from `ADMIN_INVITE_CODE` in `server/.env`.

## Run locally
```bash
# 1) server
cd server
cp .env.example .env      # MONGO_URI, JWT_SECRET, ADMIN_INVITE_CODE, CLOUDINARY_* bharo
npm install
node seed.js
npm run dev               # http://localhost:5000

# 2) client
cd client
npm install
npm run dev               # http://localhost:5173
```
Client API address `client/src/api/axios.js` mein `API_URL` (default `http://localhost:5000`).
Secrets are never committed (`.env` is git-ignored; use `.env.example`).

## Service categories
18 categories in 5 groups (Home Services, Personal Care & Beauty, Healthcare, Logistics & Delivery, Education), each with 2 priced services. Prices live on the server (`server/utils/catalog.js`). A job alert goes only to verified providers of the same category, and only they can see and accept it.

## Core tasks
1. **Auth + RBAC:** bcrypt + JWT (7d). `protect` checks the token, `authorize(...roles)` checks the role, and each route checks ownership (customer sees own bookings, provider sees open jobs or own jobs, receipts only for customer / assigned provider / admin). Admin sign-up needs an invite code.
2. **Provider management:** provider applies with up to 3 documents (Multer in memory, max 5MB, image/PDF only, uploaded to Cloudinary). Admin verifies or rejects (reject needs a reason). Customers see a Verified badge. Only verified providers can accept jobs.
3. **Booking lifecycle:** tracking number `SH-2026-0001` from an atomic counter. Statuses: Requested, Accepted, On the way, In Progress, Completed, Cancelled. Allowed moves are enforced by a `TRANSITIONS` map. `statusHistory` is append-only (no edit/delete route). Two providers accepting at once: only one wins (atomic conditional update). Price comes from a server-side catalog, not from the client.
4. **Real-time:** Socket.IO with JWT handshake, one private room per user. Customers get live status changes, providers get new-job alerts. Notifications are stored in MongoDB with unread count, mark one / mark all read.
5. **Wallet payment (simulated):** pay from wallet balance. `Idempotency-Key` header + unique index means a retry never charges twice; the wallet debit is atomic and cannot go negative. Receipt page per booking. If a paid booking is cancelled, the amount is refunded to the wallet once.
6. **Admin dashboard:** bookings by status / category / area, simulated revenue, filters (status, category, area, tracking number search), provider applications with verify / reject.

## Stretch goals
- Done: CSV export of the filtered bookings table (admin).
- Not done: QR code on receipt + public tracking page, reviews and ratings, PDF export, availability calendar.

## Docs
- Postman collection: `docs/postman_collection.json` (login requests save the token automatically)
- Architecture diagram: `docs/architecture.svg` and `docs/architecture.md`

## Known limitations (honest list)
- Wallet and revenue are **simulated**. The "+ Add PKR 1000" button is a demo top-up, not a real payment.
- No automated tests; testing was done manually in the browser and Postman.
- Admin dashboard updates on refresh (no live socket events for admins).
- No rate limiting or refresh tokens.
