# BoroBazar E-commerce API

![tests](https://github.com/MohamedIbrahem522/BoroBazar-Ecommerce/actions/workflows/tests.yml/badge.svg)

A Node.js and Express backend for an e-commerce catalogue, customer accounts, reviews and orders. MongoDB is the persistent data store. This repo is backend-only; its browser page is an API explorer, not a shop.

![API landing page](docs/preview.png)

## Two ways to run it

- **MongoDB API**: start it locally with the instructions below. The OpenAPI contract is at `GET /docs` (YAML), with [the source file](BackEnd/openapi.yaml) in this repo.
- **In-memory demo**: run `node demo/server.js` from `BackEnd` after installing dependencies, then open `http://localhost:4000/`. This uses sample data and does not connect to MongoDB, Google, email or Cloudinary. Use synthetic data only. Changes disappear when the process restarts. The hosted demo at `https://borobazar-api.vercel.app/index.html` may still serve an older deployment.

## Run the MongoDB API

For a self-contained local sandbox with sample products and a disposable buyer account, run this from `BackEnd`:

```bash
docker compose up --build
```

The API listens on `http://localhost:5000`. Compose keeps the local database in a named volume and does not publish its port. The seed can run again without duplicating records or overwriting changes. The sample buyer credentials are the ones in Example 1; use them only on this localhost stack.

### Without Docker

Use Node.js 22 and a reachable MongoDB replica set (or sharded cluster). In `BackEnd`:

```bash
npm ci
cp .env.example .env
# Edit .env: set MONGO_URI, a unique JWT_SECRET and JWT_REFRESH_SECRET,
# and use EMAIL_PROVIDER=console for local runs without SMTP.
npm start
```

`GET http://localhost:5000/health` returns `200` when MongoDB is ready. Cloudinary is needed for the real category and product image uploads; Google sign-in needs a Google client configured. Console email mode does not deliver mail.

Run `npm test` from `BackEnd` for integration tests using disposable MongoDB. No SMTP service or production database is needed.

## Catalogue and stock

`GET /api/products` accepts `categoryId`, `search`, `sort`, `page` and `limit`. Search is a case-insensitive literal match on name or description; sort accepts `newest`, `price-asc` or `price-desc`. The response includes the current page and the total number of matching products.

Orders reserve stock and create the order in one MongoDB transaction. If any item is unavailable, the whole order is rejected. Existing products without a stock count must be assigned stock before they can be ordered. The Compose setup initializes a replica set so this works locally too.

An admin can move a pending order to paid, shipped or cancelled. Paid orders can ship or be cancelled; shipped orders can be delivered. Delivered and cancelled orders are final. Cancelling an order with reserved stock restores it once. Customers can review products in their own delivered orders, once per product. Review edits require the author; authors and admins can remove a review.

## Authentication

Register with `POST /api/auth/signup`, then verify the email with the code from email using `POST /api/auth/verify-email` when email is configured. `POST /api/auth/login` takes `email` and `password`. The MongoDB API sets `accessToken` and `refreshToken` as HttpOnly cookies. Keep cookies on your HTTP client, call `POST /api/auth/refresh-token` when the access token expires, and use `POST /api/auth/logout` to clear the session. Admin-only methods require an admin account. The demo uses separate fixtures and behavior.

### Example 1: Sign in and read a protected profile

Use a disposable local account. Keep the cookie jar private and remove it when you're done.

```bash
BASE=http://localhost:5000
JAR=$(mktemp)
curl -fsS -c "$JAR" -H 'Content-Type: application/json' \
  -d '{"email":"buyer@example.com","password":"local-test-password"}' \
  "$BASE/api/auth/login"
curl -fsS -b "$JAR" "$BASE/api/auth/profile"
```

The profile returns `200` with `{ "success": true, "message": "Success", "data": { "email": "buyer@example.com", ... } }`. Without a session it returns `401`.

### Example 2: Create an order using the same session

Find a product ID via `GET /api/products`. Use an ID from this database and a disposable buyer account; the example creates an order but does not charge a card.

```bash
PRODUCT_ID=replace_with_an_existing_product_id
curl -fsS -b "$JAR" -H 'Content-Type: application/json' \
  -d "{\"orderItems\":[{\"productId\":\"$PRODUCT_ID\",\"quantity\":2}],\"shippingAddress\":{\"city\":\"Cairo\",\"street\":\"Example address\"},\"paymentMethod\":\"cash\"}" \
  "$BASE/api/orders"
rm -f "$JAR"
```

The server returns `201` with `data.orderId`, `data.status` and `data.totalPrice`. The total uses the database price rather than a price supplied by the client.

Author: Mohamed Ibrahem - [LinkedIn](https://linkedin.com/in/mohamed-ibrahem-eg) · [GitHub](https://github.com/MohamedIbrahem522) · [Portfolio](https://my-portfolio-gamma-five-35.vercel.app/)
