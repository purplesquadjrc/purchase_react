# ERP Purchase Module PRD

## Original Problem Statement
Build a full ERP-style Purchase Module with Product, Vendor, Vendor-Product Mapping, Purchase Request, PO Generation, GRN, Accounts/Invoice and Dashboard modules.

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn/UI + Context API + localStorage
- **Backend**: FastAPI (minimal - no backend APIs used for this module)
- **State Management**: React Context (ERPContext) with localStorage persistence

## User Personas
- Purchase Manager: Creates purchase requests, generates POs, sends to vendors
- Warehouse Manager: Receives goods (GRN), tracks deliveries
- Accounts Team: Processes invoices, manages payments, 3-way matching

## Core Requirements
1. Product CRUD with Model Number, HSN Code, GST%
2. Vendor CRUD with multiple locations
3. Vendor-Product mapping with pricing/lead time
4. Purchase Request flow: Product → Brand → Vendor → Location → Generate PO
5. PO generation grouped by Vendor + Vendor Location
6. PO number format: PO / MMYY / NNNN (sequential per vendor+location)
7. Send PO to Vendor/Accounts/Warehouse (email dialogs - MOCKED)
8. Print/PDF functionality
9. GRN with partial receipt
10. Invoice with 3-way matching
11. Payment processing

## What's Been Implemented (April 14, 2026)
- [x] Dashboard with KPIs and live PO tracking
- [x] Products module (CRUD)
- [x] Vendors module (CRUD with multiple locations)
- [x] Vendor Products module (create product + vendor mapping together)
- [x] Vendor Mapping module (link vendors to products)
- [x] Purchase Request (full workflow with brand dropdown)
- [x] PO generation grouped by vendor + vendor location
- [x] PO detail view matching PDF template (Invoice To, Consignee, Supplier, Items, Tax, Totals)
- [x] Send to Vendor dialog (pre-filled email)
- [x] Send to Accounts dialog (payment schedule with split payment)
- [x] Send to Warehouse dialog (inward notice)
- [x] Print/PDF functionality
- [x] GRN module with partial receipt
- [x] Accounts module with invoice and 3-way matching
- [x] Payment processing

## Prioritized Backlog
### P0 (Critical)
- Integrate actual email service (SendGrid/Resend) for Send PO functionality

### P1 (High)
- PDF export for POs (jsPDF)
- Purchase Requisition approval workflow
- Vendor performance dashboard

### P2 (Medium)
- Bulk upload for products/vendors
- Advanced reporting and analytics
- Audit trail for all operations
- Role-based access control

## Next Tasks
1. Email integration for Send PO functionality
2. PDF export for POs and invoices
3. Approval workflow for purchase requisitions
