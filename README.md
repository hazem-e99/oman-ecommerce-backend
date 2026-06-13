# Ecommerce Backend

Express/MongoDB backend built to match the existing Next frontend.

## Setup

```bash
cd backend
npm install
npm run seed
npm run dev
```

The API runs at:

```text
http://localhost:5000/api
```

## Environment

`backend/.env` contains the real MongoDB Atlas URI for local development. Use `.env.example` as the template for other environments.

## Seed Users

- Admin: `admin@admin.com` / `admin123`
- User: `user@example.com` / `password123`

## Core Endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/products`
- `GET /api/products/:id`
- `GET /api/gifts`
- `GET /api/categories`
- `GET /api/subcategories`
- `GET /api/brands`
- `GET /api/banners`
- `GET /api/footer`
- `GET|POST|PUT|DELETE /api/cart`
- `GET|POST|DELETE /api/wishlist`
- `POST /api/orders/:cartId`
- `POST /api/orders/visa/:cartId`
- `GET /api/reviews`
- Admin CRUD routes for products, gifts, categories, subcategories, brands, banners, users, orders, reviews, coupons, and footer.
