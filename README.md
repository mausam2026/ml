# ML Club Store

A SvelteKit e-commerce site for selling ML Club merchandise, with email OTP
verification at checkout and SQLite storage for customers, orders, and
verification status.

## Stack

- **SvelteKit** (frontend + API routes)
- **node:sqlite** — Node's built-in SQLite module, local file database (`data/store.db`). No native build step, no compiler needed — just requires **Node.js 22.5+**.
- **nodemailer** — sends the OTP email

> If `npm run dev` errors saying `node:sqlite` can't be found, your Node version is too old — check with `node -v` and update Node (22.5+ required, 24+ recommended, since it's stable there by default).

## Features

- Product grid with image, name, description, price, and stock
- Cart with quantity controls (persisted in the browser tab via `sessionStorage`)
- Checkout form collecting Name, Email, Contact, and Address
- Email OTP verification (6-digit code, expires after 10 minutes by default)
- Order is only written to the database **after** the OTP is verified
- Every customer, OTP attempt, and order is timestamped

## Database schema

`customers` — id, name, email, contact, address, created_at
`otp_verifications` — id, email, otp_code, verified, expires_at, created_at
`orders` — id, customer_id, items_json, total_amount, verification_status, order_status, created_at

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and add your SMTP credentials (e.g. a Gmail address + an
[App Password](https://myaccount.google.com/apppasswords), or any provider
like SendGrid/Mailgun/Resend using their SMTP relay).

If you leave `SMTP_USER` / `SMTP_PASS` blank, the app runs in **dev mode**:
instead of emailing the code, it prints the OTP to the terminal running
`npm run dev`, so you can test the full flow with zero setup.

```bash
npm run dev
```

Visit `http://localhost:5173`.

## Build for production

```bash
npm run build
node build
```

## Project structure

```
src/
  lib/
    products.js              product catalog
    stores/cart.js           cart state (Svelte store)
    server/db.js             SQLite schema + queries
    server/email.js          OTP generation + email sending
  routes/
    +page.svelte             storefront (product grid)
    checkout/+page.svelte    cart → details → OTP → confirmation
    api/send-otp/+server.js
    api/verify-otp/+server.js
    api/order/+server.js
```
