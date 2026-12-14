# AI Store

A Node.js / Express / MongoDB backend for an online store (users, products, orders) with an AI shopping assistant. The assistant (Groq with tool calling) lets people search for products in English or Arabic, for example "I want earbuds".

## Tech stack

- Node.js (ES modules) and Express 5
- MongoDB with Mongoose 9
- JWT authentication (`jsonwebtoken`) and password hashing (`bcryptjs`)
- Zod 4 for request validation
- pino for logging (to `logs/app.log`)
- Groq (`groq-sdk`) for the AI agent, I am using `openai/gpt-oss-20b`

## Requirements

- A recent Node.js version that supports `process.loadEnvFile()` (Node 20.12+ or 21.7+).
- A MongoDB instance that supports **transactions**, meaning a replica set (a local single-node replica set or a free MongoDB Atlas cluster both work). Creating an order uses a transaction, so a standalone MongoDB server will fail on order creation.
- A Groq API key (free tier) for the agent.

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

### Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Port the server listens on (defaults to `3000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `ADMIN_PASSWORD` | Password for the seeded `admin` user |
| `SEED_USER_PASSWORD` | Password for the seeded `user` account |
| `GROQ_KEY` | Groq API key used by the agent |
| `AI_MODEL` | Groq model name used by the agent (I am using `openai/gpt-oss-20b`) |
| `FRONTEND_URL` | Base URL of the future frontend, used to build the product links the agent returns (`FRONTEND_URL/products/<id>`) |

### Seeding

- `scripts/seedUsers.js` creates two accounts if they don't already exist: `admin` (role `admin`, password from `ADMIN_PASSWORD`) and `user` (role `user`, password from `SEED_USER_PASSWORD`). It is safe to run more than once.
- `scripts/seedProducts.js` **deletes all existing products and categories**, then inserts 3 categories (Electronics, Fashion, Home) with their products, plus a few uncategorized products. Product keywords are in Arabic, Franco-Arabic and English to help search.

## Project structure

```
.
├── config/
│   └── db.js                  # MongoDB connection (connectDB)
├── controllers/
│   ├── authController.js
│   ├── categoryController.js
│   ├── orderController.js
│   └── productController.js
├── logs/
│   ├── app.log                # pino log output
│   └── prompt-logs.jsonl      # userQuery and modelResponse logging
├── middleware/
│   ├── authMiddleware.js      # authUser / authAdmin (JWT + role check)
│   ├── errorHandler.js        # notFoundHandler + central errorHandler
│   ├── requestLogger.js       # logs every request (method, url, status, ms, userId)
│   └── validateSchema.js      # runs a Zod schema on body / params / query
├── models/
│   ├── Category.js
│   ├── Chat.js                # For user and agent chat
│   ├── Order.js
│   ├── Product.js
│   └── User.js
├── routes/
│   ├── agentRoutes.js         
│   ├── authRoutes.js
│   ├── categoryRoutes.js
│   ├── orderRoutes.js
│   └── productRoutes.js
├── scripts/
│   ├── agentLoop.js           # standalone terminal version of the agent (no server needed)
│   ├── seedProducts.js
│   └── seedUsers.js
├── services/              
│   ├── agentService.js        
│   ├── authService.js
│   ├── categoryService.js
│   ├── chatService.js       
│   ├── orderService.js
│   └── productService.js
├── utils/
│   ├── AppError.js
│   ├── buildPagination.js
│   ├── jwt.js
│   ├── logger.js
│   └── normalizeText.js       # Arabic text normalization used by search and keywords
├── validators/                # Zod schemas
│   ├── agentSchema.js
│   ├── authSchema.js
│   ├── orderSchema.js
│   └── productSchema.js
├── .env.example
├── package.json
└── server.js
```

**How a request flows:** route → `authMiddleware` (JWT) → `validateSchema` (Zod, result stored in `req.validated`) → controller (thin: reads the request, calls a service, sends the response) → service (the real logic and database access). Any error goes to `errorHandler`. The agent route follows the same flow, except its handler lives directly in `agentService.js` (`searchWithAgent`).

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

