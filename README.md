# Bill Creator – Tax Invoice

Create and print GST-style tax invoices (cash). Login, add seller/buyer details, line items with CGST/SGST, and save or print.

## Login

- **Username:** `admin`
- **Password:** `kuttu`

## Run locally

```bash
# Install dependencies (root + client)
npm install
cd client && npm install && cd ..

# Development (API on :5000, React on :5173 with proxy)
npm run dev

# Open http://localhost:5173 and log in.
```

## Production

```bash
cd client && npm run build && cd ..
npm start
# Open http://localhost:5000
```

## Deploy for free (Render.com)

1. Push your code to GitHub.
2. Go to [render.com](https://render.com) and sign up (free).
3. **New → Web Service**, connect your GitHub repo.
4. Render will detect `render.yaml` or set:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Node version:** 18 or 20 (in Environment)
5. Click **Create Web Service**. You’ll get a URL like `https://your-app.onrender.com`.
6. **Note:** Free tier sleeps after ~15 min of inactivity; the first request after sleep may take ~30 seconds.

## Stack

- **Backend:** Node.js, Express, session-based auth
- **Frontend:** React (Vite), React Router
- **Data:** Bills stored in `server/data/bills.json`

## Features

- Login with admin / kuttu
- Create bill with seller, buyer, invoice details, line items (description, HSN, qty, price, discount, CGST/SGST %)
- Auto totals: net value, CGST/SGST amounts, total, round-off, amount in words
- Save bills and list them on dashboard
- View and Print / Save as PDF
