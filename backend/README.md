# OrbitPath - Coordinator Backend

Express.js & MongoDB API for OrbitPath Student Management System (Coordinator Portal).

## Features
- **Auth**: JWT Authentication for Coordinators.
- **Bulk Data Import**: Upload CSV / XLSX files via Multer to register students in bulk.
- **Dashboard Analytics**: Student risk breakdown, performance metrics, pending follow-ups.
- **Student Monitoring**: Log interactions, create tailored support plans, schedule follow-ups, and manage action items.
- **Automated Risk Alerts**: Automatically flags high dropout risk students.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Seed demo database:
   ```bash
   npm run seed
   ```

3. Run development server:
   ```bash
   npm run dev
   ```
