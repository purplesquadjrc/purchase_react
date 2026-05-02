# ProcureSync — ERP Purchase Management System

## Overview
A full-stack ERP Purchase Management System for end-to-end procurement lifecycle: vendors, purchase requests, purchase orders, goods receipt, invoices, payments, warehouse, ledger, and PO history.

## Architecture
- **Frontend**: React 19 + CRACO + Tailwind CSS + Shadcn UI (port 5000)
- **Backend**: Node.js + Express + JWT auth (port 3001)
- **Database**: PostgreSQL (graceful fallback to in-memory / JSON file store when unavailable)
- **State**: React Context API (ERPContext) with localStorage + backend `/api/erp` persistence
- **Auth**: JWT via AuthContext; tokens stored in localStorage

## Project Structure
```
frontend/               # React app (CRACO-based, port 5000)
  src/
    components/         # Shared UI (Shadcn), Layout.js (sidebar, header, nav)
    context/
      ERPContext.js     # Global ERP state; syncs with /api/erp
      AuthContext.js    # JWT login/logout/session; syncs with /api/auth
    pages/              # All ERP module pages
    services/
      api.js            # Axios instance with JWT interceptors (baseURL → port 3001)

server/                 # Node.js/Express backend (port 3001)
  server.js             # Main Express app
  config/db.js          # PostgreSQL + in-memory fallback
  middleware/auth.js    # JWT verify middleware
  routes/               # auth, erp, vendors, products, vendorBrandMapping,
                        # purchaseRequests, purchaseOrders, purchaseTracker,
                        # payments, warehouse, ledger, poHistory
  database/
    schema.sql          # 14-table PostgreSQL schema
    seed.sql            # Demo users and seed data
  data/
    erp_data.json       # Persisted ERP blob (auto-created at runtime)

backend/                # Legacy FastAPI server (unused; kept for reference)
```

## Running the App
Single workflow starts both services:
```
cd server && node server.js & cd frontend && npm start
```
- Frontend: http://localhost:5000 (webview)
- Backend API: http://localhost:3001

## Demo Accounts
| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Purchase Manager | purchase | purchase123 |
| Warehouse Manager | warehouse | warehouse123 |
| Accounts Manager | accounts | accounts123 |

## Key Notes
- `API_PORT=3001` in server/.env prevents conflict with Replit's `PORT=5000`
- ERPContext calls `/api/erp` (GET/PUT) to load/save the full ERP data blob as JSON
- No PostgreSQL available in Replit — all routes use in-memory store; ERP blob persists to `server/data/erp_data.json`
- Frontend proxy (`"proxy": "http://localhost:3001"`) routes `/api/*` calls to Express
- Layout.js uses `useAuth()` for user display; `useERP()` for permissions and data
- New nav modules: Warehouse (`/warehouse`) and PO History (`/po-history`) always visible

## RBAC Permissions
- **admin**: all permissions (`*`)
- **purchase_manager**: dashboard, PR, PO, reports, products, vendors
- **warehouse_manager**: view PO, create/edit GRN, products, vendors
- **accounts_manager**: view PO, invoice, payment, reports, products, vendors

## Deployment
- Type: Static + backend (currently configured as static for frontend-only deploy)
- Build: `cd frontend && npm install --legacy-peer-deps && npm run build`
- Public Dir: `frontend/build`
