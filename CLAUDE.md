# CLAUDE.md

Guidance for working in this repository.

## What this is

Sister Beauty Studio: a bilingual (English/Italian) site and booking system for a lash & brow studio in Rome, plus an admin dashboard for the owners. It is a real small business: customers book from their phones, and the owners run the studio from the admin pages.

- `client/`: React 18 + Vite + Tailwind 3 + React Router 6. Deployed on Vercel.
- `server/`: Express 4 + Mongoose 8 (MongoDB). Deployed on Render (`sister-beauty-server.onrender.com`). CommonJS.
- Vercel rewrites `/api/*` to the Render API (see `vercel.json`). Render's free tier sleeps, so the first request can be slow.

Visual and UX rules are in **[DESIGN.md](DESIGN.md)**. Read it before touching any UI.

## Commands

```bash
# server
cd server && npm install
npm run dev          # nodemon, port 5000
npm test             # node --test, no MongoDB needed
npm run reminders    # one-shot reminder job (cron in production)

# client
cd client && npm install
npm run dev          # Vite, port 5173
npm run build        # must pass before any UI change is called done
```

Copy `server/.env.example` → `server/.env` and `client/.env.example` → `client/.env`. With `EMAIL_DEV_MODE=true` the server logs emails instead of sending them.

## Layout

```text
client/src/
  pages/        One file per route. AdminDashboard.jsx (~2.6k lines) is too big: split it when you work in it, don't make it bigger.
  pages/booking/  Booking flow (Booking, Step, DayTimePicker, DetailsStep, Confirmation) and ManageBooking (/booking/manage)
  components/ui/  Design-system pieces: Logo, LashMap, Button, Field, Container, Notice, PriceList (see DESIGN.md)
  components/   Navbar, Footer, ConfirmModal, ReceiptModal
  hooks/        useServices (services + category grouping)
  config/       siteConfig.js (every studio fact: contact, hours, gallery), navLinks.js
  locales/      en.json, it.json
  api/axios.js  Shared API client (VITE_API_URL)
server/src/
  routes/ → controllers/ → models/
  middleware/   auth (JWT), rate limits, request validation
  utils/        appointmentTime (Rome time zone), mailer, audit log
  jobs/         sendReminders.js
server/test/    node:test files; use stand-ins for Mongoose, never a real DB
```

## Rules that are easy to get wrong

- **Time zone.** The studio runs on `Europe/Rome`. `Slot.date` is the Rome calendar day stored at UTC midnight, and `startTime`/`endTime` are `"HH:mm"` strings. Mongoose returns `Slot.date` as a `Date` object, not a string. Every time calculation goes through `server/src/utils/appointmentTime.js`. Don't compare against `new Date()` at UTC midnight.
- **Concurrency.** Claiming a slot or rescheduling must be a single conditional update (`findOneAndUpdate` with the expected state in the filter), never read-then-save. If a request loses the race, it releases anything it claimed and returns 409.
- **Rescheduling** unsets `reminders.twentyFourHourSentAt` and `reminders.twentyFourHourClaimedAt`, so the new time gets its own reminder.
- **Routes are mounted twice** (`/api/x` and `/x`) in `server/src/app.js`. Keep both when you add a router.
- **Colours** are CSS variables in `client/src/styles/index.css`, mapped in `tailwind.config.cjs`. Use token names (`lash`, `porcelain`, `patch`…); the `rosegold-*`/`wine`/`rose-*`/`emerald-*` names are legacy aliases kept only for the admin pages.
- **Service categories** come from `Service.category` (`lashes` | `brows` | `other`). Older services without one get a category inferred from their name in `GET /services`.
- **robots.txt and sitemap.xml** are generated at build time from `VITE_SITE_URL` by a plugin in `client/vite.config.js`. There is no `public/` copy to edit.
- **Products module** is off unless `ENABLE_PRODUCTS=true`. Don't build on it without payments and inventory design.
- **i18n.** Every user-facing string goes in both `en.json` and `it.json`. Don't add new inline `isIt ? "…" : "…"` ternaries or `t("key") || "fallback"` fallbacks: existing ones should move into the locale files. Service names and descriptions come from the DB as `{ en, it }`.
- **Studio facts** (address, phone, email, socials, opening hours, gallery) live only in `client/src/config/siteConfig.js`. The current values are **placeholders** (`Via del Corso 123`, `+39 06 1234 5678`) and must be replaced with real ones before launch.
- **Claims.** Don't write unverifiable marketing copy (star ratings, "medical-grade", "Rome's premier"). It is a legal and trust risk under Italian consumer law. Use only facts the owners have confirmed.
- **Admin auth.** JWT plus an optional TOTP. Password rules are in `client/src/utils/password.js` and must match the server's.

## Working conventions

- Make small, focused changes and follow the surrounding style. The server uses CommonJS `require`; the client uses ES modules.
- Add or update a test in `server/test/` for any server behaviour change, especially anything involving time or concurrency. Run tests under more than one `TZ`, e.g. `TZ=UTC npm test && TZ=America/New_York npm test`.
- For UI changes, run `npm run build` and check the page at 375px width and at desktop width.
- Don't commit, push, or deploy unless asked.
