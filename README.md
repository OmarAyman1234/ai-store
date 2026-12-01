# AI Store

A Node.js / Express / MongoDB backend for an online store (users, products, orders). The long-term goal is to put an AI shopping assistant (Groq, tool calling) on top of it, so people can ask things like "Is this available?" or "Order 2 of this" in plain language. The store itself is built first, with no AI, and tested through Postman or the terminal.

> **Status:** auth, products (browse and search) and orders (create, list mine, view one) work. The AI agent is not built yet.

## Tech stack

- Node.js (ES modules) and Express 5
- MongoDB with Mongoose 9
- JWT authentication (`jsonwebtoken`) and password hashing (`bcryptjs`)
- Zod 4 for request validation
- pino for logging (to `logs/app.log`)

## Requirements

- A recent Node.js version that supports `process.loadEnvFile()` (Node 20.12+ or 21.7+).
- A MongoDB instance that supports **transactions**, meaning a replica set (a local single-node replica set or a free MongoDB Atlas cluster both work). Creating an order uses a transaction, so a standalone MongoDB server will fail on order creation.

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file from the example and fill it in
cp .env.example .env

# 3. Seed the database (see "Seeding" below)
node scripts/seedUsers.js
node scripts/seedProducts.js

# 4. Start the server
node server.js
```

The server listens on `PORT` (default `3000`). The `.env` file is loaded with Node's built-in `process.loadEnvFile()`, called at the top of `server.js`, so no `dotenv` package is needed. There are no `start` or `dev` npm scripts yet.

### Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Port the server listens on (defaults to `3000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `ADMIN_PASSWORD` | Password for the seeded `admin` user |
| `SEED_USER_PASSWORD` | Password for the seeded `user` account |

### Seeding

- `scripts/seedUsers.js` creates two accounts if they don't already exist: `admin` (role `admin`, password from `ADMIN_PASSWORD`) and `user` (role `user`, password from `SEED_USER_PASSWORD`). It is safe to run more than once.
- `scripts/seedProducts.js` **deletes all existing products and categories**, then inserts 3 categories (Electronics, Fashion, Home) with their products, plus a few uncategorized products. Prices are approximate, in EGP. Some items intentionally have stock 0, 2 or 3 to test "out of stock" and "only N left" cases. Product keywords are in Arabic, Franco-Arabic and English to help search.

## Project structure

```
.
├── config/
│   └── db.js                  # MongoDB connection (connectDB)
├── controllers/
│   ├── authController.js
│   ├── orderController.js
│   └── productController.js
├── logs/
│   └── app.log                # pino log output
├── middleware/
│   ├── authMiddleware.js      # authUser / authAdmin (JWT + role check)
│   ├── errorHandler.js        # notFoundHandler + central errorHandler
│   ├── requestLogger.js       # logs every request (method, url, status, ms, userId)
│   └── validateSchema.js      # runs a Zod schema on body / params / query
├── models/
│   ├── Category.js
│   ├── Order.js
│   ├── Product.js
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   ├── orderRoutes.js
│   └── productRoutes.js
├── scripts/
│   ├── seedProducts.js
│   └── seedUsers.js
├── services/                  # the real business logic
│   ├── authService.js
│   ├── orderService.js
│   └── productService.js
├── utils/
│   ├── AppError.js
│   ├── buildPagination.js
│   ├── jwt.js
│   └── logger.js
├── validators/                # Zod schemas
│   ├── authSchema.js
│   ├── orderSchema.js
│   └── productSchema.js
├── .env.example
├── package.json
└── server.js
```

**How a request flows:** route → `authMiddleware` (JWT) → `validateSchema` (Zod, result stored in `req.validated`) → controller (thin: reads the request, calls a service, sends the response) → service (the real logic and database access). Any error goes to `errorHandler`.

## Data models

### User
| Field | Notes |
|---|---|
| `username` | Required, unique, lowercase, trimmed, at least 4 characters, cannot start with a number |
| `password` | Required, at least 6 characters, hashed with bcrypt before saving, never returned (`select: false`) |
| `role` | `user` (default) or `admin` |
| `isDeleted` | Soft delete flag (default `false`) |
| `createdAt`, `updatedAt` | Timestamps |

### Category
| Field | Notes |
|---|---|
| `name` | Required, unique, at least 2 characters |
| `isDeleted` | Soft delete flag (default `false`) |

### Product
| Field | Notes |
|---|---|
| `name` | Required, at least 2 characters |
| `price` | Required, not negative |
| `image` | Image URL string (default `null`) |
| `description` | Optional text |
| `category` | Reference to `Category`, `null` means uncategorized |
| `keywords` | Array of lowercase strings used for search |
| `stockCount` | Whole number, not negative (default `0`) |
| `isDeleted` | Soft delete flag (default `false`) |
| `createdAt`, `updatedAt` | Timestamps |

Two indexes:
- A text index covers `name` (weight 2), `description` (weight 1) and `keywords` (weight 3). 
- An ascending index on `category`.

