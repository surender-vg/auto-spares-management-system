# Bike Spare Parts Inventory and Sales Management System

A full-stack MERN application for managing bike spare parts, inventory, and sales.

## Features
- **User Authentication**: Register/Login with JWT. Role-based access (Admin, Staff, Customer).
- **Product Management**: Admin/Staff can Add, Edit, Delete products with image upload.
- **Cart & Ordering**: Add to cart, manage quantity, place orders.
- **Inventory Tracking**: Stock counts, out of stock indicators.
- **UI/UX**: Responsive Bootstrap design with Toast notifications.

## Tech Stack
- **Frontend**: React, Vite, React Router, Bootstrap, Axios
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT, Multer

## Setup Instructions

### 1. Backend Setup
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   - The `.env` file is already created with default values.
   - `MONGO_URI`: Update if using a remote Atlas cluster.
4. Seed the database (Optional but recommended):
   ```bash
   npm run data:import
   ```
   - Default Users:
     - Admin: `admin@example.com` / `123456`
     - Staff: `staff@example.com` / `123456`
     - Customer: `user@example.com` / `123456`
5. Start the server:
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:5000`.

### 2. Frontend Setup
1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   App runs on `http://localhost:5173`.

## Usage
- Login as Admin to manage products.
- Login as Customer to browse and place orders.

