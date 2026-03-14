# 🐾 PAWPURE — Premium Dog Accessories Store

A production-ready full-stack e-commerce store built with **Next.js 14 App Router**, **MongoDB**, **Stripe**, and **shadcn/ui**.

---

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Local Setup](#-local-setup)
- [Environment Variables](#-environment-variables)
- [Database Setup](#-database-setup)
- [Stripe Setup](#-stripe-setup)
- [Running the App](#-running-the-app)
- [Seeding Products](#-seeding-products)
- [Admin Panel](#-admin-panel)
- [Available Routes](#-available-routes)
- [API Reference](#-api-reference)
- [Deployment (Vercel)](#-deployment-vercel)
- [Customisation](#-customisation)
- [Troubleshooting](#-troubleshooting)

---

## 🛠 Tech Stack

| Layer        | Technology                                      |
|-------------|--------------------------------------------------|
| Framework    | Next.js 14 (App Router, Server Components)      |
| Language     | JavaScript (ES2022)                             |
| Styling      | Tailwind CSS + shadcn/ui                        |
| Database     | MongoDB (Mongoose ODM)                          |
| Auth         | Custom HMAC-SHA256 session tokens (httpOnly cookies) |
| Payments     | Stripe (test mode, PaymentElements)             |
| State        | Zustand (cart + UI) with localStorage persist   |
| Forms        | React Hook Form + Zod validation                |
| Animation    | Framer Motion                                   |
| HTTP client  | Axios (custom instance + interceptors)          |
| Deployment   | Vercel + MongoDB Atlas                          |

---

## 📁 Project Structure

```
pawpure/
├── app/                          # Next.js App Router
│   ├── layout.js                 # Root layout (fonts, metadata, Providers)
│   ├── page.js                   # Homepage
│   ├── globals.css               # Global styles + shadcn CSS variables
│   ├── shop/
│   │   ├── page.js               # Shop listing (Server Component + ISR)
│   │   └── [slug]/page.js        # Product detail (Server Component)
│   ├── cart/page.js              # Cart page (Client Component)
│   ├── checkout/page.js          # Checkout (Stripe Elements)
│   ├── order-confirmation/[id]/  # Order success page
│   ├── about/                    # About (server wrapper + client component)
│   ├── contact/                  # Contact form
│   ├── faq/                      # FAQ accordion
│   ├── shipping-policy/          # Shipping policy
│   ├── return-policy/            # Return policy
│   ├── privacy-policy/           # Privacy policy
│   ├── admin/
│   │   ├── layout.js             # Admin dark sidebar layout
│   │   ├── page.js               # Dashboard (metrics + charts)
│   │   ├── products/page.js      # Products CRUD
│   │   └── orders/page.js        # Orders management
│   └── api/
│       ├── auth/                 # register / login / me / logout
│       ├── products/             # CRUD + search + filters
│       ├── orders/               # Create + list + status update
│       ├── reviews/              # Create + list + moderate + vote
│       ├── cart/                 # Add / update / remove / coupon
│       ├── stripe/               # Payment intent + webhook
│       ├── admin/stats/          # Dashboard metrics
│       └── seed/                 # Dev-only product seeder
├── components/
│   ├── ui/                       # shadcn base components (17 files)
│   ├── layout/                   # Navbar, Footer, Providers
│   ├── home/                     # Hero, FeaturedProducts, CategoryGrid, etc.
│   ├── shop/                     # ProductCard, ProductGrid, ShopClient
│   ├── product/                  # ImageGallery, ProductInfo, ReviewSection
│   ├── cart/                     # CartDrawer
│   ├── checkout/                 # (inside checkout/page.js)
│   ├── order/                    # OrderConfirmationClient
│   ├── admin/                    # DashboardUI
│   └── common/                   # PageHeader, Breadcrumb
├── lib/
│   ├── db.js                     # MongoDB cached connection
│   ├── utils.js                  # cn(), formatPrice(), slugify(), etc.
│   ├── stripe.js                 # Stripe server instance
│   ├── axios.js                  # Axios instance + API helpers
│   ├── apiHelpers.js             # Response helpers + error handler
│   └── session.js                # HMAC token create/verify + auth guards
├── models/
│   ├── User.js                   # User + address book + auth methods
│   ├── Product.js                # Product + variants + SEO + statics
│   ├── Cart.js                   # Cart + coupon + TTL + merge
│   ├── Order.js                  # Order + timeline + Stripe snapshot
│   └── Review.js                 # Review + moderation + voting
├── store/
│   ├── cartStore.js              # Zustand cart (localStorage persist)
│   └── uiStore.js                # Zustand UI (drawer, filters)
├── validators/
│   └── index.js                  # All Zod schemas (auth, product, order, review)
├── middleware.js                 # Edge middleware — protects /admin/*
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
├── jsconfig.json
├── components.json               # shadcn config
└── .env.example
```

---

## ✅ Prerequisites

Before starting, ensure you have:

- **Node.js** ≥ 18.17.0 — [Download](https://nodejs.org)
- **npm** ≥ 9 (comes with Node)
- A **MongoDB Atlas** account (free M0 tier is enough) — [Sign up](https://cloud.mongodb.com)
- A **Stripe** account (test mode) — [Sign up](https://stripe.com)
- A **Stripe CLI** for webhook testing — [Install](https://stripe.com/docs/stripe-cli)

---

## 🚀 Local Setup

### 1. Clone / extract the project

```bash
# If downloaded as zip:
unzip pawpure.zip -d pawpure
cd pawpure

# OR if using git:
git clone <your-repo-url>
cd pawpure
```

### 2. Install dependencies

```bash
npm install
```

This installs ~45 packages including Next.js 14, Mongoose, Stripe SDK, Framer Motion, Zustand, React Hook Form, Zod, Axios, and all Radix UI primitives.

---

## 🔑 Environment Variables

Copy the example file:

```bash
cp .env.example .env.local
```

Then open `.env.local` and fill in each value:

```env
# ─── App ───────────────────────────────────────────────────────
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# ─── MongoDB ───────────────────────────────────────────────────
# Get from: MongoDB Atlas → Cluster → Connect → Drivers → Node.js
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/pawpure?retryWrites=true&w=majority

# ─── Stripe ────────────────────────────────────────────────────
# Get from: Stripe Dashboard → Developers → API Keys
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# ─── Session ───────────────────────────────────────────────────
# Any long random string — used to sign session tokens
# Generate one: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
SESSION_SECRET=your_random_64_char_hex_string_here
```

> ⚠️ Never commit `.env.local` to version control. It is already in `.gitignore`.

---

## 🍃 Database Setup

### MongoDB Atlas (recommended for production + local dev)

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) → Create a free **M0** cluster
2. Under **Database Access** → Add a user with `readWriteAnyDatabase` role
3. Under **Network Access** → Add `0.0.0.0/0` (allow from anywhere) for development
4. Click **Connect** → **Drivers** → Copy the connection string
5. Replace `<password>` with your actual password in `MONGODB_URI`

### Local MongoDB (alternative)

```bash
# macOS
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0

# Then set:
MONGODB_URI=mongodb://localhost:27017/pawpure
```

The app uses a **cached connection pattern** — the connection is established on the first API call and reused across all subsequent serverless invocations.

---

## 💳 Stripe Setup

### Test mode keys

1. Go to [dashboard.stripe.com](https://dashboard.stripe.com) → **Developers** → **API Keys**
2. Copy the **Publishable key** (`pk_test_...`) → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
3. Copy the **Secret key** (`sk_test_...`) → `STRIPE_SECRET_KEY`

### Webhook (for local testing)

Install Stripe CLI and run:

```bash
# Install (macOS)
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks to your local server
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the webhook signing secret (`whsec_...`) shown in the terminal → `STRIPE_WEBHOOK_SECRET`

The webhook handles three events:
- `payment_intent.succeeded` → marks order as confirmed
- `payment_intent.payment_failed` → marks order as failed
- `charge.refunded` → marks order as refunded

### Test cards

| Scenario            | Card number         | Exp   | CVC |
|---------------------|---------------------|-------|-----|
| Payment succeeds    | `4242 4242 4242 4242`| Any   | Any |
| Requires 3D Secure  | `4000 0025 0000 3155`| Any   | Any |
| Payment declined    | `4000 0000 0000 9995`| Any   | Any |

---

## ▶️ Running the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

| Command          | Description                              |
|------------------|------------------------------------------|
| `npm run dev`    | Start development server (hot reload)    |
| `npm run build`  | Build for production                     |
| `npm start`      | Start production server                  |
| `npm run lint`   | Run ESLint                               |

---

## 🌱 Seeding Products

The database starts empty. Seed 5 realistic PAWPURE products:

```bash
# Option 1: curl
curl -X POST http://localhost:3000/api/seed

# Option 2: npm script
npm run seed

# Option 3: browser
# Navigate to: http://localhost:3000/api/seed (then POST via Postman or Thunder Client)
```

This creates:

| Product                  | Price  | Category  |
|--------------------------|--------|-----------|
| Heritage Leather Collar  | ₹1,299 | collars   |
| TrailBlaze Adventure Harness | ₹1,799 | harnesses |
| CloudRest Orthopedic Bed | ₹2,499 | beds      |
| Artisan Ceramic Bowl Set | ₹999   | bowls     |
| Alpine Braided Rope Leash | ₹849  | leashes   |

> The seed route is **disabled in production** (`NODE_ENV === "production"` check).

---

## 🔐 Admin Panel

### Accessing the admin

The admin panel is at `/admin`. It is protected by Edge middleware — only users with `role: "admin"` or `role: "superadmin"` can access it.

### Creating an admin user

```bash
# Option 1: via API (after running npm run dev)
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Admin",
    "lastName": "User",
    "email": "admin@pawpure.com",
    "password": "Admin@12345"
  }'
```

Then manually update the role in MongoDB:

```js
// In MongoDB Atlas Data Explorer, or mongosh:
db.users.updateOne(
  { email: "admin@pawpure.com" },
  { $set: { role: "admin" } }
)
```

### Admin features

| Page            | Features                                                          |
|-----------------|-------------------------------------------------------------------|
| `/admin`        | Revenue chart, order stats, low-stock alerts, recent orders       |
| `/admin/products` | Add / edit / archive products, search, sort, paginate           |
| `/admin/orders`   | View all orders, filter by status, update status + tracking     |

---

## 🗺️ Available Routes

### Customer routes

| Route                        | Description                    |
|------------------------------|--------------------------------|
| `/`                          | Homepage                       |
| `/shop`                      | Product listing + filters      |
| `/shop/:slug`                | Product detail + reviews       |
| `/cart`                      | Cart page                      |
| `/checkout`                  | Checkout (Stripe)              |
| `/order-confirmation/:id`    | Order success                  |
| `/about`                     | About PAWPURE                  |
| `/contact`                   | Contact form                   |
| `/faq`                       | FAQ accordion                  |
| `/shipping-policy`           | Shipping policy                |
| `/return-policy`             | Return & refund policy         |
| `/privacy-policy`            | Privacy policy                 |

### Admin routes (role: admin required)

| Route               | Description              |
|---------------------|--------------------------|
| `/admin`            | Dashboard                |
| `/admin/products`   | Product management       |
| `/admin/orders`     | Order management         |

---

## 📡 API Reference

All API responses follow this envelope:

```json
{
  "success": true,
  "message": "OK",
  "data": { ... },
  "pagination": { "total": 100, "page": 1, "limit": 12, "totalPages": 9 }
}
```

Errors:
```json
{
  "success": false,
  "error": "Validation failed",
  "errors": { "email": "Invalid email address" }
}
```

### Auth

| Method | Endpoint               | Description           | Auth |
|--------|------------------------|-----------------------|------|
| POST   | `/api/auth/register`   | Create account        | —    |
| POST   | `/api/auth/login`      | Login                 | —    |
| GET    | `/api/auth/me`         | Get current user      | ✓    |
| DELETE | `/api/auth/me`         | Logout                | ✓    |

### Products

| Method | Endpoint                 | Description                   | Auth    |
|--------|--------------------------|-------------------------------|---------|
| GET    | `/api/products`          | List / search / filter        | —       |
| POST   | `/api/products`          | Create product                | Admin   |
| GET    | `/api/products/:id`      | Get by ID or slug             | —       |
| PUT    | `/api/products/:id`      | Update product                | Admin   |
| DELETE | `/api/products/:id`      | Archive product               | Admin   |

**Query params for `GET /api/products`:**

```
search=collar        Full-text search
category=collars     Filter by category
minPrice=500         Minimum price
maxPrice=2000        Maximum price
inStock=true         In-stock only
featured=true        Featured only
sortBy=price         price | rating | createdAt | name | purchases
order=asc            asc | desc
page=1               Page number
limit=12             Items per page
```

### Cart

| Method | Endpoint     | Body `action`    | Description         |
|--------|--------------|------------------|---------------------|
| GET    | `/api/cart`  | —                | Get current cart    |
| POST   | `/api/cart`  | `add`            | Add item            |
| POST   | `/api/cart`  | `update`         | Set quantity        |
| POST   | `/api/cart`  | `remove`         | Remove item         |
| POST   | `/api/cart`  | `apply_coupon`   | Apply coupon code   |
| POST   | `/api/cart`  | `remove_coupon`  | Remove coupon       |
| POST   | `/api/cart`  | `clear`          | Empty cart          |
| DELETE | `/api/cart`  | —                | Delete cart         |

**Test coupons:**
| Code         | Discount                |
|--------------|-------------------------|
| `PAWPURE10`  | 10% off (max ₹200)      |
| `WELCOME50`  | ₹50 flat off            |
| `FREESHIP`   | Free shipping           |

### Orders

| Method | Endpoint             | Description                  | Auth  |
|--------|----------------------|------------------------------|-------|
| GET    | `/api/orders`        | List orders                  | ✓     |
| POST   | `/api/orders`        | Create order (post-payment)  | —     |
| GET    | `/api/orders/:id`    | Get order by ID or number    | ✓     |
| PATCH  | `/api/orders/:id`    | Update status                | Admin |

### Reviews

| Method | Endpoint               | Description              | Auth  |
|--------|------------------------|--------------------------|-------|
| GET    | `/api/reviews`         | List approved reviews    | —     |
| POST   | `/api/reviews`         | Submit review            | —     |
| GET    | `/api/reviews/:id`     | Get single review        | —     |
| PATCH  | `/api/reviews/:id`     | Approve/reject/vote      | *     |
| DELETE | `/api/reviews/:id`     | Delete review            | ✓     |

### Stripe

| Method | Endpoint                                 | Description                |
|--------|------------------------------------------|----------------------------|
| POST   | `/api/stripe/create-payment-intent`      | Create PaymentIntent       |
| POST   | `/api/stripe/webhook`                    | Receive Stripe events      |

---

## 🚢 Deployment (Vercel)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit — PAWPURE"
git remote add origin https://github.com/your-username/pawpure.git
git push -u origin main
```

### Step 2 — Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repository
3. Framework preset: **Next.js** (auto-detected)
4. Root directory: `./` (default)
5. Click **Deploy** — first deploy will fail (missing env vars)

### Step 3 — Add environment variables

In Vercel → Project → **Settings** → **Environment Variables**, add:

```
NEXT_PUBLIC_SITE_URL          https://your-app.vercel.app
MONGODB_URI                   mongodb+srv://...
STRIPE_SECRET_KEY             sk_live_...  (or sk_test_... for staging)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY  pk_live_...
STRIPE_WEBHOOK_SECRET         whsec_...
SESSION_SECRET                (64 char random hex)
```

### Step 4 — Configure Stripe webhook for production

1. Stripe Dashboard → **Developers** → **Webhooks** → **Add endpoint**
2. URL: `https://your-app.vercel.app/api/stripe/webhook`
3. Events to listen for:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
4. Copy the **Signing secret** → add as `STRIPE_WEBHOOK_SECRET` in Vercel

### Step 5 — Redeploy

```bash
git commit --allow-empty -m "Trigger redeploy"
git push
```

### Step 6 — Configure MongoDB Atlas for production

1. MongoDB Atlas → **Network Access** → Add IP `0.0.0.0/0`  
   (or use Vercel's static IP egress if on Pro plan)
2. Confirm the database is `pawpure` in the connection string

### Step 7 — Seed production data

```bash
curl -X POST https://your-app.vercel.app/api/seed
```

> Remember to set `NODE_ENV=production` in Vercel (it's set automatically) — the seed endpoint will be disabled.

---

## ✏️ Customisation

### Changing the brand

| File                        | What to change                              |
|-----------------------------|---------------------------------------------|
| `tailwind.config.js`        | `brand.primary`, `brand.accent` hex values  |
| `app/globals.css`           | HSL values in `:root` for shadcn tokens     |
| `app/layout.js`             | Site name, metadata, OpenGraph              |
| `components/layout/Navbar.jsx` | Logo text ("PAWPURE")                    |
| `components/layout/Footer.jsx` | Brand name, social links, address        |
| `app/page.js`               | Hero copy, section order                    |

### Adding a new product category

1. Add the category string to `VALID_CATEGORIES` in `validators/index.js`
2. Add it to the `enum` array in `models/Product.js`
3. Add it to `CATEGORIES` in `components/shop/ShopClient.jsx`
4. Add an emoji and color in `components/home/CategoryGrid.jsx`

### Adding new coupon codes

In `app/api/cart/route.js`, find the `COUPONS` object and add:

```js
const COUPONS = {
  PAWPURE10: { discountType: "percentage", discountValue: 10, minOrderValue: 499, maxDiscount: 200 },
  YOURCODE:  { discountType: "flat",       discountValue: 150, minOrderValue: 1500 },
};
```

For a production-grade coupon system, create a `Coupon` Mongoose model and replace this lookup.

### Changing currency

The app uses **INR (₹)** throughout. To change:
1. `lib/utils.js` → `formatPrice()` — change `currency: "INR"` and `locale: "en-IN"`
2. `app/api/stripe/create-payment-intent/route.js` — change `currency: "inr"`
3. `app/api/orders/route.js` — update free-shipping threshold (currently ₹999)
4. `lib/utils.js` → `calculateCartTotals()` — update `shippingThreshold` and `shippingCost`

---

## 🔧 Troubleshooting

### `MONGODB_URI` connection errors

```
MongooseServerSelectionError: connect ECONNREFUSED
```

- Check your IP is whitelisted in MongoDB Atlas Network Access
- Verify the password in the connection string has no special characters (URL-encode if it does: `@` → `%40`)
- Confirm the cluster is not paused (free M0 clusters pause after 60 days of inactivity)

### Stripe `No such payment_intent` error

- Ensure you're using **test** keys in development (`sk_test_` / `pk_test_`)
- Check `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is set (it's needed client-side for Stripe Elements)

### Stripe webhook signature verification failed

```
Webhook signature verification failed
```

- In local dev, you **must** use `stripe listen --forward-to localhost:3000/api/stripe/webhook`
- The `STRIPE_WEBHOOK_SECRET` for local dev (from `stripe listen`) is different from the production one
- Next.js body parsing must be bypassed for the webhook route — the `export const dynamic = "force-dynamic"` in `webhook/route.js` handles this

### Admin redirect loop

```
/admin redirects to / infinitely
```

- You need to be logged in as a user with `role: "admin"` or `role: "superadmin"`
- Register a user, then update their role in MongoDB manually (see [Admin Panel](#-admin-panel))
- Check `SESSION_SECRET` is set — without it, tokens are signed with a fallback value

### `TypeError: Cannot read properties of undefined (reading 'map')`

This usually means a Server Component returned `null` instead of an empty array. Check:
- MongoDB is connected (`MONGODB_URI` is correct)
- The seed has been run (`POST /api/seed`)

### Tailwind classes not applied

- Run `npm run build` once to let Tailwind scan all files
- Ensure `tailwind.config.js` `content` includes `./components/**/*.{js,jsx}`
- If using dynamic class names (e.g. `bg-${color}`), add them to the Tailwind safelist

### `useSearchParams()` should be wrapped in a Suspense boundary

- Already fixed in `app/admin/orders/page.js` with a `<Suspense>` wrapper
- If you see this for other pages, wrap the component in `<Suspense fallback={null}>`

---

## 📦 Key Dependencies

```json
{
  "next":              "14.1.0",
  "react":             "^18.2.0",
  "mongoose":          "^8.1.3",
  "stripe":            "^14.17.0",
  "@stripe/stripe-js": "^3.0.0",
  "@stripe/react-stripe-js": "^2.4.0",
  "zustand":           "^4.5.1",
  "react-hook-form":   "^7.50.1",
  "zod":               "^3.22.4",
  "axios":             "^1.6.7",
  "framer-motion":     "^11.0.6",
  "lucide-react":      "^0.323.0",
  "class-variance-authority": "^0.7.0",
  "clsx":              "^2.1.0",
  "tailwind-merge":    "^2.2.1",
  "tailwindcss-animate":"^1.0.7"
}
```

---

## 🏗 Architecture Notes

### Authentication
Sessions use a custom **HMAC-SHA256 signed token** stored in an `httpOnly` cookie (`pawpure_session`). No JWT library is used — the implementation is in `lib/session.js` using Node's built-in `crypto` module. The Edge middleware (`middleware.js`) does a lightweight base64url decode to verify the role without needing the full HMAC verification (which requires Node.js `crypto`, unavailable in the Edge runtime).

### Cart persistence
Cart state is stored in **two places simultaneously**:
1. **Client-side:** Zustand store persisted to `localStorage` — powers the cart drawer and cart page with zero API calls
2. **Server-side:** MongoDB `Cart` document — used for stock validation, coupon verification, and order creation

On checkout, the server always re-fetches product prices from MongoDB — the client-side price is **never trusted** for payment amounts.

### Order creation flow
```
Client fills checkout form
  → POST /api/stripe/create-payment-intent (server computes real total)
  → Stripe Elements collects card details
  → stripe.confirmPayment() (client-side)
  → Payment succeeds → POST /api/orders (with intentId)
  → Server verifies intentId with Stripe API
  → Order created → Stock decremented → Cart cleared
  → Redirect to /order-confirmation/:id
  → Stripe webhook fires → Order status updated (belt-and-suspenders)
```

### Database indexes
Critical indexes are defined in each model:
- `Product`: text search index on `name + description + tags`, compound index on `category + isActive`
- `Order`: indexes on `orderNumber`, `userId + createdAt`, `status + createdAt`, `stripePaymentIntentId`
- `Review`: unique sparse index on `userId + productId` (prevents duplicate reviews), index on `productId + isApproved`
- `Cart`: TTL index on `expiresAt` — MongoDB automatically deletes abandoned carts after 30 days

---

## 📄 License

MIT — free for personal and commercial use.

---

Built with ❤️ and 🐾 for PAWPURE.
