# Cloud Kitchen Order Management

A Node.js and Express application for one kitchen, one waiter, and five dining tables. It uses EJS server-rendered pages and vanilla JavaScript—no React and no database.

## Features

- Create multiple orders from tables T1–T5
- Edit order items and kitchen notes before an order is ready
- Move orders through `new → confirmed → preparing → ready → completed`
- Search, filter, and sort orders
- Browse completed orders in a scrollable panel
- Validate API input and return clear error responses

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Project structure

```text
public/                 # CSS and browser JavaScript
src/
  controllers/          # Dashboard and order request handlers
  data/                 # In-memory order store and seed orders
  routes/               # Dashboard and order API routes
  views/                # EJS dashboard page
  app.js                # Express configuration
server.js               # Local server entry point
```

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/orders` | List all orders |
| `GET` | `/api/orders/completed` | List completed orders |
| `POST` | `/api/orders` | Create an order |
| `PUT` | `/api/orders/:id` | Edit items and kitchen note |
| `PATCH` | `/api/orders/:id/status` | Advance an order status |
| `DELETE` | `/api/orders/:id` | Delete an order |

## Deployment note

The app is ready for a Vercel demo deployment: Vercel detects the Express `server.js` entry point and serves files from `public/` without a `vercel.json` file. Orders are stored only in server memory, so they reset after a local server restart or whenever Vercel creates a fresh function instance. This project intentionally demonstrates Node.js, Express, EJS, and API workflow without a database.
