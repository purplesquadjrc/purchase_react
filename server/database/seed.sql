-- Seed Data for ProcureSync

-- Users (passwords are bcrypt hashes of the shown passwords)
-- admin123, purchase123, warehouse123, accounts123
INSERT INTO users (username, password_hash, full_name, email, role) VALUES
  ('admin',     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System Administrator',   'admin@jrc.com',     'admin'),
  ('purchase',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Priya Sharma',           'purchase@jrc.com',  'purchase_manager'),
  ('warehouse', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Rahul Verma',            'warehouse@jrc.com', 'warehouse_manager'),
  ('accounts',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Anita Patel',            'accounts@jrc.com',  'accounts_manager')
ON CONFLICT (username) DO NOTHING;

-- Vendors
INSERT INTO vendors (vendor_code, vendor_name, contact_person, phone, email, address, city, state, pincode, gst_number, payment_terms, credit_days, credit_limit) VALUES
  ('VEN001', 'Acer India Pvt Ltd',           'Suresh Kumar',   '9876543210', 'suresh@acer.com',       '12 MG Road, Whitefield',  'Bengaluru', 'Karnataka', '560066', '29AAACA1234B1Z5', 'Credit', 30,  500000),
  ('VEN002', 'HP Enterprise India',          'Meena Pillai',   '9876543211', 'meena@hpenterprise.com','45 Anna Salai',           'Chennai',   'Tamil Nadu','600002', '33AABCH5678C2Z6', 'Advance',0,   300000),
  ('VEN003', 'Dell Technologies India',      'Amit Joshi',     '9876543212', 'amit@dell.com',         '78 Baner Road',           'Pune',      'Maharashtra','411045','27AABCD2345E3Z7', 'Hybrid', 15,  750000),
  ('VEN004', 'Lenovo India Pvt Ltd',         'Pooja Singh',    '9876543213', 'pooja@lenovo.com',      '23 Connaught Place',      'New Delhi', 'Delhi',     '110001', '07AAACL3456F4Z8', 'Credit', 45,  400000),
  ('VEN005', 'Samsung India Electronics',    'Vikram Rao',     '9876543214', 'vikram@samsung.com',    '56 Hitech City',          'Hyderabad', 'Telangana', '500081', '36AABCS4567G5Z9', 'Credit', 30,  600000)
ON CONFLICT (vendor_code) DO NOTHING;

-- Vendor Brand Mappings
INSERT INTO vendor_brand_mapping (vendor_id, brand_name, availability, lead_time_days, moq, vendor_price, is_preferred, status) VALUES
  (1, 'Acer',    'Available', 7,  1, 0, TRUE,  'Active'),
  (1, 'Asus',    'Available', 10, 1, 0, FALSE, 'Active'),
  (2, 'HP',      'Available', 5,  1, 0, TRUE,  'Active'),
  (2, 'HPE',     'Available', 14, 1, 0, FALSE, 'Active'),
  (3, 'Dell',    'Available', 7,  1, 0, TRUE,  'Active'),
  (3, 'Alienware','Available',14, 1, 0, FALSE, 'Active'),
  (4, 'Lenovo',  'Available', 7,  1, 0, TRUE,  'Active'),
  (4, 'IBM',     'On Request',21, 5, 0, FALSE, 'Active'),
  (5, 'Samsung', 'Available', 7,  1, 0, TRUE,  'Active'),
  (5, 'Sony',    'Available', 10, 1, 0, FALSE, 'Active')
ON CONFLICT DO NOTHING;
