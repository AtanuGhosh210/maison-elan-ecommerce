# MAISON ÉLAN — API Documentation

**Project:** ShopEasy – E-Commerce Application  
**Implementation:** MAISON ÉLAN  
**Backend:** Node.js, Express.js  
**Database:** SQLite  
**Base URL:** `http://localhost:3000`

---

## 1. Authentication

Protected endpoints require a JWT token.

Include this header in authenticated requests:

`Authorization: Bearer YOUR_JWT_TOKEN`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new customer | Public |
| POST | `/api/auth/login` | Authenticate a user | Public |
| GET | `/api/auth/me` | Retrieve current user details | Authenticated |

### Registration request

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "ShopEasy123!"
}
```

### Login request

```json
{
  "email": "john@example.com",
  "password": "ShopEasy123!"
}
```

Successful authentication returns a JWT token and user information.

---

## 2. Products

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/products` | List products | Public |
| GET | `/api/products/:id` | Retrieve product details | Public |
| POST | `/api/products` | Create a product | Admin |
| PUT | `/api/products/:id` | Update a product | Admin |
| DELETE | `/api/products/:id` | Deactivate a product | Admin |

### Product listing query parameters

- `search` — Search products by name.
- `category` — Filter by category slug.
- `page` — Select pagination page.
- `sort=price_asc` — Sort by ascending price.
- `sort=price_desc` — Sort by descending price.

### Product creation request

```json
{
  "categoryId": 1,
  "name": "Classic Formal Suit",
  "slug": "classic-formal-suit",
  "description": "A tailored formal suit.",
  "pricePaise": 2499900,
  "stock": 10,
  "imageUrl": "https://example.com/suit.jpg",
  "gender": "men"
}
```

---

## 3. Categories

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/categories` | List categories | Public |
| POST | `/api/categories` | Create category | Admin |
| PUT | `/api/categories/:id` | Update category | Admin |
| DELETE | `/api/categories/:id` | Delete category | Admin |

### Category request

```json
{
  "name": "Formal Shoes",
  "slug": "formal-shoes"
}
```

---

## 4. Shopping Cart

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/cart` | Retrieve current user's cart | Customer |
| POST | `/api/cart` | Add product to cart | Customer |
| PUT | `/api/cart/:itemId` | Update item quantity | Customer |
| DELETE | `/api/cart/:itemId` | Remove cart item | Customer |

### Add to cart request

```json
{
  "productId": 1,
  "quantity": 2
}
```

### Update quantity request

```json
{
  "quantity": 3
}
```

---

## 5. Orders and Checkout

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/orders` | Place an order | Customer |
| GET | `/api/orders` | Retrieve customer's order history | Customer |
| GET | `/api/orders/:id` | Retrieve order details | Owner/Admin |

### Checkout request

```json
{
  "shippingName": "John Doe",
  "shippingPhone": "9876543210",
  "shippingAddress": "123 Example Street",
  "shippingCity": "Siliguri",
  "shippingPin": "734001",
  "paymentMethod": "COD"
}
```

Orders are created using Cash on Delivery.

The checkout process:
1. Validates the shipping information.
2. Checks cart items and product stock.
3. Creates the order and order items.
4. Reduces product stock.
5. Clears the customer's cart.

---

## 6. Admin

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/admin/stats` | Retrieve dashboard statistics | Admin |
| GET | `/api/admin/orders` | Retrieve all customer orders | Admin |
| PATCH | `/api/admin/orders/:id/status` | Update order status | Admin |

### Update order status request

```json
{
  "status": "Shipped"
}
```

Supported order statuses:

- Placed
- Shipped
- Delivered
- Cancelled

---

## 7. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Invalid request or validation error |
| 401 | Authentication required or invalid token |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Resource conflict |
| 500 | Internal server error |

---

## 8. Security

- Passwords are hashed using bcrypt.
- JWT authentication protects private endpoints.
- Admin endpoints require administrator privileges.
- SQL queries use parameterized statements.
- Customers can access only their own cart and orders.
- Product stock is validated during cart operations and checkout.