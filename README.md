Mini Order Management System (OMS) API
A RESTful API for a B2B order management platform, built with Node.js (Express.js), PostgreSQL, and Sequelize ORM. It enables buyers to place orders with dynamic unit-of-measure (UOM) conversions (e.g., kg to g), suppliers to manage products and stock, and admins to handle order statuses and analytics. The system is secure (JWT authentication), modular, and production-grade with error handling and logging.
Architecture

Layers:
Models: Sequelize models for User (buyer/supplier/admin), Product, Order, OrderItem, Uom, OrderStatusHistory.
Services: Business logic for UOM conversions, stock checks, and status logging.
Controllers: Handle HTTP requests/responses.
Routes: Modular Express routes under /api/v1 for buyers, suppliers, and admins.
Middleware: JWT-based authentication and role-based authorization.
WebSocket: Socket.IO for real-time order status updates (bonus).


Database: Normalized PostgreSQL schema (3NF) for users, products, orders, order items, UOMs (e.g., kg=1, g=0.001), and status history.
Business Logic:
Buyers: Browse products, place orders (dynamic UOM), view orders.
Suppliers: Add/update products, manage stock, view incoming orders.
Admins: Update order statuses (stock deduction on approval), view analytics (status counts, supplier revenue).


Features: JWT security, stock/UOM validation, audit logging, Docker support, Jest tests, Swagger docs.

Setup Instructions
Prerequisites

Node.js 18+
PostgreSQL 14+ (database: oms_db, user: postgres, password: password)
npm
Docker (optional)

Installation

Clone the Repository:
git clone <your-repo-url>
cd mini-oms-node


Install Dependencies:
npm install


Set Up Environment Variables:Create .env in the root:
DATABASE_URL=postgres://postgres:password@localhost:5432/oms_db
JWT_SECRET=your_jwt_secret
PORT=8080


Database Setup:

Run schema.sql in PostgreSQL:psql -U postgres -d oms_db -f schema.sql


Alternatively, use Sequelize migrations:npx sequelize-cli init
npx sequelize-cli db:migrate




Run the Application:
node server.js

API available at http://localhost:8080.

Docker (Optional):
docker-compose up --build


Testing:
npm test


API Documentation:

Swagger: http://localhost:8080/api-docs
Postman: Import postman_collection.json (see below).



Database Schema
The schema is in schema.sql, defining tables for users, products, orders, order items, UOMs, and status history. Sample data includes users (buyer1, supplier1, admin) with bcrypt-hashed passwords (generate with bcrypt.hashSync('pass', 10)) and a product (Apples, 100kg).
Run:
psql -U postgres -d oms_db -f schema.sql

API Collection
Import postman_collection.json into Postman for testing:

Login (POST /auth/login) to get a JWT token (e.g., buyer1:pass).
Set {{token}} in Postman.
For supplier routes, set {{supplierId}} (e.g., 2 for supplier1).Endpoints include:


Buyer: GET /api/v1/products, POST /api/v1/orders, GET /api/v1/orders
Supplier: POST /api/v1/products, PATCH /api/v1/products/:id/stock, GET /api/v1/orders?supplierId=:id
Admin: PATCH /api/v1/admin/orders/:id/status, GET /api/v1/admin/analytics

Notes

Password Hashing: Generate bcrypt hashes for users and update schema.sql or use a seed script.
WebSocket: Connect to ws://localhost:8080, subscribe to order:{orderId}:status for updates.
Line Endings: .gitattributes ensures LF in the repository; set git config core.autocrlf true on Windows.
Scaling: Add Redis or clustering for production.
