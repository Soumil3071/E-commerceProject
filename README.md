# ShopHub — E-commerce Marketplace (Java + React)

A mini e-commerce marketplace with a **Spring Boot 4 (Java)** REST backend and a **React 19 + Vite** frontend.
Shoppers can browse and search products, keep a cart and a wishlist, check out and track orders. Any signed-in user can also **sell** by creating listings.

The catalog is seeded with 194 real products (24 categories) and their photos from the public [DummyJSON](https://dummyjson.com) product dataset. Images load from `cdn.dummyjson.com`.

## Features

- **Sign up / sign in / sign out**: BCrypt-hashed passwords and token sessions
- **Product listings**: category tiles, best deals, top rated
- **Search bar** with live suggestions (debounced, keyboard navigation). Every word you type must match the name, brand, category or description.
- **Filters & sorting**: category, price range, minimum rating; sort by price, rating, discount or newest; pagination
- **Product page**: image gallery, discount and stock status, quantity, add to cart / buy now, related items
- **Reviews & ratings**: one review per user per product, with a running average
- **Cart**: change quantities, stock checks, free shipping over $50 (otherwise $4.99)
- **Checkout**: shipping address (pre-filled from your profile), payment method (Card / UPI / Cash on delivery — demo only, no real payment)
- **Orders**: order history, order details with a status tracker, cancel before shipping (stock goes back on sale)
  - Demo fulfilment: orders move to *Shipped* after 2 minutes and *Delivered* after 5 minutes (`app.orders.simulate-fulfilment`)
- **My account**: profile and default address, change password, wishlist, **my listings**
- **Sell**: create, edit and delete your own listings using image URLs (with a live preview)
- **Admin portal** (`/admin`, admins only):
  - Dashboard: user, product and order counts, revenue, orders by status, recent orders
  - Orders: every customer's orders, status filter, *Mark shipped* / *Mark delivered* / *Cancel* (stock goes back)
  - Products: search all listings and remove any of them (soft delete)
  - Users: list users with their order counts, block / unblock (blocking signs the user out at once)
  - The ADMIN role is checked on the server for every `/api/admin/**` call, so hiding the pages is not the only protection

## Prerequisites

- Java 21+ (tested on JDK 26) and Maven 3.9+
- Node.js 20+ (tested on Node 24)

## Running

**1. Backend** (http://localhost:8080)

```bash
cd backend
mvn spring-boot:run
```

On the first start it creates an H2 database in `backend/data/` and seeds the products plus a demo account.
To reset everything, stop the server and delete `backend/data/`.

**2. Frontend** (http://localhost:3000)

```bash
cd frontend
npm install
npm run dev
```

Vite forwards `/api` requests to the backend. The port is fixed at 3000 (`strictPort`), so the app never silently moves to another port. That matters if you run other Vite projects, which default to 5173.

**Demo account:** `demo@shophub.com` / `demo123` (or sign up for a new account)

**Admin account:** `admin@shophub.com` / `admin123`. Open the avatar menu → **Admin portal**.

## Project structure

```
backend/                      Spring Boot API
  src/main/java/com/shophub/
    model/      JPA entities: User, Product, Review, CartItem, WishlistItem, Order, OrderItem, AuthToken
    repo/       Spring Data repositories
    service/    Business logic (search, cart, checkout, orders, wishlist, auth) and DTO mapping
    web/        REST controllers
    config/     Token auth (@CurrentUser), CORS, error handling, data seeder
    dto/Dto.java  Request/response records with validation
  src/main/resources/seed-products.json   Catalog with image URLs
frontend/                     React app
  src/pages/       Home, Products (search), ProductDetail, Auth, Cart, Checkout, Orders, Account, ListingForm
  src/components/  Navbar, SearchBar, ProductCard, Footer, shared UI
  src/context/     Auth, Shop (cart + wishlist) and Toast state
  src/api.js       fetch wrapper that adds the Bearer token
```

## REST API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | – | Create account → `{token, user}` |
| POST | `/api/auth/login` | – | Sign in → `{token, user}` |
| POST | `/api/auth/logout` | ✓ | Invalidate token |
| GET | `/api/auth/me` | ✓ | Current user |
| PUT | `/api/account` | ✓ | Update profile / address |
| PUT | `/api/account/password` | ✓ | Change password |
| GET | `/api/home` | – | Categories, top rated, deals |
| GET | `/api/categories` | – | Categories with counts |
| GET | `/api/products?q=&category=&minPrice=&maxPrice=&minRating=&sort=&page=&size=` | – | Search / browse (paged) |
| GET | `/api/products/suggest?q=` | – | Search-bar suggestions |
| GET | `/api/products/{id}` | – | Product details |
| GET | `/api/products/{id}/related` | – | Same-category products |
| GET/POST | `/api/products/{id}/reviews` | POST ✓ | List / add review |
| GET | `/api/products/mine` | ✓ | My listings |
| POST/PUT/DELETE | `/api/products[/{id}]` | ✓ | Create / edit / remove own listing |
| GET/POST | `/api/cart` | ✓ | View cart / add item `{productId, quantity}` |
| PUT/DELETE | `/api/cart/{productId}` | ✓ | Change quantity / remove |
| GET/POST/DELETE | `/api/wishlist[/{productId}]` | ✓ | Wishlist |
| POST | `/api/orders` | ✓ | Check out the cart |
| GET | `/api/orders`, `/api/orders/{id}` | ✓ | Order history / details |
| POST | `/api/orders/{id}/cancel` | ✓ | Cancel an order that hasn't shipped |
| GET | `/api/admin/stats` | Admin | Dashboard numbers |
| GET | `/api/admin/orders?status=` | Admin | All orders (optional status filter) |
| PUT | `/api/admin/orders/{id}/status` | Admin | `{status}`: SHIPPED, DELIVERED or CANCELLED (forward steps only) |
| DELETE | `/api/admin/products/{id}` | Admin | Remove any listing |
| GET | `/api/admin/users` | Admin | All users |
| PUT | `/api/admin/users/{id}/blocked` | Admin | `{blocked: true/false}` |

Authenticated requests send `Authorization: Bearer <token>`. Errors return `{"message": "..."}` with the right HTTP status.
