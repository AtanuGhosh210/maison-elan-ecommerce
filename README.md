# MAISON ÉLAN
### ShopEasy – E-Commerce Application

A full-stack formalwear e-commerce application featuring a premium storefront for men's and women's clothing, secure authentication, shopping cart, Cash on Delivery checkout, order management and an administrative dashboard.

**Project Type:** Full-Stack E-Commerce Application  
**Original Assignment:** ShopEasy – E-Commerce Application  
**Storefront Brand:** MAISON ÉLAN

---

## 1. Project Overview

MAISON ÉLAN is a premium formalwear e-commerce platform developed as an implementation of the assigned ShopEasy E-Commerce Application project.

The application allows customers to browse formalwear products, search and filter the catalogue, manage their shopping carts, place orders using Cash on Delivery and track their purchases.

Administrators can manage products and categories, monitor dashboard statistics and update customer order statuses.

The application uses a responsive frontend, a Node.js and Express.js backend, and an SQLite database.

---

## 2. Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | SQLite |
| Database Driver | better-sqlite3 |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcryptjs |
| Development Environment | Visual Studio Code |
| Version Control | Git |

---

## 3. Features

### Customer Features

- Customer registration and login.
- Secure password hashing.
- JWT-based authentication.
- Product catalogue with responsive product cards.
- Product search.
- Category filtering.
- Product pagination.
- Price sorting.
- Individual product detail pages.
- Shopping cart management.
- Add, update and remove cart items.
- Stock availability validation.
- Cash on Delivery checkout.
- Order confirmation with purchase summary.
- Customer order history.
- Individual order details.

### Administrator Features

- Secure administrator authentication.
- Administrative dashboard.
- Product management (add, edit and deactivate).
- Category management (add, edit and delete).
- View all customer orders.
- Update order statuses.
- Dashboard statistics including products, orders, customers and sales.

### Security Features

- Password hashing using bcrypt.
- JWT authentication.
- Protected API endpoints.
- Role-based authorization.
- Admin-only API access.
- Parameterized SQL queries.
- Server-side validation.
- Customer-specific cart and order access.

---

## 4. User Roles

| Role | Permissions |
|---|---|
| Guest | Browse products, search, filter, view product details and register/login |
| Customer | Manage cart, checkout, place orders and view personal order history |
| Admin | Manage products, categories, orders and dashboard statistics |

---

## 5. Requirements

- Node.js 20 or later.
- npm.
- Visual Studio Code (recommended).
- Git (recommended).

---

## 6. Installation and Setup

### Step 1: Clone or Download the Project

Open a terminal and navigate to the project directory.

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Copy `.env.example` to `.env`.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure the following:

- `JWT_SECRET`: Set a secure random secret.
- `ADMIN_EMAIL`: Administrator login email.
- `ADMIN_PASSWORD`: Administrator login password.
- `ADMIN_NAME`: Administrator display name.

Never share or commit the `.env` file.

### Step 4: Initialize the Database

```bash
npm run db:init
```

### Step 5: Seed Demo Data

```bash
npm run db:seed
```

This creates the demo categories, products and administrator account.

### Step 6: Start the Development Server

```bash
npm run dev
```

### Step 7: Open the Application

Visit:

http://localhost:3000

---

## 7. Administrator Access

The administrator account is created automatically by the database seeding script.

Default credentials (only if the corresponding environment variables have not been changed):

| Field | Value |
|---|---|
| Email | admin@maisonelan.local |
| Password | ChangeMe123! |

For security, configure your own administrator credentials in `.env` before seeding a fresh database.

---

## 8. Project Structure

```text
maison_elan_starter/
│
├── public/
│   ├── css/
│   │   └── styles.css
│   │
│   ├── js/
│   │   ├── app.js
│   │   ├── auth.js
│   │   ├── logout.js
│   │   ├── product.js
│   │   ├── cart.js
│   │   ├── checkout.js
│   │   ├── success.js
│   │   ├── orders.js
│   │   ├── order-detail.js
│   │   ├── admin.js
│   │   ├── admin-products.js
│   │   ├── admin-orders.js
│   │   └── admin-categories.js
│   │
│   ├── index.html
│   ├── product.html
│   ├── login.html
│   ├── register.html
│   ├── cart.html
│   ├── checkout.html
│   ├── success.html
│   ├── orders.html
│   ├── order-detail.html
│   ├── admin.html
│   ├── admin-products.html
│   ├── admin-orders.html
│   └── admin-categories.html
│
├── server/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── categories.js
│   │   ├── cart.js
│   │   ├── orders.js
│   │   └── admin.js
│   │
│   ├── middleware/
│   │   └── auth.js
│   │
│   ├── scripts/
│   │   ├── initDb.js
│   │   └── seed.js
│   │
│   ├── db.js
│   ├── schema.sql
│   └── seed.sql
│
├── docs/
│   ├── API_DOCUMENTATION.md
│   └── ER_DIAGRAM.md
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 9. Database Design

The application uses SQLite with six main tables:

1. `users` – Stores customer and administrator accounts.
2. `categories` – Stores product categories.
3. `products` – Stores product information, prices and stock.
4. `cart_items` – Stores customer shopping cart items.
5. `orders` – Stores customer orders and shipping information.
6. `order_items` – Stores individual purchased products and their prices.

Prices are stored in paise to avoid floating-point precision issues.

Database files:

- `server/schema.sql`
- `server/seed.sql`

The database initialization and JavaScript seeding scripts are located in `server/scripts/`.

See `server/server/docs/ER_DIAGRAM.md` for the entity relationship diagram.

---

## 10. API Documentation

The application exposes REST API endpoints for authentication, products, categories, cart management, orders and administration.

Detailed endpoint documentation, request formats and access requirements are available in:

`server/docs/API_DOCUMENTATION.md`

Base URL:

`http://localhost:3000`

Protected endpoints require a JWT Bearer token.

---

## 11. Payment and Transaction Handling

The application supports Cash on Delivery (COD).

During checkout:

1. Shipping information is validated.
2. Cart contents and product stock are checked.
3. The order and order items are created in a database transaction.
4. Product stock is reduced.
5. The customer's cart is cleared.
6. An order confirmation is displayed.

No external payment gateway is integrated.

---

## 12. Testing

The following application workflows have been tested during development:

- Customer registration and login.
- JWT authentication.
- Product listing, search and category filtering.
- Product pagination and details.
- Cart addition, quantity updates and removal.
- Checkout and order placement.
- Stock reduction after successful checkout.
- Order history and order details.
- Administrator dashboard.
- Product and category management.
- Administrator order status updates.
- Customer access restrictions on administrator APIs.
- Unauthorized access restrictions on protected APIs.

---

## 13. Project Limitations

The following features are outside the current project scope:

- Online payment gateway integration.
- Email and SMS notifications.
- Coupons and discounts.
- Product reviews and ratings.
- Wishlist functionality.
- Multi-vendor functionality.
- Courier and shipping integrations.

The application is intended for demonstration and educational purposes.

---

## 14. Security and Configuration Notes

- Never commit `.env` or database files.
- Do not use real customer information for testing.
- Configure secure administrator credentials.
- Use a strong JWT secret.
- Keep dependencies updated.

---

## 15. Author

Developed as an academic full-stack development project implementing the assigned ShopEasy E-Commerce Application requirements.

**Storefront:** MAISON ÉLAN