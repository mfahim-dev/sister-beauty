# Sister Beauty

Sister Beauty is a MERN starter for a lash extension and lamination studio website with a booking system.

## Project Structure

- `client/` - React app built with Vite, Tailwind CSS, Framer Motion, and `react-i18next`
- `server/` - Node.js + Express REST API with MongoDB/Mongoose and JWT-ready auth scaffolding

## Getting Started

Install dependencies in each app folder first:

```bash
cd client
npm install

cd ../server
npm install
```

Run the frontend:

```bash
cd client
npm run dev
```

Run the backend:

```bash
cd server
npm run dev
```

## Notes

- Copy `.env.example` to `.env` in each folder before wiring real credentials.
- The current codebase is scaffolding only; business logic, booking flows, and admin features are intentionally left as placeholders.
