# MAISON ÉLAN — Entity Relationship Diagram

This diagram represents the six database tables used in the ShopEasy E-Commerce Application implementation.

```mermaid
erDiagram
    USERS ||--o{ CART_ITEMS : has
    USERS ||--o{ ORDERS : places
    CATEGORIES ||--o{ PRODUCTS : contains
    PRODUCTS ||--o{ CART_ITEMS : added_to
    PRODUCTS ||--o{ ORDER_ITEMS : purchased_as
    ORDERS ||--|{ ORDER_ITEMS : contains

    USERS {
        INTEGER id PK
        TEXT name
        TEXT email UK
        TEXT password_hash
        TEXT role
        TEXT phone
        TEXT address
        TEXT created_at
    }

    CATEGORIES {
        INTEGER id PK
        TEXT name UK
        TEXT slug UK
        TEXT description
        TEXT created_at
    }

    PRODUCTS {
        INTEGER id PK
        INTEGER category_id FK
        TEXT name
        TEXT slug UK
        TEXT description
        INTEGER price_paise
        INTEGER stock
        TEXT image_url
        TEXT gender
        INTEGER is_active
        TEXT created_at
    }

    CART_ITEMS {
        INTEGER id PK
        INTEGER user_id FK
        INTEGER product_id FK
        INTEGER quantity
        TEXT created_at
    }

    ORDERS {
        INTEGER id PK
        INTEGER user_id FK
        INTEGER total_paise
        TEXT status
        TEXT shipping_name
        TEXT shipping_phone
        TEXT shipping_address
        TEXT shipping_city
        TEXT shipping_pin
        TEXT payment_method
        TEXT created_at
    }

    ORDER_ITEMS {
        INTEGER id PK
        INTEGER order_id FK
        INTEGER product_id FK
        TEXT product_name
        INTEGER quantity
        INTEGER unit_price_paise
    }
```

## Relationship Summary

- One user can have multiple cart items.
- One user can place multiple orders.
- One category can contain multiple products.
- One product can appear in multiple cart items.
- One order contains one or more order items.
- One product can appear in multiple order items.

## Design Notes

- Primary keys uniquely identify records.
- Foreign keys maintain relationships between tables.
- User emails and category names are unique.
- Passwords are stored as bcrypt hashes.
- Product and order prices are stored in paise to avoid floating-point precision issues.
- Order items preserve product names and prices at the time of purchase.
- SQLite indexes improve common catalogue and order queries.