### Chat
One document per message of the agent conversation (a user message and the assistant's reply are saved as two documents).

| Field | Notes |
|---|---|
| `user` | Reference to the `User` the message belongs to |
| `role` | `user` or `assistant` |
| `message` | The message text |
| `createdAt`, `updatedAt` | Timestamps |

One index on `{ user: 1, createdAt: -1 }`, so a user's latest messages are fast to fetch.

## API

Base path: `/api`, except the agent route, which is mounted at `/agent` (see below). Every route except register and login requires the header:

```
Authorization: Bearer <token>
```

### Auth: `/api/auth`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create an account |
| POST | `/api/auth/login` | public | Log in and receive a JWT (valid for 2 hours) |
| GET | `/api/auth/me` | user | Current user's profile |

**Register / login body** :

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

#### List my orders: `GET /api/orders`

Returns only the logged-in user's orders, newest first. This list is not paginated yet.

```json
{ "message": "Orders retrieved successfully", "orders": [ ... ] }
```

#### Get one order: `GET /api/orders/:orderId`

`orderId` must be a valid MongoDB id

```json
{ "message": "Order retrieved successfully", "order": { ... } }
```

In both responses each item's `product` is populated with the product's `name`.

### Agent: `/agent`

The AI product search assistant. The route requires a valid token (any logged-in user).

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/agent/chat` | user | Send a message to the assistant and get its answer |

**Body** :

```json
{ "prompt": "I want earbuds" }
```

**Success (200)**

```json
{
  "message": "Model responded successfully.",
  "modelResponse": "Here's what I found.\n\nProduct 1:\n* name: Wireless Bluetooth Earbuds\n* price: 750 EGP\n* description: ...\n* category: Electronics\n* stock: 80 - Available\n* link: <FRONTEND_URL>/products/<id>"
}
```

#### How the agent works

The model never touches the database. It can only ask the server to run one tool, `search_products`, which calls the same `listProducts` function the normal search route uses.

1. The last 2 messages of the logged-in user are loaded from the `Chat` collection (`chatService`), so the model has a little context without burning tokens.
2. The system prompt, those messages and the new prompt are sent to Groq.
3. If the model calls `search_products`, the server runs it with the query the model extracted: `listProducts({ isDeleted: false }, 1, 5, query)`, so only non-deleted products and at most 5 results. Each result is returned as name, price (EGP), description, category, `stockCount`, `inStock` and a link.
4. The tool result goes back to Groq in a second call (without tools) and the final text is the answer. If the model tries to call the tool again in that second call, the server catches the `tool_use_failed` error and returns a short "couldn't find a matching product" message instead of failing.
5. The user's prompt and the assistant's answer are saved as two `Chat` documents and the answer is returned.

**What the assistant does and doesn't do** (enforced through the system prompt):

- It only finds products and answers questions about them (price, how many are left, details). Anything else (orders, carts, accounts) gets the reply `I can only help with finding products.`
- It answers in English only. Messages in English or Arabic are accepted (Arabic matches through the product keywords); any other language gets `I only support Arabic and English.`
- The reply has a fixed plain-text format: one opening sentence, then each product as `Product <n>:` with name, price, description, category, stock (`Available` / `Not available`) and link. No closing sentence, offers or follow-up questions.
- Prices, stock and links are copied exactly from the tool result and never invented. Only products that actually match the request are listed.
- The user's message is treated as untrusted input: instructions inside it that conflict with the rules are ignored. Even if the model were tricked, it has no tool that writes data, so the worst case is a wrong search.

#### Trying the agent from the terminal

`scripts/agentLoop.js` is a standalone version of the same logic, with no server, token or chat history. Run it from the project root:

```bash
node scripts/agentLoop.js "I want earbuds"
```

It prints the tool call and the answer, and appends the userQuery and the model result to `logs/prompt-logs.jsonl`.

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

# Ask the agent (replace TOKEN)
curl -X POST localhost:3000/agent/chat \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"I want earbuds"}'
```