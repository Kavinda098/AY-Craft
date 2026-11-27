# AY CRAFT Gift Shop

A React storefront and Express API for the handmade AY CRAFT gift shop. Product data is held in the backend in-memory catalog; no database is configured.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

1. In the first terminal, start the API and keep it running:

   ```powershell
   cd backend
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

2. In a second terminal, start the storefront and keep it running:

   ```powershell
   cd frontend
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

3. Open the Vite URL shown in the frontend terminal (normally `http://localhost:5173`).

Vite serves the product photos directly from `frontend/public/images` and proxies `/api` requests to `http://localhost:5000`. Keep both terminals running while using the shop. If `/api/products` shows `ECONNREFUSED`, start the backend using step 1. To use another API host, set `VITE_API_URL` in `frontend/.env` and set `CLIENT_URL` in `backend/.env` to the frontend origin.

The WhatsApp contact button and cart checkout use the AY CRAFT number in `VITE_WHATSAPP_NUMBER` (`94753946544` by default). Update it in `frontend/.env` if the shop's contact number changes. Cart checkout opens WhatsApp with the items, quantities, and order total prefilled; the customer only needs to review and send the message.

## API

- `GET /api/health` — service status
- `GET /api/products` — in-memory product catalog
- `GET /api/products/:id` — one product

The listed LKR prices are sample values and should be updated in `backend/data/products.js` before launch. The cart is frontend-only and does not persist orders. Supplied product photos are in `frontend/public/images`.
