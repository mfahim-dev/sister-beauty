# Sister Beauty Studio

Sister Beauty Studio is a bilingual appointment and studio-management platform for a lash and brow studio in Rome. It combines a customer-facing website, verified online booking, appointment self-service, and a protected administration dashboard.

## Features

### Customer experience

- English and Italian content with `react-i18next`
- Responsive service catalogue with pricing and treatment durations
- Live availability by date
- Email ownership verification using expiring six-digit codes
- Appointment booking with collision-safe slot reservation
- Email confirmation containing a private booking reference
- Reference-based appointment lookup, receipt printing, and cancellation
- Google Calendar and WhatsApp actions
- Confirmation, cancellation, and appointment-status emails

### Studio administration

- JWT-protected dashboard
- Booking status management
- Service and availability management
- Studio analytics and charts
- Root/super-admin and additional admin accounts
- Strong-password rules and forced first-login password changes
- Authenticator-based password recovery
- Inactivity logout and rate-limited authentication endpoints
- Audit logs retained for 90 days

### Future extension

The API includes a small authenticated product module (`/api/products`). It is intentionally not exposed in the current customer interface and provides a clean starting point for a later retail or e-commerce feature.

## Technology

| Layer | Stack |
| --- | --- |
| Client | React 18, Vite, Tailwind CSS, React Router, Framer Motion |
| Forms and localization | React Datepicker, React Phone Number Input, i18next |
| Dashboard | Recharts, Lucide React |
| API | Node.js, Express, Mongoose |
| Security | JWT, bcrypt, TOTP, rate limiting, expiring verification records |
| Email | Nodemailer with SMTP |
| Database | MongoDB |

## Project structure

```text
client/
  public/              Static studio images
  src/
    api/               Axios API client
    components/        Shared navigation, modals, receipt, and UI controls
    config/            Public studio configuration
    context/           Admin authentication state
    locales/           English and Italian translations
    pages/             Public pages and admin screens

server/
  src/
    config/            Environment and MongoDB connection
    controllers/       API business logic
    middleware/        Authentication and request rate limits
    models/            Mongoose data models
    routes/            Express endpoints
    utils/             Email and audit helpers
```

## Local setup

Requirements:

- Node.js 18 or newer
- MongoDB, locally or through MongoDB Atlas
- An SMTP account for real email delivery

Install dependencies:

```bash
cd client
npm install

cd ../server
npm install
```

Create environment files:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Generate strong, separate values for `JWT_SECRET` and `ADMIN_BOOTSTRAP_KEY` instead of using the examples. Configure `MONGODB_URI`, keep `MONGODB_DB_NAME=sister-beauty`, and set `CLIENT_ORIGIN` and the SMTP variables in `server/.env`.

Run the API and client in separate terminals:

```bash
cd server
npm run dev
```

```bash
cd client
npm run dev
```

The client runs at `http://localhost:5173` and the API defaults to `http://localhost:5000/api`.

## Email configuration

Real verification and notification delivery requires:

```dotenv
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=bookings@example.com
SMTP_PASS=your-smtp-password
SMTP_FROM=bookings@example.com
```

For local UI development without SMTP, set `EMAIL_DEV_MODE=true`. The server will log email activity and return the one-time verification code to the booking interface. Never enable this option in production.

The booking email flow is:

1. The customer requests a six-digit code.
2. Only a keyed SHA-256 hash of the code is stored in MongoDB.
3. The record expires after ten minutes and is limited to five attempts.
4. Successful verification returns a 30-minute, email-bound token.
5. Booking creation atomically consumes that one-time token before claiming the slot; failed claims release it for a safe retry.
6. Confirmation, cancellation, and admin status changes trigger customer emails.

## Main API routes

| Endpoint | Access | Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | API health check |
| `GET /api/services` | Public | Active treatment catalogue |
| `POST /api/bookings/email-verification/request` | Public, rate limited | Send an email code |
| `POST /api/bookings/email-verification/verify` | Public, rate limited | Verify a code |
| `POST /api/bookings` | Verified customer email | Create a booking |
| `POST /api/bookings/lookup` | Private reference required | Retrieve one booking |
| `POST /api/bookings/cancel-client` | Private reference required | Cancel and release a slot |
| `GET /api/bookings` | Admin | List bookings |
| `GET /api/analytics` | Admin | Booking analytics |
| `/api/admin/*` | Mixed/authenticated | Admin authentication and management |
| `GET /api/products` | Public | Future product catalogue |
| `POST /api/products` | Admin | Add a future product |

## Production notes

- The client is configured for Vercel and uses route-level code splitting.
- The default production client uses same-origin `/api` requests, which the root Vercel configuration proxies to the backend. Set `VITE_API_URL` when deploying without that proxy.
- Set `CLIENT_ORIGIN` to the exact production frontend URL. Multiple origins can be comma-separated; a single hostname segment can use `*` for preview deployments, such as `https://*.vercel.app`.
- The server refuses to start without `MONGODB_URI` and a JWT secret of at least 32 characters.
- Never commit `.env` files. If credentials were previously committed, rotate them in MongoDB, SMTP, and the hosting providers; removing them from the current source does not remove them from Git history.

## Build

```bash
cd client
npm run build
```

The generated production client is written to `client/dist`.

## Initial root admin

On a new, empty database, create the first root admin once with the server-side bootstrap key:

```bash
curl -X POST http://localhost:5000/api/admin/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"root","password":"ReplaceWithAStrongPassword!1","bootstrapKey":"your-admin-bootstrap-key"}'
```

After the root account exists, additional admins must be created by the root admin from the protected dashboard; the bootstrap key is not accepted as a substitute for admin authentication.