### Order
| Field | Notes |
|---|---|
| `user` | Reference to the `User` who placed the order |
| `products[]` | Each item has `product` (reference), `quantity` (at least 1) and `purchasePrice` (a snapshot of the price at purchase time, so later price changes don't rewrite history) |
| `total` | Computed in the service as the sum of `purchasePrice × quantity` |
| `createdAt`, `updatedAt` | Timestamps |

## API

Base path: `/api`. Every route except register and login requires the header:

```
Authorization: Bearer <token>
```

### Auth: `/api/auth`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create an account |
| POST | `/api/auth/login` | public | Log in and receive a JWT (valid for 2 hours) |
| GET | `/api/auth/me` | user | Current user's profile |

**Register / login body** (extra fields are rejected):

```json
{ "username": "sara_01", "password": "secret123" }
```

- Username: at least 4 characters, starts with a letter, only letters, numbers and underscores (stored in lowercase).
- Password: at least 6 characters.

Login returns `{ "token": "...", "message": "..." }`. The token payload holds `id`, `username` and `role`.

### Products: `/api/products`

All product routes require a valid token. Regular users only see products where `isDeleted` is `false`; the `/admin` routes also include deleted products and require the `admin` role.

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/products` | user | Paginated list of products |
| GET | `/api/products/search?q=...` | user | Search products |
| GET | `/api/products/:id` | user | One product by id |
| GET | `/api/products/admin` | admin | Paginated list including deleted products |
| GET | `/api/products/admin/search?q=...` | admin | Search including deleted products |
| GET | `/api/products/admin/:id` | admin | One product by id, including deleted |

**Query parameters**

- `page`: whole number from 1 to 100 (default `1`)
- `limit`: whole number from 1 to 50 (default `10`)
- `q`: search text, required for the search routes

Search first uses the MongoDB text index (ranked by relevance). If that finds nothing, it falls back to a case-insensitive partial match on name, description and keywords (so "ph" can still find "phone").

**List / search response**

```json
{
  "message": "10 product(s) retrieved successfully.",
  "products": [ ... ],
  "totalProducts": 47,
  "totalPages": 5,
  "nextPage": 2,
  "prevPage": null
}
```

Each product includes its category name (`category.name`) unless the category is deleted or missing.

### Orders: `/api/orders`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/orders` | user | Place an order |
| GET | `/api/orders` | user | List my orders (newest first) |
| GET | `/api/orders/:orderId` | user | Get one of my orders |

**Body**

```json
{
  "products": [
    { "product": "<productId>", "quantity": 2 }
  ]
}
```

- `products` must contain at least one item.
- `product` must be a valid MongoDB id; `quantity` must be a whole number of at least 1.

**How stock is protected:** the order is created inside a MongoDB transaction. For each item, stock is decreased with a single atomic update that only matches if the product exists, is not deleted, and has enough stock (`stockCount >= quantity`). If any item fails, the whole transaction is rolled back, so stock can never go negative, even with parallel requests. Prices are always read from the database, never from the request.

**Success (201)**

```json
{ "message": "Order created", "order": { "user": "...", "products": [ ... ], "total": 1300 } }
```

**Possible errors:** `404` if a product doesn't exist or is deleted, `409` with a message like `Not enough stock for <name>. Only N left`.

#### List my orders: `GET /api/orders`

Returns only the logged-in user's orders, newest first. This list is not paginated yet.

```json
{ "message": "Orders retrieved successfully", "orders": [ ... ] }
```

#### Get one order: `GET /api/orders/:orderId`

`orderId` must be a valid MongoDB id (otherwise `400`). The order is looked up by both its id and the logged-in user's id, so asking for another user's order returns `404 Order not found` and reveals nothing about it.

```json
{ "message": "Order retrieved successfully", "order": { ... } }
```

In both responses each item's `product` is populated with the product's `name`.

## Error format

All errors are returned in the same shape:

```json
{ "error": "Message describing what went wrong" }
```

| Code | When |
|---|---|
| 400 | Validation failed (Zod or Mongoose), wrong login credentials, or a page number beyond the last page |
| 401 | Missing, malformed, invalid or expired token |
| 403 | Valid token but the user is not an admin |
| 404 | Route, product or search result not found |
| 409 | Not enough stock, or a duplicate value in a unique field (such as an existing username) |
| 500 | Unexpected server error (details are only written to the log) |

## Logging

Logs are written by pino to `logs/app.log` as JSON. Every request is logged with its method, URL, status code, duration and user id (when authenticated). Handled errors are logged as warnings and unexpected ones as errors.

## Quick test with curl

```bash
# Log in as the seeded user
curl -X POST localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user","password":"<SEED_USER_PASSWORD>"}'

# Search products (replace TOKEN)
curl "localhost:3000/api/products/search?q=hoodie" \
  -H "Authorization: Bearer TOKEN"

# Place an order (replace TOKEN and PRODUCT_ID)
curl -X POST localhost:3000/api/orders \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"products":[{"product":"PRODUCT_ID","quantity":2}]}'
```