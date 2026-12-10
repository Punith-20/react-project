# EstateHub — Real Estate Management Platform

Full-stack real estate management platform built with **React.js + Vite**, **Tailwind CSS**, **Node.js + Express.js**, **MongoDB (Mongoose)**, **JWT Authentication**, **Cloudinary**, and **Google Maps API**.

## Screen Architecture

- **Public Website:** Home · Properties · Property Details · Login · Register
- **Customer Dashboard:** Profile · Favorites · Bookings · Enquiries
- **Owner Dashboard:** Overview · Add Property · Manage Properties · Enquiries
- **Admin Dashboard:** Analytics · Users · Property Approvals · Reports

## Environment Setup

1. **Backend (`server/.env`)**
   - `PORT=5000`
   - `JWT_SECRET=...`
   - `MONGO_URI=...` *(Leave blank for built-in local JSON persistence in `server/data/db.json`, or paste your MongoDB / Atlas connection string)*
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(Optional — falls back to local `server/uploads` when blank)*

2. **Frontend (`client/.env`)**
   - `VITE_API_URL=http://localhost:5000/api`
   - `VITE_GOOGLE_MAPS_API_KEY=...` *(Optional — renders interactive coordinate map fallback when blank)*

## Running Locally

```bash
# Terminal 1: Start Express API
npm run dev:server

# Terminal 2: Start Vite React app
npm run dev:client
```

## Demo Accounts (Password: `password123`)

- **Customer:** `customer@estatehub.com`
- **Owner:** `owner@estatehub.com`
- **Admin:** `admin@estatehub.com`
