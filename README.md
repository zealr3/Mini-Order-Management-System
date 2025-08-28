Mini Order Management System (OMS) API
This is a RESTful API for a B2B order management platform, built with Node.js (Express.js), PostgreSQL, and Sequelize ORM. It supports buyers placing orders with dynamic unit-of-measure (UOM) conversions (e.g., kg to g), suppliers managing products and stock, and admins handling order statuses and analytics. The system is secure (JWT-based authentication), modular, and production-grade with proper error handling and logging.
Architecture Overview

Layers:
Models: Sequelize models define the schema for tables: User (buyer/supplier/admin roles), Product, Order, OrderItem, Uom, and OrderStatusHistory.
Services: Business logic (e.g., OrderService handles UOM conversions, stock checks, and status logging).
Controllers: Process HTTP requests/responses, calling services.
Routes: Modular Express routes for buyers, suppliers, and admins under /api/v1.
Middleware: JWT authentication and role-based authorization.
WebSocket: Socket.IO for real-time order status updates (bonus).


Database: Normalized PostgreSQL schema (3NF) with tables for users, products, orders, order items, UOMs (for conversions like kg=1, g=0.001), and status history for auditing.
Business Logic:
Buyers browse products, place orders (with UOM conversion), and view orders.
Suppliers add/update products, manage stock, and view incoming orders.
Admins update order statuses (stock deduction on approval) and view analytics (status counts, supplier revenue).
UOM conversions ensure dynamic quantity handling (e.g., order 500g of a kg-based product).


Security: JWT tokens for authentication; role-based access (buyer, supplier, admin).
Edge Cases: Validates stock availability, UOM compatibility, and user permissions.
Bonus Features: Docker support, unit tests (Jest), Swagger API docs, WebSocket for status updates.

Setup Instructions
Prerequisites

Node.js 18+
PostgreSQL 14+ (create database: oms_db, user: postgres, password: password)
Docker (optional, for containerized setup)
npm for dependency management

Installation

Clone the Repository:
git clone <your-repo-url>
cd mini-oms-node


Install Dependencies:
npm install


Set Up Environment Variables:Create a .env file in the root directory:
DATABASE_URL=postgres://postgres:password@localhost:5432/oms_db
JWT_SECRET=your_jwt_secret
PORT=8080


Database Setup:

Run the SQL schema (see schema.sql below) in PostgreSQL to create tables and insert sample data.
Alternatively, use Sequelize migrations:npx sequelize-cli init
npx sequelize-cli db:migrate

(Migration files should be created based on models; see models/.)


Run the Application:
node server.js

The API will be available at http://localhost:8080.

Docker Setup (Optional):

Build and run with Docker Compose:docker-compose up --build


This starts the app and PostgreSQL containers. Access at http://localhost:8080.


Testing:

Run unit tests with Jest:npm test


Tests cover critical logic (e.g., order placement, stock checks).


API Documentation:

Access Swagger UI at http://localhost:8080/api-docs.
Alternatively, import the Postman collection (see below).



SQL File (schema.sql)
The SQL schema is provided in a separate file (schema.sql) to set up the PostgreSQL database. Run it manually in your PostgreSQL client (e.g., psql -U postgres -d oms_db -f schema.sql) or use Sequelize migrations.
-- Drop tables if they exist (for reset)
DROP TABLE IF EXISTS order_status_history;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS uoms;
DROP TABLE IF EXISTS users;

-- Users
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('buyer', 'supplier', 'admin'))
);

-- UOMs (for conversions)
CREATE TABLE uoms (
    name VARCHAR(10) PRIMARY KEY,
    type VARCHAR(20) NOT NULL,  -- e.g., 'weight'
    factor_to_base DECIMAL(10,2) NOT NULL  -- base: kg for weight
);

-- Products
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    supplier_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    price DECIMAL(10,2) NOT NULL,
    uom_name VARCHAR(10) REFERENCES uoms(name),
    stock DECIMAL(10,2) NOT NULL DEFAULT 0
);

-- Orders
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    buyer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'fulfilled', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order Items
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id),
    quantity DECIMAL(10,2) NOT NULL,
    uom_name VARCHAR(10) REFERENCES uoms(name),
    price_at_order DECIMAL(10,2) NOT NULL
);

-- Order Status History (audit)
CREATE TABLE order_status_history (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    changed_by INTEGER REFERENCES users(id)
);

-- Sample Data
INSERT INTO uoms (name, type, factor_to_base) VALUES 
('kg', 'weight', 1), 
('g', 'weight', 0.001);

-- Passwords: Use bcrypt.hashSync('pass', 10) in code to generate
INSERT INTO users (username, password, role) VALUES 
('buyer1', '$2b$10$examplehashedpass', 'buyer'),
('supplier1', '$2b$10$examplehashedpass', 'supplier'),
('admin', '$2b$10$examplehashedpass', 'admin');

