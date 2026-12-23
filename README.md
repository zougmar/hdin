# Golden Desert Travels

Luxury Moroccan desert travel platform with a public website and a secure CMS admin dashboard.

The public site never hardcodes tours, prices, images, or contact details. Every published change in the admin dashboard is loaded from the API and appears on the website immediately.

## Stack

- Frontend: Next.js, Tailwind CSS, Framer Motion
- Backend: Node.js, Express.js, REST API
- Database: MongoDB + Mongoose
- Auth: JWT + hashed passwords + role-based access
- Images: Cloudinary, with a local upload fallback when Cloudinary is not configured

## Project structure

```
/frontend    Next.js public site and admin dashboard
/backend     Express API, models, auth, uploads, seed
.env.example Environment template
```

## Prerequisites

- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas URI
- Optional: Cloudinary account for production image storage

## Setup

1. Copy environment files:

```bash
copy .env.example backend\.env
copy .env.example frontend\.env.local
```

On macOS/Linux use `cp`.

2. Edit `backend/.env`:

- `MONGODB_URI`
- `JWT_SECRET`
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- Cloudinary keys if available

3. Install dependencies:

```bash
npm run install:all
```

4. Seed Moroccan desert content and the super admin:

```bash
npm run seed
```

5. Start the API and the website in two terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

- Public site: http://localhost:3000
- Admin: http://localhost:3000/admin
- API: http://localhost:5000/api

Default seeded admin, unless you changed `.env`:

- Email: `admin@aureliadunes.com`
- Password: `Admin123!ChangeMe`

## Admin capabilities

- Dashboard stats: tours, bookings, pending/confirmed, revenue
- Tour CRUD with multilingual content, prices in MAD/EUR/USD, itinerary, dates, photos, featured and publish flags
- Destination, gallery, testimonial and homepage management
- Image library: upload, replace, delete
- Logo, favicon, hero media, destination and about images
- Booking confirm / cancel / delete
- Website settings, contact details, WhatsApp, social links, about and footer
- SEO titles, descriptions, Open Graph image and slugs
- English, French, German and Arabic content, with RTL on the public site

## Public pages

Home, Desert Tours, Tour Details, Destinations, About Us, Gallery, Contact, Booking.

## Security notes

- Admin routes require a JWT
- Passwords are hashed with bcrypt
- Roles: `superadmin`, `admin`, `editor`
- Login and public forms are rate-limited
- Uploads are restricted by MIME type and file size
- Secrets stay in environment variables

## Production

Set a strong `JWT_SECRET`, real Cloudinary credentials, a production MongoDB URI, and `CLIENT_URL` / `NEXT_PUBLIC_API_URL` for your domains.
