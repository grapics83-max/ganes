# Jeedigital Art — Frontend + Backend

This package contains a simple React frontend (Vite) and an Express backend sample that implements:

- 4 art categories: Digital, Pencil, Poster, Single-color
- Click image -> animated preview modal
- Cart with Razorpay online checkout (frontend + backend order creation)
- Cash on Delivery (COD) endpoint (simple)

## Structure
- frontend/ : Vite + React app
  - src/ArtStore.jsx : main component (place your images under frontend/public/assets/)
- server/ : Express backend (creates Razorpay orders)
  - index.js : endpoints `/api/create-order` and `/api/place-order`

## Setup (local)

1. Frontend
```bash
cd frontend
npm install
npm run dev
```

2. Backend
```bash
cd server
npm install
# create .env with your Razorpay keys
# RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
cp .env.example .env
# then:
node index.js
```

3. When running locally with Vite dev server, configure a proxy so `/api/*` requests go to the backend (or run both on same host). In `vite.config.js` add proxy settings if needed.

## Notes
- Replace placeholder images in `frontend/src/ArtStore.jsx` (`/assets/*.jpg`) with your real images. Place them in `frontend/public/assets/`.
- Razorpay requires server-side secret; do not put your secret in frontend.
- This is a starter template — secure and extend for production (DB, order verification, authentication, validation, CSRF, HTTPS).

Contact: jeedigital art srivilliputtur — 7010668136