INSERT INTO products (name, supplier_id, price, uom_name, stock) VALUES 
('Apples', 2, 5.00, 'kg', 100.00);

Note: Replace $2b$10$examplehashedpass with actual bcrypt-hashed passwords (generate using bcrypt.hashSync('pass', 10) in a Node.js script or during user creation).
API Collection
The API is documented via Swagger, accessible at http://localhost:8080/api-docs after starting the server. Alternatively, a Postman collection is provided below for manual testing. Import it into Postman to test endpoints.
{
  "info": {
    "name": "Mini OMS API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "url": { "raw": "http://localhost:8080/auth/login" },
        "body": {
          "mode": "raw",
          "raw": "{\"username\": \"buyer1\", \"password\": \"pass\"}",
          "options": { "raw": { "language": "json" } }
        }
      }
    },
    {
      "name": "Browse Products (Buyer)",
      "request": {
        "auth": { "type": "bearer", "bearer": [{ "key": "token", "value": "{{token}}" }] },
        "method": "GET",
        "url": { "raw": "http://localhost:8080/api/v1/products" }
      }
    },
    {
      "name": "Place Order (Buyer)",
      "request": {
        "auth": { "type": "bearer", "bearer": [{ "key": "token", "value": "{{token}}" }] },
        "method": "POST",
        "url": { "raw": "http://localhost:8080/api/v1/orders" },
        "body": {
          "mode": "raw",
          "raw": "{\"items\": [{\"productId\": 1, \"quantity\": 500, \"uom\": \"g\"}]}",
          "options": { "raw": { "language": "json" } }
        }
      }
    },
    {
      "name": "View Orders (Buyer)",
      "request": {
        "auth": { "type": "bearer", "bearer": [{ "key": "token", "value": "{{token}}" }] },
        "method": "GET",
        "url": { "raw": "http://localhost:8080/api/v1/orders" }
      }
    },
    {
      "name": "Add Product (Supplier)",
      "request": {
        "auth": { "type": "bearer", "bearer": [{ "key": "token", "value": "{{token}}" }] },
        "method": "POST",
        "url": { "raw": "http://localhost:8080/api/v1/products" },
        "body": {
          "mode": "raw",
          "raw": "{\"name\": \"Oranges\", \"price\": 6.00, \"uomName\": \"kg\", \"stock\": 50}",
          "options": { "raw": { "language": "json" } }
        }
      }
    },
    {
      "name": "Update Stock (Supplier)",
      "request": {
        "auth": { "type": "bearer", "bearer": [{ "key": "token", "value": "{{token}}" }] },
        "method": "PATCH",
        "url": { "raw": "http://localhost:8080/api/v1/products/1/stock" },
        "body": {
          "mode": "raw",
          "raw": "{\"stock\": 75}",
          "options": { "raw": { "language": "json" } }
        }
      }
    },
    {
      "name": "View Incoming Orders (Supplier)",
      "request": {
        "auth": { "type": "bearer", "bearer": [{ "key": "token", "value": "{{token}}" }] },
        "method": "GET",
        "url": { "raw": "http://localhost:8080/api/v1/orders?supplierId={{supplierId}}" }
      }
    },
    {
      "name": "Change Order Status (Admin)",
      "request": {
        "auth": { "type": "bearer", "bearer": [{ "key": "token", "value": "{{token}}" }] },
        "method": "PATCH",
        "url": { "raw": "http://localhost:8080/api/v1/admin/orders/1/status" },
        "body": {
          "mode": "raw",
          "raw": "{\"status\": \"approved\"}",
          "options": { "raw": { "language": "json" } }
        }
      }
    },
    {
      "name": "View Analytics (Admin)",
      "request": {
        "auth": { "type": "bearer", "bearer": [{ "key": "token", "value": "{{token}}" }] },
        "method": "GET",
        "url": { "raw": "http://localhost:8080/api/v1/admin/analytics" }
      }
    }
  ]
}

Usage:

Import the collection into Postman.
First, run the "Login" request to get a JWT token (e.g., login as buyer1 with password pass).
Set the {{token}} variable in Postman with the returned token.
For supplier routes, set {{supplierId}} to the supplier's user ID (e.g., 2 for supplier1).

Notes

Password Hashing: Before running, generate bcrypt hashes for passwords (pass) and update the users table or create a script to insert users (e.g., in server.js or a separate seed file).
WebSocket: Connect to ws://localhost:8080 and subscribe to order:{orderId}:status for real-time status updates (e.g., when admin changes status).
Extending: Add more validation, logging, or endpoints as needed. The structure supports scaling (e.g., add Redis for caching).
