-- ProcureSync Purchase Management System
-- PostgreSQL Schema

-- Users
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(200) NOT NULL,
  email VARCHAR(200) UNIQUE,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin','purchase_manager','warehouse_manager','accounts_manager')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vendors
CREATE TABLE IF NOT EXISTS vendors (
  id SERIAL PRIMARY KEY,
  vendor_code VARCHAR(50) UNIQUE NOT NULL,
  vendor_name VARCHAR(255) NOT NULL,
  contact_person VARCHAR(200),
  phone VARCHAR(20),
  email VARCHAR(200),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(10),
  gst_number VARCHAR(20),
  pan_number VARCHAR(20),
  payment_terms VARCHAR(50) DEFAULT 'Credit',
  credit_days INTEGER DEFAULT 30,
  credit_limit NUMERIC(15,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vendor Brand Mapping
CREATE TABLE IF NOT EXISTS vendor_brand_mapping (
  id SERIAL PRIMARY KEY,
  vendor_id INTEGER REFERENCES vendors(id) ON DELETE CASCADE,
  brand_name VARCHAR(200) NOT NULL,
  availability VARCHAR(50) DEFAULT 'Available',
  lead_time_days INTEGER DEFAULT 7,
  moq INTEGER DEFAULT 1,
  vendor_price NUMERIC(15,2) DEFAULT 0,
  is_preferred BOOLEAN DEFAULT FALSE,
  status VARCHAR(20) DEFAULT 'Active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Purchase Request
CREATE TABLE IF NOT EXISTS purchase_request (
  id SERIAL PRIMARY KEY,
  pr_number VARCHAR(50) UNIQUE NOT NULL,
  requested_by INTEGER REFERENCES users(id),
  vendor_id INTEGER REFERENCES vendors(id),
  vendor_name VARCHAR(255),
  status VARCHAR(50) DEFAULT 'Open' CHECK (status IN ('Open','Partially PO Generated','Completed','Cancelled')),
  required_date DATE,
  notes TEXT,
  billing_address TEXT,
  shipping_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Purchase Request Items
CREATE TABLE IF NOT EXISTS purchase_request_items (
  id SERIAL PRIMARY KEY,
  pr_id INTEGER REFERENCES purchase_request(id) ON DELETE CASCADE,
  product_id VARCHAR(100),
  product_name VARCHAR(255) NOT NULL,
  brand VARCHAR(200),
  model_number VARCHAR(200),
  hsn_code VARCHAR(50),
  gst_percent NUMERIC(5,2) DEFAULT 18,
  unit VARCHAR(50) DEFAULT 'Nos',
  warranty VARCHAR(100),
  requested_qty INTEGER DEFAULT 1,
  po_generated_qty INTEGER DEFAULT 0,
  pending_qty INTEGER DEFAULT 0,
  unit_price NUMERIC(15,2) DEFAULT 0,
  item_status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Purchase Order
CREATE TABLE IF NOT EXISTS purchase_order (
  id SERIAL PRIMARY KEY,
  po_number VARCHAR(50) UNIQUE NOT NULL,
  pr_id INTEGER REFERENCES purchase_request(id),
  pr_number VARCHAR(50),
  vendor_id INTEGER REFERENCES vendors(id),
  vendor_name VARCHAR(255),
  vendor_address TEXT,
  vendor_gst VARCHAR(20),
  billing_address TEXT,
  shipping_address TEXT,
  po_date DATE DEFAULT CURRENT_DATE,
  expected_delivery DATE,
  payment_terms_type VARCHAR(50) DEFAULT 'Credit',
  payment_terms_days INTEGER DEFAULT 30,
  payment_terms_notes TEXT,
  subtotal NUMERIC(15,2) DEFAULT 0,
  tax_amount NUMERIC(15,2) DEFAULT 0,
  discount_amount NUMERIC(15,2) DEFAULT 0,
  total_amount NUMERIC(15,2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'Draft' CHECK (status IN ('Draft','Generated','Sent','Partially Received','Completed','Cancelled')),
  sent_to_vendor BOOLEAN DEFAULT FALSE,
  sent_to_warehouse BOOLEAN DEFAULT FALSE,
  sent_to_accounts BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Purchase Order Items
CREATE TABLE IF NOT EXISTS purchase_order_items (
  id SERIAL PRIMARY KEY,
  po_id INTEGER REFERENCES purchase_order(id) ON DELETE CASCADE,
  product_id VARCHAR(100),
  product_name VARCHAR(255) NOT NULL,
  brand VARCHAR(200),
  model_number VARCHAR(200),
  hsn_code VARCHAR(50),
  gst_percent NUMERIC(5,2) DEFAULT 18,
  unit VARCHAR(50) DEFAULT 'Nos',
  warranty VARCHAR(100),
  quantity INTEGER DEFAULT 1,
  unit_price NUMERIC(15,2) DEFAULT 0,
  discount_percent NUMERIC(5,2) DEFAULT 0,
  taxable_amount NUMERIC(15,2) DEFAULT 0,
  tax_amount NUMERIC(15,2) DEFAULT 0,
  total_amount NUMERIC(15,2) DEFAULT 0,
  received_qty INTEGER DEFAULT 0,
  pending_qty INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vendor Acknowledgement
CREATE TABLE IF NOT EXISTS vendor_acknowledgement (
  id SERIAL PRIMARY KEY,
  po_id INTEGER UNIQUE REFERENCES purchase_order(id) ON DELETE CASCADE,
  acknowledged_by VARCHAR(200),
  acknowledged_date DATE,
  expected_delivery_date DATE,
  status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending','Partial','Complete')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Warehouse Inward
CREATE TABLE IF NOT EXISTS warehouse_inward (
  id SERIAL PRIMARY KEY,
  po_id INTEGER REFERENCES purchase_order(id) ON DELETE CASCADE,
  inward_date DATE DEFAULT CURRENT_DATE,
  received_by INTEGER REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending','Partial','Complete')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Warehouse Inward Items
CREATE TABLE IF NOT EXISTS warehouse_inward_items (
  id SERIAL PRIMARY KEY,
  inward_id INTEGER REFERENCES warehouse_inward(id) ON DELETE CASCADE,
  po_item_id INTEGER REFERENCES purchase_order_items(id),
  product_name VARCHAR(255),
  ordered_qty INTEGER DEFAULT 0,
  received_qty INTEGER DEFAULT 0,
  pending_qty INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payment Schedule
CREATE TABLE IF NOT EXISTS payment_schedule (
  id SERIAL PRIMARY KEY,
  po_id INTEGER REFERENCES purchase_order(id) ON DELETE CASCADE,
  schedule_type VARCHAR(50) NOT NULL CHECK (schedule_type IN ('advance','slot1','slot2','full')),
  label VARCHAR(100),
  percentage NUMERIC(5,2) DEFAULT 0,
  amount NUMERIC(15,2) DEFAULT 0,
  due_date DATE,
  paid_date DATE,
  status VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending','Paid')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payment Transactions
CREATE TABLE IF NOT EXISTS payment_transaction (
  id SERIAL PRIMARY KEY,
  po_id INTEGER REFERENCES purchase_order(id) ON DELETE CASCADE,
  schedule_id INTEGER REFERENCES payment_schedule(id),
  amount NUMERIC(15,2) NOT NULL,
  payment_mode VARCHAR(50) DEFAULT 'Bank Transfer',
  transaction_ref VARCHAR(200),
  payment_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PO Ledger
CREATE TABLE IF NOT EXISTS po_ledger (
  id SERIAL PRIMARY KEY,
  po_id INTEGER REFERENCES purchase_order(id) ON DELETE CASCADE,
  po_number VARCHAR(50),
  vendor_id INTEGER REFERENCES vendors(id),
  vendor_name VARCHAR(255),
  po_amount NUMERIC(15,2) DEFAULT 0,
  paid_amount NUMERIC(15,2) DEFAULT 0,
  balance_amount NUMERIC(15,2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'Open',
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vendor Ledger
CREATE TABLE IF NOT EXISTS vendor_ledger (
  id SERIAL PRIMARY KEY,
  vendor_id INTEGER REFERENCES vendors(id) ON DELETE CASCADE,
  vendor_name VARCHAR(255),
  po_id INTEGER REFERENCES purchase_order(id),
  po_number VARCHAR(50),
  transaction_type VARCHAR(50) NOT NULL CHECK (transaction_type IN ('debit','credit')),
  amount NUMERIC(15,2) NOT NULL,
  balance NUMERIC(15,2) DEFAULT 0,
  transaction_date DATE DEFAULT CURRENT_DATE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PO History / Audit Trail
CREATE TABLE IF NOT EXISTS po_history (
  id SERIAL PRIMARY KEY,
  po_id INTEGER REFERENCES purchase_order(id) ON DELETE CASCADE,
  po_number VARCHAR(50),
  event_type VARCHAR(100) NOT NULL,
  description TEXT,
  performed_by INTEGER REFERENCES users(id),
  performed_by_name VARCHAR(200),
  event_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pr_status ON purchase_request(status);
CREATE INDEX IF NOT EXISTS idx_po_status ON purchase_order(status);
CREATE INDEX IF NOT EXISTS idx_po_vendor ON purchase_order(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vbm_vendor ON vendor_brand_mapping(vendor_id);
CREATE INDEX IF NOT EXISTS idx_po_history_po ON po_history(po_id);
CREATE INDEX IF NOT EXISTS idx_payment_po ON payment_schedule(po_id);
